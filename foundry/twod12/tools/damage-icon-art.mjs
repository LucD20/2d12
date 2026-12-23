// The painted icons of the 12 damage types, the heart (Vigor) and the brain (Resolve): Lucas's pick of 2026-12-22 ("Build the set"), from
// foundry/mockups/damage-icons (rounds 3 and 4; the look: foundry/icon-style.md, "Damage icons"). This file is their source.
//   node tools/gen-damage-icons.mjs   writes icons/damage/<key>.svg
// Every icon stands on a 24 x 24 grid, read at 18 px, in fixed colors that hold on the dark and the light theme.
const rad = d => d * Math.PI / 180;
const f = n => +n.toFixed(2);
const line = a => "M" + a.map(p => `${f(p[0])} ${f(p[1])}`).join("L");
const poly = a => line(a) + "Z";
const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z`;
const fill = (d, extra = "") => `<path d="${d}"${extra ? " " + extra : ""}/>`;
const dot = (cx, cy, r) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${r}"/>`;
const bez = (a, b, c, d, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
const turn = (a, deg, cx = 12, cy = 12) => a.map(([x, y]) => { const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; });
const taper = (pts, w) => {
  const L = [], R = [], n = pts.length - 1;
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], k = (w(i / n) / 2) / (Math.hypot(dx, dy) || 1);
    L.push([p[0] - dy * k, p[1] + dx * k]); R.push([p[0] + dy * k, p[1] - dx * k]); });
  return poly([...L, ...R.reverse()]);
};
const ray = (cx, cy, deg, r0, r1, w0, w1) => { const c = Math.cos(rad(deg)), s = -Math.sin(rad(deg)), p = (r, w) => [[cx + r * c - s * w / 2, cy + r * s + c * w / 2], [cx + r * c + s * w / 2, cy + r * s - c * w / 2]]; const [a, b] = p(r0, w0), [d, e] = p(r1, w1); return poly([a, b, e, d]); };
const arc = (cx, cy, r, a0, a1, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = rad(a0 + (a1 - a0) * i / n); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; });
// material: [base, light, dark, core]; the core is nearly black
const MATS = {
  steel: ["#7f8b99", "#cfd8e2", "#47515e", "#161b23"], iron: ["#4c545e", "#8a949f", "#2a3038", "#0e1116"], rock: ["#7d776c", "#b9b2a4", "#464138", "#181510"],
  wood: ["#8a5a2e", "#b27e46", "#4a2c12", "#1c0f05"], bone: ["#c2b48e", "#ece2c2", "#7d6f4c", "#2c2516"], brass: ["#b8862a", "#ecc45e", "#6f4c10", "#291a03"],
  acid: ["#5fa022", "#b4dc52", "#2f6410", "#0f2604"], blunt: ["#a48c68", "#cdb994", "#5a4a34", "#1f180e"], ice: ["#3aa3cf", "#b8e8f8", "#1a6088", "#06202f"],
  elec: ["#dcc01e", "#fbf3a0", "#8e7206", "#322700"], fire: ["#d84c1c", "#f6a832", "#8a2208", "#300a02"], force: ["#8c62d8", "#c2a6f2", "#45248a", "#170a33"],
  holy: ["#d29a26", "#f8e08a", "#84580c", "#2d1c02"], pierce: ["#84a27a", "#bcd2b4", "#40563c", "#141d12"], psychic: ["#c24c7a", "#eea2bc", "#7a2248", "#2c0a18"],
  slash: ["#8f9aa8", "#dfe6ee", "#525c6a", "#1a1f27"], thunder: ["#4a78c0", "#9cbcea", "#1f3c74", "#0a152c"], unholy: ["#a04aa6", "#c886cc", "#521a58", "#1c061f"],
  night: ["#2a1430", "#4c2a54", "#160a1a", "#08030a"], heart: ["#bc322b", "#de6a58", "#641210", "#230504"], brain: ["#878fae", "#cfd4e6", "#4a5072", "#181b2c"]
};
const mix = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
for (const [k, [b, l, d, c]] of Object.entries(MATS)) if (k !== "night") MATS[k] = [mix(b, l, 0.14), l, mix(d, b, 0.4), c];
Object.assign(MATS, {
  storm: ["#44659c", "#a2bce2", "#243d6c", "#0a152c"], air: ["#b4cdf0", "#f2f7ff", "#6a8cc4", "#16284a"], bronze: ["#b08a3e", "#e8cc7c", "#6e5216", "#281b04"],
  royal: ["#3f6fe6", "#b0ccff", "#2444ac", "#0a1648"], indigo: ["#5a62e2", "#bcc0ff", "#3136a6", "#0f1146"], bluevio: ["#6c5ee0", "#c4bcff", "#3d309e", "#150e42"],
  stone2: ["#b9a27c", "#f0e0bc", "#74603f", "#221a0f"], wood2: ["#a8743c", "#dca866", "#65401c", "#1e1005"], iron2: ["#8b95a0", "#cfd6de", "#4a525c", "#14181d"]
});
const SPEC = "#fffdf2";
/** parts: [markup, material, { l, d, k, ball }]. l: width of the lit edge; d, k: how far the dark and the core shadow reach in from the bottom
 *  right. ball: [cx, cy, rDark, rCore] shades a round form instead: everything outside those circles (centred up and left) is dark, then core. */
const paint = (id, parts, extra = "") => parts.map(([m, mat, o = {}], i) => {
  const p = `${id}-${i}`, [b, l, d, k] = MATS[mat], L = o.l ?? 1.1, D = o.d ?? 2, K = (o.k ?? 3.6) * 0.72;
  const cut = (n, inner) => `<mask id="${p}${n}"><use href="#${p}" fill="#fff"/>${inner}</mask>`, sh = v => `<use href="#${p}" fill="#000" transform="translate(${v} ${v})"/>`, ball = r => `<circle cx="${o.ball[0]}" cy="${o.ball[1]}" r="${r}" fill="#000"/>`;
  return `<defs><g id="${p}">${m}</g>${cut("l", sh(L))}${cut("d", o.ball ? ball(o.ball[2]) : sh(-D))}${cut("k", o.ball ? ball(o.ball[3]) : sh(-K))}</defs>`
    + `<use href="#${p}" transform="translate(.5 .5)" fill="${k}" stroke="${k}" stroke-width="1.5" stroke-linejoin="round"/><use href="#${p}" fill="${k}" stroke="${k}" stroke-width="0.8" stroke-linejoin="round"/>`
    + `<use href="#${p}" fill="${b}"/><rect width="24" height="24" fill="${d}" mask="url(#${p}d)"/><rect width="24" height="24" fill="${k}" mask="url(#${p}k)"/><rect width="24" height="24" fill="${l}" mask="url(#${p}l)"/>`;
}).join("") + extra;
const c = (d, col) => `<path d="${d}" fill="${col}"/>`;
const s = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const band = (a, b, w, w2 = w) => taper([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], t => w + (w2 - w) * t);
const seg = (pts, n = 6) => pts.slice(0, -1).flatMap((a, i) => Array.from({ length: n }, (_, j) => [a[0] + (pts[i + 1][0] - a[0]) * j / n, a[1] + (pts[i + 1][1] - a[1]) * j / n])).concat([pts[pts.length - 1]]);
const T = (pts, deg, cx, cy) => poly(turn(pts, deg, cx, cy));
const THIN = { l: 0.8, d: 0.7, k: 1.15 };
const hornL = bez([9.6, 20.4], [1, 19], [0.6, 9.4], [6.8, 1.8], 24), hornR = bez([14.4, 20.4], [22, 18.6], [22.6, 11.6], [18.4, 5.4], 24);
const burst = (cx, cy, rs, a0 = 0) => poly(rs.map((r, i) => { const a = (a0 + i * 360 / rs.length) * Math.PI / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }));
const ringArc = (r, a0, a1, w, dx = 0, dy = 0) => taper(arc(12 + dx, 12 + dy, r, a0, a1, 14), () => w);
const folds = (d, mat) => s(d, MATS[mat][3], 1.25) + `<g transform="translate(-.75 -.75)">${s(d, MATS[mat][1], 0.7)}</g>`;
export const DAMAGE_ART = {
  V: { name: "Vigor", note: "a heart with its great vessel", art: paint("V", [[fill(taper(bez([12.2, 8], [11.6, 4], [14.4, 1.6], [18.6, 4.2], 14), () => 3.2)), "heart", THIN], [fill("M11.4 22C5.2 17.6 1.8 13.4 2 9C2.2 5.8 4.6 4 7.4 4.2C9.4 4.4 10.8 5.6 11.6 7.2C12.6 5.2 14.6 4 17 4.2C20 4.4 22.2 6.8 22 10C21.8 14.4 17.6 18.2 11.4 22Z"), "heart", { ball: [8.4, 8.6, 8.4, 11] }]], s("M11.8 8.2c-1.2 3.4 1.2 5.6.4 9", MATS.heart[2], 1)) },
  R: { name: "Resolve", note: "from the front, two halves, royal blue", art: paint("R", [[fill(poly([[10.6, 18], [13.4, 18], [13.2, 22.6], [10.8, 22.6]])) + dot(8.6, 18.4, 3) + dot(15.4, 18.4, 3), "royal", { l: 0.9, d: 1.2, k: 2.2 }], [dot(7.6, 7.6, 5.4) + dot(6.2, 12.6, 4.6) + dot(9, 14, 4.4), "royal", { ball: [5.6, 6.6, 7.4, 9.8] }], [dot(16.4, 7.6, 5.4) + dot(17.8, 12.6, 4.6) + dot(15, 14, 4.4), "royal", { ball: [14.6, 6.4, 7.4, 9.8] }]], folds("M3.4 9.6c2 .2 3.2 1.4 3.6 3.2M6.6 4.4c1.4 1.2 1.6 3 3.6 3.8M5.4 15.2c1.4-1.2 3.2-1.2 4.6-.2M20.6 9.6c-2 .2-3.2 1.4-3.6 3.2M17.4 4.4c-1.4 1.2-1.6 3-3.6 3.8M18.6 15.2c-1.4-1.2-3.2-1.2-4.6-.2", "royal")) },
  Ac: { name: "Acid", note: "a drop eating into steel", art: paint("Ac", [[fill("M1.8 17L7.2 16.2a4.8 3.6 0 0 0 9.4.4L22.2 17.4 21.4 22.2H2.6Z"), "steel", { d: 1.4, k: 2.6 }], [fill("M12.8 1.6C12.4 4.6 6.6 8.2 6.4 12.2a5.6 5.6 0 0 0 11.2.2C17.8 8.8 13.6 5.4 12.8 1.6Z"), "acid", { ball: [10, 10.4, 5.2, 7.4] }]], c("M8.6 17.8a3.4 2 0 0 0 6.8 0Z", MATS.acid[3]) + c(circ(4.8, 19.8, 0.9) + circ(18.8, 19.4, 1.1), MATS.steel[3]) + c("M9.2 9.4c.4-1.2 1.2-2 2-2.6c-.2 1-.8 1.8-1 2.8Z", SPEC)) },
  Bl: { name: "Blunt", note: "the same maul, lifted for the dark ground", art: paint("Bl", [[fill(band([2.4, 22], [15.4, 8.4], 2.3, 2)), "wood2", { l: 1, d: 0.6, k: 1 }], [fill(T([[11.2, 4.1], [21.6, 4.1], [21.6, 10.7], [11.2, 10.7]], 43.5, 16.4, 7.4)), "stone2", { l: 1.5, d: 1.5, k: 2.6 }]], c(T([[11.2, 4.1], [12.8, 4.1], [12.8, 10.7], [11.2, 10.7]], 43.5, 16.4, 7.4) + T([[20, 4.1], [21.6, 4.1], [21.6, 10.7], [20, 10.7]], 43.5, 16.4, 7.4), MATS.iron2[0]) + c(T([[11.2, 4.1], [12.8, 4.1], [12.8, 5.4], [11.2, 5.4]], 43.5, 16.4, 7.4) + T([[20, 4.1], [21.6, 4.1], [21.6, 5.4], [20, 5.4]], 43.5, 16.4, 7.4), MATS.iron2[1]) + c(T([[14.6, 6.2], [15.6, 6], [16, 7.6], [15, 7.4]], 43.5, 16.4, 7.4), MATS.stone2[3])) },
  Co: { name: "Cold", note: "broken ice crystals", art: paint("Co", [[fill(poly([[3.4, 12.6], [6.2, 10], [8.8, 12], [9.2, 22], [3.8, 22], [1.8, 16]])) + fill(poly([[18.6, 8.4], [22.2, 12.8], [20.4, 22], [15.6, 22], [16.2, 12]])), "ice", { d: 1.3, k: 2.6 }], [fill(poly([[10.8, 1.6], [14.6, 5.6], [15.6, 22], [9.4, 22], [8.2, 7.2]])), "ice", { d: 1.6, k: 3.2 }], [fill(poly([[11.2, 16.4], [13.8, 18.6], [13.6, 22.2], [9.8, 22.2]])), "ice", THIN]], c(poly([[9.4, 6.2], [10.6, 3.4], [10.2, 12]]) + poly([[4, 13.6], [5.6, 11.8], [4.6, 17]]), SPEC)) },
  El: { name: "Electricity", note: "forked lightning", art: paint("El", [[fill(taper(seg([[14.6, 10.6], [20, 13.4], [18.4, 18.6]]), t => 1.9 * (1 - t) + 0.5)), "elec", THIN], [fill(taper(seg([[15.4, 1.4], [8.4, 9], [14.8, 11.2], [6.4, 22.8]]), t => 4.6 * (1 - t) ** 0.7 + 0.6)), "elec", { l: 1, d: 1, k: 1.7 }]]) },
  Fi: { name: "Fire", note: "a ragged flame", art: paint("Fi", [[fill("M11.4 1.4C12.2 4.6 15 6 15.6 9.4C16.6 8.4 17 7 16.8 5.2C19.8 8 21 11.4 20.2 15C19.6 19.4 16.2 22.4 11.8 22.4C7.4 22.4 3.8 19.4 3.8 15.2C3.8 12.8 4.8 10.8 6.2 9.4C6.4 11.2 7 12.2 8 12.8C7.6 10 8.4 8 9.6 6.4C10.6 5 11.4 3.4 11.4 1.4Z") + fill("M4.8 2.6C5.8 4.2 6.6 5.2 5.6 6.8C4.4 6 4.2 4.2 4.8 2.6Z"), "fire", { l: 0.8, d: 1.3, k: 2.3 }]], c("M11.6 21.6C8.8 21.6 6.8 19.6 6.8 17C6.8 14.6 9 13.4 10 11C10.8 12.4 11 13.6 12.4 14.4C12.8 13 13.6 12 13.4 10.2C15.8 12.4 16.8 14.6 16.4 17.2C16 19.8 14.2 21.6 11.6 21.6Z", "#f3ae1c") + c("M11.6 21.2C10 21.2 9.2 20.1 9.2 18.8C9.2 17.3 10.5 16.5 11.3 15C12.6 16.5 13.8 17.4 13.8 19C13.8 20.2 12.9 21.2 11.6 21.2Z", "#fcefae")) },
  Fo: { name: "Force", note: "an orb bursting the iron ring around it", art: paint("Fo", [[fill(ringArc(9.4, 20, 110, 2.6, 0.9, -0.9) + ringArc(9.4, 140, 235, 2.6, -1, 0.3) + ringArc(9.4, 262, 350, 2.6, 0.5, 1)), "iron2", { l: 0.8, d: 0.8, k: 1.4 }], [dot(12, 12, 5.8), "force", { ball: [10, 10, 4.8, 7] }]], `<circle cx="12" cy="12" r="7.3" fill="none" stroke="${MATS.force[1]}" stroke-width="0.7"/>` + c(circ(10, 10, 1.1), SPEC)) },
  Ho: { name: "Holy", note: "a sun with uneven rays", art: paint("Ho", [[[[4, 5.4, 3.6], [47, 3.4, 3], [86, 6, 3.8], [128, 3.8, 3.2], [171, 5.2, 3.4], [212, 3.2, 3], [258, 5.6, 3.6], [303, 3.6, 3.2], [338, 2.6, 2.6]].map(([a, len, w]) => fill(ray(12, 12.2, a, 5, 5.4 + len, w, 0.5))).join(""), "holy", { l: 0.7, d: 0.8, k: 1.4 }], [dot(12, 12.2, 5.6), "holy", { ball: [10.4, 10.6, 4.6, 6.6] }]]) },
  Pi: { name: "Pierce", note: "a spear: slim head, long shaft", art: paint("Pi", [[fill(band([1.8, 22.2], [13.6, 10.4], 2)), "wood", THIN], [fill(taper(seg([[11.6, 12.4], [22.4, 1.6]], 20), t => t < 0.16 ? 2.8 : 0.4 + 6 * Math.sin(Math.PI * ((t - 0.16) / 0.84) ** 0.55) ** 0.9)), "pierce", { l: 0.8, d: 1, k: 1.7 }]], c(band([11.2, 12.8], [12.6, 11.4], 3.4), MATS.brass[0]) + s("M14.6 9.4L20.6 3.4", MATS.pierce[3], 0.7) + s("M14 8.6L18.4 4.2", SPEC, 0.7)) },
  Ps: { name: "Psychic", note: "an eye, wide open", art: paint("Ps", [[fill("M1.4 12.6C4.8 7 8.8 5 12.6 5C16.6 5 20.4 7.4 22.6 12.2C19.8 16.8 16.4 19 12.4 19C8.2 19 4.4 16.8 1.4 12.6Z"), "psychic", { l: 0.9, d: 1.2, k: 2 }]], c("M3.8 12.6C6.6 8.8 9.6 7.6 12.6 7.6C15.6 7.6 18.6 9.2 20.4 12.2C18.2 15.4 15.6 16.6 12.4 16.6C9.4 16.6 6.4 15.4 3.8 12.6Z", "#e4dacb") + c("M15 15.9c2.2-.6 3.8-1.8 5.4-3.7c-1-1.6-2.2-2.8-3.6-3.6c1 2.6.2 5.4-1.8 7.3Z", "#9d8f8a") + c(circ(12.4, 12, 4.3), MATS.psychic[2]) + c(circ(12.2, 11.8, 3.3), MATS.psychic[0]) + c(circ(12.4, 12, 1.8), "#12060c") + c("M3.8 12.6C6.6 8.8 9.6 7.6 12.6 7.6C15.6 7.6 18.6 9.2 20.4 12.2C18.2 10.2 15.6 9.4 12.6 9.4C9.6 9.4 6.6 10.4 3.8 12.6Z", MATS.psychic[3]) + c(circ(10.8, 10.8, 0.8), SPEC)) },
  Sl: { name: "Slash", note: "a bearded axe", art: paint("Sl", [[fill(band([4.6, 22.4], [12.8, 1.6], 2.2, 1.9)), "wood", THIN], [fill("M10.8 4.2L19.6 1.8C22.2 5.6 22.6 11 20.2 16.4C18.6 13.6 15.8 11.4 12.6 10.6L9.6 9.6Z"), "slash", { l: 0.9, d: 1.6, k: 3 }]], c("M19.6 1.8C22.2 5.6 22.6 11 20.2 16.4L19.4 15C21.2 10.6 20.8 6.2 18.6 2.2Z", MATS.slash[1]) + c(poly([[21.6, 8.2], [20.4, 9], [21.7, 9.8]]), MATS.slash[3]) + c("M19.4 2.6c.8 1.2 1.4 2.6 1.6 4l-.7.1c-.3-1.4-.8-2.6-1.5-3.8Z", SPEC)) },
  Th: { name: "Thunder", note: "a storm cloud and the clap bursting under it", art: paint("Th", [[fill(burst(12, 13.4, [9.6, 5.4, 9, 5, 9.4, 5.2, 8.6, 5.4, 9.8, 5, 9, 5.6, 9.6, 5.2], 200)), "air", { l: 0.9, d: 1, k: 1.8 }], [dot(6.6, 7.6, 4.4) + dot(12, 5.8, 4.6) + dot(17.4, 7.4, 4.4) + fill("M3.4 7.4H20.6C22.6 7.4 22.6 11.4 20.6 11.4H3.4C1.4 11.4 1.4 7.4 3.4 7.4Z"), "storm", { ball: [9.4, 2.8, 7.2, 9] }]], c(poly([[8.4, 15.4], [11, 14], [12.4, 15.6], [15.2, 14.4], [13, 16.6], [11.4, 16]]), MATS.storm[3])) },
  Un: { name: "Unholy", note: "a pair of horns", art: paint("Un", [[fill(poly([[7.6, 18], [16.4, 18], [14.4, 22.4], [12, 20.6], [9.8, 22.4]])), "night", THIN], [fill(taper(hornL, t => 6.2 * (1 - t) ** 0.8 + 0.4)) + fill(taper(hornR, t => 5.4 * (1 - t) ** 0.8 + 0.4)), "unholy", { d: 1.3, k: 2.5 }]], s("M3.6 16.2L7 14M2.4 11.6L5.4 10.6M3.4 6.8L5.6 6.6M20 16L17 13.8M20.8 12L18.4 10.8", MATS.unholy[3], 0.9)) }
};
/** The SVG file of one icon. FIT: a drawing whose outline leaves the 24 x 24 box is made a little smaller, so no edge is cut. */
export const FIT = { El: [-0.91, 1.05, 0.934], Fo: [0.65, 0.3, 0.938], Un: [0.08, -0.93, 0.989], Ho: [-0.29, -0.09, 0.979], Pi: [-0.25, -0.62, 1], Bl: [-0.42, -0.53, 1], Sl: [-1.1, -0.45, 1] };
export const damageSvg = k => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96">${FIT[k] ? `<g transform="translate(${FIT[k][0]} ${FIT[k][1]}) scale(${FIT[k][2]})">${DAMAGE_ART[k].art}</g>` : DAMAGE_ART[k].art}</svg>\n`;
