// Mockup only (classic-tabs, 2026-12-23): three candidate sets of the Classic look's twelve tab pictures, with the subjects of Modern's symbols
// (twod12/module/statsyms.mjs TAB_SYM, v0.0.955). 24 grid. MATS and paint() are copied from twod12/tools/look/classic-icons.mjs (they are not exported):
// four flat tones a material, light from the top left, an outline in the part's darkest tone. If a set is picked, its parts move to that file's TABS.
import { fill, dot, poly, taper, bez, arc } from "../../twod12/tools/look/lib.mjs";
const MATS = {
  steel: ["#8a96a4", "#d6dee7", "#535d6a", "#161b23"], wood: ["#8f5d30", "#c08a4e", "#5a3718", "#1c0f05"], bone: ["#c9bc97", "#f0e7c8", "#8c7d58", "#2c2516"],
  brass: ["#bf8e30", "#efca66", "#7d5814", "#291a03"], leather: ["#7a3f26", "#b06a44", "#4a2212", "#1a0a04"], violet: ["#8c62d8", "#c8aef4", "#55309c", "#170a33"],
  red: ["#b5322c", "#e2725e", "#701613", "#230504"], feather: ["#9a8f80", "#ddd5c6", "#5c5347", "#1d1812"],
  flesh: ["#b9774e", "#e8b084", "#7a4428", "#2a1309"], stone: ["#857b6e", "#b9ae9f", "#544c43", "#1a1612"], flame: ["#e2701e", "#f8cc52", "#a8320e", "#3a0d04"],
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

export const KEYS = ["favorites", "actions", "spells", "effects", "items", "build", "skills", "mastery", "upkeep", "notes", "builder", "loot"];
export const NAMES = { favorites: "Favorites", actions: "Actions", spells: "Spells", effects: "Effects", items: "Inventory", build: "Build", skills: "Skills", mastery: "Mastery", upkeep: "Upkeep", notes: "Notes", builder: "Builder", loot: "Loot" };
export const SUBJECT = { favorites: "a star", actions: "one sword", spells: "a spellbook with a star", effects: "an hourglass", items: "a satchel with a buckle", build: "a figure and two chevrons up", skills: "three skills with their rank pips", mastery: "rank chevrons under a star", upkeep: "a campfire", notes: "a quill in an inkwell", builder: "dividers", loot: "a sack and coins" };
export const SETS = [
  { id: "a", key: "A", name: "Painted", say: "Modern's subjects in Classic's painted materials: steel, brass, leather, wood, cloth. Each tab keeps a color of its own." },
  { id: "b", key: "B", name: "Steel and brass", say: "The same shapes in two materials only, as Modern has two tones: steel where Modern has ink, brass where it has bronze." },
  { id: "c", key: "C", name: "On a plate", say: "Set A's pictures, each on a dark plate with a bronze rim, as a card's picture has its own ground. The subject is a fifth smaller." }
];

const P = a => fill(poly(a)), c = (d, col) => `<path d="${d}" fill="${col}"/>`;
const band = (a, b, w0, w1 = w0) => taper([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], t => w0 + (w1 - w0) * t);
const star = (cx, cy, R, r, n = 5, rot = -90) => Array.from({ length: n * 2 }, (_, i) => { const a = (rot + i * 180 / n) * Math.PI / 180, q = i % 2 ? r : R; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
const ball = (x, y, r) => ({ ball: [x - r * 0.22, y - r * 0.22, r * 0.82, r * 1.2] });
const BIG = { l: 1.1, d: 1.8, k: 3.2 }, MID = { l: 1, d: 1.3, k: 2.3 }, THIN = { l: 0.8, d: 0.8, k: 1.3 };
const chev = (x0, x1, top, th, rise) => [[x0, top + rise], [(x0 + x1) / 2, top], [x1, top + rise], [x1, top + rise + th], [(x0 + x1) / 2, top + th], [x0, top + rise + th]];

// Each picture: (two) => [parts, extra]. two = set B: m(a, b) takes the second material.
const ART = {
  favorites: m => { const S = star(12, 12.7, 11.6, 5), half = x => S.filter(p => (x ? p[0] >= 12 : p[0] <= 12));
    return m.two ? [[[P(half(0)), "steel", BIG], [P(half(1)), "brass", BIG]], ""] : [[[P(S), "brass", { l: 1.2, d: 2, k: 3.4 }]], c("M8.4 9.8l2.6-.5.2.9-2.5.6Z", "#fffdf2")]; },
  actions: m => [[[fill(band([8.6, 15.4], [4.4, 19.6], 2.6)), m("wood", "brass"), THIN],
    [fill(taper([[8, 16], [14, 10], [19.4, 4.6], [22.6, 1.4]], t => (t > 0.8 ? 4.8 * (1 - t) / 0.2 + 0.3 : 4.8))), "steel", { l: 1, d: 1.2, k: 2 }],
    [fill(band([4.4, 11.6], [12.4, 19.6], 2.7)) + dot(3.4, 20.6, 2.3), "brass", THIN]], m.two ? "" : c("M10.6 12.2L19.8 3l.5.5-9.2 9.2Z", "#fffdf2")],
  spells: m => [[[P([[3.4, 18.2], [20.4, 18.2], [20.4, 22.6], [6, 22.6], [3.4, 20.4]]), m("leather", "steel"), THIN], [P([[6.2, 19.4], [20.4, 19.4], [20.4, 21.4], [6.2, 21.4]]), m("bone", "steel"), { l: 0.6, d: 0.5, k: 0.9 }],
    [P([[3.4, 1.4], [18.8, 1.4], [20.4, 3], [20.4, 18.4], [3.4, 18.4]]), m("violet", "steel"), BIG], [P(star(12, 9.9, 6.6, 2.3, 4)), "brass", { l: 0.8, d: 0.9, k: 1.6 }]], ""],
  effects: m => [[[P([[6.2, 4], [17.8, 4], [17.4, 8.2], [13.6, 12], [17.4, 15.8], [17.8, 20], [6.2, 20], [6.6, 15.8], [10.4, 12], [6.6, 8.2]]), m("glass", "steel"), { l: 1, d: 1.5, k: 2.6 }],
    [P([[8.6, 6.8], [15.4, 6.8], [12, 10.6]]) + P([[8, 19.4], [12, 14.6], [16, 19.4]]) + P([[11.5, 10], [12.5, 10], [12.5, 15.4], [11.5, 15.4]]), "brass", { l: 0.5, d: 0.5, k: 0.8 }],
    [P([[3.8, 1], [20.2, 1], [20.2, 4.4], [3.8, 4.4]]) + P([[3.8, 19.6], [20.2, 19.6], [20.2, 23], [3.8, 23]]), m("wood", "steel"), THIN]], ""],
  items: m => [[[`<path fill-rule="evenodd" d="${poly(arc(12, 8.8, 5.6, 0, 180, 14))}${poly(arc(12, 8.8, 3.2, 0, 180, 14))}"/>`, m("leather", "steel"), THIN],
    [P([[2, 10.4], [3.6, 8.4], [20.4, 8.4], [22, 10.4], [22, 20.6], [20.4, 22.6], [3.6, 22.6], [2, 20.6]]), m("leather", "steel"), BIG],
    [P([[2, 10.4], [3.6, 8.4], [20.4, 8.4], [22, 10.4], [22, 12.6], [12, 16.4], [2, 12.6]]), m("wood", "steel"), { l: 1, d: 1.1, k: 1.9 }],
    [P([[9.6, 12.4], [14.4, 12.4], [14.4, 18.6], [9.6, 18.6]]), "brass", THIN]], c("M11.2 14h1.6v3h-1.6Z", "#291a03")],
  build: m => [[[P([[1, 22.6], [1.2, 18.6], [2.8, 15.4], [5.6, 13.4], [11.4, 13.4], [14.2, 15.4], [15.8, 18.6], [16, 22.6]]), m("blue", "steel"), BIG], [dot(8.5, 7.2, 4.4), m("flesh", "steel"), ball(8.5, 7.2, 4.4)],
    [P(chev(14.4, 22.6, 1.6, 3.3, 4.6)) + P(chev(14.4, 22.6, 7.6, 3.3, 4.6)), "brass", { l: 0.8, d: 0.8, k: 1.4 }]], ""],
  skills: m => [[[[4.6, 12, 19.4].map(y => P([[0.6, y - 1.7], [7.6, y - 1.7], [7.6, y + 1.7], [0.6, y + 1.7]])).join(""), m("bone", "steel"), { l: 0.7, d: 0.7, k: 1.2 }],
    [[[4.6, 3], [12, 2], [19.4, 1]].map(([y, n]) => Array.from({ length: n }, (_, i) => dot(11.6 + i * 4.6, y, 2.2)).join("")).join(""), "brass", { l: 0.7, d: 0.7, k: 1.2 }]], ""],
  mastery: m => [[[P(chev(1.6, 22.4, 10, 3.4, 5.2)) + P(chev(1.6, 22.4, 15, 3.4, 5.2)), m("red", "steel"), { l: 0.9, d: 1, k: 1.7 }], [P(star(12, 5.2, 5.2, 2.2)), "brass", { l: 0.8, d: 0.9, k: 1.6 }]], ""],
  upkeep: m => [[[fill(band([2.2, 17.6], [21.8, 22], 3.4)), m("wood", "steel"), THIN], [fill(band([21.8, 17.6], [2.2, 22], 3.4)), m("wood", "steel"), THIN],
    [P([[12, 0.6], [14.6, 4.6], [17.6, 8], [18.8, 12], [17.4, 15.6], [14, 17.8], [10, 17.8], [6.6, 15.6], [5.2, 12], [6.2, 8.4], [8.4, 7], [9.6, 9], [10, 4.6]]), m("flame", "brass"), { l: 1.1, d: 1.6, k: 2.8 }]],
    m.two ? "" : c(poly([[12, 8.4], [14.4, 12], [13.8, 15.6], [12, 16.6], [10.2, 15.6], [9.6, 12.6]]), "#f8cc52") + c(poly([[12, 12.2], [13, 14.4], [12, 15.8], [11, 14.4]]), "#fff6d8")],
  notes: m => [[[fill(taper(bez([10.4, 14], [12, 9.4], [16, 5], [22.6, 0.8], 24), t => 1.2 + 7 * Math.sin(Math.PI * t ** 0.75) ** 0.8)), m("feather", "steel"), { l: 1, d: 1.5, k: 2.6 }],
    [P([[7.4, 11.8], [14.6, 11.8], [14.6, 15], [7.4, 15]]), "brass", THIN], [P([[6.4, 14.6], [15.6, 14.6], [18.8, 22.8], [3.2, 22.8]]), m("blue", "brass"), { l: 1, d: 1.4, k: 2.4 }]],
    m.two ? "" : `<path d="M12.4 10.6L21.2 2" fill="none" stroke="#2c2516" stroke-width=".8" stroke-linecap="round"/>`],
  builder: m => [[[fill(band([10.6, 5], [5, 22.8], 3.4, 1.2)) + fill(band([13.4, 5], [19, 22.8], 3.4, 1.2)), "steel", { l: 0.9, d: 1, k: 1.7 }],
    [fill(taper(bez([7.6, 14.4], [10, 16.6], [14, 16.6], [16.4, 14.4], 10), () => 2.2)), "brass", THIN], [dot(12, 4.2, 3.3), "brass", ball(12, 4.2, 3.3)]], ""],
  loot: m => [[[P([[5, 1.2], [9, 3.8], [13, 1.2], [12, 8], [6, 8]]), m("bone", "steel"), THIN],
    [P([[7.6, 7.6], [3.8, 10.8], [1.6, 14.8], [1.4, 18.6], [3, 21.4], [6.4, 22.8], [11.6, 22.8], [15, 21.4], [16.6, 18.6], [16.4, 14.8], [14.2, 10.8], [10.4, 7.6]]), m("bone", "steel"), BIG],
    [fill(band([5.4, 7.6], [12.6, 7.6], 2.2)), m("leather", "steel"), { l: 0.6, d: 0.6, k: 1 }],
    [dot(19.4, 11.2, 2.9), "brass", ball(19.4, 11.2, 2.9)], [dot(18.6, 18.8, 3.7), "brass", ball(18.6, 18.8, 3.7)]], ""]
};
const mat = two => Object.assign((a, b) => (two ? b : a), { two });
const plate = id => `<defs><radialGradient id="G-${id}" cx=".25" cy=".2" r="1"><stop offset="0" stop-color="#4a3420"/><stop offset=".6" stop-color="#22160d"/><stop offset="1" stop-color="#120b06"/></radialGradient></defs>`
  + `<rect x=".4" y=".4" width="23.2" height="23.2" rx="3.4" fill="#0b0806"/><rect x="1.1" y="1.1" width="21.8" height="21.8" rx="2.8" fill="#7d5814"/><path d="M1.1 20V3.9A2.8 2.8 0 0 1 3.9 1.1H20L18.6 2.5H4.4A1.9 1.9 0 0 0 2.5 4.4V18.6Z" fill="#efca66"/><rect x="2" y="2" width="20" height="20" rx="2" fill="url(#G-${id})"/>`;
/** One picture's markup inside a 24 x 24 viewBox. */
export function inner(set, k) {
  const [parts, extra] = ART[k](mat(set === "b")), id = `${set}${k}`;
  if (set !== "c") return paint(id, parts, extra);
  return plate(id) + `<g transform="translate(12 12) scale(.8) translate(-12 -12)">${paint(id, parts, extra)}</g>`;
}
export const svg = (set, k, px = 96) => `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24">${inner(set, k)}</svg>`;
