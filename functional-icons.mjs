// 상황 해결 기능 영어 36개 동사 전용 미니 일러스트.
import { INK, WOOD, STEEL, CREAM, YOLK, RED, LEAF, WATER, SKIN, S, T, line, stroke, shape, rect, circle, dot, at, drop, svg } from './lesson-icon-kit.mjs?v=34';

const C = 'currentColor';
const HAIR = '#5A3B2A';
const bubble = (x, y, w, h, fill = C, tail = 1) => `${shape(`M${x + 5} ${y}h${w - 10}c3 0 5 2 5 5v${h - 10}c0 3-2 5-5 5h-${w / 2 - 5}l${-6 * tail} 6v-6h-${w / 2 - 11 + (tail > 0 ? 0 : 0)}c-3 0-5-2-5-5v-${h - 10}c0-3 2-5 5-5z`, fill)}`;
const person = (x, y, s = 1, fill = C) => at(x, y, 0, `${shape('M-10 20c0-9 3-13 10-13s10 4 10 13z', fill)}${circle(0, 0, 7, SKIN)}${shape('M-7 -1c-1-10 15-10 14 0-3-1-5-2-6-4-2 2-5 4-8 4z', HAIR, T)}`, s);
const hand = (x, y, r = 0, s = 1) => at(x, y, r, `${shape('M-18 -4h10v12h-10z')}${shape('M-8 -3c6-4 10-4 14-3h9c4 0 4 5 0 5H6c6 1 10 0 11 1 2 3-5 8-12 8H-8z', SKIN)}`, s);
const palm = (x, y, s = 1) => at(x, y, 0, `${shape('M-8 18V2c0-4 4-4 4 0v-9c0-4 4-4 4 0v-2c0-4 4-4 4 0v3c0-4 4-4 4 0v13l3-4c2-2 5 0 3 3l-7 12z', SKIN)}${line('M-4 2v4M0 -7V5M4 -6V5', T)}`, s);
const calendar = (body) => `${rect(4, 8, 40, 36, 4, CREAM)}${shape('M4 18v-6c0-2 2-4 4-4h32c2 0 4 2 4 4v6z')}${line('M14 4v8M34 4v8')}${body}`;
const clock = (x, y, r, hands = `M0 -${r * 0.6}V0l${r * 0.45} ${r * 0.3}`) => at(x, y, 0, `${circle(0, 0, r, CREAM)}${line(hands)}`);
const receipt = (x, y, w, h) => shape(`M${x} ${y}h${w}v${h}l-${w / 6} -3-${w / 6} 3-${w / 6} -3-${w / 6} 3-${w / 6} -3-${w / 6} 3z`, CREAM);
const phone = (x, y, r = 0, s = 1) => at(x, y, r, `${rect(-8, -15, 16, 30, 3, INK)}${rect(-5.500, -11, 11, 20, 1, C, '')}${dot(0, 12, 1.300, CREAM)}`, s);
const coin = (x, y, r = 7) => `${circle(x, y, r, YOLK)}${line(`M${x} ${y - r * 0.5}v${r}`, T)}`;
const cross = (x, y, s = 1, color = RED) => at(x, y, 0, stroke('M-4 -4l8 8M4 -4l-8 8', color, 3.400), s);
const tick = (x, y, s = 1, color = LEAF) => at(x, y, 0, stroke('M-6 0l4 5 8-10', color, 3.600), s);

export const FUNCTIONAL_ICONS = {
    // ---------- 1. 정중한 거절 & 선 긋기 ----------
    pass: svg(`${shape('M22 38h22c0 4-4 6-8 6h-6c-4 0-8-2-8-6z')}${shape('M25 38l4-14h10l3 14z', '#F2A7B5')}${shape('M27 27c2-8 11-8 13 0-2 2-4-1-6 1s-5 1-7-1z', CREAM)}${circle(34, 19, 3, RED, T)}${palm(12, 22, 1)}`),
    make: svg(calendar(`${circle(24, 31, 9)}${tick(24, 31, 0.900, CREAM)}${[10, 38].flatMap((x) => [24, 31, 38].map((y) => dot(x, y, 1.500, '#9FB0AE'))).join('')}`)),
    hold: svg(`${circle(24, 24, 20)}${rect(15, 14, 6, 20, 2, CREAM)}${rect(27, 14, 6, 20, 2, CREAM)}`),
    skip: svg(`${[6, 20, 34].map((x, i) => rect(x, 32, 9, 10, 2, i === 1 ? STEEL : C)).join('')}${stroke('M10 26C13 8 32 8 37 24', RED, 3)}${stroke('M31 21l6 4 4-6', RED, 3)}${line('M22 35l5 4M27 35l-5 4', T)}`),
    take: svg(`${rect(13, 2, 22, 9, 2, WOOD)}${rect(10, 11, 28, 9, 2, YOLK)}${rect(13, 20, 22, 8, 2)}${line('M24 2v4M24 11v4M24 20v3', T)}${shape('M4 30c5-2 8 0 11 3h18c3-3 6-5 11-3-2 8-8 14-14 14H18C12 44 6 38 4 30z', SKIN)}${drop(43, 10)}${drop(5, 12)}`),
    keep: svg(`${line('M14 22v-7c0-13 20-13 20 0v7', `stroke="${INK}" stroke-width="7" stroke-linecap="round"`)}${stroke('M14 22v-7c0-13 20-13 20 0v7', STEEL, 3)}${rect(8, 20, 32, 25, 5)}${circle(24, 30, 4, CREAM)}${shape('M22 32h4l1 7h-6z', CREAM, T)}`),
    drop: svg(`${bubble(9, 2, 30, 17, CREAM)}${[17, 24, 31].map((x) => dot(x, 10.500, 1.800, C)).join('')}${stroke('M36 22v7M32 26l4 4 4-4', RED, 2.600)}${shape('M9 31h26l-3 15H12z')}${rect(6, 28, 24, 4, 2, STEEL)}${line('M17 36l1 6M22 36v6M27 36l-1 6', `stroke="${CREAM}" stroke-width="2" stroke-linecap="round"`)}`),
    leave: svg(`${rect(22, 3, 22, 42, 2, WOOD)}${shape('M26 7l14 4v33l-14 1z', CREAM)}${dot(36, 27, 1.800)}${at(12, 19, 0, `${circle(0, -6, 5.500, SKIN)}${shape('M-5.500 1h11v14h-11z')}${line('M-3 15l-3 11M3 15l3 11', `stroke="${INK}" stroke-width="3.400" stroke-linecap="round"`)}`)}${stroke('M8 4H2M5 1L2 4l3 3', RED, 2.400)}`),
    step: svg(`${line('M31 4v40', `stroke="${RED}" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"`)}${[[13, 14], [21, 34]].map(([x, y]) => `${shape(`M${x - 5} ${y - 4}c0-9 10-9 10 0 0 4-2 5-2 8h-6c0-3-2-4-2-8z`)}${shape(`M${x - 3} ${y + 6}h6c0 6-6 6-6 0z`)}`).join('')}${stroke('M46 24h-8M41 20l-4 4 4 4', INK, 2.600)}`),

    // ---------- 2. 부탁 & 허락 구하기 ----------
    mind: svg(`${rect(3, 3, 32, 34, 3, WOOD)}${rect(7, 7, 11, 26, 1, '#DDF1FA')}${shape('M21 7l12-4v34l-12-4z', '#DDF1FA')}${line('M7 20h11M21 20h12', T)}${bubble(24, 22, 22, 17)}${at(35, 30, 0, `${stroke('M-3 -3c0-5 7-4 6 0 0 2-3 2-3 4', CREAM, 2.300)}${dot(0, 4.600, 1.300, CREAM)}`)}`),
    give: svg(`${hand(20, 33, -8, 1.050)}${at(34, 16, 0, `<path d="M0 10C-9 4-12-1-10-5c2-5 8-5 10-1 2-4 8-4 10 1 2 4-1 9-10 15z" fill="${RED}" ${S}/>`)}${stroke('M14 12l-3-3M19 7l-1-4M11 19H7', C, 2.400)}`),
    lend: svg(`${hand(18, 36, -6, 1)}${at(31, 17, 40, `${rect(-3.500, -15, 7, 22, 2)}${shape('M-3.500 7h7L0 14z', CREAM)}${line('M3.500 -12h3v10', T)}`)}${stroke('M8 20c0-8 4-12 10-13M14 3l5 4-4 5', RED, 2.600)}`),
    spare: svg(`${clock(20, 22, 17, 'M0 -10V0')}${shape('M20 22V5a17 17 0 0 1 15 9z')}${dot(20, 22, 2)}${coin(37, 37, 8)}${line('M20 41v3M9 38l-2 4', T)}`),
    cover: svg(`${person(15, 15, 1.050, STEEL)}${person(32, 21, 1.150)}${stroke('M4 10c2-6 8-8 13-7M42 12c-2-5-5-7-9-8', RED, 2.400)}${stroke('M38 13l5 0 1-5', RED, 2.400)}`),
    walk: svg(`${[[4, 37], [15, 29], [26, 21], [37, 13]].map(([x, y]) => shape(`M${x} ${y}h9v${46 - y}h-9z`)).join('')}${[[8.500, 42, 1], [19.500, 35, 2], [30.500, 27, 3]].map(([x, y, n]) => `<text x="${x}" y="${y + 1}" font-size="8" font-weight="800" text-anchor="middle" font-family="sans-serif" fill="${CREAM}">${n}</text>`).join('')}${line('M41.500 13V2')}${shape('M41.500 1l-9 3.500 9 3.500z', RED)}${stroke('M6 28C8 20 14 14 22 11M17 9l6 2-3 5', INK, 2.400)}`),
    check: svg(`${receipt(6, 3, 26, 40)}${line('M11 11h16M11 17h10M11 23h12', T)}${stroke('M34 35l9 9', INK, 5)}${circle(28, 28, 11, '#DDF1FA')}${tick(28, 28, 0.900)}`),
    run: svg(`${shape('M15 34c0-4-7-8-7-17C8 6 16 2 23 2s15 4 15 15c0 9-7 13-7 17z', YOLK)}${rect(15, 34, 16, 5, 1.500, STEEL)}${rect(17, 39, 12, 5, 2)}${line('M19 33v-9l-3-5M27 33v-9l3-5M19 24h8', T)}${stroke('M41 21h5M42 29h4M40 13l4-2', RED, 2.400)}`),
    fill: svg(`${shape('M6 22h13c-3-8 11-8 8 0h14v22H6z')}${shape('M26 2h16v14H30c0 0 2-2 0-4s-4-1-4-1z', YOLK)}${stroke('M34 18v7M30 22l4 4 4-4', RED, 2.600)}${line('M12 33h12M12 38h8', `stroke="${CREAM}" stroke-width="2.400" stroke-linecap="round"`)}`),

    // ---------- 3. 컴플레인 & 교환·환불 요구 ----------
    work: svg(`${rect(3, 5, 42, 20, 4, CREAM)}${rect(8, 17, 32, 4, 2, STEEL, T)}${dot(37, 11, 2, RED)}${line('M9 11h12', T)}${stroke('M11 30c-3 4 3 6 0 11M20 30c-3 4 3 6 0 11', STEEL, 3)}${circle(36, 35, 10)}${stroke('M36 29v7', CREAM, 3)}${dot(36, 40.500, 1.700, CREAM)}`),
    charge: svg(`${rect(8, 3, 34, 22, 3, STEEL)}${rect(3, 14, 36, 24, 3)}${shape('M3 20h36v5H3z', INK, T)}${rect(8, 30, 9, 4, 1, YOLK, T)}${circle(36, 37, 9.500, CREAM)}<text x="36" y="41" font-size="11" font-weight="800" text-anchor="middle" font-family="sans-serif" fill="${RED}">×2</text>`),
    switch: svg(`${at(13, 15, 0, shape('M-4 -9c2 3 6 3 8 0l7 4-3 6-3-1v11H-5V0l-3 1-3-6z', STEEL), 0.900)}${at(33, 31, 0, shape('M-4 -9c2 3 6 3 8 0l7 4-3 6-3-1v11H-5V0l-3 1-3-6z'), 1.250)}${stroke('M26 8c7-2 12 1 13 7M35 11l4 5 4-5', RED, 2.700)}${stroke('M19 42c-7 1-11-2-12-8M3 38l4-5 4 5', RED, 2.700)}`),
    miss: svg(`${shape('M4 17h40l-4 28H8z')}${line('M14 17c0-18 20-18 20 0')}${circle(16, 31, 5, YOLK)}<circle cx="32" cy="31" r="5.500" fill="${CREAM}" stroke="${INK}" stroke-width="2" stroke-dasharray="2.500 2.500"/>${stroke('M14 31l1.500 2 3-4', LEAF, 2.200)}${stroke('M32 28.500v2.500', RED, 2.200)}${dot(32, 34, 1.200, RED)}`),
    match: svg(`${receipt(3, 5, 17, 33)}${line('M7 12h9M7 17h6', T)}${rect(28, 5, 17, 33, 2)}${line('M32 12h9M32 17h6', `stroke="${CREAM}" stroke-width="2" stroke-linecap="round"`)}${circle(24, 29, 9, CREAM)}${stroke('M19.500 27h9M19.500 31.500h9M27 24l-6 10.500', RED, 2.500)}`),
    overlook: svg(`${rect(6, 22, 36, 22, 3, WOOD)}${line('M6 29h36', T)}${stroke('M31 34l3 3-2 2 4 3', RED, 2.400)}${shape('M3 12c8-12 24-12 32 0-8 10-24 10-32 0z', CREAM)}${circle(14, 11.500, 5.500)}${dot(12.500, 11.500, 2)}${line('M38 5l4-2M39 11h5', T)}`),
    fix: svg(`${at(21, 25, 42, shape('M-4 4v-9c-7-4-6-14-1-17v9l5 3 5-3v-9c5 3 6 13-1 17v9 14c0 5-8 5-8 0z'))}${circle(36, 36, 9.500, CREAM)}${tick(36, 36, 0.900)}${stroke('M7 12l-3-3M14 5l-1-3M5 20H2', RED, 2.400)}`),
    refund: svg(`${rect(4, 18, 34, 24, 3)}${shape('M4 24h34v5H4z', INK, T)}${coin(37, 33, 9)}${stroke('M36 12C30 2 16 2 11 11M9 4l1 8 8-1', RED, 3)}`),
    handle: svg(`${shape('M8 46c0-12 6-17 16-17s16 5 16 17z')}${circle(24, 17, 11, SKIN)}${shape('M13 15c-1-16 23-16 22 0-5-1-8-3-10-6-3 4-6 6-12 6z', HAIR)}${line('M12 18c-2-21 26-21 24 0', `stroke="${INK}" stroke-width="3"`)}${rect(9, 15, 5, 9, 2.500, RED)}${rect(34, 15, 5, 9, 2.500, RED)}${line('M36 24c0 4-4 5-8 5')}${dot(20, 18, 1.400)}${dot(28, 18, 1.400)}${line('M21 22c2 2 4 2 6 0', T)}${shape('M19 30l5 6 5-6', CREAM, T)}`),

    // ---------- 4. 일정 조율 & 대화 마무리 ----------
    push: svg(`${clock(16, 24, 14)}${stroke('M34 24h11M40 18l6 6-6 6', RED, 3.400)}${line('M34 12v24', `stroke="${C}" stroke-width="3.400" stroke-linecap="round"`)}${circle(16, 24, 2, C, '')}`),
    move: svg(calendar(`${rect(29, 27, 10, 10, 2, 'none', `stroke="${INK}" stroke-width="1.600" stroke-dasharray="2.500 2.500"`)}${rect(8, 23, 11, 11, 2)}${stroke('M34 24c-2-3-7-3-11 2M27 27h-5v-5', RED, 2.600)}`)),
    wrap: svg(`${rect(5, 19, 38, 26, 2)}${rect(3, 13, 42, 9, 2)}${shape('M20 13h8v32h-8z', YOLK, T)}${shape('M24 13C12 12 9 3 15 2c5 0 8 5 9 11zM24 13c12-1 15-10 9-11-5 0-8 5-9 11z', YOLK)}`),
    catch: svg(`${shape('M4 14h20v13c0 6-4 9-8 9h-4c-4 0-8-3-8-9z')}${line('M24 18c8-1 8 11-1 10')}${stroke('M11 10c-3-3 3-4 0-8M18 10c-3-3 3-4 0-8', C, 2.400)}${rect(2, 37, 25, 4, 2, WOOD)}${bubble(26, 3, 20, 14, CREAM)}${[31.500, 36, 40.500].map((x) => dot(x, 10, 1.400, RED)).join('')}${clock(38, 34, 8)}`),
    touch: svg(`${phone(15, 25, -8, 1.200)}${stroke('M29 16c4 4 4 12 1 17M35 11c7 7 7 20 1 28', RED, 2.800)}${line('M11 22h8M11 27h5', `stroke="${CREAM}" stroke-width="2" stroke-linecap="round"`)}`),
    confirm: svg(`${rect(7, 6, 30, 39, 3, CREAM)}${rect(15, 2, 14, 8, 2)}${line('M13 18h17M13 24h12', T)}${circle(33, 34, 11)}${tick(33, 34, 1, CREAM)}`),
    cancel: svg(calendar(stroke('M15 24l18 16M33 24L15 40', RED, 4.400))),
    reschedule: svg(calendar(`${stroke('M16 33c-1-11 14-12 16-4M33 23v7h-7', C, 3)}${stroke('M32 33c0 9-12 9-15 3M16 42v-6h6', RED, 3)}`)),
    reach: svg(`${at(17, 29, 0, shape('M-12 -13c2-4 5-5 7-2l3 6c1 2-2 4-3 5 2 5 5 8 9 10 2-1 3-4 5-3l6 3c3 2 2 5-2 7-13 5-29-13-25-26z'))}${stroke('M27 16c3 1 5 3 6 6M29 9c6 1 10 5 11 11M30 2c10 1 16 8 17 17', RED, 2.800)}`),
};

// 배너용: 안내 데스크에서 차분하게 주고받는 거절(✋)·해결(✓)과 환불 영수증, 일정표
export const FUNCTIONAL_HERO_ART = `<svg viewBox="0 0 220 140" width="220" height="140" aria-hidden="true" focusable="false">
    <path d="M22 10h52c6 0 10 4 10 10v24c0 6-4 10-10 10H52L40 66V54H22c-6 0-10-4-10-10V20c0-6 4-10 10-10z" fill="#0D9488" ${S}/>
    <path d="M28 26h40M28 38h24" stroke="${CREAM}" stroke-width="5" stroke-linecap="round"/>
    <path d="M146 10h52c6 0 10 4 10 10v24c0 6-4 10-10 10h-18v12l-12-12h-22c-6 0-10-4-10-10V20c0-6 4-10 10-10z" fill="#FF6648" ${S}/>
    <path d="M159 32l9 10 17-20" fill="none" stroke="${CREAM}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(62 82)"><path d="M-25 38c0-20 8-27 25-27s25 7 25 27z" fill="${YOLK}" ${S}/><circle r="15" fill="${SKIN}" ${S}/><path d="M-15 -1c-3-21 33-21 30 0-6-1-10-4-13-8-4 5-9 8-17 8z" fill="${HAIR}" ${S}/><path d="M-5 6c3 3 7 3 10 0" fill="none" ${S}/>${dot(-5, 1, 1.700)}${dot(5, 1, 1.700)}</g>
    <g transform="translate(158 82)"><path d="M-25 38c0-20 8-27 25-27s25 7 25 27z" fill="#4E93D2" ${S}/><circle r="15" fill="${SKIN}" ${S}/><path d="M-15 1c-4-24 34-24 30 0-2-6-5-9-9-9-6 0-15 0-21 9z" fill="${INK}" ${S}/><path d="M-5 6c3 3 7 3 10 0" fill="none" ${S}/>${dot(-5, 1, 1.700)}${dot(5, 1, 1.700)}</g>
    <rect x="10" y="118" width="200" height="14" rx="6" fill="${WOOD}" ${S}/>
    <path d="M98 84h24v34H98z" fill="${CREAM}" ${S}/><path d="M103 92h14M103 99h9" fill="none" ${T}/><path d="M104 110l4 4 8-9" fill="none" stroke="${LEAF}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
