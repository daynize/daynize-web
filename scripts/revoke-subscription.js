#!/usr/bin/env node

// 관리자용: 이메일로 이용 권한을 즉시 회수한다(entitlements.has_active_subscription = 0, status = 'REVOKED').
// 회원 계정·학습 기록·카드 정보는 지우지 않는다. 다시 열려면 scripts/grant-subscription.js로 부여한다.
// 사용 예: node scripts/revoke-subscription.js user@email.com --db /data/daynize.sqlite

const fs = require('node:fs');
const path = require('node:path');

// grant-subscription.js와 같은 방식: 로컬은 gemini-live-test/store.js, 운영 이미지는 /app/store.js.
const storeModulePath = fs.existsSync(path.join(__dirname, '..', 'gemini-live-test', 'store.js'))
    ? path.join(__dirname, '..', 'gemini-live-test', 'store.js')
    : path.join(__dirname, '..', 'store.js');
const { createStore } = require(storeModulePath);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_DB_PATH = path.join(__dirname, '..', 'gemini-live-test', '.data', 'daynize.sqlite');

function usage() {
    console.error('Usage: node scripts/revoke-subscription.js user1@email.com user2@email.com ... [--db /path/to/daynize.sqlite]');
    console.error('DB path: --db > DAYNIZE_DB_PATH > DATA_DIR/daynize.sqlite > gemini-live-test/.data/daynize.sqlite');
}

function parseArgs(args) {
    const emails = [];
    let dbPath = null;
    for (let index = 0; index < args.length; index += 1) {
        const arg = args[index];
        if (arg === '--db') {
            dbPath = args[++index];
            if (!dbPath) throw new Error('--db requires a database path.');
        } else if (arg.startsWith('--db=')) {
            dbPath = arg.slice('--db='.length);
            if (!dbPath) throw new Error('--db requires a database path.');
        } else {
            emails.push(arg);
        }
    }
    return { emails, dbPath };
}

function resolveDbPath(explicitPath) {
    const configuredPath = explicitPath || process.env.DAYNIZE_DB_PATH
        || (process.env.DATA_DIR ? path.join(process.env.DATA_DIR, 'daynize.sqlite') : DEFAULT_DB_PATH);
    return path.resolve(configuredPath);
}

function main() {
    const { emails: inputEmails, dbPath: explicitDbPath } = parseArgs(process.argv.slice(2));
    if (!inputEmails.length) {
        usage();
        throw new Error('At least one email address is required.');
    }
    const dbPath = resolveDbPath(explicitDbPath);
    // 회수는 이미 있는 DB에만 한다 — 경로를 잘못 주면 빈 DB를 새로 만들지 않고 멈춘다.
    if (!fs.existsSync(dbPath)) throw new Error(`Database not found: ${dbPath}`);
    const store = createStore({ path: dbPath });
    let failed = 0;
    try {
        for (const inputEmail of inputEmails) {
            const email = String(inputEmail || '').trim().toLowerCase();
            if (!EMAIL_PATTERN.test(email)) {
                failed += 1;
                console.error(`[FAIL] ${inputEmail}: invalid email format`);
                continue;
            }
            const changed = store.revokeSubscription(email);
            const entitlement = store.getEntitlement(email);
            if (changed && !store.hasActiveSubscription(email) && entitlement?.status === 'REVOKED') {
                console.log(`[REVOKED] ${email}: hasActiveSubscription=0, status=REVOKED`);
            } else {
                failed += 1;
                console.error(`[FAIL] ${email}: ${entitlement ? 'revocation could not be verified' : 'no entitlement found for this email'}`);
            }
        }
        console.log(`Summary: ${inputEmails.length - failed} revoked, ${failed} failed`);
        console.log(`Database: ${dbPath}`);
        if (failed) process.exitCode = 1;
    } finally {
        store.close();
    }
}

try {
    main();
} catch (error) {
    console.error(`Subscription revoke failed: ${error.message}`);
    process.exitCode = 1;
}
