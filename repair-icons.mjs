// 수리·관리 영어 24개 동작 전용 미니 일러스트.
import { INK, WOOD, STEEL, CREAM, YOLK, RED, WATER, S, T, line, stroke, shape, rect, circle, dot, at, drop, svg } from './lesson-icon-kit.mjs?v=33';

const plank = (y = 30, h = 12) => rect(4, y, 40, h, 2, WOOD);
const screwdriver = `${rect(-4, -20, 8, 14, 3)}${shape('M-1.500 -6h3v13h-3z', STEEL, T)}`;
const hexBolt = (x, y, r = 7) => `${shape(`M${x - r} ${y}l${r / 2} -${r * 0.87}h${r}l${r / 2} ${r * 0.87}l-${r / 2} ${r * 0.87}h-${r}z`, STEEL)}`;
const wrench = `${shape('M-3 2l-1-6c-5-2-5-10 0-12v7h8v-7c5 2 5 10 0 12l-1 6v20c0 3-6 3-6 0z')}`;
const turn = (clockwise) => clockwise
    ? `${stroke('M8 14a18 18 0 0 1 22-9', RED, 2.6)}${stroke('M26 1l5 4-5 5', RED, 2.6)}`
    : `${stroke('M18 5a18 18 0 0 1 22 9', RED, 2.6)}${stroke('M22 1l-5 4 5 5', RED, 2.6)}`;
const plug = `${shape('M0 -7h8c5 0 8 3 8 7s-3 7-8 7H0z')}${stroke('M0 -3.500h-6M0 3.500h-6', INK, 3)}`;

export const REPAIR_ICONS = {
    // ---------- 1. 측정·절단·고정 ----------
    measure: svg(`${shape('M6 14c0-5 4-8 9-8h6c5 0 8 3 8 8v14H6z')}${circle(17.500, 17, 6, CREAM)}${dot(17.500, 17, 2)}${shape('M6 28h38v9H6z', YOLK)}${line('M12 28v5M18 28v3M24 28v5M30 28v3M36 28v5', T)}${shape('M42 26h3v14h-3z', STEEL, T)}`),
    cut: svg(`${plank(30, 11)}${line('M22 30v11', `stroke="${INK}" stroke-width="2" stroke-dasharray="2 2"`)}${at(19, 27, -28, `${shape('M0 -9L26 -5v5H0z', STEEL)}${line('M3 0l2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3', T)}${shape('M-10 -11h11v12h-11z')}${rect(-7, -7.500, 5, 5, 2, CREAM, T)}`)}${dot(17, 45, 1.2, WOOD)}${dot(25, 45, 1.4, WOOD)}`),
    level: svg(`${plank(34, 6)}${rect(5, 17, 38, 15, 3)}${rect(14, 20.500, 20, 8, 4, '#D8F06A')}${line('M20.500 20.500v8M27.500 20.500v8', T)}<ellipse cx="24" cy="24.500" rx="2.800" ry="2.200" fill="${CREAM}" ${T}/>${stroke('M18 9l4 4 8-8', '#2E9E5B', 3)}`),
    clamp: svg(`${rect(15, 24, 18, 7, 1, WOOD)}${rect(15, 31, 18, 7, 1, '#D99A5B')}${stroke('M16 41H38V9H27', INK, 7)}${stroke('M16 41H38V9H27', 'currentColor', 3.4)}${stroke('M24 5v16', INK, 5)}${stroke('M24 5v16', STEEL, 2)}${stroke('M18 5h12', INK, 3)}${shape('M19 20h10v4H19z', STEEL, T)}`),
    tighten: svg(`${turn(true)}${hexBolt(24, 30, 12)}${at(24, 30, 0, stroke('M-5 0H5M0 -5V5', INK, 3.2))}${stroke('M8 41l5-4M40 41l-5-4M24 46v-2', 'currentColor', 2.6)}`),
    loosen: svg(`${turn(false)}${shape('M19 28h10v16H19z', STEEL)}${line('M19 33l10-3M19 38l10-3M19 43l10-3', T)}${shape('M10 22l6-7h16l6 7-6 7H16z')}${line('M17 22h14', T)}${stroke('M40 30v10M36.500 34l3.500-4 3.500 4', RED, 2.4)}`),

    // ---------- 2. 구멍·조립·분해 ----------
    drill: svg(`${rect(40, 5, 5, 38, 1, WOOD)}${shape('M6 12h20l5 3v6l-5 3H18l2 15h-9L8 24H6z')}${line('M20 27h4', S)}${shape('M31 16h4v4h-4z', STEEL, T)}${stroke('M35 18h6', INK, 3)}${line('M10 16h9', `stroke="${CREAM}" stroke-width="2.400" stroke-linecap="round"`)}${stroke('M37 10l-2-3M37 26l-2 3', YOLK, 2.6)}${shape('M9 39h13v5H9z', STEEL, T)}`),
    assemble: svg(`${shape('M5 26h14v-3c-3-5 7-5 4 0v3h5v16H5z')}${shape('M28 26v6c4-3 4 7 0 4v6h15V26h-5c3 5-7 5-4 0z', YOLK)}${at(0, -2, 0, `${shape('M16 6h15v5c-4-3-4 7 0 4v5h-5c2 4-6 4-4 0h-6z', CREAM)}`)}${stroke('M40 7v9M36.500 12.500l3.500 4 3.500-4', RED, 2.4)}`),
    dismantle: svg(`${rect(4, 6, 12, 10, 2)}${rect(32, 6, 12, 10, 2)}${rect(4, 32, 12, 10, 2)}${rect(32, 32, 12, 10, 2)}${circle(24, 24, 5, STEEL)}${line('M22 24h4', T)}${stroke('M20 20l-3-3M28 20l3-3M20 28l-3 3M28 28l3 3', RED, 2.6)}${stroke('M16.500 20.500v-4h4M31.500 20.500v-4h-4M16.500 27.500v4h4M31.500 27.500v4h-4', RED, 2)}`),
    install: svg(`${rect(4, 7, 40, 17, 4, CREAM)}${shape('M8 18h32v3H8z', INK, T)}${dot(37, 12, 1.8, '#2E9E5B')}${line('M9 12h12', T)}${stroke('M14 29c-3 4 3 5 0 9M24 29c-3 4 3 5 0 9M34 29c-3 4 3 5 0 9', 'currentColor', 3)}${dot(7.500, 4, 1.8, RED)}${dot(40.500, 4, 1.8, RED)}`),
    replace: svg(`${at(13, 19, 0, `${shape('M-4 9c0-4-5-5-5-11a9 9 0 0 1 18 0c0 6-5 7-5 11z', STEEL)}${shape('M-4 9h8v6h-8z', INK, T)}`, 0.85)}${at(35, 27, 0, `${shape('M-4 9c0-4-5-5-5-11a9 9 0 0 1 18 0c0 6-5 7-5 11z', YOLK)}${shape('M-4 9h8v6h-8z', INK, T)}`, 0.95)}${stroke('M25 9c6-4 11-2 13 2M38.500 5.500v6h-6', RED, 2.5)}${stroke('M23 40c-6 4-11 2-13-2M9.500 43.500v-6h6', RED, 2.5)}`),
    unclog: svg(`${shape('M6 35h36l-4 9H10z', CREAM)}<ellipse cx="24" cy="35" rx="18" ry="4" fill="${WATER}" ${S}/>${stroke('M24 4v20', INK, 6)}${stroke('M24 4v20', WOOD, 2.6)}${shape('M13 34c0-13 22-13 22 0-6 3-16 3-22 0z', RED)}${stroke('M8 12v9M4.500 17.500l3.500 4 3.500-4M40 12v9M36.500 17.500l3.500 4 3.500-4', 'currentColor', 2.4)}`),

    // ---------- 3. 틈새·도색·연마 ----------
    caulk: svg(`${shape('M3 36h42v8H3z', STEEL)}${line('M24 36v8', T)}${stroke('M6 35h17', INK, 6)}${stroke('M6 35h17', CREAM, 3)}${at(24, 32, -40, `${shape('M0 -2l7-2v8l-7-2z', CREAM, T)}${rect(7, -5, 17, 10, 1)}${stroke('M24 0h5M29 -4v8', INK, 2.6)}${stroke('M20 5l3 8M15 5l5 7', INK, 2.6)}`, 0.82)}`),
    grout: svg(`${[[4, 4], [26, 4], [4, 26], [26, 26]].map(([x, y]) => rect(x, y, 18, 18, 2, 'currentColor')).join('')}${stroke('M24 4v40M4 24h22', '#FFFFFF', 3)}${at(33, 29, 40, `${shape('M-9 -4h18v8h-18z', STEEL)}${stroke('M0 -4v-5', INK, 3)}${rect(-7, -14, 14, 6, 3, WOOD)}`)}`),
    paint: svg(`${shape('M4 4h24v25c-3 3-4-2-7 0s-2 6-5 3-4 2-6-1-3 1-6-2z')}${rect(20, 8, 23, 10, 3, CREAM)}${line('M43 13h2v11H33v5', `stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"`)}${rect(30, 28, 6, 16, 3, WOOD)}${line('M24 11v4', T)}`),
    sand: svg(`${plank(32, 11)}${rect(11, 18, 26, 9, 2, YOLK)}${shape('M11 27h26v4H11z', '#B5763E', T)}${[14, 18, 22, 26, 30, 34].map((x) => dot(x, 29, 0.9)).join('')}${shape('M15 18c0-9 18-9 18 0z')}${stroke('M8 10h10M4.500 14l-1-4 4-2M40 10H30M43.500 14l1-4-4-2', RED, 2.2)}${dot(41, 28, 1.3, WOOD)}${dot(44, 24, 1.1, WOOD)}${dot(6, 27, 1.2, WOOD)}`),
    patch: svg(`${rect(4, 4, 40, 40, 3, CREAM)}${line('M4 17h40M4 31h40M17 4v13M31 17v14M17 31v13', `stroke="${STEEL}" stroke-width="2"`)}${at(24, 24, -12, `${rect(-12, -12, 24, 24, 3)}${line('M-12 -12m4 4h16v16h-16z', `stroke="${CREAM}" stroke-width="2" stroke-dasharray="3 3"`)}`)}`),
    'wipe down': svg(`${shape('M3 35h42v8H3z', WOOD)}${shape('M13 20c4-5 17-5 22-1l4 13c-8 4-24 4-31 0z')}${line('M18 22l-2 10M25 20v12M32 21l3 10', T)}${shape('M20 8c0-4 10-4 10 0l2 12c-4 3-9 3-13 0z', '#F7C9A5')}${stroke('M42 8v6M39 11h6M7 13v5M4.500 15.500h5', YOLK, 2.4)}`),

    // ---------- 4. 윤활·날세우기·점검 ----------
    lubricate: svg(`${shape('M4 22h19v20H7c-2 0-3-1-3-3z')}${shape('M8 15h11l3 7H5z', STEEL)}${stroke('M22 24L38 9', INK, 4)}${line('M4 28c-3 2-3 9 0 10', S)}${drop(39, 13, YOLK)}${circle(38, 36, 8, STEEL)}${circle(38, 36, 3, CREAM, T)}${stroke('M11 29v8', CREAM, 2.6)}`),
    sharpen: svg(`${shape('M5 32h38v10H5z', STEEL)}${line('M10 37h28', `stroke="${INK}" stroke-width="1.500" stroke-dasharray="1 4" stroke-linecap="round"`)}${at(15, 28, -24, `${shape('M0 0h26c3 0 4-5 1-8H0z', CREAM)}${rect(-13, -8, 13, 7, 2)}`)}${stroke('M36 25l4-3M39 29h5M31 27l1-4', YOLK, 2.6)}`),
    connect: svg(`${stroke('M3 24h8', INK, 5)}${shape('M11 15h8c3 0 4 4 4 9s-1 9-4 9h-8z')}${stroke('M23 20h5M23 28h5', INK, 3)}${shape('M45 14h-9c-4 0-5 5-5 10s1 10 5 10h9z', YOLK)}${line('M35 20h3M35 28h3', S)}${stroke('M27 8V4M21 10l-2-3M33 10l2-3', RED, 2.5)}`),
    unplug: svg(`${rect(3, 11, 16, 26, 4, CREAM)}${dot(9, 20, 1.700)}${dot(9, 28, 1.700)}${line('M13 20v0M13 28v0', S)}${at(29, 24, 0, plug)}${stroke('M44 24c3 0 2 9-1 12', INK, 2.6)}${stroke('M24 9h11M31 5l4.500 4-4.500 4', RED, 2.5)}`),
    tape: svg(`${shape('M4 24l8-8h24l8 8v19H4z', WOOD)}${line('M4 24h40', S)}${shape('M19 16h10l1 8v9H18v-9z', CREAM)}${line('M18 33l2 2 2-2 2 2 2-2 2 2 2-2', T)}${circle(38, 9, 6.500)}${circle(38, 9, 2.500, CREAM, T)}${line('M31.500 9c-3 2-4 4-4 7', S)}`),
    inspect: svg(`${shape('M3 26L21 9l18 17z', 'currentColor')}${shape('M8 26h26v17H8z', CREAM)}${line('M13 21h16M17 16h8', `stroke="${CREAM}" stroke-width="1.800" stroke-linecap="round"`)}${stroke('M36 37l8 8', INK, 6)}${circle(29, 30, 10, '#DDF1FA')}${stroke('M24.500 30l3.500 3.500 6-7', '#2E9E5B', 3)}`),
};

// 배너용: 공구함, 드릴, 렌치
export const REPAIR_HERO_ART = `<svg viewBox="0 0 220 140" width="220" height="140" aria-hidden="true" focusable="false">
    <rect x="12" y="116" width="196" height="12" rx="6" fill="${WOOD}" ${S}/>
    <path d="M44 68V56c0-6 4-10 10-10h30c6 0 10 4 10 10v12" fill="none" stroke="${INK}" stroke-width="5"/>
    <rect x="18" y="68" width="102" height="48" rx="7" fill="#FF6648" ${S}/><path d="M18 88h102" ${S}/><rect x="60" y="81" width="18" height="14" rx="3" fill="${YOLK}" ${S}/>
    ${at(40, 44, -16, wrench.replaceAll('currentColor', STEEL), 1.500)}
    ${at(102, 46, 14, screwdriver.replaceAll('currentColor', '#0D9488'), 1.500)}
    <path d="M136 56h40l10 6v12l-10 6h-16l4 30h-18l-5-30h-5z" fill="#0D9488" ${S}/><path d="M186 65h8v6h-8z" fill="${STEEL}" ${S}/><path d="M194 68h16" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M144 64h18" stroke="${CREAM}" stroke-width="4" stroke-linecap="round"/><rect x="141" y="108" width="28" height="8" rx="2" fill="${STEEL}" ${S}/>
    <path d="M200 52l4-6M208 56l7-3M200 84l4 6" stroke="${YOLK}" stroke-width="3.500" stroke-linecap="round"/>
    <circle cx="150" cy="28" r="10" fill="${STEEL}" ${S}/><circle cx="150" cy="28" r="4" fill="${CREAM}" ${S}/><circle cx="178" cy="36" r="5" fill="${YOLK}" ${S}/>
</svg>`;
