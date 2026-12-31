/* Round 6: the drawing of the options A, B and C (build6.mjs puts it in the page and in front of the game's own sheet, HUD and Turn order). The same data as
   module/healthshape.mjs: h = { v, vm, g, gm, r, rm, nl }. Colors stand on the shapes: tracks are dark and the numbers white in both themes. ART (the symbols,
   cropped to their ink) comes from build6.mjs. */
globalThis.H6 = (() => {
  const n2 = n => Math.round(n * 100) / 100, pts = p => p.map(a => `${n2(a[0])} ${n2(a[1])}`).join("L"), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  /* metal, as healthshape.mjs draws it */
  const BRASS = [[80, 58, 18], [143, 109, 42], [228, 194, 110]], mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t)), rgb = c => `rgb(${c})`;
  const shade = s => rgb(s > 0 ? mix(BRASS[1], BRASS[2], Math.min(1, s * 1.15)) : mix(BRASS[1], BRASS[0], Math.min(1, -s * 1.1)));
  const norm = (a, b) => { const x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const inset = (P, b) => P.map((p, i) => { const m = norm(P[(i + P.length - 1) % P.length], p), n = norm(p, P[(i + 1) % P.length]), k = b / Math.max(0.3, 1 + m[0] * n[0] + m[1] * n[1]); return [p[0] - (m[0] + n[0]) * k, p[1] - (m[1] + n[1]) * k]; });
  const facets = (P, b) => { const Q = inset(P, b); return P.map((p, i) => { const j = (i + 1) % P.length, n = norm(p, P[j]), c = shade(-(n[0] * 0.5 + n[1] * 0.87)); return `<path d="M${pts([p, P[j], Q[j], Q[i]])}Z" fill="${c}" stroke="${c}" stroke-width=".2"/>`; }).join(""); };
  const RC = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], grow = (r, d) => RC(r.x - d, r.y - d, r.w + 2 * d, r.h + 2 * d);

  /* Vigor and Resolve; Grit's three colors: fill (white numbers read on it), up (loud), ic: the anvil's */
  const PAINT = { modern: { v: "#b63f36", r: "#436fba" }, classic: { v: "#b5302a", r: "#2f55c8" } };
  const GRIT = {
    G1: { name: "Green", fill: "#2b8143", up: "#7fe07a", ic: { dark: "#57b862", light: "#256d39", mid: "#4aa356", lo: "#22592c", hi: "#b4efae" } },
    G2: { name: "Sea green", fill: "#12806b", up: "#55e6c0", ic: { dark: "#33b899", light: "#0f6b59", mid: "#2fa388", lo: "#0f5546", hi: "#a5f2dc" } },
    G3: { name: "Teal", fill: "#0e7c90", up: "#4fdcf0", ic: { dark: "#2fb0c8", light: "#0c6677", mid: "#2b9db3", lo: "#0d505e", hi: "#a6ecf7" } }
  };
  const INK = "#ffffff", RIM = "#0a0806", TRACK = "#0f0d0b", NL = { empty: "#b18cf5", fill: "#2c0f5e", up: "#8322cc", full: "#d8c4ff" };
  const lenOf = str => [...String(str)].reduce((n, c) => n + (c === "/" ? 0.36 : 0.53), 0);

  /* f: metal; d: the dark line inside it; h1, h2: the bars; ic: a symbol; fs: the numbers; o, l: B's dark and thin lines; p: room round it all */
  const SIZE = {
    A: { sheet: { p: 0.8, f: 2.8, d: 1.2, h1: 18.4, h2: 18.4, ic: 17, cw: 21, fs: 14.5, b: 1.1 }, hud: { p: 0.6, f: 1.8, d: 0.8, h1: 13.5, h2: 13.5, ic: 12.4, cw: 15.4, fs: 11, b: 0.8 }, row: { p: 0.5, f: 1.3, d: 0.6, h1: 7, h2: 7, b: 0.6 }, token: { p: 1.6, f: 1.4, d: 0.6, h1: 10.6, h2: 9.6, b: 0.6 }, tokenN: { p: 1.6, f: 1.4, d: 0.6, h1: 13.6, h2: 13.6, fs: 16, b: 0.6 } },
    B: { sheet: { o: 1.3, l: 1, h1: 22, h2: 17, gap: 1.2, ic: 21, gut: 26, fs: 15.5 }, hud: { o: 0.9, l: 0.8, h1: 14.6, h2: 12.4, gap: 0.8, ic: 15, gut: 18, fs: 11.5 }, row: { o: 0.7, l: 0.6, h1: 7.8, h2: 6.6, gap: 0.6, ic: 9.6, gut: 12 }, token: { o: 1.5, l: 0, h1: 12.4, h2: 10.6, gap: -1.5, gut: 0 }, tokenN: { o: 1.5, l: 0, h1: 14.4, h2: 14.4, gap: -1.5, gut: 0, fs: 16.5 } },
    C: { sheet: { p: 0.8, f: 2.2, d: 1.1, m: 1.4, h1: 15.4, h2: 15.4, ic: 18, fs: 16.5, b: 0.9, sp: 5, end: 8 }, hud: { p: 0.6, f: 1.4, d: 0.7, m: 1, h1: 11.6, h2: 11.6, ic: 13, fs: 12, b: 0.6, sp: 2.6, end: 4 }, row: { p: 0.5, f: 1.3, d: 0.6, m: 1.1, h1: 7, h2: 7, b: 0.6 }, token: { p: 1.8, f: 1.1, d: 1, m: 0, h1: 12, h2: 10, b: 0 }, tokenN: { p: 1.8, f: 1.1, d: 1, m: 0, h1: 13.8, h2: 13.8, fs: 16, b: 0 } }
  };
  const full = (h, k) => ({ v: h.vm, r: h.rm, g: h.gm })[k], left = (h, k) => h[k], outOf = (h, k) => full(h, k) > 0 && !left(h, k);
  /* where Vigor ends: by the full values, neither under a third, neither under its own widest number */
  const share = (F, h, z, inside, only) => { const w = k => (inside ? z.fs * (lenOf(only ? `${full(h, k)}` : `${full(h, k)}/${full(h, k)}`) + (only ? 0.35 : 0.6)) : 0), q = clamp(h.vm / ((h.vm + h.rm) || 1), 1 / 3, 2 / 3) * F; return clamp(q, Math.min(w("v"), F / 2), Math.max(F - w("r"), F / 2)); };

  /** Where everything stands: the slots, the frame's shapes, the symbols' places, the numbers' places. */
  function layout(opt, size, W, h) {
    const z = SIZE[opt][size], only = size === "tokenN", inside = !!z.fs && !(opt === "C" && z.ic), L = { z, sym: {}, num: {}, only };
    if (opt === "B") {
      const e = z.o + z.l, g = z.gut, F = W - 2 * g - 2 * e - 2 * e - 2 * Math.max(z.gap, z.gap < 0 ? z.gap / 2 : 0), wv = share(F, h, z, inside, only), y2 = e + z.h1 + 2 * e + z.gap;
      L.v = { x: g + e, y: e, w: wv, h: z.h1 }; const rx = L.v.x + wv + 2 * e + (z.gap < 0 ? z.gap : 2 * z.gap); L.r = { x: rx, y: e, w: W - g - e - rx, h: z.h1 }; L.g = { x: g + e, y: y2, w: W - g - 2 * e, h: z.h2 }; L.H = y2 + z.h2 + e;
      if (z.ic) for (const [k, x] of [["v", z.ic / 2], ["r", W - z.ic / 2], ["g", z.ic / 2]]) L.sym[k] = { x, y: L[k].y + L[k].h / 2, s: z.ic };
      if (z.fs) for (const k of ["v", "r", "g"]) L.num[k] = { x: L[k].x + L[k].w / 2, a: "middle" };
      return L;
    }
    const { p, f, d } = z, y1 = p + f + d;
    if (opt === "A") {
      const cw = z.cw ?? 0, dv = z.cw ? f * 0.6 : 0, lead = z.cw ? cw + 2 * d + dv : 0, F = W - 2 * p - 3 * f - 4 * d - 2 * lead, wv = share(F, h, z, inside, only), y2 = y1 + z.h1 + 2 * d + f;
      L.v = { x: p + f + d + lead, y: y1, w: wv, h: z.h1 }; const c2 = L.v.x + wv + d + f + d; L.r = { x: c2 + lead, y: y1, w: W - p - f - d - c2 - lead, h: z.h1 }; L.g = { x: L.v.x, y: y2, w: W - p - f - d - L.v.x, h: z.h2 }; L.H = y2 + z.h2 + d + f + p;
      if (cw) for (const [k, x] of [["v", p + f + d], ["r", c2], ["g", p + f + d]]) { L.sym[k] = { x: x + cw / 2, y: L[k].y + L[k].h / 2, s: z.ic }; (L.cells ??= []).push({ x, y: L[k].y, w: cw, h: L[k].h }); }
      L.rim = RC(p, p, W - 2 * p, L.H - 2 * p);
      if (z.fs) for (const k of ["v", "r", "g"]) L.num[k] = only ? { x: L[k].x + L[k].w / 2, a: "middle" } : { x: L[k].x + L[k].w - z.fs * 0.35, a: "end" };
      return L;
    }
    const tw = k => z.fs * lenOf(`${full(h, k)}/${full(h, k)}`), out = !!z.ic, gl = out ? z.ic + z.sp + Math.max(tw("v"), tw("g")) + z.end : 0, gr = out ? z.ic + z.sp + tw("r") + z.end : 0, mid = z.m || 1.2, y2 = y1 + z.h1 + (z.m ? 2 * d + z.m : 1.2);
    const x0 = gl + p, x1 = W - gr - p, vr = z.m ? 2 * d + z.m : 1.2, F = x1 - x0 - 2 * f - 2 * d - vr, wv = share(F, h, z, inside, only);
    L.v = { x: x0 + f + d, y: y1, w: wv, h: z.h1 }; const rx = L.v.x + wv + vr; L.r = { x: rx, y: y1, w: x1 - f - d - rx, h: z.h1 }; L.g = { x: L.v.x, y: y2, w: W - p - f - d - L.v.x, h: z.h2 }; L.H = y2 + z.h2 + d + f + p; L.mid = mid;
    const ys = y2 - d - (z.m ? z.m : 0) - (out ? 0 : 0);
    L.rim = out ? [[x0, p], [x1, p], [x1, ys], [W - p, ys], [W - p, L.H - p], [x0, L.H - p]] : RC(x0, p, x1 - x0, L.H - 2 * p);
    if (out) { for (const [k, x] of [["v", z.ic / 2], ["r", W - z.ic / 2], ["g", z.ic / 2]]) L.sym[k] = { x, y: L[k].y + L[k].h / 2, s: z.ic }; L.num = { v: { x: z.ic + z.sp, a: "start" }, g: { x: z.ic + z.sp, a: "start" }, r: { x: W - z.ic - z.sp, a: "end" } }; L.off = true; }
    else if (z.fs) for (const k of ["v", "r", "g"]) L.num[k] = { x: L[k].x + L[k].w / 2, a: "middle" };
    return L;
  }

  let uid = 0;
  /** opt: A, B, C; size: sheet, hud, row, token, tokenN (its numbers: what is left); o: { classic, light, grit: G1 to G3 }. */
  function draw(opt, size, W, h, o = {}) {
    const L = layout(opt, size, W, h), z = L.z, C = !!o.classic, map = size.startsWith("token"), id = `h6${++uid}`, G = GRIT[o.grit ?? "G2"], P = PAINT[C ? "classic" : "modern"], loud = outOf(h, "v") || outOf(h, "r"), on = !!z.fs && !L.off, bright = loud && !on;
    const fillOf = { v: P.v, r: P.r, g: bright ? G.up : G.fill }, part = k => (full(h, k) ? clamp(left(h, k) / full(h, k), 0, 1) : 0);
    const box = (r, fill, more = "") => `<rect x="${n2(r.x)}" y="${n2(r.y)}" width="${n2(Math.max(0, r.w))}" height="${n2(r.h)}" fill="${fill}"${more}/>`, path = (Q, fill, more = "") => `<path d="M${pts(Q)}Z" fill="${fill}"${more}/>`;
    const plate = o.light ? ["#cfb988", "#8a6c3a"] : ["#42341f", "#8d7650"], track = map && opt === "B" ? "#29231d" : TRACK;
    let s = "";
    // ---- the frame
    if (opt === "B") {
      if (map) s += path(grow({ x: L.v.x, y: L.v.y, w: L.g.w, h: L.H - 2 * L.v.y }, z.o), RIM);
      else for (const k of ["v", "r", "g"]) { const Q = grow(L[k], z.o + z.l); s += C ? facets(Q, z.l + 0.2) : path(Q, o.light ? "#8a6c3a" : "#8d7650"); s += path(grow(L[k], z.o), RIM); }
    } else if (map && opt === "C") s += path(inset(L.rim, -0.9), RIM) + path(L.rim, "#e6d9bd") + path(inset(L.rim, z.f), RIM);
    else {
      s += path(inset(L.rim, map ? -1.2 : -0.6), RIM) + (C ? facets(L.rim, z.b) + path(inset(L.rim, z.b), rgb(BRASS[1])) : path(L.rim, plate[0]) + `<path d="M${pts(inset(L.rim, 0.5))}Z" fill="none" stroke="${plate[1]}" stroke-width="${map ? 0.8 : 1}"/>`);
      for (const c of [...(L.cells ?? []), L.v, L.r, L.g]) s += path(grow(c, z.d), RIM);
    }
    for (const c of L.cells ?? []) s += box(c, TRACK);
    // ---- the fills, one paint for the three
    for (const k of ["v", "r", "g"]) {
      const r = L[k], w = part(k) * r.w; s += box(r, track, ` class="s6" data-k="${k}"`);
      if (!w) continue;
      const f = { ...r, w }; s += box(f, fillOf[k], ` class="f6" data-k="${k}"`);
      if (k === "g" && loud && on) s += box({ ...f, h: r.h * 0.2 }, G.up) + box({ ...f, y: r.y + r.h * 0.82, h: r.h * 0.18 }, G.up);   // loud under a number: two bright edges, the middle stays dark enough for white
      if (C) s += box(f, `url(#${id}l)`);
      if (r.w - w > 0.05) {   // the pale line at a fill's end; where a number stands on it, its top and foot only
        const e = { ...r, x: r.x + w, w: Math.min(map ? 1.3 : 1.2, r.w - w) }, N = on ? L.num[k] : null, tw = N ? z.fs * lenOf(L.only ? left(h, k) : `${left(h, k)}/${full(h, k)}`) + 3 : 0, x0 = N ? (N.a === "end" ? N.x - tw + 1.5 : N.x - tw / 2) : 0;
        s += N && e.x + e.w > x0 && e.x < x0 + tw ? box({ ...e, h: r.h * 0.16 }, "#fff8ea") + box({ ...e, y: r.y + r.h * 0.84, h: r.h * 0.16 }, "#fff8ea") : box(e, "#fff8ea");
      }
    }
    // ---- Nonlethal: stripes from the right, a line round Grit once they fill it
    const nl = Math.max(0, h.nl || 0); let defs = "";
    if (nl && h.gm) {
      const g = L.g, end = g.x + g.w, all = nl >= h.gm, x = end - (all ? g.w : Math.min(g.w * nl / h.gm, g.w - 2.4)), cut = clamp(g.x + g.w * part("g"), x, end), np = map ? 4.4 : z.h2 > 14 ? 6.4 : z.h2 > 10 ? 5 : 3.8;
      // a stripe is light violet on the empty line; with a dark edge on quiet Grit; wide and deep violet on bright Grit, so that it stays violet at a token's size
      const pat = (n, list) => `<pattern id="${id}${n}" width="${np}" height="${np}" patternUnits="userSpaceOnUse" patternTransform="translate(${n2(end)} ${n2(g.y)}) rotate(40)">${list.map(([x, w, c]) => `<rect x="${n2(np * x)}" fill="${c}" width="${n2(np * w)}" height="${np}"/>`).join("")}</pattern>`;
      defs += pat("a", bright ? [[0, 0.7, NL.up]] : [[0, 0.54, NL.empty], [0.54, 0.2, NL.fill]]) + pat("b", [[0, 0.42, NL.empty]]);
      if (cut > x) s += box({ ...g, x, w: cut - x }, `url(#${id}a)`); if (end > cut) s += box({ ...g, x: cut, w: end - cut }, `url(#${id}b)`);
      const nr = map ? 1.6 : z.h2 > 14 ? 2 : 1.5;
      s += all ? `<path d="M${pts(grow(g, -nr * 0.35))}Z" fill="none" stroke="${NL.full}" stroke-width="${nr}"/>` : box({ ...g, x: x - 0.4, w: 1.2 }, cut > x + 0.1 ? "#d8c4ff" : NL.empty);
    }
    // ---- a bar at 0 is broken through, clear of its number
    for (const k of ["v", "r"]) if (outOf(h, k)) {
      const r = L[k], N = L.off ? null : L.num[k], tw = N ? z.fs * (lenOf(L.only ? "0" : `0/${full(h, k)}`) + 0.25) : 0, a = 1.5, b = !N ? r.w - 1.5 : N.a === "end" ? r.w - tw - z.fs * 0.35 : r.w / 2 - tw / 2;
      const G0 = Math.max(1.7, r.h * 0.17), J0 = Math.max(1.8, r.h * 0.2), q = Math.min(1, (b - a) / (2 * (G0 + J0))), g = G0 * q, j = J0 * q, x = r.x + (a + b) / 2, up = -(r.y + 3), low = opt === "B" && !map ? z.o + z.l + 0.1 : 0.4, m = `${id}n${k}`;
      const zig = d => [[0, up], [0, 0], [j, r.h * 0.34], [-j * 0.8, r.h * 0.62], [j * 0.3, r.h], [j * 0.3, r.h + low]].map(([u, w]) => [x + u + d * g, r.y + w]), A = zig(-1), B = zig(1);
      s = `<mask id="${m}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="4000" height="300"><rect x="-50" y="-50" width="4000" height="300" fill="white"/><path d="M${pts([...A, ...B.slice().reverse()])}Z" fill="black"/></mask><g mask="url(#${m})">${s}</g><path d="M${pts(A.slice(1, -1))}M${pts(B.slice(1, -1))}" fill="none" stroke="${o.light && !map ? "#5a431a" : "#d9cbb0"}" stroke-width=".9"/>`;
    }
    // ---- the symbols, each in its own place; at 0 broken in two
    const art = globalThis.ART6, dark = opt === "A" || !o.light;   // A's cells are dark in both themes
    for (const [k, y] of Object.entries(L.sym)) {
      const src = C ? (k === "g" ? art.classic.g[o.grit ?? "G2"] : art.classic[k]) : k === "g" ? art[dark ? "dark" : "light"].g[o.grit ?? "G2"] : art[dark ? "dark" : "light"][k], gone = outOf(h, k), sz = gone ? y.s * 0.88 : y.s, pic = `<image href="${src}" x="${n2(y.x - sz / 2)}" y="${n2(y.y - sz / 2)}" width="${n2(sz)}" height="${n2(sz)}"/>`;
      if (!gone) { s += `<g class="y6" data-k="${k}">${pic}</g>`; continue; }
      const r = sz / 2, Z = [[0.1, -1.6], [0.06, -0.5], [-0.24, -0.1], [0.2, 0.16], [-0.12, 0.6], [-0.1, 1.6]].map(([a, b]) => [y.x + a * r, y.y + b * r]);
      const half = (n, d) => `<clipPath id="${id}b${k}${n}"><path d="M${pts(Z)}L${n2(y.x + d * 2 * r)} ${n2(y.y + 1.6 * r)}L${n2(y.x + d * 2 * r)} ${n2(y.y - 1.6 * r)}Z"/></clipPath><g transform="translate(${n2(d * r * 0.13)} 0) rotate(${d * 6} ${n2(y.x)} ${n2(y.y + r * 0.7)})"><g clip-path="url(#${id}b${k}${n})">${pic}</g></g>`;
      s += `<g class="y6" data-k="${k}">${half("a", -1)}${half("b", 1)}</g>`;
    }
    // ---- the numbers: one face, weight, size, ink and rim
    for (const [k, N] of Object.entries(L.num)) {
      const rim = L.off ? "" : ` stroke="${RIM}" stroke-width="${n2(z.fs * 0.2)}" stroke-linejoin="round" paint-order="stroke"`;
      s += `<text class="n6" data-k="${k}" x="${n2(N.x)}" y="${n2(L[k].y + L[k].h / 2 + z.fs * 0.328)}" font-size="${z.fs}" text-anchor="${N.a}" fill="${L.off ? (o.light ? "#24190f" : "#f4ecdc") : INK}"${rim}>${left(h, k)}${L.only ? "" : `/${full(h, k)}`}</text>`;
    }
    const stop = (a, b, c, op) => `<stop offset="${a}" stop-color="${c}" stop-opacity="${op}"/><stop offset="${b}" stop-color="${c}" stop-opacity="${op}"/>`;
    if (C) defs += `<linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1">${stop(0, 0.12, "rgb(255,240,228)", 0.5)}${stop(0.12, 0.5, "white", 0.04)}${stop(0.5, 1, "black", 0.1)}</linearGradient>`;
    const H = Math.ceil(L.H - 0.05);
    return { W: n2(W), H, L, svg: `<svg class="h6" width="${n2(W)}" height="${H}" viewBox="0 0 ${n2(W)} ${H}" aria-hidden="true" style="display:block;overflow:visible;font-family:'Source Sans 3',sans-serif;font-weight:700;font-variant-numeric:tabular-nums"><defs>${defs}</defs>${s}</svg>` };
  }
  /** Over a token: the picture 104 wide on 100, Guard's light blue line over it. at: its top, as a share of the token (B stands inside the square). */
  function token(opt, h, o = {}) {
    const d = draw(opt, o.nums ? "tokenN" : "token", 104, h, o), v = d.L.v, g = d.L.g, y = -5.6, w = g.w * clamp((h.guard || 0) / 40, 0, 1);
    if (h.guard) d.svg = d.svg.replace("</defs>", `</defs><rect x="${n2(v.x - 1.4)}" y="${y - 1.2}" width="${n2(g.w + 2.8)}" height="6.6" fill="#0a0806"/><rect x="${n2(v.x)}" y="${y}" width="${n2(g.w)}" height="4.2" fill="#1b2a38"/><rect x="${n2(v.x)}" y="${y}" width="${n2(Math.max(3, w))}" height="4.2" fill="#74bee8"/>`);
    d.at = opt === "B" ? 100.5 - d.L.H : o.nums ? 106 - d.L.H : 109 - d.L.H;
    return d;
  }
  return { draw, token, layout, GRIT, PAINT, NL, TRACK, INK, SIZE };
})();
