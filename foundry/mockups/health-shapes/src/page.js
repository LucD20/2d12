const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NAMES = { d1: "D1. Forged frame", d2: "D2. Capped set", d3: "D3. Beam", d4: "D4. Steel edge", d5: "D5. Marked rule" }, KEYS = Object.keys(NAMES);
const EVEN = { v: 17, s: 16, r: 17 }, ODD = { v: 22, s: 16, r: 12 };
let grit = "anvil";
const look = () => document.documentElement.classList.contains("look-classic") ? "classic" : "modern", theme = () => document.body.classList.contains("theme-light") ? "light" : "dark";
function setTheme(t) {
  for (const e of [document.body, ...$$(".themed")]) { e.classList.toggle("theme-light", t === "light"); e.classList.toggle("theme-dark", t !== "light"); }
  const d = t !== "light"; HS.ART.modern = { v: d ? DATA.mv : DATA.lv, r: d ? DATA.mr : DATA.lr, s: gritArt(grit, "modern", d) }; HS.ART.classic = { v: DATA.cv, r: DATA.cr, s: gritArt(grit, "classic") }; $("#hsO-sp").setAttribute("d", PARTS[grit].all);
}
document.body.insertAdjacentHTML("afterbegin", HS.DEFS);
const st = L => L.down ? `<b>Down</b>` : [L.bl ? `<b class="bl">Bloodied</b>` : "", L.st ? `<b class="st">Strained</b>` : ""].filter(Boolean).join(" · ");
/* ---- the pieces: each is an element with a paint(h, ghosts) ---- */
const el = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };
let n = 0;
function tokenEl(shape, art, size, tip = "") {
  const id = `art${++n}`, a = ARTS[art], e = el(`<span class="tk s${size}" style="--s:${size}px" tabindex="0"><svg viewBox="0 0 100 100"><defs><clipPath id="${id}">${a.pop ? `<rect x="-20" y="-30" width="140" height="92"/><circle cx="50" cy="54" r="43"/>` : `<circle cx="50" cy="50" r="48"/>`}</clipPath></defs><g clip-path="url(#${id})">${a.pop ?? a}</g>${a.pop ? "" : `<circle cx="50" cy="50" r="48" fill="none" stroke="#1a1510" stroke-width="2"/>`}<g class="lay"></g></svg><span class="tip ${tip}"></span></span>`);
  // a token lies on the map: it keeps the dark symbols in either theme
  e.paint = (h, gh) => { const L = HS.left(h), m = HS.ART.modern; HS.ART.modern = { v: DATA.mv, r: DATA.mr, s: gritArt(grit, "modern", true) }; $(".lay", e).innerHTML = HS.token(shape, h, look(), gh, size <= 50) + HS.marks(L); HS.ART.modern = m; $(".tip", e).innerHTML = `<span class="n-v">V ${L.v}</span><span class="n-s">G ${L.s}</span><span class="n-r">R ${L.r}</span>${h.g ? `<span>Guard ${h.g}</span>` : ""}`; e.dataset.h = JSON.stringify([h.v, h.s, h.r, h.dv, h.dr]); };
  return e;
}
function boxEl(shape, sz) { const e = el(`<div class="hs-box ${shape} ${sz}"></div>`); e.paint = (h, gh) => { const w = e.clientWidth; if (w) e.innerHTML = HS.flat(shape, h, w, sz, look(), gh); }; return e; }
const guard = g => `<a class="ps2-guard np-guardbtn${g ? "" : " zero"}"><span class="k">${DATA.guardSym}Guard</span> <b>${g}</b></a>`;
function sheetEl(shape, full) {   // the words and numbers stand inside the bars, as in the party strip
  const e = el(`<div class="${full ? "wh-sheet" : ""} blk"><div class="${full ? "application " : ""}sheet twod12 twod12-actor themed theme-dark"><div class="twod12 sheet pcs ps2">${full ? DATA.head : ""}<div class="ps2-stats np"><div class="ps2-l split"></div><div class="ps2-l hs-l"></div>${full ? DATA.defs : ""}</div></div></div></div>`), b = boxEl(shape, "sheet"), top = $(".split", e); $(".hs-l", e).append(b);
  if (full) $("img", e).src = artUri("knight");
  e.paint = (h, gh) => { const L = HS.left(h); top.innerHTML = `<span><span class="k">Health</span> <b class="big">${L.all}</b> / ${h.T} ${guard(h.g)}</span><span class="hs-word">${st(L)}</span>`; b.paint(h, gh); };
  return e;
}
const pips = k => `<div class="tp-marks"><span class="hm"><span class="hm-ap">${[0, 1, 2, 3].map(i => `<i class="${i < k ? "on" : ""}"></i>`).join("")}</span></span></div>`;
function trackEl(shape, rows) {
  const e = el(`<div class="trk"><div class="twod12-ctw"><section class="twod12-ct h3-init dB gm"><div class="ct-body"></div></section></div></div>`), body = $(".ct-body", e), ps = [];
  for (const r of rows) {
    const big = r.act, row = el(big ? `<div class="it-big ct-c it-c d1 act hsr"><div class="it-por tp-por"><img src="${artUri(r.art)}" alt=""><span class="tp-seal">${r.init}</span></div><div class="it-name tp-name">${r.name}</div><div class="it-side tp-band">Acting</div><span class="ct-bigx"></span>${pips(3)}<div class="tp-move">Move <b>4</b></div><div class="tp-act-btns"><button type="button" class="tp-swap">Swap</button></div></div>`
      : `<div class="it-row ct-c it-c ${r.foe ? "dm1" : "d1"} hsr"><span class="tp-seal">${r.init}</span><span class="it-por"><img src="${artUri(r.art)}" alt=""></span><span class="it-name">${r.name}</span>${pips(4)}<span class="ct-sub"></span></div>`);
    const box = boxEl(shape, "row"); row.insertBefore(box, big ? $(".tp-move", row) : null); body.append(row);
    ps.push((h, gh) => { const L = HS.left(h), t = big ? $(".ct-bigx", row) : $(".ct-sub", row);
      t.innerHTML = (big ? "" : `<span class="ct-sidew">${r.foe ? "Foe" : "Ally"}</span>`) + `<span class="ct-res v">V <b>${L.v}/${h.v}</b></span><span class="ct-res s">G <b>${L.s}/${h.s}</b></span><span class="ct-res r">R <b>${L.r}/${h.r}</b></span>`;
      row.classList.toggle("defeated", L.down); box.paint(h, gh); });
  }
  e.paint = (h, gh) => ps.forEach((p, i) => p(rows[i].h ?? h, rows[i].h ? null : gh)); return e;
}
// a card of the HUD's party strip, the game's own markup
function cardEl(shape) {
  const e = el(`<div class="twod12-hud is-strip hs-card"><div class="hud-main"><div class="hb-strip">${DATA.card}</div></div></div>`), bars = $(".hb-bars", e), tag = $(".hb-tag", e), cond = $(".cond", e); $("img", e).src = artUri("knight");
  const b = boxEl(shape, "hud"); bars.replaceChildren(b);
  e.paint = (h, gh) => { const L = HS.left(h); tag.textContent = `Guard ${h.g}`; cond.innerHTML = [L.down ? "Down" : "", !L.down && L.bl ? "Bloodied" : "", !L.down && L.st ? "Strained" : ""].filter(Boolean).join(", ") || "&nbsp;"; b.title = `Vigor ${L.v} of ${h.v}, Grit ${L.s} of ${h.s}, Resolve ${L.r} of ${h.r}`; b.paint(h, gh); }; return e;
}
/* ---- the first screen: one fight, five styles, and round 1's D to compare ---- */
let H = HS.mk(EVEN), pools = EVEN; const live = [], still = [];
for (const s of KEYS) {
  const c = el(`<div class="col"><h2>${NAMES[s]}</h2><div class="map"></div></div>`), m = $(".map", c); $(".four").append(c);
  for (const [a, z] of [["pale", 100], ["knight", 50], ["night", 50]]) { const t = tokenEl(s, a, z); m.append(t); live.push(t); }
  const sh = sheetEl(s); c.append(sh); live.push(sh);
}
const first = el(`<div class="col ref"><h2>D, round 1</h2><div class="map"></div></div>`); { const t = tokenEl("old", "pale", 100), u = tokenEl("old", "knight", 50), sh = sheetEl("old"); $(".map", first).append(t, u); first.append(sh); live.push(t, u, sh); $(".four").append(first); }
// the last hit: a pale ghost that holds, then shrinks onto the new edge, 0.7 s in all; in Classic by held steps, as its other motion
let gv = null, gr = null, raf = 0; const DUR = 700, calm = matchMedia("(prefers-reduced-motion: reduce)");
const edge = (g, to, now) => { const u = Math.min(1, (now - g.t) / DUR); if (calm.matches) return g.from; let e = u < .2 ? 0 : 1 - (1 - (u - .2) / .8) ** 2; if (look() === "classic") e = Math.floor(e * 5) / 5; return g.from + (to - g.from) * e; };
function frame() {
  const now = performance.now(); if (gv && now - gv.t >= DUR) gv = null; if (gr && now - gr.t >= DUR) gr = null;
  const gh = gv || gr ? { dv: gv ? edge(gv, H.dv, now) : H.dv, dr: gr ? edge(gr, H.dr, now) : H.dr } : null;
  for (const p of live) p.paint(H, gh); raf = gh ? requestAnimationFrame(frame) : 0;
}
function set(h, kind) {
  const now = performance.now(), old = H; H = h;
  if (kind === "hit") { if (h.dv > old.dv) gv = { from: gv ? edge(gv, old.dv, now) : old.dv, t: now }; if (h.dr > old.dr) gr = { from: gr ? edge(gr, old.dr, now) : old.dr, t: now }; } else if (kind !== "keep") gv = gr = null;
  const L = HS.left(h); $(".now").innerHTML = `Damage: Vigor <b>${h.dv}</b>, Resolve <b>${h.dr}</b>. Left: Vigor <b>${L.v}</b>, Grit <b>${L.s}</b>, Resolve <b>${L.r}</b>.${h.g ? ` Guard <b>${h.g}</b>.` : ""}`;
  $$("[data-do=v],[data-do=r]").forEach(b => { b.disabled = L.down; }); $("[data-do=hv]").disabled = !h.dv; $("[data-do=hr]").disabled = !h.dr;
  cancelAnimationFrame(raf); frame();
}
const start = () => HS.mk(pools), DO = { v: () => set(HS.hit(H, "dv", 8), "hit"), r: () => set(HS.hit(H, "dr", 8), "hit"), hv: () => set(HS.heal(H, "dv", 8)), hr: () => set(HS.heal(H, "dr", 8)), reset: () => set(start()),
  guard: () => set({ ...H, g: H.g === 6 ? 0 : 6 }), even: () => { pools = EVEN; set(start()); }, odd: () => { pools = ODD; set(start()); },
  modern: () => setLook("modern"), classic: () => setLook("classic"), dark: () => { setTheme("dark"); paintAll(); }, light: () => { setTheme("light"); paintAll(); } };
function press() { const on = { modern: look() === "modern", classic: look() === "classic", dark: theme() === "dark", light: theme() === "light", even: pools === EVEN, odd: pools === ODD, guard: H.g > 0 }; for (const k in on) $(`[data-do=${k}]`).setAttribute("aria-pressed", on[k]); }
function setLook(l) { document.documentElement.classList.toggle("look-classic", l === "classic"); paintAll(); }
document.addEventListener("click", e => { const b = e.target.closest("[data-do]"); if (b) { DO[b.dataset.do](b); press(); } });
/* ---- each shape in its places, and its seven moments ---- */
const SEVEN = [["Full", "No damage", 0, 0], ["Vigor 13", "Vigor 4 left", 13, 0], ["Vigor 21", "Bloodied", 21, 0], ["Vigor 21, Resolve 10", "Bloodied", 21, 10], ["Vigor 21, Resolve 19", "Bloodied and Strained", 21, 19], ["Vigor 33, Resolve 14", "3 left", 33, 14], ["Vigor 34, Resolve 16", "Down", 34, 16]];
const fix = (e, h) => { still.push(() => e.paint(h)); return e; };
for (const s of KEYS) {
  const x = el(`<section class="shape" id="shape-${s}"><h2>${NAMES[s]}</h2><div class="where"><div><p class="cap">Sheet</p></div><div><p class="cap">Tracker</p></div><div><p class="cap">Party strip</p><div class="cards"></div></div></div><div class="seven"></div></section>`), w = $$(".where > div", x); $("#shapes").append(x);
  w[0].append(fix(sheetEl(s, true), HS.mk(EVEN, 21, 10, 6)));
  w[1].append(fix(trackEl(s, [{ name: "Aveline", art: "knight", init: 19, act: true, h: HS.mk(EVEN, 21, 19) }, { name: "Orc Warrior", art: "ember", init: 17, foe: true, h: HS.mk(ODD, 9, 14) }]), HS.mk(EVEN)));
  $(".cards", x).append(fix(cardEl(s), HS.mk(EVEN, 5, 3, 6)), fix(cardEl(s), HS.mk(EVEN, 21, 10)));
  SEVEN.forEach(([t, sub, dv, dr], i) => { const h = HS.mk(EVEN, dv, dr), m = el(`<div class="mo"><p>${t}<span>${sub}</span></p><div class="map"></div></div>`), A = ["pale", "knight", "night", "ember"];
    $(".map", m).append(fix(tokenEl(s, A[i % 4], 100, "show"), h), fix(tokenEl(s, A[(i + 1) % 4], 50), h)); $(".seven", x).append(m); });
}
/* ---- Grit's symbol: press one and the whole page takes it ---- */
const picks = el(`<section class="shape" id="grit"><h2>Grit's symbol</h2><div class="picks">${Object.keys(PARTS).map(k => `<button class="pick" data-sym="${k}"><span class="big3"><img alt=""><img alt=""><img alt=""></span><span class="sm3"><img alt=""><img alt=""><img alt=""></span><b>${PARTS[k].name}</b></button>`).join("")}</div></section>`); $("#shapes").append(picks);
still.push(() => $$(".pick", picks).forEach(b => { const A = HS.ART[look()], s = gritArt(b.dataset.sym, look(), theme() === "dark"); $$("img", b).forEach((im, i) => { im.src = [A.v, s, A.r][i % 3]; }); b.setAttribute("aria-pressed", b.dataset.sym === grit); }));
picks.addEventListener("click", e => { const b = e.target.closest(".pick"); if (b) { grit = b.dataset.sym; setTheme(theme()); paintAll(); } });
function paintAll() { still.forEach(f => f()); set(H, gv || gr ? "keep" : ""); press(); }
let w0 = 0; new ResizeObserver(() => { if (innerWidth !== w0) { w0 = innerWidth; paintAll(); } }).observe(document.body);
setTheme("dark"); document.fonts.ready.then(() => { paintAll(); document.body.dataset.ready = "1"; });
