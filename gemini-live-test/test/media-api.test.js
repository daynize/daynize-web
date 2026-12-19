const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createRelayServer } = require('../server');
const { createStore } = require('../store');
const { classifyKey, presignS3GetUrl } = require('../media-api');

const authOptions = {
    kakaoClientId: 'kakao-client',
    kakaoClientSecret: 'kakao-secret',
    kakaoRedirectUri: 'https://api.daynize.co.kr/api/auth/kakao/callback',
    authSessionSecret: 'session-secret-for-tests'
};
const r2Options = {
    r2AccountId: 'acct123',
    r2AccessKeyId: 'AKIDEXAMPLE',
    r2SecretAccessKey: 'secret-example',
    r2BucketName: 'daynize-media'
};
const EMAIL = 'learner@example.com';
const FIXED_NOW = Date.parse('2026-12-19T03:00:00Z');

async function withServer(context, options = {}) {
    const store = createStore({ path: ':memory:' });
    const relay = createRelayServer({ apiKey: 'gemini-test-key', ...authOptions, ...r2Options, store, authFetchImpl: mockKakaoFetch(), mediaNow: () => FIXED_NOW, ...options });
    relay.server.listen(0, '127.0.0.1');
    await once(relay.server, 'listening');
    context.after(() => relay.close());
    return { base: `http://127.0.0.1:${relay.server.address().port}`, store };
}

function mockKakaoFetch() {
    return async url => {
        if (url.startsWith('https://kauth.kakao.com/oauth/token')) return Response.json({ access_token: 'token-abc' });
        if (url.startsWith('https://kapi.kakao.com/v2/user/me')) {
            return Response.json({ id: 112233, kakao_account: { email: EMAIL, profile: { nickname: '김하늘' } } });
        }
        return Response.json({ error: 'unexpected upstream' }, { status: 500 });
    };
}

async function loginAndGetCookie(base) {
    const authorize = await fetch(`${base}/api/auth/kakao`, { redirect: 'manual' });
    const stateCookie = authorize.headers.getSetCookie().find(line => line.startsWith('daynize_oauth_state='))?.split(';', 1)[0];
    const state = new URL(authorize.headers.get('location')).searchParams.get('state');
    const callback = await fetch(`${base}/api/auth/kakao/callback?code=abc123&state=${state}`, { redirect: 'manual', headers: { Cookie: stateCookie } });
    return callback.headers.getSetCookie().find(line => line.startsWith('daynize_session='))?.split(';', 1)[0];
}

const signed = (base, key, cookie, extra = {}) => fetch(`${base}/api/media/signed-url?key=${encodeURIComponent(key)}`, {
    headers: { ...(cookie ? { Cookie: cookie } : {}), ...extra }
});

test('AWS 문서의 presigned URL 예제와 서명이 똑같이 나옴', () => {
    const url = presignS3GetUrl({
        host: 'examplebucket.s3.amazonaws.com', region: 'us-east-1', canonicalUri: '/test.txt',
        accessKeyId: 'AKIAIOSFODNN7EXAMPLE', secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
        expiresIn: 86400, now: Date.parse('2013-05-24T00:00:00Z')
    });
    assert.equal(new URL(url).searchParams.get('X-Amz-Signature'), 'aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404');
});

test('비로그인 → 401', async context => {
    const { base } = await withServer(context);
    const response = await signed(base, 'verbs/care.mp4');
    assert.equal(response.status, 401);
    assert.equal((await response.json()).accessRequired, 'login');
});

test('로그인했지만 이용권 없음(GUEST) → 402', async context => {
    const { base } = await withServer(context);
    const cookie = await loginAndGetCookie(base);
    const response = await signed(base, 'basic-course-20/renders/basic-01.mp4', cookie);
    assert.equal(response.status, 402);
    assert.equal((await response.json()).accessRequired, 'subscription');
});

test('회수(REVOKED) 회원 → 402', async context => {
    const { base, store } = await withServer(context);
    const cookie = await loginAndGetCookie(base);
    store.grantActiveSubscription({ email: EMAIL, source: 'manual-cli' });
    assert.equal((await signed(base, 'daily/daily-01.mp4', cookie)).status, 200);
    store.revokeSubscription(EMAIL);
    assert.equal((await signed(base, 'daily/daily-01.mp4', cookie)).status, 402);
});

test('30일 이용권이 끝난 회원 → 402', async context => {
    const { base, store } = await withServer(context);
    const cookie = await loginAndGetCookie(base);
    store.grantActiveSubscription({ email: EMAIL, source: 'payment', at: Date.now() - 31 * 86400000 });
    assert.equal((await signed(base, 'verbs/care.mp4', cookie)).status, 402);
});

test('활성 회원 → 1시간짜리 R2 presigned URL', async context => {
    const { base, store } = await withServer(context);
    const cookie = await loginAndGetCookie(base);
    store.grantActiveSubscription({ email: EMAIL, source: 'payment' });
    const response = await signed(base, 'basic-course-20/renders/basic-02_v2.mp4', cookie);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const body = await response.json();
    const url = new URL(body.url);
    assert.equal(url.origin, 'https://acct123.r2.cloudflarestorage.com');
    assert.equal(url.pathname, '/daynize-media/basic-course-20/renders/basic-02_v2.mp4');
    assert.equal(url.searchParams.get('X-Amz-Expires'), '3600');
    assert.equal(url.searchParams.get('X-Amz-Date'), '20261219T030000Z');
    assert.equal(url.searchParams.get('X-Amz-Credential'), 'AKIDEXAMPLE/20261219/auto/s3/aws4_request');
    assert.match(url.searchParams.get('X-Amz-Signature'), /^[0-9a-f]{64}$/);
    assert.equal(body.expiresIn, 3600);
    assert.equal(body.expiresAt, FIXED_NOW + 3600 * 1000);
    assert.ok(!JSON.stringify(body).includes('secret-example'), '비밀키가 응답에 들어가면 안 됨');
});

test('영구(관리자 부여) 회원도 발급됨', async context => {
    const { base, store } = await withServer(context);
    const cookie = await loginAndGetCookie(base);
    store.grantActiveSubscription({ email: EMAIL, source: 'manual-cli' });
    assert.equal((await signed(base, 'field-specific/field-01.mp4', cookie)).status, 200);
});

test('잘못된 key → 400 / 허용 밖 폴더 → 403 (로그인한 활성 회원이어도)', async context => {
    const { base, store } = await withServer(context);
    const cookie = await loginAndGetCookie(base);
    store.grantActiveSubscription({ email: EMAIL, source: 'manual-cli' });
    for (const key of ['../secret.mp4', 'verbs/../admin/x.mp4', '/verbs/care.mp4', 'verbs//care.mp4', 'verbs\\care.mp4',
        'verbs/care.txt', 'verbs/care', '', 'verbs/%2e%2e/x.mp4', `verbs/${'a'.repeat(300)}.mp4`]) {
        assert.equal((await signed(base, key, cookie)).status, 400, key);
    }
    for (const key of ['private/backup.mp4', 'admin/x.mp4', 'IMAGE/a.mp4']) {
        assert.equal((await signed(base, key, cookie)).status, 403, key);
    }
    assert.equal((await fetch(`${base}/api/media/signed-url`, { headers: { Cookie: cookie } })).status, 400);
});

test('사용법 안내 영상(onboarding/)은 로그인 없이 발급', async context => {
    const { base } = await withServer(context);
    const response = await signed(base, 'onboarding/daynize-guide.mp4');
    assert.equal(response.status, 200);
    assert.equal(new URL((await response.json()).url).pathname, '/daynize-media/onboarding/daynize-guide.mp4');
});

test('R2 환경변수가 없으면 활성 회원에게 503 (프론트는 기존 공개 URL로 재생)', async context => {
    const { base, store } = await withServer(context, { r2AccountId: '', r2AccessKeyId: '', r2SecretAccessKey: '', r2BucketName: '' });
    const cookie = await loginAndGetCookie(base);
    store.grantActiveSubscription({ email: EMAIL, source: 'manual-cli' });
    assert.equal((await signed(base, 'verbs/care.mp4', cookie)).status, 503);
    assert.equal((await signed(base, 'verbs/care.mp4')).status, 401, '설정이 없어도 권한 판정이 먼저');
});

test('CORS: 허용된 사이트만 쿠키 포함 요청 허용, POST는 405', async context => {
    const { base } = await withServer(context, { allowedOrigins: ['https://www.daynize.co.kr'] });
    const ok = await fetch(`${base}/api/media/signed-url?key=verbs/care.mp4`, { method: 'OPTIONS', headers: { Origin: 'https://www.daynize.co.kr' } });
    assert.equal(ok.status, 204);
    assert.equal(ok.headers.get('access-control-allow-origin'), 'https://www.daynize.co.kr');
    assert.equal(ok.headers.get('access-control-allow-credentials'), 'true');
    const evil = await fetch(`${base}/api/media/signed-url?key=verbs/care.mp4`, { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } });
    assert.equal(evil.status, 403);
    const denied = await signed(base, 'verbs/care.mp4', null, { Origin: 'https://evil.example' });
    assert.equal(denied.headers.get('access-control-allow-origin'), null);
    assert.equal((await fetch(`${base}/api/media/signed-url?key=verbs/care.mp4`, { method: 'POST' })).status, 405);
});

test('courses.json·index.html의 모든 R2 영상 key가 허용 목록을 통과함', async () => {
    const fs = require('node:fs');
    const path = require('node:path');
    const root = path.join(__dirname, '..', '..');
    const text = fs.readFileSync(path.join(root, 'courses.json'), 'utf8') + fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const keys = [...text.matchAll(/https:\/\/pub-0e9dc9c0460d43219870328d8caf683d\.r2\.dev\/([^"'`?\s]+\.mp4)/g)].map(m => m[1]);
    const verbs = ['care', 'bring', 'catch', 'check', 'clear', 'come', 'get', 'give', 'go', 'hold', 'look', 'make', 'pick', 'put', 'run', 'set', 'take', 'turn'].map(w => `verbs/${w}.mp4`);
    assert.ok(keys.length >= 44, `found ${keys.length}`);
    for (const key of [...keys, ...verbs]) assert.equal(classifyKey(key).status, 'valid', key);
});
