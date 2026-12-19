const { randomBytes } = require('node:crypto');
const { createHmac, timingSafeEqual } = require('node:crypto');

const PRODUCT_NAME = '데이나이즈 매일 영어 라이브 패스';
const DEFAULT_AMOUNT = 19000;
const SESSION_COOKIE = 'daynize_checkout';
const SESSION_TTL_MS = 30 * 60 * 1000;
const MAX_BODY_BYTES = 8192;

function normalizePhone(value) {
    const digits = value.replace(/\D/g, '');
    return digits.startsWith('82') ? `0${digits.slice(2)}` : digits;
}

function json(response, status, value, headers = {}) {
    response.writeHead(status, {
        'Cache-Control': 'no-store',
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        ...headers
    });
    response.end(JSON.stringify(value));
}

async function readJson(request) {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
        size += chunk.length;
        if (size > MAX_BODY_BYTES) throw Object.assign(new Error('Request body is too large.'), { status: 413 });
        chunks.push(chunk);
    }
    try {
        return JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
        throw Object.assign(new Error('Invalid JSON body.'), { status: 400 });
    }
}

async function readRaw(request) {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
        size += chunk.length;
        if (size > MAX_BODY_BYTES) throw Object.assign(new Error('Request body is too large.'), { status: 413 });
        chunks.push(chunk);
    }
    return Buffer.concat(chunks);
}

function verifyWebhookSignature(rawBody, headers, secret) {
    if (!secret) return false;
    const id = headers['webhook-id'];
    const timestamp = headers['webhook-timestamp'];
    const signatures = String(headers['webhook-signature'] || '').split(' ');
    if (!id || !timestamp || !signatures.length) return false;
    const timestampMs = Number(timestamp) * 1000;
    if (!Number.isFinite(timestampMs) || Math.abs(Date.now() - timestampMs) > 5 * 60 * 1000) return false;
    const secretBytes = Buffer.from(String(secret).replace(/^whsec_/, ''), 'base64');
    const signed = `${id}.${timestamp}.${rawBody.toString('utf8')}`;
    const expected = createHmac('sha256', secretBytes).update(signed).digest('base64');
    return signatures.some(value => {
        const encoded = value.replace(/^v1,/, '');
        const actual = Buffer.from(encoded);
        const wanted = Buffer.from(expected);
        return actual.length === wanted.length && timingSafeEqual(actual, wanted);
    });
}

function createPaymentApi(options = {}) {
    const storeId = options.storeId ?? process.env.PORTONE_STORE_ID ?? '';
    const channelKey = options.channelKey ?? process.env.PORTONE_CHANNEL_KEY ?? '';
    const billingChannelKey = options.billingChannelKey ?? process.env.PORTONE_BILLING_CHANNEL_KEY ?? '';
    const apiSecret = options.apiSecret ?? process.env.PORTONE_API_SECRET ?? '';
    const webhookSecret = options.webhookSecret ?? process.env.PORTONE_WEBHOOK_SECRET ?? '';
    const mode = options.mode ?? process.env.PORTONE_MODE ?? '';
    const pgProvider = options.pgProvider ?? process.env.PORTONE_PG_PROVIDER ?? 'NHN_KCP';
    const amount = DEFAULT_AMOUNT;
    const allowedOrigins = options.allowedOrigins ?? (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean);
    const fetchImpl = options.fetchImpl ?? globalThis.fetch;
    const now = options.now ?? Date.now;
    const onPaid = options.onPaid;
    // 정기결제(빌링키) 자동 청구가 실패했을 때 호출 — PAST_DUE 전환 + 안내 메일 발송은 호출하는
    // 쪽(server.js)의 책임이고, 이 모듈은 "실패를 검증해서 알려주는" 역할만 한다.
    const onPaymentFailed = options.onPaymentFailed ?? (() => {});
    // 로그인한 사용자의 결제 엔티티는 입력폼 이메일이 아니라 로그인 세션 이메일로 귀속시켜,
    // hasActiveSubscription(session.email) 조회가 항상 결제 시점 이메일과 일치하게 한다.
    const getSession = options.getSession ?? (() => null);
    // 카카오/네이버가 이메일 미동의로 내려준 합성 식별자(kakao_*@kakao.daynize,
    // naver_*@naver.daynize)는 실제 수신함이 아니므로 영수증용으로 강제하지 않고, 대신 결제
    // 시점에 입력한 실제 이메일과 세션 이메일을 연결해 둔다.
    const linkEmails = options.linkEmails ?? (() => false);
    // 이미 결제된 회원이 프로필 모달에서 카드를 재등록(billing key 재발급)했을 때만 쓰인다 — 신규
    // 가입자의 첫 카드 인증은 아직 결제가 없으니(onPaid가 아직 안 불림) 여기서 손댈 엔티틀먼트가 없다.
    const onBillingMethodUpdated = options.onBillingMethodUpdated ?? (() => {});
    // PAST_DUE 여부를 확인(카드 변경 직후 즉시 재청구 판단)하기 위한 조회용 콜백.
    const getEntitlement = options.getEntitlement ?? (() => null);
    const fallbackSessionEmail = /@(kakao|naver)\.daynize$/i;
    const orders = new Map();
    let lastOrderTimestamp = 0;

    const providerValid = ['HTML5_INICIS', 'NHN_KCP'].includes(pgProvider);
    if (!providerValid) console.error(`[payment] PORTONE_PG_PROVIDER must be HTML5_INICIS or NHN_KCP; payments are disabled until it is fixed.`);
    // PortOne's REST API reports channels by its own enum (KCP V2 channels are "KCP_V2"), not by our "NHN_KCP" label.
    const apiPgProviders = pgProvider === 'NHN_KCP' ? ['KCP_V2', 'KCP', 'NHN_KCP'] : ['HTML5_INICIS', 'INICIS_V2', 'INICIS', 'INICIS_UNIFIED'];
    const channelKeyPattern = /^channel-key-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
    for (const [label, key] of [['PORTONE_CHANNEL_KEY', channelKey], ['PORTONE_BILLING_CHANNEL_KEY', billingChannelKey]]) {
        if (key && !channelKeyPattern.test(key)) console.warn(`[payment] ${label} does not look like a PortOne channel key (channel-key-<uuid>). Re-copy it from the console.`);
    }
    if (channelKey && channelKey === billingChannelKey) console.warn('[payment] PORTONE_CHANNEL_KEY and PORTONE_BILLING_CHANNEL_KEY must be different channels.');
    if (!Number.isSafeInteger(amount) || amount < 1) throw new Error('PORTONE_AMOUNT must be a positive integer.');

    // Names of the settings that block this payment type (never their values).
    const missingSettings = (paymentType = 'payment') => [
        ...(['test', 'live'].includes(mode) ? [] : ['PORTONE_MODE (test|live)']),
        ...(providerValid ? [] : ['PORTONE_PG_PROVIDER']),
        ...(String(storeId).trim() ? [] : ['PORTONE_STORE_ID']),
        ...(String(paymentType === 'subscription' ? billingChannelKey : channelKey).trim() ? [] : [paymentType === 'subscription' ? 'PORTONE_BILLING_CHANNEL_KEY' : 'PORTONE_CHANNEL_KEY']),
        ...(String(apiSecret).trim() ? [] : ['PORTONE_API_SECRET'])
    ];
    const ready = (paymentType = 'payment') => missingSettings(paymentType).length === 0;
    for (const type of ['payment', 'subscription']) {
        const missing = missingSettings(type);
        console.info(`[payment] ${type}: ${missing.length ? `DISABLED, missing ${missing.join(', ')}` : `ready (${mode})`}`);
    }
    // Local dev pages (e.g. VS Code Live Server on :5500) may call a backend that is itself running on loopback.
    // The deployed API never matches this branch because its Host header is not loopback.
    const loopbackHost = /^(localhost|127\.0\.0\.1|\[::1\]):\d+$/;
    const devOrigin = /^http:\/\/(localhost|127\.0\.0\.1):(5500|8081)$/;
    const allowedOrigin = (origin, request) => {
        if (typeof origin !== 'string') return false;
        if (allowedOrigins.includes(origin)) return true;
        const host = request.headers.host || '';
        return loopbackHost.test(host) && (origin === `http://${host}` || devOrigin.test(origin));
    };
    const cookieOptions = request => `HttpOnly; Path=/api/payment; Max-Age=${SESSION_TTL_MS / 1000}; SameSite=Lax${request.socket.encrypted || request.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`;
    const cookieToken = request => (request.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${SESSION_COOKIE}=`))?.slice(SESSION_COOKIE.length + 1);
    const cleanup = () => {
        const timestamp = now();
        for (const [id, order] of orders) if (order.expiresAt <= timestamp) orders.delete(id);
    };

    const corsHeaders = request => allowedOrigin(request.headers.origin, request) ? {
        'Access-Control-Allow-Origin': request.headers.origin,
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '600',
        Vary: 'Origin'
    } : {};

    async function handle(request, response, pathname) {
        if (!pathname.startsWith('/api/payment/')) return false;
        try {
            return await route(request, response, pathname);
        } catch (error) {
            console.error(`[payment] unexpected error on ${request.method} ${pathname}`, error);
            if (response.headersSent) response.destroy();
            else json(response, 500, { error: '결제 서버에서 오류가 발생했습니다. 잠시 후 다시 시도해 주세요. 고객센터: 070-4010-1147', code: 'PAYMENT_INTERNAL_ERROR' }, corsHeaders(request));
            return true;
        }
    }

    async function route(request, response, pathname) {
        const origin = request.headers.origin;
        const isAllowed = allowedOrigin(origin, request);
        const cors = corsHeaders(request);

        if (request.method === 'OPTIONS') {
            response.writeHead(isAllowed ? 204 : 403, { ...cors, 'Cache-Control': 'no-store' }).end();
            return true;
        }
        if (pathname === '/api/payment/webhook') {
            if (request.method !== 'POST' || !/^application\/json(?:\s*;|$)/i.test(request.headers['content-type'] || '')) {
                json(response, 405, { error: 'JSON POST webhook requests only.' });
                return true;
            }
            let rawBody;
            try { rawBody = await readRaw(request); } catch (error) {
                json(response, error.status || 400, { error: 'Invalid webhook body.' });
                return true;
            }
            const signatureValid = verifyWebhookSignature(rawBody, request.headers, webhookSecret);
            if (!signatureValid) console.warn('[payment] webhook signature unavailable/invalid; relying on PortOne API re-verification.');
            let webhook;
            try { webhook = JSON.parse(rawBody.toString('utf8')); } catch {
                json(response, 400, { error: 'Invalid webhook JSON.' });
                return true;
            }
            const paid = webhook.type === 'Transaction.Paid' || String(webhook.status || '').toLowerCase() === 'paid' || webhook.paymentStatus === 'PAID';
            if (!paid) {
                // 정기결제(빌링키) 자동 청구 실패 웹훅. 정확한 webhook.type 문자열은 PortOne 콘솔에서
                // 실제 수신되는 값으로 재확인이 필요하므로(TODO: 테스트 체크리스트 참고), 문자열
                // 매칭은 힌트로만 쓰고 최종 판단은 항상 PortOne 결제 조회 API 재검증으로 내린다 —
                // 위의 결제완료(Transaction.Paid) 처리와 동일한 신뢰 원칙이다.
                const looksFailed = webhook.type === 'Transaction.Failed' || /fail/i.test(String(webhook.type || '')) ||
                    String(webhook.status || '').toLowerCase() === 'failed' || webhook.paymentStatus === 'FAILED';
                const failedPaymentId = webhook.data?.paymentId || webhook.paymentId || webhook.merchant_uid;
                if (!looksFailed || !failedPaymentId) { json(response, 200, { received: true, ignored: true }); return true; }
                try {
                    const upstream = await fetchImpl(`https://api.portone.io/payments/${encodeURIComponent(failedPaymentId)}`, {
                        headers: { Authorization: `PortOne ${apiSecret}` }, signal: AbortSignal.timeout(10000)
                    });
                    const payment = await upstream.json().catch(() => ({}));
                    const selectedChannel = payment.selectedChannel ?? payment.channel;
                    const email = String(payment.customer?.email || '').trim().toLowerCase();
                    // 정기결제 전용 채널(billingChannelKey)로 들어온 실패만 "구독 자동 청구 실패"로
                    // 취급한다 — 단건 결제 실패는 이 방어 로직의 대상이 아니다.
                    const isSubscriptionCharge = Boolean(billingChannelKey) && selectedChannel?.key === billingChannelKey;
                    if (upstream.ok && payment.status === 'FAILED' && isSubscriptionCharge && email) {
                        await onPaymentFailed({ email, paymentId: failedPaymentId, at: now() });
                    } else {
                        console.warn(`[payment] failure webhook could not be verified/attributed as a subscription charge: paymentId=${failedPaymentId}`);
                    }
                } catch (error) {
                    console.error('[payment] failure webhook verification threw', error);
                }
                json(response, 200, { received: true, ignored: false });
                return true;
            }
            const paymentId = webhook.data?.paymentId || webhook.paymentId || webhook.merchant_uid;
            if (!paymentId) { json(response, 400, { error: 'Webhook has no paymentId.' }); return true; }
            try {
                const upstream = await fetchImpl(`https://api.portone.io/payments/${encodeURIComponent(paymentId)}`, {
                    headers: { Authorization: `PortOne ${apiSecret}` }, signal: AbortSignal.timeout(10000)
                });
                const payment = await upstream.json().catch(() => ({}));
                const selectedChannel = payment.selectedChannel ?? payment.channel;
                const customer = payment.customer || {};
                const rawPaymentMethod = payment.paymentMethod?.type ?? payment.method?.type ?? 'UNKNOWN';
                const paymentMethod = rawPaymentMethod === 'PaymentMethodCard' ? 'CARD' : rawPaymentMethod;
                const email = String(customer.email || '').trim().toLowerCase();
                if (!upstream.ok || payment.status !== 'PAID' || payment.id !== paymentId || payment.amount?.total !== amount ||
                    payment.currency !== 'KRW' || payment.orderName !== PRODUCT_NAME ||
                    selectedChannel?.type !== (mode === 'test' ? 'TEST' : 'LIVE') || !email) {
                    console.error(`[payment] webhook could not verify paymentId=${paymentId}: ${JSON.stringify({
                        upstreamOk: upstream.ok, upstreamStatus: upstream.status, paymentStatus: payment.status,
                        idMatch: payment.id === paymentId, amount: payment.amount?.total, expectedAmount: amount,
                        currency: payment.currency, orderName: payment.orderName, channelType: selectedChannel?.type,
                        expectedChannelType: mode === 'test' ? 'TEST' : 'LIVE', hasEmail: Boolean(email)
                    })}`);
                    json(response, 409, { error: 'Webhook payment could not be verified.' });
                    return true;
                }
                // 정기결제 갱신(빌링키 자동 청구)도 같은 웹훅으로 들어오는데, 어느 채널로 결제됐는지를
                // 보지 않으면 전부 단건 결제로 분류돼 프로필의 "다음 결제 예정일" 표시가 틀어진다.
                const isSubscriptionCharge = Boolean(billingChannelKey) && selectedChannel?.key === billingChannelKey;
                await onPaid?.({
                    email, paymentId, paymentType: isSubscriptionCharge ? 'subscription' : 'payment', at: now(),
                    buyerName: customer.fullName || customer.name || '', amount: payment.amount.total,
                    payMethod: paymentMethod, paidAt: payment.paidAt || webhook.timestamp || new Date().toISOString()
                });
                json(response, 200, { received: true, status: 'PAID', paymentId });
            } catch (error) {
                console.error('[payment] webhook processing failed', error);
                json(response, 500, { error: 'Webhook processing failed.' });
            }
            return true;
        }
        if (!isAllowed) {
            json(response, 403, { error: '요청한 페이지에서 결제에 접근할 수 없습니다.' });
            return true;
        }
        if (pathname === '/api/payment/config' && request.method === 'GET') {
            json(response, 200, {
                enabled: ready(),
                mode: mode === 'live' ? 'live' : 'test',
                productName: PRODUCT_NAME,
                amount,
                pgProvider,
                billingEnabled: ready('subscription'),
                ...(ready() ? { storeId, channelKey } : {})
            }, cors);
            return true;
        }
        if (!['/api/payment/orders', '/api/payment/verify', '/api/payment/billing/verify'].includes(pathname)) {
            json(response, 404, { error: '결제 API 경로를 찾을 수 없습니다.' }, cors);
            return true;
        }
        if (request.method !== 'POST') {
            json(response, 405, { error: '지원하지 않는 요청입니다.' }, { ...cors, Allow: 'POST, OPTIONS' });
            return true;
        }
        if (!/^application\/json(?:\s*;|$)/i.test(request.headers['content-type'] || '')) {
            json(response, 415, { error: 'JSON 요청만 허용됩니다.' }, cors);
            request.resume();
            return true;
        }

        let body;
        try {
            body = await readJson(request);
        } catch (error) {
            json(response, error.status || 400, { error: error.status === 413 ? '요청 정보가 너무 큽니다.' : '요청 정보를 확인해 주세요.' }, cors);
            return true;
        }

        cleanup();
        if (pathname === '/api/payment/orders') {
            const paymentType = body.paymentType ?? 'payment';
            if (!['payment', 'subscription'].includes(paymentType)) {
                json(response, 400, { error: '지원하지 않는 결제 유형입니다.' }, cors);
                return true;
            }
            if (!ready(paymentType)) {
                const missing = missingSettings(paymentType);
                console.error(`[payment] ${paymentType} order rejected (503): missing ${missing.join(', ')}`);
                json(response, 503, {
                    error: `${paymentType === 'subscription' ? '정기결제' : '카드결제'} 채널 설정을 확인해 주세요. 고객센터: 070-4010-1147`,
                    code: 'PAYMENT_CONFIGURATION_ERROR',
                    ...(loopbackHost.test(request.headers.host || '') ? { missing } : {})
                }, cors);
                return true;
            }
            const name = typeof body.name === 'string' ? body.name.trim() : '';
            // 로그인 상태면 입력폼 이메일 대신 세션 이메일을 결제 엔티티의 기준으로 쓴다(폼 값이 달라져도
            // hasActiveSubscription 조회가 어긋나지 않게). 단, 카카오 이메일 미동의로 받은 합성 식별자는
            // 실제 수신함이 아니므로 강제하지 않고 사용자가 입력한 영수증 이메일을 그대로 쓰며,
            // 결제 성공 시 그 이메일과 세션 이메일을 연결해 세션 쪽에도 권한이 반영되게 한다.
            const session = getSession(request);
            const formEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
            const sessionEmail = session?.email ? String(session.email).trim().toLowerCase() : '';
            const sessionEmailIsFallback = fallbackSessionEmail.test(sessionEmail);
            const email = sessionEmail && !sessionEmailIsFallback ? sessionEmail : formEmail;
            const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
            const digits = phone.replace(/\D/g, '');
            if (!body.privacyConsent || !body.termsConsent || (paymentType === 'subscription' && body.billingConsent !== true) || !name || name.length > 30 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || digits.length < 9 || digits.length > 15) {
                json(response, 400, { error: '성함, 연락처, 이메일과 필수 약관 동의를 확인해 주세요.' }, cors);
                return true;
            }
            if (sessionEmail && email !== sessionEmail) linkEmails({ receiptEmail: email, sessionEmail });
            const timestamp = Math.max(now(), lastOrderTimestamp + 1);
            lastOrderTimestamp = timestamp;
            const orderId = `order_${timestamp}`;
            const token = randomBytes(32).toString('base64url');
            orders.set(orderId, {
                name,
                email,
                phone,
                paymentType,
                channelKey: paymentType === 'subscription' ? billingChannelKey : channelKey,
                status: 'PENDING',
                expiresAt: timestamp + SESSION_TTL_MS
            });
            json(response, 201, {
                orderId,
                orderName: paymentType === 'subscription' ? `${PRODUCT_NAME} 월 구독` : PRODUCT_NAME,
                amount,
                currency: 'CURRENCY_KRW',
                payMethod: 'CARD',
                pgProvider,
                storeId,
                paymentType,
                email,
                channelKey: orders.get(orderId).channelKey
            }, { ...cors, 'Set-Cookie': `${SESSION_COOKIE}=${token}; ${cookieOptions(request)}` });
            orders.get(orderId).sessionToken = token;
            return true;
        }

        const isBilling = pathname === '/api/payment/billing/verify';
        const orderId = typeof (isBilling ? body.issueId : body.paymentId) === 'string' ? (isBilling ? body.issueId : body.paymentId) : '';
        const order = orders.get(orderId);
        const token = cookieToken(request);
        if (!/^order_\d{13}$/.test(orderId) || !order || !token || token !== order.sessionToken) {
            json(response, 401, { error: '결제 세션이 만료되었습니다. 신청 정보를 다시 입력해 주세요.' }, cors);
            return true;
        }
        if ((order.paymentType === 'subscription') !== isBilling) {
            json(response, 400, { error: '주문 유형과 결제 확인 경로가 일치하지 않습니다.' }, cors);
            return true;
        }
        if (isBilling) {
            const billingKey = typeof body.billingKey === 'string' ? body.billingKey : '';
            if (!billingKey || billingKey.length > 512) {
                json(response, 400, { error: '카드 인증 결과를 확인해 주세요.' }, cors);
                return true;
            }
            try {
                const upstream = await fetchImpl(`https://api.portone.io/billing-keys/${encodeURIComponent(billingKey)}?storeId=${encodeURIComponent(storeId)}`, {
                    headers: { Authorization: `PortOne ${apiSecret}` },
                    signal: AbortSignal.timeout(10000)
                });
                if (!upstream.ok) {
                    json(response, 402, { error: '정기결제 카드 인증을 확인하지 못했습니다.' }, cors);
                    return true;
                }
                const info = await upstream.json();
                if (info.status !== 'ISSUED' || info.billingKey !== billingKey || info.storeId !== storeId ||
                    info.issueId !== orderId || info.customer?.id !== orderId ||
                    !info.channels?.some(channel => channel.key === order.channelKey && apiPgProviders.includes(channel.pgProvider) && channel.type === (mode === 'test' ? 'TEST' : 'LIVE')) ||
                    (info.methods && !info.methods.some(method => method.type === 'BillingKeyPaymentMethodCard'))) {
                    json(response, 409, { error: '카드 인증 정보가 신청 내용과 일치하지 않습니다.' }, cors);
                    return true;
                }
                order.status = 'BILLING_AUTHENTICATED';
                // 카드사/끝자리 표시용 라벨. PortOne 응답의 정확한 카드 정보 필드명은 실제 테스트
                // 응답으로 재확인이 필요해(TODO: 테스트 체크리스트 참고) 여러 후보 경로를 방어적으로
                // 시도하고, 하나도 안 맞으면 조용히 null로 둔다(화면은 기존처럼 'CARD'만 보여줌).
                const cardInfo = info.methods?.find(method => method.type === 'BillingKeyPaymentMethodCard')?.card
                    ?? info.methods?.[0]?.card ?? null;
                const cardLabel = cardInfo
                    ? [cardInfo.publisher || cardInfo.issuer || cardInfo.name, cardInfo.number].filter(Boolean).join(' ') || null
                    : null;
                await onBillingMethodUpdated({ email: order.email, paymentMethod: 'CARD', billingKey, cardLabel, at: now() });
                // 결제 실패 유예(PAST_DUE) 중이거나 유예가 끝나 정지(SUSPENDED)된 회원이 카드를 바꾼 경우,
                // 바꾸자마자 미납분을 즉시 재청구해서 정상(PAID) 상태로 바로 복구한다 — 다음 정기 결제일까지 기다리게 하지 않는다.
                let recovered = false;
                const recoveryEntitlement = getEntitlement?.(order.email);
                if (['PAST_DUE', 'SUSPENDED'].includes(recoveryEntitlement?.status)) {
                    try {
                        const retryPaymentId = `retry_${orderId}_${now()}`;
                        const charge = await chargeBillingKey({ paymentId: retryPaymentId, billingKey, email: order.email, buyerName: order.name });
                        if (charge?.ok) {
                            await onPaid?.({ email: order.email, paymentId: retryPaymentId, paymentType: 'subscription', at: now(), buyerName: order.name, amount, payMethod: 'CARD', paidAt: charge.paidAt || new Date().toISOString() });
                            recovered = true;
                        }
                    } catch (error) {
                        console.error('[payment] immediate recovery charge after card change failed', error);
                    }
                }
                json(response, 200, { orderId, status: order.status, email: order.email, recovered }, cors);
            } catch {
                json(response, 502, { error: '카드 인증 확인에 실패했습니다. 잠시 후 다시 시도해 주세요.' }, cors);
            }
            return true;
        }
            if (order.status === 'PAID' && order.entitlementGranted) {
            json(response, 200, { success: true, orderId, amount, email: order.email, status: 'PAID' }, cors);
            return true;
        }

        try {
            // PortOne이 결제를 승인한 직후에는 조회 API가 아주 짧게(초 단위) 전파 지연으로
            // 404/5xx를 돌려줄 수 있다. 그걸 "결제 안 됨"으로 오판하지 않도록 몇 번 더 시도한다.
            let upstream;
            const maxAttempts = 3;
            for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
                upstream = await fetchImpl(`https://api.portone.io/payments/${encodeURIComponent(orderId)}`, {
                    headers: { Authorization: `PortOne ${apiSecret}` },
                    signal: AbortSignal.timeout(10000)
                });
                if (upstream.ok) break;
                const upstreamBody = await upstream.clone().text().catch(() => '');
                console.error(`[payment] PortOne payment lookup failed (attempt ${attempt}/${maxAttempts}): orderId=${orderId} status=${upstream.status} body=${upstreamBody}`);
                const transient = upstream.status === 404 || upstream.status >= 500;
                if (!transient || attempt === maxAttempts) break;
                await new Promise(resolve => setTimeout(resolve, attempt * 500));
            }
            if (!upstream.ok) {
                json(response, 402, { error: '결제가 확인되지 않았습니다. 결제창에서 다시 시도해 주세요.' }, cors);
                return true;
            }
            const payment = await upstream.json();
            if (payment.status !== 'PAID') {
                // Not a data mismatch: PortOne itself says no money moved yet (READY/FAILED/CANCELLED...).
                // Clients use this to tell a misreported SDK cancel apart from a genuinely unpaid order.
                console.error(`[payment] order ${orderId} not yet PAID at PortOne: status=${payment.status ?? 'UNKNOWN'}`);
                json(response, 402, { error: '결제가 완료되지 않았습니다. 결제창에서 다시 시도해 주세요.', status: payment.status ?? 'UNKNOWN' }, cors);
                return true;
            }
            const selectedChannel = payment.selectedChannel ?? payment.channel;
            const customer = payment.customer || {};
            // PortOne V2's REST API reports card payments as "PaymentMethodCard" (its class-style enum), not
            // the plain "CARD" we store/compare against elsewhere — normalize so the verification below (and
            // onPaid's recorded payMethod) doesn't false-positive-reject a payment that is actually fine.
            const rawPaymentMethodType = payment.paymentMethod?.type ?? payment.method?.type;
            const paymentMethodType = rawPaymentMethodType === 'PaymentMethodCard' ? 'CARD' : rawPaymentMethodType;
            const matchingCustomer = (!customer.email || customer.email.trim().toLowerCase() === order.email) &&
                (!customer.fullName || customer.fullName.trim() === order.name) &&
                (!customer.phoneNumber || normalizePhone(customer.phoneNumber) === normalizePhone(order.phone));
            if (payment.id !== orderId || payment.amount?.total !== amount ||
                payment.currency !== 'KRW' || payment.orderName !== PRODUCT_NAME ||
                selectedChannel?.type !== (mode === 'test' ? 'TEST' : 'LIVE') ||
                (paymentMethodType && paymentMethodType !== 'CARD') || !matchingCustomer) {
                console.error(`[payment] order ${orderId} verification mismatch: ${JSON.stringify({
                    idMatch: payment.id === orderId, amount: payment.amount?.total, expectedAmount: amount,
                    currency: payment.currency, orderName: payment.orderName, channelType: selectedChannel?.type,
                    expectedChannelType: mode === 'test' ? 'TEST' : 'LIVE', paymentMethodType, matchingCustomer,
                    customerEmail: customer.email, orderEmail: order.email, customerName: customer.fullName, orderName_: order.name,
                    customerPhone: customer.phoneNumber, orderPhone: order.phone
                })}`);
                json(response, 409, { error: '결제 정보가 신청 내용과 일치하지 않아 완료할 수 없습니다. 고객센터에 문의해 주세요.' }, cors);
                return true;
            }
            await onPaid?.({ email: order.email, paymentId: orderId, paymentType: order.paymentType, at: now(), buyerName: order.name, amount: payment.amount.total, payMethod: paymentMethodType || 'CARD', paidAt: payment.paidAt || new Date().toISOString() });
            order.status = 'PAID';
            order.entitlementGranted = true;
            json(response, 200, { success: true, orderId, amount, email: order.email, status: 'PAID' }, cors);
        } catch (error) {
            console.error(`[payment] order ${orderId} verification threw`, error);
            json(response, 502, { error: '결제 확인에 실패했습니다. 잠시 후 다시 확인해 주세요.' }, cors);
        }
        return true;
    }

    // 저장해 둔 빌링키로 서버가 직접 재청구한다(정기결제 실패 후 자동 재시도, 또는 카드 변경 직후
    // 즉시 복구용). PortOne V2 REST API 엔드포인트/응답 필드명은 문서 기준으로 작성했지만 실제
    // 라이브 호출로 검증된 적은 없으니, 처음 쓰기 전에 반드시 테스트 모드로 한 번 확인할 것
    // (TODO: 테스트 체크리스트의 "자동 재결제 검증" 항목 참고, 문서: PortOne V2 REST API
    // "빌링키 결제" — POST /payments/{paymentId}/billing-key).
    async function chargeBillingKey({ paymentId, billingKey, email, buyerName }) {
        if (!billingKey) return { ok: false, reason: 'NO_BILLING_KEY' };
        try {
            const upstream = await fetchImpl(`https://api.portone.io/payments/${encodeURIComponent(paymentId)}/billing-key`, {
                method: 'POST',
                headers: { Authorization: `PortOne ${apiSecret}`, 'Content-Type': 'application/json' },
                // PortOne V2 "빌링키 결제" 요청 바디(BillingKeyPaymentInput)는 storeId/channelKey를
                // 필수로 요구한다 — 둘 다 빠져 있으면 요청 자체가 거부된다. channelKey는 이 빌링키가
                // 발급될 때 쓰인 정기결제 채널(billingChannelKey)과 같아야 한다.
                body: JSON.stringify({
                    storeId,
                    billingKey,
                    channelKey: billingChannelKey,
                    orderName: `${PRODUCT_NAME} 월 구독`,
                    customer: { id: paymentId, email, fullName: buyerName || undefined },
                    amount: { total: amount },
                    currency: 'KRW'
                }),
                signal: AbortSignal.timeout(15000)
            });
            // 응답은 결제 객체 자체가 아니라 { payment: {...} } 래퍼(PayWithBillingKeyResponse)다.
            const body = await upstream.json().catch(() => ({}));
            const payment = body.payment ?? body;
            if (!upstream.ok || payment.status !== 'PAID') {
                console.warn(`[payment] billing-key charge not PAID: paymentId=${paymentId} status=${payment.status ?? upstream.status}`);
                return { ok: false, reason: payment.status || `HTTP_${upstream.status}`, raw: payment };
            }
            return { ok: true, paymentId, paidAt: payment.paidAt || new Date().toISOString(), raw: payment };
        } catch (error) {
            console.error(`[payment] billing-key charge threw for paymentId=${paymentId}`, error);
            return { ok: false, reason: 'REQUEST_FAILED' };
        }
    }

    return { handle, chargeBillingKey };
}

module.exports = { createPaymentApi };
