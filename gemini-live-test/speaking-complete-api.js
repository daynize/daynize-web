// '동사활용사전' 3초 순발력 스피킹 퀴즈 결과 저장 API. lesson-view-api.js와 완전히 같은
// 모듈 패턴: createSpeakingCompleteApi(options) -> { handle(request, response, pathname) }.
//   POST /api/speaking/complete — 17장 1세트가 끝나는 시점에 딱 1번만 호출된다(카드 1장마다
//   호출하지 않음 — 트래픽이 커져도 세트당 쓰기 1회로 고정된다).
// 새 테이블을 만들지 않고, 강의 진도 등 다른 기능도 전부 쓰고 있는 기존 범용 study_data
// 키-값 저장소를 'speaking.<verb>' 키로 재사용한다. 비로그인 체험 유저는 여기서 기록할 곳이
// 없을 뿐이라 에러가 아니라 204로 조용히 받아 준다(lesson-view-api.js와 동일한 정책 —
// 프론트엔드는 비로그인이면 localStorage에 저장하고 이 API를 아예 호출하지 않는다).

const VERB_PATTERN = /^[a-zA-Z][a-zA-Z '-]{0,39}$/;

function json(response, status, value, headers = {}) {
    response.writeHead(status, {
        'Cache-Control': 'no-store',
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        ...headers
    });
    response.end(JSON.stringify(value));
}

function readJsonBody(request, maxBytes) {
    return new Promise((resolve, reject) => {
        let total = 0;
        const chunks = [];
        request.on('data', (chunk) => {
            total += chunk.length;
            if (total > maxBytes) { reject(new Error('payload too large')); request.destroy(); return; }
            chunks.push(chunk);
        });
        request.on('end', () => {
            try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
            catch (error) { reject(error); }
        });
        request.on('error', reject);
    });
}

function createSpeakingCompleteApi(options = {}) {
    const allowedOrigins = options.allowedOrigins ?? (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean);
    const getSession = options.getSession ?? (() => null);
    const getStudyData = options.getStudyData ?? (() => ({}));
    const onComplete = options.onComplete ?? (() => {});
    const now = options.now ?? Date.now;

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
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '600',
        Vary: 'Origin'
    } : {};

    async function handle(request, response, pathname) {
        if (pathname !== '/api/speaking/complete') return false;
        const cors = corsHeaders(request);
        try {
            if (request.method === 'OPTIONS') {
                response.writeHead(Object.keys(cors).length ? 204 : 403, { ...cors, 'Cache-Control': 'no-store' }).end();
                return true;
            }
            if (request.method !== 'POST') {
                json(response, 405, { error: 'POST만 지원합니다.' }, { ...cors, Allow: 'POST, OPTIONS' });
                return true;
            }
            const session = getSession(request);
            if (!session) {
                // 비로그인 체험 유저는 프론트엔드가 localStorage에 저장하고 이 API를 호출하지
                // 않지만, 혹시 호출되더라도 기록할 곳이 없을 뿐이니 204로 조용히 받아 준다.
                request.resume();
                response.writeHead(204, { ...cors, 'Cache-Control': 'no-store' }).end();
                return true;
            }
            let body;
            try {
                body = await readJsonBody(request, 4096);
            } catch {
                json(response, 400, { error: '요청 본문이 올바르지 않습니다.' }, cors);
                return true;
            }
            const verb = String(body?.verb || '').trim().toLowerCase();
            const stars = Number(body?.stars);
            const score = Number(body?.score);
            const comboMax = Number(body?.comboMax);
            if (!VERB_PATTERN.test(verb) || !Number.isInteger(stars) || stars < 0 || stars > 3
                || !Number.isFinite(score) || score < 0 || score > 100000
                || !Number.isFinite(comboMax) || comboMax < 0 || comboMax > 17) {
                json(response, 400, { error: '유효하지 않은 결과 데이터입니다.' }, cors);
                return true;
            }
            const userKey = `${session.provider}:${session.id}`;
            const at = now();
            const completedAt = typeof body?.completedAt === 'string' ? body.completedAt : new Date(at).toISOString();
            const key = `speaking.${verb}`;
            const existing = getStudyData(userKey)?.[key];
            // 재도전해서 이전보다 별점이 낮게 나와도 이미 딴 최고 별점 배지는 그대로 유지한다.
            const best = existing && Number(existing.stars) > stars
                ? existing
                : { verb, stars, score, comboMax, completedAt };
            await onComplete({ userKey, key, value: best, at });
            json(response, 200, { saved: true, stars: best.stars }, cors);
            return true;
        } catch (error) {
            console.error(`[speaking-complete] unexpected error on ${request.method} ${pathname}`, error);
            if (response.headersSent) response.destroy();
            else json(response, 500, { error: '결과 저장에 실패했습니다.' }, cors);
            return true;
        }
    }

    return { handle };
}

module.exports = { createSpeakingCompleteApi };
