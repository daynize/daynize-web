// 동사활용사전: 내장 207개에 없는 동사를 AI로 한 번 만들어 DB에 저장(캐싱)해 두는 조회 API.
//   GET /api/verb-dictionary/lookup?word=emit[&lang=ko|ja]   (ja: 일본판 daynize.jp — 뜻·예문이 일본어 사전형)
//     → 200 { word, lang, isVerb, entry: { b, f, k, c, ck } | null, source: 'cache' | 'ai', status: 'auto' | 'reviewed' }
// entry 모양은 프론트엔드 verb-dictionary-data.mjs의 VERB_ENTRIES 항목과 같다 —
//   b: 기본형, f: [기본형, 3인칭단수, 과거, 과거분사, -ing], k: 한국어 뜻(· 구분, 첫 항목이 19패턴 어간),
//   c: 예문 완성구(He [VERB] c.), ck: c와 호응하는 한국어 구절(~다),
//   subject(사람이 주어가 될 수 없는 동사만): ['그것은', '그것이', 'It'] (ja: ['それは', 'それが', 'It']).
// 언어마다 따로 만들고 따로 저장한다(verb_lookups의 기본키가 word + lang).
// 같은 단어는 처음 한 번만 AI를 부르고, 그 뒤로는 저장된 값을 그대로 돌려준다. 동사가 아니라는
// 판정도 저장해서 같은 단어로 AI를 다시 부르지 않는다. 다른 *-api.js와 같은 모듈 패턴:
// createVerbLookupApi(options) -> { handle(request, response, pathname) }.

const PATHNAME = '/api/verb-dictionary/lookup';
// 일본판 사이트에서는 이 조회 기능만 부른다(로그인·결제 API는 여전히 한국 출처만 허용).
const JA_SITE_ORIGINS = ['https://daynize.jp', 'https://www.daynize.jp', 'https://daynize-jp.pages.dev'];
const WORD_PATTERN = /^[a-z]+(?:-[a-z]+)?(?: [a-z]+)?$/;
const MAX_WORD_LENGTH = 30;
const REQUEST_TIMEOUT_MS = 20_000;

const COMMON_FIELDS = `- is_verb: 이 단어를 영어 동사(구동사 포함)로 실제로 흔히 쓰면 true. 명사·형용사로만 쓰이거나 영어 단어가 아니면 false.
- forms: [기본형, 3인칭 단수 현재, 과거형, 과거분사, -ing형] 5개. 모두 소문자. 첫 항목은 입력 단어 그대로.
  미국식 표준 철자를 쓰고, 강세에 따른 자음 중복(emit → emitted, emitting / occur → occurred, occurring / visit → visited)과 불규칙 변화를 정확히 지킵니다.
- person_subject: 사람(He)이 이 동사의 자연스러운 주어가 될 수 있으면 true. occur, happen, rust, leak처럼 사람을 주어로 쓰지 않는 동사면 false.
- example_en: person_subject가 true면 "He [동사] ___.", false면 "It [동사] ___." 문장의 빈칸에 들어갈 자연스러운 영어 구절(목적어·부사구). 마침표 없이 2~6단어. 고유명사는 대문자로 씁니다. 예) emit → "a strange sound", arrive → "on time", occur → "during the meeting"`;

const SYSTEM_INSTRUCTION = `당신은 한국인 성인 학습자를 위한 영어 동사활용사전의 편집자입니다.
영어 단어 하나(또는 2단어 구동사)를 받으면 아래 필드를 채운 JSON만 출력합니다. 다른 말은 덧붙이지 않습니다.

${COMMON_FIELDS}
- meaning_ko: 가장 대표적인 뜻 1~3개를 '·'로 이은 한국어 동사 기본형. 각 뜻은 '~다'로 끝나고(예: 방출하다·내뿜다), 영어·괄호·설명을 넣지 않습니다. 첫 번째 뜻이 가장 흔한 뜻이어야 합니다.
- example_ko: example_en과 정확히 호응하는 한국어 구절(주어는 빼고). '~다'로 끝나는 기본형. 예) "이상한 소리를 내다", "제시간에 도착하다", "회의 중에 일어나다"
is_verb가 false이면 forms는 [입력 단어], 나머지 문자열은 빈 문자열로 둡니다.`;

// 일본판: 일본어 활용 엔진(jaVerbClass·jaTeiru 등)은 사전형(辞書形)으로 끝나는 구를 받아 19패턴 문장을 만든다.
const SYSTEM_INSTRUCTION_JA = `당신은 일본인 성인 학습자를 위한 영어 동사활용사전의 편집자입니다.
영어 단어 하나(또는 2단어 구동사)를 받으면 아래 필드를 채운 JSON만 출력합니다. 다른 말은 덧붙이지 않습니다.

${COMMON_FIELDS}
- meaning_ja: 가장 대표적인 뜻 1~3개를 '·'로 이은 일본어 동사 사전형(辞書形). 예) 放出する·発する, 到着する, 世話をする.
  각 뜻은 う단(う·く·ぐ·す·つ·ぬ·ぶ·む·る)으로 끝나는 동사여야 하고, ます형·명사·형용사·영어·괄호·설명·공백을 넣지 않습니다. 첫 번째 뜻이 가장 흔한 뜻이어야 합니다.
- example_ja: example_en과 정확히 호응하는 자연스러운 일본어 구(주어는 빼고). 사전형으로 끝나고 공백·문장부호 없이 씁니다. 예) "変な音を出す", "時間通りに到着する", "会議中に起こる"
is_verb가 false이면 forms는 [입력 단어], 나머지 문자열은 빈 문자열로 둡니다.`;


function json(response, status, value, headers = {}) {
    response.writeHead(status, {
        'Cache-Control': 'no-store',
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        ...headers
    });
    response.end(JSON.stringify(value));
}

function normalizeWord(raw) {
    const word = String(raw ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!word || word.length > MAX_WORD_LENGTH || !WORD_PATTERN.test(word)) return null;
    return word;
}

const KO_VERB = /^[가-힣]+(?: [가-힣]+)?다$/; // 프론트엔드 normalizeKoreanVerb의 최종 검사와 같은 기준
// 일본판 프론트엔드 normalizeKoreanVerb(일본어판)의 최종 검사와 같은 기준: 한자·가나로 된 사전형 동사
const JA_VERB = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+[うくぐすつぬぶむる]$/u;
const JA_PHRASE = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー0-9０-９、]+[うくぐすつぬぶむる]$/u;

// 언어별 차이: AI 지시문, 응답 필드 이름, 뜻·예문 검사, 사람이 아닌 주어 표기.
const LANGS = {
    ko: {
        instruction: SYSTEM_INSTRUCTION,
        meaningField: 'meaning_ko',
        exampleField: 'example_ko',
        meaningOk: part => KO_VERB.test(part) && !/위해|위한|위하여/.test(part),
        meaningError: 'meaning_ko가 한국어 동사 기본형(~다)이 아닙니다.',
        exampleOk: text => /^[가-힣0-9 ,]+다$/.test(text),
        exampleError: 'example_ko가 한국어 기본형 구절(~다)이 아닙니다.',
        nonPersonSubject: ['그것은', '그것이', 'It']
    },
    ja: {
        instruction: SYSTEM_INSTRUCTION_JA,
        meaningField: 'meaning_ja',
        exampleField: 'example_ja',
        meaningOk: part => JA_VERB.test(part) && !/[いきぎしじちにひびみりえけげせぜてでねへべめれ]ます$/u.test(part),
        meaningError: 'meaning_ja가 일본어 동사 사전형이 아닙니다.',
        exampleOk: text => JA_PHRASE.test(text),
        exampleError: 'example_ja가 사전형으로 끝나는 일본어 구가 아닙니다.',
        nonPersonSubject: ['それは', 'それが', 'It']
    }
};
const SUPPORTED_LANGS = new Set(Object.keys(LANGS));

function responseSchema(lang) {
    const { meaningField, exampleField } = LANGS[lang];
    const fields = ['is_verb', 'person_subject', 'forms', meaningField, 'example_en', exampleField];
    return {
        type: 'OBJECT',
        properties: {
            is_verb: { type: 'BOOLEAN' },
            person_subject: { type: 'BOOLEAN' },
            forms: { type: 'ARRAY', items: { type: 'STRING' } },
            [meaningField]: { type: 'STRING' },
            example_en: { type: 'STRING' },
            [exampleField]: { type: 'STRING' }
        },
        required: fields,
        propertyOrdering: fields
    };
}
const FORM = /^[a-z]+(?:[ -][a-z]+)*$/;

// AI 출력은 response_schema를 지키더라도 그대로 믿지 않는다 — 한 번 저장하면 계속 쓰이므로,
// 프론트엔드 활용 엔진이 그대로 받아도 비문이 나오지 않는 모양인지 저장 전에 확인한다.
// 통과하면 { isVerb, entry }를, 아니면 { error }를 돌려준다.
function validateGenerated(word, value, lang = 'ko') {
    const spec = LANGS[lang];
    if (!spec) return { error: '지원하지 않는 언어입니다.' };
    if (!value || typeof value !== 'object') return { error: '응답이 객체가 아닙니다.' };
    if (typeof value.is_verb !== 'boolean') return { error: 'is_verb가 없습니다.' };
    if (!value.is_verb) return { isVerb: false, entry: null };
    const forms = Array.isArray(value.forms) ? value.forms.map(form => String(form ?? '').trim().toLowerCase()) : [];
    if (forms.length !== 5 || !forms.every(form => FORM.test(form) && form.length <= MAX_WORD_LENGTH + 5)) return { error: 'forms가 5개의 영어 형태가 아닙니다.' };
    if (forms[0] !== word) return { error: 'forms 첫 항목이 입력 단어와 다릅니다.' };
    const particle = word.includes(' ') ? word.split(' ')[1] : null;
    if (particle && !forms.every(form => form.endsWith(` ${particle}`))) return { error: '구동사의 소사가 형태마다 유지되지 않았습니다.' };
    if (!forms[4].includes('ing')) return { error: '-ing형이 아닙니다.' };
    const meanings = String(value[spec.meaningField] ?? '').split('·').map(part => part.trim()).filter(Boolean);
    if (!meanings.length || meanings.length > 3 || !meanings.every(spec.meaningOk)) return { error: spec.meaningError };
    const c = String(value.example_en ?? '').trim().replace(/[.!?]+$/, '');
    if (!c || c.length > 60 || !/^[A-Za-z0-9][A-Za-z0-9 ,'’-]*$/.test(c)) return { error: 'example_en이 짧은 영어 구절이 아닙니다.' };
    const ck = String(value[spec.exampleField] ?? '').trim().replace(/[.!?。！？]+$/, '');
    if (!ck || ck.length > 40 || !spec.exampleOk(ck)) return { error: spec.exampleError };
    const entry = { b: word, f: forms, k: meanings.join('·'), c, ck };
    // 프론트엔드 NON_PERSON_SUBJECTS와 같은 모양 — 예문과 19패턴 문장의 주어가 '그것'/それ/It이 된다.
    if (value.person_subject === false) entry.subject = [...spec.nonPersonSubject];
    return { isVerb: true, entry };
}

function createVerbLookupApi(options = {}) {
    const apiKey = options.apiKey ?? process.env.GEMINI_API_KEY;
    const rawModel = options.model ?? process.env.GEMINI_VERB_LOOKUP_MODEL ?? process.env.GEMINI_ADMIN_MODEL ?? 'gemini-3.1-flash-lite';
    if (typeof rawModel !== 'string' || !/^(models\/)?[A-Za-z0-9][A-Za-z0-9._-]*$/.test(rawModel)) {
        throw new TypeError('GEMINI_VERB_LOOKUP_MODEL must be a model ID with at most one models/ prefix.');
    }
    const model = rawModel.startsWith('models/') ? rawModel.slice(7) : rawModel;
    const allowedOrigins = [
        ...(options.allowedOrigins ?? (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean)),
        ...(options.extraOrigins ?? JA_SITE_ORIGINS)
    ];
    const fetchImpl = options.fetchImpl ?? globalThis.fetch;
    const getCached = options.getCached ?? (() => null);
    const saveGenerated = options.saveGenerated ?? (() => {});
    const recordHit = options.recordHit ?? (() => {});
    const now = options.now ?? Date.now;
    const trustProxyHeaders = options.trustProxyHeaders ?? (process.env.NODE_ENV === 'production' || Boolean(process.env.FLY_APP_NAME));
    // 저장된 단어는 몇 번을 조회해도 제한이 없다. AI 생성(처음 보는 단어)만 접속자별·하루 전체로 제한한다.
    const perClientLimit = options.perClientGenerationsPerHour ?? 30;
    const dailyLimit = options.dailyGenerationLimit ?? 2000;

    const loopbackHost = /^(localhost|127\.0\.0\.1|\[::1\]):\d+$/;
    const devOrigin = /^http:\/\/(localhost|127\.0\.0\.1):(5500|8081|8080|3000)$/;
    const isAllowedOrigin = (origin, request) => {
        if (typeof origin !== 'string') return false;
        if (allowedOrigins.includes(origin)) return true;
        const host = request.headers.host || '';
        return loopbackHost.test(host) && (origin === `http://${host}` || devOrigin.test(origin));
    };
    const corsHeaders = request => isAllowedOrigin(request.headers.origin, request) ? {
        'Access-Control-Allow-Origin': request.headers.origin,
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Max-Age': '600',
        Vary: 'Origin'
    } : {};
    const clientIp = request => {
        if (trustProxyHeaders) {
            const fly = request.headers['fly-client-ip'];
            if (typeof fly === 'string' && fly) return fly.trim();
            const forwarded = request.headers['x-forwarded-for'];
            if (typeof forwarded === 'string' && forwarded) return forwarded.split(',')[0].trim();
        }
        return request.socket.remoteAddress || 'unknown';
    };

    const HOUR_MS = 60 * 60 * 1000;
    const generationsByClient = new Map(); // ip -> 최근 1시간 안의 생성 시각들
    let dailyWindow = { day: '', count: 0 };
    const takeGenerationSlot = ip => {
        const at = now();
        const day = new Date(at).toISOString().slice(0, 10);
        if (dailyWindow.day !== day) dailyWindow = { day, count: 0 };
        if (dailyWindow.count >= dailyLimit) return false;
        const recent = (generationsByClient.get(ip) || []).filter(time => at - time < HOUR_MS);
        if (recent.length >= perClientLimit) {
            generationsByClient.set(ip, recent);
            return false;
        }
        recent.push(at);
        generationsByClient.set(ip, recent);
        dailyWindow.count += 1;
        if (generationsByClient.size > 5000) { // 오래된 접속자 기록이 끝없이 쌓이지 않게
            for (const [key, times] of generationsByClient) if (!times.some(time => at - time < HOUR_MS)) generationsByClient.delete(key);
        }
        return true;
    };

    // 같은 단어가 동시에 여러 번 들어와도 AI는 한 번만 부른다.
    const inFlight = new Map();

    // Gemini가 잠깐 붐빌 때(429/503)는 한 번만 다시 시도한다.
    const retryDelayMs = options.retryDelayMs ?? 1000;
    async function callGemini(word, lang) {
        let upstream = await callGeminiOnce(word, lang);
        if (upstream.status === 429 || upstream.status === 503) {
            await upstream.text().catch(() => '');
            await new Promise(resolve => setTimeout(resolve, retryDelayMs));
            upstream = await callGeminiOnce(word, lang);
        }
        return upstream;
    }
    function callGeminiOnce(word, lang) {
        return fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                systemInstruction: { parts: [{ text: LANGS[lang].instruction }] },
                contents: [{ role: 'user', parts: [{ text: `단어: "${word}"` }] }],
                generationConfig: { temperature: 0.2, responseMimeType: 'application/json', responseSchema: responseSchema(lang) }
            }),
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
            });
    }

    async function generate(word, lang) {
        let upstream;
        try {
            upstream = await callGemini(word, lang);
        } catch (error) {
            console.error(`[verb-lookup] upstream request failed for "${word}"`, error);
            return { error: 'upstream', status: 502 };
        }
        if (!upstream.ok) {
            const errorBody = await upstream.text().catch(() => '');
            console.error(`[verb-lookup] Gemini responded ${upstream.status} for "${word}": ${errorBody.slice(0, 500)}`);
            return { error: 'upstream', status: 502 };
        }
        const payload = await upstream.json().catch(() => null);
        const text = payload?.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('') ?? '';
        let parsed;
        try {
            parsed = JSON.parse(text);
        } catch {
            console.error(`[verb-lookup] Gemini output was not valid JSON for "${word}"`, text.slice(0, 500));
            return { error: 'invalid', status: 502 };
        }
        const result = validateGenerated(word, parsed, lang);
        if (result.error) {
            console.error(`[verb-lookup] Gemini output failed validation for "${word}" (${lang}): ${result.error}`, parsed);
            return { error: 'invalid', status: 502 };
        }
        // 검사를 통과한 것만 저장한다. 저장에 실패해도 이번 응답은 그대로 돌려준다.
        try {
            saveGenerated({ word, lang, isVerb: result.isVerb, entry: result.entry, model, at: now() });
        } catch (error) {
            console.error(`[verb-lookup] failed to store "${word}"`, error);
        }
        return { isVerb: result.isVerb, entry: result.entry };
    }

    async function handle(request, response, pathname) {
        if (pathname !== PATHNAME) return false;
        const cors = corsHeaders(request);
        try {
            if (request.method === 'OPTIONS') {
                response.writeHead(Object.keys(cors).length ? 204 : 403, { ...cors, 'Cache-Control': 'no-store' }).end();
                return true;
            }
            if (request.method !== 'GET') {
                json(response, 405, { error: 'GET만 지원합니다.' }, { ...cors, Allow: 'GET, OPTIONS' });
                return true;
            }
            const params = new URL(request.url, 'http://localhost').searchParams;
            const word = normalizeWord(params.get('word'));
            if (!word) {
                json(response, 400, { error: `영어 동사를 ${MAX_WORD_LENGTH}자 이내 소문자 알파벳으로 입력해 주세요.` }, cors);
                return true;
            }
            const lang = (params.get('lang') || 'ko').toLowerCase();
            if (!SUPPORTED_LANGS.has(lang)) {
                json(response, 400, { error: '지원하지 않는 언어입니다.' }, cors);
                return true;
            }

            const cached = getCached(word, lang);
            if (cached) {
                try { recordHit(word, lang, now()); } catch { /* 조회 수 기록 실패는 응답과 무관하다 */ }
                json(response, 200, { word, lang, isVerb: cached.isVerb, entry: cached.entry, source: 'cache', status: cached.status },
                    { ...cors, 'Cache-Control': 'public, max-age=3600' });
                return true;
            }
            if (!apiKey?.trim()) {
                console.error('[verb-lookup] GEMINI_API_KEY is not configured');
                json(response, 503, { error: '단어 생성 서비스를 사용할 수 없습니다.' }, cors);
                return true;
            }

            const key = `${lang}:${word}`;
            let pending = inFlight.get(key);
            if (!pending) {
                if (!takeGenerationSlot(clientIp(request))) {
                    json(response, 429, { error: '잠시 후 다시 검색해 주세요.' }, { ...cors, 'Retry-After': '600' });
                    return true;
                }
                pending = generate(word, lang).finally(() => inFlight.delete(key));
                inFlight.set(key, pending);
            }
            const result = await pending;
            if (result.error) {
                json(response, result.status, { error: '단어 정보를 만들지 못했습니다. 잠시 후 다시 시도해 주세요.' }, cors);
                return true;
            }
            json(response, 200, { word, lang, isVerb: result.isVerb, entry: result.entry, source: 'ai', status: 'auto' }, cors);
            return true;
        } catch (error) {
            console.error(`[verb-lookup] unexpected error on ${request.method} ${pathname}`, error);
            if (response.headersSent) response.destroy();
            else json(response, 500, { error: '잠시 후 다시 시도해 주세요.' }, cors);
            return true;
        }
    }

    return { handle };
}

module.exports = { createVerbLookupApi, validateGenerated, normalizeWord, responseSchema, SYSTEM_INSTRUCTION, SYSTEM_INSTRUCTION_JA, JA_SITE_ORIGINS };
