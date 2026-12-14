// '상황별 뉘앙스 확장' 33개 주제 전용 미니 일러스트(48×48) — 주방영어(kitchen-icons.mjs)와 같은 스타일:
// 딥그린 외곽선 + currentColor(= 뉘앙스 그룹 포인트 컬러) 면 + 따뜻한 보조색.
const INK = '#053A41';
const CREAM = '#FFFDF7';
const SKIN = '#F4C9A8';
const YOLK = '#FFC94A';
const RED = '#F0614A';
const LEAF = '#5DBB7A';
const SKY = '#7CC4E8';
const S = `stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
const svg = (body) => `<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">${body}</svg>`;

const bubble = (fill = CREAM) => `<path d="M8 8h32a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H22l-9 7v-7H8a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z" fill="${fill}" ${S}/>`;
const face = (fill = YOLK) => `<circle cx="24" cy="25" r="17" fill="${fill}" ${S}/>`;
const heartPath = 'M24 40C10 31 6 24 6 17a9 9 0 0 1 18-4 9 9 0 0 1 18 4c0 7-4 14-18 23z';
const thumb = (down = false) => `<g ${down ? 'transform="rotate(180 24 24)"' : ''}><path d="M10 22h7v18h-7z" fill="currentColor" ${S}/><path d="M17 22l6-12c3 0 4 2 4 5l-1 5h9c3 0 5 3 4 6l-3 10c-1 3-3 4-6 4H17z" fill="${SKIN}" ${S}/></g>`;

export const NUANCE_ICONS = {
    // ---------- 의견·요청·논리 연결 ----------
    1: svg(`<path d="M10 6h20l8 8v28H10z" fill="${CREAM}" ${S}/><path d="M30 6v8h8" fill="none" ${S}/><path d="M16 22c-2 0-3 2-3 4s2 3 3 2v4M24 22c-2 0-3 2-3 4s2 3 3 2v4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M16 38h16" ${S}/>`),
    2: svg(`<rect x="6" y="24" width="8" height="16" rx="2" fill="currentColor" ${S}/><rect x="18" y="16" width="8" height="24" rx="2" fill="currentColor" ${S}/><rect x="30" y="8" width="8" height="32" rx="2" fill="currentColor" ${S}/><path d="M4 42h40" ${S}/><path d="M28 30c4-6 14-6 18 0-4 6-14 6-18 0z" fill="${CREAM}" ${S}/><circle cx="37" cy="30" r="2.6" fill="${INK}"/>`),
    3: svg(`${bubble()}<path d="M30 21a8 8 0 1 1-3-6.2" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M28 10l-1 5 5 1" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
    5: svg(`<circle cx="20" cy="20" r="12" fill="${CREAM}" ${S}/><path d="M29 29l12 12" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M20 12a6 6 0 0 0-4 10.5V25h8v-2.5A6 6 0 0 0 20 12z" fill="${YOLK}" ${S}/><path d="M17 28h6" ${S}/><path d="M20 6v-2M30 10l2-2M10 10L8 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`),
    6: svg(`${face(CREAM)}<circle cx="18" cy="23" r="1.8" fill="${INK}"/><circle cx="30" cy="23" r="1.8" fill="${INK}"/><path d="M19 33c3-2 7-2 10 0" fill="none" ${S}/><path d="M33 4c3 0 6 2 6 5 0 3-3 3-3 6M36 19v.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`),
    8: svg(`${bubble()}<path d="M14 20l6 6 12-11" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`),
    9: svg(`<path d="M12 42V6" ${S}/><path d="M12 7h26l-5 7 5 7H12z" fill="currentColor" ${S}/><path d="M18 7v14M24 7v14M30 7v14" stroke="${CREAM}" stroke-width="2"/><path d="M6 42h14" ${S}/>`),
    10: svg(`<path d="M24 8v32M14 40h20" ${S}/><path d="M8 14h32" ${S}/><path d="M8 14l-5 12h10z" fill="${CREAM}" ${S}/><path d="M40 14l-5 12h10z" fill="${CREAM}" ${S}/><path d="M3 26a5 3 0 0 0 10 0z" fill="currentColor" ${S}/><path d="M35 26a5 3 0 0 0 10 0z" fill="${YOLK}" ${S}/><circle cx="24" cy="8" r="2.5" fill="currentColor" ${S}/>`),
    11: svg(`<circle cx="12" cy="24" r="7" fill="currentColor" ${S}/><circle cx="38" cy="24" r="7" fill="${YOLK}" ${S}/><path d="M20 24h10" ${S}/><path d="M26 19l5 5-5 5" fill="none" ${S}/><path d="M10 12l2 4M14 10v4" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`),
    14: svg(`<circle cx="24" cy="24" r="17" fill="${CREAM}" ${S}/><circle cx="24" cy="24" r="8" fill="#FAF8F3" ${S}/><path d="M12 12l6 6M36 12l-6 6M12 36l6-6M36 36l-6-6" stroke="currentColor" stroke-width="7"/><path d="M12 12l6 6M36 12l-6 6M12 36l6-6M36 36l-6-6" stroke="${INK}" stroke-width="1" opacity=".3"/><circle cx="24" cy="24" r="17" fill="none" ${S}/><circle cx="24" cy="24" r="8" fill="none" ${S}/>`),
    15: svg(`<path d="M14 18a10 10 0 0 1 20 0c0 6-6 8-6 14a5 5 0 0 1-10 0" fill="${SKIN}" ${S}/><path d="M19 18a5 5 0 0 1 10 0c0 3-3 4-3 6" fill="none" ${S}/><path d="M40 26a8 8 0 1 1-2.4-5.7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M38 15v6h-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
    19: svg(`<path d="M4 10h20a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H13l-6 5v-5H4a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z" fill="currentColor" ${S}/><path d="M44 18H24a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h11l6 5v-5h3a3 3 0 0 0 3-3V21a3 3 0 0 0-3-3z" fill="${CREAM}" ${S}/><path d="M8 19l4 4 7-7" fill="none" stroke="${CREAM}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 27l4 4 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`),
    20: svg(`${bubble()}<path d="M17 15c0-3 3-5 6-5s6 2 6 5-4 4-4 7M25 27v.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M34 12v9M34 26v.5" stroke="${RED}" stroke-width="3.2" stroke-linecap="round"/>`),
    23: svg(`<path d="M24 6c-7 0-11 5-11 12v8l-4 6h30l-4-6v-8c0-7-4-12-11-12z" fill="currentColor" ${S}/><path d="M20 36a4 4 0 0 0 8 0" fill="${CREAM}" ${S}/><path d="M24 4v2" ${S}/><path d="M38 8c3 2 4 5 4 8M10 8c-3 2-4 5-4 8" fill="none" stroke="${YOLK}" stroke-width="2.6" stroke-linecap="round"/>`),
    25: svg(`<path d="M14 26c-6 0-8-8-2-10 0-6 8-8 11-4 3-4 11-3 12 2 6 0 7 8 2 10 1 5-6 7-9 4-3 3-10 3-11-1z" fill="${CREAM}" ${S}/><circle cx="12" cy="34" r="3" fill="${CREAM}" ${S}/><circle cx="7" cy="41" r="2" fill="${CREAM}" ${S}/><circle cx="18" cy="21" r="1.8" fill="currentColor"/><circle cx="24" cy="21" r="1.8" fill="currentColor"/><circle cx="30" cy="21" r="1.8" fill="currentColor"/>`),
    33: svg(`<path d="M6 6h22a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H17l-6 5v-5H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z" fill="${CREAM}" ${S}/><path d="M13 12c0-2 2-3 4-3s4 1 4 3-3 3-3 5M18 20v.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><rect x="30" y="22" width="9" height="13" rx="4.5" fill="currentColor" ${S}/><path d="M27 31a7.5 7.5 0 0 0 15 0M34.5 39v4M30 43h9" fill="none" ${S}/>`),

    // ---------- 인사·감사·축하·응원 ----------
    4: svg(`<path d="M6 42l8-22 14 14z" fill="currentColor" ${S}/><path d="M11 33l5 5M14 26l8 8" stroke="${CREAM}" stroke-width="2"/><path d="M26 18c2-6 8-6 10-12M30 26c5-2 9 2 14-1" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><rect x="22" y="6" width="4" height="4" rx="1" fill="${YOLK}" transform="rotate(20 24 8)"/><rect x="38" y="14" width="4" height="4" rx="1" fill="${SKY}" transform="rotate(-20 40 16)"/><circle cx="40" cy="34" r="2" fill="${LEAF}"/><circle cx="18" cy="10" r="2" fill="${RED}"/>`),
    13: svg(`<path d="M17 40c-5-3-7-9-6-14l1-10c0-2 3-2 3 0v8l1-14c0-2 3-2 3 0v13l1-16c0-2 3-2 3 0v16l1-13c0-2 3-2 3 0v16l2-6c1-2 4-1 3 1l-3 11c-2 6-6 9-12 8z" fill="${SKIN}" ${S}/><path d="M36 8c3 1 5 4 5 7M40 4c4 2 6 6 6 10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`),
    21: svg(`<path d="${heartPath}" fill="currentColor" ${S}/><path d="M14 15c1-3 4-4 6-3" fill="none" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round"/>`),
    24: svg(`<rect x="7" y="20" width="34" height="22" rx="3" fill="currentColor" ${S}/><rect x="5" y="14" width="38" height="8" rx="2" fill="${CREAM}" ${S}/><path d="M24 14v28" stroke="${YOLK}" stroke-width="4"/><path d="M24 14v28" ${S} opacity=".3"/><path d="M24 14c-3-6-11-7-10-2 1 3 6 2 10 2zM24 14c3-6 11-7 10-2-1 3-6 2-10 2z" fill="${YOLK}" ${S}/><path d="M15 31c0-2 3-3 4-1 1-2 4-1 4 1 0 2-4 4-4 4s-4-2-4-4z" fill="${CREAM}" stroke="${INK}" stroke-width="1.2"/>`),
    26: svg(`${thumb()}<path d="M38 4l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="${YOLK}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`),
    30: svg(`<path d="M24 24c3 8 2 14-3 20" fill="none" stroke="${LEAF}" stroke-width="3.4" stroke-linecap="round"/>${[[16, 15], [32, 15], [16, 31], [32, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.5" fill="currentColor" ${S}/>`).join('')}<path d="M24 7v34M7 23h34" stroke="${CREAM}" stroke-width="1.6" opacity=".7"/><circle cx="24" cy="23" r="3" fill="${CREAM}" ${S}/>`),
    32: svg(`<rect x="8" y="6" width="22" height="36" rx="2" fill="currentColor" ${S}/><path d="M14 8l14-2v38l-14-2z" fill="${CREAM}" ${S}/><circle cx="17" cy="25" r="1.6" fill="${INK}"/><path d="M30 24h14M39 19l5 5-5 5" fill="none" ${S}/><path d="M4 42h40" ${S}/>`),

    // ---------- 사과·위로·거절·선 긋기 ----------
    27: svg(`<g transform="rotate(-35 24 24)"><rect x="4" y="16" width="40" height="16" rx="8" fill="${SKIN}" ${S}/><rect x="16" y="16" width="16" height="16" fill="currentColor" ${S}/>${[[20, 20], [24, 20], [28, 20], [20, 24], [24, 24], [28, 24], [20, 28], [24, 28], [28, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="${CREAM}"/>`).join('')}</g>`),
    28: svg(`<path d="M15 42c-4-3-6-8-6-13V17c0-2 3-2 3 0v8V9c0-2 3-2 3 0v14V6c0-2 3-2 3 0v17V8c0-2 3-2 3 0v16l2-5c1-2 4-1 3 1l-3 11c-1 7-4 11-8 11z" fill="${SKIN}" ${S}/><circle cx="36" cy="14" r="8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M30.5 19.5l11-11" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`),
    29: svg(`${Array.from({ length: 10 }, (_, i) => `<ellipse cx="24" cy="12" rx="3" ry="8" fill="${CREAM}" ${S} transform="rotate(${i * 36} 24 20)"/>`).join('')}<circle cx="24" cy="20" r="4" fill="${YOLK}" ${S}/><path d="M24 28v16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M24 37c-4-4-9-3-10 0 4 2 7 2 10 0z" fill="${LEAF}" stroke="${INK}" stroke-width="1.4"/>`),
    31: svg(`<rect x="10" y="22" width="28" height="20" rx="4" fill="currentColor" ${S}/><path d="M16 22v-6a8 8 0 0 1 16 0v6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="30" r="3" fill="${CREAM}" ${S}/><path d="M24 33v4" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round"/>`),

    // ---------- 감정·컨디션·호불호 ----------
    7: svg(`${thumb(true)}<path d="M36 6l6 6M42 6l-6 6" stroke="${RED}" stroke-width="2.6" stroke-linecap="round"/>`),
    12: svg(`${face('currentColor')}<path d="M14 22h7M27 22h7" ${S}/><ellipse cx="24" cy="32" rx="4" ry="5" fill="${INK}"/><path d="M34 6h6l-6 6h6" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 1h4l-4 4h4" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`),
    16: svg(`<path d="M2 42L26 8l20 34z" fill="currentColor" ${S}/><path d="M26 8l-6 9 4-2 3 4 3-5z" fill="${CREAM}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M26 8V2" ${S}/><path d="M26 2h8l-2 2.5 2 2.5h-8" fill="${RED}" ${S}/><circle cx="10" cy="36" r="2.6" fill="${INK}"/><path d="M10 39v3M8 42h4" stroke="${INK}" stroke-width="1.6"/>`),
    17: svg(`<rect x="4" y="14" width="36" height="20" rx="4" fill="${CREAM}" ${S}/><rect x="40" y="20" width="4" height="8" rx="1" fill="${INK}"/><rect x="8" y="18" width="6" height="12" rx="1.5" fill="${RED}"/><path d="M26 12l-6 12h8l-6 12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`),
    18: svg(`${face('currentColor')}<path d="M17 18l1.4 2.8 3 .5-2.2 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.2-2.1 3-.5zM31 18l1.4 2.8 3 .5-2.2 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.2-2.1 3-.5z" fill="${YOLK}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M16 30c4 6 12 6 16 0z" fill="${CREAM}" ${S}/><path d="M4 8l3 3M44 8l-3 3M24 2v4" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`),
    22: svg(`<path d="M12 4h24M12 44h24" ${S}/><path d="M14 4c0 12 10 14 10 20S14 32 14 44h20c0-12-10-14-10-20S34 16 34 4z" fill="${CREAM}" ${S}/><path d="M18 14h12l-6 7z" fill="currentColor"/><path d="M17 42c1-5 4-7 7-8 3 1 6 3 7 8z" fill="currentColor"/><path d="M24 24v8" stroke="currentColor" stroke-width="1.6" stroke-dasharray="1 2"/>`),
};

// 그룹: greet(인사·감사·축하·응원) / care(사과·위로·거절·선 긋기) / mood(감정·컨디션·호불호) / logic(의견·요청·논리 연결)
export const NUANCE_GROUPS = [
    { id: 'greet', label: '인사·감사·축하·응원', ids: [4, 13, 21, 24, 26, 30, 32] },
    { id: 'care', label: '사과·위로·거절·선 긋기', ids: [27, 28, 29, 31] },
    { id: 'mood', label: '감정·컨디션·호불호', ids: [7, 12, 16, 17, 18, 22] },
    { id: 'logic', label: '의견·요청·논리 연결', ids: [1, 2, 3, 5, 6, 8, 9, 10, 11, 14, 15, 19, 20, 23, 25, 33] },
];
export function groupOf(topicId) {
    return NUANCE_GROUPS.find((g) => g.ids.includes(topicId))?.id || 'logic';
}

// 배너 일러스트: 말풍선 두 개 + 표정들
export const NUANCE_HERO_ART = `<svg viewBox="0 0 220 140" width="220" height="140" aria-hidden="true" focusable="false">
    <path d="M14 14h96a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10H50l-18 16V70H14A10 10 0 0 1 4 60V24a10 10 0 0 1 10-10z" fill="#FFF1ED" ${S}/>
    <text x="62" y="50" text-anchor="middle" font-family="Pretendard, sans-serif" font-size="19" font-weight="800" fill="#FF6648">Thank you!</text>
    <path d="M206 54h-82a10 10 0 0 0-10 10v34a10 10 0 0 0 10 10h52l16 14v-14h14a10 10 0 0 0 10-10V64a10 10 0 0 0-10-10z" fill="#E8F8F2" ${S}/>
    <text x="165" y="88" text-anchor="middle" font-family="Pretendard, sans-serif" font-size="20" font-weight="800" fill="#0D9488">Cheers!</text>
    <circle cx="30" cy="114" r="16" fill="${YOLK}" ${S}/><circle cx="24" cy="111" r="2" fill="${INK}"/><circle cx="36" cy="111" r="2" fill="${INK}"/><path d="M23 118c4 4 10 4 14 0" fill="none" ${S}/>
    <circle cx="74" cy="118" r="13" fill="#FEF7E6" ${S}/><path d="M68 116h4M76 116h4" ${S}/><path d="M70 124c3-2 5-2 8 0" fill="none" ${S}/>
    <circle cx="190" cy="24" r="14" fill="#EBF3F4" ${S}/><circle cx="185" cy="22" r="1.8" fill="${INK}"/><circle cx="195" cy="22" r="1.8" fill="${INK}"/><path d="M185 29c3 2 7 2 10 0" fill="none" ${S}/>
    <path d="M140 18l2.4 4.8 5.3.8-3.8 3.7.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.8-3.7 5.3-.8z" fill="${YOLK}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
</svg>`;
