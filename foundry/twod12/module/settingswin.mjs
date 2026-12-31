// v0.0.801 (Lucas, 2026-12-16: "I like B [...] Build it"; the mockup foundry/mockups/settings-redesign/, layout A/B): the 2d12 settings window.
// Two tabs, Table (world settings; a user who may change them) and Me (client settings), a Quick setup of presets that show what they change, the
// groups of settingsui.mjs in a list at the left with a filter, a "changed" mark and Reset on each row, Save / Cancel. Foundry's Configure Settings
// keeps one button that opens it (the rows are taken out of Foundry's form on ready; if that fails, settingsui.mjs's accordions still show them).
// The pure part (the rows, the presets, the HTML) takes plain objects, so tools/tests/t553.mjs runs it without Foundry.
import { SETTINGS_GROUPS, settingsWindowState } from "./settingsui.mjs";
import { LEVELS } from "./autolevel.mjs";

const F = "twod12";
const ApplicationV2 = globalThis.foundry?.applications?.api?.ApplicationV2;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export const TABS = {
  world: { id: "world", label: "Table", who: "Set by the GM; the same for everyone." },
  client: { id: "client", label: "Me", who: "Saved in this browser only." }
};
/** Shown only to a GM, though they are client settings (a player has no use for them). */
export const GM_ONLY_KEYS = ["timeBar"];
export const PRESETS = {
  world: [
    { id: "hide", label: "Hide numbers from players", set: { hideEnemyDefenses: true, hideTargetDetails: true, rollDialogStats: "gm" } },
    ...LEVELS.map(l => ({ id: l.id, label: l.name, set: l.set })),   // v0.1.49: the first sign in's levels (it was one, "Full automation")
    { id: "def", label: "Defaults", defaults: true }
  ],
  client: [
    { id: "fast", label: "Fast testing", set: { rollAnim: false, hudSkipDialog: true, areaFx: "static", floatText: false, combatSfx: false } },
    { id: "show", label: "Full show", set: { rollAnim: true, hudSkipDialog: false, areaFx: "normal", floatText: true, combatSfx: true, mapMotion: true, triggerCallouts: true, highlightTraits: true, auraOutlines: true, carousel: true } },   // v0.0.816 (Lucas: "You decide"): every look and sound on
    { id: "def", label: "Defaults", defaults: true }
  ]
};

/** Pure: a setting's control kind from its registration (reg: Foundry's setting config, or a menu's with menu: true). */
export function kindOf(key, reg) {
  if (reg?.menu) return "menu";
  if (String(key).startsWith("group_") || reg?.type?.constructor?.name === "ColorField") return "color";
  if (reg?.type === Boolean) return "bool";
  if (reg?.type === Number) return "num";
  if (reg?.choices && Object.keys(reg.choices).length) return "sel";
  return "txt";
}

/** Pure: a color setting's value as "#rrggbb". Lucas's checklist on v0.0.835 ("the colors say 'isnt default' even though it is"): a ColorField
 *  setting reads back as Foundry's Color (a Number with .css), never equal to its default string; null and "" stay as they are. */
export function colorText(v) {
  if (v === null || v === undefined || v === "") return v;
  if (typeof v === "object" && typeof v.css === "string") return v.css.toLowerCase();
  if (typeof v === "number" || v instanceof Number) return `#${((Number(v) >>> 0) & 0xffffff).toString(16).padStart(6, "0")}`;
  return String(v).toLowerCase();
}
/** Pure: a setting's value as the window compares and shows it (a color as "#rrggbb"). */
export const plainValue = (r, v) => (r?.kind === "color" ? colorText(v) : v);

/** Pure: the rows from the groups and the registrations (get(key) gives a setting's config or a menu's, with menu: true). */
export function buildRows(get) {
  const rows = [];
  for (const g of SETTINGS_GROUPS) for (const key of g.keys) {
    const reg = get(key); if (!reg) continue;
    const kind = kindOf(key, reg);
    const def = kind === "color" ? colorText(reg.default ?? reg.type?.initial) : reg.default;
    rows.push({ key, kind, group: g.id, who: g.who, name: reg.name ?? key, hint: reg.hint ?? "", def, choices: reg.choices ?? null,
      range: reg.range ?? null, reload: !!reg.requiresReload, label: reg.label ?? "", icon: reg.icon ?? "", gmOnly: GM_ONLY_KEYS.includes(key) });
  }
  return rows;
}

/** Pure: the hint without the sentence the window shows as its own note. */
export const hintOf = r => (r.reload ? r.hint.replace(/\s*Reloads the page\.?$/, "") : r.hint);
/** Pure: a value said in words (the Off → On of a preset, the "default" of a mark). */
export function say(r, v) {
  if (r.kind === "bool") return v ? "On" : "Off";
  if (r.kind === "sel") return r.choices?.[v] ?? String(v);
  if (r.kind === "txt") return String(v).length > 24 ? "the starting list" : String(v);
  return String(v);
}
const same = (a, b) => (typeof a === "string" && typeof b === "string" ? a.toLowerCase() === b.toLowerCase() : a === b);
export const isChanged = (r, cur) => r.kind !== "menu" && !same(cur[r.key], r.def);
export const isUnsaved = (r, cur, saved) => r.kind !== "menu" && !same(cur[r.key], saved[r.key]);

/** Pure: the rows a user sees on a tab (gm: may change world settings and sees the GM's own client settings). */
export function visibleRows(rows, tab, gm) {
  return rows.filter(r => r.who === tab && (tab === "client" ? (gm || !r.gmOnly) : gm));
}
/** Pure: the values a preset sets on a tab (Defaults: every visible row's default but the table's state). */
export function presetSet(p, rows) {
  if (!p.defaults) return { ...p.set };
  const o = {};
  for (const r of rows) if (r.kind !== "menu") o[r.key] = r.def;
  return o;
}
/** Pure: what a preset would change: [[key, value]] whose value differs from the current one. */
export const presetDiff = (p, rows, cur) => Object.entries(presetSet(p, rows)).filter(([k, v]) => rows.some(r => r.key === k) && !same(cur[k], v));

const hl = (t, f) => {
  const e = esc(t); if (!f) return e;
  const i = String(t).toLowerCase().indexOf(f);
  return i < 0 ? e : esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + f.length)) + "</mark>" + esc(t.slice(i + f.length));
};
function controlHtml(r, v) {
  const k = esc(r.key);
  if (r.kind === "bool") return `<label class="sw-tog"><input type="checkbox" data-k="${k}"${v ? " checked" : ""}><i></i><span>${v ? "On" : "Off"}</span></label>`;
  if (r.kind === "num") {
    const g = r.range;
    return `<div class="sw-num">${g ? `<span class="sw-rng">${g.min}</span><input type="range" data-k="${k}" min="${g.min}" max="${g.max}" step="${g.step ?? 1}" value="${esc(v)}"><span class="sw-rng">${g.max}</span>` : ""}<input type="number" data-k="${k}"${g ? ` min="${g.min}" max="${g.max}" step="${g.step ?? 1}"` : ""} value="${esc(v)}"></div>`;
  }
  if (r.kind === "sel") return `<select class="sw-sel" data-k="${k}">${Object.entries(r.choices).map(([c, l]) => `<option value="${esc(c)}"${c === v ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  if (r.kind === "color") return `<div class="sw-col"><code>${esc(v)}</code><input type="color" data-k="${k}" value="${esc(v)}"></div>`;
  if (r.kind === "txt") return `<input class="sw-txt" type="text" data-k="${k}" value="${esc(v)}">`;
  return `<button class="sw-btn" type="button" data-menu="${k}">${r.icon ? `<i class="${esc(r.icon)}" aria-hidden="true"></i> ` : ""}${esc(r.label || r.name)}</button>`;
}
function rowHtml(r, st) {
  const ch = isChanged(r, st.cur), un = isUnsaved(r, st.cur, st.saved);
  const mark = ch ? `<div class="sw-mark"><b>changed</b>${un ? ", not saved" : ""} (default ${esc(say(r, r.def))})<button type="button" class="sw-link" data-reset="${esc(r.key)}">Reset</button></div>`
    : un ? `<div class="sw-mark">not saved</div>` : "";
  return `<div class="sw-row${r.kind === "txt" ? " wide" : ""}"><div><div class="sw-nm">${hl(r.name, st.filter)}</div><div class="sw-hint">${hl(hintOf(r), st.filter)}</div>${r.reload ? `<div class="sw-note">Reloads the page when saved.</div>` : ""}</div><div class="sw-ctl">${controlHtml(r, st.cur[r.key])}${mark}</div></div>`;
}

/**
 * Pure: the window's HTML. st: { rows, gm, tab, group, preset, filter, cur, saved }. Returns { html, tab, group } (the tab and group it drew,
 * which may differ from st's when they don't apply to this user).
 */
export function windowHtml(st) {
  const tabs = st.gm ? ["world", "client"] : ["client"];
  const tab = tabs.includes(st.tab) ? st.tab : tabs[0];
  const rows = visibleRows(st.rows, tab, st.gm);
  const groups = SETTINGS_GROUPS.filter(g => g.who === tab && rows.some(r => r.group === g.id));
  const group = groups.some(g => g.id === st.group) ? st.group : groups[0]?.id;
  const f = String(st.filter ?? "").trim().toLowerCase();
  const hit = r => !f || `${r.name} ${r.hint}`.toLowerCase().includes(f);
  const inGroup = id => rows.filter(r => r.group === id);
  const S = { ...st, filter: f };

  const tabsHtml = `<nav class="sw-tabs">${tabs.map(t => `<button type="button" class="sw-tab${t === tab ? " on" : ""}" data-tab="${t}">${TABS[t].label}</button>`).join("")}<span class="sw-who">${esc(TABS[tab].who)}</span></nav>`;

  const presets = PRESETS[tab];
  const open = presets.find(p => p.id === st.preset);
  let quick = `<div class="sw-line"><span class="sw-lbl">Quick setup</span>${presets.map(p => {
    const n = presetDiff(p, rows, st.cur).length;
    return `<button type="button" class="sw-preset${p === open ? " open" : ""}" data-preset="${p.id}">${esc(p.label)} <small class="${n ? "" : "ok"}">${n ? `changes ${n}` : "matches"}</small></button>`;
  }).join("")}</div>`;
  if (open) {
    const diff = presetDiff(open, rows, st.cur), all = open.defaults ? diff : Object.entries(presetSet(open, rows)).filter(([k]) => rows.some(r => r.key === k));
    const lines = all.map(([k, v]) => {
      const r = rows.find(x => x.key === k), keep = same(st.cur[k], v), g = SETTINGS_GROUPS.find(x => x.id === r.group);
      return `<tr class="${keep ? "same" : ""}"><td>${esc(r.name)}</td><td class="g">${esc(g?.label)}</td><td class="v">${keep ? `already ${esc(say(r, v))}` : `${esc(say(r, st.cur[k]))} → <b>${esc(say(r, v))}</b>`}</td></tr>`;
    }).join("");
    const lead = diff.length ? `<b>${esc(open.label)}</b> would change ${diff.length} ${diff.length === 1 ? "setting" : "settings"}:` : `Your settings already match <b>${esc(open.label)}</b>.`;
    quick += `<div class="sw-preview"><p>${lead}</p>${lines ? `<table>${lines}</table>` : ""}<div class="sw-do">${diff.length ? `<button type="button" class="sw-btn go" data-apply="${open.id}">Apply</button>` : ""}<button type="button" class="sw-link" data-preset="${open.id}">Close</button>${diff.length ? `<span>Nothing is saved until you press Save.</span>` : ""}</div></div>`;
  }

  const side = groups.map(g => {
    const list = inGroup(g.id), n = list.filter(r => isChanged(r, st.cur)).length, h = list.filter(hit).length;
    return `<button type="button" class="sw-grp${!f && g.id === group ? " on" : ""}${f && !h ? " none" : ""}" data-group="${g.id}">${esc(g.label)}${f ? (h ? `<small>${h} found</small>` : "") : n ? `<small>${n} changed</small>` : ""}</button>`;
  }).join("");

  let pane = "";
  for (const g of f ? groups : groups.filter(x => x.id === group)) {
    const list = inGroup(g.id), shown = list.filter(hit); if (!shown.length) continue;
    const n = list.filter(r => isChanged(r, st.cur)).length;
    pane += `<div class="sw-head"><h2>${esc(g.label)}</h2>${g.desc ? `<p>${esc(g.desc)}</p>` : ""}<button type="button" class="sw-link" data-resetgroup="${g.id}"${n ? "" : " disabled"}>Reset group</button></div><div class="sw-rows">${shown.map(r => rowHtml(r, S)).join("")}</div>`;
  }
  if (f) {
    const other = tabs.find(t => t !== tab);
    const n = other ? visibleRows(st.rows, other, st.gm).filter(hit).length : 0;
    if (!pane) pane = `<div class="sw-empty">No setting here matches "${esc(st.filter.trim())}".</div>`;
    if (n) pane += `<div class="sw-else">${n} more in <button type="button" class="sw-link" data-tab="${other}">${TABS[other].label}</button></div>`;
  }

  const n = st.rows.filter(r => (r.who !== "world" || st.gm) && isUnsaved(r, st.cur, st.saved)).length;
  const foot = `<footer class="sw-foot"><span class="sw-count">${n ? `<b>${n} ${n === 1 ? "change" : "changes"} not saved</b>` : "No changes to save"}</span><button type="button" class="sw-btn" data-foot="cancel"${n ? "" : " disabled"}>Cancel</button><button type="button" class="sw-btn go" data-foot="save"${n ? "" : " disabled"}>Save</button></footer>`;

  const html = `${tabsHtml}<div class="sw-quick">${quick}</div><div class="sw-body"><div class="sw-side"><input class="sw-filter" type="search" placeholder="Filter settings" aria-label="Filter settings" value="${esc(st.filter ?? "")}"><div class="sw-groups">${side}</div></div><div class="sw-pane">${pane}</div></div>${foot}`;
  return { html, tab, group };
}

// ---- Foundry -----------------------------------------------------------------------------------------------------------------------------

export const regOf = key => {
  const s = game.settings.settings.get(`${F}.${key}`);
  if (s) return s;
  const m = game.settings.menus?.get?.(`${F}.${key}`);
  return m ? { ...m, menu: true } : null;
};
const mayWorld = () => { try { return game.user.can?.("SETTINGS_MODIFY") ?? game.user.isGM; } catch (e) { return !!game.user?.isGM; } };
export const readSetting = key => { try { return game.settings.get(F, key); } catch (e) { return undefined; } };

/** Write the rows whose value changed (cur) and read them back into saved. Returns { reload: one of them needs it, failed: the rows not saved (each warned) }. */
export async function saveRows(rows, cur, saved) {
  let reload = false; const failed = [];
  for (const r of rows.filter(x => isUnsaved(x, cur, saved))) {
    try { await game.settings.set(F, r.key, cur[r.key]); saved[r.key] = plainValue(r, readSetting(r.key)); if (r.reload) reload = true; }
    catch (e) { failed.push(r); console.warn("twod12 | settings window: could not save", r.key, e); ui.notifications?.warn?.(`${r.name}: not saved.`); }
  }
  return { reload, failed };
}
export async function askReload() {
  const { pickConfirm } = await import("./pickwindow.mjs");
  if (await pickConfirm({ title: "2d12 Settings", text: "Reload the page?", note: "A setting you saved takes effect after a reload.", confirm: "Reload now", cancel: "Later" })) globalThis.location?.reload();
}

export class SettingsWindow extends (ApplicationV2 ?? class {}) {
  static DEFAULT_OPTIONS = { id: "twod12-settings", classes: ["twod12", "t12-setwin"], window: { title: "2d12 Settings", resizable: true }, position: { width: 900, height: 720 } };

  constructor(o = {}) {
    super(o);
    this.rows = buildRows(regOf);
    this.saved = {};
    for (const r of this.rows) if (r.kind !== "menu") this.saved[r.key] = plainValue(r, readSetting(r.key));
    this.cur = { ...this.saved };
    this.st = { tab: mayWorld() ? "world" : "client", group: "", preset: "", filter: "" };
  }

  async _renderHTML() {
    const out = windowHtml({ rows: this.rows, gm: mayWorld(), ...this.st, cur: this.cur, saved: this.saved });
    this.st.tab = out.tab; this.st.group = out.group;
    const div = document.createElement("div");
    div.className = "sw";
    div.innerHTML = out.html;
    return div;
  }

  _replaceHTML(result, content) {
    const pane = content.querySelector(".sw-pane")?.scrollTop ?? 0, focus = content.querySelector(":focus");
    const fpos = focus?.classList?.contains("sw-filter") ? focus.selectionStart : null;
    content.replaceChildren(result);
    const p = content.querySelector(".sw-pane"); if (p) p.scrollTop = pane;
    if (fpos != null) { const fi = content.querySelector(".sw-filter"); fi?.focus(); try { fi.setSelectionRange(fpos, fpos); } catch (e) { /* search input */ } }
  }

  _onFirstRender(context, options) {
    super._onFirstRender?.(context, options);
    const el = this.element;
    el.addEventListener("click", ev => this._click(ev));
    el.addEventListener("change", ev => {
      const t = ev.target, k = t?.dataset?.k; if (!k) return;
      const r = this.rows.find(x => x.key === k); if (!r) return;
      this.cur[k] = r.kind === "bool" ? t.checked : r.kind === "num" ? Number(t.value) : t.value;
      this.render();
    });
    el.addEventListener("input", ev => {
      const t = ev.target;
      if (t.classList?.contains("sw-filter")) { this.st.filter = t.value; this.render(); }
      else if (t.type === "range") { const n = t.parentElement?.querySelector("input[type=number]"); if (n) n.value = t.value; }
    });
  }

  async _click(ev) {
    const t = ev.target.closest("[data-tab],[data-group],[data-preset],[data-apply],[data-reset],[data-resetgroup],[data-foot],[data-menu]");
    if (!t || t.disabled) return;
    const d = t.dataset, st = this.st;
    const tabRows = () => visibleRows(this.rows, st.tab, mayWorld());
    if (d.tab) { st.tab = d.tab; st.preset = ""; }
    else if (d.group) { st.group = d.group; st.filter = ""; }
    else if (d.preset) st.preset = st.preset === d.preset ? "" : d.preset;
    else if (d.apply) { const p = PRESETS[st.tab].find(x => x.id === d.apply); for (const [k, v] of presetDiff(p, tabRows(), this.cur)) this.cur[k] = v; st.preset = ""; }
    else if (d.reset) { const r = this.rows.find(x => x.key === d.reset); if (r) this.cur[r.key] = r.def; }
    else if (d.resetgroup) { for (const r of tabRows()) if (r.group === d.resetgroup && r.kind !== "menu") this.cur[r.key] = r.def; }
    else if (d.menu) { const m = game.settings.menus?.get?.(`${F}.${d.menu}`); if (m?.type) new m.type().render(true); return; }
    else if (d.foot === "cancel") { this.cur = { ...this.saved }; }
    else if (d.foot === "save") return this._save();
    this.render();
  }

  async _save() {
    const gm = mayWorld();
    const todo = this.rows.filter(r => (r.who !== "world" || gm) && isUnsaved(r, this.cur, this.saved));
    const { reload } = await saveRows(todo, this.cur, this.saved);
    this.cur = { ...this.cur, ...Object.fromEntries(todo.map(r => [r.key, this.saved[r.key]])) };
    this.render();
    if (reload) await askReload();
  }
}

/** The Configure Settings button (ApplicationV2 that opens the window and closes). */
class SettingsWindowMenu extends (ApplicationV2 ?? class {}) {
  async render() { openSettingsWindow(); return this; }
}
export function openSettingsWindow() {
  const open = foundry.applications.instances?.get?.("twod12-settings");
  if (open) { open.bringToFront?.(); return open; }
  return new SettingsWindow().render(true);
}

export function registerSettingsWindow() {
  game.settings.registerMenu(F, "settingsWindow", { name: "2d12 Settings", label: "Open 2d12 Settings", hint: "Every 2d12 setting, in one window.", icon: "fa-solid fa-sliders", type: SettingsWindowMenu, restricted: false });
  // every 2d12 setting is registered by ready: the grouped ones leave Foundry's own form (the window shows them)
  Hooks.once("ready", () => {
    let n = 0;
    for (const g of SETTINGS_GROUPS) for (const key of g.keys) {
      const s = game.settings.settings.get(`${F}.${key}`);
      if (!s) continue;
      try { s.config = false; if (s.config === false) n++; } catch (e) { /* frozen: the accordions show it */ }
    }
    settingsWindowState.hidden = n > 0;
  });
}
