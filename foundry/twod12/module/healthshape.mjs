// The Health bars (Lucas's picks, 2026-12-31: layout B "Open ends", Grit G1 green; foundry/mockups/health-shapes/round6.html): Vigor and Resolve side by
// side over Grit, three thick bars with no frame round them, each emptying from right to left; the heart and the anvil stand at the left, the brain at the
// right, in places of their own; the bars have numbers and no words, all three in one face, ink and rim. A bar at 0 is broken through and its symbol
// broken in two; Grit is brighter once Vigor or Resolve is at 0. Nonlethal damage is hatched over Grit's bar from the right, the whole bar being full Grit.
// Over a token: no symbols, no numbers, no break; a bronze line between Vigor and Resolve. One drawing for every place: the sheet, the HUD, the party strip and the Combat tab (the element <twod12-health>,
// which draws itself at its own width) and the tokens (healthbar.mjs makes a picture of it). Pure up to "The element". Colors: the --hs-* tokens
// (tokens.css); on the map, MAP_INK here.
import { brokeIn } from "./healthboxes.mjs";
const n2 = n => Math.round(n * 100) / 100, pts = p => p.map(a => `${n2(a[0])} ${n2(a[1])}`).join("L"), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const nn = v => Math.max(0, Math.trunc(Number(v)) || 0);

/* ---- metal: a thin chiselled line round each bar, lit from the upper left (Classic); a flat line (Modern) ---- */
const BRASS = [[80, 58, 18], [143, 109, 42], [228, 194, 110]], mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t)), rgb = c => `rgb(${c})`;
const shade = s => rgb(s > 0 ? mix(BRASS[1], BRASS[2], Math.min(1, s * 1.15)) : mix(BRASS[1], BRASS[0], Math.min(1, -s * 1.1)));
const norm = (a, b) => { const x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const inset = (P, b) => P.map((p, i) => { const n1 = norm(P[(i + P.length - 1) % P.length], p), n = norm(p, P[(i + 1) % P.length]), k = b / Math.max(0.3, 1 + n1[0] * n[0] + n1[1] * n[1]); return [p[0] - (n1[0] + n[0]) * k, p[1] - (n1[1] + n[1]) * k]; });
const facets = (P, b) => { const Q = inset(P, b); return P.map((p, i) => { const j = (i + 1) % P.length, n = norm(p, P[j]), c = shade(-(n[0] * 0.5 + n[1] * 0.87)); return `<path d="M${pts([p, P[j], Q[j], Q[i]])}Z" fill="${c}" stroke="${c}" stroke-width=".2"/>`; }).join(""); };
const grow = (r, d) => [[r.x - d, r.y - d], [r.x + r.w + d, r.y - d], [r.x + r.w + d, r.y + r.h + d], [r.x - d, r.y + r.h + d]];

/* ---- the sizes. o: the dark line round a bar; l: the thin metal line round that (0: over a token); h1: Vigor and Resolve; h2: Grit; gap: between two bars'
   lines (-o: they share one); sep: the bronze line between Vigor and Resolve over a token; ic: a symbol; gut: its place at each end; an: the numbers; np: Nonlethal's stripes, how far apart; nr: the line round Grit
   once they fill it. t100: a token of a square or more; t50: a smaller one ---- */
const SIZES = {
  t100: { o: 1.4, l: 0, h1: 10, h2: 8.4, gap: -1.4, sep: 3, gut: 0, np: 4.2, nr: 1.4 },
  t50: { o: 1.4, l: 0, h1: 8.4, h2: 7, gap: -1.4, sep: 2.6, gut: 0, np: 4, nr: 1.3 },
  sheet: { o: 1.3, l: 1, h1: 22, h2: 17, gap: 1.2, ic: 21, gut: 26, an: 15.5, np: 6.4, nr: 2 },
  hud: { o: 0.9, l: 0.8, h1: 14.6, h2: 12.4, gap: 0.8, ic: 15, gut: 18, an: 11.5, np: 5, nr: 1.5 },
  row: { o: 0.7, l: 0.6, h1: 7.8, h2: 6.6, gap: 0.6, ic: 9.6, gut: 12, np: 3.8, nr: 1.5 }
};
const sizeOf = size => SIZES[size] ?? SIZES.hud, exact = z => 4 * (z.o + z.l) + z.h1 + z.gap + z.h2;
/** How tall a size is drawn (the element keeps this room before it is drawn). */
export const shapeHeight = size => Math.ceil(exact(sizeOf(size)) - 0.05);
/** Where a token's drawing ends, not rounded up (healthbar.mjs stands it on the token's edge). */
export const shapeFoot = size => exact(sizeOf(size));
const lenOf = str => [...String(str)].reduce((n, c) => n + (c === "/" ? 0.36 : 0.53), 0);   // Source Sans 3 Bold: a slash, a digit
/** Pure: the three slots. Vigor and Resolve share line 1 by their full values, so 1 Health is as long in both; neither under a third of the line, nor
 *  narrower than its own widest number. */
export function shapeSlots(size, W, h) {
  const z = sizeOf(size), e = z.o + z.l, shared = z.gap < 0, between = shared ? z.sep + 1.4 : 2 * e + z.gap, F = W - 2 * z.gut - 2 * e - between, vm = nn(h.vm), rm = nn(h.rm);
  const room = n => (z.an ? z.an * (lenOf(`${n}/${n}`) + 0.6) : 0), q = (vm + rm ? clamp(vm / (vm + rm), 1 / 3, 2 / 3) : 0.5) * F, wv = clamp(q, Math.min(room(vm), F / 2), Math.max(F - room(rm), F / 2));
  const x = z.gut + e, rx = x + wv + between, xe = W - z.gut - e;
  return { v: { x, y: e, w: wv, h: z.h1 }, r: { x: rx, y: e, w: xe - rx, h: z.h1 }, g: { x, y: e + z.h1 + 2 * e + z.gap, w: xe - x, h: z.h2 }, xe, shared };
}
const POOL = { v: "body", r: "mind", g: "grit" };
let uid = 0;
/**
 * Pure: the drawing. h: { v, vm, g, gm, r, rm, nl } (what is left and the full value of Vigor, Grit, Resolve; the Nonlethal damage taken); o: { classic, map (over a token), art: { v, r, g }
 * (the symbols' addresses; { dark, light } each off Classic), ghost: { v, g, r } (what was left before the last hit), edit (its numbers open the edit) }.
 */
export function shapeSvg(size, W, h, o = {}) {
  const z = sizeOf(size), C = !!o.classic, map = !!o.map, l = shapeSlots(size, W, h), H = shapeHeight(size), id0 = `hs${++uid}`, KEYS = ["v", "r", "g"];
  const left = { v: nn(h.v), g: nn(h.g), r: nn(h.r) }, full = { v: nn(h.vm), g: nn(h.gm), r: nn(h.rm) }, part = k => (full[k] ? clamp(left[k] / full[k], 0, 1) : 0);
  const out = { v: full.v > 0 && !left.v, r: full.r > 0 && !left.r }, loud = out.v || out.r, bright = loud && !z.an;   // bright: the whole bar, where no number lies on it
  const box = (cls, x, y, w, ht, more = "") => `<rect class="${cls}" x="${n2(x)}" y="${n2(y)}" width="${n2(Math.max(0, w))}" height="${n2(ht)}"${more}/>`, path = (cls, P) => `<path class="${cls}" d="M${pts(P)}Z"/>`;
  const mid = k => l[k].x + l[k].w / 2, cy = k => l[k].y + l[k].h / 2, wide = k => (z.an ? z.an * lenOf(`${left[k]}/${full[k]}`) : 0);
  // ---- a dark line round each bar and a thin metal one round that; over a token one dark line holds all three
  let s = l.shared ? path("hs-rim", grow({ x: l.g.x, y: l.v.y, w: l.g.w, h: l.g.y + l.g.h - l.v.y }, z.o)) + box("hs-sep", l.v.x + l.v.w + 0.7, 0, z.sep, l.v.h + z.o + 0.7) : KEYS.map(k => { const P = grow(l[k], z.o + z.l); return (C ? facets(P, z.l + 0.2) : path("hs-line", P)) + path("hs-rim", grow(l[k], z.o)); }).join("");
  // ---- the fills, one paint for the three, each anchored at its left end; the last hit's ghost behind its edge
  for (const k of KEYS) {
    const r = l[k], w = part(k) * r.w, was = full[k] && o.ghost ? clamp(Number(o.ghost[k]) / full[k] || 0, 0, 1) * r.w : w;
    s += box("hs-track", r.x, r.y, r.w, r.h);
    if (was > w + 0.05) s += box("hs-ghost", r.x + w, r.y, was - w, r.h);
    if (w <= 0) continue;
    s += box(`hs-fill f-${k}${k === "g" && bright ? " up" : ""}`, r.x, r.y, w, r.h);
    if (k === "g" && loud && !bright) s += box("hs-up", r.x, r.y, w, r.h * 0.2) + box("hs-up", r.x, r.y + r.h * 0.82, w, r.h * 0.18);   // under a number: two bright edges, the middle stays dark enough for it
    if (C) s += box("hs-skin", r.x, r.y, w, r.h, ` fill="url(#${id0}l)"`);
    const e = Math.min(map ? 1.3 : 1.2, r.w - w); if (e <= 0.05) continue;   // the pale line at a fill's end; behind the number, its top and foot only
    s += z.an && Math.abs(r.x + w + e / 2 - mid(k)) < wide(k) / 2 + 2 ? box("hs-edge", r.x + w, r.y, e, r.h * 0.16) + box("hs-edge", r.x + w, r.y + r.h * 0.84, e, r.h * 0.16) : box("hs-edge", r.x + w, r.y, e, r.h);
  }
  // ---- Nonlethal: stripes from the right end: light violet on the empty bar, with a dark edge on quiet Grit, wide and deep on bright Grit; full Grit fills
  // the bar, and a line goes round it (book: a Check each turn)
  const nl = full.g ? nn(h.nl) : 0;
  if (nl) {
    const g = l.g, end = g.x + g.w, all = nl >= full.g, x = end - (all ? g.w : Math.min(g.w * nl / full.g, g.w - 2.4)), cut = clamp(g.x + g.w * part("g"), x, end);   // one short of full always leaves a gap
    const pat = (n, list) => `<pattern id="${id0}${n}" width="${z.np}" height="${z.np}" patternUnits="userSpaceOnUse" patternTransform="translate(${n2(end)} ${n2(g.y)}) rotate(40)">${list.map(([at, w, cls]) => `<rect class="${cls}" x="${n2(z.np * at)}" width="${n2(z.np * w)}" height="${z.np}"/>`).join("")}</pattern>`;
    const lane = (a, b, n) => (b > a ? box("", a, g.y, b - a, g.h, ` fill="url(#${id0}${n})"`) : "");
    s += `<defs>${pat("ha", bright ? [[0, 0.7, "hs-nlu"]] : [[0, 0.54, "hs-nl"], [0.54, 0.2, "hs-nlg"]])}${pat("hb", [[0, 0.42, "hs-nl"]])}</defs>${lane(x, cut, "ha")}${lane(cut, end, "hb")}${all ? `<path class="hs-nlr" d="M${pts(grow(g, -z.nr * 0.35))}Z" stroke-width="${z.nr}"/>` : box(cut > x + 0.1 ? "hs-nle" : "hs-nl", x - 0.4, g.y, 1.2, g.h)}`;
  }
  // ---- a bar at 0, broken through between its left end and its number: a jagged gap that shows what is behind (not over a token: Lucas, 2026-12-31)
  if (!map) for (const k of ["v", "r"]) if (out[k]) {
    const r = l[k], a = 1.5, b = z.an ? r.w / 2 - wide(k) / 2 - z.an * 0.125 : r.w - 1.5, G0 = Math.max(1.7, r.h * 0.17), J0 = Math.max(1.8, r.h * 0.2), q = clamp((b - a) / (2 * (G0 + J0)), 0, 1), g = G0 * q, j = J0 * q, x = r.x + (a + b) / 2, up = -(r.y + 3), low = z.o + z.l + 0.1, id = `${id0}n${k}`;
    const zig = d => [[0, up], [0, 0], [j, r.h * 0.34], [-j * 0.8, r.h * 0.62], [j * 0.3, r.h], [j * 0.3, r.h + low]].map(([u, w]) => [x + u + d * g, r.y + w]), A = zig(-1), B = zig(1);
    s = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="4000" height="300"><rect x="-50" y="-50" width="4000" height="300" fill="white"/><path d="M${pts([...A, ...B.slice().reverse()])}Z" fill="black"/></mask><g mask="url(#${id})">${s}</g><path class="hs-shard" d="M${pts(A.slice(1, -1))}M${pts(B.slice(1, -1))}"/>`;
  }
  // ---- the heart, the brain, the anvil, each on its bar's middle, broken in two at 0, and Vigor's and Resolve's until the encounter ends once their Breaking Point happened
  const sym = (k, x, y, broken) => {
    const sz = broken ? z.ic * 0.88 : z.ic, art = o.art?.[k], at = `x="${n2(x - sz / 2)}" y="${n2(y - sz / 2)}" width="${n2(sz)}" height="${n2(sz)}"`;
    const pic = !art ? "" : typeof art === "string" ? `<image href="${art}" ${at}/>` : `<image class="hs-dk" href="${art.dark}" ${at}/><image class="hs-lt" href="${art.light}" ${at}/>`;
    if (!broken) return `<g>${pic}</g>`;
    const r = sz / 2, Z = [[0.1, -1.6], [0.06, -0.5], [-0.24, -0.1], [0.2, 0.16], [-0.12, 0.6], [-0.1, 1.6]].map(([a, b]) => [x + a * r, y + b * r]);
    const half = (n, d) => `<clipPath id="${id0}b${k}${n}"><path d="M${pts(Z)}L${n2(x + d * 2 * r)} ${n2(y + 1.6 * r)}L${n2(x + d * 2 * r)} ${n2(y - 1.6 * r)}Z"/></clipPath><g transform="translate(${n2(d * r * 0.13)} 0) rotate(${d * 6} ${n2(x)} ${n2(y + r * 0.7)})"><g clip-path="url(#${id0}b${k}${n})">${pic}</g></g>`;
    return half("a", -1) + half("b", 1);
  };
  let t = z.ic ? sym("v", z.ic / 2, cy("v"), out.v || h.bv) + sym("r", W - z.ic / 2, cy("r"), out.r || h.br) + sym("g", z.ic / 2, cy("g"), full.g > 0 && !left.g) : "";
  // ---- the numbers, on their bar's middle, in one ink with a dark rim
  if (z.an) for (const k of KEYS) t += `<text class="hs-t" x="${n2(mid(k))}" y="${n2(cy(k) + z.an * 0.328)}" font-size="${z.an}" text-anchor="middle" stroke-width="${n2(z.an * 0.2)}">${left[k]}/${full[k]}</text>`;
  // ---- what a click falls on (the sheet): each bar with its symbol, and its number (opens the edit)
  if (o.edit) for (const k of KEYS) { const r = l[k], x0 = k === "r" ? r.x - z.gap / 2 - z.o - z.l : 0, x1 = k === "v" ? r.x + r.w + z.o + z.l + z.gap / 2 : k === "r" ? W : l.xe + z.o + z.l, w = Math.max(wide(k) + z.an, z.an * 3.4); t += box("hs-hit", x0, r.y - 2, x1 - x0, r.h + 4, ` data-pool="${POOL[k]}"`) + (k === "g" ? "" : box("hs-hit hpnum", mid(k) - w / 2, r.y - 2, w, r.h + 4, ` data-pool="${POOL[k]}" data-action="hpEdit"`)); }
  const stop = (a, b, col, op) => `<stop offset="${a}" stop-color="${col}" stop-opacity="${op}"/><stop offset="${b}" stop-color="${col}" stop-opacity="${op}"/>`;
  const defs = C ? `<defs><linearGradient id="${id0}l" x1="0" y1="0" x2="0" y2="1">${stop(0, 0.12, "rgb(255,240,228)", 0.5)}${stop(0.12, 0.5, "white", 0.04)}${stop(0.5, 1, "black", 0.1)}</linearGradient></defs>` : "";
  return { W: n2(W), H, inner: `${defs}<g class="${loud ? "hs-loud" : "hs-quiet"}">${s}${t}</g>` };
}

/** A creature's three boxes for the drawing, from its system data. bv, br: its Breaking Point happened in this encounter (Lucas, 2026-12-31: the symbol
 *  breaks the first time and stays broken until the encounter ends). */
export const healthOfSys = s => { const b = brokeIn(s?.parent?.flags?.twod12?.breakingPoint, globalThis.game?.combat?.id); return { v: nn(s?.vigorLeft), vm: nn(s?.bdt), g: nn(s?.gritLeft), gm: nn(s?.grit), r: nn(s?.resolveLeft), rm: nn(s?.mdt), nl: nn(s?.nonlethal), bv: +b.v, br: +b.r }; };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** Pure: the words of the three, for a reader and a title. */
export const healthWords = h => `Vigor ${nn(h.v)} of ${nn(h.vm)}, Grit ${nn(h.g)} of ${nn(h.gm)}, Resolve ${nn(h.r)} of ${nn(h.rm)}${nn(h.nl) ? `, Nonlethal damage ${nn(h.nl)}` : ""}`;
/** Pure: the element. key: whose Health it is (the last hit's ghost is remembered by it); edit: the sheet's (a click changes it); tip: its tooltip. */
export const healthHtml = (size, h, { key = "", edit = false, tip = "" } = {}) => `<twod12-health class="hs-box s-${size}" data-size="${size}" data-h="${["v", "vm", "g", "gm", "r", "rm", "nl", "bv", "br"].map(k => nn(h[k])).join(" ")}"${key ? ` data-key="${esc(key)}"` : ""}${edit ? ' data-edit="1"' : ""} role="img" aria-label="${esc(healthWords(h))}"${tip ? ` data-tooltip="${esc(tip)}"` : ""}></twod12-health>`;

/* ------------------------------------------------------------------ the pictures and the colors on the map */
const ICONS = new URL("../icons/", import.meta.url).href;   // from this file: right under any route, and in a window of its own
const inBoth = n => ({ dark: `${ICONS}health/${n}-dark.svg`, light: `${ICONS}health/${n}-light.svg` });   // each symbol cut to its ink, so its middle is the picture's
export const HEALTH_ART = {
  classic: { v: `${ICONS}health/vigor-classic.svg`, r: `${ICONS}health/resolve-classic.svg`, g: `${ICONS}health/grit-classic.svg` },
  modern: { v: inBoth("vigor"), r: inBoth("resolve"), g: inBoth("grit") }
};
/** Over a token the colors never follow the page's theme (healthbar.mjs puts them in the picture). The same names as tokens.css. */
const MAP_INK = { modern: { v: "#b63f36", r: "#436fba" }, classic: { v: "#b5302a", r: "#2f55c8" } };
/** Pure: the picture of a token's Health as a whole SVG file. */
export function mapSvg(size, W, h, { classic = false, scale = 1, ghost = null } = {}) {
  const d = shapeSvg(size, W, h, { classic, map: true, ghost }), k = MAP_INK[classic ? "classic" : "modern"], pad = 2;
  const css = `.hs-rim{fill:#0a0806}.hs-track{fill:#29231d}.hs-sep{fill:#d9a94e}.f-v{fill:${k.v}}.f-r{fill:${k.r}}.f-g{fill:#2b8143}.f-g.up{fill:#7fe07a}.hs-ghost{fill:#f6efe2;opacity:.6}.hs-edge{fill:#fff8ea}.hs-shard{fill:none;stroke:#d9cbb0;stroke-width:.9}.hs-nl{fill:#b18cf5}.hs-nlg{fill:#2c0f5e}.hs-nlu{fill:#8322cc}.hs-nle{fill:#d8c4ff}.hs-nlr{fill:none;stroke:#d8c4ff}`;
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
    get health() { const [v, vm, g, gm, r, rm, nl, bv, br] = String(this.dataset.h ?? "").split(" ").map(Number); return { v, vm, g, gm, r, rm, nl, bv, br }; }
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
