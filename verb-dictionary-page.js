import {
    ALL_ENTRIES, PATTERNS, PATTERN_GROUPS,
    isFree, buildSentence, buildExternalEntry, readDictionaryMeanings, EXTRA_KO_MEANINGS,
} from './verb-dictionary-data.mjs?v=34';
import { getAccessState, requireActionAccess } from './auth-paywall-guard.js';
import { createSpeakingQuiz, getGuestStars, saveGuestStars, checkQuizAccess } from './speaking-quiz.mjs?v=34';

const DICTIONARY_API_BASE = 'https://api.dictionaryapi.dev/api/v2/entries/en/';
const LOOKUP_TIMEOUT_MS = 5000; // 외부 사전이 응답하지 않아도 '불러오는 중'에 멈춰 있지 않게
// auth-paywall-guard.js의 API_BASE와 동일한 규칙(운영·로컬 모두 기본 api.daynize.co.kr, ?api=local이면 :8081) —
// 그 모듈은 이 상수를 export하지 않으므로 기존 관례대로 여기서도 똑같이 계산한다.
const SPEAKING_API_BASE = (() => {
    // 운영 도메인(www.daynize.co.kr 등)은 항상 운영 API. 로컬(localhost/127.0.0.1, Live Server :5500 등)도
    // 기본은 운영 API라 로컬 백엔드(:8081)를 안 켜도 로그인 버튼이 연결 거부 없이 동작한다.
    // 로컬 백엔드로 테스트하려면 주소 뒤에 ?api=local (다시 운영으로는 ?api=prod) — 브라우저에 기억된다.
    const prodApi = 'https://api.daynize.co.kr';
    const { hostname, port, origin, search } = window.location;
    if (!['localhost', '127.0.0.1'].includes(hostname)) return prodApi;
    if (port === '8081') return origin;
    let mode = null;
    try {
        mode = new URLSearchParams(search).get('api');
        if (mode === 'local' || mode === 'prod') localStorage.setItem('daynize:api', mode);
        else mode = localStorage.getItem('daynize:api');
    } catch { /* storage may be unavailable */ }
    return mode === 'local' ? `http://${hostname}:8081` : prodApi;
})();

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

const searchForm = document.querySelector('#vdp-search-form');
const searchInput = document.querySelector('#vdp-search');
const step2Message = document.querySelector('#vdp-step2-message');
const step2 = document.querySelector('#vdp-step2');
const wordEl = document.querySelector('#vdp-word');
const phoneticEl = document.querySelector('#vdp-phonetic');
const wordSpeakBtn = document.querySelector('#vdp-word-speak');
const koreanMeaningEl = document.querySelector('#vdp-korean-meaning');
const englishDefEl = document.querySelector('#vdp-english-def');
const openStep3Btn = document.querySelector('#vdp-open-step3');
const notVerbNotice = document.querySelector('#vdp-not-verb-notice');
const step3 = document.querySelector('#vdp-step3');
const allResultsEl = document.querySelector('#vdp-all-results');
const quizStartBtn = document.querySelector('#vdp-quiz-start');
const quizStarsEl = document.querySelector('#vdp-quiz-stars');
const quizRoot = document.querySelector('#speaking-quiz-root');

let unlocked = false;
let loggedIn = false;
let currentEntry = null;
let currentIsVerb = true;
let currentAudioUrl = '';

// ---------- 잠금 상태 ----------
async function refreshAccess() {
    try {
        const access = await getAccessState();
        unlocked = access.isPaid === true;
        loggedIn = access.loggedIn === true;
    } catch {
        unlocked = false;
        loggedIn = false;
    }
}
refreshAccess();
window.addEventListener('daynize:auth-state-changed', refreshAccess);

// ---------- 5초 순발력 스피킹 퀴즈: 별점 조회/저장 ----------
let speakingStatsCache = null;
async function fetchSpeakingStats() {
    if (!loggedIn) return {};
    if (speakingStatsCache) return speakingStatsCache;
    try {
        const response = await fetch(`${SPEAKING_API_BASE}/api/auth/profile`, { credentials: 'include', cache: 'no-store' });
        if (!response.ok) return {};
        const data = await response.json();
        speakingStatsCache = data?.speakingStats || {};
        return speakingStatsCache;
    } catch {
        return {};
    }
}

async function getStarsFor(verb) {
    if (!loggedIn) return getGuestStars(verb);
    const stats = await fetchSpeakingStats();
    return stats?.[verb]?.stars ?? 0;
}

async function renderQuizStars(verb) {
    const stars = await getStarsFor(verb);
    if (stars > 0) {
        quizStarsEl.hidden = false;
        quizStarsEl.textContent = `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} 획득한 최고 별점`;
    } else {
        quizStarsEl.hidden = true;
        quizStarsEl.textContent = '';
    }
}

async function saveSpeakingResult(stats) {
    if (!loggedIn) {
        saveGuestStars(stats.verb, stats.stars);
        return;
    }
    try {
        const response = await fetch(`${SPEAKING_API_BASE}/api/speaking/complete`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(stats),
        });
        if (response.ok) speakingStatsCache = null; // 다음 조회 때 서버 최신값을 다시 받아온다
    } catch {
        // 네트워크 오류 시 최소한 이 기기에서는 기록이 남도록 게스트 저장으로 대체한다.
        saveGuestStars(stats.verb, stats.stars);
    }
}

let speakingQuiz = null;
quizStartBtn.addEventListener('click', async () => {
    if (!currentEntry || !currentIsVerb) return;
    const isLocal = !!ALL_ENTRIES.find((entry) => entry.b === currentEntry.b);
    if (isLocal && !(isFree(currentEntry.b) || unlocked)) {
        const ok = await requireAccessOnThisPage();
        if (!ok) return;
    }
    if (!speakingQuiz) {
        speakingQuiz = createSpeakingQuiz(quizRoot, {
            onComplete: (stats) => { saveSpeakingResult(stats); },
        });
        speakingQuiz.onClose(() => { renderQuizStars(currentEntry.b); });
    }
    speakingQuiz.start(currentEntry);
});

/** 이 페이지는 index.html의 #login-dialog/#register가 없는 독립 페이지라, 로그인이
 *  아예 안 된 경우는 여기서 먼저 처리한다(메인 페이지가 이미 쓰는 ?login=required
 *  규칙을 그대로 재사용 - 로그인 후 return_to로 이 페이지에 돌아온다). 로그인은 됐지만
 *  결제가 안 된 경우는 기존 requireActionAccess()가 알아서 /?checkout=required#register로
 *  보내주므로 auth-paywall-guard.js는 손대지 않고 그대로 재사용한다. */
let checkingAccess = false;
async function requireAccessOnThisPage() {
    if (checkingAccess) return false; // 확인 중에 또 누른 경우
    checkingAccess = true;
    try {
        const access = await checkQuizAccess(getAccessState, () => showToast('로그인 상태를 확인하고 있어요…'));
        document.querySelector('#vdp-toast').hidden = true; // '확인하고 있어요' 안내는 결과가 나오면 바로 치운다
        if (access === 'paid') return true;
        if (access === 'guest') {
            location.assign(`/?login=required&return_to=${encodeURIComponent(location.href)}`);
            return false;
        }
        // 이 페이지에는 로그인 창이 없어, 여기서 알리지 않으면 버튼이 '무반응'으로 보인다.
        if (access === 'unavailable') {
            showToast('로그인 서버에 연결하지 못했어요. 잠시 후 다시 눌러 주세요.');
            return false;
        }
        return await requireActionAccess();
    } finally {
        checkingAccess = false;
    }
}

let toastTimer = null;
function showToast(message) {
    const toast = document.querySelector('#vdp-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

// ---------- TTS ----------
let availableVoices = window.speechSynthesis?.getVoices() || [];
window.speechSynthesis?.addEventListener('voiceschanged', () => {
    availableVoices = window.speechSynthesis.getVoices();
});
function speak(text, rate) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    availableVoices = window.speechSynthesis.getVoices();
    const preferred = availableVoices.find((voice) => /samantha/i.test(voice.name));
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
}
function speakWithAudio(word, audioUrl, rate = 0.95) {
    if (audioUrl) {
        const audio = new Audio(audioUrl.startsWith('http') ? audioUrl : `https:${audioUrl}`);
        audio.play().catch(() => speak(word, rate));
        return;
    }
    speak(word, rate);
}

// ---------- 207개(+구동사 7개) 안에서 철자(기본형/활용형) 완전 일치 ----------
function findExactLocalEntry(query) {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return ALL_ENTRIES.find((entry) => entry.b === q || entry.f.some((form) => form.toLowerCase() === q)) || null;
}

// ---------- 외부 사전 + 한국어 번역 정제 ----------
// 번역기는 "to celebrate"를 "축하하기 위해"(목적절), "사과하기"(명사형)처럼 돌려준다.
// 예전엔 공백을 전부 지우고 '하다'를 붙여 "축하하기위해하다" 같은 비문이 나왔다 —
// 이제 목적·명사형 어미를 사전 기본형(~다)으로 되돌리고, 그래도 기본형이 아니면 버린다.
export function normalizeKoreanVerb(raw) {
    if (!raw) return null;
    let text = String(raw).trim().replace(/[.!?"'`]/g, '').replace(/\s+/g, ' ').trim();
    if (!text || /[a-zA-Z]/.test(text)) return null;
    text = text
        .replace(/기\s*위(?:해서?|하여|한)$/u, '다')   // 축하하기 위해 → 축하하다, 먹기 위해 → 먹다
        .replace(/하려고$/u, '하다')
        .replace(/(?:해\s*보기|하는\s*것|하기)$/u, '하다') // 사과하기 → 사과하다
        .replace(/기$/u, '다');                          // 걷기 → 걷다
    // 명사로 옮긴 결과("물에", "먼지로", "개에게")나 존댓말("추가합니다")에 '하다'를 붙이면 비문이 된다.
    if (/(?:에|에서|에게|[^위]로|[을를])$/u.test(text)) return null;
    text = text.replace(/합니다$/u, '하다');
    if (/니다$/u.test(text) && (text.codePointAt(text.length - 3) - 0xAC00) % 28 === 17) return null; // 옵니다, 먹습니다
    if (/^[가-힣]+$/.test(text) && !text.endsWith('다')) text = `${text}하다`; // 축하 → 축하하다
    // 최종 결과는 공백 없는(또는 "계속 유지하다"처럼 짧은) 한글 기본형이어야 한다.
    if (!/^[가-힣]+(?: [가-힣]+)?다$/.test(text) || /위해|위한|위하여/.test(text)) return null;
    return text;
}

// ---------- 백엔드 단어 조회(AI로 한 번 만들어 DB에 저장된 결과) ----------
// 207개 밖 동사는 백엔드가 5형태·한국어 뜻·예문을 한 번 만들어 저장해 두고 돌려준다.
// 처음 보는 단어는 AI 생성에 몇 초 걸리므로 외부 사전보다 넉넉히 기다린다. 실패하면 null —
// 그때는 예전 방식(무료 번역기 + 규칙 변화)으로 처리한다.
const BACKEND_LOOKUP_TIMEOUT_MS = 12000;
async function fetchBackendVerb(word) {
    try {
        const url = `${SPEAKING_API_BASE}/api/verb-dictionary/lookup?word=${encodeURIComponent(word)}`;
        const response = await fetch(url, { signal: AbortSignal.timeout(BACKEND_LOOKUP_TIMEOUT_MS) });
        if (!response.ok) return null;
        const data = await response.json();
        if (typeof data?.isVerb !== 'boolean') return null;
        if (!data.isVerb) return { isVerb: false, entry: null };
        const entry = data.entry;
        const valid = entry && entry.b === word && Array.isArray(entry.f) && entry.f.length === 5
            && typeof entry.k === 'string' && /다$/.test(entry.k.split('·')[0]);
        return valid ? { isVerb: true, entry } : null;
    } catch {
        return null;
    }
}

async function fetchKoreanVerbMeaning(word) {
    try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(`to ${word}`)}&langpair=en|ko`;
        const response = await fetch(url, { signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS) });
        if (!response.ok) return null;
        const data = await response.json();
        return normalizeKoreanVerb(data?.responseData?.translatedText);
    } catch {
        return null;
    }
}

/** 동사가 아닌 단어의 뜻. 'to apple'로 번역하면 "apple하다"가 되므로 단어 그대로 옮긴다. */
async function fetchKoreanWordMeaning(word) {
    try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|ko`;
        const response = await fetch(url, { signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS) });
        if (!response.ok) return '';
        const text = String((await response.json())?.responseData?.translatedText || '').trim().replace(/[.!]$/, '');
        return /^[가-힣]+(?: [가-힣]+)*$/.test(text) ? text : '';
    } catch {
        return '';
    }
}

async function fetchDictionaryEntries(word) {
    try {
        const response = await fetch(`${DICTIONARY_API_BASE}${encodeURIComponent(word)}`, { signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS) });
        if (!response.ok) return null;
        const data = await response.json();
        return Array.isArray(data) && data.length ? data : null;
    } catch {
        return null;
    }
}

// ---------- 2단계: 검색한 단어 카드 ----------
function resetStep2Visibility() {
    step2Message.hidden = true;
    step2.hidden = true;
    step3.hidden = true;
}

function renderStep2Loading() {
    resetStep2Visibility();
    step2Message.hidden = false;
    step2Message.textContent = '단어 정보를 불러오는 중...';
}

function renderStep2Message(message) {
    resetStep2Visibility();
    step2Message.hidden = false;
    step2Message.textContent = message;
}

function renderStep2Ready({ word, phoneticText, audioUrl, koreanMeaning, englishDef, isVerb }) {
    resetStep2Visibility();
    step2.hidden = false;
    wordEl.textContent = word;
    phoneticEl.textContent = phoneticText || '';
    phoneticEl.hidden = !phoneticText;
    currentAudioUrl = audioUrl || '';
    koreanMeaningEl.textContent = koreanMeaning.split('·')[0];
    koreanMeaningEl.hidden = !koreanMeaning;
    englishDefEl.textContent = englishDef || '';
    englishDefEl.hidden = !englishDef;
    currentIsVerb = isVerb;
    openStep3Btn.hidden = !isVerb;
    notVerbNotice.hidden = isVerb;
    quizStartBtn.hidden = !isVerb;
    if (isVerb) renderQuizStars(word);
    else { quizStarsEl.hidden = true; quizStarsEl.textContent = ''; }
}

let latestSearchId = 0;
async function handleSearchSubmit(rawQuery) {
    const query = (rawQuery || '').trim();
    if (!query) return;
    const searchId = ++latestSearchId;
    const localMatch = findExactLocalEntry(query);
    if (!localMatch && !/[a-zA-Z]/.test(query)) {
        renderStep2Message('영어 단어를 입력해 주세요. (예: contemplate, 도착 대신 arrive)');
        return;
    }
    const word = (localMatch ? localMatch.b : query).toLowerCase().replace(/\s+/g, ' ');
    renderStep2Loading();
    // 사람이 다듬은 데이터(207개 + 뜻을 손본 단어)가 있으면 그것을 쓰고, 없을 때만 백엔드에 묻는다.
    const curated = !!localMatch || Object.hasOwn(EXTRA_KO_MEANINGS, word);
    const [dictEntries, backend] = await Promise.all([
        fetchDictionaryEntries(word),
        curated ? Promise.resolve(null) : fetchBackendVerb(word),
    ]);
    if (searchId !== latestSearchId) return;
    const dictEntry = dictEntries?.[0]; // 발음은 지금까지처럼 첫 항목 것을 쓴다
    // 외부 사전에 없어도 백엔드가 동사로 확인했다면 보여 준다(발음만 빠진다).
    if (!localMatch && !dictEntry && !backend?.isVerb) {
        renderStep2Message('사전에서 해당 단어를 찾지 못했습니다. 영어 철자를 다시 확인해 주세요.');
        currentEntry = null;
        return;
    }
    let entry = localMatch;
    if (!entry && backend?.entry) entry = backend.entry;
    if (!entry) {
        // 백엔드를 쓸 수 없을 때의 예전 방식: 무료 번역기 + 규칙 변화.
        const translated = curated ? null : await fetchKoreanVerbMeaning(word);
        if (searchId !== latestSearchId) return;
        entry = buildExternalEntry(word, translated);
    }
    const dictionaryMeanings = readDictionaryMeanings(word, dictEntries);
    const englishDef = dictionaryMeanings.englishDef;
    // 동사 여부: 내장 데이터 > 백엔드 판정 > 외부 사전 판정 순으로 믿는다.
    const isVerb = localMatch ? true : (backend ? backend.isVerb : dictionaryMeanings.isVerb);
    const phoneticText = dictEntry?.phonetic || dictEntry?.phonetics?.find((p) => p.text)?.text || '';
    const audioUrl = dictEntry?.phonetics?.find((p) => p.audio)?.audio || '';
    const shownMeaning = isVerb ? entry.k : await fetchKoreanWordMeaning(word);
    if (searchId !== latestSearchId) return; // 기다리는 동안 다른 단어를 검색했다
    currentEntry = entry;
    renderStep2Ready({ word, phoneticText, audioUrl, koreanMeaning: shownMeaning, englishDef, isVerb });
}

wordSpeakBtn.addEventListener('click', () => {
    if (currentEntry) speakWithAudio(currentEntry.b, currentAudioUrl, 0.95);
});

// ---------- 3단계: 19가지 변형을 그룹별로 한 번에 전부 펼친다 ----------
function renderResultCard(target, pattern, labelPrefix = '') {
    const s = buildSentence(currentEntry, pattern);
    const enHtml = s.enParts.map((part) => {
        if (part.t === 'engine') return `<span class="vdp-en-engine">${part.v}</span>`;
        if (part.t === 'verb') return `<span class="vdp-en-verb">${part.v}</span>`;
        return `<span class="vdp-en-plain">${part.v}</span>`;
    }).join(' ').replace(/\s+([.,?])/g, '$1');
    target.innerHTML = `
        ${labelPrefix}
        <p class="vdp-ko-sentence">${s.koPrefix}<strong class="vdp-ko-ending">${s.koEnding}</strong></p>
        <p class="vdp-en-sentence">${enHtml}</p>
        <p class="vdp-liaison"><strong>연음 가이드</strong> ${s.liaison}</p>
        <p class="vdp-nuance"><strong>속마음</strong> ${s.nuance}</p>
        <div class="vdp-actions">
            <button type="button" class="vdp-action-btn" data-speak="1.0">🔊 1.0x 원어민 발음</button>
            <button type="button" class="vdp-action-btn" data-speak="0.7">🐢 0.7x 천천히 듣기</button>
        </div>
    `;
    target.querySelectorAll('[data-speak]').forEach((btn) => {
        btn.addEventListener('click', () => speak(s.enParts.map((p) => p.v).join(' '), btn.dataset.speak === '1.0' ? 0.95 : 0.65));
    });
}

function renderAllPatterns() {
    allResultsEl.innerHTML = '';
    PATTERN_GROUPS.forEach((group) => {
        const groupTitle = document.createElement('p');
        groupTitle.className = 'vdp-group-title';
        groupTitle.textContent = `${group.id}. ${group.title}`;
        allResultsEl.appendChild(groupTitle);
        PATTERNS.filter((p) => p.group === group.id).forEach((pattern) => {
            const card = document.createElement('div');
            card.className = 'vdp-list-card';
            allResultsEl.appendChild(card);
            renderResultCard(card, pattern, `<p class="vdp-list-card-label">${pattern.koLabel} · ${pattern.grammarTag}</p>`);
        });
    });
}

async function openStep3() {
    if (!currentEntry || !currentIsVerb) return;
    const isLocal = !!ALL_ENTRIES.find((entry) => entry.b === currentEntry.b);
    if (isLocal && !(isFree(currentEntry.b) || unlocked)) {
        const ok = await requireAccessOnThisPage();
        if (!ok) return;
    }
    openStep3Btn.hidden = true;
    step3.hidden = false;
    renderAllPatterns();
    step3.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
openStep3Btn.addEventListener('click', openStep3);

// ---------- 검색 실행 (form submit + search 이벤트, 중복 실행 방지) ----------
let lastSearchSubmit = { query: '', time: 0 };
function triggerSearchSubmit(rawQuery) {
    const query = (rawQuery || '').trim();
    const now = Date.now();
    if (query === lastSearchSubmit.query && now - lastSearchSubmit.time < 500) return;
    lastSearchSubmit = { query, time: now };
    step3.hidden = true;
    handleSearchSubmit(query);
}
searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    triggerSearchSubmit(searchInput.value);
});
searchInput.addEventListener('search', () => triggerSearchSubmit(searchInput.value));

// 메인 페이지 검색창/추천 칩에서 /verb-dictionary.html?q=단어 로 넘어오면 바로 검색해 보여준다.
{
    const initialQuery = new URLSearchParams(location.search).get('q');
    if (initialQuery && initialQuery.trim()) {
        searchInput.value = initialQuery.trim();
        triggerSearchSubmit(initialQuery);
    }
}

// ---------- 플로팅 '위로 가기' 버튼 ----------
// 200px 이상 내려가면 나타나고, 스피킹 퀴즈 오버레이(.sq-open)가 열려 있는 동안에는
// 우측 하단 '남은 카드 N장' 배지와 겹치지 않도록 숨긴다.
(function setupToTopButton() {
    const btn = document.querySelector('#vdp-to-top');
    if (!btn) return;
    let quizOpen = false;
    let ticking = false;
    function update() {
        ticking = false;
        const show = window.scrollY >= 200 && !quizOpen;
        btn.classList.toggle('is-visible', show);
        btn.classList.toggle('is-quiz-hidden', quizOpen);
        btn.setAttribute('aria-hidden', String(!show));
        btn.tabIndex = show ? 0 : -1;
    }
    window.addEventListener('scroll', () => {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    // 퀴즈 루트에 sq-open 클래스가 붙고 떨어지는 것을 감시한다.
    new MutationObserver(() => {
        const open = !!document.querySelector('.sq-open');
        if (open !== quizOpen) { quizOpen = open; update(); }
    }).observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true, childList: true });
    // 터치 피드백: 손가락이 닿는 순간 바로 눌림 상태를 보여준다(:active가 늦거나 안 걸리는 iOS 대비).
    const release = () => btn.classList.remove('is-pressed');
    btn.addEventListener('touchstart', () => btn.classList.add('is-pressed'), { passive: true });
    btn.addEventListener('touchend', release, { passive: true });
    btn.addEventListener('touchcancel', release, { passive: true });
    btn.addEventListener('click', () => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        release();
    });
    update();
})();
