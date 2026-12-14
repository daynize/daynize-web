// 주방영어 39개 동사 전용 미니 일러스트(48×48, 플랫 듀오톤).
// 외곽선은 딥그린(INK), 포인트 면은 currentColor(= 단계별 테마 포인트 컬러)로 칠한다.
// 그래서 같은 아이콘이라도 카드가 속한 단계 색으로 자연스럽게 물든다.
const INK = '#053A41';
const WOOD = '#E9B77F';
const STEEL = '#C9D3D1';
const CREAM = '#FFFDF7';
const YOLK = '#FFC94A';
const RED = '#F0614A';
const LEAF = '#5DBB7A';
const S = `stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;

// ---------- 공용 부품 ----------
const board = `<rect x="5" y="31" width="38" height="10" rx="3" fill="${WOOD}" ${S}/><circle cx="38" cy="36" r="1.6" fill="${INK}"/>`;
const knife = (x = 10, y = 14, r = -20) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0h20l4 4H0z" fill="${CREAM}" ${S}/><rect x="-9" y="0" width="9" height="4" rx="1.5" fill="currentColor" ${S}/></g>`;
const bowl = (fill = 'currentColor') => `<path d="M6 24h36a18 15 0 0 1-36 0z" fill="${fill}" ${S}/><path d="M17 41h14" ${S} fill="none"/>`;
const pot = `<rect x="9" y="20" width="30" height="20" rx="4" fill="currentColor" ${S}/><path d="M9 25H4M39 25h5" ${S} fill="none"/><path d="M7 20h34" ${S} fill="none"/>`;
const flame = (x = 24, y = 46, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0c-5 0-7-4-5-8 1 2 2 2 3 1-1-4 1-7 4-9 0 3 3 5 4 8 1 4-1 8-6 8z" fill="${RED}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
const steamLines = (y = 6) => `<path d="M17 ${y + 10}c-3-3 3-5 0-8M24 ${y + 10}c-3-3 3-5 0-8M31 ${y + 10}c-3-3 3-5 0-8" fill="none" ${S}/>`;
const pan = `<ellipse cx="20" cy="28" rx="15" ry="9" fill="currentColor" ${S}/><ellipse cx="20" cy="27" rx="10.5" ry="5.5" fill="${CREAM}" stroke="${INK}" stroke-width="1.4"/><path d="M34 27l11-4" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
const spoon = (x = 30, y = 4, r = 20) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cx="0" cy="4" rx="4" ry="5" fill="${CREAM}" ${S}/><path d="M0 9v16" ${S}/></g>`;
const oven = (inner = '') => `<rect x="6" y="6" width="36" height="36" rx="5" fill="currentColor" ${S}/><rect x="11" y="17" width="26" height="19" rx="3" fill="${CREAM}" ${S}/><circle cx="14" cy="11.5" r="1.8" fill="${CREAM}" stroke="${INK}" stroke-width="1.4"/><circle cx="20" cy="11.5" r="1.8" fill="${CREAM}" stroke="${INK}" stroke-width="1.4"/><path d="M27 11.5h10" ${S}/>${inner}`;
const shaker = (x, y, fill) => `<g transform="translate(${x} ${y})"><path d="M2 8h12l2 22H0z" fill="${fill}" ${S}/><path d="M3 8c0-5 10-5 10 0" fill="${CREAM}" ${S}/><circle cx="6" cy="5" r=".9" fill="${INK}"/><circle cx="10" cy="5" r=".9" fill="${INK}"/></g>`;
const drops = (pts) => pts.map(([x, y]) => `<path d="M${x} ${y}c-2 3-3 4-3 6a3 3 0 0 0 6 0c0-2-1-3-3-6z" fill="#7CC4E8" stroke="${INK}" stroke-width="1.4"/>`).join('');

const svg = (body) => `<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">${body}</svg>`;

export const KITCHEN_ICONS = {
    // ---------- 1단계: 손질하고 자르기 ----------
    wash: svg(`<path d="M10 38c0-10 6-17 14-17s14 7 14 17z" fill="${LEAF}" ${S}/><path d="M24 22v16M17 27l7 5 7-5" fill="none" ${S}/>${drops([[14, 6], [24, 3], [34, 7]])}`),
    peel: svg(`<ellipse cx="20" cy="27" rx="13" ry="10" fill="${WOOD}" ${S}/><circle cx="15" cy="25" r="1" fill="${INK}"/><circle cx="22" cy="30" r="1" fill="${INK}"/><path d="M31 21c6-1 9 3 7 7s-6 4-4 9 7 5 9 3" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M31 21c6-1 9 3 7 7s-6 4-4 9 7 5 9 3" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`),
    cut: svg(`${board}<path d="M8 31c0-7 4-11 8-11h2v11z" fill="${WOOD}" ${S}/><path d="M23 31V20h3c5 0 9 4 9 11z" fill="${WOOD}" ${S}/>${knife(16, 4, 70)}`),
    slice: svg(`${board}${[0, 1, 2, 3].map((i) => `<ellipse cx="${11 + i * 6}" cy="26" rx="2.6" ry="5.5" fill="${CREAM}" stroke="currentColor" stroke-width="2"/>`).join('')}${knife(30, 10, 25)}`),
    chop: svg(`${board}<path d="M12 8h18v12H12z" fill="${STEEL}" ${S}/><rect x="30" y="11" width="11" height="5" rx="2" fill="currentColor" ${S}/><rect x="9" y="23" width="7" height="7" rx="1.5" fill="#F39A4A" ${S}/><rect x="19" y="24" width="7" height="6" rx="1.5" fill="#F39A4A" ${S}/><rect x="29" y="23" width="6" height="7" rx="1.5" fill="#F39A4A" ${S}/>`),
    dice: svg(`<path d="M8 20l10-6 10 6-10 6z" fill="${CREAM}" ${S}/><path d="M8 20v11l10 6V26z" fill="currentColor" ${S}/><path d="M28 20v11l-10 6V26z" fill="${CREAM}" ${S}/><path d="M26 30l8-5 8 5-8 5z" fill="${CREAM}" ${S}/><path d="M26 30v8l8 5v-8z" fill="currentColor" ${S}/><path d="M42 30v8l-8 5v-8z" fill="${CREAM}" ${S}/>`),
    mince: svg(`${board}${[[12, 27], [16, 25], [20, 28], [24, 26], [28, 28], [18, 29], [23, 29], [14, 29], [26, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${CREAM}" stroke="currentColor" stroke-width="1.4"/>`).join('')}${knife(24, 8, 15)}`),
    grate: svg(`<path d="M12 8h18l4 30H8z" fill="${STEEL}" ${S}/><path d="M16 4h10v4H16z" fill="currentColor" ${S}/>${[[15, 16], [22, 16], [27, 16], [14, 24], [21, 24], [28, 24], [15, 31], [22, 31], [29, 31]].map(([x, y]) => `<path d="M${x} ${y}h3" ${S}/>`).join('')}<path d="M36 34l2 4M40 32l1 5M34 40l3 3" stroke="${YOLK}" stroke-width="2.4" stroke-linecap="round"/>`),
    bread: svg(`<ellipse cx="24" cy="27" rx="17" ry="11" fill="#E8A04F" ${S}/>${[[14, 24], [20, 20], [28, 21], [34, 26], [18, 31], [26, 30], [31, 33], [22, 25]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="${YOLK}" stroke="${INK}" stroke-width="1"/>`).join('')}<path d="M8 10h6M11 7v6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`),

    // ---------- 2단계: 섞고 반죽하기 ----------
    add: svg(`${bowl()}${spoon(28, 3, 35)}<path d="M10 8v8M6 12h8" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="23" cy="20" r="1.3" fill="${INK}"/><circle cx="26" cy="17" r="1.3" fill="${INK}"/>`),
    pour: svg(`${bowl()}<g transform="rotate(-35 30 12)"><path d="M24 4h14v16H24z" fill="${CREAM}" ${S}/><path d="M38 8h3v8h-3" fill="none" ${S}/><path d="M24 4l-3 3" ${S}/></g><path d="M21 13c0 4-1 7-1 11" stroke="#7CC4E8" stroke-width="3" stroke-linecap="round"/>`),
    mix: svg(`${bowl()}<path d="M14 27c4-5 16-5 20 0-4 4-14 4-20 0z" fill="${CREAM}" ${S}/><path d="M29 6L20 26" stroke="${WOOD}" stroke-width="4" stroke-linecap="round"/><path d="M29 6L20 26" ${S} fill="none" opacity=".35"/>`),
    stir: svg(`${pot}<path d="M33 4l-9 26" stroke="${WOOD}" stroke-width="4" stroke-linecap="round"/><path d="M14 31c3 4 14 4 18-1" fill="none" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round"/><path d="M30 33l2-3-3-1" fill="none" stroke="${CREAM}" stroke-width="2.4" stroke-linecap="round"/>`),
    whisk: svg(`${bowl()}<g transform="rotate(25 30 14)"><path d="M30 2v10" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M30 12c-6 6-6 14 0 16 6-2 6-10 0-16zM30 12c-3 6-3 12 0 16 3-4 3-10 0-16z" fill="${CREAM}" ${S}/></g>`),
    beat: svg(`${bowl()}<ellipse cx="17" cy="11" rx="6" ry="7.5" fill="${CREAM}" ${S}/><path d="M11 12l3 2 3-3 3 3 3-2" fill="none" ${S}/><path d="M28 20c2-2 6-2 8 0" fill="none" stroke="${YOLK}" stroke-width="3" stroke-linecap="round"/><path d="M33 4l-4 14" stroke="${STEEL}" stroke-width="3" stroke-linecap="round"/><path d="M33 4l-4 14" ${S} opacity=".4"/>`),
    blend: svg(`<path d="M13 6h22l-3 24H16z" fill="${CREAM}" ${S}/><path d="M15 18h18l-1.5 12h-15z" fill="#F7C9D9" stroke="${INK}" stroke-width="1.4"/><rect x="11" y="30" width="26" height="12" rx="3" fill="currentColor" ${S}/><circle cx="24" cy="36" r="2.4" fill="${CREAM}" stroke="${INK}" stroke-width="1.4"/><path d="M12 6h24" ${S}/>`),
    knead: svg(`<path d="M8 34c0-9 7-15 16-15s16 6 16 15c0 3-3 5-16 5S8 37 8 34z" fill="#F6E3B8" ${S}/><path d="M16 28c3 2 6 2 9 0M22 32c3 1 6 1 8-1" fill="none" ${S}/><rect x="6" y="9" width="36" height="6" rx="3" fill="${WOOD}" ${S}/><path d="M3 12h3M42 12h3" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`),
    spread: svg(`<path d="M8 16c0-5 4-8 8-8h16c4 0 8 3 8 8v24H8z" fill="#EDC08A" ${S}/><path d="M13 18h22v18H13z" fill="${YOLK}" stroke="${INK}" stroke-width="1.4"/><g transform="rotate(-30 30 22)"><path d="M18 22h18c2 0 3 2 3 3H18z" fill="${STEEL}" ${S}/><rect x="10" y="22" width="8" height="3.5" rx="1.5" fill="currentColor" ${S}/></g>`),
    layer: svg(`<rect x="7" y="32" width="34" height="7" rx="2" fill="${YOLK}" ${S}/><rect x="7" y="25" width="34" height="7" rx="2" fill="${RED}" ${S}/><rect x="7" y="18" width="34" height="7" rx="2" fill="${YOLK}" ${S}/><rect x="7" y="11" width="34" height="7" rx="2" fill="currentColor" ${S}/><path d="M12 8l2-3M24 8l2-3M36 8l2-3" ${S}/>`),
    level: svg(`<path d="M10 18h26l-3 22H13z" fill="currentColor" ${S}/><path d="M36 24h4c2 0 2 6 0 6h-4" fill="none" ${S}/><path d="M11 18c3-4 21-4 24 0" fill="${CREAM}" ${S}/><path d="M4 16l40-2" stroke="${STEEL}" stroke-width="3.5" stroke-linecap="round"/><path d="M4 16l40-2" ${S} opacity=".4"/>`),

    // ---------- 3단계: 불로 익히기 ----------
    boil: svg(`${pot}${flame(18, 47, .7)}${flame(30, 47, .7)}<circle cx="16" cy="15" r="2.5" fill="${CREAM}" ${S}/><circle cx="24" cy="11" r="3" fill="${CREAM}" ${S}/><circle cx="32" cy="15" r="2" fill="${CREAM}" ${S}/>`),
    simmer: svg(`${pot}${flame(24, 47, .55)}<path d="M18 16c-2-2 2-3 0-5M28 16c-2-2 2-3 0-5" fill="none" ${S}/>`),
    steam: svg(`<path d="M7 26h34v10a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4z" fill="${WOOD}" ${S}/><path d="M7 31h34" ${S}/><path d="M9 26c0-6 6-8 15-8s15 2 15 8" fill="currentColor" ${S}/>${steamLines(2)}`),
    fry: svg(`${pan}<ellipse cx="20" cy="27" rx="5" ry="3" fill="#E8A04F" stroke="${INK}" stroke-width="1.4"/><path d="M10 12l2 3M20 8v4M30 12l-2 3" stroke="${YOLK}" stroke-width="2.6" stroke-linecap="round"/>`),
    'sauté': svg(`${pan}<path d="M8 18c4-10 20-12 26-4" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="2 3"/><circle cx="12" cy="12" r="2.4" fill="${LEAF}" ${S}/><circle cx="21" cy="7" r="2.4" fill="#C98A5A" ${S}/><circle cx="30" cy="10" r="2.4" fill="${LEAF}" ${S}/>`),
    scramble: svg(`${pan}<path d="M12 27c2-3 5-1 6-3s5-1 6 1 4 1 3 3-5 2-7 1-5 1-8-2z" fill="${YOLK}" stroke="${INK}" stroke-width="1.4"/><path d="M26 6l-6 16" stroke="${WOOD}" stroke-width="4" stroke-linecap="round"/>`),
    melt: svg(`<path d="M8 10h32v14c0 3-2 3-3 3s-2 6-4 6-2-6-4-6-2 9-4 9-2-9-4-9-2 4-4 4-2-4-4-4-5 0-5-3z" fill="#8B5A3C" ${S}/><path d="M18 10v10M28 10v10M8 17h32" stroke="#6E4630" stroke-width="1.6"/><path d="M12 40h24" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>${flame(24, 47, .45)}`),
    bake: svg(oven(`<path d="M15 31c0-5 4-8 9-8s9 3 9 8z" fill="#E8A04F" ${S}/><path d="M18 27l2 2M24 25v3M29 27l-2 2" ${S}/>`)),
    roast: svg(oven(`<path d="M15 31c0-6 4-9 8-9 5 0 9 3 9 7l3 1-1 3H15z" fill="#D9853F" ${S}/><circle cx="34" cy="31" r="1.8" fill="${CREAM}" stroke="${INK}" stroke-width="1.2"/>`)),
    grill: svg(`<path d="M6 26h36" ${S}/>${[10, 17, 24, 31, 38].map((x) => `<path d="M${x} 22v8" ${S}/>`).join('')}<path d="M12 22c0-6 6-9 13-9s12 3 12 9z" fill="#B5543A" ${S}/><path d="M17 15l4 6M24 14l4 7M31 15l3 5" stroke="${INK}" stroke-width="1.6"/>${flame(16, 46, .6)}${flame(32, 46, .6)}<path d="M10 33h28v3H10z" fill="currentColor" ${S}/>`),
    broil: svg(`<rect x="6" y="6" width="36" height="36" rx="5" fill="currentColor" ${S}/><rect x="11" y="17" width="26" height="19" rx="3" fill="${CREAM}" ${S}/><path d="M14 19h20" stroke="${RED}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 2"/><ellipse cx="24" cy="31" rx="8" ry="3" fill="#7EB5C9" ${S}/><path d="M18 23v3M24 23v3M30 23v3" stroke="${RED}" stroke-width="1.6" stroke-linecap="round"/><path d="M12 11.5h24" ${S}/>`),

    // ---------- 4단계: 간 맞추고 내기 ----------
    pinch: svg(`<path d="M4 14c6-4 13-3 18 2l2 3-4 2c-5-3-10-3-15-1z" fill="#F4C9A8" ${S}/><path d="M38 4c-6 2-11 8-12 14l-1 3 4 1c2-5 6-10 11-12z" fill="#F4C9A8" ${S}/><path d="M7 17c3-1 6-1 8 0M33 8c-2 2-4 4-5 7" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".5"/>${[[22, 26], [25, 29], [21, 32], [26, 34], [23, 37]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2.2" height="2.2" fill="${CREAM}" stroke="${INK}" stroke-width=".8"/>`).join('')}<path d="M10 42h28" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`),
    sprinkle: svg(`<g transform="rotate(-35 24 16)">${shaker(16, 2, 'currentColor').replace('<g transform="translate(16 2)">', '<g transform="translate(16 2)">')}</g>${[[10, 32], [15, 36], [8, 40], [19, 41], [13, 44], [22, 35]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${INK}"/>`).join('')}`),
    season: svg(`${shaker(8, 12, CREAM)}${shaker(25, 12, 'currentColor')}<path d="M12 28h8M29 28h8" stroke="${INK}" stroke-width="1.4"/>`),
    marinate: svg(`<rect x="6" y="18" width="36" height="22" rx="5" fill="${CREAM}" ${S}/><path d="M6 27h36v8a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z" fill="#B8572F" opacity=".85"/><path d="M13 27c0-5 5-7 10-7s10 3 10 7" fill="#E39A86" ${S}/><path d="M4 16h40" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M14 33l3 2M28 32l3 2" stroke="${CREAM}" stroke-width="1.6" stroke-linecap="round"/>`),
    drain: svg(`<path d="M6 16h36l-5 16H11z" fill="currentColor" ${S}/><path d="M2 16h6M40 16h6" ${S}/>${[[14, 21], [20, 21], [26, 21], [32, 21], [17, 26], [23, 26], [29, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="${CREAM}"/>`).join('')}<path d="M10 16c2-5 8-5 9-1M20 15c2-6 9-6 10 0M29 15c2-4 7-4 8 1" fill="none" stroke="${YOLK}" stroke-width="2.2" stroke-linecap="round"/>${drops([[16, 35], [24, 37], [32, 35]])}`),
    taste: svg(`<g transform="rotate(-30 26 24)"><ellipse cx="26" cy="14" rx="7" ry="8" fill="${CREAM}" ${S}/><ellipse cx="26" cy="15" rx="4.5" ry="5" fill="currentColor"/><path d="M26 22v20" stroke="${WOOD}" stroke-width="4" stroke-linecap="round"/></g><path d="M8 9c-3-3 3-4 0-7M14 8c-3-3 3-4 0-7" fill="none" ${S}/><path d="M36 36c2 2 5 2 7 0" fill="none" ${S}/><circle cx="37" cy="31" r="1.2" fill="${INK}"/><circle cx="42" cy="31" r="1.2" fill="${INK}"/>`),
    dip: svg(`<path d="M8 30h24l-3 10H11z" fill="${CREAM}" ${S}/><path d="M9.5 30h21l-.6 2H10z" fill="${RED}"/><ellipse cx="20" cy="30" rx="12" ry="3" fill="${RED}" ${S}/><path d="M33 4l-11 25" stroke="${YOLK}" stroke-width="6" stroke-linecap="round"/><path d="M33 4l-11 25" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".5"/><path d="M38 12l-7 16" stroke="${YOLK}" stroke-width="5" stroke-linecap="round"/><path d="M38 12l-7 16" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`),
    serve: svg(`<path d="M8 32a16 16 0 0 1 32 0z" fill="currentColor" ${S}/><circle cx="24" cy="14" r="2.5" fill="${CREAM}" ${S}/><path d="M4 33h40" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M10 38h28" stroke="${STEEL}" stroke-width="3" stroke-linecap="round"/><path d="M14 24c1-4 4-6 7-7" fill="none" stroke="${CREAM}" stroke-width="2" stroke-linecap="round"/>`),
};

// 배너용 큰 일러스트(도마 + 칼 + 냄비 + 거품기 + 채소)
export const KITCHEN_HERO_ART = `<svg viewBox="0 0 220 140" width="220" height="140" aria-hidden="true" focusable="false">
    <rect x="20" y="88" width="150" height="34" rx="10" fill="${WOOD}" ${S}/>
    <circle cx="156" cy="105" r="4" fill="${INK}"/>
    <g transform="translate(40 76) rotate(-8)"><path d="M0 0h62l10 9H0z" fill="${CREAM}" ${S}/><rect x="-22" y="0" width="22" height="9" rx="3" fill="#FF6648" ${S}/></g>
    <ellipse cx="128" cy="96" rx="13" ry="7" fill="${RED}" ${S}/><path d="M128 89c0-5 3-7 6-8" fill="none" stroke="${LEAF}" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="96" cy="104" rx="7" ry="4" fill="${CREAM}" stroke="#0D9488" stroke-width="2.4"/><ellipse cx="110" cy="106" rx="7" ry="4" fill="${CREAM}" stroke="#0D9488" stroke-width="2.4"/>
    <rect x="150" y="30" width="52" height="40" rx="8" fill="#053A41" ${S}/><path d="M150 40h-8M202 40h8" ${S}/><path d="M146 30h60" ${S}/>
    <path d="M166 22c-4-4 4-7 0-11M176 22c-4-4 4-7 0-11M186 22c-4-4 4-7 0-11" fill="none" ${S}/>
    <g transform="translate(26 20) rotate(-20)"><path d="M10 0v18" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M10 18c-10 10-10 24 0 28 10-4 10-18 0-28zM10 18c-5 10-5 20 0 28 5-8 5-18 0-28z" fill="${CREAM}" ${S}/></g>
    <circle cx="96" cy="40" r="9" fill="${YOLK}" ${S}/><circle cx="112" cy="50" r="6" fill="${LEAF}" ${S}/>
</svg>`;
