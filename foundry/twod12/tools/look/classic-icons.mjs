// The looks' art (v0.0.926), read by tools/gen-look-icons.mjs. Started as a copy of the approved mockup; this file is the one in use now.
// Copied from ../painted-sheet/icons.mjs for the Classic look; BODY holds three candidates for Body (ICONS.body is the one picked).
// Painted icons for the attribute and modifier tiles (drawn to be shown at 32 px) and the ten tabs (22 px), variations B and C, in the damage icons' way: four flat tones a material, light from the
// top left, an outline in the part's darkest tone. The paint function is round 3's (../damage-icons/round-3/set-g.mjs), copied. Mockup only.
import { fill, dot, circ, poly, taper, bez, turn, arc } from "./lib.mjs";
const MATS = {
  steel: ["#8a96a4", "#d6dee7", "#535d6a", "#161b23"], wood: ["#8f5d30", "#c08a4e", "#5a3718", "#1c0f05"], bone: ["#c9bc97", "#f0e7c8", "#8c7d58", "#2c2516"],
  brass: ["#bf8e30", "#efca66", "#7d5814", "#291a03"], leather: ["#7a3f26", "#b06a44", "#4a2212", "#1a0a04"], violet: ["#8c62d8", "#c8aef4", "#55309c", "#170a33"],
  red: ["#b5322c", "#e2725e", "#701613", "#230504"], feather: ["#9a8f80", "#ddd5c6", "#5c5347", "#1d1812"],
  flesh: ["#b9774e", "#e8b084", "#7a4428", "#2a1309"], fur: ["#7c848e", "#c6cdd5", "#474e58", "#12161b"], stone: ["#857b6e", "#b9ae9f", "#544c43", "#1a1612"], flame: ["#e2701e", "#f8cc52", "#a8320e", "#3a0d04"],
  blue: ["#3f66b0", "#8fb2ee", "#24407c", "#0a1530"], iron: ["#6f7a86", "#c3ccd6", "#414a56", "#10141a"],
  glass: ["#8fb0b8", "#dff0f2", "#4f7078", "#142226"], green: ["#4f8a3c", "#9ccc7a", "#2c5420", "#0c1c08"]
};
const paint = (id, parts, extra = "") => parts.map(([m, mat, o = {}], i) => {
  const p = `P-${id}-${i}`, [b, l, d, k] = MATS[mat], L = o.l ?? 1.1, D = o.d ?? 2, K = (o.k ?? 3.6) * 0.72;
  const cut = (n, inner) => `<mask id="${p}${n}"><use href="#${p}" fill="#fff"/>${inner}</mask>`, sh = v => `<use href="#${p}" fill="#000" transform="translate(${v} ${v})"/>`, ball = r => `<circle cx="${o.ball[0]}" cy="${o.ball[1]}" r="${r}" fill="#000"/>`;
  return `<defs><g id="${p}">${m}</g>${cut("l", sh(L))}${cut("d", o.ball ? ball(o.ball[2]) : sh(-D))}${cut("k", o.ball ? ball(o.ball[3]) : sh(-K))}</defs>`
    + `<use href="#${p}" transform="translate(.5 .5)" fill="${k}" stroke="${k}" stroke-width="1.5" stroke-linejoin="round"/><use href="#${p}" fill="${k}" stroke="${k}" stroke-width="0.8" stroke-linejoin="round"/>`
    + `<use href="#${p}" fill="${b}"/><rect width="24" height="24" fill="${d}" mask="url(#${p}d)"/><rect width="24" height="24" fill="${k}" mask="url(#${p}k)"/><rect width="24" height="24" fill="${l}" mask="url(#${p}l)"/>`;
}).join("") + extra;
const c = (d, col) => `<path d="${d}" fill="${col}"/>`;
const s = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const band = (a, b, w) => taper([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], () => w);
const THIN = { l: 0.8, d: 0.7, k: 1.15 };
const seg = (a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
const mx = a => a.map(([x, y]) => [24 - x, y]);
const sword = (m, id) => [[fill(poly(m(turn([[10.6, 14.4], [13.4, 14.4], [13.2, 19.6], [10.8, 19.6]], 45, 12, 12)))), "wood", THIN], [fill(poly(m(turn([[10.3, 14.6], [10.5, 1.4], [12, -2.6], [13.5, 1.4], [13.7, 14.6]], 45, 12, 12)))), "steel", { l: 0.8, d: 1, k: 1.6 }], [fill(poly(m(turn([[7.4, 13.6], [16.6, 13.6], [16.2, 15.6], [7.8, 15.6]], 45, 12, 12)))) + `<circle cx="${m([[6.2, 17.8]])[0][0]}" cy="17.8" r="1.7"/>`, "brass", THIN]];
const id = a => a;
export const ICONS = {
  // a bent arm, a leather bracer at the wrist
  body: null,
  mind: paint("mind", [[fill(poly([[1.6, 6.4], [12, 8.6], [22.4, 6.4], [22.4, 20], [12, 22.2], [1.6, 20]])), "leather", THIN], [fill(poly([[2.8, 4.4], [12, 6.8], [12, 20.4], [2.8, 18]])), "bone", { l: 1, d: 1, k: 1.8 }], [fill(poly([[21.2, 4.4], [12, 6.8], [12, 20.4], [21.2, 18]])), "bone", { l: 1, d: 2.4, k: 4.4 }], [fill(poly([[15.6, 5.8], [17.8, 5.2], [17.8, 12.4], [16.7, 11], [15.6, 13]])), "red", THIN]], s("M4.8 8.4l5 1.2M4.8 11.4l5 1.2M4.8 14.4l5 1.2M14 13.6l5.2-1.3M14 16.4l5.2-1.3", "#5a4a30", 0.8)),
  appeal: paint("appeal", [[fill(poly([[2.2, 7], [6.8, 12], [9.4, 4.4], [12, 11.4], [14.6, 4.4], [17.2, 12], [21.8, 7], [20, 20.4], [4, 20.4]])), "brass", { d: 1.6, k: 3 }]], c(circ(12, 16.2, 1.9), "#701613") + c(circ(11.6, 15.8, 1), "#e2725e") + c(circ(6.6, 16.6, 1.1), "#17306e") + c(circ(17.4, 16.6, 1.1), "#17306e") + c(circ(9.4, 4.2, 1.2), "#efca66") + c(circ(14.6, 4.2, 1.2), "#efca66") + c("M4.6 9.6l1.4 1.6l-.5.5l-1.5-1.5Z", "#fffdf2") + s("M5.2 18.6h13.6", "#291a03", 0.7)),
  // a wolf's head, from the front
  instinct: paint("instinct", [[fill(poly([[3.8, 1.4], [9, 6], [12, 5], [15, 6], [20.2, 1.4], [20.6, 8.6], [22.2, 13.2], [18.8, 15.6], [15.8, 20.8], [12, 22.8], [8.2, 20.8], [5.2, 15.6], [1.8, 13.2], [3.4, 8.6]])), "fur", { l: 1.1, d: 2, k: 3.6 }],
    [fill(poly([[10.2, 12.6], [13.8, 12.6], [15.2, 19.6], [12, 21.6], [8.8, 19.6]])), "bone", { l: 0.8, d: 1, k: 1.8 }]], c(poly([[5.2, 4], [8, 6.6], [5.6, 8]]), "#12161b") + c(poly([[18.8, 4], [16, 6.6], [18.4, 8]]), "#12161b")
    + c(poly([[5.8, 10.4], [9.8, 11.4], [9.4, 12.8], [7, 12.6]]), "#12161b") + c(poly([[18.2, 10.4], [14.2, 11.4], [14.6, 12.8], [17, 12.6]]), "#12161b") + c(poly([[7, 11.1], [9.2, 11.7], [9, 12.3], [7.4, 12.1]]), "#f0b830") + c(poly([[17, 11.1], [14.8, 11.7], [15, 12.3], [16.6, 12.1]]), "#f0b830")
    + c(poly([[10.4, 17], [13.6, 17], [12, 19.4]]), "#12161b") + s("M12 19.4v1.6", "#12161b", 0.8)),
  weapon: paint("weapon", [[fill(band([8.4, 15.6], [4.8, 19.2], 2.2)), "wood", THIN], [fill(taper(seg([8.6, 15.4], [21.8, 2.2]), t => t > 0.88 ? 3.6 * (1 - t) / 0.12 + 0.2 : 4 - 0.4 * t)), "steel", { l: 0.9, d: 1.1, k: 1.8 }], [fill(band([5.2, 11.8], [12.2, 18.8], 2.2)) + dot(3.6, 20.4, 1.9), "brass", THIN]], s("M10.4 13.6L19.4 4.6", "#535d6a", 0.7) + s("M10 13L19.6 3.6", "#fffdf2", 0.6)),
  power: paint("power", [[fill(poly([[7, 17.2], [17, 17.2], [19, 22.2], [5, 22.2]])) + fill(poly([[4.6, 9.4], [6.6, 9], [8.4, 17.4], [6.4, 17.6]])) + fill(poly([[19.4, 9.4], [17.4, 9], [15.6, 17.4], [17.6, 17.6]])), "brass", { l: 0.9, d: 1, k: 1.8 }], [dot(12, 9.6, 7.4), "violet", { ball: [9.4, 7, 6.2, 8.8] }]], c(circ(9.2, 6.8, 1.3), "#fffdf2") + s("M9 11.6c1.6 1.6 4.4 1.4 5.6-.6", "#c8aef4", 0.8)),
  // a signet ring, its face a red stone
  signature: paint("signature", [[`<path fill-rule="evenodd" d="${circ(12, 14.6, 7.8)}${circ(12, 14.6, 4.9)}"/>`, "brass", { l: 1, d: 1.6, k: 3 }], [fill(poly([[6.6, 4.4], [8.6, 2.2], [15.4, 2.2], [17.4, 4.4], [17.2, 8.6], [15.2, 10.4], [8.8, 10.4], [6.8, 8.6]])), "brass", { l: 0.9, d: 1.2, k: 2.2 }], [fill(poly([[8.8, 5], [9.8, 3.8], [14.2, 3.8], [15.2, 5], [15.1, 7.6], [14, 8.8], [10, 8.8], [8.9, 7.6]])), "red", { l: 0.8, d: 1, k: 1.8 }]], c("M10 5.2l1.4-.6.3.6-1.4.7Z", "#fffdf2"))
};
// Three candidates for Body. a: a raised fist and forearm from the front; b: a flexed arm, the fist and the elbow apart; c: a bare torso with a belt.
export const BODY = {
  a: paint("bodyA", [[fill(poly([[8.4, 22.6], [8.8, 15], [9.2, 12], [14.8, 12], [15.6, 15], [16.4, 22.6]])), "flesh", { l: 1, d: 1.8, k: 3.2 }],
    [fill(poly([[5.4, 4.6], [6.6, 2.6], [8.8, 2.2], [9.6, 1.4], [12, 1.2], [12.8, 1.8], [15, 1.6], [16, 2.6], [17.8, 3], [18.8, 5], [18.6, 10.6], [17, 13.2], [8, 13.4], [5.6, 11.2]])), "flesh", { l: 1.1, d: 2.2, k: 4 }],
    [fill(poly([[8.6, 13.6], [15.6, 13.4], [16, 16.2], [8.4, 16.6]])), "leather", THIN]],
    s("M9.4 2.4v5.2M12.6 1.8v5.6M15.6 2.2v5.4", "#2a1309", 0.9) + s("M6 9.4c2.4-2 6.6-2.2 9.6-1.2 1.4.6 1.6 2.4.2 3.2-2 .8-4.6.6-6.6.2", "#2a1309", 0.9) + c("M6.8 5.2l1.2-1.6.6.4-1.2 1.7Z", "#fff3dc")),
  b: paint("bodyB", [[fill(poly([[3, 2.4], [5, 1.2], [9.2, 1.3], [10.6, 3], [10.4, 6.2], [9, 7.6], [8.9, 9.4], [9.8, 12.8], [11.8, 9.6], [14.6, 8], [18.4, 8.6], [21.4, 11.6], [22.6, 16], [22, 21.2], [13, 22.6], [5.2, 22.4], [1.8, 20.2], [1.6, 15], [3.4, 10.4], [4.4, 7.8], [2.8, 6.2], [2.6, 3.6]])), "flesh", { l: 1.1, d: 2.2, k: 4 }],
    [dot(15.8, 13.4, 5.2), "flesh", { ball: [14.2, 11.6, 4.6, 6.4] }]],
    s("M4.4 7.8h4.6M5.2 1.6v3M7.4 1.5v3.1M2.9 4.7h7.4", "#2a1309", 0.8) + s("M9.8 12.8c.2 2.4 1 4.2 2.4 5.6", "#2a1309", 0.9) + c("M13 10.4l2.2-.8.3.7-2.2.9Z", "#fff3dc")),
  c: paint("bodyC", [
    // the arms first (cut at the elbow), then the chest over them, so each arm keeps its own outline against the ribs
    [fill(poly([[4.8, 5.2], [2.4, 6.6], [1.2, 9.6], [1.4, 14.2], [4.8, 14.6], [5.6, 11.4], [6.6, 9]])), "flesh", { l: 1, d: 1.2, k: 2.2 }],
    [fill(poly([[19.2, 5.2], [21.6, 6.6], [22.8, 9.6], [22.6, 14.2], [19.2, 14.6], [18.4, 11.4], [17.4, 9]])), "flesh", { l: 0.8, d: 1.1, k: 1.9 }],
    [fill(poly([[10, 0.8], [14, 0.8], [14.3, 3.2], [16.6, 4.2], [19.4, 5], [18.6, 9.4], [17.6, 12.6], [16.9, 16], [16.8, 19.2], [7.2, 19.2], [7.1, 16], [6.4, 12.6], [5.4, 9.4], [4.6, 5], [7.4, 4.2], [9.7, 3.2]])), "flesh", { l: 1.1, d: 1.5, k: 2.5 }],
    [fill(poly([[6.4, 18.6], [17.6, 18.6], [18, 22.8], [6, 22.8]])), "leather", { l: 1.2, d: 0.6, k: 0.9 }], [fill(poly([[10.4, 18.9], [13.6, 18.9], [13.6, 22.5], [10.4, 22.5]])), "brass", THIN]],
    s("M8 5.6l3 1M16 5.6l-3 1", "#7a4428", 0.7) + s("M6.6 9.6c1.4 1.9 3.9 1.9 5.4.2 1.5 1.7 4 1.7 5.4-.2", "#2a1309", 0.9) + s("M12 6.8v3", "#2a1309", 0.7)
    + s("M9.8 13h4.4M10 15.4h4M12 12.2v4", "#5a3018", 0.7) + c(circ(12, 17.4, 0.6), "#2a1309") + c(circ(8.9, 9.2, 0.5), "#7a4428") + c(circ(15.1, 9.2, 0.5), "#7a4428")
    + c("M6 5.6l2.2-.8.3.7-2.2.9Z", "#fff3dc") + c("M11.3 19.9h1.4v1.6h-1.4z", "#291a03"))
};
export const BODY_PICK = "c";
ICONS.body = BODY[BODY_PICK];
// The sheets' twelve tabs, by the tab's key (v0.0.960, Lucas: "Build A"; foundry/mockups/classic-tabs, set A): the subjects of Modern's symbols
// (module/statsyms.mjs TAB_SYM), painted. A change of subject is made in both.
const P = a => fill(poly(a));
const star = (cx, cy, R, r, n = 5, rot = -90) => Array.from({ length: n * 2 }, (_, i) => { const a = (rot + i * 180 / n) * Math.PI / 180, q = i % 2 ? r : R; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
const shade = (x, y, r) => ({ ball: [x - r * 0.22, y - r * 0.22, r * 0.82, r * 1.2] });
const beam = (a, b, w0, w1 = w0) => taper([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], t => w0 + (w1 - w0) * t);
const chev = (x0, x1, top, th, rise) => [[x0, top + rise], [(x0 + x1) / 2, top], [x1, top + rise], [x1, top + rise + th], [(x0 + x1) / 2, top + th], [x0, top + rise + th]];
const BIG = { l: 1.1, d: 1.8, k: 3.2 }, THINB = { l: 0.8, d: 0.8, k: 1.3 };
export const TABS = {
  favorites: paint("t-favorites", [[P(star(12, 12.7, 11.6, 5)), "brass", { l: 1.2, d: 2, k: 3.4 }]], c("M8.4 9.8l2.6-.5.2.9-2.5.6Z", "#fffdf2")),
  actions: paint("t-actions", [[fill(beam([8.6, 15.4], [4.4, 19.6], 2.6)), "wood", THINB],
    [fill(taper([[8, 16], [14, 10], [19.4, 4.6], [22.6, 1.4]], t => (t > 0.8 ? 4.8 * (1 - t) / 0.2 + 0.3 : 4.8))), "steel", { l: 1, d: 1.2, k: 2 }],
    [fill(beam([4.4, 11.6], [12.4, 19.6], 2.7)) + dot(3.4, 20.6, 2.3), "brass", THINB]], c("M10.6 12.2L19.8 3l.5.5-9.2 9.2Z", "#fffdf2")),
  spells: paint("t-spells", [[P([[3.4, 18.2], [20.4, 18.2], [20.4, 22.6], [6, 22.6], [3.4, 20.4]]), "leather", THINB], [P([[6.2, 19.4], [20.4, 19.4], [20.4, 21.4], [6.2, 21.4]]), "bone", { l: 0.6, d: 0.5, k: 0.9 }],
    [P([[3.4, 1.4], [18.8, 1.4], [20.4, 3], [20.4, 18.4], [3.4, 18.4]]), "violet", BIG], [P(star(12, 9.9, 6.6, 2.3, 4)), "brass", { l: 0.8, d: 0.9, k: 1.6 }]]),
  effects: paint("t-effects", [[P([[6.2, 4], [17.8, 4], [17.4, 8.2], [13.6, 12], [17.4, 15.8], [17.8, 20], [6.2, 20], [6.6, 15.8], [10.4, 12], [6.6, 8.2]]), "glass", { l: 1, d: 1.5, k: 2.6 }],
    [P([[8.6, 6.8], [15.4, 6.8], [12, 10.6]]) + P([[8, 19.4], [12, 14.6], [16, 19.4]]) + P([[11.5, 10], [12.5, 10], [12.5, 15.4], [11.5, 15.4]]), "brass", { l: 0.5, d: 0.5, k: 0.8 }],
    [P([[3.8, 1], [20.2, 1], [20.2, 4.4], [3.8, 4.4]]) + P([[3.8, 19.6], [20.2, 19.6], [20.2, 23], [3.8, 23]]), "wood", THINB]]),
  items: paint("t-items", [[`<path fill-rule="evenodd" d="${poly(arc(12, 8.8, 5.6, 0, 180, 14))}${poly(arc(12, 8.8, 3.2, 0, 180, 14))}"/>`, "leather", THINB],
    [P([[2, 10.4], [3.6, 8.4], [20.4, 8.4], [22, 10.4], [22, 20.6], [20.4, 22.6], [3.6, 22.6], [2, 20.6]]), "leather", BIG],
    [P([[2, 10.4], [3.6, 8.4], [20.4, 8.4], [22, 10.4], [22, 12.6], [12, 16.4], [2, 12.6]]), "wood", { l: 1, d: 1.1, k: 1.9 }],
    [P([[9.6, 12.4], [14.4, 12.4], [14.4, 18.6], [9.6, 18.6]]), "brass", THINB]], c("M11.2 14h1.6v3h-1.6Z", "#291a03")),
  build: paint("t-build", [[P([[1, 22.6], [1.2, 18.6], [2.8, 15.4], [5.6, 13.4], [11.4, 13.4], [14.2, 15.4], [15.8, 18.6], [16, 22.6]]), "blue", BIG], [dot(8.5, 7.2, 4.4), "flesh", shade(8.5, 7.2, 4.4)],
    [P(chev(14.4, 22.6, 1.6, 3.3, 4.6)) + P(chev(14.4, 22.6, 7.6, 3.3, 4.6)), "brass", { l: 0.8, d: 0.8, k: 1.4 }]]),
  skills: paint("t-skills", [[[4.6, 12, 19.4].map(y => P([[0.6, y - 1.7], [7.6, y - 1.7], [7.6, y + 1.7], [0.6, y + 1.7]])).join(""), "bone", { l: 0.7, d: 0.7, k: 1.2 }],
    [[[4.6, 3], [12, 2], [19.4, 1]].map(([y, n]) => Array.from({ length: n }, (_, i) => dot(11.6 + i * 4.6, y, 2.2)).join("")).join(""), "brass", { l: 0.7, d: 0.7, k: 1.2 }]]),
  mastery: paint("t-mastery", [[P(chev(1.6, 22.4, 10, 3.4, 5.2)) + P(chev(1.6, 22.4, 15, 3.4, 5.2)), "red", { l: 0.9, d: 1, k: 1.7 }], [P(star(12, 5.2, 5.2, 2.2)), "brass", { l: 0.8, d: 0.9, k: 1.6 }]]),
  upkeep: paint("t-upkeep", [[fill(beam([2.2, 17.6], [21.8, 22], 3.4)), "wood", THINB], [fill(beam([21.8, 17.6], [2.2, 22], 3.4)), "wood", THINB],
    [P([[12, 0.6], [14.6, 4.6], [17.6, 8], [18.8, 12], [17.4, 15.6], [14, 17.8], [10, 17.8], [6.6, 15.6], [5.2, 12], [6.2, 8.4], [8.4, 7], [9.6, 9], [10, 4.6]]), "flame", { l: 1.1, d: 1.6, k: 2.8 }]],
    c(poly([[12, 8.4], [14.4, 12], [13.8, 15.6], [12, 16.6], [10.2, 15.6], [9.6, 12.6]]), "#f8cc52") + c(poly([[12, 12.2], [13, 14.4], [12, 15.8], [11, 14.4]]), "#fff6d8")),
  notes: paint("t-notes", [[fill(taper(bez([10.4, 14], [12, 9.4], [16, 5], [22.6, 0.8], 24), t => 1.2 + 7 * Math.sin(Math.PI * t ** 0.75) ** 0.8)), "feather", { l: 1, d: 1.5, k: 2.6 }],
    [P([[7.4, 11.8], [14.6, 11.8], [14.6, 15], [7.4, 15]]), "brass", THINB], [P([[6.4, 14.6], [15.6, 14.6], [18.8, 22.8], [3.2, 22.8]]), "blue", { l: 1, d: 1.4, k: 2.4 }]],
    `<path d="M12.4 10.6L21.2 2" fill="none" stroke="#2c2516" stroke-width=".8" stroke-linecap="round"/>`),
  builder: paint("t-builder", [[fill(beam([10.6, 5], [5, 22.8], 3.4, 1.2)) + fill(beam([13.4, 5], [19, 22.8], 3.4, 1.2)), "steel", { l: 0.9, d: 1, k: 1.7 }],
    [fill(taper(bez([7.6, 14.4], [10, 16.6], [14, 16.6], [16.4, 14.4], 10), () => 2.2)), "brass", THINB], [dot(12, 4.2, 3.3), "brass", shade(12, 4.2, 3.3)]]),
  loot: paint("t-loot", [[P([[5, 1.2], [9, 3.8], [13, 1.2], [12, 8], [6, 8]]), "bone", THINB],
    [P([[7.6, 7.6], [3.8, 10.8], [1.6, 14.8], [1.4, 18.6], [3, 21.4], [6.4, 22.8], [11.6, 22.8], [15, 21.4], [16.6, 18.6], [16.4, 14.8], [14.2, 10.8], [10.4, 7.6]]), "bone", BIG],
    [fill(beam([5.4, 7.6], [12.6, 7.6], 2.2)), "leather", { l: 0.6, d: 0.6, k: 1 }],
    [dot(19.4, 11.2, 2.9), "brass", shade(19.4, 11.2, 2.9)], [dot(18.6, 18.8, 3.7), "brass", shade(18.6, 18.8, 3.7)]])
};
// The ten stat symbols, painted: the same subjects as the live line drawings (module/statsyms.mjs), to be shown at 16 to 18 px.
// AD a steel shield with a brass boss, Guard a blue shield with a brass chevron, WD a talisman on its cord; Resistance and Weakness are wooden
// shields (half plated; split by a crack), Immunity a barred ring: no two share a silhouette and a color.
const SH = [[3.6, 2.8], [20.4, 2.8], [20.4, 11.4], [19.2, 15.4], [16.4, 18.8], [12, 21.6], [7.6, 18.8], [4.8, 15.4], [3.6, 11.4]];
export const STATS = {
  ad: paint("sAd", [[fill(poly(SH)), "steel", { l: 1.1, d: 1.6, k: 2.8 }], [dot(12, 10.6, 3.7), "brass", { ball: [10.9, 9.5, 3.1, 4.4] }]], c("M5.6 4.8l3-.1.1.8-3 .2Z", "#fffdf2")),
  guard: paint("sGd", [[fill(poly(SH)), "blue", { l: 1.1, d: 1.6, k: 2.8 }], [fill(poly([[6.4, 7.6], [12, 13], [17.6, 7.6], [17.6, 11.2], [12, 16.6], [6.4, 11.2]])), "brass", THIN]], c("M5.6 4.8l3-.1.1.8-3 .2Z", "#fffdf2")),
  wd: paint("sWd", [[fill(band([6.4, 1.4], [11.6, 8.6], 1.9)) + fill(band([17.6, 1.4], [12.4, 8.6], 1.9)), "leather", THIN], [dot(12, 14.6, 7), "brass", { ball: [10.2, 12.8, 6, 8.2] }], [dot(12, 14.6, 3.3), "violet", { ball: [11, 13.6, 2.6, 3.8] }]], c(circ(10.8, 13.4, 0.8), "#fffdf2")),
  speed: paint("sSp", [[fill(poly([[6.8, 19.2], [21.8, 19.2], [21.8, 22], [6.8, 22]])), "wood", THIN], [fill(poly([[7.2, 3], [14, 3], [14.2, 10.6], [19.4, 13.4], [21.2, 15.8], [21.4, 19.6], [7.2, 19.6]])), "leather", { l: 1.1, d: 1.5, k: 2.6 }], [fill(poly([[6.4, 1.6], [14.8, 1.6], [14.8, 5.6], [6.4, 5.6]])), "bone", THIN]], s("M8.4 12.4h5.2", "#291a03", 1) + c("M9.4 11.4h3v2h-3z", "#efca66")),
  reach: paint("sRe", [[fill(band([2.6, 21.4], [13.6, 10.4], 2.3)), "wood", THIN], [fill(poly([[22, 2], [20, 9.2], [15.8, 12.2], [12.6, 11.4], [11.8, 8.2], [14.8, 4]])), "steel", { l: 0.9, d: 1.2, k: 2.2 }], [fill(band([10.6, 10.6], [13.4, 13.4], 2.4)), "brass", THIN]], s("M13.6 10.4L20.6 3.4", "#535d6a", 0.7)),
  size: paint("sSz", [[fill(poly([[2.4, 2], [7, 2], [7, 22], [2.4, 22]])), "bone", THIN], [fill(poly([[11.4, 9.8], [19.6, 9.8], [21, 15.4], [18.2, 15.8], [17.8, 22], [13.2, 22], [12.8, 15.8], [10, 15.4]])), "leather", { l: 1, d: 1.3, k: 2.2 }], [dot(15.5, 5.6, 2.9), "flesh", { ball: [14.6, 4.8, 2.3, 3.4] }]], s("M4.4 5.4h2.6M5.2 8.8h1.8M4.4 12.2h2.6M5.2 15.6h1.8M4.4 19h2.6", "#2c2516", 0.9)),
  steady: paint("sSt", [[`<path fill-rule="evenodd" d="${circ(12, 4.2, 3.1)}${circ(12, 4.2, 1.3)}"/>` + fill(poly([[10.8, 6.6], [13.2, 6.6], [13.2, 20.4], [10.8, 20.4]])) + fill(poly([[6.8, 8.8], [17.2, 8.8], [17.2, 11.2], [6.8, 11.2]])) + fill(poly([[2.6, 12.2], [5.6, 12.8], [6.8, 16.2], [9.4, 18.2], [12, 18.8], [14.6, 18.2], [17.2, 16.2], [18.4, 12.8], [21.4, 12.2], [20.8, 16.8], [17.8, 20.6], [12, 22.6], [6.2, 20.6], [3.2, 16.8]])), "steel", { l: 0.9, d: 1.1, k: 2 }]]),
  immune: paint("sIm", [[`<path fill-rule="evenodd" d="${circ(12, 12, 10.4)}${circ(12, 12, 6.6)}"/>` + fill(band([6, 18], [18, 6], 3.2)), "brass", { l: 1, d: 1.3, k: 2.2 }]]),
  resist: paint("sRs", [[fill(poly(SH)), "wood", { l: 1.1, d: 1.6, k: 2.8 }], [fill(poly([[3.6, 2.8], [12, 2.8], [12, 21.6], [7.6, 18.8], [4.8, 15.4], [3.6, 11.4]])), "steel", { l: 1, d: 1.2, k: 2 }]], c(circ(8, 6.4, 0.9), "#10141a") + c(circ(8, 13.4, 0.9), "#10141a") + s("M14.8 5v13.2M17.6 5v10.4", "#5a3718", 0.7)),
  weak: paint("sWk", [[fill(poly([[3.6, 2.8], [12.6, 2.8], [9.6, 8.6], [13.4, 11.2], [10.4, 15.8], [11.2, 21.2], [7.6, 18.8], [4.8, 15.4], [3.6, 11.4]])), "wood", { l: 1, d: 1.2, k: 2 }], [fill(poly([[15, 3.4], [21.4, 3.4], [21.4, 12], [20.2, 16], [17.4, 19.4], [13.6, 21.8], [12.8, 16.2], [15.8, 11.4], [12, 8.8]])), "wood", { l: 1, d: 1.6, k: 2.8 }]], s("M6.4 5.6v8.6M17.8 6v9", "#5a3718", 0.7))
};
export const STAT_ORDER = ["guard", "ad", "wd", "speed", "reach", "size", "steady", "immune", "resist", "weak"];
export const svgOf = (k, set = ICONS) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${set[k]}</svg>`;
export const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
// The HUD's hand slot (13 px): bold silhouettes with thick parts. The sword is ICONS.weapon.
export const HANDS = {
  bow: paint("hBow", [[fill(band([6.4, 1.6], [6.4, 22.4], 1.7)), "bone", THIN], [fill(taper(bez([6, 1.8], [23, 5], [23, 19], [6, 22.2], 18), t => 2.2 + 2 * Math.sin(Math.PI * t))), "wood", { l: 1, d: 1.2, k: 2 }], [fill(poly([[16.4, 9.2], [20.6, 9.6], [20.6, 14.4], [16.4, 14.8]])), "leather", THIN]]),
  crossbow: paint("hXb", [[fill(band([2.2, 8.6], [12, 15], 1.6)) + fill(band([21.8, 8.6], [12, 15], 1.6)), "bone", THIN], [fill(poly([[10.2, 1], [13.8, 1], [14, 16], [15, 22.6], [9, 22.6], [10, 16]])), "wood", { l: 1, d: 1.1, k: 1.9 }], [fill(taper(bez([1.2, 9.4], [5, 3], [19, 3], [22.8, 9.4], 18), t => 1.8 + 1.6 * Math.sin(Math.PI * t))), "steel", { l: 0.9, d: 1, k: 1.6 }]], c("M11 13.6h2v3h-2z", "#efca66")),
  firearm: paint("hGun", [[fill(poly([[1, 5.6], [14, 5.6], [14, 10], [1, 10]])), "steel", { l: 0.9, d: 1.1, k: 1.8 }], [fill(poly([[7.6, 8.4], [16.6, 4.8], [20, 5.4], [23, 9.6], [22.4, 21.8], [17.4, 22], [17, 13.6], [7.6, 12.6]])), "wood", { l: 1, d: 1.4, k: 2.4 }], [fill(poly([[14.2, 1.6], [17.6, 2.4], [17.2, 7], [14.4, 7]])), "brass", THIN]], s("M10.4 13c.2 3.2 2.8 4.4 6 2.6", "#291a03", 1.3)),
  pick: paint("hPick", [[fill(band([6.4, 22.4], [15, 5.4], 3.4)), "wood", THIN], [fill(poly([[9, 1.6], [16, 2.8], [21.6, 1.8], [22.4, 7.4], [16.4, 8.2], [11.4, 7], [6.6, 9], [3.6, 12.6], [1.4, 17.4], [1.6, 10.4], [4.4, 4.6]])), "steel", { l: 1, d: 1.2, k: 2 }]], c("M6.4 4.4l2.4-1.2.4.8-2.4 1.2Z", "#fffdf2"))
};
