// '동사활용사전' 5초 순발력 스피킹 퀴즈. 기존 검색/19패턴 보기 화면은 건드리지 않고,
// verb-dictionary-page.js가 이 모듈을 불러와 전용 오버레이로만 띄운다.
import { PATTERNS, buildFirstPersonSentence } from './verb-dictionary-data.mjs?v=17';

const ROUND_SECONDS = 5; // 앞면: 돌출형 카운트다운(5->1)이 흐르는 구간
const REVIEW_SECONDS = 3; // 뒷면: 정답/설명을 보여주는 차분한 리뷰 구간(일시정지 가능)
const RISE_DELAY_MS = 200; // 카드 안착 후 마이크 자동 오픈까지의 딜레이
const MUTE_KEY = 'daynize.speakingQuiz.muted'; // 예전 on/off 설정(이어받기용)
const VOLUME_KEY = 'daynize.speakingQuiz.volume';
const GUEST_STARS_KEY = 'daynize.speakingQuiz.guestStars';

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

// ---------- 효과음 전체를 WebAudio로 즉석 합성 ----------
// 카드 등장("쉭")·초침("틱")·카드 퇴장(플립/PASS/TRY AGAIN)·완주음은 전부 playSfx() 한 곳을
// 거쳐 나가고, 모두 같은 currentVolume 하나만 참조한다. <audio> 요소는 쓰지 않는다.
// 볼륨은 (1) 각 효과음의 피크 진폭에 currentVolume을 직접 곱하고 (2) masterGain에도 걸어
// 이중으로 적용한다 — 일부 안드로이드/iOS 브라우저는 GainNode만으로는 확실히 줄지 않는다.
// currentVolume이 0이면 노드를 아예 만들지 않고 바로 return(완전 무음).
export const VOLUME_STEPS = [1, 0.5, 0.2, 0];
function createSoundEngine() {
    let ctx = null;
    let masterGain = null;
    let currentVolume = 1;
    try {
        const saved = localStorage.getItem(VOLUME_KEY);
        if (saved !== null && VOLUME_STEPS.includes(Number(saved))) currentVolume = Number(saved);
        else if (localStorage.getItem(MUTE_KEY) === 'true') currentVolume = 0; // 예전 음소거 설정 이어받기
    } catch { /* storage may be unavailable */ }

    function ensureContext() {
        if (ctx) return ctx;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = currentVolume;
        masterGain.connect(ctx.destination);
        return ctx;
    }
    function resumeIfNeeded(audioCtx) {
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    }
    // 모바일 터치 제스처 핸들러에서 직접 호출 — 컨텍스트가 없으면 만들고, suspended면 즉시 깨운다.
    function wake() {
        const audioCtx = ensureContext();
        if (audioCtx) resumeIfNeeded(audioCtx);
    }
    /** 모든 효과음의 단일 입구. 무음이면 아무것도 만들지 않는다. */
    function playSfx(kind, arg) {
        if (currentVolume === 0) return;
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        resumeIfNeeded(audioCtx);
        const v = currentVolume;
        if (kind === 'enter') playShhhk(audioCtx, v);
        else if (kind === 'tick') playTick(audioCtx, v);
        else if (kind === 'exit') playFlip(audioCtx, v, arg);
        else if (kind === 'complete') playComplete(audioCtx, v);
    }
function playShhhk(audioCtx, v) {
        const duration = 0.18;
        const bufferSize = Math.floor(audioCtx.sampleRate * duration);
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 2200;
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.22 * v, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        noise.connect(filter).connect(gain).connect(masterGain);
        noise.start();
        noise.stop(audioCtx.currentTime + duration);
    }
    function playTick(audioCtx, v) {
        const t0 = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1500, t0);
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.12 * v, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.06);
        osc.connect(gain).connect(masterGain);
        osc.start(t0);
        osc.stop(t0 + 0.06);
    }
    /** 카드 플립 판정음 — 정답(success)은 짧은 상승 2음, 오답/시간초과는 낮은 1음. */
    function playFlip(audioCtx, v, success) {
        const t0 = audioCtx.currentTime;
        const notes = success ? [523.25, 659.25] : [293.66];
        const step = 0.09;
        notes.forEach((freq, i) => {
            const t = t0 + i * step;
            const osc = audioCtx.createOscillator();
            osc.type = success ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(freq, t);
            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(0.18 * v, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
            osc.connect(gain).connect(masterGain);
            osc.start(t);
            osc.stop(t + 0.22);
        });
    }
    /** 전체 카드 완주 결과 모달 등장 효과음 — 짧은 3음 상승 팡파르. */
    function playComplete(audioCtx, v) {
        const t0 = audioCtx.currentTime;
        [523.25, 659.25, 783.99].forEach((freq, i) => {
            const t = t0 + i * 0.1;
            const osc = audioCtx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(0.2 * v, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
            osc.connect(gain).connect(masterGain);
            osc.start(t);
            osc.stop(t + 0.4);
        });
    }
    return {
        init: ensureContext,
        wake,
        playSfx,
        get currentVolume() { return currentVolume; },
        setVolume(value) {
            currentVolume = VOLUME_STEPS.includes(value) ? value : 1;
            try { localStorage.setItem(VOLUME_KEY, String(currentVolume)); } catch { /* storage may be unavailable */ }
            if (masterGain) masterGain.gain.setTargetAtTime(currentVolume, ctx.currentTime, 0.01);
        },
        /** 100% → 50% → 20% → 0% → 100% … 다음 단계로 넘기고 새 값을 돌려준다. */
        cycleVolume() {
            const i = VOLUME_STEPS.indexOf(currentVolume);
            this.setVolume(VOLUME_STEPS[(i + 1) % VOLUME_STEPS.length]);
            return currentVolume;
        },
    };
}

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
                <button type="button" class="sq-mute" id="sq-mute" aria-label="효과음 크기 100%"><span class="sq-vol-icon" aria-hidden="true">🔊</span><span class="sq-vol-badge" id="sq-vol-badge">100%</span></button>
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
                <p class="sq-start-desc">동사 하나, ${PATTERNS.length}가지 패턴. 5초 안에 "I"로 바로 말해보세요.</p>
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
        mute: root.querySelector('#sq-mute'),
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
        startBtn: root.querySelector('#sq-start-btn'),
        result: root.querySelector('#sq-result'),
    };

    const sound = createSoundEngine();
    const volumeBadge = els.mute.querySelector('#sq-vol-badge');
    const volumeIcon = els.mute.querySelector('.sq-vol-icon');
    function renderVolumeButton() {
        const v = sound.currentVolume;
        const label = v === 0 ? 'OFF' : `${Math.round(v * 100)}%`;
        volumeIcon.textContent = v === 0 ? '🔇' : v <= 0.2 ? '🔈' : v <= 0.5 ? '🔉' : '🔊';
        volumeBadge.textContent = label;
        els.mute.dataset.level = label;
        els.mute.setAttribute('aria-label', v === 0 ? '효과음 꺼짐 — 눌러서 100%로' : `효과음 크기 ${label} — 눌러서 줄이기`);
    }
    renderVolumeButton();
    // 한 번 누를 때마다 100% → 50% → 20% → OFF로 돌고, 바뀐 크기로 확인용 "틱"을 바로 한 번 들려준다.
    els.mute.addEventListener('click', () => {
        sound.wake();
        sound.cycleVolume();
        renderVolumeButton();
        sound.playSfx('tick');
    });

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
        // 1초 간격으로 숫자를 한 칸씩 내리며, 긴장감 있는 초침 효과음(음소거 토글과 연동)도 함께 울린다.
        tickHandle = setInterval(() => {
            remaining -= 1;
            sound.playSfx('tick');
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
                    <p class="sq-card-liaison"><strong>연음</strong> ${escapeHtml(card.liaison)}</p>
                    <p class="sq-card-nuance"><strong>속마음</strong> ${escapeHtml(card.nuance)}</p>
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
        sound.playSfx('enter');

        let settled = false;
        let cancelled = false;
        let riseHandle = null;
        let exitHandle = null;

        function settle(success) {
            if (settled || cancelled) return;
            settled = true;
            if (roundCtx) roundCtx.settled = true;
            clearTimer();
            els.mic.hidden = true; // 인식 세션은 끄지 않는다(끄고 켤 때마다 안드로이드 시스템 '딩')
            const elapsed = Date.now() - timerStart;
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
            wrap.classList.remove('sq-card--urgent');
            if (success) burstParticles(wrap);

            wrap.classList.add('sq-card--flipped');
            const heard = wrap.querySelector('#sq-card-heard');
            if (heard) heard.textContent = state.lastHeard ? `내가 말한 내용: "${state.lastHeard}"` : '';
            const stamp = wrap.querySelector('#sq-card-stamp');
            stamp.hidden = false;
            stamp.textContent = success ? 'PASS!' : 'TRY AGAIN';
            stamp.className = `sq-card-stamp ${success ? 'sq-stamp-pass' : 'sq-stamp-retry'}`;
            // TRY AGAIN 도장 자체도 누르면 바로 다시 뒤집힌다.
            stamp.disabled = success;
            stamp.setAttribute('aria-label', success ? '통과' : '다시 뒤집어 이 카드 재도전');
            stamp.onclick = success ? null : retryThisCard;
            sound.playSfx('exit', success);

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
                    els.retryBtn.hidden = true;
                    wrap.classList.add(success ? 'sq-card--exit-success' : 'sq-card--exit-retry');
                    exitHandle = setTimeout(() => {
                        exitHandle = null;
                        if (cancelled) return;
                        if (!success && !isReview) state.deck.push(card); // 다시 덱 맨 아래로
                        if (!isReview) state.history.push(card);          // PREV로 불러올 수 있게 기록
                        if (isReview) state.deck.splice(state.index, 1);  // 복습 카드는 덱에서 빠진다
                        else state.index += 1;
                        // PASS/TRY AGAIN으로 카드가 실제로 퇴장하는 이 시점에도 배지를 한 번 더
                        // 직접 갱신한다 — 다음 drawNextCard()의 renderDeck() 호출을 기다리지 않고
                        // 바로 지금 숫자가 줄어든 걸 보여준다.
                        updateDeckBadge(state.deck.length - state.index);
                        drawNextCard();
                    }, 420);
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
                cancelled = true;
                settled = true;
                if (riseHandle) clearTimeout(riseHandle);
                if (exitHandle) clearTimeout(exitHandle);
            },
        };

        riseHandle = setTimeout(() => {
            riseHandle = null;
            if (settled || cancelled) return;
            els.mic.hidden = false;
            grader?.mark();  // 이전 카드에서 한 말은 이번 카드 채점에서 제외
            grader?.start(); // 세션이 이미 켜져 있으면 아무것도 안 한다(시스템 '딩' 없음)
            startRoundTimer(() => settle(false));
        }, RISE_DELAY_MS);

        els.manualBtn.onclick = () => settle(true);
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
        sound.playSfx('complete');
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
                <button type="button" class="sq-result-btn sq-result-next" id="sq-next-btn">다른 동사로 넘어가기</button>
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
        const deck = shuffle(PATTERNS).map((p) => buildCard(entry, p));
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
        els.startVerb.textContent = `${entry.b} — ${entry.k.split('·')[0]}`;
        els.startBtn.onclick = () => {
            // 동기 호출 순서가 핵심: 이 click 핸들러 "안에서" 바로 오디오 컨텍스트를 깨우고
            // SpeechRecognition을 최초 기동해야 iOS/Android가 진짜 사용자 제스처로 인식한다.
            sound.wake();
            initSpeechGrader();
            els.startScreen.hidden = true;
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
