// 감정·성격 영어 30개 표현 전용 미니 일러스트.
import { INK, WOOD, STEEL, CREAM, YOLK, RED, LEAF, WATER, SKIN, S, T, line, stroke, shape, rect, circle, dot, at, drop, svg } from './lesson-icon-kit.mjs?v=32';

const HAIR = '#5A3B2A';
// 얼굴: 표정만 바꿔 쓴다.
const face = (mood = '', x = 24, y = 25, scale = 1, skin = SKIN) => at(x, y, 0, `${circle(0, 0, 15, skin)}${shape('M-15 -1c-2-19 32-19 30 0-3-3-5-6-6-8-6 3-15 3-18 0-1 3-3 6-6 8z', HAIR)}${mood}`, scale);
const eyesShut = line('M-8 1c1 2 3 2 4 0M4 1c1 2 3 2 4 0');
const eyesHappy = line('M-8 2c1-3 3-3 4 0M4 2c1-3 3-3 4 0');
const eyesDot = `${dot(-6, 1, 1.7)}${dot(6, 1, 1.7)}`;
const eyesSide = `${circle(-6, 1, 3, CREAM, T)}${circle(6, 1, 3, CREAM, T)}${dot(-4.600, 1, 1.5)}${dot(7.400, 1, 1.5)}`;
const eyesWide = `${circle(-6, 1, 3.200, CREAM, T)}${circle(6, 1, 3.200, CREAM, T)}${dot(-6, 1, 1.400)}${dot(6, 1, 1.400)}`;
const eyesSad = `${line('M-9 -3l4-1.500M9 -3l-4-1.500')}${dot(-6, 1.500, 1.6)}${dot(6, 1.500, 1.6)}`;
const eyesAngry = `${line('M-9 -3l5 2M9 -3l-5 2')}${dot(-6, 2, 1.6)}${dot(6, 2, 1.6)}`;
const smile = line('M-5 7c2 4 8 4 10 0');
const grin = shape('M-6 6h12c0 7-12 7-12 0z', CREAM, T);
const frown = line('M-4 9c2-3 6-3 8 0');
const flat = line('M-4 8h8');
const wavy = line('M-6 8c2-2 3 2 5 0s3 2 5 0');
const cheeks = `<ellipse cx="-10" cy="6" rx="2.500" ry="1.700" fill="${RED}" opacity=".600"/><ellipse cx="10" cy="6" rx="2.500" ry="1.700" fill="${RED}" opacity=".600"/>`;
const heart = (x, y, s = 1, fill = RED, w = T) => at(x, y, 0, `<path d="M0 7C-6 3-8 0-7-3c1-4 5-4 7-1 2-3 6-3 7 1 1 3-1 6-7 10z" fill="${fill}" ${w}/>`, s);
const star = (x, y, s = 1, fill = YOLK) => at(x, y, 0, `<path d="M0 -6l1.800 4 4.200.500-3 3 .700 4.500L0 4l-3.700 2 .700-4.500-3-3 4.200-.500z" fill="${fill}" ${T}/>`, s);
// 작은 사람(머리 + 어깨)
const person = (x, y, fill = 'currentColor', s = 1) => at(x, y, 0, `${shape('M-9 14c0-9 4-12 9-12s9 3 9 12z', fill)}${circle(0, -4, 6, SKIN)}${shape('M-6 -5c-1-8 13-8 12 0-3-1-5-2-6-3-2 2-4 3-6 3z', HAIR, T)}`, s);
const bubble = (body, fill = CREAM) => `${shape('M4 4h22c3 0 5 2 5 5v9c0 3-2 5-5 5H15l-6 6v-6H7c-3 0-5-2-5-5V9c0-3 1-5 4-5z', fill)}${body}`;

export const EMOTION_ICONS = {
    // ---------- 1. 미묘한 기분·속마음 ----------
    relieved: svg(`${face(`${eyesShut}${cheeks}<ellipse cx="3" cy="8" rx="2.600" ry="2" fill="${INK}"/>`, 19, 28)}${shape('M31 35c3-4 7-3 7 0 4-1 7 2 5 5-1 3-5 4-8 3-5 1-8-4-4-8z', CREAM, T)}${circle(38, 11, 8, LEAF)}${stroke('M34 11l3 3 5-6', CREAM, 2.600)}`),
    overwhelmed: svg(`${[0, 1, 2, 3].map((i) => rect(7 + (i % 2) * 4, 17 - i * 5, 30, 5, 1, i % 2 ? CREAM : 'currentColor', T)).join('')}${face(`${eyesWide}${wavy}`, 24, 34, 0.900)}${drop(43, 25)}${drop(5, 27)}${stroke('M3 42l4-3M45 42l-4-3', RED, 2.300)}`),
    resentful: svg(`${face(`${eyesAngry}${frown}`, 19, 29)}${at(0, 0, 0, drop(13, 31))}${heart(37, 13, 1.250, RED, S)}${stroke('M37 8l-3 4 5 2-3 6', CREAM, 2.200)}`),
    guilty: svg(`${face(`${eyesSad}${cheeks}${wavy}`, 18, 20)}${shape('M28 46l-1-9 4 2 3-4 3 4 5-3-1 10z', 'currentColor')}${shape('M34 31l4-6 4 3-2 5z', 'currentColor', T)}${stroke('M28 30l-2-2M44 30l2-3', RED, 2.200)}${drop(37, 5)}`),
    content: svg(`${face(`${eyesHappy}${cheeks}${smile}`, 20, 20)}${shape('M25 32h15v9c0 3-2 5-5 5h-5c-3 0-5-2-5-5z')}${line('M40 35c6-1 6 7 0 6')}${stroke('M30 28c-2-2 2-3 0-5M36 28c-2-2 2-3 0-5', 'currentColor', 2)}${heart(32, 39, 0.500, CREAM, '')}`),
    uneasy: svg(`${face(`${eyesSide}${wavy}`, 18, 31)}${shape('M28 3h13c3 0 5 2 5 5v6c0 3-2 5-5 5h-5l-4 4v-4h-4c-3 0-5-2-5-5V8c0-3 2-5 5-5z', CREAM)}${stroke('M29 13c-2-6 7-7 5-2-1 4-5 1-1-1 5-3 8 4 3 4-3 0-2-4 4-5', 'currentColor', 2)}`),

    // ---------- 2. 사람의 성품·태도 ----------
    thoughtful: svg(`${person(16, 32, 'currentColor', 0.950)}${person(34, 35, YOLK, 0.780)}${line('M25 8v25')}${shape('M3 20C5 2 43 2 45 20c-4-3-7-3-10 0-4-3-7-3-10 0-4-3-7-3-11 0-4-3-7-3-11 0z', RED)}${stroke('M5 27l-1 4M44 26l-1 4M42 33l-1 4', WATER, 2.300)}`),
    genuine: svg(`${circle(24, 9, 7, SKIN)}${shape('M17 8c-1-9 15-9 14 0-3-1-5-2-7-3-2 2-4 3-7 3z', HAIR, T)}${line('M21.500 11c1 2 4 2 5 0', T)}${shape('M6 45c0-18 7-27 18-27s18 9 18 27z')}${heart(24, 31, 1.300, YOLK, S)}${stroke('M11 27l-4-3M37 27l4-3M24 20v-1', YOLK, 2.500)}`),
    stubborn: svg(`${face(`${eyesAngry}${flat}`, 24, 17)}${shape('M5 46c0-10 6-14 19-14s19 4 19 14z')}${shape('M9 39c8-5 18-4 29 2l-2 5c-9-5-18-6-25-3z', SKIN)}${shape('M39 38c-8-4-16-3-26 2l2 5c8-4 15-4 22-2z', SKIN)}${stroke('M4 10l3 3M44 10l-3 3M2 18h4M46 18h-4', RED, 2.300)}`),
    reliable: svg(`${shape('M24 2l18 6v13c0 12-7 20-18 25C13 41 6 33 6 21V8z')}${shape('M24 8l12 4v10c0 8-5 13-12 17-7-4-12-9-12-17V12z', CREAM, T)}${stroke('M17 23l5 6 10-12', LEAF, 4.500)}`),
    humble: svg(`${circle(13, 23, 6.500, SKIN)}${shape('M8 19c2-6 12-5 12 2-3 0-5 1-6 3-3-1-5-2-6-5z', HAIR, T)}${shape('M17 18c6-6 17-5 18 4l-1 23h-5l-2-15-9-3z')}${shape('M19 26l3 13-3 2-5-12z', SKIN, T)}${line('M4 46h36')}${at(41, 13, 0, `${shape('M-5 -9H5v6c0 7-10 7-10 0z', YOLK, T)}${line('M0 2v5M-4 8h8M-5 -7c-4 0-3 5 0 5M5 -7c4 0 3 5 0 5', T)}`, 0.800)}`),
    picky: svg(`${face(`${line('M-9 -2h5M4 -4c2-1 4 0 5 1')}${eyesSide}${frown}`, 18, 24)}${line('M40 46V26M36 18v6c0 4 8 4 8 0v-6M40 18v7')}${shape('M34 14c-4-2-2-7 2-6 1-5 8-5 9 0 4 0 4 6 0 6l-2 1v4h-6v-4z', LEAF)}${stroke('M27 39l7 7M34 39l-7 7', RED, 2.600)}`),

    // ---------- 3. 관계·사회생활 온도 ----------
    awkward: svg(`${face(`${dot(-4, 1, 1.800)}${dot(3, 1, 1.800)}${line('M-4 8h7')}`, 12, 32, 0.700)}${face(`${dot(-3, 1, 1.800)}${dot(4, 1, 1.800)}${wavy}`, 36, 32, 0.700, '#E9B77F')}${shape('M13 3h22c3 0 4 2 4 4v4c0 3-2 4-4 4h-8l-3 4-3-4h-8c-3 0-4-2-4-4V7c0-3 2-4 4-4z', CREAM)}${[17, 24, 31].map((x) => dot(x, 9, 2, 'currentColor')).join('')}${drop(24, 24)}`),
    distant: svg(`${person(9, 25, 'currentColor', 0.800)}${person(39, 25, STEEL, 0.800)}<path d="M19 22h11" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round"/>${stroke('M2 42h44M6 39l-4 3 4 3M42 39l4 3-4 3', 'currentColor', 2.500)}${heart(24.500, 11, 0.700, CREAM)}${stroke('M20 16l9-10', RED, 2)}`),
    welcoming: svg(`${rect(9, 3, 25, 38, 1, '#FFE9A8')}${shape('M34 3l10 5v36l-10-3z')}${dot(37.500, 25, 1.500, CREAM)}${shape('M15 41V29c0-5 4-7 7-7s7 2 7 7v12z', RED)}${circle(22, 15, 6, SKIN)}${shape('M16 14c-1-8 13-8 12 0-3-1-5-2-6-3-2 2-4 3-6 3z', HAIR, T)}${line('M20 17c1 2 3 2 4 0', T)}${stroke('M16 29l-11-8M28 29l3-2', INK, 5)}${stroke('M16 29l-11-8M28 29l3-2', SKIN, 2.600)}${rect(4, 41, 32, 5, 2, WOOD)}`),
    supportive: svg(`${face(`${eyesHappy}${grin}${cheeks}`, 24, 29, 0.850)}${stroke('M15 43L9 21M33 43l6-22', INK, 5.500)}${stroke('M15 43L9 21M33 43l6-22', SKIN, 3)}${[[10, 13], [38, 13]].map(([x, y]) => `${Array.from({ length: 8 }, (_, i) => at(x, y, i * 45, shape('M-2.500 0L0 -9.500 2.500 0z', i % 2 ? YOLK : 'currentColor', T))).join('')}${dot(x, y, 2.500, CREAM)}`).join('')}${heart(24, 8, 0.700)}`),
    pushy: svg(`${person(37, 25, STEEL, 0.900)}${at(8, 22, 0, `${shape('M-6 -5h11v13H-6z')}`)}${shape('M11 16h9c2 0 2 4 0 4h-3 6c3 0 3 4 0 4h1c3 0 2 4 0 4h-2c2 0 1 4-1 4h-8l-4-3z', SKIN)}${stroke('M2 41h22M18 36l7 5-7 5', RED, 3.200)}${stroke('M27 14l2 3M26 24h3M29 10l1 2', 'currentColor', 2.300)}${drop(46, 9)}`),
    tactful: svg(`${face(`${dot(-6, 1, 1.800)}${line('M3 1c2 2 4 2 5 0')}${smile}${cheeks}`, 20, 24)}${shape('M20 46l-1-9 1-7c0-3 4-3 4 0v5l7 3c3 1 3 3 3 5v3z', SKIN)}${star(40, 10, 1)}${star(43, 24, 0.550, CREAM)}${heart(36, 24, 0.450)}`),

    // ---------- 4. 일·상황에 대한 평가 ----------
    hectic: svg(`${circle(27, 20, 15)}${circle(27, 20, 10.500, CREAM, T)}${line('M27 13v7l5 4')}${line('M21 34l-5 6h-5M32 34l5 5 1 6')}${stroke('M7 11H2M8 18H1M9 25H3', RED, 2.600)}${line('M22 6l-3-3M33 6l3-3')}`),
    rewarding: svg(`${shape('M14 2h8l5 14h-9zM34 2h-8l-5 14h9z', RED)}${circle(24, 29, 14, YOLK)}${circle(24, 29, 9.500, CREAM, T)}${heart(24, 28, 0.850, 'currentColor')}${stroke('M4 22l3 2M44 22l-3 2M3 36l4-1M45 36l-4-1', 'currentColor', 2.400)}`),
    tedious: svg(`${[0, 1, 2, 3, 4].map((i) => rect(6 + (i % 2) * 2, 40 - i * 4, 34, 4, 1, i % 2 ? 'currentColor' : CREAM, T)).join('')}${shape('M6 24c0-4 4-4 8-4h22c4 0 6-3 6-7V9c0-3 4-3 4 0v5c0 7-5 10-11 10z', '#D9C9A4')}${circle(22, 15, 8.500, WOOD)}${line('M22 15c0-3 4-2 4 1s-5 5-7 1 1-8 5-7', T)}${line('M43 8l-1-4M45 8l1-4', T)}`),
    promising: svg(`${circle(34, 14, 7, YOLK)}${stroke('M34 2v2M45 14h2M42 6l2-2M26 6l-2-2', YOLK, 2.400)}${shape('M4 46c0-8 8-10 20-10s20 2 20 10z', WOOD)}${line('M22 37V19')}${shape('M22 24C10 25 7 18 6 11c9-1 15 3 16 13z', LEAF)}${shape('M22 30c1-8 7-10 14-9 0 7-5 11-14 9z', 'currentColor')}`),
    tricky: svg(`${shape('M4 13h11c-4-9 11-9 7 0h10v11c9-4 9 11 0 7v12H21c4-8-11-8-7 0H4V31c8 4 8-11 0-7z')}${stroke('M13 24c0-7 10-6 9 0-1 3-4 3-4 6', CREAM, 2.800)}${dot(18, 35, 1.900, CREAM)}${at(40, 10, 20, `${line('M0 -6v7M0 5v0', `stroke="${RED}" stroke-width="3.200" stroke-linecap="round"`)}`)}`),
    worthwhile: svg(`${circle(39, 10, 5, YOLK, T)}${shape('M1 45L21 12l9 14 4-5 13 24z')}${shape('M21 12l-6 10 4 3 3-3 4 2 1-2z', CREAM, T)}${line('M21 12V2')}${shape('M21 2h10l-3 3 3 3H21z', RED)}<path d="M8 43c9 0 8-7 15-8s4-6 1-7" fill="none" stroke="${CREAM}" stroke-width="2.200" stroke-dasharray="3 3.500" stroke-linecap="round"/>`),

    // ---------- 5. 피로·컨디션·정신 상태 ----------
    exhausted: svg(`${rect(2, 36, 44, 5, 2, WOOD)}${line('M7 41v5M41 41v5')}${shape('M9 36c0-9 8-12 16-10l17 3c5 1 5 7 0 7z')}${at(15, 27, -24, `${circle(0, 0, 9, SKIN)}${shape('M-9 0c-2-12 20-12 18 0-5-2-7-3-9-5-2 2-5 4-9 5z', HAIR, T)}${line('M-6 3c1 1.500 2.500 1.500 3 0M3 3c.500 1.500 2 1.500 3 0M-2 7h4', T)}`)}${stroke('M31 5h7l-7 8h7M42 14h4l-4 5h4', INK, 2.200)}`),
    'burnt out': svg(`${at(19, 26, 24, `${rect(-3, -8, 6, 29, 1, WOOD)}${shape('M-3 -3h6v-5l-1-4h-4l-1 4z', '#6B4A33', T)}${shape('M0 -20c-5 0-6 10 0 10s5-10 0-10z', INK)}`)}${stroke('M29 5c-4-3 3-4 8-2s7 6 3 8-9 0-6-2', STEEL, 3)}${stroke('M35 20c4 1 6 4 3 6', STEEL, 2.600)}${dot(31, 35, 1.600, 'currentColor')}${dot(37, 39, 2, 'currentColor')}${dot(29, 43, 1.300, RED)}${stroke('M20 9l-3-3M15 14l-4-1', RED, 2.200)}`),
    restless: svg(`${shape('M40 2c-5 4-2 11 5 10-3 5-12 4-12-3 0-4 3-7 7-7z', YOLK, T)}${rect(2, 14, 4, 30, 1.500, WOOD)}${rect(2, 36, 44, 6, 2, WOOD)}${rect(6, 24, 17, 12, 4, CREAM)}${face(`${eyesWide}${wavy}`, 16, 22, 0.680)}${shape('M23 36c-1-8 2-13 6-11 3 2 3-5 7-3s3 4 6 3 4 3 4 11z')}${stroke('M27 15c2-2 3 1 5-1M30 19c2-2 3 1 5-1', RED, 2.200)}`),
    distracted: svg(`${face(`${eyesSide}<ellipse cx="3" cy="8" rx="2" ry="1.600" fill="${INK}"/>`, 16, 26)}${rect(31, 18, 13, 24, 3)}${rect(33.500, 22, 8, 14, 1, CREAM, T)}${circle(42.500, 17.500, 4, RED, T)}${shape('M24 4h10c2 0 3 1 3 3v3c0 2-1 3-3 3h-6l-3 3v-3c-2 0-3-1-3-3V7c0-2 1-3 2-3z', YOLK, T)}${stroke('M35.500 26h4M35.500 30h3', 'currentColor', 1.800)}${dot(27, 8.500, 1.100)}${dot(31, 8.500, 1.100)}`),
    refreshed: svg(`${face(`${eyesHappy}${grin}${cheeks}`, 24, 22)}${shape('M2 40c4-6 7 2 11-2s7 2 11-1 7 4 11 0 7-1 11 3v6H2z', WATER)}${star(6, 11, 0.850, CREAM)}${star(42, 9, 1.050, 'currentColor')}${star(44, 25, 0.550, YOLK)}${drop(4, 25)}`),
    composed: svg(`<circle cx="24" cy="25" r="21" fill="currentColor" opacity=".220"/>${shape('M14 40c-1-10 2-18 10-18s11 8 10 18z')}${shape('M6 43c0-5 9-6 18-3 9-3 18-2 18 3s-12 4-18 1c-6 3-18 4-18-1z', 'currentColor')}${stroke('M16 28l-7 9M32 28l7 9', INK, 5)}${stroke('M16 28l-7 9M32 28l7 9', SKIN, 2.600)}${circle(24, 14, 8, SKIN)}${shape('M16 13c-1-11 17-11 16 0-4-1-6-2-8-4-2 2-4 3-8 4z', HAIR, T)}${line('M19.500 15c1 1.500 2.500 1.500 3 0M25.500 15c.500 1.500 2 1.500 3 0M22.500 19h3', T)}`),
};

// 배너용: 여러 표정의 얼굴과 말풍선, 하트
export const EMOTION_HERO_ART = `<svg viewBox="0 0 220 140" width="220" height="140" aria-hidden="true" focusable="false">
    <rect x="12" y="118" width="196" height="12" rx="6" fill="${WOOD}" ${S}/>
    <path d="M20 118c0-24 14-36 36-36s36 12 36 36z" fill="#0D9488" ${S}/><path d="M128 118c0-24 14-36 36-36s36 12 36 36z" fill="#FF6648" ${S}/>
    ${face(`${eyesHappy}${smile}${cheeks}`, 56, 62, 1.750)}${face(`${eyesShut}${grin}${cheeks}`, 164, 62, 1.750)}
    <path d="M94 12h32c6 0 10 4 10 10v12c0 6-4 10-10 10h-10l-6 8-6-8H94c-6 0-10-4-10-10V22c0-6 4-10 10-10z" fill="${CREAM}" ${S}/>
    ${heart(110, 27, 1.500, RED, S)}
    <path d="M101 98h16v12c0 4-3 8-8 8s-8-4-8-8z" fill="${YOLK}" ${S}/><path d="M117 101c8-1 8 10 0 9M105 92c-3-3 3-4 0-8M112 92c-3-3 3-4 0-8" fill="none" ${S}/>
    ${star(20, 28, 1.300)}${star(204, 26, 1, LEAF)}
</svg>`;
