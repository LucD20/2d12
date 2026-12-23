/* 1. The hit on a token. One function draws any moment of any case: renderHit(ctx, mode, caseKey, t, size).
   mode "modern" is a port of impactfx.mjs playHitSlash and floattext.mjs calloutFrame / spawnSlash / spawnPlain (same numbers).
   modes "A", "B", "C" are the three Classic options: held pictures, hard edges, a few flat colors. */
const HIT = (() => {
  const W = 300, H = 250, CY = 150;
  const COLORS = { body: "#f0a099", mind: "#b2c8ed", heal: "#8fd1a8", crit: "#f0d48a", fx: "#efe6d5", guard: "#74bee8" };   // floattext.mjs COLORS
  const timing = { stagger: 90, fxStagger: 320, dur: 980 };                                                               // floattext.mjs timing
  const PLAIN_MS = 2000;                                                                                                 // Foundry's createScrollingText
  const FONT = '"Source Serif 4", Georgia, "Palatino Linotype", serif';
  const PLAIN_FONT = '"Source Sans 3", sans-serif';

  /* ---------------------------------------------------------------- the cases */
  const M = "\u2212";
  const CASES = {
    vigor:   { label: "Vigor " + M + "7", target: "orc", texts: [{ text: M + "7", kind: "damage", pool: "body", type: "sl" }] },
    resolve: { label: "Resolve " + M + "5", target: "orc", texts: [{ text: M + "5", kind: "damage", pool: "mind", type: "ps" }] },
    both:    { label: "Both pools", target: "orc", texts: [{ text: M + "7", kind: "damage", pool: "body", type: "fi" }, { text: M + "5", kind: "damage", pool: "mind", type: "ps" }] },
    crit:    { label: "Critical", target: "orc", texts: [{ text: M + "14", kind: "damage", pool: "body", type: "pi", crit: true }] },
    heal:    { label: "Heal", target: "aveline", attacker: null, texts: [{ text: "+6", kind: "heal", pool: "body" }] },
    guardUp: { label: "Guard gained", target: "aveline", attacker: null, texts: [{ text: "+4 Guard", kind: "guard" }] },
    guardDn: { label: "Guard lost", target: "aveline", attacker: "orc", texts: [{ text: M + "4 Guard", kind: "guard", down: true }] },
    tick:    { label: "Minion tick", target: "goblin", texts: [{ text: M + "1 Tick", kind: "damage", pool: "body", type: "bl" }] },
    prone:   { label: "Prone", target: "orc", texts: [{ text: "+ Prone", kind: "fx", cond: "prone" }] }
  };
  const color = t => (t.crit ? COLORS.crit : t.kind === "damage" ? COLORS[t.pool] : COLORS[t.kind]);
  /** floattext.mjs calloutStagger */
  const stagger = texts => texts.map((e, i) => ({ ...e, yOffset: i * -26, delay: i * (e.kind === "fx" ? timing.fxStagger : timing.stagger) }));
  const usesSlash = e => e.kind === "damage" || e.kind === "heal";   // floatOver: the others go to Foundry's scrolling text
  const numDur = e => (usesSlash(e) ? (e.crit ? 1250 : timing.dur) : PLAIN_MS);

  /* ---------------------------------------------------------------- pictures */
  const pics = {};
  const load = (key, src) => new Promise(res => { const i = new Image(); i.onload = i.onerror = () => { pics[key] = i; res(); }; i.src = src; });
  const ready = Promise.all([
    load("map", ASSETS.mapGrass), ...Object.entries(ASSETS.tok).map(([k, v]) => load("tok-" + k, v)),
    ...Object.entries(ASSETS.dmg).map(([k, v]) => load("dmg-" + k, v)), load("guard", ASSETS.guard), ...Object.entries(ASSETS.cond).map(([k, v]) => load("cond-" + k, v))
  ]);

  /* ---------------------------------------------------------------- Modern (ported) */
  const clamp01 = p => Math.max(0, Math.min(1, p));
  function calloutFrame(tMs, dur) {
    if (tMs < 0) return { scale: 1.24, dy: 0, alpha: 0, done: false };
    const u = clamp01(tMs / Math.max(1, dur));
    const scale = tMs < 110 ? 1.24 - 0.24 * (tMs / 110) : 1;
    const dy = u < 0.45 ? 0 : -((u - 0.45) / 0.55) * 26;
    const alpha = u < 0.58 ? 1 : 1 - (u - 0.58) / 0.42;
    return { scale, dy, alpha, done: u >= 1 };
  }
  const slashDur = e => (e.crit ? 280 : 220);
  function modernJolt(e, el) { if (el < 0 || el >= 160) return 0; const ju = el / 160; return Math.sin(ju * Math.PI * 2) * (e.crit ? 7 : 5) * (1 - ju); }
  function modernSlash(ctx, e, el, cx, cy, s) {
    const dur = slashDur(e); if (el < 0 || el >= dur) return;
    const u = el / dur, rad = s * 0.44, col = color(e);
    const alpha = Math.sin(u * Math.PI), len = rad * (e.crit ? 1.05 : 0.8) * Math.min(1, u * 2.4);
    ctx.save(); ctx.strokeStyle = col; ctx.lineCap = "butt";
    ctx.globalAlpha = alpha * 0.95; ctx.lineWidth = e.crit ? 4.5 : 3;
    ctx.beginPath(); ctx.moveTo(cx - len * 0.7, cy - len * 0.7); ctx.lineTo(cx + len * 0.7, cy + len * 0.7); ctx.stroke();
    if (el < 180) { const fk = 1 - el / 180; ctx.globalAlpha = 0.8 * fk; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, rad + (1 - fk) * 10, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }
  function modernNumber(ctx, e, el, cx, cy, s) {
    const dur = numDur(e); if (el < 0 || el >= dur) return;
    const f = calloutFrame(el, dur), fs = Math.max(18, Math.round(s * (e.crit ? 0.28 : 0.23)));
    ctx.save(); ctx.translate(cx, cy - s * 0.38 + e.yOffset + f.dy); ctx.scale(f.scale, f.scale); ctx.globalAlpha = f.alpha;
    ctx.font = `700 ${fs}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.lineWidth = 4; ctx.strokeStyle = "#16110e"; ctx.strokeText(e.text, 0, 0); ctx.fillStyle = color(e); ctx.fillText(e.text, 0, 0);
    ctx.restore();
  }
  const cosEase = x => (1 - Math.cos(Math.PI * x)) / 2;
  const plainDist = 70;   // Foundry: twice the text's height
  /** Foundry's scrolling text, as its core draws it: in over a quarter (alpha, scale .6 to 1), then it travels and fades. */
  function modernPlain(ctx, e, el, cx, cy) {
    if (el < 0 || el >= PLAIN_MS) return;
    const q = PLAIN_MS * 0.25; let a, sc, dy;
    if (el < q) { const k = cosEase(el / q); a = k; sc = 0.6 + 0.4 * k; dy = 0; }
    else { const k = cosEase((el - q) / (PLAIN_MS - q)); a = 1 - k; sc = 1; dy = plainDist * k; }
    ctx.save(); ctx.translate(cx, cy + (e.down ? dy : -dy)); ctx.scale(sc, sc); ctx.globalAlpha = a;
    ctx.font = `700 28px ${PLAIN_FONT}`; ctx.textAlign = "center"; ctx.textBaseline = e.down ? "top" : "bottom"; ctx.lineJoin = "round";
    ctx.lineWidth = 4; ctx.strokeStyle = "#16110e"; ctx.strokeText(e.text, 0, 0); ctx.fillStyle = color(e); ctx.fillText(e.text, 0, 0);
    ctx.restore();
  }

  /* ---------------------------------------------------------------- Classic: the pictures, as polygons in token radii */
  const PAL = {
    body: { hi: "#fff3d6", mid: "#f6b23a", lo: "#c8321f", dk: "#5e0f0a" },
    mind: { hi: "#f2f8ff", mid: "#8fc0f4", lo: "#2f55c8", dk: "#141f6a" },
    crit: { hi: "#fffbe0", mid: "#f6d25a", lo: "#c98a18", dk: "#5a3a06" },
    steel: { hi: "#ffffff", mid: "#cfd6dc", lo: "#7d8a96", dk: "#39424b" },
    sl: { hi: "#ffffff", mid: "#cfd6dc", lo: "#c8321f", dk: "#5e0f0a" },
    pi: { hi: "#f4fff4", mid: "#a8d4b0", lo: "#3f8a5e", dk: "#15301f" },
    bl: { hi: "#fff3d6", mid: "#d9b47a", lo: "#8a6a3c", dk: "#3a2810" },
    fi: { hi: "#fff6c0", mid: "#f6b12e", lo: "#e0481c", dk: "#6e1408" },
    ps: { hi: "#ffe6f4", mid: "#f08ac0", lo: "#b02a78", dk: "#4a0c34" }
  };
  const TYPE_NAME = { sl: "Slash", pi: "Pierce", bl: "Blunt", fi: "Fire", ps: "Psychic" };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pol = (r, a, cx = 0, cy = 0) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const star = (cx, cy, R, r, n, a0 = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => pol(i % 2 ? r : R, a0 + i * Math.PI / n, cx, cy));
  /** a tapered blade from a to b: widest at `bias` along it */
  const blade = (ax, ay, bx, by, w, bias = 0.4) => { const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = ax + dx * bias, my = ay + dy * bias; return [[ax, ay], [mx + nx * w, my + ny * w], [bx, by], [mx - nx * w, my - ny * w]]; };
  const chip = (x, y, r, a) => [pol(r, a, x, y), pol(r * 0.8, a + 2.2, x, y), pol(r * 0.9, a + 4.1, x, y)];
  const arc = (R, w, a0, a1, n = 6) => [...Array.from({ length: n + 1 }, (_, i) => pol(R + w, a0 + (a1 - a0) * i / n)), ...Array.from({ length: n + 1 }, (_, i) => pol(R, a1 - (a1 - a0) * i / n))];
  const ringFull = (c, w = 0.07) => [{ c, p: arc(1.0, w, 0, Math.PI * 2, 28), ring: true }];
  const ringBits = (c, w = 0.07) => [0, 1, 2, 3].map(i => ({ c, p: arc(1.06, w, i * Math.PI / 2 + 0.35, i * Math.PI / 2 + 1.2, 5) }));
  const D = Math.SQRT1_2, P = (t, n = 0) => [t * D + n * D, t * D - n * D];   // along the cut (upper left to lower right), n across it
  const chips = (seed, n, r0, r1, size, cols, fall = 0) => { const R = rng(seed); return Array.from({ length: n }, (_, i) => { const a = (i + R() * 0.7) * Math.PI * 2 / n, r = r0 + R() * (r1 - r0); const [x, y] = pol(r, a); return { c: cols[i % cols.length], p: chip(x, y + fall, size * (0.7 + R() * 0.6), R() * 6) }; }); };

  /** A "Dominions": 4 coarse pictures of a burst over the creature. */
  function framesA(pal) {
    const cx = -0.12, cy = -0.08;
    return [
      [{ c: pal.mid, p: star(cx, cy, 0.46, 0.16, 4) }, { c: pal.hi, p: star(cx, cy, 0.3, 0.1, 4) }],
      [...ringFull(pal.lo, 0.09), { c: pal.lo, p: star(cx, cy, 1.02, 0.5, 8, -Math.PI / 2 + 0.2) }, { c: pal.mid, p: star(cx, cy, 0.7, 0.32, 8, -Math.PI / 2 + 0.2) }, { c: pal.hi, p: star(cx, cy, 0.36, 0.13, 4) }],
      [...ringBits(pal.lo, 0.09), ...Array.from({ length: 8 }, (_, i) => { const a = -Math.PI / 2 + 0.2 + i * Math.PI / 4; return { c: i % 2 ? pal.mid : pal.lo, p: [pol(0.6, a - 0.2, cx, cy), pol(1.16, a, cx, cy), pol(0.6, a + 0.2, cx, cy), pol(0.78, a, cx, cy)] }; })],
      chips(11, 7, 1.12, 1.34, 0.13, [pal.lo, pal.dk])
    ];
  }
  /** B "Painted strike": 7 pictures of a tapered steel cut, sparks and chips. */
  function framesB(pal) {
    const S = PAL.steel, sp = (seed, n, d0, d1, size, cols, fall = 0) => { const R = rng(seed); return Array.from({ length: n }, (_, i) => { const t = -0.5 + i * 1.1 / n + R() * 0.2, nn = (i % 2 ? 1 : -1) * (d0 + R() * (d1 - d0)); const [x, y] = P(t, nn); return { c: cols[i % cols.length], p: chip(x, y + fall, size * (0.7 + R() * 0.6), R() * 6) }; }); };
    return [
      [{ c: S.mid, p: star(...P(-1.0), 0.34, 0.09, 4) }, { c: S.hi, p: star(...P(-1.0), 0.2, 0.06, 4) }],
      [{ c: S.lo, p: blade(...P(-1.15, -0.05), ...P(-0.05, -0.05), 0.13, 0.7) }, { c: S.hi, p: blade(...P(-1.15), ...P(-0.05), 0.1, 0.7) }, { c: S.hi, p: star(...P(-0.05), 0.2, 0.06, 4) }],
      [...ringFull(pal.lo), { c: pal.lo, p: blade(...P(-1.18, -0.09), ...P(1.05, -0.09), 0.2, 0.55) }, { c: S.mid, p: blade(...P(-1.2), ...P(1.12), 0.2, 0.55) }, { c: S.hi, p: blade(...P(-1.1, 0.03), ...P(1.05, 0.03), 0.09, 0.55) },
        { c: pal.mid, p: star(...P(0.12), 0.4, 0.14, 8) }, { c: pal.hi, p: star(...P(0.12), 0.24, 0.08, 4) }],
      [...ringFull(pal.lo), { c: pal.dk, p: blade(...P(-1.08, -0.05), ...P(1.02, -0.05), 0.15, 0.5) }, { c: pal.lo, p: blade(...P(-1.05), ...P(1.0), 0.12, 0.5) }, { c: S.hi, p: blade(...P(0.25), ...P(1.22), 0.08, 0.3) }, ...sp(3, 6, 0.28, 0.5, 0.12, [pal.mid, pal.hi])],
      [...ringBits(pal.lo), { c: pal.dk, p: blade(...P(-0.95, -0.04), ...P(0.9, -0.04), 0.1, 0.5) }, { c: pal.lo, p: blade(...P(-0.92), ...P(0.88), 0.07, 0.5) }, ...sp(5, 6, 0.5, 0.8, 0.09, [pal.mid, pal.lo])],
      [{ c: pal.lo, p: blade(...P(-0.82), ...P(-0.42), 0.06) }, { c: pal.dk, p: blade(...P(-0.2), ...P(0.25), 0.06) }, { c: pal.lo, p: blade(...P(0.5), ...P(0.8), 0.05) }, ...sp(7, 5, 0.6, 0.95, 0.08, [pal.lo, pal.dk], 0.14)],
      sp(9, 5, 0.75, 1.1, 0.065, [pal.dk, pal.lo], 0.3)
    ];
  }
  /** C "By damage type": 5 pictures; the shape and its colors follow the type. */
  function framesC(type, pal) {
    const T = PAL[type] ?? PAL.sl, wedges = (n, r0, r1, half, cols, a0 = -Math.PI / 2) => Array.from({ length: n }, (_, i) => { const a = a0 + i * Math.PI * 2 / n; return { c: cols[i % cols.length], p: [pol(r0, a - half), pol(r1, a), pol(r0, a + half), pol(r0 + (r1 - r0) * 0.3, a)] }; });
    if (type === "pi") return [
      [{ c: T.hi, p: star(-0.95, 0, 0.3, 0.09, 4) }],
      [...ringFull(pal.lo), { c: T.lo, p: [[-1.5, -0.13], [0.34, 0], [-1.5, 0.13]] }, { c: T.mid, p: [[-1.5, -0.09], [0.28, 0], [-1.5, 0.09]] }, { c: T.hi, p: [[-1.3, -0.03], [0.2, 0], [-1.3, 0.03]] }],
      [...ringFull(pal.lo), { c: T.mid, p: [[-0.9, -0.07], [0.2, 0], [-0.9, 0.07]] }, { c: T.lo, p: star(0.15, 0, 0.78, 0.24, 8) }, { c: T.mid, p: star(0.15, 0, 0.5, 0.16, 8, 0.3) }, { c: T.hi, p: star(0.15, 0, 0.3, 0.1, 4) }],
      [...ringBits(pal.lo), ...wedges(8, 0.5, 0.95, 0.16, [T.lo, T.mid]).map(w => ({ c: w.c, p: w.p.map(([x, y]) => [x + 0.15, y]) }))],
      chips(21, 6, 1.0, 1.25, 0.1, [T.lo, T.dk])
    ];
    if (type === "bl") {
      const R = rng(4), lump = (r, n) => Array.from({ length: n }, (_, i) => pol(r * (0.8 + R() * 0.35), i * Math.PI * 2 / n));
      const crack = a => { const pts = [0.2, 0.45, 0.7, 0.95, 1.18].map((r, i) => pol(r, a + (i % 2 ? 0.1 : -0.1))); return [...pts.map(([x, y], i) => [x + 0.05 * Math.cos(a + 1.57) * (1 - i / 5), y + 0.05 * Math.sin(a + 1.57) * (1 - i / 5)]), ...pts.reverse().map(([x, y], i) => [x - 0.05 * Math.cos(a + 1.57) * (i / 5), y - 0.05 * Math.sin(a + 1.57) * (i / 5)])]; };
      const blocks = (r, size, cols) => Array.from({ length: 8 }, (_, i) => { const [x, y] = pol(r, i * Math.PI / 4 + 0.4); return { c: cols[i % cols.length], p: [[x - size, y - size], [x + size, y - size * 0.6], [x + size * 0.8, y + size], [x - size * 0.7, y + size * 0.8]] }; });
      return [
        [{ c: T.hi, p: star(0, 0, 0.3, 0.24, 4, 0.4) }],
        [...ringFull(pal.lo), { c: T.lo, p: lump(0.86, 10) }, { c: T.mid, p: lump(0.6, 9) }, { c: T.hi, p: lump(0.3, 7) }],
        [...ringFull(pal.lo), ...[0.3, 1.4, 2.5, 3.5, 4.5, 5.6].map((a, i) => ({ c: i % 2 ? T.dk : T.lo, p: crack(a) })), ...blocks(0.98, 0.09, [T.mid, T.lo]), { c: T.hi, p: lump(0.22, 6) }],
        [...ringBits(pal.lo), ...blocks(1.18, 0.075, [T.lo, T.mid]), ...chips(8, 6, 0.5, 0.8, 0.1, [T.dk, T.lo])],
        chips(15, 7, 1.15, 1.38, 0.075, [T.lo, T.dk], 0.1)
      ];
    }
    if (type === "fi") {
      const tongue = (x, base, h, w) => [[x - w, base], [x - w * 0.9, base - h * 0.4], [x - w * 0.2, base - h * 0.62], [x + w * 0.15, base - h], [x + w * 0.55, base - h * 0.55], [x + w, base - h * 0.3], [x + w, base]];
      const tip = (x, y, h, w) => [[x - w, y], [x, y - h], [x + w, y - h * 0.1], [x + w * 0.2, y + h * 0.3]];
      return [
        [{ c: T.mid, p: tongue(0, 0.55, 0.6, 0.22) }, { c: T.hi, p: tongue(0, 0.55, 0.32, 0.12) }],
        [...ringFull(pal.lo), ...[[-0.5, 1.0, 0.27], [0.02, 1.45, 0.32], [0.52, 0.9, 0.25]].flatMap(([x, h, w]) => [{ c: T.lo, p: tongue(x, 0.7, h, w) }, { c: T.mid, p: tongue(x, 0.7, h * 0.62, w * 0.6) }])],
        [...ringFull(pal.lo), ...[[-0.44, 1.35, 0.3], [0.1, 1.75, 0.34], [0.58, 1.2, 0.27]].flatMap(([x, h, w]) => [{ c: T.lo, p: tongue(x, 0.72, h, w) }, { c: T.mid, p: tongue(x, 0.72, h * 0.66, w * 0.62) }, { c: T.hi, p: tongue(x, 0.72, h * 0.34, w * 0.3) }])],
        [...ringBits(pal.lo), ...[[-0.46, -0.3, 0.42, 0.17], [0.1, -0.72, 0.5, 0.19], [0.56, -0.2, 0.38, 0.15], [-0.15, 0.1, 0.3, 0.13]].flatMap(([x, y, h, w], i) => [{ c: i % 2 ? T.mid : T.lo, p: tip(x, y, h, w) }])],
        [[-0.4, -0.75], [0.12, -1.15], [0.55, -0.6], [-0.1, -0.4], [0.35, -0.95], [-0.6, -0.3]].map(([x, y], i) => ({ c: i % 2 ? T.lo : T.mid, p: star(x, y, 0.09, 0.05, 2) }))
      ];
    }
    if (type === "ps") {
      const zig = (R, r, c) => [{ c, p: star(0, 0, R, r, 10) }, { c: null, p: star(0, 0, R - 0.22, r - 0.18, 10) }];
      return [
        [{ c: T.mid, p: star(0, 0, 0.3, 0.1, 4, 0) }, { c: T.hi, p: star(0, 0, 0.18, 0.07, 4, 0) }],
        [...ringFull(pal.lo), ...zig(0.84, 0.62, T.lo), { c: T.hi, p: star(0, 0, 0.26, 0.09, 4, 0) }],
        [...ringFull(pal.lo), ...zig(1.12, 0.86, T.mid), ...zig(0.66, 0.5, T.lo)],
        [...ringBits(pal.lo), ...wedges(5, 0.88, 1.22, 0.2, [T.mid, T.lo], 0.3), ...wedges(5, 0.5, 0.72, 0.2, [T.lo, T.dk], 0.9)],
        chips(31, 7, 1.1, 1.35, 0.085, [T.lo, T.dk])
      ];
    }
    /* sl, and any type with no shape of its own yet */
    return [
      [{ c: T.mid, p: star(...P(-0.95), 0.32, 0.09, 4) }, { c: T.hi, p: star(...P(-0.95), 0.18, 0.06, 4) }],
      [...ringFull(pal.lo), { c: T.lo, p: blade(...P(-1.18, -0.09), ...P(1.05, -0.09), 0.2, 0.55) }, { c: T.mid, p: blade(...P(-1.2), ...P(1.12), 0.2, 0.55) }, { c: T.hi, p: blade(...P(-1.1, 0.03), ...P(1.05, 0.03), 0.09, 0.55) }],
      [...ringFull(pal.lo), { c: T.dk, p: blade(...P(-1.05, -0.05), ...P(1.0, -0.05), 0.14, 0.5) }, { c: T.lo, p: blade(...P(-1.0), ...P(0.98), 0.11, 0.5) }, { c: T.hi, p: blade(...P(0.3), ...P(1.2), 0.07, 0.3) }],
      [...ringBits(pal.lo), { c: T.lo, p: blade(...P(-0.82), ...P(-0.4), 0.07) }, { c: T.dk, p: blade(...P(-0.2), ...P(0.25), 0.07) }, { c: T.lo, p: blade(...P(0.5), ...P(0.82), 0.06) }],
      chips(41, 6, 0.7, 1.1, 0.085, [T.lo, T.dk], 0.2)
    ];
  }
  /* how each option plays: the pictures' hold (ms), the struck token's held offsets (px), the attacker's lunge (token sizes), the cell (screen px) */
  const OPTS = {
    A: { name: "Dominions", hold: 55, critHold: 70, n: 4, cell: 3, jolt: [0, 5, -3, 0], lunge: [0.22, 0.22, 0.06, 0] },
    B: { name: "Painted strike", hold: 60, critHold: 70, n: 7, cell: 2, jolt: [0, 0, 5, -3, 1, 0, 0] },
    C: { name: "By damage type", hold: 60, critHold: 70, n: 5, cell: 2, jolt: [0, 5, -3, 1, 0] }
  };
  const holdOf = (mode, e) => (e.crit ? OPTS[mode].critHold : OPTS[mode].hold);
  const cutMs = (mode, crit = false) => (mode === "modern" ? (crit ? 280 : 220) : OPTS[mode].n * (crit ? OPTS[mode].critHold : OPTS[mode].hold));

  const spriteCache = new Map();
  /** One picture, drawn small with hard edges and only its own colors, to be shown with nearest-neighbor scaling. */
  function sprite(mode, e, idx, s) {
    const key = [mode, e.pool, e.type, e.crit ? 1 : 0, idx, s].join("|");
    if (spriteCache.has(key)) return spriteCache.get(key);
    const pal = e.crit ? PAL.crit : PAL[e.pool] ?? PAL.body, cell = OPTS[mode].cell;
    const list = (mode === "A" ? framesA(pal) : mode === "B" ? framesB(pal) : framesC(e.type, pal))[idx] ?? [];
    const k = (e.crit ? 1.2 : 1) * (s / 2) / cell, n = Math.ceil(2 * 2.1 * (s / 2) * (e.crit ? 1.2 : 1) / cell / 2) * 2;
    const c = document.createElement("canvas"); c.width = c.height = n;
    const x = c.getContext("2d", { willReadFrequently: true }); x.translate(n / 2, n / 2); x.scale(k, k);
    const cols = [];
    for (const g of list) {
      if (g.c) cols.push(g.c);
      x.globalCompositeOperation = g.c ? "source-over" : "destination-out"; x.fillStyle = g.c ?? "#000";
      x.beginPath(); g.p.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill();
    }
    const rgb = [...new Set(cols)].map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
    const im = x.getImageData(0, 0, n, n), d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) { d[i + 3] = 0; continue; }
      const a = d[i + 3] / 255; let best = 0, bd = 1e9;   // undo the soft edge, then take the nearest of the picture's colors
      for (let j = 0; j < rgb.length; j++) { const q = rgb[j], dd = (d[i] - q[0]) ** 2 + (d[i + 1] - q[1]) ** 2 + (d[i + 2] - q[2]) ** 2; if (dd < bd) { bd = dd; best = j; } }
      d[i] = rgb[best][0]; d[i + 1] = rgb[best][1]; d[i + 2] = rgb[best][2]; d[i + 3] = 255; void a;
    }
    x.putImageData(im, 0, 0);
    /* a dark edge of one cell under the picture, as a painted sprite has */
    const o = document.createElement("canvas"); o.width = o.height = n; const ox = o.getContext("2d", { willReadFrequently: true });
    const src = d, out = ox.createImageData(n, n), od = out.data, at = (px, py) => (px >= 0 && py >= 0 && px < n && py < n ? src[(py * n + px) * 4 + 3] : 0);
    for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) {
      const i = (py * n + px) * 4;
      if (src[i + 3]) { od[i] = src[i]; od[i + 1] = src[i + 1]; od[i + 2] = src[i + 2]; od[i + 3] = 255; }
      else if (at(px - 1, py) || at(px + 1, py) || at(px, py - 1) || at(px, py + 1)) { od[i] = 20; od[i + 1] = 10; od[i + 2] = 6; od[i + 3] = 255; }
    }
    ox.putImageData(out, 0, 0);
    const res = { canvas: o, n, cell };
    spriteCache.set(key, res); return res;
  }
  function drawSprite(ctx, sp, cx, cy) {
    const px = sp.n * sp.cell; ctx.save(); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sp.canvas, Math.round(cx - px / 2), Math.round(cy - px / 2), px, px); ctx.restore();
  }

  /* ---------------------------------------------------------------- Classic: the painted number */
  const NUM = {
    body: { hi: "#fff0e2", base: "#ff8a6e", dk: "#a3241a" }, mind: { hi: "#f0f6ff", base: "#8fb4ff", dk: "#2a46b4" },
    heal: { hi: "#d4f5c8", base: "#58b866", dk: "#17531f" }, crit: { hi: "#fff6b8", base: "#f0bc36", dk: "#8a5a0c" },
    guard: { hi: "#e6f6ff", base: "#74bee8", dk: "#1f5c86" }, fx: { hi: "#ffffff", base: "#efe6d5", dk: "#9a8660" }
  };
  const EDGE = "#150a05";
  const numKey = e => (e.crit ? "crit" : e.kind === "damage" ? e.pool : e.kind);
  const iconOf = e => (e.kind === "guard" ? pics.guard : e.kind === "fx" ? pics["cond-" + e.cond] : pics["dmg-" + (e.pool === "mind" ? "r" : "v")]);
  const numCache = new Map();
  /** The number as a small picture: the painted icon, then bevelled numerals with a dark edge. Drawn once, then only placed. */
  function numPicture(e, fs) {
    const key = e.text + "|" + numKey(e) + "|" + fs;
    if (numCache.has(key)) return numCache.get(key);
    const pal = NUM[numKey(e)], font = `900 ${fs}px ${FONT}`, S = 2, pad = 6;
    const m = document.createElement("canvas").getContext("2d"); m.font = font;
    const tw = Math.ceil(m.measureText(e.text).width), ih = Math.round(fs * 1.12), icon = iconOf(e), gap = Math.round(fs * 0.14);
    const w = pad * 2 + (icon ? ih + gap : 0) + tw, h = pad * 2 + Math.round(fs * 1.25);
    const mk = () => { const c = document.createElement("canvas"); c.width = w * S; c.height = h * S; const x = c.getContext("2d"); x.scale(S, S); x.font = font; x.textBaseline = "middle"; x.textAlign = "left"; x.lineJoin = "round"; return [c, x]; };
    const tx = pad + (icon ? ih + gap : 0), ty = h / 2 + 1, b = Math.max(1, fs / 20);
    const [body, bx] = mk(); bx.fillStyle = pal.dk; bx.fillText(e.text, tx, ty);                                   // the low side
    const [lit, lx] = mk(); lx.fillStyle = pal.hi; lx.fillText(e.text, tx - b, ty - b); lx.globalCompositeOperation = "destination-in"; lx.fillText(e.text, tx, ty);   // the lit side, inside the glyph
    const [face, fx] = mk(); fx.fillStyle = pal.base; fx.fillText(e.text, tx - b, ty - b); fx.globalCompositeOperation = "destination-in"; fx.fillText(e.text, tx + b, ty + b);   // the face, between them
    fx.globalCompositeOperation = "source-atop"; fx.fillStyle = "rgba(255,255,255,.22)"; fx.fillRect(0, 0, w, ty - fs * 0.08);   // a hard band of light across the top half, as paint
    const [c, x] = mk();
    x.lineWidth = Math.max(4, fs / 4.5); x.strokeStyle = EDGE; x.strokeText(e.text, tx, ty + 0.5);
    for (const layer of [body, lit, face]) x.drawImage(layer, 0, 0, w, h);
    if (icon) x.drawImage(icon, pad, (h - ih) / 2, ih, ih);
    const res = { canvas: c, w, h, S };
    numCache.set(key, res); return res;
  }
  const holes = [null, null];
  /** The break: a hard checker of holes (step 1: half the picture, step 2: a quarter left), never a fade. */
  function broken(pic, step) {
    if (!step) return pic.canvas;
    const c = document.createElement("canvas"); c.width = pic.canvas.width; c.height = pic.canvas.height;
    const x = c.getContext("2d"); x.drawImage(pic.canvas, 0, 0);
    if (!holes[step - 1]) { const p = document.createElement("canvas"); p.width = p.height = 8; const q = p.getContext("2d"); q.fillStyle = "#000"; if (step === 1) { q.fillRect(0, 0, 4, 4); q.fillRect(4, 4, 4, 4); } else { q.fillRect(0, 0, 8, 4); q.fillRect(0, 4, 4, 4); } holes[step - 1] = p; }
    x.globalCompositeOperation = "destination-out"; x.fillStyle = x.createPattern(holes[step - 1], "repeat"); x.fillRect(0, 0, c.width, c.height);
    return c;
  }
  /** The number's held steps, on calloutFrame's own marks (the punch to 110 ms, the hold to 45%, the rise of 26 px, the end). */
  function classicNumStep(el, dur) {
    const u = clamp01(el / dur), k = dur / timing.dur;
    const scale = el < 50 * k ? 1.3 : el < 110 * k ? 1.12 : 1;
    const dy = el < 50 * k ? 4 : u < 0.45 ? 0 : -Math.min(26, Math.round((Math.floor((u - 0.45) / 0.11) + 1) * 5.2));
    return { scale, dy, brk: u >= 0.89 ? 2 : u >= 0.78 ? 1 : 0 };
  }
  function classicNumber(ctx, e, el, cx, cy, s) {
    const dur = numDur(e); if (el < 0 || el >= dur) return;
    const fs = Math.max(18, Math.round(s * (e.crit ? 0.28 : 0.23))), pic = numPicture(e, fs), st = classicNumStep(el, dur);
    const w = Math.round(pic.w * st.scale), h = Math.round(pic.h * st.scale);
    ctx.drawImage(broken(pic, st.brk), Math.round(cx - w / 2), Math.round(cy - s * 0.38 + e.yOffset + st.dy - h / 2), w, h);
  }
  /** A Guard or effect text in Classic: Foundry's 2 seconds and distance, in held steps (in over 2 pictures, 6 steps of travel, the break). */
  function classicPlain(ctx, e, el, cx, cy) {
    if (el < 0 || el >= PLAIN_MS) return;
    const pic = numPicture(e, 26), q = PLAIN_MS * 0.25;
    const scale = el < 60 ? 1.28 : el < 120 ? 1.12 : 1;
    const dy = el < q ? 0 : Math.round(plainDist * (Math.floor((el - q) / 250) + 1) / 6);
    const brk = el >= PLAIN_MS - 250 ? 2 : el >= PLAIN_MS - 500 ? 1 : 0;
    const w = Math.round(pic.w * scale), h = Math.round(pic.h * scale), y = e.down ? cy + dy - 6 : cy - dy - h + 6;
    ctx.drawImage(broken(pic, brk), Math.round(cx - w / 2), Math.round(y), w, h);
  }

  /* ---------------------------------------------------------------- one moment of one case */
  function token(ctx, key, cx, cy, s, rot = 0) {
    const im = pics["tok-" + key]; if (!im) return;
    ctx.save(); ctx.translate(cx, cy); if (rot) ctx.rotate(rot);
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(2, s * 0.47, s * 0.4, s * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, -s / 2, -s / 2, s, s); ctx.restore();
  }
  /** Everything at time t (ms from the hit). `only`: draw one part ("cut" hides the number, for the contact sheet). */
  function renderHit(ctx, mode, caseKey, t, s, { typeOverride = "", only = "" } = {}) {
    const cs = CASES[caseKey], hasAtk = cs.attacker !== null, atkKey = cs.attacker ?? "durgan";
    const plan = stagger(cs.texts).map(e => (typeOverride && e.kind === "damage" ? { ...e, type: typeOverride } : e));
    const tx = hasAtk ? W / 2 + s / 2 : W / 2, ax = W / 2 - s / 2;
    ctx.clearRect(0, 0, W, H);
    if (pics.map) ctx.drawImage(pics.map, 330, 205, W, H, 0, 0, W, H);
    let jolt = 0, lunge = 0;
    for (const e of plan) {
      if (e.kind !== "damage") continue; const el = t - e.delay;
      if (mode === "modern") jolt += modernJolt(e, el);
      else if (el >= 0) { const o = OPTS[mode], i = Math.floor(el / holdOf(mode, e)); if (i < o.n) { jolt += (o.jolt[i] ?? 0) * (e.crit ? 1.4 : 1); if (o.lunge && hasAtk) lunge = Math.max(lunge, o.lunge[i] ?? 0); } }
    }
    if (hasAtk) token(ctx, atkKey === "durgan" && cs.target === "aveline" ? "orc" : atkKey, ax + lunge * s, CY - lunge * s * 0.12, s, lunge > 0.1 ? 0.14 : 0);
    token(ctx, cs.target, tx + Math.round(jolt), CY, s);
    for (const e of plan) {
      const el = t - e.delay;
      if (e.kind === "damage" && only !== "number") {
        if (mode === "modern") modernSlash(ctx, e, el, tx, CY, s);
        else if (el >= 0) {
          const i = Math.floor(el / holdOf(mode, e));
          if (i < OPTS[mode].n) {
            drawSprite(ctx, sprite(mode, e, i, s), tx, CY);
            if (mode === "C" && i >= 1 && i <= 3) { const im = pics["dmg-" + e.type], z = Math.round(s * (i === 1 ? 0.44 : 0.38)); if (im) { ctx.save(); if (i === 3) ctx.globalAlpha = 1; ctx.drawImage(im, tx - z / 2, CY - z / 2, z, z); ctx.restore(); } }
          }
        }
      }
    }
    if (only !== "cut") for (const e of plan) {
      const el = t - e.delay;
      if (usesSlash(e)) (mode === "modern" ? modernNumber : classicNumber)(ctx, e, el, tx, CY, s);
      else (mode === "modern" ? modernPlain : classicPlain)(ctx, e, el, tx, CY);
    }
  }
  const totalMs = caseKey => Math.max(...stagger(CASES[caseKey].texts).map(e => e.delay + numDur(e)));
  /** The still for reduced motion: the cut's fullest picture and the number at rest. */
  const stillMs = mode => (mode === "modern" ? 115 : mode === "A" ? 60 : mode === "B" ? 125 : 125);

  return { W, H, CASES, OPTS, PAL, TYPE_NAME, ready, renderHit, totalMs, stillMs, cutMs, timing, PLAIN_MS };
})();
