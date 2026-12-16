// 증상·병원 영어 30개 표현 전용 미니 일러스트.
import { INK, WOOD, STEEL, CREAM, YOLK, RED, LEAF, WATER, SKIN, S, T, line, stroke, shape, rect, circle, dot, at, drop, svg } from './lesson-icon-kit.mjs?v=34';

const HAIR = '#5A3B2A';
// 얼굴: 머리색·피부·표정을 조합해 쓴다.
const face = (mood = '', skin = SKIN, x = 24, y = 25) => at(x, y, 0, `${circle(0, 0, 15, skin)}${shape('M-15 -1c-2-19 32-19 30 0-3-3-5-6-6-8-6 3-15 3-18 0-1 3-3 6-6 8z', HAIR)}${mood}`);
const eyesSad = `${line('M-8 1l4 1M8 1l-4 1', S)}`;
const eyesShut = `${line('M-8 1c1 2 3 2 4 0M4 1c1 2 3 2 4 0', S)}`;
const eyesDot = `${dot(-6, 1, 1.700)}${dot(6, 1, 1.700)}`;
const frown = line('M-4 9c2-3 6-3 8 0', S);
const cheeks = `<ellipse cx="-9" cy="6" rx="2.600" ry="1.800" fill="${RED}" opacity=".700"/><ellipse cx="9" cy="6" rx="2.600" ry="1.800" fill="${RED}" opacity=".700"/>`;
const bolt = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M3 0l-6 8h4l-2 7 7-9H2z" fill="${RED}" ${T}/>`;
// 상체(몸통)와 뒷모습
const torso = `${circle(24, 8, 6, SKIN)}${shape('M8 44V26c0-7 5-10 11-10h10c6 0 11 3 11 10v18z')}${line('M15 44V29M33 44V29', S)}`;
const arm = (fill = SKIN) => `${shape('M3 17h23c8 0 12 2 16 5 4 2 3 5 0 5l-9-1c3 3 1 7-3 7H3z', fill)}${shape('M3 14h9v22H3z')}`;
const hand = shape('M15 45V31l-7-8c-2-3 2-6 4-3l5 5V8c0-4 5-4 5 0v11V5c0-4 5-4 5 0v14V8c0-4 5-4 5 0v13-7c0-4 5-4 5 0v17c0 5-3 8-4 10v4z', SKIN);
const foot = shape('M13 4h14v21c0 3 3 4 8 6 6 2 8 4 8 10H17c-4 0-6-3-5-8 1-4 1-6 1-9z', SKIN);
const syringe = `${shape('M-13 -5h22v10h-22z', CREAM)}${shape('M-13 -5h12v10h-12z', WATER, T)}${stroke('M9 0h7', INK, 2)}${stroke('M-13 0h-7M-20 -5v10M-13 -8v16', INK, 2.6)}`;
const stomach = shape('M18 4v9c0 4-12 5-12 17 0 9 8 14 18 14 12 0 19-9 18-20-1-9-9-13-14-8-2 2-3 1-3-2V4z');

export const MEDICAL_ICONS = {
    // ---------- 1. 열·감기·컨디션 ----------
    fever: svg(`${face(`${eyesSad}${cheeks}${frown}`, '#F9A58F', 20, 27)}${at(37, 22, 24, `${rect(-3, -17, 6, 25, 3, CREAM)}${stroke('M0 -10v16', RED, 2.6)}${circle(0, 9, 5, RED)}`)}${stroke('M6 9c-2-2 2-3 0-6M13 8c-2-2 2-3 0-6', RED, 2.2)}`),
    chills: svg(`${face(`${eyesSad}${line('M-5 8l2-2 2 2 2-2 2 2 2-2', S)}`, '#BFDDEE', 24, 20)}${shape('M6 46c0-12 7-15 18-15s18 3 18 15z')}${line('M24 33l-4 13M15 34l2 5', T)}${stroke('M3 14c3 2-2 4 1 7M45 14c-3 2 2 4-1 7M2 29c3 2-2 4 1 7M46 29c-3 2 2 4-1 7', '#3E9BD0', 2.4)}`),
    cough: svg(`${face(`${line('M-8 0l4 2M4 2l4-2', S)}<ellipse cx="6" cy="8" rx="4" ry="3.500" fill="${INK}"/>`, SKIN, 18, 24)}${stroke('M34 28h3M35 34l3 2M35 22l3-2', RED, 2.4)}${circle(42, 28, 2.500, 'currentColor', T)}${circle(43, 37, 2, 'currentColor', T)}${circle(43, 19, 2, 'currentColor', T)}`),
    'sore throat': svg(`${shape('M10 46c0-6 5-8 9-9V24h12v13c5 1 10 3 10 9z', SKIN)}${shape('M9 4c14-4 27 1 28 12l3 6-4 1c1 6-3 8-9 7H17C9 26 6 14 9 4z', SKIN)}${shape('M7 18C2 4 22-2 33 6c-6 3-12 3-15 3 0 6-4 5-4 12z', HAIR)}${circle(25, 35, 6.500, RED, T)}${stroke('M22.500 32.500l5 5M27.500 32.500l-5 5', CREAM, 2)}${line('M30 23l5 1M29 14h3', S)}${stroke('M38 33l4-2M39 38h4', RED, 2.3)}`),
    'runny nose': svg(`${face(`${eyesSad}${line('M-4 10c2-2 6-2 8 0', S)}<ellipse cx="0" cy="4" rx="3.200" ry="2.500" fill="${RED}" ${T}/>`)}${drop(21, 31)}${drop(27, 33)}${shape('M33 34l11-3 1 12-10 2z', CREAM)}${line('M36 37l6-1M37 41l6-1', T)}`),
    fatigue: svg(`${face(`${eyesShut}${line('M-3 9h6', S)}${line('M-8 5h4M4 5h4', `stroke="${INK}" stroke-width="1.200" opacity=".600"`)}`, SKIN, 21, 21)}${shape('M3 38h30v7H3z', CREAM)}${rect(33, 33, 11, 11, 2)}${shape('M44 36h2v5h-2z', INK, T)}${rect(34.500, 35, 2.500, 7, 0.5, RED, '')}${stroke('M36 7h6l-6 7h6M42 19h4l-4 5h4', INK, 2)}`),

    // ---------- 2. 통증·어지럼·시야 ----------
    headache: svg(`${face(`${line('M-9 -1l5 3M9 -1l-5 3', S)}${frown}`, SKIN, 24, 29)}${bolt(7, 2)}${bolt(39, 2)}${bolt(23, 0, 0.85)}`),
    dizziness: svg(`${face(`${[-6, 6].map((x) => `<path d="M${x} 2c-1-1 1-2 2-1 2 2-1 4-3 3-3-2-1-6 2-6" fill="none" ${T}/>`).join('')}${line('M-4 10c2-2 3 2 5 0s2-1 3 0', S)}`, SKIN, 24, 30)}<ellipse cx="24" cy="10" rx="20" ry="6" fill="none" stroke="currentColor" stroke-width="2.400" stroke-dasharray="9 5"/>${[[6, 8], [40, 6], [26, 16]].map(([x, y]) => `<path d="M${x} ${y - 5}l1.500 3.500 3.500.500-2.500 2.500.500 3.500-3-2-3 2 .500-3.500-2.500-2.500 3.500-.500z" fill="${YOLK}" ${T}/>`).join('')}`),
    'chest pain': svg(`${torso}${shape('M24 41c-7-5-11-9-9-13 2-3 7-2 9 1 2-3 7-4 9-1 2 4-2 8-9 13z', RED)}${stroke('M24 29l-2 3 4 2-2 4', CREAM, 2)}${stroke('M7 18l-3-3M41 18l3-3M4 24H1M44 24h3', RED, 2.4)}`),
    'back pain': svg(`${circle(24, 8, 6, HAIR)}${shape('M8 44V26c0-7 5-10 11-10h10c6 0 11 3 11 10v18z')}${line('M14 44V29M34 44V29', S)}${[19, 24, 29].map((y) => rect(22, y, 4, 3.5, 1, CREAM, T)).join('')}${circle(24, 38, 5.500, RED, T)}${stroke('M15 36l-2-2M33 36l2-2M16 42h-2M32 42h2', RED, 2.6)}`),
    'body ache': svg(`${circle(24, 7, 5.500, SKIN)}${shape('M18 14h12c4 0 5 2 6 5l4 13-5 1-5-11v23h-5V33h-2v12h-5V22l-5 11-5-1 4-13c1-3 2-5 6-5z')}${[[13, 21], [35, 21], [24, 22], [20, 36], [28, 36]].map(([x, y]) => `${dot(x, y, 3.200, RED)}${dot(x, y, 1.300, CREAM)}`).join('')}${stroke('M5 14l-3-2M43 14l3-2M8 41l-4 1M40 41l4 1', RED, 2.4)}`),
    'blurred vision': svg(`<path d="M2 24c10-17 34-17 44 0-10 17-34 17-44 0z" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" opacity=".600" transform="translate(0 -5)"/>${shape('M2 24c10-17 34-17 44 0-10 17-34 17-44 0z', CREAM)}<circle cx="24" cy="24" r="10" fill="currentColor" opacity=".350"/><circle cx="24" cy="24" r="7.500" fill="currentColor" opacity=".600"/><circle cx="24" cy="24" r="4" fill="${INK}" opacity=".750"/>${stroke('M10 41c3-3 5 2 8-1s5 2 8-1 5 2 8-1 3 1 4 0', 'currentColor', 2.6)}`),

    // ---------- 3. 소화기·알레르기·호흡 ----------
    nausea: svg(`${face(`${eyesSad}${line('M-6 9c2-3 4 2 6 0s4-2 6 0', S)}`, '#BFDDA0')}${stroke('M5 12c-3 3 3 5 0 8M43 12c3 3-3 5 0 8', '#6FA84B', 2.4)}${shape('M38 35c4 0 6 2 6 5s-3 5-6 5-5-2-5-4c0-3 4-4 5-2', '#9CCB6B', T)}`),
    vomiting: svg(`${face(`${line('M-8 -1l4 3M4 2l4-3', S)}<ellipse cx="2" cy="8" rx="5" ry="3.500" fill="${INK}"/>`, '#CFE3B0', 21, 18)}${shape('M19 26h9l3 9H18z', '#9CCB6B')}${shape('M8 34h32l-4 12H12z')}<ellipse cx="24" cy="34" rx="16" ry="3.500" fill="${CREAM}" ${S}/><ellipse cx="24" cy="34.500" rx="8" ry="1.800" fill="#9CCB6B"/>${shape('M20 27h7l1 7h-9z', '#9CCB6B', '')}`),
    diarrhea: svg(`${shape('M6 4h14v19H6z', CREAM)}${rect(4, 2, 18, 6, 2, STEEL)}${shape('M6 23h34c0 8-5 12-11 13v8H13v-8c-5-2-7-6-7-13z', CREAM)}<ellipse cx="24" cy="23" rx="17" ry="4" fill="currentColor" ${S}/>${bolt(33, 2, 1.050)}${stroke('M26 9c-3 3 3 4 0 7', '#8A5A33', 2.4)}`),
    'loss of appetite': svg(`${circle(24, 27, 15, CREAM)}${circle(24, 27, 10)}${line('M19 25v0M29 25v0', `stroke="${CREAM}" stroke-width="3" stroke-linecap="round"`)}${stroke('M20 32c2-3 6-3 8 0', CREAM, 2.2)}${stroke('M5 10v28M2 10v7c0 4 6 4 6 0v-7', INK, 2.2)}${stroke('M43 38V10c-4 2-4 12 0 14', INK, 2.4)}${stroke('M16 5l5 5M21 5l-5 5M27 5l5 5M32 5l-5 5', RED, 2.2)}`),
    'shortness of breath': svg(`${stroke('M24 3v17M24 20l-6 5M24 20l6 5', INK, 5)}${stroke('M24 3v17M24 20l-6 5M24 20l6 5', CREAM, 2)}${shape('M19 17c-8-2-14 10-14 22 0 5 5 5 9 3 5-2 6-4 6-9z')}${shape('M29 17c8-2 14 10 14 22 0 5-5 5-9 3-5-2-6-4-6-9z')}${stroke('M9 33h7M39 33h-7', CREAM, 2)}${stroke('M4 8h8M9 4.500L12.500 8 9 11.500M44 8h-8M39 4.500L35.500 8l3.500 3.500', RED, 2.3)}`),
    itching: svg(`${at(0, 6, 0, arm())}${[[17, 29], [22, 26], [27, 30], [20, 34], [30, 27]].map(([x, y]) => dot(x, y, 1.700, RED)).join('')}${at(33, 4, 28, `${shape('M-5 -4h12v10l-2 8c-1 2-3 1-3-1l0 2c-1 2-3 2-3 0l-1-1c-1 2-3 1-3-1z', SKIN)}`)}${stroke('M18 16l-2 5M23 15l-2 5M13 18l-1 4', INK, 1.800)}`),

    // ---------- 4. 일상 부상·외상 ----------
    bruise: svg(`${at(0, 0, 0, arm())}<ellipse cx="22" cy="25" rx="7.500" ry="5.500" fill="#A98BC9"/><ellipse cx="22" cy="25" rx="4.500" ry="3.200" fill="#5D4A9C"/>${stroke('M19 10l-2-4M25 9V4M31 11l3-4', RED, 2.5)}`),
    cut: svg(`${shape('M17 46V13c0-9 14-9 14 0v33z', SKIN)}${shape('M20 12c0-5 8-5 8 0v3c-3 1-5 1-8 0z', CREAM, T)}${stroke('M18 25l12 5', RED, 3.400)}${stroke('M20 29l2-4M25 31l2-4', INK, 1.500)}${drop(34, 30, RED)}${drop(37, 38, RED)}${at(8, 18, 62, `${shape('M-10 0h14l5-5h-19z', STEEL)}${rect(-19, -5, 9, 5, 1.500)}`)}`),
    sprain: svg(`${foot}${circle(20, 25, 6, RED, T)}${circle(20, 25, 2.500, CREAM, '')}${stroke('M8 14c-4 4-4 10-1 14M3.500 25l3.500 4 4-3.500', RED, 2.4)}${stroke('M33 12l4-3M35 19h5M30 25l4-1', 'currentColor', 2.5)}`),
    burn: svg(`${at(3, 4, 0, hand, 0.92)}<path d="M18 40c-5 0-7-5-4-9 1 2 2 2 3 1-1-5 3-7 5-9 0 4 5 5 5 11 0 4-4 6-9 6z" fill="${RED}" ${T}/><path d="M19 39c-2 0-3-2-2-4 1-2 2-1 3-3 2 2 2 7-1 7z" fill="${YOLK}"/>${stroke('M41 10c-2-2 2-3 0-6M45 17c-2-2 2-3 0-6', RED, 2.2)}`),
    fracture: svg(`${shape('M19 20l-9-9c2-4-3-8-6-5-4-1-6 4-3 6-3 3 1 8 5 6l9 9 1-4 3 1z', CREAM)}${shape('M29 28l9 9c-2 4 3 8 6 5 4 1 6-4 3-6 3-3-1-8-5-6l-9-9-1 4-3-1z', CREAM)}${stroke('M29 12l3-6M36 16l6-3M12 33l-6 3M18 37l-3 6', RED, 2.800)}`),
    swelling: svg(`${shape('M13 4h14v13c8 2 10 9 6 14 7 1 10 4 10 10H17c-4 0-6-3-5-7-6-4-6-13 1-17z', SKIN)}<ellipse cx="21" cy="25" rx="9.500" ry="8" fill="${RED}" opacity=".550"/><ellipse cx="18" cy="22" rx="3" ry="2" fill="${CREAM}" opacity=".800"/>${stroke('M6 18l-4-2M5 26H1M36 19l4-3M37 25h5', 'currentColor', 2.5)}`),

    // ---------- 5. 진료·처치·처방 ----------
    measure: svg(`${shape('M3 19h30c7 0 12 2 12 6s-5 6-12 6H3z', SKIN)}${rect(8, 14, 17, 22, 3)}${line('M14 14v22', `stroke="${CREAM}" stroke-width="1.800"`)}${stroke('M20 14c0-6 6-8 12-7', INK, 2.2)}${circle(37, 9, 7, CREAM)}${line('M37 9l3-3', `stroke="${RED}" stroke-width="2.200" stroke-linecap="round"`)}${shape('M28 37c-3-3-6-5-4-7 1-2 3-1 4 1 1-2 3-3 4-1 2 2-1 4-4 7z', RED, T)}`),
    scan: svg(`${circle(31, 19, 16)}${circle(31, 19, 9, CREAM)}${rect(2, 27, 36, 5, 2, STEEL)}${rect(8, 32, 5, 12, 1, STEEL)}${rect(24, 35, 14, 9, 2)}${circle(7.500, 22, 4, SKIN, T)}${shape('M12 20h18c3 0 3 7 0 7H12z', WATER, T)}${stroke('M31 12v14', RED, 2)}`),
    'draw blood': svg(`${at(0, 8, 0, arm())}${at(26, 15, 128, `${shape('M-13 -5h22v10h-22z', CREAM)}${shape('M-9 -5h18v10h-18z', RED, T)}${stroke('M9 0h8', INK, 2)}${stroke('M-13 0h-7M-20 -5v10M-13 -8v16', INK, 2.6)}`, 0.85)}${drop(9, 2, RED)}`),
    inject: svg(`${at(24, 23, 135, syringe, 1.150)}${drop(7, 38)}${stroke('M38 33v8M34 37h8', 'currentColor', 3)}`),
    bandage: svg(`${shape('M16 2h17v44H16z', SKIN)}${[9, 16, 23, 30].map((y) => shape(`M14 ${y + 3}l21-6v7l-21 6z`, CREAM, T)).join('')}${shape('M35 27c6 0 9 3 9 7s-3 7-7 7-7-3-7-7', CREAM)}${circle(37, 34, 2.400, 'currentColor', T)}${stroke('M6 18v8M2 22h8', RED, 3)}`),
    prescribe: svg(`${rect(6, 5, 27, 38, 3, CREAM)}${rect(13, 2, 13, 6, 2)}${stroke('M12 22V13h4c5 0 5 5 0 5h-4M16 18l7 8M23 18l-6 8', INK, 2.2)}${line('M12 31h14M12 36h9', T)}${at(37, 34, -35, `${rect(-5, -10, 10, 20, 5, RED)}${shape('M-5 0h10v5a5 5 0 0 1-10 0z', CREAM)}`)}`),
};

// 배너용: 체온계, 구급상자, 청진기, 알약
export const MEDICAL_HERO_ART = `<svg viewBox="0 0 220 140" width="220" height="140" aria-hidden="true" focusable="false">
    <rect x="12" y="116" width="196" height="12" rx="6" fill="${WOOD}" ${S}/>
    <path d="M78 56V46c0-5 4-9 9-9h28c5 0 9 4 9 9v10" fill="none" stroke="${INK}" stroke-width="5"/>
    <rect x="52" y="56" width="98" height="60" rx="9" fill="#FF6648" ${S}/><circle cx="101" cy="86" r="20" fill="${CREAM}" ${S}/><path d="M101 74v24M89 86h24" stroke="#0D9488" stroke-width="8" stroke-linecap="round"/>
    <g transform="translate(30 70) rotate(-12)"><rect x="-7" y="-44" width="14" height="70" rx="7" fill="${CREAM}" ${S}/><path d="M0 -24v50" stroke="${RED}" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="32" r="12" fill="${RED}" ${S}/><path d="M7 -30h-5M7 -20h-5M7 -10h-5" ${S}/></g>
    <path d="M164 22c-4 26 2 38 14 38s18-12 14-38M178 60v22c0 22 24 20 24 2" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="202" cy="78" r="8" fill="${STEEL}" ${S}/><circle cx="164" cy="20" r="4" fill="${YOLK}" ${S}/><circle cx="192" cy="20" r="4" fill="${YOLK}" ${S}/>
    <g transform="translate(168 106) rotate(-62)"><rect x="-6" y="-13" width="12" height="26" rx="6" fill="${YOLK}" ${S}/><path d="M-6 0H6v7a6 6 0 0 1-12 0z" fill="${CREAM}" ${S}/></g>
    <circle cx="140" cy="24" r="6" fill="${LEAF}" ${S}/><path d="M70 18v10M65 23h10" stroke="#0D9488" stroke-width="4" stroke-linecap="round"/>
</svg>`;
