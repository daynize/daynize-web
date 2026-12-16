// 수리·관리, 증상·병원, 감정·성격, 부사, 상황 해결 기능 영어 공용 화면 — 상태·손상 영어(damage-english)와 같은 구성·동작.
import { createSpeakingQuiz, getGuestStars, saveGuestStars, normalizeForGrading } from './speaking-quiz.mjs?v=34';

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
const dictUrl = (verb) => `/verb-dictionary.html?q=${encodeURIComponent(verb)}`;

/** 상태·손상 영어와 같은 화면을 그린다. key는 이 기기에 별점을 저장할 때 쓰는 이름. */
export function renderLesson({ key, title, groups, icons, heroArt }) {
    const total = groups.reduce((sum, group) => sum + group.items.length, 0);
    const filterEl = document.querySelector('#de-filter');
    const groupsEl = document.querySelector('#de-groups');
    document.querySelector('#ke-hero-art').innerHTML = heroArt;

    filterEl.innerHTML = [{ id: 'all', theme: 'all', title: `전체 ${total}` }, ...groups].map((group) => `
        <button type="button" class="ke-stage-link" data-stage="${group.theme}" data-group="${group.id}" aria-pressed="${group.id === 'all'}"><span class="ke-stage-dot" aria-hidden="true"></span>${escapeHtml(group.title)}</button>
    `).join('');

    groupsEl.innerHTML = groups.map((group) => `
        <section class="ke-stage" data-stage="${group.theme}" data-group="${group.id}" aria-labelledby="de-${group.id}-title">
            <header class="ke-stage-head">
                <h2 class="ke-stage-title" id="de-${group.id}-title">${escapeHtml(group.title)} <span lang="en">${escapeHtml(group.en)}</span></h2>
                <button type="button" class="de-quiz-btn de-group-quiz" data-quiz="${group.id}" aria-label="${escapeHtml(group.title)} 5초 말하기">⚡ 5초 말하기</button>
            </header>
            <ul class="ke-grid">
                ${group.items.map((item) => `
                    <li class="ke-card">
                        <div class="ke-card-top">
                            <span class="ke-icon">${icons[item.w] || ''}</span>
                            <a class="ke-verb" href="${dictUrl(item.base)}" lang="en">${escapeHtml(item.w)}</a>
                            <button type="button" class="ke-speak" data-say="${escapeHtml(item.w)}" aria-label="${escapeHtml(item.w)} 발음 듣기">🔊</button>
                        </div>
                        <p class="de-words">
                            <span class="ke-meaning">${escapeHtml(item.k)}</span>
                            <span class="de-base">${escapeHtml(item.note)} <b lang="en">${escapeHtml(item.baseText)}</b> ${escapeHtml(item.baseKo || '')}</span>
                        </p>
                        <p class="de-ko">${escapeHtml(item.ko)}</p>
                        <p class="ke-example" lang="en">${escapeHtml(item.en)}
                            <button type="button" class="ke-speak ke-speak-sm" data-say="${escapeHtml(item.en)}" aria-label="예문 듣기">🔊</button>
                        </p>${item.en2 ? `
                        <p class="de-ko">${escapeHtml(item.ko2)}</p>
                        <p class="ke-example" lang="en">${escapeHtml(item.en2)}
                            <button type="button" class="ke-speak ke-speak-sm" data-say="${escapeHtml(item.en2)}" aria-label="두 번째 예문 듣기">🔊</button>
                        </p>` : ''}
                        <a class="ke-more" href="${dictUrl(item.base)}"><span lang="en">${escapeHtml(item.base)}</span> 활용 보기 <span aria-hidden="true">→</span></a>
                    </li>`).join('')}
            </ul>
        </section>
    `).join('');

    // ---------- 카테고리 필터 ----------
    filterEl.addEventListener('click', (event) => {
        const button = event.target.closest('[data-group]');
        if (!button) return;
        const selected = button.dataset.group;
        filterEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        groupsEl.querySelectorAll('.ke-stage').forEach((s) => { s.hidden = selected !== 'all' && s.dataset.group !== selected; });
        const smooth = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        filterEl.scrollTo({ left: button.offsetLeft - (filterEl.clientWidth - button.offsetWidth) / 2, behavior: smooth });
        // 아래쪽을 보다가 필터를 바꾸면 고른 카테고리의 첫 카드부터 보이게 한다.
        const top = groupsEl.getBoundingClientRect().top + window.scrollY - filterEl.offsetHeight;
        if (window.scrollY > top) window.scrollTo({ top });
    });

    // ---------- 원어민 발음(TTS) — 주방영어·동사활용사전과 같은 방식 ----------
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

    // ---------- 5초 말하기: 기존 스피킹 퀴즈에 상태 표현 카드를 넣어 진행 ----------
    // 채점은 '핵심 표현을 말했는가'로 한다. 문장으로 말해도, 표현만 말해도 정답이다.
    // fuzzy(caulk)는 음성 인식이 chalk·cock 등으로 자주 잘못 적으므로 문장 전체가 비슷해도 인정한다.
    const toCard = (group, item) => ({
        pattern: { id: item.w },
        koFront: item.ko,
        enBack: item.en,
        liaison: item.p,
        nuance: item.n,
        liaisonLabel: '발음',
        nuanceLabel: '뜻 차이',
        grammarTag: group.title,
        corePhrase: item.fuzzy ? normalizeForGrading(item.en) : item.w,
        coreChunk: item.chunk || item.w, // 'installed'에도 'install'이 들어 있어 예문이 과거형이어도 원형·과거형 모두 정답
    });
    let quiz = null;
    function startQuiz(id) {
        window.speechSynthesis?.cancel();
        const picked = id === 'all' ? groups : groups.filter((group) => group.id === id);
        const cards = picked.flatMap((group) => group.items.map((item) => toCard(group, item)));
        const starKey = `${key}:${id}`;
        const best = getGuestStars(starKey);
        quiz ||= createSpeakingQuiz(document.querySelector('#speaking-quiz-root'), {
            onComplete: (stats) => saveGuestStars(stats.verb, stats.stars), // 동사 기록(서버)과 섞이지 않게 이 기기에만 저장
        });
        quiz.start({
            b: starKey,
            title: id === 'all' ? `${title} 전체` : picked[0].title,
            k: `${cards.length}개 표현`,
            cards,
            startDesc: `한국어 문장을 보고 5초 안에 영어로 말해보세요.${best ? ` 최고 기록 ${'★'.repeat(best)}` : ''}`,
            nextLabel: '카드로 돌아가기',
        });
    }
    document.querySelectorAll('[data-quiz]').forEach((button) => button.addEventListener('click', () => startQuiz(button.dataset.quiz)));

    // 카드 아무 곳이나 눌러도 동사활용사전으로 이어진다(발음 버튼·링크는 제외) — 주방영어와 같다.
    groupsEl.addEventListener('click', (event) => {
        const speakBtn = event.target.closest('.ke-speak');
        if (speakBtn) {
            speak(speakBtn.dataset.say);
            speakBtn.classList.remove('is-playing');
            void speakBtn.offsetWidth;
            speakBtn.classList.add('is-playing');
            return;
        }
        if (event.target.closest('a, button')) return;
        const card = event.target.closest('.ke-card');
        if (card) location.assign(card.querySelector('.ke-verb').href);
    });
}
