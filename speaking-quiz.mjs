// '동사활용사전' 5초 순발력 스피킹 퀴즈. 기존 검색/19패턴 보기 화면은 건드리지 않고,
// verb-dictionary-page.js가 이 모듈을 불러와 전용 오버레이로만 띄운다.
import { PATTERNS, buildFirstPersonSentence } from './verb-dictionary-data.mjs?v=29';

const ROUND_SECONDS = 5; // 앞면: 돌출형 카운트다운(5->1)이 흐르는 구간
const REVIEW_SECONDS = 3; // 뒷면: 정답/설명을 보여주는 차분한 리뷰 구간(일시정지 가능)
const RISE_DELAY_MS = 200; // 카드 안착 후 마이크 자동 오픈까지의 딜레이
const GUEST_STARS_KEY = 'daynize.speakingQuiz.guestStars';
// 안드로이드(갤럭시 등)는 브라우저 음성인식(SpeechRecognition)을 켜고 끌 때 OS가 시스템 '딩' 소리를
// 내고, 이 소리는 웹페이지가 끌 수 없다. 그래서 안드로이드에서는 음성인식 대신 마이크를 직접 녹음해
// 데이나이즈 서버의 음성→글자 변환(/transcribe)으로 채점한다 — 녹음(getUserMedia/MediaRecorder)은
// 시스템 소리를 내지 않는다. 데스크톱·iOS는 지금처럼 브라우저 음성인식을 쓴다.
const TRANSCRIBE_ENDPOINT = 'https://api.daynize.co.kr/transcribe';
const CHECKPOINTS_MS = [2000, 3500]; // 5초 중간 채점 시점(빨리 말하면 빨리 통과 + 속도 점수 유지)
const MAX_CHECKPOINT_PER_MIN = 14;   // 서버 한도(분당 20회) 안에서 마지막 채점 몫을 남겨 두고 중간 채점만 제한
const TRANSCRIBE_TIMEOUT_MS = 10_000;
const VERDICT_MIN_MS = 1200;         // 늦게 도착한 PASS/TRY AGAIN도 최소 이만큼은 보여준 뒤 넘어간다
// 목소리 판별(30ms 프레임 RMS, 0~1). 작은 목소리를 무음으로 오판하지 않도록 낮게 잡는다.
const SILENCE_RMS = 0.006;           // 이보다 큰 프레임이
const MIN_LOUD_FRAMES = 5;           // 5개(0.15초) 미만이면 '아예 말하지 않음' → 서버에 보내지 않는다
const SPEECH_END_PAUSE_MS = 1200;    // 말한 뒤 이만큼 조용하면 '말하기 완료'로 보고 바로 뒤집는다
const SPEECH_MIN_FRAMES = 12;        // 단, 최소 0.36초는 말했을 때만(클릭음·기침 오작동 방지)
const USE_SERVER_GRADING = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '')
    && !!(navigator.mediaDevices?.getUserMedia && typeof window !== 'undefined' && window.MediaRecorder && window.OfflineAudioContext);

// ---------- Fisher-Yates ----------
function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// ---------- 음성 인식 결과 채점: 정규화 + 레벤슈타인 유사도 ----------
const CONTRACTIONS = [
    [/\bi'm\b/g, 'i am'], [/\byou're\b/g, 'you are'],
    [/\bit's\b/g, 'it is'], [/\bthat's\b/g, 'that is'],
    [/\bi'd\b/g, 'i would'], [/\byou'd\b/g, 'you would'],
    [/\bi'll\b/g, 'i will'], [/\byou'll\b/g, 'you will'],
    [/\bi've\b/g, 'i have'], [/\byou've\b/g, 'you have'],
    [/\bshould've\b/g, 'should have'], [/\bwould've\b/g, 'would have'],
    [/\bcould've\b/g, 'could have'], [/\bmust've\b/g, 'must have'],
    [/\bmight've\b/g, 'might have'],
    [/\bdon't\b/g, 'do not'], [/\bdoesn't\b/g, 'does not'],
    [/\bdidn't\b/g, 'did not'], [/\bhaven't\b/g, 'have not'],
    [/\bhasn't\b/g, 'has not'], [/\bhadn't\b/g, 'had not'],
    [/\bshouldn't\b/g, 'should not'], [/\bwouldn't\b/g, 'would not'],
    [/\bcouldn't\b/g, 'could not'], [/\bcan't\b/g, 'can not'],
    [/\bisn't\b/g, 'is not'], [/\bwasn't\b/g, 'was not'],
    [/\baren't\b/g, 'are not'], [/\bweren't\b/g, 'were not'],
];

export function normalizeForGrading(raw) {
    // 축약형 치환은 아포스트로피가 살아있는 상태에서 먼저 해야 매칭된다 — 구두점부터
    // 지워버리면 i'd/should've 같은 패턴이 전부 깨져서 영영 안 걸린다.
    let text = String(raw || '').toLowerCase().trim().replace(/[’‘]/g, "'");
    for (const [pattern, replacement] of CONTRACTIONS) text = text.replace(pattern, replacement);
    text = text.replace(/[.,!?"'`]/g, ' ');
    return text.replace(/\s+/g, ' ').trim();
}

export function levenshtein(a, b) {
    if (a === b) return 0;
    const al = a.length, bl = b.length;
    if (!al) return bl;
    if (!bl) return al;
    let prev = new Array(bl + 1);
    let curr = new Array(bl + 1);
    for (let j = 0; j <= bl; j++) prev[j] = j;
    for (let i = 1; i <= al; i++) {
        curr[0] = i;
        for (let j = 1; j <= bl; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
        }
        [prev, curr] = [curr, prev];
    }
    return prev[bl];
}

export function similarity(a, b) {
    const maxLen = Math.max(a.length, b.length);
    if (!maxLen) return 1;
    return 1 - levenshtein(a, b) / maxLen;
}

/** 관대한 채점: 핵심 청크(조동사+동사)가 포함되어 있거나, 전체 문장 유사도가 80% 이상이면 정답. */
export function gradeAnswer(recognizedRaw, { corePhrase, coreChunk }) {
    const recognized = normalizeForGrading(recognizedRaw);
    if (!recognized) return false;
    if (coreChunk && recognized.includes(coreChunk)) return true;
    return similarity(recognized, corePhrase) >= 0.8;
}

// ---------- 카드 한 장의 문제/정답 데이터 ----------
function buildCard(entry, pattern) {
    const s = buildFirstPersonSentence(entry, pattern);
    // 주어+엔진+동사를 "실제 등장 순서 그대로" 모은다(완성어·구두점 제외 — 완성어까지는
    // 말하지 않아도 정답으로 인정). "Could I have ~?"처럼 주어가 문장 중간에 끼어드는
    // 패턴도 있어서, 주어를 항상 맨 앞이라 가정하고 따로 떼어내면 그 패턴만 어순이 깨져
    // 채점이 어긋난다 — 그래서 coreChunk도 corePhrase와 같은 값을 쓴다. 부분 일치(.includes)는
    // 사용자가 완성어를 덧붙여 말해도(“...refused the request”) 그 앞부분만으로 여전히
    // 통과하게 해주고, 전체 유사도 채점은 주어를 통째로 빠뜨린 경우까지 관대하게 봐준다.
    const corePhrase = normalizeForGrading(
        s.enParts.filter((p) => p.t === 'subject' || p.t === 'engine' || p.t === 'verb').map((p) => p.v).join(' ')
    );
    const fullEn = s.enParts.map((p) => p.v).join(' ').replace(/\s+/g, ' ').replace(/\s+([.,?])/g, '$1').trim();
    return {
        pattern,
        koFront: `${s.koPrefix}${s.koEnding}`,
        enBack: fullEn,
        liaison: s.liaison,
        nuance: s.nuance,
        grammarTag: pattern.grammarTag,
        corePhrase,
        coreChunk: corePhrase,
    };
}

// 효과음은 없다 — 퀴즈는 완전 무음으로 동작한다(카드 등장·타이머·플립·완주 효과음과 볼륨 버튼 모두 제거).

// ---------- 일시정지/재개가 가능한 1초 단위 카운트다운 ----------
function createPausableCountdown(totalSeconds, { onTick, onDone }) {
    let remaining = totalSeconds;
    let handle = null;
    let paused = false;
    function tick() {
        remaining -= 1;
        onTick?.(remaining);
        if (remaining <= 0) {
            stop();
            onDone?.();
        }
    }
    function start() {
        if (handle) return;
        paused = false;
        handle = setInterval(tick, 1000);
    }
    function stop() {
        if (handle) { clearInterval(handle); handle = null; }
    }
    return {
        start,
        stop,
        pause() { paused = true; stop(); },
        resume() { if (paused) start(); },
        get paused() { return paused; },
        get remaining() { return remaining; },
    };
}

// ---------- 안드로이드용: 녹음 → 서버 음성인식 채점 ----------
// 녹음 조각(webm/opus)을 16kHz 모노 WAV로 바꾼다. OfflineAudioContext는 '디코딩/리샘플링 전용'
// 오프라인 계산기라 스피커로 아무 소리도 내지 않는다(효과음과 무관).
async function decodeMono(blob) {
    const decoder = new window.OfflineAudioContext(1, 1, 16000);
    const audio = await decoder.decodeAudioData(await blob.arrayBuffer());
    const length = audio.length;
    const mono = new Float32Array(length);
    for (let c = 0; c < audio.numberOfChannels; c++) {
        const data = audio.getChannelData(c);
        for (let i = 0; i < length; i++) mono[i] += data[i] / audio.numberOfChannels;
    }
    return { mono, sampleRate: audio.sampleRate };
}

/** 녹음에 목소리가 있는지, 마지막으로 말한 시점이 언제인지 파형 크기만으로 계산한다(서버 호출 없음). */
export function analyzeVoice(mono, sampleRate) {
    const size = Math.round(sampleRate * 0.03);
    const levels = [];
    for (let start = 0; start + size <= mono.length; start += size) {
        let sum = 0;
        for (let i = start; i < start + size; i++) sum += mono[i] * mono[i];
        levels.push(Math.sqrt(sum / size));
    }
    // 순간적인 '톡' 소리에 끌려가지 않게 최댓값 대신 6번째로 큰 프레임을 기준으로 삼는다.
    const peak = [...levels].sort((a, b) => b - a)[5] || 0;
    const threshold = Math.max(SILENCE_RMS, peak * 0.12);
    let voiced = 0;
    let lastVoiced = -1;
    levels.forEach((level, i) => { if (level > threshold) { voiced += 1; lastVoiced = i; } });
    return {
        silent: levels.filter((level) => level > SILENCE_RMS).length < MIN_LOUD_FRAMES,
        voicedFrames: voiced,
        speechEndMs: (lastVoiced + 1) * 30,
        durationMs: Math.round((mono.length / sampleRate) * 1000),
    };
}

function encodeWav({ mono, sampleRate }) {
    const length = mono.length;
    const buffer = new ArrayBuffer(44 + length * 2);
    const view = new DataView(buffer);
    const writeText = (offset, text) => { for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i)); };
    writeText(0, 'RIFF'); view.setUint32(4, 36 + length * 2, true); writeText(8, 'WAVE');
    writeText(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    writeText(36, 'data'); view.setUint32(40, length * 2, true);
    for (let i = 0; i < length; i++) {
        const v = Math.max(-1, Math.min(1, mono[i]));
        view.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
    }
    return new Blob([buffer], { type: 'audio/wav' });
}

function createServerGrader({ onDenied, onUnsupported }) {
    let streamPromise = null;
    let stream = null;
    let card = null;
    const sentAt = [];
    function throttled() {
        const now = Date.now();
        while (sentAt.length && now - sentAt[0] > 60_000) sentAt.shift();
        return sentAt.length >= MAX_CHECKPOINT_PER_MIN;
    }
    async function readClip(c) {
        const pcm = await decodeMono(new Blob(c.chunks.slice(), { type: c.recorder.mimeType || 'audio/webm' }));
        return { pcm, ...analyzeVoice(pcm.mono, pcm.sampleRate) };
    }
    async function transcribe(pcm) {
        sentAt.push(Date.now());
        const response = await fetch(TRANSCRIBE_ENDPOINT, {
            method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: encodeWav(pcm), cache: 'no-store',
            signal: AbortSignal.timeout(TRANSCRIBE_TIMEOUT_MS),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || `HTTP ${response.status}`);
        return typeof result.transcript === 'string' ? result.transcript.trim() : '';
    }
    function stopTimers(c) {
        c.timers.forEach(clearTimeout);
        clearInterval(c.poll);
    }
    function endCard() {
        const c = card;
        if (!c) return;
        c.done = true;
        stopTimers(c);
        if (c.recorder && c.recorder.state !== 'inactive') { try { c.recorder.stop(); } catch { /* ignore */ } }
        card = null;
    }
    return {
        supported: true,
        server: true,
        /** "시작하기" 클릭 안에서 호출 — 마이크 권한을 한 번 받고, 퀴즈 한 판 동안 스트림을 유지한다. */
        start() {
            if (streamPromise) return streamPromise;
            streamPromise = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
                .then((s) => { stream = s; return s; })
                .catch(() => { streamPromise = null; onDenied?.(); return null; });
            return streamPromise;
        },
        get ready() { return streamPromise || Promise.resolve(null); },
        mark() {},
        /** 카드 한 장의 녹음을 시작하고, 중간 시점마다 지금까지의 녹음을 채점한다.
         *  onHeard(text, ms): 중간 채점 결과 · onSpeechEnd(): 말하기를 마친 것으로 판단 · isCorrect(text): 정답 판정 */
        beginCard({ onHeard, onSpeechEnd, isCorrect }) {
            endCard();
            const c = { chunks: [], recorder: null, timers: [], poll: null, done: false, finishing: false, busy: false, last: null, isCorrect };
            card = c;
            (async () => {
                const s = await streamPromise;
                if (!s || c.done) return;
                let recorder;
                try { recorder = new MediaRecorder(s); } catch { onUnsupported?.(); return; }
                c.recorder = recorder;
                recorder.ondataavailable = (event) => { if (event.data?.size) c.chunks.push(event.data); };
                recorder.start(250);
                for (const at of CHECKPOINTS_MS) {
                    c.timers.push(setTimeout(async () => {
                        if (c.done || c.busy || throttled()) return;
                        c.busy = true;
                        try {
                            const clip = await readClip(c);
                            if (c.done || c.finishing || clip.silent) return; // 아직 말하지 않았으면 보내지 않는다
                            const promise = transcribe(clip.pcm).catch(() => null);
                            c.last = { at, coveredMs: clip.durationMs, promise };
                            const text = await promise;
                            if (!c.done && !c.finishing && text) onHeard(text, at);
                        } catch { /* 중간 채점 실패는 무시 — 마지막 채점에서 다시 본다 */ } finally { c.busy = false; }
                    }, at));
                }
                // 말을 마쳤는지 파형으로만 확인한다(서버 호출 없음).
                let reading = false;
                c.poll = setInterval(async () => {
                    if (reading || c.done || c.finishing) return;
                    reading = true;
                    try {
                        const clip = await readClip(c);
                        if (c.done || c.finishing || clip.silent || clip.voicedFrames < SPEECH_MIN_FRAMES) return;
                        if (clip.durationMs - clip.speechEndMs >= SPEECH_END_PAUSE_MS) onSpeechEnd();
                    } catch { /* 조각이 덜 모여 해석이 안 되면 다음 차례에 다시 본다 */ } finally { reading = false; }
                }, 300);
            })();
        },
        /** 앞면이 끝났을 때: 녹음을 멈추고 채점한다.
         *  { text, atMs } | { silent: true }(말하지 않음, 서버 호출 없음) | { error: true } */
        async finishCard() {
            const c = card;
            if (!c || c.done) return { silent: true };
            c.finishing = true;
            stopTimers(c);
            const recorder = c.recorder;
            if (!recorder) return { silent: true };
            await new Promise((resolve) => {
                if (recorder.state === 'inactive') { resolve(); return; }
                recorder.addEventListener('stop', resolve, { once: true });
                try { recorder.stop(); } catch { resolve(); }
            });
            if (c.done || !c.chunks.length) return { silent: true };
            let clip;
            try { clip = await readClip(c); } catch { return { error: true }; }
            if (c.done || clip.silent) return { silent: true };
            const atMs = Math.min(clip.speechEndMs, ROUND_SECONDS * 1000);
            const { last } = c;
            // 중간 채점에 이미 말한 내용이 전부 들어 있었다면 그 결과를 그대로 쓴다(같은 음성을 또 보내지 않음).
            if (last && last.coveredMs >= clip.speechEndMs + 150) {
                const text = await last.promise;
                if (text !== null) return { text, atMs };
                if (c.done) return { silent: true };
            }
            const final = transcribe(clip.pcm).then((text) => ({ text, atMs }), () => ({ error: true }));
            if (!last) return final;
            // 아직 오는 중인 중간 채점이 먼저 정답으로 돌아오면 마지막 채점을 기다리지 않는다.
            const early = last.promise.then((text) => (text && c.isCorrect(text) ? { text, atMs: last.at } : final));
            return Promise.race([early, final]);
        },
        endCard,
        stop() {
            endCard();
            stream?.getTracks().forEach((track) => track.stop());
            stream = null;
            streamPromise = null;
        },
    };
}

// ---------- Web Speech API 래퍼 ----------
function createSpeechGrader({ onInterim, onFinal, onEnd, onUnsupported, onDenied }) {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
        onUnsupported?.();
        return { start() {}, stop() {}, supported: false };
    }
    let recognition = null;
    let active = false;
    let baseline = 0;
    let seenLength = 0;
    function build() {
        const r = new Recognition();
        r.lang = 'en-US';
        // continuous: 카드마다 start/stop을 반복하면 안드로이드 크롬이 매번 시스템 효과음(딩)을
        // 울리는데, 이 소리는 웹페이지 볼륨으로 조절할 수 없다. 퀴즈 한 판 동안 세션 하나를 계속 유지한다.
        r.continuous = true;
        r.interimResults = true;
        r.maxAlternatives = 1;
        r.onresult = (event) => {
            let finalText = '';
            let interimText = '';
            // 카드가 바뀔 때 mark()로 찍어 둔 지점 이전 결과(이전 카드에서 한 말)는 무시한다.
            seenLength = event.results.length;
            for (let i = Math.max(event.resultIndex, baseline); i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) finalText += transcript;
                else interimText += transcript;
            }
            if (interimText) onInterim?.(interimText);
            if (finalText) onFinal?.(finalText);
        };
        r.onerror = (event) => {
            // 'not-allowed'/'service-not-allowed'만 진짜 권한 거부 — 그 외(no-speech 등)는
            // 그냥 조용히 넘어가고 onend에서 알아서 재시작된다.
            if (event.error === 'not-allowed' || event.error === 'service-not-allowed') onDenied?.();
        };
        r.onend = () => { active = false; onEnd?.(); };
        return r;
    }
    return {
        supported: true,
        start() {
            if (active) return;
            try {
                recognition = build();
                baseline = 0;
                seenLength = 0;
                recognition.start();
                active = true;
            } catch { active = false; }
        },
        /** 새 카드 시작: 지금까지 들어온 결과는 이전 카드 몫으로 보고 건너뛴다. */
        mark() { baseline = seenLength; },
        stop() {
            if (!active) return;
            try { recognition?.stop(); } catch { /* ignore */ }
            active = false;
        },
    };
}

// 별점: 덱은 틀린 카드를 다시 넣어 결국 전부 통과해야 끝나므로 "성공 개수"는 항상 전체 수와 같다.
// 그래서 "한 번에 맞힌 카드 비율"(전체 패턴 수 기준)과 평균 반응 속도로 판정한다.
// 19장 기준: ★★★ 18장 이상(≥90%) + 평균 2.5초 이내 / ★★ 14장 이상(≥70%) / ★ 10장 이상(≥50%).
export function starsFor(firstTryCount, total, avgMs) {
    const ratio = total ? firstTryCount / total : 0;
    if (ratio >= 0.9 && avgMs <= 2500) return 3;
    if (ratio >= 0.7) return 2;
    if (ratio >= 0.5) return 1;
    return 0;
}

/** 유료 동사 버튼을 눌렀을 때의 이용 권한 확인. 어떤 경우에도 '무반응'으로 끝나지 않게 결과를 꼭 돌려준다.
 *  'paid' | 'unpaid' | 'guest' | 'unavailable'(로그인 서버 연결 실패·8초 초과)
 *  로컬 미리보기(localhost)에서는 운영 API가 CORS로 막혀 로그인 확인이 불가능하므로, 확인에 실패하면 열어 준다
 *  — 운영 도메인에는 적용되지 않는다. */
export async function checkQuizAccess(getAccessState, onSlow) {
    let giveUp;
    const slow = setTimeout(() => onSlow?.(), 500);
    try {
        const timeout = new Promise((_, reject) => { giveUp = setTimeout(() => reject(new Error('timeout')), 8000); });
        const access = await Promise.race([getAccessState(), timeout]);
        if (access.isPaid === true) return 'paid';
        return access.loggedIn === true ? 'unpaid' : 'guest';
    } catch {
        return ['localhost', '127.0.0.1'].includes(window.location.hostname) ? 'paid' : 'unavailable';
    } finally {
        clearTimeout(slow);
        clearTimeout(giveUp);
    }
}

export function saveGuestStars(verb, stars) {
    try {
        const all = JSON.parse(localStorage.getItem(GUEST_STARS_KEY) || '{}');
        if (!all[verb] || all[verb] < stars) all[verb] = stars;
        localStorage.setItem(GUEST_STARS_KEY, JSON.stringify(all));
    } catch { /* storage may be unavailable */ }
}

export function getGuestStars(verb) {
    try {
        const all = JSON.parse(localStorage.getItem(GUEST_STARS_KEY) || '{}');
        return all[verb] || 0;
    } catch { return 0; }
}

// ---------- 메인 UI ----------
export function createSpeakingQuiz(root, { onComplete } = {}) {
    root.innerHTML = `
        <div class="sq-overlay" role="dialog" aria-modal="true" aria-label="5초 순발력 스피킹 퀴즈">
            <div class="sq-topbar">
                <button type="button" class="sq-close" aria-label="퀴즈 닫기">✕</button>
                <div class="sq-combo" id="sq-combo" hidden></div>
                <div class="sq-progress" id="sq-progress">1 / ${PATTERNS.length}</div>
                <div class="sq-score">SCORE <strong id="sq-score">0</strong></div>
            </div>
            <div class="sq-hud-progress" role="progressbar" aria-label="진행률" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="sq-hud-progress-fill" id="sq-progress-fill"></span></div>
            <div class="sq-stage">
                <div class="sq-countdown" id="sq-countdown" aria-hidden="true"></div>
                <div class="sq-deck" id="sq-deck" aria-hidden="true"></div>
                <div class="sq-deck-count" id="sq-deck-count">남은 카드 ${PATTERNS.length}장</div>
                <div class="sq-card-stage" id="sq-card-stage"></div>
            </div>
            <div class="sq-answer-row">
                <button type="button" class="sq-prev-btn" id="sq-prev-btn" disabled aria-label="이전 카드 다시 풀기">◀ PREV</button>
                <div class="sq-mic" id="sq-mic" hidden>
                    <span class="sq-mic-pulse"></span>
                    <span class="sq-mic-dot"></span>
                </div>
                <div class="sq-transcript" id="sq-transcript" aria-live="polite"></div>
                <span class="sq-review-countdown" id="sq-review-countdown" hidden></span>
                <button type="button" class="sq-flip-retry-btn" id="sq-flip-retry-btn" hidden>↻ TRY AGAIN (다시 뒤집기)</button>
                <button type="button" class="sq-pause-btn" id="sq-pause-btn" hidden>⏸ 일시정지</button>
                <button type="button" class="sq-manual-btn" id="sq-manual-btn">정답 확인 / 패스</button>
            </div>
            <div class="sq-start-screen" id="sq-start-screen">
                <p class="sq-start-verb" id="sq-start-verb"></p>
                <p class="sq-start-desc">동사 하나, ${PATTERNS.length}가지 패턴. 5초 안에 "<span id="sq-start-subject">I</span>"로 바로 말해보세요.</p>
                <p class="sq-start-note" id="sq-start-note" hidden>채점을 위해 말한 음성이 데이나이즈 서버(Google Gemini 음성 인식)로 전송돼요.</p>
                <button type="button" class="sq-start-btn" id="sq-start-btn">⚡ 시작하기</button>
            </div>
            <div class="sq-result" id="sq-result" hidden></div>
        </div>
    `;
    // 화면은 start()가 호출될 때만 연다 — 생성 시점(최초 버튼 클릭)에 미리 열어두지 않는다.

    const els = {
        overlay: root.querySelector('.sq-overlay'),
        close: root.querySelector('.sq-close'),
        combo: root.querySelector('#sq-combo'),
        progress: root.querySelector('#sq-progress'),
        progressBar: root.querySelector('.sq-hud-progress'),
        progressFill: root.querySelector('#sq-progress-fill'),
        score: root.querySelector('#sq-score'),
        deck: root.querySelector('#sq-deck'),
        deckCount: root.querySelector('#sq-deck-count'),
        cardStage: root.querySelector('#sq-card-stage'),
        mic: root.querySelector('#sq-mic'),
        transcript: root.querySelector('#sq-transcript'),
        countdown: root.querySelector('#sq-countdown'),
        reviewCountdown: root.querySelector('#sq-review-countdown'),
        pauseBtn: root.querySelector('#sq-pause-btn'),
        prevBtn: root.querySelector('#sq-prev-btn'),
        retryBtn: root.querySelector('#sq-flip-retry-btn'),
        manualBtn: root.querySelector('#sq-manual-btn'),
        startScreen: root.querySelector('#sq-start-screen'),
        startVerb: root.querySelector('#sq-start-verb'),
        startNote: root.querySelector('#sq-start-note'),
        startBtn: root.querySelector('#sq-start-btn'),
        result: root.querySelector('#sq-result'),
    };

    let state = null;
    let timerHandle = null;
    let tickHandle = null;
    let timerStart = 0;
    let grader = null; // 세션당 한 번만 만든다 — "시작하기" 클릭(진짜 사용자 제스처) 안에서
    let roundCtx = null; // 현재 라운드의 { card, settle, settled } — grader 콜백이 참조한다
    let activeReview = null; // 뒷면 리뷰 구간의 pausable countdown — close() 때 반드시 멈춰야 한다
    let closed = false;
    let onCloseCallback = null;
    let currentWrap = null; // 지금 무대 위에 있는 카드(긴박 맥박 효과를 걸 대상)

    // 우측 하단 "남은 카드 N장" 배지 — querySelector로 직접 잡은 els.deckCount에 매번
    // 무조건 textContent를 다시 써넣는다. 모바일 WebKit에서는 바로 옆 .sq-deck의 transform이
    // 계속 바뀌는 동안, 변화가 없어 보이는 형제 엘리먼트의 텍스트 리페인트를 건너뛰는 경우가
    // 있어 — 그래서 strong forcing 차원에서 레이아웃을 강제로 한 번 읽어(offsetWidth) 리플로우를
    // 일으킨다. CSS 쪽에서도 .sq-deck-count에 자체 컴포지팅 레이어(translateZ(0))를 줘서
    // 이웃 transform과 리페인트가 뒤섞이지 않게 한다.
    function updateDeckBadge(remaining) {
        els.deckCount.textContent = `남은 카드 ${remaining}장`;
        void els.deckCount.offsetWidth;
    }

    function renderDeck(remaining) {
        updateDeckBadge(remaining);
        const total = state?.total || remaining || 1;
        const fraction = Math.max(0, Math.min(1, remaining / total));
        const ghostCount = Math.min(remaining, 6);
        // 레이어 개수만 6장에서 줄이면 17장->7장 구간에서는 두께가 전혀 안 바뀌어 보인다.
        // 그래서 레이어 사이 간격 자체를 남은 비율에 비례해 줄여, 덱 전체 두께가 처음부터
        // 끝까지 계속 얇아지는 것처럼 보이게 한다.
        const spread = 3.4 * Math.max(0.25, fraction);
        els.deck.innerHTML = '';
        for (let i = 0; i < ghostCount; i++) {
            const ghost = document.createElement('div');
            ghost.className = 'sq-deck-ghost';
            ghost.innerHTML = '<span class="sq-deck-logo">DAYNIZE</span>';
            const angle = -14 + i * 1.1;
            const offset = i * spread;
            ghost.style.transform = `translate(${-offset}px, ${-offset}px) rotate(${angle}deg)`;
            els.deck.appendChild(ghost);
        }
    }

    // PASS 순간 도장 주변으로 튀는 오렌지·골드 파티클. 각 조각에 방향/거리를 CSS 변수로 주고
    // 애니메이션은 CSS가 맡는다. 끝나면 스스로 지워진다.
    function burstParticles(target) {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const layer = document.createElement('div');
        layer.className = 'sq-particles';
        const colors = ['#FF6648', '#FFB23F', '#FFD36B', '#FF8A6E'];
        for (let i = 0; i < 22; i++) {
            const p = document.createElement('span');
            const angle = (Math.PI * 2 * i) / 22 + Math.random() * 0.4;
            const dist = 60 + Math.random() * 90;
            p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
            p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
            p.style.setProperty('--size', `${4 + Math.random() * 6}px`);
            p.style.setProperty('--delay', `${Math.random() * 60}ms`);
            p.style.background = colors[i % colors.length];
            p.style.color = colors[i % colors.length];
            layer.appendChild(p);
        }
        target.appendChild(layer);
        setTimeout(() => layer.remove(), 900);
    }
    function popScore() {
        els.score.classList.remove('sq-score-pop');
        void els.score.offsetWidth;
        els.score.classList.add('sq-score-pop');
    }

    function clearTimer() {
        if (timerHandle) { clearTimeout(timerHandle); timerHandle = null; }
        if (tickHandle) { clearInterval(tickHandle); tickHandle = null; }
        els.countdown.textContent = '';
        els.countdown.className = 'sq-countdown';
    }

    // 앞면 5초 구간에 쓰는 돌출형 숫자 카운트다운 — 한글 문장 가독성을 가리지 않도록
    // 카드 위에 떠 있는 큰 배지로만 보여주고, 3/2/1은 포인트 컬러로 강조한다.
    function showCountdownNumber(n) {
        els.countdown.textContent = String(n);
        els.countdown.classList.toggle('sq-countdown-accent', n <= 3);
        currentWrap?.classList.toggle('sq-card--urgent', n <= 2);
        els.countdown.classList.remove('sq-countdown-pop');
        void els.countdown.offsetWidth;
        els.countdown.classList.add('sq-countdown-pop');
    }

    function updateProgress() {
        els.progress.textContent = `${state.index + 1} / ${state.deck.length}`;
        updateProgressBar();
    }
    // 오렌지 진행 게이지: 실제로 통과(PASS)한 카드 수 / 전체 패턴 수. TRY AGAIN 카드는 덱 뒤로
    // 다시 들어가므로, "몇 장째인가"가 아니라 "몇 장을 끝냈는가"로 채워야 끝에서 정확히 100%가 된다.
    function updateProgressBar() {
        const passed = state ? state.results.filter((r) => r.success).length : 0;
        const pct = state ? Math.round((passed / state.total) * 100) : 0;
        els.progressFill.style.transform = `scaleX(${pct / 100})`;
        els.progressBar.setAttribute('aria-valuenow', String(pct));
    }

    function updateCombo() {
        if (state.combo >= 2) {
            els.combo.hidden = false;
            els.combo.textContent = `${state.combo} COMBO 🔥`;
            els.combo.classList.remove('sq-combo-pop');
            void els.combo.offsetWidth;
            els.combo.classList.add('sq-combo-pop');
        } else {
            els.combo.hidden = true;
        }
        // 3콤보 이상: 카드 테두리에 은은한 오렌지 광채
        els.overlay.classList.toggle('sq-hot', state.combo >= 3);
    }

    function startRoundTimer(onTimeout) {
        timerStart = Date.now();
        let remaining = ROUND_SECONDS;
        showCountdownNumber(remaining);
        timerHandle = setTimeout(onTimeout, ROUND_SECONDS * 1000);
        // 1초 간격으로 숫자를 한 칸씩 내린다(초침 효과음은 없음 — 무음).
        tickHandle = setInterval(() => {
            remaining -= 1;
            if (remaining >= 1) showCountdownNumber(remaining);
            else { clearInterval(tickHandle); tickHandle = null; }
        }, 1000);
    }

    // 퀴즈 한 판 동안(시작하기 ~ 결과/닫기)만 true. 이 동안엔 인식 세션이 끊겨도 다시 켠다.
    let listeningSession = false;
    function stopListening() {
        listeningSession = false;
        grader?.stop();
        els.mic.hidden = true;
    }

    // 세션(퀴즈 한 판)당 딱 한 번, "⚡ 시작하기" 클릭이라는 진짜 사용자 제스처 안에서
    // 동기적으로 호출된다 — 그래야 SpeechRecognition이 마이크 권한 프롬프트를 띄우고
    // 실제로 듣기 시작한다. setTimeout 등으로 한 박자 늦게 최초 start()를 호출하면
    // (이전 구현의 버그) 일부 브라우저가 "진짜 사용자 조작이 아니다"로 보고 조용히
    // 무시해 버려서, 음성인식도 마이크 UI도 전혀 동작하지 않았었다. 이후 카드들은
    // 이미 권한이 승인된 상태라 setTimeout 안에서 다시 start()를 불러도 문제없다.
    function initSpeechGrader() {
        els.manualBtn.hidden = true;
        listeningSession = true;
        if (USE_SERVER_GRADING) {
            grader = createServerGrader({
                onUnsupported: () => {
                    els.manualBtn.hidden = false;
                    els.transcript.textContent = '이 브라우저는 녹음을 지원하지 않아요 — 말한 뒤 아래 버튼으로 직접 확인해 주세요.';
                },
                onDenied: () => {
                    listeningSession = false;
                    els.manualBtn.hidden = false;
                    els.transcript.textContent = '마이크 권한이 꺼져 있어요 — 말한 뒤 아래 버튼으로 직접 확인해 주세요.';
                },
            });
            grader.start();
            return;
        }
        grader = createSpeechGrader({
            onInterim: (text) => {
                if (!roundCtx || roundCtx.settled) return;
                els.transcript.textContent = text;
                if (gradeAnswer(text, roundCtx.card)) roundCtx.settle(true);
            },
            onFinal: (text) => {
                if (!roundCtx || roundCtx.settled) return;
                state.lastHeard = text.trim();
                els.transcript.textContent = text;
                if (gradeAnswer(text, roundCtx.card)) roundCtx.settle(true);
            },
            // 브라우저가 침묵 등으로 세션을 끝내면, 퀴즈가 진행 중인 동안에는 다시 켠다.
            onEnd: () => { if (listeningSession) grader?.start(); },
            onUnsupported: () => {
                els.manualBtn.hidden = false;
                els.transcript.textContent = '이 브라우저는 음성 인식을 지원하지 않아요 — 말한 뒤 아래 버튼으로 직접 확인해 주세요.';
            },
            onDenied: () => {
                listeningSession = false; // 권한 거부면 재시작 루프를 돌지 않는다
                els.manualBtn.hidden = false;
                els.transcript.textContent = '마이크 권한이 꺼져 있어요 — 말한 뒤 아래 버튼으로 직접 확인해 주세요.';
            },
        });
        grader.start();
    }

    // 진행 중인 라운드(앞면 카운트다운 / 뒷면 리뷰 / 퇴장 애니메이션)를 흔적 없이 끊는다.
    // PREV·TRY AGAIN·닫기에서 공통으로 쓴다.
    function abortRound() {
        roundCtx?.cancel();
        roundCtx = null;
        clearTimer();
        activeReview?.stop();
        activeReview = null;
        els.reviewCountdown.hidden = true;
        els.pauseBtn.hidden = true;
        els.pauseBtn.onclick = null;
        els.retryBtn.hidden = true;
        els.mic.hidden = true;
    }
    function updatePrevButton() {
        els.prevBtn.disabled = !state || state.history.length === 0;
    }

    function drawNextCard() {
        if (state.index >= state.deck.length) { showResult(); return; }
        const card = state.deck[state.index];
        const isReview = !!card.review; // PREV로 불러온 복습 카드: 점수·진행률·별점에 반영하지 않는다
        updateProgress();
        renderDeck(state.deck.length - state.index);
        updatePrevButton();
        els.transcript.textContent = isReview ? '복습 카드 — 점수에는 반영되지 않아요' : '';
        els.reviewCountdown.hidden = true;
        els.pauseBtn.hidden = true;
        els.pauseBtn.onclick = null;
        els.retryBtn.hidden = true;

        // TRY AGAIN(다시 뒤집기)이 이 카드를 "처음부터" 다시 풀 수 있도록, 시작 시점의 기록을 떠 둔다.
        const snapshot = { score: state.score, combo: state.combo, comboMax: state.comboMax, resultsLen: state.results.length };

        const wrap = document.createElement('div');
        wrap.className = `sq-card sq-card--entering${isReview ? ' sq-card--review' : ''}`;
        wrap.innerHTML = `
            <div class="sq-card-inner">
                <div class="sq-card-face sq-card-front">
                    <span class="sq-card-tag">${isReview ? '복습 · ' : ''}${escapeHtml(card.grammarTag)}</span>
                    <p class="sq-card-ko">${escapeHtml(card.koFront)}</p>
                </div>
                <div class="sq-card-face sq-card-back">
                    <p class="sq-card-en">${escapeHtml(card.enBack)}</p>
                    <p class="sq-card-liaison"><strong>${card.liaisonLabel || '연음'}</strong> ${escapeHtml(card.liaison)}</p>
                    <p class="sq-card-nuance"><strong>${card.nuanceLabel || '속마음'}</strong> ${escapeHtml(card.nuance)}</p>
                    <p class="sq-card-heard" id="sq-card-heard"></p>
                </div>
            </div>
            <button type="button" class="sq-card-stamp" id="sq-card-stamp" hidden></button>
        `;
        els.cardStage.innerHTML = '';
        els.cardStage.appendChild(wrap);
        currentWrap = wrap;
        // 다음 프레임에 entering 클래스를 떼어 "deck -> center" 상승 트랜지션을 재생한다.
        requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.remove('sq-card--entering')));

        let settled = false;
        let cancelled = false;
        let riseHandle = null;
        let exitHandle = null;
        let pendingHandle = null;  // '채점 중…' 표시 예약
        let judgedAt = 0;          // 판정(PASS/TRY AGAIN)이 나온 시각. 0이면 아직 채점 중
        let passed = false;
        let reviewDone = false;    // 해설 3초가 끝났는지
        let pendingRound = false;  // 먼저 뒤집고 나중에 판정하는 카드인지(안드로이드)
        const stamp = wrap.querySelector('#sq-card-stamp');

        // 바로 판정까지 나는 경우(정답 인식·데스크톱 시간 초과·직접 확인): 뒤집기와 판정을 한 번에.
        function settle(success, elapsedMs) {
            if (settled || cancelled) return;
            // 서버 채점은 '몇 초까지의 녹음에서 맞았는지'를 반응 시간으로 쓴다(네트워크 지연 제외).
            const elapsed = elapsedMs ?? (Date.now() - timerStart);
            grader?.endCard?.();   // 안드로이드(서버 채점): 이 카드 녹음만 멈춘다(마이크 스트림은 유지)
            reveal();
            judge(success, elapsed);
        }

        // 판정 반영: 점수·콤보·도장. 카드가 이미 뒤집힌 뒤에 늦게 불릴 수도 있다(안드로이드 백그라운드 채점).
        function judge(success, elapsed) {
            if (judgedAt || cancelled) return;
            judgedAt = Date.now();
            passed = success;
            clearTimeout(pendingHandle);
            if (!isReview) {
                const key = card.pattern.id;
                const attempts = state.attempts.get(key) || 0;
                state.results.push({ success, elapsed, firstTry: success && attempts === 0 });
                if (!success) state.attempts.set(key, attempts + 1);
                if (success) {
                    state.combo += 1;
                    state.comboMax = Math.max(state.comboMax, state.combo);
                    const speedBonus = Math.max(0, Math.round((ROUND_SECONDS * 1000 - elapsed) / ROUND_SECONDS / 1000 * 50));
                    state.score += 100 + speedBonus;
                } else {
                    state.combo = 0;
                }
                updateCombo();
                els.score.textContent = String(state.score);
                updateProgressBar();
                if (success) popScore();
            }
            if (success) burstParticles(wrap);
            const heard = wrap.querySelector('#sq-card-heard');
            if (heard) heard.textContent = state.lastHeard ? `내가 말한 내용: "${state.lastHeard}"` : '';
            stamp.hidden = false;
            stamp.textContent = success ? 'PASS!' : 'TRY AGAIN';
            stamp.className = `sq-card-stamp ${success ? 'sq-stamp-pass' : 'sq-stamp-retry'}`;
            // TRY AGAIN 도장 자체도 누르면 바로 다시 뒤집힌다.
            stamp.disabled = success;
            stamp.setAttribute('aria-label', success ? '통과' : '다시 뒤집어 이 카드 재도전');
            stamp.onclick = success ? null : retryThisCard;
            if (reviewDone) leaveWhenReady(VERDICT_MIN_MS); // 해설 시간이 먼저 끝나 판정을 기다리던 중이었다
        }

        // 채점 결과와 상관없이 카드를 뒤집어 해설을 보여준다.
        function reveal() {
            settled = true;
            if (roundCtx) roundCtx.settled = true;
            clearTimer();
            els.mic.hidden = true; // 인식 세션은 끄지 않는다(끄고 켤 때마다 안드로이드 시스템 '딩')
            wrap.classList.remove('sq-card--urgent');
            wrap.classList.add('sq-card--flipped');

            // 뒷면(정답/설명) 리뷰 구간 — 앞면의 돌출형 카운트다운 대신 작고 차분한
            // "Ns" 표시 + 일시정지/계속 + 다시 뒤집기 버튼만 둔다. 일시정지 중엔 카운트가 멈춰서 유지된다.
            els.reviewCountdown.hidden = false;
            els.reviewCountdown.textContent = `${REVIEW_SECONDS}s`;
            els.pauseBtn.hidden = false;
            els.pauseBtn.textContent = '⏸ 일시정지';
            els.retryBtn.hidden = false;
            els.retryBtn.onclick = retryThisCard;
            const review = createPausableCountdown(REVIEW_SECONDS, {
                onTick: (left) => { els.reviewCountdown.textContent = `${left}s`; },
                onDone: () => {
                    activeReview = null;
                    els.reviewCountdown.hidden = true;
                    els.pauseBtn.hidden = true;
                    els.pauseBtn.onclick = null;
                    reviewDone = true;
                    // 판정이 아직이면 judge()가 이어서 넘긴다 — 해설은 그대로 보이고 '채점 중…'만 남는다.
                    if (judgedAt) leaveWhenReady(Math.max(0, pendingRound ? VERDICT_MIN_MS - (Date.now() - judgedAt) : 0));
                },
            });
            // close()가 끊어서 멈출 수 있도록 세션 변수에 기록해 둔다 — 그렇지 않으면
            // 리뷰 구간 도중 사용자가 ✕를 눌러 닫아도 1초 간격 interval이 숨겨진 채로 계속
            // 돌다가, 화면이 닫힌 뒤에 drawNextCard()/showResult()를 불러버리는 버그가 난다.
            activeReview = review;
            els.pauseBtn.onclick = () => {
                if (review.paused) {
                    review.resume();
                    els.pauseBtn.textContent = '⏸ 일시정지';
                } else {
                    review.pause();
                    els.pauseBtn.textContent = '▶ 계속';
                }
            };
            review.start();
        }

        function leaveWhenReady(delayMs) {
            if (delayMs > 0) { exitHandle = setTimeout(leave, delayMs); return; }
            leave();
        }
        function leave() {
            exitHandle = null;
            if (cancelled) return;
            els.retryBtn.hidden = true;
            wrap.classList.add(passed ? 'sq-card--exit-success' : 'sq-card--exit-retry');
            exitHandle = setTimeout(() => {
                exitHandle = null;
                if (cancelled) return;
                if (!passed && !isReview) state.deck.push(card); // 다시 덱 맨 아래로
                if (!isReview) state.history.push(card);          // PREV로 불러올 수 있게 기록
                if (isReview) state.deck.splice(state.index, 1);  // 복습 카드는 덱에서 빠진다
                else state.index += 1;
                // PASS/TRY AGAIN으로 카드가 실제로 퇴장하는 이 시점에도 배지를 한 번 더
                // 직접 갱신한다 — 다음 drawNextCard()의 renderDeck() 호출을 기다리지 않고
                // 바로 지금 숫자가 줄어든 걸 보여준다.
                updateDeckBadge(state.deck.length - state.index);
                drawNextCard();
            }, 420);
        }

        // TRY AGAIN(다시 뒤집기): 다음 카드로 넘기지 않고, 이 카드를 시작 전 상태로 되돌린 뒤
        // 앞면부터 5초 카운트다운을 새로 시작한다. (틀린 기록은 attempts에 남아 '한 번에 성공'에서는 빠진다.)
        function retryThisCard() {
            if (!settled || cancelled) return;
            abortRound();
            state.score = snapshot.score;
            state.combo = snapshot.combo;
            state.comboMax = snapshot.comboMax;
            state.results.length = snapshot.resultsLen;
            els.score.textContent = String(state.score);
            updateCombo();
            updateProgressBar();
            drawNextCard(); // index를 그대로 두었으므로 같은 카드가 다시 나온다
        }

        state.lastHeard = '';
        roundCtx = {
            card,
            settle,
            settled: false,
            cancel() {
                // 해설을 이미 봤는데 판정 전에 다시 풀거나 나가면 '한 번에 성공'으로는 치지 않는다.
                if (pendingRound && !judgedAt && !isReview) {
                    state.attempts.set(card.pattern.id, (state.attempts.get(card.pattern.id) || 0) + 1);
                }
                cancelled = true;
                settled = true;
                clearTimeout(pendingHandle);
                grader?.endCard?.();
                if (riseHandle) clearTimeout(riseHandle);
                if (exitHandle) clearTimeout(exitHandle);
            },
        };

        riseHandle = setTimeout(() => {
            riseHandle = null;
            if (settled || cancelled) return;
            els.mic.hidden = false;
            if (grader?.server) {
                grader.beginCard({
                    isCorrect: (text) => gradeAnswer(text, card),
                    onHeard: (text, atMs) => {
                        if (settled || cancelled) return;
                        state.lastHeard = text;
                        els.transcript.textContent = text;
                        if (gradeAnswer(text, card)) settle(true, atMs);
                    },
                    onSpeechEnd: finishServerRound,
                });
                startRoundTimer(finishServerRound);
                return;
            }
            grader?.mark();  // 이전 카드에서 한 말은 이번 카드 채점에서 제외
            grader?.start(); // 세션이 이미 켜져 있으면 아무것도 안 한다(시스템 '딩' 없음)
            startRoundTimer(() => settle(false));
        }, RISE_DELAY_MS);

        // 안드로이드(서버 채점): 5초가 끝나거나 말을 마치면 카드를 '먼저' 뒤집고, 채점은 뒤에서 마저 한다.
        async function finishServerRound() {
            if (settled || cancelled) return;
            pendingRound = true;
            reveal();
            els.transcript.textContent = '';
            // 무음이면 0.1초 안팎에 판정이 나므로, 조금 기다려 봐도 결과가 없을 때만 '채점 중…'을 띄운다.
            pendingHandle = setTimeout(() => {
                stamp.hidden = false;
                stamp.disabled = true;
                stamp.textContent = '채점 중…';
                stamp.className = 'sq-card-stamp sq-stamp-pending';
                stamp.setAttribute('aria-label', '채점 중');
            }, 200);
            const result = await grader.finishCard();
            if (cancelled || judgedAt) return;
            if (result.error) {
                els.manualBtn.hidden = false;
                els.transcript.textContent = '채점 서버에 연결하지 못했어요 — 아래 버튼으로 직접 확인할 수도 있어요.';
                judge(false, ROUND_SECONDS * 1000);
                return;
            }
            const text = result.text || '';
            state.lastHeard = text;
            els.transcript.textContent = result.silent ? '목소리가 들리지 않았어요' : text;
            judge(!!text && gradeAnswer(text, card), result.atMs ?? ROUND_SECONDS * 1000);
        }

        // 채점 중에 누르면 그 자리에서 판정을 확정한다.
        els.manualBtn.onclick = () => { if (pendingRound) judge(true, ROUND_SECONDS * 1000); else settle(true); };
    }

    // ◀ PREV: 직전에 풀었던 카드를 "복습 카드"로 지금 자리에 끼워 넣어 앞면부터 다시 푼다.
    // 지금 풀던 카드는 그대로 그 뒤에 남는다. 복습 카드를 푸는 중에 또 누르면 한 장 더 앞으로 간다.
    els.prevBtn.addEventListener('click', () => {
        if (!state || state.history.length === 0) return;
        const current = state.deck[state.index];
        abortRound();
        if (current?.review) state.deck.splice(state.index, 1); // 보던 복습 카드는 치우고 더 이전으로
        const prev = state.history.pop();
        state.deck.splice(state.index, 0, { ...prev, review: true });
        drawNextCard();
    });

    function showResult() {
        stopListening();
        els.cardStage.innerHTML = '';
        els.mic.hidden = true;
        els.transcript.textContent = '';
        els.reviewCountdown.hidden = true;
        els.pauseBtn.hidden = true;
        els.pauseBtn.onclick = null;
        els.countdown.textContent = '';
        els.countdown.className = 'sq-countdown';
        els.overlay.classList.remove('sq-hot');
        updateProgressBar();
        const passes = state.results.filter((r) => r.success);
        const firstTryCount = state.results.filter((r) => r.firstTry).length;
        // 평균 반응 속도는 '맞힌 카드'만으로 잰다(시간 초과 5초가 섞여 평균을 왜곡하지 않게).
        const avgMs = passes.length
            ? Math.round(passes.reduce((sum, r) => sum + r.elapsed, 0) / passes.length)
            : 0;
        const stars = starsFor(firstTryCount, state.total, avgMs);
        const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
        els.result.hidden = false;
        els.result.innerHTML = `
            <p class="sq-result-stars">${starStr}</p>
            <p class="sq-result-summary">한 번에 성공 ${firstTryCount} / ${state.total}장 · 평균 ${(avgMs / 1000).toFixed(1)}초 · 최고 콤보 ${state.comboMax} · SCORE ${state.score}</p>
            <div class="sq-result-actions">
                <button type="button" class="sq-result-btn sq-result-retry" id="sq-retry-btn">다시 도전하기</button>
                <button type="button" class="sq-result-btn sq-result-next" id="sq-next-btn">${escapeHtml(state.entry.nextLabel || '다른 동사로 넘어가기')}</button>
            </div>
        `;
        onComplete?.({ verb: state.entry.b, stars, score: state.score, comboMax: state.comboMax, completedAt: new Date().toISOString() });
        els.result.querySelector('#sq-retry-btn').addEventListener('click', () => start(state.entry));
        els.result.querySelector('#sq-next-btn').addEventListener('click', () => close());
    }

    function start(entry) {
        closed = false;
        root.hidden = false;
        root.classList.add('sq-open');
        stopListening();
        grader = null;
        abortRound();
        // entry.cards가 있으면(상태·손상 영어) 19패턴 대신 그 카드 묶음으로 같은 퀴즈를 진행한다.
        const deck = entry.cards ? shuffle(entry.cards) : shuffle(PATTERNS).map((p) => buildCard(entry, p));
        state = { entry, deck, total: deck.length, index: 0, score: 0, combo: 0, comboMax: 0, results: [], lastHeard: '', history: [], attempts: new Map() };
        updatePrevButton();
        updateDeckBadge(deck.length); // 템플릿의 정적 초기값에 기대지 않고 시작 시점에 바로 정확한 숫자로 덮어쓴다
        els.cardStage.innerHTML = '';
        els.mic.hidden = true;
        els.transcript.textContent = '';
        els.countdown.textContent = '';
        els.countdown.className = 'sq-countdown';
        els.reviewCountdown.hidden = true;
        els.pauseBtn.hidden = true;
        els.pauseBtn.onclick = null;
        els.score.textContent = '0';
        els.combo.hidden = true;
        els.overlay.classList.remove('sq-hot');
        currentWrap = null;
        updateProgressBar();
        els.result.hidden = true;
        els.startScreen.hidden = false;
        els.startVerb.textContent = `${entry.title || entry.b} — ${entry.k.split('·')[0]}`;
        if (entry.startDesc) root.querySelector('.sq-start-desc').textContent = entry.startDesc;
        else root.querySelector('#sq-start-subject').textContent = entry.subject?.[2] || 'I'; // rain·rust 등은 It
        els.startNote.hidden = !USE_SERVER_GRADING;
        els.startBtn.onclick = () => {
            // 동기 호출 순서가 핵심: 이 click 핸들러 "안에서" 바로 SpeechRecognition(안드로이드는
            // 마이크 녹음)을 최초 기동해야 iOS/Android가 진짜 사용자 제스처로 인식한다.
            initSpeechGrader();
            els.startScreen.hidden = true;
            if (grader?.server) {
                // 마이크 권한 창에 답하는 동안 첫 카드 5초가 흘러가지 않게, 권한이 정해진 뒤 시작한다.
                const session = state;
                els.transcript.textContent = '마이크 준비 중…';
                grader.ready.then(() => {
                    if (closed || state !== session) return;
                    if (els.transcript.textContent === '마이크 준비 중…') els.transcript.textContent = '';
                    drawNextCard();
                });
                return;
            }
            drawNextCard();
        };
    }

    // 닫기는 DOM을 지우지 않고 보이기/숨기기만 전환한다 — innerHTML을 비워버리면 els.* 캐시가
    // 전부 죽은 참조가 되어, 같은 동사를 다시 열었을 때(재도전/다른 동사 전환 후 재진입)
    // 아무것도 안 그려지는 버그가 난다.
    function close() {
        if (closed) return;
        closed = true;
        stopListening();
        abortRound();
        root.classList.remove('sq-open');
        root.hidden = true;
        onCloseCallback?.();
    }
    els.close.addEventListener('click', close);
    els.overlay.addEventListener('keydown', (event) => { if (event.key === 'Escape') close(); });

    return {
        start,
        close,
        onClose(callback) { onCloseCallback = callback; },
    };
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
