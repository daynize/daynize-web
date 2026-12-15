// 메인 페이지 '동사활용사전 & 5초 순발력 스피킹 퀴즈' 섹션.
// - 검색/추천 칩: /verb-dictionary.html?q=단어 로 이동(그 페이지가 바로 검색해 보여준다).
// - 퀴즈 CTA: 메인 화면을 떠나지 않고 아케이드 카드 퀴즈 오버레이를 바로 띄운다.
//   잠금 규칙은 동사활용사전 페이지와 똑같다(무료 체험 동사는 누구나, 나머지 내장 동사는 유료 회원).
import { ALL_ENTRIES, EXTRA_KO_MEANINGS, isFree, buildExternalEntry } from './verb-dictionary-data.mjs?v=30';
import { createSpeakingQuiz, saveGuestStars, checkQuizAccess } from './speaking-quiz.mjs?v=30';
import { getAccessState, requireActionAccess } from './auth-paywall-guard.js';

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
const DEFAULT_QUIZ_VERB = 'get'; // 검색창이 비어 있으면 누구나 바로 해볼 수 있는 무료 체험 동사로 시작

const form = document.querySelector('#hvq-search-form');
const input = document.querySelector('#hvq-search');
const chips = document.querySelector('#hvq-chips');
const cta = document.querySelector('#hvq-quiz-start');
const quizRoot = document.querySelector('#speaking-quiz-root');
const toast = document.querySelector('#hvq-toast');

function goToDictionary(word) {
    const q = (word || '').trim();
    location.assign(q ? `/verb-dictionary.html?q=${encodeURIComponent(q)}` : '/verb-dictionary.html');
}

form?.addEventListener('submit', (event) => {
    event.preventDefault();
    goToDictionary(input.value);
});
chips?.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-verb]');
    if (chip) goToDictionary(chip.dataset.verb);
});

let toastTimer = null;
function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

function findLocalEntry(word) {
    const q = word.toLowerCase();
    return ALL_ENTRIES.find((entry) => entry.b === q || entry.f.some((form) => form.toLowerCase() === q)) || null;
}

async function saveSpeakingResult(stats) {
    try {
        const access = await getAccessState();
        if (!access.loggedIn) { saveGuestStars(stats.verb, stats.stars); return; }
        const response = await fetch(`${SPEAKING_API_BASE}/api/speaking/complete`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(stats),
        });
        if (!response.ok) saveGuestStars(stats.verb, stats.stars);
    } catch {
        saveGuestStars(stats.verb, stats.stars);
    }
}

let quiz = null;
cta?.addEventListener('click', async () => {
    if (!quizRoot || cta.getAttribute('aria-busy') === 'true') return;
    const typed = (input?.value || '').trim().toLowerCase();
    const word = typed || DEFAULT_QUIZ_VERB;

    let entry = findLocalEntry(word);
    if (!entry) {
        // 내장 207개 밖이라도 뜻을 다듬어 둔 동사면 여기서 바로 퀴즈를 만든다.
        // 그 외 낯선 단어는 번역·사전 조회가 필요하니 동사활용사전 페이지에서 이어간다.
        if (EXTRA_KO_MEANINGS[word]) entry = buildExternalEntry(word);
        else {
            showToast(`"${word}"는 동사활용사전에서 먼저 찾아볼게요.`);
            setTimeout(() => goToDictionary(word), 700);
            return;
        }
    }

    if (ALL_ENTRIES.includes(entry) && !isFree(entry.b)) {
        cta.setAttribute('aria-busy', 'true');
        let allowed = false;
        try {
            const access = await checkQuizAccess(getAccessState, () => showToast('로그인 상태를 확인하고 있어요…'));
            if (toast) toast.hidden = true; // '확인하고 있어요' 안내는 결과가 나오면 바로 치운다
            if (access === 'unavailable') showToast('로그인 서버에 연결하지 못했어요. 잠시 후 다시 눌러 주세요.');
            else allowed = access === 'paid' || await requireActionAccess();
        } finally {
            cta.removeAttribute('aria-busy');
        }
        if (!allowed) return;
    }

    if (!quiz) quiz = createSpeakingQuiz(quizRoot, { onComplete: (stats) => { saveSpeakingResult(stats); } });
    quiz.start(entry);
});
