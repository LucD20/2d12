const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NAMES = { a: "A. Candle bar", b: "B. Horseshoe", c: "C. Core and wings", d: "D. Two over one" };
const EVEN = { v: 17, s: 16, r: 17 }, ODD = { v: 22, s: 16, r: 12 };
HS.ART.modern = { v: DATA.mv, r: DATA.mr }; HS.ART.classic = { v: DATA.cv, r: DATA.cr };
const look = () => document.documentElement.classList.contains("look-classic") ? "classic" : "modern";
const st = L => L.down ? `<b>Down</b>` : [L.bl ? `<b class="bl">Bloodied</b>` : "", L.st ? `<b class="st">Strained</b>` : ""].filter(Boolean).join(" · ");
/* ---- the pieces: each is an element with a paint(h, ghosts) ---- */
const el = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };
let n = 0;
function tokenEl(shape, art, size, tip = "") {
  const id = `art${++n}`, e = el(`<span class="tk s${size}" style="--s:${size}px" tabindex="0"><svg viewBox="0 0 100 100"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="48"/></clipPath></defs><g clip-path="url(#${id})">${ARTS[art]}</g><circle cx="50" cy="50" r="48" fill="none" stroke="#1a1510" stroke-width="2"/><g class="lay"></g></svg><span class="tip ${tip}"></span></span>`);
  e.paint = (h, gh) => { const L = HS.left(h); $(".lay", e).innerHTML = HS.marks(shape, L) + HS.token(shape, h, look(), gh); $(".tip", e).innerHTML = `<span class="n-v">V ${L.v}</span><span class="n-s">${L.s}</span><span class="n-r">R ${L.r}</span>${h.g ? `<span>Guard ${h.g}</span>` : ""}`; e.dataset.h = JSON.stringify([h.v, h.s, h.r, h.dv, h.dr]); };
  return e;
}
function boxEl(shape, sz) { const e = el(`<div class="hs-box ${shape} ${sz}"></div>`); e.paint = (h, gh) => { const w = e.clientWidth; if (w) e.innerHTML = HS.flat(shape, h, w, sz, look(), gh); }; return e; }
const guard = g => `<a class="ps2-guard np-guardbtn${g ? "" : " zero"}"><span class="k">${DATA.guardSym}Guard</span> <b>${g}</b></a>`;
function sheetEl(shape, full) {
  const e = el(`<div class="${full ? "wh-sheet" : ""} blk"><div class="${full ? "application " : ""}sheet twod12 twod12-actor themed theme-dark"><div class="twod12 sheet pcs ps2">${full ? DATA.head : ""}<div class="ps2-stats np"><div class="ps2-l split"></div><div class="ps2-l hs-l"><div class="hs-lab"></div></div>${full ? DATA.defs : ""}</div></div></div></div>`);
  const box = boxEl(shape, "sheet"), hl = $(".hs-l", e); hl.append(box); const under = "cd".includes(shape) ? el(`<div class="hs-lab mid"></div>`) : null; if (under) hl.append(under);
  const lab = $(".hs-lab", e), top = $(".split", e); if (full) $("img", e).src = artUri("knight");
  e.paint = (h, gh) => { const L = HS.left(h);
    top.innerHTML = `<span><span class="k">Health</span> <b class="big">${L.all}</b> / ${h.T} ${guard(h.g)}</span><span class="hs-word">${st(L)}</span>`;
    const p = (k, w, a, b) => `<span class="n-${k}"><span class="k">${w}</span> <b>${a}</b> / ${b}</span>`;
    lab.innerHTML = p("v", "Vigor", L.v, h.v) + (under ? "" : p("s", "Reserve", L.s, h.s)) + p("r", "Resolve", L.r, h.r); if (under) under.innerHTML = p("s", "Reserve", L.s, h.s);
    box.paint(h, gh); };
  return e;
}
const pips = k => `<div class="tp-marks"><span class="hm"><span class="hm-ap">${[0, 1, 2, 3].map(i => `<i class="${i < k ? "on" : ""}"></i>`).join("")}</span></span></div>`;
function trackEl(shape, rows) {
  const e = el(`<div class="trk"><div class="twod12-ctw"><section class="twod12-ct h3-init dB gm"><div class="ct-body"></div></section></div></div>`), body = $(".ct-body", e), ps = [];
  for (const r of rows) {
    const num = `<span class="hs-nums"></span>`, big = r.act;
    const row = el(big ? `<div class="it-big ct-c it-c d1 act hsr"><div class="it-por tp-por"><img src="${artUri(r.art)}" alt=""><span class="tp-seal">${r.init}</span></div><div class="it-name tp-name">${r.name}</div><div class="it-side tp-band">Acting</div><span class="ct-bigx"></span>${pips(3)}<div class="tp-move">Move <b>4</b></div><div class="tp-act-btns"><button type="button" class="tp-swap">Swap</button></div></div>`
      : `<div class="it-row ct-c it-c ${r.foe ? "dm1" : "d1"} hsr"><span class="tp-seal">${r.init}</span><span class="it-por"><img src="${artUri(r.art)}" alt=""></span><span class="it-name">${r.name}</span>${pips(4)}<span class="ct-sub"></span></div>`);
    const box = boxEl(shape, "row"); row.insertBefore(box, big ? $(".tp-move", row) : null); body.append(row);
    ps.push((h, gh) => { const L = HS.left(h), t = big ? $(".ct-bigx", row) : $(".ct-sub", row);
      t.innerHTML = (big ? "" : `<span class="ct-sidew">${r.foe ? "Foe" : "Ally"}</span>`) + `<span class="ct-res v">V <b>${L.v}/${h.v}</b></span>` + (shape === "c" ? "" : `<span class="ct-res s"><b>${L.s}/${h.s}</b></span>`) + `<span class="ct-res r">R <b>${L.r}/${h.r}</b></span>`;
      row.classList.toggle("defeated", L.down); box.paint(h, gh); });
  }
  e.paint = (h, gh) => ps.forEach((p, i) => p(rows[i].h ?? h, rows[i].h ? null : gh)); return e;
}
/* ---- the first screen: one fight, four shapes ---- */
let H = HS.mk(EVEN), pools = EVEN; const live = [], still = [];
for (const s of "abcd") {
  const c = el(`<div class="col"><h2>${NAMES[s]}</h2><div class="map"></div></div>`), m = $(".map", c); $(".four").append(c);
  for (const [a, z] of [["knight", 100], ["pale", 50], ["ember", 50]]) { const t = tokenEl(s, a, z); m.append(t); live.push(t); }
  const sh = sheetEl(s), tr = trackEl(s, [{ name: "Aveline", art: "knight", init: 19 }]); c.append(sh, tr); live.push(sh, tr);
}
// the last hit: a pale ghost that holds, then shrinks onto the new edge, 0.7 s in all; in Classic by held steps, as its other motion
let gv = null, gr = null, raf = 0; const DUR = 700, calm = matchMedia("(prefers-reduced-motion: reduce)");
const edge = (g, to, now) => { const u = Math.min(1, (now - g.t) / DUR); if (calm.matches) return g.from; let e = u < .2 ? 0 : 1 - (1 - (u - .2) / .8) ** 2; if (look() === "classic") e = Math.floor(e * 5) / 5; return g.from + (to - g.from) * e; };
function frame() {
  const now = performance.now(), gh = [], hi = H.T - H.dr; if (gv && now - gv.t >= DUR) gv = null; if (gr && now - gr.t >= DUR) gr = null;
  if (gv) gh.push([edge(gv, H.dv, now), H.dv]); if (gr) gh.push([hi, edge(gr, hi, now)]);
  for (const p of live) p.paint(H, gh); raf = gv || gr ? requestAnimationFrame(frame) : 0;
}
function set(h, kind) {
  const now = performance.now(), old = H; H = h;
  if (kind === "hit") { if (h.dv > old.dv) gv = { from: gv ? edge(gv, old.dv, now) : old.dv, t: now }; if (h.dr > old.dr) gr = { from: gr ? edge(gr, old.T - old.dr, now) : old.T - old.dr, t: now }; } else gv = gr = null;
  const L = HS.left(h); $(".now").innerHTML = `Vigor damage <b>${h.dv}</b>, Resolve damage <b>${h.dr}</b>. Left: Vigor <b>${L.v}</b>, Reserve <b>${L.s}</b>, Resolve <b>${L.r}</b>.${h.g ? ` Guard <b>${h.g}</b>.` : ""}`;
  $$("[data-do=v],[data-do=r]").forEach(b => { b.disabled = L.down; }); $("[data-do=heal]").disabled = !(h.dv + h.dr);
  cancelAnimationFrame(raf); frame();
}
const start = () => HS.mk(pools);
const DO = { v: () => set(HS.hit(H, "v", 8), "hit"), r: () => set(HS.hit(H, "r", 8), "hit"), heal: () => set(HS.heal(H, 8)), reset: () => set(start()),
  guard: () => set({ ...H, g: H.g === 6 ? 0 : 6 }),
  even: () => { pools = EVEN; set(start()); }, odd: () => { pools = ODD; set(start()); },
  modern: () => setLook("modern"), classic: () => setLook("classic") };
function press() { const on = { modern: look() === "modern", classic: look() === "classic", even: pools === EVEN, odd: pools === ODD, guard: H.g > 0 }; for (const k in on) $(`[data-do=${k}]`).setAttribute("aria-pressed", on[k]); }
function setLook(l) { document.documentElement.classList.toggle("look-classic", l === "classic"); paintAll(); }
document.addEventListener("click", e => { const b = e.target.closest("[data-do]"); if (b) { DO[b.dataset.do](b); press(); } });
/* ---- each shape in its places, and its seven moments ---- */
const SEVEN = [["Full", "No damage", 0, 0], ["Vigor 13", "Vigor 4 left", 13, 0], ["Vigor 21", "Bloodied", 21, 0], ["Vigor 21, Resolve 10", "Bloodied", 21, 10], ["Vigor 21, Resolve 19", "Bloodied and Strained", 21, 19], ["Vigor 33, Resolve 14", "3 left", 33, 14], ["Vigor 34, Resolve 16", "Down", 34, 16]];
const fix = (e, h) => { still.push(() => e.paint(h)); return e; };
for (const s of "abcd") {
  const x = el(`<section class="shape" id="shape-${s}"><h2>${NAMES[s]}</h2><div class="where"><div><p class="cap">Sheet</p></div><div><p class="cap">Tracker</p></div><div><p class="cap">Tokens, 100 and 50 px</p><div class="map"><div class="t100"></div><div class="t50"></div></div></div></div><div class="seven"></div></section>`), w = $$(".where > div", x); $("#shapes").append(x);
  w[0].append(fix(sheetEl(s, true), HS.mk(EVEN, 21, 10, 6)));
  w[1].append(fix(trackEl(s, [{ name: "Aveline", art: "knight", init: 19, act: true, h: HS.mk(EVEN, 21, 19) }, { name: "Orc Warrior", art: "ember", init: 17, foe: true, h: HS.mk(ODD, 9, 14) }, { name: "Goblin Sneak", art: "night", init: 9, foe: true, h: HS.mk(EVEN, 34, 16) }]), HS.mk(EVEN)));
  $(".t100", x).append(fix(tokenEl(s, "pale", 100, "show"), HS.mk(EVEN, 21, 10, 6)), fix(tokenEl(s, "ember", 100, "show"), HS.mk(ODD, 9, 14)));
  $(".t50", x).append(fix(tokenEl(s, "knight", 50), HS.mk(EVEN, 5, 3, 6)), fix(tokenEl(s, "pale", 50), HS.mk(EVEN, 21, 10)), fix(tokenEl(s, "ember", 50), HS.mk(ODD, 9, 14)), fix(tokenEl(s, "night", 50), HS.mk(EVEN, 33, 14)));
  SEVEN.forEach(([t, sub, dv, dr], i) => { const h = HS.mk(EVEN, dv, dr), L = HS.left(h), m = el(`<div class="mo"><p>${t}<span>${sub}</span></p><div class="map"></div><div class="in"><div class="hs-lab"><span class="n-v">V <b>${L.v}</b></span>${s === "c" ? "" : `<span class="n-s"><b>${L.s}</b></span>`}<span class="n-r">R <b>${L.r}</b></span></div></div></div>`);
    $(".map", m).append(fix(tokenEl(s, ["knight", "pale", "ember", "night"][i % 4], 100), h)); $(".in", m).append(fix(boxEl(s, "mini"), h)); $(".seven", x).append(m); });
}
function paintAll() { still.forEach(f => f()); set(H, gv || gr ? "keep" : ""); press(); }
let w0 = 0; new ResizeObserver(() => { if (innerWidth !== w0) { w0 = innerWidth; paintAll(); } }).observe(document.body);
document.fonts.ready.then(() => { paintAll(); document.body.dataset.ready = "1"; });
