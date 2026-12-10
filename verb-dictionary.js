// INTERMEDIATE COURSE 카드 캐러셀 전용 스크립트.
// '동사활용사전' 위젯 자체는 전용 페이지(verb-dictionary.html + verb-dictionary-page.js)로
// 옮겨 갔다 — 여기서는 첫 카드(순수 링크라 자체적으로 동작)를 뺀 나머지 '오픈 예정' 카드의
// 토스트 안내와 좌우 화살표 스크롤만 담당한다. 기존 PREMIUM COURSE의 category-track/
// renderCategories 로직은 전혀 건드리지 않는 별도 트랙이다.
mountIntermediateCarousel();

function mountIntermediateCarousel() {
    const track = document.querySelector('#intermediate-track');
    const toast = document.querySelector('#vd-toast');
    if (!track) return;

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

    track.addEventListener('click', (event) => {
        const card = event.target.closest('[data-intermediate-id]');
        if (card) showToast('중급 후속 강의가 순차 오픈될 예정입니다.');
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
