import {
    ALL_ENTRIES, PATTERNS, PATTERN_GROUPS, POPULAR_CHIPS,
    isFree, buildSentence, searchEntries, buildExternalEntry,
} from './verb-dictionary-data.mjs';
import { getAccessState, requireActionAccess } from './auth-paywall-guard.js';

const DICTIONARY_API_BASE = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

const root = document.querySelector('#verb-dictionary-widget');
if (root) mount(root);

// INTERMEDIATE COURSE 카드 캐러셀: 기존 PREMIUM COURSE의 category-track/category-card CSS를
// 그대로 재사용하는 별도 트랙이라, 기존 categoryTrack/renderCategories 로직은 전혀 건드리지 않는다.
mountIntermediateCarousel();

function mountIntermediateCarousel() {
    const track = document.querySelector('#intermediate-track');
    const dialog = document.querySelector('#vd-dialog');
    const toast = document.querySelector('#vd-toast');
    if (!track || !dialog) return;

    let toastTimer = null;
    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.hidden = false;
        requestAnimationFrame(() => toast.classList.add('vd-toast-visible'));
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('vd-toast-visible');
            setTimeout(() => { toast.hidden = true; }, 250);
        }, 2400);
    }

    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
    });
    dialog.querySelectorAll('[data-close-vd-dialog]').forEach((button) => {
        button.addEventListener('click', () => dialog.close());
    });

    track.addEventListener('click', (event) => {
        const card = event.target.closest('[data-intermediate-id]');
        if (!card) return;
        if (card.dataset.intermediateId === 'verb-dictionary') dialog.showModal();
        else showToast('중급 후속 강의가 순차 오픈될 예정입니다.');
    });

    track.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        track.scrollBy({ left: event.key === 'ArrowRight' ? 290 : -290, behavior: 'smooth' });
    });

    document.querySelectorAll('[data-intermediate-scroll]').forEach((button) => {
        button.addEventListener('click', () => {
            const card = track.querySelector('.category-card');
            const distance = card ? card.getBoundingClientRect().width + 18 : 280;
            track.scrollBy({ left: distance * Number(button.dataset.intermediateScroll), behavior: 'smooth' });
        });
    });
}

function mount(root) {
    let unlocked = false;
    let selectedEntry = ALL_ENTRIES.find((e) => e.b === 'get');
    let selectedPatternId = 1;
    let listMode = false;
    let blindMode = false;

    const searchForm = root.querySelector('#vd-search-form');
    const searchInput = root.querySelector('#vd-search');
    const searchResults = root.querySelector('#vd-search-results');
    const chipRow = root.querySelector('#vd-chips');
    const grid = root.querySelector('#vd-pattern-grid');
    const resultPanel = root.querySelector('#vd-result');
    const listPanel = root.querySelector('#vd-list-panel');
    const viewToggle = root.querySelector('#vd-view-toggle');
    const blindToggle = root.querySelector('#vd-blind-toggle');
    const currentVerbLabel = root.querySelector('#vd-current-verb');
    const normalMode = root.querySelector('#vd-normal-mode');
    const externalPanel = root.querySelector('#vd-external');
    const externalSummary = root.querySelector('#vd-external-summary');

    chipRow.innerHTML = POPULAR_CHIPS.map((base) => {
        const entry = ALL_ENTRIES.find((e) => e.b === base);
        const locked = !isFree(base);
        return `<button type="button" class="vd-chip${locked ? ' vd-locked' : ''}" data-verb="${base}">${base}${locked ? ' <span class="vd-lock">🔒</span>' : ''}</button>`;
    }).join('');

    grid.innerHTML = PATTERN_GROUPS.map((group) => `
        <div class="vd-pattern-group" data-group="${group.id}">
            <p class="vd-pattern-group-title">${group.title}</p>
            <div class="vd-pattern-buttons">
                ${PATTERNS.filter((p) => p.group === group.id).map((p) => `
                    <button type="button" class="vd-pattern-btn" data-pattern="${p.id}">
                        <span class="vd-pattern-label">${p.koLabel}</span>
                        <span class="vd-pattern-tag">${p.grammarTag}</span>
                    </button>
                `).join('')}
            </div>
        </div>
    `).join('');

    // ---- 모바일 전용 그룹 탭 바 (PC는 CSS가 숨겨서 그냥 미사용) ----
    const mobileTabLabels = { 1: '시간', 2: '능력·의무', 3: '추측·후회', 4: '습관·수동' };
    const mobileTabs = document.createElement('div');
    mobileTabs.className = 'vd-mobile-tabs';
    mobileTabs.innerHTML = PATTERN_GROUPS.map((group, index) => `
        <button type="button" class="vd-mobile-tab${index === 0 ? ' vd-tab-active' : ''}" data-tab-group="${group.id}">${mobileTabLabels[group.id] || group.title}</button>
    `).join('');
    grid.parentNode.insertBefore(mobileTabs, grid);
    grid.querySelector('.vd-pattern-group')?.classList.add('vd-mobile-active');

    function selectMobileTab(groupId) {
        mobileTabs.querySelectorAll('.vd-mobile-tab').forEach((btn) => {
            btn.classList.toggle('vd-tab-active', Number(btn.dataset.tabGroup) === groupId);
        });
        grid.querySelectorAll('.vd-pattern-group').forEach((groupEl) => {
            groupEl.classList.toggle('vd-mobile-active', Number(groupEl.dataset.group) === groupId);
        });
    }
    mobileTabs.addEventListener('click', (event) => {
        const tab = event.target.closest('[data-tab-group]');
        if (tab) selectMobileTab(Number(tab.dataset.tabGroup));
    });

    async function refreshAccess() {
        try {
            const access = await getAccessState();
            unlocked = access.isPaid === true;
        } catch {
            unlocked = false;
        }
        renderLockStates();
    }
    refreshAccess();
    window.addEventListener('daynize:auth-state-changed', refreshAccess);

    function canOpen(base) {
        return isFree(base) || unlocked;
    }

    function renderLockStates() {
        chipRow.querySelectorAll('.vd-chip').forEach((btn) => {
            const locked = !canOpen(btn.dataset.verb);
            btn.classList.toggle('vd-locked', locked);
        });
        searchResults.querySelectorAll('.vd-result-item').forEach((item) => {
            const locked = !canOpen(item.dataset.verb);
            item.classList.toggle('vd-locked', locked);
        });
    }

    async function selectVerb(base) {
        const entry = ALL_ENTRIES.find((e) => e.b === base);
        if (!entry) return;
        if (!canOpen(base)) {
            await requireActionAccess();
            return;
        }
        selectedEntry = entry;
        currentVerbLabel.textContent = `${entry.b} — ${entry.k.split('·')[0]}`;
        searchInput.value = '';
        searchResults.innerHTML = '';
        searchResults.hidden = true;
        exitExternalMode();
        hideExternalSummary();
        render();
    }

    /** 207개(+구동사 7개) 안에서 철자(기본형/활용형) 완전 일치만 인정한다 — 부분 일치는
     *  기존 드롭다운(검색 결과 목록)에서 사람이 직접 고르게 두고, 여기서는 '엔터 한 번에
     *  바로 그 동사로 전환'해도 안전할 만큼 명확한 경우만 자동 적용한다. */
    function findExactLocalEntry(query) {
        const q = query.trim().toLowerCase();
        if (!q) return null;
        return ALL_ENTRIES.find((entry) => entry.b === q || entry.f.some((form) => form.toLowerCase() === q)) || null;
    }

    function selectPattern(id) {
        selectedPatternId = id;
        grid.querySelectorAll('.vd-pattern-btn').forEach((btn) => {
            btn.classList.toggle('vd-pattern-active', Number(btn.dataset.pattern) === id);
        });
        render();
    }

    function renderResultCard(target, pattern, labelPrefix = '') {
        const s = buildSentence(selectedEntry, pattern);
        const enHtml = s.enParts.map((part) => {
            if (part.t === 'engine') return `<span class="vd-en-engine">${part.v}</span>`;
            if (part.t === 'verb') return `<span class="vd-en-verb">${part.v}</span>`;
            return `<span class="vd-en-plain">${part.v}</span>`;
        }).join(' ').replace(/\s+([.,])/g, '$1');
        target.innerHTML = `
            ${labelPrefix}
            <p class="vd-ko-sentence">${s.koPrefix}<strong class="vd-ko-ending">${s.koEnding}</strong></p>
            <p class="vd-en-sentence${blindMode ? ' vd-blind' : ''}" data-reveal-hint="눌러서 확인">${enHtml}</p>
            <div class="vd-tip-box">
                <p class="vd-liaison"><strong>연음 가이드</strong> ${s.liaison}</p>
                <p class="vd-nuance"><strong>속마음</strong> ${s.nuance}</p>
            </div>
            <div class="vd-actions">
                <button type="button" class="vd-action-btn" data-speak="1.0">🔊 1.0x 원어민 발음 듣기</button>
                <button type="button" class="vd-action-btn" data-speak="0.7">🐢 0.7x 천천히 듣기</button>
            </div>
        `;
        const enEl = target.querySelector('.vd-en-sentence');
        enEl.addEventListener('click', () => { if (blindMode) enEl.classList.toggle('vd-revealed'); });
        // 모바일에서 한 줄로 접어 둔 연음 가이드/속마음을 탭하면 펼친다(PC는 CSS가 항상
        // 펼친 상태라 이 토글이 보이지 않는다).
        target.querySelector('.vd-tip-box')?.addEventListener('click', (event) => {
            event.target.closest('.vd-tip-box').classList.toggle('vd-tip-expanded');
        });
        target.querySelectorAll('[data-speak]').forEach((btn) => {
            btn.addEventListener('click', () => speak(s.enParts.map((p) => p.v).join(' '), btn.dataset.speak === '1.0' ? 0.95 : 0.65));
        });
    }

    function render() {
        if (listMode) {
            resultPanel.hidden = true;
            listPanel.hidden = false;
            listPanel.innerHTML = '';
            PATTERNS.forEach((pattern) => {
                const card = document.createElement('div');
                card.className = 'vd-list-card';
                listPanel.appendChild(card);
                renderResultCard(card, pattern, `<p class="vd-list-card-label">${pattern.koLabel}</p>`);
            });
        } else {
            listPanel.hidden = true;
            resultPanel.hidden = false;
            const pattern = PATTERNS.find((p) => p.id === selectedPatternId);
            renderResultCard(resultPanel, pattern);
        }
    }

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

    function renderSearchResults(query) {
        const matches = searchEntries(query).slice(0, 12);
        const safeQuery = escapeHtml(query.trim());
        const externalCue = `<button type="button" class="vd-external-trigger" data-external-query="${safeQuery}">🌐 외부 영영사전에서 "${safeQuery}" 뜻·발음 찾기</button>`;
        if (!matches.length) {
            searchResults.innerHTML = `<p class="vd-no-result">일치하는 동사가 없어요.</p>${externalCue}`;
            searchResults.hidden = false;
            return;
        }
        searchResults.innerHTML = matches.map((entry) => {
            const locked = !canOpen(entry.b);
            return `<button type="button" class="vd-result-item${locked ? ' vd-locked' : ''}" data-verb="${entry.b}">
                <span class="vd-result-en">${entry.b}</span>
                <span class="vd-result-ko">${entry.k.split('·')[0]}</span>
                ${locked ? '<span class="vd-lock">🔒</span>' : ''}
            </button>`;
        }).join('') + externalCue;
        searchResults.hidden = false;
    }

    // ---------- 2차 확장 검색: Free Dictionary API ----------
    function exitExternalMode() {
        externalPanel.hidden = true;
        externalPanel.innerHTML = '';
        normalMode.hidden = false;
    }

    function enterExternalMode() {
        normalMode.hidden = true;
        externalPanel.hidden = false;
        searchResults.hidden = true;
    }

    function renderExternalMessage(message, isError) {
        enterExternalMode();
        externalPanel.innerHTML = `
            <button type="button" class="vd-external-back" data-external-back>← 17종 동사 변형 모드로 돌아가기</button>
            <p class="${isError ? 'vd-external-error' : 'vd-external-loading'}">${escapeHtml(message)}</p>
        `;
    }

    function renderExternalResult(word, entry, koreanMeaning) {
        const phoneticText = entry.phonetic || entry.phonetics?.find((p) => p.text)?.text || '';
        const audioUrl = entry.phonetics?.find((p) => p.audio)?.audio || '';
        const verbMeaning = (entry.meanings || []).find((m) => m.partOfSpeech === 'verb');
        const isVerb = !!verbMeaning;
        // 17가지 변형은 범용 '주어+동사' 템플릿으로 조립하므로, 사전의 실제 예문은 템플릿에
        // 억지로 끼워 넣지 않고 참고용 레퍼런스 문장으로만 함께 보여준다.
        const referenceExample = verbMeaning?.definitions?.find((d) => d.example)?.example || '';
        const meaningsHtml = (entry.meanings || []).map((meaning) => {
            const posClass = String(meaning.partOfSpeech || '').replace(/[^a-zA-Z]/g, '') || 'etc';
            const defs = (meaning.definitions || []).slice(0, 3).map((d) => `
                <li>${escapeHtml(d.definition)}${d.example ? `<br><span class="vd-external-example">"${escapeHtml(d.example)}"</span>` : ''}</li>
            `).join('');
            return `
                <div class="vd-external-meaning">
                    <span class="vd-pos-badge vd-pos-${posClass}">${escapeHtml(meaning.partOfSpeech || '')}</span>
                    <ul>${defs}</ul>
                </div>
            `;
        }).join('');
        enterExternalMode();
        externalPanel.innerHTML = `
            <button type="button" class="vd-external-back" data-external-back>← 17종 동사 변형 모드로 돌아가기</button>
            <div class="vd-external-head">
                <strong class="vd-external-word">${escapeHtml(word)}</strong>
                ${phoneticText ? `<span class="vd-external-phonetic">${escapeHtml(phoneticText)}</span>` : ''}
                <button type="button" class="vd-external-speak-btn" data-external-speak data-external-audio="${escapeHtml(audioUrl)}" data-external-word="${escapeHtml(word)}">🔊 원어민 발음 듣기</button>
            </div>
            ${!isVerb ? `<p class="vd-external-notice">'${escapeHtml(word)}'는 명사/형용사입니다. 동사활용사전은 동사(verb)만 17가지로 변형할 수 있습니다.</p>` : ''}
            ${isVerb ? `
                <button type="button" class="vd-external-conjugate-btn" data-external-conjugate="${escapeHtml(word)}" data-external-korean="${escapeHtml(koreanMeaning || '')}">⚡ 이 동사로 17가지 변형 바로 해보기</button>
                ${referenceExample ? `<p class="vd-external-reference">💬 실제 예문 참고: "${escapeHtml(referenceExample)}"</p>` : ''}
            ` : ''}
            <div class="vd-external-body">${meaningsHtml || '<p>뜻풀이 정보를 찾을 수 없습니다.</p>'}</div>
        `;
    }

    function renderExternalSummary(word, phoneticText, audioUrl, firstDefinition) {
        externalSummary.hidden = false;
        externalSummary.innerHTML = `
            <div class="vd-external-head">
                <strong class="vd-external-word">${escapeHtml(word)}</strong>
                ${phoneticText ? `<span class="vd-external-phonetic">${escapeHtml(phoneticText)}</span>` : ''}
                <button type="button" class="vd-external-speak-btn" data-summary-speak data-external-audio="${escapeHtml(audioUrl)}" data-external-word="${escapeHtml(word)}">🔊 원어민 발음 듣기</button>
            </div>
            ${firstDefinition ? `<p class="vd-external-summary-def">${escapeHtml(firstDefinition)}</p>` : ''}
        `;
    }

    function hideExternalSummary() {
        externalSummary.hidden = true;
        externalSummary.innerHTML = '';
    }

    externalSummary.addEventListener('click', (event) => {
        const speakBtn = event.target.closest('[data-summary-speak]');
        if (!speakBtn) return;
        const audioUrl = speakBtn.dataset.externalAudio || '';
        const word = speakBtn.dataset.externalWord || '';
        if (audioUrl) {
            const audio = new Audio(audioUrl.startsWith('http') ? audioUrl : `https:${audioUrl}`);
            audio.play().catch(() => speak(word, 0.95));
        } else {
            speak(word, 0.95);
        }
    });

    function activateExternalVerb(word, koreanMeaning, dictInfo) {
        selectedEntry = buildExternalEntry(word, koreanMeaning || null);
        currentVerbLabel.textContent = `${selectedEntry.b} — 외부 사전에서 가져온 동사`;
        exitExternalMode();
        if (dictInfo) renderExternalSummary(word, dictInfo.phoneticText, dictInfo.audioUrl, dictInfo.firstDefinition);
        else hideExternalSummary();
        render();
    }

    // MyMemory 번역 결과를 '~다'로 끝나는 한국어 동사 사전형으로 정제한다.
    // 번역 실패나 영문 반환은 null을 돌려줘 buildExternalEntry가 자체 폴백을 쓰게 한다.
    function normalizeKoreanVerb(raw) {
        if (!raw) return null;
        // 공백을 먼저 전부 지운다 — "시도 하다"의 어색한 공백은 물론, "시도해 보기"처럼
        // 띄어쓰기가 섞여 들어오는 어미 뒤처리도 공백 없는 꼬리 패턴으로 한 번에 잡을 수 있다.
        let text = String(raw).trim().replace(/[.!?"'`]/g, '').replace(/\s+/g, '');
        if (!text || /[a-zA-Z]/.test(text)) return null;
        // MyMemory가 "~해 보다/하다"류 권유형이나 명사형으로 돌려줄 때 생기는 어색한 꼬리를
        // 자연스러운 '~하다' 동사원형으로 정리한다(예: 시도해보기 -> 시도하다, 포기하기 -> 포기하다).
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

    /** autoApply=true: 동사(verb) 뜻이 있으면 카드를 보여주지 않고 바로 17종 변형 화면에
     *  적용한다(검색 Enter/검색 버튼 흐름). false: 기존처럼 사전 카드를 먼저 보여주고
     *  '⚡ 변형 바로 해보기' 버튼으로 사용자가 직접 적용하게 둔다(목록의 🌐 버튼 흐름). */
    async function runExternalSearch(rawQuery, { autoApply = false } = {}) {
        const query = (rawQuery || '').trim();
        if (!query) return;
        if (!/[a-zA-Z]/.test(query)) {
            renderExternalMessage('영어 단어를 입력해 주세요. (예: contemplate, hesitate)', false);
            return;
        }
        const word = query.toLowerCase();
        renderExternalMessage('외부 사전에서 단어 정보를 불러오는 중...', false);
        try {
            const [dictData, koreanMeaning] = await Promise.all([
                fetch(`${DICTIONARY_API_BASE}${encodeURIComponent(word)}`).then((response) => {
                    if (!response.ok) throw new Error('not found');
                    return response.json();
                }),
                fetchKoreanVerbMeaning(word),
            ]);
            const entry = dictData[0];
            const verbMeaning = (entry.meanings || []).find((m) => m.partOfSpeech === 'verb');
            if (autoApply && verbMeaning) {
                const phoneticText = entry.phonetic || entry.phonetics?.find((p) => p.text)?.text || '';
                const audioUrl = entry.phonetics?.find((p) => p.audio)?.audio || '';
                const firstDefinition = verbMeaning.definitions?.find((d) => d.definition)?.definition || '';
                activateExternalVerb(word, koreanMeaning, { phoneticText, audioUrl, firstDefinition });
                return;
            }
            renderExternalResult(word, entry, koreanMeaning);
        } catch {
            renderExternalMessage('사전에서 해당 단어를 찾지 못했습니다. 영어 철자를 다시 확인해 주세요.', true);
        }
    }

    /** 검색 "실행"(Enter/검색 버튼/search 이벤트) 공통 진입점. 타이핑 중 실시간 드롭다운과는
     *  별개로, 사용자가 명시적으로 검색을 실행했을 때만 즉시 적용까지 이어진다. */
    async function handleSearchSubmit(rawQuery) {
        const query = (rawQuery || '').trim();
        if (!query) return;
        const localMatch = findExactLocalEntry(query);
        if (localMatch) { await selectVerb(localMatch.b); return; }
        await runExternalSearch(query, { autoApply: true });
    }

    externalPanel.addEventListener('click', (event) => {
        if (event.target.closest('[data-external-back]')) { exitExternalMode(); return; }
        const conjugateBtn = event.target.closest('[data-external-conjugate]');
        if (conjugateBtn) { activateExternalVerb(conjugateBtn.dataset.externalConjugate, conjugateBtn.dataset.externalKorean); return; }
        const speakBtn = event.target.closest('[data-external-speak]');
        if (!speakBtn) return;
        const audioUrl = speakBtn.dataset.externalAudio || '';
        const word = speakBtn.dataset.externalWord || '';
        if (audioUrl) {
            const audio = new Audio(audioUrl.startsWith('http') ? audioUrl : `https:${audioUrl}`);
            audio.play().catch(() => speak(word, 0.95));
        } else {
            speak(word, 0.95);
        }
    });

    searchInput.addEventListener('input', () => {
        const q = searchInput.value;
        if (!q.trim()) { searchResults.hidden = true; return; }
        renderSearchResults(q);
    });

    // 검색 "실행"은 PC/모바일 어떤 입력 방식으로도 한 번만 반영되게 한다.
    // - form submit: 검색 버튼 클릭 + 입력창에서의 Enter를 전부 커버(모바일 가상
    //   키보드가 keydown Enter를 안 쏴주는 브라우저에서도 submit은 동작한다).
    // - search 이벤트: type="search" 입력창에서 Enter 시 추가로 들어오는 보험.
    // 두 이벤트가 같은 검색어로 거의 동시에 겹쳐 들어와도 중복 실행되지 않게 짧게 묶는다.
    let lastSearchSubmit = { query: '', time: 0 };
    function triggerSearchSubmit(rawQuery) {
        const query = (rawQuery || '').trim();
        const now = Date.now();
        if (query === lastSearchSubmit.query && now - lastSearchSubmit.time < 500) return;
        lastSearchSubmit = { query, time: now };
        handleSearchSubmit(query);
    }
    searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        triggerSearchSubmit(searchInput.value);
    });
    searchInput.addEventListener('search', () => triggerSearchSubmit(searchInput.value));

    searchResults.addEventListener('click', (event) => {
        const item = event.target.closest('.vd-result-item');
        if (item) { selectVerb(item.dataset.verb); return; }
        const externalTrigger = event.target.closest('.vd-external-trigger');
        if (externalTrigger) runExternalSearch(externalTrigger.dataset.externalQuery);
    });
    chipRow.addEventListener('click', (event) => {
        const chip = event.target.closest('.vd-chip');
        if (chip) selectVerb(chip.dataset.verb);
    });
    grid.addEventListener('click', (event) => {
        const btn = event.target.closest('.vd-pattern-btn');
        if (btn) selectPattern(Number(btn.dataset.pattern));
    });
    viewToggle.addEventListener('click', () => {
        listMode = !listMode;
        viewToggle.textContent = listMode ? '🔲 버튼 집중 모드로 보기' : '📋 17가지 한눈에 펼치기';
        grid.hidden = listMode;
        mobileTabs.hidden = listMode;
        render();
    });
    blindToggle.addEventListener('change', () => {
        blindMode = blindToggle.checked;
        render();
    });

    currentVerbLabel.textContent = `${selectedEntry.b} — ${selectedEntry.k.split('·')[0]}`;
    grid.querySelector(`[data-pattern="${selectedPatternId}"]`)?.classList.add('vd-pattern-active');
    render();
}
