// The first sign in window (a mockup: nothing here is Foundry's). st holds what is chosen; draw() writes the window again from it.
import { LEVELS, SWITCHES, ME } from "./data.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SW = SWITCHES.flatMap(g => g.list), MEL = ME.flatMap(g => g.list), sw = id => SW.find(s => s.id === id), me = k => MEL.find(s => s.key === k);
const q = new URLSearchParams(location.search), still = matchMedia("(prefers-reduced-motion: reduce)");
const st = { who: q.get("who") ?? "gm", layout: q.get("layout") ?? "A", theme: q.get("theme") ?? "dark", step: q.get("step") ?? "table", level: "partial", sel: "damage", selB: "level", show: null, meSel: "look", open: true, playing: !still.matches, set: {}, me: {} };
const start = id => Object.fromEntries(SW.map(s => [s.id, !!s[id]]));
st.set = start(st.level); st.me = Object.fromEntries(MEL.map(s => [s.key, s.def])); if (q.get("look")) st.me.look = q.get("look"); if (st.who === "player") st.step = "me";

/* ---------- pictures and loops ---------- */
const classic = () => (st.me.look === "classic" ? "-classic" : "");
const clip = (scene, v, alt, { w = 480, h = 240, img = false } = {}) => (img ? `<img class="fs-pic" src="media/${scene}-${v}${classic()}.webp" width="${w}" height="${h}" alt="${esc(alt)}">`
  : `<video class="fs-pic" src="media/${scene}-${v}${classic()}.webm" poster="media/${scene}-${v}${classic()}.webp" width="${w}" height="${h}" muted loop playsinline preload="auto" aria-label="${esc(alt)}"${st.playing ? " autoplay" : ""}></video>`);
const pauseBtn = () => `<button type="button" class="sw-link" data-act="pause">${st.playing ? "Pause examples" : "Play examples"}</button>`;

/* ---------- the Table step ---------- */
const greyed = s => !!s.needs && !st.set[s.needs];
const differs = s => !greyed(s) && st.set[s.id] !== !!s[st.level];
const changes = () => SW.filter(differs).length;
const level = () => LEVELS.find(l => l.id === st.level);
const marks = () => `<span class="sw-mark"><b>${changes()} changed</b><button type="button" class="sw-link" data-act="reset">Reset</button></span>`;
const status = () => `<div class="fs-status" role="status"><b>${esc(level().name)}${changes() ? "," : ""}</b>${changes() ? marks() : ""}</div>`;
const tog = s => `<label class="sw-tog"><input type="checkbox" data-sw="${s.id}" aria-label="${esc(s.name)}"${st.set[s.id] ? " checked" : ""}${greyed(s) ? " disabled" : ""}><i></i><span>${st.set[s.id] && !greyed(s) ? "On" : "Off"}</span></label>`;
const pickBtn = (s, id, attr, cur) => `<button type="button" class="fs-name" ${attr}="${id}" aria-pressed="${cur}">${esc(s.name)}</button>`;
const needs = (s, off) => (off ? `<span class="sw-note">${esc(s.needsText)}</span>` : "");

function tableA() {
  const cards = LEVELS.map(l => `<label class="fs-level${l.id === st.level ? " on" : ""}">${clip("level", l.id, `${l.name}: Aveline's Thwart Cut hits the Orc Warrior`, { w: 300, h: 262 })}<span class="fs-lt"><input type="radio" name="level" value="${l.id}"${l.id === st.level ? " checked" : ""}><b>${esc(l.name)}</b></span><span class="sw-hint">${esc(l.text)}</span></label>`).join("");
  const rows = SWITCHES.map(g => `<h3 class="fs-h3">${esc(g.group)}</h3>${g.list.map(s => `<div class="sw-row fs-row${s.id === st.sel ? " on" : ""}${greyed(s) ? " grey" : ""}" data-row="${s.id}"><div><div class="sw-nm">${pickBtn(s, s.id, "data-pick", s.id === st.sel)}</div><div class="sw-hint">${esc(s.hint)}</div>${needs(s, greyed(s))}</div><div class="sw-ctl">${tog(s)}${differs(s) ? `<div class="sw-mark"><b>changed</b></div>` : ""}</div></div>`).join("")}`).join("");
  const s = sw(st.sel), v = st.show ?? (st.set[s.id] && !greyed(s) ? "on" : "off");
  return `<div class="sw-pane fs-pane" data-scroll="a"><div class="sw-head"><h2 id="fs-q">How much should the system do?</h2>${pauseBtn()}</div><p class="sw-hint fs-lead">The same hit at each level. Your choice fills in the switches below, and you can change any of them.</p>
    <div class="fs-levels" role="radiogroup" aria-labelledby="fs-q">${cards}</div>
    <div class="fs-split" id="switches"><div class="fs-list">${status()}${rows}</div>
    <aside class="fs-side" aria-live="polite"><div class="fs-ex"><h3 class="fs-h3">${esc(s.name)}</h3><div class="fs-tabs" role="group" aria-label="Which example to see">${["on", "off"].map(x => `<button type="button" class="fs-tab${x === v ? " on" : ""}" data-show="${x}" aria-pressed="${x === v}">${x === "on" ? "On" : "Off"}</button>`).join("")}</div>${clip(s.scene, v, s[v])}<p class="fs-cap">${esc(s[v])}</p></div></aside></div></div>`;
}
/** A figure of a choice: its name is a radio, so the choice can be made on the picture. */
const fig = ({ name, value, label, cap, cur, media, off = false, extra = "" }) => `<figure class="fs-fig${cur ? " on" : ""}"><label>${media}<span class="fs-lt"><input type="radio" name="${name}" value="${value}"${cur ? " checked" : ""}${off ? " disabled" : ""}><b>${esc(label)}</b>${cap ? `<span class="fs-cap">${esc(cap)}</span>` : ""}</span></label>${extra}</figure>`;
function tableB() {
  const lv = LEVELS.map(l => `<label class="fs-pick${st.selB === "level" && l.id === st.level ? " on" : ""}"><input type="radio" name="level" value="${l.id}"${l.id === st.level ? " checked" : ""}><b>${esc(l.name)}</b></label>${l.id === st.level && changes() ? `<div class="fs-chg">${marks()}</div>` : ""}`).join("");
  const rows = SWITCHES.map(g => `<h3 class="fs-h3">${esc(g.group)}</h3>${g.list.map(s => `<div class="fs-line${st.selB === s.id ? " on" : ""}${greyed(s) ? " grey" : ""}" data-row="${s.id}">${pickBtn(s, s.id, "data-pick", st.selB === s.id)}${differs(s) ? '<span class="sw-mark"><b>changed</b></span>' : ""}${tog(s)}</div>`).join("")}`).join("");
  let stage;
  if (st.selB === "level") { const l = level(); stage = `<div class="sw-head"><h2>${esc(l.name)}</h2>${pauseBtn()}</div><p class="sw-hint fs-lead">${esc(l.text)}</p>${clip("levelbig", l.id, `${l.name}: Aveline's Thwart Cut hits the Orc Warrior`, { w: 560, h: 320 })}<p class="fs-cap">Aveline's Thwart Cut hits the Orc Warrior for 7 and gives Pressed 2.</p><p class="sw-hint fs-lead">Pick a switch at the left to see it on and off.</p>`; }
  else { const s = sw(st.selB), g = greyed(s), cur = st.set[s.id] && !g; stage = `<div class="sw-head"><h2>${esc(s.name)}</h2>${pauseBtn()}</div><p class="sw-hint fs-lead">${esc(s.hint)} ${needs(s, g)}</p><div class="fs-two" role="radiogroup" aria-label="${esc(s.name)}">${["on", "off"].map(x => fig({ name: `ex-${s.id}`, value: x, label: x === "on" ? "On" : "Off", cap: s[x], cur: (x === "on") === cur, off: g, media: clip(s.scene, x, s[x]) })).join("")}</div>`; }
  return `<div class="fs-body"><div class="sw-side fs-left" data-scroll="b"><div role="radiogroup" aria-label="Automation">${lv}</div>${rows}</div><div class="sw-pane fs-stage" data-scroll="s">${stage}</div></div>`;
}

/* ---------- the Me step ---------- */
const val = s => (s.choices && typeof s.def !== "boolean" ? s.choices[st.me[s.key]] : st.me[s.key] ? "On" : "Off");
const sKey = (s, v) => (typeof s.def === "boolean" ? (v ? "on" : "off") : v);
function meStage() {
  const s = me(st.meSel), g = !!s.needs && !st.me[s.needs], cur = sKey(s, st.me[s.key]), ch = !g && st.me[s.key] !== s.def, name = `me-${s.key}`;
  const mark = ch ? `<div class="sw-mark fs-mark"><b>changed</b> (default ${esc(typeof s.def === "boolean" ? (s.def ? "On" : "Off") : s.choices[s.def])})<button type="button" class="sw-link" data-act="medef">Reset</button></div>` : "";
  let body;
  if (s.kind === "look") body = `<div class="fs-looks" role="radiogroup" aria-label="Look">${Object.entries(s.choices).map(([k, l]) => `<label class="fs-look${k === cur ? " on" : ""}"><span class="fs-lt"><input type="radio" name="${name}" value="${k}"${k === cur ? " checked" : ""}><b>${esc(l)}</b></span><img class="fs-sheet" src="media/look-sheet-${k}.webp" width="348" height="330" alt="${l}: Aveline's sheet"><img src="media/look-hud-${k}.webp" width="262" height="172" alt="${l}: the HUD"><img src="media/card-on${k === "classic" ? "-classic" : ""}.webp" width="300" height="186" alt="${l}: Smite's card in the chat"></label>`).join("")}</div>`;
  else if (s.kind === "sound") body = `<div class="fs-sounds" role="radiogroup" aria-label="${esc(s.name)}">${Object.entries(s.choices).map(([k, l]) => `<div class="fs-sound"><label class="fs-lt"><input type="radio" name="${name}" value="${k}"${k === cur ? " checked" : ""}><b>${esc(l)}</b></label><span class="fs-plays">${(s.plays[k] ?? []).map(([p, t]) => `<button type="button" class="sw-btn" data-play="${p}" aria-label="${esc(`${t}: ${l}, ${s.name}`)}">${esc(t)}</button>`).join("")}</span></div>`).join("")}</div>${s.key === "rollSounds" ? '<p class="fs-cap">Each sample is one attack that ends in a Critical.</p>' : ""}`;
  else body = `<div class="${s.grid ? "fs-four" : "fs-two"}" role="radiogroup" aria-label="${esc(s.name)}">${s.media.map(([v, l, cap, scene, file]) => fig({ name, value: v, label: l, cap, cur: v === cur, off: g, media: clip(scene, file ?? v, `${s.name}: ${l}`, { ...(s.grid ? { w: 320, h: 200 } : {}), img: s.still }) })).join("")}</div>`;
  return `<div class="sw-head"><h2>${esc(s.name)}</h2>${s.kind === "look" || s.kind === "sound" || s.still ? "" : pauseBtn()}</div><p class="sw-hint fs-lead">${esc(s.hint)}${s.reload ? ' <span class="sw-note">Reloads the page when saved.</span>' : ""} ${needs(s, g)}</p>${mark}${body}`;
}
function meHtml() {
  const rows = ME.map(g => `${g.list.length > 1 ? `<h3 class="fs-h3">${esc(g.group)}</h3>` : ""}${g.list.map(s => `<button type="button" class="sw-grp fs-merow${s.key === st.meSel ? " on" : ""}" data-me="${s.key}" aria-pressed="${s.key === st.meSel}">${esc(s.name)}<small>${esc(val(s))}</small></button>`).join("")}`).join("");
  return `<div class="fs-body"><div class="sw-side fs-left" data-scroll="m">${rows}</div><div class="sw-pane fs-stage" data-scroll="ms">${meStage()}</div></div>`;
}

/* ---------- the window ---------- */
let last = "";
function draw(focus = null) {
  const scroll = Object.fromEntries($$("[data-scroll]").map(e => [e.dataset.scroll, e.scrollTop])), key = `${st.selB}/${st.meSel}`;
  document.documentElement.classList.toggle("look-classic", st.me.look === "classic");
  document.body.classList.toggle("theme-dark", st.theme === "dark"); document.body.classList.toggle("theme-light", st.theme === "light");
  $("#strip").innerHTML = [["View", "who", [["gm", "GM"], ["player", "Player"]]], ["Look", "look", [["modern", "Modern"], ["classic", "Classic"]]], ["Theme", "theme", [["dark", "Dark"], ["light", "Light"]]], ["Table step", "layout", [["A", "Layout A"], ["B", "Layout B"]]]]
    .map(([l, k, o]) => `<fieldset${k === "layout" && st.who === "player" ? " disabled" : ""}><legend>${l}</legend>${o.map(([v, t]) => `<label><input type="radio" name="pg-${k}" value="${v}"${(k === "look" ? st.me.look : st[k]) === v ? " checked" : ""}><span>${t}</span></label>`).join("")}</fieldset>`).join("");
  $("#win").innerHTML = st.open ? windowHtml() : `<div class="pg-closed"><button type="button" class="pg-btn" data-act="open">Open again</button></div>`;
  for (const e of $$("[data-scroll]")) { const k = e.dataset.scroll; if (k in scroll && !(["s", "ms"].includes(k) && key !== last)) e.scrollTop = scroll[k]; }
  last = key;
  if (focus) $(focus)?.focus({ preventScroll: true });
  sync();
}
function windowHtml() {
  const gm = st.who === "gm", table = gm && st.step === "table", tab = (k, l) => `<button type="button" class="sw-tab${st.step === k ? " on" : ""}" data-step="${k}"${st.step === k ? ' aria-current="step"' : ""}>${l}</button>`;
  return `<div class="application twod12 t12-setwin fs-win themed theme-${st.theme}" role="dialog" aria-label="First sign in"><header class="window-header"><h1 class="window-title">2d12: First sign in</h1><button type="button" class="header-control mk-x" data-act="later" aria-label="Close: it opens again next time">&times;</button></header><section class="window-content"><div class="sw">
    <nav class="sw-tabs" aria-label="Steps">${gm ? tab("table", "Table") : ""}${tab("me", "Me")}<span class="sw-who">${table ? "Set by the GM; the same for everyone." : "Saved in this browser only."}</span></nav>
    ${table ? (st.layout === "A" ? tableA() : tableB()) : meHtml()}
    <div class="sw-foot"><span class="sw-count">You can change all of this later in 2d12 Settings. <button type="button" class="sw-link" data-act="all">All settings</button></span><button type="button" class="sw-link fs-later" data-act="later">Later</button>${gm && !table ? '<button type="button" class="sw-btn" data-act="back">Back</button>' : ""}<button type="button" class="sw-btn go" data-act="${table ? "next" : "finish"}">${table ? "Next" : "Finish"}</button></div>
  </div></section></div>`;
}
/** The loops of one stage run together: the others follow the first when they drift. */
function sync() {
  const v = $$("#win video"); if (!v.length) return; const a = v[0];
  for (const x of v) if (st.playing) x.play().catch(() => {}); else x.pause();
  if (st.playing) a.ontimeupdate = () => { for (const x of v) if (x !== a && x.readyState > 1 && Math.abs(x.duration - a.duration) < .2 && Math.abs(x.currentTime - a.currentTime) > .15 && a.currentTime > .3) x.currentTime = a.currentTime; };
}
const say = t => { $("#say").textContent = t; };
$("#note").innerHTML = `<h2>What is behind the switches</h2><p>These have a setting today: ${SW.filter(s => s.key).map(s => `${esc(s.name)} (<code>${s.key}</code>)`).join(", ")}. Every setting of the Me step exists.</p><p>These have no setting yet: ${SW.filter(s => !s.key).map(s => esc(s.name)).join(", ")}. Each needs a new setting and a way to turn its automation off.</p><p>The examples follow the Look. They were filmed on the dark theme, so they stay dark on the light one.</p>`;

/* ---------- clicks and keys ---------- */
function pick(id, focus) { if (st.layout === "A") { const same = st.sel === id; st.sel = id; st.show = null; draw(focus); if (!same || focus) reveal(); } else { st.selB = id; draw(focus); } }
function reveal() { const p = $('[data-scroll="a"]'), s = $("#switches"); if (!p || !s) return; const y = s.offsetTop - p.offsetTop - 8; if (p.scrollTop < y) p.scrollTo({ top: y, behavior: still.matches ? "auto" : "smooth" }); }
function setLevel(id) { st.level = id; st.set = start(id); st.selB = "level"; st.show = null; }
document.addEventListener("change", ev => {
  const t = ev.target, n = t.name ?? "";
  if (t.dataset.sw) { const id = t.dataset.sw; st.set[id] = t.checked; if (st.layout === "A") { st.sel = id; st.show = null; } else st.selB = id; draw(`[data-sw="${id}"]`); if (st.layout === "A") reveal(); return; }
  if (n === "level") { setLevel(t.value); return draw(`[name="level"][value="${t.value}"]`); }
  if (n.startsWith("ex-")) { st.set[n.slice(3)] = t.value === "on"; return draw(`[name="${n}"][value="${t.value}"]`); }
  if (n.startsWith("me-")) { const s = me(n.slice(3)); st.me[s.key] = typeof s.def === "boolean" ? t.value === "on" : t.value; return draw(`[name="${n}"][value="${t.value}"]`); }
  if (n.startsWith("pg-")) { const k = n.slice(3); if (k === "look") st.me.look = t.value; else st[k] = t.value; if (k === "who") { st.step = t.value === "gm" ? "table" : "me"; st.open = true; say(""); } draw(`[name="${n}"][value="${t.value}"]`); }
});
document.addEventListener("click", async ev => {
  const b = ev.target.closest("[data-act],[data-pick],[data-show],[data-me],[data-step],[data-play],[data-row]"); if (!b) return;
  if (b.dataset.play) { const { play, stop } = await import("./sound.js"); stop(); $$(".sw-btn.playing").forEach(x => x.classList.remove("playing")); b.classList.add("playing"); await play(b.dataset.play); b.classList.remove("playing"); return; }
  if (b.dataset.pick) return pick(b.dataset.pick, `[data-pick="${b.dataset.pick}"]`);
  if (b.dataset.row) { if (!ev.target.closest(".sw-tog")) pick(b.dataset.row, `[data-pick="${b.dataset.row}"]`); return; }
  if (b.dataset.show) { st.show = b.dataset.show; return draw(`[data-show="${st.show}"]`); }
  if (b.dataset.me) { st.meSel = b.dataset.me; return draw(`[data-me="${st.meSel}"]`); }
  if (b.dataset.step) { st.step = b.dataset.step; return draw(`[data-step="${st.step}"]`); }
  switch (b.dataset.act) {
    case "pause": st.playing = !st.playing; sync(); $$('[data-act="pause"]').forEach(x => { x.textContent = st.playing ? "Pause examples" : "Play examples"; }); break;
    case "reset": st.set = start(st.level); draw('[name="level"]:checked'); break;
    case "medef": { const s = me(st.meSel); st.me[s.key] = s.def; draw(`[data-me="${s.key}"]`); break; }
    case "next": st.step = "me"; draw('[data-step="me"]'); break;
    case "back": st.step = "table"; draw('[data-step="table"]'); break;
    case "all": say("In Foundry this saves your choices and opens 2d12 Settings on the same tab."); break;
    case "later": st.open = false; say("Closed without saving. In Foundry it opens again at the next sign in."); draw(".pg-btn"); break;
    case "finish": st.open = false; say("Saved. In Foundry it doesn't open again; 2d12 Settings has the same choices."); draw(".pg-btn"); break;
    case "open": st.open = true; st.step = st.who === "gm" ? "table" : "me"; say(""); draw(".sw-tab.on"); break;
  }
});
document.addEventListener("focusin", ev => {   // the example follows the keyboard: a switch reached with Tab shows its own
  const t = ev.target; if (!t.matches?.(":focus-visible")) return;
  if (t.dataset.sw && (st.layout === "A" ? st.sel : st.selB) !== t.dataset.sw) { if (st.layout === "A") { st.sel = t.dataset.sw; st.show = null; } else st.selB = t.dataset.sw; draw(`[data-sw="${t.dataset.sw}"]`); }
  else if (t.dataset.me && st.meSel !== t.dataset.me) { st.meSel = t.dataset.me; draw(`[data-me="${t.dataset.me}"]`); }
});
still.addEventListener("change", () => { st.playing = !still.matches; draw(); });
globalThis.FS = st; document.addEventListener("fs-draw", () => draw());
draw();
