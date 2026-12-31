// v0.1.50 (Lucas, 2026-12-31: a "first sign in" settings window, "A"; the mockup foundry/mockups/first-sign-in/, layout A): opens the first time a world
// is loaded. Table (a GM, until one GM has finished it): the three levels of automation and the switches they fill in, each with its loop. Me (everyone,
// once a browser): the look, the sounds and what the map shows. It writes the same settings as the 2d12 Settings window (settingswin.mjs), whose rows,
// names and hints it reads; only the examples' words are here. The pictures: media/signin/, filmed by the mockup's rec/ (a scene, its value, the look).
// The pure part (signInHtml and what it reads) takes plain objects: tools/tests/t801.mjs.
import { LEVELS, SWITCH_KEYS, ALWAYS_TEXT, nearestLevel } from "./autolevel.mjs";
import { buildRows, hintOf, say, saveRows, askReload, regOf, readSetting, plainValue, openSettingsWindow } from "./settingswin.mjs";
import { applyLook, lookNow } from "./theme.mjs";
import { SIDES, SOUND_KEYS, SOUND_SETS, loadRiffs, rollVoice } from "./riffs.mjs";

const F = "twod12", MEDIA = "systems/twod12/media/signin/";
const ApplicationV2 = globalThis.foundry?.applications?.api?.ApplicationV2;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/** The switches: the scene of each, and what its loop shows on and off. needs: greyed while that switch is off. */
export const SWITCHES = [
  { group: "Attacks", list: [
    { key: "autoBoons", scene: "boons", on: "The three lines are ticked when the window opens.", off: "The lines start unticked." },
    { key: "enforceHands", scene: "hands", on: "Reload stops and asks what to release.", off: "Reload goes ahead with a warning." },
    { key: "autoApplyDamage", scene: "damage", on: "Rolling the damage applies it.", off: "The card waits for Apply." },
    { key: "autoConditions", scene: "conditions", on: "Pressed 2 lands with the hit.", off: "Pressed 2 waits on the card until you click it." },
    { key: "autoStates", scene: "states", on: "The hit that empties Vigor also sets Bloodied.", off: "You set Bloodied from the token's palette." }
  ] },
  { group: "Turns", list: [
    { key: "autoAp", scene: "ap", on: "Smite takes its 2 AP.", off: "You take the 2 AP yourself." },
    { key: "autoMovement", scene: "movement", on: "The drag shows its cost and spends 1 AP.", off: "The token moves and nothing is spent." },
    { key: "autoTurns", scene: "turn", on: "Ending the turn deals the Lingering damage and removes Pressed.", off: "The End of Turn card lists both, and you click each one." },
    { key: "autoEscalation", scene: "escalation", on: "It rises as round 3 starts.", off: "Round 3 asks, and you click to raise it." }
  ] },
  { group: "Reactions and areas", list: [
    { key: "offerReactions", scene: "reactions", on: "The Orc Warrior moves and Rebuke is offered.", off: "You see the move and use Rebuke from the HUD." },
    { key: "reactionTimerOn", scene: "timer", on: "The clock runs out and Rebuke is skipped.", off: "Rebuke stays until someone answers.", needs: "offerReactions" },
    { key: "autoZones", scene: "zones", on: "Kaela gains Hearthward's Boon on entering and loses it on leaving.", off: "You click the Boon for Kaela, and it stays on until you remove it." }
  ] }
];
const onOff = (scene, on, off, o = {}) => ({ scene, media: [["on", on], ["off", off]], ...o });
/** The Me settings. media: [value, what it shows, the file's own value]; plays: the samples of each choice. */
export const ME = [
  { group: "Look", list: [{ key: "look", kind: "look" }] },
  { group: "Sound", list: [
    ...SIDES.map(side => ({ key: SOUND_KEYS[side], kind: "sound", plays: Object.fromEntries(Object.keys(SOUND_SETS).map(set => [set, [[`${set}/${side}`, "Play"]]])), note: "Each sample is one attack that ends in a Critical." })),
    { key: "combatSfx", kind: "sound", plays: { on: [["hit", "Play"]] } },
    { key: "rxChime", kind: "sound", plays: { on: [["chime", "Play"]] } }
  ] },
  { group: "Rolling", list: [
    { key: "rollAnim", ...onOff("rollanim", "The dice add up before the card appears.", "The card appears at once.") },
    { key: "hudSkipDialog", ...onOff("skip", "One click rolls.", "The roll window opens first, with the odds.") }
  ] },
  { group: "Map", list: [
    { key: "turnOrder", scene: "order", still: true, media: [["strip", "The Combat Strip."], ["tab", "The Order tab."]] },
    { key: "areaFx", scene: "areafx", grid: true, media: [["normal", ""], ["subtle", ""], ["static", ""], ["off", ""]] },
    { key: "floatText", scene: "floats", media: [["on", "The hit and the condition show for a moment.", "slash"], ["off", "The bars and the discs still change."]] },
    { key: "floatStyle", scene: "floats", needs: "floatText", media: [["slash", ""], ["plain", ""]] },
    { key: "conditionDiscs", ...onOff("discs", "Discs around the token.", "Plates down its side.", { still: true }) },
    { key: "triggerCallouts", ...onOff("callouts", "Rebuke announces itself.", "Only its result shows.") }
  ] }
];
const ALL_SW = SWITCHES.flatMap(g => g.list), ALL_ME = ME.flatMap(g => g.list);
export const KEYS = [...ALL_SW, ...ALL_ME].map(s => s.key);

/* ---------- pure: what the window says ---------- */
const greyed = (s, cur) => !!s.needs && !cur[s.needs];
/** Pure: the switches that differ from the picked level's (a greyed one doesn't count). */
export const changedFrom = (level, cur) => { const set = LEVELS.find(l => l.id === level)?.set ?? {}; return ALL_SW.filter(s => !greyed(s, cur) && !!cur[s.key] !== set[s.key]).map(s => s.key); };
const valueKey = v => (v === true ? "on" : v === false ? "off" : String(v));
const pathOf = p => { try { return globalThis.foundry?.utils?.getRoute?.(p) ?? p; } catch (e) { return p; } };

/**
 * Pure: the window's HTML. st: { rows (settingswin.mjs buildRows), cur, steps (["table", "me"] or one of them), step, level, sel, show, meSel, playing }.
 */
export function signInHtml(st) {
  const { cur } = st, row = k => st.rows.find(r => r.key === k), steps = st.steps, table = st.step === "table" && steps.includes("table");
  const suffix = cur.look === "classic" ? "-classic" : "", file = (scene, v) => pathOf(`${MEDIA}${scene}-${v}${suffix}`);
  const clip = (scene, v, alt, { w = 480, h = 240, img = false } = {}) => (img ? `<img class="fs-pic" src="${file(scene, v)}.webp" width="${w}" height="${h}" alt="${esc(alt)}">`
    : `<video class="fs-pic" src="${file(scene, v)}.webm" poster="${file(scene, v)}.webp" width="${w}" height="${h}" muted loop playsinline preload="auto" aria-label="${esc(alt)}"></video>`);
  const pause = `<button type="button" class="sw-link" data-act="pause">${st.playing ? "Pause examples" : "Play examples"}</button>`;
  const needs = s => (greyed(s, cur) ? `<div class="sw-note">Needs ${esc(row(s.needs)?.name)}.</div>` : "");
  const tab = (k, l) => `<button type="button" class="sw-tab${st.step === k ? " on" : ""}" data-step="${k}"${st.step === k ? ' aria-current="step"' : ""}>${l}</button>`;

  const tableHtml = () => {
    const level = LEVELS.find(l => l.id === st.level), changed = changedFrom(st.level, cur);
    const cards = LEVELS.map(l => `<label class="fs-level${l === level ? " on" : ""}">${clip("level", l.id, `${l.name}: Aveline's Thwart Cut hits the Orc Warrior`, { w: 300, h: 262 })}<span class="fs-lt"><input type="radio" name="fs-level" value="${l.id}"${l === level ? " checked" : ""}><b>${esc(l.name)}</b></span><span class="sw-hint">${esc(l.text)}</span></label>`).join("");
    const status = `<div class="fs-status" role="status"><b>${esc(level.name)}${changed.length ? "," : ""}</b>${changed.length ? `<span class="sw-mark"><b>${changed.length} changed</b><button type="button" class="sw-link" data-act="reset">Reset</button></span>` : ""}</div>`;
    const rows = SWITCHES.map(g => ({ ...g, list: g.list.filter(s => row(s.key)) })).filter(g => g.list.length).map(g => `<h3 class="fs-h3">${esc(g.group)}</h3>${g.list.map(s => {
      const r = row(s.key), off = greyed(s, cur), on = !!cur[s.key] && !off, sel = s.key === st.sel;
      return `<div class="sw-row fs-row${sel ? " on" : ""}${off ? " grey" : ""}" data-row="${s.key}"><div><div class="sw-nm"><button type="button" class="fs-name" data-pick="${s.key}" aria-pressed="${sel}">${esc(r.name)}</button></div><div class="sw-hint">${esc(hintOf(r))}</div>${needs(s)}</div><div class="sw-ctl"><label class="sw-tog"><input type="checkbox" data-sw="${s.key}" aria-label="${esc(r.name)}"${cur[s.key] ? " checked" : ""}${off ? " disabled" : ""}><i></i><span>${on ? "On" : "Off"}</span></label>${changed.includes(s.key) ? `<div class="sw-mark"><b>changed</b></div>` : ""}</div></div>`;
    }).join("")}`).join("");
    const s = ALL_SW.find(x => x.key === st.sel && row(x.key)) ?? ALL_SW.find(x => row(x.key)), v = st.show || (cur[s.key] && !greyed(s, cur) ? "on" : "off");
    return `<div class="sw-pane fs-pane" data-scroll="table"><div class="sw-head"><h2 id="fs-q">How much should the system do?</h2>${pause}</div><p class="sw-hint fs-lead">The same hit at each level. Your choice fills in the switches below, and you can change any of them. ${esc(ALWAYS_TEXT)}</p>
      <div class="fs-levels" role="radiogroup" aria-labelledby="fs-q">${cards}</div>
      <div class="fs-split"><div class="fs-list">${status}${rows}</div>
      <aside class="fs-side" aria-live="polite"><div class="fs-ex"><h3 class="fs-h3">${esc(row(s.key).name)}</h3><div class="fs-tabs" role="group" aria-label="Which example to see">${["on", "off"].map(x => `<button type="button" class="fs-tab${x === v ? " on" : ""}" data-show="${x}" aria-pressed="${x === v}">${x === "on" ? "On" : "Off"}</button>`).join("")}</div>${clip(s.scene, v, s[v])}<p class="fs-cap">${esc(s[v])}</p></div></aside></div></div>`;
  };

  const labelOf = (r, v) => (r.kind === "bool" ? (v === "on" ? "On" : "Off") : r.choices?.[v] ?? v);
  const radio = (r, v, c, off) => `<input type="radio" name="fs-me" data-me-key="${r.key}" value="${esc(v)}"${v === c ? " checked" : ""}${off ? " disabled" : ""}>`;
  const stage = () => {
    const s = ALL_ME.find(x => x.key === st.meSel && row(x.key)) ?? ALL_ME.find(x => row(x.key)), r = row(s.key), off = greyed(s, cur), c = valueKey(cur[s.key]), choices = r.kind === "bool" ? ["on", "off"] : Object.keys(r.choices);
    const mark = !off && cur[s.key] !== r.def ? `<div class="sw-mark fs-mark"><b>changed</b> (default ${esc(say(r, r.def))})<button type="button" class="sw-link" data-act="medef">Reset</button></div>` : "";
    let body;
    if (s.kind === "look") body = `<div class="fs-looks" role="radiogroup" aria-label="${esc(r.name)}">${choices.map(k => `<label class="fs-look${k === c ? " on" : ""}"><span class="fs-lt">${radio(r, k, c)}<b>${esc(labelOf(r, k))}</b></span><img class="fs-sheet" src="${pathOf(`${MEDIA}look-sheet-${k}.webp`)}" width="348" height="330" alt="${esc(labelOf(r, k))}: Aveline's sheet"><img src="${pathOf(`${MEDIA}look-hud-${k}.webp`)}" width="262" height="172" alt="${esc(labelOf(r, k))}: the HUD"><img src="${pathOf(`${MEDIA}card-on${k === "classic" ? "-classic" : ""}.webp`)}" width="300" height="186" alt="${esc(labelOf(r, k))}: Smite's card in the chat"></label>`).join("")}</div>`;
    else if (s.kind === "sound") body = `<div class="fs-sounds" role="radiogroup" aria-label="${esc(r.name)}">${choices.map(k => `<div class="fs-sound"><label class="fs-lt">${radio(r, k, c)}<b>${esc(labelOf(r, k))}</b></label><span class="fs-plays">${(s.plays[k] ?? []).map(([p, t]) => `<button type="button" class="sw-btn" data-play="${p}" aria-label="${esc(`${t}: ${labelOf(r, k)}, ${r.name}`)}">${esc(t)}</button>`).join("")}</span></div>`).join("")}</div>${s.note ? `<p class="fs-cap">${esc(s.note)}</p>` : ""}`;
    else body = `<div class="${s.grid ? "fs-four" : "fs-two"}" role="radiogroup" aria-label="${esc(r.name)}">${s.media.map(([v, cap, own]) => `<figure class="fs-fig${v === c ? " on" : ""}"><label>${clip(s.scene, own ?? v, `${r.name}: ${labelOf(r, v)}`, { ...(s.grid ? { w: 320, h: 200 } : {}), img: s.still })}<span class="fs-lt">${radio(r, v, c, off)}<b>${esc(labelOf(r, v))}</b>${cap ? `<span class="fs-cap">${esc(cap)}</span>` : ""}</span></label></figure>`).join("")}</div>`;
    return `<div class="sw-head"><h2>${esc(r.name)}</h2>${s.kind || s.still ? "" : pause}</div><p class="sw-hint fs-lead">${esc(hintOf(r))}</p>${r.reload ? `<div class="sw-note fs-mark">Reloads the page when saved.</div>` : ""}${needs(s)}${mark}${body}`;
  };
  const meHtml = () => {
    const list = ME.map(g => ({ ...g, list: g.list.filter(s => row(s.key)) })).filter(g => g.list.length).map(g => `${g.list.length > 1 ? `<h3 class="fs-h3">${esc(g.group)}</h3>` : ""}${g.list.map(s => `<button type="button" class="sw-grp fs-merow${s.key === st.meSel ? " on" : ""}" data-me="${s.key}" aria-pressed="${s.key === st.meSel}">${esc(row(s.key).name)}<small>${esc(say(row(s.key), cur[s.key]))}</small></button>`).join("")}`).join("");
    return `<div class="sw-body fs-body"><div class="sw-side fs-left" data-scroll="me">${list}</div><div class="sw-pane fs-stage" data-scroll="stage:${esc(st.meSel)}">${stage()}</div></div>`;
  };

  const last = steps.at(-1) === st.step, first = steps[0] === st.step;
  return `<nav class="sw-tabs" aria-label="Steps">${steps.map(k => tab(k, k === "table" ? "Table" : "Me")).join("")}<span class="sw-who">${table ? "Set by the GM; the same for everyone." : "Saved in this browser only."}</span></nav>${table ? tableHtml() : meHtml()}
    <footer class="sw-foot"><span class="sw-count">You can change all of this later in 2d12 Settings. <button type="button" class="sw-link" data-act="all">All settings</button></span><button type="button" class="sw-link fs-later" data-act="later">Later</button>${first ? "" : '<button type="button" class="sw-btn" data-act="back">Back</button>'}<button type="button" class="sw-btn go" data-act="${last ? "finish" : "next"}">${last ? "Finish" : "Next"}</button></footer>`;
}

/* ---------- the samples of the Sound settings ---------- */
let turn = 0;
/** what: a set and its side, "town/enemies" (one roll: two dice, the Modifier, a Boon, a Critical), hit (three dice of damage), chime. They sound whatever is saved. */
async function playSample(what) {
  const me = ++turn, wait = ms => new Promise(r => setTimeout(r, ms)), RA = await import("./rollaudio.mjs");
  RA.sampling(true);
  try {
    if (what === "chime") { (await import("./hud.mjs")).chime(); return await wait(1500); }
    if (what === "hit") {
      for (const step of [0, 1, 2]) { if (me !== turn) return; RA.playRollCue("dmgTick", { step, pool: "body" }); await wait(230); }
      if (me === turn) RA.playRollCue("dmgTotal");
      return await wait(500);
    }
    const [set, side] = what.split("/");
    if (set !== "steel") await loadRiffs([[set, side]]);
    const v = rollVoice(null, null, { set, side });
    for (const [cue, ms] of [["detach", 260], ["detach", 260], ["merge", 420], ["boon", 420]]) { if (me !== turn) return; v.cue(cue); await wait(ms); }
    if (me === turn) await wait(v.result({ tier: 3, crit: true }) || 900);
  } finally { if (me === turn) RA.sampling(false); }
}

/* ---------- Foundry ---------- */
/** An element of the window, found again once it is redrawn. */
const FOCUS = ["data-sw", "data-pick", "data-show", "data-me", "data-step", "data-play", "data-act"];
const selectorOf = el => { if (!el) return ""; if (el.type === "radio") return `[name="${el.name}"][value="${el.value}"]`; const a = FOCUS.find(k => el.hasAttribute?.(k)); return a ? `[${a}="${el.getAttribute(a)}"]` : ""; };

export class FirstSignIn extends (ApplicationV2 ?? class {}) {
  static DEFAULT_OPTIONS = { id: "twod12-first", classes: ["twod12", "t12-setwin", "fs-win"], window: { title: "2d12: First sign in", resizable: true }, position: { width: 980, height: 720 } };

  constructor({ steps = ["me"], ...o } = {}) {
    super(o);
    this.rows = buildRows(regOf).filter(r => KEYS.includes(r.key));
    this.saved = Object.fromEntries(this.rows.map(r => [r.key, plainValue(r, readSetting(r.key))]));
    this.cur = { ...this.saved };
    this.st = { steps, step: steps[0], level: nearestLevel(this.saved), sel: "autoApplyDamage", show: "", meSel: "look", playing: !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches };
  }

  async _renderHTML() {
    const div = document.createElement("div");
    div.className = "sw";
    div.innerHTML = signInHtml({ ...this.st, rows: this.rows, cur: this.cur });
    return div;
  }

  _replaceHTML(result, content) {
    const scroll = new Map([...content.querySelectorAll("[data-scroll]")].map(e => [e.dataset.scroll, e.scrollTop])), focus = selectorOf(content.contains(content.ownerDocument.activeElement) ? content.ownerDocument.activeElement : null);
    // a loop that is still on the screen goes on where it was, with no flash of its first picture
    const old = [...content.querySelectorAll("video")];
    for (const v of result.querySelectorAll("video")) { const i = old.findIndex(o => o.getAttribute("src") === v.getAttribute("src")); if (i >= 0) v.replaceWith(old.splice(i, 1)[0]); }
    content.replaceChildren(result);
    for (const e of content.querySelectorAll("[data-scroll]")) if (scroll.has(e.dataset.scroll)) e.scrollTop = scroll.get(e.dataset.scroll);
    if (focus) content.querySelector(focus)?.focus({ preventScroll: true });
    this._play();
  }

  /** The loops run or stand still; those side by side stay together. */
  _play() {
    const list = [...(this.element?.querySelectorAll("video") ?? [])], [a] = list;
    for (const v of list) { v.muted = true; v.ontimeupdate = null; if (this.st.playing) v.play()?.catch?.(() => {}); else v.pause(); }
    if (a && this.st.playing) a.ontimeupdate = () => { for (const v of list) if (v !== a && v.readyState > 1 && Math.abs(v.duration - a.duration) < 0.2 && Math.abs(v.currentTime - a.currentTime) > 0.15 && a.currentTime > 0.3) v.currentTime = a.currentTime; };
  }

  _onFirstRender(context, options) {
    super._onFirstRender?.(context, options);
    const el = this.element;
    el.addEventListener("click", ev => this._click(ev));
    el.addEventListener("change", ev => this._change(ev.target));
    // the example follows the keyboard: a switch or a setting reached with Tab shows its own
    el.addEventListener("focusin", ev => {
      const t = ev.target, st = this.st; if (!t.matches?.(":focus-visible")) return;
      if (t.dataset.sw && st.sel !== t.dataset.sw) { st.sel = t.dataset.sw; st.show = ""; this.render(); }
      else if (t.dataset.me && st.meSel !== t.dataset.me) { st.meSel = t.dataset.me; this.render(); }
    });
    this._play();
  }

  _change(t) {
    const st = this.st;
    if (t.dataset.sw) { this.cur[t.dataset.sw] = t.checked; st.sel = t.dataset.sw; st.show = ""; }
    else if (t.name === "fs-level") { st.level = t.value; this._fill(); }
    else if (t.dataset.meKey) {
      const r = this.rows.find(x => x.key === t.dataset.meKey); if (!r) return;
      this.cur[r.key] = r.kind === "bool" ? t.value === "on" : t.value;
      if (r.key === "look") applyLook(this.cur.look);   // seen at once; put back if the window closes unsaved
    } else return;
    this.render();
  }
  _fill() { Object.assign(this.cur, LEVELS.find(l => l.id === this.st.level).set); this.st.show = ""; }

  async _click(ev) {
    const b = ev.target.closest("[data-act],[data-pick],[data-show],[data-me],[data-step],[data-play],[data-row]"), st = this.st; if (!b) return;
    const d = b.dataset;
    if (d.play) {
      this.element.querySelectorAll(".sw-btn.playing").forEach(x => x.classList.remove("playing"));
      b.classList.add("playing");
      try { await playSample(d.play); } catch (e) { console.warn("twod12 | sample", e); }
      return b.classList.remove("playing");
    }
    if (d.pick || d.row) { if (ev.target.closest(".sw-tog")) return; const k = d.pick ?? d.row; if (st.sel !== k) st.show = ""; st.sel = k; }
    else if (d.show) st.show = d.show;
    else if (d.me) st.meSel = d.me;
    else if (d.step) st.step = d.step;
    else if (d.act === "pause") { st.playing = !st.playing; }
    else if (d.act === "reset") this._fill();
    else if (d.act === "medef") { const r = this.rows.find(x => x.key === st.meSel); if (r) { this.cur[r.key] = r.def; if (r.key === "look") applyLook(r.def); } }
    else if (d.act === "next") st.step = st.steps[st.steps.indexOf(st.step) + 1] ?? st.step;
    else if (d.act === "back") st.step = st.steps[st.steps.indexOf(st.step) - 1] ?? st.step;
    else if (d.act === "later") return this.close();
    else if (d.act === "finish" || d.act === "all") return this._finish(d.act === "all");
    else return;
    this.render();
  }

  /** Save what this user was asked, note it as done, and close. all: the 2d12 Settings window opens after. */
  async _finish(all = false) {
    if (this.busy) return; this.busy = true;
    const steps = this.st.steps, rows = this.rows.filter(r => steps.includes(r.who === "world" ? "table" : "me"));
    const { reload, failed } = await saveRows(rows, this.cur, this.saved);
    if (failed.length) { this.busy = false; return this.render(); }   // it warned: the window stays, nothing is marked as done
    try {
      if (steps.includes("me")) await game.settings.set(F, "signedInMe", true);
      if (steps.includes("table")) await game.settings.set(F, "signedInTable", true);
    } catch (e) { console.warn("twod12 | first sign in: it will open again", e); }
    await this.close();
    if (all) openSettingsWindow();
    if (reload) await askReload();
  }

  /** Another GM finished the Table step while this window was open. */
  tableDone() {
    if (this.busy || !this.st.steps.includes("table")) return;
    this.st.steps = ["me"]; this.st.step = "me";
    this.render();
  }

  async close(options) { turn++; applyLook(lookNow()); return super.close(options); }   // a look tried and not saved goes back
}

const openNow = () => foundry.applications.instances?.get?.("twod12-first") ?? null;
const isGm = () => { try { return !!game.user.isGM && (game.user.can?.("SETTINGS_MODIFY") ?? true); } catch (e) { return false; } };
/** Open it (game.twod12.firstSignIn(): every step this user has, whatever was finished before). */
export function openFirstSignIn({ steps = isGm() ? ["table", "me"] : ["me"] } = {}) {
  const open = openNow();
  if (open) { open.bringToFront?.(); return open; }
  const W = globalThis.window ?? {}, app = new FirstSignIn({ steps, position: { width: Math.min(980, (W.innerWidth || 1280) - 40), height: Math.min(720, (W.innerHeight || 800) - 40) } });
  app.render(true);
  return app;
}
/** Pure: the steps still to ask. */
export const stepsToAsk = ({ gm, table, me }) => [...(gm && !table ? ["table"] : []), ...(me ? [] : ["me"])];

export function registerFirstSignIn() {
  game.settings.register(F, "signedInTable", { scope: "world", config: false, type: Boolean, default: false, onChange: v => { if (v) openNow()?.tableDone?.(); } });
  game.settings.register(F, "signedInMe", { scope: "client", config: false, type: Boolean, default: false });
  Hooks.once("ready", async () => {
    const ask = () => stepsToAsk({ gm: isGm(), table: readSetting("signedInTable") === true, me: readSetting("signedInMe") === true });
    if (!ask().length) return;
    // after the questions an update asks first (refresh.mjs: a pick window)
    const wait = ms => new Promise(r => setTimeout(r, ms));
    await wait(1500);
    while (globalThis.document?.querySelector(".pickwin")) await wait(500);
    const steps = ask(); if (steps.length) openFirstSignIn({ steps });
  });
}
