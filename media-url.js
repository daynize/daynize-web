// 강의 영상 R2 서명 URL 연결 모듈.
// R2 공개 주소(pub-….r2.dev)를 <video src>에 바로 넣지 않고, 재생할 때 백엔드
// GET /api/media/signed-url?key=… 로 1시간짜리 임시 URL을 받아 연결한다.
//
// 전환 안전장치(무중단):
//  - courses.json에는 아직 기존 공개 URL이 들어 있다 → toObjectKey()가 URL에서 R2 객체 키를 뽑는다.
//    (나중에 courses.json에 objectKey를 직접 넣어도 그대로 동작한다)
//  - 서명 API가 아직 준비되지 않았거나(503: R2 환경변수 미등록) 네트워크 오류면 기존 공개 URL로
//    재생한다. 버킷 공개 접근을 끄기 전까지는 지금과 똑같이 재생되고, 끈 뒤에는 이 경로가 쓰이지 않는다.
//  - 401(비로그인)·402(미결제·만료)는 공개 URL로 넘기지 않고 로그인/결제 안내로 보낸다.
//  - 재생 중 서명 URL이 만료돼 오류가 나면 1회 재발급해서 보던 위치부터 이어서 재생한다.
//  - 재발급한 서명 URL로도 재생이 안 되면(예: R2 자격증명 값이 잘못 등록됨) 기존 공개 URL로 넘어간다.
//    버킷 공개 접근이 켜져 있는 동안은 설정 실수가 있어도 재생이 끊기지 않는다.

export const R2_PUBLIC_ORIGIN = 'https://pub-0e9dc9c0460d43219870328d8caf683d.r2.dev';

/** R2 공개 URL 또는 객체 키 → 객체 키('verbs/care.mp4'). R2 영상이 아니면 null. */
export function toObjectKey(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    const raw = value.trim();
    if (!/^https?:/i.test(raw)) return /^[A-Za-z0-9][A-Za-z0-9._/-]*\.mp4$/.test(raw) && !raw.includes('..') ? raw : null;
    try {
        const url = new URL(raw);
        if (url.origin !== R2_PUBLIC_ORIGIN) return null;
        const key = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
        return /\.mp4$/i.test(key) ? key : null;
    } catch {
        return null;
    }
}

export class MediaAccessError extends Error {
    constructor(status, message) {
        super(message || `media access ${status}`);
        this.status = status;
    }
}

/** 서명 URL 발급. 401/402/400/403은 MediaAccessError, 그 밖의 실패는 일반 Error. */
export async function fetchSignedMediaUrl(key, apiBase) {
    const response = await fetch(`${apiBase}/api/media/signed-url?key=${encodeURIComponent(key)}`, {
        credentials: 'include',
        cache: 'no-store'
    });
    if (response.ok) {
        const body = await response.json();
        if (typeof body?.url !== 'string' || !/^https:\/\//.test(body.url)) throw new Error('signed url missing');
        return body;
    }
    if ([400, 401, 402, 403].includes(response.status)) throw new MediaAccessError(response.status);
    throw new Error(`signed url request failed: ${response.status}`);
}

/**
 * <video>에 서명 URL을 연결한다.
 * @param {HTMLVideoElement} video
 * @param {object} options
 *   key            R2 객체 키
 *   apiBase        백엔드 주소
 *   fallbackUrl    서명 API를 쓸 수 없을 때(503·네트워크 오류) 재생할 기존 공개 URL
 *   onAccessDenied (status) => void   401/402일 때 로그인·결제 안내
 *   onFatalError   () => void         재발급·공개 URL까지 모두 실패했을 때
 *   playOnLoad     true면 주소를 붙인 직후 재생(autoplay 속성이 없는 영상용)
 */
export function attachSignedVideo(video, { key, apiBase, fallbackUrl, onAccessDenied, onFatalError, playOnLoad = false }) {
    let retried = false;
    let usingFallback = false;
    let disposed = false;
    let lastTime = 0; // 마지막으로 정상 재생된 위치(실패한 주소로 바뀌면 currentTime이 0이 되므로 따로 기억)
    const fail = () => { if (!disposed) onFatalError?.(); };

    const resumeAfter = (resumeAt, resume) => {
        if (resumeAt > 0) {
            video.addEventListener('loadedmetadata', () => { try { video.currentTime = resumeAt; } catch { /* ignore */ } }, { once: true });
        }
        if (resume) video.play().catch(() => {});
    };
    const load = async ({ resumeAt = 0, resume = false } = {}) => {
        try {
            const { url } = await fetchSignedMediaUrl(key, apiBase);
            if (disposed || !video.isConnected) return;
            usingFallback = false;
            video.src = url;
        } catch (error) {
            if (disposed || !video.isConnected) return;
            if (error instanceof MediaAccessError) {
                if (error.status === 401 || error.status === 402) onAccessDenied?.(error.status);
                else fail();
                return;
            }
            if (!fallbackUrl) { fail(); return; }
            usingFallback = true;
            video.src = fallbackUrl;
        }
        resumeAfter(resumeAt, resume);
    };

    const onError = () => {
        if (disposed || !video.getAttribute('src')) return;
        // 실패한 주소로 바뀐 직후엔 currentTime이 0이 되므로, 그때만 마지막 위치(탐색 위치 포함)를 쓴다.
        const resumeAt = video.currentTime > 0 ? video.currentTime : lastTime;
        const resume = !video.paused || video.autoplay || playOnLoad;
        // 만료 등으로 서명 URL이 거절되면 1회만 다시 발급해서 같은 위치부터 이어 본다.
        if (!retried && !usingFallback) {
            retried = true;
            void load({ resumeAt, resume });
            return;
        }
        // 다시 발급한 서명 URL도 재생되지 않으면 기존 공개 URL로 넘어간다(공개 접근을 끈 뒤에는 여기서도 실패 → 안내).
        if (!usingFallback && fallbackUrl) {
            usingFallback = true;
            video.src = fallbackUrl;
            resumeAfter(resumeAt, resume);
            return;
        }
        fail();
    };
    const onTimeUpdate = () => { if (video.currentTime > 0) lastTime = video.currentTime; };
    // 재발급 후 정상 재생되면 다음 만료(1시간 뒤)에도 다시 1회 재발급할 수 있게 초기화한다.
    const onPlaying = () => { if (retried) setTimeout(() => { retried = false; }, 5000); };
    video.addEventListener('error', onError);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('seeking', onTimeUpdate);
    void load({ resume: playOnLoad });
    return () => {
        disposed = true;
        video.removeEventListener('error', onError);
        video.removeEventListener('playing', onPlaying);
        video.removeEventListener('timeupdate', onTimeUpdate);
        video.removeEventListener('seeking', onTimeUpdate);
    };
}

globalThis.daynizeMedia = Object.freeze({ toObjectKey, fetchSignedMediaUrl, attachSignedVideo });
