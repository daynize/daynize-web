const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createRelayServer } = require('../server');
const { createStore } = require('../store');
const { validateGenerated, normalizeWord } = require('../verb-lookup-api');

const LOOKUP = '/api/verb-dictionary/lookup';

const EMIT = {
    is_verb: true,
    forms: ['emit', 'emits', 'emitted', 'emitted', 'emitting'],
    meaning_ko: '방출하다·내뿜다',
    example_en: 'a strange sound',
    example_ko: '이상한 소리를 내다'
};

// Gemini generateContent 응답을 흉내 낸다. calls로 몇 번 불렸는지, 어떤 단어로 불렸는지 확인한다.
function mockGemini(outputs = {}, { delayMs = 0, status = 200, statuses = [] } = {}) {
    const calls = [];
    const fetchImpl = async (url, init) => {
        assert.match(url, /^https:\/\/generativelanguage\.googleapis\.com\/v1beta\/models\/[^/]+:generateContent\?key=/);
        const body = JSON.parse(init.body);
        const word = /단어: "([^"]+)"/.exec(body.contents[0].parts[0].text)[1];
        const ja = body.systemInstruction.parts[0].text.includes('일본인');
        calls.push(ja ? `ja:${word}` : word);
        if (delayMs) await new Promise(resolve => setTimeout(resolve, delayMs));
        const current = statuses.length ? statuses.shift() : status;
        if (current !== 200) return new Response('upstream error', { status: current });
        const output = (ja ? outputs[`ja:${word}`] : outputs[word]) ?? { is_verb: false, forms: [word], meaning_ko: '', example_en: '', example_ko: '' };
        const text = typeof output === 'string' ? output : JSON.stringify(output);
        return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
    };
    return { fetchImpl, calls };
}

async function withServer(context, options = {}) {
    const store = options.store ?? createStore();
    const relay = createRelayServer({ apiKey: 'gemini-test-key', store, disablePastDueScheduler: true, trustProxyHeaders: false, ...options });
    relay.server.listen(0, '127.0.0.1');
    await once(relay.server, 'listening');
    context.after(() => relay.close());
    return { base: `http://127.0.0.1:${relay.server.address().port}`, store };
}

test('처음 보는 동사는 AI로 한 번 만들고 저장한 뒤, 다음부터는 저장된 값을 돌려준다', async context => {
    const gemini = mockGemini({ emit: EMIT });
    const { base, store } = await withServer(context, { verbLookupFetchImpl: gemini.fetchImpl });

    const first = await fetch(`${base}${LOOKUP}?word=emit`);
    assert.equal(first.status, 200);
    const firstBody = await first.json();
    assert.deepEqual(firstBody, {
        word: 'emit', lang: 'ko', isVerb: true, source: 'ai', status: 'auto',
        entry: { b: 'emit', f: ['emit', 'emits', 'emitted', 'emitted', 'emitting'], k: '방출하다·내뿜다', c: 'a strange sound', ck: '이상한 소리를 내다' }
    });

    const second = await fetch(`${base}${LOOKUP}?word=EMIT`);
    assert.equal(second.status, 200);
    const secondBody = await second.json();
    assert.equal(secondBody.source, 'cache');
    assert.deepEqual(secondBody.entry, firstBody.entry);
    assert.match(second.headers.get('cache-control'), /max-age=3600/);
    assert.deepEqual(gemini.calls, ['emit'], 'AI는 처음 한 번만 불려야 한다');
    assert.equal(store.getVerbLookup('emit', 'ko').status, 'auto');
});

test('동사가 아니라는 판정도 저장해서 같은 단어로 AI를 다시 부르지 않는다', async context => {
    const gemini = mockGemini();
    const { base } = await withServer(context, { verbLookupFetchImpl: gemini.fetchImpl });
    for (let i = 0; i < 2; i += 1) {
        const response = await fetch(`${base}${LOOKUP}?word=desk`);
        assert.equal(response.status, 200);
        const body = await response.json();
        assert.equal(body.isVerb, false);
        assert.equal(body.entry, null);
    }
    assert.deepEqual(gemini.calls, ['desk']);
});

test('형식이 틀린 AI 출력은 저장하지 않고 502로 알린다(다음 검색 때 다시 시도)', async context => {
    const bad = { ...EMIT, meaning_ko: 'emit하다' };
    const gemini = mockGemini({ emit: bad });
    const { base, store } = await withServer(context, { verbLookupFetchImpl: gemini.fetchImpl });
    const response = await fetch(`${base}${LOOKUP}?word=emit`);
    assert.equal(response.status, 502);
    assert.equal(store.getVerbLookup('emit', 'ko'), null);
    await fetch(`${base}${LOOKUP}?word=emit`);
    assert.equal(gemini.calls.length, 2);
});

test('JSON이 아닌 AI 출력과 AI 서버 오류도 502이며 저장하지 않는다', async context => {
    const broken = mockGemini({ emit: 'not json' });
    const { base, store } = await withServer(context, { verbLookupFetchImpl: broken.fetchImpl });
    assert.equal((await fetch(`${base}${LOOKUP}?word=emit`)).status, 502);
    assert.equal(store.getVerbLookup('emit', 'ko'), null);

    const down = mockGemini({}, { status: 500 });
    const second = await withServer(context, { verbLookupFetchImpl: down.fetchImpl });
    assert.equal((await fetch(`${second.base}${LOOKUP}?word=occur`)).status, 502);
});

test('잘못된 단어·언어·메서드는 AI를 부르지 않고 거절한다', async context => {
    const gemini = mockGemini();
    const { base } = await withServer(context, { verbLookupFetchImpl: gemini.fetchImpl });
    for (const word of ['', '방출', 'emit1', 'a'.repeat(31), 'emit;drop', 'look into it']) {
        const response = await fetch(`${base}${LOOKUP}?word=${encodeURIComponent(word)}`);
        assert.equal(response.status, 400, `"${word}"는 거절되어야 한다`);
    }
    assert.equal((await fetch(`${base}${LOOKUP}?word=emit&lang=fr`)).status, 400);
    assert.equal((await fetch(`${base}${LOOKUP}?word=emit`, { method: 'POST' })).status, 405);
    assert.deepEqual(gemini.calls, []);
});

test('같은 단어가 동시에 들어와도 AI는 한 번만 부른다', async context => {
    const gemini = mockGemini({ emit: EMIT }, { delayMs: 50 });
    const { base } = await withServer(context, { verbLookupFetchImpl: gemini.fetchImpl });
    const responses = await Promise.all(Array.from({ length: 5 }, () => fetch(`${base}${LOOKUP}?word=emit`)));
    assert.ok(responses.every(response => response.status === 200));
    assert.deepEqual(gemini.calls, ['emit']);
});

test('AI 생성은 접속자별로 제한하지만, 저장된 단어 조회는 제한하지 않는다', async context => {
    const gemini = mockGemini({ emit: EMIT });
    const { base } = await withServer(context, { verbLookupFetchImpl: gemini.fetchImpl, verbLookupPerClientPerHour: 2 });
    assert.equal((await fetch(`${base}${LOOKUP}?word=emit`)).status, 200);
    assert.equal((await fetch(`${base}${LOOKUP}?word=desk`)).status, 200);
    const limited = await fetch(`${base}${LOOKUP}?word=chair`);
    assert.equal(limited.status, 429);
    assert.equal(limited.headers.get('retry-after'), '600');
    for (let i = 0; i < 5; i += 1) assert.equal((await fetch(`${base}${LOOKUP}?word=emit`)).status, 200);
    assert.deepEqual(gemini.calls, ['emit', 'desk']);
});

test('하루 전체 생성 한도를 넘으면 429', async context => {
    const gemini = mockGemini({ emit: EMIT });
    const { base } = await withServer(context, { verbLookupFetchImpl: gemini.fetchImpl, verbLookupDailyLimit: 1 });
    assert.equal((await fetch(`${base}${LOOKUP}?word=emit`)).status, 200);
    assert.equal((await fetch(`${base}${LOOKUP}?word=occur`)).status, 429);
});

test('관리자가 확인한(reviewed) 값은 그대로 돌려주고, AI 결과로 덮어쓰지 않는다', async context => {
    const store = createStore();
    store.saveVerbLookup({ word: 'emit', lang: 'ko', isVerb: true, entry: { b: 'emit', f: EMIT.forms, k: '내뿜다', c: 'light', ck: '빛을 내뿜다' } });
    assert.equal(store.saveVerbLookup({ word: 'emit', lang: 'ko', isVerb: false }), false, '이미 있는 단어는 덮어쓰지 않는다');
    const gemini = mockGemini({ emit: EMIT });
    const { base } = await withServer(context, { store, verbLookupFetchImpl: gemini.fetchImpl });
    const body = await (await fetch(`${base}${LOOKUP}?word=emit`)).json();
    assert.equal(body.entry.k, '내뿜다');
    assert.deepEqual(gemini.calls, []);
});

test('API 키가 없으면 저장된 단어만 돌려주고, 새 단어는 503', async context => {
    const store = createStore();
    store.saveVerbLookup({ word: 'emit', lang: 'ko', isVerb: true, entry: { b: 'emit', f: EMIT.forms, k: '방출하다', c: 'light', ck: '빛을 방출하다' } });
    const { base } = await withServer(context, { store, apiKey: '' });
    assert.equal((await fetch(`${base}${LOOKUP}?word=emit`)).status, 200);
    assert.equal((await fetch(`${base}${LOOKUP}?word=occur`)).status, 503);
});

test('허용된 출처에만 CORS를 열어 준다', async context => {
    const gemini = mockGemini({ emit: EMIT });
    const { base } = await withServer(context, { verbLookupFetchImpl: gemini.fetchImpl, allowedOrigins: ['https://www.daynize.co.kr'] });
    const allowed = await fetch(`${base}${LOOKUP}?word=emit`, { headers: { Origin: 'https://www.daynize.co.kr' } });
    assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://www.daynize.co.kr');
    const other = await fetch(`${base}${LOOKUP}?word=emit`, { headers: { Origin: 'https://evil.example' } });
    assert.equal(other.headers.get('access-control-allow-origin'), null);
    const preflight = await fetch(`${base}${LOOKUP}`, { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } });
    assert.equal(preflight.status, 403);
});

test('검사 규칙: 단어 정리와 AI 출력 검사', () => {
    assert.equal(normalizeWord('  Look   Into '), 'look into');
    assert.equal(normalizeWord('well-being'), 'well-being');
    assert.equal(normalizeWord('emit!'), null);
    assert.deepEqual(validateGenerated('emit', EMIT).entry.f, EMIT.forms);
    assert.ok(validateGenerated('emit', { ...EMIT, forms: ['emits', 'emits', 'emitted', 'emitted', 'emitting'] }).error, '첫 형태는 입력 단어여야 한다');
    assert.ok(validateGenerated('emit', { ...EMIT, forms: EMIT.forms.slice(0, 4) }).error);
    assert.ok(validateGenerated('emit', { ...EMIT, meaning_ko: '방출하기 위해' }).error);
    assert.ok(validateGenerated('emit', { ...EMIT, meaning_ko: '방출' }).error);
    assert.ok(validateGenerated('emit', { ...EMIT, example_ko: 'a sound' }).error);
    assert.ok(validateGenerated('emit', { ...EMIT, example_en: '이상한 소리' }).error);
    assert.equal(validateGenerated('emit', { ...EMIT, example_en: 'a strange sound.' }).entry.c, 'a strange sound');
    const phrasal = { ...EMIT, forms: ['look into', 'looks into', 'looked into', 'looked into', 'looking into'], meaning_ko: '조사하다' };
    assert.ok(!validateGenerated('look into', phrasal).error);
    assert.ok(validateGenerated('look into', { ...phrasal, forms: ['look into', 'looks', 'looked', 'looked', 'looking'] }).error);
    assert.deepEqual(validateGenerated('desk', { is_verb: false, forms: ['desk'], meaning_ko: '', example_en: '', example_ko: '' }), { isVerb: false, entry: null });
});

test('Gemini가 잠깐 붐비면(503) 한 번만 다시 시도한다', async context => {
    const recovered = mockGemini({ emit: EMIT }, { statuses: [503, 200] });
    const { base } = await withServer(context, { verbLookupFetchImpl: recovered.fetchImpl, verbLookupRetryDelayMs: 1 });
    assert.equal((await fetch(`${base}${LOOKUP}?word=emit`)).status, 200);
    assert.deepEqual(recovered.calls, ['emit', 'emit']);

    const stillBusy = mockGemini({ emit: EMIT }, { statuses: [503, 503, 200] });
    const second = await withServer(context, { verbLookupFetchImpl: stillBusy.fetchImpl, verbLookupRetryDelayMs: 1 });
    assert.equal((await fetch(`${second.base}${LOOKUP}?word=emit`)).status, 502);
    assert.equal(stillBusy.calls.length, 2, '두 번째 실패 뒤에는 더 부르지 않는다');
});

test('사람이 주어가 될 수 없는 동사는 사이트와 같은 subject(그것은/그것이/It)를 붙인다', () => {
    const occur = { is_verb: true, person_subject: false, forms: ['occur', 'occurs', 'occurred', 'occurred', 'occurring'], meaning_ko: '일어나다·발생하다', example_en: 'during the meeting', example_ko: '회의 중에 일어나다' };
    assert.deepEqual(validateGenerated('occur', occur).entry.subject, ['그것은', '그것이', 'It']);
    assert.equal(validateGenerated('emit', { ...EMIT, person_subject: true }).entry.subject, undefined);
});

const EMIT_JA = {
    is_verb: true, person_subject: true,
    forms: ['emit', 'emits', 'emitted', 'emitted', 'emitting'],
    meaning_ja: '放出する·発する',
    example_en: 'a strange sound',
    example_ja: '変な音を出す'
};

test('일본판(lang=ja)은 일본어 사전형 뜻·예문으로 따로 만들고 따로 저장한다', async context => {
    const gemini = mockGemini({ emit: EMIT, 'ja:emit': EMIT_JA });
    const { base, store } = await withServer(context, { verbLookupFetchImpl: gemini.fetchImpl });
    const ja = await (await fetch(`${base}${LOOKUP}?word=emit&lang=ja`)).json();
    assert.deepEqual(ja, {
        word: 'emit', lang: 'ja', isVerb: true, source: 'ai', status: 'auto',
        entry: { b: 'emit', f: EMIT.forms, k: '放出する·発する', c: 'a strange sound', ck: '変な音を出す' }
    });
    const ko = await (await fetch(`${base}${LOOKUP}?word=emit`)).json();
    assert.equal(ko.entry.k, '방출하다·내뿜다');
    assert.equal((await (await fetch(`${base}${LOOKUP}?word=emit&lang=ja`)).json()).source, 'cache');
    assert.deepEqual(gemini.calls, ['ja:emit', 'emit']);
    assert.equal(store.getVerbLookup('emit', 'ja').entry.ck, '変な音を出す');
});

test('일본판 검사: 사전형이 아니거나 한국어가 섞이면 거절하고, 사람이 아닌 주어는 それは/それが', () => {
    assert.ok(!validateGenerated('emit', EMIT_JA, 'ja').error);
    assert.ok(validateGenerated('emit', { ...EMIT_JA, meaning_ja: '放出します' }, 'ja').error, 'ます형');
    assert.ok(validateGenerated('emit', { ...EMIT_JA, meaning_ja: '放出' }, 'ja').error, '명사');
    assert.ok(validateGenerated('emit', { ...EMIT_JA, meaning_ja: '방출하다' }, 'ja').error, '한국어');
    assert.ok(validateGenerated('emit', { ...EMIT_JA, example_ja: '変な 音を 出す' }, 'ja').error, '공백');
    assert.ok(validateGenerated('emit', EMIT_JA, 'ko').error, '한국판 필드가 없으면 거절');
    assert.equal(validateGenerated('emit', { ...EMIT_JA, example_ja: '変な音を出す。' }, 'ja').entry.ck, '変な音を出す');
    const occur = { ...EMIT_JA, person_subject: false, forms: ['occur', 'occurs', 'occurred', 'occurred', 'occurring'], meaning_ja: '起こる·発生する', example_en: 'during the meeting', example_ja: '会議中に起こる' };
    assert.deepEqual(validateGenerated('occur', occur, 'ja').entry.subject, ['それは', 'それが', 'It']);
});

test('일본판 사이트 출처는 단어 조회에만 열리고, 다른 API에는 열리지 않는다', async context => {
    const gemini = mockGemini({ 'ja:emit': EMIT_JA });
    const { base } = await withServer(context, { verbLookupFetchImpl: gemini.fetchImpl, allowedOrigins: ['https://www.daynize.co.kr'] });
    for (const origin of ['https://daynize.jp', 'https://www.daynize.jp']) {
        const response = await fetch(`${base}${LOOKUP}?word=emit&lang=ja`, { headers: { Origin: origin } });
        assert.equal(response.headers.get('access-control-allow-origin'), origin);
    }
    const lessonPreflight = await fetch(`${base}/api/lessons/basic-01/view`, { method: 'OPTIONS', headers: { Origin: 'https://www.daynize.jp' } });
    assert.equal(lessonPreflight.status, 403);
    assert.equal(lessonPreflight.headers.get('access-control-allow-origin'), null);
});
