// Health as three boxes that only count down: Vigor | Grit | Resolve. Every fill is computed from two totals: dv (Vigor damage), dr (Resolve damage).
// Four builds of C (arms on a core) and D (three bars). One drawing serves both looks: Classic is cast bronze and glass, Modern flat plates and lines.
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
  const BRZ = [[80, 58, 18], [143, 109, 42], [228, 194, 110]], mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t)), rgb = c => `rgb(${c})`;
  const shade = s => rgb(s > 0 ? mix(BRZ[1], BRZ[2], Math.min(1, s * 1.15)) : mix(BRZ[1], BRZ[0], Math.min(1, -s * 1.1)));
  const norm = (a, b) => { const x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const inset = (P, b) => P.map((p, i) => { const n1 = norm(P[(i + P.length - 1) % P.length], p), n2 = norm(p, P[(i + 1) % P.length]), k = b / Math.max(.3, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] - (n1[0] + n2[0]) * k, p[1] - (n1[1] + n2[1]) * k]; });
  const facets = (P, b, inv) => { const Q = inset(P, b); return P.map((p, i) => { const j = (i + 1) % P.length, n = norm(p, P[j]), s = -(n[0] * .5 + n[1] * .87) * (inv ? -1 : 1), c = shade(s); return `<path d="M${pts([p, P[j], Q[j], Q[i]])}Z" fill="${c}" stroke="${c}" stroke-width=".25"/>`; }).join(""); };
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const cham = (x, y, w, h, c) => [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]];
  let uid = 0;
  function pen(look, map, z) {   // z: the size's own numbers; map: drawn over a token
    const C = look === "classic", o = {};
    o.case = P => map ? `<path class="hs-case" d="M${pts(P)}Z"/>` : "";
    o.metal = (P, b) => C ? `<path class="hs-ink" d="M${pts(P)}Z"/>${facets(P, b)}<path d="M${pts(inset(P, b))}Z" fill="${rgb(BRZ[1])}"/>` : `<path class="hs-plate" d="M${pts(P)}Z"/>`;
    o.hole = (P, b) => C ? `${facets(P, b, true)}<path class="hs-track" d="M${pts(inset(P, b))}Z"/>` : `<path class="hs-track ln" d="M${pts(P)}Z"/>`;
    o.rivet = (x, y, r) => C ? `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r + .5)}" fill="#2a1b06"/><circle cx="${n2(x - r * .15)}" cy="${n2(y - r * .15)}" r="${n2(r)}" fill="#e6c67a"/>` : "";
    // a filled part of a box: its key, the axis, the whole length (the checks read them)
    const paint = (x, y, w, h) => C ? `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="url(#hsLiq)"/>` : "";
    o.fillX = (k, x, y, w, h, full, side) => w <= 0 ? "" : `<rect class="hs-fill f-${k}" data-k="${k}" data-len="${w}" data-full="${full}" x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}"/>${paint(x, y, w, h)}` + (w < full - .01 ? [].concat(side).map(s => `<rect class="hs-edge" x="${n2(s < 0 ? x - Math.min(z.e, full - w) : x + w)}" y="${n2(y)}" width="${n2(Math.min(z.e, full - w))}" height="${n2(h)}"/>`).join("") : "");
    o.ghostX = (x, y, w, h) => w > .05 ? `<rect class="hs-ghost" x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}"/>` : "";
    // a level in a window of any outline P: it stands on the bottom and its line falls
    o.level = (P, q, g, o2 = {}) => {
      const id = `hw${++uid}`, xs = P.map(p => p[0]), ys = P.map(p => p[1]), x = Math.min(...xs), w = Math.max(...xs) - x, y = Math.min(...ys), H = Math.max(...ys) - y, h = q * H, gh = g * H; let s = `<clipPath id="${id}"><path d="M${pts(P)}Z"/></clipPath><g clip-path="url(#${id})">`;
      if (gh - h > .05) s += `<rect class="hs-ghost" x="${n2(x)}" y="${n2(y + H - gh)}" width="${n2(w)}" height="${n2(gh - h)}"/>`;
      if (h > 0) s += `<rect class="hs-fill f-s" data-k="s" data-len="${h}" data-full="${H}" x="${n2(x)}" y="${n2(y + H - h)}" width="${n2(w)}" height="${n2(h)}"/>${C ? `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(H)}" fill="url(#hsStone)" style="clip-path:inset(${n2(H - h)}px 0 0 0)"/>` : ""}` + (q < 1 && !z.num ? `<rect class="hs-edge" x="${n2(x)}" y="${n2(y + H - h)}" width="${n2(w)}" height="${z.e}"/>` : "");
      if (z.ticks) for (const t of o2.courses ? (z.num > 14 ? [.16, .84] : []) : [.25, .5, .75]) { const ty = n2(y + H * t); s += o2.courses ? `<path class="hs-course" d="M${n2(x)} ${ty}H${n2(x + w)}"/>` : `<path class="hs-tick" d="M${n2(x)} ${ty}h${n2(w * .11)}M${n2(x + w)} ${ty}h${n2(-w * .11)}"/>`; }
      return { svg: s + "</g>", rect: [x, y + H - h, w, h] };
    };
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
    o.snap = (inner, x, y, h, on, reach = 3) => {
      if (!on) return inner;
      const id = `hn${++uid}`, g = Math.max(1.7, h * .17), j = Math.max(1.8, h * .2), zig = s => [[0, -reach], [0, 0], [j, h * .34], [-j * .8, h * .62], [j * .3, h], [j * .3, h + reach]].map(([a, b]) => [x + a + s * g, y + b]), A = zig(-1), B = zig(1);
      return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="1000" height="300"><rect x="-50" y="-50" width="1000" height="300" fill="#fff"/><path d="M${pts([...A, ...B.slice().reverse()])}Z" fill="#000"/></mask><g class="hs-snap" mask="url(#${id})">${inner}</g><path class="hs-shard" d="M${pts(A.slice(1, -1))}M${pts(B.slice(1, -1))}"/>`;
    };
    // the game's bar cap (icons/classic/part/cap-hud): a tall flange, then the sleeve that holds the glass; d: 1 sleeve to the right, -1 to the left
    o.cap = (x, y, w, h, d) => { const f = w * .62, k = h * .13, X = a => x + d * a; let P = [[X(0), y], [X(f), y], [X(f), y + k], [X(w), y + k], [X(w), y + h - k], [X(f), y + h - k], [X(f), y + h], [X(0), y + h]]; if (d < 0) P = P.reverse(); return o.metal(P, Math.min(1.5, w * .2)) + (C && h > 10 ? `<path d="M${n2(X(f * .52))} ${n2(y + k)}V${n2(y + h - k)}" stroke="#2a1b06" stroke-width=".9"/>` : ""); };
    o.tube = (x, y, w, h) => `<rect class="hs-tube" x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${C ? 1 : 1.5}"/>`;
    o.C = C; o.map = map; return o;
  }
  const ART = { modern: {}, classic: {} };
  /* ---- the arms of C. X mirrors the right one ---- */
  const G = (h, gh) => { const L = left(h), g = gh ? left({ ...h, dv: gh.dv, dr: gh.dr }) : L; return [L, g]; };
  // one arm: the symbol at its outer end, the bar, its fill anchored at the core. inner: where the bar ends at the core
  function arm(p, z, k, h, L, g, W, y, inner) {
    const R = k === "r", X = R ? (x, w = 0) => W - x - w : x => x, q = L[k] / h[k], qg = g[k] / h[k], cap = p.C && z.caps ? z.ic * .42 : 0, start = z.ic * (p.C ? .72 : .96), b = 1, f0 = start + (cap ? cap - .5 : b), f1 = inner - (p.map ? 1.3 : .8), full = f1 - f0;
    const yy = y + b, hh = z.ah - 2 * b; let s = "";
    s += p.case(box(X(start, inner - start), y, inner - start, z.ah)); s += p.tube(X(start, inner - start), y, inner - start, z.ah);
    s += p.ghostX(X(f1 - qg * full, (qg - q) * full), yy, (qg - q) * full, hh) + p.fillX(k, X(f1 - q * full, q * full), yy, q * full, hh, full, R ? 1 : -1);
    if (cap) s += p.cap(X(start), y - z.ah * .09, cap, z.ah * 1.18, R ? -1 : 1);
    return { s, sym: p.sym(k, X(z.ic / 2), y + z.ah / 2, z.ic, L[k] <= 0), at: X(f0 + full * .3), num: z.an ? (() => { const tx = X(f1 - 4), w = q * full; return p.text(z.long && full > 44 ? `${L[k]}/${h[k]}` : L[k], tx, y + z.ah / 2 + z.an * .36, z.an, R ? "start" : "end", [X(f1 - w, w), yy, w, hh], k); })() : "" };
  }
  function bar(p, z, k, h, L, g, x, y, w, ah) {   // one bar of D
    const cap = p.C && z.caps ? z.ic * .42 : 0, x0 = x + z.ic * (p.C ? .72 : .96), f0 = x0 + (cap ? cap - .5 : 1), f1 = x + w - (cap ? cap * .8 : 1), full = f1 - f0, q = L[k] / h[k] * full, qg = g[k] / h[k] * full, tw = x + w - x0, broke = k !== "s" && L[k] <= 0;
    const inner = p.case(box(x0, y, tw, ah)) + p.tube(x0, y, tw, ah) + p.ghostX(f0 + q, y + 1, qg - q, ah - 2) + p.fillX(k, f0, y + 1, q, ah - 2, full, 1) + (cap ? p.cap(x0, y - ah * .07, cap, ah * 1.14, 1) + p.cap(x + w, y - ah * .07, cap * .95, ah * 1.14, -1) : "");
    let t = p.sym(k, x + z.ic / 2, y + ah / 2, z.ic, broke); const word = z.words && w > 120 ? { v: "Vigor", r: "Resolve", s: "Grit" }[k] : "";
    if (z.an) t += (word ? p.text(word, f0 + 4, y + ah / 2 + z.an * .32, z.an * .9, "start", [f0, y, q, ah], k) : "") + p.text(z.long ? `${L[k]}/${h[k]}` : L[k], f1 - 3, y + ah / 2 + z.an * .36, z.an, "end", [f0, y, q, ah], k);
    return [p.snap(inner, f0 + full * .42, y, ah, broke), t];
  }
  // the core's number: one light ink with a dark rim, so the level's edge can pass behind it
  const coreNum = (p, z, h, L, cx, cy) => z.num ? `<text class="hs-t hs-core" x="${n2(cx)}" y="${n2(cy + z.num * .36)}" font-size="${z.num}" text-anchor="middle" stroke-width="${n2(z.num * .24)}">${z.long2 ? `${L.s}/${h.s}` : L.s}</text>` : "";
  const rivets = (p, z, x, y, w, h, d) => z.rivets ? [[x + d, y + d], [x + w - d, y + d], [x + d, y + h - d], [x + w - d, y + h - d]].map(a => p.rivet(a[0], a[1], z.rivets)).join("") : "";
  const S = {
    // C1: a belt plate. Each arm runs into a socket forged on the plate's side; Grit is the level in its window
    c1(p, z, h, L, g, W) {
      const cw = z.cw, H = z.ch, cx = W / 2, x = cx - cw / 2, y = H / 2 - z.ah / 2, so = z.so, c = z.c, out = cham(x, 0, cw, H, c), win = box(x + z.f, z.f, cw - 2 * z.f, H - 2 * z.f), wi = p.C ? inset(win, z.hb) : inset(win, .6);
      const inner = x - so, A = ["v", "r"].map(k => arm(p, z, k, h, L, g, W, y, inner)), sk = z.ah * 1.42, sy = H / 2 - sk / 2;
      const sock = [[inner, sy + sk * .1], [inner + so * .45, sy], [x + 1, sy], [x + 1, sy + sk], [inner + so * .45, sy + sk], [inner, sy + sk * .9]], mir = P => P.map(a => [W - a[0], a[1]]).reverse(), lv = p.level(wi, L.s / h.s, g.s / h.s);
      return { H, top: y, svg: A.map((a, i) => p.snap(a.s, a.at, y, z.ah, L[i ? "r" : "v"] <= 0)).join("") + p.case(sock) + p.case(mir(sock)) + p.case(out) + p.metal(sock, z.b * .7) + p.metal(mir(sock), z.b * .7) + p.metal(out, z.b) + p.hole(win, z.hb) + lv.svg + (z.rivets && p.C ? rivets(p, z, x, 0, cw, H, z.f * .62 + c * .12) : "") + coreNum(p, z, h, L, cx, H / 2, lv.rect) + A.map(a => a.sym + a.num).join("") };
    },
    // C2: a keystone. The arms press on its slanted sides through two wedges; Grit is the stone itself, four courses that empty from the top
    c2(p, z, h, L, g, W) {
      const H = z.ch, cx = W / 2, tw = z.cw * 1.16, bw = z.cw * .74, y = H * .46 - z.ah / 2, sx = t => cx - tw / 2 + (tw - bw) / 2 * t / H, out = [[cx - tw / 2, 0], [cx + tw / 2, 0], [cx + bw / 2, H], [cx - bw / 2, H]], fld = inset(out, z.f), wi = p.C ? inset(fld, z.hb) : inset(fld, .6);
      const y1 = y - z.ah * .2, y2 = y + z.ah * 1.2, inner = sx(y1) - z.so * .75, A = ["v", "r"].map(k => arm(p, z, k, h, L, g, W, y, inner));
      const wedge = [[inner, y1 + z.ah * .12], [inner + z.so * .3, y1], [sx(y1) + 1, y1], [sx(y2) + 1, y2], [inner + z.so * .3, y2], [inner, y2 - z.ah * .12]], mir = P => P.map(a => [W - a[0], a[1]]).reverse(), lv = p.level(wi, L.s / h.s, g.s / h.s, { courses: true });
      return { H, top: y, svg: A.map((a, i) => p.snap(a.s, a.at, y, z.ah, L[i ? "r" : "v"] <= 0)).join("") + p.case(wedge) + p.case(mir(wedge)) + p.case(out) + p.metal(wedge, z.b * .7) + p.metal(mir(wedge), z.b * .7) + p.metal(out, z.b) + p.hole(fld, z.hb) + lv.svg + coreNum(p, z, h, L, cx, H * .47, lv.rect) + A.map(a => a.sym + a.num).join("") };
    },
    // C3: one cast rail with three windows, the middle one deeper behind stepped shoulders. Vigor damage eats from the left, Resolve damage from the right
    c3(p, z, h, L, g, W, gh) {
      const H = z.rh, cw = z.rw, cx = W / 2, f = z.rf, x0 = z.ic * .74, x1 = cx - cw / 2, a = z.ah + 2 * f, y = (H - a) / 2, m = (y) / 2, d = z.st;
      const L0 = [[x0, y], [x1 - d, y], [x1 - d, m], [x1, m], [x1, 0]], mx = q => [W - q[0], q[1]], my = q => [q[0], H - q[1]], top = [...L0, ...L0.slice().reverse().map(mx)], out = [...top, ...top.slice().reverse().map(my)];
      const wy = y + f, ends = x0 + f + (p.C && z.caps ? 2 : 0), wV = [ends, x1 - d - ends - f * .2], q = k => L[k] / h[k], hb = p.C ? z.hb : .6; let s = p.case(out) + p.metal(out, z.b);
      const arms = ["v", "r"].map(k => { const R = k === "r", X = (x, w) => R ? W - x - w : x, full = wV[1] - 2 * hb, fx = wV[0] + hb, w = q(k) * full, wg = g[k] / h[k] * full; return p.hole(box(X(wV[0], wV[1]), wy, wV[1], z.ah), z.hb) + p.ghostX(X(fx + full - wg, wg - w), wy + hb, wg - w, z.ah - 2 * hb) + p.fillX(k, X(fx + full - w, w), wy + hb, w, z.ah - 2 * hb, full, R ? 1 : -1); });
      const gx = x1 + f, gw = cw - 2 * f, gy = f, gH = H - 2 * f, u = (gw - 2 * hb) / h.s, cut = st => [clamp(st.dv - h.v, 0, h.s), clamp(h.s - Math.max(0, st.dr - h.r), 0, h.s)], [c0, c1] = L.s > 0 ? cut(h) : [0, 0], bx = gx + hb, by = gy + hb, bh = gH - 2 * hb; let mid = p.hole(box(gx, gy, gw, gH), z.hb);
      if (gh) { const [e0, e1] = cut({ ...h, ...gh }), z0 = L.s > 0 ? c0 : Math.min(h.s, cut(h)[0]), z1 = L.s > 0 ? c1 : z0; mid += p.ghostX(bx + e0 * u, by, (z0 - e0) * u, bh) + p.ghostX(bx + z1 * u, by, (e1 - z1) * u, bh); }
      const sides = []; if (c0 > 0) sides.push(-1); if (c1 < h.s) sides.push(1); mid += p.fillX("s", bx + c0 * u, by, (c1 - c0) * u, bh, h.s * u, sides);
      s = p.snap(s + arms.join("") + mid, x0 + (x1 - x0) * .36, y, a, L.v <= 0); s = p.snap(s, W - x0 - (x1 - x0) * .36, y, a, L.r <= 0);
      const nums = z.an ? ["v", "r"].map(k => { const R = k === "r", full = wV[1] - 2 * hb, fx = wV[0] + hb, w = q(k) * full, X = (x, w = 0) => R ? W - x - w : x; return p.text(z.long && full > 44 ? `${L[k]}/${h[k]}` : L[k], X(fx + full - 3), H / 2 + z.an * .36, z.an, R ? "start" : "end", [X(fx + full - w, w), wy, w, z.ah], k); }).join("") : "";
      return { H, top: y, svg: s + p.sym("v", z.ic / 2, H / 2, z.ic, L.v <= 0) + p.sym("r", W - z.ic / 2, H / 2, z.ic, L.r <= 0) + coreNum(p, { ...z, num: z.rnum ?? z.num }, h, L, cx, H / 2, [bx + c0 * u, by, (c1 - c0) * u, bh]) + nums };
    },
    // C4: a beam on a post, cast in one piece: the post runs through the beam down to its foot. Grit is the level in the post
    c4(p, z, h, L, g, W) {
      const f = z.rf, a = z.ah + 2 * f, pw = z.pw, cx = W / 2, H = a + z.ph, x0 = z.ic * .74, l = cx - pw / 2, fl = z.fl, ft = z.ft;
      const half = [[x0, 0], [x0, a], [l - fl, a], [l, a + fl], [l, H - ft - 1], [l - fl * .8, H - ft], [l - fl * .8, H]], out = [...half.slice(1).reverse(), half[0]].concat([[W - x0, 0]], half.slice(1).map(q => [W - q[0], q[1]])).reverse(), P = norm(out[0], out[1]) && area(out) < 0 ? out.reverse() : out;
      const hb = p.C ? z.hb : .6, ends = x0 + f + (p.C && z.caps ? 2 : 0), ww = l - ends - f * .1, win = box(l + f, f, pw - 2 * f, H - f - ft - .5), wi = p.C ? inset(win, z.hb) : inset(win, .6), lv = p.level(wi, L.s / h.s, g.s / h.s);
      let s = p.case(P) + p.metal(P, z.b), nums = "";
      for (const k of ["v", "r"]) { const R = k === "r", X = (x, w = 0) => R ? W - x - w : x, full = ww - 2 * hb, fx = ends + hb, w = L[k] / h[k] * full, wg = g[k] / h[k] * full; s += p.hole(box(X(ends, ww), f, ww, z.ah), z.hb) + p.ghostX(X(fx + full - wg, wg - w), f + hb, wg - w, z.ah - 2 * hb) + p.fillX(k, X(fx + full - w, w), f + hb, w, z.ah - 2 * hb, full, R ? 1 : -1); if (z.an) nums += p.text(z.long && full > 44 ? `${L[k]}/${h[k]}` : L[k], X(fx + full - 3), a / 2 + z.an * .36, z.an, R ? "start" : "end", [X(fx + full - w, w), f, w, z.ah], k); }
      s = p.snap(s, x0 + (l - x0) * .36, 0, a, L.v <= 0); s = p.snap(s, W - x0 - (l - x0) * .36, 0, a, L.r <= 0);
      return { H, top: 0, svg: s + p.hole(win, z.hb) + lv.svg + p.sym("v", z.ic / 2, a / 2, z.ic, L.v <= 0) + p.sym("r", W - z.ic / 2, a / 2, z.ic, L.r <= 0) + coreNum(p, z, h, L, cx, (f + H - ft) / 2, lv.rect) + nums };
    },
    // D: three of the game's bars, each its symbol then the line, each emptying from right to left
    d(p, z, h, L, g, W) {
      const gap = z.gap, w2 = (W - gap) / 2, bh = z.bh ?? z.ah, o = Math.max(0, (z.ic - z.ah) / 2 - .5) * (z.tight ? .3 : 1), A = [bar(p, z, "v", h, L, g, 0, o, w2, z.ah), bar(p, z, "r", h, L, g, w2 + gap, o, w2, z.ah), bar(p, z, "s", h, L, g, 0, o + z.ah + z.row, W, bh)];
      return { H: o * 2 + z.ah + z.row + bh, top: o, svg: A.map(a => a[0]).join("") + A.map(a => a[1]).join("") };
    }
  };
  for (const k of ["v", "s", "r"]) S["d" + k] = (p, z, h, L, g, W) => { const o = (z.ic - z.ah) / 2; return { H: z.ic, top: o, svg: bar(p, z, k, h, L, g, 0, o, W, z.ah).join("") }; };
  const area = P => P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0);
  /* ---- the sizes. ah: a bar's height, ic: a symbol, cw x ch: C1's and C2's core, rw x rh: C3's middle, pw + ph: C4's post, f / rf: rim, hb: the window's edge ---- */
  const Z = {
    t100: { ah: 9.5, ic: 14, cw: 27, ch: 20, so: 5, c: 3.2, f: 3, b: 1.5, hb: .9, rw: 32, rh: 17, rf: 2, st: 2, pw: 25, ph: 10.5, fl: 3, ft: 3, num: 11.5, rnum: 12, caps: 1, ticks: 1, e: 1.1, gap: 3, row: 2.2, bh: 8 },
    t50: { ah: 11.5, ic: 16, cw: 23, ch: 23, so: 2.6, c: 3, f: 2.4, b: 1.6, hb: .8, rw: 25, rh: 21, rf: 1.8, st: 0, pw: 22, ph: 11, fl: 0, ft: 2.6, num: 0, caps: 0, ticks: 0, e: 1.6, gap: 1, row: 1.6, bh: 10, tight: 1 },
    sheet: { ah: 14, ic: 21, cw: 56, ch: 36, so: 9, c: 6, f: 5.4, b: 2.2, hb: 1.4, rw: 92, rh: 28, rf: 3.4, st: 4, pw: 56, ph: 20, fl: 6, ft: 6, num: 15, long2: 1, caps: 1, ticks: 1, rivets: 1.1, e: 1.5, gap: 14, row: 7 },
    hud: { ah: 13, ic: 16, cw: 34, ch: 28, so: 6, c: 4, f: 3.8, b: 1.8, hb: 1, rw: 46, rh: 23, rf: 2.2, st: 2.5, pw: 32, ph: 13, fl: 4, ft: 4, num: 13, an: 10, long: 1, words: 1, caps: 1, ticks: 1, e: 1.2, gap: 5, row: 3.5, bh: 13, tight: 1 },
    row: { ah: 8, ic: 12.5, cw: 25, ch: 17, so: 4, c: 2.6, f: 2.5, b: 1.3, hb: .8, rw: 50, rh: 14, rf: 1.6, st: 2, pw: 25, ph: 8, fl: 2.4, ft: 2.6, num: 10, rnum: 9.5, caps: 1, ticks: 0, e: 1.1, gap: 6, row: 3, bh: 7 }
  };
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="hsLiq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffece0" stop-opacity=".62"/><stop offset=".12" stop-color="#ffece0" stop-opacity=".62"/><stop offset=".12" stop-color="#fff" stop-opacity=".07"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset=".5" stop-color="#000" stop-opacity=".32"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient><linearGradient id="hsStone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".16" stop-color="#fff" stop-opacity=".3"/><stop offset=".16" stop-color="#fff" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<symbol id="hsO-v" viewBox="0 0 24 24" overflow="visible"><path d="M12 21.5L3.6 12.2C1.2 9.2 2.2 4.2 6.6 3.6C9 3.3 11 4.8 12 7C13 4.8 15 3.3 17.4 3.6C21.8 4.2 22.8 9.2 20.4 12.2Z"/></symbol><symbol id="hsO-r" viewBox="0 0 24 24" overflow="visible"><path d="M12 3C9.8 2 6.6 2.6 5.6 5C3 5.4 1.8 8.2 3.1 10.3C1.4 12.4 2.2 15.6 4.8 16.3C5.4 18.9 8.4 19.8 10 18.6L11 22.5H13L14 18.6C15.6 19.8 18.6 18.9 19.2 16.3C21.8 15.6 22.6 12.4 20.9 10.3C22.2 8.2 21 5.4 18.4 5C17.4 2.6 14.2 2 12 3Z"/></symbol><symbol id="hsO-s" viewBox="0 0 24 24" overflow="visible"><path d="${"M1.4 6.6H7V4.8H22V9.4C18.6 9.6 16.4 11 16 13.2V14.6C16 16.2 17.6 17 19.8 17.3V20.8H5.2V17.3C7.4 17 9 16.2 9 14.6V13.4C5 12.9 2.3 10.6 1.4 6.6Z"}"/></symbol></defs></svg>`;
  const draw = (shape, size, look, h, W, gh, map) => { const z = Z[size], p = pen(look, map, z), [L, g] = G(h, gh); return S[shape](p, z, h, L, g, W, gh); };
  function flat(shape, h, w, size, look, gh) { if (w < 90 && shape[0] !== "d" || w < 40) return ""; const r = draw(shape, size, look, h, w, gh, false), t = 1.5, H = Math.ceil(r.H + 2 * t); return `<svg class="hs" width="${n2(w)}" height="${H}" viewBox="0 ${-t} ${n2(w)} ${H}" aria-hidden="true">${r.svg}</svg>`; }
  /* ---- on a token: a 100 x 100 drawing whose bottom edge the object sits on. Shown at 50 px it takes the simpler build ---- */
  const TOP = { c1: 86.5, c2: 85.5, c3: 89, c4: 89, d: 87 };
  function token(shape, h, look, gh, small) {
    const W = 104, r = draw(shape, small ? "t50" : "t100", look, h, W, gh, true), x = (100 - W) / 2, y = TOP[shape] - (small ? 1.5 : 0), g = h.g > 0 ? `<rect class="hs-go" x="${small ? 17.8 : 15.8}" y="${small ? -6.6 : -5.6}" width="${n2(h.g / h.T * 80 + 2.4)}" height="${small ? 6.6 : 5.6}"/><rect class="hs-g" x="${small ? 19 : 17}" y="${small ? -5.3 : -4.4}" width="${n2(h.g / h.T * 80)}" height="${small ? 4 : 3.2}"/>` : "";
    return `<g class="hs onmap" transform="translate(${n2(x)} ${n2(y)})">${g}${r.svg}</g>`;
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
