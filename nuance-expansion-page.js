import { topicsNewestFirst } from './nuance-expansion-data.mjs';
import { getAccessState, requireActionAccess } from './auth-paywall-guard.js';

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

const grid = document.querySelector('#nx-topic-grid');
const dialog = document.querySelector('#nx-dialog');
const dialogTitle = document.querySelector('#nx-dialog-title');
const dialogNuance = document.querySelector('#nx-dialog-nuance');
const dialogBody = document.querySelector('#nx-dialog-body');

const topics = topicsNewestFirst();

// ---------- 잠금 상태 (verb-dictionary-page.js와 동일한 패턴) ----------
let unlocked = false;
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

/** 이 페이지도 #login-dialog/#register가 없는 독립 페이지라, 로그인이 아예 안 된 경우는
 *  메인 페이지의 기존 ?login=required 규칙으로 보내고(로그인 후 return_to로 복귀),
 *  로그인은 됐지만 결제가 안 된 경우는 기존 requireActionAccess()에 그대로 위임한다. */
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

// ---------- TTS (verb-dictionary-page.js와 동일한 패턴) ----------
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

// ---------- 10개 주제 그리드 (최신순) ----------
grid.innerHTML = topics.map((topic) => `
    <button type="button" class="nx-card" data-topic-id="${topic.id}">
        <span class="nx-card-count">대체 표현 ${topic.alternatives.length}개</span>
        <strong class="nx-card-title">${escapeHtml(topic.title)}</strong>
        <span class="nx-card-nuance">${escapeHtml(topic.koreanNuance)}</span>
    </button>
`).join('');

function renderTopicDetail(topic) {
    dialogTitle.textContent = topic.title;
    dialogNuance.textContent = topic.koreanNuance;
    dialogBody.innerHTML = topic.alternatives.map((alt) => `
        <div class="nx-alt-card">
            <div class="nx-alt-head">
                <strong class="nx-alt-phrase">${escapeHtml(alt.phrase)}</strong>
                <span class="nx-alt-nuance">${escapeHtml(alt.nuance)}</span>
            </div>
            <p class="nx-alt-example-en">${escapeHtml(alt.exampleEn)}</p>
            <p class="nx-alt-example-ko">${escapeHtml(alt.exampleKo)}</p>
            <div class="nx-alt-actions">
                <button type="button" class="nx-action-btn" data-speak="1.0">🔊 1.0x 원어민 발음</button>
                <button type="button" class="nx-action-btn" data-speak="0.7">🐢 0.7x 천천히 듣기</button>
            </div>
        </div>
    `).join('');
    dialogBody.querySelectorAll('.nx-alt-card').forEach((card, index) => {
        const alt = topic.alternatives[index];
        card.querySelectorAll('[data-speak]').forEach((btn) => {
            btn.addEventListener('click', () => speak(alt.exampleEn, btn.dataset.speak === '1.0' ? 0.95 : 0.65));
        });
    });
}

grid.addEventListener('click', async (event) => {
    const card = event.target.closest('[data-topic-id]');
    if (!card) return;
    const ok = await requireAccessOnThisPage();
    if (!ok) return;
    const topic = topics.find((t) => t.id === Number(card.dataset.topicId));
    if (!topic) return;
    renderTopicDetail(topic);
    dialog.showModal();
});

dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
});
dialog.querySelectorAll('[data-close-nx-dialog]').forEach((button) => {
    button.addEventListener('click', () => dialog.close());
});
