// 말맛·뉘앙스 부사 24개 표현 전용 미니 일러스트.
import { INK, WOOD, STEEL, CREAM, YOLK, RED, LEAF, WATER, SKIN, S, T, line, stroke, shape, rect, circle, dot, at, drop, svg } from './lesson-icon-kit.mjs?v=34';

const HAIR = '#5A3B2A';
const face = (mood = '', x = 24, y = 25, scale = 1) => at(x, y, 0, `${circle(0, 0, 15, SKIN)}${shape('M-15 -1c-2-19 32-19 30 0-3-3-5-6-6-8-6 3-15 3-18 0-1 3-3 6-6 8z', HAIR)}${mood}`, scale);
const heart = (x, y, s = 1, fill = RED, w = T) => at(x, y, 0, `<path d="M0 7C-6 3-8 0-7-3c1-4 5-4 7-1 2-3 6-3 7 1 1 3-1 6-7 10z" fill="${fill}" ${w}/>`, s);
const star = (x, y, s = 1, fill = YOLK) => at(x, y, 0, `<path d="M0 -6l1.800 4 4.200.500-3 3 .700 4.500L0 4l-3.700 2 .700-4.500-3-3 4.200-.500z" fill="${fill}" ${T}/>`, s);
const ear = (x, y, s = 1) => at(x, y, 0, `${shape('M-8 14c-3-5-5-9-5-15 0-9 6-14 13-14s13 5 13 13c0 6-4 8-6 12s-2 9-8 9c-4 0-6-2-7-5z', SKIN)}${line('M-7 1c-1-10 14-12 14-3 0 5-6 4-6 9M-3 2c0-4 4-5 5-3')}`, s);
const calendar = (body) => `${rect(4, 8, 40, 36, 4, CREAM)}${shape('M4 17v-5c0-2 2-4 4-4h32c2 0 4 2 4 4v5z')}${line('M14 4v8M34 4v8')}${body}`;
const gauge = (angle) => `${shape('M3 36a21 21 0 0 1 42 0z', CREAM)}<path d="M9 36a15 15 0 0 1 15-15" fill="none" stroke="currentColor" stroke-width="5"/><path d="M24 21a15 15 0 0 1 15 15" fill="none" stroke="${STEEL}" stroke-width="5"/>${at(24, 35, angle, stroke('M0 0v-15', RED, 3.200))}${circle(24, 35, 3.500, INK, '')}`;
const sprout = (x, h) => `${line(`M${x} 41v-${h}`)}${shape(`M${x} ${43 - h}c-6 0-7-4-7-7 5 0 7 2 7 7z`, LEAF, T)}${shape(`M${x} ${43 - h}c6 0 7-4 7-7-5 0-7 2-7 7z`, 'currentColor', T)}`;

export const ADVERB_ICONS = {
    // ---------- 1. 솔직함·본심 꺼내기 ----------
    honestly: svg(`${face(`${dot(-6, 1, 1.700)}${dot(6, 1, 1.700)}${shape('M-5 6H5c0 6-10 6-10 0z', CREAM, T)}`, 17, 30)}${shape('M25 2h16c3 0 5 2 5 5v9c0 3-2 5-5 5h-6l-5 5v-5h-5c-3 0-5-2-5-5V7c0-3 2-5 5-5z')}${heart(33, 11, 0.950, CREAM)}`),
    frankly: svg(`${at(15, 24, -14, `${rect(-9, -14, 18, 28, 3, CREAM)}${heart(0, -1, 0.950)}`)}${at(32, 23, 12, `${rect(-9, -14, 18, 28, 3)}${at(0, 0, 0, shape('M0 -8l6 8-6 8-6-8z', CREAM, T))}`)}${shape('M2 42h44v4H2z', WOOD)}${stroke('M23 3v4M15 4l1 3M31 3l-1 4', RED, 2.400)}`),
    apparently: svg(`${ear(15, 26, 1.050)}${shape('M33 6h9c3 0 4 2 4 4v7c0 3-2 4-4 4h-6l-4 4v-4c-3 0-4-2-4-4v-7c0-3 2-4 5-4z', CREAM)}${[33, 37, 41].map((x) => dot(x, 13.500, 1.600, 'currentColor')).join('')}${stroke('M32 31c3 2 3 6 0 9M37 29c5 4 5 10 0 14', 'currentColor', 2.600)}`),
    technically: svg(`${shape('M4 6h24c3 0 4 2 4 4v32H8c-3 0-4-2-4-4z')}${shape('M8 34h24v8H8c-5 0-5-8 0-8z', CREAM)}${line('M11 12h13M11 18h9M11 24h6', `stroke="${CREAM}" stroke-width="2.400" stroke-linecap="round"`)}${stroke('M36 35l7 8', INK, 5)}${circle(31, 27, 10, '#E3F3FB')}${stroke('M26 27l4 4 6-8', LEAF, 3)}`),
    basically: svg(`${shape('M4 5h40L30 24v13l-12 7V24z')}${shape('M4 5h40l-4 6H8z', CREAM)}${[[13, -0], [24, -1], [35, 0]].map(([x], i) => circle(x, 4, 3.500, [RED, YOLK, LEAF][i], T)).join('')}${stroke('M36 38h8M36 43h5', INK, 2.200)}${star(24, 30, 0.600)}`),
    personally: svg(`${shape('M3 46c0-12 5-17 14-17s14 5 14 17z')}${circle(17, 17, 10, SKIN)}${shape('M7 16c-2-15 22-15 20 0-4-2-7-3-9-6-3 4-6 5-11 6z', HAIR)}${line('M13 21c2 3 6 3 8 0')}${dot(13, 17, 1.300)}${dot(21, 17, 1.300)}${circle(39, 12, 6.500, '#4E93D2')}${circle(39, 31, 6.500, STEEL)}${stroke('M35.500 12l2.500 3 5-6', CREAM, 2.400)}${stroke('M39 1v1M47 12h1M31 12h-1', '#4E93D2', 2.200)}${heart(17, 38, 0.700, CREAM)}`),

    // ---------- 2. 완곡함·부드러운 거절 ----------
    barely: svg(`${rect(2, 8, 28, 29, 4)}${rect(6, 13, 8, 9, 1.500, '#DDF1FA', T)}${rect(18, 13, 8, 20, 1.500, CREAM, T)}${line('M22 13v20', T)}${circle(8, 38, 4, INK, '')}${circle(24, 38, 4, INK, '')}${circle(39, 14, 5, SKIN)}${line('M39 19l-2 11 6 5M37 30l-6 6M38 22l-10 1M39 22l6 4', `stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`)}${stroke('M44 6h3M45 42h2', RED, 2.300)}${drop(32, 5)}`),
    hardly: svg(`${ear(17, 25, 1.100)}<path d="M33 18c3 4 3 10 0 14" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/><path d="M39 14c5 6 5 16 0 22" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-dasharray="1 5"/>${stroke('M5 43L43 6', CREAM, 6)}${stroke('M5 43L43 6', RED, 3.400)}`),
    slightly: svg(`${shape('M4 20L22 3h20c2 0 3 1 3 3v19L27 43c-2 2-4 2-5 0L4 25c-2-2-2-3 0-5z', CREAM)}${circle(37, 11, 3, 'currentColor', T)}${stroke('M16 28l7-7M23 27v-6h-6', RED, 3)}${stroke('M25 33l6-6', 'currentColor', 2.500)}`),
    somewhat: svg(`${gauge(-8)}${stroke('M6 42h36', INK, 2.200)}${stroke('M24 4v7M11 9l3 5M37 9l-3 5', 'currentColor', 2.300)}`),
    mostly: svg(`${circle(23, 25, 19)}${shape('M23 25V6a19 19 0 0 1 17 11z', CREAM)}${at(5, -4, 0, shape('M23 25V6a19 19 0 0 1 17 11z', YOLK))}${line('M14 27c2 4 9 5 14 2', `stroke="${CREAM}" stroke-width="2.400" stroke-linecap="round"`)}${dot(15, 21, 1.700, CREAM)}${dot(24, 31, 0, CREAM)}`),
    occasionally: svg(calendar(`${[24, 31, 38].flatMap((y) => [11, 17.500, 24, 30.500, 37].map((x) => dot(x, y, 1.500, '#9FB0AE'))).join('')}${star(17.500, 24, 0.850, RED)}${star(37, 37, 0.850, RED)}`)),

    // ---------- 3. 강조·확신·놀라움 ----------
    definitely: svg(`${Array.from({ length: 12 }, (_, i) => at(24, 24, i * 30, shape('M-6 -17L0 -23 6 -17z', 'currentColor', T))).join('')}${circle(24, 24, 18)}${circle(24, 24, 13, CREAM, T)}${stroke('M17 24l5 6 10-12', LEAF, 4.800)}`),
    literally: svg(`${shape('M7 4h34c3 0 5 2 5 5v20c0 3-2 5-5 5H25L14 44V34H7c-3 0-5-2-5-5V9c0-3 2-5 5-5z')}${[9, 26].map((x) => shape(`M${x} 19c0-6 3-9 7-9v4c-2 0-3 1-3 3h3v8h-7z`, CREAM, T)).join('')}${stroke('M39 41h6M39 45h4', RED, 2.400)}`),
    desperately: svg(`${face(`${line('M-9 -3l4-1.500M9 -3l-4-1.500')}${dot(-6, 1.500, 1.700)}${dot(6, 1.500, 1.700)}${line('M-3 8c2-2 4-2 6 0')}`, 24, 17)}${shape('M4 46c1-10 7-13 14-12h12c7-1 13 2 14 12z')}${shape('M23 45V29c0-3-4-3-5 0l-3 9c-1 4 2 7 8 7zM25 45V29c0-3 4-3 5 0l3 9c1 4-2 7-8 7z', SKIN)}${drop(43, 9)}${drop(5, 11)}${stroke('M11 31l-4-2M37 31l4-2', RED, 2.400)}`),
    genuinely: svg(`${shape('M2 31c4-2 6 1 9 4l9 2v9H13C7 44 3 39 2 31zM46 31c-4-2-6 1-9 4l-9 2v9h7c6-2 10-7 11-15z', SKIN)}${heart(24, 18, 1.900, RED, S)}${stroke('M18 14c1-2 2-2 3-2', CREAM, 2.400)}${stroke('M6 14l-3-2M42 14l3-2M8 22H4M40 22h4', 'currentColor', 2.400)}`),
    remarkably: svg(`${at(25, 21, 38, `${shape('M-7 12l-7 7v-10l7-7zM7 12l7 7v-10l-7-7z', RED)}${shape('M0 -21c8 6 10 17 7 33H-7c-3-16-1-27 7-33z')}${circle(0, -4, 4, '#DDF1FA')}${shape('M-4 13c0 6 2 8 4 11 2-3 4-5 4-11z', YOLK)}`)}${star(8, 10, 0.900)}${star(41, 39, 0.700, CREAM)}${dot(14, 4, 1.400, 'currentColor')}${dot(44, 28, 1.400, 'currentColor')}`),
    utterly: svg(`${shape('M24 2l5 10 11-5-4 11 11 4-10 6 5 11-12-3-4 11-6-10-11 6 3-12L1 27l10-6-5-11 12 4z', RED)}${shape('M24 12l3 7 8-2-3 7 6 4-8 2 1 7-7-4-6 5-1-8-8-1 6-5-4-7 8 2z', YOLK, T)}${stroke('M19 20l10 10M29 20L19 30', INK, 3.600)}`),

    // ---------- 4. 시간·흐름·반전 ----------
    eventually: svg(`${line('M8 44c0-9 28-5 28-14S12 25 12 16s12-7 21-7', `stroke="${INK}" stroke-width="8" stroke-linecap="round"`)}<path d="M8 44c0-9 28-5 28-14S12 25 12 16s12-7 21-7" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M8 44c0-9 28-5 28-14S12 25 12 16s12-7 21-7" fill="none" stroke="${CREAM}" stroke-width="1.500" stroke-dasharray="3 4"/>${line('M37 14V1')}${shape('M37 1h10l-3 3.500 3 3.500H37z', RED)}${circle(8, 43, 3, YOLK, T)}`),
    gradually: svg(`${shape('M2 41h44v5H2z', WOOD)}${sprout(9, 9)}${sprout(23, 18)}${sprout(38, 29)}${line('M23 33h0M38 26c-5 0-6-3-6-6 4 0 6 2 6 6z', T)}${stroke('M3 22l12-12M15 16v-6H9', RED, 2.500)}`),
    meanwhile: svg(`<path d="M24 2v44" stroke="${INK}" stroke-width="2" stroke-dasharray="3 4" stroke-linecap="round"/>${circle(11.500, 22, 9.500, CREAM)}${line('M11.500 16v6l4 2')}${line('M5 11L3 9M18 11l2-2')}${shape('M29 22h16v9c0 3-2 5-5 5h-6c-3 0-5-2-5-5z')}${line('M27 22h20M34 18h6')}${stroke('M34 14c-2-2 2-3 0-6M40 14c-2-2 2-3 0-6', 'currentColor', 2.200)}${stroke('M8 41h31M34 37l6 4-6 4M13 37l-6 4 6 4', RED, 2.600)}`),
    suddenly: svg(`${line('M24 30l-6-3 12-4-12-4 10-4', S)}${circle(25, 9, 7, YOLK)}${dot(22.500, 8, 1.200)}${dot(27.500, 8, 1.200)}${line('M22.500 11.500c1 1.500 4 1.500 5 0', T)}${rect(9, 29, 30, 17, 2)}${shape('M9 29L3 20l3-2 8 11zM39 29l6-9-3-2-8 11z', 'currentColor', S)}${stroke('M24 34v5M24 43v0', CREAM, 3)}${stroke('M9 8l4 3M41 8l-4 3M12 2l2 4M37 2l-2 4', RED, 2.500)}`),
    frequently: svg(`${rect(3, 20, 42, 25, 3, CREAM)}${[[10, 28], [19, 28], [28, 28], [37, 28], [10, 38], [19, 38], [28, 38]].map(([x, y]) => `${circle(x, y, 3.800, 'currentColor', T)}${stroke(`M${x - 1.600} ${y}l1.300 1.500 2.200-3`, CREAM, 1.400)}`).join('')}<circle cx="37" cy="38" r="3.800" fill="none" stroke="${INK}" stroke-width="1.300" stroke-dasharray="2 2"/>${shape('M15 5h16v7c0 4-3 6-6 6h-4c-3 0-6-2-6-6z', RED)}${line('M31 7c6-1 6 7 0 6')}${stroke('M8 12c-3-2-3-6 1-8', INK, 2)}`),
    lately: svg(calendar(`${[24, 31].flatMap((y) => [11, 17.500, 24, 30.500, 37].map((x) => dot(x, y, 1.500, '#9FB0AE'))).join('')}${rect(20, 27, 21, 13, 4, '#FFE9A8', T)}${[25, 30.500, 36].map((x) => dot(x, 33.500, 2.200, RED)).join('')}${stroke('M8 37h7M12.500 34l3 3-3 3', 'currentColor', 2.200)}`)),
};

// 배너용: 커피 두 잔과 오가는 말풍선
export const ADVERB_HERO_ART = `<svg viewBox="0 0 220 140" width="220" height="140" aria-hidden="true" focusable="false">
    <rect x="12" y="118" width="196" height="12" rx="6" fill="${WOOD}" ${S}/>
    <path d="M30 12h66c7 0 12 5 12 12v22c0 7-5 12-12 12H62L46 72V58H30c-7 0-12-5-12-12V24c0-7 5-12 12-12z" fill="#0D9488" ${S}/>
    <path d="M36 28h48M36 42h30" stroke="${CREAM}" stroke-width="5" stroke-linecap="round"/>
    <path d="M132 26h58c7 0 12 5 12 12v20c0 7-5 12-12 12h-10v13l-15-13h-33c-7 0-12-5-12-12V38c0-7 5-12 12-12z" fill="#FF6648" ${S}/>
    ${heart(161, 46, 1.600, CREAM, S)}
    <path d="M44 88h42v15c0 9-6 15-15 15H59c-9 0-15-6-15-15z" fill="${CREAM}" ${S}/><path d="M86 92c14-2 14 18 0 16" fill="none" ${S}/><path d="M44 96h42" stroke="#0D9488" stroke-width="4"/>
    <path d="M134 92h38v13c0 8-6 13-13 13h-12c-7 0-13-5-13-13z" fill="${YOLK}" ${S}/><path d="M134 96c-13-2-13 16 0 14" fill="none" ${S}/>
    <path d="M58 82c-4-4 4-5 0-9M70 82c-4-4 4-5 0-9M146 86c-3-3 3-4 0-7M157 86c-3-3 3-4 0-7" fill="none" stroke="${INK}" stroke-width="2.500" stroke-linecap="round"/>
    ${star(112, 92, 1.300)}${star(206, 96, 0.900, LEAF)}
</svg>`;
