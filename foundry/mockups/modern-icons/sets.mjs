// Modern sheet icons, four sets (mockup only): 12 tabs and 10 stat symbols each, drawn on a 24 grid. Nothing here is loaded by the system.
//   A Solid: one-color silhouettes with a few cuts.      B Two-tone: ink, one part in the bronze accent.
//   C Heavy line: a 2.4 stroke (2 px at 20 px), lines on a 1.2 lattice.      D Badge: the symbol cut out of a solid tile.
// Ink is currentColor; the accent is the CSS variable --acc. svg(set, key) gives a whole <svg>; runs in Node and in the browser.
export const TABS = ["favorites", "actions", "spells", "effects", "items", "build", "skills", "mastery", "upkeep", "notes", "builder", "loot"];
export const STATS = ["guard", "ad", "wd", "speed", "reach", "size", "steady", "immune", "resist", "weak"];
export const KEYS = [...TABS, ...STATS];
export const NAMES = { favorites: "Favorites", actions: "Actions", spells: "Spells", effects: "Effects", items: "Inventory", build: "Build", skills: "Skills", mastery: "Mastery", upkeep: "Upkeep", notes: "Notes", builder: "Builder", loot: "Loot",
  guard: "Guard", ad: "AD", wd: "WD", speed: "Speed", reach: "Reach", size: "Size", steady: "Steady", immune: "Immunity", resist: "Resistance", weak: "Weakness" };
export const SETS = [{ id: "a", key: "A", name: "Solid", tab: 20 }, { id: "b", key: "B", name: "Two-tone", tab: 20 }, { id: "c", key: "C", name: "Heavy line", tab: 20 }, { id: "d", key: "D", name: "Badge", tab: 20 }];

const n = x => Number(x.toFixed(2));
const f = (d, x = "") => `<path d="${d}"${x}/>`;
const c = (cx, cy, r, x = "") => `<circle cx="${cx}" cy="${cy}" r="${r}"${x}/>`;
const s = (d, w = 2, x = "") => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
const ring = (cx, cy, r, w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const acc = inner => `<g style="fill:var(--acc);color:var(--acc)">${inner}</g>`;
const g = (inner, t) => `<g transform="${t}">${inner}</g>`;
// cut(shapes, cuts, keeps): the shapes with the cuts taken out; a keep is put back inside a cut. Inside a mask, ink is black (a cut) or white (a keep).
const blk = x => x.replace(/currentColor/g, "#000"), wht = x => x.replace(/currentColor/g, "#fff");
const cut = (shapes, cuts, keeps = "") => `<mask id="m@" maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32"><rect x="-4" y="-4" width="32" height="32" fill="#fff"/><g fill="#000">${blk(cuts)}</g>${keeps ? `<g fill="#fff">${wht(keeps)}</g>` : ""}</mask><g mask="url(#m@)">${shapes}</g>`;
const pol = (cx, cy, r, deg) => [n(cx + r * Math.cos(deg * Math.PI / 180)), n(cy + r * Math.sin(deg * Math.PI / 180))];
const star = (cx, cy, R, r, k = 5, a0 = -90) => "M" + Array.from({ length: 2 * k }, (_, i) => pol(cx, cy, i % 2 ? r : R, a0 + i * 180 / k).join(" ")).join("L") + "Z";
const poly = (cx, cy, R, k, a0 = -90) => "M" + Array.from({ length: k }, (_, i) => pol(cx, cy, R, a0 + i * 360 / k).join(" ")).join("L") + "Z";
const spiral = (cx, cy, r1, turns, a0 = 0) => "M" + Array.from({ length: 48 }, (_, i) => { const t = i / 47; return pol(cx, cy, 0.6 + (r1 - 0.6) * t, a0 + t * turns * 360).join(" "); }).join("L");

// shared outlines
const SHIELD = "M3.5 3H20.5V11C20.5 16.5 17 20 12 22C7 20 3.5 16.5 3.5 11Z";
const SHL = "M2.6 3H11.4L8.8 8.6L12.3 12L9.4 16.6L10.6 21.2C6 19 2.6 15.8 2.6 11Z", SHR = "M14.2 3H21.4V11C21.4 15.8 18.4 19.3 13.4 21.6L12.2 16.8L15.2 12L11.8 8.6Z";
const sword = (bw = 2.2, gw = 6.5) => ({ blade: f(`M12 -2.5L${12 + bw} 1V16.5H${12 - bw}V1Z`), hilt: f(`M${12 - gw} 16.5H${12 + gw}V19H${12 - gw}Z`) + f("M10.8 19H13.2V23.4H10.8Z") + c(12, 24.6, 2) });
const BOOT = "M7 2.5H14V11L19.5 14C21 14.8 21.5 16 21.5 17.5V21.5H7Z";
const FIG = c(14.5, 5.5, 3) + f("M9.5 10.5H19.5V16.2H17.2V21.5H11.8V16.2H9.5Z"), RULE = f("M2.6 2.5H4.8V21.5H2.6Z") + f("M1 2.5H6.4V4.4H1Z") + f("M1 19.6H6.4V21.5H1Z");
const ANCHOR = f("M10.8 6.5H13.2V20.5H10.8Z") + f("M7 8.8H17V11H7Z") + s("M4 14C4.6 18.2 8 20.8 12 20.8C16 20.8 19.4 18.2 20 14", 2.4) + f("M4 10.4L1 15.4H7Z") + f("M20 10.4L23 15.4H17Z");
const SPEAR_HEAD = "M21.8 2.2C21.2 6.6 18.8 10.2 14.2 12.4L11.6 9.8C13.8 5.2 17.4 2.8 21.8 2.2Z";
const BUST = (x = 12) => c(x, 7.6, 3.9) + f(`M${x - 7.5} 21.5C${x - 7.5} 16.5 ${x - 4.5} 13.6 ${x} 13.6C${x + 4.5} 13.6 ${x + 7.5} 16.5 ${x + 7.5} 21.5Z`);
const FLAME = "M12 1.5C12.5 5 17.2 7.2 17.2 11.8C17.2 14.9 14.9 17 12 17C9.1 17 6.8 14.9 6.8 11.8C6.8 10 7.6 8.7 8.6 7.7C9 8.9 9.7 9.6 10.4 9.8C10.2 6.8 11 3.6 12 1.5Z";
const GEM = "M6.5 3.5H17.5L22.5 9.5L12 21.5L1.5 9.5Z";

const A = {
  favorites: () => f(star(12, 12.8, 11.2, 4.7)),
  actions: () => { const w = sword(2.7, 5.6), one = w.blade + w.hilt; return cut(g(one, "rotate(-45 12 12)"), g(w.blade.replace(/\/>/g, ' stroke="#000" stroke-width="2"/>'), "rotate(45 12 12)")) + g(one, "rotate(45 12 12)"); },
  spells: () => s("M3.3 20.7L11 13", 3.4) + f(star(15.6, 8.4, 8, 2.3, 4)) + f(star(5.4, 6.2, 3.4, 1.1, 4)) + f(star(19.4, 19.2, 3.2, 1, 4)),
  effects: () => f("M7 1.5L12.2 9H9.2V22.5H4.8V9H1.8Z") + f("M17 22.5L22.2 15H19.2V1.5H14.8V15H11.8Z"),
  items: () => cut(f("M4.5 12A7.5 6.2 0 0 1 19.5 12V20A2 2 0 0 1 17.5 22H6.5A2 2 0 0 1 4.5 20Z") + s("M9.2 6.4V4.4A2.8 2.6 0 0 1 14.8 4.4V6.4", 1.9),
    s("M4 12.6H20", 1.3) + s("M8.4 15.8H15.6V19.2H8.4Z", 1.3) + s("M12 12.6V14.6", 1.6)),
  build: () => f("M1.5 22.5V17.5H8V12.5H14.5V7.5H22.5V22.5Z") + s("M3 11L9.5 4.5", 2.2) + f("M5.2 2.4H11.6V8.8Z"),
  skills: () => f("M5.6 12.4H18.2V16.8C18.2 20 15.6 22.5 11.9 22.5C8.2 22.5 5.6 20 5.6 16.8Z") + s("M6.9 13V6.6", 2.5) + s("M10.2 13V3.8", 2.5) + s("M13.6 13V3.2", 2.5) + s("M16.9 13V5.4", 2.5) + s("M18.4 16.5L21.4 12", 2.6),
  mastery: () => f("M6.2 1.5H8.8V22.5H6.2Z") + f("M8.8 4.8C11 4.8 13 3.4 14.2 1C18.4 4.4 18.4 10.6 14.2 14C13 11.6 11 10.2 8.8 10.2Z") + f("M3.6 5.2H6.2V9.8H3.6Z") + s("M12.4 18.6L17.4 15.8L22.4 18.6", 2.3) + s("M12.4 22.6L17.4 19.8L22.4 22.6", 2.3),
  upkeep: () => cut(f("M12 3.2L23 21.2H1Z"), f("M12 11.5L15.6 21.4H8.4Z")) + s("M10.2 1.2L12 4L13.8 1.2", 1.5) + f("M0.8 21H23.2V22.8H0.8Z"),
  notes: () => cut(f("M5.5 4H18.5V20H5.5Z") + f("M3.2 2H20.8V5.6H3.2Z", ' rx="1.8"') + `<rect x="3.2" y="1.8" width="17.6" height="4" rx="2"/><rect x="3.2" y="18.2" width="17.6" height="4" rx="2"/>`,
    s("M8.5 9.4H15.5", 1.5) + s("M8.5 12.4H15.5", 1.5) + s("M8.5 15.4H13", 1.5)),
  builder: () => f("M2 11.8H21.5C20.2 14.2 17.6 15.4 15 15.6V18.2H18.4V22H5.6V18.2H9V15.6C7 15.4 5.6 14.6 5.4 14H2Z") + g(f("M9.5 1H18V5.4H9.5Z") + f("M12.7 5.4H14.9V10H12.7Z"), "rotate(-24 13.8 5.5)"),
  loot: () => cut(c(16.8, 7.6, 5.8), c(9.4, 14.4, 9.2)) + cut(c(9.4, 14.4, 7.6), ring(9.4, 14.4, 4.4, 1.4)),
  guard: () => cut(c(12, 12, 10.5), ring(12, 12, 5.6, 2)),
  ad: () => cut(f(SHIELD), c(12, 10.6, 3.2)),
  wd: () => s("M6.5 1.6L12 8L17.5 1.6", 1.9) + cut(c(12, 15, 7), f("M12 10.8L15.2 15L12 19.2L8.8 15Z")),
  speed: () => cut(f(BOOT), s("M7 18.2H21.5", 1.3)) + s("M1.2 7.5H4.2", 1.8) + s("M1.2 12.5H4.2", 1.8) + s("M1.2 17.5H4.2", 1.8),
  reach: () => s("M2.8 21.2L14 10", 2.4) + f(SPEAR_HEAD),
  size: () => RULE + FIG,
  steady: () => cut(c(12, 4.4, 3), c(12, 4.4, 1.2)) + ANCHOR,
  immune: () => ring(12, 12, 8.9, 2.7) + s("M5.8 18.2L18.2 5.8", 2.7),
  resist: () => f("M12 3H3.5V11C3.5 16.5 7 20 12 22Z") + s("M12 4H19.5V11C19.5 15.8 16.6 19 12 20.9", 2),
  weak: () => f(SHL) + g(f(SHR), "translate(1.2 0.8) rotate(7 17 12)")
};

const B = {
  favorites: () => { const st = star(12, 12.8, 11.2, 4.7); return `<clipPath id="m@"><path d="M0 0H11.5V24H0Z"/></clipPath><path d="${st}" clip-path="url(#m@)"/><clipPath id="m@"><path d="M12.5 0H24V24H12.5Z"/></clipPath>` + acc(`<path d="${st}" clip-path="url(#m@)"/>`); },
  actions: () => { const w = sword(2.7, 7.2); return g(w.blade + acc(g(w.hilt, "translate(0 1.1)")), "rotate(45 12 12)"); },
  spells: () => cut(f("M4 2.5H18A2 2 0 0 1 20 4.5V21.5H6.2A2.2 2.2 0 0 1 4 19.3Z"), f(star(12.4, 10.4, 6.6, 2.1, 4)) + s("M6.4 18.4H20", 1.3)) + acc(f(star(12.4, 10.4, 5.2, 1.5, 4))),
  effects: () => f("M4.5 1.8H19.5V4.4H4.5Z") + f("M4.5 19.6H19.5V22.2H4.5Z") + s("M6.6 4.4V6.6C6.6 9.6 11 10.6 11 12C11 13.4 6.6 14.4 6.6 17.4V19.6", 1.8) + s("M17.4 4.4V6.6C17.4 9.6 13 10.6 13 12C13 13.4 17.4 14.4 17.4 17.4V19.6", 1.8)
    + acc(f("M9 6.8H15C14.4 8.6 12.8 9.4 12 10.4C11.2 9.4 9.6 8.6 9 6.8Z") + f("M8.4 19.6C8.6 17.2 10.8 16 12 15C13.2 16 15.4 17.2 15.6 19.6Z")),
  items: () => cut(`<rect x="2.5" y="8.5" width="19" height="13.5" rx="2.6"/>` + s("M7 8.5V6.5A5 4.2 0 0 1 17 6.5V8.5", 2), s("M2.5 12.2C8 16 16 16 21.5 12.2", 1.3) + `<rect x="8.8" y="12.4" width="6.4" height="7" rx="1"/>`) + acc(`<rect x="10" y="13.6" width="4" height="4.6" rx="0.6"/>`),
  build: () => BUST(9.5) + acc(s("M16.2 7.8L19.6 4.2L23 7.8", 2.3) + s("M16.2 12.8L19.6 9.2L23 12.8", 2.3)),
  skills: () => s("M2.2 5H7.4", 2.8) + s("M2.2 12H7.4", 2.8) + s("M2.2 19H7.4", 2.8) + acc(c(12.4, 5, 2) + c(17.1, 5, 2) + c(21.8, 5, 2) + c(12.4, 12, 2) + c(17.1, 12, 2) + c(12.4, 19, 2)),
  mastery: () => `<g stroke-linejoin="miter">` + f("M3 15.4L12 10.4L21 15.4V18.4L12 13.4L3 18.4Z") + f("M3 20.4L12 15.4L21 20.4V23.4L12 18.4L3 23.4Z") + "</g>" + acc(f(star(12, 5.2, 5, 2.1))),
  upkeep: () => s("M3.4 18.4L20.6 22.2", 2.9) + s("M20.6 18.4L3.4 22.2", 2.9) + acc(f(FLAME, ' transform="translate(0 -0.6)"')),
  notes: () => f("M22 1C15.5 1.6 11.6 5 10.6 12.6C16.2 11.6 21 8.2 22 1Z") + s("M12.6 10.6L10.8 13.6", 1.5) + acc(f("M7.6 15.4H15.4L18 22.5H5Z") + f("M8.6 12.6H14.4V14.6H8.6Z")),
  builder: () => s("M10.8 6.4L5.6 22", 2.5) + s("M13.2 6.4L18.4 22", 2.5) + acc(c(12, 4, 2.9) + s("M8.6 15.4C10.8 16.6 13.2 16.6 15.4 15.4", 1.9)),
  loot: () => cut(f("M8.6 8C4.6 10.8 2.4 14.6 2.4 17.6C2.4 20.6 5 22.2 9.8 22.2C14.6 22.2 17.2 20.6 17.2 17.6C17.2 14.6 15 10.8 11 8Z") + f("M6.4 2.2L9.8 4.6L13.2 2.2L12 8H7.6Z"), s("M6 8.2H13.6", 1.4) + c(19.6, 18.8, 4.6) + c(20, 11.2, 3.8))
    + acc(c(19.6, 18.8, 3.4) + c(20, 11.2, 2.7)),
  guard: () => cut(c(12, 12, 10.5), c(12, 12, 5.6)) + acc(c(12, 12, 3.9)),
  ad: () => cut(f(SHIELD), c(12, 10.6, 4.8)) + acc(c(12, 10.6, 3.2)),
  wd: () => s("M6.5 1.6L12 8L17.5 1.6", 1.9) + acc(cut(c(12, 15, 7), c(12, 15, 2.6))),
  speed: () => f(BOOT) + acc(s("M1.2 7.5H4.2", 1.9) + s("M1.2 12.5H4.2", 1.9) + s("M1.2 17.5H4.2", 1.9)),
  reach: () => s("M2.8 21.2L11.2 12.8", 2.4) + acc(f(SPEAR_HEAD)),
  size: () => acc(RULE) + FIG,
  steady: () => ANCHOR + acc(cut(c(12, 4, 3.3), c(12, 4, 1.4))),
  immune: () => ring(12, 12, 9.2, 2.5) + acc(s("M8.3 15.7L15.7 8.3", 2.9)),
  resist: () => f("M11.3 3H3.5V11C3.5 16.3 6.7 19.7 11.3 21.7Z") + acc(f("M12.7 3H20.5V11C20.5 16.3 17.3 19.7 12.7 21.7Z")),
  weak: () => g(f(SHL), "translate(0 1.6)") + g(f(SHR), "translate(1.2 2.4) rotate(7 17 12)") + acc(f("M8.6 0.4H15L11.9 6.6Z"))
};

const W = 2.4, l = d => s(d, W), dot = (x, y, r) => c(x, y, r);
const LSH = "M4.8 3.6H19.2V10.8C19.2 15.6 16.2 19.2 12 21C7.8 19.2 4.8 15.6 4.8 10.8Z";
const C = {
  favorites: () => l(star(12, 12.8, 9.9, 4.3)),
  actions: () => l("M20.4 3.6L3.6 20.4") + l("M4.8 10.8L13.2 19.2") + l("M20.4 3.6H15.6") + l("M20.4 3.6V8.4"),
  spells: () => l("M3.6 20.4L10.8 13.2") + f(star(16.2, 7.8, 7.2, 2.2, 4)) + dot(5.4, 6.6, 1.6) + dot(19.8, 18.6, 1.6),
  effects: () => ring(12, 7.2, 3, W) + l("M4.8 21.6V20.4A7.2 6 0 0 1 19.2 20.4V21.6") + l("M4.4 2.6A6.6 6.6 0 0 0 4.4 11.8") + l("M19.6 2.6A6.6 6.6 0 0 1 19.6 11.8"),
  items: () => l("M6 21.6H18A1.2 1.2 0 0 0 19.2 20.4V12A7.2 6 0 0 0 4.8 12V20.4A1.2 1.2 0 0 0 6 21.6Z") + l("M9.6 5.4V2.4H14.4V5.4") + l("M8.4 14.4H15.6V16.8"),
  build: () => l("M12 6V12M4.8 18V14.4A2.4 2.4 0 0 1 7.2 12H16.8A2.4 2.4 0 0 1 19.2 14.4V18") + dot(12, 4.6, 3.1) + dot(4.8, 19.4, 3.1) + dot(19.2, 19.4, 3.1),
  skills: () => dot(15, 4.4, 2.9) + l("M13.8 9L10.8 14.4") + l("M6 8.4L13.8 9L18.6 12") + l("M10.8 14.4L15.6 16.8L14.4 21.6") + l("M10.8 14.4L7.2 18H2.4"),
  mastery: () => ring(12, 12, 9.6, W) + ring(12, 12, 4.8, W) + dot(12, 12, 1.5),
  upkeep: () => l("M18.6 14.6A8.2 8.2 0 1 1 9.4 5.4A6.4 6.4 0 0 0 18.6 14.6Z") + s("M15.4 2.6H20.6L15.4 8.6H20.6", 2),
  notes: () => l("M4.8 2.4H13.2L19.2 8.4V21.6H4.8Z") + l("M8.4 12H15.6") + l("M8.4 16.8H15.6"),
  builder: () => l("M2.4 4.8H21.6") + l("M2.4 12H21.6") + l("M2.4 19.2H21.6") + cut(dot(8.4, 4.8, 3.3) + dot(15.6, 12, 3.3) + dot(8.4, 19.2, 3.3), ""),
  loot: () => l("M3.6 10.8H20.4V20.4H3.6Z") + l("M3.6 10.8V8.4A4.8 4.8 0 0 1 8.4 3.6H15.6A4.8 4.8 0 0 1 20.4 8.4V10.8") + s("M12 10.8V15", 3),
  guard: () => l(LSH) + l("M8.4 8.6L12 12.2L15.6 8.6"),
  ad: () => l(LSH) + dot(12, 10.6, 2.8),
  wd: () => l("M7.2 1.8L12 7.6L16.8 1.8") + ring(12, 14.6, 6.2, W) + dot(12, 14.6, 2),
  speed: () => l("M8.4 3.6H14.4V10.8L19.2 13.4A2.4 2.4 0 0 1 20.4 15.6V20.4H8.4Z") + l("M2.4 8.4H4.8") + l("M2.4 15.6H4.8"),
  reach: () => l("M2.4 12H21.6") + l("M7.2 7.2L2.4 12L7.2 16.8") + l("M16.8 7.2L21.6 12L16.8 16.8"),
  size: () => l("M4.8 3.6V20.4") + l("M2.4 3.6H7.2") + l("M2.4 20.4H7.2") + dot(15.6, 5.2, 2.9) + l("M15.6 10.8V15.6") + l("M11.4 12H19.8") + l("M15.6 15.6L12.6 21") + l("M15.6 15.6L18.6 21"),
  steady: () => ring(12, 4.6, 2.2, 2.2) + l("M12 7.2V20.4") + l("M7.8 10.8H16.2") + l("M3.6 13.2C3.6 18 7.2 20.4 12 20.4C16.8 20.4 20.4 18 20.4 13.2"),
  immune: () => ring(12, 12, 9.6, W) + l("M5.2 18.8L18.8 5.2"),
  resist: () => l("M2.4 4.8H21.6V19.2H2.4Z") + l("M2.4 12H21.6") + l("M12 4.8V12") + l("M7.2 12V19.2") + l("M16.8 12V19.2"),
  weak: () => l("M9.6 2.4H3.6V9.6C3.6 14.2 5.8 17.4 9 19.2") + g(l("M14.4 2.4H20.4V9.6C20.4 14.2 18.2 17.4 15 19.2"), "translate(0.6 2.4) rotate(9 17 11)") + s("M12.6 4.8L10.8 8.4L13.2 10.8L11.4 14.4", 1.9)
};

const TILE = `<rect x="1" y="1" width="22" height="22" rx="4"/>`, tile = (cuts, keeps = "") => cut(TILE, cuts, keeps);
const D = {
  favorites: () => tile(f(star(12, 12.6, 8.8, 3.8))),
  actions: () => tile(g(f("M12 0.6L14.4 4V14.6H9.6V4Z") + f("M6.4 14.6H17.6V17H6.4Z") + f("M10.8 17H13.2V21.4H10.8Z"), "rotate(45 12 12) translate(0 0.6)")),
  spells: () => tile(f(star(10.6, 13.2, 8.2, 2.4, 4)) + f(star(18, 6.4, 3.6, 1.1, 4))),
  effects: () => tile(s(spiral(12, 12, 7.2, 1.8, 20), 2.3)),
  items: () => tile(f("M8 9.6C5 12 4.4 14.8 4.4 16.4C4.4 19 6.6 20.2 12 20.2C17.4 20.2 19.6 19 19.6 16.4C19.6 14.8 19 12 16 9.6Z") + f("M8 3.8L12 6.2L16 3.8L15 8.2H9Z")),
  build: () => tile(f("M5.4 12.2A6.6 7.8 0 0 1 18.6 12.2V20H5.4Z"), f("M7.4 11.2H16.6V13.4H7.4Z") + f("M11.2 13.4H12.8V20.4H11.2Z")),
  skills: () => tile(c(8.2, 8.2, 4.4) + s("M11 11L19.2 19.2", 2.6) + s("M15.6 15.6L13.2 18", 2.2) + s("M18.4 18.4L16.4 20.4", 2.2), c(8.2, 8.2, 1.7)),
  mastery: () => tile(s("M12 3.6V20.4", 2.3) + f("M10.4 7.2C8.2 7.2 6.2 5.8 5.2 3.6C2.6 7.6 2.6 12.4 5.2 16.4C6.2 14.2 8.2 12.8 10.4 12.8Z") + f("M13.6 7.2C15.8 7.2 17.8 5.8 18.8 3.6C21.4 7.6 21.4 12.4 18.8 16.4C17.8 14.2 15.8 12.8 13.6 12.8Z")),
  upkeep: () => tile(s("M5.2 6V19", 2.3) + f("M5.2 13.2H20V16.6H5.2Z") + s("M18.8 16.4V19", 2.3) + `<rect x="7.6" y="9.4" width="5" height="2.8" rx="1.2"/>`),
  notes: () => tile(f("M20 3.8C13.4 4.2 9.4 7.6 8.6 14.6C14.8 14 19.2 10.4 20 3.8Z") + s("M9.4 13.8L5.4 17.6", 1.9) + s("M9.6 19.8H19", 1.9)),
  builder: () => tile(g(f("M6 4.4H18V9.8H6Z") + f("M10.8 9.8H13.2V21H10.8Z"), "rotate(45 12 12) translate(0 -0.6)")),
  loot: () => tile(f("M8 5.4H16L20.2 10L12 19.6L3.8 10Z"), s("M3.8 10H20.2", 1.2) + s("M9.4 10L12 19.6L14.6 10", 1.2)),
  guard: () => tile(f("M5.6 5.4H18.4V11C18.4 15.2 15.8 18 12 19.8C8.2 18 5.6 15.2 5.6 11Z")),
  ad: () => tile(f("M7.4 4.6L10 6.2H14L16.6 4.6L19.6 8L17.2 10.6V19.6H6.8V10.6L4.4 8Z")),
  wd: () => tile(s("M7.8 4.2L12 9L16.2 4.2", 2) + c(12, 14.6, 5.2), c(12, 14.6, 1.9)),
  speed: () => tile(s("M5.6 6L11.4 12L5.6 18", 2.9) + s("M12.6 6L18.4 12L12.6 18", 2.9)),
  reach: () => tile(s("M5 12H19", 2.5) + s("M8.6 7.6L4.4 12L8.6 16.4", 2.5) + s("M15.4 7.6L19.6 12L15.4 16.4", 2.5)),
  size: () => tile(c(12, 6.8, 3) + f("M7 11.2H17V16.2H14.8V20.4H9.2V16.2H7Z")),
  steady: () => tile(c(12, 5.8, 2.6) + s("M12 8V19.2", 2.4) + s("M8.2 10.6H15.8", 2.2) + s("M5.4 13.4C5.8 17 8.4 19.2 12 19.2C15.6 19.2 18.2 17 18.6 13.4", 2.4), c(12, 5.8, 0.9)),
  immune: () => tile(ring(12, 12, 6.6, 2.5) + s("M7.4 16.6L16.6 7.4", 2.5)),
  resist: () => tile(s("M0 12H24", 1.9) + s("M12 0V12", 1.9) + s("M7 12V24", 1.9) + s("M17 12V24", 1.9)),
  weak: () => tile(s("M14.4 -1L9.4 8L14.6 12.4L9.6 17L11.2 25", 2.3))
};

// What each drawing is (the line under each icon on the page).
export const SUBJECT = {
  a: { favorites: "a star", actions: "two crossed swords", spells: "a wand and its sparks", effects: "an arrow up and an arrow down", items: "a backpack", build: "steps with an arrow going up", skills: "an open hand", mastery: "an axe and rank chevrons",
    upkeep: "a tent", notes: "a scroll", builder: "a hammer over an anvil", loot: "two coins", guard: "a round shield", ad: "a shield with a roundel", wd: "a talisman on its cord", speed: "a boot in motion", reach: "a spear", size: "a figure against a measure",
    steady: "an anchor", immune: "a barred ring", resist: "a shield, half filled", weak: "a shield broken in two" },
  b: { favorites: "a star, half bronze", actions: "one sword, bronze hilt", spells: "a spellbook, bronze star", effects: "an hourglass, bronze sand", items: "a satchel, bronze buckle", build: "a figure and two bronze chevrons up",
    skills: "three skills with their rank pips", mastery: "rank chevrons under a bronze star", upkeep: "a campfire, bronze flame", notes: "a quill in a bronze inkwell", builder: "dividers, bronze hinge", loot: "a sack and bronze coins",
    guard: "a round shield, bronze boss", ad: "a shield, bronze roundel", wd: "a bronze talisman on its cord", speed: "a boot, bronze motion", reach: "a spear, bronze head", size: "a figure against a bronze measure", steady: "an anchor, bronze ring",
    immune: "a ring, bronze bar", resist: "a shield, half bronze", weak: "a shield broken by a bronze point" },
  c: { favorites: "a star", actions: "a sword", spells: "a wand and its spark", effects: "a figure between two marks", items: "a backpack", build: "a tree of three nodes", skills: "a figure in motion", mastery: "a target", upkeep: "a moon and a Z",
    notes: "a written page", builder: "three sliders", loot: "a chest", guard: "a shield with a chevron", ad: "a shield with a roundel", wd: "a talisman on its cord", speed: "a boot in motion", reach: "an arrow with two heads", size: "a figure against a measure",
    steady: "an anchor", immune: "a barred ring", resist: "a wall", weak: "a shield split in two" },
  d: { favorites: "a star", actions: "a sword", spells: "two sparks", effects: "a spiral", items: "a pouch", build: "a helm", skills: "a key", mastery: "a double axe", upkeep: "a bed", notes: "a quill writing a line", builder: "a hammer", loot: "a gem",
    guard: "a shield", ad: "a breastplate", wd: "a talisman on its cord", speed: "two chevrons forward", reach: "an arrow with two heads", size: "a figure", steady: "an anchor", immune: "a barred ring", resist: "a wall", weak: "the tile cracked in two" }
};

const DRAW = { a: A, b: B, c: C, d: D };
let uid = 0;
// each cut writes its mask ("m@") and then uses it; every mask in a page needs its own id
const ids = x => x.replace(/id="m@"|url\(#m@\)/g, m => (m.startsWith("id") ? `id="mk${++uid}"` : `url(#mk${uid})`));
/** A whole icon. cls goes on the <svg>. The root group sets the fill to the ink and no stroke, so the sheet's own .stat-sym rule (a line drawing) does not reach in. */
export const svg = (set, key, cls = "", size = 0) => `<svg class="${cls}" viewBox="0 0 24 24"${size ? ` width="${size}" height="${size}"` : ""} aria-hidden="true"><g fill="currentColor" stroke="none">${ids(DRAW[set][key]())}</g></svg>`;

// Today's symbols, for the comparison. The tabs are Font Awesome Pro "regular" icons in Foundry, which the repository does not hold: these are the
// stand-in line drawings of foundry/gallery/looks/sheet.mjs (not Font Awesome's paths), at the regular weight's stroke. The stats are module/statsyms.mjs.
const T_IC = {
  favorites: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z"/>',
  actions: '<path d="M4 4l12 12M13.5 18.5l5-5M17.5 17.5L20 20M20 4L8 16M5.5 13.5l5 5M6.5 17.5L4 20"/>',
  spells: '<path d="M4 20L13.5 10.5M17.5 2.5l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2zM7 4.5v4M5 6.5h4M19 14.5v4M17 16.5h4"/>',
  effects: '<path d="M6 3h12M6 21h12M7.5 3v3.5c0 2.5 4.5 4 4.5 5.5s-4.5 3-4.5 5.5V21M16.5 3v3.5c0 2.5-4.5 4-4.5 5.5s4.5 3 4.5 5.5V21"/>',
  items: '<path d="M5 11a7 7 0 0 1 14 0v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM9 4.7V4.5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v.2M8.5 14.5h7V18h-7zM5 11.5h14"/>',
  build: '<path d="M12 3l8.5 4.5L12 12 3.5 7.5zM3.5 12l8.5 4.5 8.5-4.5M3.5 16.5L12 21l8.5-4.5"/>',
  skills: '<path d="M4 6.5L5.5 8 8 5M11.5 6.5H20M4 12.5L5.5 14 8 11M11.5 12.5H20M4 18.5L5.5 20 8 17M11.5 18.5H20"/>',
  mastery: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21.5l5-2.5 5 2.5-1.5-7.5M12 7v4"/>',
  upkeep: '<path d="M12 2.5c.5 3 4.5 4.5 4.5 8.5a4.5 4.5 0 0 1-9 0c0-1.8.9-3.1 1.8-4 .3 1.1 1 1.8 1.6 2C10.4 6.5 11 4 12 2.5zM4.5 21.5l15-4.5M4.5 17l15 4.5"/>',
  notes: '<path d="M20 4C13 4 8.5 8 8 15c6-.5 10.5-4.5 12-11zM13.5 10.5L4.5 20.5"/>',
  builder: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  loot: '<path d="M6.5 4h11l4 5L12 21 2.5 9zM2.5 9h19M9.5 4L8 9l4 12 4-12-1.5-5"/>'
};
export const todayTab = (key, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${T_IC[key]}</svg>`;
