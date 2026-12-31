// Health as three boxes that only count down: Vigor | Grit | Resolve. Every fill is computed from two totals: dv (Vigor damage), dr (Resolve damage).
// One layout: Vigor and Resolve side by side, Grit wide under them; every bar empties from right to left. Five ways to build it (D1 to D5), the same slots in all.
// One drawing serves both looks: Classic is cast metal and glass, Modern flat plates and lines.
const HS = (() => {
  const n2 = n => Math.round(n * 100) / 100, pts = p => p.map(a => `${n2(a[0])} ${n2(a[1])}`).join("L"), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  /* ---- the rule ---- */
  const mk = (c, dv = 0, dr = 0, g = 0) => ({ v: c.v, s: c.s, r: c.r, T: c.v + c.s + c.r, dv, dr, g });
  function left(h) {   // own box, then Grit, then the other box
    const over = (d, own) => Math.max(0, d - own), L = {};
    const gv = over(h.dv, h.v), gr = over(h.dr, h.r);   // what each type takes past its own box
    L.s = clamp(h.s - gv - gr, 0, h.s);
    L.v = clamp(h.v - h.dv - Math.max(0, gr - h.s), 0, h.v); L.r = clamp(h.r - h.dr - Math.max(0, gv - h.s), 0, h.r);
    L.all = Math.max(0, h.T - h.dv - h.dr); if (!L.all) L.v = L.s = L.r = 0; L.down = !L.all; L.bl = L.v <= 0; L.st = L.r <= 0; return L;
  }
  const hit = (h, k, n) => { const g = Math.min(h.g, n); n = Math.min(n - g, h.T - h.dv - h.dr); return { ...h, g: h.g - g, [k]: h[k] + n }; };
  const heal = (h, k, n) => ({ ...h, [k]: Math.max(0, h[k] - n) });   // a type's damage walks back: the other box, then Grit, then its own
  /* ---- metal: a flat polygon with chiselled edges, lit from the upper left (Classic); a flat plate with a line (Modern) ---- */
  const PAL = { brz: [[80, 58, 18], [143, 109, 42], [228, 194, 110]], irn: [[38, 36, 34], [78, 75, 71], [158, 153, 145]], stl: [[70, 68, 64], [128, 125, 118], [226, 223, 214]] }, mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t)), rgb = c => `rgb(${c})`;
  const shade = (s, m) => rgb(s > 0 ? mix(m[1], m[2], Math.min(1, s * 1.15)) : mix(m[1], m[0], Math.min(1, -s * 1.1)));
  const norm = (a, b) => { const x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const inset = (P, b) => P.map((p, i) => { const n1 = norm(P[(i + P.length - 1) % P.length], p), n2 = norm(p, P[(i + 1) % P.length]), k = b / Math.max(.3, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] - (n1[0] + n2[0]) * k, p[1] - (n1[1] + n2[1]) * k]; });
  const facets = (P, b, m, inv) => { const Q = inset(P, b); return P.map((p, i) => { const j = (i + 1) % P.length, n = norm(p, P[j]), s = -(n[0] * .5 + n[1] * .87) * (inv ? -1 : 1), c = shade(s, m); return `<path d="M${pts([p, P[j], Q[j], Q[i]])}Z" fill="${c}" stroke="${c}" stroke-width=".25"/>`; }).join(""); };
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const cham = (x, y, w, h, c) => [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]];
  let uid = 0;
  function pen(look, map, z) {   // z: the size's own numbers; map: drawn over a token
    const C = look === "classic", o = {};
    o.case = P => map ? `<path class="hs-case" d="M${pts(P)}Z"/>` : "";
    o.metal = (P, b, m = "brz") => C ? `<path class="hs-ink" d="M${pts(P)}Z"/>${facets(P, b, PAL[m])}<path d="M${pts(inset(P, b))}Z" fill="${rgb(PAL[m][1])}"/>` : `<path class="hs-plate p-${m}" d="M${pts(P)}Z"/>`;
    o.solid = (P, b, m = "brz") => C ? o.metal(P, b, m) : `<path class="hs-solid p-${m}" d="M${pts(P)}Z"/>`;
    o.hole = (P, b, m = "brz") => C ? `${facets(P, b, PAL[m], true)}<path class="hs-track" d="M${pts(inset(P, b))}Z"/>` : `<path class="hs-track ln h-${m}" d="M${pts(P)}Z"/>`;
    o.rivet = (x, y, r) => C ? `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r + .5)}" fill="#2a1b06"/><circle cx="${n2(x - r * .15)}" cy="${n2(y - r * .15)}" r="${n2(r)}" fill="#e6c67a"/>` : "";
    // a fill, anchored at its left end; the pale line stands on the empty side of its edge. data-*: read by the checks
    o.fill = (k, r, q, tex) => { const w = q * r.w, e = Math.min(z.e_, r.w - w), id = `hf${++uid}`; if (w <= 0) return "";
      const skin = k !== "s" ? (C ? `<rect x="${n2(r.x)}" y="${n2(r.y)}" width="${n2(w)}" height="${n2(r.h)}" fill="url(#hsLiq)"/>` : "") : `<clipPath id="${id}"><rect x="${n2(r.x)}" y="${n2(r.y)}" width="${n2(w)}" height="${n2(r.h)}"/></clipPath><g clip-path="url(#${id})">${tex}</g>`;
      return `<rect class="hs-fill f-${k}" data-k="${k}" data-len="${w}" data-full="${r.w}" x="${n2(r.x)}" y="${n2(r.y)}" width="${n2(w)}" height="${n2(r.h)}"/>${skin}` + (e > .01 ? `<rect class="hs-edge" x="${n2(r.x + w)}" y="${n2(r.y)}" width="${n2(e)}" height="${n2(r.h)}"/>` : ""); };
    o.ghostX = (x, y, w, h) => w > .05 ? `<rect class="hs-ghost" x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}"/>` : "";
    // words over a fill: one ink on the fill, one on the empty part, as the HUD writes its bars
    o.text = (str, x, y, fs, anchor, r, k) => { const id = `ht${++uid}`, t = c => `<text class="hs-t ${c}" x="${n2(x)}" y="${n2(y)}" font-size="${fs}" text-anchor="${anchor}">${str}</text>`; return `${t("off")}<clipPath id="${id}"><rect x="${n2(r[0])}" y="${n2(r[1])}" width="${n2(Math.max(0, r[2]))}" height="${n2(Math.max(0, r[3]))}"/></clipPath><g clip-path="url(#${id})">${t(`on on-${k}`)}</g>`; };
    // the heart, the brain, the anvil; at 0 the first two are broken in two
    o.sym = (k, x, y, s, broken) => {
      const im = `${map ? `<use href="#hsO-${k}" class="hs-symo" x="${n2(x - s / 2)}" y="${n2(y - s / 2)}" width="${s}" height="${s}"/>` : ""}<image href="${ART[look][k]}" x="${n2(x - s / 2)}" y="${n2(y - s / 2)}" width="${s}" height="${s}"/>`;
      if (!broken) return `<g class="hs-sym">${im}</g>`;
      const id = `hb${++uid}`, r = s / 2, Z = [[.1, -1.6], [.06, -.5], [-.24, -.1], [.2, .16], [-.12, .6], [-.1, 1.6]].map(([a, b]) => [x + a * r, y + b * r]);
      const half = (n, d) => `<clipPath id="${id}${n}"><path d="M${pts(Z)}L${n2(x + d * 2 * r)} ${n2(y + 1.6 * r)}L${n2(x + d * 2 * r)} ${n2(y - 1.6 * r)}Z"/></clipPath><g transform="translate(${n2(d * r * .16)} ${n2(r * .06)}) rotate(${d * 7} ${n2(x)} ${n2(y + r * .7)})"><g clip-path="url(#${id}${n})">${im}</g></g>`;
      return `<g class="hs-sym broken">${half("a", -1)}${half("b", 1)}</g>`;
    };
    // a bar broken through: a jagged gap you can see the ground in, at x
    o.snap = (inner, x, y, h, on, reach = 3, low = reach) => {
      if (!on) return inner;
      const id = `hn${++uid}`, g = Math.max(1.7, h * .17), j = Math.max(1.8, h * .2), zig = s => [[0, -reach], [0, 0], [j, h * .34], [-j * .8, h * .62], [j * .3, h], [j * .3, h + low]].map(([a, b]) => [x + a + s * g, y + b]), A = zig(-1), B = zig(1);
      return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="1000" height="300"><rect x="-50" y="-50" width="1000" height="300" fill="#fff"/><path d="M${pts([...A, ...B.slice().reverse()])}Z" fill="#000"/></mask><g class="hs-snap" mask="url(#${id})">${inner}</g><path class="hs-shard" d="M${pts(A.slice(1, -1))}M${pts(B.slice(1, -1))}"/>`;
    };
    // the game's bar cap (icons/classic/part/cap-hud): a tall flange, then the sleeve that holds the glass; d: 1 sleeve to the right, -1 to the left
    o.cap = (x, y, w, h, d) => { const f = w * .62, k = h * .13, X = a => x + d * a; let P = [[X(0), y], [X(f), y], [X(f), y + k], [X(w), y + k], [X(w), y + h - k], [X(f), y + h - k], [X(f), y + h], [X(0), y + h]]; if (d < 0) P = P.reverse(); return o.metal(P, Math.min(1.5, w * .2)) + (C && h > 10 ? `<path d="M${n2(X(f * .52))} ${n2(y + k)}V${n2(y + h - k)}" stroke="#2a1b06" stroke-width=".9"/>` : ""); };
    o.tube = (x, y, w, h) => `<rect class="hs-tube" x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${C ? 1 : 1.5}"/>`;
    o.C = C; o.map = map; return o;
  }
  const ART = { modern: {}, classic: {} };
  const G = (h, gh) => { const L = left(h), g = gh ? left({ ...h, dv: gh.dv, dr: gh.dr }) : L; return [L, g]; };
  const grow = (r, d, e = d) => box(r.x - d, r.y - e, r.w + 2 * d, r.h + 2 * e);
  /* ---- the slots, the same in every style. a: where a fill starts after its symbol, m: from Vigor's end to Resolve's start, e: after the end, t: above line 1, g: between the lines, b: below line 2.
     Vigor and Resolve share line 1 by their maximums, so 1 Health is as long in both; neither goes under a third of the line. At 50 px they share it evenly ---- */
  function slots(z, W, h, slim) {
    const F = W - z.a - z.m - z.e, q = z.even ? .5 : clamp(h.v / (h.v + h.r), 1 / 3, 2 / 3), y2 = z.t + z.h1 + z.g, hs = slim && z.slim ? z.slim : z.h2;
    return { v: { x: z.a, y: z.t, w: F * q, h: z.h1 }, r: { x: z.a + F * q + z.m, y: z.t, w: F * (1 - q), h: z.h1 }, s: { x: z.a, y: y2, w: W - z.a - z.e, h: hs }, xe: W - z.e, W, H: y2 + hs + z.b };
  }
  /* ---- Grit's skin, fixed to the slot and cut by the fill ---- */
  const line = (d, c) => `<path class="${c}" d="${d}"/>`;
  const SKIN = {
    silver: (p, r) => p.C ? `<rect x="${n2(r.x)}" y="${n2(r.y)}" width="${n2(r.w)}" height="${n2(r.h)}" fill="url(#hsSilver)"/>` : `<rect class="hs-lo" x="${n2(r.x)}" y="${n2(r.y + r.h * .62)}" width="${n2(r.w)}" height="${n2(r.h * .38)}"/>`,
    stone: (p, r, z) => { const n = Math.max(6, Math.round(r.w / (z.block ?? 14))), u = r.w / n; let s = p.C ? `<rect x="${n2(r.x)}" y="${n2(r.y)}" width="${n2(r.w)}" height="${n2(r.h)}" fill="url(#hsStone)"/>` : "", j = "", hi = "", c = "";
      for (let i = 1; i < n; i++) { const x = r.x + u * i + (i % 3 - 1) * u * .12; j += `M${n2(x)} ${n2(r.y)}l${n2((i % 2 ? .5 : -.5))} ${n2(r.h)}`; hi += `M${n2(x + .9)} ${n2(r.y)}l${n2((i % 2 ? .5 : -.5))} ${n2(r.h)}`; if (z.chips && i % 2) c += `M${n2(x - 2.4)} ${n2(r.y + r.h)}l2 ${n2(-r.h * .2)}l1.8 ${n2(r.h * .2)}`; }
      return s + (p.C ? line(hi, "hs-jhi") : "") + line(j, "hs-joint") + (c && p.C ? line(c, "hs-chip") : ""); },
    iron: (p, r) => { const a = r.h * .22, y0 = r.y + a, y1 = r.y + r.h - a, X = `M${n2(r.x)} `, W = `h${n2(r.w)}`;   // a rolled beam: two flanges and the web between them
      return p.C ? `<rect x="${n2(r.x)}" y="${n2(r.y)}" width="${n2(r.w)}" height="${n2(r.h)}" fill="url(#hsIron)"/>` + line(`${X}${n2(y0)}${W}`, "hs-joint") + line(`${X}${n2(y1)}${W}`, "hs-jhi") : `<rect class="hs-lo" x="${n2(r.x)}" y="${n2(r.y)}" width="${n2(r.w)}" height="${n2(a * .8)}"/><rect class="hs-lo" x="${n2(r.x)}" y="${n2(r.y + r.h - a * .8)}" width="${n2(r.w)}" height="${n2(a * .8)}"/>`; },
    steel: (p, r) => `<rect class="hs-lo" x="${n2(r.x)}" y="${n2(r.y + r.h * .5)}" width="${n2(r.w)}" height="${n2(r.h * .5)}"/>` + (p.C ? `<rect x="${n2(r.x)}" y="${n2(r.y)}" width="${n2(r.w)}" height="${n2(Math.max(.8, r.h * .14))}" fill="#fff" opacity=".7"/>` : ""),
    bone: (p, r, z) => p.C ? `<rect x="${n2(r.x)}" y="${n2(r.y)}" width="${n2(r.w)}" height="${n2(r.h)}" fill="url(#hsBone)"/>` : ""
  };
  /* ---- the five builds: back is drawn under the slots, front over the fills (never over a slot) ---- */
  const mirL = (l, P) => P.map(q => [l.W - q[0], q[1]]).reverse();
  const B = {
    // D1: one forged frame, two windows over one, a brass boss where Resolve begins, the base a step wider and heavier
    d1: { mat: "silver", back(p, z, l) {
      const f = z.f, x0 = l.v.x - f, x1 = l.xe + f, yt = l.v.y - f, ym = l.s.y - f * .9, yb = l.s.y + l.s.h + f * 1.15, c = z.c, st = z.st, out = [[x0 + c, yt], [x1 - c, yt], [x1, yt + c], [x1, ym - st], [x1 + st, ym], [x1 + st, yb - c], [x1 + st - c, yb], [x0 - st + c, yb], [x0 - st, yb - c], [x0 - st, ym], [x0, ym - st], [x0, yt + c]];
      const bx = (l.v.x + l.v.w + l.r.x) / 2, bw = z.m * .36, boss = cham(bx - bw, yt - f * .5, bw * 2, l.v.h + 2 * f + f * .5, c * .8);
      let s = p.case(out) + (z.boss ? p.case(boss) : "") + p.metal(out, z.b1); if (z.boss) s += p.metal(boss, z.b1);
      if (z.rivets && p.C) for (const x of [x0 - st + c + 1, x1 + st - c - 1]) s += p.rivet(x, l.s.y + l.s.h + f * .55, z.rivets);
      return s + ["v", "r", "s"].map(k => p.hole(grow(l[k], z.hb), z.hb)).join(""); } },
    // D2: the game's own capped bars as one set: the outer caps are cast in one piece for both lines; Grit is a course of stone
    d2: { mat: "stone", back(p, z, l) { return ["v", "r", "s"].map(k => p.case(grow(l[k], 1)) + p.tube(l[k].x - 1, l[k].y - 1, l[k].w + 2, l[k].h + 2)).join(""); },
      front(p, z, l) {
        const w = z.cap, y0 = l.v.y - z.k, y1 = l.s.y + l.s.h + z.k, xe = l.xe, ve = l.v.x + l.v.w, my = l.v.y + l.v.h + z.k;
        if (!p.C) { const lw = z.br, br = (x, d, a, b) => `<path class="hs-br" stroke-width="${lw}" d="M${n2(x - d * w * .9)} ${n2(a)}H${n2(x)}V${n2(b)}H${n2(x - d * w * .9)}"/>`, o = lw * .5 + .4; return br(xe + o, 1, y0, y1) + br(l.v.x - o, -1, y0, y1) + br(ve + o, 1, y0, my) + br(l.r.x - o, -1, y0, my); }
        const post = (x, d) => { const X = a => x + d * a, n = (l.v.y + l.v.h + l.s.y) / 2, i = (l.s.y - l.v.y - l.v.h) * .5, P = [[X(0), l.v.y - z.k * .4], [X(w * .38), l.v.y - z.k * .4], [X(w * .38), y0], [X(w), y0], [X(w), y1], [X(w * .38), y1], [X(w * .38), y1 - z.k * .6], [X(0), y1 - z.k * .6], [X(0), n + i], [X(w * .3), n], [X(0), n - i]]; return p.metal(d > 0 ? P : P.reverse(), z.b2); };
        return post(l.v.x, -1) + post(xe, 1) + p.metal(box(ve, y0 + z.k * .3, z.m * .22, l.v.h + z.k * 1.4), z.b2) + p.metal(box(l.r.x - z.m * .22, y0, z.m * .22, l.v.h + z.k * 2), z.b2); } },
    // D3: a plain iron beam carries the two bars on three brackets; Grit is the metal in the beam
    d3: { mat: "iron", z: { sheet: { g: 13, bf: 5, t: 3 }, hud: { g: 6.2, bf: 2.4, t: 1.6, b: 2.6 }, row: { g: 5.4, bf: 2 }, t100: { g: 5.4, bf: 2, t: 1.6 }, t50: { g: 3.6, bf: 1.4, t: 1.4 } }, back(p, z, l) {
      const f = z.f, bf = z.bf, x0 = l.s.x - f * 1.3, x1 = l.xe + f * 1.3, y0 = l.s.y - bf, y1 = l.s.y + l.s.h + bf, n = z.c * .7, beam = [[x0, y0], [x1, y0], [x1, y1 - n], [x1 - n, y1], [x0 + n, y1], [x0, y1 - n]], top = l.v.y + l.v.h, t = z.hb, mx = (l.v.x + l.v.w + l.r.x) / 2, sw = z.m * .42;
      const seat = (a, b, spread, up = .5) => [[a, top - l.v.h * up], [b, top - l.v.h * up], [b, top + t], [b + spread[1], y0 + .5], [a - spread[0], y0 + .5], [a, top + t]], q = z.m * .3, S3 = [seat(l.v.x - f, l.v.x + .5, [0, q]), seat(mx - sw, mx + sw, [q, q], p.C ? .5 : .06), seat(l.xe - .5, l.xe + f, [q, 0])];
      return ["v", "r"].map(k => p.case(grow(l[k], t + .3))).join("") + p.case(beam) + S3.map(P => p.case(P) + p.solid(P, z.b2, "brz")).join("") + p.metal(beam, z.b1, "irn") + ["v", "r"].map(k => p.C ? p.hole(grow(l[k], t), t, "irn") : `<path class="hs-track ln" d="M${pts(grow(l[k], t))}Z"/>`).join("") + p.hole(grow(l.s, z.hb), z.hb, "irn") + (z.rivets && p.C ? [x0 + f * .6, x1 - f * .6].map(x => p.rivet(x, (y0 + y1) / 2, z.rivets)).join("") : ""); } },
    // D4: two bare bars and a ground steel edge under them; it stays dim until one of them is at 0, then it shines and a cracked bracket ties it to that bar
    d4: { mat: "steel", slim: true, z: { hud: { g: 4.2, t: 1.8, b: 1 } }, back(p, z, l, L) {
      const x1 = l.xe, y = l.s.y, h = l.s.h, o = z.hb, tip = z.e * .85 + (z.slim ? 0 : 0), blade = [[l.s.x - o - 1, y - o], [x1 + o * .5, y - o], [x1 + tip + o, y + h * .35], [x1 + o * .5, y + h + o], [l.s.x - o - 1, y + h + o]];
      return ["v", "r"].map(k => p.case(grow(l[k], .8)) + `<path class="hs-track bare" d="M${pts(grow(l[k], .8))}Z"/>` + (p.C ? `<path class="hs-rail" d="M${n2(l[k].x - .8)} ${n2(l[k].y - .9)}h${n2(l[k].w + 1.6)}"/>` : "") + p.solid(box(l[k].x + l[k].w + .8, l[k].y - z.k * .5, z.tick, l[k].h + z.k), Math.min(.8, z.tick * .3))).join("") + p.case(blade) + p.metal(blade, z.b2, "stl") + p.hole(grow(l.s, .5), .5, "stl"); },
      front(p, z, l, L) { return ["v", "r"].map(k => { if (L[k] > 0 || !L.s) return ""; const r = l[k], y0 = r.y + r.h + 1.2, y1 = l.s.y - z.hb - .6, m = r.x + r.w / 2, c = (y1 - y0) * .5, g = Math.max(1.4, (y1 - y0) * .55), d = `M${n2(r.x)} ${n2(y0)}V${n2(y1 - c * .2)}H${n2(m - g * 1.5)}l${n2(g * .7)} ${n2(-c * 1.1)}M${n2(r.x + r.w)} ${n2(y0)}V${n2(y1 - c * .2)}H${n2(m + g * 1.5)}l${n2(-g * .7)} ${n2(c * .9)}`; return `${p.map ? `<path class="hs-brko" stroke-width="${z.br + 2}" d="${d}"/>` : ""}<path class="hs-brk" stroke-width="${z.br}" d="${d}"/>`; }).join(""); } },
    // D5: a brass rule, marked every 5 Health on both sides: Vigor and Resolve stand on it, Grit hangs from it
    d5: { mat: "bone", back(p, z, l) { return ["v", "r", "s"].map(k => p.case(grow(l[k], .8)) + `<path class="hs-track bare" d="M${pts(grow(l[k], .8))}Z"/>`).join(""); },
      front(p, z, l, L, h) {
        const y0 = l.v.y + l.v.h + .2, y1 = l.s.y - .2, x0 = l.v.x - z.f * .9, x1 = l.xe + z.e * .55, m = (y0 + y1) / 2, t = z.k * .8, R = [[x0, y0], [x1 - t, y0], [x1, y0 - t], [x1 + z.e * .4, y0 - t], [x1 + z.e * .4, y1 + t], [x1, y1 + t], [x1 - t, y1], [x0, y1]];
        let s = p.case(R) + p.solid(R, z.b2 * .8), a = "", b = ""; const u = y1 - y0;
        if (z.marks) { for (const k of ["v", "r"]) for (let i = 5; i < h[k]; i += 5) a += `M${n2(l[k].x + l[k].w * i / h[k])} ${n2(y0 + (p.C ? .3 : 0))}v${n2(u * .42)}`; for (let i = 5; i < h.s; i += 5) b += `M${n2(l.s.x + l.s.w * i / h.s)} ${n2(y1 - (p.C ? .3 : 0))}v${n2(-u * .42)}`; for (const k of ["v", "r"]) for (const e of [0, 1]) a += `M${n2(l[k].x + l[k].w * e)} ${n2(y0)}v${n2(u * .42)}`; }
        return s + (a ? `<path class="hs-mark" stroke-width="${z.marks}" d="${a}${b}"/>` : ""); } },
    // round 1's D, to compare: circled seals at the outer ends, now emptying from right to left
    old: { mat: "bone", seals: true, back(p, z, l) { return ["v", "r", "s"].map(k => p.case(grow(l[k], 1)) + `<path class="hs-track ln" d="M${pts(grow(l[k], 1))}Z"/>`).join(""); }, front(p, z, l) { return p.solid(box(l.v.x + l.v.w - .2, l.v.y - 2, 2.4, l.v.h + 4), .6); } }
  };
  /* ---- the sizes. ic: a symbol; h1, h2: the fills; f: rim, b1 b2: bevels, hb: a window's edge, c: corner, st: step, bf: the beam's rim, k: a cap's overhang, br: a bracket's line ---- */
  const Z = {
    t100: { ic: 14, a: 11.8, m: 12.5, e: 3.6, t: 2.4, h1: 8, g: 4, h2: 6.6, b: 2.2, slim: 4, f: 1.9, b1: .9, b2: .8, hb: .7, c: 1.6, st: .8, bf: 1.7, boss: 1, cap: 3.2, k: 1.3, br: 1.3, tick: 1.4, marks: .7, block: 9 },
    t50: { ic: 14, a: 11.2, m: 11.2, e: 2.6, t: 1.6, h1: 9.6, g: 2.8, h2: 8, b: 1.6, slim: 0, f: 1.7, b1: .8, b2: .8, hb: .6, c: 1.4, st: 0, bf: 1.4, boss: 0, cap: 2.4, k: .9, br: 1.6, tick: 1.6, marks: 0, block: 15, even: 1 },
    sheet: { ic: 25, a: 22, m: 27, e: 9, t: 5, h1: 17, g: 8, h2: 17, b: 5, slim: 8, f: 4, b1: 1.6, b2: 1.4, hb: 1.2, c: 4, st: 3, bf: 4, boss: 1, cap: 7, k: 2.6, br: 2, tick: 3, marks: 1.2, block: 46, chips: 1, rivets: 1.1, an: 13 },
    hud: { ic: 17, a: 15, m: 18, e: 6, t: 2.8, h1: 13, g: 5.2, h2: 13, b: 2.8, slim: 5, f: 2.4, b1: 1, b2: 1, hb: .8, c: 2.4, st: 1.4, bf: 2.2, boss: 1, cap: 4.6, k: 1.7, br: 1.5, tick: 2, marks: .9, block: 24, chips: 1, rivets: .7, an: 10 },
    row: { ic: 14, a: 12, m: 14, e: 5, t: 2.2, h1: 7.5, g: 4, h2: 6.5, b: 2.2, slim: 4, f: 1.9, b1: .8, b2: .8, hb: .7, c: 1.6, st: 1, bf: 1.7, boss: 1, cap: 3.6, k: 1.3, br: 1.3, tick: 1.6, marks: .8, block: 16 }
  };
  for (const k in Z) Z[k].e_ = { t100: 1, t50: 1.4, sheet: 1.5, hud: 1.2, row: 1 }[k];   // the pale line at a fill's edge
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="hsLiq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffece0" stop-opacity=".62"/><stop offset=".12" stop-color="#ffece0" stop-opacity=".62"/><stop offset=".12" stop-color="#fff" stop-opacity=".07"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset=".5" stop-color="#000" stop-opacity=".32"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>${[["Silver", ["#fff", .75, 0, .14], ["#fff", .18, .14, .46], ["#000", .1, .46, .8], ["#000", .34, .8, 1]], ["Stone", ["#fff", .4, 0, .12], ["#000", 0, .12, .78], ["#000", .28, .78, 1]], ["Iron", ["#fff", .5, 0, .1], ["#fff", .16, .1, .22], ["#000", .1, .22, .78], ["#fff", .1, .78, .88], ["#000", .3, .88, 1]], ["Bone", ["#fff", .5, 0, .2], ["#fff", 0, .2, .72], ["#5a3a10", .28, .72, 1]]].map(([n, ...S]) => `<linearGradient id="hs${n}" x1="0" y1="0" x2="0" y2="1">${S.map(([c, o, a, b]) => `<stop offset="${a}" stop-color="${c}" stop-opacity="${o}"/><stop offset="${b}" stop-color="${c}" stop-opacity="${o}"/>`).join("")}</linearGradient>`).join("")}
<symbol id="hsO-v" viewBox="0 0 24 24" overflow="visible"><path d="M12 21.5L3.6 12.2C1.2 9.2 2.2 4.2 6.6 3.6C9 3.3 11 4.8 12 7C13 4.8 15 3.3 17.4 3.6C21.8 4.2 22.8 9.2 20.4 12.2Z"/></symbol><symbol id="hsO-r" viewBox="0 0 24 24" overflow="visible"><path d="M12 3C9.8 2 6.6 2.6 5.6 5C3 5.4 1.8 8.2 3.1 10.3C1.4 12.4 2.2 15.6 4.8 16.3C5.4 18.9 8.4 19.8 10 18.6L11 22.5H13L14 18.6C15.6 19.8 18.6 18.9 19.2 16.3C21.8 15.6 22.6 12.4 20.9 10.3C22.2 8.2 21 5.4 18.4 5C17.4 2.6 14.2 2 12 3Z"/></symbol><symbol id="hsO-s" viewBox="0 0 24 24" overflow="visible"><path id="hsO-sp" d=""/></symbol></defs></svg>`;
  function draw(shape, size, look, h, W, gh, map) {
    const st = B[shape], z0 = { ...Z[size], ...st.z?.[size] }, z = st.seals ? { ...z0, m: 2, e: z0.a + 1 } : z0, p = pen(look, map, z), [L, g] = G(h, gh), l = slots(z, W, h, st.slim), under = st.slim && z.slim && z.an ? z.an + 1 : 0;
    if (st.seals) { l.s.x = 2; l.s.w = W - 4; }
    let s = st.back(p, z, l, L, h);
    for (const k of ["v", "r", "s"]) { const r = l[k], q = L[k] / h[k], qg = g[k] / h[k]; s += p.ghostX(r.x + q * r.w, r.y, (qg - q) * r.w, r.h) + p.fill(k, r, q, SKIN[st.mat](p, r, z)); }
    if (st.front) s += st.front(p, z, l, L, h);
    const word = { v: "Vigor", r: "Resolve", s: "Grit" }, fits = k => l[k].w > z.an * (word[k].length * .5 + 3.6);
    for (const k of ["v", "r"]) s = p.snap(s, l[k].x + l[k].w * (z.an && !fits(k) ? .22 : .5), l[k].y, l[k].h, L[k] <= 0, z.t + 3, z.hb * .5);
    const cy = k => l[k].y + l[k].h / 2, i2 = z.ic / 2; let t = "";
    if (st.seals) for (const [k, x] of [["v", i2], ["r", W - i2]]) t += `<circle class="hs-seal" cx="${n2(x)}" cy="${n2(cy(k))}" r="${n2(i2)}"/>` + p.sym(k, x, cy(k), z.ic * .7, L[k] <= 0);
    else t += p.sym("s", l.s.x - z.a + i2 - (size[0] === "t" ? .8 : 0), cy("s") + (under ? 1 : 0), z.ic * (z.sg ?? .96), false) + p.sym("v", l.v.x - z.a + i2 - (size[0] === "t" ? .8 : 0), cy("v"), z.ic, L.v <= 0) + p.sym("r", l.r.x - z.a + i2 - (size[0] === "t" ? .4 : 0), cy("r"), z.ic, L.r <= 0);
    if (z.an) for (const k of ["v", "r", "s"]) { const r = l[k], num = `${L[k]}/${h[k]}`, low = under && k === "s", y = low ? r.y + r.h + z.an + 1 : cy(k) + z.an * .35, c = [r.x, r.y, low ? 0 : r.w * L[k] / h[k], r.h]; if (fits(k)) t += p.text(word[k], r.x + z.an * .4, y, z.an, "start", c, k); t += p.text(num, r.x + r.w - z.an * .35, y, z.an, "end", c, k); }
    const loud = st.slim && (L.bl || L.st);
    return { H: l.H + under, svg: `<g class="m-${st.mat}${st.slim ? loud ? " loud" : " quiet" : ""}">${s}${t}</g>` };
  }
  function flat(shape, h, w, size, look, gh) { if (w < 90) return ""; const r = draw(shape, size, look, h, w, gh, false), H = Math.ceil(r.H); return `<svg class="hs" width="${n2(w)}" height="${H}" viewBox="0 0 ${n2(w)} ${H}" aria-hidden="true">${r.svg}</svg>`; }
  /* ---- on a token: a 100 x 100 drawing whose bottom edge the object sits on. Shown at 50 px it takes the simpler build ---- */
  function token(shape, h, look, gh, small) {
    const W = 104, r = draw(shape, small ? "t50" : "t100", look, h, W, gh, true), y = small ? 85.5 : 86, g = h.g > 0 ? `<rect class="hs-go" x="${small ? 17.8 : 15.8}" y="${small ? -7.2 : -5.6}" width="${n2(h.g / h.T * 80 + 2.4)}" height="${small ? 6.6 : 5.6}"/><rect class="hs-g" x="${small ? 19 : 17}" y="${small ? -5.9 : -4.4}" width="${n2(h.g / h.T * 80)}" height="${small ? 4 : 3.2}"/>` : "";
    return `<g class="hs onmap" transform="translate(-2 ${y})">${g}${r.svg}</g>`;
  }
  const RIB = { down: ["#1a1c20", "#8c94a3", "#e6e9f0"], both: ["#241322", "#c77ab8", "#f5d0eb"], bl: ["#280c0b", "#d64e44", "#ffada6"], st: ["#0c162b", "#5d8fe0", "#b5d2ff"] };
  const cv = typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : null;
  // the game's own ribbon (healthbar.mjs drawStateOverlay), at its place over the bar; no rim round the token: a pop-out's art breaks it
  function marks(L) {
    const k = L.down ? "down" : L.bl && L.st ? "both" : L.bl ? "bl" : L.st ? "st" : null; if (!k) return "";
    const word = { down: "Down", both: "Bloodied · Strained", bl: "Bloodied", st: "Strained" }[k], fs = k === "both" ? 7.2 : 8.8, y = 70, [bg, bd, ink] = RIB[k];
    cv.font = `800 ${fs * 4}px "Source Sans 3", sans-serif`; const w = Math.min(98, cv.measureText(word).width / 4 + .5 * word.length + 9), hh = fs * 1.25 + 3.4;
    return `<rect x="${n2(50 - w / 2)}" y="${n2(y - hh / 2)}" width="${n2(w)}" height="${n2(hh)}" rx="2.5" fill="${bg}" fill-opacity=".92" stroke="${bd}" stroke-width="1.2"/><text x="50.3" y="${n2(y + fs * .34)}" text-anchor="middle" font-size="${fs}" font-weight="800" letter-spacing=".5" fill="${ink}" class="hs-rib">${word}</text>`;
  }
  return { mk, left, hit, heal, flat, token, marks, ART, DEFS };
})();
