// The mockup's page: the battle map, the window over it, the hover both ways, Build Squad on the map. MOCKUP: nothing here is in the system.
//   index.html?design=today|A|B|C&look=modern|classic&theme=dark|light&scene=5|14|22&view=gm|player&me=Krysta
import { SCENES, COLS, ROWS, SQ } from "./data.mjs";
import * as X from "./model.mjs";
import { esc, ic, ORD, listHtml, portraitsHtml, guidedHtml, barHtml, playerHtml, orderHtml, forPlayer } from "./designs.mjs";
import { gmModel, squadJoin, squadCreate, squadRemove, squadDissolve, squadUngroupSide } from "../../twod12/module/initmodel.mjs";
import { gmHtml } from "../../twod12/module/initview.mjs";
const q = new URLSearchParams(location.search), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pick = (k, ok, d) => (ok.includes(q.get(k)) ? q.get(k) : d);
const S = { design: pick("design", ["today", "A", "B", "C"], "A"), look: pick("look", ["modern", "classic"], "modern"), theme: pick("theme", ["dark", "light"], "dark"), scene: pick("scene", ["5", "14", "22"], "14"), view: pick("view", ["gm", "player"], "gm"), me: q.get("me") || "Krysta",
  games: {}, pos: {}, pan: { x: 0, y: 0, z: 1 }, hot: null };
const freshUi = () => ({ sel: "", scope: "one", part: "", side: "", shut: {}, foes: false, open: {}, closed: {}, moving: {}, sqOpen: {}, pick: {}, pop: "" });
const newGame = k => { const list = SCENES[k](); X.writeSquads(list, X.autoSquads(list)); return { list, call: { attr: "instinct" }, ui: freshUi(), build: null, shut: false, over: false }; };
const G = () => (S.games[S.scene] ??= newGame(S.scene));
const by = id => G().list.find(c => c.id === id);
const stage = $("#stage"), world = $("#world"), toks = $("#toks"), links = $("#links"), holder = $("#win"), bar = $("#bar"), edge = $("#edge");
const small = () => innerWidth <= 760;

/* ---------------------------------------------------------------- the battle map */
function groundSvg() {
  const W = COLS * SQ, H = ROWS * SQ; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const blobs = (n, cls, r0, r1) => Array.from({ length: n }, () => `<circle class="${cls}" cx="${Math.round(rnd() * (W + 1400) - 700)}" cy="${Math.round(rnd() * (H + 1400) - 700)}" r="${Math.round(r0 + rnd() * (r1 - r0))}"/>`).join("");
  const tree = (x, y, r) => `<g transform="translate(${x} ${y})"><circle class="g-shade" cx="5" cy="7" r="${r}"/><circle class="g-tree" r="${r}"/><circle class="g-tree2" cx="${-r * .2}" cy="${-r * .22}" r="${r * .62}"/></g>`;
  const trees = [[2, 2], [4, 1], [6, 2.5], [1.5, 5], [3, 15], [5, 16.5], [1, 13], [23, 1.5], [25, 1], [30, 7], [30.5, 14], [28, 16.5], [22, 16.5], [13, 1], [7, 14.5], [24.5, 13.5]].map(([x, y]) => tree(x * SQ, y * SQ, 34 + rnd() * 26)).join("");
  const rocks = [[12.5, 7], [17.5, 11], [21, 12], [7, 9], [26, 5]].map(([x, y]) => `<path class="g-rock" transform="translate(${x * SQ} ${y * SQ})" d="M-22 10-16-12 4-20 22-6 18 14-4 20z"/>`).join("");
  const M = SQ * 12, box = `x="${-M}" y="${-M}" width="${W + 2 * M}" height="${H + 2 * M}"`;
  return `<svg viewBox="${-M} ${-M} ${W + 2 * M} ${H + 2 * M}" aria-hidden="true"><defs><pattern id="gr" width="${SQ}" height="${SQ}" patternUnits="userSpaceOnUse"><path class="g-grid" d="M${SQ} 0H0V${SQ}"/></pattern></defs>
    <rect class="g-base" ${box}/>${blobs(110, "g-a", 40, 130)}${blobs(130, "g-b", 20, 80)}<path class="g-road" d="M-800 ${H * .8}L-20 ${H * .72}C${W * .2} ${H * .5} ${W * .4} ${H * .72} ${W * .6} ${H * .5}S${W * .9} ${H * .35} ${W + 20} ${H * .4}L${W + 800} ${H * .5}"/>${rocks}${trees}<rect ${box} fill="url(#gr)"/></svg>`;
}
const seen = () => (S.view === "player" ? forPlayer(G().list) : G().list);
const isPlayer = () => S.view === "player";
function drawTokens() {
  const g = G(), b = g.build;
  toks.innerHTML = seen().map(c => { const n = c.unknown ? "" : X.numOf(c), sqi = b ? b.sqs.findIndex(s => s.includes(c.id)) : -1, sq = b?.sqs[sqi], ord = sq ? sq.indexOf(c.id) : -1, no = b && X.cannot(c);
    const cls = b ? (no ? "no" : sq ? (sqi === b.open ? "pend in" : "in") : "free") : "";
    return `<button type="button" class="tok ${cls}${c.hidden ? " hid" : ""}${b?.bad === c.id ? " bad" : ""}" data-ids="${c.id}" data-tok="${c.id}" tabindex="${b ? 0 : -1}" aria-label="${esc(c.name)}${no ? `: ${esc(no)}` : ""}" style="left:${c.x * SQ}px;top:${c.y * SQ}px;width:${c.size * SQ}px;height:${c.size * SQ}px">
      <img src="${esc(c.img)}" alt="" draggable="false"><span class="tk-ring"></span>${n ? `<span class="tk-n">${n}</span>` : ""}${ord >= 0 ? `<span class="tk-o">${ORD[ord]}</span>` : '<span class="tk-o h"></span>'}<span class="tk-name">${esc(b?.bad === c.id ? b.msg : c.name)}</span></button>`; }).join("");
}
const mid = c => [(c.x + c.size / 2) * SQ, (c.y + c.size / 2) * SQ];
function drawLinks(sqs) {
  links.innerHTML = sqs.flatMap(ms => ms.slice(1).map((m, i) => { const [ax, ay] = mid(ms[i]), [bx, by2] = mid(m), d = Math.hypot(bx - ax, by2 - ay) || 1, r = ms[i].size * SQ / 2, r2 = m.size * SQ / 2, ux = (bx - ax) / d, uy = (by2 - ay) / d;
    const p = `M${ax + ux * r} ${ay + uy * r}L${bx - ux * r2} ${by2 - uy * r2}`; return `<path class="lk-o" d="${p}"/><path class="lk-i" d="${p}"/>`; })).join("");
}
function applyPan() { const { x, y, z } = S.pan; world.style.transform = `translate(${x}px,${y}px) scale(${z})`; world.style.setProperty("--inv", String(1 / z)); if (S.hot) drawEdge(); }
const winRect = () => { const w = holder.firstElementChild; if (!w || !w.offsetWidth) return null; const a = w.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { l: a.left - s.left, t: a.top - s.top, r: a.right - s.left, b: a.bottom - s.top }; };
/** The largest part of the map the window leaves free. */
function freeRect() {
  const W = stage.clientWidth, H = bar.hidden ? stage.clientHeight : bar.offsetTop, w = winRect(); if (!w) return { l: 0, t: 0, r: W, b: H };
  return [{ l: Math.max(0, w.r), t: 0, r: W, b: H }, { l: 0, t: 0, r: Math.max(0, w.l), b: H }, { l: 0, t: Math.max(0, w.b), r: W, b: H }, { l: 0, t: 0, r: W, b: Math.max(0, w.t) }].sort((a, b) => (b.r - b.l) * (b.b - b.t) - (a.r - a.l) * (a.b - a.t))[0];
}
function center() {
  const xs = G().list.filter(c => !c.far), l = Math.min(...xs.map(c => c.x)) - .6, t = Math.min(...xs.map(c => c.y)) - .8, r = Math.max(...xs.map(c => c.x + c.size)) + .6, b = Math.max(...xs.map(c => c.y + c.size)) + .6, f = freeRect();
  const z = Math.max(.58, Math.min(1, (f.r - f.l) / ((r - l) * SQ), (f.b - f.t) / ((b - t) * SQ)));
  S.pan = { z, x: (f.l + f.r) / 2 - (l + r) / 2 * SQ * z, y: (f.t + f.b) / 2 - (t + b) / 2 * SQ * z }; applyPan();
}
/** Where a token is on the screen, and whether it can be seen there ("", "off", "under"). */
function spot(c) {
  const [mx, my] = mid(c), { x, y, z } = S.pan, px = mx * z + x, py = my * z + y, w = winRect();
  return { px, py, how: px < 8 || py < 8 || px > stage.clientWidth - 8 || py > stage.clientHeight - 8 ? "off" : w && px > w.l && px < w.r && py > w.t && py < w.b ? "under" : "" };
}
/** A creature out of view: brought to the middle of the free part. */
function show(c) { if (!c || !spot(c).how) return; const f = freeRect(), [mx, my] = mid(c); S.pan.x = (f.l + f.r) / 2 - mx * S.pan.z; S.pan.y = (f.t + f.b) / 2 - my * S.pan.z; applyPan(); }

/* ---------------------------------------------------------------- the hover: window to map, map to window */
function drawEdge() {
  const g = G(), W = stage.clientWidth, H = stage.clientHeight, f = freeRect(), cx = (f.l + f.r) / 2, cy = (f.t + f.b) / 2, m = 44;
  edge.innerHTML = (S.hot?.ids ?? []).map(id => seen().find(c => c.id === id)).filter(Boolean).map(c => { const s = spot(c); if (!s.how) return "";
    const dx = s.px - cx, dy = s.py - cy, k = Math.min(dx ? ((dx > 0 ? f.r - m : f.l + m) - cx) / dx : Infinity, dy ? ((dy > 0 ? f.b - m : f.t + m) - cy) / dy : Infinity), x = cx + dx * k, y = cy + dy * k, right = x > W / 2;
    return `<button type="button" class="ed ${right ? "r" : ""}" data-show="${c.id}" data-ids="${c.id}" tabindex="-1" style="${right ? `right:${W - x - 20}px` : `left:${x - 20}px`};top:${Math.max(24, Math.min(H - 24, y)) - 20}px"><span class="ed-a"><svg viewBox="0 0 74 74" aria-hidden="true" style="transform:rotate(${Math.atan2(dy, dx) * 180 / Math.PI}deg)"><path d="M74 37 56 20v34z"/></svg><img src="${esc(c.img)}" alt=""></span><span class="ed-t"><b>${esc(c.name)}</b><span>${s.how === "off" ? "off the screen" : "under this window"}</span></span></button>`; }).join("");
}
function setHot(ids, from = "") {
  const next = ids?.length ? ids : null; if (String(next) === String(S.hot?.ids ?? null) && from === S.hot?.from) return;
  S.hot = next ? { ids: next, from } : null; paintHot();
}
function paintHot() {
  const g = G(), ids = S.hot?.ids ?? [], b = g.build, has = el => (el.dataset.ids ?? "").split(",").some(i => ids.includes(i));
  world.classList.toggle("dim", !!ids.length && !b);
  for (const t of $$(".tok", toks)) { const on = ids.includes(t.dataset.tok); t.classList.toggle("lit", on); t.classList.toggle("many", on && ids.length > 2); t.classList.toggle("low", on && ids.length === 2 && by(t.dataset.tok).y > by(ids.find(i => i !== t.dataset.tok))?.y); }
  if (!b) {
    const sq = isPlayer() ? [] : X.squadsOf(g.list).filter(ms => ms.every(m => ids.includes(m.id)) && ids.length === ms.length);
    drawLinks(sq); for (const t of $$(".tok", toks)) { const i = sq[0]?.findIndex(m => m.id === t.dataset.tok) ?? -1, o = $(".tk-o", t); o.textContent = i >= 0 ? ORD[i] : ""; o.classList.toggle("h", i < 0); }
  }
  for (const el of $$("[data-unit], .ix-no[data-ids], .ix-w, .ix-m", holder)) el.classList.toggle("hot", !!ids.length && has(el));
  const say = $(".ixB .ix-say, .ixC .ix-foot .ix-say", holder);
  if (say) { const c = by(ids[0]), u = c ? X.unitOf(g.list, c.id) : [], one = u.length && ids.every(i => u.some(m => m.id === i)); if (one) { const r = X.readOut(ids.length === 1 && u.length > 1 ? [{ ...c }] : u, g.call); say.innerHTML = `<span><b>${esc(r.name)}</b>: ${esc(r.text)}</span>`; } else say.textContent = X.sayOf(g.list, g.call); }
  if (S.hot?.from === "map") $("[data-unit].hot", holder)?.scrollIntoView({ block: "nearest" });
  drawEdge();
}

/* ---------------------------------------------------------------- the window */
const WIDTH = { today: 980, A: 400, B: 0, C: 350 };
const keyOf = el => (el?.dataset?.act ? `[data-act="${el.dataset.act}"]${el.dataset.v ? `[data-v="${CSS.escape(el.dataset.v)}"]` : ""}${el.dataset.row ? `[data-row="${CSS.escape(el.dataset.row)}"]` : ""}` : "");
function frame(cls, title, inner, w) { return `<section class="application twod12 iwin ${cls} themed theme-${S.theme}" role="dialog" aria-label="${title}"${w ? ` style="--w:${w}px"` : ""}><header class="window-header" data-drag><h1 class="window-title">${title}</h1><button type="button" class="mk-x" data-act="cancel" aria-label="Close">${ic("x")}</button></header><div class="window-content">${inner}</div></section>`; }
function render({ fit = false } = {}) {
  const g = G(), { list, call, ui, build } = g, old = $(".iw-body", holder), top = old?.scrollTop ?? 0, key = holder.contains(document.activeElement) ? keyOf(document.activeElement) : "";
  document.documentElement.classList.toggle("look-classic", S.look === "classic");
  document.body.className = `theme-${S.theme}`; bar.classList.toggle("theme-light", S.theme === "light"); bar.classList.toggle("theme-dark", S.theme === "dark");
  let html = "";
  if (g.over) html = frame("iwx", "Combat Encounters", orderHtml(X.turnOrder(list, call), isPlayer()), 300);
  else if (g.shut || (build && !isPlayer())) html = "";
  else if (isPlayer()) html = frame("iwx iwpl", "Initiative", playerHtml(list, call, S.me, ui), 330);
  else if (S.design === "today") html = frame("iwtoday", "Initiative", gmHtml(gmModel(list, call, { ...ui, sel: ui.pick, closed: ui.closed }, { playersOpen: true })).replace(/<i class="fa-solid fa-([a-z-]+)"[^>]*><\/i>/g, (m, n) => (n === "users" ? ic("squad") : "+")), 980);
  else html = frame(`iwx dz${S.design}`, "Initiative", { A: listHtml, B: portraitsHtml, C: guidedHtml }[S.design](list, call, ui), WIDTH[S.design]);
  holder.innerHTML = html; const w = holder.firstElementChild;
  if (w) { const p = S.pos[winKey()]; if (p && !small()) w.style.left = `${p.x}px`, w.style.top = `${p.y}px`; const b = $(".iw-body", w); if (b) b.scrollTop = top; if (key) $(key, w)?.focus({ preventScroll: true }); }
  bar.hidden = !(build && !isPlayer()); if (!bar.hidden) bar.innerHTML = barHtml(build, list);
  $("#reopen").hidden = !(g.shut && !g.over); stage.classList.toggle("building", !bar.hidden);
  drawTokens(); if (build) drawLinks(build.sqs.map(s => s.map(by)));
  if (fit) center(); paintHot(); controls();
}
const winKey = () => (G().over ? "order" : isPlayer() ? "player" : S.design);

/* ---------------------------------------------------------------- the mockup's own controls */
function controls() {
  const seg = (k, opts) => `<div class="mk-seg" role="group" aria-label="${k}"><span>${k}</span>${opts.map(([v, l]) => `<button type="button" data-mk="${k}" data-v="${v}" aria-pressed="${String(S[KEY[k]]) === v}">${l}</button>`).join("")}</div>`;
  $("#mk").innerHTML = `${seg("Window", [["today", "Today"], ["A", "A. Short list"], ["B", "B. Portraits"], ["C", "C. Guided"]])}${seg("Creatures", [["5", "5"], ["14", "14"], ["22", "22"]])}${seg("Seen by", [["gm", "GM"], ["player", "Player"]])}${isPlayer() ? seg("Player", [...new Set(G().list.filter(c => c.pc).map(c => c.owner))].map(o => [o, o])) : ""}${seg("Look", [["modern", "Modern"], ["classic", "Classic"]])}${seg("Theme", [["dark", "Dark"], ["light", "Light"]])}<button type="button" class="mk-r" data-mk="reset">Reset</button>`;
}
const KEY = { Window: "design", Creatures: "scene", "Seen by": "view", Player: "me", Look: "look", Theme: "theme" };
$("#mk").addEventListener("click", ev => { const b = ev.target.closest("button"); if (!b) return; const k = b.dataset.mk;
  if (k === "reset") { delete S.games[S.scene]; S.pos = {}; } else { S[KEY[k]] = b.dataset.v; if (k === "Window") { G().build = null; G().shut = false; } }
  S.hot = null; render({ fit: k !== "Look" && k !== "Theme" }); $(k === "reset" ? ".mk-r" : `[data-mk="${k}"][aria-pressed="true"]`, $("#mk"))?.focus({ preventScroll: true }); });

/* ---------------------------------------------------------------- the clicks */
const patch = o => { for (const [id, set] of Object.entries(o)) by(id).set = set; };
function doRoll() { const g = G(), p = X.plan(g.list, g.call); if (!p.n) return; X.rollUnits(p.mine, g.call, "GM"); g.ui.sel = ""; ended(); }
function ended() { const g = G(), p = X.plan(g.list, g.call); if (!p.theirs.length && !p.n && !p.wait.length) { g.over = true; S.hot = null; } render(); }
function squadEdit(f) { const g = G(), sqs = X.squadsOf(g.list).filter(ms => !X.isRolled(ms[0])).map(ms => ms.map(m => m.id)); X.writeSquads(g.list, f(sqs)); render(); }
function act(el) {
  const g = G(), { list, call, ui } = g, a = el.dataset.act, v = el.dataset.v ?? "", set = el.closest("[data-set]"), ids = (set?.dataset.set ?? el.dataset.ids ?? "").split(",").filter(Boolean), ms = ids.map(by).filter(Boolean);
  if (S.design === "today" && !isPlayer() && !g.over && el.closest(".iwtoday")) return today(el, a, v, ms);
  if (a === "cancel") { if (g.over) g.over = false; g.shut = true; S.hot = null; return render(); }
  if (a === "again") { delete S.games[S.scene]; S.hot = null; return render({ fit: true }); }
  if (a === "roll") return doRoll();
  if (a === "proll") { X.rollUnits([[by(v)]], call, by(v).owner); return ended(); }
  if (a === "foes") { ui.foes = !ui.foes; return render(); }
  if (a === "call") call.attr = v;
  else if (a === "gmAll") patch(X.applyClick(list.filter(c => c.pc), call, "gmAll"));
  else if (a === "fold") ui.shut[v] = !ui.shut[v];
  else if (a === "part") ui.part = ui.part === v ? "" : v;
  else if (a === "sel") { const on = X.unitOf(list, ui.sel).some(c => c.id === v); ui.sel = on ? "" : v; ui.scope = "one"; if (!on) { render(); return show(by(v)); } }
  else if (a === "scope") ui.scope = v;
  else if (a === "sidePick") { ui.side = ui.side === v ? "" : v; if (ui.side) { render(); return show(by(v)); } }
  else if (a === "build") return openBuild();
  else if (a === "partner") return openBuild({ open: v });
  else if (a === "add") return openBuild({ add: v });
  else if (a === "auto") X.writeSquads(list, X.autoSquads(list));
  else if (a === "ungroupAll") X.writeSquads(list, []);
  else if (a === "ungroup") return squadEdit(sqs => sqs.filter(s => !s.includes(v)));
  else if (a === "swap") { const first = (ids.length > 1 ? X.unitOf(list, ids[0]) : X.unitOf(list, ui.sel)).map(c => c.id); return squadEdit(sqs => sqs.map(s => (s.includes(first[0]) ? [...s.slice(1), s[0]] : s))); }
  else if (a === "sqRemove") { const rest = X.unitOf(list, v).find(c => c.id !== v); if (ui.sel === v && rest) ui.sel = rest.id; return squadEdit(sqs => sqs.map(s => s.filter(i => i !== v))); }
  else if (a === "reroll") for (const c of ms) { c.rolled = null; c.rolledBy = c.rolledAttr = ""; c.set = { ...c.set, who: "gm" }; }
  else if (ms.length) patch(X.applyClick(ms, call, a, v));
  render();
}
/** Today's window on the same creatures: its own model's functions. */
function today(el, a, v, ms) {
  const g = G(), { list, call, ui } = g; ms = (el.dataset.ids ?? "").split(",").map(by).filter(Boolean);
  const tog = (o, k) => { if (o[k]) delete o[k]; else o[k] = true; }; const pop = ui.pop; ui.pop = "";
  if (a === "cancel") { g.shut = true; S.hot = null; } else if (a === "roll") return doRoll(); else if (a === "call") call.attr = v; else if (a === "gmAll") patch(X.applyClick(list, call, "gmAll"));
  else if (a === "fold") tog(ui.closed, el.dataset.key); else if (a === "stack") tog(ui.open, el.dataset.key); else if (a === "sqExpand") tog(ui.sqOpen, el.dataset.sq); else if (a === "move") tog(ui.moving, el.dataset.row); else if (a === "sqSel") tog(ui.pick, el.dataset.id);
  else if (a === "sqPop") ui.pop = pop === v ? "" : v; else if (a === "sqJoin") patch(squadJoin(list, [el.dataset.id], el.dataset.sq)); else if (a === "sqNew") patch(squadCreate(list, [el.dataset.a, el.dataset.b])); else if (a === "sqRemove") patch(squadRemove(list, [el.dataset.id])); else if (a === "sqDissolve") patch(squadDissolve(list, el.dataset.sq));
  else if (a === "sqAuto") X.writeSquads(list, X.autoSquads(list)); else if (a === "sqUngroup") patch(squadUngroupSide(list, el.dataset.key)); else if (a === "sqClearSel") ui.pick = {}; else if (a === "sqGroupSel") { patch(squadCreate(list, Object.keys(ui.pick))); ui.pick = {}; }
  else if (a === "reroll") for (const c of ms) { c.rolled = null; c.rolledBy = ""; c.set = { ...c.set, who: "gm" }; }
  else if (ms.length) { patch(X.applyClick(ms, call, a, v || el.value)); if (a === "side") ui.moving = {}; }
  render();
}
function openBuild(o) { const g = G(); g.build = X.startBuild(g.list, o); S.hot = null; render({ fit: true }); }
function closeBuild(keep) { const g = G(), b = g.build; if (!b) return; if (keep) X.writeSquads(g.list, b.sqs); g.build = null; S.hot = null; render({ fit: true }); $('[data-act="build"]', holder)?.focus({ preventScroll: true }); }
function barAct(a) { const g = G(), b = g.build; if (a === "bDone") return closeBuild(true); if (a === "bCancel") return closeBuild(false); if (a === "bUndo") X.undo(b); if (a === "bPair") X.pairRest(b, g.list); if (a === "bClear") X.clearBuild(b); render(); }
/** A click on a token: Build Squad's pick, or the creature's settings in the window. */
function tokenClick(id, more) {
  const g = G(), { ui } = g; if (isPlayer() || g.over || g.shut) return;
  if (g.build) { X.clickBuild(g.build, g.list, id, more); render(); $(`[data-tok="${id}"]`, toks)?.focus({ preventScroll: true }); return; }
  if (S.design === "today") return; ui.sel = X.unitOf(g.list, ui.sel).some(c => c.id === id) ? "" : id; ui.scope = "one"; if (S.design === "C" && ui.sel) ui.part = "special"; render(); $(".open .ix-set", holder)?.scrollIntoView({ block: "nearest" });
}
holder.addEventListener("click", ev => { const el = ev.target.closest("button[data-act]"); if (el && !el.disabled) act(el); });
holder.addEventListener("change", ev => { const s = ev.target.closest("select[data-act]"); if (!s) return; const g = G(); if (s.dataset.act === "selPick") { g.ui.sel = s.value; g.ui.scope = "one"; render(); return show(by(s.value)); } s.dataset.v = s.value; act(s); });
bar.addEventListener("click", ev => { const el = ev.target.closest("button[data-act]"); if (el && !el.disabled) barAct(el.dataset.act); });
edge.addEventListener("click", ev => { const el = ev.target.closest("[data-show]"); if (el) show(by(el.dataset.show)); });
$("#reopen").addEventListener("click", () => { G().shut = false; render({ fit: true }); });

const idsAt = t => { const e = t.closest?.("[data-ids]"); return e ? e.dataset.ids.split(",").filter(Boolean) : null; };
stage.addEventListener("pointerover", ev => { if (drag) return; setHot(idsAt(ev.target), ev.target.closest(".tok") ? "map" : "win"); });
stage.addEventListener("pointerleave", () => setHot(null));
stage.addEventListener("focusin", ev => { if (ev.target.matches(":focus-visible")) setHot(idsAt(ev.target), ev.target.closest(".tok") ? "map" : "win"); });
stage.addEventListener("focusout", ev => { if (!stage.contains(ev.relatedTarget)) setHot(null); });
document.addEventListener("keydown", ev => { const g = G(); if (ev.target.closest?.("#mk")) return;
  if (ev.key === "Escape") { if (g.build) closeBuild(false); else if (g.ui.sel || g.ui.side) { g.ui.sel = g.ui.side = ""; render(); } else if (!g.shut) { g.shut = true; S.hot = null; render(); } ev.preventDefault(); }
  if (ev.key === "Enter" && !g.shut && !g.over && !isPlayer() && !ev.target.closest?.('select, .tok, [data-act="cancel"], #reopen, #bar button')) { ev.preventDefault(); if (g.build) closeBuild(true); else doRoll(); } });

/* dragging the map, the window by its title, the wheel */
let drag = null;
stage.addEventListener("pointerdown", ev => { if (ev.button) return; const head = ev.target.closest("[data-drag]"), t = ev.target.closest(".tok");
  if (head && !ev.target.closest("button") && !small()) { const r = winRect(); drag = { win: 1, x: ev.clientX, y: ev.clientY, l: r.l, t: r.t }; } else if (!ev.target.closest("#win, #bar, #edge, #reopen")) drag = { x: ev.clientX, y: ev.clientY, px: S.pan.x, py: S.pan.y, tok: t?.dataset.tok, moved: false };
  if (drag) ev.target.closest(".tok, #stage")?.focus?.({ preventScroll: true }); });
addEventListener("pointermove", ev => { if (!drag) return; const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; if (Math.hypot(dx, dy) > 4) drag.moved = true; if (!drag.moved) return;
  if (drag.win) { const p = S.pos[winKey()] = { x: Math.max(-200, Math.min(stage.clientWidth - 80, drag.l + dx)), y: Math.max(0, Math.min(stage.clientHeight - 30, drag.t + dy)) }, w = holder.firstElementChild; w.style.left = `${p.x}px`; w.style.top = `${p.y}px`; w.style.transform = "none"; } else { S.pan.x = drag.px + dx; S.pan.y = drag.py + dy; applyPan(); } });
addEventListener("pointerup", ev => { const d = drag; drag = null; if (d && !d.win && !d.moved && d.tok) tokenClick(d.tok, ev.shiftKey); });
addEventListener("pointercancel", () => { drag = null; });
toks.addEventListener("keydown", ev => { const t = ev.target.closest(".tok"); if (t && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); ev.stopPropagation(); tokenClick(t.dataset.tok, ev.shiftKey); } });
stage.addEventListener("wheel", ev => { if (ev.target.closest("#win, #bar")) return; ev.preventDefault(); const r = stage.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, z = Math.max(.4, Math.min(1.6, S.pan.z * (ev.deltaY < 0 ? 1.1 : 1 / 1.1))), k = z / S.pan.z; S.pan = { z, x: x - (x - S.pan.x) * k, y: y - (y - S.pan.y) * k }; applyPan(); }, { passive: false });
let rs; addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(() => center(), 80); });

$("#ground").innerHTML = groundSvg(); world.style.width = `${COLS * SQ}px`; world.style.height = `${ROWS * SQ}px`;
if (q.get("open")) G().ui.sel = q.get("open"); if (q.get("part")) G().ui.part = q.get("part");
render({ fit: true });
document.fonts.ready.then(() => { center(); document.body.dataset.ready = "1"; });
