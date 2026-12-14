// '동사활용사전' 5초 순발력 스피킹 퀴즈. 기존 검색/17패턴 보기 화면은 건드리지 않고,
// verb-dictionary-page.js가 이 모듈을 불러와 전용 오버레이로만 띄운다.
import { PATTERNS, buildFirstPersonSentence } from './verb-dictionary-data.mjs';

const ROUND_SECONDS = 5.0;
const EXIT_SUCCESS_MS = 1000;
const EXIT_RETRY_MS = 1200;
const RISE_DELAY_MS = 200; // 카드 안착 후 마이크 자동 오픈까지의 딜레이
const MUTE_KEY = 'daynize.speakingQuiz.muted';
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
    const engineAndVerb = s.enParts.filter((p) => p.t === 'engine' || p.t === 'verb').map((p) => p.v).join(' ');
    const fullEn = s.enParts.map((p) => p.v).join(' ').replace(/\s+/g, ' ').replace(/\s+([.,])/g, '$1').trim();
    return {
        pattern,
        koFront: `${s.koPrefix}${s.koEnding}`,
        enBack: fullEn,
        liaison: s.liaison,
        nuance: s.nuance,
        grammarTag: pattern.grammarTag,
        corePhrase: normalizeForGrading(`i ${engineAndVerb}`),
        coreChunk: normalizeForGrading(engineAndVerb),
    };
}

// ---------- 짧은 "종이 스치는" 효과음을 WebAudio로 즉석 합성 ----------
function createSoundEngine() {
    let ctx = null;
    let muted = false;
    try { muted = localStorage.getItem(MUTE_KEY) === 'true'; } catch { /* storage may be unavailable */ }

    function ensureContext() {
        if (ctx) return ctx;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
        return ctx;
    }
    function playShhhk() {
        if (muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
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
        gain.gain.setValueAtTime(0.22, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        noise.connect(filter).connect(gain).connect(audioCtx.destination);
        noise.start();
        noise.stop(audioCtx.currentTime + duration);
    }
    function playTick() {
        if (muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        const t0 = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1500, t0);
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.12, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.06);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.06);
    }
    return {
        init: ensureContext,
        playShhhk,
        playTick,
        get muted() { return muted; },
        setMuted(value) {
            muted = !!value;
            try { localStorage.setItem(MUTE_KEY, String(muted)); } catch { /* storage may be unavailable */ }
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
    function build() {
        const r = new Recognition();
        r.lang = 'en-US';
        r.continuous = false;
        r.interimResults = true;
        r.maxAlternatives = 1;
        r.onresult = (event) => {
            let finalText = '';
            let interimText = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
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
                recognition.start();
                active = true;
            } catch { active = false; }
        },
        stop() {
            if (!active) return;
            try { recognition?.stop(); } catch { /* ignore */ }
            active = false;
        },
    };
}

function starsFor(successCount, avgMs) {
    if (successCount >= 17 && avgMs <= 2500) return 3;
    if (successCount >= 14) return 2;
    if (successCount >= 10) return 1;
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
                <div class="sq-progress" id="sq-progress">1 / 17</div>
                <div class="sq-score">SCORE <strong id="sq-score">0</strong></div>
                <button type="button" class="sq-mute" id="sq-mute" aria-pressed="false" aria-label="효과음 끄기">🔊</button>
            </div>
            <div class="sq-stage">
                <div class="sq-deck" id="sq-deck" aria-hidden="true"></div>
                <div class="sq-deck-count" id="sq-deck-count">남은 카드 17장</div>
                <div class="sq-card-stage" id="sq-card-stage"></div>
            </div>
            <div class="sq-answer-row">
                <div class="sq-mic" id="sq-mic" hidden>
                    <span class="sq-mic-pulse"></span>
                    <span class="sq-mic-dot"></span>
                </div>
                <div class="sq-transcript" id="sq-transcript" aria-live="polite"></div>
                <div class="sq-timer"><div class="sq-timer-fill" id="sq-timer-fill"></div></div>
                <button type="button" class="sq-manual-btn" id="sq-manual-btn">정답 확인 / 패스</button>
            </div>
            <div class="sq-start-screen" id="sq-start-screen">
                <p class="sq-start-verb" id="sq-start-verb"></p>
                <p class="sq-start-desc">동사 하나, 17가지 패턴. 5초 안에 "I"로 바로 말해보세요.</p>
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
        score: root.querySelector('#sq-score'),
        mute: root.querySelector('#sq-mute'),
        deck: root.querySelector('#sq-deck'),
        deckCount: root.querySelector('#sq-deck-count'),
        cardStage: root.querySelector('#sq-card-stage'),
        mic: root.querySelector('#sq-mic'),
        transcript: root.querySelector('#sq-transcript'),
        timerFill: root.querySelector('#sq-timer-fill'),
        manualBtn: root.querySelector('#sq-manual-btn'),
        startScreen: root.querySelector('#sq-start-screen'),
        startVerb: root.querySelector('#sq-start-verb'),
        startBtn: root.querySelector('#sq-start-btn'),
        result: root.querySelector('#sq-result'),
    };

    const sound = createSoundEngine();
    els.mute.textContent = sound.muted ? '🔇' : '🔊';
    els.mute.setAttribute('aria-pressed', String(sound.muted));
    els.mute.addEventListener('click', () => {
        sound.setMuted(!sound.muted);
        els.mute.textContent = sound.muted ? '🔇' : '🔊';
        els.mute.setAttribute('aria-pressed', String(sound.muted));
    });

    let state = null;
    let timerHandle = null;
    let tickHandle = null;
    let timerStart = 0;
    let grader = null; // 세션당 한 번만 만든다 — "시작하기" 클릭(진짜 사용자 제스처) 안에서
    let roundCtx = null; // 현재 라운드의 { card, settle, settled } — grader 콜백이 참조한다
    let closed = false;
    let onCloseCallback = null;

    function renderDeck(remaining) {
        els.deckCount.textContent = `남은 카드 ${remaining}장`;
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
            const angle = -14 + i * 1.1;
            const offset = i * spread;
            ghost.style.transform = `translate(${-offset}px, ${-offset}px) rotate(${angle}deg)`;
            els.deck.appendChild(ghost);
        }
    }

    function clearTimer() {
        if (timerHandle) { clearTimeout(timerHandle); timerHandle = null; }
        if (tickHandle) { clearInterval(tickHandle); tickHandle = null; }
    }

    function updateProgress() {
        els.progress.textContent = `${state.index + 1} / ${state.deck.length}`;
    }

    function updateCombo() {
        if (state.combo >= 2) {
            els.combo.hidden = false;
            els.combo.textContent = `🔥 ${state.combo} COMBO!`;
            els.combo.classList.remove('sq-combo-pop');
            void els.combo.offsetWidth;
            els.combo.classList.add('sq-combo-pop');
        } else {
            els.combo.hidden = true;
        }
    }

    function startRoundTimer(onTimeout) {
        timerStart = Date.now();
        els.timerFill.style.transition = 'none';
        els.timerFill.style.width = '100%';
        void els.timerFill.offsetWidth;
        els.timerFill.style.transition = `width ${ROUND_SECONDS}s linear`;
        els.timerFill.style.width = '0%';
        timerHandle = setTimeout(onTimeout, ROUND_SECONDS * 1000);
        // 1초 간격으로 긴장감 있는 초침 효과음(음소거 토글과 연동) — 카드 등장음과는 별개 소리.
        tickHandle = setInterval(() => sound.playTick(), 1000);
    }

    function stopListening() {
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
            onEnd: () => { if (roundCtx && !roundCtx.settled) grader?.start(); },
            onUnsupported: () => {
                els.manualBtn.hidden = false;
                els.transcript.textContent = '이 브라우저는 음성 인식을 지원하지 않아요 — 말한 뒤 아래 버튼으로 직접 확인해 주세요.';
            },
            onDenied: () => {
                els.manualBtn.hidden = false;
                els.transcript.textContent = '마이크 권한이 꺼져 있어요 — 말한 뒤 아래 버튼으로 직접 확인해 주세요.';
            },
        });
        grader.start();
    }

    function drawNextCard() {
        if (state.index >= state.deck.length) { showResult(); return; }
        const card = state.deck[state.index];
        updateProgress();
        renderDeck(state.deck.length - state.index);
        els.transcript.textContent = '';

        const wrap = document.createElement('div');
        wrap.className = 'sq-card sq-card--entering';
        wrap.innerHTML = `
            <div class="sq-card-inner">
                <div class="sq-card-face sq-card-front">
                    <span class="sq-card-tag">${escapeHtml(card.grammarTag)}</span>
                    <p class="sq-card-ko">${escapeHtml(card.koFront)}</p>
                </div>
                <div class="sq-card-face sq-card-back">
                    <p class="sq-card-en">${escapeHtml(card.enBack)}</p>
                    <p class="sq-card-liaison"><strong>연음</strong> ${escapeHtml(card.liaison)}</p>
                    <p class="sq-card-nuance"><strong>속마음</strong> ${escapeHtml(card.nuance)}</p>
                    <p class="sq-card-heard" id="sq-card-heard"></p>
                </div>
            </div>
            <div class="sq-card-stamp" id="sq-card-stamp" hidden></div>
        `;
        els.cardStage.innerHTML = '';
        els.cardStage.appendChild(wrap);
        // 다음 프레임에 entering 클래스를 떼어 "deck -> center" 상승 트랜지션을 재생한다.
        requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.remove('sq-card--entering')));
        sound.playShhhk();

        let settled = false;
        function settle(success) {
            if (settled) return;
            settled = true;
            if (roundCtx) roundCtx.settled = true;
            clearTimer();
            stopListening();
            const elapsed = Date.now() - timerStart;
            state.results.push({ success, elapsed });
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

            wrap.classList.add('sq-card--flipped');
            const heard = wrap.querySelector('#sq-card-heard');
            if (heard) heard.textContent = state.lastHeard ? `내가 말한 내용: "${state.lastHeard}"` : '';
            const stamp = wrap.querySelector('#sq-card-stamp');
            stamp.hidden = false;
            stamp.textContent = success ? 'PASS' : 'TRY AGAIN';
            stamp.className = `sq-card-stamp ${success ? 'sq-stamp-pass' : 'sq-stamp-retry'}`;

            const exitDelay = success ? EXIT_SUCCESS_MS : EXIT_RETRY_MS;
            setTimeout(() => {
                wrap.classList.add(success ? 'sq-card--exit-success' : 'sq-card--exit-retry');
                setTimeout(() => {
                    if (!success) state.deck.push(card); // 다시 덱 맨 아래로
                    state.index += 1;
                    drawNextCard();
                }, 420);
            }, exitDelay);
        }

        state.lastHeard = '';
        roundCtx = { card, settle, settled: false };

        setTimeout(() => {
            if (settled) return;
            els.mic.hidden = false;
            grader?.start(); // 이미 "시작하기" 클릭 때 만들어 둔 세션 공용 인스턴스를 재사용한다
            startRoundTimer(() => settle(false));
        }, RISE_DELAY_MS);

        els.manualBtn.onclick = () => settle(true);
    }

    function showResult() {
        els.cardStage.innerHTML = '';
        els.mic.hidden = true;
        els.transcript.textContent = '';
        els.timerFill.style.width = '0%';
        const successCount = state.results.filter((r) => r.success).length;
        const avgMs = state.results.length
            ? Math.round(state.results.reduce((sum, r) => sum + r.elapsed, 0) / state.results.length)
            : 0;
        const stars = starsFor(successCount, avgMs);
        const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
        els.result.hidden = false;
        els.result.innerHTML = `
            <p class="sq-result-stars">${starStr}</p>
            <p class="sq-result-summary">${successCount} / ${state.results.length}개 성공 · 최고 콤보 ${state.comboMax} · SCORE ${state.score}</p>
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
        grader?.stop();
        grader = null;
        roundCtx = null;
        const deck = shuffle(PATTERNS).map((p) => buildCard(entry, p));
        state = { entry, deck, total: deck.length, index: 0, score: 0, combo: 0, comboMax: 0, results: [], lastHeard: '' };
        els.cardStage.innerHTML = '';
        els.mic.hidden = true;
        els.transcript.textContent = '';
        els.timerFill.style.width = '0%';
        els.score.textContent = '0';
        els.combo.hidden = true;
        els.result.hidden = true;
        els.startScreen.hidden = false;
        els.startVerb.textContent = `${entry.b} — ${entry.k.split('·')[0]}`;
        els.startBtn.onclick = () => {
            // 동기 호출 순서가 핵심: 이 click 핸들러 "안에서" 바로 오디오 컨텍스트를 깨우고
            // SpeechRecognition을 최초 기동해야 iOS/Android가 진짜 사용자 제스처로 인식한다.
            sound.init();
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
        clearTimer();
        stopListening();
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
