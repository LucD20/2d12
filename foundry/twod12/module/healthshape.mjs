// The Health bars (Lucas's pick, 2026-12-31: D1 "Forged frame"; foundry/mockups/health-shapes): Vigor and Resolve side by side over Grit, one forged
// frame, each bar emptying from right to left; a bar at 0 is broken through and its symbol broken in two; Grit is dim until one of them is at 0. Nonlethal
// damage is hatched over Grit's line from the right, the whole line being full Grit (F1; round 5). Over a token there are no symbols (Lucas: small enough).
// One drawing for every place: the sheet, the HUD, the party strip and the Combat tab (the element <twod12-health>, which draws itself at its own width)
// and the tokens (healthbar.mjs makes a picture of it). Pure up to "The element". Colors: the --hs-* tokens (tokens.css); on the map, MAP_INK here.
const n2 = n => Math.round(n * 100) / 100, pts = p => p.map(a => `${n2(a[0])} ${n2(a[1])}`).join("L"), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const nn = v => Math.max(0, Math.trunc(Number(v)) || 0);

/* ---- metal: a flat polygon with chiselled edges, lit from the upper left (Classic); a flat plate with a line (Modern) ---- */
const BRASS = [[80, 58, 18], [143, 109, 42], [228, 194, 110]], mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t)), rgb = c => `rgb(${c})`;
const shade = s => rgb(s > 0 ? mix(BRASS[1], BRASS[2], Math.min(1, s * 1.15)) : mix(BRASS[1], BRASS[0], Math.min(1, -s * 1.1)));
const norm = (a, b) => { const x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const inset = (P, b) => P.map((p, i) => { const n1 = norm(P[(i + P.length - 1) % P.length], p), n = norm(p, P[(i + 1) % P.length]), k = b / Math.max(0.3, 1 + n1[0] * n[0] + n1[1] * n[1]); return [p[0] - (n1[0] + n[0]) * k, p[1] - (n1[1] + n[1]) * k]; });
const facets = (P, b, inv) => { const Q = inset(P, b); return P.map((p, i) => { const j = (i + 1) % P.length, n = norm(p, P[j]), c = shade(-(n[0] * 0.5 + n[1] * 0.87) * (inv ? -1 : 1)); return `<path d="M${pts([p, P[j], Q[j], Q[i]])}Z" fill="${c}" stroke="${c}" stroke-width=".25"/>`; }).join(""); };
const grow = (r, d) => [[r.x - d, r.y - d], [r.x + r.w + d, r.y - d], [r.x + r.w + d, r.y + r.h + d], [r.x - d, r.y + r.h + d]];
const cham = (x, y, w, h, c) => [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]];

/* ---- the sizes. ic: a symbol; a: where a fill starts after it; m: from Vigor's end to Resolve's start; e: after the end; t: above line 1; h1, h2: the
   fills; g: between the lines; b: below; f: rim; b1: its bevel; hb: a window's edge; c: corner; st: step; an: the words; ed: the pale line at an edge;
   np, nw: Nonlethal's stripes, how far apart and how wide; nr: the line round Grit once they fill it ---- */
const SIZES = {
  t100: { a: 3.6, m: 3.4, e: 3.6, t: 2.4, h1: 8, g: 4, h2: 6.6, b: 2.2, f: 1.9, b1: 0.9, hb: 0.7, c: 1.6, st: 0.8, ed: 1, np: 3.8, nw: 1.4, nr: 1.3 },
  t50: { a: 2.6, m: 3, e: 2.6, t: 1.6, h1: 9.6, g: 2.8, h2: 8, b: 1.6, f: 1.7, b1: 0.8, hb: 0.6, c: 1.4, st: 0, even: 1, ed: 1.4, np: 3.6, nw: 1.5, nr: 1.4 },
  sheet: { ic: 25, a: 22, m: 27, e: 9, t: 5, h1: 17, g: 8, h2: 17, b: 5, f: 4, b1: 1.6, hb: 1.2, c: 4, st: 3, boss: 1, rivets: 1.1, an: 13, ed: 1.5, np: 6, nw: 2.2, nr: 1.8 },
  hud: { ic: 17, a: 15, m: 18, e: 6, t: 2.8, h1: 13, g: 5.2, h2: 13, b: 2.8, f: 2.4, b1: 1, hb: 0.8, c: 2.4, st: 1.4, boss: 1, rivets: 0.7, an: 10, ed: 1.2, np: 5, nw: 1.8, nr: 1.5 },
  row: { ic: 14, a: 12, m: 14, e: 5, t: 2.2, h1: 7.5, g: 4, h2: 6.5, b: 2.2, f: 1.9, b1: 0.8, hb: 0.7, c: 1.6, st: 1, boss: 1, ed: 1, np: 3.6, nw: 1.3, nr: 1.2 }
};
/** How tall a size is drawn (the element keeps this room before it is drawn). */
export const shapeHeight = size => { const z = SIZES[size] ?? SIZES.hud; return Math.ceil(z.t + z.h1 + z.g + z.h2 + z.b); };
/** Pure: the three slots. Vigor and Resolve share line 1 by their full values, so 1 Health is as long in both, neither under a third of the line. */
export function shapeSlots(size, W, h) {
  const z = SIZES[size] ?? SIZES.hud, F = W - z.a - z.m - z.e, all = nn(h.vm) + nn(h.rm), q = z.even || !all ? 0.5 : clamp(nn(h.vm) / all, 1 / 3, 2 / 3);
  return { v: { x: z.a, y: z.t, w: F * q, h: z.h1 }, r: { x: z.a + F * q + z.m, y: z.t, w: F * (1 - q), h: z.h1 }, g: { x: z.a, y: z.t + z.h1 + z.g, w: W - z.a - z.e, h: z.h2 }, xe: W - z.e };
}
const WORD = { v: "Vigor", r: "Resolve", g: "Grit" }, POOL = { v: "body", r: "mind", g: "grit" };
const lenOf = str => [...String(str)].reduce((n, c) => n + (c === "/" ? 0.339 : 0.528), 0);   // Source Sans 3 Bold: a slash, a digit
let uid = 0;
/**
 * Pure: the drawing. h: { v, vm, g, gm, r, rm, nl } (what is left and the full value of Vigor, Grit, Resolve; the Nonlethal damage taken); o: { classic, map (over a token), art: { v, r, g }
 * (the symbols' addresses; { dark, light } each off Classic), ghost: { v, g, r } (what was left before the last hit), edit (its numbers open the edit) }.
 */
export function shapeSvg(size, W, h, o = {}) {
  const z = SIZES[size] ?? SIZES.hud, C = !!o.classic, map = !!o.map, l = shapeSlots(size, W, h), H = Math.ceil(z.t + z.h1 + z.g + z.h2 + z.b), id0 = `hs${++uid}`;
  const left = { v: nn(h.v), g: nn(h.g), r: nn(h.r) }, full = { v: nn(h.vm), g: nn(h.gm), r: nn(h.rm) }, part = k => (full[k] ? clamp(left[k] / full[k], 0, 1) : 0);
  const out = { v: full.v > 0 && !left.v, r: full.r > 0 && !left.r }, loud = out.v || out.r;
  const kase = P => (map ? `<path class="hs-case" d="M${pts(P)}Z"/>` : "");
  const metal = (P, b) => (C ? `<path class="hs-ink" d="M${pts(P)}Z"/>${facets(P, b)}<path d="M${pts(inset(P, b))}Z" fill="${rgb(BRASS[1])}"/>` : `<path class="hs-plate" d="M${pts(P)}Z"/>`);
  const hole = (P, b) => (C ? `${facets(P, b, true)}<path class="hs-track" d="M${pts(inset(P, b))}Z"/>` : `<path class="hs-track ln" d="M${pts(P)}Z"/>`);
  const box = (cls, x, y, w, ht, more = "") => `<rect class="${cls}" x="${n2(x)}" y="${n2(y)}" width="${n2(Math.max(0, w))}" height="${n2(ht)}"${more}/>`;
  // ---- the frame: two windows over one, a brass boss where Resolve begins, the base a step wider and heavier
  const f = z.f, x0 = l.v.x - f, x1 = l.xe + f, yt = l.v.y - f, ym = l.g.y - f * 0.9, yb = l.g.y + l.g.h + f * 1.15, c = z.c, st = z.st;
  const rim = [[x0 + c, yt], [x1 - c, yt], [x1, yt + c], [x1, ym - st], [x1 + st, ym], [x1 + st, yb - c], [x1 + st - c, yb], [x0 - st + c, yb], [x0 - st, yb - c], [x0 - st, ym], [x0, ym - st], [x0, yt + c]];
  const bx = (l.v.x + l.v.w + l.r.x) / 2, bw = z.m * 0.36, boss = cham(bx - bw, yt - f * 0.5, bw * 2, l.v.h + 2 * f + f * 0.5, c * 0.8);
  let s = kase(rim) + (z.boss ? kase(boss) : "") + metal(rim, z.b1) + (z.boss ? metal(boss, z.b1) : "");
  if (z.rivets && C) for (const x of [x0 - st + c + 1, x1 + st - c - 1]) { const y = l.g.y + l.g.h + f * 0.55, r = z.rivets; s += `<circle class="hs-rv0" cx="${n2(x)}" cy="${n2(y)}" r="${n2(r + 0.5)}"/><circle class="hs-rv" cx="${n2(x - r * 0.15)}" cy="${n2(y - r * 0.15)}" r="${n2(r)}"/>`; }
  for (const k of ["v", "r", "g"]) s += hole(grow(l[k], z.hb), z.hb);
  // ---- the fills, each anchored at its left end; the pale line stands on the empty side of its edge; the last hit's ghost behind it
  for (const k of ["v", "r", "g"]) {
    const r = l[k], w = part(k) * r.w, e = Math.min(z.ed, r.w - w), was = full[k] && o.ghost ? clamp(Number(o.ghost[k]) / full[k] || 0, 0, 1) * r.w : w;
    if (was > w + 0.05) s += box("hs-ghost", r.x + w, r.y, was - w, r.h);
    if (w <= 0) continue;
    s += box(`hs-fill f-${k}`, r.x, r.y, w, r.h) + (C ? box("hs-skin", r.x, r.y, w, r.h, ` fill="url(#${id0}${k === "g" ? "s" : "l"})"`) : k === "g" ? box("hs-lo", r.x, r.y + r.h * 0.62, w, r.h * 0.38) : "") + (e > 0.01 ? box("hs-edge", r.x + w, r.y, e, r.h) : "");
  }
  // ---- Nonlethal: stripes from the right end, in another ink over the Grit left; full Grit fills the line, and a line goes round it (book: a Check each turn)
  const nl = full.g ? nn(h.nl) : 0;
  if (nl) {
    const g = l.g, end = g.x + g.w, all = nl >= full.g, x = end - (all ? g.w : Math.min(g.w * nl / full.g, g.w - 2.4)), cut = clamp(g.x + g.w * part("g"), x, end), over = cut > x + 0.1;   // one short of full always leaves a gap
    const pat = (n, cls) => `<pattern id="${id0}${n}" width="${z.np}" height="${z.np}" patternUnits="userSpaceOnUse" patternTransform="translate(${n2(end)} ${n2(g.y)}) rotate(40)"><rect class="${cls}" width="${z.nw}" height="${z.np}"/></pattern>`;
    const lane = (a, b, n) => (b > a ? box("", a, g.y, b - a, g.h, ` fill="url(#${id0}${n})"`) : "");
    s += `<defs>${pat("ha", "hs-nlg")}${pat("hb", "hs-nl")}</defs>${lane(x, cut, "ha")}${lane(cut, end, "hb")}${all ? `<path class="hs-nlr" d="M${pts(grow(g, z.nr * 0.35))}Z" stroke-width="${z.nr}"/>` : box(over ? "hs-nlg" : "hs-nl", x, g.y, Math.max(1.1, z.nw * 0.7), g.h)}`;
  }
  // ---- a bar at 0, broken through: a jagged gap that shows what is behind
  const wide = k => l[k].w > z.an * (WORD[k].length * 0.5 + 3.6), GW = 0.17, JW = 0.2;
  // where a box at 0 breaks: between its word and its numbers. cut: { x: from the box's left end, q: how much of its full width it has }
  const cut = k => {
    const r = l[k], half = Math.max(1.7, r.h * GW) + Math.max(1.8, r.h * JW), b = r.w - (z.an ? z.an * (0.35 + lenOf(`0/${full[k]}`)) : 0), a = wide(k) && z.an ? z.an * (0.4 + { v: 2.32, r: 3.46 }[k]) : 0, room = (b - a - 2) / (2 * half);
    if (!z.an) return { x: r.w * 0.5, q: 1, word: false };
    if (a && room >= 0.7) { const q = Math.min(1, room); return { x: clamp(r.w * 0.5, a + 1 + half * q, b - 1 - half * q), q, word: true }; }
    return { x: Math.min(r.w * 0.22, b - 1 - half), q: 1, word: false };
  };
  const fits = k => (k === "g" || !out[k] ? wide(k) : cut(k).word);
  for (const k of ["v", "r"]) if (out[k]) {
    const r = l[k], at = cut(k), x = r.x + at.x, g = Math.max(1.7, r.h * GW) * at.q, j = Math.max(1.8, r.h * JW) * at.q, reach = z.t + 3, low = z.hb * 0.5, id = `${id0}n${k}`;
    const zig = d => [[0, -reach], [0, 0], [j, r.h * 0.34], [-j * 0.8, r.h * 0.62], [j * 0.3, r.h], [j * 0.3, r.h + low]].map(([a, b]) => [x + a + d * g, r.y + b]), A = zig(-1), B = zig(1);
    s = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="4000" height="300"><rect x="-50" y="-50" width="4000" height="300" fill="white"/><path d="M${pts([...A, ...B.slice().reverse()])}Z" fill="black"/></mask><g mask="url(#${id})">${s}</g><path class="hs-shard" d="M${pts(A.slice(1, -1))}M${pts(B.slice(1, -1))}"/>`;
  }
  // ---- the heart, the brain, the anvil, each broken in two at 0 (not over a token)
  const sym = (k, x, y, sz, broken) => {
    const art = o.art?.[k], at = `x="${n2(x - sz / 2)}" y="${n2(y - sz / 2)}" width="${sz}" height="${sz}"`;
    const pic = !art ? "" : typeof art === "string" ? `<image href="${art}" ${at}/>` : `<image class="hs-dk" href="${art.dark}" ${at}/><image class="hs-lt" href="${art.light}" ${at}/>`;
    if (!broken) return `<g>${pic}</g>`;
    const r = sz / 2, Z = [[0.1, -1.6], [0.06, -0.5], [-0.24, -0.1], [0.2, 0.16], [-0.12, 0.6], [-0.1, 1.6]].map(([a, b]) => [x + a * r, y + b * r]);
    const half = (n, d) => `<clipPath id="${id0}b${k}${n}"><path d="M${pts(Z)}L${n2(x + d * 2 * r)} ${n2(y + 1.6 * r)}L${n2(x + d * 2 * r)} ${n2(y - 1.6 * r)}Z"/></clipPath><g transform="translate(${n2(d * r * 0.16)} ${n2(r * 0.06)}) rotate(${d * 7} ${n2(x)} ${n2(y + r * 0.7)})"><g clip-path="url(#${id0}b${k}${n})">${pic}</g></g>`;
    return half("a", -1) + half("b", 1);
  };
  const cy = k => l[k].y + l[k].h / 2, i2 = (z.ic ?? 0) / 2;
  let t = z.ic ? sym("g", l.g.x - z.a + i2, cy("g"), n2(z.ic * 0.96), full.g > 0 && !left.g) + sym("v", l.v.x - z.a + i2, cy("v"), z.ic, out.v) + sym("r", l.r.x - z.a + i2, cy("r"), z.ic, out.r) : "";
  // ---- the words and numbers, in one ink on the fill and another past it
  if (z.an) for (const k of ["v", "r", "g"]) {
    const r = l[k], y = n2(cy(k) + z.an * 0.35), id = `${id0}t${k}`, hl = nl && k === "g" ? " hl" : "";   // hl: a rim round the words over the stripes
    const words = cls => `${fits(k) ? `<text class="hs-t ${cls}" x="${n2(r.x + z.an * 0.4)}" y="${y}" font-size="${z.an}">${WORD[k]}</text>` : ""}<text class="hs-t ${cls}" x="${n2(r.x + r.w - z.an * 0.35)}" y="${y}" font-size="${z.an}" text-anchor="end">${left[k]}/${full[k]}</text>`;
    t += `${words(`off${hl}`)}<clipPath id="${id}">${box("", r.x, r.y, r.w * part(k), r.h)}</clipPath><g clip-path="url(#${id})">${words(`on on-${k}${hl}`)}</g>`;
  }
  // ---- what a click falls on (the sheet): each bar, and its number (opens the edit)
  if (o.edit) for (const k of ["v", "r", "g"]) { const r = l[k]; t += box("hs-hit", r.x - z.a, r.y - 2, r.w + z.a, r.h + 4, ` data-pool="${POOL[k]}"`) + (k === "g" ? "" : box("hs-hit hpnum", r.x + r.w - z.an * 3.4, r.y - 2, z.an * 3.4, r.h + 4, ` data-pool="${POOL[k]}" data-action="hpEdit"`)); }
  const stop = (a, b, col, op) => `<stop offset="${a}" stop-color="${col}" stop-opacity="${op}"/><stop offset="${b}" stop-color="${col}" stop-opacity="${op}"/>`, grad = (n, S) => `<linearGradient id="${id0}${n}" x1="0" y1="0" x2="0" y2="1">${S}</linearGradient>`;
  const defs = C ? `<defs>${grad("l", stop(0, 0.12, "rgb(255,236,224)", 0.62) + stop(0.12, 0.5, "white", 0.07) + stop(0.5, 1, "black", 0.32))}${grad("s", stop(0, 0.14, "white", 0.75) + stop(0.14, 0.46, "white", 0.18) + stop(0.46, 0.8, "black", 0.1) + stop(0.8, 1, "black", 0.34))}</defs>` : "";
  return { W: n2(W), H, inner: `${defs}<g class="${loud ? "hs-loud" : "hs-quiet"}">${s}${t}</g>` };
}

/** Pure: a creature's three boxes for the drawing, from its system data. */
export const healthOfSys = s => ({ v: nn(s?.vigorLeft), vm: nn(s?.bdt), g: nn(s?.gritLeft), gm: nn(s?.grit), r: nn(s?.resolveLeft), rm: nn(s?.mdt), nl: nn(s?.nonlethal) });
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** Pure: the words of the three, for a reader and a title. */
export const healthWords = h => `Vigor ${nn(h.v)} of ${nn(h.vm)}, Grit ${nn(h.g)} of ${nn(h.gm)}, Resolve ${nn(h.r)} of ${nn(h.rm)}${nn(h.nl) ? `, Nonlethal damage ${nn(h.nl)}` : ""}`;
/** Pure: the element. key: whose Health it is (the last hit's ghost is remembered by it); edit: the sheet's (a click changes it); tip: its tooltip. */
export const healthHtml = (size, h, { key = "", edit = false, tip = "" } = {}) => `<twod12-health class="hs-box s-${size}" data-size="${size}" data-h="${["v", "vm", "g", "gm", "r", "rm", "nl"].map(k => nn(h[k])).join(" ")}"${key ? ` data-key="${esc(key)}"` : ""}${edit ? ' data-edit="1"' : ""} role="img" aria-label="${esc(healthWords(h))}"${tip ? ` data-tooltip="${esc(tip)}"` : ""}></twod12-health>`;

/* ------------------------------------------------------------------ the pictures and the colors on the map */
const ICONS = new URL("../icons/", import.meta.url).href;   // from this file: right under any route, and in a window of its own
export const HEALTH_ART = {
  classic: { v: `${ICONS}damage/v.svg`, r: `${ICONS}damage/r.svg`, g: `${ICONS}health/grit-classic.svg` },
  modern: { v: { dark: `${ICONS}modern/dark/v.svg`, light: `${ICONS}modern/light/v.svg` }, r: { dark: `${ICONS}modern/dark/r.svg`, light: `${ICONS}modern/light/r.svg` }, g: { dark: `${ICONS}health/grit-dark.svg`, light: `${ICONS}health/grit-light.svg` } }
};
/** Over a token the colors never follow the page's theme (healthbar.mjs puts them in the picture). The same names as tokens.css. */
const MAP_INK = { modern: { v: "#b63f36", r: "#4a78c4", track: "#14110e", line: "#8d7650" }, classic: { v: "#a3211c", r: "#2746b4", track: "#0b0a09", line: "#000000" } };
/** Pure: the picture of a token's Health as a whole SVG file. */
export function mapSvg(size, W, h, { classic = false, scale = 1, ghost = null } = {}) {
  const d = shapeSvg(size, W, h, { classic, map: true, ghost }), k = MAP_INK[classic ? "classic" : "modern"], pad = 2;
  const css = `.hs-case{fill:#0a0806;stroke:#0a0806;stroke-width:2.2;stroke-linejoin:round}.hs-ink{fill:#150d03;stroke:#150d03;stroke-width:1.4;stroke-linejoin:round}.hs-plate{fill:#42341f;stroke:${k.line};stroke-width:1}.hs-track{fill:${k.track}}.hs-track.ln{stroke:${k.line};stroke-width:1}.f-v{fill:${k.v}}.f-r{fill:${k.r}}.hs-quiet .f-g{fill:#928d82}.hs-loud .f-g{fill:#f4f1e6}.hs-ghost{fill:#f6efe2;opacity:.6}.hs-edge{fill:#fff8ea;opacity:.85}.hs-lo{fill:#000;opacity:.2}.hs-shard{fill:none;stroke:#d9cbb0;stroke-width:.9}.hs-nl{fill:#a27fe0}.hs-nlg{fill:#45227f}.hs-loud .hs-nlg{fill:#6f47c0}.hs-nlr{fill:none;stroke:#d3bcff}`;
  const w = d.W + pad * 2, ht = d.H + pad * 2;
  return { w, h: ht, pad, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w * scale)}" height="${Math.ceil(ht * scale)}" viewBox="${-pad} ${-pad} ${w} ${ht}"><style>${css}</style>${d.inner}</svg>` };
}

/* ------------------------------------------------------------------ The element */
const GHOST_MS = 700, LAST = new Map(), LIVE = new Set();   // LAST: key -> { h: what was drawn last, from, at: the last hit }
const calm = () => !!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
/** Pure: how much of the last hit still shows `ms` after it: held a moment, then it shrinks onto the new edge (Classic: by steps). 1 to 0. */
export const ghostShare = (ms, classic = false) => { const u = clamp(ms / GHOST_MS, 0, 1); let e = u < 0.2 ? 0 : 1 - (1 - (u - 0.2) / 0.8) ** 2; if (classic && u < 1) e = Math.floor(e * 5) / 5; return 1 - e; };

/** Every window has its own list of elements: a sheet opened in a window of its own gets it too (theme.mjs). */
export function defineHealth(win = globalThis) {
  if (!win?.customElements || !win.HTMLElement || win.customElements.get("twod12-health")) return;
  const watch = new win.ResizeObserver(list => { for (const e of list) e.target.draw?.(); });
  class HealthElement extends win.HTMLElement {
    static observedAttributes = ["data-h"];
    connectedCallback() { this.hit(); LIVE.add(this); watch.observe(this); this.draw(); }
    disconnectedCallback() { LIVE.delete(this); watch.unobserve(this); cancelAnimationFrame(this.raf); }
    attributeChangedCallback() { if (this.isConnected) { this.hit(); this.draw(); } }
    get health() { const [v, vm, g, gm, r, rm, nl] = String(this.dataset.h ?? "").split(" ").map(Number); return { v, vm, g, gm, r, rm, nl }; }
    /** Was some of it lost since it was last drawn anywhere? Its ghost starts then (one memory for all of a creature's bars). */
    hit() {
      const key = this.dataset.key; if (!key) return;
      const h = this.health, was = LAST.get(key)?.h;
      if (was && ["v", "g", "r"].every(k => was[k] === h[k])) return;
      const lost = was && !calm() && was.vm === h.vm && was.rm === h.rm && ["v", "g", "r"].some(k => h[k] < was[k]) && !["v", "g", "r"].some(k => h[k] > was[k]);
      LAST.set(key, { h, from: lost ? was : null, at: performance.now() });
    }
    draw() {
      const W = this.clientWidth; if (W < 90) return;
      const h = this.health, m = LAST.get(this.dataset.key), classic = this.ownerDocument.documentElement.classList.contains("look-classic"), share = m?.from ? ghostShare(performance.now() - m.at, classic) : 0;
      const ghost = share > 0 ? Object.fromEntries(["v", "g", "r"].map(k => [k, h[k] + Math.max(0, m.from[k] - h[k]) * share])) : null;
      const d = shapeSvg(this.dataset.size, W, h, { classic, art: HEALTH_ART[classic ? "classic" : "modern"], ghost, edit: this.dataset.edit === "1" });
      this.innerHTML = `<svg class="hs" width="${d.W}" height="${d.H}" viewBox="0 0 ${d.W} ${d.H}" aria-hidden="true">${d.inner}</svg>`;
      cancelAnimationFrame(this.raf);
      if (ghost) this.raf = requestAnimationFrame(() => this.draw());
    }
  }
  win.customElements.define("twod12-health", HealthElement);
}
defineHealth();
/** The look changed (theme.mjs lookChanged): every bar is drawn again. */
export const redrawHealth = () => { for (const e of LIVE) e.draw(); };
