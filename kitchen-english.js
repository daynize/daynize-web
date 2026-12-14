import { KITCHEN_STAGES, KITCHEN_VERB_COUNT } from './kitchen-english-data.mjs?v=18';
import { KITCHEN_ICONS, KITCHEN_HERO_ART } from './kitchen-icons.mjs?v=18';

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
const dictUrl = (verb) => `/verb-dictionary.html?q=${encodeURIComponent(verb)}`;

document.querySelector('#ke-count').textContent = String(KITCHEN_VERB_COUNT);
document.querySelector('#ke-hero-art').innerHTML = KITCHEN_HERO_ART;

document.querySelector('#ke-stage-nav').innerHTML = KITCHEN_STAGES.map((stage) => `
    <a class="ke-stage-link" data-stage="${stage.id}" href="#ke-${stage.id}"><span class="ke-stage-dot" aria-hidden="true"></span>${escapeHtml(stage.step)} · ${escapeHtml(stage.title)}</a>
`).join('');

document.querySelector('#ke-stages').innerHTML = KITCHEN_STAGES.map((stage) => `
    <section class="ke-stage" data-stage="${stage.id}" id="ke-${stage.id}" aria-labelledby="ke-${stage.id}-title">
        <header class="ke-stage-head">
            <span class="ke-stage-step">${escapeHtml(stage.step)}</span>
            <h2 class="ke-stage-title" id="ke-${stage.id}-title">${escapeHtml(stage.title)} <span lang="en">${escapeHtml(stage.en)}</span></h2>
            <span class="ke-stage-count">${stage.verbs.length}개</span>
        </header>
        <ul class="ke-grid">
            ${stage.verbs.map((item) => `
                <li class="ke-card">
                    <div class="ke-card-top">
                        <span class="ke-icon">${KITCHEN_ICONS[item.v] || ''}</span>
                        <a class="ke-verb" href="${dictUrl(item.v)}" lang="en">${escapeHtml(item.v)}</a>
                        <button type="button" class="ke-speak" data-say="${escapeHtml(item.v)}" aria-label="${escapeHtml(item.v)} 발음 듣기">🔊</button>
                    </div>
                    <p class="ke-meaning">${escapeHtml(item.k)}</p>
                    <p class="ke-example" lang="en">${escapeHtml(item.en)}
                        <button type="button" class="ke-speak ke-speak-sm" data-say="${escapeHtml(item.en)}" aria-label="예문 듣기">🔊</button>
                    </p>
                    <p class="ke-example-ko">${escapeHtml(item.ko)}</p>
                    <a class="ke-more" href="${dictUrl(item.v)}">활용 보기 <span aria-hidden="true">→</span></a>
                </li>`).join('')}
        </ul>
    </section>
`).join('');

// ---------- 원어민 발음(TTS) — 동사활용사전과 같은 방식 ----------
let voices = window.speechSynthesis?.getVoices() || [];
window.speechSynthesis?.addEventListener('voiceschanged', () => { voices = window.speechSynthesis.getVoices(); });
function speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    const preferred = voices.find((voice) => /samantha/i.test(voice.name))
        || voices.find((voice) => voice.lang === 'en-US');
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
}

// 카드 아무 곳이나 눌러도 동사활용사전으로 이어진다(발음 버튼·링크는 제외).
document.querySelector('#ke-stages').addEventListener('click', (event) => {
    const speakBtn = event.target.closest('.ke-speak');
    if (speakBtn) {
        event.preventDefault();
        speak(speakBtn.dataset.say);
        speakBtn.classList.remove('is-playing');
        void speakBtn.offsetWidth;
        speakBtn.classList.add('is-playing');
        return;
    }
    if (event.target.closest('a')) return;
    const card = event.target.closest('.ke-card');
    if (card) location.assign(card.querySelector('.ke-verb').href);
});
