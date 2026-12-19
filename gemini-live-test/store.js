const { DatabaseSync } = require('node:sqlite');

// 회원 / 학습 데이터 저장소. Node 22 내장 SQLite라 의존성이 없다.
// DATA_DIR(플라이 볼륨)이 없으면 ':memory:'로 떠서 재시작 시 초기화된다.

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
    user_key TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    provider_id TEXT NOT NULL,
    name TEXT,
    email TEXT,
    membership_status TEXT NOT NULL DEFAULT 'GUEST',
    created_at INTEGER NOT NULL,
    last_login_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS study_data (
    user_key TEXT NOT NULL,
    key TEXT NOT NULL,
    value TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (user_key, key)
);
CREATE TABLE IF NOT EXISTS entitlements (
    email TEXT PRIMARY KEY,
    has_active_subscription INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'PAID',
    source TEXT NOT NULL,
    payment_id TEXT,
    next_billing_date TEXT,
    payment_method TEXT,
    updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS pending_memberships (
    email TEXT PRIMARY KEY,
    source TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    applied_at INTEGER
);
CREATE TABLE IF NOT EXISTS payment_notifications (
    payment_id TEXT PRIMARY KEY,
    sent_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS email_links (
    receipt_email TEXT PRIMARY KEY,
    session_email TEXT NOT NULL,
    created_at INTEGER NOT NULL
);
-- 미시청 강의 'N' 배지용 시청 기록. 강의를 재생 시작한 시점에 1회만 기록되면 되므로
-- (user_key, lesson_id) 조합당 한 행만 있으면 충분하다 — 다시 봐도 중복 insert는 무시된다.
CREATE TABLE IF NOT EXISTS user_lesson_views (
    user_key TEXT NOT NULL,
    lesson_id TEXT NOT NULL,
    viewed_at INTEGER NOT NULL,
    PRIMARY KEY (user_key, lesson_id)
);
-- 동사활용사전: 내장 207개 밖 동사를 AI로 한 번 만들어 둔 결과(동사가 아니라는 판정도 저장한다).
-- status: 'auto'(AI가 만들고 검사만 통과) / 'reviewed'(관리자가 확인·수정). payload는 { b, f, k, c, ck } JSON.
CREATE TABLE IF NOT EXISTS verb_lookups (
    word TEXT NOT NULL,
    lang TEXT NOT NULL,
    is_verb INTEGER NOT NULL,
    payload TEXT,
    status TEXT NOT NULL DEFAULT 'auto',
    model TEXT,
    created_at INTEGER NOT NULL,
    hits INTEGER NOT NULL DEFAULT 0,
    last_hit_at INTEGER,
    PRIMARY KEY (word, lang)
);
`;

const SINGLE_PASS_MS = 30 * 24 * 60 * 60 * 1000; // 단건 결제 이용 기간: 30일
// 실제로 돈이 결제된 부여(paid_at을 남긴다). manual-cli·pending-preapproval은 결제가 아니다.
const PAID_SOURCES = new Set(['payment', 'subscription-payment', 'subscription-retry']);
// expires_at이 없으면(NULL) 영구, 있으면 그 시각(UTC ms) 전까지만 이용할 수 있다.
const notExpired = entitlement => entitlement.expires_at == null || Date.now() < Number(entitlement.expires_at);

function createStore({ path = ':memory:' } = {}) {
    const db = new DatabaseSync(path);
    db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 3000;');
    db.exec(SCHEMA);
    // Older relay databases predate the explicit entitlement status column.
    // Keep them readable while making manual and payment grants auditable as PAID.
    const entitlementColumns = new Set(db.prepare('PRAGMA table_info(entitlements)').all().map(column => column.name));
    if (!entitlementColumns.has('status')) {
        db.exec("ALTER TABLE entitlements ADD COLUMN status TEXT NOT NULL DEFAULT 'PAID'");
    }
    if (!entitlementColumns.has('next_billing_date')) db.exec('ALTER TABLE entitlements ADD COLUMN next_billing_date TEXT');
    if (!entitlementColumns.has('payment_method')) db.exec('ALTER TABLE entitlements ADD COLUMN payment_method TEXT');
    // 정기결제 실패 방어(유예 기간 + 자동 재결제 재시도)에 필요한 컬럼들.
    //   billing_key: PortOne 빌링키 — 서버가 직접 재청구(retry)할 때 필요
    //   card_label: 사용자에게 보여줄 카드사/끝자리 표시용 라벨(예: "신한카드 1234")
    //   past_due_since: 이번 결제 실패 유예 기간이 시작된 시각(ms). NULL이면 정상 상태.
    //   retry_count: 이번 유예 기간 동안 시도한 자동 재결제 횟수(0, 1, 2)
    //   last_retry_at: 마지막 자동 재결제 시도 시각(ms)
    if (!entitlementColumns.has('billing_key')) db.exec('ALTER TABLE entitlements ADD COLUMN billing_key TEXT');
    if (!entitlementColumns.has('card_label')) db.exec('ALTER TABLE entitlements ADD COLUMN card_label TEXT');
    if (!entitlementColumns.has('past_due_since')) db.exec('ALTER TABLE entitlements ADD COLUMN past_due_since INTEGER');
    if (!entitlementColumns.has('retry_count')) db.exec('ALTER TABLE entitlements ADD COLUMN retry_count INTEGER NOT NULL DEFAULT 0');
    if (!entitlementColumns.has('last_retry_at')) db.exec('ALTER TABLE entitlements ADD COLUMN last_retry_at INTEGER');
    // 이용 기간(UTC ms).
    //   paid_at: 실제 결제가 확인된 마지막 시각. 관리자 부여·사전승인은 결제가 아니라서 남기지 않는다.
    //   expires_at: 이 시각이 지나면 이용 권한이 없다. NULL이면 영구(관리자 부여·사전승인, 기존 회원).
    if (!entitlementColumns.has('paid_at')) db.exec('ALTER TABLE entitlements ADD COLUMN paid_at INTEGER');
    if (!entitlementColumns.has('expires_at')) db.exec('ALTER TABLE entitlements ADD COLUMN expires_at INTEGER');
    const userColumns = new Set(db.prepare('PRAGMA table_info(users)').all().map(column => column.name));
    if (!userColumns.has('membership_status')) {
        db.exec("ALTER TABLE users ADD COLUMN membership_status TEXT NOT NULL DEFAULT 'GUEST'");
    }

    const statements = {
        upsertUser: db.prepare(`INSERT INTO users (user_key, provider, provider_id, name, email, membership_status, created_at, last_login_at)
            VALUES (?, ?, ?, ?, ?, COALESCE((SELECT status FROM entitlements WHERE email = ? AND has_active_subscription = 1), 'GUEST'), ?, ?)
            ON CONFLICT(user_key) DO UPDATE SET name = excluded.name, email = excluded.email,
                membership_status = CASE WHEN users.membership_status = 'PAID' THEN 'PAID' ELSE excluded.membership_status END,
                last_login_at = excluded.last_login_at`),
        userByKey: db.prepare('SELECT * FROM users WHERE user_key = ?'),
        upsertStudy: db.prepare(`INSERT INTO study_data (user_key, key, value, updated_at) VALUES (?, ?, ?, ?)
            ON CONFLICT(user_key, key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`),
        studyByUser: db.prepare('SELECT key, value, updated_at FROM study_data WHERE user_key = ?'),
        deleteStudyByUser: db.prepare('DELETE FROM study_data WHERE user_key = ?'),
        updatePaymentMethod: db.prepare('UPDATE entitlements SET payment_method = ?, updated_at = ? WHERE email = ?'),
        updateBillingDetails: db.prepare(`INSERT INTO entitlements (email, has_active_subscription, status, source, updated_at, billing_key, card_label)
            VALUES (?, 0, 'GUEST', 'billing-key-update', ?, ?, ?)
            ON CONFLICT(email) DO UPDATE SET billing_key = excluded.billing_key, card_label = excluded.card_label, updated_at = excluded.updated_at`),
        markPastDue: db.prepare(`UPDATE entitlements SET status = 'PAST_DUE', past_due_since = ?, retry_count = 0, last_retry_at = NULL, updated_at = ?
            WHERE email = ? AND status != 'PAST_DUE'`),
        recordRetryAttempt: db.prepare('UPDATE entitlements SET retry_count = retry_count + 1, last_retry_at = ?, updated_at = ? WHERE email = ?'),
        suspendSubscription: db.prepare(`UPDATE entitlements SET has_active_subscription = 0, status = 'SUSPENDED', updated_at = ?
            WHERE email = ?`),
        pastDueEntitlements: db.prepare("SELECT email, past_due_since, retry_count, last_retry_at, billing_key, payment_id, next_billing_date FROM entitlements WHERE status = 'PAST_DUE'"),
        userByEmail: db.prepare('SELECT * FROM users WHERE email = ? ORDER BY last_login_at DESC LIMIT 1'),
        // expires_at: 영구 이용 중인 회원(만료일 없음)이 단건 결제를 한 번 더 해도 30일짜리로 줄어들지 않게,
        // 그 경우에만 NULL을 그대로 둔다. 관리자 부여(--days 포함)·사전승인은 넘겨준 값을 그대로 쓴다.
        upsertEntitlement: db.prepare(`INSERT INTO entitlements (email, has_active_subscription, status, source, payment_id, next_billing_date, payment_method, updated_at, paid_at, expires_at)
            VALUES (?, 1, 'PAID', ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(email) DO UPDATE SET has_active_subscription = 1, status = 'PAID', source = excluded.source, payment_id = excluded.payment_id,
                next_billing_date = COALESCE(excluded.next_billing_date, entitlements.next_billing_date),
                payment_method = COALESCE(excluded.payment_method, entitlements.payment_method), updated_at = excluded.updated_at,
                paid_at = COALESCE(excluded.paid_at, entitlements.paid_at),
                expires_at = CASE WHEN excluded.source = 'payment' AND entitlements.has_active_subscription = 1 AND entitlements.expires_at IS NULL
                    THEN NULL ELSE excluded.expires_at END`),
        revokeSubscription: db.prepare(`UPDATE entitlements SET has_active_subscription = 0, status = 'REVOKED', updated_at = ?
            WHERE email = ?`),
        entitlementByEmail: db.prepare('SELECT email, has_active_subscription, status, source, payment_id, next_billing_date, payment_method, billing_key, card_label, past_due_since, retry_count, last_retry_at, updated_at, paid_at, expires_at FROM entitlements WHERE email = ?'),
        studyProgressByUser: db.prepare('SELECT key, value, updated_at FROM study_data WHERE user_key = ? ORDER BY updated_at DESC'),
        markUsersPaid: db.prepare("UPDATE users SET membership_status = 'PAID' WHERE lower(trim(email)) = ?"),
        pendingByEmail: db.prepare('SELECT email, source, created_at, applied_at FROM pending_memberships WHERE email = ? AND applied_at IS NULL'),
        insertPending: db.prepare(`INSERT INTO pending_memberships (email, source, created_at, applied_at) VALUES (?, ?, ?, NULL)
            ON CONFLICT(email) DO UPDATE SET source = excluded.source, created_at = excluded.created_at, applied_at = NULL`),
        markPendingApplied: db.prepare('UPDATE pending_memberships SET applied_at = ? WHERE email = ? AND applied_at IS NULL')
        ,notificationByPayment: db.prepare('SELECT payment_id FROM payment_notifications WHERE payment_id = ?'),
        recordNotification: db.prepare('INSERT OR IGNORE INTO payment_notifications (payment_id, sent_at) VALUES (?, ?)'),
        upsertEmailLink: db.prepare(`INSERT INTO email_links (receipt_email, session_email, created_at) VALUES (?, ?, ?)
            ON CONFLICT(receipt_email) DO UPDATE SET session_email = excluded.session_email, created_at = excluded.created_at`),
        emailLinkByReceipt: db.prepare('SELECT session_email FROM email_links WHERE receipt_email = ?'),
        insertLessonView: db.prepare('INSERT OR IGNORE INTO user_lesson_views (user_key, lesson_id, viewed_at) VALUES (?, ?, ?)'),
        lessonViewsByUser: db.prepare('SELECT lesson_id FROM user_lesson_views WHERE user_key = ?'),
        verbLookup: db.prepare('SELECT is_verb, payload, status FROM verb_lookups WHERE word = ? AND lang = ?'),
        // 관리자가 고친('reviewed') 값을 AI 결과가 덮어쓰지 않게, 이미 있으면 그대로 둔다.
        insertVerbLookup: db.prepare(`INSERT OR IGNORE INTO verb_lookups (word, lang, is_verb, payload, status, model, created_at)
            VALUES (?, ?, ?, ?, 'auto', ?, ?)`),
        hitVerbLookup: db.prepare('UPDATE verb_lookups SET hits = hits + 1, last_hit_at = ? WHERE word = ? AND lang = ?')
    };

    return {
        upsertUser: ({ userKey, provider, providerId, name, email, at }) => {
            const normalizedEmail = String(email ?? '').trim().toLowerCase();
            statements.upsertUser.run(userKey, provider, providerId, name ?? '', normalizedEmail, normalizedEmail, at, at);
            return statements.userByKey.get(userKey);
        },
        getUser: userKey => statements.userByKey.get(userKey) ?? null,
        getStudyProgress: userKey => statements.studyProgressByUser.all(userKey),
        saveStudyData: (userKey, entries, at) => {
            db.exec('BEGIN');
            try {
                for (const [key, value] of entries) statements.upsertStudy.run(userKey, key, JSON.stringify(value), at);
                db.exec('COMMIT');
            } catch (error) {
                db.exec('ROLLBACK');
                throw error;
            }
            return entries.length;
        },
        getStudyData: userKey => Object.fromEntries(statements.studyByUser.all(userKey).map(row => [row.key, JSON.parse(row.value)])),
        // '학습 기록 초기화' 버튼: 해당 유저의 모든 진도(주간 영어/오늘의 회화/5대 커리큘럼)를 한 번에 지운다.
        resetStudyProgress: userKey => { statements.deleteStudyByUser.run(userKey); return true; },
        // 프로필 모달의 '이용권 관리'/'변경'에서 기존 회원이 카드를 재등록(billing key 재발급)했을 때
        // 결제 수단만 갱신한다 — 이미 결제된 회원에 한해서만 호출되므로 엔티틀먼트 row가 없으면 없는 대로 둔다.
        updatePaymentMethod: (email, paymentMethod, at = Date.now()) => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized || !paymentMethod) return false;
            return statements.updatePaymentMethod.run(paymentMethod, at, normalized).changes > 0;
        },
        // 단건 결제(source 'payment')는 결제 시각부터 30일 이용권이다. 그 밖의 부여는 expiresAt을
        // 따로 주지 않으면 만료일 없이(NULL) 영구로 기록된다 — 관리자 부여·사전승인·정기결제가 여기에 해당한다.
        grantActiveSubscription: ({ email, source = 'payment', paymentId = null, nextBillingDate = null, paymentMethod = null, at = Date.now(), expiresAt }) => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized) return false;
            const paidAt = PAID_SOURCES.has(source) ? at : null;
            const expires = expiresAt !== undefined ? expiresAt : (source === 'payment' ? at + SINGLE_PASS_MS : null);
            db.exec('BEGIN');
            try {
                statements.upsertEntitlement.run(normalized, source, paymentId, nextBillingDate, paymentMethod, at, paidAt, expires);
                statements.markUsersPaid.run(normalized);
                // 영수증 이메일과 로그인 세션 이메일이 달랐던 결제(카카오 이메일 미동의 등)는
                // 주문 시점에 남겨둔 연결 정보를 따라가 로그인 세션 쪽 계정도 함께 PAID로 전환한다.
                // 정기결제 갱신(webhook)에도 동일하게 적용되도록 매 결제마다 이 조회를 반복한다.
                const link = statements.emailLinkByReceipt.get(normalized);
                if (link?.session_email && link.session_email !== normalized) {
                    statements.upsertEntitlement.run(link.session_email, source, paymentId, nextBillingDate, paymentMethod, at, paidAt, expires);
                    statements.markUsersPaid.run(link.session_email);
                }
                db.exec('COMMIT');
            } catch (error) {
                db.exec('ROLLBACK');
                throw error;
            }
            return true;
        },
        linkEmails: ({ receiptEmail, sessionEmail, at = Date.now() }) => {
            const receipt = String(receiptEmail || '').trim().toLowerCase();
            const session = String(sessionEmail || '').trim().toLowerCase();
            if (!receipt || !session || receipt === session) return false;
            statements.upsertEmailLink.run(receipt, session, at);
            return true;
        },
        preapproveMembership: ({ email, source = 'manual-preapproval', at = Date.now() }) => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized) return false;
            statements.insertPending.run(normalized, source, at);
            return true;
        },
        applyPendingMembership: ({ email, at = Date.now() }) => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized || !statements.pendingByEmail.get(normalized)) return false;
            db.exec('BEGIN');
            try {
                statements.upsertEntitlement.run(normalized, 'pending-preapproval', null, null, null, at, null, null);
                statements.markUsersPaid.run(normalized);
                statements.markPendingApplied.run(at, normalized);
                db.exec('COMMIT');
            } catch (error) {
                db.exec('ROLLBACK');
                throw error;
            }
            return true;
        },
        // PAST_DUE(결제 실패 유예 기간)도 계속 PAID로 취급한다 — 유예 기간 동안은 권한을 박탈하지
        // 않는다는 정책이 여기 한 곳에만 반영돼 있으면, 이걸 참조하는 모든 화면/가드가 자동으로 따라온다.
        hasActiveSubscription: email => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized) return false;
            const entitlement = statements.entitlementByEmail.get(normalized);
            return Number(entitlement?.has_active_subscription || 0) === 1 && (!entitlement.status || entitlement.status === 'PAID' || entitlement.status === 'PAST_DUE')
                && notExpired(entitlement);
        },
        getMembershipStatus: email => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized) return 'GUEST';
            const entitlement = statements.entitlementByEmail.get(normalized);
            return Number(entitlement?.has_active_subscription || 0) === 1 && (!entitlement.status || entitlement.status === 'PAID' || entitlement.status === 'PAST_DUE')
                && notExpired(entitlement) ? 'PAID' : 'GUEST';
        },
        getEntitlement: email => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized) return null;
            return statements.entitlementByEmail.get(normalized) ?? null;
        },
        // 결제 수단 변경(빌링키 재발급) 시, 서버가 나중에 직접 재청구할 수 있도록 빌링키와
        // 화면 표시용 카드 라벨을 저장한다. updatePaymentMethod와 별도로 호출되며, 결제가 한 번도
        // 없었던(엔티틀먼트 row가 아직 없는) 신규 카드 등록에서도 안전하게 동작하도록 upsert한다.
        updateBillingDetails: ({ email, billingKey, cardLabel, at = Date.now() }) => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized) return false;
            statements.updateBillingDetails.run(normalized, at, billingKey || null, cardLabel || null);
            return true;
        },
        // 정기결제 실패 웹훅을 받았을 때 호출. 즉시 권한을 박탈하지 않고 PAST_DUE로만 전환해
        // hasActiveSubscription/getMembershipStatus가 유예 기간 동안은 계속 PAID로 취급하게 한다.
        markPastDue: ({ email, at = Date.now() }) => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized) return false;
            return statements.markPastDue.run(at, at, normalized).changes > 0;
        },
        recordRetryAttempt: (email, at = Date.now()) => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized) return false;
            statements.recordRetryAttempt.run(at, at, normalized);
            return true;
        },
        // 유예 기간(기본 3일) 동안 재결제가 끝내 실패하면 호출 — 이때 비로소 이용 권한을 정지한다.
        suspendSubscription: (email, at = Date.now()) => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized) return false;
            statements.suspendSubscription.run(at, normalized);
            return true;
        },
        // 관리자가 이용 권한을 즉시 회수할 때(scripts/revoke-subscription.js). SUSPENDED와 달리 카드를
        // 바꿔도 자동 재청구되지 않는다. 다시 열려면 관리자 부여나 새 결제가 필요하다.
        revokeSubscription: (email, at = Date.now()) => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized) return false;
            return statements.revokeSubscription.run(at, normalized).changes > 0;
        },
        // 재결제 스케줄러가 주기적으로 스캔할 대상 목록.
        listPastDueEntitlements: () => statements.pastDueEntitlements.all(),
        getUserByEmail: email => {
            const normalized = String(email || '').trim().toLowerCase();
            if (!normalized) return null;
            return statements.userByEmail.get(normalized) ?? null;
        },
        // 미시청 강의 'N' 배지: 강의 재생을 시작한 시점에 1회 기록(중복 재생은 조용히 무시된다).
        recordLessonView: (userKey, lessonId, at = Date.now()) => {
            if (!userKey || !lessonId) return false;
            statements.insertLessonView.run(userKey, String(lessonId), at);
            return true;
        },
        getWatchedLessonIds: userKey => userKey ? statements.lessonViewsByUser.all(userKey).map(row => row.lesson_id) : [],
        hasPaymentNotification: paymentId => Boolean(paymentId && statements.notificationByPayment.get(String(paymentId))),
        recordPaymentNotification: (paymentId, at = Date.now()) => {
            if (!paymentId) return false;
            return statements.recordNotification.run(String(paymentId), at).changes === 1;
        },
        getVerbLookup: (word, lang = 'ko') => {
            const row = statements.verbLookup.get(String(word), String(lang));
            if (!row) return null;
            let entry = null;
            try { entry = row.payload ? JSON.parse(row.payload) : null; } catch { return null; }
            return { isVerb: row.is_verb === 1, entry, status: row.status };
        },
        saveVerbLookup: ({ word, lang = 'ko', isVerb, entry = null, model = null, at = Date.now() }) => {
            if (!word) return false;
            return statements.insertVerbLookup.run(String(word), String(lang), isVerb ? 1 : 0, entry ? JSON.stringify(entry) : null, model, at).changes === 1;
        },
        recordVerbLookupHit: (word, lang = 'ko', at = Date.now()) => {
            statements.hitVerbLookup.run(at, String(word), String(lang));
        },
        close: () => db.close()
    };
}

module.exports = { createStore };
