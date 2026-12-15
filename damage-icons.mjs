// 상태·손상 영어 36개 표현 전용 미니 일러스트(48×48) — 주방영어(kitchen-icons.mjs)와 같은 스타일:
// 외곽선은 딥그린(INK), 포인트 면은 currentColor(= 카테고리별 테마 컬러).
const INK = '#053A41';
const WOOD = '#E9B77F';
const STEEL = '#C9D3D1';
const CREAM = '#FFFDF7';
const YOLK = '#FFC94A';
const RED = '#F0614A';
const RUST = '#C8693A';
const LEAF = '#5DBB7A';
const WATER = '#7CC4E8';
const S = `stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
const T = `stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`;

// ---------- 공용 부품 ----------
const line = (d, w = S) => `<path d="${d}" fill="none" ${w}/>`;
const shape = (d, fill = 'currentColor', w = S) => `<path d="${d}" fill="${fill}" ${w}/>`;
const dots = (pts, r, fill) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');
const drop = (x, y) => `<path d="M${x} ${y}c-2 3-3 4-3 6a3 3 0 0 0 6 0c0-2-1-3-3-6z" fill="${WATER}" ${T}/>`;
const shirt = (fill = 'currentColor') => shape('M17 8l-11 6 4 9 4-2v19h20V21l4 2 4-9-11-6c-2 5-12 5-14 0z', fill);
const sweater = (fill = 'currentColor') => `${shape('M17 8L8 13 4 34h7l2-9v15h22V25l2 9h7l-4-21-9-5c-2 4-12 4-14 0z', fill)}${line('M13 36h22', T)}`;
const pants = (fill) => `${shape('M13 6h22l3 36h-11l-3-22-3 22H10z', fill)}${line('M13 11h22M24 11v7', T)}`;
const burst = (pts) => line(pts, `stroke="${RED}" stroke-width="2.4" stroke-linecap="round"`);
const svg = (body) => `<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">${body}</svg>`;

export const DAMAGE_ICONS = {
    // ---------- 1. 깨짐·부서짐 ----------
    // 금 간 컵
    cracked: svg(`${line('M34 17h4c6 0 6 13-2 13h-3')}${shape('M9 11h26l-2 25c0 3-2 5-5 5H16c-3 0-5-2-5-5z')}${line('M24 11l-4 8 6 4-5 7 4 5', `stroke="${CREAM}" stroke-width="5" stroke-linejoin="round"`)}${line('M24 11l-4 8 6 4-5 7 4 5M26 23l5-2')}`),
    // 가장자리 이가 나간 접시
    chipped: svg(`${shape('M30 7.500A18 18 0 1 0 41 20l-6 1-1-6-5-2z', CREAM)}<circle cx="23" cy="25" r="10" fill="currentColor" ${S}/>${shape('M37 6l5 2-1 5-5-2z', CREAM, T)}${burst('M44 17h2M32 3v-1')}`),
    // 산산조각 난 창문
    shattered: svg(`<rect x="6" y="6" width="36" height="36" rx="2" fill="${WOOD}" ${S}/><rect x="10" y="10" width="28" height="28" fill="${WATER}" ${S}/>${shape('M24 15l3 5 6-2-3 6 5 4-6 1 1 6-6-3-4 5-1-7-6-1 5-4-3-6 6 1z', INK, T)}${line('M24 15l1-5M33 18l5-4M35 28l3 2M30 35l2 3M20 37l-1 1M13 29l-3 1M15 19l-5-3', T)}`),
    // 박살 난 휴대폰 화면
    smashed: svg(`<rect x="12" y="3" width="24" height="42" rx="5" fill="${INK}" ${S}/><rect x="15" y="8" width="18" height="30" rx="1" fill="currentColor"/>${line('M25 21L17 9M25 21l7-11M25 21l8 1M25 21l6 14M25 21l-5 16M25 21l-10 4M20 14l6 1 4-1M19 23l2 6 6 1 3-8', `stroke="${CREAM}" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"`)}<circle cx="24" cy="41.500" r="1.300" fill="${CREAM}"/>`),
    // 다리가 부러진 의자
    broken: svg(`${shape('M12 4h5v22h-5zM31 4h5v22h-5z', WOOD)}${shape('M17 7h14v5H17zM17 15h14v4H17z', WOOD)}${shape('M9 24h30v6H9z')}${shape('M11 30h5v14h-5z', WOOD)}${shape('M32 30h5v5l-2-1-1 2-2-2z', WOOD)}${shape('M35 39l3-1 1-2 5 6-4 3z', WOOD)}${burst('M42 32l3-2M28 36l-3 1M29 41l-2 2')}`),
    // 위에서 눌려 찌그러진 상자
    crushed: svg(`${burst('M15 3v9M11 8l4 5 4-5M33 3v9M29 8l4 5 4-5')}${shape('M7 22l10 4 7-5 8 5 9-4 2 8-3 4 2 8H6l3-8-3-4z', WOOD)}${line('M7 22l6 9 10-3 10 4 8-10M9 34l8 2 5-3 9 4 9-3', T)}${shape('M21 35h7v7h-7z', 'currentColor', T)}`),

    // ---------- 2. 찌그러짐·휘어짐·긁힘 ----------
    // 옆이 움푹 들어간 캔
    dented: svg(`${shape('M12 9c0-5 24-5 24 0v9l-7 6 7 6v9c0 5-24 5-24 0z')}<ellipse cx="24" cy="9" rx="12" ry="3.500" fill="${STEEL}" ${S}/>${line('M22 9h4M29 24l-5-3M29 24l-5 3', T)}${line('M16 17v18', `stroke="${CREAM}" stroke-width="2.600" stroke-linecap="round"`)}${burst('M39 24h6M41 18l4-2M41 30l4 2')}`),
    // 휘어진 숟가락
    bent: svg(`<ellipse cx="13" cy="13" rx="7" ry="9" transform="rotate(-30 13 13)" fill="currentColor" ${S}/>${line('M18 20c5 8 10 11 15 6 4-4 8-1 9 5 1 4 0 7-2 11', `stroke="${INK}" stroke-width="6.500" stroke-linecap="round"`)}${line('M18 20c5 8 10 11 15 6 4-4 8-1 9 5 1 4 0 7-2 11', `stroke="${STEEL}" stroke-width="3" stroke-linecap="round"`)}${line('M11 8c-2 1-3 4-2 6', `stroke="${CREAM}" stroke-width="2" stroke-linecap="round"`)}`),
    // 알에 긁힌 자국이 난 안경
    scratched: svg(`<circle cx="13" cy="26" r="9" fill="${CREAM}" ${S}/><circle cx="35" cy="26" r="9" fill="${CREAM}" ${S}/>${line('M22 25c1-2 3-2 4 0M4 24l3-10M44 24l-3-10', `stroke="${INK}" stroke-width="2.600" stroke-linecap="round"`)}${line('M30 30l8-9M33 32l7-8M31 25l4-4', 'stroke="currentColor" stroke-width="2.200" stroke-linecap="round"')}${line('M9 29l6-7', 'stroke="currentColor" stroke-width="2.200" stroke-linecap="round"')}`),
    // 녹슨 자물쇠
    rusty: svg(`${line('M15 22v-7a9 9 0 0 1 18 0v7', `stroke="${INK}" stroke-width="7"`)}${line('M15 22v-7a9 9 0 0 1 18 0v7', `stroke="${STEEL}" stroke-width="3.200"`)}<rect x="9" y="21" width="30" height="22" rx="4" fill="${STEEL}" ${S}/><path d="M10 27c5-2 7 2 5 5s3 6-1 10h-2c-1 0-2-1-2-3zM26 22h12v8c-3 2-5-1-7 0s-6-4-5-8zM29 42c-1-4 5-6 9-3v1l-1 2z" fill="${RUST}"/><rect x="9" y="21" width="30" height="22" rx="4" fill="none" ${S}/><circle cx="23" cy="30" r="2.600" fill="${INK}"/>${line('M23 31v5')}${dots([[19, 25], [33, 35], [19, 39]], 1.3, RUST)}`),
    // 물결처럼 뒤틀린 도마
    warped: svg(`${shape('M4 20c8-12 14-6 20-1s12 5 20-5v12c-8 10-14 10-20 5s-12-11-20 1z', WOOD)}${line('M9 22c6-6 10-2 15 2s9 5 15 0', T)}<circle cx="39" cy="22" r="1.800" fill="${INK}"/>${line('M4 41h40', `stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="1 5"`)}`),
    // 헐거워져 튀어나온 나사
    loose: svg(`${shape('M4 31h40v13H4z', WOOD)}${shape('M21 15h7v17l-3.500 6-3.500-6z', STEEL)}${line('M21 22l7-3M21 27l7-3M21 32l7-3', T)}${shape('M15 9c0-5 19-5 19 0v6H15z')}${line('M24.500 6v5', `stroke="${CREAM}" stroke-width="2.600" stroke-linecap="round"`)}${line('M9 17c-3-4-2-9 2-12M40 17c3-4 2-9-2-12', `stroke="${RED}" stroke-width="2.400" stroke-linecap="round"`)}`),

    // ---------- 3. 구멍·찢어짐·올 풀림 ----------
    // 찢어진 책장
    torn: svg(`${shape('M8 5h15l-3 7 5 5-5 6 5 6-5 6 3 8H8z', CREAM)}${shape('M28 7l13 3-5 34-11-2-1-6 5-6-4-6 5-6-4-5z', 'currentColor')}${line('M12 12h6M12 18h8M12 24h5M12 30h7M33 16l4 .800M32 23l4 .800M31 30l4 .800', T)}`),
    // 무릎이 북 찢어진 바지
    ripped: svg(`${pants('currentColor')}${shape('M12 24l3 2 2-3 2 3 3-2-1 8-3-1-2 3-2-3-3 1z', '#F7C9A5')}${line('M13 28l8-.500', `stroke="${CREAM}" stroke-width="1.600"`)}`),
    // 못이 박혀 펑크 난 타이어
    punctured: svg(`<circle cx="22" cy="24" r="18" fill="${INK}"/><circle cx="22" cy="24" r="10" fill="${STEEL}" stroke="${CREAM}" stroke-width="1.600"/><circle cx="22" cy="24" r="3" fill="currentColor" ${T}/>${line('M22 15v5M22 28v5M13 24h5M26 24h5', T)}${line('M33 15l8-8', `stroke="${CREAM}" stroke-width="6" stroke-linecap="round"`)}${line('M32 16l9-9', `stroke="${RED}" stroke-width="3" stroke-linecap="round"`)}${line('M38 4l6 6', `stroke="${RED}" stroke-width="3.400" stroke-linecap="round"`)}${line('M42 18h4M41 23l4 2', `stroke="${WATER}" stroke-width="2.400" stroke-linecap="round"`)}`),
    // 가시에 걸려 실이 삐져나온 스웨터
    snagged: svg(`${sweater()}${line('M24 24c6-7 10 2 5 3s-2 8 5 4 7-5 11-3', `stroke="${CREAM}" stroke-width="4.500" stroke-linecap="round"`)}${line('M24 24c6-7 10 2 5 3s-2 8 5 4 7-5 11-3', `stroke="${RED}" stroke-width="2" stroke-linecap="round"`)}${line('M18 20h12M18 30h4', `stroke="${CREAM}" stroke-width="1.600" stroke-linecap="round" stroke-dasharray="2 3"`)}`),
    // 끝이 풀린 밧줄
    frayed: svg(`${line('M24 3v22', `stroke="${INK}" stroke-width="13" stroke-linecap="butt"`)}${line('M24 4v22', `stroke="${WOOD}" stroke-width="9"`)}${line('M20 10l8-5M20 17l8-5M20 24l8-5', T)}${line('M20 25c-1 8-8 8-11 17M22 25c0 8-4 10-5 19M24 25v19M26 25c0 8 4 10 5 19M28 25c1 8 8 8 11 17', `stroke="${INK}" stroke-width="4" stroke-linecap="round"`)}${line('M20 25c-1 8-8 8-11 17M22 25c0 8-4 10-5 19M24 25v19M26 25c0 8 4 10 5 19M28 25c1 8 8 8 11 17', `stroke="${WOOD}" stroke-width="1.800" stroke-linecap="round"`)}<rect x="16" y="22" width="16" height="5" rx="2" fill="currentColor" ${T}/>`),
    // 구멍투성이 양말
    'full of holes': svg(`${shape('M17 4h15v22c0 3-1 5-4 7L17 42c-5 4-12-3-8-8l8-9z')}${shape('M17 4h15v6H17z', CREAM)}<circle cx="26" cy="17" r="3.400" fill="${INK}"/><ellipse cx="21" cy="26" rx="2.800" ry="3.400" fill="${INK}"/><circle cx="13" cy="37" r="3.200" fill="${INK}"/><circle cx="27" cy="27" r="1.900" fill="${INK}"/>${line('M36 20h7M36 27l6 3', `stroke="${RED}" stroke-width="2.400" stroke-linecap="round"`)}`),

    // ---------- 4. 얼룩·색 바램·구겨짐 ----------
    // 커피 얼룩이 진 셔츠
    stained: svg(`${shirt(CREAM)}<path d="M20 21c4-4 9-1 9 3 3 1 2 6-2 6-2 4-8 2-8-2-4-1-3-6 1-7z" fill="#8A5A33"/>${dots([[31, 19], [18, 34], [30, 34]], 1.6, '#8A5A33')}${line('M24 14v3', T)}`),
    // 군데군데 색이 빠진 청바지
    faded: svg(`${pants('#5B8DB8')}<ellipse cx="17" cy="23" rx="3.200" ry="7" fill="#DCEAF4"/><ellipse cx="31" cy="23" rx="3.200" ry="7" fill="#DCEAF4"/>${line('M14 36l5 .500M30 36l5-.500', `stroke="#DCEAF4" stroke-width="3" stroke-linecap="round"`)}<circle cx="42" cy="8" r="3" fill="${YOLK}" ${T}/>${line('M42 2v1M47 8h1M42 14v1M38 4l-.500-.500', T)}`),
    // 쭈글쭈글한 원피스
    wrinkled: svg(`${shape('M17 4l3 5h8l3-5 4 3-4 11 8 24c-10 4-20 4-30 0l8-24-4-11z')}${line('M17 18h14')}${line('M16 26c3-3 4 3 7 0s4 3 8 0M14 32c3-3 5 3 8 0s5 3 11 0M13 38c3-3 5 3 8 0s6 3 13 0', `stroke="${CREAM}" stroke-width="2" stroke-linecap="round"`)}`),
    // 십자로 접힌 자국이 남은 종이
    creased: svg(`${shape('M9 6l15 2 15-2v18l-1 1 1 17-15-2-15 2 1-17-1-1z', CREAM)}${shape('M24 8l15-2v18l-15 2z', 'currentColor', 'opacity=".350"')}${shape('M9 24l15 2v14L9 42l1-17z', 'currentColor', 'opacity=".350"')}${line('M24 8v32M9 24l15 2 15-2', 'stroke="currentColor" stroke-width="2.400"')}${line('M9 6l15 2 15-2v18l-1 1 1 17-15-2-15 2 1-17-1-1z')}`),
    // 원래 크기보다 작아진 스웨터
    shrunk: svg(`<path d="M16 5L6 10 2 38h8l2-9v15h24V29l2 9h8l-4-28-10-5c-3 4-13 4-16 0z" fill="none" stroke="${INK}" stroke-width="1.600" stroke-dasharray="3 3" stroke-linejoin="round"/><g transform="translate(11 13) scale(.540)">${shape('M17 8L8 13 4 34h7l2-9v15h22V25l2 9h7l-4-21-9-5c-2 4-12 4-14 0z', 'currentColor', `stroke="${INK}" stroke-width="3.600" stroke-linejoin="round"`)}</g>${line('M24 43v-5M21.500 40l2.500-3 2.500 3', `stroke="${RED}" stroke-width="2" stroke-linecap="round"`)}`),
    // 색이 빠져 하얘진 수건
    bleached: svg(`${line('M5 9h38', `stroke="${INK}" stroke-width="4" stroke-linecap="round"`)}${shape('M11 9h26v31H11z')}<path d="M12 22c4-5 7 2 11-1s6 4 13-2v20H12z" fill="${CREAM}"/>${shape('M11 9h26v31H11z', 'none')}${line('M14 40v4M19 40v4M24 40v4M29 40v4M34 40v4', T)}${line('M43 18v6M40 21h6M41 32v4M39 34h4', `stroke="${YOLK}" stroke-width="2.200" stroke-linecap="round"`)}`),

    // ---------- 5. 낡음·보풀·변색 ----------
    // 앞코가 벌어진 낡은 신발
    'worn out': svg(`${shape('M6 12h13l3 8 15 5c5 2 7 5 7 8H6z')}${shape('M4 33h22l18 5-2 4H8c-3 0-4-3-4-9z', WOOD)}${shape('M29 33.500h15l-1 4z', INK, T)}<circle cx="36" cy="28.500" r="2.500" fill="${CREAM}" ${T}/>${line('M20 17l5-2M23 21l4-3', `stroke="${CREAM}" stroke-width="2.200" stroke-linecap="round"`)}${line('M9 17h6M9 27l4 2M15 26l3 2', T)}`),
    // 털이 엉킨 강아지
    matted: svg(`${shape('M10 13c-6 1-7 12-3 16l5-2M38 13c6 1 7 12 3 16l-5-2')}${shape('M12 14c2-7 22-7 24 0 4 8 3 24-12 27C9 38 8 22 12 14z', WOOD)}${dots([[18, 24], [30, 24]], 1.8, INK)}<ellipse cx="24" cy="30" rx="3" ry="2.200" fill="${INK}"/>${line('M24 32v2c-1 2-4 2-5 1M24 34c1 2 4 2 5 1', T)}${line('M16 12c-3-6 5-8 5-3s-5 3-2-2M24 12c-3-7 6-9 6-3s-6 3-2-2M31 14c-1-5 6-6 5-1s-5 2-2-1', `stroke="${INK}" stroke-width="1.800" stroke-linecap="round"`)}${line('M13 33c-4 1-3 6 1 5s1-6-1-2M35 33c4 1 3 6-1 5s-1-6 1-2', `stroke="${INK}" stroke-width="1.700" stroke-linecap="round"`)}`),
    // 보풀이 인 가디건
    pilled: svg(`${sweater()}${line('M20 11l4 8 4-8M24 19v21')}${dots([[26.5, 25], [26.5, 32]], 1.2, INK)}${[[18, 17], [16, 25], [20, 30], [16, 34], [31, 17], [32, 24], [30, 31], [20, 23], [9, 23], [39, 23], [33, 35]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${CREAM}" stroke="${INK}" stroke-width="1.100"/>`).join('')}`),
    // 페인트가 벗겨져 벽돌이 드러난 벽
    peeling: svg(`<rect x="5" y="5" width="38" height="38" rx="2" fill="${RUST}" ${S}/>${line('M5 15h38M5 24h38M5 33h38M16 15v9M30 15v9M23 24v9M37 24v9M16 33v10M30 33v10M23 5v10', `stroke="${CREAM}" stroke-width="1.500"`)}${shape('M5 5h38v10l-6-2-4 6-8-4-5 9-7-3-2 8-6-2z')}${shape('M20 24l5-9 8 4c0 6-2 9-6 11-1-4-3-5-7-6z', CREAM)}${shape('M11 29l2-8 7 3c-1 5-3 8-7 10z', CREAM, T)}`),
    // 한쪽이 까맣게 변색된 은반지
    tarnished: svg(`<circle cx="24" cy="30" r="13" fill="none" stroke="${INK}" stroke-width="8"/><circle cx="24" cy="30" r="13" fill="none" stroke="${STEEL}" stroke-width="4.200"/><path d="M11 29a13 13 0 0 0 17 13.500" fill="none" stroke="#4B4A45" stroke-width="4.200"/>${line('M34.500 22a13 13 0 0 1 2 5', 'stroke="#4B4A45" stroke-width="4.200"')}${shape('M17 8h14l4 5-11 9-11-9z')}${line('M13 13h22M20 13l4 8 4-8', T)}${dots([[37, 34], [14, 22]], 1.5, '#4B4A45')}`),
    // 방전된 배터리
    drained: svg(`<rect x="4" y="13" width="36" height="22" rx="4" fill="${CREAM}" ${S}/>${shape('M40 20h4v8h-4z', STEEL)}<rect x="8" y="17" width="4.500" height="14" rx="1.500" fill="${RED}"/>${line('M17 17v14M23 17v14M29 17v14M35 17v14', `stroke="${STEEL}" stroke-width="2.400" stroke-linecap="round" stroke-dasharray="1 4"`)}${line('M9 4v4M9 10.500v.100', `stroke="${RED}" stroke-width="2.800" stroke-linecap="round"`)}${line('M16 42h14M27 39l4 3-4 3', 'stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"')}`),

    // ---------- 6. 오염·물샘·막힘 ----------
    // 끈적하게 늘어지는 시럽과 손가락
    sticky: svg(`${shape('M4 33h40v5H4zM8 38h4v7H8zM36 38h4v7h-4z', WOOD)}${shape('M9 33c0-5 6-4 9-5s2-8 4-8h4c2 0 1 7 4 8s9 0 9 5z', YOLK)}${line('M21 21l-2 10M27 21l3 10M24 21v11', `stroke="${CREAM}" stroke-width="1.700" stroke-linecap="round"`)}${shape('M19 4h10v13c0 6-10 6-10 0z', '#F7C9A5')}${line('M22 18c0-3 4-3 4 0', T)}`),
    // 머리카락이 막고 물이 고인 배수구
    clogged: svg(`${shape('M4 14h40c0 17-7 22-14 22H18C11 36 4 31 4 14z', CREAM)}${shape('M7 21h34c-1 9-5 13-11 13H18c-6 0-10-4-11-13z', WATER, T)}${shape('M19 36h10v9H19z', STEEL)}<ellipse cx="24" cy="33" rx="8" ry="3" fill="${INK}"/>${line('M17 33c-2-7 8-8 7-2s9 0 6-5-12-2-9 3 12 5 10-2', 'stroke="#6B4226" stroke-width="2" stroke-linecap="round"')}${line('M12 25h4M33 25h4', `stroke="${CREAM}" stroke-width="1.800" stroke-linecap="round"`)}${line('M34 4l8 8M42 4l-8 8', `stroke="${RED}" stroke-width="2.800" stroke-linecap="round"`)}`),
    // 물이 똑똑 떨어지는 수도꼭지
    leaking: svg(`${shape('M4 14h9v12H4z', STEEL)}${shape('M13 16h16c8 0 12 4 12 12h-9c0-3-1-4-4-4H13z')}${line('M22 16v-6')}${shape('M14 5h16v5H14z', STEEL)}${drop(36.5, 30)}${line('M31 45h11', `stroke="${WATER}" stroke-width="3" stroke-linecap="round"`)}${drop(27, 35)}`),
    // 곰팡이가 핀 식빵
    moldy: svg(`${shape('M10 22c-8-4-4-15 5-15h18c9 0 13 11 5 15v20H10z', WOOD)}<path d="M13 20c-5-3-2-10 3-10h16c5 0 8 7 3 10v19H13z" fill="#FBE7C6"/><path d="M17 18c3-4 8-1 7 2 4 1 2 7-2 6-3 3-8 0-6-4-2-1-1-4 1-4zM29 28c3-2 7 1 5 4 1 4-5 5-6 2-4 0-3-6 1-6z" fill="${LEAF}" ${T}/>${dots([[19, 21], [21, 23], [31, 31], [29, 17], [18, 34]], 1.2, INK)}${dots([[31, 15], [17, 31]], 1.8, LEAF)}`),
    // 거미줄과 먼지가 쌓인 선반
    dusty: svg(`${shape('M4 32h40v5H4z', WOOD)}${line('M10 37v6M38 37v6', S)}${shape('M9 13h7v19H9zM16 10h6v22h-6z')}${shape('M24 18l6-2 5 15-6 2z', CREAM)}<path d="M7 32c0-5 5-5 7-3 2-5 8-4 9-1 3-4 8-2 8 1 4-3 9-1 9 3z" fill="#B9BDB5" ${T}/><path d="M8 13c0-4 5-4 6-2 1-4 8-4 8-1z" fill="#B9BDB5" ${T}/>${dots([[30, 9], [35, 13], [40, 8], [41, 19], [27, 5], [37, 22]], 1.4, '#9AA097')}`),
    // 우유에 불어 흐물흐물한 시리얼
    soggy: svg(`${line('M34 19L43 4', `stroke="${INK}" stroke-width="5" stroke-linecap="round"`)}${line('M34 19L43 4', `stroke="${STEEL}" stroke-width="2" stroke-linecap="round"`)}${shape('M4 22h40c0 13-8 20-20 20S4 35 4 22z')}<ellipse cx="24" cy="22" rx="20" ry="7" fill="${CREAM}" ${S}/>${[[13, 22], [22, 25], [33, 23], [22, 19]].map(([x, y]) => `<path d="M${x - 5} ${y}c0-3 3-2 5-3s6 0 5 3-3 2-5 3-5 0-5-3z" fill="${WOOD}" stroke="${INK}" stroke-width="1.200"/>`).join('')}${drop(13, 4)}${drop(24, 2)}`),
};

// 배너용 큰 일러스트: 금 간 컵, 찌그러진 캔, 새는 물방울
export const DAMAGE_HERO_ART = `<svg viewBox="0 0 220 140" width="220" height="140" aria-hidden="true" focusable="false">
    <rect x="14" y="112" width="192" height="12" rx="6" fill="${WOOD}" ${S}/>
    <path d="M78 66h10c16 0 14 32-6 32h-8" fill="none" ${S}/>
    <path d="M22 52h58l-5 50c-1 6-5 10-10 10H37c-5 0-9-4-10-10z" fill="#FF6648" ${S}/>
    <path d="M56 52l-9 18 13 8-11 16 8 10" fill="none" stroke="${CREAM}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M56 52l-9 18 13 8-11 16 8 10M60 78l10-4" fill="none" ${S}/>
    <path d="M112 46c0-9 46-9 46 0v16l-13 13 13 13v19c0 7-46 7-46 0z" fill="#0D9488" ${S}/>
    <ellipse cx="135" cy="46" rx="23" ry="6.500" fill="${STEEL}" ${S}/><path d="M131 46h8M145 75l-10-6M145 75l-10 6" fill="none" ${S}/>
    <path d="M119 60v40" stroke="${CREAM}" stroke-width="4" stroke-linecap="round"/>
    <path d="M166 75h9M165 65l7-5M165 85l7 5" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>
    <path d="M190 60c-6 9-9 12-9 18a9 9 0 0 0 18 0c0-6-3-9-9-18z" fill="${WATER}" ${S}/>
    <path d="M186 24c-4 6-6 8-6 12a6 6 0 0 0 12 0c0-4-2-6-6-12z" fill="${WATER}" ${S}/>
    <path d="M30 28l6 6 6-6 6 6 6-6" fill="none" stroke="${YOLK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="96" cy="26" r="6" fill="${LEAF}" ${S}/><circle cx="96" cy="26" r="1.800" fill="${INK}"/>
</svg>`;
