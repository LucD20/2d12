// Round 4 of the painted damage icons, mockup only: Thunder, Force and the brain redrawn in several versions, the maul lifted for the dark
// ground. Every other icon is round 3's, taken unchanged from ../round-3/set-g.mjs. The paint function is round 3's, copied (ids start with H-).
import { fill, dot, circ, poly, taper, ray, bez, arc, turn, mirror } from "../lib.mjs";
import G, { MATS as M3, ORDER } from "../round-3/set-g.mjs";
export { ORDER };
// material: [base, light, dark, core]. Round 3's, plus the ones these drawings need.
export const MATS = { ...M3,
  storm: ["#44659c", "#a2bce2", "#243d6c", "#0a152c"], air: ["#b4cdf0", "#f2f7ff", "#6a8cc4", "#16284a"], bronze: ["#b08a3e", "#e8cc7c", "#6e5216", "#281b04"],
  royal: ["#3f6fe6", "#b0ccff", "#2444ac", "#0a1648"], indigo: ["#5a62e2", "#bcc0ff", "#3136a6", "#0f1146"], bluevio: ["#6c5ee0", "#c4bcff", "#3d309e", "#150e42"],
  stone2: ["#b9a27c", "#f0e0bc", "#74603f", "#221a0f"], wood2: ["#a8743c", "#dca866", "#65401c", "#1e1005"], iron2: ["#8b95a0", "#cfd6de", "#4a525c", "#14181d"]
};
const SPEC = "#fffdf2";
/** parts: [markup, material, { l, d, k, ball }]. l: width of the lit edge; d, k: how far the dark and the core shadow reach in from the bottom
 *  right. ball: [cx, cy, rDark, rCore] shades a round form instead: everything outside those circles (centred up and left) is dark, then core. */
const paint = (id, parts, extra = "") => parts.map(([m, mat, o = {}], i) => {
  const p = `H-${id}-${i}`, [b, l, d, k] = MATS[mat], L = o.l ?? 1.1, D = o.d ?? 2, K = (o.k ?? 3.6) * 0.72;
  const cut = (n, inner) => `<mask id="${p}${n}"><use href="#${p}" fill="#fff"/>${inner}</mask>`, sh = v => `<use href="#${p}" fill="#000" transform="translate(${v} ${v})"/>`, ball = r => `<circle cx="${o.ball[0]}" cy="${o.ball[1]}" r="${r}" fill="#000"/>`;
  return `<defs><g id="${p}">${m}</g>${cut("l", sh(L))}${cut("d", o.ball ? ball(o.ball[2]) : sh(-D))}${cut("k", o.ball ? ball(o.ball[3]) : sh(-K))}</defs>`
    + `<use href="#${p}" transform="translate(.5 .5)" fill="${k}" stroke="${k}" stroke-width="1.5" stroke-linejoin="round"/><use href="#${p}" fill="${k}" stroke="${k}" stroke-width="0.8" stroke-linejoin="round"/>`
    + `<use href="#${p}" fill="${b}"/><rect width="24" height="24" fill="${d}" mask="url(#${p}d)"/><rect width="24" height="24" fill="${k}" mask="url(#${p}k)"/><rect width="24" height="24" fill="${l}" mask="url(#${p}l)"/>`;
}).join("") + extra;
const c = (d, col) => `<path d="${d}" fill="${col}"/>`;
const s = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const band = (a, b, w, w2 = w) => taper([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], t => w + (w2 - w) * t);
const T = (pts, deg, cx, cy) => poly(turn(pts, deg, cx, cy));
const THIN = { l: 0.8, d: 0.7, k: 1.15 };
const burst = (cx, cy, rs, a0 = 0) => poly(rs.map((r, i) => { const a = (a0 + i * 360 / rs.length) * Math.PI / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }));
const ringArc = (r, a0, a1, w, dx = 0, dy = 0) => taper(arc(12 + dx, 12 + dy, r, a0, a1, 14), () => w);
// the brain's folds: a dark furrow and a lit ridge just up and left of it
const folds = (d, mat) => s(d, MATS[mat][3], 1.25) + `<g transform="translate(-.75 -.75)">${s(d, MATS[mat][1], 0.7)}</g>`;
const NEW = {
  // ---- Thunder
  Tha: { name: "Thunder", note: "a storm cloud and the clap bursting under it", art: paint("Tha", [[fill(burst(12, 13.4, [9.6, 5.4, 9, 5, 9.4, 5.2, 8.6, 5.4, 9.8, 5, 9, 5.6, 9.6, 5.2], 200)), "air", { l: 0.9, d: 1, k: 1.8 }], [dot(6.6, 7.6, 4.4) + dot(12, 5.8, 4.6) + dot(17.4, 7.4, 4.4) + fill("M3.4 7.4H20.6C22.6 7.4 22.6 11.4 20.6 11.4H3.4C1.4 11.4 1.4 7.4 3.4 7.4Z"), "storm", { ball: [9.4, 2.8, 7.2, 9] }]], c(poly([[8.4, 15.4], [11, 14], [12.4, 15.6], [15.2, 14.4], [13, 16.6], [11.4, 16]]), MATS.storm[3])) },
  Thb: { name: "Thunder", note: "a great bell swinging, the air broken at its mouth", art: `<g transform="rotate(-24 12 6)">` + paint("Thb", [[fill("M10.4 1.4H13.6V4.4H10.4Z"), "wood", THIN], [dot(15, 20.4, 1.9), "bronze", THIN], [fill("M12 3.4C8.4 3.4 7.2 6.8 7 10.6C6.8 14 5.8 16 3.8 17.8L4.2 19.6H19.8L20.2 17.8C18.2 16 17.2 14 17 10.6C16.8 6.8 15.6 3.4 12 3.4Z"), "storm", { d: 2, k: 3.8 }]], c("M4.2 17.6H19.8L20.2 19.6H3.8Z", MATS.bronze[0]) + c("M9.2 6.4c.4-1 1-1.6 1.8-1.9l.2.8c-.6.3-1 .8-1.3 1.5Z", SPEC)) + `</g>` + paint("Thb2", [[fill(ray(18.6, 17.4, 330, 1.6, 4.8, 2.6, 0.5) + ray(18.6, 17.4, 285, 2, 5.2, 2.6, 0.5) + ray(18.6, 17.4, 15, 2, 4.2, 2.4, 0.5)), "air", THIN]]) },
  Thc: { name: "Thunder", note: "a gong in its frame, struck", art: paint("Thc", [[fill(band([1.6, 2.8], [22.4, 2.8], 2.2) + band([3, 2.8], [3, 22.4], 2) + band([21, 2.8], [21, 22.4], 2)), "wood", THIN], [dot(12, 13.4, 6.6), "storm", { ball: [10, 11.4, 5.8, 8.2] }], [fill(band([12.6, 22.6], [12.2, 17.4], 1.7)) + dot(12.1, 15.6, 2.3), "bone", THIN]], s("M8.4 4v3.6M15.6 4v3.6", MATS.bone[0], 0.9) + `<circle cx="12" cy="13.4" r="5.9" fill="none" stroke="${MATS.bronze[0]}" stroke-width="1.1"/>`) },
  Thd: { name: "Thunder", note: "a thunderclap: the air torn open", art: paint("Thd", [[fill(burst(12, 12, [10.4, 6.6, 9.4, 5.8, 10.6, 6.4, 8.6, 6, 10.4, 6.8, 9.6, 5.6, 10.2, 6.4], 8)), "storm", { d: 1.4, k: 2.6 }], [fill(burst(12, 12, [6.4, 3.8, 5.6, 3.4, 6.6, 3.6, 5.2, 3.8, 6.2, 3.4], 22)), "air", { l: 0.9, d: 0.9, k: 1.6 }]], c(poly([[6.8, 12.6], [9.8, 10.6], [11.4, 12.4], [14, 10.8], [17.4, 12], [14.4, 13], [12.4, 14.2], [10, 12.6]]), MATS.storm[3])) },
  // ---- Force
  Foa: { name: "Force", note: "an orb bursting the iron ring around it", art: paint("Foa", [[fill(ringArc(9.4, 20, 110, 2.6, 0.9, -0.9) + ringArc(9.4, 140, 235, 2.6, -1, 0.3) + ringArc(9.4, 262, 350, 2.6, 0.5, 1)), "iron2", { l: 0.8, d: 0.8, k: 1.4 }], [dot(12, 12, 5.8), "force", { ball: [10, 10, 4.8, 7] }]], `<circle cx="12" cy="12" r="7.3" fill="none" stroke="${MATS.force[1]}" stroke-width="0.7"/>` + c(circ(10, 10, 1.1), SPEC)) },
  Fob: { name: "Force", note: "a pane of force, cracked where it was struck", art: paint("Fob", [[fill(poly([[1.6, 8.6], [4.4, 7.6], [5, 10.4], [2.4, 11.2]])), "rock", THIN], [fill(poly([[6.6, 1.6], [20.4, 4.2], [18.8, 22.4], [5, 19.6]])), "force", { l: 1.3, d: 2.2, k: 4.2 }]], c(poly([[8, 3.6], [11.4, 4.1], [7.4, 15], [6.4, 14.2]]) + poly([[13, 4.4], [14.4, 4.6], [9.6, 17.4], [8.6, 16.8]]), MATS.force[1]) + s("M12.8 11.4L15.8 7.6M12.8 11.4L17.6 13M12.8 11.4L13.6 16.4M12.8 11.4L9.4 13.6M12.8 11.4L10.6 7.8", MATS.force[3], 1.3) + s("M12.8 11.4L15.8 7.6M12.8 11.4L17.6 13M12.8 11.4L13.6 16.4M12.8 11.4L9.4 13.6M12.8 11.4L10.6 7.8", SPEC, 0.5)) },
  Foc: { name: "Force", note: "a wedge of force driving stone blocks apart", art: paint("Foc", [[fill(T([[14.4, 2.2], [21.6, 2.2], [21.6, 9.6], [14.4, 9.6]], -17, 18, 6)) + fill(T([[14.4, 14.4], [21.6, 14.4], [21.6, 21.8], [14.4, 21.8]], 15, 18, 18)), "rock", { d: 1.4, k: 2.6 }], [fill(poly([[1.6, 8.6], [5.6, 10.2], [3, 5.6], [16.4, 12], [3, 18.4], [5.6, 13.8], [1.6, 15.4], [4.2, 12]])), "force", { d: 1.4, k: 2.6 }]], c(poly([[6.4, 10.6], [13.6, 12], [6.4, 13.4]]), MATS.force[1])) },
  // ---- Resolve
  Ra: { name: "Resolve", note: "side view, indigo", art: paint("Ra", [[fill(poly([[13.6, 16.8], [17, 17.6], [16.4, 22.4], [13.8, 21.8]])) + dot(18.8, 16.8, 3.4), "indigo", { l: 0.9, d: 1.2, k: 2.2 }], [dot(6.8, 10.4, 5.2) + dot(11.8, 7.2, 5.8) + dot(17.4, 9.6, 5.2) + dot(8.4, 14.6, 4.4) + dot(14, 14, 4.6), "indigo", { ball: [9.2, 6.8, 8, 10.8] }]], folds("M3.6 11.8c2.2-1.6 4.8-.6 5.8 1.6M8.6 4.4c1.2 2.2.2 4.2 2.8 5.6M14.6 3.2c-.8 2.6 1.2 4.6 3.8 4.2M11.4 13.6c2-1.8 5.2-1.6 7 .2M5.6 16c1.6-.9 3.4-.4 4.4.9", "indigo")) },
  Rb: { name: "Resolve", note: "three-quarter view, blue-violet", art: paint("Rb", [[dot(15.4, 6.4, 4.8) + dot(19, 10.4, 3.6), "bluevio", { l: 0.6, d: 4, k: 6 }], [fill(poly([[11.4, 17.4], [14.6, 17.4], [14.2, 22.4], [11.8, 22.4]])) + dot(17.4, 16.6, 3.2), "bluevio", { l: 0.9, d: 1.2, k: 2.2 }], [dot(6.6, 11.2, 5) + dot(10.6, 7.6, 5.6) + dot(15.6, 10.6, 5) + dot(8, 15.2, 4.2) + dot(13.2, 14.6, 4.6), "bluevio", { ball: [8.6, 7.4, 7.8, 10.6] }]], folds("M3.6 12.6c2-1.4 4.4-.6 5.4 1.4M7.6 5.2c1.2 2 .4 4 2.8 5.4M13.2 4.2c-.4 2.6 1.6 4.2 4 3.8M10.8 13.8c2-1.6 4.8-1.4 6.6.4M5.4 16.6c1.4-.8 3-.4 4 .8", "bluevio")) },
  Rc: { name: "Resolve", note: "from the front, two halves, royal blue", art: paint("Rc", [[fill(poly([[10.6, 18], [13.4, 18], [13.2, 22.6], [10.8, 22.6]])) + dot(8.6, 18.4, 3) + dot(15.4, 18.4, 3), "royal", { l: 0.9, d: 1.2, k: 2.2 }], [dot(7.6, 7.6, 5.4) + dot(6.2, 12.6, 4.6) + dot(9, 14, 4.4), "royal", { ball: [5.6, 6.6, 7.4, 9.8] }], [dot(16.4, 7.6, 5.4) + dot(17.8, 12.6, 4.6) + dot(15, 14, 4.4), "royal", { ball: [14.6, 6.4, 7.4, 9.8] }]], folds("M3.4 9.6c2 .2 3.2 1.4 3.6 3.2M6.6 4.4c1.4 1.2 1.6 3 3.6 3.8M5.4 15.2c1.4-1.2 3.2-1.2 4.6-.2M20.6 9.6c-2 .2-3.2 1.4-3.6 3.2M17.4 4.4c-1.4 1.2-1.6 3-3.6 3.8M18.6 15.2c-1.4-1.2-3.2-1.2-4.6-.2", "royal")) },
  // ---- Blunt: round 3's maul with lighter stone, haft and iron
  Bl: { name: "Blunt", note: "the same maul, lifted for the dark ground", art: paint("Bl", [[fill(band([2.4, 22], [15.4, 8.4], 2.3, 2)), "wood2", { l: 1, d: 0.6, k: 1 }], [fill(T([[11.2, 4.1], [21.6, 4.1], [21.6, 10.7], [11.2, 10.7]], 43.5, 16.4, 7.4)), "stone2", { l: 1.5, d: 1.5, k: 2.6 }]], c(T([[11.2, 4.1], [12.8, 4.1], [12.8, 10.7], [11.2, 10.7]], 43.5, 16.4, 7.4) + T([[20, 4.1], [21.6, 4.1], [21.6, 10.7], [20, 10.7]], 43.5, 16.4, 7.4), MATS.iron2[0]) + c(T([[11.2, 4.1], [12.8, 4.1], [12.8, 5.4], [11.2, 5.4]], 43.5, 16.4, 7.4) + T([[20, 4.1], [21.6, 4.1], [21.6, 5.4], [20, 5.4]], 43.5, 16.4, 7.4), MATS.iron2[1]) + c(T([[14.6, 6.2], [15.6, 6], [16, 7.6], [15, 7.4]], 43.5, 16.4, 7.4), MATS.stone2[3])) }
};
// picks: which new version stands in the set of 14 (changed after looking; see the page's notes)
export const PICK = { Th: "Tha", Fo: "Foa", R: "Rc", Bl: "Bl" };
export const GROUPS = [["Th", "Thunder", ["Tha", "Thb", "Thc", "Thd"], "H11"], ["Fo", "Force", ["Foa", "Fob", "Foc"], "H6"], ["R", "Resolve (the brain)", ["Ra", "Rb", "Rc"], "HR"], ["Bl", "Blunt (the maul)", ["Bl"], "H2"]];
export const label = k => { for (const [, , ks, pre] of GROUPS) { const i = ks.indexOf(k); if (i >= 0) return ks.length > 1 ? pre + "abcd"[i] : pre; } return k === "V" ? "HV" : `H${ORDER.indexOf(k) + 1}`; };
export const OLD = G.icons;
export default { key: "H", viewBox: "0 0 24 24", icons: Object.fromEntries(Object.entries(NEW).map(([k, v]) => [k, v.art])), meta: NEW };
