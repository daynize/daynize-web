const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createRelayServer } = require('../server');

const authOptions = {
    kakaoClientId: 'kakao-client',
    kakaoClientSecret: 'kakao-secret',
    kakaoRedirectUri: 'https://api.daynize.co.kr/api/auth/kakao/callback',
    authSessionSecret: 'session-secret-for-tests'
};

async function withServer(context, options = {}) {
    const relay = createRelayServer({ apiKey: 'gemini-test-key', ...authOptions, ...options });
    relay.server.listen(0, '127.0.0.1');
    await once(relay.server, 'listening');
    context.after(() => relay.close());
    return `http://127.0.0.1:${relay.server.address().port}`;
}

const sessionCookieOf = response => response.headers.getSetCookie()
    .find(line => line.startsWith('daynize_session='))?.split(';', 1)[0];

function mockKakaoFetch() {
    return async url => {
        if (url.startsWith('https://kauth.kakao.com/oauth/token')) return Response.json({ access_token: 'token-abc' });
        if (url.startsWith('https://kapi.kakao.com/v2/user/me')) {
            return Response.json({ id: 112233, kakao_account: { email: 'learner@example.com', profile: { nickname: '김하늘' } } });
        }
        return Response.json({ error: 'unexpected upstream' }, { status: 500 });
    };
}

async function loginAndGetCookie(base) {
    const authorize = await fetch(`${base}/api/auth/kakao`, { redirect: 'manual' });
    const stateCookie = authorize.headers.getSetCookie().find(line => line.startsWith('daynize_oauth_state='))?.split(';', 1)[0];
    const state = new URL(authorize.headers.get('location')).searchParams.get('state');
    const callback = await fetch(`${base}/api/auth/kakao/callback?code=abc123&state=${state}`, {
        redirect: 'manual',
        headers: { Cookie: stateCookie }
    });
    return sessionCookieOf(callback);
}

function post(base, cookie, payload) {
    return fetch(`${base}/api/speaking/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
        body: JSON.stringify(payload)
    });
}

test('로그인 사용자가 17장 세트를 완주하면 별점이 저장되고 프로필에 그대로 보임', { timeout: 10000 }, async context => {
    const base = await withServer(context, { authFetchImpl: mockKakaoFetch() });
    const cookie = await loginAndGetCookie(base);
    assert.ok(cookie);

    const response = await post(base, cookie, { verb: 'comply', stars: 2, score: 1840, comboMax: 6, completedAt: '2026-01-01T00:00:00.000Z' });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { saved: true, stars: 2 });

    const profile = await (await fetch(`${base}/api/auth/profile`, { headers: { Cookie: cookie } })).json();
    assert.equal(profile.speakingStats.comply.stars, 2);
    assert.equal(profile.speakingStats.comply.score, 1840);
    assert.equal(profile.speakingStats.comply.comboMax, 6);
});

test('이전보다 낮은 별점으로 재도전해도 최고 별점 기록은 그대로 유지됨', { timeout: 10000 }, async context => {
    const base = await withServer(context, { authFetchImpl: mockKakaoFetch() });
    const cookie = await loginAndGetCookie(base);

    await post(base, cookie, { verb: 'comply', stars: 3, score: 2200, comboMax: 17, completedAt: '2026-01-01T00:00:00.000Z' });
    const retry = await post(base, cookie, { verb: 'comply', stars: 1, score: 1000, comboMax: 3, completedAt: '2026-01-02T00:00:00.000Z' });
    assert.equal(retry.status, 200);
    assert.deepEqual(await retry.json(), { saved: true, stars: 3 });

    const profile = await (await fetch(`${base}/api/auth/profile`, { headers: { Cookie: cookie } })).json();
    assert.equal(profile.speakingStats.comply.stars, 3);
});

test('비로그인 상태로 호출해도 204로 조용히 처리됨(에러 없음)', { timeout: 10000 }, async context => {
    const base = await withServer(context, { authFetchImpl: mockKakaoFetch() });
    const response = await post(base, null, { verb: 'comply', stars: 2, score: 100, comboMax: 2 });
    assert.equal(response.status, 204);
    assert.equal(await response.text(), '');
});

test('유효하지 않은 결과 데이터는 400, GET은 405', { timeout: 10000 }, async context => {
    const base = await withServer(context, { authFetchImpl: mockKakaoFetch() });
    const cookie = await loginAndGetCookie(base);

    const badStars = await post(base, cookie, { verb: 'comply', stars: 9, score: 100, comboMax: 2 });
    assert.equal(badStars.status, 400);

    const badVerb = await post(base, cookie, { verb: '../etc', stars: 2, score: 100, comboMax: 2 });
    assert.equal(badVerb.status, 400);

    const wrongMethod = await fetch(`${base}/api/speaking/complete`, { method: 'GET', headers: { Cookie: cookie } });
    assert.equal(wrongMethod.status, 405);
});
