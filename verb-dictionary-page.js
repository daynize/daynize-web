import {
    ALL_ENTRIES, PATTERNS, PATTERN_GROUPS,
    isFree, buildSentence, buildExternalEntry,
} from './verb-dictionary-data.mjs';
import { getAccessState, requireActionAccess } from './auth-paywall-guard.js';

const DICTIONARY_API_BASE = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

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
const patternPrev = document.querySelector('#vdp-pattern-prev');
const patternSelect = document.querySelector('#vdp-pattern-select');
const patternNext = document.querySelector('#vdp-pattern-next');
const resultEl = document.querySelector('#vdp-result');
const fullList = document.querySelector('#vdp-full-list');
const fullListBody = document.querySelector('#vdp-full-list-body');

let unlocked = false;
let currentEntry = null;
let currentIsVerb = true;
let currentAudioUrl = '';
let selectedPatternId = 1;

// ---------- 잠금 상태 ----------
async function refreshAccess() {
    try {
        const access = await getAccessState();
        unlocked = access.isPaid === true;
    } catch {
        unlocked = false;
    }
}
refreshAccess();
window.addEventListener('daynize:auth-state-changed', refreshAccess);

/** 이 페이지는 index.html의 #login-dialog/#register가 없는 독립 페이지라, 로그인이
 *  아예 안 된 경우는 여기서 먼저 처리한다(메인 페이지가 이미 쓰는 ?login=required
 *  규칙을 그대로 재사용 - 로그인 후 return_to로 이 페이지에 돌아온다). 로그인은 됐지만
 *  결제가 안 된 경우는 기존 requireActionAccess()가 알아서 /?checkout=required#register로
 *  보내주므로 auth-paywall-guard.js는 손대지 않고 그대로 재사용한다. */
async function requireAccessOnThisPage() {
    try {
        const access = await getAccessState();
        if (access.isPaid) return true;
        if (!access.loggedIn) {
            location.assign(`/?login=required&return_to=${encodeURIComponent(location.href)}`);
            return false;
        }
    } catch { /* fall through */ }
    return requireActionAccess();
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
function normalizeKoreanVerb(raw) {
    if (!raw) return null;
    let text = String(raw).trim().replace(/[.!?"'`]/g, '').replace(/\s+/g, '');
    if (!text || /[a-zA-Z]/.test(text)) return null;
    text = text
        .replace(/해보기(?:하다)?$/u, '하다')
        .replace(/하는것(?:하다)?$/u, '하다')
        .replace(/하기(?:하다)?$/u, '하다');
    if (!text) return null;
    return text.endsWith('다') ? text : `${text}하다`;
}

async function fetchKoreanVerbMeaning(word) {
    try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(`to ${word}`)}&langpair=en|ko`;
        const response = await fetch(url);
        if (!response.ok) return null;
        const data = await response.json();
        return normalizeKoreanVerb(data?.responseData?.translatedText);
    } catch {
        return null;
    }
}

async function fetchDictionaryEntry(word) {
    try {
        const response = await fetch(`${DICTIONARY_API_BASE}${encodeURIComponent(word)}`);
        if (!response.ok) return null;
        const data = await response.json();
        return data[0] || null;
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
    englishDefEl.textContent = englishDef || '';
    englishDefEl.hidden = !englishDef;
    currentIsVerb = isVerb;
    openStep3Btn.hidden = !isVerb;
    notVerbNotice.hidden = isVerb;
}

async function handleSearchSubmit(rawQuery) {
    const query = (rawQuery || '').trim();
    if (!query) return;
    const localMatch = findExactLocalEntry(query);
    if (!localMatch && !/[a-zA-Z]/.test(query)) {
        renderStep2Message('영어 단어를 입력해 주세요. (예: contemplate, 도착 대신 arrive)');
        return;
    }
    const word = (localMatch ? localMatch.b : query).toLowerCase();
    renderStep2Loading();
    const [dictEntry, translated] = await Promise.all([
        fetchDictionaryEntry(word),
        localMatch ? Promise.resolve(null) : fetchKoreanVerbMeaning(word),
    ]);
    if (!localMatch && !dictEntry) {
        renderStep2Message('사전에서 해당 단어를 찾지 못했습니다. 영어 철자를 다시 확인해 주세요.');
        currentEntry = null;
        return;
    }
    const koreanMeaning = localMatch ? localMatch.k : translated;
    currentEntry = localMatch || buildExternalEntry(word, koreanMeaning);
    const verbMeaning = (dictEntry?.meanings || []).find((m) => m.partOfSpeech === 'verb');
    const isVerb = localMatch ? true : !!verbMeaning;
    const phoneticText = dictEntry?.phonetic || dictEntry?.phonetics?.find((p) => p.text)?.text || '';
    const audioUrl = dictEntry?.phonetics?.find((p) => p.audio)?.audio || '';
    const englishDef = (verbMeaning || dictEntry?.meanings?.[0])?.definitions?.find((d) => d.definition)?.definition || '';
    renderStep2Ready({ word, phoneticText, audioUrl, koreanMeaning: currentEntry.k, englishDef, isVerb });
}

wordSpeakBtn.addEventListener('click', () => {
    if (currentEntry) speakWithAudio(currentEntry.b, currentAudioUrl, 0.95);
});

// ---------- 3단계: 17가지 변형 ----------
patternSelect.innerHTML = PATTERN_GROUPS.map((group) => `
    <optgroup label="${group.id}. ${group.title}">
        ${PATTERNS.filter((p) => p.group === group.id).map((p) => `<option value="${p.id}">${p.koLabel}</option>`).join('')}
    </optgroup>
`).join('');

function renderResultCard(target, pattern, labelPrefix = '') {
    const s = buildSentence(currentEntry, pattern);
    const enHtml = s.enParts.map((part) => {
        if (part.t === 'engine') return `<span class="vdp-en-engine">${part.v}</span>`;
        if (part.t === 'verb') return `<span class="vdp-en-verb">${part.v}</span>`;
        return `<span class="vdp-en-plain">${part.v}</span>`;
    }).join(' ').replace(/\s+([.,])/g, '$1');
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

function renderStep3Result() {
    const pattern = PATTERNS.find((p) => p.id === selectedPatternId);
    patternSelect.value = String(selectedPatternId);
    renderResultCard(resultEl, pattern, `<p class="vdp-result-label">${pattern.koLabel} · ${pattern.grammarTag}</p>`);
}

function renderFullList() {
    fullListBody.innerHTML = '';
    PATTERNS.forEach((pattern) => {
        const card = document.createElement('div');
        card.className = 'vdp-list-card';
        fullListBody.appendChild(card);
        renderResultCard(card, pattern, `<p class="vdp-list-card-label">${pattern.koLabel}</p>`);
    });
}

function stepPattern(delta) {
    const idx = PATTERNS.findIndex((p) => p.id === selectedPatternId);
    const next = (idx + delta + PATTERNS.length) % PATTERNS.length;
    selectedPatternId = PATTERNS[next].id;
    renderStep3Result();
}

patternPrev.addEventListener('click', () => stepPattern(-1));
patternNext.addEventListener('click', () => stepPattern(1));
patternSelect.addEventListener('change', () => {
    selectedPatternId = Number(patternSelect.value);
    renderStep3Result();
});
fullList.addEventListener('toggle', () => {
    if (fullList.open && !fullListBody.childElementCount) renderFullList();
});

async function openStep3() {
    if (!currentEntry || !currentIsVerb) return;
    const isLocal = !!ALL_ENTRIES.find((entry) => entry.b === currentEntry.b);
    if (isLocal && !(isFree(currentEntry.b) || unlocked)) {
        const ok = await requireAccessOnThisPage();
        if (!ok) return;
    }
    selectedPatternId = 1;
    step3.hidden = false;
    fullList.open = false;
    fullListBody.innerHTML = '';
    renderStep3Result();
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
