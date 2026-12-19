// 강의 영상용 R2 서명 URL(presigned URL) 발급 API. 다른 *-api.js와 같은 모듈 패턴:
// createMediaApi(options) -> { handle(request, response, pathname) }.
//   GET /api/media/signed-url?key=<R2 객체 키>
// R2 버킷의 공개 주소(pub-….r2.dev)를 끄더라도 활성 회원은 계속 영상을 볼 수 있도록, 권한을 확인한 뒤
// 짧은 유효기간의 S3 호환 서명 URL을 만들어 준다. 서명은 AWS SigV4 쿼리 서명을 node:crypto로 직접
// 계산한다(새 의존성 없음). Range 헤더는 서명 대상이 아니라서 탐색(seek)·이어보기 요청도 그대로 통과한다.
//
// 응답 코드
//   200 { url, expiresAt, expiresIn }  활성 회원(영구·30일 이용권 유효)·관리자, 또는 공개 영상(onboarding/)
//   400 key 형식 오류(경로 조작, 빈 값, mp4 아님 등)        403 허용하지 않는 폴더
//   401 비로그인                                         402 로그인했지만 미결제·만료·회수
//   503 R2 자격증명 환경변수 미설정
const { createHash, createHmac } = require('node:crypto');

const DEFAULT_TTL_SECONDS = 3600;
const MAX_KEY_LENGTH = 200;
// R2에 실제로 있는 강의 영상 폴더(courses.json·index.html에서 확인한 것만).
const PROTECTED_PREFIXES = ['basic-course-20/', 'daily/', 'field-specific/', 'verbs/', 'videos/'];
// 로그인 전 누구나 보는 사용법 안내 영상. 버킷을 비공개로 바꿔도 계속 보이도록 권한 없이 발급한다.
const PUBLIC_PREFIXES = ['onboarding/'];
const KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*(?:\/[A-Za-z0-9][A-Za-z0-9._-]*)*\.mp4$/;

function json(response, status, value, headers = {}) {
    response.writeHead(status, {
        'Cache-Control': 'no-store',
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        ...headers
    });
    response.end(JSON.stringify(value));
}

/** 'valid' | 'invalid'(400) | 'forbidden'(403) 와 공개 여부를 돌려준다. */
function classifyKey(key) {
    if (typeof key !== 'string' || !key || key.length > MAX_KEY_LENGTH) return { status: 'invalid' };
    if (key.includes('..') || key.includes('//') || key.includes('\\') || !KEY_PATTERN.test(key)) return { status: 'invalid' };
    if (PUBLIC_PREFIXES.some(prefix => key.startsWith(prefix))) return { status: 'valid', isPublic: true };
    if (PROTECTED_PREFIXES.some(prefix => key.startsWith(prefix))) return { status: 'valid', isPublic: false };
    return { status: 'forbidden' };
}

// S3 규칙의 URI 인코딩(RFC 3986 비예약 문자만 그대로).
const encodeRfc3986 = value => encodeURIComponent(value).replace(/[!'()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
const sha256Hex = value => createHash('sha256').update(value, 'utf8').digest('hex');
const hmac = (key, value) => createHmac('sha256', key).update(value, 'utf8').digest();

/** S3 SigV4 쿼리 서명 GET URL(범용). AWS 문서의 presigned URL 예제로 검증한다. */
function presignS3GetUrl({ host, region, canonicalUri, accessKeyId, secretAccessKey, expiresIn, now }) {
    const amzDate = new Date(now).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const dateStamp = amzDate.slice(0, 8);
    const scope = `${dateStamp}/${region}/s3/aws4_request`;
    const query = {
        'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
        'X-Amz-Credential': `${accessKeyId}/${scope}`,
        'X-Amz-Date': amzDate,
        'X-Amz-Expires': String(expiresIn),
        'X-Amz-SignedHeaders': 'host'
    };
    const canonicalQuery = Object.keys(query).sort().map(name => `${encodeRfc3986(name)}=${encodeRfc3986(query[name])}`).join('&');
    const canonicalRequest = ['GET', canonicalUri, canonicalQuery, `host:${host}\n`, 'host', 'UNSIGNED-PAYLOAD'].join('\n');
    const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256Hex(canonicalRequest)].join('\n');
    const signingKey = hmac(hmac(hmac(hmac(`AWS4${secretAccessKey}`, dateStamp), region), 's3'), 'aws4_request');
    const signature = createHmac('sha256', signingKey).update(stringToSign, 'utf8').digest('hex');
    return `https://${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

/** R2 GET 객체 presigned URL(경로형 주소, region=auto). */
function presignR2GetUrl({ accountId, accessKeyId, secretAccessKey, bucket, key, expiresIn, now }) {
    return presignS3GetUrl({
        host: `${accountId}.r2.cloudflarestorage.com`,
        region: 'auto',
        canonicalUri: `/${encodeRfc3986(bucket)}/${key.split('/').map(encodeRfc3986).join('/')}`,
        accessKeyId,
        secretAccessKey,
        expiresIn,
        now
    });
}

function createMediaApi(options = {}) {
    const allowedOrigins = options.allowedOrigins ?? (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean);
    const getSession = options.getSession ?? (() => null);
    const isAdmin = options.isAdmin ?? (() => false);
    const hasActiveSubscription = options.hasActiveSubscription ?? (() => false);
    const now = options.now ?? Date.now;
    const r2 = {
        accountId: options.r2AccountId ?? process.env.R2_ACCOUNT_ID ?? '',
        accessKeyId: options.r2AccessKeyId ?? process.env.R2_ACCESS_KEY_ID ?? '',
        secretAccessKey: options.r2SecretAccessKey ?? process.env.R2_SECRET_ACCESS_KEY ?? '',
        bucket: options.r2BucketName ?? process.env.R2_BUCKET_NAME ?? ''
    };
    const ttlRaw = Number(options.ttlSeconds ?? process.env.MEDIA_URL_TTL_SECONDS);
    // 15분~12시간 범위로 제한. 기본 1시간(긴 영상의 탐색·일시정지 후 재개에도 여유).
    const ttlSeconds = Number.isFinite(ttlRaw) && ttlRaw > 0 ? Math.min(43200, Math.max(900, Math.floor(ttlRaw))) : DEFAULT_TTL_SECONDS;
    const configured = Boolean(r2.accountId && r2.accessKeyId && r2.secretAccessKey && r2.bucket);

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
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '600',
        Vary: 'Origin'
    } : { Vary: 'Origin' };

    async function handle(request, response, pathname) {
        if (pathname !== '/api/media/signed-url') return false;
        const cors = corsHeaders(request);
        try {
            if (request.method === 'OPTIONS') {
                response.writeHead(cors['Access-Control-Allow-Origin'] ? 204 : 403, { ...cors, 'Cache-Control': 'no-store' }).end();
                return true;
            }
            if (request.method !== 'GET') {
                json(response, 405, { error: 'GET만 지원합니다.' }, { ...cors, Allow: 'GET, OPTIONS' });
                return true;
            }
            const key = new URL(request.url, 'http://localhost').searchParams.get('key');
            const verdict = classifyKey(key);
            if (verdict.status === 'invalid') {
                json(response, 400, { error: '유효하지 않은 영상 경로입니다.' }, cors);
                return true;
            }
            if (verdict.status === 'forbidden') {
                json(response, 403, { error: '접근할 수 없는 영상 경로입니다.' }, cors);
                return true;
            }
            if (!verdict.isPublic && !isAdmin(request)) {
                const session = getSession(request);
                if (!session) {
                    json(response, 401, { error: '로그인이 필요합니다.', accessRequired: 'login' }, cors);
                    return true;
                }
                if (!hasActiveSubscription(session)) {
                    json(response, 402, { error: '이용권이 필요합니다.', accessRequired: 'subscription' }, cors);
                    return true;
                }
            }
            if (!configured) {
                json(response, 503, { error: '영상 서명 설정이 아직 준비되지 않았습니다.' }, cors);
                return true;
            }
            const issuedAt = now();
            const url = presignR2GetUrl({ ...r2, key, expiresIn: ttlSeconds, now: issuedAt });
            json(response, 200, { url, expiresIn: ttlSeconds, expiresAt: issuedAt + ttlSeconds * 1000 }, cors);
            return true;
        } catch (error) {
            console.error(`[media] unexpected error on ${request.method} ${pathname}`, error);
            if (response.headersSent) response.destroy();
            else json(response, 500, { error: '영상 주소 발급에 실패했습니다.' }, cors);
            return true;
        }
    }

    return { handle, configured };
}

module.exports = { createMediaApi, classifyKey, presignS3GetUrl, presignR2GetUrl, PROTECTED_PREFIXES, PUBLIC_PREFIXES };
