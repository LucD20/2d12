// The four Health shapes. Every fill is computed from two totals: dv (Vigor damage) and dr (Resolve damage).
// What is left is always the one piece from dv to T - dr on a strip ordered Vigor | Reserve | Resolve.
const HS = (() => {
  const R2 = n => Math.round(n * 100) / 100, pt = p => `${R2(p[0])} ${R2(p[1])}`;
  /* ---- the rule ---- */
  const mk = (c, dv = 0, dr = 0, g = 0) => ({ v: c.v, s: c.s, r: c.r, T: c.v + c.s + c.r, dv, dr, g });
  const secs = h => [{ k: "v", a: 0, b: h.v }, { k: "s", a: h.v, b: h.v + h.s }, { k: "r", a: h.v + h.s, b: h.T }];
  const over = (a, b, c, d) => [Math.max(a, c), Math.min(b, d)];
  const left = h => { const o = {}; for (const s of secs(h)) { const [x, y] = over(s.a, s.b, h.dv, h.T - h.dr); o[s.k] = Math.max(0, y - x); } o.all = Math.max(0, h.T - h.dv - h.dr); o.down = o.all <= 0; o.bl = o.v <= 0; o.st = o.r <= 0; return o; };
  const hit = (h, side, n) => { const g = Math.min(h.g, n); n = Math.min(n - g, h.T - h.dv - h.dr); return { ...h, g: h.g - g, [side === "v" ? "dv" : "dr"]: (side === "v" ? h.dv : h.dr) + n }; };
  const heal = (h, n) => {   // the end that is into the Reserve walks back first; then the pool with more missing
    const o = { ...h }; let pick = null;
    for (; n > 0 && o.dv + o.dr > 0; n--) {
      const a = o.dv - o.v, b = o.dr - o.r;
      if (a > 0 || b > 0) { if (a >= b) o.dv--; else o.dr--; continue; }
      pick ??= o.dv >= o.dr ? "dv" : "dr"; if (!o[pick]) pick = pick === "dv" ? "dr" : "dv"; o[pick]--;
    }
    return o;
  };
  /* ---- lanes: a health value x and a place across the bar t (-0.5 top or outside, 0.5 bottom or inside) to a point ---- */
  const line = (x0, y0, len, th, a, b) => ({ a, b, th, unit: len / (b - a), arc: 0, P: (x, t) => [x0 + (x - a) / (b - a) * len, y0 + th / 2 + t * th] });
  const arc = (cx, cy, r, th, g0, g1, a, b) => { const A = x => (g0 + (x - a) / (b - a) * (g1 - g0)) * Math.PI / 180; return { a, b, th, unit: r * (g1 - g0) * Math.PI / 180 / (b - a), arc: (g1 - g0) / (b - a), P: (x, t) => { const q = A(x), rr = r - t * th; return [cx + rr * Math.cos(q), cy + rr * Math.sin(q)]; } }; };
  const poly = (L, x1, x2, t1 = -.5, t2 = .5) => { const n = L.arc ? Math.max(1, Math.ceil(Math.abs((x2 - x1) * L.arc) / 4)) : 1, p = []; for (let i = 0; i <= n; i++) p.push(L.P(x1 + (x2 - x1) * i / n, t1)); for (let i = n; i >= 0; i--) p.push(L.P(x1 + (x2 - x1) * i / n, t2)); return "M" + p.map(pt).join("L") + "Z"; };
  /* ---- pictures ---- */
  let uid = 0;
  const ART = { modern: {}, classic: {} };   // filled by the page: ART.modern.v = data URI ...
  const icon = (look, k, x, y, s) => `<image href="${ART[look][k]}" x="${R2(x - s / 2)}" y="${R2(y - s / 2)}" width="${R2(s)}" height="${R2(s)}"/>`;
  // the seal at an end: whole, or snapped in two halves that stand apart
  const seal = (look, k, x, y, r, broken) => {
    const face = `<circle class="hs-sealo" cx="${R2(x)}" cy="${R2(y)}" r="${R2(r + Math.max(1, r * .12))}"/><circle class="hs-seal" cx="${R2(x)}" cy="${R2(y)}" r="${R2(r)}" stroke-width="${R2(Math.max(1, r * .17))}"/>${icon(look, k, x, y, r * 1.36)}`;
    if (!broken) return `<g class="hs-cap">${face}</g>`;
    const id = `hs${++uid}`, R = r * 1.5, z = [[.16, -1.5], [.1, -.62], [-.2, -.16], [.2, .1], [-.14, .62], [-.14, 1.5]].map(([a, b]) => [x + a * r, y + b * r]);
    const half = (n, s, dx, dy, rot) => `<clipPath id="${id}${n}"><path d="M${z.map(pt).join("L")}L${pt([x + s * R, y + R])}L${pt([x + s * R, y - R])}Z"/></clipPath><g transform="translate(${R2(dx)} ${R2(dy)}) rotate(${rot} ${pt([x, y])})"><g clip-path="url(#${id}${n})">${face}</g></g>`;
    return `<g class="hs-cap broken">${half("a", -1, -r * .2, r * .06, -10)}${half("b", 1, r * .2, r * .06, 10)}</g>`;
  };
  // a crack across an emptied slot
  const crack = (L, a, b, w) => {
    const u = L.th / L.unit, zig = c => [[.05, -.72], [-.2, -.3], [.2, -.06], [-.18, .26], [.06, .72]].map(([dx, t]) => L.P(c + dx * u * 1.25, t));
    const d = "M" + zig((a + b) / 2).map(pt).join("L");
    return `<path class="hs-crko" d="${d}" stroke-width="${R2(w * 3.2)}"/><path class="hs-crk" d="${d}" stroke-width="${R2(w)}"/>`;
  };
  /* ---- one shape: its lanes, seals and extras ----
     o: { S: [{k,a,b,L}], pins: [[L,x]], seals: [{k,x,y,r}], o: outline width, look, extra } */
  function draw(h, o, gh) {
    const L = left(h), hi = h.T - h.dr, big = o.o, ew = o.e ?? 1.2; let s = "";
    // a light line on the empty side of each burning end
    const edge = (l, x, d) => { const c = x + d * ew / 2 / l.unit; return `<path class="hs-edge" d="M${pt(l.P(c, -.5))}L${pt(l.P(c, .5))}" stroke-width="${R2(ew)}"/>`; };
    const layer = S => {
      const lanes = [...new Set(S.map(x => x.L))];
      for (const l of lanes) s += `<path class="hs-case" d="${poly(l, l.a, l.b)}" stroke-width="${R2(big * 2 + 2)}"/>`;
      for (const l of lanes) s += `<path class="hs-frame" d="${poly(l, l.a, l.b)}" stroke-width="${R2(o.f ?? 2)}"/><path class="hs-track" d="${poly(l, l.a, l.b)}"/>`;
      for (const x of S) {
        for (const g of gh ?? []) { const [p, q] = over(x.a, x.b, g[0], g[1]); if (q > p) s += `<path class="hs-ghost" d="${poly(x.L, p, q)}"/>`; }
        const [p, q] = over(x.a, x.b, h.dv, hi);
        if (q > p) { s += `<path class="hs-fill f-${x.k}" data-k="${x.k}" d="${poly(x.L, p, q)}"/>`;
          if (o.look === "classic") s += `<path class="hs-hi" d="${poly(x.L, p, q, -.42, -.2)}"/><path class="hs-lo" d="${poly(x.L, p, q, .12, .5)}"/>`; }
        if (!L.down && h.dv > 0 && h.dv >= x.a && h.dv < x.b) s += edge(x.L, h.dv, h.dv > x.a ? -1 : 0);
        if (!L.down && h.dr > 0 && hi > x.a && hi <= x.b) s += edge(x.L, hi, hi < x.b ? 1 : 0);
        if (x.k === "v" ? L.bl : x.k === "r" && L.st) s += crack(x.L, x.a, x.b, o.cw ?? 1.2);
      }
    };
    if (o.under) { layer(o.S.filter(x => x.k !== "s")); s += o.under; layer(o.S.filter(x => x.k === "s")); } else layer(o.S);
    for (const [l, x] of o.pins ?? []) { const e = .5 + (o.pe ?? 1.6) / l.th, d = `M${pt(l.P(x, -e))}L${pt(l.P(x, e))}`; s += `<path class="hs-pino" d="${d}" stroke-width="${R2((o.pw ?? 1.6) + (o.po ?? 2))}"/><path class="hs-pin" d="${d}" stroke-width="${R2(o.pw ?? 1.6)}"/>`; }
    for (const c of o.seals) s += seal(o.look, c.k, c.x, c.y, c.r, c.k === "v" ? L.bl : L.st);
    return s + (o.extra ?? "");
  }
  const split = (h, L3) => secs(h).map((x, i) => ({ ...x, L: L3[i] }));
  /* ---- the shapes on a flat piece of w pixels (sheet, tracker). sz: "sheet" | "row" | "mini" ---- */
  const SZ = { sheet: { r: 11, h: 14, o: 0, cr: 26, ct: 9, cf: 20, b: 9, gap: 5 }, row: { r: 6.5, h: 7, o: 0, cr: 12, ct: 4.5, cf: 11, b: 4.5, gap: 3 }, mini: { r: 7.5, h: 9, o: 0, cr: 15, ct: 5.5, cf: 13, b: 5.5, gap: 3.5 } };
  function flat(shape, h, w, sz, look, gh) {
    const z = SZ[sz], small = sz !== "sheet", L = left(h), m = 1.5; let H, o;
    const base = { look, o: 0, f: small ? 1.6 : 2, cw: small ? 1 : 1.3, pw: small ? 1.4 : 2, pe: small ? 1.2 : 2.4, e: small ? 1.2 : 1.6 };
    if (shape === "a" || shape === "b") {
      H = z.r * 2 + 4; const x0 = m + z.r * 1.85 + .5, l = line(x0, H / 2 - z.h / 2, w - 2 * x0, z.h, 0, h.T);
      o = { ...base, S: split(h, [l, l, l]), pins: [[l, h.v], [l, h.v + h.s]], seals: [{ k: "v", x: m + z.r + .5, y: H / 2, r: z.r }, { k: "r", x: w - m - z.r - .5, y: H / 2, r: z.r }] };
    } else if (shape === "c") {
      H = z.cr * 2 + 4; o = core(h, { w, cx: w / 2, cy: H / 2, R: z.cr, ct: z.ct, ah: z.h, dy: z.cr * .3, sr: z.r, m, fs: z.cf, base, num: L.s });
    } else {
      const top = z.r + 2 - z.h / 2; H = z.r * 2 + 4 + z.gap * .2 + z.b + 1;
      const x0 = m + z.r * 1.85 + .5, l = line(x0, top, w - 2 * x0, z.h, 0, h.v + h.r), by = top + z.h + Math.max(z.gap, z.r - z.h / 2 + 2.2);
      H = by + z.b + 2; o = two(h, l, line(m, by, w - 2 * m, z.b, h.v, h.v + h.s), base, [{ k: "v", x: m + z.r + .5, y: z.r + 2, r: z.r }, { k: "r", x: w - m - z.r - .5, y: z.r + 2, r: z.r }]);
    }
    return `<svg class="hs hs-${shape}" width="${R2(w)}" height="${R2(H)}" viewBox="0 0 ${R2(w)} ${R2(H)}" aria-hidden="true">${draw(h, o, gh)}</svg>`;
  }
  // C: the arms at one scale (the bigger pool takes a whole arm), the Reserve an arch around the emblem with its number inside
  function core(h, q) {
    const { cx, cy, R, ct, ah, dy, sr, m } = q, x0 = m + sr * 1.85 + .5, ro = R + 1 + q.base.o, rx = Math.sqrt(ro * ro - Math.max(0, dy - ah / 2) ** 2), arm = cx - rx - x0, u = arm / Math.max(h.v, h.r), vl = h.v * u, rl = h.r * u, y = cy + dy - ah / 2;
    const Lv = line(cx - rx - vl, y, vl, ah, 0, h.v), Lr = line(cx + rx, y, rl, ah, h.v + h.s, h.T), g = Math.asin((dy + ah * .3) / (R - ct / 2)) * 180 / Math.PI;
    const La = arc(cx, cy, R - ct / 2 - 1, ct, 180 - g, 360 + g, h.v, h.v + h.s);
    return { ...q.base, S: split(h, [Lv, La, Lr]), pins: [], seals: [{ k: "v", x: cx - rx - vl - sr * .85, y: y + ah / 2, r: sr }, { k: "r", x: cx + rx + rl + sr * .85, y: y + ah / 2, r: sr }], gx: cx - rx - vl, gy: y, unit: u,
      under: `<rect class="hs-sealo" x="${R2(cx - rx)}" y="${R2(y - q.base.o)}" width="${R2(rx * 2)}" height="${R2(ah + 2 * q.base.o)}"/><circle class="hs-sealo" cx="${cx}" cy="${cy}" r="${R + 1 + q.base.o}"/><circle class="hs-core" cx="${cx}" cy="${cy}" r="${R}" stroke-width="${R2(Math.max(1.2, R * .07))}"/>`,
      extra: `<text class="hs-num${q.num ? "" : " zero"}" x="${cx}" y="${R2(cy + q.fs * .42 + dy * .12)}" font-size="${q.fs}" text-anchor="middle">${q.num}</text>` };
  }
  // D: Vigor | Resolve above, the Reserve the whole width below
  function two(h, l, b, base, seals) {
    const l2 = { ...l, P: (x, t) => l.P(x - h.s, t), a: h.v + h.s, b: h.T }, l1 = { ...l, a: 0, b: h.v };
    return { ...base, S: split(h, [l1, b, l2]), pins: [[l1, h.v]], seals };
  }
  /* ---- the shapes on a token: a 100 x 100 drawing, shown at any size ---- */
  function token(shape, h, look, gh) {
    const L = left(h), base = { look, o: 1.5, f: 2, cw: 1.3, pw: 1.4, po: .8, pe: 1.8, e: 1.2 }; let o, crown = null, badge = "";
    if (shape === "a") { const l = line(11, 86, 78, 10.5, 0, h.T); crown = [11, 86, l.unit, 78]; o = { ...base, S: split(h, [l, l, l]), pins: [[l, h.v], [l, h.v + h.s]], seals: [{ k: "v", x: 6.5, y: 91.2, r: 6.6 }, { k: "r", x: 93.5, y: 91.2, r: 6.6 }] }; }
    else if (shape === "b") { const l = arc(50, 50, 45.5, 8.5, 133, 407, 0, h.T), q = 123.5 * Math.PI / 180, sx = 45.5 * Math.cos(q), sy = 45.5 * Math.sin(q);
      o = { ...base, S: split(h, [l, l, l]), pins: [[l, h.v], [l, h.v + h.s]], seals: [{ k: "v", x: 50 + sx, y: 50 + sy, r: 6.6 }, { k: "r", x: 50 - sx, y: 50 + sy, r: 6.6 }] };
      if (h.g > 0) badge = `<path class="hs-gbo" d="M42 82.5H58V91C58 95.6 54.4 98.6 50 100.4C45.6 98.6 42 95.6 42 91Z"/><path class="hs-gb" d="M43 83.5H57V91C57 95 54 97.7 50 99.3C46 97.7 43 95 43 91Z"/><text class="hs-gn" x="50" y="94.8" font-size="10.5" text-anchor="middle">${h.g}</text>`; }
    else if (shape === "c") { o = core(h, { w: 100, cx: 50, cy: 83, R: 15.5, ct: 6, ah: 9.5, dy: 6, sr: 5.8, m: -.3, fs: 13, base, num: L.s }); crown = [o.gx, o.gy, o.unit, h.v * o.unit]; }
    else { const l = line(11, 80.5, 78, 9, 0, h.v + h.r); crown = [11, 80.5, l.unit, 78]; o = two(h, l, line(2, 93.4, 96, 5.2, h.v, h.v + h.s), base, [{ k: "v", x: 6.5, y: 85, r: 6.2 }, { k: "r", x: 93.5, y: 85, r: 6.2 }]); }
    let s = draw(h, o, gh);
    if (h.g > 0 && crown) { const [x, y, u, w] = crown, gy = y - 6.4; s = `<rect class="hs-go" x="${R2(x - 1.2)}" y="${R2(gy - 1.2)}" width="${R2(w + 2.4)}" height="6.2"/><rect class="hs-g" x="${R2(x)}" y="${R2(gy)}" width="${R2(Math.min(w, h.g * u))}" height="3.8"/>` + s; }
    return s + badge;
  }
  const RIB = { down: ["#1a1c20", "#8c94a3", "#e6e9f0"], both: ["#241322", "#c77ab8", "#f5d0eb"], bl: ["#280c0b", "#d64e44", "#ffada6"], st: ["#0c162b", "#5d8fe0", "#b5d2ff"] };
  const RIM = { down: ["#3b404a", "#3b404a"], both: ["#7c2c66", "#b85c9c"], bl: ["#9b1a14", "#c32820"], st: ["#244ea8", "#4882e8"] };
  const cv = typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : null;
  // the state marks the game draws today (healthbar.mjs drawStateOverlay): the rim and the ribbon
  function marks(shape, L) {
    const k = L.down ? "down" : L.bl && L.st ? "both" : L.bl ? "bl" : L.st ? "st" : null; if (!k) return "";
    const [a, b] = RIM[k], word = { down: "Down", both: "Bloodied · Strained", bl: "Bloodied", st: "Strained" }[k], fs = k === "both" ? (shape === "b" ? 6.6 : 7.2) : 8.8, y = { a: 70, b: 58, c: 55, d: 64 }[shape];
    cv.font = `800 ${fs * 4}px "Source Sans 3", sans-serif`; const w = Math.min(96, cv.measureText(word).width / 4 + (.5 * word.length) + (shape === "b" ? 6 : 10)), hh = fs * 1.25 + 4, [bg, bd, ink] = RIB[k];
    return (k === "down" ? `<circle cx="50" cy="50" r="48" fill="#100c0a" opacity=".5"/>` : "") + (shape === "b" ? "" : `<circle cx="50" cy="50" r="41.5" fill="none" stroke="${a}" stroke-width="7.6" opacity=".28"/><circle cx="50" cy="50" r="45.6" fill="none" stroke="${b}" stroke-width="4.8" opacity=".52"/>`)
      + `<rect x="${R2(50 - w / 2)}" y="${R2(y - hh / 2)}" width="${R2(w)}" height="${R2(hh)}" rx="3" fill="${bg}" fill-opacity=".92" stroke="${bd}" stroke-width="1.2"/><text x="50.3" y="${R2(y + fs * .34)}" text-anchor="middle" font-size="${fs}" font-weight="800" letter-spacing=".5" fill="${ink}" class="hs-rib">${word}</text>`;
  }
  return { mk, secs, left, hit, heal, flat, token, marks, ART, over };
})();
