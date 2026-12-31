// Copied from ../painted-sheet/kit.mjs for the Classic look (one change: the slim edge's corner is a plain plate).
// The drawn pieces of the painted sheet (second pass): frames, stone slabs, plates, sockets, tubes. Every piece is an SVG drawn here, point by point,
// with a seeded random hand (uneven edges, chips), and painted in four flat tones lit from the top left, as the damage icons are. Mockup only.
export const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
export const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const n1 = n => Math.round(n * 10) / 10;
export const D = pts => "M" + pts.map(p => `${n1(p[0])} ${n1(p[1])}`).join("L") + "Z";
const open = pts => "M" + pts.map(p => `${n1(p[0])} ${n1(p[1])}`).join("L");
// [base, lit, dark, core]
export const MAT = {
  grit: ["#4aa356", "#b4efae", "#22592c", "#0b1c0e"],   // Grit's green (icons/health/grit-classic.svg)
  gritDeep: ["#2f7d40", "#8fd894", "#17431f", "#0b1c0e"],   // the same on the light sheet, deep enough for a pale plus
  bronze: ["#8f6d2a", "#dcb964", "#503a12", "#150d03"], bronzeLo: ["#73561f", "#c29c4c", "#3c2a0b", "#100a02"], plate: ["#6a4d1c", "#c9a352", "#36260a", "#0e0802"],
  stone: ["#6c6359", "#a2978a", "#403a33", "#13100d"], stoneLo: ["#5d554c", "#8f8578", "#37322c", "#100e0b"], basalt: ["#39352f", "#6d665b", "#201d19", "#090807"],
  iron: ["#4b4f56", "#9aa1ab", "#292c31", "#0b0c0f"], ironLo: ["#3c4046", "#7f8690", "#202327", "#08090b"], umber: ["#4c3524", "#9a7650", "#2a1b10", "#0d0704"],
  violet: ["#4a3560", "#9a80b8", "#291a38", "#0d0714"], wax: ["#8a2620", "#d06a58", "#521210", "#1c0504"], wood: ["#5a3a1c", "#8f6638", "#38220e", "#120a03"],
  vellum: ["#e3d2a6", "#f4ead0", "#a88d58", "#4a3818"]
};
/** Paints parts on a w x h canvas. A part: [markup without fill, material, { l, d, k: how far the lit rim, the dark side and the near-black side reach; ball: [cx, cy, rDark, rCore] for round forms }]. */
export const paintN = (id, w, h, parts) => parts.map(([m, mat, o = {}], i) => {
  const p = `${id}${i}`, [b, l, d, k] = typeof mat === "string" ? MAT[mat] : mat, L = o.l ?? 1, Dk = o.d ?? 1.8, K = o.k ?? 0.9, sw = o.out ?? 1.4;
  const cut = (n, inner) => `<mask id="${p}${n}" maskUnits="userSpaceOnUse" x="-9" y="-9" width="${w + 18}" height="${h + 18}"><use href="#${p}" fill="#fff"/>${inner}</mask>`, sh = v => `<use href="#${p}" fill="#000" transform="translate(${v} ${v})"/>`, ball = r => `<circle cx="${o.ball[0]}" cy="${o.ball[1]}" r="${r}" fill="#000"/>`;
  return `<defs><g id="${p}">${m}</g>${cut("l", sh(L))}${cut("d", o.ball ? ball(o.ball[2]) : sh(-Dk))}${cut("k", o.ball ? ball(o.ball[3]) : sh(-K))}</defs>`
    + (sw ? `<use href="#${p}" transform="translate(.5 .5)" fill="${k}" stroke="${k}" stroke-width="${sw}" stroke-linejoin="round"/>` : "")
    + `<use href="#${p}" fill="${b}"/><rect x="-9" y="-9" width="${w + 18}" height="${h + 18}" fill="${d}" mask="url(#${p}d)"/><rect x="-9" y="-9" width="${w + 18}" height="${h + 18}" fill="${k}" mask="url(#${p}k)"/><rect x="-9" y="-9" width="${w + 18}" height="${h + 18}" fill="${l}" mask="url(#${p}l)"/>`;
}).join("");
const svg = (w, h, inner, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${extra}>${inner}</svg>`;
/** A closed outline drawn by hand: the corners (clockwise) joined by lines that wander by amp and now and then lose a chip (toward the inside). */
export function rough(corners, r, { step = 9, amp = 0.5, chip = 0.12, depth = 1.5 } = {}) {
  const out = [];
  corners.forEach((a, i) => { const b = corners[(i + 1) % corners.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    out.push([a[0] + (r() - 0.5) * amp, a[1] + (r() - 0.5) * amp]);
    for (let t = step * (0.5 + r() * 0.6); t < L - step * 0.5; t += step * (0.6 + r() * 0.8)) {
      if (r() < chip && t + 5 < L - 3) { const d = depth * (0.5 + r()), w = 1.5 + r() * 2.5; out.push([a[0] + ux * t, a[1] + uy * t], [a[0] + ux * (t + w * 0.4) + nx * d, a[1] + uy * (t + w * 0.4) + ny * d], [a[0] + ux * (t + w) + nx * d * 0.3, a[1] + uy * (t + w) + ny * d * 0.3]); t += w; }
      else { const o = (r() - 0.5) * 2 * amp; out.push([a[0] + ux * t + nx * o, a[1] + uy * t + ny * o]); }
    } });
  return out;
}
const blob = (cx, cy, rx, ry, r, n = 9) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, k = 0.65 + r() * 0.6; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
/** A rivet or boss: a cast shadow to the lower right, a dark body, a lit cap pushed to the upper left, one hard point of light. */
const rivet = ([x, y], r, [b, l, d, k]) => `<circle cx="${n1(x + r * 0.45)}" cy="${n1(y + r * 0.5)}" r="${n1(r * 1.05)}" fill="${k}" opacity=".7"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${k}"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r * 0.82)}" fill="${d}"/><circle cx="${n1(x - r * 0.14)}" cy="${n1(y - r * 0.14)}" r="${n1(r * 0.62)}" fill="${b}"/><circle cx="${n1(x - r * 0.32)}" cy="${n1(y - r * 0.34)}" r="${n1(r * 0.28)}" fill="${l}"/>`;
const crack = (pts, k = "#0c0a08", l = "rgba(255,244,220,.28)", w = 0.8) => `<path d="${open(pts.map(([x, y]) => [x + 0.6, y + 0.6]))}" fill="none" stroke="${l}" stroke-width="${w}"/><path d="${open(pts)}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linejoin="round"/>`;
const wander = (a, b, r, n = 4, amp = 2) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, e = i && i < n ? 1 : 0; return [a[0] + (b[0] - a[0]) * t + (r() - 0.5) * amp * e, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * amp * e]; });

// ---------------------------------------------------------------- frames
// A frame is four edge strips (each repeats along its side) and four corner pieces laid over their ends. In Foundry: backgrounds on the window, or a border-image.
const SIDE = { top: (W, len) => [p => p, len, W], bottom: (W, len) => [([x, y]) => [x, W - y], len, W], left: (W, len) => [([x, y]) => [y, x], W, len], right: (W, len) => [([x, y]) => [W - y, x], W, len] };
/** One line along a strip, three periods long (so the paint has no seam at the tile's ends): wanders by amp, loses chips toward `into`. */
const pline = (len, y, r, { amp = 0.45, step = 10, chip = 0.1, into = 1, depth = 1.4 } = {}) => { const pts = [];
  for (let x = r() * 3; x < len - 4; x += step * (0.6 + r() * 0.8)) { pts.push([x, y + (r() - 0.5) * 2 * amp]); if (r() < chip && x + 9 < len) { const d = into * depth * (0.6 + r()); pts.push([x + 1.2, y + d], [x + 2.5 + r() * 2.5, y + d * 0.35]); x += 5; } }
  return [-len, 0, len].flatMap(dx => pts.map(([x, yy]) => [x + dx, yy])); };
const band = (len, y0, y1, r, o = {}) => [...pline(len, y0, r, { ...o, into: 1 }), ...pline(len, y1, r, { ...o, into: -1 }).reverse()];
const blocks = (len, y0, y1, r, min = 30, max = 64) => { const js = []; for (let x = r() * 20; x < len - min * 0.6; x += min + r() * (max - min)) js.push(x); const out = [];
  js.forEach((x, i) => { const x1 = i + 1 < js.length ? js[i + 1] : js[0] + len; out.push(rough([[x + 0.7, y0], [x1 - 0.7, y0], [x1 - 0.7, y1], [x + 0.7, y1]], r, { step: 8, amp: 0.45, chip: 0.16, depth: 1.5 })); });
  return [-len, 0, len].flatMap(dx => out.map(p => p.map(([x, y]) => [x + dx, y]))); };
const PROFILES = {
  // wide bronze-bound stone: a bronze rail, a course of stone blocks, a thinner bronze rail
  bound: { W: 28, C: 62, lens: { top: 236, bottom: 208, left: 244, right: 216 }, corner: "bronze",
    edge(len, r, lit) { const M = lit ? ["bronze", "stone"] : ["bronzeLo", "stoneLo"], parts = [], more = [];
      parts.push([[band(len, 2.2, 27.6, r, { amp: 0.5, chip: 0.14, depth: 1.3 })], ["#17110a", "#17110a", "#0b0805", "#000"], { out: 0.8 }]);
      parts.push([[band(len, 3.2, 10.6, r, { amp: 0.4, chip: 0.1 })], M[0], { l: 1, d: 1.8, k: 0.9 }]);
      parts.push([blocks(len, 12, 20.4, r), M[1], { l: 0.9, d: 1.5, k: 0.7, out: 0.9 }]);
      parts.push([[band(len, 21.8, 26.8, r, { amp: 0.35, chip: 0.1, depth: 1 })], M[0], { l: 0.9, d: 1.4, k: 0.7 }]);
      for (let x = 18 + r() * 20; x < len - 10; x += 52 + r() * 30) more.push({ rivet: [x, 6.9], r: 2.1, mat: M[0] });
      for (let i = 0; i < 4; i++) { const x = r() * (len - 20), y = 4.5 + r() * 4; more.push({ scratch: [[x, y], [x + 5 + r() * 9, y + (r() - 0.5) * 2.4]] }); }
      for (let i = 0; i < 3; i++) { const x = r() * (len - 20) + 6; more.push({ crack: wander([x, 12.2], [x + (r() - 0.5) * 9, 20.2], r, 3, 2.4) }); }
      for (let i = 0; i < 5; i++) more.push({ verd: blob(r() * len, r() < 0.5 ? 11.2 : 21, 3 + r() * 5, 0.9 + r() * 0.5, r) });
      for (let i = 0; i < 3; i++) more.push({ shade: blob(r() * len, 16, 6 + r() * 8, 3, r), fill: r() < 0.5 ? "rgba(255,244,220,.09)" : "rgba(0,0,0,.14)" });
      return { parts, more }; } },
  // a slim bronze edge (classic-sheet): a flat forged bar of three hard planes (lit outer bevel, flat face, dark inner lip), nearly straight, a few nicks and scratches
  slim: { W: 9, C: 14, lens: { top: 236, bottom: 208, left: 244, right: 216 }, corner: "bronzeSlim",
    edge(len, r, lit) { const M = lit ? ["#8a6826", "#d0aa58", "#4a350f", "#4a350f"] : ["#70531c", "#b8924a", "#33240a", "#33240a"], more = [], o = { amp: 0.1, step: 40, chip: 0.06, depth: 0.7 };
      for (let i = 0; i < 4; i++) { const x = r() * (len - 24), y = 3.6 + r() * 2.2; more.push({ scratch: [[x, y], [x + 6 + r() * 12, y + (r() - 0.5) * 1.4]] }); }
      return { parts: [[[band(len, 0.6, 8.4, r, o)], ["#0d0905", "#0d0905", "#0d0905", "#0d0905"], { out: 0 }], [[band(len, 1.2, 7.8, r, o)], M, { l: 1.7, d: 1.6, k: 0, out: 0 }]], more }; } },
  // forged iron straps on a dark board, with the page's worn edge showing inside them
  straps: { W: 22, C: 50, lens: { top: 236, bottom: 208, left: 244, right: 216 }, corner: "iron",
    edge(len, r, lit, side) { const M = lit ? "iron" : "ironLo", parts = [], more = [];
      parts.push([[band(len, 1.2, 22.6, r, { amp: 0.4, chip: 0.08 })], ["#1d1510", "#2a1f17", "#0e0906", "#000"], { out: 0.8 }]);
      if (side !== "top") { const edge = pline(len, 17.6, r, { amp: 0.9, step: 6, chip: 0.22, into: 1, depth: 1.6 }); parts.push([[[...edge, [2 * len, 30], [-len, 30]]], "vellum", { l: 0, d: 1.3, k: 0, out: 0.7 }]); }
      parts.push([[band(len, 2.6, 14.4, r, { amp: 0.55, step: 12, chip: 0.12, depth: 1.2 })], M, { l: 1, d: 2, k: 1 }]);
      // hammered planes: flat patches a shade lighter or darker, with straight sides
      for (let x = r() * 12; x < len - 8; x += 10 + r() * 16) { const w = 7 + r() * 9, y = 4.4 + r() * 2.5, h = 4 + r() * 3.6, s = (r() - 0.5) * 3; more.push({ shade: [[x, y], [x + w, y + s * 0.3], [x + w - 1, y + h], [x + 1.5, y + h - s * 0.3]], fill: r() < 0.55 ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.2)" }); }
      for (let x = 14 + r() * 16; x < len - 8; x += 40 + r() * 22) more.push({ rivet: [x, 8.4], r: 2.3, mat: M });
      for (let i = 0; i < 3; i++) more.push({ verd: blob(r() * len, 13.6, 3 + r() * 4, 0.8, r), fill: "#8a4a22" });
      return { parts, more }; } }
};
const extras = (more, map) => more.map(m => m.rivet ? rivet(map(m.rivet), m.r, MAT[m.mat])
  : m.scratch ? `<path d="${open(m.scratch.map(map))}" stroke="rgba(255,236,180,.5)" stroke-width=".6" fill="none"/>`
  : m.crack ? crack(m.crack.map(map))
  : m.verd ? `<path d="${D(m.verd.map(map))}" fill="${m.fill ?? "#4f8f76"}" opacity=".55"/>`
  : `<path d="${D(m.shade.map(map))}" fill="${m.fill}"/>`).join("");
function edgeTile(prof, side, seed) {
  const P = PROFILES[prof], len = P.lens[side], [map, w, h] = SIDE[side](P.W, len), r = rng(seed), { parts, more } = P.edge(len, r, side === "top" || side === "left", side);
  const three = [-len, 0, len].flatMap(dx => more.map(m => { const sh = p => [p[0] + dx, p[1]], o = { ...m }; for (const k of ["scratch", "crack", "verd", "shade"]) if (m[k]) o[k] = m[k].map(sh); if (m.rivet) o.rivet = sh(m.rivet); return o; }));
  return { w, h, svg: svg(w, h, paintN(`e${side[0]}`, w, h, parts.map(([polys, mat, o]) => [`<path d="${polys.map(p => D(p.map(map))).join("")}"/>`, mat, o])) + extras(three, map)) };
}
const CORNERS = {
  // a heavy L of bronze with pointed arm ends, a rounded inside corner, a boss and two rivets
  bronze(C, W, r, flip) { const i = W + 2.4, e = C - 1.5, f = 10;
    const fillet = Array.from({ length: 5 }, (_, k) => { const a = (k + 0.5) / 5 * Math.PI / 2; return [i + f - Math.sin(a) * f, i + f - Math.cos(a) * f]; }).reverse();
    const pts = rough([[1, 1], [e - 9, 1], [e, W / 2 + 1], [e - 9, i], [i + f, i], ...fillet, [i, i + f], [i, e - 9], [W / 2 + 1, e], [1, e - 9]], r, { step: 8, amp: 0.55, chip: 0.14, depth: 1.5 });
    const inner = rough([[5.2, 5.2], [e - 11, 5.2], [e - 6.5, W / 2 + 1], [e - 11, i - 4.2], [i + f - 2, i - 4.2], [i - 4.2, i + f - 2], [i - 4.2, e - 11], [W / 2 + 1, e - 6.5], [5.2, e - 11]], r, { step: 9, amp: 0.3, chip: 0 });
    const m = p => flip(p);
    return paintN("c", C + 6, C + 6, [[`<path d="${D(pts.map(m))}"/>`, "bronze", { l: 1.3, d: 2.4, k: 1.2, out: 1.6 }]])
      + `<path d="${D(inner.map(m).map(([x, y]) => [x + 0.7, y + 0.7]))}" fill="none" stroke="rgba(255,230,160,.5)" stroke-width=".8"/><path d="${D(inner.map(m))}" fill="none" stroke="#2a1c06" stroke-width="1"/>`
      + [[i + 5, i + 5, 4.5, 2.2], [W / 2 + 6, e - 16, 3.4, 1.2], [e - 16, W / 2 + 6, 3, 1.2]].map(([x, y, a, b]) => `<path d="${D(blob(x, y, a, b + 1, r).map(m))}" fill="#4f8f76" opacity=".5"/>`).join("")
      + rivet(m([W / 2 + 1.5, W / 2 + 1.5]), 6.2, MAT.bronze) + rivet(m([e - 13.5, W / 2 + 1]), 2.3, MAT.bronze) + rivet(m([W / 2 + 1, e - 13.5]), 2.3, MAT.bronze)
      + `<path d="${open(wander([W / 2 + 9, 9], [W + 14, 15], r, 3, 2).map(m))}" stroke="rgba(255,236,180,.45)" stroke-width=".6" fill="none"/>`; },
  // classic-sheet: a plain square plate over the rails' meeting, one small rivet (the pointed one read as a toy)
  bronzeSlim(C, W, r, flip) { const e = W + 2.2; const pts = rough([[0.6, 0.6], [e, 0.6], [e, e], [0.6, e]], r, { step: 6, amp: 0.3, chip: 0, depth: 0 });
    return paintN("c", C + 4, C + 4, [[`<path d="${D(pts.map(flip))}"/>`, "bronze", { l: 0.9, d: 1.5, k: 0.7, out: 1 }]]) + rivet(flip([e / 2 + 0.3, e / 2 + 0.3]), 1.7, MAT.bronze); },
  // a forged iron bracket: a cut-cornered L with a spade end on each arm
  iron(C, W, r, flip) { const i = 17.4, e = C - 1.5;
    const pts = rough([[4, 1], [e - 14, 1], [e - 11, 3.4], [e - 5, 1.6], [e, i / 2 + 0.5], [e - 5, i - 0.4], [e - 11, i - 2.6], [e - 14, i], [i + 5, i], [i, i + 5], [i, e - 14], [i - 2.6, e - 11], [i - 0.4, e - 5], [i / 2 + 0.5, e], [1.6, e - 5], [3.4, e - 11], [1, e - 14], [1, 4]], r, { step: 7, amp: 0.6, chip: 0.12, depth: 1.3 });
    const planes = Array.from({ length: 9 }, () => { const t = r(), arm = r() < 0.5, x = arm ? 5 + t * (e - 22) : 3.5 + r() * 6, y = arm ? 3.5 + r() * 6 : 5 + t * (e - 22), w = 5 + r() * 7, h = 3.5 + r() * 4; return `<path d="${D([[x, y], [x + w, y + 1], [x + w - 1, y + h], [x + 1, y + h - 1]].map(flip))}" fill="${r() < 0.55 ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.22)"}"/>`; }).join("");
    return paintN("c", C + 6, C + 6, [[`<path d="${D(pts.map(flip))}"/>`, "iron", { l: 1.2, d: 2.2, k: 1.1, out: 1.6 }]]) + planes
      + `<path d="${D(blob(i + 1, i + 1, 4, 2.4, r).map(flip))}" fill="#8a4a22" opacity=".5"/>`
      + rivet(flip([i / 2 + 0.6, i / 2 + 0.6]), 3.6, MAT.iron) + rivet(flip([e - 8.4, i / 2 + 0.4]), 2.2, MAT.iron) + rivet(flip([i / 2 + 0.4, e - 8.4]), 2.2, MAT.iron) + rivet(flip([e - 24, i / 2 + 0.4]), 1.8, MAT.iron) + rivet(flip([i / 2 + 0.4, e - 24]), 1.8, MAT.iron); }
};
/** The CSS of a frame around .mk-win (the mockup's window box). */
export function frameCss(prof, seed = 7) {
  const P = PROFILES[prof], { W, C } = P, S = C + 6, t = Object.fromEntries(Object.keys(SIDE).map((s, i) => [s, edgeTile(prof, s, seed + i * 13)]));
  const flips = { tl: p => p, tr: ([x, y]) => [S - x, y], bl: ([x, y]) => [x, S - y], br: ([x, y]) => [S - x, S - y] };
  const cs = Object.fromEntries(Object.entries(flips).map(([k, fl], i) => [k, uri(svg(S, S, CORNERS[P.corner](C, W, rng(seed * 3 + i * 7), fl)))]));
  return `.mk-win { padding: ${W}px; background: ${uri(t.top.svg)} 0 0 / ${t.top.w}px ${W}px repeat-x, ${uri(t.bottom.svg)} 0 100% / ${t.bottom.w}px ${W}px repeat-x, ${uri(t.left.svg)} 0 0 / ${W}px ${t.left.h}px repeat-y, ${uri(t.right.svg)} 100% 0 / ${W}px ${t.right.h}px repeat-y; box-shadow: 4px 6px 0 rgba(0,0,0,.35); }
.mk-win::after { content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none; background: ${cs.tl} 0 0 / ${S}px no-repeat, ${cs.tr} 100% 0 / ${S}px no-repeat, ${cs.bl} 0 100% / ${S}px no-repeat, ${cs.br} 100% 100% / ${S}px no-repeat; }`;
}

// ---------------------------------------------------------------- slabs and plates (nine-slice border images)
/** A stone slab with a sunk panel cut into it: a border-image. rim: the stone's width around the panel. */
export function slabImage(mat, seed, { rim = 9, mid = 150, face = true } = {}) {
  const S = rim * 2 + mid + 6, r = rng(seed), a = 0.8, b = S - 0.8, i0 = rim + 0.2, i1 = S - rim - 0.2;
  const outer = rough([[a, a], [b, a], [b, b], [a, b]], r, { step: 9, amp: 0.5, chip: 0.2, depth: 1.7 }), inner = rough([[i0, i0], [i0, i1], [i1, i1], [i1, i0]], r, { step: 11, amp: 0.35, chip: 0.08, depth: -1 });
  const marks = face ? Array.from({ length: 10 }, () => { const side = Math.floor(r() * 4), t = 6 + r() * (S - 12), c = rim / 2 + 0.5, p = side === 0 ? [t, c] : side === 1 ? [S - c, t] : side === 2 ? [t, S - c] : [c, t], h = side % 2 === 0;
    return r() < 0.35 ? crack(wander([p[0], p[1] - (h ? rim / 2 - 1 : 0)], [p[0] + (h ? (r() - 0.5) * 6 : rim / 2 - 1), p[1] + (h ? rim / 2 - 1 : (r() - 0.5) * 6)], r, 2, 1.6), "#191512", "rgba(255,244,220,.22)", 0.7)
      : `<path d="${D(blob(p[0], p[1], h ? 5 + r() * 9 : 2.4, h ? 2.4 : 5 + r() * 9, r))}" fill="${r() < 0.5 ? "rgba(255,244,220,.1)" : "rgba(0,0,0,.16)"}"/>`; }).join("") : "";
  return { svg: svg(S, S, paintN("s", S, S, [[`<path fill-rule="evenodd" d="${D(outer)}${D(inner)}"/>`, mat, { l: 1.1, d: 1.9, k: 0.9, out: 1.2 }]]) + marks), slice: rim + 3, S };
}
/** A struck metal plate, filled: a border-image with its middle kept. */
export function plateImage(mat, seed, { w = 64, h = 30, o = {} } = {}) {
  const r = rng(seed), pts = rough([[1.2, 1.2], [w - 1.2, 1.4], [w - 1.4, h - 1.2], [1.4, h - 1.4]], r, { step: 6, amp: 0.6, chip: 0.16, depth: 1.1 });
  const dents = Array.from({ length: 3 }, () => { const x = 6 + r() * (w - 12), y = 2.6 + (r() < 0.5 ? 0 : h - 6.4); return `<path d="${D(blob(x, y, 2.6, 0.9, r, 6))}" fill="rgba(0,0,0,.22)"/>`; }).join("");
  return { svg: svg(w, h, paintN("p", w, h, [[`<path d="${D(pts)}"/>`, mat, { l: 1, d: 1.7, k: 0.8, out: 1.2, ...o }]]) + dents), slice: 7 };
}
/** A thin metal rim around a hole (a tab, a niche's trim): a border-image, its middle empty. */
export function rimImage(mat, seed, { S = 60, t = 3.4, flat = false } = {}) {
  const r = rng(seed), outer = rough([[1, 1], [S - 1, 1], [S - 1, S - 1], [1, S - 1]], r, flat ? { step: 22, amp: 0.1, chip: 0.05, depth: 0.6 } : { step: 7, amp: 0.45, chip: 0.1, depth: 0.9 }), inner = rough([[t + 1, t + 1], [t + 1, S - t - 1], [S - t - 1, S - t - 1], [S - t - 1, t + 1]], r, flat ? { step: 22, amp: 0.08, chip: 0 } : { step: 9, amp: 0.3, chip: 0 });
  if (flat) return { svg: svg(S, S, paintN("r", S, S, [[`<path fill-rule="evenodd" d="${D(outer)}${D(inner)}"/>`, ["#8a6826", "#d0aa58", "#4a350f", "#4a350f"], { l: 1.1, d: 1, k: 0, out: 0.8 }]])), slice: Math.ceil(t + 3) };
  return { svg: svg(S, S, paintN("r", S, S, [[`<path fill-rule="evenodd" d="${D(outer)}${D(inner)}"/>`, mat, { l: 0.9, d: 1.3, k: 0.6, out: 1.1 }]])), slice: Math.ceil(t + 3) };
}
/** A stone face to lay under a whole block: broad planes a shade lighter or darker, a few cracks and pits. No grain. */
export function stoneFace(mat, seed, w = 320, h = 220) {
  const r = rng(seed), [b] = MAT[mat];
  const planes = Array.from({ length: 11 }, () => `<path d="${D(blob(30 + r() * (w - 60), 26 + r() * (h - 52), 22 + r() * 34, 12 + r() * 18, r, 8))}" fill="${r() < 0.5 ? "rgba(255,244,220,.07)" : "rgba(0,0,0,.13)"}"/>`).join("");
  const cracks = Array.from({ length: 4 }, () => { const x = 20 + r() * (w - 60), y = 16 + r() * (h - 50); return crack(wander([x, y], [x + 14 + r() * 26, y + (r() - 0.5) * 30], r, 4, 5), "#1d1915", "rgba(255,244,220,.2)", 0.8); }).join("");
  const pits = Array.from({ length: 14 }, () => { const x = 8 + r() * (w - 16), y = 8 + r() * (h - 16), q = 0.7 + r() * 0.8; return `<circle cx="${n1(x + 0.5)}" cy="${n1(y + 0.5)}" r="${n1(q)}" fill="rgba(255,244,220,.25)"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(q)}" fill="#1d1915"/>`; }).join("");
  return { svg: svg(w, h, `<rect width="${w}" height="${h}" fill="${b}"/>${planes}${cracks}${pits}`), w, h };
}
/** A plank for a title bar: long planes and a few grain lines, drawn; it repeats sideways. */
export function plank(seed, w = 260, h = 34) {
  const r = rng(seed), [b, l, d, k] = MAT.wood;
  const grain = Array.from({ length: 7 }, () => { const y = 4 + r() * (h - 8), x = r() * w * 0.6; return `<path d="${open(wander([x, y], [x + 50 + r() * 90, y + (r() - 0.5) * 3], r, 4, 1.6))}" stroke="${r() < 0.6 ? d : l}" stroke-opacity="${r() < 0.5 ? 0.9 : 0.45}" stroke-width="${n1(0.7 + r() * 0.8)}" fill="none"/>`; }).join("");
  const planes = Array.from({ length: 4 }, () => `<path d="${D(blob(r() * w, r() * h, 40 + r() * 40, 5 + r() * 5, r, 8))}" fill="${r() < 0.5 ? "rgba(255,220,170,.07)" : "rgba(0,0,0,.18)"}"/>`).join("");
  return { svg: svg(w, h, `<rect width="${w}" height="${h}" fill="${b}"/>${planes}${grain}<rect width="${w}" height="1.2" fill="${l}" opacity=".7"/><rect y="${h - 2.2}" width="${w}" height="2.2" fill="${k}"/>`, ' preserveAspectRatio="none"'), w, h };
}

// ---------------------------------------------------------------- small pieces
const ngon = (cx, cy, rad, n, rot, r, amp = 0.5) => Array.from({ length: n }, (_, i) => { const a = rot + i / n * 2 * Math.PI; return [cx + Math.cos(a) * rad + (r() - 0.5) * amp, cy + Math.sin(a) * rad + (r() - 0.5) * amp]; });
/** An AP socket (24 x 24): an eight-sided metal setting; with a gem, a cut stone of four facets and a table; without, the dark empty seat. gem: [table, lit, dark, core], or "rim": the empty seat with a blue edge (an AP spent by this step). struck: a red bar across the seat (an AP Slowed takes). */
export function socket(metal, gem, seed, struck = false) {
  const r = rng(seed), ring = ngon(12, 12, 10.8, 8, Math.PI / 8, r, 0.8), seat = ngon(12, 12, 6.9, 4, Math.PI / 2, r, 0.3), [t, b, rr, l] = [[12, 4.6], [12, 19.4], [19.4, 12], [4.6, 12]];
  let inner;
  if (gem === "rim") inner = `<path d="${D(seat)}" fill="#050403"/><path d="${D([[12, 5.6], [18.4, 12], [12, 18.4], [5.6, 12]])}" fill="none" stroke="#8fb8ff" stroke-width="2.6"/>`;
  else if (gem) { const [g, gl, gd, gk] = gem, c = [[12, 8.6], [15.4, 12], [12, 15.4], [8.6, 12]];
    inner = `<path d="${D([t, rr, b, l])}" fill="${gk}"/><path d="${D([l, t, c[0], c[3]])}" fill="${gl}"/><path d="${D([t, rr, c[1], c[0]])}" fill="${g}"/><path d="${D([l, b, c[2], c[3]])}" fill="${gd}"/><path d="${D([rr, b, c[2], c[1]])}" fill="${gk}"/><path d="${D(c)}" fill="${g}"/><path d="${D([[9.4, 11.4], [11.6, 9.2], [12.6, 10.2], [10.4, 12.4]])}" fill="#fff" opacity=".85"/><path d="${D([t, rr, b, l])}" fill="none" stroke="${gk}" stroke-width=".8"/>`; }
  else inner = `<path d="${D(seat)}" fill="#050403"/><path d="${open([[12.6, 18], [18, 12.6]])}" stroke="rgba(255,236,180,.35)" stroke-width=".9" fill="none"/><path d="${open([seat[2], seat[3], seat[0]])}" stroke="#000" stroke-width="1.6" fill="none"/>`;
  return svg(24, 24, paintN("k", 24, 24, [[`<path fill-rule="evenodd" d="${D(ring)}${D([[12, 3.4], [3.4, 12], [12, 20.6], [20.6, 12]])}"/>`, metal, { l: 1, d: 1.6, k: 0.8, out: 1.3 }]]) + `<path d="${D([[12, 3.6], [20.4, 12], [12, 20.4], [3.6, 12]])}" fill="#0a0806"/>` + inner + (struck ? `<path d="M6.4 17.6L17.6 6.4" stroke="#1c0503" stroke-width="5.4"/><path d="M6.4 17.6L17.6 6.4" stroke="#d8412f" stroke-width="3.2"/><path d="M6 16.8L16.8 6" stroke="#ffb09e" stroke-width=".9"/>` : ""));
}
/** A Rally coin (16 x 16; v0.1.76, Lucas: the coins, in Grit's green): struck metal with a raised rim and a plus. state: "on"; "off", the empty seat it
 *  lay in (ground: a pale one on the light sheet); "go", about to be spent: a bright bronze edge, the plus alone in it. */
export function coin(metal, state, seed, ground = "dark") {
  const r = rng(seed), [b, l, d, k] = MAT[metal], edge = ngon(8, 8, 6.6, 11, r() * 3, r, 0.5), plus = (c, w) => `<path d="M8 5V11M5 8H11" stroke="${c}" stroke-width="${w}"/>`;
  if (state === "off") return svg(16, 16, ground === "light" ? `<path d="${D(edge)}" fill="#d3c096" stroke="#8a7040" stroke-width="1"/>` : `<path d="${D(edge)}" fill="#060504" stroke="#503a12" stroke-width="1"/><path d="${open([[9, 13.6], [13.6, 9]])}" stroke="rgba(255,236,180,.3)" stroke-width=".9" fill="none"/>`);
  if (state === "go") return svg(16, 16, ground === "light" ? `<path d="${D(edge)}" fill="#f7efdc" stroke="#7a5418" stroke-width="1.6"/>${plus("#256d39", 2)}` : `<path d="${D(edge)}" fill="#0f0b08" stroke="#1a130a" stroke-width="3"/><path d="${D(edge)}" fill="#0f0b08" stroke="#e8c878" stroke-width="1.4"/>${plus("#7fdc82", 2)}`);
  return svg(16, 16, paintN("o", 16, 16, [[`<path d="${D(edge)}"/>`, metal, { l: 0.9, d: 1.5, k: 0.7, out: 1.2 }]]) + (ground === "light" ? plus("#fbf4e2", 2) : plus(k, 1.8)));
}
/** Modern's Rally coin (14 x 14): flat, the same three states. */
const FLAT = { dark: { fill: "#57b862", rim: "#2f7f40", plus: "#0f2413", bed: "#0f0b08", line: "#7d6c52", go: "#e8c36c", up: "#57b862" }, light: { fill: "#256d39", rim: "#174a25", plus: "#f6efdc", bed: "#e2d3b1", line: "#9b8560", go: "#7a5418", up: "#256d39" } };
export function flatCoin(state, ground) {
  const c = FLAT[ground], disc = (f, s, w) => `<circle cx="7" cy="7" r="${6.5 - w / 2}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`, plus = x => `<path d="M7 4V10M4 7H10" stroke="${x}" stroke-width="2"/>`;
  return svg(14, 14, state === "on" ? disc(c.fill, c.rim, 1) + plus(c.plus) : state === "go" ? disc(ground === "light" ? "#f7efdc" : c.bed, c.go, 1.5) + plus(c.up) : disc(c.bed, c.line, 1));
}
/** An end cap for a pool tube (12 x 22): a ferrule of two rings. */
export function cap(metal, seed, flip = false) {
  const r = rng(seed), m = p => flip ? [12 - p[0], p[1]] : p, body = rough([[1, 2.4], [8.6, 2.4], [8.6, 5], [11, 5], [11, 17], [8.6, 17], [8.6, 19.6], [1, 19.6]], r, { step: 5, amp: 0.4, chip: 0.06, depth: 0.7 });
  return svg(12, 22, paintN("f", 12, 22, [[`<path d="${D(body.map(m))}"/>`, metal, { l: 1, d: 1.7, k: 0.8, out: 1.2 }]]) + `<path d="${open([[5, 3.4], [5, 18.6]].map(m))}" stroke="${MAT[metal][3]}" stroke-width="1"/><path d="${open([[5.9, 3.6], [5.9, 9]].map(m))}" stroke="${MAT[metal][1]}" stroke-width=".8"/>`);
}
/** A heavy ring for the portrait (60 x 60): an uneven band, four studs. */
export function ring(metal, seed, { studs = true, lumpy = 0.5, hole = 21.6 } = {}) {
  const r = rng(seed), out = ngon(30, 30, 28.6, 26, 0.1, r, lumpy * 1.6), inn = ngon(30, 30, hole, 22, 0.2, r, lumpy * 0.8).reverse();
  return svg(60, 60, paintN("g", 60, 60, [[`<path fill-rule="evenodd" d="${D(out)}${D(inn)}"/>`, metal, { l: 1.4, d: 2.6, k: 1.2, out: 1.6 }]])
    + (studs ? [45, 135, 225, 315].map(a => rivet([30 + Math.cos(a * Math.PI / 180) * 25, 30 + Math.sin(a * Math.PI / 180) * 25], 2.2, MAT[metal])).join("") : ""));
}
/** A cloth strip's shading, stretched over a heading: two hems of stitches, a few broad folds, a lit top and a dark foot. */
export function cloth(seed, w = 300, h = 30) {
  const r = rng(seed), folds = Array.from({ length: 5 }, () => { const x = r() * w, ww = 14 + r() * 30, s = (r() - 0.5) * 10; return `<path d="${D([[x, 0], [x + ww, 0], [x + ww + s, h], [x + s, h]])}" fill="${r() < 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.2)"}"/>`; }).join("");
  return svg(w, h, `${folds}<rect width="${w}" height="1.4" fill="rgba(255,255,255,.22)"/><rect y="${h - 2.4}" width="${w}" height="2.4" fill="rgba(0,0,0,.5)"/><path d="M0 3.6H${w}M0 ${h - 4.6}H${w}" stroke="rgba(0,0,0,.45)" stroke-width="1" fill="none"/><path d="M0 4.6H${w}" stroke="rgba(255,255,255,.14)" stroke-width="1" fill="none"/>`, ' preserveAspectRatio="none"');
}
/** A wax seal's rim for the portrait (60 x 60): a pressed blob, thick where the wax ran. */
export const waxRing = seed => ring("wax", seed, { studs: false, lumpy: 1.6 });
/** A niche's trim (a border-image, its middle empty): dressed stone or metal around an arched hole. */
export function nicheImage(mat, seed, { S = 72, t = 5.4, arch = 13 } = {}) {
  const r = rng(seed), outer = rough([[0.8, 0.8], [S - 0.8, 0.8], [S - 0.8, S - 0.8], [0.8, S - 0.8]], r, { step: 8, amp: 0.45, chip: 0.14, depth: 1.1 }), a = t, b = S - t;
  const q = (cx, cy, a0) => Array.from({ length: 6 }, (_, i) => { const an = a0 + i / 5 * Math.PI / 2; return [cx + Math.cos(an) * arch, cy + Math.sin(an) * arch]; });
  const hole = [[a, b], ...q(a + arch, a + arch, Math.PI), ...q(b - arch, a + arch, -Math.PI / 2), [b, b]].reverse();
  return { svg: svg(S, S, paintN("n", S, S, [[`<path fill-rule="evenodd" d="${D(outer)}${D(hole)}"/>`, mat, { l: 1, d: 1.7, k: 0.8, out: 1.2 }]])), slice: 20 };
}
/** Leather, drawn (classic-sheet): broad soft creases and worn patches in a few close tones. No grain. It repeats; nothing reaches its edges. */
export function leather(seed, w = 340, h = 150, base = "#281a10", tones = ["#33231688", "#1d130b99", "#3a281988", "#1a110a99"]) {
  const r = rng(seed);
  const wear = Array.from({ length: 9 }, (_, i) => `<path d="${D(blob(40 + r() * (w - 80), 34 + r() * (h - 68), 26 + r() * 36, 12 + r() * 16, r, 9))}" fill="${tones[i % tones.length]}"/>`).join("");
  const creases = Array.from({ length: 6 }, () => { const x = 30 + r() * (w - 150), y = 26 + r() * (h - 52), p = wander([x, y], [x + 50 + r() * 60, y + (r() - 0.5) * 34], r, 4, 9), q = p.map(([a, b]) => [a + 1.2, b + 1.6]);
    return `<path d="${open(p)}" stroke="#150d07" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${open(q)}" stroke="#42301f" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }).join("");
  return { svg: svg(w, h, `<filter id="b" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><filter id="c" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter><rect width="${w}" height="${h}" fill="${base}"/><g filter="url(#b)">${wear}</g><g filter="url(#c)" opacity=".8">${creases}</g>`), w, h };
}
/** The window's whole edge as one border-image: frameCss's four rails and four corner plates in one picture, each piece's ids its own. */
export function frameImage(prof, seed = 7) {
  const P = PROFILES[prof], { W, C } = P, S = C + 6, L = 236, N = 2 * S + L;
  const own = (s, k) => s.replace(/ id="/g, ` id="${k}`).replace(/href="#/g, `href="#${k}`).replace(/url\(#/g, `url(#${k}`);
  const at = (s, k, x, y, w, h) => own(s, k).replace(/^<svg [^>]*>/, `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`);
  const t = Object.fromEntries(Object.keys(SIDE).map((s, i) => [s, edgeTile(prof, s, seed + i * 13)]));
  const rail = { top: [S, 0], bottom: [S, N - W], left: [0, S], right: [N - W, S] };
  const run = s => { const e = t[s], [x, y] = rail[s], k = L / (s === "top" || s === "bottom" ? e.w : e.h), sc = s === "top" || s === "bottom" ? `scale(${k} 1)` : `scale(1 ${k})`; return `<g transform="translate(${x} ${y}) ${sc}">${at(e.svg, s, 0, 0, e.w, e.h)}</g>`; };
  // the corner's plate sits on the rails: the rails run to the corner first
  const under = Object.keys(SIDE).map(s => { const e = t[s], [x, y] = rail[s], flat = s === "top" || s === "bottom"; return [0, 1].map(i => `<svg x="${flat ? (i ? N - S : 0) : x}" y="${flat ? y : (i ? N - S : 0)}" width="${flat ? S : W}" height="${flat ? W : S}" viewBox="0 0 ${flat ? S : W} ${flat ? W : S}">${own(e.svg, `${s}u${i}`)}</svg>`).join(""); }).join("");
  const flips = { tl: p => p, tr: ([x, y]) => [S - x, y], bl: ([x, y]) => [x, S - y], br: ([x, y]) => [S - x, S - y] }, pos = { tl: [0, 0], tr: [N - S, 0], bl: [0, N - S], br: [N - S, N - S] };
  const cs = Object.entries(flips).map(([k, fl], i) => at(svg(S, S, CORNERS[P.corner](C, W, rng(seed * 3 + i * 7), fl)), k, pos[k][0], pos[k][1], S, S)).join("");
  return { svg: svg(N, N, under + Object.keys(SIDE).map(run).join("") + cs), slice: S, out: W };
}
