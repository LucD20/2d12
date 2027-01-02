// Made by foundry/live-tests/build.mjs from runner.mjs and recipes-a.mjs, recipes-b.mjs, recipes-c.mjs, recipes-d.mjs, recipes-e.mjs, recipes-f.mjs, recipes-g.mjs, recipes-h.mjs, recipes-i.mjs: don't edit it here.
const RUNNER = /* ======== runner.mjs */ (() => { const __x = {};
// The live test runner: it runs inside Lucas's own Foundry (V14, the 2d12 system), in a scene of its own, and answers with one report to paste back.
// README.md says how it is run, how a recipe is written and what each helper of `t` does. build.mjs joins this file and the recipes into dist/.
// It imports nothing by itself: the system's modules are loaded at run time, by the address Foundry loaded them from (importer below).
// What Lucas reads (the panel) is in Brazilian Portuguese; the report and the code are in English.

const SYS = "twod12", FLAG = "liveTest", KEY = "twod12-live-tests", TESTED = "0.1.90";
const GRID = 100, COLS = 30, ROWS = 20;   // the scene of the tests: 30 x 20 squares of 100 px, the first one is (0, 0)
const LIMIT = 30000, REPORT_MAX = 20000;
/** Dice So Nice throws one roll after another, and the system waits for each: what a recipe must see comes that much later (his fifth report: 8 s weren't enough). */
const thrown = ms => { const d = globalThis.game?.dice3d; return d && (typeof d.isEnabled !== "function" || d.isEnabled()) ? ms : 0; };

/* ================================================================ small pieces */
class Broke extends Error {}      // the script could not do the step
class Skip extends Error {}       // the part doesn't apply here
class Halt extends Error {}       // out of time, or stopped
class End extends Error {}        // the part ends here, its checks already say why
const rest = ms => new Promise(r => setTimeout(r, ms));
const cut = (s, n) => { const x = String(s ?? "").replace(/\s+/g, " ").trim(); return x.length > n ? `${x.slice(0, n - 1)}\u2026` : x; };
const json = v => { try { return JSON.stringify(v, (k, x) => (x instanceof Set ? [...x] : x instanceof Map ? [...x] : typeof x === "function" ? undefined : x)); } catch (e) { return undefined; } };
/** A value as the report shows it. */
const show = v => { try { return typeof v === "string" ? v : v === undefined ? "undefined" : cut(v?.documentName ? `${v.documentName} ${v.name ?? v.id}` : v?.nodeType === 1 ? `<${v.localName} class="${v.className}">` : v instanceof Error ? `${v.name}: ${v.message}` : json(v) ?? String(v), 300); } catch (e) { return "something that can't be shown"; } };
/** Whatever was thrown, as an Error (a recipe, or a library, may throw a word or nothing at all). */
const asError = e => (e instanceof Error || (e && typeof e === "object" && typeof e.message === "string") ? e : new Error(`something was thrown that is no Error: ${show(e)}`));
/** What a promise answers, or an error once this time is over: nothing the runner waits for may hold a run for ever. */
const within = (p, ms, what) => { let id; return Promise.race([Promise.resolve(p), new Promise((_, no) => { id = setTimeout(() => no(new Error(`${what}: not done in ${Math.round(ms / 1000)} s`)), ms); })]).finally(() => clearTimeout(id)); };
const plain = v => { const x = typeof v?.toObject === "function" ? v.toObject() : v, s = json(x); return s === undefined ? undefined : JSON.parse(s); };
/** Equal by value. Two things that JSON can't write (a token, an object of the map) are the same only when they are one. */
const same = (a, b) => { if (a === b) return true; const x = json(a), y = json(b); return x !== undefined && x === y; };
const list = c => (!c ? [] : Array.isArray(c) ? [...c] : Array.isArray(c.contents) ? [...c.contents] : [...c]);
/** An element's words as they are written (textContent): a style's capitals and what is folded away don't change them, so they are the same in Foundry and on the bench. */
const text = el => String(el?.textContent ?? "").replace(/\s+/g, " ").trim();
/** The words as the screen shows them (innerText: a style's capitals, no hidden words). */
const seenText = el => String(el?.innerText ?? el?.textContent ?? "").replace(/\s+/g, " ").trim();

/* ================================================================ the system's own modules, the same copies Foundry runs */
/**
 * A module is one per address, query string included, so a second address would be a second copy of the system with its own state. The entry script's
 * tag says where the system was loaded from; a relative import inside it drops the entry's query, so "hud" is <that folder>/hud.mjs. When the page's
 * own list of loaded files has that file only under another address (a query), that one is used.
 */
function importer() {
  const entry = String(game.system?.esmodules ? [...game.system.esmodules][0] ?? "" : "").split("/").at(-1) || "twod12.mjs", bare = u => String(u).split(/[?#]/)[0], cache = new Map();
  const tag = [...(document.querySelectorAll("script[src]") ?? [])].map(s => s.src || s.getAttribute("src")).filter(u => bare(u).endsWith(`${SYS}/module/${entry}`))[0] ?? null;
  const base = new URL(tag ?? foundry.utils.getRoute(`systems/${SYS}/module/${entry}`), document.baseURI || globalThis.location?.href);
  const loaded = () => { try { return performance.getEntriesByType("resource").map(e => e.name); } catch (e) { return []; } };
  const address = name => {
    const file = String(name).replace(/\.mjs$/, ""), own = file === entry.replace(/\.mjs$/, "") ? base.href : new URL(`./${file}.mjs`, bare(base.href)).href;
    const seen = [...new Set(loaded().filter(u => bare(u) === bare(own)))];
    return seen.length && !seen.includes(own) ? seen[0] : own;
  };
  const load = async name => { const a = address(name); if (!cache.has(a)) cache.set(a, import(a)); return cache.get(a); };
  return {
    base: bare(base.href).replace(/[^/]*$/, ""), address, load, tag,
    /** "" when the module read here is the one Foundry runs; else what differs. hud.mjs leaves itself on globalThis, combat.mjs's class is in CONFIG. */
    async check() {
      if (globalThis.__twod12Hud && (await load("hud")) !== globalThis.__twod12Hud) return `hud.mjs at ${address("hud")} is not the copy the system runs`;
      const C = CONFIG.Combat?.documentClass, mine = (await load("combat")).TwoD12Combat;
      return C && mine && C !== mine ? `combat.mjs at ${address("combat")} is not the copy the system runs` : "";
    }
  };
}

/* ================================================================ what is kept across F5 (this browser, this world) */
function store(name = "") {
  const key = `${KEY}.${game.world?.id ?? "world"}${name ? `.${name}` : ""}`;
  const read = () => { try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? {}; } catch (e) { return {}; } };
  return { key, read, write(o) { const x = { ...o, at: Date.now() }; localStorage.setItem(key, JSON.stringify(x)); return x; }, patch(o) { try { return this.write({ ...read(), ...o }); } catch (e) { return null; } }, clear() { localStorage.removeItem(key); } };
}
/**
 * One run at a time in this browser: two tabs of the same world share the copy of his settings, so a second run would take the first one's settings for his.
 * The tab that runs says so every 2 s, and answers another tab that asks (a hidden tab's timers sleep, its answers don't). A tab that was closed or
 * loaded again lets go of it at once; one that died is waited for 75 s, but by itself. A tab that slept and lost it notices, and touches nothing more.
 */
class Lock {
  constructor() {
    this.store = store("lock"); this.page = Math.random().toString(36).slice(2); this.held = false;
    try { this.tab = sessionStorage.getItem(`${KEY}.tab`) || this.page; sessionStorage.setItem(`${KEY}.tab`, this.tab); } catch (e) { this.tab = this.page; }
    try { this.air = new BroadcastChannel(this.store.key); this.air.onmessage = ev => { const d = ev.data ?? {}; if (d.ask && d.ask !== this.page && this.held) this.air.postMessage({ yes: d.ask }); if (d.yes === this.page) this.answered = true; }; } catch (e) { this.air = null; }
    this.go = () => this.release();
  }
  /** "" when this tab may run; else why it may not: "running" (another tab answered) or "recent" (one that may still live). */
  async take() {
    if (this.held && !this.lost()) return "";
    const l = this.store.read(), now = Date.now();
    this.answered = false; if (this.air) { this.air.postMessage({ ask: this.page }); for (let i = 0; i < 8 && !this.answered; i++) await rest(50); }
    if (this.answered) return "running";
    if (l.page && l.page !== this.page && l.tab !== this.tab && now - l.at < 75000 && now >= l.at) return "recent";
    const mark = () => { try { this.store.write({ page: this.page, tab: this.tab, at: Date.now() }); } catch (e) { /* full: the run's own copy decides */ } };
    mark(); await rest(30); if (this.lost()) return "running";
    this.held = true; clearInterval(this.beat); this.beat = setInterval(() => { if (this.lost()) clearInterval(this.beat); else mark(); }, 2000); window.addEventListener("pagehide", this.go); return "";
  }
  /** Another tab took it while this one slept. */
  lost() { const l = this.store.read(); return !!l.page && l.page !== this.page; }
  release() { clearInterval(this.beat); window.removeEventListener("pagehide", this.go); if (this.held && !this.lost()) this.store.clear(); this.held = false; }
  close() { this.release(); try { this.air?.close(); } catch (e) { /* none */ } }
}

/* ================================================================ his settings, clock, flags: taken first, put back */
// Never touched, neither saved nor put back: the Test checklist's own answers (he may answer while this runs)
const HANDS_OFF = new Set(["testResults"]), FLAGS = [SYS, "core", "world"];
const ownFlags = () => Object.fromEntries(FLAGS.filter(k => game.user.flags?.[k]).map(k => [k, plain(game.user.flags[k])]));
const CORE = ["uiConfig", "sheetThemes", "combatTrackerConfig", "rollMode", "diceConfiguration", "tokenAutoRotate", "dynamicTokenRingFitMode", "gridDiagonals"];
const regs = () => game.settings.settings;   // "namespace.key" -> its registration
const splitKey = k => { const i = String(k).indexOf("."); return i < 0 ? [SYS, String(k)] : [k.slice(0, i), k.slice(i + 1)]; };
const readSetting = id => { const [ns, k] = splitKey(id); return plain(game.settings.get(ns, k)); };
function takeSnapshot() {
  const s = { settings: {}, flags: {}, local: {}, clock: Number(game.time?.worldTime) || 0, sidebar: null };
  for (const id of regs().keys()) {
    const [ns, k] = splitKey(id);
    if (!(ns === SYS ? !HANDS_OFF.has(k) : ns === "core" && CORE.includes(k))) continue;
    try { const v = readSetting(id); if (v !== undefined) s.settings[id] = v; } catch (e) { /* it can't be read, so nothing here changes it */ }
  }
  Object.assign(s.flags, ownFlags());
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith(`${SYS}.`) && !regs().has(k)) s.local[k] = localStorage.getItem(k); } } catch (e) { /* no storage */ }
  try { s.sidebar = { expanded: ui.sidebar.expanded, tab: ui.sidebar.tabGroups?.primary ?? null }; } catch (e) { /* no sidebar */ }
  return s;
}
/**
 * Puts back what differs from the snapshot, and only that; the names of what could not be put back (`failed`: the ids of its settings).
 * wrote: after a crash, what the run itself left behind (Runner#watch). What has another value by now was changed by Lucas since: it stays, and goes in `kept`.
 */
async function putBack(s, { settings = s?.settings, clock = true, sidebar = true, wrote = null, kept = [] } = {}) {
  const bad = Object.assign([], { failed: [] });
  if (!s) return bad;
  const his = (id, now) => wrote && !(wrote.settings?.[id] ?? []).some(v => same(v, now));
  for (const [id, was] of Object.entries(settings ?? {})) {
    if (!regs().has(id)) continue;
    try {
      const now = readSetting(id); if (same(now, was)) continue;
      if (his(id, now)) { kept.push(`${id}: it was ${cut(show(was), 60)}, it is ${cut(show(now), 60)}`); continue; }
      await within(game.settings.set(...splitKey(id), was), 15000, `the setting ${id}`); if (!same(readSetting(id), was)) { bad.push(`setting ${id}`); bad.failed.push(id); }
    } catch (e) { bad.push(`setting ${id}: ${asError(e).message}`); bad.failed.push(id); }
  }
  for (const scope of FLAGS) {
    const now = game.user.flags?.[scope] ?? {}, was = s.flags?.[scope] ?? {};
    for (const k of new Set([...Object.keys(now), ...Object.keys(was)])) {
      if (same(plain(now[k]), was[k]) || (wrote && !same(plain(now[k]), wrote.flags?.[scope]?.[k]))) continue;
      try { if (k in now) await game.user.unsetFlag(scope, k); if (k in was) await game.user.setFlag(scope, k, was[k]); } catch (e) { bad.push(`user flag ${scope}.${k}: ${asError(e).message}`); }
    }
  }
  if (s.local) try {
    const now = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith(`${SYS}.`) && !regs().has(k)) now.push(k); }
    for (const k of now) if (!(k in s.local)) localStorage.removeItem(k);
    for (const [k, v] of Object.entries(s.local)) if (localStorage.getItem(k) !== v) localStorage.setItem(k, v);
  } catch (e) { /* no storage */ }
  if (clock && Number.isFinite(s.clock) && Number(game.time?.worldTime) !== s.clock) {
    if (wrote && Number(game.time.worldTime) !== wrote.clock) kept.push(`the world's clock: it was ${s.clock}, it is ${game.time.worldTime}`);
    else try { await within(game.time.set(s.clock), 15000, "the world's clock"); } catch (e) { bad.push(`the world's clock: ${asError(e).message}`); }
  }
  if (sidebar && s.sidebar) try { if (s.sidebar.tab && ui.sidebar.tabGroups?.primary !== s.sidebar.tab) ui.sidebar.changeTab(s.sidebar.tab, "primary"); if (ui.sidebar.expanded !== s.sidebar.expanded) ui.sidebar.toggleExpanded(s.sidebar.expanded); } catch (e) { bad.push(`the sidebar: ${asError(e).message}`); }
  return bad;
}
/** What each test starts from: the settings of the 2d12 settings window (keys: settingsui.mjs's groups) at their defaults, but for the ones that need a
 *  reload; no dice animation, the test list closed, Foundry's two color schemes dark. So a test reads the same in every world; his own values come back at the end. */
function baseSettings(keys = []) {
  const out = {};
  for (const [id, r] of regs()) { const [ns, k] = splitKey(id); if (ns === SYS && (r?.config || keys.includes(k)) && !r.requiresReload && !HANDS_OFF.has(k) && r.default !== undefined) out[id] = plain(r.default); }
  for (const [k, v] of [["rollAnim", false], ["testChecklist", false], ["momentum", regs().get(`${SYS}.momentum`)?.default ?? 0], ["hudFolded", false], ["stackPos", {}]]) if (regs().has(`${SYS}.${k}`)) out[`${SYS}.${k}`] = v;
  if (regs().has("core.uiConfig")) { const c = readSetting("core.uiConfig") ?? {}; out["core.uiConfig"] = { ...c, colorScheme: { ...(c.colorScheme ?? {}), interface: "dark", applications: "dark" } }; }
  return out;
}

/* ================================================================ the documents: ours are marked, his are never written */
const TOP = { Actor: "actors", Item: "items", Combat: "combats", ChatMessage: "messages", JournalEntry: "journal", Macro: "macros", RollTable: "tables", Playlist: "playlists", Cards: "cards", Folder: "folders" };
const IN_SCENE = { Token: "tokens", Region: "regions", Drawing: "drawings", Tile: "tiles", AmbientLight: "lights", AmbientSound: "sounds", Wall: "walls", Note: "notes" };
// Foundry 14's own list (CONST.ALL_DOCUMENT_TYPES), written out too, so that none is missed. A Setting has its own guard (Runner#watch), a User the one below;
// FogExploration is what Foundry keeps of a map that somebody saw: it is written by looking, and goes with its scene.
const INNER = ["ActiveEffect", "ActorDelta", "Combatant", "CombatantGroup", "RegionBehavior", "JournalEntryPage", "JournalEntryCategory", "TableResult", "PlaylistSound", "Card", "Level", "Adventure", "User"];
const ALL = [...new Set([...Object.keys(TOP), ...Object.keys(IN_SCENE), ...INNER, "Scene", ...(globalThis.CONST?.ALL_DOCUMENT_TYPES ?? [])])].filter(k => !["Setting", "FogExploration"].includes(k));
class Keeper {
  constructor() { this.on = []; this.mine = new Set(); this.made = []; this.blocked = []; this.free = 0; this.asking = false; this.scene = null; this.sweeps = 0; }
  parentOf(d) { return (d?.documentName === "Actor" ? d.token ?? d.parent : d?.parent) ?? null; }
  /** Is this document the runner's: itself, or what it is part of, marked or seen being made? */
  ours(d) { for (let x = d, i = 0; x && i < 8; x = this.parentOf(x), i++) if (x.flags?.[SYS]?.[FLAG] || this.mine.has(x.uuid) || (this.scene && x === this.scene)) return true; return false; }
  start() {
    const no = (op, d) => { if (this.blocked.length < 200) this.blocked.push(`${op} ${d?.documentName ?? "?"} "${d?.name ?? d?.id ?? "?"}"`); return false; };
    const packed = (d, o) => !!(d?.pack || o?.pack);
    for (const type of ALL) {
      const add = (h, f) => this.on.push([h, Hooks.on(h, f)]);
      add(`preCreate${type}`, (doc, data, options) => {
        const parent = this.parentOf(doc) ?? options?.parent ?? null;
        // while Lucas is asked something the world is his: what he makes in the sidebar is his own; the chat, a combat and this scene are the test's
        if (this.asking && !parent && !["ChatMessage", "Combat"].includes(type)) return;
        if (packed(doc, options) || (parent && !this.ours(parent))) return this.asking ? undefined : no("create", { documentName: type, name: `${data?.name ?? ""} in ${parent?.name ?? doc?.pack ?? "?"}` });
        if (type in TOP || type in IN_SCENE) try { doc.updateSource({ flags: { [SYS]: { [FLAG]: true } } }); } catch (e) { /* the create hook below still sees it */ }
      });
      // Only what this page made is the runner's: the hook above has marked it. A document without the mark was made in another window of his world (this hook runs in every one),
      // or by the connected player, whose lines in the chat are the test's.
      add(`create${type}`, (doc, options, who) => { if (packed(doc) || !(type in TOP || type in IN_SCENE)) return; const p = this.parentOf(doc), player = this.player && type === "ChatMessage" && !!who && who !== game.user?.id; if (p ? !this.ours(p) : !doc.flags?.[SYS]?.[FLAG] && !player) return; this.mine.add(doc.uuid); this.made.push({ type, id: doc.id, at: performance.now() }); });
      // his own User: its flags may change (they are put back); its character, color or role never
      const flagsOnly = (doc, ch) => type === "User" && doc?.id === game.user?.id && Object.keys(ch ?? {}).every(k => k === "_id" || k === "flags" || k.startsWith("flags."));
      for (const op of ["Update", "Delete"]) add(`pre${op}${type}`, (doc, ch) => (this.free || this.asking || (!doc?.pack && this.ours(doc)) || (op === "Update" && flagsOnly(doc, ch)) ? undefined : no(op.toLowerCase(), doc)));
    }
  }
  stop() { for (const [h, id] of this.on) Hooks.off(h, id); this.on = []; }
  /** The runner's own change to something of his (the scene he had active, viewed again). */
  async allow(f) { this.free++; try { return await f(); } finally { this.free--; } }
  left(scene = this.scene) {
    const out = [];
    for (const [type, coll] of Object.entries(TOP)) for (const d of list(game[coll])) if (this.ours(d)) out.push(d);
    for (const [, coll] of Object.entries(IN_SCENE)) for (const d of list(scene?.[coll])) out.push(d);
    return out;
  }
  /** Deletes everything of the runner's but its scene. A combat first: its end still writes to its creatures, so they wait for it. The guard stays up
   *  meanwhile: what the system writes at a combat's end reaches the runner's own documents only. A sweep that was given up (a time-out) deletes nothing of a later test. */
  async sweep({ settle = 400 } = {}) {
    const bad = [], turn = ++this.sweeps, late = () => { if (turn !== this.sweeps) throw new Error("this cleaning was given up"); };
    const drop = async d => { late(); if (!this.ours(d)) return; try { await d.delete(); } catch (e) { if (game[TOP[d.documentName]]?.get?.(d.id)) bad.push(`${d.documentName} ${d.name ?? d.id}: ${asError(e).message}`); } };
    const combats = list(game.combats).filter(c => this.ours(c)); bad.fights = combats.filter(c => c.started && list(c.combatants).some(x => x.actor?.type === "character")).length;
    if (combats.length) { await rest(settle); for (const c of combats) await drop(c); await rest(settle * 2); }
    late(); if (this.scene) for (const [type, coll] of Object.entries(IN_SCENE)) { const ids = list(this.scene[coll]).map(d => d.id); if (ids.length) try { await this.scene.deleteEmbeddedDocuments(type, ids); } catch (e) { bad.push(`${type}: ${asError(e).message}`); } late(); }
    for (const coll of ["messages", "actors", "items", "journal", "macros", "tables", "playlists", "cards", "folders"]) for (const d of list(game[coll]).filter(x => this.ours(x))) { try { if (d.sheet?.rendered) await within(d.sheet.close({ animate: false }), 2000, "its sheet"); } catch (e) { /* closed */ } await drop(d); }
    return bad;
  }
}

/* ================================================================ the console, while tests run */
class Ear {
  constructor(base = "") { this.log = []; this.base = base; this.off = []; }
  /** Whose error it is: the system's when any line of it is; else the topmost file it names. */
  whose(said, stack = "") {
    const s = `${said}\n${stack}`;
    if (/systems\/twod12\/|^\s*twod12 \|/m.test(s) || (this.base && s.includes(this.base))) return "system";
    for (const line of String(stack).split("\n")) { const m = /\/modules\/([\w-]+)\//.exec(line); if (m) return `module ${m[1]}`; if (/blob:|2d12-live-tests|live-tests\//.test(line)) return "runner"; if (/\/scripts\/|\/client\/|\/common\/|foundry\.mjs/.test(line)) return "foundry"; }
    return "unknown";
  }
  add(kind, said, stack) { if (this.log.length < 2000) this.log.push({ at: performance.now(), kind, text: cut(said, 400), from: this.whose(said, stack) }); }
  start() {
    for (const kind of ["error", "warn"]) {
      const real = console[kind], ear = this;
      const mine = function (...a) { try { const err = a.find(x => x instanceof Error); ear.add(kind, a.map(x => (x instanceof Error ? x.message : typeof x === "string" ? x : show(x))).join(" "), err?.stack ?? new Error().stack.split("\n").slice(2).join("\n")); } catch (e) { /* never break the console */ } try { return real.apply(this, a); } catch (e) { return undefined; } };
      console[kind] = mine; this.off.push(() => { if (console[kind] === mine) console[kind] = real; });
    }
    // Foundry's notices (info, warn and error go through notify: written down once)
    const N = globalThis.ui?.notifications; let deep = 0;
    for (const k of ["notify", "info", "warn", "error"]) if (typeof N?.[k] === "function") { const f0 = N[k], own = Object.hasOwn(N, k), ear = this, mine = function (said, ...o) { if (!deep) ear.add("notice", `${k === "notify" ? (typeof o[0] === "string" ? o[0] : "info") : k}: ${said?.message ?? said}`, ""); deep++; try { return f0.call(this, said, ...o); } finally { deep--; } }; try { N[k] = mine; } catch (e) { continue; } this.off.push(() => { if (N[k] !== mine) return; if (own) N[k] = f0; else delete N[k]; }); }
    const err = ev => { const el = ev.target; if (el?.nodeType === 1) this.add("error", `could not load ${el.src || el.href || el.localName}`, String(el.src || el.href || "")); else this.add("error", ev.message ?? ev.error?.message ?? "error", ev.error?.stack ?? ev.filename); };
    const rej = ev => { if (ev.reason instanceof Halt) return;   // a part that is over: what it still waited for is nobody's error
      this.add("error", `unhandled rejection: ${ev.reason?.message ?? show(ev.reason)}`, ev.reason?.stack); };
    window.addEventListener("error", err, true); window.addEventListener("unhandledrejection", rej);
    this.off.push(() => { window.removeEventListener("error", err, true); window.removeEventListener("unhandledrejection", rej); });
  }
  stop() { for (const f of this.off.splice(0)) f(); }
  since(at, kind = "error") { return this.log.filter(x => x.at >= at && x.kind === kind); }
}

/* ================================================================ the time a part has: its clock stands still during a question and while the tab is hidden */
class Leash {
  constructor(ms, stopped = () => false) { this.stopped = stopped; this.held = 0; this.wasHidden = false; this.well = false; this.start(ms); }
  start(ms) {
    let last = Date.now(); this.left = ms; this.reason = ""; clearInterval(this.clock);
    this.over = new Promise((_, no) => { this.end = why => { if (this.reason) return; this.reason = why; clearInterval(this.clock); no(new Halt(why)); }; });
    this.over.catch(() => {});
    this.clock = setInterval(() => { const now = Date.now(), d = now - last; last = now; if (this.stopped()) return this.end("stopped"); if (document.hidden) { this.wasHidden = true; return; } if (this.held) return; this.left -= d; if (this.left <= 0) this.end(`time-out after ${Math.round(ms / 1000)} s`); }, 50);
  }
  check() { if (this.reason) throw new Halt(this.reason); }
  /** The part is over. well: it ran to its end, so a function it kept may still work for the next part (helper(), alive). */
  done(well = false) { this.well = well; clearInterval(this.clock); this.reason ||= "the part is over"; }
  /** A little more time, for what the part asked to have undone at its end. */
  again(ms) { this.stopped = () => false; this.start(ms); }
  race(p) { return Promise.race([p, this.over]); }
}

/* ================================================================ colors */
/** A computed color as [r, g, b, a] (0 to 255, a 0 to 1); any other notation goes through a canvas of one pixel. */
function rgba(c) {
  const s = String(c ?? "").trim();
  if (!s || s === "transparent" || s === "none") return [0, 0, 0, 0];
  let m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+)(%?))?\s*\)$/i.exec(s);
  if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4] / (m[5] ? 100 : 1)];
  m = /^#([\da-f]{3,8})$/i.exec(s);
  if (m) { const h = m[1].length < 6 ? [...m[1]].map(x => x + x).join("") : m[1]; return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1); }
  m = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+))?\s*\)$/i.exec(s);
  if (m) return [+m[1] * 255, +m[2] * 255, +m[3] * 255, m[4] === undefined ? 1 : +m[4]];
  const g = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  g.clearRect(0, 0, 1, 1); g.fillStyle = "#000"; g.fillStyle = s; g.fillRect(0, 0, 1, 1);
  const d = g.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255];
}
const over = (top, under) => { const a = top[3] + under[3] * (1 - top[3]); return a ? [0, 1, 2].map(i => (top[i] * top[3] + under[i] * under[3] * (1 - top[3])) / a).concat(a) : [0, 0, 0, 0]; };
const luminance = c => { const [r, g, b] = c.slice(0, 3).map(v => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** What an element's own background images paint: { stops: [[color, ...] for each gradient, the top one first], picture: a url() among them }. A gradient that is only a
 *  thin line (a size of its own, not repeated, under half the element) is left out: no word stands on it. */
function gradients(cs, box = null) {
  const cutTop = (s, sep) => { const out = []; let d = 0, a = 0, q = ""; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if (c === "(") d++; else if (c === ")") d--; else if (c === sep && !d) { out.push(s.slice(a, i).trim()); a = i + 1; } } out.push(s.slice(a).trim()); return out; };
  const said = String(cs.backgroundImage ?? ""), out = { stops: [], picture: false }; if (!said || said === "none") return out;
  const sizes = cutTop(String(cs.backgroundSize ?? "auto"), ","), repeats = cutTop(String(cs.backgroundRepeat ?? "repeat"), ",");
  cutTop(said, ",").forEach((g, i) => {
    if (g === "none") return;
    const m = /^(?:-webkit-)?(?:repeating-)?(?:linear|radial|conic)-gradient\(([\s\S]*)\)$/.exec(g); if (!m) { out.picture = true; return; }
    const [w = "auto", h = "auto"] = (sizes[i % sizes.length] ?? "auto").split(/\s+/), px = (s, all) => (/px$/.test(s) ? parseFloat(s) : /%$/.test(s) ? (parseFloat(s) / 100) * all : all);
    if (box?.width && box?.height && /no-repeat|repeat-[xy]/.test(repeats[i % repeats.length] ?? "") && (px(w, box.width) < box.width / 2 || px(h, box.height) < box.height / 2)) return;
    const colors = cutTop(m[1], ",").map(s => /^(rgba?\([^)]*\)|hsla?\([^)]*\)|color\([^)]*\)|color-mix\([\s\S]*\)|(?:ok)?l(?:ab|ch)\([^)]*\)|#[\da-f]{3,8}\b)/i.exec(s)?.[1] ?? (/^(?!to\b|from\b|at\b|in\b|circle|ellipse|closest|farthest)[a-z]+(?=\s|$)/i.exec(s)?.[0] ?? null)).filter(Boolean).map(c => rgba(c));
    if (colors.length) out.stops.push(colors); else out.picture = true;
  });
  return out;
}
const hex = c => `#${c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

/* ================================================================ dice */
/** The two faces of a 2d12 roll that give this Tier when it needs `need` on the dice (its DC minus everything added): no Doubles, no 12 (a 12 is rolled again).
 *  tierOf: the system's own (calc.mjs). 4: a Critical. null: no such pair. */
function facesFor(tierOf, tier, need = 6) {
  const out = [];
  for (let a = 11; a > 0; a--) for (let b = a; b > 0; b--) { const r = tierOf(a + b, need, a === b); if ((tier === 4 ? r.crit : r.tier === tier && !r.crit) && (a !== b || tier === 4)) out.push([a, b]); }
  return out.length ? out.sort((x, y) => Number(x[0] === x[1]) - Number(y[0] === y[1]))[Math.floor(out.filter(x => x[0] !== x[1]).length / 2)] ?? out[0] : null;
}
class Dice {
  constructor() { this.off = null; this.want = null; this.log = []; this.top = {}; }
  /** DiceTerm#randomFace is where Foundry's die picks its face: while a force is on, the queue answers there. The roll, its card and its animation are Foundry's own. */
  hold() {
    if (this.off) return;
    const P = foundry.dice?.terms?.DiceTerm?.prototype, real = P?.randomFace, me = this;
    if (typeof real !== "function") throw new Broke("this Foundry's DiceTerm has no randomFace: the dice can't be set");
    P.randomFace = function () { const f = me.pick(this.faces), r = f ?? real.call(this); me.log.push({ faces: this.faces, face: r, set: f !== null }); return r; };
    this.off = () => { P.randomFace = real; this.off = null; };
  }
  /** each: every die shows it, or its highest; after two highest in a row a die of that size shows one less, or a die that explodes would never end. */
  pick(faces) {
    const w = this.want; if (!w) return null; const n = Number(faces) || 1, q = w[`d${faces}`] ?? null; if (q?.length) return Math.max(1, Math.min(n, q.shift()));
    if ((w.each ?? null) === null) return null; const f = Math.max(1, Math.min(n, w.each)); if (f < n || n < 2) return f;
    this.top[n] = (this.top[n] ?? 0) + 1; if (this.top[n] <= 2) return n; this.top[n] = 0; return n - 1;
  }
  set(want) { this.want = want; this.top = {}; if (want) this.hold(); else this.off?.(); }
}

/* ================================================================ t: what a recipe works with */
/** Is this element in a window that Foundry is closing? Such a window stays on the page for the length of its animation, with buttons that do nothing: a test must not take it for the
 *  one that comes after it (the first real run did: Rolls pressed on the window that had just been answered). */
const folding = e => { const w = e.closest?.(".application"), app = w ? foundry.applications?.instances?.get?.(w.id) : null; return !!app && (app.element === w || !app.element ? (typeof app.state === "number" ? app.state < 0 : app.rendered === false) : true); };
// One is made for each part (its checks and its time are its own); `ses` is the test's, shared by its parts: the creatures, the fight, t.shared.
function helper(run, ses, part, leash, out) {
  const began = performance.now(), sys = run.importer, undo = [], $$ = (s, r = document) => [...r.querySelectorAll(s)].filter(e => !folding(e)), $ = (s, r = document) => { if (typeof s !== "string") return s?.element ?? s ?? null; const e = r.querySelector(s); return e && folding(e) ? $$(s, r)[0] ?? null : e; };
  const t = {}, note = s => { if (out.notes.length < 12) out.notes.push(cut(s, 200)); };
  const need = (v, what) => { if (v === null || v === undefined || v === false || v === "") throw new Broke(`not found: ${what}`); return v; };
  const sleep = ms => leash.race(rest(ms));
  const frame = () => new Promise(r => { let done = false; const f = () => { if (!done) { done = true; r(performance.now()); } }; requestAnimationFrame(f); setTimeout(f, 120); });
  const frames = async (n = 2) => { for (let i = 0; i < n; i++) await leash.race(frame()); };
  const check = (label, ok, detail = "") => { if (typeof ok?.then === "function") throw new Broke(`the check "${label}" was given a promise: an await is missing`); let said = ""; if (!ok) try { said = show(typeof detail === "function" ? detail() : detail); } catch (e) { said = `its detail broke: ${asError(e).message}`; } if (!out.closed) out.checks.push({ label: String(label), ok: !!ok, detail: said }); return !!ok; };
  const equal = (label, got, want) => check(label, got === want || same(got, want), () => `got ${show(got)}, expected ${show(want)}`);
  const near = (label, got, want, slack = 1) => check(label, Math.abs(Number(got) - Number(want)) <= slack, () => `got ${show(got)}, expected ${show(want)} (\u00b1${slack})`);
  /** Asks fn again and again until it answers something. Never: BROKE; fail: a FAIL that ends the part; soft: null. */
  const until = async (fn, { timeout = 4000, what = "what was waited for", fail = false, soft = false, every = 30 } = {}) => {
    const t0 = performance.now(); let last = ""; if (!soft) timeout += thrown(15000);
    for (;;) {
      leash.check();
      try { const v = await leash.race(Promise.resolve(fn())); if (v) return v; last = ""; } catch (e) { if (e instanceof Halt || e instanceof Skip || e instanceof End) throw e; last = asError(e).message; }
      if (performance.now() - t0 >= timeout) break;
      await sleep(every);
    }
    if (soft) return null;
    if (typeof what === "function") { try { what = what(); } catch (e) { what = `what was waited for (${asError(e).message})`; } }   // words read only now: what stood there instead
    const why = `${what}: not within ${timeout} ms${last ? ` (${last})` : ""}`;
    if (fail) { check(what, false, `not within ${timeout} ms${last ? ` (${last})` : ""}`); throw new End(why); }
    throw new Broke(why);
  };

  /* ---------------- creatures */
  /** A creature by what a recipe has at hand: the name it was spawned with, its handle, an Actor, a Token or a TokenDocument. */
  const who = x => {
    if (x?.isHandle) return x;
    if (typeof x === "string") { const k = x.toLowerCase(), all = [...ses.creatures.values()], h = ses.creatures.get(x) ?? all.find(c => c.name.toLowerCase() === k) ?? all.find(c => c.name.toLowerCase().startsWith(k)); return need(h, `a creature named "${x}" (there are: ${all.map(c => c.name).join(", ") || "none"})`); }
    const id = x?.documentName === "Token" ? x.id : x?.document?.documentName === "Token" ? x.document.id : null;
    return need([...ses.creatures.values()].find(c => (id ? c.id === id : c.actor === x || c.actor?.uuid === x?.uuid || c.world === x)), `the creature ${show(x)}`);
  };
  const actorOf = x => (x?.documentName === "Actor" ? x : who(x).actor);
  const scene = () => need(ses.scene, "the tests' scene");
  const packed = async (packs, name) => {
    const k = String(name).toLowerCase();
    for (const exact of [true, false]) for (const p of packs) {
      const pack = game.packs.get(p.includes(".") ? p : `${SYS}.${p}`); if (!pack) continue;
      const hits = list(await pack.getIndex()).filter(e => { const n = String(e.name).toLowerCase(); return exact ? n === k : n.startsWith(k); }).sort((a, b) => a.name.length - b.name.length);
      if (hits[0]) return pack.getDocument(hits[0]._id ?? hits[0].id);
    }
    throw new Broke(`no "${name}" in the compendiums ${packs.join(", ")}`);
  };
  const itemOf = (a, name, type = null) => { const k = String(name).toLowerCase(), l = list(a.items).filter(i => !type || i.type === type); return l.find(i => i.id === name) ?? l.find(i => i.name.toLowerCase() === k) ?? l.find(i => i.name.toLowerCase().startsWith(k)) ?? null; };
  const PACKS = ["actions", "features", "weapons", "effects", "conditions", "classes"];
  const packsNow = () => { const all = list(game.packs).filter(p => p.documentName === "Item" && String(p.collection).startsWith(`${SYS}.`)).map(p => p.collection); return all.length ? all : PACKS; };
  const settleMove = async h => { try { await leash.race(Promise.resolve(h.token?.movementAnimationPromise)); } catch (e) { if (e instanceof Halt) throw e; } await frames(1); };

  async function spawn(name, o = {}) {
    const S = scene(), n = ses.creatures.size, col = o.col ?? 8 + (n % 7) * 2, row = o.row ?? 9 + Math.floor(n / 7) * 2;
    let world = o.of ? who(o.of).world : null;
    const src = world ?? await packed(["pcs", "npcs"], name);
    let called = o.name ?? src.name; for (let i = 2; ses.creatures.has(called); i++) called = `${o.name ?? src.name} ${i}`;
    if (!world) {
      const data = src.toObject(); delete data._id; delete data.folder;
      data.name = called; data.folder = null; data.flags = foundry.utils.mergeObject(data.flags ?? {}, { [SYS]: { [FLAG]: true } });
      if (o.system) data.system = foundry.utils.mergeObject(data.system ?? {}, o.system);
      data.prototypeToken = { ...(data.prototypeToken ?? {}), name: called };
      world = need(await Actor.create(data), `the actor ${called}`);
    }
    const td = { x: col * GRID, y: row * GRID, name: called, elevation: o.elevation ?? 0, flags: { [SYS]: { [FLAG]: true } }, ...(o.linked === undefined ? {} : { actorLink: !!o.linked }), ...(o.hidden ? { hidden: true } : {}), ...(o.hostile === undefined ? {} : { disposition: o.hostile === true ? -1 : o.hostile === false ? 1 : o.hostile }), ...(o.token ?? {}) };
    const [doc] = await S.createEmbeddedDocuments("Token", [(await world.getTokenDocument(td)).toObject()]);
    need(doc, `the token of ${called}`);
    const h = { isHandle: true, name: called, id: doc.id, world, doc, get token() { return canvas.tokens.get(doc.id) ?? null; }, get actor() { return doc.actor ?? world; }, get col() { return Math.round(doc.x / GRID); }, get row() { return Math.round(doc.y / GRID); }, get combatant() { return list(game.combat?.combatants).find(c => c.tokenId === doc.id) ?? null; }, item: (x, type) => need(itemOf(h.actor, x, type), `${called}'s ${x}`), get center() { return { x: doc.x + (doc.width * GRID) / 2, y: doc.y + (doc.height * GRID) / 2 }; } };
    ses.creatures.set(called, h);
    await until(() => h.token && !h.token.destroyed, { what: `the token of ${called} on the map`, timeout: 5000 });
    return h;
  }
  async function give(x, name, packs = null) {
    const a = actorOf(x), src = await packed(packs ? [packs].flat() : packsNow(), name), had = new Set(list(a.items).map(i => i.id));
    await (await sys.load("grants")).handleDrop(a, src);
    return need(list(a.items).find(i => !had.has(i.id) && i.name.toLowerCase() === src.name.toLowerCase()) ?? itemOf(a, src.name), `${src.name} on ${a.name} after it was given`);
  }
  async function put(x, name, { value, origin = null, until: ends, rounds, over: more = null, extra = {} } = {}) {
    const a = actorOf(x), item = await packed(["conditions", "effects"], name), E = await sys.load("effects"), had = new Set(list(a.effects).map(e => e.id)), o = { ...(more ?? {}) };
    if (value !== undefined) o.value = value;
    if (ends || rounds) o.duration = { until: ends ?? "rounds", rounds: rounds ?? 1 };
    await E.createEffect(a, item, origin ? E.originInfo(actorOf(origin).uuid) : null, Object.keys(o).length ? o : null, extra);
    const made = list(a.effects).filter(e => !had.has(e.id));
    if (!made.length) note(`${name} on ${a.name} made no new effect`);
    return made[0] ?? null;
  }
  async function weapon(x, name, { hand = "main", mastery = null } = {}) {
    const a = actorOf(x), w = await give(a, name, "weapons");
    if (hand === "main") for (const o of list(a.items).filter(i => i.type === "weapon" && i.id !== w.id && i.system?.wielded)) await o.update({ "system.wielded": false });
    await w.update({ "system.wielded": true, "system.hand": hand === "off" ? "off" : "" });
    if (mastery !== null) { const M = await sys.load("mastery"), g = M.groupOf(w); if (g) await a.setFlag(SYS, "mastery", { ...M.masteryOf(a), [M.masteryKey(g)]: { name: g, value: mastery } }); }
    return w;
  }
  async function armor(x, name) {
    const a = actorOf(x), src = await packed(["weapons"], name);
    for (const o of list(a.items).filter(i => i.type === "armor" && i.system?.worn)) await o.update({ "system.worn": false });
    const data = src.toObject(); delete data._id; data.system = { ...data.system, worn: true };
    return (await a.createEmbeddedDocuments("Item", [data]))[0];
  }
  /** Sets where its health stands, with no blow: { vigor, resolve }: the Lethal damage it has taken in all (its Health Pool is
   *  actor.system.pool, its Vigor bdt, its Resolve mdt); bloodied: true, strained: true: just enough for that state; surge: its Surge. */
  async function health(x, { vigor, resolve, bloodied, strained, surge } = {}) {
    const a = actorOf(x), s = a.system, u = {};
    if (bloodied) vigor = Math.ceil(Number(s.bdt) || 0); if (strained) resolve = Math.ceil(Number(s.mdt) || 0);
    if (vigor !== undefined) u["system.damage.bodyLethal"] = vigor; if (resolve !== undefined) u["system.damage.mindLethal"] = resolve; if (surge !== undefined) u["system.surge"] = surge;
    await a.update(u); return a;
  }
  /** Damage that reaches the creature through damage.mjs applyToActor (Guard, Interrupts, Down: all of it). Not awaited to its end when a Reaction holds it: { over } is that promise. */
  async function damage(x, { vigor = 0, resolve = 0, nonlethal = false, from = null, wait = 1500 } = {}) {
    const a = actorOf(x), D = await sys.load("damage"), k = nonlethal ? "n" : "l", b = { B: { l: 0, n: 0 }, M: { l: 0, n: 0 } }, r = { landed: false };
    b.B[k] = vigor; b.M[k] = resolve;
    r.over = Promise.resolve(D.applyToActor(a, b, { announce: false, from: from ? { uuid: actorOf(from).uuid } : null })).then(() => { r.landed = true; return r; });
    r.over.catch(() => {}); await leash.race(Promise.race([r.over, rest(wait)])); return r;
  }
  /** An attack's damage card, as rolled and applied by its own path (ccdamage.mjs postCcDamage): n to each target. { over, landed, msg } as damage(). */
  async function hit(from, targets, n, { strike = true, title = "Basic Attack", tier = 2, pool = "B", sub = pool === "B" ? "Sl" : "", traits = null, wait = 1500 } = {}) {
    const A = who(from), CD = await sys.load("ccdamage"), r = { landed: false, msg: null };
    r.over = Promise.resolve(CD.postCcDamage({ actor: A.actor, title, originUuid: A.doc.uuid, strike, save: false, traits: traits ?? (strike ? ["arms", "melee", "strike", "weapon"] : ["power"]), groups: [{ tier, comps: [{ pool, sub, total: n, formula: String(n) }] }], targets: [targets].flat().map(x => { const h = who(x); return { uuid: h.doc.uuid, name: h.name, tier, g: 0 }; }) })).then(m => { r.msg = m; r.landed = true; return r; });
    r.over.catch(() => {}); await leash.race(Promise.race([r.over, rest(wait)])); await drawnCard(r.msg); return r;
  }

  /* ---------------- the fight */
  /** A fight with these creatures (all, when no list is given). order: the turns' order wanted; the system lays the sides out by its own rule, so exact: true
   *  writes the places by hand (combat.mjs writePlaces: n to 1, no empty place between them). begin: false leaves it prepared. init: { name: number, or null: that one
   *  hasn't rolled }; init: false: nobody has rolled. squad: false leaves the question which Minion of a squad goes now to the recipe. */
  async function combat(names = null, { begin = true, order = null, exact = false, init = null, squad = true } = {}) {
    const S = scene(), hs = (names ?? [...ses.creatures.keys()]).map(who), seq = (order ?? hs).map(who);
    const c = need(await Combat.create({ scene: S.id, active: true, flags: { [SYS]: { [FLAG]: true } } }), "a combat");
    await c.createEmbeddedDocuments("Combatant", hs.map(h => ({ tokenId: h.id, sceneId: S.id, actorId: h.world.id, hidden: !!h.doc.hidden, initiative: init === false ? null : init && h.name in init ? init[h.name] : seq.includes(h) ? 60 - 3 * seq.indexOf(h) : 1 })));
    if (game.combat?.id !== c.id) { await run.keeper.allow(() => c.activate()); await until(() => game.combat?.id === c.id, { what: "the tests' combat as the one Foundry shows" }); }
    ses.combat = c;
    if (!begin) return c;
    await squads(c.startCombat(), squad);
    if (exact) { const C = await sys.load("combat"); const all = [...seq, ...hs.filter(h => !seq.includes(h))]; await C.writePlaces(c, Object.assign(all.map((h, i) => ({ _id: h.combatant.id, [`flags.${SYS}.place`]: all.length - i, [`flags.${SYS}.fell`]: false })), { layout: { sides: [], each: 0, last: all.length } })); if (c.turn !== 0) await c.update({ turn: 0 }); }
    await until(() => c.started && c.combatant, { what: "the fight begun" }); await sleep(500);
    const names2 = c.turns.map(x => x.name); if (order && !same(names2, seq.map(h => h.name))) note(`the turns' order: ${names2.join(", ")}`);
    return c;
  }
  /** The GM's question which Minion of a squad goes now (combat.mjs _squadPick) holds the turn: the first one is chosen, unless the recipe answers it itself. */
  async function squads(p, on) { let done = false; p.then(() => { done = true; }, () => { done = true; }); while (!done && on) { const b = $(".squadpick button[data-id]:not([data-id=__cancel]), .squadpick [data-id][role=button]"); if (b) await click(b); await sleep(60); } return leash.race(p); }
  /** The test's fight: t.combat's, else the one that the page's own buttons made. */
  const fight = () => need((ses.combat && list(game.combats).includes(ses.combat) ? ses.combat : null) ?? (game.combat && run.keeper.ours(game.combat) ? game.combat : null), "a fight (t.combat first)");
  /** Ends the turn as the End Turn button does (combat.mjs endTurnFor) and waits for what the turn's end and the next one's start write. */
  async function endTurn({ wait = 6000, squad = true } = {}) {
    const c = fight(), C = await sys.load("combat"), was = `${c.round}:${c.combatant?.id}`, p = Promise.resolve(C.endTurnFor(c)); p.catch(() => {}); if (squad) await squads(p, true);
    await until(() => `${c.round}:${c.combatant?.id}` !== was, { what: "the next turn", timeout: wait });
    await leash.race(Promise.race([Promise.resolve(C.turnEndSettled?.(c)), rest(3000)])); await sleep(250); return c.combatant;
  }
  async function turnOf(x) { const h = who(x), c = fight(); for (let i = 0; i <= c.turns.length * 2; i++) { if (c.combatant?.tokenId === h.id) return c.combatant; await endTurn(); } throw new Broke(`the turn never came to ${h.name}`); }
  const ap = x => Number(who(x).combatant?.getFlag(SYS, "ap")) || 0;
  async function setAP(x, n) { const C = await sys.load("combat"); await C.setAP(need(who(x).combatant, `${show(x)} in the fight`), n, "edited", { quiet: true }); return n; }

  /* ---------------- selecting, using */
  const onMap = x => need(who(x).token, `the token of ${who(x).name} on the map`);
  async function select(...xs) { canvas.tokens.releaseAll(); for (const x of xs.flat()) onMap(x).control({ releaseOthers: false }); await sleep(350); return xs.length ? onMap(xs.flat()[0]) : null; }
  const release = async () => { canvas.tokens.releaseAll(); await sleep(350); };
  const untarget = async () => { for (const k of [...(game.user.targets ?? [])]) k.setTarget(false, { releaseOthers: false }); await sleep(100); };
  async function target(...xs) { await untarget(); for (const x of xs.flat()) onMap(x).setTarget(true, { releaseOthers: false }); await sleep(300); return [...game.user.targets]; }
  const hudEl = () => { const h = document.getElementById("twod12-hud"); return h && !h.hidden ? h : null; };
  /** The HUD's row of this Action: on the tab shown, else on the first tab that has it (its tab is opened). */
  async function hudRow(x, name, { soft = false } = {}) {
    const h = who(x), item = need(itemOf(h.actor, name, "action") ?? itemOf(h.actor, name), `${h.name}'s ${name}`), q = `[data-item-id="${item.id}"]`;
    if (!h.token?.controlled || canvas.tokens.controlled.length !== 1) await select(h);
    const hud = need(await until(hudEl, { what: "the HUD", soft: true }), "the HUD (its setting hudShow is off?)"), row = () => $$(q, hudEl() ?? hud).find(e => e.querySelector("[data-hud=use]") || e.dataset.hud === "line");
    let r = await until(row, { timeout: 900, soft: true });
    for (const k of r ? [] : $$('[data-hud="tab"][data-tab]', hud).map(b => b.dataset.tab)) { const b = $(`[data-hud="tab"][data-tab="${k}"]`, hudEl() ?? hud); if (!b) continue; await click(b); r = await until(row, { timeout: 700, soft: true }); if (r) break; }
    if (!r && soft) return null;
    return need(r, `the HUD's row of ${item.name} (use via: "sheet" or "code" when the HUD doesn't list it)`);
  }
  /**
   * Uses an Action. via "hud" (its row's button), "sheet" (its row on the open sheet) or "code" (actions.mjs useAction). ap: the Version's button.
   * roll, or tier (1, 2, 3; 4 a Critical): the roll window that comes is answered (roll() below). Answers { item, window, msg }.
   */
  async function use(x, name, o = {}) {
    const h = who(x), item = need(itemOf(h.actor, name, "action") ?? itemOf(h.actor, name), `${h.name}'s ${name}`), via = o.via ?? "hud", old = new Set(wins().map(w => w)), mods = { shift: !!o.shift };
    if (via === "code") { const A = await sys.load("actions"); const p = A.useAction(h.actor, item, { ...(o.ap !== undefined ? { rdState: { ap: o.ap } } : {}), ...(o.opts ?? {}) }); p?.catch?.(e => note(`useAction threw: ${e.message}`)); }
    else {
      const root = via === "sheet" ? await sheet(h, { tab: "actions" }) : null, row = root ? need($$(`[data-item-id="${item.id}"]`, root).find(e => e.querySelector("[data-action=useStamp], [data-action=useAction], [data-action=useWith]")), `the sheet's row of ${item.name}`) : await hudRow(h, name);
      const all = root ? $$("[data-action=useStamp], [data-action=useAction], [data-action=useWith]", row) : $$("[data-hud=use]", row), b = o.ap === undefined ? all[0] ?? row : need(all.find(e => Number(e.dataset.ap) === Number(o.ap)) ?? (all.length === 1 && all[0].dataset.ap === undefined ? all[0] : null), `${item.name}'s ${o.ap} AP button`);
      await click(b, mods);
    }
    const isNew = () => wins().find(w => !old.has(w) && w.element?.classList?.contains("rolldlg"));
    if (o.roll || o.tier) { await until(isNew, { what: `the roll window of ${item.name} (if this Action opens none, use() it without tier and roll)`, timeout: o.wait ?? 5000 }); return { item, window: null, msg: await roll(o) }; }
    return { item, window: await until(isNew, { timeout: o.wait ?? 1200, soft: true }), msg: null };
  }
  /**
   * Answers the roll window: ap (its Version), tier, weapon or attr (which Roll button), then Roll. The message that comes, or null.
   * tier: the GM's own "force this Tier" in the window. Where it has no such button the dice are set instead: a Critical on a card without a Critical line (11 and 11), a
   * Save (its DC and Modifier read from the window). An Action with no Tiers rolls nothing: its Use is pressed, and the report's notes say so.
   */
  async function roll({ tier = 0, ap: v, weapon: w, attr, press = true, wait = 6000 } = {}) {
    const win = () => windowOf("rolldlg")?.element ?? null, btn = q => $(q, win() ?? document); let set = false;
    await until(win, { what: "the roll window", timeout: 5000 });
    if (v !== undefined && btn(`[data-act=ver][data-ap="${v}"]`)) await click(btn(`[data-act=ver][data-ap="${v}"]`));
    const go = () => need(btn(w ? `[data-act=roll][data-weapon="${w}"]` : attr ? `[data-act=roll][data-attr="${attr}"]` : "[data-act=roll]"), "the window's Roll button");
    if (tier) {
      const force = () => btn(`button[data-act=force][data-t="${tier}"]`), app = wins().find(x => x.element === win()), save = app?.inp?.save;
      if (force()) { if (force().getAttribute("aria-pressed") !== "true") await click(force()); await until(() => btn(`button[data-act=force][data-t="${tier}"][aria-pressed=true]`), { what: `Tier ${tier} forced` }); }
      else if (save) {
        const line = (await sys.load("rolldlg")).diceLine(app.inp, app.st), dc = Number(save.dc), mod = Number(line.mod);
        if (!Number.isFinite(dc) || !Number.isFinite(mod)) throw new Broke(`the Save's window doesn't say its DC and Modifier: set the dice yourself, t.dice({ tier: ${tier}, need }) and then t.roll()`);
        if (line.state || line.boons || line.banes) note(`the Save of Tier ${tier} has ${line.state || `${line.boons} Boons, ${line.banes} Banes`}: the dice set don't count them`);
        await dice({ tier, need: dc - mod }); set = true;
      } else if (tier === 4 && btn("button[data-act=force]")) { run.dice.set({ ...(run.dice.want ?? {}), d12: [11, 11, ...(run.dice.want?.d12 ?? [])] }); set = "crit"; note("no Critical line on this card: rolled with 11 and 11"); }
      else if (/^\s*Use/.test(text(go()))) note(`${cut(text($(".window-title", win())), 60)}: no Tiers, so tier: ${tier} was not used`);
      else throw new Broke(`the roll window has no "force this Tier ${tier}" (it is the GM's): set the dice yourself, t.dice({ tier: ${tier}, need }) and then t.roll()`);
    }
    if (!press) return null;
    const at = performance.now();
    await until(() => { try { return go(); } catch (e) { return null; } }, { soft: true, timeout: 1500 });   // a Version or a Tier just pressed opens the window anew
    await click(go());
    // the roll's own card, not a line that comes before it (a Critical's "Escalation rises"); any other message only when no card follows it within a second
    const cards = () => messages(at).filter(m => !m.getFlag(SYS, "rx")), post = () => { const l = cards(), m = l.find(x => x.getFlag(SYS, "cc") || x.rolls?.length); return m ?? (l.length && performance.now() - (run.keeper.made.find(y => y.id === l[0].id)?.at ?? 0) > 1000 ? l[0] : null); };
    if (set !== true) return drawnCard(await until(post, { timeout: wait, soft: true }));
    // a Save answers on the card it was asked from: it is rolled once the dice set are used and the window is gone
    await until(() => post() || (!run.dice.want?.d12?.length && !win()), { timeout: wait, soft: true }); await sleep(400); run.dice.set(null); return drawnCard(post() ?? cards()[0] ?? null);
  }
  async function sheet(x, { tab = "" } = {}) {
    const doc = x?.sheet && x.documentName !== "Token" && !x.isHandle ? x : actorOf(x), app = need(doc.sheet, `${doc.name}'s sheet`);
    await leash.race(app.render({ force: true })); const el = await until(() => app.rendered && app.element, { what: `${doc.name}'s sheet` });
    if (tab) { await click(need($(`[data-tab-target="${tab}"]`, el), `the sheet's tab ${tab}`)); await frames(2); }
    return app.element ?? el;
  }

  /* ---------------- windows and the page */
  const wins = () => [...(foundry.applications.instances?.values?.() ?? [])].filter(w => w.rendered !== false);
  /** An open window (an ApplicationV2) by its id, its title (a RegExp), a class or a selector; the newest that fits. null when there is none. */
  const windowOf = q => wins().reverse().find(w => { const el = w.element; if (!el) return false; if (q instanceof RegExp) return q.test(text($(".window-title", el)) || w.title || ""); if (w.id === q || el.id === q) return true; try { return /^[\w-]+$/.test(q) ? el.classList.contains(q) : el.matches(q) || !!el.querySelector(q); } catch (e) { return false; } }) ?? null;
  const win = (q, o = {}) => until(() => windowOf(q), { what: `the window ${q}`, ...o });
  const closeWindow = async q => { const w = typeof q === "string" || q instanceof RegExp ? windowOf(q) : q; if (w) await leash.race(w.close({ animate: false })); };
  const box = x => { const el = need($(x), `the element ${x}`), r = el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const css = (x, prop, pseudo = null) => { const cs = getComputedStyle(need($(x), `the element ${x}`), pseudo); return prop.startsWith("--") ? cs.getPropertyValue(prop).trim() : cs[prop] ?? cs.getPropertyValue(prop); };
  const chain = el => { const l = []; for (let e = el; e?.nodeType === 1; e = e.parentElement) l.push(e); return l; };
  const visible = x => { const el = $(x); if (!el?.isConnected) return false; const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false; return chain(el).every(e => { const c = getComputedStyle(e); return c.display !== "none" && !(parseFloat(c.opacity) === 0) && !e.hidden; }) && getComputedStyle(el).visibility !== "hidden"; };
  /** What the mouse would find at this point of the screen: the runner's own panel is looked through. */
  const at = (x, y) => run.panel.through(() => document.elementFromPoint(x, y));
  /** null when a real mouse would reach the element (at its middle, or at the point given); else what covers it. */
  const covered = (x, dx = 0.5, dy = 0.5) => { const el = need($(x), `the element ${x}`), r = el.getBoundingClientRect(), hitEl = at(r.left + r.width * dx, r.top + r.height * dy); return hitEl && (el === hitEl || el.contains(hitEl)) ? null : hitEl ?? "nothing: outside the screen"; };
  const inView = (x, slack = 1) => { const r = box(x); return r.width > 0 && r.height > 0 && r.left >= -slack && r.top >= -slack && r.right <= innerWidth + slack && r.bottom <= innerHeight + slack; };
  const inside = (x, y, slack = 1) => { const a = box(x), b = box(y); return a.left >= b.left - slack && a.top >= b.top - slack && a.right <= b.right + slack && a.bottom <= b.bottom + slack; };
  /** Do the letters themselves run out of the element? A decoration wider than it (Classic's gems behind a number) makes it scroll with no letter cut. */
  const lettersCut = e => { const b = e.getBoundingClientRect(); const texts = o => [...o.childNodes].flatMap(n => (n.nodeType === 3 ? [n] : n.nodeType === 1 && /^inline/.test(getComputedStyle(n).display) ? texts(n) : [])); for (const n of texts(e)) { if (!n.data?.trim()) continue; const r = document.createRange?.(); if (typeof r?.getBoundingClientRect !== "function") return true; r.selectNodeContents(n); const l = r.getBoundingClientRect(); if (!(l.width > 0) || l.left < b.left - 1 || l.right > b.right + 1) return true; } return false; };
  /** The elements under this one whose own text is wider than their box. */
  const cutText = x => [need($(x), `the element ${x}`), ...$$("*", $(x))].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.data?.trim()) && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1 && lettersCut(e)).map(e => cut(text(e), 60));
  /**
   * The WCAG contrast of an element's text against what is behind it: each see-through background is laid over the next, down to the first solid one (`under`: the color
   * taken as being behind them all, e.g. "#fff" for a bright map). A gradient counts with each of its colors, and the ratio is the worst one's. picture: a background
   * image lies in between, whose colors nothing here can tell: the ratio then counts only the colors.
   */
  function contrast(x, { under = null, pseudo = null, color = null } = {}) {
    const el = need($(x), `the element ${x}`), layers = []; let solid = false, picture = false, gradient = false, alpha = 1;   // layers: from the top down, each the colors it may be
    for (const e of chain(el)) {
      const c = getComputedStyle(e), b = rgba(c.backgroundColor), op = c.opacity === "" ? 1 : parseFloat(c.opacity), g = gradients(c, e.getBoundingClientRect()); if (Number.isFinite(op)) alpha *= op;
      if (g.picture) picture = true;
      for (const s of g.stops) { gradient = true; layers.push(s); if (s.every(q => q[3] >= 0.999)) { solid = true; break; } }
      if (solid) break;
      if (b[3] > 0) layers.push([b]); if (b[3] >= 0.999) { solid = true; break; }
    }
    let backs = [solid ? null : rgba(under ?? "#000")];
    for (const l of layers.reverse()) { const out = new Map(); for (const b of backs) for (const q of l) { const r = b ? over(q, b) : q; out.set(r.map(v => Math.round(v * 4)).join(), r); } backs = [...out.values()]; if (backs.length > 64) { backs.sort((p, q) => luminance(p) - luminance(q)); backs = [...backs.slice(0, 32), ...backs.slice(-32)]; } }
    const ink0 = rgba(color ?? getComputedStyle(el, pseudo).color), all = backs.map(b => { const ink = over([ink0[0], ink0[1], ink0[2], ink0[3] * alpha], b); return { ratio: ratio(ink, b), ink, b }; }).sort((p, q) => p.ratio - q.ratio), w = all[0];
    return { ratio: Math.round(w.ratio * 100) / 100, best: Math.round(all.at(-1).ratio * 100) / 100, color: hex(w.ink), background: hex(w.b), solid: solid || !!under, picture, gradient };
  }
  /** contrast() and its check: 4.5 to 1 or more by default. A picture behind the words goes in the report's notes, also when the check holds. */
  const readable = (label, x, min = 4.5, o = {}) => { const c = contrast(x, o); if (c.picture) note(`${label}: a picture lies behind it, the contrast (${c.ratio}) counts only the colors`); return check(`${label}: contrast ${min} or more`, c.ratio >= min, `${c.ratio} (${c.color} on ${c.background}${c.gradient ? ", the worst color of a gradient" : ""}${c.picture ? ", a picture behind" : ""}${c.solid ? "" : ", no solid background found"})`); };

  /* ---------------- the mouse and the keyboard, as events */
  const spot = (el, o = {}) => { const r = el.getBoundingClientRect?.() ?? { left: 0, top: 0, width: 0, height: 0 }; return { clientX: o.x ?? r.left + r.width / 2, clientY: o.y ?? r.top + r.height / 2 }; };
  const init = (o = {}) => ({ bubbles: true, cancelable: true, composed: true, view: window, pointerId: 1, pointerType: "mouse", isPrimary: true, button: 0, buttons: 0, detail: 1, shiftKey: !!o.shift, ctrlKey: !!o.ctrl, altKey: !!o.alt, metaKey: !!o.meta });
  const fire = (el, type, o) => el.dispatchEvent(new (/^pointer/.test(type) || type === "click" || type === "contextmenu" ? PointerEvent : MouseEvent)(type, o));
  /** A click as the mouse makes it: pointerdown, mousedown, pointerup, mouseup, click. An element that is gone or off is BROKE (force: click anyway). */
  async function click(x, o = {}) {
    const el = need($(x), `the element ${typeof x === "string" ? x : "to click"}`), base = { ...init(o), ...spot(el, o) };
    if (!o.force && !el.isConnected) throw new Broke("the element to click left the page");
    if (!o.force && (el.disabled || el.closest?.("button")?.disabled)) throw new Broke(`the button "${cut(text(el) || el.getAttribute?.("aria-label"), 40)}" is off`);
    for (const type of ["pointerdown", "mousedown"]) fire(el, type, { ...base, buttons: 1 });
    try { el.focus?.({ preventScroll: true }); } catch (e) { /* not a control */ }
    for (const type of ["pointerup", "mouseup"]) if (el.isConnected) fire(el, type, base);
    if (el.isConnected || o.force) fire(el, "click", { ...base, detail: o.detail ?? 1 });
    await frames(1); return el;
  }
  async function rightClick(x, o = {}) { const el = need($(x), "the element to right-click"), b = { ...init(o), ...spot(el, o), button: 2 }; for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "contextmenu"]) fire(el, type, { ...b, buttons: /down/.test(type) ? 2 : 0 }); await frames(1); return el; }
  const hovered = new Map();
  /** The mouse over an element: its listeners hear it. An event can't turn :hover on, so the page's own :hover rules are copied for it (css: false: not). */
  async function hover(x, { css: paint = true } = {}) {
    const el = need($(x), "the element to hover"), b = { ...init(), ...spot(el) };
    for (const type of ["pointerover", "mouseover"]) fire(el, type, b); for (const type of ["pointerenter", "mouseenter"]) for (const e of chain(el).reverse()) fire(e, type, { ...b, bubbles: false }); for (const type of ["pointermove", "mousemove"]) fire(el, type, b);
    if (paint) { const cls = "lt-hover", all = chain(el); for (const e of all) e.classList.add(cls); hovered.set(el, { all, cls }); hoverSheet(cls); }
    undo.push(() => unhover(el)); await frames(2); return el;
  }
  function hoverSheet(cls) {
    if (ses.hoverStyle?.isConnected) return;
    const walk = r => { if (r.selectorText) return r.selectorText.includes(":hover") || (r.cssText.includes(":hover") && r.cssRules?.length) ? r.cssText.replaceAll(":hover", `.${cls}`) : ""; if (r.cssRules) { const inner = [...r.cssRules].map(walk).join("\n"), head = r.cssText.slice(0, r.cssText.indexOf("{")); return inner.trim() ? `${head}{${inner}}` : ""; } return ""; };
    let out = ""; for (const s of [...(document.styleSheets ?? [])]) { try { out += [...s.cssRules].map(r => (r.styleSheet ? [...r.styleSheet.cssRules].map(walk).join("\n") : walk(r))).join("\n"); } catch (e) { /* another site's sheet */ } }
    const st = document.createElement("style"); st.textContent = out; document.head.append(st); ses.hoverStyle = st;
  }
  async function unhover(x = null) { for (const [el, h] of [...hovered]) if (!x || $(x) === el) { hovered.delete(el); const b = { ...init(), ...spot(el) }; for (const type of ["pointerout", "mouseout"]) fire(el, type, b); for (const type of ["pointerleave", "mouseleave"]) for (const e of h.all) fire(e, type, { ...b, bubbles: false }); for (const e of h.all) if (![...hovered.values()].some(o => o.all.includes(e))) e.classList.remove(h.cls); } }
  const codeOf = k => (/^[a-z]$/i.test(k) ? `Key${k.toUpperCase()}` : /^\d$/.test(k) ? `Digit${k}` : k === " " ? "Space" : k);
  /** A key pressed and let go, where the focus is (el: there). mods: { shift, ctrl, alt }. */
  async function key(k, mods = {}) { const el = $(mods.el) ?? document.activeElement ?? document.body, o = { key: k, code: mods.code ?? codeOf(k), bubbles: true, cancelable: true, composed: true, shiftKey: !!mods.shift, ctrlKey: !!mods.ctrl, altKey: !!mods.alt, metaKey: !!mods.meta }; const went = el.dispatchEvent(new KeyboardEvent("keydown", o)); el.dispatchEvent(new KeyboardEvent("keyup", o)); await frames(1); return went; }
  async function type(x, words, { enter = false } = {}) { const el = need($(x), "the field to type in"); el.focus?.(); el.value = words; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); if (enter) await key("Enter", { el }); await frames(1); return el; }

  /* ---------------- the Reactions window */
  /** What stands in it, and which other windows are open: for a report's words. */
  const stackWords = () => { const s = $("#twod12-stack"), open = wins().filter(w => w.rendered !== false).map(w => w.title).filter(Boolean), bars = $$(".twod12-pickbar, .twod12-linebar").filter(e => e.getBoundingClientRect().width > 0).map(text); return `the Reactions window: ${s && text(s) ? `"${cut(text(s), 220)}"` : "empty"}; open: ${cut(open.join(", ") || "no window", 120)}${bars.length ? `; asked below: "${cut(bars.join(" / "), 120)}"` : ""}`; };
  /**
   * Waits for something that comes once the Reactions are over. When the Reactions window has stood still for `quiet` ms with no roll window open, a Reaction the test doesn't
   * speak of still waits there: it is skipped, or Resolve is pressed, and the notes say so. A stack that goes on only by the GM's Continue is a red check. "Skip" on a row that
   * resolves is never pressed: on a slow server that would call off the very Reaction the test used.
   */
  async function afterReactions(fn, { what, timeout = 25000, quiet = 5000, fail = false } = {}) {
    let words = "", since = performance.now();
    return until(async () => {
      const v = await fn(); if (v) return v; const now = `${stackWords()}`.replace(/\d+ ?s\b|\d:\d\d/g, "");   // (not the clock that runs down in it)
      if (now !== words || windowOf("rolldlg")) { words = now; since = performance.now(); }
      if (performance.now() - since < quiet) return null;
      since = performance.now(); const b = ["resolve", "skipAll", "skipRun"].map(k => $(`#twod12-stack [data-st-act=${k}]`)).find(e => e && !e.disabled && (e.dataset.stAct !== "skipRun" || /Continue/.test(text(e)))); if (!b) return null;
      if (b.dataset.stAct === "skipRun") check("the Reactions end by themselves", false, `"Continue" had to be pressed in ${stackWords()}`); else note(`waiting for ${what}, pressed "${text(b)}" in ${stackWords()}`);
      await click(b); return null;
    }, { timeout, fail, what: () => `${what} (${stackWords()})` });
  }

  /* ---------------- the map */
  const view = () => need(canvas.app?.renderer?.events?.domElement ?? canvas.app?.view, "the map's canvas");   // where PIXI listens
  const middle = (col, row) => ({ x: (col + 0.5) * GRID, y: (row + 0.5) * GRID });
  const toScreen = p => canvas.clientCoordinatesFromCanvas(p);
  const free = c => { const e = at(c.x, c.y); return !!e && (e === view() || e.id === "board"); };
  /** Moves the map so that these points of it are on a free part of the screen (no window, no HUD over them). */
  async function reveal(...pts) {
    if (pts.every(p => free(toScreen(p)))) return;
    const mid = { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length };
    for (const scale of [0.8, 0.5, 0.35]) for (const [fx, fy] of [[0.4, 0.4], [0.5, 0.3], [0.3, 0.5], [0.5, 0.5], [0.25, 0.3], [0.6, 0.5], [0.4, 0.6]]) { canvas.pan({ x: mid.x + ((0.5 - fx) * innerWidth) / scale, y: mid.y + ((0.5 - fy) * innerHeight) / scale, scale }); await frames(1); if (pts.every(p => free(toScreen(p)))) return; }
    throw new Broke(`the map's point ${Math.round(mid.x)}, ${Math.round(mid.y)} is covered by a window or the HUD wherever the map is moved`);
  }
  const pt = (type, p, o = {}) => { const c = toScreen(p); return fire(view(), type, { ...init(o), clientX: c.x, clientY: c.y, screenX: c.x, screenY: c.y, button: type === "pointermove" ? -1 : o.button ?? 0, buttons: o.buttons ?? 0 }); };
  const mapPoint = (a, b) => (typeof a === "number" ? middle(a, b) : a?.x !== undefined && !a.isHandle && a.col === undefined ? a : a?.col !== undefined && !a.isHandle ? middle(a.col, a.row) : who(a).center);
  async function mapMove(a, b, o = {}) { const p = mapPoint(a, b); await reveal(p); pt("pointermove", { x: p.x - 3, y: p.y - 3 }, o); await frames(1); pt("pointermove", p, o); await frames(2); return p; }
  /** A real click on the map (pointer events on its canvas) at a square's middle, a creature, or a point { x, y }. The map moves first when that place is covered. button: 2 the right one. */
  async function mapClick(a, b, o = {}) {
    if (typeof a !== "number") o = b ?? {};
    const p = await mapMove(a, b, o), since = performance.now() - (ses.lastClick ?? -1e4); if (since < 320) await sleep(320 - since);   // two quick ones on a spot are a double click
    for (let i = 0; i < (o.double ? 2 : 1); i++) { const btn = o.button ?? 0; pt("pointerdown", p, { ...o, button: btn, buttons: btn === 2 ? 2 : 1 }); await frames(1); pt("pointerup", p, { ...o, button: btn }); pt(btn === 2 ? "contextmenu" : "click", p, { ...o, button: btn }); }
    ses.lastClick = performance.now(); await frames(2); await sleep(60); return p;
  }
  const dest = (h, to) => (Array.isArray(to) ? { col: h.col + to[0], row: h.row + to[1] } : to);
  /**
   * Drags a token with the mouse: [cols, rows] from where it stands, or { col, row }. The pointer goes down on it, moves in steps, and lets go. When Foundry
   * doesn't take the events as a drag, it is moved by TokenDocument#move with the method "dragging", and the report says so. drop: false holds it over the
   * place: the answer's labels(), drop() and cancel() go on from there. Answers { fallback, moved, col, row }.
   */
  async function drag(x, to, { drop = true, steps = 8, shift = false } = {}) {
    const h = who(x), goal = dest(h, to), from = h.center, end = { x: from.x + (goal.col - h.col) * GRID, y: from.y + (goal.row - h.row) * GRID }, was = { x: h.doc.x, y: h.doc.y };
    const mgr = () => h.token?.mouseInteractionManager, live = () => !!mgr()?.isDragging || canvas.tokens._draggedToken === h.token;
    // Foundry now and then takes a press right after another act for something else (the second real run: one drag of dozens): three tries, a moment apart
    for (let go = 0; go < 3; go++) {
      if (go) { pt("pointerup", from); await sleep(500); await settleMove(h); if (h.doc.x !== was.x || h.doc.y !== was.y) break; }   // (it was a drag after all)
      canvas.tokens.activate?.(); if (!h.token.controlled) await select(h);
      await mapMove(from); await reveal(from, end); pt("pointermove", from); await frames(1);
      pt("pointerdown", from, { button: 0, buttons: 1, shift }); await frames(2);
      for (let i = 1; i <= steps; i++) { pt("pointermove", { x: from.x + ((end.x - from.x) * i) / steps, y: from.y + ((end.y - from.y) * i) / steps }, { buttons: 1, shift }); await frames(2); }
      await sleep(250);   // V14 looks for the drag's path meanwhile
      if (live() || !mgr()) break;
    }
    const real = live(), r = { fallback: !real, moved: false, labels: () => rulerLabels(), get col() { return h.col; }, get row() { return h.row; } };
    const settle = async () => { await until(() => h.doc.x !== was.x || h.doc.y !== was.y, { timeout: 1500, soft: true }); await settleMove(h); await sleep(250); r.moved = h.doc.x !== was.x || h.doc.y !== was.y; return r; };
    r.cancel = async () => { if (real) mgr()?.cancel(); else pt("pointerup", end); undo.splice(undo.indexOf(r.cancel) >>> 0, 1); await frames(2); };
    r.drop = async () => { undo.splice(undo.indexOf(r.cancel) >>> 0, 1); pt("pointerup", end, { shift }); await frames(1); if (!real) { note(`${h.name}: Foundry took no drag from the pointer events, moved by TokenDocument#move (method "dragging")`); await leash.race(Promise.resolve(h.doc.move([{ x: goal.col * GRID, y: goal.row * GRID }], { method: "dragging" }))); } return settle(); };
    undo.push(r.cancel); return drop ? r.drop() : r;
  }
  /** Moves a token by TokenDocument#move: one place or a path of places. method "dragging" by default, as the claims about a drag ask. Answers what move() answered. */
  async function move(x, to, { method = "dragging", wait = true, ...o } = {}) {
    const h = who(x), path = (Array.isArray(to) && typeof to[0] !== "number" ? to : [to]).map(p => dest(h, p));
    const p = Promise.resolve(h.doc.move(path.map((s, i) => ({ x: s.col * GRID, y: s.row * GRID, ...(s.elevation === undefined ? {} : { elevation: s.elevation }), ...(i < path.length - 1 ? { checkpoint: true } : {}) })), { method, ...o }));
    if (!wait) return p; const ok = await leash.race(p); await settleMove(h); await sleep(200); return ok;
  }
  /** The words on the token rulers' labels now (Foundry's templates/hud/waypoint-label.hbs). */
  const rulerLabels = () => $$(".waypoint-label").filter(e => e.getBoundingClientRect().width > 0).map(text);
  /** The points of a walk along these places, as Foundry's ruler has them: with the terrain of each stretch (Token#createTerrainMovementPath) where Foundry answers it. */
  const wayOf = (h, to) => { const s = h.doc, path = (Array.isArray(to) && typeof to[0] !== "number" ? to : [to]).map(p => dest(h, p)), pts = [{ col: h.col, row: h.row }, ...path].map(p => ({ x: p.col * GRID, y: p.row * GRID, elevation: p.elevation ?? s.elevation, width: s.width, height: s.height, shape: s.shape, action: s.movementAction, ...(s.depth === undefined ? {} : { depth: s.depth }), ...(s.level === undefined ? {} : { level: s.level }) })); let way = null; try { way = h.token.createTerrainMovementPath?.(pts); } catch (e) { way = null; } return way?.length > 1 ? way : pts; };
  /** What Foundry's ruler counts for a walk along these places: { distance, cost, spaces }, as the ruler itself asks (Token#measureMovementPath, which prices each step by
   *  the movement action's cost). The document's own method of that name is not it: with no cost function handed to it, its cost is the bare distance. */
  const measure = (x, to) => { const h = who(x); need(typeof h.token?.measureMovementPath === "function", `${h.name}'s Token#measureMovementPath`); return h.token.measureMovementPath(wayOf(h, to)); };
  /** When a ruler's number is wrong: everything that settles why, as short notes. What the token and its document measure, who priced it, the way Foundry planned, each step asked of the system. */
  async function rulerWhy(x, to) {
    const h = who(x), three = r => [r?.distance, r?.cost, r?.spaces].join("/"), safe = f => { try { return f(); } catch (e) { return `threw ${cut(asError(e).message, 60)}`; } }, R = await sys.load("rulertrace"), M = await sys.load("move"), on = safe(() => R.rulerTrace()).startsWith("[");
    if (on) R.rulerTrace(); const mine = safe(() => three(measure(h, to))), steps = safe(() => JSON.parse(R.rulerTrace())); if (on) R.rulerTrace();
    const how = safe(() => M.installDarknessCost()), plan = h.token._plannedMovement?.[game.user.id], bare = safe(() => three(h.doc.measureMovementPath(wayOf(h, to)))), at = p => `${Math.round((p.x / GRID) * 10) / 10},${Math.round((p.y / GRID) * 10) / 10}`;
    note(`ruler: distance/cost/spaces ${mine} by the token, ${bare} by the document; label ${rulerLabels().map(l => `"${l}"`).join(" ") || "none"}; priced by ${how?.how ? [...new Set(Object.entries(how.how).map(([k, v]) => `${/^Token#/.test(k) ? "the Token" : "the action"} (${v})`))].join(", ") || "nobody" : how}, trusted ${M.rulerCountsDifficult}, ${Object.keys(how?.failed ?? {}).length} actions locked`);
    note(`its way: ${safe(() => wayOf(h, to).map(p => `${at(p)}${p.terrain ? ` x${p.terrain.difficulty}` : ""}`).join(" > "))}; planned: ${plan ? `${(plan.foundPath ?? []).map(p => `${at(p)}${p.cost === undefined || p.cost === null ? "" : `=${p.cost}`}`).join(" > ")}, ${plan.history?.length ?? 0} walked before, ${plan.unreachableWaypoints?.length ?? 0} out of reach${plan.searching ? ", still searching" : ""}` : "nothing"}`);
    note(`asked of the system, from > to [square of its space] price: ${Array.isArray(steps) ? steps.slice(0, 9).map(q => `${q.from?.j},${q.from?.i}>${q.to.j},${q.to.i}[${q.space ? `${q.space.j},${q.space.i}` : "?"}]${q.out}`).join(" ") || "nothing" : steps}`);
  }

  const isa = (o, n) => { const C = globalThis.PIXI?.[n]; try { return !!C && o instanceof C; } catch (e) { return false; } };
  /** What is drawn under an object of the map (a token, canvas.interface): one line each { obj, kind, name, visible, alpha, box (on the screen), text, src, loaded, tint, z, depth }. */
  function drawn(root, { deep = 4 } = {}) {
    const out = [], kind = o => ["Text", "BitmapText", "Graphics", "Sprite"].find(k => isa(o, k)) ?? "Container";
    const walk = (o, d) => { for (const c of o?.children ?? []) { const k = kind(c), tx = c.texture, src = tx?.baseTexture?.resource?.src ?? tx?.baseTexture?.resource?.svg ?? tx?.baseTexture?.resource?.url ?? c.src ?? ""; let b = null; try { const r = c.getBounds(); b = { left: r.x, top: r.y, width: r.width, height: r.height, right: r.x + r.width, bottom: r.y + r.height, x: r.x + r.width / 2, y: r.y + r.height / 2 }; } catch (e) { /* no bounds */ } out.push({ obj: c, kind: k, name: c.name ?? c.label ?? "", visible: c.visible !== false && c.worldVisible !== false && c.renderable !== false, alpha: c.worldAlpha ?? c.alpha ?? 1, box: b, text: k === "Text" || k === "BitmapText" ? String(c.text) : "", src: String(src), loaded: tx ? tx.valid !== false && (tx.width ?? 0) > 1 : null, tint: c.tint ?? null, z: c.zIndex ?? 0, depth: d }); if (d < deep) walk(c, d + 1); } };
    walk(root, 1); return out;
  }
  const tokenDraw = (x, o) => drawn(onMap(x), o);
  /** A map object's place on the screen, from its square: to compare with drawn()'s boxes. */
  const tokenBox = x => { const h = who(x), a = toScreen({ x: h.doc.x, y: h.doc.y }), b = toScreen({ x: h.doc.x + h.doc.width * GRID, y: h.doc.y + h.doc.height * GRID }); return { left: a.x, top: a.y, right: b.x, bottom: b.y, width: b.x - a.x, height: b.y - a.y, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  /** The pixels of a map object: { width, height, painted (how many aren't see-through), at(x, y) -> [r, g, b, a] }. PIXI's own extract. */
  function pixels(obj) { const e = need(canvas.app?.renderer?.extract, "PIXI's extract"), c = e.canvas(obj), g = c.getContext("2d", { willReadFrequently: true }), d = g.getImageData(0, 0, c.width, c.height).data; let painted = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) painted++; return { width: c.width, height: c.height, painted, at: (px, py) => [...d.slice((py * c.width + px) * 4, (py * c.width + px) * 4 + 4)] }; }

  /** A wall between two corners of squares: [col, row, col, row]. */
  async function wall(c, o = {}) { const [w] = await scene().createEmbeddedDocuments("Wall", [{ c: c.map(n => n * GRID), ...o }]); await sleep(150); return w; }
  async function light(col, row, { bright = 2, dim = 4, ...o } = {}) { const p = middle(col, row), [l] = await scene().createEmbeddedDocuments("AmbientLight", [{ ...p, config: { bright, dim }, ...o }]); await sleep(200); return l; }
  const darkness = async (level, { global: g = level < 0.6 } = {}) => { ses.dark = true; await scene().update({ "environment.darknessLevel": level, "environment.globalLight.enabled": g }); await sleep(500); };
  /** A Region over squares: [[col, row], ...] or { col, row, w, h }. difficult: Foundry's movement cost 2 for each way to move. */
  async function region(cells, { name = "Region (test)", difficult = false, color = "#8a6d3b", behaviors = [], flags = {}, options = {}, ...o } = {}) {
    const boxes = Array.isArray(cells) ? cells.map(([c, r]) => ({ col: c, row: r, w: 1, h: 1 })) : [{ w: 1, h: 1, ...cells }];
    const ways = Object.keys((await sys.load("config")).TWOD12.movementActions ?? { walk: 1 });
    const [r] = await scene().createEmbeddedDocuments("Region", [{ name, color, visibility: CONST.REGION_VISIBILITY?.ALWAYS ?? 2, shapes: boxes.map(b => ({ type: "rectangle", x: b.col * GRID, y: b.row * GRID, width: b.w * GRID, height: b.h * GRID, rotation: 0, hole: false })), behaviors: [...(difficult ? [{ type: "modifyMovementCost", name: "Difficult Terrain", system: { difficulties: Object.fromEntries(ways.map(k => [k, difficult === true ? 2 : difficult])) } }] : []), ...behaviors], flags, ...o }], { twod12Area: true, ...options });
    await sleep(200); return r;
  }
  /** The world's clock, forward (seconds). Nothing of his is changed by it: writes to his creatures are held back while a test runs. */
  const clock = async s => { await game.time.advance(s); await sleep(250); return game.time.worldTime; };

  /* ---------------- settings, looks, dice */
  async function setting(id, value) {
    const [ns, k] = splitKey(id), full = `${ns}.${k}`;
    if (HANDS_OFF.has(k) && ns === SYS) throw new Broke("the Test checklist's answers are never written");
    const r = need(regs().get(full), `the setting ${full}`);
    if (value === undefined) return game.settings.get(ns, k);
    if (r.requiresReload) throw new Broke(`${full} needs a reload: ask Lucas in a look`);
    run.remember(full); if (!same(readSetting(full), plain(value))) { await game.settings.set(ns, k, value); await sleep(150); } return value;
  }
  async function theme(name) { const c = readSetting("core.uiConfig") ?? {}; await setting("core.uiConfig", { ...c, colorScheme: { ...(c.colorScheme ?? {}), interface: name, applications: name } }); const T = await sys.load("theme"); await until(() => T.interfaceTheme() === name, { what: `the ${name} scheme` }); if (!(await until(() => [document.body, document.documentElement].some(e => e.classList.contains(`theme-${name}`)), { timeout: 800, soft: true }))) note(`Foundry put no class theme-${name} on the page`); await sleep(250); await leash.race(run.drawnMap()); }
  async function look(name) { await setting("look", name); await until(() => document.documentElement.classList.contains("look-classic") === (name === "classic"), { what: `the ${name} look` }); await sleep(250); }
  /**
   * What the next dice show. [7, 6]: the next two d12, then luck again. 4: every die shows 4 (or its highest). { d12: [...], d6: [...], each: n }: by die.
   * { tier: 1 | 2 | 3 | 4, need }: the d12 that give that Tier (4 a Critical) when the roll's DC less everything added to it is `need`. null: luck again.
   * Off again at the part's end. For a roll with the roll window, roll({ tier }) is simpler: the window's own "force" does it.
   */
  async function dice(w) {
    if (w === null || w === undefined) return run.dice.set(null);
    if (typeof w === "number") run.dice.set({ each: w }); else if (Array.isArray(w)) run.dice.set({ d12: [...w] });
    else if (w.tier) run.dice.set({ d12: [...need(facesFor((await sys.load("calc")).tierOf, w.tier, w.need ?? 6), `two d12 for Tier ${w.tier} when ${w.need} is needed`)] });
    else run.dice.set({ ...w, ...Object.fromEntries(Object.entries(w).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, [...v]])) });
    run.dice.log = []; return run.dice.log;
  }

  /* ---------------- the chat, what happened */
  const messages = (from = began) => { const ids = new Set(run.keeper.made.filter(m => m.type === "ChatMessage" && m.at >= from).map(m => m.id)); return list(game.messages).filter(m => ids.has(m.id)); };
  const cardEl = m => (m ? $$(`[data-message-id="${m.id}"]`).find(e => !e.closest?.("#chat-notifications")) ?? $(`[data-message-id="${m.id}"]`) : null);
  const lastCard = (from = began) => { const m = messages(from).at(-1); return m ? { msg: m, get el() { return cardEl(m); }, get text() { return text(cardEl(m)) || cut(String(m.content).replace(/<[^>]+>/g, " "), 2000); } } : null; };
  /** The message once the chat log has drawn it (a moment after it is made), so that its card can be read at once. */
  const drawnCard = async m => { if (m) await until(() => cardEl(m), { timeout: 1500, soft: true }); return m; };
  /** The sidebar open on the chat, so that its cards have a size. */
  async function openChat() { ui.sidebar.changeTab("chat", "primary"); ui.sidebar.toggleExpanded(true); await sleep(400); }
  const errors = () => run.ear.since(ses.mark).filter(e => e.from !== "foundry" && !out.allowed.some(r => r.test(e.text)));
  /** Watches a method: { calls: [{ at, args, value }], stop() }. The method still does its work. */
  function record(obj, name, { args: keep = a => a } = {}) { const real = need(obj?.[name], `the function ${name}`), log = { calls: [], stop() { if (obj[name] === mine) obj[name] = real; } }, mine = function (...a) { const e = { at: performance.now(), args: keep(a) }; log.calls.push(e); return (e.value = real.apply(this, a)); }; try { obj[name] = mine; } catch (e) { /* read-only */ } if (obj[name] !== mine) throw new Broke(`${name} can't be watched (a module's own export is read-only)`); undo.push(log.stop); return log; }
  /** Writes down each of these hooks as it comes: [{ hook, at, args }]. */
  function hooks(names, keep = a => a) { const log = []; for (const n of [names].flat()) { const id = Hooks.on(n, (...a) => { log.push({ hook: n, at: performance.now(), args: keep(a) }); }); undo.push(() => Hooks.off(n, id)); } return log; }
  /** What fn answers at each frame drawn, for ms: [{ at, value }]. */
  async function sample(fn, ms = 1000) { const log = [], t0 = performance.now(); do { const n = performance.now(); let v; try { v = fn(); } catch (e) { v = undefined; } log.push({ at: n, value: v }); await leash.race(frame()); } while (performance.now() - t0 < ms); return log; }
  /** When (performance.now()) this selector first matches something on the page, from now on. */
  function appears(sel) { const r = { at: null, el: null }, look1 = () => { if (r.at !== null) return; const e = $(sel); if (e) { r.at = performance.now(); r.el = e; ob.disconnect(); } }, ob = new MutationObserver(look1); ob.observe(document.body, { childList: true, subtree: true, attributes: true }); look1(); undo.push(() => ob.disconnect()); return r; }

  /* ---------------- Lucas */
  /** Asks Lucas (in Portuguese, one short question): OK passes, "Não OK" fails with his words, Pular skips. prepare: what puts the thing before his eyes. */
  async function ask(question, { prepare = null } = {}) {
    if (prepare) await leash.race(Promise.resolve(prepare(t)));
    leash.held++; run.keeper.asking = true;
    try { const a = await leash.race(run.panel.ask(question, { id: part.claim, text: part.text })); if (a.answer === "stop") throw new Halt("stopped"); if (a.words) out.words.push(a.words); if (a.answer === "skip") throw new Skip("Lucas skipped it"); return check(question, a.answer === "ok", a.words || "not OK"); }
    finally { leash.held--; run.keeper.asking = false; run.panel.quiet(); }
  }
  /** "Com jogador": the player who is connected; own() gives that player a creature of the test. */
  const player = () => need(list(game.users).find(u => u.active && !u.isGM && u.id !== game.user.id), "a connected player");
  const own = async (x, u = player()) => { const h = who(x), o = { [u.id]: CONST.DOCUMENT_OWNERSHIP_LEVELS?.OWNER ?? 3 }; await h.world.update({ ownership: { ...plain(h.world.ownership), ...o } }); return h; };

  const api = {
    check, equal, near, need, until, sleep, frames, note, skip: why => { throw new Skip(why); }, now: () => performance.now(), allowErrors: r => { out.allowed.push(r instanceof RegExp ? r : { test: x => String(x).includes(String(r)) }); }, onCleanup: f => { undo.push(f); },
    who, spawn, give, put, weapon, armor, health, damage, hit, itemOf: (x, name, kind) => itemOf(actorOf(x), name, kind),
    combat, turnOf, endTurn, ap, setAP, select, release, target, untarget, hudEl, hudRow, use, roll, sheet,
    windowOf, window: win, closeWindow, $, $$, text: x => text($(x)), shownText: x => seenText($(x)), box, css, visible, at, covered, inView, inside, cutText, contrast, readable, rgba, luminance,
    afterReactions, click, rightClick, hover, unhover, key, type, mapClick, mapMove, reveal, toScreen, middle, drag, move, measure, rulerWhy, rulerLabels, tokenDraw, tokenBox, drawn, pixels,
    wall, light, darkness, region, clock, setting, theme, look, dice,
    messages, lastCard, cardEl, openChat, errors, warnings: () => run.ear.since(ses.mark, "warn"), notices: () => run.ear.since(ses.mark, "notice").map(e => e.text), record, hooks, sample, appears, ask, player, own, system: name => sys.load(name)
  };
  // A function kept in t.shared goes on with the `t` it closed over. Once that part has ended well, its `t` passes each call on to the part that runs now (its checks, its
  // time); after a time-out it is dead, so that what hung can't write into the next part.
  const alive = k => { if (!leash.reason) return api[k]; const now = ses.live; if (leash.well && now && now !== me) return now.api[k]; if (leash.well) throw new Halt(`t.${k} was called after its part had ended, with no part running`); leash.check(); };
  const me = { api, t };
  for (const k of Object.keys(api)) t[k] = (...a) => alive(k)(...a);
  Object.defineProperties(t, { scene: { get: scene }, fight: { get: fight }, shared: { get: () => ses.shared }, creatures: { get: () => [...ses.creatures.values()] }, claim: { get: () => (leash.reason && ses.live ? ses.live.claim : part.claim) } }); me.claim = part.claim;
  return { t, undo, me };
}

/* ================================================================ the recipes, read once */
/** Every part with a key of its own (a claim may have several: "id#1", "id#1 look", "id#1.2"), and what is wrong with the recipes. */
function readRecipes(recipes, passed = null) {
  const tests = [], byKey = new Map(), wrong = [];
  for (const [id, r] of Object.entries(recipes ?? {})) {
    const T = { id, setup: r.setup ?? null, parts: [] }; tests.push(T);
    if (!Array.isArray(r.parts) || !r.parts.length) { wrong.push(`${id}: no parts`); continue; }
    for (const p of r.parts) {
      const kind = p.kind ?? "auto", claim = String(p.claim ?? "");
      if (!claim.startsWith(`${id}#`)) wrong.push(`${id}: the claim "${claim}" doesn't begin with "${id}#"`);
      if (!["auto", "look", "player"].includes(kind)) wrong.push(`${claim}: kind "${kind}"`);
      if (!p.text) wrong.push(`${claim}: no text`);
      if (typeof p.run !== "function" && !p.skip && !p.question) wrong.push(`${claim}: no run`);
      let key = kind === "auto" ? claim : `${claim} ${kind}`; for (let n = 2; byKey.has(key); n++) key = `${kind === "auto" ? claim : `${claim} ${kind}`}.${n}`;
      const P = { ...p, kind, claim, key, test: T }; T.parts.push(P); byKey.set(key, P);
    }
    for (const p of T.parts) for (const k of ["needs", "after"]) if (p[k] && !needed(T, p, p[k])) wrong.push(`${p.key}: ${k} "${p[k]}", which this test doesn't have`);
  }
  // the parts that passed in a report of Lucas's (passed.json: "Remova os que passaram pra nao precisar refazer"): every mode but "every" and "one" leaves them out
  const before = new Set(); for (const [id, l] of Object.entries(passed ?? {})) for (const x of l) if (byKey.has(id + x)) before.add(id + x); else wrong.push(`passed.json: ${id + x} is no part of any recipe`);
  return { tests, byKey, wrong, before };
}
/** The part that another one stands on (by its key, else the first of that claim). */
const needed = (T, p, name) => (name ? T.parts.find(q => q !== p && q.key === name) ?? T.parts.find(q => q !== p && q.claim === name) ?? null : null);
const PHASES = ["auto", "look", "player"];
/** The system's questions on the map, and what hangs over the page without being a window. */
const BARS = ".twod12-linebar, .twod12-pickbar, .twod12-chargebar, .twod12-areabar, .twod12-artcard";
const openIds = () => new Set([...(foundry.applications.instances?.keys?.() ?? []), ...Object.keys(globalThis.ui?.windows ?? {})].map(String));
/** The parts to run, in order: [{ phase, keys }]: every auto part first, unattended, then the looks; "player" only in its own mode. */
function plan(book, mode, { test = null, results = {} } = {}) {
  const bad = k => ["FAIL", "BROKE"].includes(results[k]?.status);
  const want = p => (mode === "looks" ? p.kind === "look" : mode === "player" ? p.kind === "player" : mode === "failed" ? bad(p.key) : mode === "one" ? p.test.id === test && p.kind !== "player" : p.kind !== "player") && (["one", "every", "failed"].includes(mode) || !book.before?.has(p.key));
  return PHASES.flatMap(phase => book.tests.map(T => ({ phase, test: T.id, keys: T.parts.filter(p => p.kind === phase && want(p)).map(p => p.key) })).filter(j => j.keys.length));
}

/* ================================================================ may it start */
/** { refuse, warn }: what keeps it from starting, and what he should know. In Portuguese: the panel shows it. */
function mayStart(mode, keeper = null) {
  const refuse = [], warn = [], his = c => !keeper?.ours(c);
  if (game.system?.id !== SYS) refuse.push("Este mundo não é do sistema 2d12.");
  if (!game.user?.isGM) refuse.push("Entre como GM para rodar os testes.");
  const others = list(game.users).filter(u => u.active && u.id !== game.user?.id);
  if (mode === "player" ? !others.some(u => !u.isGM) : others.length) refuse.push(mode === "player" ? "Conecte um jogador antes (outra janela, com um usuário de jogador)." : `Há mais alguém conectado (${others.map(u => u.name).join(", ")}). Só o modo "Com jogador" roda assim.`);
  if (list(game.combats).some(c => c.started && his(c))) refuse.push("Há um combate em andamento neste mundo. Encerre-o antes.");
  if (!globalThis.canvas?.app?.view || (regs().has("core.noCanvas") && game.settings.get("core", "noCanvas"))) refuse.push("O mapa está desligado neste navegador (No Canvas).");
  if (Number(game.release?.generation) !== 14) warn.push(`Os testes foram escritos para o Foundry 14 (aqui: ${game.release?.generation ?? game.version ?? "?"}).`);
  if (game.system?.id === SYS && game.system.version !== TESTED) warn.push(`Os testes foram escritos para a versão ${TESTED} do sistema (aqui: ${game.system.version}).`);
  const full = list(game.actors).filter(his).length, places = list(game.scenes).filter(s => his(s)).length;
  if (full || places > 1 || list(game.combats).some(his)) warn.push("Este mundo já tem coisas suas. O script não apaga nem altera nenhuma delas, mas é mais seguro rodar em um mundo novo e vazio.");
  if (game.paused) warn.push("O jogo está pausado; não atrapalha.");
  try { if (Object.values(readSetting("core.diceConfiguration") ?? {}).some(v => v && v !== "mersenne")) warn.push("Os dados estão configurados para rolagem manual: os testes de dados vão parar esperando."); } catch (e) { /* no such setting */ }
  return { refuse, warn };
}

/* ================================================================ the runner */
/** A copy of nothing: what the cleaning itself changes is added to it (Runner#remember). */
const bare = () => ({ settings: {}, clock: null, flags: ownFlags(), local: null });
const wait15 = "Outra aba deste navegador estava rodando os testes há menos de um minuto. Se ela já fechou, espere um minuto e tente de novo.";
class Runner {
  constructor({ recipes, panel = null, built = "", passed = null }) {
    this.book = readRecipes(recipes, passed); this.built = built; this.store = store(); this.trail = store("wrote"); this.lock = new Lock(); this.keeper = new Keeper(); this.dice = new Dice(); this.importer = null; this.ear = null;
    this.panel = panel ?? new Panel(this); this.running = false; this.halt = ""; this.snapshot = null; this.scene = null; this.leftBehind = []; this.kept = []; this.base = {};
    this.results = this.store.read().results ?? {};
  }

  /* ---------------- before and after a run */
  /** This tab may run, or [why not]. */
  async mine() { const why = await this.lock.take(); return why === "running" ? ["Os testes já estão rodando em outra aba deste navegador."] : why ? [wait15] : []; }
  /** What a run left in this world when this browser knows of none: another browser's, or another computer's. It may be running there right now. */
  strangers() { const s = this.store.read(); return s.dirty || s.debris ? [] : this.keeper.left(null).concat(list(game.scenes).filter(x => x.flags?.[SYS]?.[FLAG])); }
  /** Those, taken away on Lucas's word: the documents, and the world's settings, clock and his flags from the copy that the tests' scene carries. */
  async cleanStrangers() {
    const no = await this.mine(); if (no.length) return no;
    const copy = list(game.scenes).map(x => x.flags?.[SYS]?.liveKeep).filter(Boolean)[0] ?? null; let s = null; try { s = JSON.parse(copy); } catch (e) { /* no copy */ }
    if (s && s.user !== game.user.id) { delete s.flags; delete s.wrote.flags; }
    let late = null; try { late = JSON.parse(list(game.scenes).map(x => x.flags?.[SYS]?.liveWrote).filter(Boolean)[0] ?? "null"); } catch (e) { /* what its last moments changed stays */ }
    const wrote = s?.wrote ?? { settings: {}, clock: null, flags: ownFlags() };
    if (s && late) { for (const [id, l] of Object.entries(late.settings ?? {})) wrote.settings[id] = [...(wrote.settings[id] ?? []), ...l]; wrote.clock = late.clock; if (s.flags) wrote.flags = late.flags; }
    if (!s?.flags) wrote.flags = ownFlags();
    this.opened = openIds(); this.keeper.start(); this.snapshot = s ? { settings: s.settings, clock: s.clock, flags: s.flags ?? ownFlags() } : bare(); this.kept = [];
    const unwatch = this.watch(wrote, false); try { return await this.tidyWorld(null, wrote); } finally { unwatch(); this.keeper.stop(); this.lock.release(); }
  }
  /** A run that ended by a crash or F5 left its marks: its documents go, his settings, clock and flags come back. True when there was one. */
  async recover() {
    const s = this.store.read(); if (!s.dirty && !s.debris) return false;
    if (s.running && !this.results[s.running]) this.results[s.running] = { status: "BROKE", detail: "the page was reloaded, or stopped answering, while this part ran", ms: 0, checks: 0 };
    for (const u of s.unmarked ?? []) this.keeper.mine.add(u);
    this.snapshot = s.snapshot ?? bare(); if (s.user && s.user !== game.user.id) this.snapshot.flags = ownFlags();   // another GM's run in this browser: these flags aren't his
    this.opened = openIds(); this.kept = []; this.leftBehind = []; this.keeper.start(); let clean = false, bad = [], unwatch = () => {};
    try {
      // the cleaning itself writes too (the end of the tests' fight goes in his archive of fights): watched as in a run, so that it goes back with the rest
      const t = this.trail.read(), wrote = !s.snapshot ? { settings: {}, clock: null, flags: ownFlags() } : t.settings ? { settings: t.settings, clock: t.clock ?? null, flags: t.flags ?? {} } : null;
      if (wrote) unwatch = this.watch(wrote); else this.snapshot = { ...this.snapshot, clock: null };   // no list of what the run wrote: time that passed since may be his, so the clock stays
      bad = await this.tidyWorld(s.was, wrote); clean = true;
    } catch (e) { this.leftBehind.push(`putting things back: ${asError(e).message}`); } finally { unwatch(); this.keeper.stop(); }
    this.close(clean, bad.failed); return true;
  }
  /** The marks in localStorage once a run is over. A setting that would not go back keeps its old value there: the next start tries it again. */
  close(clean, failed = [], more = {}) {
    const owed = clean && failed.length ? { settings: Object.fromEntries(failed.map(id => [id, this.snapshot.settings[id]])), flags: ownFlags(), clock: null, local: null } : null;
    const debris = this.keeper.left(null).length > 0 || list(game.scenes).some(x => x.flags?.[SYS]?.[FLAG]);
    const ok = this.store.patch({ dirty: !clean || !!owed, debris, running: null, unmarked: debris ? [...this.keeper.mine].slice(-200) : [], results: this.results, ...(clean ? { snapshot: owed } : {}), ...more });
    if (!ok && clean) this.store.clear();   // no room left: better no memory than an old copy of his settings
    if (clean && !owed) this.trail.clear();
  }
  /** Every document of the runner's gone, the scene he was on back, his settings back. wrote: see putBack (after a crash). */
  async tidyWorld(was, wrote = null) {
    const K = this.keeper, bad = Object.assign([], { failed: [] }), add = l => { bad.push(...l); bad.failed.push(...(l.failed ?? [])); };
    const swept = await K.sweep(); add(swept); await this.quiet(swept.fights);
    const mine = list(game.scenes).filter(s => s.flags?.[SYS]?.[FLAG]), old = was?.sceneId ? game.scenes.get(was.sceneId) : mine.includes(canvas.scene) ? list(game.scenes).find(s => s.active && !mine.includes(s)) ?? null : null;
    if (was?.activeId && !list(game.scenes).some(s => s.active && !mine.includes(s))) try { await K.allow(() => game.scenes.get(was.activeId)?.activate()); } catch (e) { bad.push(`his active scene: ${asError(e).message}`); }
    if (old && (mine.length || canvas.scene?.id !== old.id) && (!wrote || !canvas.scene || mine.includes(canvas.scene))) {
      if (canvas.scene?.id !== old.id) try { await old.view(was?.level && Number(old.levels?.size) > 1 ? { level: was.level } : {}); await this.onCanvas(old); } catch (e) { bad.push(`his scene: ${asError(e).message}`); }
      if (was?.pan) try { canvas.pan(was.pan); } catch (e) { /* no canvas */ }
    }
    for (const s of mine) { K.scene = s; try { await s.delete(); } catch (e) { if (game.scenes.get(s.id)) bad.push(`Scene ${s.name}: ${asError(e).message}`); } }
    K.scene = null; this.scene = null;
    const fight = was?.combatId ? game.combats.get?.(was.combatId) ?? list(game.combats).find(c => c.id === was.combatId) : null;
    if (fight && !fight.active && !list(game.combats).some(c => c.active)) try { await K.allow(() => fight.activate()); } catch (e) { bad.push(`his combat: ${asError(e).message}`); }
    // what a late timer of the system still wrote goes before the settings, and once more after them (the fight's archive is a setting)
    await rest(600); await this.closeAll(); if (K.left(null).length) add(await K.sweep({ settle: 100 }));
    add(await putBack(this.snapshot, { wrote, kept: this.kept })); await rest(300);
    if (!wrote) { const again = await putBack(this.snapshot, { sidebar: false }); add(again); }
    bad.push(...K.left(null).map(d => `${d.documentName} ${d.name ?? d.id}`)); bad.failed = [...new Set(bad.failed)];
    try { if (was?.layer) canvas[was.layer]?.activate?.(); } catch (e) { /* no such layer */ }
    this.leftBehind.push(...bad.filter(x => !this.leftBehind.includes(x))); return bad;
  }
  async onCanvas(scene) { for (let i = 0; i < 400; i++) { if (canvas.ready && !canvas.loading && canvas.scene?.id === scene.id) return true; await rest(50); } throw new Error(`the scene ${scene.name} was not drawn in 20 s`); }
  /** The tests' own scene. It carries a copy of the world's settings and clock, so that another browser can put them back when this one is lost. */
  async openScene(activate) {
    const world = Object.fromEntries(Object.entries(this.snapshot.settings).filter(([id]) => regs().get(id)?.scope === "world")), keep = JSON.stringify({ user: game.user.id, settings: world, clock: this.snapshot.clock, flags: this.snapshot.flags, wrote: { settings: Object.fromEntries(Object.keys(world).map(id => [id, [this.base[id] ?? world[id]]])), clock: this.snapshot.clock, flags: this.snapshot.flags } });
    const s = await Scene.create({ name: "2d12 live tests (temporary)", navigation: false, active: false, width: COLS * GRID, height: ROWS * GRID, padding: 0, grid: { type: 1, size: GRID, distance: 1, units: "sq" }, tokenVision: true, environment: { darknessLevel: 0, globalLight: { enabled: true } }, flags: { [SYS]: { [FLAG]: true, liveKeep: keep } } });
    if (!s) throw new Error("the tests' scene could not be made");
    this.scene = this.keeper.scene = s;
    if (activate) await this.keeper.allow(() => s.activate()); else await s.view();
    await this.onCanvas(s); return s;
  }
  /** A setting about to change: its value now is his, kept before anything is written. Throws when it can't be kept. */
  remember(id) {
    if (!this.snapshot || splitKey(id)[1] === "testResults") return;
    if (!(id in this.snapshot.settings)) {
      const v = readSetting(id); if (v === undefined) return;
      this.snapshot.settings[id] = v; if (!this.store.patch({ snapshot: this.snapshot })) { delete this.snapshot.settings[id]; throw new Error(`no room in the browser to keep his ${id}: it is not changed`); }
    }
    if (!(id in this.base)) this.base[id] = this.snapshot.settings[id];
  }
  /**
   * While a run goes on, whoever writes a setting (the system, a window that a test clicks in): his value is copied first, and what was written is noted, so that after a
   * crash only the run's own values are put back. The checklist's answers are never written, unless he does it himself while he is asked. The page's own
   * alert, confirm and prompt would hold the whole tab: they are answered with a no.
   * trail: what an earlier run wrote, to go on from (the cleaning after a crash). keep: false: not this browser's own run, so nothing is written in its storage.
   */
  watch(trail = { settings: {}, clock: this.snapshot.clock, flags: this.snapshot.flags }, keep = true) {
    const G = game.settings, own = Object.hasOwn(G, "set"), real = G.set, me = this, busy = new Map(), T = game.time; let ticking = 0;
    const save = () => { if (!keep) return; if (!this.trail.patch(trail)) this.trail.clear(); this.carry(trail); }, off = [];   // no room for it: after a crash everything is put back, as if he had changed nothing since
    save();
    G.set = async function (ns, k, v, ...o) {
      const id = `${ns}.${k}`;
      if (ns === SYS && HANDS_OFF.has(k)) { if (me.keeper.asking) return real.call(this, ns, k, v, ...o); me.keeper.blocked.push(`write the setting ${id}`); return G.get(ns, k); }
      try { me.remember(id); } catch (e) { if (/no room/.test(e.message)) throw e; }
      const put = x => { const l = (trail.settings[id] ??= []); if (!l.some(y => same(y, x))) { l.push(x); if (l.length > 4) l.shift(); } };
      put(plain(v)); save(); let r; busy.set(id, (busy.get(id) ?? 0) + 1); try { r = await real.call(this, ns, k, v, ...o); } finally { busy.set(id, busy.get(id) - 1); } try { const now = readSetting(id); if (!same(now, plain(v))) { put(now); save(); } } catch (e) { /* it reads by itself */ } return r;
    };
    const mine = G.set; off.push(() => { if (G.set === mine) { if (own) G.set = real; else delete G.set; } });
    // The same world may be open in another window of his. What he changes there is his: it is what goes back at the end, not the value from before.
    const theirs = d => { const id = String(d?.key ?? ""); if (!id || id === "core.time" || busy.get(id) > 0 || !(id in (me.snapshot?.settings ?? {})) || splitKey(id)[1] === "testResults") return; try { const now = readSetting(id); if (now === undefined || same(now, me.snapshot.settings[id])) return; me.snapshot.settings[id] = now; if (![SYS, "core"].includes(splitKey(id)[0])) me.base[id] = now; me.store.patch({ snapshot: me.snapshot }); me.kept.push(`${id}: changed in another window, now ${cut(show(now), 60)}`); } catch (e) { /* it can't be read */ } };
    for (const h of ["createSetting", "updateSetting"]) { const id = Hooks.on(h, theirs); off.push(() => Hooks.off(h, id)); }
    for (const k of ["advance", "set"]) { const was = T?.[k], had = Object.hasOwn(T ?? {}, k); if (typeof was !== "function") continue; const f = async function (...a) { ticking++; try { return await was.apply(this, a); } finally { ticking--; } }; try { T[k] = f; } catch (e) { ticking = 1; continue; } if (T[k] !== f) { ticking = 1; continue; } off.push(() => { if (T[k] === f) { if (had) T[k] = was; else delete T[k]; } }); }
    // a fight's rounds move the world's clock by themselves (Foundry's Combat): with one of the tests' on, or only just gone, it is the run that moved it
    let fought = -1e9; for (const h of ["createCombat", "updateCombat", "deleteCombat"]) { const id = Hooks.on(h, c => { if (me.keeper.ours(c)) fought = performance.now(); }); off.push(() => Hooks.off(h, id)); }
    const rounds = dt => { const r = Number(CONFIG.time?.roundTime) || 0; return r > 0 && Number(dt) % r === 0 && performance.now() - fought < 60000; };   // whole rounds, soon after a fight of the tests: theirs
    const fighting = dt => performance.now() - fought < 3000 || rounds(dt) || list(game.combats).some(c => me.keeper.ours(c));
    const clock = (t, dt) => { if (!ticking && !fighting(dt) && Number.isFinite(me.snapshot?.clock) && Number(dt)) { me.snapshot.clock += Number(dt); me.store.patch({ snapshot: me.snapshot }); me.kept.push(`the world's clock: moved by ${dt} s in another window`); } trail.clock = Number(t); save(); };
    for (const [h, f] of [["updateWorldTime", clock], ["updateUser", u => { if (u?.id === game.user.id) { trail.flags = ownFlags(); save(); } }]]) { const id = Hooks.on(h, f); off.push(() => Hooks.off(h, id)); }
    for (const [k, answer] of [["alert", undefined], ["confirm", false], ["prompt", null]]) { const was = window[k]; if (typeof was !== "function") continue; const f = (...a) => { if (me.keeper.asking) return was.apply(window, a); me.ear?.add("warn", `the page's own ${k}() was answered by the runner: ${show(a[0])}`, ""); return answer; }; window[k] = f; off.push(() => { if (window[k] === f) window[k] = was; }); }
    return () => { for (const f of off.splice(0)) f(); };
  }

  /** The tests' scene carries what the run wrote too, for a browser that knows nothing of it (cleanStrangers). A moment later and all at once: each is a write to the server. */
  carry(trail) {
    const s = this.scene; if (!s || this.carrying) return;
    this.carrying = setTimeout(async () => {
      const world = Object.fromEntries(Object.entries(trail.settings).filter(([id]) => regs().get(id)?.scope === "world"));
      try { if (this.scene === s && game.scenes.get(s.id)) { const now = JSON.stringify({ settings: world, clock: trail.clock, flags: trail.flags }); if (now !== this.carried) { this.carried = now; await s.update({ [`flags.${SYS}.liveWrote`]: now }); } } } catch (e) { /* the scene is gone: nothing to carry */ }
      this.carrying = null;
    }, 400);
  }
  /** Runs a mode: "all" (what hasn't passed yet), "every" (that too), "looks", "player", "failed", "one" (test). resume: go on with the run that F5 cut. Answers the report. */
  async run(mode = "all", { test = null, resume = false } = {}) {
    if (this.running) return null;
    this.running = true;   // from here: two quick presses start one run
    try { return await this.go(mode, { test, resume }); }
    catch (e) { console.error("live tests |", e); this.panel.refused([`O script parou: ${asError(e).message}`]); return null; }
    finally { this.running = false; this.lock.release(); }
  }
  async go(mode, { test, resume }) {
    const K = this.keeper, no = await this.mine(); if (no.length) { this.panel.refused(no); return null; }
    if (this.strangers().length) { this.panel.leftovers(); return null; }
    let saved = this.store.read();
    if (saved.dirty || saved.debris) { this.panel.busy("Arrumando o que a última rodada deixou\u2026"); await this.recover(); saved = this.store.read(); }
    const owed = saved.dirty ? saved.snapshot?.settings ?? {} : {};
    if (saved.dirty && saved.snapshot?.clock !== null) { this.panel.refused(["A última rodada não pôde ser desfeita. Aperte F5 e rode a macro de novo."]); return null; }
    if (resume && saved.jobs) { mode = saved.mode; }
    const may = mayStart(mode, K); if (may.refuse.length) { this.panel.refused(may.refuse); return null; }
    if (this.book.wrong.length) console.warn("live tests | recipes:", this.book.wrong);
    let jobs = resume && saved.jobs ? saved.jobs : plan(this.book, mode, { test, results: this.results });
    jobs = jobs.map(j => ({ ...j, keys: j.keys.filter(k => this.book.byKey.has(k) && !(resume && (this.results[k] || (["all", "looks", "player"].includes(mode) && this.book.before.has(k))))) })).filter(j => j.keys.length);
    if (!jobs.length) { this.panel.refused([mode === "failed" ? "Nenhum teste falhou na última rodada." : "Não há nada para rodar neste modo."]); return null; }
    const before = this.results, mark = `${this.built}|${game.system.version}`;
    this.results = Object.fromEntries(Object.entries(this.results).filter(([, r]) => (r.by ?? mark) === mark));   // an older script's, or an older system's, answers aren't this run's
    this.mark = mark;
    if (!resume) { this.results = ["all", "every"].includes(mode) ? {} : { ...this.results }; for (const j of jobs) for (const k of j.keys) delete this.results[k]; }
    this.halt = ""; this.last = null; this.leftBehind = []; this.kept = []; K.blocked = []; K.made = []; this.mode = mode; this.jobs = jobs;
    this.at = resume ? saved.jobs.flatMap(j => j.keys).filter(k => this.results[k]).length : 0; this.total = this.at + jobs.reduce((n, j) => n + j.keys.length, 0); this.started = resume ? saved.started ?? Date.now() : Date.now();
    const where = game.scenes.viewed ?? canvas.scene ?? null, was = { sceneId: where?.id ?? null, level: canvas.level?.id ?? null, activeId: mode === "player" ? list(game.scenes).find(s => s.active)?.id ?? null : null, combatId: list(game.combats).find(c => c.active)?.id ?? null, pan: canvas.ready && canvas.stage?.pivot ? { x: canvas.stage.pivot.x, y: canvas.stage.pivot.y, scale: canvas.stage.scale?.x ?? 1 } : null, layer: canvas.activeLayer?.options?.name ?? null };
    let began = false, unwatch = () => {}, stumbles = 0, crowd = 0;
    try {
      this.panel.busy("Preparando\u2026");
      this.importer ??= importer(); const twin = await this.importer.check();
      if (twin) { this.results = before; this.panel.refused([`O script leria outra cópia do sistema, e os testes não valeriam nada (${twin}).`]); return null; }
      this.snapshot = takeSnapshot(); Object.assign(this.snapshot.settings, owed); const UI = await this.importer.load("settingsui"); this.base = baseSettings((UI.SETTINGS_GROUPS ?? []).flatMap(g => g.keys ?? []).filter(k => UI.RELOAD_STATUS?.[k] !== "reload"));
      try { this.store.write({ v: 2, user: game.user.id, dirty: true, snapshot: this.snapshot, was, mode, jobs: resume ? saved.jobs : jobs, started: this.started, results: this.results, running: null }); began = true; }
      catch (e) { this.results = before; if (!owed || !Object.keys(owed).length) this.store.clear(); this.panel.refused(["O navegador não deixou guardar as suas configurações (armazenamento cheio). Sem essa cópia os testes não começam."]); return null; }
      this.ear = new Ear(this.importer.base); this.ear.start(); K.start(); this.opened = openIds(); unwatch = this.unwatch = this.watch({ settings: Object.fromEntries(Object.keys(owed).map(id => [id, [readSetting(id)]])), clock: this.snapshot.clock, flags: this.snapshot.flags });   // owed: what stands there is still an earlier run's
      K.player = mode === "player";
      // someone who comes in meanwhile would play in the middle of the tests: it stops at once
      if (!K.player) crowd = setInterval(() => { if (!this.halt && list(game.users).some(u => u.active && u.id !== game.user?.id)) this.stop("stopped by itself: somebody else connected"); }, 1000);
      await this.openScene(mode === "player");
      for (const j of jobs) {
        if (this.halt) break;
        const now = mayStart(mode, K).refuse; if (now.length) { this.stop(`stopped by itself: ${now.join(" ")}`); break; }
        // whatever happens in one test, the next one runs: its own failures are in its results; here it is the staging or the cleaning that broke
        try { await this.job(j); stumbles = 0; }
        catch (e) {
          if (this.lock.lost()) break;
          console.error("live tests |", j.test, e); for (const k of j.keys) this.results[k] ??= { status: "BROKE", detail: `between the tests: ${cut(asError(e).message, 300)}${placeOf(asError(e))}`, ms: 0, checks: 0 }; this.store.patch({ results: this.results, running: null });
          if (++stumbles >= 5) { this.halt ||= `the runner stopped: five tests in a row could not be staged or cleaned up (${cut(asError(e).message, 200)})`; break; }
          try { await within(this.clear(), 60000, "cleaning up"); } catch (x) { this.leftBehind.push(`after ${j.test}: ${asError(x).message}`); }
        }
      }
    } catch (e) { this.halt ||= `the runner stopped: ${asError(e).message}`; console.error("live tests |", e); }
    finally {
      if (began && this.lock.lost()) {   // the tab slept, another one took over and has already put everything back: nothing here may be touched any more
        this.halt = "another tab took over"; clearInterval(crowd); unwatch(); K.stop(); this.ear?.stop(); this.dice.set(null); this.last = null;
      } else if (began) {
        clearInterval(crowd); this.panel.busy("Deixando tudo como estava\u2026"); let clean = true, bad = [];
        try { this.dice.set(null); await within(this.closeAll(), 30000, "closing the windows"); } catch (e) { this.leftBehind.push(`closing the windows: ${asError(e).message}`); }
        try { bad = await this.tidyWorld(was); } catch (e) { clean = false; this.leftBehind.push(`the end: ${asError(e).message} (the next start tries again)`); }
        unwatch(); K.stop(); this.ear?.stop(); try { this.last = this.report(); } catch (e) { this.last = `The report could not be written: ${asError(e).message}\n${json(this.results)?.slice(0, REPORT_MAX - 200)}`; }
        this.close(clean, bad.failed, { last: this.last, ...(this.halt ? {} : { jobs: null }) });
      }
    }
    if (!this.last) { this.panel.refused([this.halt === "another tab took over" ? "Outra aba assumiu os testes. Esta parou sem mexer em mais nada." : this.halt]); return null; }
    this.panel.over(this.last, this.counts()); return this.last;
  }
  stop(why = "stopped by Lucas") { if (this.running && !this.halt) { this.halt = why; this.panel.answer?.({ answer: "stop" }); } }

  /* ---------------- one test */
  session(test) { return { id: test.id, scene: this.scene, creatures: new Map(), combat: null, shared: {}, mark: performance.now(), ran: new Map(), hoverStyle: null, dark: false, live: null }; }
  async job({ test: id, keys }) {
    if (this.lock.lost()) throw new Error("another tab took over");
    if (!this.scene || !game.scenes.get(this.scene.id)) await this.openScene(this.mode === "player");
    const T = this.book.tests.find(x => x.id === id); let ses = this.session(T), first = true;
    // a part that stands on another one outside this run has it staged first, its answer not counted
    const need1 = p => needed(T, p, p.needs ?? p.after), order = [], put1 = (p, staging, up = []) => { if (order.some(o => o.p === p) || up.includes(p)) return; const n = need1(p); if (n) put1(n, !keys.includes(n.key), [...up, p]); order.push({ p, staging }); };
    for (const k of keys) put1(this.book.byKey.get(k), false);
    const ready = async () => { await within(this.home(), 60000, "the place each test begins in"); if (T.setup) { const r = await this.part(ses, { claim: `${id}#setup`, key: `${id}#setup`, text: "the setup", kind: "auto", run: T.setup, timeout: Math.max(LIMIT, T.setupTimeout ?? 0) }, { setup: true }); if (r.status !== "PASS") return r; } return null; };
    let bad = await ready();
    for (const { p, staging } of order) {
      if (this.halt || this.lock.lost()) break;
      if (!staging) { this.at++; this.panel.progress(this.at, this.total, p); }
      if (p.fresh && !first) { await within(this.clear(), 90000, "cleaning up"); ses = this.session(T); bad = await ready(); }
      first = false;
      const n = need1(p), nr = n ? ses.ran.get(n.key) ?? (p.fresh ? this.results[n.key] : null) : null, stops = p.needs ? ["FAIL", "BROKE", "SKIP"] : ["BROKE", "SKIP"]; let r;
      if (p.skip) r = { status: "SKIP", detail: typeof p.skip === "string" ? p.skip : "skipped by its recipe", ms: 0, checks: 0 };
      else if (bad) r = { ...bad, status: bad.status === "SKIP" ? "SKIP" : "BROKE", detail: `its setup: ${bad.detail}`, why: null };
      else if (nr && stops.includes(nr.status)) r = { status: "SKIP", detail: `needs ${n.key}, which ${{ FAIL: "failed", BROKE: "broke", SKIP: "was skipped" }[nr.status]}`, ms: 0, checks: 0 };
      else { if (!staging) this.store.patch({ running: p.key }); r = await this.part(ses, p); }
      ses.ran.set(p.key, r);
      if (r.stopped) break;
      if (!staging) { r.by = this.mark; this.results[p.key] = r; this.store.patch({ results: this.results, running: null, unmarked: [...this.keeper.mine].slice(-200) }); }
    }
    if (!this.lock.lost()) await within(this.clear(), 90000, "cleaning up");
  }
  /** The map drawn whole. A change of Foundry's color scheme has it drawn again, and a layer that isn't there yet can't be used (the first real run: "Cannot set properties of null (setting 'visible')", 6 parts). */
  async drawnMap() { for (let i = 0, still = 0; i < 400 && still < 3; i++) { still = canvas.ready && !canvas.loading && canvas.scene?.id === this.scene.id && canvas.tokens?.objects !== null && canvas.controls?.doors !== null ? still + 1 : 0; await rest(40); } }
  /** The place each test begins in: the base settings, the tests' scene on the canvas, the map at rest, nothing selected or open. */
  async home() { try { await this.settle(); } catch (e) { console.warn("live tests | the place a test begins in, once more:", e); await rest(1500); await this.drawnMap(); await this.settle(); } }
  async settle() {
    if (canvas.scene?.id !== this.scene.id) { await this.scene.view(); await this.onCanvas(this.scene); }
    await this.closeAll();
    await putBack({ ...this.snapshot, settings: { ...this.snapshot.settings, ...this.base } }, { sidebar: false }); await this.drawnMap();
    canvas.tokens?.activate?.(); canvas.pan({ x: (COLS * GRID) / 2, y: (ROWS * GRID) / 2, scale: 0.7 }); await rest(80);
  }
  async part(ses, p, { setup = false } = {}) {
    const out = { checks: [], notes: [], words: [], allowed: [] }, leash = new Leash((p.timeout ?? LIMIT) + thrown(45000), () => this.halt), t0 = performance.now(), blocked = this.keeper.blocked.length;
    let status = "", detail = "", stopped = false, well = true, h = null;
    try {
      h = helper(this, ses, p, leash, out); ses.live = h.me;
      await leash.race(Promise.resolve().then(async () => { await p.run?.(h.t); if (p.question) await h.t.ask(p.question, { prepare: p.prepare }); }));
      await leash.race(rest(80));   // a rejection nobody waited for shows by now
    } catch (e0) {
      const e = asError(e0);
      if (e instanceof Skip) { status = "SKIP"; detail = e.message; }
      else if (e instanceof Halt) { well = !leash.reason; stopped = /^stopped/.test(e.message) || !!this.halt; status = "BROKE"; detail = e.message; }
      else if (!(e instanceof End)) { status = "BROKE"; detail = e instanceof Broke ? e.message : `${e.name ?? "Error"}: ${e.message}${this.ear.whose("", e.stack) === "system" ? " (thrown by the system's own code)" : ""}`; if (!(e instanceof Broke)) detail += where(e); }
    }
    this.dice.set(null); this.keeper.asking = false;
    // what the part asked to have undone may still use its t: its checks are closed, its time is a new one
    out.closed = true; if (h?.undo.length) { leash.again(20000); for (const f of h.undo.splice(0).reverse()) try { await Promise.race([Promise.resolve(f()), rest(3000), leash.over]); } catch (e) { /* already gone */ } }
    leash.done(well); ses.live = null;
    // the console: an error since the test's last part ended (its setup's too) that isn't Foundry's own fails the part
    const errs = setup ? [] : this.ear.since(ses.mark).filter(e => e.from !== "foundry" && !out.allowed.some(r => r.test(e.text))); if (!setup) ses.mark = performance.now();
    const made = out.checks.length, bad = out.checks.filter(c => !c.ok).map(c => `${c.label}${c.detail ? ` (${c.detail})` : ""}`);
    for (const e of errs.slice(0, 3)) bad.push(`console: ${e.text} [${e.from}]`); if (errs.length > 3) bad.push(`console: ${errs.length - 3} more errors`);
    let why = [];
    if (status !== "SKIP" || out.checks.some(c => !c.ok)) {   // a part that stops early keeps what it already found red
      if (bad.length) { why = [...bad.slice(0, 5), ...(status === "BROKE" ? [`then it broke: ${detail}`] : [])]; detail = `${bad.slice(0, 5).join("; ")}${bad.length > 5 ? `; and ${bad.length - 5} more` : ""}${status === "BROKE" ? `; then it broke: ${detail}` : ""}`; status = "FAIL"; }
      else if (!status) { status = made || setup ? "PASS" : "BROKE"; if (!made && !setup) detail = "the recipe made no check"; }
    }
    if (leash.wasHidden && status !== "PASS") out.notes.push("the tab was hidden during this part");
    if (this.keeper.blocked.length > blocked) out.notes.push(`held back: ${cut(this.keeper.blocked.slice(blocked, blocked + 3).join(", "), 200)}`);
    return { status, detail: cut(detail, 900), ms: Math.round(performance.now() - t0), checks: made, ...(why.length > 1 ? { why: why.map(x => cut(x, 260)) } : {}), ...(out.notes.length ? { notes: out.notes } : {}), ...(out.words.length || p.kind !== "auto" ? { words: out.words.join(" ") } : {}), ...(stopped ? { stopped: true } : {}) };
  }
  /** The windows that a test left open. Not the ones that were open before, nor a document's of his own that he opened while he was asked. */
  strays() {
    const his = w => { const d = w.document ?? null; return !!d?.documentName && !d.pack && !this.keeper.ours(d) && game[TOP[d.documentName]]?.get?.(d.id) === d; };
    return [...[...(foundry.applications.instances?.entries?.() ?? [])], ...Object.entries(globalThis.ui?.windows ?? {})].filter(([id, w]) => !this.opened?.has(String(id)) && w?.rendered !== false && typeof w?.close === "function" && !his(w)).map(e => e[1]);
  }
  /** Windows, questions on the map and selections of a test, closed. Answers how many there were. */
  async closeAll() {
    let n = 0; const esc = () => { try { (document.body ?? window).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true })); } catch (e) { /* a page without a keyboard */ } };
    for (let i = 0; i < 12; i++) {   // one after another: a question that ends may show the next one
      const b = document.querySelector(BARS); if (!b) break; n++; esc(); await rest(60); if (!b.isConnected) continue;
      const no = [...b.querySelectorAll(".lb-give, [data-id=__cancel], .lb-cancel, [data-act=cancel]")][0]; if (no && !no.disabled) { no.click(); await rest(60); }
      if (b.isConnected) b.remove();
    }
    for (let i = 0; i < 6; i++) { const open = this.strays(); if (!open.length) break; n += open.length; for (const w of open) try { await Promise.race([w.close({ animate: false }), rest(1500)]); } catch (e) { /* closed */ } await rest(40); }
    try { game.tooltip?.deactivate?.(); } catch (e) { /* none up */ }
    for (const e of document.querySelectorAll(".lt-hover")) e.classList.remove("lt-hover");
    try { for (const k of [...(game.user.targets ?? [])]) k.setTarget(false, { releaseOthers: false }); canvas.tokens?.releaseAll?.(); } catch (e) { /* no canvas */ }
    return n;
  }
  /** Closes what still opens after the creatures are gone. fights: some were begun, so the system asks how the encounter ended, once its archive is written. */
  async quiet(fights = 0) {
    const t0 = performance.now(); let still = 0;
    if (fights) for (let i = 0; i < 40 && !this.strays().length; i++) await rest(50);
    while (still < 2 && performance.now() - t0 < 8000) { still = (await this.closeAll()) ? 0 : still + 1; await rest(60); }
  }
  async clear() {
    await this.closeAll(); const bad = await this.keeper.sweep(); await this.quiet(bad.fights); if (this.keeper.left().length) bad.push(...await this.keeper.sweep({ settle: 50 })); if (bad.length) this.leftBehind.push(...bad);
    if (this.scene && this.scene.environment && (Number(this.scene.environment.darknessLevel) || this.scene.environment.globalLight?.enabled === false)) await this.scene.update({ "environment.darknessLevel": 0, "environment.globalLight.enabled": true });
    bad.push(...await putBack({ ...this.snapshot, settings: { ...this.snapshot.settings, ...this.base } }, { sidebar: false })); return bad;
  }

  /* ---------------- the report */
  counts() { const n = { PASS: 0, FAIL: 0, BROKE: 0, SKIP: 0 }; for (const j of this.jobs ?? []) for (const k of j.keys) if (this.results[k]) n[this.results[k].status]++; return n; }
  /** The reasons that three parts or more share, so that a common cause is said once: [{ id, text, status, keys }]. Two are the same when they differ only in numbers and ids. */
  causes(done) {
    const by = new Map(), like = s => String(s).replace(/#[\da-f]{6}\b/gi, "#").replace(/\b(?=\w*\d)(?=\w*[a-z])\w{16}\b/gi, "#").replace(/-?\d+(?:[.,]\d+)*/g, "#");
    for (const [k, r] of done) if (["FAIL", "BROKE", "SKIP"].includes(r.status)) for (const w of new Set((r.why ?? [r.detail]).map(x => `${r.status === "SKIP" ? "SKIP " : ""}${like(x)}`))) { const c = by.get(w) ?? by.set(w, { keys: [], like: w, status: r.status, text: (r.why ?? [r.detail]).find(x => w.endsWith(like(x))) }).get(w); c.keys.push(k); }
    return { like, all: [...by.values()].filter(c => c.keys.length >= 3).sort((a, b) => b.keys.length - a.keys.length).map((c, i) => ({ ...c, id: `C${i + 1}` })) };
  }
  report() {
    const known = new Set(this.book.byKey.keys()), done = new Map(Object.entries(this.results).filter(([k]) => known.has(k))), n = { PASS: 0, FAIL: 0, BROKE: 0, SKIP: 0 }; for (const r of done.values()) n[r.status]++;
    const parts = [...this.book.byKey.values()], mods = list(game.modules).filter(m => m.active).map(m => m.id), ear = this.ear?.log ?? [], tally = l => { const m = new Map(); for (const e of l) { const k = `[${e.from}] ${e.text}`; m.set(k, (m.get(k) ?? 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]).map(([k, c]) => `${c > 1 ? `${c}x ` : ""}${k}`); };
    const head = [
      `2D12 LIVE TESTS, mode "${this.mode ?? "?"}"${this.halt ? ` (${this.halt})` : ""}`,
      `System ${game.system.version}, Foundry ${game.version ?? game.release?.version ?? "?"}, ${browser()}, window ${innerWidth} x ${innerHeight} at ${globalThis.devicePixelRatio ?? 1}, modules: ${cut(mods.join(", ") || "none", 600)}`,
      `Started ${stamp(this.started)}, ended ${stamp(Date.now())}. Script ${this.built || "unbuilt"}.`,
      `${done.size} of ${parts.length} parts have a result: ${n.PASS} PASS, ${n.FAIL} FAIL, ${n.BROKE} BROKE, ${n.SKIP} SKIP.`, ""];
    const { all: causes, like } = this.causes(done), causeOf = (r, x) => causes.find(c => c.like === `${r.status === "SKIP" ? "SKIP " : ""}${like(x)}`);
    /** Ids on one line a test: "n1 #1, #2; n2 #flow". */
    const ids = keys => { const m = new Map(); for (const k of keys) { const T = this.book.byKey.get(k).test.id; (m.get(T) ?? m.set(T, []).get(T)).push(k.slice(T.length)); } return [...m].map(([id, l]) => `${id} ${l.join(", ")}`); };
    const line = (p, w) => { const r = done.get(p.key), own = (r.why ?? [r.detail]).filter(x => !causeOf(r, x)), shared = [...new Set((r.why ?? [r.detail]).map(x => causeOf(r, x)?.id).filter(Boolean))]; if (!own.length) return null; return `${r.status} ${p.key}: ${cut(p.text, Math.min(120, w / 2))} => ${cut(own.join("; "), w)}${shared.length ? ` [and ${shared.join(", ")}]` : ""}${r.notes?.length && w >= 180 ? ` {${cut(r.notes.join("; "), w / 2)}}` : ""}`; };
    /** w: how long a line's detail may be; brief: 1 leaves out the notes and warnings, 2 writes the reds that remain as ids. */
    const body = (w, brief = 0) => {
      const out = [], red = brief > 1 ? { FAIL: 60, BROKE: 40, SKIP: 0 } : { FAIL: 1e9, BROKE: 1e9, SKIP: 1e9 };
      if (causes.length) { out.push("THE SAME REASON IN SEVERAL PARTS (each part's line below leaves it out; a part with no other reason has no line)"); for (const c of causes.slice(0, brief > 1 ? 25 : 60)) out.push(`[${c.id}] ${c.status}, in ${c.keys.length} parts: ${cut(c.text, w)}`, `   ${cut(ids(c.keys).join("; "), brief ? 400 : 1200)}`); out.push(""); }
      for (const s of ["FAIL", "BROKE", "SKIP"]) { const l = parts.filter(p => done.get(p.key)?.status === s), said = l.map(p => [p, line(p, s === "SKIP" ? Math.min(w, 160) : w)]).filter(e => e[1]), shown = said.slice(0, red[s]), rest1 = said.slice(red[s]); if (l.length) out.push(`${s} (${l.length}${said.length < l.length ? `, ${l.length - said.length} of them only for the reasons above` : ""})`, ...shown.map(e => e[1]), ...(rest1.length ? [`and, without their details: ${ids(rest1.map(e => e[0].key)).join("; ")}`] : []), ""); }
      const looks = parts.filter(p => p.kind !== "auto" && done.get(p.key)); if (looks.length) out.push("ASKED TO LUCAS", ...looks.map(p => { const r = done.get(p.key); return `${p.key}: ${{ PASS: "OK", FAIL: r.words ? "not OK" : "a check failed, or not OK", SKIP: "skipped", BROKE: "not asked, it broke" }[r.status]}${r.words ? `: "${cut(r.words, Math.max(w, 200))}"` : ""}`; }), "");
      if (this.leftBehind.length) out.push("NOT PUT BACK OR NOT DELETED", ...[...new Set(this.leftBehind)].slice(0, 20).map(e => cut(e, 200)), "");
      if (this.kept.length) out.push("CHANGED BY LUCAS HIMSELF, LEFT AS THEY ARE", ...this.kept.slice(0, 20).map(e => cut(e, 200)), "");
      if (this.keeper.blocked.length) { const m = tally(this.keeper.blocked.map(text => ({ from: "", text }))).map(x => x.replace("[] ", "")); out.push(`HELD BACK (writes to what was there before): ${cut(m.join("; "), Math.max(w, 300))}`, ""); }
      const said = parts.filter(p => done.get(p.key)?.status === "PASS" && done.get(p.key).notes?.length); if (said.length && !brief) out.push("NOTES ON WHAT PASSED", ...said.map(p => `${p.key}: ${cut(done.get(p.key).notes.join("; "), w / 2)}`), "");
      const errs = tally(ear.filter(e => e.kind === "error")), warns = tally(ear.filter(e => e.kind === "warn" && e.from === "system"));
      if (errs.length) out.push("CONSOLE ERRORS (Foundry's own are listed, not counted)", ...errs.slice(0, brief ? 8 : 20).map(e => cut(e, w)), errs.length > (brief ? 8 : 20) ? `and ${errs.length - (brief ? 8 : 20)} others` : "", ""); if (warns.length && !brief) out.push("THE SYSTEM'S OWN WARNINGS (not counted)", ...warns.slice(0, 15).map(e => cut(e, w / 2)), "");
      const pass = ids(parts.filter(p => done.get(p.key)?.status === "PASS").map(p => p.key)); if (pass.length) out.push("PASS", ...pass, "");
      const old = parts.filter(p => !done.get(p.key) && this.book.before.has(p.key)); if (old.length) out.push(`LEFT OUT, PASSED IN AN EARLIER REPORT (${old.length})`, "");
      const not = ids(parts.filter(p => !done.get(p.key) && !this.book.before.has(p.key)).map(p => p.key)); if (not.length) out.push("NOT RUN", ...(brief ? [not.join("; ")] : not), "");
      if (this.book.wrong.length) out.push("RECIPES WITH A MISTAKE", ...this.book.wrong.slice(0, 20), "");
      return [...head, ...out].join("\n").replace(/\n{3,}/g, "\n\n").trim();
    };
    for (const [w, brief] of [[500, 0], [300, 0], [220, 0], [220, 1], [140, 1], [90, 1], [120, 2], [70, 2]]) { const r = body(w, brief); if (r.length <= REPORT_MAX) return r; }
    return `${body(70, 2).slice(0, REPORT_MAX - 60)}\n(cut here: the report was too long)`;
  }
}

/* ================================================================ how long it takes */
/** ms that a part takes, read from its own code: the sleeps it says, and what a call of t costs (each waits for the page, the map and the server). A guess: the helpers of a
 *  recipe file can't be looked into, so each awaited call that isn't a known one counts as an ordinary step. smoke.mjs holds it against the clock. */
const COST = { spawn: 350, combat: 1100, turnOf: 900, endTurn: 900, use: 900, roll: 700, select: 400, target: 350, drag: 900, move: 500, sheet: 450, setting: 180, theme: 350, look: 350, damage: 700, hit: 700, openChat: 420, region: 220, darkness: 500, clock: 260, light: 210, wall: 160, frames: 40, mapClick: 220, click: 40, hudRow: 500, sample: 900, give: 250, put: 200, weapon: 350 };
function guess(f, base = 0) {
  const s = typeof f === "function" ? String(f) : ""; let ms = base; if (!s) return ms;
  for (const m of s.matchAll(/\bsleep\((\d+)\)/g)) ms += Number(m[1]);
  for (const m of s.matchAll(/\bsample\([^;]*?,\s*(\d{3,5})\)/g)) ms += Number(m[1]);
  let known = 0; for (const m of s.matchAll(/\bt\.(\w+)\(/g)) if (COST[m[1]]) { ms += COST[m[1]]; known++; }
  return ms + Math.max(0, (s.match(/\bawait\b/g)?.length ?? 0) - known) * STEP;
}
const STEP = 260, STAGE = 3200;   // an awaited call of a recipe's own; clearing up after a test and beginning the next one
/** What a plan takes: { ms (as read from the code, or as it took here the last time), worst (every part runs out of time) }. */
function howLong(book, jobs, results = {}) {
  let ms = 0, worst = 0;
  for (const j of jobs) {
    const T = book.tests.find(x => x.id === j.test), parts = j.keys.map(k => book.byKey.get(k)).filter(p => p && !p.skip); if (!parts.length) continue;
    const stage = STAGE + guess(T.setup), fresh = parts.filter(p => p.fresh).length; ms += stage * (1 + fresh);
    const all = new Set(parts), up = p => { const n = needed(T, p, p.needs ?? p.after); if (n && !all.has(n)) { all.add(n); up(n); } }; parts.forEach(up);   // what they stand on is done again first
    for (const p of all) { const was = results[p.key]; ms += was?.ms > 0 ? was.ms : guess(p.run, 150); worst += p.timeout ?? LIMIT; }
    worst += (STAGE + LIMIT) * (1 + fresh);
  }
  return { ms: Math.round(ms), worst };
}
const minutes = ms => (ms < 90000 ? "1 minuto" : `${Math.round(ms / 60000)} minutos`);
const placeOf = e => where(e), where = e => { const l = String(e.stack ?? "").split("\n").slice(1).map(x => x.trim()).find(x => !/runner/.test(x)); return l ? ` at ${cut(l.replace(/^at /, ""), 120)}` : ""; };
const stamp = ms => { const d = new Date(ms), p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
const browser = () => { const u = globalThis.navigator?.userAgent ?? ""; const m = /(Edg|OPR|Firefox|Chrome|Version)\/([\d.]+)/g, all = [...u.matchAll(m)], b = all.find(x => /Edg|OPR/.test(x[1])) ?? all[0]; return b ? `${{ Edg: "Edge", OPR: "Opera", Version: "Safari" }[b[1]] ?? b[1]} ${b[2].split(".")[0]}${/Electron/.test(u) ? " (Foundry's app)" : ""}` : "an unknown browser"; };

/* ================================================================ the panel: its own inline style, so it looks the same whatever the tests do */
const BOX = "all:initial;position:fixed;left:120px;top:64px;z-index:2147483000;box-sizing:border-box;width:330px;max-height:80vh;overflow:auto;padding:10px 12px;border:1px solid #6b7280;border-radius:8px;background:#111827;color:#f3f4f6;font:14px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.5);";
const BTN = "all:unset;box-sizing:border-box;display:inline-block;margin:4px 6px 0 0;padding:6px 10px;border-radius:6px;background:#374151;color:#f9fafb;font:600 13px system-ui,sans-serif;cursor:pointer;pointer-events:auto;", GO = `${BTN}background:#2563eb;`, NO = `${BTN}background:#b91c1c;`;
class Panel {
  constructor(runner) { this.runner = runner; this.root = null; this.answer = null; this.shown = null; this.said = []; }
  el(tag, style = "", words = "", more = {}) { const e = document.createElement(tag); if (style) e.style.cssText = style; if (words) e.textContent = words; for (const [k, v] of Object.entries(more)) k.startsWith("on") ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v); return e; }
  button(words, style, f, name) { return this.el("button", style, words, { type: "button", "data-lt": name, onclick: ev => { ev.preventDefault?.(); ev.stopPropagation?.(); f(); } }); }
  draw(...kids) {
    if (!this.root?.isConnected) { this.root?.remove(); this.root = this.el("div", BOX, "", { id: "lt-panel" }); document.body.append(this.root); }
    const h = this.el("div", "font-weight:700;margin-bottom:6px;cursor:move;pointer-events:auto;", "Testes do 2d12"); h.addEventListener("pointerdown", ev => this.grab(ev));
    this.root.replaceChildren(h, ...kids.filter(Boolean)); this.through1(false); return this.root;
  }
  grab(ev) { const r = this.root.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top, go = e => { this.root.style.left = `${Math.max(0, e.clientX - dx)}px`; this.root.style.top = `${Math.max(0, e.clientY - dy)}px`; }, end = () => { window.removeEventListener("pointermove", go, true); window.removeEventListener("pointerup", end, true); }; window.addEventListener("pointermove", go, true); window.addEventListener("pointerup", end, true); }
  /** While a part runs by itself the mouse's events and elementFromPoint pass through the panel; its button still takes a press. */
  through1(on) { if (this.root) this.root.style.pointerEvents = on ? "none" : "auto"; }
  through(f) { const r = this.root; if (!r) return f(); const all = [r, ...r.querySelectorAll("*")], was = all.map(e => e.style.pointerEvents); for (const e of all) e.style.pointerEvents = "none"; try { return f(); } finally { all.forEach((e, i) => { e.style.pointerEvents = was[i]; }); } }
  line(words, style = "margin:4px 0;") { return this.el("div", `${style}white-space:pre-wrap;`, words); }
  /** The first screen. notes: what he should know before he starts. */
  home(notes = []) {
    const R = this.runner, left = R.store.read(), keys = (left.jobs ?? []).flatMap(j => j.keys).filter(k => R.book.byKey.has(k)), was = keys.filter(k => R.results[k]).length, cut1 = keys.length && was < keys.length ? { done: was, all: keys.length } : null, go = (m, o) => () => { R.run(m, o); }, pick = this.el("select", "all:revert;max-width:200px;margin-top:6px;pointer-events:auto;", "", { "data-lt": "which" });
    for (const T of R.book.tests) { const o = this.el("option", "", T.id, { value: T.id }); pick.append(o); }
    const last = R.store.read().last, n = PHASES.map(k => [...R.book.byKey.values()].filter(p => p.kind === k && !R.book.before.has(p.key)).length), old = R.book.before.size;
    const time = howLong(R.book, plan(R.book, "all").filter(j => j.phase === "auto"), R.results);
    this.draw(...[...notes, ...this.said.splice(0)].map(x => this.line(`\u26a0 ${x}`, "margin:4px 0;color:#fcd34d;")), this.line(`${n[0]} partes rodam sozinhas, ${n[1]} pedem o seu olho, ${n[2]} pedem um jogador.`), old ? this.line(`As ${old} que já passaram ficam de fora.`, "margin:4px 0;color:#9ca3af;font-size:12px;") : null,
      n[0] ? this.line(`As que rodam sozinhas levam cerca de ${minutes(time.ms)} (até ${minutes(time.ms * 2)} num servidor lento). Deixe só esta aba do Foundry aberta, e à vista.`, "margin:4px 0;color:#9ca3af;font-size:12px;") : null,
      this.line("Durante a rodada, o script usa uma cena própria e troca o tema e as configurações do 2d12. No fim, ele devolve tudo. As perguntas vêm só depois das partes automáticas.", "margin:4px 0;color:#9ca3af;font-size:12px;"),
      cut1 ? this.button(`Continuar de onde parou (${cut1.done} de ${cut1.all})`, GO, go("all", { resume: true }), "resume") : null,
      this.button("Rodar tudo", cut1 ? BTN : GO, go("all"), "all"), this.button("Só os visuais", BTN, go("looks"), "looks"), this.button("Com jogador", BTN, go("player"), "player"), this.button("Só os que falharam", BTN, go("failed"), "failed"), old ? this.button("Repetir até as que passaram", BTN, go("every"), "every") : null,
      this.el("div"), pick, this.button("Rodar um teste", BTN, () => R.run("one", { test: pick.value || R.book.tests[0]?.id }), "one"), this.el("div"),
      last ? this.button("Último relatório", BTN, () => this.over(last), "last") : null, this.button("Fechar", BTN, () => this.close(), "close"));
  }
  busy(words) { this.draw(this.line(words)); }
  /** Things of a run that this browser knows nothing of. */
  leftovers() {
    const l = this.runner.strangers(), names = l.map(d => d.name).filter(Boolean);
    this.draw(this.line("Há coisas de outra rodada dos testes neste mundo:", "margin:4px 0;color:#fcd34d;"), this.line(cut(`${l.length} (${names.slice(0, 6).join(", ")}${names.length > 6 ? "\u2026" : ""})`, 200)),
      this.line("Se os testes estão rodando agora em outro navegador ou computador, espere acabarem. Se foram interrompidos, posso apagar o que eles criaram e devolver as configurações do mundo. Nada do que é seu é apagado."),
      this.button("Limpar os restos", GO, async () => { this.busy("Limpando\u2026"); const bad = await this.runner.cleanStrangers(); this.told(bad); this.home(); }, "sweep"), this.button("Voltar", BTN, () => this.home(), "back"));
  }
  /** A run cut short long ago: he may have played on since, so it is asked before anything is deleted. */
  old(s, go) {
    const R = this.runner, l = R.keeper.left(null), names = l.filter(d => d.documentName !== "ChatMessage").map(d => d.name).filter(Boolean);
    this.draw(this.line(`Uma rodada dos testes foi interrompida em ${stamp(s.at)}.`, "margin:4px 0;color:#fcd34d;"), this.line(names.length ? `Vou apagar o que ela criou: ${cut(names.join(", "), 300)}.` : "Ela não deixou nada criado no mundo."), this.line("E devolvo as configurações que ela trocou. O que você mudou depois fica como está."),
      this.button("Arrumar agora", GO, go, "mend"), this.button("Fechar", BTN, () => this.close(), "close"));
  }
  /** What could not be put back, or was left as he has it now, for the next screen. */
  told(bad = []) { const K = this.runner.kept; if (bad.length) this.said.push(`Não consegui arrumar: ${cut([...bad].join("; "), 300)}`); if (K.length) this.said.push(`Você mudou isto depois da rodada interrompida, então deixei como está: ${cut(K.join("; "), 400)}`); }
  refused(why) { this.draw(...why.map(x => this.line(x, "margin:4px 0;color:#fca5a5;")), this.button("Voltar", BTN, () => this.home(), "back")); }
  progress(i, n, p) { this.shown = [i, n, p]; this.draw(this.line(`${i} de ${n}`, "font-size:18px;font-weight:700;"), this.line(p.key, "margin:2px 0;color:#9ca3af;font-size:12px;"), this.line("Não mexa no mouse sobre o mapa e deixe esta aba à vista. O que for criado nesta aba agora é apagado no fim.", "margin:4px 0;font-size:12px;"), this.stopButton(NO)); this.through1(true); }
  /** Parar acts as the mouse goes down: the panel is drawn anew at each part, and a click could be lost between two. */
  stopButton(style) { const b = this.button("Parar", style, () => this.runner.stop(), "stop"); b.addEventListener?.("pointerdown", () => this.runner.stop()); return b; }
  quiet() { if (this.shown && this.runner.running) this.progress(...this.shown); }
  ask(question, { id = "" } = {}) {
    return new Promise(done => {
      const end = a => { this.answer = null; done(a); }, why = this.el("textarea", "all:revert;display:none;box-sizing:border-box;width:100%;height:64px;margin-top:6px;pointer-events:auto;", "", { "data-lt": "why", placeholder: "O que está errado?" });
      this.answer = end; let asked = false;
      const no = this.button("Não OK", NO, () => { if (!asked) { asked = true; why.style.display = "block"; no.textContent = "Enviar"; why.focus?.(); return; } end({ answer: "no", words: String(why.value ?? "").trim() }); }, "no");
      this.draw(this.shown ? this.line(`${this.shown[0]} de ${this.shown[1]}`, "color:#9ca3af;font-size:12px;") : null, this.line(question, "margin:4px 0;font-size:16px;font-weight:600;"), this.line(id, "color:#9ca3af;font-size:11px;"), why, this.button("OK", GO, () => end({ answer: "ok" }), "ok"), no, this.button("Pular", BTN, () => end({ answer: "skip" }), "skip"), this.button("Parar", BTN, () => this.runner.stop(), "stop"));
    });
  }
  over(report, n = null) {
    const box = this.el("textarea", "all:revert;box-sizing:border-box;width:100%;height:160px;margin-top:6px;font:11px monospace;pointer-events:auto;", "", { "data-lt": "report", readonly: "" }); box.value = report;
    const copy = this.button("Copiar relatório", GO, async () => { try { await (game.clipboard?.copyPlainText ? game.clipboard.copyPlainText(report) : navigator.clipboard.writeText(report)); copy.textContent = "Copiado"; } catch (e) { box.focus?.(); box.select?.(); copy.textContent = "Selecionado: aperte Ctrl+C"; } }, "copy");
    this.draw(n ? this.line(`Pronto: ${n.PASS} passaram, ${n.FAIL} falharam, ${n.BROKE} o script não conseguiu fazer, ${n.SKIP} pulados.`) : null, copy, this.button("Voltar", BTN, () => this.home(), "back"), box);
  }
  close() { this.root?.remove(); this.root = null; if (!this.runner.running) this.runner.lock?.close(); if (globalThis.twod12LiveTests?.runner === this.runner && !this.runner.running) delete globalThis.twod12LiveTests; }
}

/* ================================================================ the start: what the macro calls */
async function start({ recipes, built = "", passed = null }) {
  const open = globalThis.twod12LiveTests;
  if (open?.runner?.running) { open.runner.panel.quiet(); return open.runner; }
  open?.runner?.panel.close();
  const runner = new Runner({ recipes, built, passed }), P1 = runner.panel; globalThis.twod12LiveTests = { runner, report: () => runner.last ?? runner.store.read().last ?? "" };
  const may = mayStart("all", runner.keeper);
  if (game.system?.id !== SYS || !game.user?.isGM) { P1.refused(may.refuse); return runner; }
  const home = () => { const m = mayStart("all", runner.keeper); if (runner.strangers().length) P1.leftovers(); else P1.home([...m.refuse, ...m.warn]); };
  const mend = async () => {
    P1.busy("Arrumando o que a última rodada deixou\u2026"); const no = await runner.mine(); if (no.length) { P1.refused(no); return; }
    try { await runner.recover(); P1.told(runner.leftBehind); } finally { runner.lock.release(); } home();
  };
  const s = runner.store.read();
  if (!s.dirty && !s.debris) home(); else if (s.at && Date.now() - s.at > 3600000) P1.old(s, mend); else await mend();
  return runner;
}
Object.assign(__x, { SYS, GRID, Broke, Skip, Halt, End, show, importer, store, Lock, takeSnapshot, putBack, baseSettings, Keeper, Ear, Leash, rgba, luminance, ratio, gradients, facesFor, helper, readRecipes, plan, mayStart, Runner, guess, howLong, Panel, start });
return __x; })();
const SETS = [
/* ======== recipes-a.mjs */ (() => { const __x = {};
// Group A's recipes: sheets, cards, editors and typed messages. How one is written: README.md, "Writing a recipe". The headless tests of the same ids
// (twod12/tools/tests/checklist) prove the logic on a stand-in; here the same flows go through Lucas's own Foundry, and what they can't see is measured.
// What the bench can't show, what is assumed and which parts show a known bug: recipes-a.notes.md.
const AVE = "Aveline (level 1)", DUR = "Durgan (level 1)", TOB = "Tobin (level 1)", KAE = "Kaela (level 1)", SYL = "Sylwen (level 1)", ORC = "Orc Warrior", GOB = "Goblin Sneak", PRI = "Ash Priest";
// what lies behind the HUD, whose panel is a little see-through: a map of middle gray (about what the tests' scene shows)
const MAP = { under: "#808080" };
/** f() with the map's color counted behind a window or the HUD: Foundry's page has a solid black ground under the map's canvas, and a measure that walks up the page stops at it. */
function overMap(el, f) {
  const up = []; for (let e = el.closest(".application, #twod12-hud")?.parentElement; e; e = e.parentElement) up.push([e, e.getAttribute("style")]);
  for (const [e] of up) for (const [k, v] of [["transition", "none"], ["background-image", "none"], ["background-color", "transparent"]]) e.style.setProperty(k, v, "important");
  try { return f(); } finally { for (const [e, was] of up) was === null ? e.removeAttribute("style") : e.setAttribute("style", was); }
}
// ms left to a change that goes to the server and comes back as a new drawing of the sheet (his world may be hosted far away)
const SERVER = 450;
const CHIP = "[data-twod12-inline]", COND = '[data-twod12-inline="Condition"]';

/* ================================================================ small helpers: t is always the first argument */
/** An element's words as they are written: textContent, so a style's upper case or a closed tab doesn't change them. */
const words = el => String(el?.textContent ?? "").replace(/\s+/g, " ").trim();
const named = (list, re) => [...list].find(e => (re instanceof RegExp ? re.test(words(e)) : words(e) === re)) ?? null;
/** What the element is painted with, named in a FAIL's detail. */
const tag = el => (el ? `<${el.localName} class="${el.className?.baseVal ?? el.className}">` : "nothing");
const packDoc = async (t, pack, name) => { const p = t.need(game.packs.get(`twod12.${pack}`), `the compendium ${pack}`), e = t.need([...(await p.getIndex())].find(x => x.name === name), `${name} in the compendium ${pack}`); return t.need(await p.getDocument(e._id ?? e.id), `${name} of the compendium ${pack}`); };
/** A world item, as the sidebar's Create Item or a compendium's Import makes it. */
const makeItem = async (t, type, name) => t.need(await Item.create({ name, type, img: "icons/svg/aura.svg" }), `the world item ${name}`);
const copyItem = async (t, pack, name) => { const d = (await packDoc(t, pack, name)).toObject(); delete d._id; delete d.folder; return t.need(await Item.create(d), `a world copy of ${name}`); };
/** A document dropped on an element, as a drag from the sidebar or a compendium ends. */
async function drop(t, el, doc) {
  t.need(el, `the place to drop ${doc.name} on`); const data = new DataTransfer(), r = el.getBoundingClientRect(); data.setData("text/plain", JSON.stringify({ type: doc.documentName, uuid: doc.uuid }));
  el.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, composed: true, dataTransfer: data, clientX: r.left + r.width / 2, clientY: r.top + 8 })); await t.sleep(SERVER + 250);
}
/** An open sheet, looked at again at each step: it draws itself anew after every change, so an element of before is soon off the page. */
function face(t, doc) {
  const el = () => t.need(doc.sheet?.element?.isConnected && doc.sheet.element, `${doc.name}'s open sheet`), q = s => el().querySelector(s), all = s => [...el().querySelectorAll(s)];
  const press = async s => { await t.click(await t.until(() => (typeof s === "function" ? s() : q(s)), { what: `${typeof s === "function" ? "the button" : s} on ${doc.name}'s sheet` })); await t.sleep(SERVER); };
  const set = async (s, v) => { await t.type(await t.until(() => q(s), { what: `${s} on ${doc.name}'s sheet` }), v); await t.sleep(SERVER); };
  return { doc, el, q, all, press, set };
}
/** An item's sheet on its Details tab, where the rules are. */
async function rules(t, item) { await t.sheet(item, { tab: "details" }); const f = face(t, item); await t.until(() => f.q(".fr-tab"), { what: `the rules on ${item.name}'s Details tab` }); return { ...f, said: () => f.all(".fr-tab .fl-rule .fl-issue").map(words), press: s => f.press(`.fr-tab ${s}`), set: (s, v) => f.set(`.fr-tab ${s}`, v) }; }
/** An item's { } tab: its text, and the colored lines behind it. */
function codeOf(t, item) { const G = face(t, item), q = s => G.q(`[data-itemcode] ${s}`), src = () => t.need(q(".cv-src"), "the item's text"), lines = () => src().value.split("\n"); return { G, q, src, lines, row: re => G.all("[data-itemcode] .cv-l")[lines().findIndex(l => re.test(l))] }; }
/** The Inventory's Where button of an item: pressed, and a line of its menu chosen. Answers the menu's words. */
async function place(t, f, item, label) {
  const where = () => f.q(`.inv-row[data-item-id="${item.id}"] [data-action="whereMenu"]`);
  await t.click(await t.until(where, { what: `${item.name}'s Where button` })); const menu = await t.until(() => f.q(".inv-menu"), { what: "the Where menu" }), said = words(menu);
  await t.click(t.need(named(menu.querySelectorAll("button"), label), `"${label}" in the menu (${said})`)); await t.sleep(SERVER + 150); return said;
}
/** Scheme of the two parts of Foundry's setting ("" is Default). */
const schemes = async (t, iface, applications) => { const c = (await t.setting("core.uiConfig")) ?? {}; await t.setting("core.uiConfig", { ...c, colorScheme: { ...(c.colorScheme ?? {}), interface: iface, applications } }); await t.sleep(350); };
const both = async (t, f) => { for (const s of ["light", "dark"]) { await t.theme(s); await t.sleep(350); await f(s); } };
/** A color as Foundry computes it at this place of the page ("var(--ui-gold)"). */
const colorAt = (t, el, value) => { const p = document.createElement("i"); p.style.color = value; el.append(p); const c = getComputedStyle(p).color; p.remove(); return c; };
const lay = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
const wcag = (t, a, b) => { const x = t.luminance(a), y = t.luminance(b); return Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) / 100; };
/** A red, as the eye takes it: hue 340 to 20, and not a gray. */
const isRed = (t, c) => { const [r, g, b] = t.rgba(c), hi = Math.max(r, g, b), lo = Math.min(r, g, b); if (hi - lo < 40 || hi !== r) return false; const h = (60 * (g - b)) / (hi - lo); return h >= -20 && h <= 20; };
const shadowColor = s => /(rgba?\([^)]*\)|color\([^)]*\)|#[\da-f]{3,8})/i.exec(String(s ?? ""))?.[1] ?? "";
const rollWin = () => [...foundry.applications.instances.values()].filter(w => w.rendered !== false && w.element?.classList?.contains("rolldlg"));
const effectsOf = who => [...who.actor.effects].map(e => e.name);

/** A button inside a text, measured: what must be the same on every surface (look), how its name stands to the words around it (drop), what cuts it. */
function buttonFacts(t, a) {
  const icon = a.children[0], name = a.querySelector(".ti-name"), css = (e, k) => getComputedStyle(e)[k];
  const look = { border: `${css(a, "borderTopWidth")} ${css(a, "borderTopStyle")}`, cell: icon ? `${css(icon, "borderRightWidth")} ${css(icon, "borderRightStyle")}` : "no icon", name: name ? css(name, "paddingLeft") !== "0px" : false, display: css(a, "display") };
  // the line the letters stand on: an empty inline-block stands on it. The nearer of one before and one after, since the button may begin a new line
  const probe = put => { const p = document.createElement("span"); p.style.cssText = "display:inline-block;width:0;height:0;margin:0;padding:0;border:0;vertical-align:baseline"; put(p); const y = p.getBoundingClientRect().bottom; p.remove(); return y; };
  let off = null;
  if (name && !/flex|grid/.test(css(a.parentElement, "display"))) { const own = probe(p => name.prepend(p)), out = [probe(p => a.before(p)), probe(p => a.after(p))]; off = Math.min(...out.map(y => Math.abs(y - own))); }
  const r = a.getBoundingClientRect(), cuts = [];
  if (a.scrollWidth > a.clientWidth + 1 && css(a, "overflowX") !== "visible") cuts.push("its own box");
  for (let e = a.parentElement; e && !e.matches(".application, .chat-message, .twod12-hudcard, body"); e = e.parentElement) {
    const b = e.getBoundingClientRect(), x = css(e, "overflowX"), y = css(e, "overflowY");
    if (x !== "visible" && b.width && (r.left < b.left - 1 || r.right > b.right + 1)) cuts.push(tag(e));
    else if (/hidden|clip/.test(y) && b.height && (r.top < b.top - 1 || r.bottom > b.bottom + 1)) cuts.push(tag(e));
  }
  const i = icon?.getBoundingClientRect(), n = name?.getBoundingClientRect();
  return { label: words(name), look, off, cuts, size: { width: r.width, height: r.height }, cell: !!icon && icon !== name && icon.matches("i, img, svg") && Math.abs(i.right - n.left) <= 1 && i.width > 0, iconBox: i ? { width: i.width, height: i.height } : null };
}

/* ---------------- the steps that several parts of one test share (a part has its own t, so they are functions, not kept in t.shared) */
const smiteRow = t => t.need(t.$$('.tab[data-tab="actions"] .ps2-oa', t.who("Aveline").actor.sheet.element).find(r => r.dataset.itemId === t.who("Aveline").item("Smite", "action").id), "Smite's row on the Actions tab");
const isDark = async (t, label, who) => { const el = await t.sheet(who); await t.sleep(200); const page = t.need(t.$(".twod12.sheet", el), "the sheet's page"), c = t.contrast(page); t.check(`${label}: ${who}'s window is marked dark`, el.classList.contains("theme-dark") && !el.classList.contains("theme-light"), el.className); t.check(`${label}: it is drawn dark`, t.luminance(t.rgba(c.background)) < 0.2, c.background); };
/** Basic Attack's window from the HUD (the sheet's button offers no Fists: bugs-A.md, 4), with the orc targeted. */
async function openAttack(t, who) { for (const w of rollWin()) await t.closeWindow(w); await t.select(who); await t.target("Orc"); return t.need((await t.use(who, "Basic Attack", { wait: 5000 })).window, "Basic Attack's roll window"); }
const ways = t => t.$$('[data-act="use"]', rollWin().at(-1)?.element ?? document.createElement("i")), wayOn = t => ways(t).filter(b => b.getAttribute("aria-pressed") === "true").map(words).join();
async function choose(t, n) { await t.click(t.need(named(ways(t), n), `the choice ${n} on the Weapon line`)); await t.until(() => wayOn(t) === n, { what: `${n} pressed`, fail: true }); await oneWindow(t); await t.sleep(150); }
/** A choice opens the roll window anew, and the one before it stays on the page while Foundry's closing animation runs: gone, before anything looks for "the" window (t.roll takes the first). */
const oneWindow = t => t.until(() => document.querySelectorAll(".application.rolldlg").length === 1, { what: "the roll window before this one gone from the page" });
/** n916's message, typed as the chat takes it. */
async function typeCard(t) {
  const text = "Collapsing ceiling\nEach creature takes @Damage[2d6 Bl|to:targets], then is @Condition[pressed|value:1|to:targets].", since = t.now();
  if (typeof ui.chat?.processMessage === "function") await ui.chat.processMessage(text); else await ChatMessage.create({ content: text.replace("\n", "<br>") }); let msg = await t.until(() => t.messages(since).at(-1), { what: "the typed message" });
  if (!/<br|<\/p>/i.test(msg.content)) { t.note("ChatLog#processMessage kept the new line as plain text: the message was made again as the chat's own box stores it, with <br>"); await msg.delete(); msg = await ChatMessage.create({ content: text.replace("\n", "<br>") }); } await t.until(() => t.cardEl(msg)?.querySelector(CHIP), { what: "the message in the chat, with its buttons" }); await t.openChat(); t.cardEl(msg).scrollIntoView?.({ block: "end" }); return msg;
}
/** Words written in Create Button and sent to the chat. */
async function sendButton(t, text) {
  const B = await t.system("builder"); B.openBuilder(); const w = await t.window("twod12-button-builder"), since = t.now(); await t.type(t.need(t.$("#bb-words", w.element), "the box to write in"), text); await t.sleep(200); await t.click(t.need(t.$('[data-bb="send"]', w.element), "Send to chat")); const msg = await t.until(() => t.messages(since).at(-1), { what: "the sent card" }); await t.closeWindow(w); await t.until(() => t.cardEl(msg)?.querySelector(CHIP), { what: "the card in the chat" }); return msg;
}
const SKIN = ["Provoked 1", "Provoked 2", "Provoked 2", "1 higher"], actionRow = (t, i) => t.need(t.$$(`.tab[data-tab="actions"] [data-item-id="${i.id}"]`, t.who("Tobin").actor.sheet.element)[0], `${i.name} on the Actions tab`);
/** Each surface that shows Get Under Its Skin's or Tumble's buttons, while it is on the screen: f(its name, where the buttons are, the words they must have). */
async function surfaces(t, f) {
  const tob = t.who("Tobin"), skin = tob.item("Get Under Its Skin", "action"), tumble = tob.item("Tumble", "action");
  for (const w of rollWin()) await t.closeWindow(w); await t.openChat(); await t.sheet("Tobin", { tab: "actions" }); if (!actionRow(t, skin).querySelector(`.ar-card ${CHIP}`)) await t.click(t.need(t.$(".ps-nm", actionRow(t, skin)), "the Action's name")); const open = await t.until(() => actionRow(t, skin).querySelector(`.ar-card ${CHIP}`) && actionRow(t, skin).querySelector(".ar-card"), { what: "the Action's card on the sheet" }); open.scrollIntoView?.({ block: "center" }); await t.frames(3); await f("the sheet", open, SKIN);
  await t.closeWindow(tob.actor.sheet); const card = async i => { await t.rightClick(await t.hudRow("Tobin", i.name)); const c = await t.until(() => t.$(`.twod12-hudcard ${CHIP}`) && t.$(".twod12-hudcard"), { what: `${i.name}'s card in the HUD` }); await t.sleep(150); return c; };
  await f("the HUD", await card(skin), SKIN); await t.click(t.need(t.$(".twod12-hudcard .hc-x"), "the card's Close button")); await t.target("Orc Warrior"); const w = t.need((await t.use("Tobin", "Get Under Its Skin", { wait: 5000 })).window, "its roll window"); await f("the roll window", w.element, SKIN); const msg = t.need(await t.roll({ tier: 3 }), "its chat card"); await t.until(() => t.cardEl(msg)?.querySelector(CHIP), { what: "the button on the chat card" }); await t.openChat(); t.cardEl(msg).scrollIntoView?.({ block: "end" }); await t.frames(3); await f("the chat card", t.cardEl(msg), ["Provoked 2"]); t.shared.msg = msg;
  await f("Tumble in the HUD", await card(tumble), ["Appeal roll", "Instinct roll", "Advance 2", "Evade 2"]); await t.click(t.need(t.$(".twod12-hudcard .hc-x"), "the card's Close button")); await t.sheet("Tobin", { tab: "actions" }); await t.click(t.need(t.$('[data-action="useAction"], [data-action="useWith"], [data-action="useStamp"]', actionRow(t, tumble)), "Tumble's button on the sheet")); const tw = await t.window("rolldlg", { timeout: 5000 }); await f("Tumble's window", tw.element, ["Appeal roll", "Instinct roll", "Advance 2"]); await t.closeWindow(tw);
}

__x.default = {
  /* ============================================================ sheets */
  "n926-look-classic": {
    async setup(t) { await t.spawn(AVE, { name: "Aveline", col: 8, row: 9 }); await t.spawn(ORC, { name: "Orc", col: 11, row: 9 }); },
    parts: [
      { claim: "n926-look-classic#1", text: "in Classic each tab of both sheets shows its painted picture, 22 px, in Dark and in Light", timeout: 60000, async run(t) {
        await t.look("classic"); const seen = new Map();
        for (const scheme of ["dark", "light"]) {
          await t.theme(scheme);
          for (const [who, n] of [["Aveline", 10], ["Orc", 6]]) {
            const el = await t.sheet(who), tabs = t.$$(".ps-tabs .tabbtn", el), bad = [];
            for (const b of tabs) {
              const i = t.need(t.$("i", b), "the tab's picture"), key = b.dataset.tabTarget, url = /url\("?([^")]+)"?\)/.exec(t.css(i, "backgroundImage"))?.[1] ?? "", r = t.box(i), z = i.offsetWidth ? r.width / i.offsetWidth : 1, svg = t.$("svg", i);   // z: Foundry's Interface scale
              
              if (!new RegExp(`icons/classic/tab/${key}\\.svg`).test(url)) bad.push(`${key}: painted with ${url || "nothing"}`); else seen.set(key, url);
              if (Math.abs(r.width / z - 22) > 0.6 || Math.abs(r.height / z - 22) > 0.6) bad.push(`${key}: ${r.width} x ${r.height}`);
              if (svg?.firstElementChild && t.css(svg.firstElementChild, "visibility") !== "hidden") bad.push(`${key}: Modern's symbol shows too`);
            }
            t.check(`${who}'s ${n} tabs, in ${scheme}: each has its own painting, 22 x 22 px, alone`, tabs.length === n && !bad.length, bad.slice(0, 4).join("; ") || `${tabs.length} tabs`);
            await t.closeWindow(t.who(who).actor.sheet);
          }
        }
        const broken = [];
        for (const [key, url] of seen) { const im = new Image(); const ok = await new Promise(done => { im.onload = () => done(im.naturalWidth > 0); im.onerror = () => done(false); im.src = url; }); if (!ok) broken.push(key); }
        t.equal("the pictures that don't load", broken, []); t.equal("the two sheets have 12 different tabs", seen.size, 12);
      } },
      { claim: "n926-look-classic#flow", text: "a click opens each tab of both sheets, in Classic", timeout: 60000, async run(t) {
        await t.look("classic");
        for (const [who, n] of [["Aveline", 10], ["Orc", 6]]) {
          await t.sheet(who); const f = face(t, t.who(who).actor), keys = f.all(".ps-tabs .tabbtn").map(b => b.dataset.tabTarget), wrong = [];
          for (const k of keys) { await t.click(f.q(`.ps-tabs [data-tab-target="${k}"]`)); await t.frames(2); const on = f.all(".tab").filter(p => t.visible(p)).map(p => p.dataset.tab); if (on.join() !== k) wrong.push(`${k} shows ${on.join() || "nothing"}`); }
          t.check(`${who}: each of the ${n} tabs shows its own pane`, keys.length === n && !wrong.length, wrong.join("; ") || `${keys.length} tabs`);
        }
      } },
      { claim: "n926-look-classic#1", kind: "look", text: "each painted tab picture shows the same thing as Modern's symbol",
        question: "Na janela \"Abas: Modern e Classic\", no meio da tela: em cada par, a pintura de baixo mostra a mesma coisa que o s\u00edmbolo de cima?", async run(t) {
          const S = await t.system("statsyms"), tabs = ["favorites", "actions", "spells", "effects", "items", "build", "skills", "mastery", "upkeep", "notes", "builder", "loot"], w = document.createElement("div");
          w.style.cssText = "all:initial;position:fixed;left:50%;top:80px;transform:translateX(-40%);z-index:9000;padding:14px 18px;border-radius:8px;background:#f3ead6;color:#2a2018;font:600 14px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.6)";
          w.innerHTML = `<div style="font-size:16px;margin-bottom:10px">Abas: Modern e Classic</div><div style="display:grid;grid-template-columns:repeat(4,auto);gap:12px 22px">${tabs.map(k => `<div style="text-align:center"><span data-k="${k}" style="display:block;width:56px;height:56px;margin:0 auto 6px;color:#2a2018">${S.tabSym(k)}</span><img data-k="${k}" alt="" style="display:block;width:56px;height:56px;margin:0 auto" src="${foundry.utils.getRoute(`systems/twod12/icons/classic/tab/${k}.svg`)}"><div>${k}</div></div>`).join("")}</div>`;
          document.body.append(w); t.onCleanup(() => w.remove()); for (const s of w.querySelectorAll("svg")) s.style.cssText = "display:block;width:56px;height:56px;visibility:visible";
          await t.sleep(600); const gone = [...w.querySelectorAll("img")].filter(i => !(i.naturalWidth > 0)).map(i => i.dataset.k); t.check("the 12 pairs are drawn", w.querySelectorAll("svg").length === 12 && !gone.length, `not drawn: ${gone.join() || "a symbol"}`);
        } }
    ]
  },

  "n954-action-rows": {
    async setup(t) {
      await t.spawn(AVE, { name: "Aveline", col: 9, row: 9 }); await t.spawn(ORC, { name: "Orc", col: 10, row: 9, hostile: true });
    },
    parts: [
      { claim: "n954-action-rows#1", text: "smaller names and AP chips, lower rows", async run(t) {
        await t.sheet("Aveline", { tab: "actions" }); const row = smiteRow(t), nm = t.need(t.$(".ps-nm", row), "Smite's name"), chips = t.$$("button.ps2-st", row), bar = t.need(t.$(".ps2-bar", row), "Smite's bar");
        t.equal("the row is written as before: the AP chips, the name, the distance and the Defense", [chips.map(words), words(nm), words(t.$(".ps2-dv", row))], [["2 AP", "3 AP"], "Smite", "Weapon (1 sq.) \u00b7 AD"]);
        const zoom = e => (e.offsetWidth ? e.getBoundingClientRect().width / e.offsetWidth : 1), high = e => t.box(e).height / zoom(e);
        t.equal("the name is 13.5 px, semibold", [t.css(nm, "fontSize"), String(t.css(nm, "fontWeight"))], ["13.5px", "600"]); t.equal("a chip's words are 11.5 px", t.css(chips[0], "fontSize"), "11.5px");
        t.near("a chip is 18 px high", high(chips[0]), 18, 1.5); t.near("a chip is about 36 px wide", t.box(chips[0]).width / zoom(chips[0]), 36, 5); t.check("a row of one line is 28 px high or less", high(bar) > 0 && high(bar) <= 28.5, `${high(bar)} px`);
      } },
      { claim: "n954-action-rows#1", text: "the distance is quieter than the name; the Defense is bright and bold", async run(t) {
        for (const s of ["dark", "light"]) {
          await t.theme(s); await t.sheet("Aveline", { tab: "actions" }); const row = smiteRow(t), dv = t.need(t.$(".ps2-dv", row), "Smite's distance"), ad = t.need(t.$("b", dv), "Smite's Defense"), [name, dist, def] = [t.$(".ps-nm", row), dv, ad].map(e => t.contrast(e).ratio);
          t.check(`in ${s}: the distance has less contrast than the name`, dist < name, `${dist}, the name ${name}`); t.check(`in ${s}: the Defense has more than the distance`, def > dist, `${def}, the distance ${dist}`); t.check(`in ${s}: the Defense is bold`, Number(t.css(ad, "fontWeight")) >= 700, t.css(ad, "fontWeight"));
        }
      } },
      { claim: "n954-action-rows#flow", text: "with both sheets open, Designer mode puts the diamonds after the names at once, and takes them off", async run(t) {
        await t.setting("designerMode", false); const A = t.who("Aveline").actor, O = t.who("Orc").actor, els = [await t.sheet("Aveline", { tab: "actions" }), await t.sheet("Orc", { tab: "actions" })];
        const rows = a => t.$$('.tab[data-tab="actions"] .ps2-oa', a.sheet.element), dia = a => rows(a).filter(r => r.querySelector(".ps2-bar .autodia")).length, rated = a => rows(a).filter(r => a.items.get(r.dataset.itemId)?.system.automation).length;
        t.equal("off: no diamond on either sheet", [dia(A), dia(O)], [0, 0]); t.check("there are Actions with a rating on both", rated(A) > 3 && rated(O) > 1, `${rated(A)} and ${rated(O)}`);
        await t.setting("designerMode", true); await t.until(() => dia(A) && dia(O), { what: "the diamonds on both open sheets", fail: true, timeout: 3000 });
        t.equal("a diamond on each rated Action, on both", [dia(A), dia(O)], [rated(A), rated(O)]); t.check("no sheet was closed for it", els.every((e, i) => e.isConnected && [A, O][i].sheet.element === e));
        await t.setting("designerMode", false);
      } },
      { claim: "n954-action-rows#3", text: "Smite's AP chip is easy to hit: its size, nothing over it, no chip over another", async run(t) {
        await t.closeWindow(t.who("Orc").actor.sheet); await t.sheet("Aveline", { tab: "actions" }); t.who("Aveline").actor.sheet.bringToFront?.(); const chips = t.$$("button.ps2-st", smiteRow(t));
        t.equal("Smite has two chips", chips.length, 2); chips[0].scrollIntoView({ block: "center" }); await t.frames(3);
        for (const c of chips) {
          const r = t.box(c), z = c.offsetWidth ? r.width / c.offsetWidth : 1; t.check(`${words(c)}: 34 x 17 px or more`, r.width / z >= 34 && r.height / z >= 17, `${r.width} x ${r.height}, scale ${z}`);
          const miss = [[r.x, r.y], [r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2]].map(([x, y]) => t.at(x, y)).filter(e => !(e && (e === c || c.contains(e))));
          t.check(`${words(c)}: the mouse finds it at its middle and in its corners`, !miss.length, `there it finds ${miss.map(tag).join(", ")}`);
        }
        const [a, b] = chips.map(c => t.box(c)); t.check("the two chips don't touch", a.right <= b.left + 0.5 || a.bottom <= b.top + 0.5, [a, b]);
      } },
      { claim: "n954-action-rows#3", text: "a click on the 2 AP chip opens Smite's roll window, on the screen", async run(t) {
        await t.sheet("Aveline", { tab: "actions" }); await t.select("Aveline"); await t.target("Orc"); await t.click(t.$$("button.ps2-st", smiteRow(t))[0]);
        const w = await t.window("rolldlg", { timeout: 5000 }); t.check("the window is Smite's", /Smite/.test(words(w.element)), words(w.element).slice(0, 120)); t.check("all of it is on the screen", t.inView(w.element), t.box(w.element));
        t.equal("it opens at 2 AP", t.$$('[data-act="ver"][aria-pressed="true"]', w.element).map(b => b.dataset.ap), ["2"]); await t.closeWindow(w);
      } },
      { claim: "n954-action-rows#3", text: "a click on the 3 AP chip opens the window at 3 AP", async run(t) {
        await t.sheet("Aveline", { tab: "actions" }); await t.select("Aveline"); await t.target("Orc"); await t.click(t.$$("button.ps2-st", smiteRow(t))[1]); const w = await t.window("rolldlg", { timeout: 5000 });
        t.equal("the Version pressed", t.$$('[data-act="ver"][aria-pressed="true"]', w.element).map(b => b.dataset.ap), ["3"]); await t.closeWindow(w);
      } }
    ]
  },

  "n928-faint-labels": {
    async setup(t) {
      await t.spawn(AVE, { name: "Aveline", col: 9, row: 9 }); await t.spawn(ORC, { name: "Orc", col: 10, row: 9, hostile: true }); await t.combat(["Aveline", "Orc"], { order: ["Aveline", "Orc"] });
      await t.look("modern"); await t.select("Aveline"); await t.sheet("Aveline");
    },
    parts: [
      { claim: "n928-faint-labels#1", text: "Surge and the words on the Vigor and Resolve bars are easy to read, in Light and in Dark", async run(t) {
        await both(t, async s => {
          await t.select("Aveline"); const hud = await t.until(t.hudEl, { what: "the HUD" }), k = t.need(t.$(".h3-surge .k", hud), "the word Surge on the HUD's badge");
          t.equal(`${s}: the badge says Surge`, words(k), "Surge"); overMap(hud, () => { t.readable(`${s}: Surge`, k, 4.5, MAP); t.readable(`${s}: Surge's number`, t.need(t.$(".h3-surge .v b", hud), "Surge's number"), 4.5, MAP); });
          const bars = t.$$(".hb-bar", hud).filter(b => /^(Vigor|Resolve)/.test(words(b))); t.equal(`${s}: the two bars are there`, bars.map(b => words(t.$(".hb-blbl", b))), ["Vigor", "Resolve"]);
          for (const b of bars) {
            // the words are painted by a background cut to their shape: a light ink over the fill, the page's ink past it (hud.css, .hb-bw)
            const name = words(t.$(".hb-blbl", b)), fill = t.need(t.$("i", b), "the bar's fill"), under = overMap(hud, () => t.contrast(b, MAP).background), over = t.rgba(t.css(fill, "backgroundColor")), a = over[3] * Number(t.css(fill, "opacity") || 1), full = lay([over[0], over[1], over[2], a], t.rgba(under));
            const on = wcag(t, t.rgba(colorAt(t, b, "var(--ui-btn-ink-light)")), full), past = wcag(t, t.rgba(colorAt(t, b, "var(--ui-ink)")), t.rgba(under));
            t.check(`${s}: ${name}'s words over its fill, 4.5 or more`, on >= 4.5, on); t.check(`${s}: ${name}'s words past its fill, 4.5 or more`, past >= 4.5, past); t.check(`${s}: ${name} is not cut`, words(b).match(/\d+\/\d+/) && !t.cutText(b).length, t.cutText(b));
          }
        });
      } },
      { claim: "n928-faint-labels#2", text: "on a hovered line the Distance and [V/R] are easy to read, in Light and in Dark", async run(t) {
        await both(t, async s => {
          const row = await t.hudRow("Aveline", "Smite"); await t.hover(row); await t.sleep(250); const dist = t.need(t.$(".h3-dist", row), "the Distance on Smite's line"), pool = t.need(t.$(".h3-pool", row), "[V/R] on Smite's line");
          t.check(`${s}: the line is drawn as hovered`, getComputedStyle(t.need(t.$(".hb-sts", row), "the line's AP buttons")).visibility === "visible"); t.equal(`${s}: its words`, [words(pool), words(dist)], ["[V/R]", "[V/R]1 sq."]); 
          const maps = [["a black map", { under: "#000" }], ["a gray map", MAP]]; for (const [m, o] of maps) overMap(row, () => { t.readable(`${s}, over ${m}: the Distance`, dist, 4.5, o); t.readable(`${s}, over ${m}: [V/R]`, pool, 4.5, o); }); await t.unhover(row);
          // with the orc beside her targeted, the Distance takes the ink of "in range"
          await t.target("Orc"); const aimed = () => t.$(`[data-item-id="${t.who("Aveline").item("Smite", "action").id}"] .h3-dist.d-in`, t.hudEl()), near = await t.until(aimed, { what: "the Distance in the ink of a target in range" }), line = near.closest(".hb-ln"); await t.hover(line); await t.sleep(250); for (const [m, o] of maps) overMap(line, () => t.readable(`${s}, over ${m}: the Distance to a target in range`, near, 4.5, o)); await t.unhover(line); await t.untarget();
        });
      } },
      { claim: "n928-faint-labels#3", text: "over a bright map the window's title and the sheet's Level line are easy to read", async run(t) {
        await both(t, async s => {
          const el = await t.sheet("Aveline"), title = t.need(t.$(".window-header .window-title", el), "the window's title"), level = t.need(t.$(".ps2-l1", el), "the sheet's Level line");
          t.check(`${s}: the Level line`, /^Level 1 \u00b7 Stage 0/.test(words(level)), words(level)); overMap(el, () => t.readable(`${s}: the Level line`, t.need(t.$("span", level), "Level 1"), 4.5, { under: "#fff" }));
          // pure white behind a see-through bar is the worst map there is: 3 to 1 is asked there (v0.0.928 took 3.9 for Light), and the number goes in the report
          overMap(el, () => { const c = t.contrast(title, { under: "#fff" }); t.note(`${s}: the title over pure white ${c.ratio} (${c.color} on ${c.background})`); t.readable(`${s}: the title over a pure white map`, title, 3, { under: "#fff" }); });
        });
      } },
      { claim: "n928-faint-labels#3", text: "the title bar is still see-through, in Light and in Dark", async run(t) {
        await both(t, async s => { const el = await t.sheet("Aveline"), a = t.rgba(t.css(t.need(t.$(".window-header", el), "the title bar"), "backgroundColor"))[3]; t.check(`${s}: its color lets the map through`, a > 0 && a < 1, `alpha ${a}`); });
      } },
      { claim: "n928-faint-labels#3", text: "nothing moves from Light to Dark: the title bar, the title, the Level line, the badge and the bars", async run(t) {
        const at = {}; await both(t, async s => { const el = await t.sheet("Aveline"); await t.select("Aveline"); await t.sleep(300); const hud = await t.until(t.hudEl, { what: "the HUD" }), all = [[".window-header", el], [".window-title", el], [".ps2-l1", el], [".h3-surge", hud], [".hb-bars", hud]]; at[s] = Object.fromEntries(all.map(([q, r]) => { const b = t.box(t.need(t.$(q, r), q)); return [q, [b.left, b.top, b.width, b.height].map(n => Math.round(n * 2) / 2)]; })); });
        t.check("they have a size", Object.values(at.dark).every(r => r[2] > 0 && r[3] > 0), at.dark); t.equal("their places in Light and in Dark", at.light, at.dark);
      } }
    ]
  },

  "n1016-sheet-theme": {
    async setup(t) { await t.spawn(DUR, { name: "Durgan", col: 9, row: 9 }); await t.spawn(AVE, { name: "Aveline", col: 11, row: 9 }); },
    parts: [
      { claim: "n1016-sheet-theme#1", text: "with Foundry on Dark, a character's sheet opens dark, Applications on Dark or on Default", async run(t) {
        await schemes(t, "dark", "dark"); await isDark(t, "both on Dark", "Durgan"); await t.closeWindow(t.who("Durgan").actor.sheet); await schemes(t, "dark", ""); await isDark(t, "Applications on Default", "Durgan");
        await t.closeWindow(t.who("Durgan").actor.sheet); await schemes(t, "light", ""); const el = await t.sheet("Durgan"); await t.sleep(200); t.check("the control: with the Interface on Light it is light", el.classList.contains("theme-light") && t.luminance(t.rgba(t.contrast(t.$(".twod12.sheet", el)).background)) > 0.4, el.className);
      } },
      { claim: "n1016-sheet-theme#2", text: "Foundry's own Configure Sheet saved with nothing changed: both sheets are still dark", async run(t) {
        // Save writes Foundry's own list of sheet classes: kept first, put back with the other settings
        if (game.settings.settings.has("core.sheetClasses") && !game.settings.settings.get("core.sheetClasses").requiresReload) await t.setting("core.sheetClasses", foundry.utils.deepClone(await t.setting("core.sheetClasses")));
        await schemes(t, "dark", "dark"); const el = await t.sheet("Durgan"), D = t.who("Durgan").actor, picks = JSON.stringify(await t.setting("typeThemePicks")), menu = t.$('[data-action="configureSheet"]', el);
        const C = t.need(foundry.applications.apps?.DocumentSheetConfig, "Foundry's DocumentSheetConfig"), isIt = () => [...foundry.applications.instances.values()].find(w => w instanceof C && w.rendered !== false);
        if (menu) await t.click(menu, { force: true }); let w = await t.until(isIt, { timeout: 1500, soft: true }); if (!w) { t.note("the sheet's own Configure Sheet button did nothing: opened by its class"); new C({ document: D }).render({ force: true }); w = await t.until(isIt, { what: "the Configure Sheet window" }); }
        await t.sleep(300); const form = t.need(w.element.matches("form") ? w.element : t.$("form", w.element), "Configure Sheet's form"), fields = t.$$("select", form).map(s => s.name); t.note(`its fields: ${fields.join(", ")}`);
        await t.click(t.need(t.$('button[type="submit"]', form), "its Save button")); await t.until(() => !isIt(), { timeout: 8000, what: "Configure Sheet closed by its Save button" }); await t.sleep(600);
        t.equal("no theme was written down as picked by hand", JSON.stringify(await t.setting("typeThemePicks")), picks); await isDark(t, "after Save", "Durgan"); await isDark(t, "after Save", "Aveline");
      } }
    ]
  },

  /* ============================================================ the roll window */
  "n986-weapon-look": {
    async setup(t) {
      await t.spawn(ORC, { name: "Orc", col: 10, row: 9, hostile: true }); await t.spawn(SYL, { name: "Sylwen", col: 9, row: 9 }); await t.spawn(DUR, { name: "Durgan", col: 11, row: 9 });
      const S = t.shared, syl = t.who("Sylwen"); S.dirk = syl.item("Dirk", "weapon").id; for (const w of syl.actor.itemTypes.weapon) await w.update({ "system.wielded": w.name === "Dirk", "system.hand": "", "system.dropped": false });
      S.off = (await t.weapon("Durgan", "Dirk", { hand: "off" })).id;
    },
    parts: [
      { claim: "n986-weapon-look#1", text: "each choice on the Weapon line: the window stays where it stands, the card follows, nothing is rolled", async run(t) {
        const S = t.shared, w = await openAttack(t, "Sylwen"), at = () => { const b = t.box(rollWin().at(-1).element); return [Math.round(b.left), Math.round(b.top)]; }; t.equal("the choices", ways(t).map(words), ["Dirk", "Dirk, thrown", "Fists"]);
        const card = () => /Distance: (.*?)Target:/.exec(words(rollWin().at(-1).element))?.[1]?.trim() ?? "", seen = [card()];
        for (const moved of [false, true]) {
          if (moved) { rollWin().at(-1).setPosition({ left: 420, top: 90 }); await t.frames(3); } const from = at();
          for (const n of ["Dirk, thrown", "Fists", "Dirk"]) { await choose(t, n); if (!moved) seen.push(card()); t.equal(`${n}${moved ? ", the window moved first" : ""}: it stands where it stood`, at(), from); t.equal(`${n}: one window is open`, rollWin().length, 1); }
        }
        t.equal("the card's Distance follows", seen, ["1", "Thrown 4 / 8 / 12", "1", "1"]); t.equal("no message came", t.messages().length, 0); t.check("the Dirk is still in her hand", t.who("Sylwen").actor.items.get(S.dirk).system.wielded); t.check("the window was there from the start", !!w);
      } },
      { claim: "n986-weapon-look#flow", text: "Dirk, thrown and rolled: it leaves her hand; the result opens, with its properties, Thrown first", async run(t) {
        const S = t.shared; await openAttack(t, "Sylwen"); await choose(t, "Dirk, thrown"); const msg = t.need(await t.roll({ tier: 2 }), "the attack's card"), dirk = t.who("Sylwen").actor.items.get(S.dirk);
        await t.until(() => !dirk.system.wielded, { what: "the Dirk out of her hand", fail: true }); t.check("it lies on the ground", dirk.system.dropped); t.check("the card is of a throw", msg.getFlag("twod12", "action")?.thrown === true);
        await t.openChat(); const li = await t.until(() => t.cardEl(msg)?.querySelector(".cc-res-hd[data-cc-toggle]") && t.cardEl(msg), { what: "the card in the chat" }); await t.click(t.$(".cc-res-hd[data-cc-toggle]", li)); const props = () => t.$$("[data-cc-book]", t.cardEl(msg)).filter(e => t.visible(e));
        t.check("a click on the result opens it", await t.until(() => props().length, { soft: true, timeout: 1500 }), "no property of the weapon shows"); t.equal("the Dirk's properties, Thrown first", props().map(words), ["Thrown", "Concealable", "Light", "Melee"]); S.msg = msg;
      } },
      { claim: "n986-weapon-look#3", after: "n986-weapon-look#flow", text: "a click on Thrown opens the book's page Thrown, or names the rule and its chapter when the world has no book", async run(t) {
        const link = t.need(named(t.$$("[data-cc-book]", t.cardEl(t.shared.msg)), "Thrown"), "the property Thrown on the card"), page = [...game.journal].flatMap(j => [...j.pages]).find(p => p.name.toLowerCase() === "thrown"); await t.click(link);
        if (page) {
          t.note(`this world has the book: the page Thrown is in the Journal "${page.parent.name}"`); const w = await t.until(() => [...foundry.applications.instances.values()].find(x => x.document === page.parent && x.rendered !== false), { what: "the Journal's window", fail: true }); await t.sleep(600);
          t.equal("the page shown", w.pageId, page.id); t.check("its words are on the page", t.$(`[data-page-id="${page.id}"]`, w.element), "no element of that page"); await t.closeWindow(w);
        } else { t.note("this world has no Journal with a page Thrown: the window with the chapter is checked"); const w = await t.window("pickwin", { fail: true, timeout: 3000 }); t.check("the window names Thrown and Chapter 15", /Thrown is a rule of the book \(Chapter 15\)/.test(words(w.element)), words(w.element).slice(0, 200)); t.check("it is on the screen", t.inView(w.element), t.box(w.element)); await t.closeWindow(w); }
      } },
      { claim: "n986-weapon-look#4", text: "Durgan's two weapons: Thrown changes the Dirk's column and its Roll button alone; in Classic too, with nothing cut", async run(t) {
        const S = t.shared, dirk = t.who("Sylwen").actor.items.get(S.dirk); if (dirk.system.wielded) await dirk.update({ "system.wielded": false });   // else she flanks the orc with Durgan, in his hand's columns and not in a throw's
        for (const look of ["modern", "classic"]) {
          await t.look(look); await openAttack(t, "Durgan"); const el = () => rollWin().at(-1).element, cols = () => { const rows = t.$$(".rdd-r", el()).filter(r => !r.matches(".rdd-h")).map(r => [...r.children].filter(c => c.localName === "span").map(words)); return [0, 1].map(i => rows.map(r => r[i] ?? "").join(" | ")); }, rolls = () => t.$$('.rd-go[data-act="roll"]', el()).map(words);
          const c0 = cols(), r0 = rolls(), thr = () => t.$$(`[data-act="thr"][data-id="${S.off}"]`, el()).find(b => b.dataset.t === "throw"), msgs = t.messages().length; t.check(`${look}: two columns, two Roll buttons`, r0.length === 2 && c0.every(Boolean), [r0, c0]);
          await t.click(t.need(thr(), "Thrown in the Dirk's column")); await t.until(() => thr()?.getAttribute("aria-pressed") === "true", { what: `${look}: Thrown pressed`, fail: true }); await oneWindow(t); await t.sleep(150); const c1 = cols(), r1 = rolls();
          t.check(`${look}: the Dirk's column changed`, c1[1] !== c0[1], c1[1]); t.equal(`${look}: the sword's column didn't`, c1[0], c0[0]); t.check(`${look}: the Dirk's button says (thrown), the other stays`, /Dirk \(thrown\)/.test(r1[1]) && !/thrown/.test(r0[1]) && r1[0] === r0[0], [r0, r1]); t.equal(`${look}: nothing was rolled`, t.messages().length, msgs);
          const shown = [...t.$$(".rdd-h > span", el()), thr(), ...t.$$('.rd-go[data-act="roll"]', el())]; t.check(`${look}: columns, choice and buttons are inside the window`, shown.length >= 5 && shown.every(e => t.visible(e) && t.inside(e, el(), 2)), shown.filter(e => !(t.visible(e) && t.inside(e, el(), 2))).map(tag).join()); const cut = shown.flatMap(e => t.cutText(e)); t.check(`${look}: no words cut`, !cut.length, cut.join("; "));
          const other = t.$$(`[data-act="thr"][data-id="${S.off}"]`, el()).find(b => b.dataset.t !== "throw"), paint = e => ["backgroundColor", "backgroundImage", "borderTopColor", "color", "boxShadow"].map(k => t.css(e, k)).join(" / "); t.check(`${look}: the pressed choice looks different from the other`, other && paint(thr()) !== paint(other), paint(thr())); await t.closeWindow(rollWin().at(-1));
        }
        await t.look("modern");
      } }
    ]
  },

  /* ============================================================ the editors */
  "fx10-editor": {
    async setup(t) { await t.spawn(KAE, { name: "Kaela", col: 9, row: 9 }); },
    parts: [
      { claim: "fx10-editor#flow", text: "Home Burn: @origin.powr can't be read, @origin.pow can; Try it on Kaela says the rule applies", timeout: 60000, async run(t) {
        const burn = await makeItem(t, "effect", "Home Burn"), E = await rules(t, burn), kae = t.who("Kaela").actor;
        await E.press('[data-fr="newrule"]'); await E.press('[data-fr="newtype"][data-v="rolls"]'); await E.press('[data-fr="addmenu"]:not([data-ws])'); await E.press('[data-fr="addpart"][data-part="extraDamage"]'); await E.set('[data-fr-in="extraDamage.0.subtype"]', "Fi"); await E.set('[data-fr-in="extraDamage.0.dice"]', "1d6 + @origin.powr");
        const r = burn.system.rules[0]; t.equal("the rule is on the Effect", [r?.ruleType, r?.whoseRolls, r?.extraDamage?.[0]?.dice, r?.extraDamage?.[0]?.subtype], ["rolls", "theirs", "1d6 + @origin.powr", "Fi"]);
        await t.until(() => E.said().length, { what: "a line under the rule", fail: true }); t.check("one line says it can't be read, and names powr", E.said().length === 1 && /can't be read \(unknown name powr\)/.test(E.said()[0]), E.said().join(" / ")); t.check("the line shows on the sheet", t.visible(E.q(".fr-tab .fl-issue")));
        await E.set('[data-fr-in="extraDamage.0.dice"]', "1d6 + @origin.pow"); t.equal("corrected: the line is gone", E.said(), []); t.check("the rule reads as a sentence", /an extra 1d6 \+ the origin's Power Modifier \[V\] Fire damage/.test(words(E.q(".fr-tab .fl-rs"))), words(E.q(".fr-tab .fl-rs")));
        await E.press('[data-fr="try"]'); const who = t.need(E.q('.fr-tab [data-fl-try="who"]'), "Try it's list of creatures"), mine = t.need([...who.querySelectorAll("option")].find(o => o.value === kae.uuid) ?? [...who.querySelectorAll("option")].find(o => /Kaela/.test(words(o))), "Kaela in Try it's list"); await E.set('[data-fl-try="who"]', mine.value);
        const verdict = () => words(E.q(".fr-tab .fl-verdict")); t.check("Try it: the rule applies", /^\W*Applies/.test(verdict()), verdict()); t.check("it asks for no Action: the rule says nothing about one (the test's text is older)", !E.q('.fr-tab [data-fl-try="use"]'));
        await E.press('[data-fr="addmenu"]:not([data-ws])'); await E.press('[data-fr="addfam"][data-fam="action:trait"]'); await E.press('[data-fr="pickv"][data-v="spell"]');
        const pick = async n => { const s = await t.until(() => E.q('.fr-tab [data-fl-try="use"]'), { what: "Try it's list of Actions" }); await E.set('[data-fl-try="use"]', t.need([...s.querySelectorAll("option")].find(o => words(o).startsWith(n)), `${n} in the list`).value); return verdict(); };
        const bolt = await pick("Fire Bolt"), basic = await pick("Basic Attack"); t.check("with \"only their Spells\", Fire Bolt applies and Basic Attack doesn't", /^\W*Applies/.test(bolt) && /^\W*Doesn't apply/.test(basic), `${bolt} / ${basic}`);
      } },
      { claim: "fx10-editor#3", text: "Guard on a Feature: the line under the rule says that Guard comes from an Effect, and what to do", timeout: 45000, async run(t) {
        const item = await makeItem(t, "feature", "Home Guard"), G = await rules(t, item); await G.press('[data-fr="newrule"]'); await G.press('[data-fr="newtype"][data-v="stats"]'); await G.press('[data-ln="p:stat"]'); await G.press('[data-f="stat"][data-v="guard"]'); await G.press('[data-ln="p:amount"]'); await G.set('[data-fr-in="amount"]', "3");
        const r = item.system.rules[0]; t.equal("the rule: Guard 3", [r?.stat, Number(r?.amount)], ["guard", 3]); await t.until(() => G.said().length, { what: "a line under the rule", fail: true }); const s = G.said().join(" / "); t.check("Guard comes from an Effect", /Guard comes from an Effect/.test(s), s); t.check("put the rule on an Effect the Feature gives", /put (this|the) rule on an Effect/i.test(s) && /Feature/.test(s), s);
      } }
    ]
  },

  "fx11-worn-clock": {
    async setup(t) { await t.spawn(TOB, { name: "Tobin", col: 8, row: 9 }); await t.spawn(ORC, { name: "Orc", col: 12, row: 9, hostile: true }); },
    parts: [
      { claim: "fx11-worn-clock#flow", text: "Home Boots: carried, worn, held and put away; the rule Speed +1 counts only while in use", timeout: 60000, async run(t) {
        const tob = t.who("Tobin").actor, item = await makeItem(t, "gear", "Home Boots"); await t.sheet("Tobin", { tab: "items" }); const S = face(t, tob); await drop(t, S.q('.tab[data-tab="items"]'), item);
        const boots = await t.until(() => tob.itemTypes.gear.find(i => i.name === "Home Boots"), { what: "the boots on Tobin after the drop" }), G = await rules(t, boots), speed = () => [Number(/Speed\s*(\d+)/.exec(words(S.q(".ps2-stats")))?.[1]), tob.system.moveSpeed], where = () => words(S.q(`.inv-row[data-item-id="${boots.id}"] [data-action="whereMenu"]`)), was = speed()[1];
        await face(t, boots).set('[name="system.use"]', "worn"); await G.press('[data-fr="newrule"]'); await G.press('[data-fr="newtype"][data-v="stats"]'); await G.press('[data-ln="p:stat"]'); await G.press('[data-f="stat"][data-v="speed"]');
        const r = boots.system.rules[0]; t.equal("the rule: Speed, 1, an increase", [boots.system.use, r?.stat, Number(r?.amount), r?.countsAs], ["worn", "speed", 1, "bonus"]); t.equal("the Gear line's button", where(), "Carried"); t.equal("carried: his Speed hasn't changed, on the sheet and in his numbers", speed(), [was, was]);
        await place(t, S, boots, "Wear it"); t.equal("worn: the button", where(), "Worn"); t.equal("worn: his Speed is 1 higher", speed(), [was + 1, was + 1]);
        await face(t, boots).set('[name="system.use"]', "held"); await t.sleep(300); if (where() !== "Held") await place(t, S, boots, "Hold it"); t.equal("held: the button", where(), "Held"); t.equal("held: the rule still counts", speed(), [was + 1, was + 1]);
        await t.select("Tobin"); const hud = await t.until(t.hudEl, { what: "the HUD" }), tiles = t.$$('[data-hud="hands"]', hud).map(b => b.getAttribute("aria-label") ?? ""); t.check("the HUD's two hand tiles don't show the boots (a known gap)", tiles.length === 2 && !tiles.some(x => /Boots/.test(x)), tiles.join(" / "));
        await place(t, S, boots, "Put it away"); t.equal("put away: as before", [where(), ...speed()], ["Carried", was, was]); await place(t, S, boots, "Hold it"); t.equal("held again by its menu", [where(), ...speed()], ["Held", was + 1, was + 1]);
      } },
      { claim: "fx11-worn-clock#4", text: "with no fight, Blinded for 2 rounds shows 1 round left after 10 seconds of the game's clock, and ends after 10 more", async run(t) {
        t.need(!game.combat?.started, "a world with no fight running"); const orc = t.who("Orc").actor, fx = await t.put("Orc", "Blinded", { rounds: 2 }); await t.sheet("Orc", { tab: "effects" }); const O = face(t, orc), line = () => words(O.q(`[data-effect-id="${fx.id}"]`)); t.check("Blinded, 2 rounds", /Blinded/.test(line()) && /2 rounds/.test(line()), line());
        await t.clock(10); await t.until(() => /\b1 round\b/.test(line()), { what: "1 round left after 10 seconds", fail: true }); await t.clock(10); await t.until(() => !orc.effects.get(fx.id), { what: "its end after 10 more", fail: true }); t.check("he sees again", !orc.statuses.has("blinded")); t.check("its line is gone from the sheet", !O.q(`[data-effect-id="${fx.id}"]`));
      } }
    ]
  },

  "fx12-while-it-holds": {
    async setup(t) { await t.spawn(TOB, { name: "Tobin", col: 8, row: 9 }); await t.spawn(ORC, { name: "Orc", col: 13, row: 9, hostile: true }); await t.combat(["Tobin", "Orc"], { order: ["Tobin", "Orc"] }); },
    parts: [
      { claim: "fx12-while-it-holds#flow", text: "Home Rage gives Cinder Stride while Tobin is Bloodied, and takes it back when he is healed", timeout: 60000, async run(t) {
        const tob = t.who("Tobin").actor, rage = await makeItem(t, "feature", "Home Rage"), R = await rules(t, rage), stride = await packDoc(t, "actions", "Cinder Stride"), has = () => tob.itemTypes.action.some(i => i.name === "Cinder Stride");
        await R.press('[data-fr="newrule"]'); await R.press('[data-fr="newtype"][data-v="grants"]'); await R.press('[data-ln="p:grant"]'); await drop(t, R.q('.fr-tab [data-fr-drop="effect"]') ?? R.q(".fr-tab .fl-rule"), stride); await R.press('[data-f="actionAs"][data-v="known"]'); await R.press('[data-fr="addmenu"]:not([data-ws])'); await R.press('[data-fr="addfam"][data-fam="self:bloodied"]');
        const says = () => words(R.q(".fr-tab .fl-rs p")); t.equal("what the rule says", says(), "They have the Action Cinder Stride, while they're Bloodied."); t.equal("nothing is wrong with it", R.said(), []);
        await t.sheet("Tobin", { tab: "actions" }); const S = face(t, tob); await drop(t, S.q('.tab[data-tab="actions"]'), rage); t.check("Tobin has Home Rage, and not the Action", tob.itemTypes.feature.some(i => i.name === "Home Rage") && !has(), effectsOf(t.who("Tobin")).join());
        const bar = () => S.q('.np-gauge[data-pool="body"]'), row = () => S.all('.tab[data-tab="actions"] .ar').find(x => /Cinder Stride/.test(words(x)) && /from Home Rage/.test(words(x)));
        for (let i = 0; i < 12 && !tob.system.bloodied; i++) { await t.rightClick(t.need(bar(), "the Vigor bar on his sheet"), { ctrl: true }); await t.sleep(200); } t.check("he is Bloodied", tob.system.bloodied); await t.until(has, { what: "Bloodied: he has Cinder Stride", fail: true });
        const line = await t.until(row, { what: "its line, from Home Rage, on his sheet", fail: true }); let box = line; while (box && !/^Granted/.test(words(box.parentElement))) box = box.parentElement; t.check("it is in the Granted area", box); t.check("the line shows", t.visible(line));
        for (let i = 0; i < 12 && tob.system.bloodied; i++) { await t.click(t.need(bar(), "the Vigor bar"), { ctrl: true }); await t.sleep(200); } await t.until(() => !tob.system.bloodied && !has(), { what: "healed: the Action is gone", fail: true }); await t.sleep(200); t.check("and its line", !row());
      } },
      { claim: "fx12-while-it-holds#4", text: "Home Lantern held: Tobin's token sheds light on the dark map", timeout: 60000, async run(t) {
        const T = t.who("Tobin"), tob = T.actor, lamp = await makeItem(t, "gear", "Home Lantern"), L = await rules(t, lamp); await face(t, lamp).set('[name="system.use"]', "held"); await L.press('[data-fr="newrule"]'); await L.press('[data-fr="newtype"][data-v="senses"]'); await L.press('[data-fr="addmenu"]:not([data-ws])'); await L.press('[data-fr="addpart"][data-part="light"]');
        await t.sheet("Tobin", { tab: "items" }); const S = face(t, tob); await drop(t, S.q('.tab[data-tab="items"]'), lamp); const mine = await t.until(() => tob.itemTypes.gear.find(i => i.name === "Home Lantern"), { what: "the lantern on Tobin" }); await t.darkness(1);
        const src = () => T.token.light, near = { x: T.center.x + 100, y: T.center.y, elevation: 0 }, lit = () => canvas.effects.testInsideLight(near, { condition: s => s === src() }); Object.assign(t.shared, { mine, src, lit, doc: () => [T.doc.light?.bright ?? 0, T.doc.light?.dim ?? 0] });
        t.equal("carried, his token has no light", t.shared.doc(), [0, 0]); await place(t, S, mine, "Hold it"); t.equal("held: Bright 1, Dim 3 in all", t.shared.doc(), [1, 3]);
        await t.until(() => src()?.active, { what: "his light is on, on the map", fail: true }); t.check("it has a size", (src().data?.radius ?? src().radius) > 0, src().data?.radius); t.check("a square beside him is in the light", lit());
      } },
      { claim: "fx12-while-it-holds#5", after: "fx12-while-it-holds#4", text: "the lantern put away: the map is dark again", async run(t) {
        const { mine, src, lit, doc } = t.shared, S = face(t, t.who("Tobin").actor); await place(t, S, mine, "Put it away"); t.equal("his token has no light", doc(), [0, 0]); await t.until(() => !src() || !src().active, { what: "his light is off, on the map", fail: true }); t.check("the square beside him is dark", !lit());
      } }
    ]
  },

  "fx13-item-text": {
    async setup(t) { t.shared.witch = await copyItem(t, "classes", "Witch"); t.shared.gap = await copyItem(t, "actions", "Gap Thrust"); },
    parts: [
      { claim: "fx13-item-text#flow", text: "the Witch's Magic part in Edit: 2 Paths, Veil always; Done shows them, and 1 to choose", async run(t) {
        const witch = t.shared.witch; await t.sheet(witch); const W = face(t, witch), row = () => { const r = t.need(W.all("table.is-st tr").find(x => words(x.querySelector("th")) === "Paths"), "the Paths' line in the Magic part"); return [...r.querySelectorAll("td")].map(words).join(" | "); }, veil = () => W.q('[data-action="magicClick"][data-act="always"][data-set="paths"][data-value="veil"]'), more = '[data-action="magicClick"][data-act="step"][data-set="paths"][data-d="1"]', n = () => words(W.q(more)?.parentElement.querySelector(".n"));
        t.equal("as it comes", row(), "1 at rank 1 | \u2014 | 1: any Path"); await W.press('[data-action="toggleEdit"]'); t.equal("in Edit: 1 Path, Veil not ticked", [n(), veil()?.checked], ["1", false]);
        await t.click(W.q(more)); await t.until(() => n() === "2", { what: "the number is 2 at once", timeout: 1000, fail: true }); await t.click(t.need(veil(), "Veil's Always has")); await t.until(() => veil()?.checked, { what: "Veil is ticked at once", timeout: 1000, fail: true }); await t.sleep(400);
        t.equal("still so after it is written", [n(), veil()?.checked, witch.system.magic.paths, [...witch.system.magic.startPaths]], ["2", true, 2, ["veil"]]); await W.press(() => named(W.all('[data-action="toggleEdit"]'), "Done")); t.equal("Done shows", row(), "2 at rank 1 | Veil | 1: any Path");
      } },
      { claim: "fx13-item-text#2", text: "Gap Thrust as text: rollLabel written from the list, its line marked beside the text's own line, Save on", async run(t) {
        const gap = t.shared.gap; await t.sheet(gap, { tab: "code" }); const { G, q, src, row } = codeOf(t, gap);
        await t.until(() => q(".cv-src"), { what: "the text" }); t.equal("it is the item, and Save is off", [JSON.parse(src().value).slug, q('[data-cv="save"]')?.disabled], ["gap-thrust", true]); await t.click(t.need(G.all('[data-itemcode] [data-cv="add"]').find(b => /rollLabel/.test(words(b))), "rollLabel in the list")); await t.sleep(150);
        src().setRangeText("Reach", src().selectionStart, src().selectionEnd, "end"); src().dispatchEvent(new Event("input", { bubbles: true })); await t.until(() => /"rollLabel": "Reach"/.test(src().value), { what: "the word between the quotes of rollLabel", fail: true }); await t.sleep(200);
        const own = row(/"rollLabel"/), other = row(/"slug"/); t.check("its line is marked, its neighbors aren't", own?.classList.contains("h") && t.css(own, "boxShadow") !== "none" && t.css(other, "boxShadow") === "none", `${t.css(own, "boxShadow")} / ${t.css(other, "boxShadow")}`); t.check("Save is on", !q('[data-cv="save"]').disabled);
        // the colored lines lie behind a see-through text field: the two must be set the same, or a mark stands beside the wrong words
        const back = t.need(q(".cv-back"), "the colored lines"), S = src(), type = e => ["fontSize", "lineHeight", "fontFamily", "paddingTop", "letterSpacing", "whiteSpace"].map(k => t.css(e, k)).join(" / "); t.equal("the same letters in both layers", type(back), type(S)); t.near("both begin at the same height", t.box(back).top, t.box(S).top, 1);
        t.check("a line is as wide in both, so both wrap alike", Math.abs((own.clientWidth - parseFloat(t.css(own, "paddingLeft")) - parseFloat(t.css(own, "paddingRight"))) - (S.clientWidth - parseFloat(t.css(S, "paddingLeft")) - parseFloat(t.css(S, "paddingRight")))) <= 1, `${own.clientWidth} and ${S.clientWidth}`); t.near("and both end at the same height", back.scrollHeight, S.scrollHeight, 2);
      } },
      { claim: "fx13-item-text#3", after: "fx13-item-text#2", text: "saved; then \"ap\": \"1\": its line is red, a message names it, Save is off; Revert puts it back", async run(t) {
        const gap = t.shared.gap, { G, q, src, lines, row } = codeOf(t, gap), ap = () => gap.system.versions[0].ap; await G.press('[data-itemcode] [data-cv="save"]'); await t.until(() => gap.system.rollLabel === "Reach", { what: "saved: the Action has the word", fail: true }); await t.until(() => /No changes/.test(words(q(".cv-foot"))), { what: "No changes under the text", fail: true });
        const was = ap(); src().value = src().value.replace(/"ap": 1\b/, '"ap": "1"'); src().dispatchEvent(new Event("input", { bubbles: true })); await t.until(() => q(".cv-l.err"), { what: "a line marked as the error", fail: true }); const bad = row(/"ap": "1"/), other = row(/"slug"/), n = lines().findIndex(l => /"ap": "1"/.test(l)) + 1;
        t.check("it is that line, and only that one", bad?.classList.contains("err") && G.all("[data-itemcode] .cv-l.err").length === 1, bad?.className); const red = [t.css(bad, "color"), shadowColor(t.css(bad, "boxShadow")), t.css(t.need(t.$("i", bad), "the line's number"), "color")].filter(c => isRed(t, c)), plain = [shadowColor(t.css(other, "boxShadow")), t.css(t.$("i", other), "color")].filter(c => isRed(t, c)); t.check("it is red, and its neighbors aren't", red.length && !plain.length, `${t.css(bad, "boxShadow")}, its number ${t.css(t.$("i", bad), "color")}`);
        t.check("a message names it and its line", new RegExp(`Line ${n}\\b`).test(words(q(".cv-msgs"))) && /\bap\b/.test(words(q(".cv-msgs"))), words(q(".cv-msgs"))); t.check("Save is off, and nothing was written", q('[data-cv="save"]').disabled && ap() === was); await G.press('[data-itemcode] [data-cv="revert"]'); t.check("Revert: the saved text is back", /"ap": 1\b/.test(src().value) && !/"ap": "1"/.test(src().value) && !q(".cv-l.err"));
      } },
      { claim: "fx13-item-text#4", text: "the compendium's Paladin: { } opens its text, which can be read and not changed", async run(t) {
        const pal = await packDoc(t, "classes", "Paladin"); await t.sheet(pal); const P = face(t, pal), code = t.need(P.q('[data-action="toggleCode"]'), "{ } on the Paladin's sheet"); await t.click(code); const ta = await t.until(() => P.q("[data-itemcode] .cv-src"), { what: "the Paladin's text", fail: true }); t.check("it can be read", t.visible(ta) && JSON.parse(ta.value).levels?.length > 0);
        if (pal.sheet.isEditable) { t.note("the compendium classes is unlocked in this world: \"can't be changed\" was not checked"); return; } t.check("it can't be changed", (ta.readOnly || ta.disabled) && !P.q('[data-itemcode] [data-cv="save"], [data-itemcode] [data-cv="revert"], [data-itemcode] [data-cv="add"]'));
      } }
    ]
  },

  /* ============================================================ typed messages, and the buttons in a text */
  "n916-typed-card": {
    async setup(t) {
      await t.spawn(AVE, { name: "Aveline", col: 8, row: 9 }); await t.spawn(ORC, { name: "Orc Warrior", col: 10, row: 9, hostile: true }); await t.spawn(GOB, { name: "Goblin Sneak", col: 12, row: 9, hostile: true }); await t.openChat();
    },
    parts: [
      { claim: "n916-typed-card#flow", text: "a typed message with buttons is a card: its title, its buttons in the sentence, its foot; one with no button is Foundry's own", async run(t) {
        const msg = await typeCard(t), li = () => t.cardEl(msg), card = () => li()?.querySelector(".typedmsg"), foot = () => t.$$(".tm-foot .tm-row", li()).map(r => [...r.children].map(words).join(": ")), chip = () => t.need(card()?.querySelector(COND), "the Pressed button");
        t.equal("its title", words(card()?.querySelector(".ahead b")), "Collapsing ceiling"); t.equal("its sentence, the buttons in it", words(card()?.querySelector(".tm-text")), "Each creature takes 2d6 Blunt, then is Pressed 1."); const top = card()?.querySelector(".tw-top"); t.check("name, time and trash bin in its top line", words(top?.querySelector(".tw-who")) && t.$(".message-timestamp", top) && t.visible(t.need(t.$('[data-action="deleteMessage"]', top), "the trash bin in the top line")), words(top));
        await t.release(); await t.untarget(); await t.click(t.$("i", chip())); await t.until(() => foot().length, { what: "a foot on the card", fail: true }); t.equal("nobody targeted", foot(), ["Pressed 1: no target"]);
        await t.target("Orc Warrior", "Goblin Sneak"); await t.click(t.$("i", chip())); await t.until(() => chip().querySelector(":scope > i.fa-check"), { what: "a tick on the button", fail: true }); t.equal("the foot after the two", foot(), ["Pressed 1: Orc Warrior, Goblin Sneak"]);
        await t.target("Aveline"); await t.click(t.$("i", chip())); await t.until(() => /Aveline/.test(foot().join()), { what: "Aveline in the foot", fail: true }); t.equal("the foot after the three", foot(), ["Pressed 1: Orc Warrior, Goblin Sneak, Aveline"]);
        for (const n of ["Orc Warrior", "Goblin Sneak", "Aveline"]) t.check(`${n} is Pressed`, effectsOf(t.who(n)).some(x => /^Pressed/.test(x)), effectsOf(t.who(n)).join());
        const plain = await ChatMessage.create({ content: "<p>Collapsing ceiling<br>Run!</p>" }), pl = await t.until(() => t.cardEl(plain)?.querySelector(".message-content") && t.cardEl(plain), { what: "the plain message" }); t.check("a message with no button keeps Foundry's frame", !pl.classList.contains("tw-framed") && !pl.querySelector(".twod12") && t.visible(pl.querySelector(".message-header")), pl.className);
      } },
      { claim: "n916-typed-card#1", text: "a gold left edge, and no Foundry box around it", async run(t) {
        const msg = await typeCard(t), li = t.cardEl(msg), card = t.need(li.querySelector(".typedmsg"), "the card in the message"), c = k => t.css(li, k); t.check("no box of Foundry's: no border, no background, no shadow", c("borderTopWidth") === "0px" && c("borderLeftWidth") === "0px" && t.rgba(c("backgroundColor"))[3] === 0 && c("backgroundImage") === "none" && c("boxShadow") === "none", ["borderTopWidth", "backgroundColor", "backgroundImage", "boxShadow"].map(c).join(" / "));
        t.check("its own header line is hidden", !t.visible(t.need(li.querySelector(":scope > .message-header"), "Foundry's header"))); const edge = [null, "::before"].map(p => { const g = getComputedStyle(card, p), w = p ? parseFloat(g.width) : parseFloat(g.borderLeftWidth); return { p, width: p && g.content === "none" ? 0 : w || 0, color: p ? g.backgroundColor : g.borderLeftColor }; }).find(e => e.width > 0 && e.width < 12 && t.rgba(e.color)[3] > 0) ?? null;
        const [r, g, b] = t.rgba(edge?.color ?? "transparent"); t.check("a left edge", edge && edge.width >= 2, edge); t.check("it is gold: yellow-brown, not gray", r > g && g > b && r - b > 40, `${edge?.color}`);
      } },
      { claim: "n916-typed-card#4", text: "in Light the card reads as well", async run(t) {
        const msg = await typeCard(t); await t.target("Orc Warrior"); await t.click(t.need(t.$(`${COND} i`, t.cardEl(msg)), "the Pressed button")); await t.until(() => t.$(".tm-foot .v", t.cardEl(msg)), { what: "the card's foot" });
        await both(t, async s => { await t.sleep(200); const li = t.cardEl(msg); for (const [what, q] of [["the title", ".ahead b"], ["the sentence", ".tm-text"], ["the damage's button", '[data-twod12-inline="Damage"] .ti-name'], ["the used button", `${COND} .ti-name`], ["the foot's button", ".tm-foot .k"], ["the foot's name", ".tm-foot .v b"], ["who wrote it", ".tw-who b"], ["the time", ".message-timestamp"]]) t.readable(`${s}: ${what}`, t.need(t.$(q, li), `${what} (${q})`)); });
      } },
      { claim: "n916-typed-card#5", text: "the trash bin deletes the card", async run(t) {
        const msg = await typeCard(t), bin = t.need(t.$('.tw-top [data-action="deleteMessage"]', t.cardEl(msg)), "the trash bin"); t.check("the mouse finds it", !t.covered(bin), tag(t.covered(bin))); await t.click(bin); const yes = await t.until(() => !game.messages.get(msg.id) || t.$('dialog.application button[data-action="yes"], .application.dialog button[data-action="yes"]'), { timeout: 2000, soft: true }); if (yes?.localName === "button") { t.note("Foundry asked first"); await t.click(yes); }
        await t.until(() => !game.messages.get(msg.id), { what: "the message is deleted", fail: true }); await t.until(() => !t.cardEl(msg), { what: "it left the chat", fail: true }); t.check("nothing of it is left on the page", !document.querySelector(`#chat [data-message-id="${msg.id}"]`));
      } },
      { claim: "n916-typed-card#3", kind: "player", text: "a player's click on the button is written too, and the foot is the same on both screens", async run(t) {
        await t.own("Aveline"); const msg = await typeCard(t); await t.target("Orc Warrior"); await t.click(t.need(t.$(`${COND} i`, t.cardEl(msg)), "the Pressed button")); await t.until(() => /Orc/.test(words(t.$(".tm-foot", t.cardEl(msg)))), { what: "the Orc in the foot" });
        await t.ask("Na janela do jogador, mire na Aveline e clique em \"Pressed 1\" no card do chat. O rodap\u00e9 do card mostra Orc Warrior e Aveline nas duas janelas?"); t.check("the player's click is on the message", /Aveline/.test(words(t.$(".tm-foot", t.cardEl(msg)))), words(t.$(".tm-foot", t.cardEl(msg))));
      } }
    ]
  },

  "n918-sent-button": {
    async setup(t) {
      await t.spawn(TOB, { name: "Tobin", col: 8, row: 9 }); await t.spawn(ORC, { name: "Orc Warrior", col: 10, row: 9, hostile: true }); await t.openChat();
    },
    parts: [
      { claim: "n918-sent-button#flow", text: "Body Check, DC 13 sent, closed without rolling, rolled; Pressed 1 sent and used on the orc", timeout: 45000, async run(t) {
        const one = await sendButton(t, "Body Check, DC 13"), li = m => t.cardEl(m), chip = m => t.need(li(m)?.querySelector(CHIP), "the button on the card"), foot = m => t.$$(".tm-foot .tm-row", li(m)).map(r => [...r.children].map(words)); t.equal("the button's words", words(chip(one)), "Body Check DC 13");
        await t.select("Tobin"); const said = m => [...t.need(li(m)?.querySelector(".typedmsg"), "the card").children].filter(e => !e.matches(".tw-top")).map(words), before = said(one), check = () => t.windowOf("ckwin") ?? [...foundry.applications.instances.values()].find(w => /CheckRollWindow/.test(w.constructor.name)); await t.click(t.$("i", chip(one))); let w = await t.until(check, { what: "the Check's window" }); t.check("the window is for Tobin, Body Check", /Body Check/.test(words(w.element)) && /Tobin/.test(words(w.element)), words(w.element).slice(0, 120));
        t.check("against DC 13", [...w.element.querySelectorAll("input")].some(i => Number(i.value) === 13) || /DC 13/.test(words(w.element)), words(w.element).slice(0, 200)); await t.closeWindow(w); await t.sleep(500); t.equal("closed without rolling: the card's words are as they were", said(one), before); t.check("no tick", !t.$(".fa-check", li(one)));
        await t.click(t.$("i", chip(one))); w = await t.until(check, { what: "the Check's window again" }); await t.click(t.need(t.$('[data-act="roll"]', w.element), "its Roll button")); await t.until(() => t.$(`${CHIP} > i.fa-check`, li(one)), { what: "a tick after the roll", fail: true, timeout: 6000 }); t.equal("the foot", foot(one), [["Body Check DC 13", "Tobin"]]);
        const two = await sendButton(t, "Pressed 1"); await t.release(); await t.target("Orc Warrior"); await t.click(t.$("i", chip(two)) ?? chip(two)); await t.until(() => foot(two).length, { what: "a foot on the second card", fail: true }); t.equal("its foot, no token selected", foot(two), [["Pressed 1", "Orc Warrior"]]); t.check("the orc is Pressed", effectsOf(t.who("Orc Warrior")).some(x => /^Pressed/.test(x)));
      } },
      { claim: "n918-sent-button#1", text: "the sent button has the typed card's look, its icon in its own small cell", async run(t) {
        const typed = await ChatMessage.create({ content: "<p>@Check[body|dc:13] and @Condition[pressed|value:1|to:targets]</p>" }); await t.until(() => t.cardEl(typed)?.querySelectorAll(CHIP).length === 2, { what: "the typed card" }); const sent = [await sendButton(t, "Body Check, DC 13"), await sendButton(t, "Pressed 1")]; await t.openChat(); await t.sleep(200);
        for (const [i, m] of sent.entries()) { const a = t.$(CHIP, t.cardEl(m)), b = t.$$(CHIP, t.cardEl(typed))[i], cell = x => { const k = t.need(x.children[0], "the button's icon"); return ["borderRightWidth", "borderRightStyle", "borderRightColor", "backgroundColor", "paddingLeft", "paddingRight"].map(p => t.css(k, p)).join(" / "); }, f = buttonFacts(t, a); t.equal(`${words(a)}: the icon's cell is the typed one's`, cell(a), cell(b)); t.check(`${words(a)}: a line parts it from the name`, parseFloat(t.css(a.children[0], "borderRightWidth")) > 0); t.check(`${words(a)}: it ends where the name begins`, f.cell, f); t.near(`${words(a)}: the cell is as wide as the typed one's`, f.iconBox.width, buttonFacts(t, b).iconBox.width, 1); }
      } }
    ]
  },

  "n920-buttons-everywhere": {
    async setup(t) {
      await t.spawn(TOB, { name: "Tobin", col: 9, row: 9 }); await t.spawn(ORC, { name: "Orc Warrior", col: 10, row: 9, hostile: true });
    },
    parts: [
      { claim: "n920-buttons-everywhere#1", text: "every button in a text looks the same on every surface: the icon in its cell, the name level with the words, nothing cut", timeout: 60000, async run(t) {
        const got = t.shared.dark = {}; await surfaces(t, async (name, el, want) => { const l = t.$$(CHIP, el).filter(a => t.visible(a)); t.equal(`${name}: its buttons`, l.map(words), want); got[name] = l.map(a => buttonFacts(t, a)); }); const like = got["the chat card"]?.[0]?.look;
        for (const [name, l] of Object.entries(got)) { const odd = l.filter(b => JSON.stringify(b.look) !== JSON.stringify(like)); t.check(`${name}: the chat card's look`, l.length && !odd.length, `${odd[0]?.label}: ${JSON.stringify(odd[0]?.look)}, the chat's ${JSON.stringify(like)}`); const loose = l.filter(b => !b.cell); t.check(`${name}: each icon in a cell of its own, up to the name`, !loose.length, loose[0]); const high = l.filter(b => b.off !== null && b.off > 1); t.check(`${name}: the names stand level with the words around them`, !high.length, high.map(b => `${b.label} ${Math.round(b.off * 10) / 10} px off`).join(", ")); const cut = l.filter(b => b.cuts.length); t.check(`${name}: nothing cut`, !cut.length, cut.map(b => `${b.label} by ${b.cuts.join()}`).join("; ")); }
      } },
      { claim: "n920-buttons-everywhere#flow", after: "n920-buttons-everywhere#1", text: "a button's icon uses it; an Effect's name opens it, a Condition's name uses it, a right-click opens its rule", timeout: 45000, async run(t) {
        const orc = t.who("Orc Warrior").actor, prov = () => t.need(t.$(COND, t.cardEl(t.shared.msg)), "Provoked on the chat card"), has = () => orc.effects.filter(e => /^Provoked/.test(e.name)).length, clear = async () => { const l = [...orc.effects].map(e => e.id); if (l.length) await orc.deleteEmbeddedDocuments("ActiveEffect", l); await t.sleep(150); }, opened = () => [...foundry.applications.instances.values()].filter(w => w.rendered !== false).map(w => w.document?.name).filter(Boolean);
        await t.closeWindow(t.who("Tobin").actor.sheet); await t.release(); await t.target("Orc Warrior"); await clear(); await t.click(t.need(t.$("i", prov()), "its icon")); await t.until(has, { what: "the icon Provokes the orc", fail: true }); await clear(); await t.click(t.$(".ti-name", prov())); await t.until(has, { what: "the name Provokes it too", fail: true });
        await t.rightClick(prov()); await t.until(() => opened().includes("Provoked"), { what: "a right-click opens Provoked", fail: true }); await clear(); const word = t.who("Tobin").item("Needling Word", "action"); await t.sheet("Tobin", { tab: "actions" }); await t.click(t.need(t.$(".ps-nm", actionRow(t, word)), "Needling Word's name")); const fx = () => t.$('.ar-card [data-twod12-inline="Effect"]', actionRow(t, word)); await t.until(fx, { what: "the Effect's button on Needling Word" });
        const name = (await fromUuid(JSON.parse(fx().dataset.cfg).uuid))?.name, tob = t.who("Tobin").actor, on = a => [...a.effects].some(e => e.name.startsWith(name)); await t.click(t.$(".ti-name", fx())); await t.until(() => name && opened().some(n => n.startsWith(name)), { what: `the name opens ${name}`, fail: true }); t.check("and gives nothing", !on(orc) && !on(tob)); await t.untarget(); await t.select("Tobin"); await t.click(t.$("i", fx())); await t.until(() => on(tob), { what: `the icon gives ${name} to the selected token`, fail: true });
      } },
      { claim: "n920-buttons-everywhere#3", after: "n920-buttons-everywhere#1", text: "in Light every button has the same look, and reads", timeout: 60000, async run(t) {
        await t.theme("light"); await surfaces(t, async (name, el) => {
          const l = t.$$(CHIP, el).filter(a => t.visible(a)), dark = t.shared.dark[name], now = l.map(a => buttonFacts(t, a)); t.equal(`${name}: the look and the size of Dark's`, now.map(b => [b.label, b.look, Math.round(b.size.width), Math.round(b.size.height)]), dark.map(b => [b.label, b.look, Math.round(b.size.width), Math.round(b.size.height)])); t.check(`${name}: level and not cut`, now.every(b => !(b.off > 1) && !b.cuts.length), now.find(b => b.off > 1 || b.cuts.length)); const low = l.flatMap(a => [a.querySelector(".ti-name"), a.children[0]].filter(e => e.matches("i, .ti-name")).map(e => [`${words(a)} ${e.localName === "i" ? "icon" : "name"}`, t.contrast(e)])).filter(([k, c]) => c.ratio < (/icon$/.test(k) ? 3 : 4.5)); t.check(`${name}: names 4.5 or more, icons 3 or more`, l.length && !low.length, low.slice(0, 3).map(([k, c]) => `${k} ${c.ratio} (${c.color} on ${c.background})`).join("; "));
        }); await t.theme("dark");
      } }
    ]
  },

  /* ============================================================ an NPC's hands, the Evade in Cuir Bouilli */
  "n979-npc-hands-magic": {
    async setup(t) {
      await t.spawn(ORC, { name: "Orc", col: 9, row: 9, hostile: true, linked: false }); await t.spawn(ORC, { of: "Orc", name: "Orc twin", col: 14, row: 7, hostile: true, linked: false }); await t.spawn(PRI, { name: "Ash Priest", col: 12, row: 9, hostile: true }); await t.spawn(KAE, { name: "Kaela", col: 9, row: 12 }); await t.combat(["Orc", "Ash Priest", "Kaela"], { order: ["Orc", "Ash Priest", "Kaela"] });
      t.shared.arms = a => a.itemTypes.weapon.filter(w => w.system.wielded).map(w => `${w.name}${w.system.hand ? ` ${w.system.hand}` : ""}`);
    },
    parts: [
      { claim: "n979-npc-hands-magic#1", text: "the hand tile's menu opens above the tile, all of it on the screen; the Spear is drawn for 1 AP", async run(t) {
        await t.turnOf("Orc"); await t.select("Orc"); const orc = t.who("Orc").actor, hud = await t.until(t.hudEl, { what: "the HUD" }), tile = t.need(t.$('[data-hud="hands"][data-hand="off"]', hud), "the off hand's tile"); await t.click(tile); const menu = await t.until(() => t.$(".hud-hmenu"), { what: "the hand's menu" }); await t.frames(3); const m = t.box(menu), r = t.box(t.$('[data-hud="hands"][data-hand="off"]', t.hudEl()));
        t.check("it stands right above the tile (0 to 8 px)", r.top - m.bottom >= -0.5 && r.top - m.bottom <= 8, `its foot at ${m.bottom}, the tile's top at ${r.top}`); t.check("all of it is on the screen", t.inView(menu), m); t.check("it begins inside the HUD", m.left >= t.box(t.hudEl()).left - 1, m.left);
        const line = t.need(t.$('button[data-k^="draw:"]', menu), "Draw the Spear in the menu"); t.check("its line: the Spear, 1 AP", /Draw the Spear/.test(words(line)) && /1 AP/.test(words(line)), words(line)); const ap = t.ap("Orc"); await t.click(line); await t.until(() => t.shared.arms(orc).includes("Spear off"), { what: "the Spear in the off hand", fail: true }); await t.sleep(SERVER); t.equal("both weapons are held", t.shared.arms(orc).sort(), ["Handaxe", "Spear off"]); t.equal("it cost 1 AP", ap - t.ap("Orc"), 1);
      } },
      { claim: "n979-npc-hands-magic#1", after: "n979-npc-hands-magic#1", text: "only this token changes: another Orc of the same actor keeps its hands", async run(t) {
        const a = t.who("Orc"), b = t.who("Orc twin"), held = x => !!x.itemTypes.weapon.find(w => w.name === "Spear")?.system.wielded; t.need(!a.doc.actorLink && !b.doc.actorLink && a.world === b.world, "two unlinked tokens of one Orc"); t.equal("the Spear in hand: this one, its twin, the Actor in the sidebar", [held(a.actor), held(b.actor), held(a.world)], [true, false, false]);
      } },
      { claim: "n979-npc-hands-magic#2", after: "n979-npc-hands-magic#1", text: "the Loot tab: each weapon says its hand, the Spear 2 Banes; the Where menu shows under its button, and works", async run(t) {
        const orc = t.who("Orc").actor; await t.sheet("Orc", { tab: "loot" }); const O = face(t, orc), line = n => O.all(`.tab[data-tab="loot"] [data-item-id="${orc.itemTypes.weapon.find(w => w.name === n)?.id}"]`).find(e => e.querySelector('[data-action="whereMenu"]')), where = n => line(n)?.querySelector('[data-action="whereMenu"]');
        t.equal("the hands", [words(where("Handaxe")), words(where("Spear"))], ["Main hand", "Off hand"]); t.check("2 Banes on the Spear's line alone", /2 Banes/.test(words(line("Spear"))) && !/Bane/.test(words(line("Handaxe"))), `${words(line("Spear")).slice(0, 120)} / ${words(line("Handaxe")).slice(0, 120)}`); where("Spear").scrollIntoView?.({ block: "center" }); await t.frames(3); await t.click(where("Spear")); const menu = await t.until(() => O.q(".inv-menu"), { what: "the Where menu" }); await t.frames(3); const m = t.box(menu), r = t.box(where("Spear")), first = t.need(t.$("button[data-k]", menu), "the menu's first line");
        t.check("it has a size, and is inside the window", m.width > 0 && m.height > 0 && t.inside(menu, orc.sheet.element, 2), [m, t.box(orc.sheet.element)]); t.check("it begins right under the button (0 to 6 px)", m.top - r.bottom >= -0.5 && m.top - r.bottom <= 6, `${m.top - r.bottom} px`); t.check("the mouse finds its first line", !t.covered(first), tag(t.covered(first)));
        const ap = t.ap("Orc"); await t.click(t.need(t.$('button[data-k^="stow:"]', menu), "Stow in the menu")); await t.until(() => !t.shared.arms(orc).includes("Spear off"), { what: "the Spear stowed", fail: true }); await t.sleep(SERVER); t.equal("for 1 AP, and its line says so", [ap - t.ap("Orc"), words(where("Spear")), !!O.q(".inv-menu")], [1, "On you", false]);
      } },
      { claim: "n979-npc-hands-magic#flow", text: "the Ash Priest's Builder adds a Path and + raises it, on the Spells tab too; Fire Bolt's card tells who knows the spell", timeout: 45000, async run(t) {
        const pri = t.who("Ash Priest").actor; await t.sheet("Ash Priest", { tab: "builder" }); const P = face(t, pri), chip = '.tab[data-tab="builder"] .mg-chip[data-fam="paths"][data-key="death"]', cell = n => { const c = P.all('.tab[data-tab="spells"] .sp-rcell').find(x => words(x.querySelector(".nm")) === n); return words(c?.querySelector(".val")); }, fire = cell("Fire"); t.equal("before: Death isn't known", cell("Death"), "\u2014");
        await P.set('.tab[data-tab="builder"] select.mg-add[data-fam="paths"]', "death"); await t.until(() => P.q(chip), { what: "Death on the Builder tab", fail: true }); t.equal("Death at rank 1", cell("Death"), "1"); await P.press(`${chip} [data-action="nbRankStep"][data-d="1"]`); await t.until(() => cell("Death") === "2", { what: "+ raises it: the Spells tab shows 2", fail: true }); t.equal("Fire keeps its rank", cell("Fire"), fire); await P.press('.tabbtn[data-tab-target="spells"]'); t.check("the Spells tab shows", t.visible(P.q('.tab[data-tab="spells"] .sp-rcell'))); await t.closeWindow(pri.sheet);
        await t.turnOf("Kaela"); await t.target("Orc"); await t.openChat(); const { msg } = await t.use("Kaela", "Fire Bolt", { tier: 2, wait: 6000 }); t.need(msg, "Fire Bolt's card"); const fold = await t.until(() => t.cardEl(msg)?.querySelector(".cc-knowf"), { what: "Who knows the spell, under the card", fail: true }); t.check("the fold comes closed", !fold.open && /^Who knows the spell/.test(words(t.$("summary", fold)))); await t.sleep(900); await t.click(t.$(".cc-knowf summary", t.cardEl(msg))); await t.sleep(150);   // the damage it deals draws the card again first
        const row = n => words(t.$$(".ck-row", t.cardEl(msg)).find(r => words(r).startsWith(n))); t.equal("the Ash Priest knows the Path, the Orc nothing", [row("Ash Priest"), row("Orc")], ["Ash PriestPath: Fire", "Orcnothing"]); t.check("opened by a click", t.cardEl(msg).querySelector(".cc-knowf").open && t.visible(t.$(".ck-row", t.cardEl(msg))));
      } }
    ]
  },

  "w949-sylwen-looks": {
    async setup(t) {
      await t.spawn(SYL, { name: "Sylwen", col: 8, row: 9 }); await t.spawn(ORC, { name: "Orc", col: 22, row: 16, hostile: true }); await t.armor("Sylwen", "Cuir Bouilli"); await t.region({ col: 9, row: 9, w: 2, h: 1 }, { name: "Rubble", difficult: true }); await t.combat(["Sylwen", "Orc"], { order: ["Sylwen", "Orc"] }); await t.turnOf("Sylwen");
    },
    parts: [
      { claim: "w949-sylwen-looks#1", text: "Sylwen's Evade in the Cuir Bouilli beside 2 squares of rubble: the drawn area, the ruler and the bar agree; too long a drag is refused", timeout: 60000, async run(t) {
        const syl = t.who("Sylwen"), Z = (await t.system("mapmark")).Z, bar = () => t.$$(".twod12-linebar").map(words).find(x => /^Evade/.test(x)) ?? "", left = () => Number(/(\d+) squares? left/.exec(bar())?.[1] ?? NaN);
        t.onCleanup(() => document.querySelector(".twod12-linebar .lb-end")?.click()); t.need((await t.use("Sylwen", "Evade", { wait: 5000 })).window, "Evade's window"); const el = () => t.windowOf("rolldlg").element; await t.click(t.need(t.$('[data-act="ver"][data-ap="2"]', el()), "Evade's 2 AP")); await t.click(t.need(t.$('.rd-go[data-act="roll"]', el()), "its Use button")); await t.until(() => left() > 0, { what: "the Evade's bar", timeout: 6000 }); await t.sleep(300);
        // the area is one Graphics on the floor's tier of the map; asked of its own shapes, square by square
        const has = (g, c, r) => g.geometry.containsPoint({ x: c * 100 + 50, y: r * 100 + 50 }), area = () => t.need([...canvas.interface.children].filter(g => g.twod12Tier === Z.FLOOR && g.visible !== false && typeof g.geometry?.containsPoint === "function" && !has(g, 28, 1) && has(g, syl.col - 1, syl.row)).at(-1), "the drawn movement area"), drawn = (c, r) => has(area(), c, r), cost = (c, r) => t.measure("Sylwen", { col: c, row: r }).cost;
        const odd = () => { const l = left(), out = []; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let n = 1; n <= 4; n++) { const c = syl.col + a * n, r = syl.row + b * n, price = cost(c, r); if (drawn(c, r) !== (price <= l)) out.push(`${a * n}, ${b * n}: ${drawn(c, r) ? "drawn" : "not drawn"}, the ruler says ${price} with ${l} left`); } return out; };
        t.equal("2 AP is half her Speed", left(), 3); if (!t.equal("the ruler: 1 and 2 squares into the rubble, 2 on open ground", [cost(9, 9), cost(10, 9), cost(6, 9)], [1, 3, 2])) await t.rulerWhy("Sylwen", { col: 10, row: 9 });
        const cols = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [1, 2, 3, 4].filter(n => drawn(syl.col + a * n, syl.row + b * n)).join("")); t.equal("the area by itself, square by square: 2 squares into the rubble, 3 on open ground (right, left, down, up)", cols, ["12", "123", "123", "123"]);
        const first = odd(); t.check("the area and the ruler agree, in the four directions", !first.length, first.join("; "));
        const one = await t.drag("Sylwen", [1, 0]); t.equal("dragged into the rubble: she is there, and the bar took 1", [one.col, left()], [9, 2]); await t.sleep(300); const second = odd(); t.check("the area drawn again agrees with the ruler and the bar", !second.length, second.join("; "));
        const two = await t.drag("Sylwen", [0, -1]); t.equal("one more on open ground", [two.col, two.row, left()], [9, 8, 1]); await t.sleep(300); t.equal("the ruler: back into the rubble costs 2", cost(10, 9), 2); const no = await t.drag("Sylwen", { col: 10, row: 9 }); t.check("with 1 left that drag is refused; she stays", !no.moved && no.col === 9 && no.row === 8 && left() === 1, `she is at ${no.col}, ${no.row}: ${bar()}`); t.check("and a notice says why", t.notices().some(x => /1 square left/.test(x)), t.notices().slice(-2).join(" / "));
      } },
      { claim: "w949-sylwen-looks#2", text: "with the Dirk and the Recurve Bow, the HUD's Basic Attack line keeps its name whole; what is cut is the Distance", async run(t) {
        const syl = t.who("Sylwen").actor; for (const w of syl.itemTypes.weapon) await w.update({ "system.wielded": ["Dirk", "Recurve Bow"].includes(w.name), "system.hand": w.name === "Recurve Bow" ? "off" : "" }); const H = await t.system("hud"), hud = document.getElementById("twod12-hud"); await t.select("Sylwen");
        const was = hud.style.cssText; t.onCleanup(() => { hud.style.cssText = was; H.renderHud(); });
        for (const width of [0, 900, 700]) {   // as it stands, then squeezed: a small screen with the sidebar open
          if (width) { hud.style.right = "auto"; hud.style.width = `${width}px`; H.renderHud(); await t.sleep(500); } const line = await t.hudRow("Sylwen", "Basic Attack"), name = t.need(t.$("b", line), "the line's name"), dist = t.need(t.$(".h3-dist", line), "its Distance"), at = width ? `the HUD ${width} px wide` : `the HUD as it stands (${Math.round(t.box(hud).width)} px)`;
          t.equal(`${at}: the words`, [words(name), words(dist)], ["Basic Attack", "[V]1 sq. \u00b7 thrown 4 / 8 / 12 \u00b7 6 / 12 / 18 sq."]); t.check(`${at}: the name is whole`, name.clientWidth > 0 && name.scrollWidth <= name.clientWidth + 1 && name.scrollHeight <= name.clientHeight + 2, `${name.scrollWidth} px in ${name.clientWidth}`); const cut = dist.scrollWidth > dist.clientWidth + 1;
          t.check(`${at}: the Distance ${cut ? "is cut, and says so with an ellipsis" : "fits"}`, dist.clientWidth > 0 && (!cut || (t.css(dist, "textOverflow") === "ellipsis" && t.css(dist, "overflowX") !== "visible")), `${dist.clientWidth} px for ${dist.scrollWidth}, on a line of ${line.clientWidth}`); t.check(`${at}: nothing runs out of the line`, t.box(dist).right <= t.box(line).right + 1 && line.scrollWidth <= line.clientWidth + 1, `${line.scrollWidth} px in ${line.clientWidth}`);
        }
      } }
    ]
  }
};
return __x; })(),
/* ======== recipes-b.mjs */ (() => { const __x = {};
// Group B's recipes: the HUD, the turn order, Initiative and the Reactions windows. How one is written: README.md, "Writing a recipe". What stays open: recipes-b.notes.md.
const AVE = "Aveline (level 1)", DUR = "Durgan (level 1)", SYL = "Sylwen (level 1)", TOB = "Tobin (level 1)", KAE = "Kaela (level 1)", RAG = "Ragde (level 1)", TIR = "Tirza (level 1)", DURN = "Durnik Hearthguard (level 1)";
const ORC = "Orc Warrior", OGRE = "Ogre Chieftain", GOB = "Goblin Sneak", LOOKS = ["modern", "classic"];

/* ---------------------------------------------------------------- shared by the tests below */
/** A claim about something that comes a moment later: it is waited for, then checked (never BROKE for coming late). */
const soon = async (t, label, fn, detail = "", timeout = 3000) => t.check(label, await t.until(fn, { soft: true, timeout }), detail);
const overlap = (a, b, slack = 1) => a.width > 0 && b.width > 0 && a.left < b.right - slack && b.left < a.right - slack && a.top < b.bottom - slack && b.top < a.bottom - slack;
const round = b => Object.fromEntries(["left", "top", "right", "bottom"].map(k => [k, Math.round(b[k])]));
/** The runner ends a test's fight as it cleans up, and the system then asks how the encounter ended: that window waits into the next test. */
const strays = async t => { for (let i = 0; i < 4; i++) { const w = [...foundry.applications.instances.values()].find(x => /The encounter ends/.test(t.text(x.element?.querySelector?.(".window-title")))); if (!w) return; await t.closeWindow(w); await t.sleep(100); } };
/** The sidebar: open on this tab, or folded away (null). */
const sidebar = async (t, tab) => { await strays(t); if (tab) ui.sidebar.changeTab(tab, "primary"); ui.sidebar.toggleExpanded(!!tab); await t.sleep(400); };
const hudBtn = (t, sel, what = sel) => t.until(() => t.$(`#twod12-hud ${sel}`), { what: `the HUD's ${what}`, timeout: 3000 });
/** The right pane of the HUD on this tab ("init" Order, "tgt" Target, "sit" Situational), by a click on it. */
const pane = async (t, k) => { await t.click(await hudBtn(t, `.h3-rt[data-rtab="${k}"]`, `tab ${k}`)); await t.until(() => t.$("#twod12-hud .h3-side")?.dataset.rtab === k, { what: `the pane ${k}` }); };
/** Escape as a key pressed on the page: the system's own listeners hear it first, then Foundry's. KeyboardManager.emulateKeypress makes no event of the page, so it never reached them (first live run, #5). */
const escape = async t => { document.activeElement?.blur?.(); await t.key("Escape", { el: document.body }); };
/** The texts whose own letters pass a box that clips them. t.cutText counts what is laid over an element too: Classic's gem, larger than its number, read as a cut "4". The bench measures no letters: t.cutText there. */
function cutLetters(t, root) {
  if (typeof document.createRange?.().getClientRects !== "function") return t.cutText(root); const out = [];
  for (const e of [root, ...t.$$("*", root)]) for (const n of e.childNodes) {
    if (n.nodeType !== 3 || !n.data.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); const w = [...r.getClientRects()].filter(b => b.width > 0); if (!w.length) continue; const l = Math.min(...w.map(b => b.left)), m = Math.max(...w.map(b => b.right));
    for (let p = e; p; p = p === root ? null : p.parentElement) if (t.css(p, "overflowX") !== "visible") { const b = t.box(p); if (l < b.left - 1 || m > b.right + 1) { out.push(t.text(e)); break; } }
  }
  return out;
}
/** What covers an element, short enough for the report. */
const coverOf = (t, e) => { const c = t.covered(e); return c?.localName ? `${c.localName}${c.id ? `#${c.id}` : ""}${typeof c.className === "string" && c.className ? `.${c.className.trim().replace(/\s+/g, ".")}` : ""}` : c; };
const plain = s => String(s ?? "").replace(/ \(level 1\)/g, "");
const order = t => t.fight.turns.map(c => plain(c.name));
/** Every turn that begins from now to the part's end, "<round> <name>" (combat.mjs startTurn writes the flag apTurn). */
const turnsBegun = t => { const log = [], id = Hooks.on("updateCombatant", (c, ch) => { const k = ch.flags?.twod12?.apTurn; if (k) log.push(`${String(k).split(":")[0]} ${c.name}`); }); t.onCleanup(() => Hooks.off("updateCombatant", id)); return log; };
const liveRx = () => [...game.messages].map(m => m.getFlag("twod12", "rx")).filter(x => x && !x.done);
/** The GM's Cancel on each Reactions window still up, so that the next step starts from nothing. */
const dismiss = async t => { await strays(t); const M = await t.system("moment"); for (const x of liveRx()) await M.hostAnswer(x.id, -1, "cancel", game.user.id); await t.sleep(200); };
/** A color as [r, g, b] beside another: the largest difference of a channel. */
const colorGap = (t, a, b) => { const x = t.rgba(a), y = t.rgba(b); return Math.max(...[0, 1, 2].map(i => Math.abs(x[i] - y[i]))); };
/** The numbers of a computed 2D matrix; null: no turn. */
const matrix = s => { const m = /^matrix\(([^)]+)\)$/.exec(String(s ?? "").trim()); return m ? m[1].split(",").map(Number) : null; };

/** Where an object of the map stands, in the map's own pixels: its place and its parents' (the pan and zoom are the stage's, left out). */
const placeOf = o => { let x = 0, y = 0; for (let p = o; p && p !== canvas.stage; p = p.parent) { x += p.x ?? 0; y += p.y ?? 0; } return { x, y }; };
/**
 * The shapes drawn under an object of the map: { kind: "circle" | "rect" | "line", x, y, r | w, h | pts, width, color, alpha (of its line), fill (its alpha), holes }.
 * PIXI keeps them in a Graphics' geometry.graphicsData (its lines too, once drawn on the screen); the bench keeps the calls (ops) instead.
 */
function shapes(t, root) {
  const out = [];
  const add = (at, kind, s, line, fill, holes = []) => out.push({ kind, ...(kind === "circle" ? { x: at.x + s.x, y: at.y + s.y, r: s.radius } : kind === "rect" ? { x: at.x + s.x, y: at.y + s.y, w: s.width, h: s.height } : { pts: s.points.map((v, i) => v + (i % 2 ? at.y : at.x)) }), width: line?.width ?? 0, color: line?.color ?? null, alpha: line?.alpha ?? 0, fill: fill ?? 0, holes });
  for (const d of [...(root?.children?.length || root ? [{ obj: root }] : []), ...t.drawn(root, { deep: 6 })]) {
    const g = d.obj, data = g?.geometry?.graphicsData;
    if (!g || g.visible === false || g.destroyed) continue;
    if (Array.isArray(data)) for (const x of data) {
      const s = x.shape, at = placeOf(g), kind = s?.points ? "line" : s?.width !== undefined ? "rect" : s?.radius !== undefined ? "circle" : null;
      if (kind) add(at, kind, s, x.lineStyle?.visible === false ? null : x.lineStyle, x.fillStyle?.visible === false ? 0 : x.fillStyle?.alpha, (x.holes ?? []).map(h => ({ x: at.x + h.shape.x, y: at.y + h.shape.y, r: h.shape.radius })));
    } else if (Array.isArray(g.ops)) {
      const at = placeOf(g); let line = null, fill = 0, hole = false, big = null, pts = null; const end = () => { if (pts?.length > 2) add(at, "line", { points: pts }, line, fill); pts = null; };
      for (const { op, args: a } of g.ops) {
        if (op === "lineStyle") { end(); line = { width: a[0], color: a[1] ?? null, alpha: a[2] ?? 1 }; } else if (op === "beginFill") { end(); fill = a[1] ?? 1; } else if (op === "endFill") { end(); fill = 0; } else if (op === "beginHole") hole = true; else if (op === "endHole") hole = false;
        else if (op === "drawRect") { add(at, "rect", { x: a[0], y: a[1], width: a[2], height: a[3] }, line, fill); big = out.at(-1); } else if (op === "drawCircle") { if (hole) big?.holes.push({ x: at.x + a[0], y: at.y + a[1], r: a[2] }); else add(at, "circle", { x: a[0], y: a[1], radius: a[2] }, line, fill); }
        else if (op === "moveTo") { end(); pts = [a[0], a[1]]; } else if (op === "lineTo") pts?.push(a[0], a[1]); else if (op === "quadraticCurveTo") pts?.push(a[2], a[3]);
      }
      end();
    }
  }
  return out;
}
const far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
/** The words drawn under an object of the map, each with its place in the map's pixels. */
const wordsOf = (t, root) => t.drawn(root, { deep: 6 }).filter(d => typeof d.obj.text === "string" && d.obj.text && d.visible).map(d => ({ text: d.obj.text, ...placeOf(d.obj) }));
/** The system's own overlays on the map of one tier of mapmark.mjs Z. */
const overlays = z => canvas.interface.children.filter(c => c.twod12Tier === z && c.visible !== false && !c.destroyed);
/** The highest zIndex among Foundry's own layers there. */
const topLayer = () => Math.max(0, ...canvas.interface.children.filter(c => c.twod12Tier === undefined || c.twod12Tier === null).map(c => Number(c.zIndex) || 0));

/** Answers the roll window with this Tier and doesn't wait for the card (a Reaction may hold it). */
const rollOnly = async (t, tier) => { await t.roll({ tier, press: false }); await t.click(t.need(t.$(".application.rolldlg [data-act=roll]"), "the roll window's Roll")); await t.until(() => !t.$(".application.rolldlg"), { what: "the roll window closed" }); };
/** End, in the Order pane, then Yes in Foundry's own question. Answers the system's small window that comes after it. */
async function endFight(t) {
  await pane(t, "init"); const old = new Set(foundry.applications.instances.values()); await t.click(await hudBtn(t, '.h3-p-init [data-tc="end"]', "End button"));
  const ask = await t.until(() => [...foundry.applications.instances.values()].find(w => !old.has(w) && w.element?.querySelector?.('[data-action="yes"]')), { what: "Foundry's question about ending the encounter", timeout: 5000 });
  await t.click(ask.element.querySelector('[data-action="yes"]')); return t.window("pw-ask", { timeout: 5000 });
}
/** Every overlay of the system on the map, together. */
const ours = () => canvas.interface.children.filter(c => c.twod12Tier !== undefined && c.twod12Tier !== null && c.visible !== false && !c.destroyed);
/** The number (a pin) on the token's upper right corner; "" when there is none. */
const pinOn = (t, h) => ours().flatMap(c => wordsOf(t, c)).filter(w => /^\d$/.test(w.text) && Math.abs(w.x - h.doc.x - h.doc.width * 96) < 30 && Math.abs(w.y - h.doc.y - 4) < 30).map(w => w.text).join();
/** The rings drawn round a token's middle. */
const ringsOn = (t, h) => ours().flatMap(c => shapes(t, c)).filter(s => s.kind === "circle" && s.r > 40 && far(s, h.center) < 4 && s.color !== null);

/* ---------------------------------------------------------------- n1029: the Initiative window and the map */
const iwin = t => t.$("#twod12-initiative");
const initRow = (t, who) => t.need(t.$$(".ix-row", iwin(t)).find(r => r.dataset.ids.split(",").includes(t.who(who).combatant.id)), `the row of ${who} in the Initiative window`);
const initLine = (t, who) => t.need(t.$(".ix-line", initRow(t, who)), `the line of ${who}`);
/** What the window's highlight draws on the map: { box, gold rings, the dimmed sheet, gold lines, words }, or null when nothing is lit. */
function lit(t, M) {
  const box = overlays(M.Z.LABELS + 50)[0]; if (!box) return null;
  const all = shapes(t, box), gold = s => [M.GOLD, M.GOLD_HI].includes(s.color) && s.width >= 4, R = canvas.dimensions.rect;
  return { box, rings: all.filter(s => s.kind === "circle" && gold(s) && s.r > 40), dim: all.find(s => s.kind === "rect" && s.fill >= 0.4 && s.x <= R.x && s.y <= R.y && s.w >= R.width && s.h >= R.height) ?? null, links: all.filter(s => s.kind === "line" && gold(s) && !s.fill), words: wordsOf(t, box) };
}
const joins = (s, a, b, max = 66) => { const p = { x: s.pts[0], y: s.pts[1] }, q = { x: s.pts.at(-2), y: s.pts.at(-1) }; return (far(p, a.center) <= max && far(q, b.center) <= max) || (far(p, b.center) <= max && far(q, a.center) <= max); };
const tagOn = (words, tag, h) => words.some(w => w.text === tag && w.x > h.doc.x - 20 && w.x < h.doc.x + 60 && Math.abs(w.y - h.doc.y) < 40);
/** Two goblins made a squad by the window's own Build Squad and two clicks on the map. */
async function buildSquad(t, a, b) { await t.click(t.need(t.$('[data-act="build"]', iwin(t)), "Build Squad")); await t.until(() => t.$(".twod12-linebar.ix-bar"), { what: "Build Squad's bar" }); await t.mapClick(a); await t.mapClick(b); await t.click(t.need(t.$('.ix-bar [data-act="bDone"]'), "Done")); await t.until(() => t.visible(iwin(t)) || !iwin(t).hidden, { what: "the window back" }); await t.sleep(250); }

/* ---------------------------------------------------------------- n993: when a Reaction is offered */
/** Rebuke's line on the HUD: Durgan selected, the Reactions tab open. { line(), word() } */
async function rebuke(t) {
  const h = t.who("Durgan"), id = h.item("Rebuke").id, line = () => t.$(`#twod12-hud .hb-ln[data-item-id="${id}"]`), word = () => t.text(t.$(".hb-offer", line()));
  if (!h.token.controlled || canvas.tokens.controlled.length !== 1) await t.select(h); if (!line() || !t.$('#twod12-hud [data-tab="rx"][aria-selected="true"]')) { await t.click(await hudBtn(t, '[data-hud="tab"][data-tab="rx"]', "Reactions tab")); await t.sleep(200); }
  await t.until(line, { what: "Rebuke's line on the HUD" }); return { line, word };
}
const openOffer = async t => { const { line } = await rebuke(t); if (!t.$(".twod12-ac")) await t.click(t.need(t.$(".hb-offer", line()), "the word on Rebuke's line")); return t.until(() => t.$(".twod12-ac"), { what: "the panel \"When is it offered?\"" }); };
const offerBtn = (t, v) => t.need(t.$(`.twod12-ac button[data-f="mode"][data-v="${v}"]`), `the panel's ${v}`);
const rebukes = () => liveRx().filter(x => x.rows.some(r => r.itemName === "Rebuke")).length;

/* ---------------------------------------------------------------- n956 and n941 */
/** The size asked of each picture of this creature under an element, against its frame (--tk; 1: none asked). */
function picSizes(t, who, root) { const d = t.who(who).doc, src = String((d.ring?.enabled && d.ring.subject?.texture) || d.texture.src).split("/").at(-1), r = t.need(t.$(root), `the element ${typeof root === "string" ? root : "with the pictures"}`); return t.$$("img", r).filter(e => decodeURI(e.src ?? "").split("#")[0].endsWith(decodeURI(src))).map(e => Number(e.style.getPropertyValue("--tk") || 1)); }
/** The right pane's tab that shows: the pane's own word, when the pressed tab says the same. */
const showing = t => { const s = t.$("#twod12-hud .h3-side"), on = t.$$("#twod12-hud .h3-rt").filter(b => b.getAttribute("aria-selected") === "true").map(b => b.dataset.rtab); return s && on.length === 1 && on[0] === s.dataset.rtab ? on[0] : `${s?.dataset.rtab ?? "no pane"} / ${on}`; };

/* ---------------------------------------------------------------- n1014 to n1032 */
/** Is this picture of the map there? (the bench's pictures have no texture, only their address) */
const loaded = d => !!d && d.obj.width > 1 && (typeof d.obj.texture === "function" || d.loaded === true);
/** The Down window refuses to close, so a part that opens it answers it before it ends. */
async function answerDown(t, k) { for (let i = 0; i < 3; i++) { const w = [...foundry.applications.instances.values()].find(x => x.element?.classList?.contains("pw-down")), b = w?.element.querySelector(`[data-k="${k}"]`); if (!b) return; b.click(); await new Promise(r => setTimeout(r, 300)); } }
/** 3 damage to Durgan, 1 under his Health Pool: his Down window opens. */
async function downOpen(t, who = "Durgan") { t.onCleanup(() => answerDown(t, "fight")); await t.damage(who, { vigor: 3, wait: 50 }); await t.window("pw-down", { timeout: 9000 }); await t.sleep(200); }
/** A button on the newest Save card since then (the card shows a moment before its Save can be rolled: the flag saveCard). */
const saveBtn = (t, at, q) => t.messages(at).filter(m => m.getFlag("twod12", "saveCard")?.rows?.length).map(m => t.cardEl(m)).filter(Boolean).map(e => t.$(q, e)).filter(Boolean).at(-1);
const rxBox = () => canvas.interface.children.find(c => c.name === "twod12-rxoverlay" && !c.destroyed) ?? null;
/** The Combat tab's own New Encounter, then the test's three creatures in it, none with an Initiative. */
async function newFight(t) {
  await sidebar(t, "combat"); const n = game.combats.size ?? game.combats.length, b = await t.until(() => t.$('#combat .twod12-ctw .ct-none [data-ct="encnew"]'), { what: "New Encounter in the Combat tab" }); t.check("it is there with no encounter", !game.combat, game.combat?.id); await t.click(b);
  await t.until(() => game.combat, { what: "the new encounter", timeout: 5000 }); await t.sleep(400); t.equal("New Encounter makes one, not begun", [(game.combats.size ?? game.combats.length) - n, !!game.combat.started], [1, false]);
  await game.combat.createEmbeddedDocuments("Combatant", t.creatures.map(h => ({ tokenId: h.id, sceneId: t.scene.id, actorId: h.world.id }))); await t.until(() => t.$$("#combat .twod12-ctw .ct-c").length === 3, { what: "the three creatures in the tab" }); await t.sleep(200);
}
/** The Combat tab's window: a right-click on the sidebar's button, as Foundry has it. */
async function popOut(t, place = null) {
  const open = () => { const p = ui.combat?.popout; return p?.rendered && p.element?.isConnected ? p : null; };
  if (!open()) { const b = t.$('#sidebar-tabs [data-tab="combat"], #sidebar nav [data-tab="combat"]'); if (b) await t.rightClick(b); if (!(await t.until(open, { soft: true, timeout: 2000 }))) { t.note("the right-click on the sidebar's Combat button opened no window: opened by renderPopout()"); await ui.combat.renderPopout(); } await t.until(() => open() && t.$(".twod12-ctw", open().element), { what: "the Combat window with our list" }); await t.sleep(300); }
  if (place) { open().setPosition(place); await t.sleep(200); } return open();
}

__x.default = {
  "n1029-init-map": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab");
      for (const [n, c, r, name] of [[AVE, 6, 9], [ORC, 14, 9], [GOB, 9, 6, "Goblin Sneak 1"], [GOB, 12, 6, "Goblin Sneak 2"], [GOB, 9, 11, "Goblin Sneak 3"], [GOB, 28, 18, "Goblin Sneak 4"]]) await t.spawn(n, { col: c, row: r, ...(name ? { name } : {}) });
      const f = await t.combat(null, { begin: false });
      await f.updateEmbeddedDocuments("Combatant", [...f.combatants].map(c => ({ _id: c.id, initiative: null })));   // t.combat rolls for everyone
      t.shared.before = canvas.interface.children.slice();
      await t.select(AVE); await t.click(await hudBtn(t, '.h3-p-init [data-tc="init"]', "Init button")); await t.window("twod12-initiative"); await t.release(); await t.sleep(200);
    },
    parts: [
      { claim: "n1029-init-map#1", text: "over a goblin's row: its ring, its name, the map dimmed; over a squad's: a line, 1st and 2nd; over the tokens, in both looks", timeout: 45000, async run(t) {
        const M = await t.system("mapmark"), [g1, g2, g3] = ["Goblin Sneak 1", "Goblin Sneak 2", "Goblin Sneak 3"].map(n => t.who(n));
        canvas.pan({ x: 1050, y: 850, scale: 0.8 }); await t.frames(3);
        for (const look of LOOKS) {
          await t.look(look); await t.hover(initLine(t, g3)); await t.sleep(200);
          const m = t.need(await t.until(() => lit(t, M), { soft: true }), "the highlight on the map");
          t.check(`${look}: a gold ring stands round that goblin alone`, m.rings.length > 0 && m.rings.every(s => far(s, g3.center) < 3 && s.r >= 50 && s.r <= 70), m.rings);
          t.check(`${look}: its name is beside it, and no other's`, m.words.some(w => w.text === "Goblin Sneak 3" && far(w, g3.center) < 200) && !m.words.some(w => /Goblin Sneak [124]|Aveline|Orc/.test(w.text)), m.words);
          t.check(`${look}: the whole map is dimmed, the goblin's place left clear`, m.dim && m.dim.holes.length === 1 && far(m.dim.holes[0], g3.center) < 3, m.dim ?? "no dimmed sheet");
          t.check(`${look}: the marks are over the tokens and seen`, m.box.zIndex > topLayer() && !(m.box.worldAlpha < 1), { z: m.box.zIndex, layers: topLayer(), alpha: m.box.worldAlpha });
          await t.unhover(); await soon(t, `${look}: the mouse gone, nothing is dimmed`, () => !lit(t, M));
        }
        await buildSquad(t, g1, g2); await t.hover(initLine(t, g1)); await t.sleep(200);
        const m = t.need(lit(t, M), "the highlight over a squad's row"), [a, b] = initRow(t, g1).dataset.ids.split(",").map(id => t.creatures.find(h => h.combatant?.id === id));
        t.check("over a squad's row a line joins its two", m.links.some(s => joins(s, g1, g2)), m.links);
        t.check("they are marked 1st and 2nd, in the row's order", b && tagOn(m.words, "1st", a) && tagOn(m.words, "2nd", b), m.words);
        await t.unhover();
      } },
      { claim: "n1029-init-map#2", text: "the goblin off the screen: an arrow at the free part's edge; a click on its row brings its token there and opens its settings", async run(t) {
        const g4 = t.who("Goblin Sneak 4"); canvas.pan({ x: 700, y: 700, scale: 1.2 }); await t.frames(3);
        const p = t.toScreen(g4.center); t.need(p.x > innerWidth || p.y > innerHeight, "the goblin off the screen (a very large window?)");
        await t.hover(initLine(t, g4)); const e = await t.until(() => t.$(".twod12-initedge .ed"), { what: "the arrow at the edge" }), b = t.box(e), win = t.box(iwin(t));
        t.check("the arrow is on the screen", t.inView(e), round(b)); t.check("clear of the window and the sidebar", !overlap(b, win) && !overlap(b, t.box("#sidebar")), { arrow: round(b), window: round(win), sidebar: round(t.box("#sidebar")) });
        t.check("it names the goblin and says that it is off the screen", /Goblin Sneak 4/.test(t.text(e)) && /off the screen/.test(t.text(e)), t.text(e));
        const deg = Number(/rotate\((-?\d+)/.exec(t.$("svg", e)?.getAttribute("style") ?? t.$("svg", e)?.style.cssText ?? "")?.[1]); t.check("and points down to the right, where the goblin is", deg > 0 && deg < 90, deg);
        await t.click(initLine(t, g4)); const free = () => { const q = t.toScreen(g4.center), w = t.box(iwin(t)); return q.x > 0 && q.y > 0 && q.x < innerWidth && q.y < innerHeight && !(q.x > w.left && q.x < w.right && q.y > w.top && q.y < w.bottom); };
        await soon(t, "after the click its token is on the screen, clear of the window", free, () => ({ token: t.toScreen(g4.center), window: round(t.box(iwin(t))) }));
        await soon(t, "its settings open under its row", () => t.$(".ix-set", initRow(t, g4)) && t.$$(".ix-set", iwin(t)).length === 1, () => t.$$(".ix-row.open", iwin(t)).map(t.text));
        await t.unhover(); await soon(t, "the arrow is gone", () => !t.$(".twod12-initedge"));
      } },
      { claim: "n1029-init-map#3", text: "a real click on a token of the map opens its settings in the window, in sight there", async run(t) {
        await t.release(); await t.mapClick(ORC); const set = () => t.$(".ix-set", initRow(t, ORC));
        await soon(t, "the orc's settings open", set, () => t.$$(".ix-row.open", iwin(t)).map(t.text));
        t.equal("and they are the only ones", t.$$(".ix-set", iwin(t)).length, 1);
        const s = t.box(t.need(set(), "the orc's settings")), b = t.box(t.$(".iw-body", iwin(t))), seen = Math.min(s.bottom, b.bottom) - Math.max(s.top, b.top);
        t.check("the list has scrolled to them", seen >= 0.8 * Math.min(s.height, b.height) && seen > 0, { settings: round(s), list: round(b) });
      } },
      { claim: "n1029-init-map#4", text: "Build Squad: the window makes way for a bar at the bottom; two goblins clicked are joined on the map, and one row after Done", async run(t) {
        const M = await t.system("mapmark"), g3 = t.who("Goblin Sneak 3"), g4 = t.who("Goblin Sneak 4"), bar = () => t.$(".twod12-linebar.ix-bar"); canvas.pan({ x: 1700, y: 1300, scale: 0.7 }); await t.frames(2);
        await t.click(t.need(t.$('[data-act="build"]', iwin(t)), "Build Squad")); await t.until(bar, { what: "the bar" }); await t.sleep(200);
        t.check("the window is gone from the screen", !t.visible(iwin(t)), iwin(t)?.className);
        const b = t.box(bar()), hud = t.hudEl() ? t.box("#twod12-hud") : null;
        t.check("the bar is on the screen, at the bottom", t.inView(bar()) && b.y > innerHeight / 2, round(b)); t.check("in the middle", Math.abs(b.x - innerWidth / 2) < innerWidth / 4, round(b)); t.check("over the HUD, not on it", !hud || b.bottom <= hud.top + 1, { bar: round(b), hud: hud && round(hud) });
        await t.mapClick(g3); await soon(t, "the first click: this goblin acts 1st", () => /Goblin Sneak 3 acts 1st/.test(t.text(bar())), () => t.text(bar()));
        await t.mapClick(g4); await t.sleep(200);
        const box = overlays(M.Z.ACTIVE).find(c => wordsOf(t, c).some(w => w.text === "2nd")), all = box ? shapes(t, box) : [];
        t.check("a line joins the two on the map", all.some(s => s.kind === "line" && s.color === M.GOLD && joins(s, g3, g4)), all.filter(s => s.kind === "line" && s.color === M.GOLD).slice(0, 3));
        t.check("they are marked 1st and 2nd", box && tagOn(wordsOf(t, box), "1st", g3) && tagOn(wordsOf(t, box), "2nd", g4), box ? wordsOf(t, box) : "nothing drawn");
        await t.click(t.$('[data-act="bDone"]', bar()));
        await soon(t, "Done: the window is back, the bar gone", () => t.visible(iwin(t)) && !bar(), () => ({ window: round(t.box(iwin(t))), bar: !!bar() }));
        await soon(t, "the two are one row, in the order clicked", () => initRow(t, g3).dataset.ids === [g3, g4].map(h => h.combatant.id).join(","), () => t.$$(".ix-row", iwin(t)).map(t.text));
      } },
      { claim: "n1029-init-map#5", text: "Build Squad, a goblin, Esc: the window comes back, no squad changed, and Foundry's menu stays shut", async run(t) {
        const flags = () => JSON.stringify([...t.fight.combatants].map(c => c.flags.twod12?.init ?? null)), was = flags(), menu = () => [...foundry.applications.instances.values()].some(a => /MainMenu/.test(a.constructor.name) && a.element && t.visible(a.element)) || (ui.menu?.element ? t.visible(ui.menu.element) : false) || t.$$("#menu, #main-menu").some(e => t.visible(e));
        t.check("before: the menu is shut", !menu());
        await t.click(t.need(t.$('[data-act="build"]', iwin(t)), "Build Squad")); await t.until(() => t.$(".ix-bar"), { what: "the bar" }); await t.mapClick("Goblin Sneak 1"); t.check("the bar took the click", /1st/.test(t.text(".ix-bar")), t.text(".ix-bar"));
        await escape(t); await t.sleep(300);
        t.check("the bar is gone and the window is back", !t.$(".ix-bar") && t.visible(iwin(t)), t.$(".ix-bar") ? "the bar is still there" : "no window"); t.equal("no squad changed", flags(), was); t.check("Foundry's menu didn't open", !menu());
        // the control: with nothing left to close, the same key opens Foundry's menu, so the line above says something
        await t.closeWindow("twod12-initiative"); await t.release(); await escape(t); await t.sleep(500); if (menu()) { await escape(t); await t.sleep(300); } else t.note("the same key opened no menu with nothing on the screen either: that the menu stays shut proves little here");
        if (!t.windowOf("twod12-initiative")) { await t.select(AVE); await t.click(await hudBtn(t, '.h3-p-init [data-tc="init"]', "Init button")); await t.window("twod12-initiative"); await t.release(); await t.sleep(200); }
      } },
      { claim: "n1029-init-map#6", text: "Roll: every creature has its Initiative, the window closes and leaves nothing on the map", async run(t) {
        await t.hover(initLine(t, "Goblin Sneak 1")); await t.sleep(150);
        const all = t.$('[data-act="gmAll"]', iwin(t)); if (all) { await t.click(all); await t.sleep(300); }   // a PC that a player owns waits for its player
        await t.click(t.need(t.$('[data-act="roll"]', iwin(t)), "Roll")); await soon(t, "every creature has its Initiative", () => [...t.fight.combatants].every(c => Number.isFinite(c.initiative)), () => [...t.fight.combatants].map(c => [c.name, c.initiative]), 12000);
        await soon(t, "the window closes", () => !t.windowOf("twod12-initiative"));
        const left = canvas.interface.children.filter(c => !t.shared.before.includes(c) && c.visible !== false && !c.destroyed && (c.twod12Tier ?? 0) > 100).filter(c => shapes(t, c).length || wordsOf(t, c).length);
        t.equal("nothing it drew is left on the map", left.map(c => [c.twod12Tier, c.name ?? "", wordsOf(t, c).map(w => w.text)]), []); t.check("nor at its edge", !t.$(".twod12-initedge"));
      } }
    ]
  },

  "n987-heckle-pick": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab"); await t.setting("momentum", 1);
      for (const [n, c, r, name] of [[OGRE, 8, 7, "Ogre"], [TOB, 11, 7, "Tobin"], [AVE, 11, 9, "Aveline"], [DUR, 8, 10, "Durgan"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Ogre", "Tobin", "Aveline", "Durgan"] }); await dismiss(t); await t.turnOf("Ogre"); await dismiss(t);
    },
    parts: [
      { claim: "n987-heckle-pick#1", text: "Heckle against Great Sweep: the question is in the HUD's Situational tab, a picture for each target, the same numbers on the tokens; readable in Classic too", timeout: 45000, async run(t) {
        const trio = ["Tobin", "Aveline", "Durgan"].map(n => t.who(n));
        await t.select("Ogre"); await t.target(...trio); await t.use("Ogre", "Great Sweep"); await rollOnly(t, 1);
        await t.until(() => liveRx().length, { what: "Heckle's offer", timeout: 6000 }); await t.select("Tobin");
        const use = await t.until(() => t.$('#twod12-hud [data-hud="rx"][data-k="rxUse"]'), { what: "Heckle's Use on the HUD", timeout: 5000 }); await t.click(use); await rollOnly(t, 0);   // Heckle has no roll of its own: its window has Use alone
        const bar = await t.until(() => t.$(".twod12-pickbar"), { what: "Heckle's question", timeout: 5000 }); await t.sleep(400);
        const side = t.$("#twod12-hud .h3-side"), rows = () => t.$$("button.lb-opt", bar);
        t.check("the question is in the HUD's Situational tab, and that tab shows", side?.contains(bar) && side.dataset.rtab === "sit", { tab: side?.dataset.rtab, in: bar.parentElement?.className });
        t.check("it asks which target", /Doomed against which target\?/.test(t.text(bar)), t.text(bar)); t.equal("a row for each of the three", rows().map(b => t.text(t.$(".nm", b))), ["Tobin", "Aveline", "Durgan"]);
        await soon(t, "their pictures are loaded", () => rows().length === 3 && rows().every(b => [...t.$$("img", b)].some(i => i.naturalWidth > 1 && !i.src.startsWith("data:"))), () => rows().map(b => t.$$("img", b).map(i => [i.src, i.naturalWidth])));
        for (const look of LOOKS) {
          await t.look(look);
          const q = t.box(bar), sd = t.box(side); t.check(`${look}: the question fits the HUD's right pane`, t.visible(bar) && q.width > 100 && q.left >= sd.left - 1 && q.right <= sd.right + 1, { question: round(t.box(bar)), pane: round(t.box(side)) });
          for (const b of rows()) { b.scrollIntoView({ block: "nearest" }); await t.frames(1); t.check(`${look}: nothing covers the row of ${t.text(t.$(".nm", b))}`, !t.covered(b), () => t.covered(b)); }
          t.equal(`${look}: the tokens wear the rows' numbers`, trio.map(h => pinOn(t, h)), rows().map(b => t.text(t.$(".n", b))));
          t.check(`${look}: each of the three has a ring`, trio.every(h => ringsOn(t, h).length), trio.map(h => ringsOn(t, h).length));
        }
      } },
      { claim: "n987-heckle-pick#1", after: "n987-heckle-pick#1", text: "in Classic the question's words, numbers and pictures are big and clear enough to read", async run(t) {
        await t.look("classic"); const bar = t.need(t.$(".twod12-pickbar"), "Heckle's question, still open");
        for (const b of t.$$("button.lb-opt", bar)) { const n = t.$(".n", b), nm = t.$(".nm", b); t.readable(`the name ${t.text(nm)}`, nm); t.readable(`its number ${t.text(n)}`, n); t.check(`${t.text(nm)}: words of 11 px or more`, parseFloat(t.css(nm, "fontSize")) >= 11 && parseFloat(t.css(n, "fontSize")) >= 10, [t.css(nm, "fontSize"), t.css(n, "fontSize")]); const i = t.box(t.need(t.$("img", b), "its picture")); t.check(`${t.text(nm)}: a picture of 18 px or more`, i.width >= 18 && i.height >= 18, round(i)); }
        t.equal("no text is cut", t.cutText(bar), []);
      } },
      { claim: "n987-heckle-pick#2", after: "n987-heckle-pick#1", text: "a real click on Aveline's token answers it, selects and targets nothing, and only the roll against her is Doomed", async run(t) {
        t.need(t.$(".twod12-pickbar"), "Heckle's question, still open"); const sel = () => canvas.tokens.controlled.map(k => k.name), was = sel(), aim = () => [...game.user.targets].map(k => k.name).sort(), aimed = aim();
        await t.mapClick("Aveline"); await soon(t, "the question closes", () => !t.$(".twod12-pickbar"), "", 1000);
        await t.sleep(500); t.equal("the same token is selected", sel(), was); t.equal("the same are targeted", aim(), aimed);
        const card = await t.until(() => [...game.messages].map(m => m.getFlag("twod12", "cc")).filter(x => x?.name === "Great Sweep" && x.rows?.length === 3).at(-1), { what: "Great Sweep's card", timeout: 8000 });
        t.equal("only the roll against her is Doomed", card.rows.map(r => [plain(r.name), /doom/i.test(r.state ?? "")]), [["Tobin", false], ["Aveline", true], ["Durgan", false]]);
      } },
      { claim: "n987-heckle-pick#3", text: "0 AP and an Action that costs 1: a small window, \"Use it anyway\" at the left, Cancel at the right; Cancel uses nothing", async run(t) {
        await dismiss(t); await t.untarget(); await t.turnOf("Durgan"); await dismiss(t); await t.put("Durgan", "Lingering", { value: 1 }); await t.setAP("Durgan", 0); await t.select("Durgan");
        await t.use("Durgan", "Shake Off", { wait: 100 }); const w = await t.window("pw-ask", { timeout: 4000 }), go = t.need(t.$("[data-confirm]", w.element), "its confirm button"), no = t.need(t.$("[data-cancel]", w.element), "its Cancel");
        t.check("it says that he has 0 AP and the Action costs 1", /has 0 AP/.test(t.text(w.element)) && /costs 1/.test(t.text(w.element)), t.text(w.element)); t.equal("its buttons", [t.text(go), t.text(no)], ["Use it anyway", "Cancel"]); t.check("it is a warning", w.element.classList.contains("pw-warn"), w.element.className);
        await t.click(no); await soon(t, "Cancel closes it", () => !t.windowOf("pw-ask")); await t.sleep(200); t.check("and nothing was used", !t.who("Durgan").combatant.getFlag("twod12", "acted") && [...t.who("Durgan").actor.effects].some(e => /Lingering/.test(e.name)), [...t.who("Durgan").actor.effects].map(e => e.name));
      } },
      { claim: "n987-heckle-pick#3", after: "n987-heckle-pick#3", text: "on the screen that window is small, its left button red, in both looks", async run(t) {
        await t.setAP("Durgan", 0); await t.select("Durgan"); await t.use("Durgan", "Shake Off", { wait: 100 }); const w = await t.window("pw-ask", { timeout: 4000 }), go = t.$("[data-confirm]", w.element), no = t.$("[data-cancel]", w.element);
        for (const look of LOOKS) {
          await t.look(look); const b = t.box(w.element), a = t.box(go), c = t.box(no);
          t.check(`${look}: the window is small`, b.width >= 280 && b.width <= 400 && b.height < 260, round(b)); t.check(`${look}: it is on the screen`, t.inView(w.element), round(b)); t.check(`${look}: "Use it anyway" stands left of Cancel`, a.right < c.left && Math.abs(a.y - c.y) < 4, { go: round(a), cancel: round(c) });
          const [r, g, bl] = t.rgba(t.css(go, "backgroundColor")); t.check(`${look}: it is red`, r - Math.max(g, bl) >= 60, t.css(go, "backgroundColor")); t.readable(`${look}: its words`, go);
        }
        await t.click(no);
      } },
      { claim: "n987-heckle-pick#4", text: "the encounter ends: after Foundry's question, a small window with the Momentum and three rows, nothing over it; one click answers", async run(t) {
        await dismiss(t); await t.select("Aveline"); const w = await endFight(t); await t.sleep(300); const opts = t.$$(".pa-opt", w.element), now = game.settings.get("twod12", "momentum");
        t.equal("three rows", opts.map(o => t.text(t.$(".pa-t", o))), ["Overcome", "Retreat", "Neither"]); t.check("the Momentum: 1 of 4", /1 \/ 4/.test(t.text(t.$(".pw-mombar", w.element))) && t.$$(".pw-mpip.on", w.element).length === 1, t.text(w.element));
        t.check("it is on the screen", t.inView(w.element), round(t.box(w.element))); for (const o of opts) t.check(`nothing covers ${t.text(t.$(".pa-t", o))}`, !t.covered(o), () => t.covered(o));
        await t.click(opts[2]); await soon(t, "one click closes it", () => !t.windowOf("pw-ask")); await t.sleep(300); t.equal("Neither leaves the Momentum as it was", game.settings.get("twod12", "momentum"), now);
      } }
    ]
  },

  "n990-order-glance": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab"); await t.setting("stackPos", {});   // the Reactions window in its own place, not where Lucas once dragged it
      for (const [n, c, r, name] of [[AVE, 7, 9, "Aveline"], [DUR, 9, 9, "Durgan"], [SYL, 6, 11, "Sylwen"], [ORC, 10, 9, "Orc"], [OGRE, 14, 10, "Ogre"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Aveline", "Orc", "Durgan", "Ogre", "Sylwen"] }); await dismiss(t); await t.select("Aveline"); await t.sleep(300);
    },
    parts: [
      { claim: "n990-order-glance#1", text: "Next, six times: who acts and its AP, then the next turns as pictures, each with its creature's AP, and the next Round's mark before its first creature", timeout: 60000, async run(t) {
        const C = await t.system("combat"), G = () => t.$("#twod12-hud .h3-glance"), name = id => plain(t.fight.combatants.get(id)?.name);
        const read = () => ({ now: plain(t.text(t.$(".gl-name", G()))), ap: t.$$(".gl-now .hm-ap i.on", G()).length, round: Number(t.text(t.$(".gl-round b", G()))), next: t.$$(".gl-r2 > .gl-p, .gl-r2 > .gl-rm", G()).map(e => (e.classList.contains("gl-rm") ? `Round ${t.text(t.$("b", e))}` : `${name(e.dataset.id)} ${t.text(t.$(".gl-ap", e))}`)) });
        const want = () => { const f = t.fight, one = c => `${plain(c.name)} ${C.getAP(c)}`; return { now: plain(f.combatant.name), ap: C.getAP(f.combatant), round: f.round, next: [...f.turns.slice(f.turn + 1).map(one), `Round ${f.round + 1}`, ...f.turns.slice(0, f.turn).map(one)] }; };
        await t.setAP("Ogre", 2);
        for (let i = 0; i <= 6; i++) {
          if (i) { const was = t.fight.combatant.id; await t.click(await hudBtn(t, ".gl-next", "Next over it")); await t.until(() => t.fight.combatant.id !== was, { what: "the next turn" }); await t.sleep(400); await dismiss(t); }
          await t.until(() => JSON.stringify(read()) === JSON.stringify(want()), { soft: true, timeout: 2500 }); t.equal(`after ${i} presses`, read(), want());
        }
        t.equal("six turns later", t.fight.round, 2);
        t.check("each picture is there", t.$$(".gl-p img", G()).length >= 5 && t.$$(".gl-p", G()).every(p => t.$$("img", p).some(i => i.src && !i.src.startsWith("data:"))), t.$$(".gl-p", G()).length);
      } },
      { claim: "n990-order-glance#1", text: "it stands on the HUD over the right pane, and the Round's mark is a gold line, in both looks", async run(t) {
        await t.select("Aveline"); const g = await hudBtn(t, ".h3-glance", "glance at the order");
        for (const look of LOOKS) {
          await t.look(look); await t.sleep(300); const G = t.$("#twod12-hud .h3-glance") ?? g, b = t.box(G), top = t.box("#twod12-hud .h3-wrap").top, side = t.box("#twod12-hud .h3-side"), rm = t.need(t.$(".gl-rm", G), "the next Round's mark"), pic = t.box(t.$(".gl-r2 .gl-p", G));
          t.check(`${look}: it stands on the HUD`, t.inView(G) && Math.abs(b.bottom - top) <= 4, { glance: round(b), hud: top }); t.check(`${look}: over the right pane`, side.left >= b.left - 2 && side.right <= b.right + 2 && side.width >= b.width * 0.85, { glance: round(b), pane: round(side) });
          const c = t.rgba(t.css(rm, "borderLeftColor")); t.check(`${look}: the mark is a gold line`, parseFloat(t.css(rm, "borderLeftWidth")) >= 1.5 && c[0] > c[1] && c[1] > c[2] && c[0] - c[2] >= 50 && c[3] > 0.9, [t.css(rm, "borderLeftColor"), t.css(rm, "borderLeftWidth")]);
          t.check(`${look}: as tall as most of a picture`, t.box(rm).height >= pic.height * 0.6 && pic.height >= 18, { mark: t.box(rm).height, picture: pic.height }); t.near(`${look}: on the pictures' line`, t.box(rm).y, pic.y, 3);
        }
      } },
      { claim: "n990-order-glance#1", text: "in Classic it can be read: contrast, no name cut, the acting creature first and marked, the pictures apart", async run(t) {
        await t.turnOf("Aveline"); await dismiss(t); await t.select("Aveline"); await t.look("classic"); await t.sleep(300); const G = await hudBtn(t, ".h3-glance", "glance at the order");
        t.readable("the acting creature's name", t.$(".gl-name", G)); t.readable("the Round", t.$(".gl-round b", G)); t.readable("the next Round's number", t.$(".gl-rm b", G)); t.readable("the word Next", t.$(".gl-next", G)); t.equal("no text is cut", cutLetters(t, G), []);
        const ps = t.$$(".gl-r2 > .gl-p, .gl-r2 > .gl-rm", G).map(e => t.box(e)); t.check("the pictures and the mark stand in a row, apart", ps.length === 5 && ps.every((p, i) => !i || p.left >= ps[i - 1].right - 1), ps.map(round));
        const act = t.box(t.$(".gl-r1 .gl-p", G)); t.check("the acting creature's stands above them", act.bottom <= ps[0].top + 2 && act.left <= ps[0].left + 40, { act: round(act), first: round(ps[0]) });
      } },
      { claim: "n990-order-glance#2", text: "AP spent: the number on the screen changes in under half a second, for who acts and out of turn", async run(t) {
        await t.look("modern"); await t.turnOf("Aveline"); await dismiss(t); await t.select("Aveline"); await t.target("Orc"); const G = () => t.$("#twod12-hud .h3-glance"), pips = () => t.$$(".gl-now .hm-ap i.on", G()).length, num = () => Number(t.text(t.$(`.gl-p[data-id="${t.who("Sylwen").combatant.id}"] .gl-ap`, G())));
        const had = t.ap("Aveline"); await t.use("Aveline", "Basic Attack", { tier: 1 }); await soon(t, "an Action of hers that costs 1 AP: one pip less", () => t.ap("Aveline") === had - 1 && pips() === had - 1, () => ({ ap: t.ap("Aveline"), pips: pips(), had })); await dismiss(t);
        for (const [who, read, label] of [["Aveline", pips, "who acts"], ["Sylwen", num, "a creature out of turn"]]) {
          const n = t.ap(who) - 1, told = t.hooks("updateCombatant", a => a[0]?.id); t.need(n >= 0, `AP left for ${who}`); const p = t.setAP(who, n), log = await t.sample(() => read() === n, 2500), hit = log.find(x => x.value), said = told.find(h => h.args === t.who(who).combatant.id)?.at; await p;
          t.check(`${label}: the new number is there in under 500 ms of the server's answer`, hit && said && hit.at - said < 500, hit && said ? `${Math.round(hit.at - said)} ms` : `not in 2.5 s (it reads ${read()}, expected ${n})`);
        }
      } },
      { claim: "n990-order-glance#3", text: "the mouse over a picture lights its token; a click selects that token alone and brings the map to it, as its row in the Order tab does", async run(t) {
        await t.select("Aveline"); await pane(t, "init"); const orc = t.who("Orc"), id = orc.combatant.id;
        for (const [label, q] of [["the picture", `.h3-glance .gl-p[data-id="${id}"]`], ["its row in the Order tab", `.h3-p-init .it-row[data-id="${id}"]`]]) {
          await t.select("Aveline"); canvas.pan({ x: 600, y: 600 }); await t.sleep(100); const el = await hudBtn(t, q, label);
          await t.hover(el); await t.sleep(80); t.check(`${label}: the mouse over it lights the token`, orc.token.hover === true && orc.token.border?.visible !== false, { hover: orc.token.hover, border: orc.token.border?.visible });
          await t.unhover(); await t.sleep(80); t.check(`${label}: off it, no light`, !orc.token.hover, orc.token.hover);
          await t.click(await hudBtn(t, q, label)); t.equal(`${label}: a click selects that token alone`, canvas.tokens.controlled.map(k => k.name), [orc.name]);
          await soon(t, `${label}: and the map moves to it`, () => Math.hypot(canvas.stage.pivot.x - orc.center.x, canvas.stage.pivot.y - orc.center.y) < 3, () => ({ map: { x: canvas.stage.pivot.x, y: canvas.stage.pivot.y }, token: orc.center }));
        }
      } },
      { claim: "n990-order-glance#4", text: "a Reaction waits and the Turn dock shows: nothing covers the glance, with the sidebar folded and with the chat open", timeout: 45000, async run(t) {
        await dismiss(t); await t.turnOf("Orc"); await dismiss(t); await t.select("Durgan"); await t.hit("Orc", "Durgan", 6);
        const stack = await t.until(() => { const s = t.$("#twod12-stack"); return s && !s.hidden && t.$(".st-row", s) ? s : null; }, { what: "the Reactions window (Stone Blood)", timeout: 5000 }); t.check("Stone Blood waits there", /Stone Blood/.test(t.text(stack)), t.text(stack));
        for (const tab of [null, "chat"]) {
          await sidebar(t, tab); await t.sleep(1300); const G = await hudBtn(t, ".h3-glance", "glance at the order"), g = t.box(G), where = tab ? "the chat open" : "the sidebar folded";
          const over = []; for (const dy of [0.15, 0.5, 0.85]) for (const dx of [0.04, 0.35, 0.65, 0.96]) { const c = t.covered(G, dx, dy); if (c) over.push(`${dx}, ${dy}: ${c.id || c.className || c}`); }
          t.equal(`${where}: the mouse reaches all of it`, over, []);
          const others = ["#twod12-dock", "#twod12-stack", "#twod12-carousel", "#notifications > *", "#chat-notifications .message", "#sidebar"].flatMap(q => t.$$(q)).filter(e => t.visible(e));
          t.check(`${where}: the Turn dock and the Reactions window are on the screen`, ["twod12-dock", "twod12-stack"].every(i => others.some(e => e.id === i)), others.map(e => e.id || e.className)); t.equal(`${where}: nothing of them crosses it`, others.filter(e => overlap(t.box(e), g)).map(e => [e.id || e.className, round(t.box(e))]), []);
        }
        await dismiss(t);
      } }
    ]
  },

  "n993-reaction-offer": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab"); await t.spawn(DUR, { col: 9, row: 9, name: "Durgan" }); await t.spawn(ORC, { col: 10, row: 9, name: "Orc A" }); await t.spawn(ORC, { col: 10, row: 10, name: "Orc B" });
      await t.combat(null, { order: ["Orc A", "Durgan", "Orc B"] }); await dismiss(t); await t.turnOf("Orc A"); await dismiss(t); await rebuke(t);
    },
    parts: [
      { claim: "n993-reaction-offer#1", text: "Rebuke's line says Always; a click on the word opens the panel right over the line, whole and in front, in both looks; a right-click opens the card", async run(t) {
        const { line, word } = await rebuke(t); t.equal("the line's word", word(), "Always");
        for (const look of LOOKS) {
          await t.look(look); await t.key("Escape"); await t.sleep(450); await rebuke(t); const p = await openOffer(t), b = t.box(p), l = t.box(line());
          t.check(`${look}: it asks about Rebuke`, /Rebuke/.test(t.text(p)) && /When is it offered\?/.test(t.text(p)), t.text(p)); t.check(`${look}: it stands right over the line`, l.top - b.bottom >= 0 && l.top - b.bottom <= 10, { panel: round(b), line: round(l) });
          t.check(`${look}: from the line's left edge`, Math.abs(b.left - l.left) <= 8 || Math.abs(b.right - innerWidth + 8) <= 2, { panel: round(b), line: round(l) }); t.check(`${look}: whole on the screen`, t.inView(p), round(b)); t.check(`${look}: in front`, !t.covered(p, 0.5, 0.1) && !t.covered(p, 0.5, 0.9), () => [t.covered(p, 0.5, 0.1), t.covered(p, 0.5, 0.9)]);
        }
        await t.key("Escape"); await t.sleep(450); await t.look("modern"); await rebuke(t); await t.rightClick(line()); const card = await t.until(() => t.$(".twod12-hudcard"), { soft: true });
        t.check("a right-click on the line opens the card, on the screen", card && t.inView(card) && t.text(card).length > 40, card ? [round(t.box(card)), t.text(card)] : "no card"); await t.key("Escape");
      } },
      { claim: "n993-reaction-offer#1", text: "in Classic the panel has the HUD's font, bronze frame and readable words", async run(t) {
        await t.look("classic"); await rebuke(t); const p = await openOffer(t), hud = t.$("#twod12-hud .hud-main");
        t.equal("the HUD's font", t.css(p, "fontFamily"), t.css(hud, "fontFamily")); t.check("a bronze frame, as the HUD's", /rim-hud/.test(t.css(p, "borderImageSource")), t.css(p, "borderImageSource"));
        for (const e of [...t.$$("button.ac-b", p), t.$(".ac-sum", p)]) t.readable(t.text(e), e); t.equal("no text is cut", t.cutText(p), []); await t.key("Escape");
      } },
      { claim: "n993-reaction-offer#2", text: "Never: the panel stays open; an orc dragged one square offers no Rebuke, and the line says Never", async run(t) {
        await t.look("modern"); await t.sleep(450); await rebuke(t); const p = await openOffer(t); await t.click(offerBtn(t, "never")); await t.sleep(600);
        t.check("the panel stays open", p.isConnected && offerBtn(t, "never").getAttribute("aria-pressed") === "true", t.$(".twod12-ac") ? t.text(".twod12-ac") : "it closed");
        const d = await t.drag("Orc A", [0, -1]); t.check("the orc moved", d.moved, d); await t.sleep(1000); t.equal("no Rebuke is offered", rebukes(), 0);
        t.equal("the line says Never", (await rebuke(t)).word(), "Never");
      } },
      { claim: "n993-reaction-offer#3", text: "Only against: both orcs wear the panel's numbers; a real click on one picks it, its ring alone stands out, no token is selected", async run(t) {
        const A = t.who("Orc A"), O = t.who("Orc B"), M = await t.system("mapmark"); await A.doc.update({ x: 1000, y: 900 }, { twod12Move: "forced", animate: false }); await t.sleep(500);
        canvas.pan({ x: 1100, y: 1050, scale: 1 }); await rebuke(t); await openOffer(t); await t.click(offerBtn(t, "only")); await t.sleep(200);
        const pics = () => t.$$('.twod12-ac [data-f="origin"]').map(b => ({ id: b.dataset.v, n: t.text(t.$(".n", b)), on: b.getAttribute("aria-pressed") === "true" })), nOf = h => pics().find(x => x.id === h.id)?.n;
        t.equal("both orcs are in the panel", pics().length, 2); t.equal("the tokens wear its numbers", [pinOn(t, A), pinOn(t, O)], [nOf(A), nOf(O)]); t.check("each its own", nOf(A) && nOf(O) && nOf(A) !== nOf(O), pics());
        const was = canvas.tokens.controlled.map(k => k.name); await t.mapClick("Orc B"); await t.sleep(400);
        t.check("the click picks that orc, not the other", pics().find(x => x.id === O.id)?.on === true && pics().find(x => x.id === A.id)?.on === false, pics()); t.equal("no token is selected by it", canvas.tokens.controlled.map(k => k.name), was);
        await t.mapMove(3, 3); const w = h => Math.max(0, ...ringsOn(t, h).filter(s => s.color === M.GOLD_HI && s.r < 66).map(s => s.width)), g = h => Math.max(0, ...ringsOn(t, h).filter(s => s.color === M.GOLD && s.r < 66).map(s => s.width));
        t.check("its ring is the brighter gold and wider than the other's", w(O) > g(A) && g(A) > 0 && w(A) === 0, { picked: [w(O), g(O)], other: [w(A), g(A)] });
      } },
      { claim: "n993-reaction-offer#4", after: "n993-reaction-offer#3", text: "a click on the empty map closes the panel; each orc dragged in its turn: Rebuke is offered for the picked one only", timeout: 45000, async run(t) {
        if (!t.$(".twod12-ac")) t.need(null, "the panel, still open"); await t.mapClick(5, 5); await soon(t, "the panel closes", () => !t.$(".twod12-ac"));
        t.equal("the line says who was picked", (await rebuke(t)).word(), "Only 1 picked");
        await t.turnOf("Orc A"); await dismiss(t); await t.drag("Orc A", [0, -1]); await t.sleep(1000); t.equal("the other orc moves: no Rebuke", rebukes(), 0);
        await t.turnOf("Orc B"); await dismiss(t); await t.drag("Orc B", [0, 1]); await soon(t, "the picked orc moves: Rebuke is offered", () => rebukes() === 1, () => liveRx().map(x => x.rows.map(r => r.itemName)));
        await soon(t, "and the Reactions window shows it", () => t.visible("#twod12-stack") && /Rebuke/.test(t.text("#twod12-stack")), () => t.text("#twod12-stack")); await dismiss(t);
      } },
      { claim: "n993-reaction-offer#flow", text: "the fight ends: Rebuke's line says Always again", async run(t) {
        const { line, word } = await rebuke(t); if (word() === "Always") { await openOffer(t); await t.click(offerBtn(t, "only")); await t.click(t.need(t.$('.twod12-ac [data-f="origin"]'), "an orc in the panel")); await t.sleep(400); await t.key("Escape"); }
        t.check("before it, the line names a pick", /picked/.test((await rebuke(t)).word()), word()); await dismiss(t);
        const w = await endFight(t); await t.click(t.$$(".pa-opt", w.element).at(-1)); await t.select("Durgan"); await rebuke(t); await soon(t, "Always again", () => word() === "Always", () => (line() ? word() : "no line"));
      } }
    ]
  },

  "n1031-fall-place": {
    async setup(t) {
      await sidebar(t, "combat"); await t.setting("turnOrder", "tab");
      for (const [n, c, r, name] of [[AVE, 6, 8, "Aveline"], [DUR, 9, 9, "Durgan"], [ORC, 10, 9, "Orc"], [OGRE, 14, 10, "Ogre"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Aveline", "Orc", "Durgan", "Ogre"] }); await dismiss(t); await t.select("Aveline"); await t.sleep(300);
    },
    parts: [
      { claim: "n1031-fall-place#1", text: "Durgan falls in the orc's turn and collapses: he moves to just before the orc, and it is still the orc's turn, in the HUD and in the Combat tab", async run(t) {
        const dur = t.who("Durgan"); t.equal("before it", order(t), ["Aveline", "Orc", "Durgan", "Ogre"]);
        await t.turnOf("Orc"); await dismiss(t); await t.health(dur, { vigor: dur.actor.system.pool - 1 }); const hit = await t.damage(dur, { vigor: 3, from: "Orc" }), down = await t.window("pw-down", { timeout: 8000 });
        await t.click(t.need(t.$('[data-k="collapse"]', down.element), "Collapse in the Down window")); await t.until(() => dur.actor.statuses.has("unconscious"), { what: "Durgan Unconscious" }); await hit.over; await t.sleep(700);
        t.equal("the turns' order", order(t), ["Aveline", "Durgan", "Orc", "Ogre"]); t.equal("still the orc's turn", t.fight.combatant.name, "Orc");
        const byTop = l => [...l].map((e, i) => [t.box(e).top, i, e]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]), name = id => t.fight.combatants.get(id)?.name;
        await pane(t, "init"); const hud = byTop(t.$$("#twod12-hud .h3-p-init .it-row")), tab = byTop(t.$$("#combat .twod12-ctw .ct-c"));
        t.equal("the HUD's Order tab, from who acts", hud.map(e => name(e.dataset.id)), ["Orc", "Ogre", "Aveline", "Durgan"]); t.equal("who acts there", hud.filter(e => e.classList.contains("act")).map(e => name(e.dataset.id)), ["Orc"]);
        t.need(tab.length, "the Combat tab's rows"); t.equal("the Combat tab", tab.map(e => name(e.dataset.combatantId)), ["Aveline", "Durgan", "Orc", "Ogre"]); t.equal("who acts there", tab.filter(e => e.classList.contains("it-big")).map(e => name(e.dataset.combatantId)), ["Orc"]);
        t.equal("over the HUD: who acts, then the pictures", [t.text("#twod12-hud .gl-name"), ...t.$$("#twod12-hud .gl-r2 > .gl-p").map(e => name(e.dataset.id))], ["Orc", "Ogre", "Aveline", "Durgan"]);
      } },
      { claim: "n1031-fall-place#2", after: "n1031-fall-place#1", text: "Durgan's turn passes: his Check is rolled, the next creature can act within 1.5 s, and nobody's turn is skipped or played twice", timeout: 60000, async run(t) {
        const press = async () => { const was = `${t.fight.round}:${t.fight.combatant.id}`; await t.click(await hudBtn(t, '.h3-p-init [data-tc="next"]', "Next in the Order tab")); await t.until(() => `${t.fight.round}:${t.fight.combatant.id}` !== was, { what: "the next turn", timeout: 8000 }); };
        const settled = async () => { await t.sleep(700); await dismiss(t); }, begun = turnsBegun(t); await pane(t, "init");
        while (t.fight.combatant.name !== "Durgan") { await press(); await settled(); }
        t.equal("his turn comes in round 2", t.fight.round, 2); const seen = t.hooks(["createChatMessage", "updateCombatant"], a => a), at = t.now(), orc = t.who("Orc"), key = `2:${orc.combatant.id}`; await t.click(await hudBtn(t, '.h3-p-init [data-tc="next"]', "Next"));
        const ready = await t.until(() => orc.combatant.getFlag("twod12", "apTurn") === key && t.now(), { soft: true, timeout: 5000 }); const said = seen.find(h => h.at > at)?.at; t.note(`${ready ? Math.round(ready - at) : "over 5000"} ms from the press on Next until the orc can act`); t.check("the orc can act within 1.5 s of the server's first answer", ready && said && ready - said < 1500, ready && said ? `${Math.round(ready - said)} ms` : "not in 5 s");
        const checks = () => t.messages(at).filter(m => /Check \(Dying, end of turn\)/.test(m.content)).length; await soon(t, "his Check is in the chat, once", () => checks() === 1, checks, 12000); await t.sleep(300);
        const first = seen.find(h => h.hook === "createChatMessage" && /Check \(Dying, end of turn\)/.test(h.args[0].content)), turn = seen.find(h => h.hook === "updateCombatant" && h.args[1].flags?.twod12?.apTurn === key);
        if (!game.dice3d) t.check("with no 3D dice to wait for, the Check comes before the orc's turn begins", first && turn && first.at <= turn.at, { check: first && Math.round(first.at - at), turn: turn && Math.round(turn.at - at) });
        const row = await t.hudRow("Orc", "Basic Attack"); t.check("the orc's Use is on", !(t.$("[data-hud=use]", row) ?? row).disabled, row.outerHTML.slice(0, 200));
        await t.select("Aveline"); await pane(t, "init"); while (!(t.fight.round === 3 && t.fight.combatant.name === "Orc")) { await settled(); await press(); } await settled();
        t.equal("each creature had one turn a round, in the order", begun, ["1 Ogre", "2 Aveline", "2 Durgan", "2 Orc", "2 Ogre", "3 Aveline", "3 Durgan", "3 Orc"]);
      } },
      { claim: "n1031-fall-place#3", after: "n1031-fall-place#1", text: "healed, he wakes up by himself, keeps the new place and has one turn in the next round, after which he has 4 AP", timeout: 45000, async run(t) {
        await t.turnOf("Orc"); await dismiss(t); const dur = t.who("Durgan"), has = k => dur.actor.statuses.has(k); t.check("before it he is Down", has("dying") && has("unconscious"), [...dur.actor.statuses]);
        await t.health(dur, { vigor: 0 }); await soon(t, "healed: no longer Unconscious, Dying or Slowed", () => !["unconscious", "dying", "slowed"].some(has), () => [...dur.actor.statuses]); if (has("prone")) await dur.actor.toggleStatusEffect("prone", { active: false }); await t.sleep(500);
        t.equal("he keeps the place before the orc", order(t), ["Aveline", "Durgan", "Orc", "Ogre"]); const begun = turnsBegun(t), r = t.fight.round, n = t.fight.turns.length; let ap = null;
        for (let i = 0; i < n; i++) { const c = await t.endTurn(); await dismiss(t); if (c.name === "Durgan") ap = t.ap("Durgan"); }
        t.equal("one round more: one turn each", begun, [`${r} Ogre`, `${r + 1} Aveline`, `${r + 1} Durgan`, `${r + 1} Orc`]); t.equal("4 AP once his turn is over", t.ap("Durgan"), 4);
        t.equal("his first turn after getting up began with 3 AP (regained while Slowed)", ap, 3);
      } },
      { claim: "n1031-fall-place#4", after: "n1031-fall-place#1", text: "Aveline swaps with Durgan before acting: they trade places, his turn starts, she keeps 3 AP, Frozen, and acts later in the same round", timeout: 45000, async run(t) {
        const dur = t.who("Durgan"); if (dur.actor.statuses.has("unconscious")) { await t.health(dur, { vigor: 0 }); await t.until(() => !dur.actor.statuses.has("unconscious"), { what: "Durgan awake" }); }
        if (t.fight.combatant.name === "Aveline") await t.endTurn(); await t.turnOf("Aveline"); await dismiss(t); await t.select("Aveline"); await pane(t, "init"); const r = t.fight.round, was = order(t), ave = t.who("Aveline");
        await t.click(await hudBtn(t, '.h3-p-init [data-tc="swap"]', "Swap")); const w = await t.window("pickwin", { timeout: 1500, soft: true });   // a window when an empty place can be taken too; else the ally's row wears the badge
        await t.click(w ? t.need(t.$$(".pa-opt", w.element).find(o => /Durgan/.test(t.text(o))), "Durgan in the window") : await hudBtn(t, `.h3-p-init .it-row.swapok[data-id="${dur.combatant.id}"]`, "Durgan's row, with the badge"));
        await soon(t, "Durgan's turn starts", () => t.fight.combatant.name === "Durgan" && t.fight.round === r, () => t.fight.combatant.name); await t.sleep(600);
        const want = was.map(x => (x === "Aveline" ? "Durgan" : x === "Durgan" ? "Aveline" : x)); t.equal("the two traded places", order(t), want); t.equal("she has 3 AP left", t.ap(ave), 3); t.check("and is Frozen", ave.combatant.getFlag("twod12", "frozen") === true);
        const c = await t.endTurn(); t.equal("her turn comes later in the same round", [c.name, t.fight.round], ["Aveline", r]); t.equal("with those 3 AP", t.ap(ave), 3);
      } }
    ]
  },

  "n998-next-compact": {
    async setup(t) {
      await sidebar(t, "combat"); await t.setting("turnOrder", "tab"); await t.setting("stackPos", {});
      for (const [n, c, r, name] of [[AVE, 9, 10], [DUR, 9, 9], [SYL, 10, 10], [ORC, 10, 9], [OGRE, 15, 11], [GOB, 17, 7, "Goblin 1"], [GOB, 18, 7, "Goblin 2"]]) await t.spawn(n, { col: c, row: r, ...(name ? { name } : {}) });
      await t.combat(null, { order: [AVE, ORC, DUR, OGRE, SYL, "Goblin 1", "Goblin 2"] }); await dismiss(t); await t.select(AVE); await t.sleep(300);
    },
    parts: [
      { claim: "n998-next-compact#1", text: "Next over the HUD, at the top of the Order tab and of the Combat tab: each ends the turn, and the order has moved within 200 ms of the server's answer; who acts has Swap only", async run(t) {
        await pane(t, "init");
        for (const [where, q] of [["over the HUD", "#twod12-hud .gl-next"], ["in the Order tab", '#twod12-hud .h3-p-init .it-head [data-tc="next"]'], ["in the Combat tab", '#combat .twod12-ctw .it-head [data-tc="next"]']]) {
          const b = await t.until(() => t.$(q), { what: `Next ${where}` }), f = t.fight, i = f.turn, next = f.turns[(i + 1) % f.turns.length].id, at = t.now(), told = t.hooks("updateCombat", a => a[0]?.combatant?.id); await t.click(b);
          const log = await t.sample(() => t.fight.combatant.id === next && t.text("#twod12-hud .gl-name") === t.fight.combatant.name && t.$("#twod12-hud .h3-p-init .it-list")?.dataset.first === next, 4000), hit = log.find(x => x.value), said = told.find(h => h.args === next)?.at;
          t.note(`Next ${where}: ${hit ? Math.round(hit.at - at) : "over 4000"} ms from the click to the screen, the server's part included`);
          t.check(`Next ${where}: the next creature is first in under 200 ms of the server's answer`, hit && said && hit.at - said < 200, hit && said ? `${Math.round(hit.at - said)} ms` : "not in 4 s"); await t.sleep(500); await dismiss(t);
        }
        const only = q => t.$$(q).map(b => b.dataset.tc); t.equal("its row in the Order tab has Swap only", only("#twod12-hud .h3-p-init .it-row.act button"), ["swap"]); t.equal("and in the Combat tab", only("#combat .it-big button"), ["swap"]);
      } },
      { claim: "n998-next-compact#2", text: "the order's right edge meets what stands at the right pane's edge, with 7 creatures in the fight, in both looks: the macro bar when it is in the HUD (it ends the HUD there), else the HUD's own edge", async run(t) {
        await t.select(AVE); for (const look of LOOKS) { await t.look(look); await t.sleep(200); const g = t.box("#twod12-hud .h3-glance"), h = t.box("#twod12-hud .hud-main"); t.check(`${look}: both are on the screen`, g.width > 100 && h.width > 300, [round(g), round(h)]); const bar = t.$("#twod12-hud.with-hot .h3-hot"), m = bar && t.visible(bar) ? t.box(bar) : null; if (m) t.near(`${look}: the macro bar ends the HUD`, m.right, h.right, 2); t.near(`${look}: the order's right edge and ${m ? "the macro bar's left" : "the HUD's right"}`, g.right, m ? m.left : h.right); }
      } },
      { claim: "n998-next-compact#2", text: "the AP numbers have the blue of a lit AP pip, and a 0 the empty pip's color, in both looks", async run(t) {
        await t.turnOf(AVE); await dismiss(t); await t.setAP(ORC, 0); await t.setAP(DUR, 2); await t.setAP(AVE, 3); await t.select(AVE); await t.sleep(500); const of = n => t.need(t.$(`#twod12-hud .gl-p[data-id="${t.who(n).combatant.id}"] .gl-ap`), `${n}'s number`);
        for (const look of LOOKS) {
          await t.look(look); await t.sleep(200); const on = t.need(t.$("#twod12-hud .hm-ap i.on"), "a lit AP pip"), off = t.need(t.$$("#twod12-hud .hm-ap i").find(i => !i.className), "an empty AP pip"), prop = look === "classic" ? "backgroundImage" : "backgroundColor";
          t.check(`${look}: the pip has a ${prop === "backgroundImage" ? "picture" : "color"} to compare with`, look === "classic" ? /url/.test(t.css(on, prop)) : t.rgba(t.css(on, prop))[2] > t.rgba(t.css(on, prop))[0] + 40, t.css(on, prop));
          t.equal(`${look}: 2 AP, the lit pip's`, t.css(of(DUR), prop, "::before"), t.css(on, prop)); t.equal(`${look}: 0 AP, the empty pip's`, t.css(of(ORC), prop, "::before"), t.css(off, prop));
        }
      } },
      { claim: "n998-next-compact#3", text: "each button at the top of the Combat tab says what it does under the mouse", async run(t) {
        await sidebar(t, "combat"); const bs = t.$$("#combat .twod12-ctw .it-head button"); t.equal("its buttons", bs.map(b => b.dataset.tc), ["prevround", "prev", "next", "nextround", "reset", "end"]);
        for (const b of bs) t.check(`${b.dataset.tc} has its words`, /^[A-Z][a-z]+( [a-z]+)+$/.test(b.dataset.tooltip ?? "") && b.getAttribute("aria-label") === b.dataset.tooltip, b.dataset.tooltip);
      } },
      { claim: "n998-next-compact#3", text: "Foundry shows those words when the mouse rests on the button", async run(t) {
        await sidebar(t, "combat"); t.need(game.tooltip, "Foundry's tooltip"); t.need(t.$("#combat .twod12-ctw .it-head button"), "the buttons at the top of the Combat tab");
        for (const b of t.$$("#combat .twod12-ctw .it-head button").filter(x => !x.disabled)) { await t.hover(b); const tip = () => t.text(game.tooltip.tooltip ?? t.$("#tooltip")); await soon(t, `over ${b.dataset.tc}: "${b.dataset.tooltip}"`, () => game.tooltip.element === b && tip().includes(b.dataset.tooltip), tip, 1800); await t.unhover(); await t.sleep(80); }
      } },
      { claim: "n998-next-compact#3", text: "each button's icon stands in its middle, in both looks", async run(t) {
        await sidebar(t, "combat"); t.need(t.$("#combat .twod12-ctw .it-head button"), "the buttons at the top of the Combat tab");
        for (const look of LOOKS) { await t.look(look); for (const b of t.$$("#combat .twod12-ctw .it-head button")) { const i = t.box(t.need(t.$("i", b), `the icon of ${b.dataset.tc}`)), r = t.box(b), alone = b.classList.contains("ic"); t.check(`${look}: ${b.dataset.tc}`, i.width > 0 && Math.abs(i.y - r.y) <= 1.5 && (!alone || Math.abs(i.x - r.x) <= 1.5), { icon: [i.x, i.y], button: [r.x, r.y] }); } }
      } },
      { claim: "n998-next-compact#4", fresh: true, text: "Aveline has Judged the orc, who hits Durgan and Sylwen: one short block with Skip the rest and Cancel at its top; her Situational tab has no sentence about the Trigger", timeout: 45000, async run(t) {
        await t.turnOf(AVE); await t.target(ORC); await t.use(AVE, "Judge"); if (t.$(".application.rolldlg")) await rollOnly(t, 0); await t.until(() => t.who(AVE).actor.getFlag("twod12", "quarry")?.uuid === t.who(ORC).doc.uuid, { what: "the orc Judged by Aveline" });
        await t.turnOf(ORC); await dismiss(t); t.shared.hit = await t.hit(ORC, [DUR, SYL], 12, { title: "Cleaving Arc" });
        const st = await t.until(() => { const s = t.$("#twod12-stack"); return s && !s.hidden && t.$(".st-row", s) ? s : null; }, { what: "the Reactions window", timeout: 5000 }); await t.sleep(400); const ms = t.$$(".st-moment", st), head = t.$(".st-head", ms[0]);
        t.equal("one block", ms.length, 1); t.check("for both creatures hit", [/Shield of Faith/, /Durgan/, /Sylwen/].every(x => x.test(t.text(ms[0]))), t.text(ms[0])); t.equal("its top's buttons", t.$$("button", head).map(t.text), ["Skip the rest", "Cancel"]);
        t.check("nothing under its rows", ms[0].lastElementChild.classList.contains("st-row"), ms[0].lastElementChild.className); t.check("no sentence about a Trigger in it", !/would damage|Trigger|Interrupt:/.test(t.text(ms[0])), t.text(ms[0]));
        await t.select(AVE); const urg = await hudBtn(t, ".h3-sit-urg", "Situational tab"); await soon(t, "Aveline's Situational tab shows the Reaction", () => t.$("#twod12-hud .h3-side").dataset.rtab === "sit" && /Shield of Faith/.test(t.text("#twod12-hud .h3-sit-urg")), () => t.text(urg));
        const said = plain(String(liveRx()[0]?.rows.find(r => r.itemName === "Shield of Faith")?.trigger ?? "").replace(/<[^>]+>/g, "")).trim(); t.check("without the sentence of its Trigger", said.length > 10 && !t.text("#twod12-hud .h3-sit-urg").includes(said.slice(0, 25)), { said, shown: t.text("#twod12-hud .h3-sit-urg") });
      } },
      { claim: "n998-next-compact#4", after: "n998-next-compact#4", text: "on the screen that window is as tall as its lines, on the screen, no text cut", async run(t) {
        const st = t.need(t.$("#twod12-stack .st-moment")?.closest("#twod12-stack"), "the Reactions window, still open");
        for (const look of LOOKS) { await t.look(look); await t.sleep(200); const h = t.box(st).height, sum = [...t.$$(".st-head", st), ...t.$$(".st-row", st)].reduce((a, e) => a + t.box(e).height, 0); t.check(`${look}: as tall as its lines`, sum > 30 && h <= sum + 14, { window: h, lines: sum }); t.check(`${look}: on the screen`, t.inView(st), round(t.box(st))); t.equal(`${look}: no text cut`, t.cutText(st), []); }
      } },
      { claim: "n998-next-compact#5", after: "n998-next-compact#4", text: "the Reactions window moves with a drag by its title and stays there; its Cancel then works: the hit lands", async run(t) {
        const st = t.need(t.$("#twod12-stack .st-moment")?.closest("#twod12-stack"), "the Reactions window, still open"), ttl = t.need(t.$(".st-ttl", st), "its title"), a = t.box(st), b = t.box(ttl), to = { x: b.x - 200, y: b.y - 150 }; t.need(a.left > 210 && a.top > 160, `room to drag it (it is at ${Math.round(a.left)}, ${Math.round(a.top)})`);
        const ev = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: 1, button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1, clientX: x, clientY: y }));
        ev(ttl, "pointerdown", b.x, b.y); for (let i = 1; i <= 3; i++) { ev(document.body, "pointermove", b.x - (200 * i) / 3, b.y - 50 * i); await t.frames(1); } const mid = t.box(st); ev(document.body, "pointerup", to.x, to.y); await t.sleep(300); ev(document.body, "pointermove", 5, 5); await t.frames(2); const end = t.box(st);
        t.check("it went 200 left and 150 up", Math.abs(mid.left - a.left + 200) <= 3 && Math.abs(mid.top - a.top + 150) <= 3, { from: round(a), to: round(mid) }); t.check("and stays there", Math.abs(end.left - mid.left) <= 2 && Math.abs(end.top - mid.top) <= 2, round(end)); t.check("on the screen", t.inView(st), round(end)); t.check("as tall as before: its box ends with its lines", a.height > 30 && Math.abs(end.height - a.height) <= 2, { before: a.height, after: end.height });
        const id = t.$(".st-moment", st).dataset.stId, lost = () => [DUR, SYL].map(n => t.who(n).actor.system.totalDamage), was = lost(); await t.click(t.need(t.$$(".st-head button", st).find(x => t.text(x) === "Cancel"), "Cancel in its title bar"));
        await soon(t, "Cancel works: that block is gone", () => !t.$(`#twod12-stack .st-moment[data-st-id="${id}"]:not(.ended)`), () => t.text("#twod12-stack"), 5000); await soon(t, "and the hit lands on both", () => lost().every((n, i) => n === was[i] + 12), lost, 5000);
      } },
      { claim: "n998-next-compact#1", kind: "look", text: "Classic, in a fight: the Down window, the panel \"When is it offered?\", the order over the HUD with its AP numbers and Next, the Order tab, the Combat tab", question: "No visual Classic: a janela Down, o painel \"When is it offered?\", a ordem dos turnos sobre a HUD e a aba Combat combinam entre si e são fáceis de ler?", async run(t) {
        await t.look("classic"); await sidebar(t, "combat"); await t.setAP(ORC, 2); await t.setAP(OGRE, 0); const syl = t.who(SYL); await t.health(syl, { vigor: syl.actor.system.pool - 1 }); await downOpen(t, SYL);
        const w = t.windowOf("pw-down"); w.setPosition({ left: Math.max(470, Math.round(innerWidth / 2) - 255), top: 80 }); await t.select(DUR); await pane(t, "init"); await openOffer(t); await t.sleep(200); t.check("all of it is up", t.windowOf("pw-down") && t.$(".twod12-ac") && t.$("#twod12-hud .h3-glance") && t.$("#combat .twod12-ctw .it-head"));
      } }
    ]
  },

  "n956-token-size": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab");
      for (const [n, c, r, name] of [[RAG, 11, 8, "Ragde"], [TIR, 11, 10, "Tirza"], [DURN, 7, 7, "Durnik"], [OGRE, 8, 8, "Ogre"]]) await t.spawn(n, { col: c, row: r, name });
      await t.who("Ogre").doc.update({ "ring.enabled": false, "texture.scaleX": 2, "texture.scaleY": 2 });
      await t.combat(null, { order: ["Ragde", "Ogre", "Tirza", "Durnik"] }); await dismiss(t); await t.select("Ragde"); await t.target("Ogre"); await t.sleep(600);
    },
    parts: [
      { claim: "n956-token-size#1", text: "in the Order tab, the portrait and the target's card each picture is drawn at its token's size: 1.5 times its frame with a ring, 2 for the ogre", async run(t) {
        for (const n of ["Ragde", "Tirza", "Durnik"]) { const r = t.who(n).doc.ring; t.check(`${n}'s token has a Dynamic Ring, its subject at scale 1`, r?.enabled && r.subject?.texture && r.subject.scale === 1, r); }
        await pane(t, "init"); for (const [n, k] of [["Ragde", 1.5], ["Tirza", 1.5], ["Durnik", 1.5], ["Ogre", 2]]) t.equal(`${n} in the Order tab`, [...new Set(picSizes(t, n, "#twod12-hud .h3-p-init"))], [k]);
        t.equal("Ragde's portrait", [...new Set(picSizes(t, "Ragde", "#twod12-hud .hb-por"))], [1.5]); t.equal("the ogre in the target's card", [...new Set(picSizes(t, "Ogre", "#twod12-hud .tg-card"))], [2]);
      } },
      { claim: "n956-token-size#1", text: "on the screen each picture has that size, fades in a circle a little past its frame, and nothing cuts it square", async run(t) {
        const seen = async (label, q) => { const l = t.$$(q).filter(e => t.visible(e)); t.check(`${label}: there are pictures`, l.length > 0); for (const e of l) { const k = Number(e.style.getPropertyValue("--tk")), m = matrix(t.css(e, "transform")), f = t.box(e.closest(".tkf") ?? e.parentElement), b = t.box(e), who = `${label}, ${e.src.split("/").at(-1).split("#")[0]}`;
          t.check(`${who}: drawn ${k} times its box`, m && Math.abs(m[0] - k) < 0.02, t.css(e, "transform")); t.check(`${who}: bigger than its frame, round it`, b.width > f.width && b.width <= f.width * k + 6 && Math.abs(b.x - f.x) <= 2 && Math.abs(b.y - f.y) <= 2, { picture: round(b), frame: round(f) }); t.check(`${who}: it fades in a circle`, /radial-gradient/.test(t.css(e, "maskImage") || t.css(e, "webkitMaskImage")), t.css(e, "maskImage"));
          const cut = []; for (let p = e.parentElement; p && !p.matches(".it-row, .hb-bar-wrap, .tg-card, .it-list"); p = p.parentElement) if (/hidden|clip|auto|scroll/.test(t.css(p, "overflowX")) && t.box(p).width < f.width * 1.25) cut.push(p.className); t.equal(`${who}: nothing cuts it`, cut, []); } };
        await pane(t, "init"); await seen("the Order tab", "#twod12-hud .h3-p-init .it-por img.tkp"); await seen("the portrait", "#twod12-hud .hb-por img.tkp"); await pane(t, "tgt"); await seen("the target", "#twod12-hud .tg-card img.tkp");
      } },
      { claim: "n956-token-size#2", text: "Ragde's Subject Scale at 1.3: his pictures in the HUD grow by it, the others' stay", async run(t) {
        await t.select("Ragde"); await pane(t, "init"); const rag = t.who("Ragde"); t.shared.width = t.box("#twod12-hud .hb-por img.tkp").width;
        await rag.doc.update({ "ring.subject.scale": 1.3 }); await soon(t, "his portrait asks for 1.95", () => picSizes(t, "Ragde", "#twod12-hud .hb-por").join() === "1.95", () => picSizes(t, "Ragde", "#twod12-hud .hb-por"));
        t.equal("so do the Order tab and the order over the HUD", [...new Set([...picSizes(t, "Ragde", "#twod12-hud .h3-p-init"), ...picSizes(t, "Ragde", "#twod12-hud .h3-glance")])], [1.95]); t.equal("the others stay", ["Tirza", "Durnik", "Ogre"].map(n => picSizes(t, n, "#twod12-hud .h3-p-init")[0]), [1.5, 1.5, 2]);
        await soon(t, "the token on the map has it too, once Foundry has grown it", () => Math.abs(rag.token.document.ring.subject.scale - 1.3) < 0.001, () => rag.token.document.ring.subject.scale);
      } },
      { claim: "n956-token-size#2", after: "n956-token-size#2", text: "on the screen his portrait is 1.3 times as wide as it was", async run(t) {
        const now = t.box("#twod12-hud .hb-por img.tkp").width; t.check("it has a size", now > 10 && t.shared.width > 10, [t.shared.width, now]); t.near("times as wide", now / t.shared.width, 1.3, 0.03);
      } },
      { claim: "n956-token-size#3", text: "the strip, a roll window with several targets and the chat card have the same sizes", timeout: 45000, async run(t) {
        const rag = t.who("Ragde"); await rag.doc.update({ "ring.subject.scale": 1.3 }); await t.setting("turnOrder", "strip"); await t.until(() => t.$("#twod12-carousel .tp"), { what: "the strip" }); await t.sleep(300);
        t.equal("the strip", ["Ragde", "Tirza", "Durnik", "Ogre"].map(n => [...new Set(picSizes(t, n, "#twod12-carousel"))]), [[1.95], [1.5], [1.5], [2]]);
        await t.turnOf("Ragde"); await dismiss(t); await t.target("Ogre"); await t.openChat(); const card = await t.use("Ragde", "Basic Attack", { tier: 1 }); await t.until(() => card.msg && t.cardEl(card.msg), { what: "the attack's card in the chat" }); t.equal("Ragde on the chat card", [...new Set(picSizes(t, "Ragde", t.cardEl(card.msg)))], [1.95]);
        await dismiss(t); await t.turnOf("Ogre"); await dismiss(t); await t.select("Ogre"); await t.target("Ragde", "Tirza"); await t.use("Ogre", "Great Sweep"); const w = await t.window("rolldlg"); t.equal("the roll window's targets", ["Ragde", "Tirza"].map(n => [...new Set(picSizes(t, n, w.element))]), [[1.95], [1.5]]); await t.closeWindow(w); await sidebar(t, null);
      } },
      { claim: "n956-token-size#3", text: "with the pictures at that size every name, AP and Initiative number is whole, in front and readable, in the strip and in the Order tab, in both looks", async run(t) {
        await t.who("Ragde").doc.update({ "ring.subject.scale": 1.3 }); const n = t.$$("#notifications > *").filter(e => t.visible(e)); if (n.length) { t.note(`Foundry's own notices were up, over the strip's place: ${n.map(t.text).join(" / ").slice(0, 90)}`); ui.notifications?.clear?.(); await t.sleep(400); }
        for (const look of LOOKS) {
          await t.look(look); await t.setting("turnOrder", "strip"); await t.select("Ragde"); await t.until(() => t.$("#twod12-carousel .tp"), { what: "the strip" }); await t.sleep(300);
          for (const p of t.$$("#twod12-carousel .tp")) { const nm = t.need(t.$(".tp-name", p), "a name in the strip"), who = `${look}, the strip, ${t.text(nm)}`; for (const [w, e] of [["the name", nm], ["the Initiative", t.$(".tp-seal", p)], ["the AP", t.$(".hm-ap", p)]]) { t.need(e, `${w} of ${who}`); t.check(`${who}: ${w} is in its plate, whole, in front`, t.inside(e, p, 6) && !t.cutText(e).length && !t.covered(e), () => ({ over: coverOf(t, e), cut: t.cutText(e), inside: t.inside(e, p, 6), box: round(t.box(e)), plate: round(t.box(p)) })); if (w !== "the AP") t.readable(`${who}: ${w}`, e); } }
          await t.setting("turnOrder", "tab"); await pane(t, "init"); await t.sleep(300);
          for (const p of t.$$("#twod12-hud .h3-p-init .it-row")) { p.scrollIntoView({ block: "nearest" }); await t.frames(1); const nm = t.$(".it-name", p), who = `${look}, the Order tab, ${t.text(nm)}`; for (const [w, e] of [["the name", nm], ["the Initiative", t.$(".tp-seal", p)]]) { t.need(e, `${w} of ${who}`); t.check(`${who}: ${w} is whole, in front`, !t.cutText(e).length && !t.covered(e), () => ({ over: coverOf(t, e), cut: t.cutText(e) })); t.readable(`${who}: ${w}`, e); } }
        }
      } },
      { claim: "n956-token-size#4", text: "Tirza's Lay a Hex on herself, then Crooked Step on the ogre, its Save failed: the ogre's token wears a seal, her picture loaded and filling its ring", timeout: 45000, async run(t) {
        await t.look("modern"); const og = t.who("Ogre"), tir = t.who("Tirza"), sub = tir.doc.ring.subject.texture, mine = () => t.tokenDraw(og, { deep: 6 }).filter(d => { const s = d.src || d.obj.src || d.obj.texture?.baseTexture?.resource?.src || ""; return d.kind !== "Graphics" && String(s).includes(sub.split("/").at(-1)); });
        await t.turnOf("Tirza"); await dismiss(t); await t.select("Tirza"); await t.use("Tirza", "Lay a Hex"); if (t.$(".application.rolldlg")) await rollOnly(t, 0); await t.sleep(600); t.equal("before the spell the ogre has no seal of hers", mine().length, 0);
        await t.openChat(); await t.target(og); const at = t.now(); await t.use("Tirza", "Crooked Step"); await rollOnly(t, 0); const b = await t.until(() => saveBtn(t, at, '[data-twod12="saveRoll"]'), { what: "the Save's button on the card", timeout: 6000 }); await t.dice({ d12: [2, 1, 2, 1, 2, 1] }); await t.click(b); await rollOnly(t, 0);   // its window has no Tier to force: the dice are low
        const s = await t.until(() => mine()[0], { soft: true, timeout: 6000 }); t.check("the ogre wears a seal with her picture", s, [...og.actor.effects].map(e => e.name)); if (!s) return;
        await soon(t, "the picture is loaded", () => loaded(mine()[0])); t.check("it is seen", s.visible && !(s.alpha < 0.9), { visible: s.visible, alpha: s.alpha });
        const g = s.obj.parent, R = Math.max(0, ...shapes(t, g).filter(x => x.kind === "circle").map(x => x.r)); t.check("in a ring", R > 8, R); t.near("as big against it as her figure against her own ring", s.obj.width / (2 * R), 1.45, 0.08); await sidebar(t, null);
      } },
      { claim: "n956-token-size#1", kind: "look", text: "each figure fills its frame in the HUD as it fills its ring on the map", question: "Compare a HUD (o retrato e a aba Order) com os tokens no mapa: cada figura parece do mesmo tamanho na moldura e no token?", async run(t) {
        await t.select("Ragde"); await pane(t, "init"); canvas.pan({ x: 1000, y: 1080, scale: 1.1 }); await t.sleep(600);
      } }
    ]
  },

  "n941-order-tabs": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab");
      for (const [n, c, r, name] of [[AVE, 6, 8, "Aveline"], [DUR, 9, 9, "Durgan"], [ORC, 10, 9, "Orc"], [OGRE, 14, 10, "Ogre"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Aveline", "Orc", "Durgan", "Ogre"] }); await dismiss(t); await t.turnOf("Orc"); await dismiss(t); await t.untarget(); await t.select("Aveline"); await pane(t, "init"); await t.sleep(200);
    },
    parts: [
      { claim: "n941-order-tabs#1", text: "a target set, then cleared: Order stays the pane that shows; the target only makes Target available", async run(t) {
        t.equal("Order shows", showing(t), "init"); t.check("no Target tab yet", !t.visible("#twod12-hud .h3-rt-tgt"));
        await t.target("Orc"); await t.sleep(500); t.equal("with a target", showing(t), "init"); t.check("the Target tab is there", t.visible("#twod12-hud .h3-rt-tgt") || t.$("#twod12-hud .h3-side").classList.contains("has-tgt"));
        await pane(t, "tgt"); t.check("a click on it shows the orc", showing(t) === "tgt" && /Orc/.test(t.text("#twod12-hud .h3-p-tgt")), t.text("#twod12-hud .h3-p-tgt")); await pane(t, "init");
        await t.click(await hudBtn(t, '[data-hud="cleartarget"]', "button that clears the target")); await t.sleep(500); t.equal("the target cleared", [showing(t), game.user.targets.size], ["init", 0]);
      } },
      { claim: "n941-order-tabs#2", text: "Durgan selected on the map: Order stays, and the HUD is his", async run(t) {
        await pane(t, "init"); await t.mapClick("Durgan"); await soon(t, "the HUD is Durgan's", () => /Durgan/.test(t.text("#twod12-hud .h3-id")), () => t.text("#twod12-hud .h3-id")); await t.sleep(300); t.equal("Order shows", showing(t), "init");
        await t.target("Orc"); await t.select("Aveline"); await t.select("Durgan"); await t.sleep(400); t.equal("with a target too", [showing(t), game.user.targets.size], ["init", 1]); await t.untarget();
      } },
      { claim: "n941-order-tabs#3", text: "the orc hits Durgan and a Reaction waits: Situational takes the pane within 500 ms, its Use on", async run(t) {
        await t.select("Durgan"); await t.target("Orc"); await pane(t, "init"); await t.setAP("Durgan", 3); const h = t.hit("Orc", "Durgan", 6, { wait: 100 }); await t.until(() => liveRx().length, { what: "Durgan's Reaction (Stone Blood)", timeout: 5000 }); const at = t.now(); await h;
        const got = await t.until(() => showing(t) === "sit" && t.now(), { soft: true }); t.check("Situational shows in under 500 ms", got && got - at < 500, got ? `${Math.round(got - at)} ms` : showing(t)); const b = await t.until(() => t.$('#twod12-hud .h3-p-sit [data-k="rxUse"]'), { soft: true }); t.check("with a Use that is on", b && !b.disabled, t.text("#twod12-hud .h3-p-sit"));
      } },
      { claim: "n941-order-tabs#4", after: "n941-order-tabs#3", text: "the Reaction answered, by Pass and by Use: Order comes back within 700 ms", async run(t) {
        for (const k of ["rxPass", "rxUse"]) {
          if (!liveRx().length) { await t.sleep(1200); await pane(t, "init"); await t.hit("Orc", "Durgan", 6, { wait: 300 }); }
          await t.until(() => showing(t) === "sit", { what: "the Reaction on the Situational tab", timeout: 5000 });
          await t.click(await hudBtn(t, `.h3-p-sit [data-k="${k}"]`, k === "rxUse" ? "Use" : "Pass")); if (k === "rxUse" && (await t.until(() => t.$(".application.rolldlg"), { soft: true, timeout: 900 }))) await rollOnly(t, 0);
          await t.until(() => !liveRx().length, { what: "no Reaction waiting", timeout: 6000 }); const at = t.now(), got = await t.until(() => showing(t) === "init" && t.now(), { soft: true }); t.check(`after ${k === "rxUse" ? "Use" : "Pass"}: Order is back`, got && got - at < 700, got ? `${Math.round(got - at)} ms` : showing(t));
        }
      } },
      { claim: "n941-order-tabs#5", text: "no token selected: a card for each PC, the Order pane at their right, all on the HUD", async run(t) {
        // the party cards are the players' characters, and an empty world has no player: here the two count as owned (in this window only, nothing is written)
        for (const h of ["Aveline", "Durgan"].map(n => t.who(n).world)) if (!h.hasPlayerOwner) { Object.defineProperty(h, "hasPlayerOwner", { value: true, configurable: true }); t.onCleanup(() => { delete h.hasPlayerOwner; }); }
        await dismiss(t); await t.untarget(); await t.release(); await t.sleep(500); const strip = await hudBtn(t, ".hb-strip", "party cards"), kids = [...strip.children], side = t.need(t.$(".h3-side", strip) ?? kids.find(e => t.$(".h3-p-init", e)), "the Order pane beside them"), cards = kids.filter(e => /Aveline|Durgan/.test(t.text(e)) && e !== side && !e.contains(side));
        t.equal("a card for each of the two PCs", cards.map(e => (/Aveline/.test(t.text(e)) ? "Aveline" : "Durgan")), ["Aveline", "Durgan"]); t.need(cards.length, "a card to measure"); t.equal("the Order pane has the four", t.$$(".it-row", side).length, 4);
        const last = t.box(cards.at(-1)), p = t.box(side); t.check("the pane is at their right", p.left >= last.right - 1 && Math.abs(p.top - last.top) < 40 && p.width > 100, { card: round(last), pane: round(p) }); t.check("all of it on the screen", t.inView(side) && t.inView(cards[0]), round(p));
      } },
      { claim: "n941-order-tabs#6", text: "Show the Action HUD off: the HUD goes and the strip shows at the top, in the middle", async run(t) {
        t.check("no strip before", !t.visible("#twod12-carousel")); await t.setting("hudShow", false); await t.sleep(600); t.check("the HUD is gone", !t.hudEl() || !t.visible("#twod12-hud")); const c = await t.until(() => t.$("#twod12-carousel"), { what: "the strip" });
        t.equal("the strip has the four", t.$$(".tp", c).length, 4); const b = t.box(c); t.check("at the top of the screen", t.visible(c) && b.top >= 0 && b.top < 130, round(b)); t.check("in the middle", Math.abs(b.x - innerWidth / 2) < innerWidth * 0.15, round(b));
        await t.setting("hudShow", true); await soon(t, "on again: the HUD is back", () => t.hudEl());
      } }
    ]
  },

  "n1014-fight-2-signs": {
    async setup(t) {
      await sidebar(t, null); await t.setting("turnOrder", "tab");
      for (const [n, c, r, name] of [[DUR, 9, 9, "Durgan"], [ORC, 12, 9, "Orc A"], [ORC, 12, 11, "Orc B"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Durgan", "Orc A", "Orc B"] }); await dismiss(t); await t.turnOf("Durgan"); await t.setAP("Orc B", 2); await t.select("Durgan"); await t.sleep(400);
    },
    parts: [
      { claim: "n1014-fight-2-signs#1", text: "each picture's AP number stands upright in the middle of a diamond (a round gem in Classic) with the look of a lit AP pip", async run(t) {
        const nums = () => t.$$("#twod12-hud .gl-r2 .gl-ap"); t.equal("the numbers are the creatures' AP", nums().map(t.text), ["4", "2"]);
        for (const look of LOOKS) {
          await t.look(look); await t.sleep(200); const pip = t.need(t.$("#twod12-hud .hm-ap i.on"), "a lit AP pip"), prop = look === "classic" ? "backgroundImage" : "backgroundColor";
          for (const e of nums()) {
            const w = `${look}, the ${t.text(e)}`, m = matrix(t.css(e, "transform", "::before")), own = matrix(t.css(e, "transform")); t.check(`${w}: upright`, !own || Math.abs(own[1]) < 0.01, t.css(e, "transform")); t.check(`${w}: on a ${look === "classic" ? "gem" : "diamond"}`, look === "classic" ? (!m || Math.abs(m[1]) < 0.01) && /url/.test(t.css(e, prop, "::before")) : m && Math.abs(Math.abs(m[1]) - 0.707) < 0.01, [t.css(e, "transform", "::before"), t.css(e, prop, "::before")]);
            t.check(`${w}: the pip's look`, t.css(pip, prop) && t.css(e, prop, "::before") === t.css(pip, prop), [t.css(e, prop, "::before"), t.css(pip, prop)]);
            let c = null; try { const r = document.createRange(); r.selectNodeContents(e); c = r.getBoundingClientRect(); } catch (x) { /* no Range */ } const b = t.box(e); t.check(`${w}: in the middle of it`, c && c.width > 2 && Math.abs(c.left + c.width / 2 - b.x) <= 1.5 && Math.abs(c.top + c.height / 2 - b.y) <= 2, c ? { number: [c.left + c.width / 2, c.top + c.height / 2], sign: [b.x, b.y] } : "not measured");
          }
        }
      } },
      { claim: "n1014-fight-2-signs#2", text: "Orc A Demoralized, then targeted again: a small round Demoralize sign, struck through, stands at the top of its token", timeout: 45000, async run(t) {
        await t.look("modern"); const A = t.who("Orc A"), sign = () => t.tokenDraw(A, { deep: 1 }).find(d => d.name === "twod12-demoralized"); await t.target(A); await t.sleep(300); t.check("before it: no sign", !sign());
        await t.use("Durgan", "Demoralize"); const ask = await t.window("pickwin", { soft: true, timeout: 1500 }); if (ask) { await t.click(t.need(t.$(".pa-opt, [data-k]", ask.element), "a way to Demoralize")); const yes = t.$(".application.pickwin [data-confirm]"); if (yes) await t.click(yes); }
        const msg = await t.roll({ tier: 3 }); t.check("it is used on that orc", msg?.getFlag("twod12", "cc")?.rows?.some(r => /Orc A/.test(r.name)), msg?.getFlag("twod12", "cc")?.rows ?? "no card"); await t.sleep(500); await dismiss(t); await t.select("Durgan");
        await t.untarget(); t.check("not targeted: no sign", !sign()); A.token.setTarget(true, { releaseOthers: true }); await t.sleep(300); const g = t.need(await t.until(sign, { soft: true }), "the sign on the orc's token (twod12-demoralized)").obj;
        const terror = () => t.drawn(g, { deep: 2 }).find(d => /terror\.svg/.test([d.src, d.obj.src, d.obj.texture?.baseTexture?.resource?.svg, ...(d.obj.texture?.textureCacheIds ?? [])].join(" "))), pic = terror(), sh = shapes(t, g), disc = sh.find(x => x.kind === "circle" && x.fill > 0.5), bar = sh.find(x => x.kind === "line" && x.width >= 1.5), on = placeOf(g.parent), half = (A.doc.width * 100) / 2, top = { x: A.center.x, y: A.doc.y };
        t.check("round: a disc, with a picture of Demoralize in it", disc && pic && pic.obj.width < 2 * disc.r, { picture: pic?.obj.width ?? t.drawn(g, { deep: 2 }).map(d => `${d.kind} ${d.obj.texture?.textureCacheIds ?? ""}`), r: disc?.r }); await soon(t, "its picture is loaded", () => loaded(terror()));
        t.check("small: under half a square", disc && disc.r * 2 < 50 && disc.r > 8, disc?.r); t.check("struck through: a bar across its middle", bar && (bar.pts[0] - disc.x) * (bar.pts.at(-2) - disc.x) < 0 && Math.abs((bar.pts[1] + bar.pts.at(-1)) / 2 - disc.y) < 2, bar?.pts);
        t.check("at the top of the token, in its middle", disc && Math.abs(disc.x - on.x - half) < 3 && Math.abs(disc.y - on.y) < 20, { sign: [disc?.x, disc?.y], token: on });
        await t.reveal(top); const q = t.toScreen(top); t.check("it can be seen: visible, on the screen", g.visible !== false && !(g.worldAlpha < 0.99) && q.x > 0 && q.y > 0 && q.x < innerWidth && q.y < innerHeight, q);
        const kids = A.token.children, later = kids.slice(kids.indexOf(g) + 1).filter(c => c.visible !== false && c.renderable !== false && shapes(t, c).some(x => x.fill > 0.5 && (x.kind === "circle" ? far(x, disc) < x.r : x.kind === "rect" && disc.x > x.x && disc.x < x.x + x.w && disc.y > x.y && disc.y < x.y + x.h))); t.equal("nothing drawn on the token later covers it", later.map(c => c.name ?? c.constructor.name), []);
      } },
      { claim: "n1014-fight-2-signs#3", after: "n1014-fight-2-signs#2", text: "the other orc targeted instead: no sign on either", async run(t) {
        t.who("Orc B").token.setTarget(true, { releaseOthers: true }); await t.sleep(200); t.equal("only Orc B is the target", [...game.user.targets].map(k => k.name), ["Orc B"]);
        t.equal("tokens with a sign", canvas.tokens.placeables.filter(k => t.drawn(k, { deep: 1 }).some(d => d.name === "twod12-demoralized")).map(k => k.name), []);
      } }
    ]
  },

  "n1020-down-window": {
    async setup(t) {
      await sidebar(t, "chat"); for (const [n, c, r, name] of [[DUR, 9, 9, "Durgan"], [AVE, 7, 11, "Aveline"], [ORC, 10, 9, "Orc"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Orc", "Durgan", "Aveline"] }); await dismiss(t); for (const n of ["Durgan", "Aveline"]) { const h = t.who(n); await t.health(h, { vigor: h.actor.system.pool - 1 }); } await t.sleep(300);
    },
    parts: [
      { claim: "n1020-down-window#1", text: "3 damage: the Down window comes after the Dying Table's dice, with the Table's result on its first line, two columns and an answer for each", timeout: 45000, async run(t) {
        t.onCleanup(() => answerDown(t, "fight")); const dur = t.who("Durgan"), at = t.now(), dsn = t.hooks(["diceSoNiceRollComplete"], a => a[0]); await t.damage(dur, { vigor: 3, from: "Orc", wait: 50 });
        const table = await t.until(() => t.messages(at).find(m => /Dying Table/.test(m.content)), { what: "the Dying Table's card", timeout: 8000 }), w = await t.window("pw-down", { timeout: 20000 }), came = t.now(); t.shared.down = true;
        if (game.dice3d) t.check("after Dice So Nice's dice have stopped, within 1 s", dsn.some(h => h.args === table.id && came >= h.at - 5 && came - h.at < 1000), { came: Math.round(came - at), dice: dsn.map(h => [h.args === table.id, Math.round(h.at - at)]) }); else t.note("no Dice So Nice here: the wait for its dice is proved by the code's test alone");
        const said = /:\s*([^:<]+?)\s*(?:<|$)/.exec(String(table.content).split(/Durgan/).slice(1).join("Durgan"))?.[1], first = t.text(t.$(".kf-body", w.element)); t.check("its first line is the Table's result", /^You rolled -?\d+ on the Dying Table: [A-Z]/.test(first), first); const band = /Dying Table: ([^.]+)\./.exec(first)?.[1]; t.check("the same as the chat's card", band && t.text(t.cardEl(table) ?? { textContent: table.content }).includes(band), { band, said, card: String(table.content).replace(/<[^>]+>/g, " ").slice(0, 200) });
        t.equal("two columns", t.$$(".kf-r.h span", w.element).map(t.text).filter(Boolean), ["Fighting", "Unconscious"]); t.equal("an answer for each", t.$$(".kf-foot button", w.element).map(t.text), ["Keep fighting", "Collapse"]);
      } },
      { claim: "n1020-down-window#1", text: "with the system's roll animation on, no dice are still shown when the window is there", timeout: 45000, async run(t) {
        await answerDown(t, "fight"); t.onCleanup(() => answerDown(t, "fight")); await t.setting("rollAnim", true); await sidebar(t, "chat"); const ave = t.who("Aveline"), at = t.now(), dice = () => t.$$(".twod12-rollanim-layer .ra-anchor:not(.fade-out)").length; await t.damage(ave, { vigor: 3, from: "Orc", wait: 50 });
        let last = null; while (!t.windowOf("pw-down") && t.now() - at < 25000) { if (dice()) last = t.now(); await t.frames(1); } const came = t.now(), still = dice(), w = await t.window("pw-down", { timeout: 1000 });
        t.check("no dice are shown as it opens", !still && (last === null || came >= last), { window: Math.round(came - at), "last frame of the dice": last && Math.round(last - at), still }); await t.sleep(600); t.equal("nor a moment later", dice(), 0); if (last === null) t.note("the Dying Table's roll has no animation of the system's own"); t.check("it is Aveline's", /Aveline/.test(t.text(w.element)), t.text(w.element)); await t.setting("rollAnim", false); await answerDown(t, "fight");
      } },
      { claim: "n1020-down-window#1", fresh: true, text: "on the screen: each answer under its own column, the Table's line on top, nothing cut, the words readable, in both looks", async run(t) {
        await downOpen(t); const w = await t.window("pw-down", { timeout: 9000 }), el = w.element;
        for (const look of LOOKS) {
          await t.look(look); await t.sleep(200); const [c1, c2] = t.$$(".kf-r.h span", el).filter(e => t.text(e)).map(e => t.box(e)), [b1, b2] = t.$$(".kf-foot button", el).map(e => t.box(e)), q = t.box(t.$(".kf-q", el));
          t.check(`${look}: the columns stand side by side`, Math.abs(c1.top - c2.top) < 2 && c2.left > c1.left + 60, [round(c1), round(c2)]); t.check(`${look}: each answer is under its own`, b1.width > 40 && b1.left >= c1.left - 5 && b1.right <= c2.left + 5 && b2.left >= c2.left - 5 && Math.abs(b1.top - b2.top) < 3 && b1.top > c1.bottom, { columns: [round(c1), round(c2)], answers: [round(b1), round(b2)] });
          t.check(`${look}: the Table's line is over them`, q.height > 5 && q.bottom <= c1.top + 1, { line: round(q), column: round(c1) }); t.check(`${look}: the window is whole on the screen`, t.inView(el), round(t.box(el))); t.equal(`${look}: no text cut`, t.cutText(el), []);
          for (const e of [t.$(".kf-q", el), ...t.$$(".kf-r.h span", el).filter(x => t.text(x)), ...t.$$(".kf-foot button", el), t.$(".kf-l1 h1", el)]) t.readable(`${look}, "${t.text(e).slice(0, 24)}"`, e);
        }
      } },
      { claim: "n1020-down-window#2", fresh: true, text: "Escape, in the window and with the focus on the map, leaves it open; its title bar shows no ×", async run(t) {
        await downOpen(t); const w = await t.window("pw-down", { timeout: 9000 }), el = w.element, x = t.need(t.$('.window-header [data-action="close"]', el), "Foundry's close button in its title bar"), here = () => el.isConnected && t.windowOf("pw-down") === w;
        t.$('[data-k="fight"]', el).focus(); await t.key("Escape"); await t.sleep(300); t.check("Escape in the window: it stays", here()); document.activeElement?.blur?.(); await escape(t); await t.sleep(400); t.check("Escape with the focus on the map: it stays", here()); t.check("nothing was answered", !t.who("Durgan").actor.getFlag("twod12", "downChoice"));
        await t.closeWindow(w); await t.sleep(200); t.check("asked to close, it stays", here()); t.equal("no × is shown", t.css(x, "display"), "none");
      } },
      { claim: "n1020-down-window#3", fresh: true, text: "Keep fighting closes it: Durgan is Dying and Slowed 1, not Unconscious; after a Nonlethal hit Aveline is Desperate and Slowed 1", async run(t) {
        const slowed = h => [...h.actor.effects].filter(e => e.statuses.has("slowed")).map(e => Number(e.getFlag("twod12", "value"))), dur = t.who("Durgan"), ave = t.who("Aveline"); await downOpen(t); const w = await t.window("pw-down", { timeout: 9000 });
        await t.click(t.need(t.$('[data-k="fight"]', w.element), "Keep fighting")); await soon(t, "it closes", () => !t.windowOf("pw-down")); await t.sleep(400); const st = dur.actor.statuses;
        t.check("Dying, not Unconscious", st.has("dying") && !st.has("unconscious") && !st.has("desperate"), [...st]); t.equal("Slowed 1", slowed(dur), [1]); t.equal("his choice", dur.actor.getFlag("twod12", "downChoice"), "fighting");
        await t.damage(ave, { vigor: 3, nonlethal: true, from: "Orc", wait: 50 }); const w2 = await t.window("pw-down", { timeout: 9000 }); t.equal("a Nonlethal hit: its columns", t.$$(".kf-r.h span", w2.element).map(t.text).filter(Boolean), ["Desperate", "Unconscious"]); await t.click(t.$$(".kf-foot button", w2.element)[0]); await t.until(() => !t.windowOf("pw-down"), { what: "her window closed" }); await t.sleep(400);
        t.check("she is Desperate, not Dying", ave.actor.statuses.has("desperate") && !ave.actor.statuses.has("dying"), [...ave.actor.statuses]); t.equal("and Slowed 1", slowed(ave), [1]);
      } }
    ]
  },

  "n1023-one-window-look": {
    async setup(t) {
      await sidebar(t, "chat"); await t.spawn(KAE, { col: 5, row: 9, name: "Kaela" }); for (const [i, c, r] of [[1, 8, 9], [2, 9, 9], [3, 8, 5], [4, 9, 12]]) await t.spawn(GOB, { col: c, row: r, name: `Goblin Sneak ${i}` });
      await t.combat(null, { order: ["Kaela", "Goblin Sneak 1", "Goblin Sneak 2", "Goblin Sneak 3", "Goblin Sneak 4"] }); await dismiss(t); await t.turnOf("Kaela"); for (const n of [1, 2]) { const h = t.who(`Goblin Sneak ${n}`); await t.health(h, { vigor: h.actor.system.pool - 1 }); } await t.sleep(300);
    },
    parts: [
      { claim: "n1023-one-window-look#1", text: "Blood Bloom puts two goblins Down: one Reactions window names both and asks each other goblin once, by its number; an arrow from Kaela reaches each fallen one", timeout: 60000, async run(t) {
        const gob = [1, 2, 3, 4].map(n => t.who(`Goblin Sneak ${n}`)), kae = t.who("Kaela"), spot = { x: 900, y: 960 }; canvas.pan({ x: 1000, y: 1000, scale: 0.8 }); await t.select("Kaela"); await t.use("Kaela", "Blood Bloom");
        await t.click(await t.until(() => t.$('.rolldlg [data-act="place"]'), { what: "the roll window's Place", timeout: 5000 })); await t.until(() => t.$(".twod12-areabar"), { what: "the Area's bar" }); await t.mapMove(spot); await t.mapClick(spot); await t.until(() => !t.$(".twod12-areabar"), { what: "the Area placed", timeout: 5000 }); await t.sleep(300);
        const at = t.now(), btn = q => saveBtn(t, at, q); await t.click(t.need(t.$('.rolldlg [data-act="roll"]'), "Roll")); await t.dice({ d12: [2, 1, 2, 1, 2, 1, 2, 1], each: 3 });
        await t.click(await t.until(() => btn('[data-twod12="saveRollAll"]'), { what: "Roll all on the card", timeout: 6000 })); await t.until(() => { const c = t.messages(at).map(m => m.getFlag("twod12", "saveCard")).find(x => x?.rows?.length); return c?.rows.every(r => r.result); }, { what: "both Saves on the card", timeout: 8000 }); await t.sleep(200); await t.click(await t.until(() => btn('[data-twod12="ccSaveDamage"]'), { what: "Damage on the card", timeout: 8000 })); await t.dice(null);
        await t.until(() => liveRx().length && t.$("#twod12-stack .st-row"), { what: "the Reactions window", timeout: 8000 }); await t.until(() => / and /.test(t.text("#twod12-stack .st-ev")) && liveRx().length === 1, { soft: true, timeout: 6000 }); await t.sleep(500); t.equal("Down", gob.map(g => !!g.actor.system.atZero), [true, true, false, false]);
        t.equal("one Reactions window", [liveRx().length, t.$$("#twod12-stack .st-moment").length], [1, 1]); t.equal("its head names both", t.text("#twod12-stack .st-ev"), "Goblin Sneak 1 and Goblin Sneak 2 go Down");
        const rows = t.$$("#twod12-stack .st-row").filter(r => /Goblin Shriek/.test(t.text(r))); t.equal("each other goblin is asked once, by its number", rows.map(r => /Goblin Sneak (\d)/.exec(t.text(r).replace(/Goblin Sneak [12]\b/g, ""))?.[1]).sort(), ["3", "4"]);
        const st = t.$("#twod12-stack"); t.check("it is whole on the screen", t.inView(st), round(t.box(st))); const M = await t.system("rxoverlay"), box = t.need(rxBox(), "the Reactions' marks on the map"); t.check("the marks are on the map, over the tokens", box.worldVisible !== false && box.zIndex > topLayer(), { visible: box.worldVisible, z: box.zIndex, layers: topLayer(), overlay: !!M });
        const arrows = shapes(t, box).filter(x => x.kind === "line" && !x.fill && x.width >= 4 && x.width < 6 && far({ x: x.pts[0], y: x.pts[1] }, kae.center) < 80), tips = arrows.map(a => ({ x: a.pts.at(-2), y: a.pts.at(-1) })), hits = tips.map(p => gob.map((g, i) => [far(p, g.center), i + 1]).sort((a, b) => a[0] - b[0])[0]);
        t.equal("an arrow from Kaela to each fallen goblin, and to no other", hits.map(h => h[1]).sort(), [1, 2]); t.check("each tip is at its own goblin's edge", hits.length === 2 && hits.every(h => h[0] < 75), hits); t.shared.tips = tips;
      } },
      { claim: "n1023-one-window-look#1", after: "n1023-one-window-look#1", text: "the two arrows can be told apart: their tips are half a square apart or more, on the screen, and nothing covers them", async run(t) {
        const [a, b] = t.need(t.shared.tips?.length === 2 && t.shared.tips, "the two arrows' tips"); t.check("half a square apart or more", far(a, b) >= 50, far(a, b)); await t.reveal(a, b); await t.sleep(200); const p = t.toScreen(a), q = t.toScreen(b); t.check("20 px or more on the screen", far(p, q) >= 20, far(p, q));
        for (const [n, x] of [["first", p], ["second", q]]) { const e = t.at(x.x, x.y); t.check(`the ${n} tip is on a free part of the map`, e && (e.id === "board" || e === canvas.app.view), e?.id || e?.className); }
      } },
      { claim: "n1023-one-window-look#2", after: "n1023-one-window-look#1", text: "the mouse on each row: the goblin with its number has a wider, full ring, the other one's fades; off it, both as before", async run(t) {
        const asked = [3, 4].map(n => t.who(`Goblin Sneak ${n}`)), ring = h => { const b = rxBox(), r = b && shapes(t, b).filter(x => x.kind === "circle" && !x.fill && far(x, h.center) < 3 && Math.abs(x.r - h.token.w * 0.62) < 0.6).at(-1); return r ? { wide: r.width, strong: Math.round(r.alpha * 100) / 100 } : null; }, rest = asked.map(ring);
        t.check("before it both have the same ring", rest.every(Boolean) && JSON.stringify(rest[0]) === JSON.stringify(rest[1]), rest); t.need(rest.every(Boolean), "a ring round each goblin asked");
        const rows = () => t.$$("#twod12-stack .st-row").filter(r => /Goblin Shriek/.test(t.text(r))); t.equal("two rows", rows().length, 2);
        for (let i = 0; i < 2; i++) { const r = rows()[i], me = asked.find(h => t.text(r).includes(h.name)), other = asked.find(h => h !== me); t.need(me, "the goblin the row names"); await t.hover(r); await t.sleep(120); const on = ring(me), off = ring(other); t.check(`the row of ${me.name}: its ring is wider and full`, on && on.strong === 1 && on.wide > rest[0].wide, { on, before: rest[0] }); t.check(`${other.name}'s fades`, off && off.strong < 0.5, off); await t.unhover(); await t.sleep(120); t.equal(`the mouse gone from ${me.name}'s row: as before`, asked.map(ring), rest); }
        await dismiss(t);
      } }
    ]
  },

  "n963-combat-window": {
    async setup(t) { await t.look("classic"); await sidebar(t, "combat"); for (const [n, c, r, name] of [[KAE, 9, 9, "Kaela"], [SYL, 10, 9, "Sylwen"], ["Ash Acolyte", 12, 9, "Acolyte"]]) await t.spawn(n, { col: c, row: r, name }); await t.sleep(300); },
    parts: [
      { claim: "n963-combat-window#1", text: "New Encounter makes one, not begun; with three creatures Momentum 0 to 4, Init 3 and Begin are at the top; Init opens the Initiative window", async run(t) {
        await newFight(t); const h = () => t.$("#combat .twod12-ctw .ct-head"); t.equal("Momentum", [t.text(t.$(".ct-mow", h())), ...t.$$('[data-ct="momentum"]', h()).map(t.text)], ["Momentum", "0", "1", "2", "3", "4"]); t.equal("Init and Begin", [t.text(t.$('[data-tc="init"]', h())), t.text(t.$('[data-tc="begin"]', h()))], ["Init 3", "Begin"]);
        await t.click(t.$$('[data-ct="momentum"]', h())[2]); await soon(t, "a click on 2 sets the Momentum", () => game.settings.get("twod12", "momentum") === 2 && t.$$('[data-ct="momentum"].on', h()).map(t.text).join() === "2", () => game.settings.get("twod12", "momentum"));
        await t.click(t.$('[data-tc="init"]', h())); const w = await t.window("twod12-initiative"); t.check("the Initiative window, with the three", ["Kaela", "Sylwen", "Acolyte"].every(n => t.text(w.element).includes(n)), t.text(w.element)); t.check("it is on the screen", t.inView(w.element), round(t.box(w.element))); await t.closeWindow(w);
      } },
      { claim: "n963-combat-window#1", after: "n963-combat-window#1", text: "on the screen they stand over the list, inside its top, none cut, readable in Classic", async run(t) {
        const root = t.need(t.$("#combat .twod12-ctw"), "the list in the Combat tab"), head = t.$(".ct-head", root), hb = t.box(head), first = t.box(t.$(".ct-c", root)); for (const q of [".it-head", ".ct-prep"]) { const b = t.box(t.need(t.$(q, root), q)); t.check(`${q} is over the first creature`, b.height > 10 && b.bottom <= first.top + 1, { part: round(b), creature: round(first) }); }
        for (const b of t.$$("button", head)) t.check(`${t.text(b) || b.getAttribute("aria-label")} is inside the top`, t.visible(b) && t.inside(b, head), { button: round(t.box(b)), top: round(hb) }); t.equal("no text cut", t.cutText(head), []); for (const q of ['[data-tc="init"]', '[data-tc="begin"]', ".ct-mow", ".ct-mot"]) t.readable(t.text(t.$(q, head)), t.$(q, head));
      } },
      { claim: "n963-combat-window#2", after: "n963-combat-window#1", text: "a right-click on the sidebar's Combat button opens the same list in a window, and nothing of Foundry's shows round it", async run(t) {
        const app = await popOut(t), el = app.element, c = t.$(".window-content", el), list = t.need(t.$(".twod12-ctw", c), "our list in the window"), ids = r => t.$$(".ct-c", r).map(e => e.dataset.combatantId); t.equal("the same creatures", ids(list), ids(t.$("#combat .twod12-ctw"))); t.equal("three of them", ids(list).length, 3); t.equal("the same top", t.text(t.$(".ct-head", list)), t.text("#combat .twod12-ctw .ct-head"));
        for (const [w, host] of [["the window", c], ["the tab", t.$("#combat .twod12-ctw").parentElement]]) { t.check(`${w}: Foundry's parts are still there, hidden`, host.classList.contains("twod12-trk") && host.children.length > 1, host.className); }
      } },
      { claim: "n963-combat-window#2", after: "n963-combat-window#2", text: "on the screen that window has Classic's bronze frame and leather title bar, and our list fills it, with nothing above or below", async run(t) {
        const el = (await popOut(t)).element, c = t.$(".window-content", el); t.check("the bronze frame", /rim-hud/.test(t.css(el, "borderImageSource")), t.css(el, "borderImageSource")); t.check("the leather title bar", /leather/.test(t.css(t.$(".window-header", el), "backgroundImage")), t.css(t.$(".window-header", el), "backgroundImage"));
        for (const [w, host] of [["the window", c], ["the tab", t.$("#combat .twod12-ctw").parentElement]]) { const own = t.$(".twod12-ctw", host); t.equal(`${w}: nothing of Foundry's shows`, [...host.children].filter(e => e !== own && t.visible(e)).map(e => e.className), []); const a = t.box(own), b = t.box(host); t.check(`${w}: the list fills it`, b.height > 100 && Math.abs(a.left - b.left) <= 2 && Math.abs(a.right - b.right) <= 2 && Math.abs(a.top - b.top) <= 2 && a.bottom >= b.bottom - 2, { list: round(a), window: round(b) }); }
      } },
      { claim: "n963-combat-window#3", after: "n963-combat-window#2", text: "dragged by its corner it grows, and the list fills it", async run(t) {
        const app = await popOut(t), el = app.element, c = t.$(".window-content", el), h = app.window?.resize ?? t.$(".window-resize-handle", el), was = t.box(el), body = t.box(t.$(".ct-body", el));
        if (!h) t.check("the window has a corner to drag", false, { window: app.options?.window?.resizable, tab: ui.combat.options?.window?.resizable, class: ui.combat.constructor.DEFAULT_OPTIONS?.window?.resizable, same: ui.combat.constructor === CONFIG.ui.combat, parts: [...el.children].map(e => e.className || e.localName) }); if (!h) return;   // resizable, as the window, the tab and its class have it: which of them Foundry reads
        t.need(was.width > 100, "the window's size"); app.setPosition({ left: 500, top: 70, width: 420, height: 400 }); await t.sleep(300); const a = t.box(el), k = t.box(h), body0 = t.box(t.$(".ct-body", el));
        const ev = (x, type, dx, dy) => x.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: 1, pointerType: "mouse", isPrimary: true, button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1, clientX: k.x + dx, clientY: k.y + dy, screenX: k.x + dx, screenY: k.y + dy }));
        ev(h, "pointerdown", 0, 0); for (let i = 1; i <= 4; i++) { ev(h, "pointermove", 45 * i, 60 * i); await t.sleep(40); } ev(h, "pointerup", 180, 240); await t.sleep(300); if (t.box(el).width < a.width + 50) { t.note("Foundry took no drag of the corner from the pointer events: resized by setPosition"); app.setPosition({ width: 600, height: 640 }); await t.sleep(300); }
        const b = t.box(el), l = t.box(t.$(".twod12-ctw", el)), i = t.box(c); t.check("it is larger both ways", b.width >= a.width + 150 && b.height >= a.height + 150, { before: round(a), after: round(b), first: round(was), body: round(body) }); t.check("the list fills it", Math.abs(l.width - i.width) <= 3 && l.bottom >= i.bottom - 3 && l.top <= i.top + 3, { list: round(l), window: round(i) }); t.check("its rows' part grew with it", t.box(t.$(".ct-body", el)).height >= body0.height + 100, [body0.height, t.box(t.$(".ct-body", el)).height]);
      } },
      { claim: "n963-combat-window#4", after: "n963-combat-window#2", text: "Begin in the window begins the fight; 1 AP less in the window is 1 less in the sidebar's tab too", async run(t) {
        const app = await popOut(t), f = game.combat, id = n => [...f.combatants].find(c => c.name === n).id; await f.updateEmbeddedDocuments("Combatant", [["Kaela", 18], ["Sylwen", 14], ["Acolyte", 9]].map(([n, i]) => ({ _id: id(n), initiative: i }))); await t.sleep(300); const win = () => t.$(".twod12-ctw", app.element), tab = () => t.$("#combat .twod12-ctw");
        await t.click(t.need(t.$('[data-tc="begin"]', win()), "Begin in the window")); await soon(t, "the fight has begun, on both", () => f.started && [win(), tab()].every(r => /Round 1/.test(t.text(t.$(".ct-head", r))) && !t.$(".ct-prep", r)), () => [win(), tab()].map(r => t.text(t.$(".ct-head", r))), 5000); await t.sleep(400); await dismiss(t);
        const row = r => t.need(t.$(`.ct-c[data-combatant-id="${id("Sylwen")}"]`, r), "Sylwen's row"), pips = r => t.$$(".hm-ap i.on", row(r)).length, C = await t.system("combat"), ap = () => C.getAP(f.combatants.get(id("Sylwen"))); await t.click(row(win())); await t.sleep(200); t.check("a click on her row opens its tools in the window alone", t.$(".ct-tools", row(win())) && !t.$(".ct-tools", row(tab()))); const n = ap(); t.equal("the pips, before", [pips(win()), pips(tab())], [n, n]);
        await t.click(t.need(t.$('[data-ct="ap-"]', row(win())), "the button for 1 AP less")); await soon(t, "1 AP less in both", () => ap() === n - 1 && pips(win()) === n - 1 && pips(tab()) === n - 1, () => ({ ap: ap(), window: pips(win()), tab: pips(tab()) })); await t.type(t.need(t.$('input[data-ct="ap"]', row(win())), "the AP field"), "1"); await soon(t, "a number typed there does the same", () => ap() === 1 && pips(win()) === 1 && pips(tab()) === 1, () => ({ ap: ap(), window: pips(win()), tab: pips(tab()) }));
      } },
      { claim: "n963-combat-window#1", kind: "look", text: "Classic, before the fight: the Initiative window with its creature marked on the map, the Combat window and the Combat tab", question: "No visual Classic: a janela Initiative (com a criatura marcada no mapa), a janela Combat e a aba Combat parecem janelas do sistema e são fáceis de ler?", async run(t) {
        await newFight(t); await popOut(t, { left: innerWidth >= 1700 ? Math.max(900, innerWidth - 760) : 40, top: innerWidth >= 1700 ? 70 : Math.max(70, innerHeight - 480), width: 420, height: innerWidth >= 1700 ? 420 : 300 }); await t.click(t.$('#combat .twod12-ctw [data-tc="init"]')); const w = await t.window("twod12-initiative"); w.setPosition({ left: 470, top: 70 }); await t.sleep(300);
        const k = t.who("Kaela"), p = t.toScreen(k.center); canvas.pan({ x: canvas.stage.pivot.x + (p.x - 680) / canvas.stage.scale.x, y: canvas.stage.pivot.y + (p.y - innerHeight * 0.74) / canvas.stage.scale.y }); await t.frames(3); await t.hover(initLine(t, "Kaela")); await t.sleep(300);
      } }
    ]
  },

  "n1032-swap-empty": {
    async setup(t) {
      await sidebar(t, "combat"); await t.setting("turnOrder", "tab"); for (const [n, c, r, name] of [[AVE, 6, 8, "Aveline"], [DUR, 6, 10, "Durgan"], [ORC, 12, 7, "Orc"], [OGRE, 12, 9, "Ogre"], [GOB, 16, 7, "Goblin"], [ORC, 16, 11, "Second Orc"]]) await t.spawn(n, { col: c, row: r, name });
      await t.combat(null, { order: ["Aveline", "Orc", "Durgan", "Ogre", "Goblin", "Second Orc"] }); await dismiss(t); await t.select("Aveline"); await t.sleep(300);
    },
    parts: [
      { claim: "n1032-swap-empty#1", text: "Swap in the Order tab, in the Combat tab and on the strip: a window with the ally, who acts now, and an empty place for each, with who acts just before it", timeout: 45000, async run(t) {
        t.equal("the order", order(t), ["Aveline", "Orc", "Durgan", "Ogre", "Goblin", "Second Orc"]); await pane(t, "init");
        for (const [where, q, set] of [["the Order tab", '#twod12-hud .h3-p-init [data-tc="swap"]', "tab"], ["the Combat tab", '#combat .twod12-ctw .it-big [data-tc="swap"]', "tab"], ["the strip", '#twod12-carousel [data-tc="swap"]', "strip"]]) {
          await t.setting("turnOrder", set); await t.click(await t.until(() => t.$(q), { what: `Swap in ${where}` })); const w = await t.window("pickwin"), o = t.$$(".pa-opt", w.element).map(b => [t.text(t.$(".pa-t", b)), t.text(t.$(".pa-s", b))]);
          t.equal(`from ${where}`, o, [["Durgan", "acts now"], ["An empty place", "just after Ogre"], ["An empty place", "just after Goblin"]]); t.check(`from ${where}: on the screen`, t.inView(w.element), round(t.box(w.element))); t.equal(`from ${where}: no text cut`, t.cutText(w.element), []); await t.click(t.need(t.$("[data-cancel]", w.element), "Cancel")); await t.until(() => !t.windowOf("pickwin"), { what: "the window closed" });
        }
        t.equal("Cancel changed nothing", [t.fight.combatant.name, t.ap("Aveline")], ["Aveline", 4]);
      } },
      { claim: "n1032-swap-empty#2", text: "the empty place after the ogre: the next creature acts now; Aveline has 1 AP less, is Frozen, and has her turn there in this round, once", timeout: 60000, async run(t) {
        await t.setting("turnOrder", "tab"); await pane(t, "init"); const ave = t.who("Aveline"), had = []; t.equal("before it", [t.fight.combatant.name, t.ap(ave)], ["Aveline", 4]);
        await t.click(await hudBtn(t, '.h3-p-init [data-tc="swap"]', "Swap")); const w = await t.window("pickwin"); await t.click(t.need(t.$$(".pa-opt", w.element).find(b => /just after Ogre/.test(t.text(b))), "the empty place after the ogre"));
        await soon(t, "the next creature in the order acts now", () => t.fight.combatant.name === "Orc" && t.fight.round === 1, () => t.fight.combatant.name); await t.sleep(500); t.equal("Aveline has 3 AP", t.ap(ave), 3); t.check("she is Frozen", ave.combatant.getFlag("twod12", "frozen") === true); t.equal("and so is her picture over the HUD, hers alone", t.$$("#twod12-hud .gl-p.frozen").map(e => t.fight.combatants.get(e.dataset.id).name), ["Aveline"]);
        t.equal("the new order", order(t), ["Orc", "Durgan", "Ogre", "Aveline", "Goblin", "Second Orc"]); had.push(t.fight.combatant.name); for (let i = 0; i < 6; i++) { const c = await t.endTurn(); if (t.fight.round > 1) break; had.push(c.name); if (c.name === "Aveline") t.equal("her turn, with the 3 AP, no longer Frozen", [t.ap(ave), !!ave.combatant.getFlag("twod12", "frozen")], [3, false]); await dismiss(t); }
        t.equal("the round: each once, she right after the ogre", had, ["Orc", "Durgan", "Ogre", "Aveline", "Goblin", "Second Orc"]); t.equal("then round 2", t.fight.round, 2);
      } }
    ]
  }
};
return __x; })(),
/* ======== recipes-c.mjs */ (() => { const __x = {};
// Group C's recipes: the map (ruler, movement, areas, heights and light). How one is written: README.md, "Writing a recipe"; what is guessed and
// what stays red on the bench: recipes-c.notes.md.
const F = "twod12", GS = 100;
/** An element's words with a space between its pieces (a badge beside a name), whatever is folded or styled. */
const words = el => { const out = [], walk = n => { for (const c of n?.childNodes ?? []) if (c.nodeType === 3) out.push(c.data); else walk(c); }; walk(el); return out.join(" ").replace(/\s+/g, " ").trim(); };
const many = c => (!c ? [] : Array.isArray(c) ? c : Array.isArray(c.contents) ? c.contents : [...c.values()]);

/* ---------------- creatures and turns */
/** No Reaction of these creatures is offered (the player's own choice, offer.mjs), but the ones named: they would hold what the test looks at. */
async function hush(t, but = []) {
  for (const h of t.creatures) {
    const rows = many(h.actor.items).filter(i => i.type === "action").map(i => ({ _id: i.id, [`flags.${F}.offer`]: { mode: but.includes(i.name) ? "always" : "never" } }));
    if (typeof h.actor.updateEmbeddedDocuments === "function") await h.actor.updateEmbeddedDocuments("Item", rows); else for (const r of rows) await h.actor.items.get(r._id).setFlag(F, "offer", r[`flags.${F}.offer`]);
  }
}
const flag = (t, who, k) => t.who(who).combatant?.getFlag(F, k), at = (t, who) => `${t.who(who).col},${t.who(who).row}`;
/** A creature set down on a square by the script: no movement of its own (moveops.mjs "undo"). */
async function put(t, who, col, row, more = {}) {
  const h = t.who(who); await h.doc.update({ x: col * GS, y: row * GS, ...more }, { twod12Move: "undo", animate: false });
  await t.until(() => h.col === col && h.row === row, { what: `${h.name} on ${col},${row}` }); await t.sleep(200);
}
/** Moved by Foundry as a drag does it (steps from where it stands), waited for until it stands there: a way with Difficult Terrain comes in pieces. */
async function walk(t, who, to) {
  const h = t.who(who), last = typeof to[0] === "number" ? to : to.at(-1), goal = `${h.col + last[0]},${h.row + last[1]}`, ok = await t.move(who, to);
  await t.until(() => at(t, who) === goal && !h.token?.movementAnimationPromise, { soft: true, timeout: 3000 }); await t.sleep(300); return ok;
}
/** Its turn as new: 4 AP, no movement left over, these Actions not used yet. */
async function anew(t, who, ...names) {
  const h = t.who(who); await h.combatant.update({ [`flags.${F}.moveLeft`]: 0, [`flags.${F}.freeMove`]: 0, [`flags.${F}.diagPar`]: 0 }); await t.setAP(who, 4);
  for (const n of names) await h.item(n, "action").unsetFlag(F, "used"); await t.sleep(100);
}
/** Channel Elements with this Gate, by its own use. */
async function gate(t, who, name) {
  await t.who(who).item("Channel Elements", "action").unsetFlag(F, "used"); await t.use(who, "Channel Elements", { via: "code", opts: { mode: name }, wait: 600 });
  await answer(t); await t.until(() => many(t.who(who).actor.effects).some(e => e.name.includes(name)), { what: `${name} on ${who}` });
}
/** The roll window that is open, if one is, answered: this Tier forced when it has Tiers, then its Roll (or Use) button. */
async function answer(t, { tier = 2, wait = 0 } = {}) {
  const el = await t.until(() => t.$(".application.rolldlg"), { timeout: wait, soft: true }); if (!el) return false;
  if (t.$(`button[data-act=force][data-t="${tier}"]`, el)) { await t.click(t.$(`button[data-act=force][data-t="${tier}"]`, el)); await t.sleep(80); }
  await t.click(t.need(t.$(".application.rolldlg [data-act=roll]"), "the window's Roll button")); return true;
}
const fxOf = (t, who, name) => many(t.who(who).actor.effects).find(e => e.name.startsWith(name)) ?? null;

/* ---------------- what is drawn on the map */
/** The shapes a PIXI drawing holds: [{ kind: "rect" | "circle", x, y, w, r, fill, line }] (PIXI 7's own list; the bench keeps its calls in `ops`). */
function shapes(g) {
  const data = g?.geometry?.graphicsData;
  if (Array.isArray(data)) return data.map(({ shape: s, fillStyle: f, lineStyle: l }) => ({ kind: s?.radius > 0 && s.width === undefined ? "circle" : s?.width > 0 && !s.points ? "rect" : "other", x: s?.x, y: s?.y, w: s?.width, r: s?.radius, fill: f?.visible ? f.color : null, line: l?.visible ? l.color : null }));
  let fill = null, line = null; const out = [];
  for (const { op, args: a } of g?.ops ?? []) { if (op === "beginFill") fill = a[0]; else if (op === "endFill") fill = null; else if (op === "lineStyle") line = a[0] ? a[1] : null; else if (op === "drawRect") out.push({ kind: "rect", x: a[0], y: a[1], w: a[2], fill, line }); else if (op === "drawCircle") out.push({ kind: "circle", x: a[0], y: a[1], r: a[2], fill, line }); }
  return out;
}
/** Every drawing of the system's overlays on the map now, each with its place (mapmark.mjs addOnTop marks them with their tier). */
const marksNow = (t, tier = null) => many(canvas.interface?.children).filter(c => c.twod12Tier !== undefined && c.twod12Tier !== null && !c.destroyed && (tier === null || c.twod12Tier === tier)).flatMap(c => [c, ...t.drawn(c, { deep: 3 }).map(d => d.obj)]);
const shapesNow = (t, tier) => marksNow(t, tier).flatMap(shapes);
const sorted = l => [...new Set(l)].sort();
/** The whole squares filled on the map, "col,row" (of this color; of these tiers of mapmark.mjs Z). */
const filled = (t, { tier = null, color = null } = {}) => sorted(shapesNow(t, tier).filter(s => s.kind === "rect" && s.fill !== null && Math.abs(s.w - GS) < 0.5 && (color === null || s.fill === color)).map(s => `${Math.round(s.x / GS)},${Math.round(s.y / GS)}`));
const span = l => { const c = l.map(k => Number(k.split(",")[0])); return c.length ? Math.max(...c) - Math.min(...c) + 1 : 0; };

/* ---------------- areas */
const bar = t => { const b = t.$$(".twod12-areabar").at(-1); return b && !b.hidden ? b : null; };
const barText = t => words(t.need(bar(t), "the bar that places an area").querySelector(".lb-text"));
const barBtn = (t, re) => t.need([...t.need(bar(t), "the bar that places an area").querySelectorAll("button")].find(b => re.test(words(b))), `the bar's button ${re}`);
const side = t => { const e = t.$$(".twod12-areaside").at(-1); return e && !e.hidden ? e : null; };
/** An Action used up to the moment its area is placed on the map. by "place": the roll window's own Place button (the window comes back); "roll": its Roll button. */
async function area(t, who, name, { ap, by = "roll", tier = 2, via } = {}) {
  const u = await t.use(who, name, { wait: 2500, ...(ap === undefined ? {} : { ap }), ...(via ? { via } : {}) });
  if (u.window) {
    if (ap !== undefined && t.$(`[data-act=ver][data-ap="${ap}"]`, u.window.element)) await t.click(t.$(`[data-act=ver][data-ap="${ap}"]`, u.window.element));
    if (by === "roll" && t.$(`button[data-act=force][data-t="${tier}"]`, u.window.element)) await t.click(t.$(`button[data-act=force][data-t="${tier}"]`, u.window.element));
    await t.click(t.need(t.$(`[data-act="${by}"]`, u.window.element), `the roll window's ${by === "place" ? "Place" : "Roll"} button`));
  }
  return t.until(() => bar(t), { what: `the bar that places ${name}'s area`, timeout: 6000 });
}
/** Esc until nothing is placed any more, and its roll window closed. */
async function giveUp(t) { for (let i = 0; i < 3 && bar(t); i++) await t.key("Escape", { el: document.body }); await t.sleep(300); await t.closeWindow("rolldlg"); }
const zones = t => many(t.scene.regions).filter(r => r.getFlag?.(F, "zone"));
/** A Region's own squares, asked of Foundry's test of a point (its shapes read here where there is none: the bench). */
function squaresOf(region) {
  const inShape = (h, p) => { if (h.type !== "polygon") return p.x >= h.x && p.x < h.x + h.width && p.y >= h.y && p.y < h.y + h.height; let on = false; const q = h.points; for (let a = 0, b = q.length - 2; a < q.length; b = a, a += 2) if ((q[a + 1] > p.y) !== (q[b + 1] > p.y) && p.x < ((q[b] - q[a]) * (p.y - q[a + 1])) / (q[b + 1] - q[a + 1]) + q[a]) on = !on; return on; };
  const test = p => (typeof region.testPoint === "function" ? region.testPoint(p) : many(region.shapes).some(h => inShape(h, p))), out = [];
  for (let c = 0; c < 30; c++) for (let r = 0; r < 20; r++) if (test({ x: c * GS + 50, y: r * GS + 50, elevation: 0 })) out.push(`${c},${r}`);
  return out.sort();
}
/** Checks that a Region covers exactly these squares and that the map draws it there. */
async function onMap(t, label, region, want) {
  t.equal(`${label}: its squares`, squaresOf(region), sorted(want)); const find = () => many(canvas.regions?.placeables).find(x => (x.document ?? x).id === region.id) ?? null; await t.until(() => find()?.visible === true, { soft: true, timeout: 1500 });
  const p = find(), b = p?.bounds ?? null;
  const c = want.map(k => k.split(",").map(Number)), box = { x: Math.min(...c.map(k => k[0])) * GS, y: Math.min(...c.map(k => k[1])) * GS }, far = { x: (Math.max(...c.map(k => k[0])) + 1) * GS, y: (Math.max(...c.map(k => k[1])) + 1) * GS };
  t.check(`${label}: drawn on the map, over those squares`, !!p && p.visible === true && p.renderable !== false && !!b && Math.abs(b.x - box.x) < 3 && Math.abs(b.y - box.y) < 3 && Math.abs(b.x + b.width - far.x) < 3 && Math.abs(b.y + b.height - far.y) < 3, p ? `visible ${p.visible}, at ${b?.x},${b?.y}, ${b?.width} x ${b?.height}` : "the map has no drawing of it");
}

/* ---------------- the chat */
const dmgCards = t => t.messages().filter(m => m.getFlag(F, "ccDmg")).map(m => { const d = m.getFlag(F, "ccDmg"); return { msg: m, name: d.name, origin: d.originUuid, rows: d.rows.map(r => r.name), hits: d.groups.flatMap(g => g.comps).map(c => `${c.pool === "M" ? "R" : "V"} ${c.total} ${c.sub}`).join(", ") }; });
const actCard = t => t.messages().find(m => m.getFlag(F, "action"));
const chips = el => [...(el?.querySelectorAll("[data-twod12-inline]") ?? [])];
/** A Reaction that waits, answered by its Use button: the chat card's, or the HUD's. */
async function react(t, name) {
  const row = () => { const m = many(game.messages).findLast(x => { const s = x.getFlag(F, "rx"); return s && !s.done && s.rows?.some(r => r.itemName === name && r.state === "wait"); }), r = m?.getFlag(F, "rx").rows.find(x => x.itemName === name && x.state === "wait"); return m ? { m, r } : null; };
  const { m, r } = await t.until(row, { what: `${name} offered`, timeout: 6000 });
  await t.click(await t.until(() => t.cardEl(m)?.querySelector(`[data-twod12="rxUse"][data-row="${r.i}"]`) ?? t.$(`[data-k="rxUse"][data-msg="${m.id}"][data-row="${r.i}"]`), { what: `the Use button of ${name}` })); return m;
}

/* ---------------- the ruler */
/** The token's measure of a walk, checked; when it is another number the report says why (rulerWhy). */
async function counts(t, who, way, want, label) { if (!t.equal(`${label}: the ruler counts ${want}`, t.measure(who, way).cost, want)) await t.rulerWhy(who, way); }
/** What Foundry's ruler counts, and the words on its label while the token is held over the place by the mouse. A label that says another number is read once more after the same
 *  drag made anew: an old label that stayed on the screen and a wrong price are told apart. */
async function held(t, who, step, want, label) {
  await counts(t, who, step, want, label); let d = await t.drag(who, step, { drop: false });
  if (d.fallback) { t.note("Foundry took no drag from the pointer: its label on the map wasn't checked"); return d; }
  const right = () => d.labels().some(x => new RegExp(`(^|[^\\d.])${want}([^\\d.]|$)`).test(x)), read = async () => (await t.until(right, { soft: true, timeout: 1500 })) ?? false, ok = await read(), said = d.labels();
  if (!t.check(`${label}: its label on the map says ${want}`, ok, said.length ? said.join(" | ") : "no label on the screen")) { await t.rulerWhy(who, step); await d.cancel(); await t.sleep(400); d = await t.drag(who, step, { drop: false }); await read(); t.note(`${label}: the same drag again, its label: ${d.labels().join(" | ") || "none"}`); }
  return d;
}

/* ================================================================ the tests */
const recipes = {
  "n1001-drag": {
    async setup(t) {
      await t.spawn("Ogre Chieftain", { col: 10, row: 9, name: "Ogre" }); await t.spawn("Durgan (level 1)", { col: 12, row: 9, name: "Durgan" }); await hush(t);
      await t.combat(null, { order: ["Ogre", "Durgan"] }); await t.turnOf("Ogre"); await t.setAP("Ogre", 4);
      await t.put("Durgan", "Grabbed", { origin: "Ogre", until: "endOfEncounter" }); await t.select("Ogre");
      t.shared.btn = () => t.$('#twod12-hud .h3-p-sit [data-hud="helddrag"]');
      t.shared.holds = async () => (await t.system("held")).holds(t.who("Ogre").actor, t.who("Durgan").actor);
    },
    parts: [
      { claim: "n1001-drag#1", text: "the Situational tab opens and shows \"Holding Durgan\" with a Drag button, inside the HUD", kind: "auto", async run(t) {
        await t.click(t.need(t.$('#twod12-hud [data-rtab="sit"]'), "the HUD's Situational tab")); await t.sleep(400);
        const b = t.need(t.shared.btn(), "the Drag button in the Situational tab"), row = b.closest(".h3-si");
        t.check("it says Holding Durgan, with a Drag button that is on", /^Holding Durgan/.test(words(row)) && words(b) === "Drag" && !b.disabled, words(row));
        t.check("the row is on the screen", t.visible(row), t.box(row)); t.check("the row and its button are inside the HUD", t.inside(row, "#twod12-hud") && t.inside(b, "#twod12-hud") && t.box(b).width > 10, [t.box(b), t.box("#twod12-hud")]);
      } },
      { claim: "n1001-drag#2", text: "with Drag on the ruler counts 2 a square and the area is about half as wide", kind: "auto", timeout: 45000, async run(t) {
        const Z = (await t.system("mapmark")).Z;
        const a = await held(t, "Ogre", [-2, 0], 2, "before"), wide = span(filled(t, { tier: Z.FLOOR })); await a.cancel(); await t.sleep(300);
        await t.click(t.need(t.shared.btn(), "the Drag button")); await t.until(() => flag(t, "Ogre", "dragging"), { what: "the drag switched on" }); await t.sleep(400);
        const b = await held(t, "Ogre", [-2, 0], 4, "dragging Durgan"), less = span(filled(t, { tier: Z.FLOOR })); await b.cancel(); await t.sleep(200);
        if (a.fallback || b.fallback) t.note("no token was held by the mouse: the area drawn while dragging wasn't checked");
        else t.check("the area while the token is dragged is about half as wide", wide >= 8 && less > 0 && less <= wide * 0.6 && less >= wide * 0.35, `${wide} squares wide before, ${less} after`);
      } },
      { claim: "n1001-drag#3", keep: true, after: "n1001-drag#2", text: "moved 2 squares with a turn, 1 AP is paid and Durgan's token follows the path and ends beside it, held", kind: "auto", async run(t) {
        const o = t.who("Ogre"), d = t.who("Durgan"), way = [at(t, "Durgan")]; t.hooks("updateToken", ([doc, ch]) => { if (doc.id === d.id && ("x" in ch || "y" in ch)) { const k = `${Math.round((ch.x ?? doc.x) / GS)},${Math.round((ch.y ?? doc.y) / GS)}`; if (way.at(-1) !== k) way.push(k); } return null; });
        await walk(t, "Ogre", [[-1, 0], [-1, -1]]); await t.until(() => way.length > 2, { timeout: 5000, soft: true }); await t.until(() => !o.token.movementAnimationPromise && !d.token.movementAnimationPromise, { what: "the two tokens at rest" }); await t.sleep(200);
        t.equal("the Ogre is 2 squares on", at(t, "Ogre"), "9,8"); t.equal("1 AP is paid", t.ap("Ogre"), 3);
        t.check("Durgan went into a square it left at each step", way.length === 3 && ["11,9", "11,10"].includes(way[1]) && ["9,10", "10,10"].includes(way[2]), way.join(" > "));
        t.near("the tokens are drawn where their documents say (Ogre)", o.token.x, o.doc.x); t.near("(Durgan)", d.token.x, d.doc.x); t.near("(Durgan, down)", d.token.y, d.doc.y);
        t.check("he is beside it and still held", (await t.system("distance")).squaresBetween(o.token, d.token) === 1 && await t.shared.holds(), [at(t, "Ogre"), at(t, "Durgan")]);
      } },
      { claim: "n1001-drag#4", after: "n1001-drag#3", text: "the squares the Ogre left are lit, and a real click on the map puts Durgan in the other one", kind: "auto", async run(t) {
        await t.until(() => t.$(".twod12-pickbar"), { what: "the question where Durgan ends" });
        const left = ["10,10", "9,10"], lit = filled(t).filter(k => left.includes(k)); t.equal("both squares are lit", lit, left);
        const to = left.find(k => k !== at(t, "Durgan")), [c, r] = to.split(",").map(Number); await t.mapClick(c, r);
        await t.until(() => !flag(t, "Ogre", "dragging"), { what: "the drag over" }); await t.until(() => at(t, "Durgan") === to, { soft: true, timeout: 2500 });
        t.equal("the click puts him there", at(t, "Durgan"), to); t.check("the question is gone", !t.$(".twod12-pickbar")); t.check("he is still held", await t.shared.holds());
      } },
      { claim: "n1001-drag#4", after: "n1001-drag#4", text: "the open HUD shows that Drag is off", kind: "auto", async run(t) {
        await t.sleep(1200);
        const b = t.need(t.shared.btn(), "the Drag button in the Situational tab"); t.check("its button reads Drag again", words(b) === "Drag" && !/Dragging/.test(words(b.closest(".h3-si"))), words(b.closest(".h3-si")));
      } }
    ]
  },

  "fx10-trail-light": {
    async setup(t) {
      await t.spawn("Kaela (level 1)", { col: 7, row: 8, name: "Kaela" }); await t.spawn("Orc Warrior", { col: 9, row: 11, name: "Orc" }); await t.give("Kaela", "Cinder Stride", "actions"); await hush(t);
      await t.combat(null, { order: ["Kaela", "Orc"] }); await t.turnOf("Kaela"); await t.setAP("Kaela", 4);
      t.shared.run = async (...steps) => {
        await t.select("Kaela"); await t.use("Kaela", "Cinder Stride", { wait: 4000 }); await answer(t); await t.until(() => Number(flag(t, "Kaela", "freeMove")) > 0, { what: "Cinder Stride's own movement", timeout: 6000 });
        const n = zones(t).length; await walk(t, "Kaela", steps); const before = zones(t).length - n;
        await t.click(t.need(t.$$(".twod12-linebar button").find(b => /End move/i.test(words(b))), "the End move button of its bar")); await t.until(() => zones(t).length > n, { what: "the Trail on the map" });
        return { before, zone: zones(t).at(-1) };
      };
    },
    parts: [
      { claim: "fx10-trail-light#1", text: "Cinder Stride, 4 squares: the squares left behind burn, drawn on the map, for 2 rounds", kind: "auto", async run(t) {
        const r = await t.shared.run([2, 0], [4, 2]); t.equal("she moved", at(t, "Kaela"), "11,10"); t.equal("nothing burns before the movement ends", r.before, 0); t.equal("no Advance is paid (2 AP for the Action)", t.ap("Kaela"), 2);
        await onMap(t, "the Trail", r.zone, ["7,8", "8,8", "9,8", "10,9"]); t.equal("for 2 rounds", r.zone.getFlag(F, "remaining"), 2); t.shared.trail = r.zone.id;
      } },
      { claim: "fx10-trail-light#2", after: "fx10-trail-light#1", text: "the orc enters the Trail: 2 Fire damage from Kaela, once a round", kind: "auto", async run(t) {
        await t.turnOf("Orc"); const v = () => t.who("Orc").actor.system.vigorLeft, was = v();
        await walk(t, "Orc", [[-1, -2], [-1, -3]]); await t.until(() => v() < was, { soft: true, timeout: 5000 });
        const c = dmgCards(t); t.check("one card of 2 Fire damage on the orc, from Kaela", c.length === 1 && c[0].hits === "V 2 Fi" && c[0].rows.join() === "Orc" && c[0].origin === t.who("Kaela").actor.uuid, c.map(x => [x.name, x.hits, x.rows]));
        t.equal("it takes 2", was - v(), 2);
        await walk(t, "Orc", [1, 0]); await t.sleep(900); t.equal("another of its squares: no more that round", dmgCards(t).length, 1); t.equal("(it moved there)", at(t, "Orc"), "9,8");
      } },
      { claim: "fx10-trail-light#3", text: "with Afterglow the orc's token lights the dark map around it, and none once it runs out", kind: "auto", timeout: 60000, async run(t) {
        const L = await t.system("light"), o = t.who("Orc"), near = () => L.lightAt({ x: o.center.x + 2 * GS, y: o.center.y }), src = () => many(canvas.effects?.lightSources).find(s => s.object === o.token && s.active !== false) ?? null;
        await t.darkness(1); const dark = near(); await t.put("Orc", "Afterglow"); await t.until(() => o.doc.light.bright > 0, { what: "the token's light" }); await t.sleep(400); t.shared.dark = dark;
        t.equal("Bright 2, Dim 2 more", [o.doc.light.bright, o.doc.light.dim], [2, 4]); t.check("the map has its light source, as wide as its Bright light", !!src() && Math.abs(src().data.bright - o.token.brightRadius) < 2 && o.token.brightRadius >= 2 * GS, src() ? `${src().data.bright} px of ${o.token.brightRadius}` : "no light source on the map");
        t.check("2 squares away it was dark, and is Bright", dark === "dark" && near() === "bright", [dark, near()]);
        for (let i = 0; i < 6 && fxOf(t, "Orc", "Afterglow"); i++) { t.equal("lit while it lasts", o.doc.light.bright, 2); await t.endTurn(); }
        await t.until(() => o.doc.light.bright === 0, { soft: true, timeout: 2000 }); await t.sleep(300);
        t.check("Afterglow ran out: no light", !fxOf(t, "Orc", "Afterglow") && o.doc.light.bright === 0 && o.doc.light.dim === 0 && !src() && near() === "dark", [o.doc.light.bright, o.doc.light.dim, near()]);
      } },
      { claim: "fx10-trail-light#4", text: "Afterglow deleted by its button on the orc's sheet: the token is dark at once", kind: "auto", async run(t) {
        const o = t.who("Orc"); await t.put("Orc", "Afterglow"); await t.until(() => o.doc.light.bright > 0, { what: "the token's light" }); const fx = fxOf(t, "Orc", "Afterglow");
        await t.sheet("Orc"); const b = await t.until(() => t.$(`[data-effect-id="${fx.id}"] [data-action="deleteEffect"]`, o.actor.sheet.element), { what: "Afterglow's delete button on the orc's sheet" }), from = t.now();
        await t.click(b); await t.until(() => o.doc.light.bright === 0, { soft: true, timeout: 2000 });
        t.check("no light within a second", !fxOf(t, "Orc", "Afterglow") && o.doc.light.bright === 0 && o.doc.light.dim === 0 && t.now() - from < 1000, [o.doc.light.bright, o.doc.light.dim, Math.round(t.now() - from)]);
      } },
      { claim: "fx10-trail-light#1", text: "a Trail down and to the left holds only the squares she stood in", kind: "auto", async run(t) {
       
        await t.turnOf("Kaela"); await anew(t, "Kaela", "Cinder Stride"); await put(t, "Kaela", 18, 8); const r = await t.shared.run([-2, 2]); t.equal("she moved", at(t, "Kaela"), "16,10"); t.equal("its squares", squaresOf(r.zone), ["17,9", "18,8"]);
      } }
    ]
  },

  "n1015-ogre-line": {
    async setup(t) {
      await t.region({ col: 4, row: 6, w: 12, h: 2 }, { name: "Pew", difficult: true }); await t.region({ col: 4, row: 10, w: 12, h: 2 }, { name: "Pew", difficult: true });
      await t.spawn("Ogre Chieftain", { col: 12, row: 8, name: "Ogre" }); await t.spawn("Tobin (level 1)", { col: 11, row: 8, name: "Tobin" }); await t.spawn("Sylwen (level 1)", { col: 9, row: 9, name: "Sylwen" }); await hush(t);
      await t.combat(null, { order: ["Ogre", "Tobin", "Sylwen"] }); await t.turnOf("Ogre"); await t.setAP("Ogre", 4); await t.select("Ogre");
    },
    parts: [
      { claim: "n1015-ogre-line#1", text: "Crack the Ground aimed at Sylwen: E and the Start button turn the Line from 2/2 to 1/2, over Tobin and Sylwen", kind: "auto", async run(t) {
        const MK = await t.system("mapmark"), start = () => barBtn(t, /^Start/), squares = () => filled(t, { tier: MK.Z.AREA }), rings = () => shapesNow(t, MK.Z.ACTIVE).filter(s => s.kind === "circle" && s.line === MK.GOLD).map(s => `${s.x / GS - 0.5},${s.y / GS - 0.5}`);
        await area(t, "Ogre", "Crack the Ground", { by: "place" }); await t.mapMove("Sylwen");
        t.equal("Start at first", words(start()), "Start: 2/2"); t.equal("her row alone is filled", squares(), ["10,9", "11,9", "9,9"]); t.check("the bar and its Start button are on the screen", t.inView(bar(t)) && t.visible(start()), t.box(start()));
        await t.key("e", { el: document.body }); const two = squares(); t.equal("after E", words(start()), "Start: 1/2"); t.check("the Line passes over Tobin and Sylwen", two.includes("11,8") && two.includes("9,9"), two.join(" ")); t.equal("a ring on each", sorted(rings()), ["11,8", "9,9"]);
        await t.click(start()); t.equal("the Start button turns it too", words(start()), "Start: 2/2"); await t.click(start()); t.equal("(and back)", squares(), two);
        await t.mapClick("Sylwen"); await t.until(() => !bar(t), { what: "the area placed" }); await t.sleep(300); t.equal("placed there, both are its targets", sorted([...game.user.targets].map(k => k.document.name)), ["Sylwen", "Tobin"]); await giveUp(t);
      } },
      { claim: "n1015-ogre-line#2", text: "4 squares straight between the pews: Foundry's ruler reads 4, and the drag pays 4 of its Speed 5", kind: "auto", async run(t) {
        for (const z of zones(t)) await z.delete(); await put(t, "Tobin", 20, 3); await put(t, "Sylwen", 22, 3); await anew(t, "Ogre"); await t.untarget(); (await t.system("rulertrace")).rulerTrace();
        const d = await held(t, "Ogre", [-4, 0], 4, "4 squares"); await d.drop(); const log = (await t.system("rulertrace")).rulerTrace();
        t.equal("it moved", at(t, "Ogre"), "8,8"); t.check("1 AP, and 1 square left of 5", t.ap("Ogre") === 3 && Number(flag(t, "Ogre", "moveLeft")) === 1, [t.ap("Ogre"), flag(t, "Ogre", "moveLeft"), String(typeof log === "string" ? log : JSON.stringify(log)).slice(0, 250)]);
      } }
    ]
  },

  "n953-ah-line-cone": {
    async setup(t) {
      await t.spawn("Tirza (level 1)", { col: 7, row: 9, name: "Tirza" }); await t.spawn("Sylwen (level 1)", { col: 7, row: 10, name: "Sylwen" }); await t.spawn("Ash Acolyte", { col: 14, row: 9, name: "Ash Acolyte" }); await t.release();
      const S = t.shared, P = await t.system("areapics"); S.app = () => t.windowOf("twod12-area-height"); S.el = () => t.need(S.app()?.element, "the Area height window");
      S.act = async a => { await t.click(t.need(t.$(`[data-ah-act="${a}"]`, S.el()), `the window's button ${a}`)); await t.frames(2); };
      S.rows = () => t.$$(".ah-rows .ah-row", S.el()).map(words); S.eye = () => S.app().R.creatures.find(c => c.eye)?.name ?? "";
      /** A place of the map (in squares) on the window's upper picture. */
      S.pt = (x, y) => { const b = t.box(t.need(t.$('[data-ah-pic="map"] svg', S.el()), "the map picture")), f = S.app().u.frame; return { x: b.left + P.AXIS + (x - f.x) * P.CELL, y: b.top + (y - f.y) * P.CELL }; };
      const fire = (el, type, p, buttons) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, clientX: p.x, clientY: p.y, button: type === "pointermove" ? -1 : 0, buttons, pointerId: 1, isPrimary: true }));
      /** The mouse pressed on this creature (or place), moved over these places and let go. */
      S.drag = async (from, ...to) => { const cre = typeof from === "string" ? t.need(t.$(`[data-ah-pic="map"] [data-ah-cre="${t.who(from).id}"]`, S.el()), `${from} on the map picture`) : null, p = cre ? S.pt(t.who(from).col + 0.5, t.who(from).row + 0.5) : S.pt(...from), seen = [];
        fire(cre ?? t.$('[data-ah-pic="map"] svg', S.el()), "pointerdown", p, 1); await t.frames(2); for (const q of to) { fire(document.body, "pointermove", S.pt(...q), 1); await t.frames(3); seen.push(S.app().R); } fire(document.body, "pointerup", p, 0); await t.frames(2); return seen; };
      S.open = async () => { if (!S.app()) { (await t.system("areaheight")).AreaHeightWindow.open(); await t.window("twod12-area-height"); await t.sleep(200); } };
      S.size = async n => { for (let i = 0; i < 14 && S.app().u.n !== n; i++) await S.act(S.app().u.n < n ? "n+" : "n-"); };
      S.cone = async () => { await S.open(); if (S.app().u.shape !== "cone") await S.act("shape:cone"); await S.size(5); if (S.eye() !== "Ash Acolyte") await S.drag("Ash Acolyte", [11.5, 9.5]); t.equal("(the Cone starts at the Acolyte)", S.eye(), "Ash Acolyte"); };
    },
    parts: [
      { claim: "n953-ah-line-cone#1", text: "2d12 Tools opens Area height; a Line of 8 starts at a player's character and the list says who it hits", kind: "auto", async run(t) {
        const S = t.shared, tool = await t.until(() => t.$('button[data-tool="twod12-tools"], [data-tool="twod12-tools"]'), { timeout: 2000, soft: true });
        t.check("the 2d12 Tools button is among the scene's controls", !!tool && t.visible(tool), tool ? t.box(tool) : "no such button"); if (tool) await t.click(tool); else (await t.system("toolbox")).toggleToolbox(true);
        await t.click(await t.until(() => t.$('.tbx-btn[data-tool="areaheight"]'), { what: "Area height in the 2d12 Tools" })); await t.window("twod12-area-height"); await t.sleep(300); t.check("the window is on the screen", t.inView(S.el()), t.box(S.el()));
        await S.act("shape:line"); await S.size(8); t.check("a Line of 8 starts at a player's character", S.app().u.shape === "line" && words(t.$(".ah-grp .n", S.el())) === "8" && ["Tirza", "Sylwen"].includes(S.eye()), S.eye());
        const y = S.eye() === "Tirza" ? 9.5 : 10.5; await S.drag([10.5, y], [14.5, 9.5]); t.check("the list says who it hits", S.rows().length === 1 && /Ash Acolyte.*Hit$/.test(S.rows()[0]), S.rows());
      } },
      { claim: "n953-ah-line-cone#2", text: "pressed on the Acolyte in the picture and dragged to Tirza, the Line starts at it and hits her", kind: "auto", async run(t) {
        const S = t.shared; await S.open(); if (S.app().u.shape !== "line") await S.act("shape:line"); await S.size(8);
        const cre = t.need(t.$(`[data-ah-pic="map"] [data-ah-cre="${t.who("Ash Acolyte").id}"]`, S.el()), "the Acolyte in the picture"), p = S.pt(14.5, 9.5); t.check("a mouse there finds the Acolyte", cre.contains(t.at(p.x, p.y)), t.at(p.x, p.y));
        await S.drag("Ash Acolyte", [11.5, 9.5], [7.5, 9.5]); t.equal("the Line starts at the Acolyte", S.eye(), "Ash Acolyte"); t.check("and hits Tirza", S.rows().some(r => /Tirza.*Hit$/.test(r)), S.rows());
      } },
      { claim: "n953-ah-line-cone#flow", text: "a Cone of 5 turns with the mouse: 1, 3, 5, 7, 3 squares in front, 5, 4, 4, 3, 1 on a corner", kind: "auto", async run(t) {
        const S = t.shared; await S.cone(); const f = () => S.app().u.frame, c = { x: 14, y: 9 };
        const rows = (R, dx) => { const n = {}; for (const q of R.reach) { const k = Math.abs(dx ? q.x + f().x - c.x : q.y + f().y - c.y); n[k] = (n[k] ?? 0) + 1; } return Object.keys(n).map(Number).sort((a, b) => a - b).map(k => n[k]).join(", "); };
        const [left, up, corner] = await S.drag([11.5, 9.5], [11.5, 9.5], [14.5, 7.2], [11.5, 12.5]);
        t.equal("it turns with the mouse", [left, up, corner].map(R => `${R.st.dir.x},${R.st.dir.y}`), ["-1,0", "0,-1", "-1,1"]); t.equal("in front", rows(left, true), "1, 3, 5, 7, 3"); t.equal("on a corner", rows(corner, true), "5, 4, 4, 3, 1");
      } },
      { claim: "n953-ah-line-cone#4", text: "Tirza raised 3 squares on the map: the open window shows her Above, on the list and in the side view", kind: "auto", async run(t) {
        const S = t.shared, high = () => Number(t.$(`[data-ah-pic="side"] [data-ah-cre="${t.who("Tirza").id}"] circle`, S.el())?.getAttribute("cy")); await put(t, "Tirza", 12, 9); await S.cone(); await S.drag([12.5, 9.5], [12.5, 9.5]);
        t.check("on the ground she is hit", S.rows().length === 1 && /Tirza.*Hit$/.test(S.rows()[0]), S.rows()); const low = high();
        await t.who("Tirza").doc.update({ elevation: 3 }, { twod12Move: "undo" }); await t.until(() => /Above$/.test(S.rows()[0] ?? ""), { timeout: 1500, soft: true });
        t.check("the list says Above", S.rows().length === 1 && /Tirza.*Above$/.test(S.rows()[0]), S.rows()); t.near("the side view draws her 3 squares higher", low - high(), 3 * (await t.system("areapics")).CELL);
      } },
      { claim: "n953-ah-line-cone#flow", text: "Over heads: \"1 Bane\", Tirza is Below, and the Cone on the map is only a dashed outline", kind: "auto", async run(t) {
        const S = t.shared, map = () => t.need(t.$('[data-ah-pic="map"]', S.el()), "the map picture").innerHTML; await put(t, "Tirza", 12, 9, { elevation: 0 }); await S.cone(); await S.drag([12.5, 9.5], [12.5, 9.5]); if (S.app().u.over) await S.act("over:0"); const level = map();
        await S.act("over:1"); const g = t.need(t.$('[data-ah-act="over:1"]', S.el()), "Over heads").closest(".ah-grp"); t.check("1 Bane beside it", /1 Bane$/.test(words(g)), words(g)); t.check("she is Below", S.rows().length === 1 && /Tirza.*Below$/.test(S.rows()[0]), S.rows());
        const gold = 'fill="#a88540"', dash = /stroke-dasharray="7 5"/; t.check("squares filled before, only a dashed outline now", level.includes(gold) && !map().includes(gold) && dash.test(map()) && !dash.test(level), [level.includes(gold), map().includes(gold)]);
      } }
    ]
  },

  "n961-over-heads": {
    async setup(t) {
      await t.spawn("Kaela (level 1)", { col: 7, row: 9, name: "Kaela" }); await t.spawn("Sylwen (level 1)", { col: 11, row: 9, name: "Sylwen" }); await t.spawn("Ash Acolyte", { col: 12, row: 9, name: "Ash Acolyte", elevation: 1 }); await hush(t);
      await t.combat(null, { order: ["Kaela", "Sylwen", "Ash Acolyte"] }); await t.turnOf("Kaela"); await t.setAP("Kaela", 4); await t.select("Kaela");
    },
    parts: [
      { claim: "n961-over-heads#1", keep: true, text: "Blood Bloom over the corner between the two, Over heads: the bar says 1 Bane, the side view Sylwen Below and the Acolyte hit", kind: "auto", async run(t) {
        await area(t, "Kaela", "Blood Bloom", { by: "place" }); await t.mapMove({ x: 12 * GS, y: 9 * GS }); const first = barText(t); await t.click(t.need(t.$('.lb-ov[data-over="1"]', bar(t)), "the bar's Over heads"));
        t.check("the bar says 1 Bane, which it didn't before", /1 Bane$/.test(barText(t)) && !/Bane/.test(first), [first, barText(t)]);
        const s = t.need(side(t), "the side view"); t.check("Sylwen Below, the Acolyte hit", /Sylwen ground Below/.test(words(s)) && /Ash Acolyte 1 sq\. up Hit/.test(words(s)), words(s)); t.check("the bar and the side view are on the screen", t.inView(bar(t)) && t.inView(s), [t.box(bar(t)), t.box(s)]);
      } },
      { claim: "n961-over-heads#flow", keep: true, after: "n961-over-heads#1", text: "R to Level, E to 3 squares: \"In empty air\" is ticked with 1 Bane, and its button takes the Bane off and puts it back", kind: "auto", async run(t) {
        for (let i = 0; i < 3 && barBtn(t, /^Level/).getAttribute("aria-pressed") !== "true"; i++) await t.key("r", { el: document.body }); t.check("Level has no Bane", !/Bane/.test(barText(t)), barText(t));
        const z = () => words(t.$(".lb-z", bar(t))), air = () => barBtn(t, /^In empty air/).getAttribute("aria-pressed"); for (let i = 0; i < 6 && !/^3 sq/.test(z()); i++) await t.key("e", { el: document.body });
        t.check("3 squares up, ticked, 1 Bane", /^3 sq/.test(z()) && air() === "true" && /1 Bane$/.test(barText(t)), [z(), air(), barText(t)]); await t.click(barBtn(t, /^In empty air/)); t.check("off: no Bane", air() === "false" && !/Bane/.test(barText(t)), barText(t)); await t.click(barBtn(t, /^In empty air/)); t.check("on: 1 Bane", air() === "true" && /1 Bane$/.test(barText(t)), barText(t));
      } },
      { claim: "n961-over-heads#3", after: "n961-over-heads#flow", text: "Place: the roll window comes back and lists \"In empty air\", and the targets gain 1 Boon", kind: "auto", async run(t) {
        await t.click(barBtn(t, /^Place/)); await t.until(() => !bar(t), { what: "the area placed" }); const w = await t.window("rolldlg"); await t.sleep(400); await unfold(t, w.element);
        t.check("the window is on the screen, not minimized", t.inView(w.element) && !w.minimized && t.visible(t.need(t.$("[data-act=roll]", w.element), "its Roll button")), t.box(w.element)); const s = words(w.element); t.check("it lists In empty air", /In empty air/.test(s), s.slice(0, 400)); t.check("Targets gain 1 Boon", /Targets gain 1 Boon/.test(s), s.slice(-400)); await t.closeWindow("rolldlg");
      } }
    ]
  },

  "n964-cone": {
    async setup(t) {
      await t.spawn("Kaela (level 1)", { col: 10, row: 9, name: "Kaela" }); await t.spawn("Sylwen (level 1)", { col: 11, row: 9, name: "Sylwen" }); await t.spawn("Ash Acolyte", { col: 13, row: 9, name: "Ash Acolyte" });
      const S = t.shared; S.item = () => t.who("Kaela").item("Blood Bloom", "action"); S.el = () => t.need(S.item().sheet?.element, "Blood Bloom's sheet");
      S.size0 = () => { const s = S.item().system; return JSON.stringify([s.areaCfg.shape, s.areaCfg.size, many(s.versions).map(v => v.areaSize)]); };
      S.tab = async () => { t.need(S.item().sheet, "Blood Bloom's sheet"); await t.sheet(S.item(), { tab: "details" }); await t.sleep(300); };
      S.press = async sel => { const was = S.size0(); await t.click(await t.until(() => t.$(sel, S.el()), { what: `the Details tab's ${sel}` })); await t.until(() => S.size0() !== was, { what: "the Action changed", timeout: 2500 }); await t.sleep(250); };
      S.shape = v => S.press(`[data-as="set"][data-f="system.areaCfg.shape"][data-v="${v}"]`); S.n = () => Number(words(t.need(t.$('[data-f="v.@size"]', S.el()), "the Area's Size").closest(".fr-step").querySelector(".v")));
      S.size = async n => { for (let i = 0; i < 10 && S.n() !== n; i++) await S.press(`[data-f="v.@size"][data-d="${S.n() < n ? 1 : -1}"]`); }; S.card = () => { const d = t.need(t.$(".as-card", S.el()), "the sheet's card"); if (d.closest("details")) d.closest("details").open = true; return words(d); };
    },
    parts: [
      { claim: "n964-cone#1", text: "on Blood Bloom's Details tab, Shape Cone and Size 5: the card reads \"Area: Cone 5\", with no Distance", kind: "auto", async run(t) {
        const S = t.shared; await S.tab(); const was = S.card(); await S.shape("cone"); await S.size(5); t.check("Area: Cone 5", /Area: ?Cone 5\b/.test(S.card()), S.card().slice(0, 300)); t.check("no Distance, which it had", /Distance:/.test(was) && !/Distance:/.test(S.card()), was.slice(0, 200)); t.check("the card is on the screen", t.visible(t.$(".as-card", S.el())), t.box(t.$(".as-card", S.el()))); await t.closeWindow(S.item().sheet);
      } },
      { claim: "n964-cone#2", keep: true, text: "the Cone turns with the real mouse and starts at the square next to her: 1, 3, 5, 7, 3 squares straight", kind: "auto", async run(t) {
        const S = t.shared, Z = (await t.system("mapmark")).Z; if (S.item().system.areaCfg.shape !== "cone") { t.note("the Cone was set by the script"); await S.item().update({ "system.areaCfg.shape": "cone", "system.areaCfg.size": 5 }); }
        await t.select("Kaela"); await area(t, "Kaela", "Blood Bloom", { by: "place" }); const c = [10, 9];
        for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
          await t.mapMove(c[0] + 3 * dx, c[1] + 3 * dy); const l = filled(t, { tier: Z.AREA }), n = {}; for (const k of l) { const [x, y] = k.split(",").map(Number), d = (x - c[0]) * dx + (y - c[1]) * dy; n[d] = (n[d] ?? 0) + 1; }
          t.check(`toward ${dx},${dy}: 1, 3, 5, 7, 3 from the square next to her`, JSON.stringify(n) === JSON.stringify({ 1: 1, 2: 3, 3: 5, 4: 7, 5: 3 }) && l.includes(`${c[0] + dx},${c[1] + dy}`), n);
        }
        await t.mapMove(13, 12); const k = filled(t, { tier: Z.AREA }); t.check("toward a corner it starts at the square on that corner", k.length > 0 && k.includes("11,10") && k.every(x => { const [a, b] = x.split(",").map(Number); return a > 10 && b > 9; }), k.join(" "));
      } },
      { claim: "n964-cone#3", after: "n964-cone#2", text: "aimed at the two, each has a gold ring; placed, the roll window comes back with both under Their Saves", kind: "auto", async run(t) {
        const MK = await t.system("mapmark"); await t.mapMove(12, 9); const r = shapesNow(t, MK.Z.ACTIVE).filter(s => s.kind === "circle");
        t.equal("a ring around each", sorted(r.map(s => `${s.x / GS - 0.5},${s.y / GS - 0.5}`)), ["11,9", "13,9"]); t.check("in gold, around the token", r.length === 2 && r.every(s => s.line === 0xd2a75a && s.r > 45), r);
        await t.click(barBtn(t, /^Place/)); const w = await t.window("rolldlg"); await t.until(() => !bar(t), { what: "the area placed" }); await t.sleep(400); await unfold(t, w.element); const s = words(w.element), i = s.indexOf("Their Saves");
        t.check("both are under Their Saves", i >= 0 && /Sylwen/.test(s.slice(i)) && /Ash Acolyte/.test(s.slice(i)), i < 0 ? s.slice(0, 300) : s.slice(i, i + 300)); t.check("the window is on the screen", t.inView(w.element) && !w.minimized, t.box(w.element)); await t.closeWindow("rolldlg");
      } },
      { claim: "n964-cone#flow", text: "Shape Burst and Size 2 again: \"2 Burst\", with its Distance", kind: "auto", async run(t) { const S = t.shared; await S.tab(); if (S.item().system.areaCfg.shape !== "burst") await S.shape("burst"); await S.size(2); t.check("2 Burst, with a Distance", /Area: ?2 Burst\b/.test(S.card()) && /Distance: ?\d/.test(S.card()), S.card().slice(0, 300)); } }
    ]
  },

  "n969-wolf-back": {
    async setup(t) {
      await t.region([[10, 9], [11, 10]], { name: "Rubble", difficult: true });
      await t.spawn("Wolf", { col: 9, row: 8 }); await t.spawn("Durgan (level 1)", { col: 7, row: 8, name: "Durgan" }); await t.spawn("Kaela (level 1)", { col: 17, row: 12, name: "Kaela" }); await hush(t, ["Rebuke"]);
      await t.combat(null, { order: ["Wolf", "Durgan", "Kaela"] }); await t.turnOf("Wolf"); await t.setAP("Wolf", 4); await t.openChat();
      t.shared.way = [[1, 1], [2, 2], [3, 3], [4, 3]]; t.shared.state = () => ({ at: at(t, "Wolf"), ap: t.ap("Wolf"), left: Number(flag(t, "Wolf", "moveLeft")) || 0 });
    },
    parts: [
      { claim: "n969-wolf-back#1", text: "7 squares through two of Difficult Terrain, with 3 diagonals: Foundry's ruler reads 7, and the Wolf uses exactly its 7", kind: "auto", async run(t) {
        await counts(t, "Wolf", t.shared.way, 7, "the way round"); await walk(t, "Wolf", t.shared.way); t.equal("1 AP, and no square left", t.shared.state(), { at: "13,11", ap: 3, left: 0 });
      } },
      { claim: "n969-wolf-back#2", after: "n969-wolf-back#1", text: "Move back shows in the chat only once the report is open; pressed, the same way again costs the same 7 with no second Advance", kind: "auto", timeout: 60000, async run(t) {
        const m = await react(t, "Rebuke"); await answer(t, { tier: 1, wait: 5000 });
        const rep = () => t.$$("details.rxr").find(d => d.querySelector(".rxr-back")) ?? null, d = await t.until(rep, { what: "the movement's report with Move back", timeout: 9000 }), b = () => t.need(rep()?.querySelector(".rxr-back"), "Move back");
        t.need(m, "the Reaction's message"); const seen = () => t.visible(b()) && (b().checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? !b().closest("details:not([open])")), said = () => ({ open: rep().open, box: t.box(b()), painted: b().checkVisibility?.() ?? "not told", there: String(t.at(t.box(b()).x, t.box(b()).y)?.className ?? "nothing").slice(0, 60) });   // Chrome keeps what a closed report holds laid out and unpainted (content-visibility), so its box alone says nothing
        t.check("closed, no button is seen", !d.open && !seen(), said()); await t.click(d.querySelector("summary")); await t.frames(3); t.check("open, its owner sees it", rep().open && seen(), said());
        await t.click(b()); await t.until(() => at(t, "Wolf") === "9,8", { what: "the Wolf back where it began", timeout: 6000 }); await t.sleep(500); await t.health("Wolf", { vigor: 0, resolve: 0 }); await t.until(() => !t.who("Wolf").actor.system.strained, { what: "the Wolf not Strained (Rebuke's damage can take 1 off its Speed)" }); t.equal("its AP and squares as before", t.shared.state(), { at: "9,8", ap: 4, left: 0 });
        await walk(t, "Wolf", t.shared.way); t.equal("the same way: the same 7, one Advance", t.shared.state(), { at: "13,11", ap: 3, left: 0 });
      } },
      { claim: "n969-wolf-back#3", text: "an area over the Wolf's token: the mouse on the token shows the area's tooltip", kind: "auto", async run(t) {
        const w = t.who("Wolf"), tip = () => { const e = t.$(".twod12-zonetip"); return e && t.css(e, "display") !== "none" ? e : null; }; await t.turnOf("Kaela"); await t.setAP("Kaela", 4); await t.mapMove("Wolf"); await t.sleep(150); t.check("no tooltip before", !tip());
        await area(t, "Kaela", "Burning Ground", { ap: 2 }); await t.mapClick({ x: w.col * GS, y: w.row * GS }); const z = await t.until(() => zones(t)[0], { what: "Burning Ground on the map" }); await t.until(() => !bar(t), { what: "the area placed" }); t.check("it covers the Wolf", squaresOf(z).includes(at(t, "Wolf")), squaresOf(z));
        await t.mapMove("Wolf"); await t.sleep(200); const e = tip(); t.check("the tooltip shows, with the area's name", !!e && /Burning Ground/.test(words(e)) && /Everyone/.test(words(e)), e ? words(e) : "no tooltip"); if (e) t.check("it is on the screen", t.inView(e) && t.visible(e), t.box(e));
      } }
    ]
  },

  "n989-pew-drag": {
    async setup(t) {
      const pew = []; for (let c = 8; c < 12; c++) for (const r of [7, 8]) pew.push([c, r]);   // the Burnt Chapel's own pew (its Region: 800, 700, four squares by two)
      await t.region(pew, { name: "Pew", difficult: true }); await t.spawn("Tobin (level 1)", { col: 7, row: 9, name: "Tobin" }); await t.spawn("Kaela (level 1)", { col: 7, row: 8, name: "Kaela" }); await t.spawn("Orc Warrior", { col: 20, row: 12, name: "Orc" }); await hush(t);
      await t.combat(null, { order: ["Tobin", "Kaela", "Orc"] }); await t.turnOf("Tobin"); await t.setAP("Tobin", 4);
    },
    parts: [
      { claim: "n989-pew-drag#1", text: "Tobin dragged one diagonal onto the pew: the ruler says 2, 1 AP is spent and 3 squares are left", kind: "auto", async run(t) { const d = await held(t, "Tobin", [1, -1], 2, "the diagonal"); await d.drop(); t.equal("where he is, his AP, the squares left", [at(t, "Tobin"), t.ap("Tobin"), Number(flag(t, "Tobin", "moveLeft"))], ["8,8", 3, 3]); } },
      { claim: "n989-pew-drag#2", text: "the orc dragged off the pew along that diagonal, past Kaela: it moves, with no message", kind: "auto", async run(t) {
        await t.turnOf("Orc"); await put(t, "Tobin", 20, 5); await put(t, "Orc", 8, 8); await anew(t, "Orc"); const pts = t.hooks("preMoveToken", ([, mv]) => (mv?.passed?.waypoints ?? []).map(p => `${Math.round(p.x)},${Math.round(p.y)}${p.intermediate ? " (Foundry's own)" : ""}`).join(" > ")), n = t.notices().length;
        await t.drag("Orc", [-1, 1]); t.equal("it moved", at(t, "Orc"), "7,9"); t.equal("1 AP", t.ap("Orc"), 3); const said = t.notices().slice(n).filter(x => /space|Kaela|block/i.test(x)); t.check("no message about Kaela's space", !said.length, said); t.note(`the points Foundry gave: ${pts.map(p => p.args).join(" | ")}`);
      } }
    ]
  },

  "n931-area-air": {
    async setup(t) {
      await t.spawn("Kaela (level 1)", { col: 8, row: 8, name: "Kaela" }); await t.spawn("Ragde (level 1)", { col: 17, row: 10, name: "Ragde" }); await t.spawn("Goblin Sneak", { col: 18, row: 10, name: "Goblin" }); await hush(t);
      await t.combat(null, { order: ["Kaela", "Ragde", "Goblin"] }); await t.turnOf("Kaela"); await t.setAP("Kaela", 4);
      t.shared.fire = async up => { await anew(t, "Kaela", "Burning Ground"); await area(t, "Kaela", "Burning Ground", { ap: 2 }); await t.mapMove({ x: 12 * GS, y: 9 * GS }); for (let i = 0; i < up; i++) await t.click(t.need(t.$(".lb-up", bar(t)), "the bar's Raise")); };
    },
    parts: [
      { claim: "n931-area-air#1", text: "Burning Ground 1 square up: refused in empty air; with \"In empty air\" off, the fire is drawn on its 4 squares", kind: "auto", async run(t) {
        await t.shared.fire(1); const n = t.notices().length; await t.mapClick({ x: 12 * GS, y: 9 * GS }); t.check("in empty air it isn't placed, and a notice says why (v0.0.961)", !!bar(t) && !zones(t).length && t.notices().slice(n).some(x => /empty air/i.test(x)), t.notices().slice(n));
        await t.click(barBtn(t, /^In empty air/)); await t.mapClick({ x: 12 * GS, y: 9 * GS }); const z = await t.until(() => zones(t)[0], { what: "the fire on the map" }); await onMap(t, "the fire", z, ["11,8", "11,9", "12,8", "12,9"]); await z.delete();
      } },
      { claim: "n931-area-air#2", text: "2 squares up: a notice on the screen says that nothing stays on the map", kind: "auto", async run(t) {
        for (const z of zones(t)) await z.delete(); await t.shared.fire(2); await t.click(barBtn(t, /^In empty air/)); const n = t.notices().length, re = /covers no ground, so nothing stays on the map/; await t.mapClick({ x: 12 * GS, y: 9 * GS });
        await t.until(() => t.notices().slice(n).some(x => re.test(x)), { soft: true, timeout: 3000 }); t.check("the notice", t.notices().slice(n).some(x => re.test(x)), t.notices().slice(n)); t.equal("no fire on the map", zones(t).length, 0);
        const li = await t.until(() => t.$$("#notifications *").find(e => re.test(words(e)) && t.visible(e)), { soft: true, timeout: 1200 }); t.check("it is seen on the screen", !!li, words(t.$("#notifications")) || "nothing in #notifications");
      } },
      { claim: "n931-area-air#3", text: "Heat Haze around Ragde 3 squares up: the side view opens on the screen, with the goblin Below and not a target", kind: "auto", async run(t) {
        await t.turnOf("Ragde"); await t.setAP("Ragde", 4); await gate(t, "Ragde", "Fire Gate"); await put(t, "Ragde", 17, 10, { elevation: 3 }); await area(t, "Ragde", "Heat Haze", { ap: 1 });
        const s = t.need(side(t), "the side view"); t.check("the goblin is Below", /Goblin (Sneak )?ground Below/.test(words(s)), words(s)); t.check("beside the bar, on the screen", t.inView(s) && t.box(s).width > 60, [t.box(s), t.box(bar(t))]); t.check("nobody is in the area", /No creature in the area/.test(barText(t)), barText(t)); t.check("the goblin isn't targeted", ![...game.user.targets].some(k => k.id === t.who("Goblin").id)); await giveUp(t);
      } }
    ]
  },

  "w949-paladin-looks": {
    async setup(t) {
      await t.spawn("Durgan (level 1)", { col: 7, row: 9, name: "Durgan" }); await t.spawn("Sylwen (level 1)", { col: 14, row: 9, name: "Sylwen" }); await t.spawn("Orc Warrior", { col: 20, row: 14, name: "Orc" }); await hush(t); await t.combat(null, { order: ["Durgan", "Sylwen", "Orc"] }); await t.turnOf("Durgan"); await t.setAP("Durgan", 4);
      /** 10 damage meets his Guard 4, and the report under the "=" of the card is opened. */
      t.shared.report = async () => {
        const d = t.who("Durgan"); await t.openChat(); for (const e of [...many(d.actor.effects)]) await e.delete(); await (await t.system("effects")).grantGuardEffect(d.actor, 4, { name: "Lay On Hands", originUuid: d.actor.uuid });
        const was = d.actor.system.vigorLeft, h = await t.hit("Orc", "Durgan", 10); await t.until(() => d.actor.system.vigorLeft < was, { what: "the damage applied", timeout: 6000 }); const m = h.msg ?? dmgCards(t).at(-1)?.msg, card = await t.until(() => t.cardEl(m), { what: "the damage card in the chat" });
        const eq = await t.until(() => t.cardEl(m)?.querySelector("[data-cc-more]"), { what: "the = beside Undo" }); eq.scrollIntoView?.({ block: "center" }); await t.sleep(200); return { eq, took: was - d.actor.system.vigorLeft, card, panel: () => t.need(t.cardEl(m).querySelector(".cc-adjrow"), "the damage's report") };
      };
    },
    parts: [
      { claim: "w949-paladin-looks#1", text: "Lay On Hands on an ally 7 squares away: the straight-line bar opens in the HUD, and Advance 4 slides him 4 squares toward her", kind: "auto", async run(t) {
        await t.select("Durgan"); await t.target("Sylwen"); const u = await t.use("Durgan", "Lay On Hands", { wait: 5000 }); await t.click(t.need(t.$("[data-act=roll]", t.need(u.window, "its roll window").element), "its Roll button"));
        const b = await t.until(() => t.$(".twod12-chargebar"), { what: "the straight-line bar" }), go = t.need(t.$(".lb-w-go", b), "its Advance button"); t.check("Advance 4 sq", words(go) === "Advance 4 sq" && !go.disabled, words(go)); t.check("in the HUD, and seen", t.visible(b) && t.inside(b, "#twod12-hud"), [t.box(b), t.box("#twod12-hud")]);
        await t.click(go); await t.until(() => t.who("Durgan").col >= 11, { soft: true, timeout: 5000 }); await t.until(() => !t.who("Durgan").token.movementAnimationPromise, { what: "his token at rest" }); await t.sleep(300); t.equal("he stops after 4 squares, in a straight line", at(t, "Durgan"), "11,9"); t.near("his token is drawn there", t.who("Durgan").token.x, 1100); t.check("the bar is gone", !t.$(".twod12-chargebar"));
        await t.sleep(600); t.equal("the Setup's squares are free: 1 AP of his 4", t.ap("Durgan"), 3);
      } },
      { claim: "w949-paladin-looks#2", text: "a click on the \"=\" beside Undo opens the report, with a Guard line that can be read", kind: "auto", async run(t) {
        const r = await t.shared.report(); t.check("the report is closed at first", !r.panel().classList.contains("open") && !t.visible(r.panel()), t.box(r.panel())); t.check("the = is right before Undo", r.eq.nextElementSibling?.dataset.twod12 === "ccUndo", r.eq.nextElementSibling?.outerHTML?.slice(0, 120)); await t.click(r.eq); await t.sleep(250);
        t.check("a click opens it", r.panel().classList.contains("open") && t.visible(r.panel()), t.box(r.panel())); const l = [...r.panel().querySelectorAll(".cc-lgl")], g = t.need(l.find(x => /^Guard/.test(words(x))), "the Guard line"); t.equal("he took the 6 left", r.took, 6); t.check("Guard \u22124", /^Guard \u22124/.test(words(g)), words(g)); t.check("on the screen", t.visible(g) && t.inView(g), t.box(g)); t.readable("the Guard line", g);
        for (const look of ["modern", "classic"]) for (const theme of ["dark", "light"]) { await t.look(look); await t.theme(theme); await t.sleep(200); const n = t.need(r.panel().querySelector(".cc-lgl.gd > b"), "the Guard line's number"), other = t.need(r.panel().querySelector(".cc-lgl:not(.gd) > b"), "another line's number"), [red, , blue] = (t.css(n, "color").match(/[\d.]+/g) ?? []).map(Number); t.check(`${look}, ${theme}: the number is blue, the others aren't`, blue > red + 20 && t.css(other, "color") !== t.css(n, "color"), [t.css(n, "color"), t.css(other, "color")]); t.readable(`${look}, ${theme}: the number`, n); }
      } },
      { claim: "w949-paladin-looks#2", kind: "look", text: "the Guard line is easy to find in the damage's report", question: "No chat, no relat\u00f3rio que abriu no cart\u00e3o de dano do Durgan, a linha \"Guard\" tem agora o n\u00famero em azul. Ficou bom?", async run(t) { const r = await t.shared.report(); await t.click(r.eq); await t.sleep(250); r.panel().scrollIntoView?.({ block: "center" }); t.check("the report is open", r.panel().classList.contains("open")); } }
    ]
  },

  "n877-battering-charge": {
    async setup(t) {
      await t.spawn("Thaugrim (level 1)", { col: 8, row: 9, name: "Thaugrim" }); await t.spawn("Orc Warrior", { col: 11, row: 9, name: "Orc" }); await t.spawn("Sylwen (level 1)", { col: 20, row: 13, name: "Sylwen" }); await hush(t); await t.combat(null, { order: ["Thaugrim", "Orc", "Sylwen"] }); await t.turnOf("Thaugrim");
      const pick = () => t.$(".twod12-chargebar");
      /** Charge used on the orc: its picker on the map. */
      t.shared.charge = async () => { await anew(t, "Thaugrim", "Charge"); const c = t.who("Thaugrim").combatant; if (c.getFlag(F, "charge")) await c.unsetFlag(F, "charge"); await t.select("Thaugrim"); await t.target("Orc"); const u = await t.use("Thaugrim", "Charge", { wait: 2500 }); if (u.window) await t.click(t.need(t.$("[data-act=roll]", u.window.element), "its Roll button")); const b = await t.until(pick, { what: "the Charge's picker" }); await t.sleep(250); return { b, go: t.need(t.$(".lb-w-go", b), "its Charge button"), text: words(b) }; };
      t.shared.leave = async () => { const b = pick(); if (b) await t.click(t.need(t.$(".lb-give", b), "Give up")); await t.until(() => !pick(), { what: "the picker gone" }); await t.sleep(250); };
      t.shared.lines = async el => ({ text: words(el), chips: chips(el) });
    },
    parts: [
      { claim: "n877-battering-charge#1", text: "an enemy 2 squares away: the picker accepts it and draws its line to the orc; 5 squares are farther than his Speed", kind: "auto", async run(t) {
        const INK = (await t.system("mapmark")).INK, c = await t.shared.charge(); t.check("2 squares are accepted", !c.go.disabled && /2 to 4 sq/.test(c.text), c.text); const dots = sorted(shapesNow(t).filter(s => s.kind === "circle" && s.fill === INK && s.r < 20).map(s => `${s.x / GS - 0.5},${s.y / GS - 0.5}`)); t.equal("the line's two squares are drawn, from him to the orc", dots, ["10,9", "9,9"]); t.check("the picker is on the screen", t.visible(c.b) && t.visible(c.go), t.box(c.b)); await t.shared.leave();
        await put(t, "Orc", 14, 9); const f = await t.shared.charge(); t.check("5 squares away is too far (Speed 4, no +2)", f.go.disabled && /Too far/.test(f.text), f.text); await t.shared.leave();
      } },
      { claim: "n877-battering-charge#flow", text: "an ally on the line: the picker accepts it for 1 more square", kind: "auto", timeout: 45000, async run(t) { await put(t, "Sylwen", 9, 9); await put(t, "Orc", 12, 9); const a = await t.shared.charge(); t.check("3 squares through her are accepted", !a.go.disabled, a.text); await t.shared.leave(); await put(t, "Orc", 13, 9); const b = await t.shared.charge(); t.check("4 squares are too many with her space", b.go.disabled, b.text); await t.shared.leave(); await put(t, "Sylwen", 20, 13); } },
      { claim: "n877-battering-charge#3", text: "the Charge's Basic Attack on a Bloodied orc: its card has the Pushed and Prone lines, each with its button", kind: "auto", timeout: 45000, async run(t) {
        await put(t, "Orc", 11, 9); await t.health("Orc", { bloodied: true }); const c = await t.shared.charge(); await t.click(c.go); await t.until(() => at(t, "Thaugrim") === "10,9", { what: "Thaugrim beside the orc", timeout: 5000 }); await t.openChat(); await t.select("Thaugrim");
        const old = new Set(t.messages().map(m => m.id)); await t.click(await t.until(() => t.$('#twod12-hud [data-hud="chargeuse"]'), { what: "the Charge's Basic Attack on the HUD", timeout: 5000 })); await t.roll({ tier: 3 });
        const m = await t.until(() => t.messages().find(x => !old.has(x.id) && x.getFlag(F, "action")), { what: "its card" }), el = await t.until(() => t.cardEl(m), { what: "its card in the chat" }), s = words(el), l = chips(el), chip = re => l.find(x => re.test(words(x)));
        t.check("Pushed 1 on Tier 2 or 3", /On Tier 2 or 3, the target is Pushed 1/.test(s), s.slice(0, 500)); t.check("Prone on Tier 3", /On Tier 3, the target is Prone/.test(s), s.slice(0, 500)); el.scrollIntoView?.({ block: "end" }); await t.sleep(200);
        t.check("the Pushed button is drawn", !!chip(/Pushed 1/) && t.visible(chip(/Pushed 1/)), l.map(words)); t.check("the Prone button is drawn", !!chip(/Prone/) && t.visible(chip(/Prone/)), l.map(words));
      } },
      { claim: "n877-battering-charge#flow", text: "Basic Attack from the HUD: neither line on its card", kind: "auto", async run(t) { await put(t, "Thaugrim", 10, 9); await put(t, "Orc", 11, 9); await anew(t, "Thaugrim", "Basic Attack"); await t.openChat(); await t.select("Thaugrim"); await t.target("Orc"); await t.use("Thaugrim", "Basic Attack", { tier: 3 }); const m = await t.until(() => actCard(t), { what: "its card" }), s = words(await t.until(() => t.cardEl(m), { what: "its card in the chat" })); t.check("neither Pushed nor Prone", /Basic Attack/.test(s) && !/Pushed/.test(s) && !/Prone/.test(s), s.slice(0, 400)); } }
    ]
  },

  "n864-squares": {
    async setup(t) {
      await t.spawn("Ragde (level 1)", { col: 8, row: 9, name: "Ragde" }); await t.spawn("Orc Warrior", { col: 11, row: 9, name: "Orc" }); await t.give("Ragde", "Stonebind Grit"); await hush(t, ["Living Stone"]); await t.combat(null, { order: ["Ragde", "Orc"] }); await t.turnOf("Ragde"); await t.setAP("Ragde", 4); await t.openChat();
      const aimed = () => sorted([...game.user.targets].map(k => k.document.name)).join();
      /** A button of a chat card pressed: the Region it put on the map. No window may open, and the targets stay. */
      t.shared.chip = async (m, re, label) => {
        const el = await t.until(() => t.cardEl(m), { what: "the card in the chat" }), b = t.need(chips(el).find(x => re.test(words(x))), `the card's button ${re}`), had = new Set(many(t.scene.regions).map(r => r.id)), open = new Set(foundry.applications.instances.keys()), before = aimed();
        await t.click(b); const r = await t.until(() => many(t.scene.regions).find(x => !had.has(x.id)), { what: `${label} on the map` }); await t.sleep(200); t.equal(`${label}: no window opened`, [...foundry.applications.instances].filter(([id]) => !open.has(id)).map(([id, a]) => `${id} (${a.title ?? ""})`), []);   // the new ones by name: the roll window of the Action may still be closing, so a count says nothing
        t.check(`${label}: nothing to place`, !bar(t)); t.check(`${label}: the targets stay`, before && aimed() === before, [before, aimed()]); return r;
      };
      t.shared.hard = r => many(r.behaviors).some(b => b.type === "modifyMovementCost" && Number(b.system?.difficulties?.walk) === 2);
    },
    parts: [
      { claim: "n864-squares#1", text: "Stonebind Grit's button on its card: the orc's square is Difficult Terrain, drawn on the map, for 2 rounds", kind: "auto", async run(t) { await gate(t, "Ragde", "Earth Gate"); await t.select("Ragde"); await t.target("Orc"); await t.use("Ragde", "Stonebind Grit", { wait: 3000 }); await answer(t); const m = await t.until(() => t.messages().findLast(x => x.getFlag(F, "action") && /Stonebind/.test(x.content)), { what: "its card" }), r = await t.shared.chip(m, /Difficult Terrain/, "the stone"); await onMap(t, "the stone", r, ["11,9"]); t.check("Difficult Terrain, 2 rounds", t.shared.hard(r) && r.getFlag(F, "remaining") === 2, [t.shared.hard(r), r.getFlag(F, "remaining")]); } },
      { claim: "n864-squares#flow", text: "Living Stone used against the orc's Strike: its button makes Ragde's own square Difficult Terrain", kind: "auto", timeout: 45000, async run(t) {
        await t.turnOf("Orc"); await put(t, "Orc", 9, 9); const h = await t.hit("Orc", "Ragde", 6); await react(t, "Living Stone"); await answer(t, { wait: 2500 }); const m = await t.until(() => t.messages().findLast(x => x.getFlag(F, "action") && /Living Stone/.test(x.content)), { what: "Living Stone's card", timeout: 6000 }); await t.until(() => h.landed, { soft: true, timeout: 5000 });
        await t.select("Ragde"); await t.target("Orc"); const r = await t.shared.chip(m, /Difficult Terrain/, "his square"); t.equal("Ragde's own square", squaresOf(r), ["8,9"]); t.check("it is Difficult Terrain", t.shared.hard(r));
      } },
      { claim: "n864-squares#flow", text: "a Critical of Elemental Blast with the Fire Gate: its button burns the orc's square, [HT: Turn] 2 Fire for 1 round", kind: "auto", timeout: 45000, async run(t) {
        await put(t, "Orc", 11, 9); await t.turnOf("Ragde"); await t.setAP("Ragde", 4); await gate(t, "Ragde", "Fire Gate"); await t.select("Ragde"); await t.target("Orc"); await t.use("Ragde", "Elemental Blast (Fire)", { tier: 4 }); const m = await t.until(() => t.messages().findLast(x => x.getFlag(F, "action") && /Elemental Blast/.test(x.content)), { what: "its card" });
        const r = await t.shared.chip(m, /HT: Turn/, "the fire"), ht = r.getFlag(F, "zone")?.inside?.find(x => x.row === "hazardousTerrain"); t.equal("the orc's square", squaresOf(r), ["11,9"]); t.check("[HT: Turn] 2 Fire, 1 round", ht?.patterns?.join() === "turn" && ht.damage.map(d => `${d.dice} ${d.subtype}`).join() === "2 Fi" && r.getFlag(F, "remaining") === 1, [ht, r.getFlag(F, "remaining")]);
      } },
      { claim: "n864-squares#flow", after: "n864-squares#1", text: "the combat ended: every such square is gone from the map", kind: "auto", async run(t) { const n = many(t.scene.regions).length; await t.fight.delete(); await t.until(() => !many(t.scene.regions).length, { soft: true, timeout: 4000 }); t.check("there were some, and none is left", n > 0 && !many(t.scene.regions).length, [n, many(t.scene.regions).map(r => r.name)]); } }
    ]
  },

  "merge-ot-zone": {
    async setup(t) {
      await t.spawn("Ragde (level 1)", { col: 7, row: 9, name: "Ragde" }); await t.spawn("Goblin Sneak", { col: 17, row: 9, name: "Goblin" }); await hush(t); await t.combat(null, { order: ["Ragde", "Goblin"] }); await t.turnOf("Ragde"); await t.setAP("Ragde", 4); await gate(t, "Ragde", "Fire Gate");
      t.shared.blast = async () => { await anew(t, "Ragde", "Elemental Blast (Fire)"); await t.select("Ragde"); await t.target("Goblin"); const u = await t.use("Ragde", "Elemental Blast (Fire)", { wait: 5000 }), el = t.need(u.window, "its roll window").element; await t.sleep(300); await unfold(t, el); const s = words(el); await t.closeWindow("rolldlg"); await t.untarget(); return s; };
    },
    parts: [
      { claim: "merge-ot-zone#1", text: "Heat Shimmer placed by a click: a 2 Burst on the map for 1 round, whose card under the mouse says Everyone: [OT: Obscured]", kind: "auto", async run(t) {
        t.shared.clear = await t.shared.blast(); await t.setAP("Ragde", 4); await t.select("Ragde"); await area(t, "Ragde", "Heat Shimmer"); await t.mapClick({ x: 12 * GS, y: 9 * GS }); const z = await t.until(() => zones(t)[0], { what: "Heat Shimmer on the map" }); await t.until(() => !bar(t), { what: "the area placed" });
        await onMap(t, "the 2 Burst", z, ["10,8", "10,9", "11,7", "11,8", "11,9", "11,10", "12,7", "12,8", "12,9", "12,10", "13,8", "13,9"]); t.equal("for 1 round", z.getFlag(F, "remaining"), 1);
        await t.mapMove(12, 9); await t.sleep(200); const e = t.$(".twod12-zonetip"), s = words(e); t.check("its card shows under the mouse", !!e && t.visible(e) && t.inView(e), e ? t.box(e) : "no card"); t.check("Everyone, [OT: Obscured], 1 round", /^Heat Shimmer ?Everyone:? ?\[OT: Obscured\].*1 round$/.test(s), s);
      } },
      { claim: "merge-ot-zone#2", after: "merge-ot-zone#1", text: "the goblin beyond it is Obscured in the roll window, by Heat Shimmer [OT]; along the area's corner it is Clear", kind: "auto", timeout: 45000, async run(t) {
        const P = await t.system("senses"), see = () => P.perceive(t.who("Ragde").token, t.who("Goblin").token), now = see(); t.check("he perceives it as Obscured, the reason names Heat Shimmer [OT]", now.level === "obscured" && /Heat Shimmer \[OT\]/.test(now.why), now); const w = await t.shared.blast(); t.check("the roll window says so, and didn't before", /Obscured/.test(w) && !/Obscured/.test(t.shared.clear), w.slice(0, 400));
        await put(t, "Ragde", 8, 9); await put(t, "Goblin", 13, 4); t.equal("a line that only touches its corners: Clear", see().level, "clear"); t.check("so does the window", !/Obscured/.test(await t.shared.blast())); await put(t, "Ragde", 8, 10); await put(t, "Goblin", 13, 5); t.equal("one square over, through it: Obscured", see().level, "obscured");
      } }
    ]
  },

  "heat-shimmer-damage": {
    async setup(t) { await t.spawn("Ragde (level 1)", { col: 14, row: 9, name: "Ragde" }); await t.spawn("Goblin Sneak", { col: 13, row: 9, name: "Goblin" }); await hush(t); await t.combat(null, { order: ["Ragde", "Goblin"] }); await t.turnOf("Ragde"); await t.setAP("Ragde", 4); await gate(t, "Ragde", "Fire Gate"); },
    parts: [
      { claim: "heat-shimmer-damage#flow", text: "Heat Shimmer placed over the goblin: it has Shimmering Heat", kind: "auto", async run(t) { t.check("not before", !fxOf(t, "Goblin", "Shimmering Heat")); await area(t, "Ragde", "Heat Shimmer"); await t.mapClick({ x: 12 * GS, y: 9 * GS }); const z = await t.until(() => zones(t)[0], { what: "Heat Shimmer on the map" }); t.check("it covers the goblin", squaresOf(z).includes("13,9"), squaresOf(z)); await t.until(() => fxOf(t, "Goblin", "Shimmering Heat"), { soft: true }); t.check("Shimmering Heat on it", !!fxOf(t, "Goblin", "Shimmering Heat"), many(t.who("Goblin").actor.effects).map(e => e.name)); } },
      { claim: "heat-shimmer-damage#2", after: "heat-shimmer-damage#flow", text: "the goblin's Basic Attack from the HUD: in the chat, the attack's card, then a [V] 2 Fire damage card on it from Ragde", kind: "auto", async run(t) {
        await t.turnOf("Goblin"); await t.openChat(); await t.select("Goblin"); await t.target("Ragde"); await t.use("Goblin", "Basic Attack", { tier: 1 }); const hot = () => dmgCards(t).find(c => /Shimmering Heat/.test(c.name)), c = await t.until(hot, { what: "the heat's damage card", timeout: 7000 });
        t.check("[V] 2 Fire on the goblin, from Ragde", c.hits === "V 2 Fi" && c.rows.join() === "Goblin" && c.origin === t.who("Ragde").actor.uuid, [c.hits, c.rows, c.origin]); await t.until(() => t.cardEl(c.msg), { what: "that card in the chat" }); await t.sleep(300); const a = t.need(t.messages().find(m => m.getFlag(F, "action")), "the attack's card"), ids = t.$$("[data-message-id]", t.need(t.cardEl(a), "the attack's card in the chat").parentElement).map(e => e.dataset.messageId);
        t.check("after the attack's card in the chat", ids.includes(a.id) && ids.indexOf(c.msg.id) > ids.indexOf(a.id), ids.length); t.check("both are drawn", t.box(t.cardEl(a)).height > 20 && t.box(t.cardEl(c.msg)).height > 20, [t.box(t.cardEl(a)), t.box(t.cardEl(c.msg))]);
      } },
      { claim: "heat-shimmer-damage#flow", after: "heat-shimmer-damage#flow", text: "it Advances out of the area: no damage card, and the Effect goes", kind: "auto", async run(t) { await t.turnOf("Goblin"); await anew(t, "Goblin"); await walk(t, "Goblin", [[0, 1], [0, 2], [0, 3]]); await t.until(() => !fxOf(t, "Goblin", "Shimmering Heat"), { soft: true }); await t.sleep(600); t.equal("it moved out", at(t, "Goblin"), "13,12"); t.equal("1 AP", t.ap("Goblin"), 3); t.check("the Effect is gone", !fxOf(t, "Goblin", "Shimmering Heat")); t.equal("no damage card", dmgCards(t).map(c => c.name), []); } }
    ]
  },

  "n869-heat-haze-cover": {
    async setup(t) {
      await t.spawn("Orc Warrior", { col: 8, row: 9, name: "Orc" }); await t.spawn("Ragde (level 1)", { col: 9, row: 9, name: "Ragde" }); await t.spawn("Durgan (level 1)", { col: 10, row: 9, name: "Durgan" }); await hush(t); await t.combat(null, { order: ["Ragde", "Orc", "Durgan"] }); await t.turnOf("Ragde"); await t.setAP("Ragde", 4); await gate(t, "Ragde", "Fire Gate");
      t.shared.smoke = () => fxOf(t, "Ragde", "Heat Haze (Smoke)");
      /** The orc's Barbed Javelin at Durgan: its roll window's cover line. */
      t.shared.cover = async () => { await t.select("Orc"); await t.target("Durgan"); const u = await t.use("Orc", "Barbed Javelin", { wait: 5000 }), el = t.need(u.window, "its roll window").element; await t.sleep(300); await unfold(t, el); const l = t.$('[data-id="syn:cover"]', el)?.closest(".rd-line"), r = { text: words(l), seen: !!l && t.visible(l) }; await t.closeWindow("rolldlg"); return r; };
    },
    parts: [
      { claim: "n869-heat-haze-cover#1", text: "the 0 AP Version, from the roll dialog and from the HUD: no Area to place, and the smoke is on Ragde", kind: "auto", async run(t) {
        // never used live while the installed code still starts itself over (bugs-C.md, 1): the tab would freeze
        let src = ""; try { const r = await fetch(foundry.utils.getRoute("systems/twod12/module/actions.mjs")); src = r.ok ? await r.text() : ""; } catch (e) { src = ""; } if (!src) t.skip("the installed actions.mjs could not be read, so the 0 AP Version is not tried"); if (src.includes("!item.noAreaAp")) t.skip("known bug: Heat Haze 0 AP never ends");
        const ok = async label => { await t.until(() => t.shared.smoke(), { soft: true }); t.check(`${label}: the smoke is on Ragde`, !!t.shared.smoke()); t.check(`${label}: nothing to place`, !bar(t) && !zones(t).length); await t.shared.smoke()?.delete(); await anew(t, "Ragde", "Heat Haze"); };
        await t.select("Ragde"); const u = await t.use("Ragde", "Heat Haze", { via: "code", wait: 4000 }), el = t.need(u.window, "its roll window").element; await t.click(t.need(t.$('[data-act=ver][data-ap="0"]', el), "its 0 AP Version")); t.check("no Area button in the dialog", !t.$('[data-act="place"]', el)); await t.click(t.need(t.$("[data-act=roll]", el), "its Use button")); await ok("from the dialog");
        await t.select("Ragde"); await t.use("Ragde", "Heat Haze", { ap: 0 }); await answer(t); await ok("from the HUD");
      } },
      { claim: "n869-heat-haze-cover#2", text: "with the smoke on Ragde between them, the orc's dialog shows Medium cover, 2 Banes; without it, Low", kind: "auto", timeout: 45000, async run(t) { await t.select("Ragde"); await t.put("Ragde", "Heat Haze (Smoke)", { origin: "Ragde" }); await t.turnOf("Orc"); const m = await t.shared.cover(); t.check("Medium cover, 2 Banes", /^\u25bc2 ?Medium cover/.test(m.text), m.text || "no cover line"); t.check("the line is seen in the dialog", m.seen); await t.need(t.shared.smoke(), "the smoke").delete(); await t.sleep(300); const l = await t.shared.cover(); t.check("the Effect removed: Low cover, 1 Bane", /^\u25bc1 ?Low cover/.test(l.text), l.text || "no cover line"); } },
      { claim: "n869-heat-haze-cover#flow", text: "the 1 AP Version still places its 2 Emanation", kind: "auto", async run(t) { await t.turnOf("Ragde"); await anew(t, "Ragde", "Heat Haze"); if (!fxOf(t, "Ragde", "Fire Gate")) await gate(t, "Ragde", "Fire Gate"); await t.select("Ragde"); await area(t, "Ragde", "Heat Haze", { ap: 1 }); t.check("its bar says 2 Emanation", /2 Emanation/.test(words(bar(t))), words(bar(t))); await t.click(t.need(t.$(".lb-main", bar(t)), "the bar's button")); const z = await t.until(() => zones(t)[0], { what: "the haze on the map" }), s = squaresOf(z); t.check("2 squares around him", s.includes("7,9") && s.includes("11,9") && !s.includes("6,9"), s.join(" ")); } }
    ]
  },

  "batch-b-motion-perf": {
    async setup(t) {
      await t.spawn("Aveline (level 1)", { col: 11, row: 9, name: "Aveline" }); await t.spawn("Orc Warrior", { col: 9, row: 9, name: "Orc" }); await t.spawn("Durgan (level 1)", { col: 10, row: 9, name: "Durgan" }); await hush(t, ["Shield of Faith"]); await t.combat(null, { order: ["Aveline", "Orc", "Durgan"] }); await t.turnOf("Aveline");
      await t.select("Aveline"); await t.target("Orc"); await t.use("Aveline", "Judge", { wait: 2500 }); await answer(t); await t.sleep(500); await t.turnOf("Orc"); const S = t.shared; S.rx = () => t.messages(0).findLast(m => { const s = m.getFlag(F, "rx"); return s && !s.done && s.rows?.some(r => r.itemName === "Shield of Faith" && r.state === "wait"); });
      /** The orc's Strike would damage Durgan: Shield of Faith is offered, and waits. */
      S.offer = async () => { const h = await t.hit("Orc", "Durgan", 3, { wait: 300 }); await t.until(S.rx, { what: "Shield of Faith offered", timeout: 6000 }); await t.sleep(300); return h; };
      S.pass = async h => { const m = S.rx(), row = m.getFlag(F, "rx").rows.find(r => r.itemName === "Shield of Faith" && r.state === "wait").i; await t.click(t.need(t.cardEl(m)?.querySelector(`[data-twod12="rxPass"][data-row="${row}"]`) ?? t.$(`[data-k="rxPass"][data-msg="${m.id}"][data-row="${row}"]`), "its Pass button")); await t.until(() => !S.rx() && h.landed, { what: "the damage landed", timeout: 6000 }); };
      S.layer = () => many(canvas.interface?.children).find(c => (c.name ?? c.label) === "twod12-rxoverlay" && !c.destroyed) ?? null;
      S.all = async () => { for (const n of ["Hindered", "Slowed", "Deafened"]) await t.put("Orc", n); const L = await t.system("lightoverlay"); L.toggle(true); t.onCleanup(() => L.toggle(false)); };
    },
    parts: [
      { claim: "batch-b-motion-perf#flow", text: "Shield of Faith offered rings the bell twice; with \"Hit and collision sounds\" off it is silent", kind: "auto", timeout: 45000, async run(t) {
        const S = t.shared, AC = t.need(globalThis.AudioContext ?? globalThis.webkitAudioContext, "the browser's AudioContext"), rec = t.record(t.need([AC.prototype, Object.getPrototypeOf(AC.prototype)].find(p => p && Object.hasOwn(p, "createOscillator")), "the browser's oscillators"), "createOscillator"), hz = () => rec.calls.map(c => Math.round(c.value.frequency.value)); await t.openChat();
        const a = await S.offer(); await t.until(() => hz().includes(523), { soft: true, timeout: 1500 }); t.check("the bell, G4 then C5", hz().includes(392) && hz().includes(523), hz()); await S.pass(a);
        await t.setting("combatSfx", false); rec.calls.length = 0; const b = await S.offer(); await t.sleep(600); t.equal("off: no sound at all", rec.calls.length, 0); await S.pass(b);
      } },
      { claim: "batch-b-motion-perf#2", text: "panning with the discs, the light levels and the Reaction arrow on: as smooth as without them, the arrow's drawing the same", kind: "auto", timeout: 45000, async run(t) {
        const S = t.shared, stats = l => { const g = l.slice(1).map((x, i) => x.at - l[i].at).sort((a, b) => a - b); return { mid: Math.round(g[Math.floor(g.length / 2)] * 10) / 10, slow: Math.round(g[Math.floor(g.length * 0.95)] ?? 0), worst: Math.round(g.at(-1) ?? 0), n: g.length }; };
        const pan = async fn => { let k = 0; return t.sample(() => { k++; canvas.pan({ x: 1500 + 500 * Math.sin(k / 25), y: 1000, scale: 0.7 }); return fn?.(); }, 4000); }; await t.select("Aveline"); const plain = stats(await pan()); await S.all(); await S.offer(); await t.sleep(500);
        const top = t.need(S.layer(), "the Reaction's drawing on the map").children[0]; t.need(top, "the arrow in that drawing"); const log = await pan(() => { const l = S.layer(); return l?.children?.length && l.visible !== false && l.alpha === 1 ? (l.children[0] === top && !top.destroyed ? "same" : "again") : "gone"; }), full = stats(log), again = log.filter(x => x.value === "again").length; t.note(`frames without: ${JSON.stringify(plain)}; with all of it: ${JSON.stringify(full)}; the arrow is another drawing than at first in ${again} of ${log.length}`);
        t.check("the arrow is there in every frame while the map moves", log.every(x => x.value !== "gone"), `gone in ${log.filter(x => x.value === "gone").length} of ${log.length} frames`); t.check("the usual frame is as short as without them", full.mid <= plain.mid * 1.5 + 4, [plain, full]); t.check("no stop of a fourth of a second", full.worst < Math.max(250, plain.worst * 2), [plain, full]);
        const [h] = await Promise.all([t.sample(() => 0, 2500), (async () => { for (let i = 0; i < 2; i++) for (const n of ["Orc", "Durgan", "Aveline"]) await t.mapMove(n); })()]), over = stats(h); t.check("nor while the mouse goes over the tokens", over.worst < Math.max(250, plain.worst * 2), over);
      } },
      { claim: "batch-b-motion-perf#3", text: "at zoom 0.6, 1 and 2 the Reaction's words keep their size on the screen and stay whole, at their token", kind: "auto", async run(t) {
        const S = t.shared; await S.offer(); const seen = []; for (const z of [0.6, 1, 2]) { const c = t.who("Aveline").center; canvas.pan({ x: c.x, y: c.y + 150 / z, scale: z }); await t.sleep(500); const w = t.need(t.drawn(t.need(S.layer(), "the Reaction's drawing"), { deep: 5 }).find(d => /Shield of Faith/.test(d.obj.text)), "the words Shield of Faith on the map"), k = t.toScreen(c); seen.push({ z, h: Math.round(w.box.height * 10) / 10, dx: Math.round(Math.abs(w.box.x - k.x)), dy: Math.round(k.y - w.box.y), whole: w.box.left >= 0 && w.box.top >= 0 && w.box.right <= innerWidth && w.box.bottom <= innerHeight && w.visible, half: 50 * z }); }
        t.check("about the same size at each zoom (0.9 and 1.2 of it at the ends: mapmark.mjs zoomScale)", seen.every(s => Math.abs(s.h - seen[1].h) <= seen[1].h * 0.25 && s.h >= 9), seen); t.check("over its token, whole on the screen", seen.every(s => s.whole && s.dx <= 120 && s.dy > 0 && s.dy <= s.half + 150), seen);
      } },
      { claim: "batch-b-motion-perf#1", kind: "look", text: "the Reaction chime sounds like a small bronze bell", question: "Ligue o som. A cada 3 segundos toca o aviso de Rea\u00e7\u00e3o: ele parece um sininho de bronze?", async run(t) { const H = await t.system("hud"); await t.shared.offer(); for (let i = 0; i < 2; i++) { await t.sleep(2200); H.chime(); } t.check("the Reaction is offered", !!t.shared.rx()); const again = setInterval(() => H.chime(), 3000); t.onCleanup(() => clearInterval(again)); } },
      { claim: "batch-b-motion-perf#2", kind: "look", text: "nothing flickers while the map moves and zooms", question: "O mapa andou e deu zoom sozinho. A seta da Rea\u00e7\u00e3o, os textos em cima dos tokens e as cores de luz ficaram firmes, sem piscar nem passar um por cima do outro? (Pode mover o mapa para ver de novo.)", timeout: 45000, async run(t) { const S = t.shared; await t.darkness(1); await t.light(10, 9, { bright: 3, dim: 6 }); await S.all(); if (!S.rx()) await S.offer(); let k = 0; const over = new Set(), places = new Map(); let last = 0;
        /** The words of the marks on the map, each with its box on the screen: is one over another, and does one change its place while the zoom's step is the same? */
        let broke = ""; const MK = await t.system("mapmark"), read = () => { if (k % 6) return; const step = MK.zoomScale(), still = step === last; last = step; if (!still) return;   // (a step's new drawing comes a frame later)
          const rising = new Set(marksNow(t, MK.Z.FLOAT)), l = marksNow(t).filter(o => !rising.has(o) && typeof o.text === "string" && /[a-z]/i.test(o.text) && o.worldVisible !== false && !(o.worldAlpha <= 0.05)).map(o => { const b = o.getBounds(), p = canvas.canvasCoordinatesFromClient({ x: b.x + b.width / 2, y: b.y + b.height / 2 }); return { w: o.text, b, p }; }); l.forEach((a, i) => l.slice(i + 1).forEach(c => { if (a.b.x + 2 < c.b.x + c.b.width && c.b.x + 2 < a.b.x + a.b.width && a.b.y + 2 < c.b.y + c.b.height && c.b.y + 2 < a.b.y + a.b.height) over.add(`${a.w} x ${c.w}`); })); for (const [i, a] of l.entries()) { const id = `${a.w} (${l.slice(0, i).filter(c => c.w === a.w).length + 1}) at size ${Math.round(step * 100) / 100}`; places.set(id, [...(places.get(id) ?? []), a.p]); } }, look = () => { try { read(); } catch (e) { broke ||= `${e.message}`; } };
        await t.sample(() => { k++; canvas.pan({ x: 1050 + 350 * Math.sin(k / 30), y: 950, scale: 0.8 }); look(); }, 5000); await t.sample(() => { k++; canvas.pan({ x: 1050, y: 950, scale: 1.2 + 0.6 * Math.sin(k / 40) }); look(); }, 5000); t.check("some words were read", places.size > 0 && !broke, broke || "none was found"); t.check("no words over other words", !over.size, [...over].slice(0, 4)); const moved = [...places].map(([id, l]) => ({ id, by: Math.round(Math.max(...["x", "y"].map(c => Math.max(...l.map(p => p[c])) - Math.min(...l.map(p => p[c]))))) })).filter(m => m.by > 8); t.check("each keeps its place while the zoom's step is the same", !moved.length, moved.slice(0, 3)); canvas.pan({ x: 1050, y: 1050, scale: 0.9 }); t.check("the Reaction is on the map", !!S.layer()?.children?.length); } }
    ]
  },

  "fx5-zone-light": {
    async setup(t) {
      await t.spawn("Kaela (level 1)", { col: 8, row: 8, name: "Kaela" }); await t.spawn("Aveline (level 1)", { col: 16, row: 8, name: "Aveline" }); await t.spawn("Orc Warrior", { col: 17, row: 8, name: "Orc" }); await hush(t); await t.combat(null, { order: ["Kaela", "Aveline", "Orc"] }); await t.turnOf("Kaela"); await t.setAP("Kaela", 4);
      /** The Effect's window, on its Details tab: a press on what this selector finds. */
      t.shared.edit = async re => { const w = await t.window(re, { timeout: 6000 }); await t.sleep(300); const tab = t.$('[data-tab-target="details"]', w.element); if (tab) await t.click(tab); return { w, press: async sel => { await t.click(await t.until(() => t.$(sel, w.element), { what: `the editor's ${sel}` })); await t.sleep(300); } }; };
    },
    parts: [
      { claim: "fx5-zone-light#1", text: "a double-click on Burning Ground opens its Effect; a Difficult Terrain row added there is on the map at once", kind: "auto", timeout: 45000, async run(t) {
        await area(t, "Kaela", "Burning Ground", { ap: 2 }); await t.mapClick({ x: 12 * GS, y: 11 * GS }); const z = await t.until(() => zones(t)[0], { what: "Burning Ground on the map" }); await t.until(() => !bar(t), { what: "the area placed" }); const hard = () => z.getFlag(F, "zone").inside.filter(r => r.row === "difficultTerrain" && !r.when).length, was = [squaresOf(z), z.getFlag(F, "zone").originUuid, z.getFlag(F, "remaining")]; t.equal("no Difficult Terrain at first", hard(), 0);
        await t.turnOf("Orc"); await put(t, "Orc", 10, 11); const two = [[1, 0], [2, 0]], price = () => t.measure("Orc", two).cost, free = price(); canvas.regions.activate?.({ tool: "select" }); t.onCleanup(() => canvas.tokens.activate()); await t.sleep(300); await t.mapClick({ x: 11.5 * GS, y: 10.5 * GS }, { double: true }); const by = await t.until(() => t.windowOf(/Burning Ground/), { soft: true, timeout: 4000 });
        t.check("the double-click opens the Effect, not Foundry's Region window", !!by && !t.windowOf(/Region/), by ? "" : "no window"); if (!by) await (await t.system("areafx")).openZoneEffect(z);
        const e = await t.shared.edit(/Burning Ground/); await e.press('[data-fr="addmenu"][data-ws="@rows:zone.inside"]'); await e.press('[data-fr="addrow"][data-v="difficultTerrain"]'); await t.until(hard, { what: "the new row on the area", soft: true });
        t.equal("the area has the row", hard(), 1); t.equal("its squares, origin and rounds stay", [squaresOf(z), z.getFlag(F, "zone").originUuid, z.getFlag(F, "remaining")], was); if (!t.equal("each of its squares costs the orc 1 more", [free, price()], [2, 4])) await t.rulerWhy("Orc", two);
      } },
      { claim: "fx5-zone-light#2", text: "Smite's light (Afterglow) opened from the dock of the orc it hit, Bright 2 to 3: the token's light grows on the map", kind: "auto", timeout: 45000, async run(t) {
        const o = t.who("Orc"), src = () => many(canvas.effects?.lightSources).find(s => s.object === o.token) ?? null; await t.turnOf("Aveline"); await t.setAP("Aveline", 4); await put(t, "Orc", 17, 8); await t.darkness(1); await t.select("Aveline"); await t.target("Orc"); await t.use("Aveline", "Smite", { ap: 3, tier: 2 }); const fx = await t.until(() => fxOf(t, "Orc", "Afterglow"), { what: "Afterglow on the orc", timeout: 7000 });
        await t.until(() => o.doc.light.bright > 0, { what: "its light" }); await t.sleep(300); t.equal("Bright 2 at first", o.doc.light.bright, 2); const wide = src()?.data?.bright; await t.select("Orc"); await t.click(await t.until(() => t.$(`#twod12-effects [data-effect-id="${fx.id}"]`), { what: "Afterglow in the orc's dock" })); const e = await t.shared.edit(/Afterglow/);
        const plus = '[data-fr="step"][data-f="light.bright"][data-d="1"]'; if (!t.$(plus, e.w.element)) { await e.press('[data-fr="open"][data-rid="r1"]'); if (!t.$(plus, e.w.element)) await e.press('[data-fr="line"][data-ln="p:light"]'); } await e.press(plus); await t.until(() => o.doc.light.bright === 3, { soft: true }); await t.sleep(400); t.equal("Bright 3 at once", o.doc.light.bright, 3); t.check("the light on the map is 1 square wider", Math.abs((src()?.data?.bright ?? 0) - wide - GS) < 3, [wide, src()?.data?.bright ?? "no light source on the map"]);
      } }
    ]
  }
};

/* What a setup keeps in t.shared runs in the later parts, whose `t` is another one: a setup gets a `t` that is always the running part's. */
let now = null; const live = new Proxy({}, { get: (x, k) => now[k] });
for (const r of Object.values(recipes)) { const { setup } = r; r.setup = t => { now = t; return setup(live); }; for (const p of r.parts) { const { run, keep } = p; p.run = t => { now = t; if (!keep) t.onCleanup(shut); return run(t); }; } }
/** A question left open on the map (a part that failed halfway) is closed as Esc does, unless the next part goes on with it (keep). */
async function shut() { for (let i = 0; i < 4 && document.querySelector(".twod12-pickbar, .twod12-chargebar, .twod12-areabar, .twod12-linebar"); i++) { document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true })); await new Promise(ok => setTimeout(ok, 60)); } }
__x.default = recipes;

/** Every folded part of a roll window opened, so that its lines are on the page. */
async function unfold(t, el) { for (let i = 0; i < 12; i++) { const b = t.$$('[data-act="grp"][aria-expanded="false"]', t.$(".application.rolldlg") ?? el)[0]; if (!b) return; await t.click(b); await t.sleep(60); } }
return __x; })(),
/* ======== recipes-d.mjs */ (() => { const __x = {};
// Group D's recipes: a PC's rolls, spells and Conditions. How one is written: README.md, "Writing a recipe"; examples: recipes-demo.mjs.
// What the bench can't show, what is a known bug and what is assumed about Foundry 14: recipes-d.notes.md.
const F = "twod12", KAELA = "Kaela (level 1)", TIRZA = "Tirza (level 1)", RAGDE = "Ragde (level 1)", THAUGRIM = "Thaugrim (level 1)", TOBIN = "Tobin (level 1)", AVELINE = "Aveline (level 1)", DURGAN = "Durgan (level 1)", SYLWEN = "Sylwen (level 1)";
const ORC = "Orc Warrior", ACO = "Ash Acolyte", WOLF = "Wolf", GOBLIN = "Goblin Sneak";

/** Only on the bench (smoke.mjs), never in Foundry: what these recipes need there and _bench.mjs hasn't got (_bench-d.mjs, not in dist). */
const onBench = () => /the bench/.test(game.version), dress = async () => { if (onBench()) await (await import("./_bench-d.mjs")).dress(); };

/* ================================================================ small helpers (t is the part's own) */
const flag = (m, k) => m?.getFlag?.(F, k) ?? null, effectsOf = a => [...(a.effects ?? [])], names = c => effectsOf(c.actor).map(e => e.name), lethal = c => Number(c.actor.system.damage.bodyLethal) || 0, hurt = c => Object.values(c.actor.system.damage).reduce((n, x) => n + (Number(x) || 0), 0);
const has = (c, re) => names(c).some(n => re.test(n)), fx = (c, id) => effectsOf(c.actor).find(e => e.statuses?.has?.(id)) ?? null, up = s => s[0].toUpperCase() + s.slice(1);
/** An element's words as they are written (innerText would give what a style makes of them, such as capitals); tight: with no spaces at all, to compare across elements. */
const say = el => String(el?.textContent ?? "").replace(/\s+/g, " ").trim(), tight = el => String(el?.textContent ?? el ?? "").replace(/\s+/g, "");
/** The open roll window, the newest. One that was just answered stays on the page while Foundry folds it, its buttons dead: windowOf leaves it out (the first real run pressed such a window's Roll, and the Save's own window waited for ever). */
const rolldlg = t => t.windowOf("rolldlg")?.element ?? null, act = (t, q) => t.$(`[data-act=${q}`, rolldlg(t) ?? document.createElement("i"));
/** The button (or link) of these words under an element; a RegExp or the exact words. */
const button = (t, words, root) => [...(root?.querySelectorAll("button, a") ?? [])].find(b => !b.disabled && (words instanceof RegExp ? words.test(say(b)) : say(b) === words)) ?? null;
/** The roll window of this Action, opened by its button in the HUD. */
const open = async (t, who, action, o = {}) => { const r = await t.use(who, action, { wait: 5000, ...o }); return t.need(r.window, `the roll window of ${action}`); };
/** Every folded group of the roll window opened, by its own heading. */
const unfold = async t => { for (let i = 0; i < 9; i++) { const b = t.$('button[data-act="grp"][aria-expanded="false"]', rolldlg(t)); if (!b) return; await t.click(b); await t.frames(1); } };
/** A line of the open roll window: { on, amount, text }, or null. */
const line = (t, name) => { const l = t.$$(".rd-line", rolldlg(t)).find(x => say(t.$(".rd-lname", x)) === name); return l ? { on: l.classList.contains("on") || l.classList.contains("fixed"), amount: say(t.$(".rd-amt", l)), text: say(l) } : null; };
const shut = async t => { await t.closeWindow("rolldlg"); await t.until(() => !rolldlg(t), { what: "the roll window closed" }); };
/** The window's own Roll (or Use), for an Action that asks something on the map next. */
const go = async t => t.click(t.need(t.$("button.rd-go[data-act=roll]", t.need(rolldlg(t), "the roll window")), "the window's Use button"));
/** Presses a button of a card in the chat, once it is there: words, or a selector that begins with "[". */
const press = async (t, msg, what, label = String(what)) => t.click(await t.until(() => { const c = t.cardEl(msg); return c && (typeof what === "string" && what[0] === "[" ? t.$$(what, c).find(b => !b.disabled) : button(t, what, c)); }, { what: `${label} on the card` }));
const cardOf = (t, since, key) => t.messages(since).find(m => flag(m, key)) ?? null, rowOf = (msg, name) => (flag(msg, "saveCard")?.rows ?? []).find(r => r.name === name) ?? null;
/** A spell with a Save used on its target (or placed on the map at `at`, a point): its card. */
async function cast(t, who, action, { at = null, you = false, ap } = {}) {
  const since = t.now(); await open(t, who, action, { ap }); await go(t);
  if (at) { await t.until(() => t.$(".twod12-areabar"), { what: `the bar that places ${action}` }); await t.mapClick(at); }
  if (you) { await t.click(await t.until(() => t.$(".twod12-areabar .lb-you:not(.lb-air)"), { what: "You too on the area's bar" })); await t.click(t.need(t.$(".twod12-areabar .lb-main"), "the bar's Apply")); }
  return t.until(() => cardOf(t, since, "saveCard"), { what: `${action}'s Save card`, timeout: 8000 });
}
/** One creature's Save rolled from the card: its Roll, then the window's Roll with dice for this Tier (a Save's window has no "force"). Answers the Tier that the card has. */
async function save(t, msg, name, tier) {
  const i = (flag(msg, "saveCard")?.rows ?? []).findIndex(r => r.name === name); t.need(i >= 0, `${name}'s row on the Save card`);
  await press(t, msg, `[data-twod12="saveRoll"][data-idx="${i}"]`, `${name}'s Roll`); await t.until(() => rolldlg(t), { what: `${name}'s Save window` });
  const cfg = flag(msg, "saveCard").cfg, mod = Number(t.who(name).actor.system.attributes?.[cfg.attr]) || 0; await t.dice(tier === 1 ? [1, 2] : tier === 3 ? [11, 10] : { tier, need: Number(cfg.dc) - mod }); await go(t);
  await t.until(() => rowOf(msg, name)?.result, { what: `${name}'s Save rolled`, timeout: 6000 }); await t.dice(null); await t.sleep(300); return rowOf(msg, name).result.tier;
}
/** The card's Damage: its window's Roll when one opens, every die on `die`; what it deals is on the creatures (or held by a Reaction) after it. */
async function damage(t, msg, { die = 1, wait = true } = {}) {
  await t.dice(die); await press(t, msg, "Damage"); const w = await t.until(() => t.windowOf(/^Damage /), { timeout: 900, soft: true });
  if (w) await t.click(t.need(t.$("button.rd-go[data-act=roll]", w.element), "the damage window's Roll"));
  if (wait) { await t.until(() => flag(msg, "ccDmg"), { what: "the damage rolled", timeout: 6000 }); await t.sleep(700); }
  await t.dice(null);
}
/** An attack: the window, this Tier forced, its card. */
const attack = async (t, who, action, tier, o = {}) => t.need((await t.use(who, action, { tier, ...o })).msg, `${action}'s card`);
/** An Action with Modes, used from the HUD: the Mode's own button on the card that opens. */
async function mode(t, who, action, name) {
  const since = t.now(); await t.use(who, action, { wait: 150 }); await t.click(await t.until(() => t.$(`.twod12-artcard [data-mode="${name}"]`), { what: `the Mode ${name}` }));
  if (await t.until(() => rolldlg(t), { timeout: 900, soft: true })) await go(t);
  await t.until(() => t.messages(since).length, { what: `${action}'s card` }); await t.sleep(500);
}
/** The HUD of this creature on its Situational tab. */
async function situational(t, who) { await t.select(who); const b = await t.until(() => t.$('#twod12-hud [data-rtab="sit"][data-hud="rtab"]'), { what: "the HUD's Situational tab" }); if (b.getAttribute("aria-selected") !== "true") await t.click(b); await t.sleep(300); return t.need(t.hudEl(), "the HUD"); }
/** Its AP full for one more use, targets set, itself selected. */
const ready = async (t, who, ...targets) => { await t.setAP(who, 4); await t.select(who); await t.target(...targets); };

/* ---------------- the map */
const num = v => typeof v === "number" && Number.isFinite(v);
/** A Graphics' shapes, { points, circle, stroke }: PIXI 7 keeps them in geometry.graphicsData; the bench's recorder keeps the calls (ops). */
function shapes(g) {
  const kept = g.geometry?.graphicsData; if (Array.isArray(kept)) return kept.map(d => ({ points: d.shape?.points?.length ? d.shape.points.length / 2 : 0, circle: d.shape?.radius ?? 0, stroke: d.lineStyle?.width ? d.lineStyle.color : null }));
  if (!Array.isArray(g.ops)) throw new Error("PIXI's Graphics has no geometry.graphicsData: its shapes can't be read"); let col = null; const out = []; for (const { op, args } of g.ops) { if (op === "lineStyle") col = args[0] ? args[1] : null; if (op === "drawPolygon") out.push({ points: args.flat(2).length / 2, circle: 0, stroke: col }); if (op === "drawCircle") out.push({ points: 0, circle: args[2], stroke: col }); } return out;
}
/** Where a texture came from, whatever PIXI kept of it. */
const srcOf = o => { const x = o?.texture, b = x?.baseTexture, r = b?.resource; return [r?.src, r?.url, typeof r?.svg === "string" ? r.svg.slice(0, 200) : "", b?.cacheId, x?.textureCacheIds?.[0], o?.src].filter(v => typeof v === "string" && v).map(v => decodeURIComponent(v)).join(" "); };
const loaded = o => o?.texture?.valid === true && o.texture.width > 1, file = p => String(p ?? "").split("/").at(-1);
/** What a drawn object is (the bench's recorder says it itself). */
const kindOf = d => (typeof d.obj.kind === "string" ? d.obj.kind : d.kind);
/** The seals drawn on a creature's token (mark.mjs): { kind, points, stroke, pic, sprite, x, y, visible, alpha }. */
const seals = (t, who) => t.tokenDraw(who, { deep: 1 }).filter(d => d.name === "twod12-quarry").map(d => { const kids = t.drawn(d.obj, { deep: 1 }), back = kids.find(k => kindOf(k) === "Graphics"), sprite = kids.find(k => kindOf(k) === "Sprite" && !kids.some(o => o.obj.mask === k.obj)), s = back ? shapes(back.obj)[0] : null; return { points: s?.points, stroke: s?.stroke, sprite, pic: srcOf(sprite?.obj), x: d.obj.x, y: d.obj.y, visible: d.visible, alpha: num(d.alpha) ? d.alpha : 1 }; });
/** The checks of a seal that is really on the map. */
function sealOn(t, who, s, { points, color, name }) {
  t.check(`one seal, ${name}`, s.length === 1 && s[0].points === points && s[0].stroke === color, s.map(x => ({ points: x.points, stroke: x.stroke?.toString?.(16) })));
  t.check("it is visible, on the token's right edge", s[0]?.visible && s[0].alpha > 0.95 && s[0].x > 70 && s[0].x <= 105 && s[0].y > 0 && s[0].y < 60, { visible: s[0]?.visible, alpha: s[0]?.alpha, x: s[0]?.x, y: s[0]?.y });
}
/** The condition discs around a token (tokenhalo.mjs): the sprites a quarter of a square wide on the ring around it. */
const discs = (t, who) => { const h = t.who(who), c = h.center; return [...(canvas.primary?.children ?? [])].filter(o => o.visible !== false && !o.object && !o.document && num(o.width) && Math.abs(o.width - 25) < 1.5 && Math.abs(Math.hypot(o.x - c.x, o.y - c.y) - 63) < 4); };
/** The Token HUD of a creature with its status palette open (Foundry's own HUD; the system groups its palette). */
async function palette(t, who) {
  if (onBench()) { const el = (await import("./_bench-d.mjs")).palette(t.who(who)); t.onCleanup(() => el.remove()); return el; }
  const hud = t.need(canvas.hud?.token, "Foundry's Token HUD (canvas.hud.token)");
  await hud.bind(t.who(who).token); const el = await t.until(() => hud.rendered && hud.element, { what: "the Token HUD" }); hud.togglePalette?.("effects", true); t.onCleanup(() => hud.close({ animate: false }));
  return t.until(() => el.querySelector("[data-status-row]") && el, { what: "the status palette in groups" });
}
const SHEET_FX = "effects", picOk = img => !!img?.complete && img.naturalWidth > 0;

/* ================================================================ the tests */
/** Makes a creature Dying, still fighting: by a blow, and the Down window's own button. */
async function dying(t, c) {
  await t.damage(c, { vigor: 60, from: "Orc" }); const w = await t.window("pw-down", { timeout: 6000 }); await t.click(t.need(button(t, /^Keep fighting/, w.element), "Keep fighting")); await t.until(() => c.actor.statuses.has("dying") && !t.windowOf("pw-down"), { what: "Dying" }); await t.sleep(400);
}
/** The icons of the hand-made Aura's Effect in the dock of the creature selected (effects.mjs, #twod12-effects). */
const dock = t => t.$$("#twod12-effects .fx-icon").filter(i => i.getAttribute("aria-label") === "Steady Ranks");
/** The Armor Defense that the HUD shows for the creature selected. */
const armorNow = async t => { const b = await t.until(() => t.$('#twod12-hud [data-hud="statpop"][data-stat="ad"]'), { what: "the HUD's Armor Defense" }); return Number(/Armor Defense (\d+)/.exec(b.getAttribute("aria-label") ?? "")?.[1]) || 0; };
const GATED = ["Elemental Blast (Earth)", "Elemental Blast (Fire)", "Living Stone", "Heat Haze"];
/** Which of the four Gate Actions Ragde's HUD lists, on its Actions and Reactions. */
const gated = async t => { await t.select("Ragde"); const seen = []; for (const k of ["rx", "act"]) { await t.click(await t.until(() => t.$(`#twod12-hud [data-hud="tab"][data-tab="${k}"]`), { what: `the HUD's tab ${k}` })); await t.sleep(400); seen.push(...t.$$("#twod12-hud .hb-ln b").map(say)); } return GATED.filter(n => seen.includes(n)); };
/** Heat Haze's 0 AP freezes the tab while the installed code has bug 1 of bugs-D.md: then the part is skipped, and nothing presses it. */
async function zeroApWorks(t) {
  const src = onBench() ? await (await import("./_bench-d.mjs")).source("actions") : await (await fetch(foundry.utils.getRoute("systems/twod12/module/actions.mjs"), { cache: "no-store" })).text();
  t.need(src.includes("noAreaAp"), "the code of actions.mjs (its noAreaAp)"); if (src.includes("!item.noAreaAp")) t.skip("known bug: Heat Haze 0 AP never ends");
}
const two = async (t, who, foe, o = {}) => {   // a PC and a foe, the PC's turn, the foe targeted
  await dress();
  await t.spawn(who, { col: 9, row: 8, name: who.split(" ")[0] }); await t.spawn(foe, { col: o.col ?? 12, row: 8, name: o.name });
  const me = who.split(" ")[0], it = o.name ?? foe; await t.combat([me, it], { order: [me, it] }); await t.turnOf(me); await t.openChat(); await t.select(me); await t.target(it);
};

__x.default = {
  "n945-overcast-tier": {
    async setup(t) {
      await dress();
      await t.spawn(KAELA, { col: 8, row: 8, name: "Kaela" }); for (const [n, c, r] of [["Orc one", 12, 8], ["Orc two", 13, 8], ["Orc three", 13, 9]]) await t.spawn(ORC, { col: c, row: r, name: n });
      const k = t.who("Kaela"); await k.actor.update({ "system.magic": { paths: { fire: 2 }, schools: { evocation: 1 } } });
      await t.combat(null, { order: ["Kaela", "Orc one", "Orc two", "Orc three"] }); await t.turnOf("Kaela");
      await k.actor.update({ "system.escalation": 3, "system.surge": 4 }); await t.openChat(); await t.select("Kaela"); await t.target("Orc one", "Orc two", "Orc three");   // Escalation 3: at most 2 on stretches in a fight
    },
    parts: [
      { claim: "n945-overcast-tier#2", text: "the mouse over the stretch's Lingering button, and a click on it, don't choose the stretch; nothing covers the button", async run(t) {
        await open(t, "Kaela", "Blood Bloom"); const head = t.need(t.$('button[data-key="g:overcast"]', rolldlg(t)), "the Overcast group"); if (head.getAttribute("aria-expanded") !== "true") await t.click(head);
        const row = () => t.need(t.$('[data-act="overcast"][data-kind="path"]', rolldlg(t))?.closest(".rd-line"), "the +2 Surge stretch"), on = () => t.need(t.$("button.rd-ltog", row()), "the stretch's button").getAttribute("aria-pressed"), chip = () => t.need(t.$("a.twod12-inline", row()), "the Lingering button in the stretch");
        t.equal("the stretch is off at first", on(), "false"); t.check("the button says Lingering", /^Lingering/.test(say(chip())), say(chip()));
        chip().scrollIntoView?.({ block: "center" }); await t.frames(2); const over = t.covered(chip()); t.check("a real mouse reaches the button", !over, over);
        await t.hover(chip()); t.equal("hovered, the stretch is still off", on(), "false"); await t.unhover();
        await t.click(chip()); await t.sleep(200); t.equal("clicked, the stretch is still off", on(), "false");
      } },
      { claim: "n945-overcast-tier#flow", fresh: true, text: "+2 Surge chosen: Tier 1 also gives Lingering; cast, 2 Surge go; only the orc with a Tier 1 gets Lingering, with its damage", async run(t) {
        const since = t.now(); await open(t, "Kaela", "Blood Bloom"); const head = t.need(t.$('button[data-key="g:overcast"]', rolldlg(t)), "the Overcast group"); if (head.getAttribute("aria-expanded") !== "true") await t.click(head);
        t.check('no "@Condition[" in the window', !rolldlg(t).textContent.includes("@Condition["));
        await t.click(t.need(t.$('[data-act="overcast"][data-kind="path"]', rolldlg(t))?.closest(".rd-line")?.querySelector("button.rd-ltog"), "the stretch's button"));
        const tier = n => t.$$(".rdc-l", rolldlg(t)).find(e => say(e).startsWith(`Tier ${n}`)), chips = n => t.$$("a.twod12-inline", tier(n)).filter(a => /^Lingering/.test(say(a))).length;
        t.equal("Lingering's buttons on the lines of Tiers 1, 2 and 3", [1, 2, 3].map(chips), [1, 0, 0]); t.check('still no "@Condition["', !rolldlg(t).textContent.includes("@Condition["));
        await go(t); await t.until(() => t.$(".twod12-areabar"), { what: "the bar that places the area" }); await t.mapClick({ x: 1300, y: 900 });
        const msg = await t.until(() => cardOf(t, since, "saveCard"), { what: "the Save card", timeout: 8000 });
        t.equal("Kaela's Surge, 4 before", t.who("Kaela").actor.system.surge, 2);
        for (const [n, k] of [["Orc one", 1], ["Orc two", 2], ["Orc three", 3]]) t.equal(`${n}'s Save`, await save(t, msg, n, k), k);
        await damage(t, msg); const orcs = ["Orc one", "Orc two", "Orc three"].map(t.who);
        await t.until(() => lethal(orcs[0]) > 0, { what: "the damage on Orc one", soft: true });
        t.equal("the damage: 2d4! + 2, 1d4! + 2, 2 (every die a 1)", orcs.map(lethal), [4, 3, 2]); t.equal("who has Lingering", orcs.map(o => !!fx(o, "lingering")), [true, false, false]);
      } }
    ]
  },

  "n1021-how-demoralize": {
    async setup(t) {
      await dress();
      await t.spawn(TOBIN, { col: 8, row: 8, name: "Tobin" }); await t.spawn(ORC, { col: 11, row: 8, name: "Orc" }); await t.spawn(ORC, { col: 11, row: 10, name: "Deaf orc" });
      await t.combat(null, { order: ["Tobin", "Orc", "Deaf orc"] }); await t.turnOf("Tobin"); await t.select("Tobin"); await t.target("Orc");
    },
    parts: [
      { claim: "n1021-how-demoralize#1", text: "the window that asks how is small, on the screen, before the roll window, which then shows the trait picked", async run(t) {
        await t.use("Tobin", "Demoralize"); const ask = await t.window(/^Demoralize/), small = t.box(ask.element);
        t.check("the question comes first, with no roll window", /How do you do it\?/.test(say(ask.element)) && !rolldlg(t), say(ask.element)); t.equal("its answers", t.$$(".pa-t", ask.element).map(say), ["Look or gesture", "Voice or noise"]);
        t.check("it is on the screen", t.inView(ask.element), small); t.equal("no word of it is cut", t.cutText(ask.element), []);
        await t.click(t.need(t.$('[data-k="auditory"]', ask.element), "Voice or noise")); const roll = await t.window("rolldlg", { timeout: 5000 }), big = t.box(roll.element);
        t.check("it is smaller than the roll window", small.width * small.height < big.width * big.height, `${small.width} x ${small.height}, the roll window ${big.width} x ${big.height}`);
        const traits = say(t.$(".rdc-traits", roll.element)); t.check("the roll window shows Auditory, not Visual", /Auditory/.test(traits) && !/Visual/.test(traits), traits); await shut(t);
      } },
      { claim: "n1021-how-demoralize#flow", text: "against a Deafened orc there is no question, and the roll window says Visual; the roll goes to its card", async run(t) {
        await t.put("Deaf orc", "Deafened"); await t.select("Tobin"); await t.target("Deaf orc"); await t.use("Tobin", "Demoralize", { wait: 5000 });
        t.check("the roll window at once, no question", !!rolldlg(t) && !t.windowOf(/^Demoralize/)); const traits = say(t.$(".rdc-traits", t.need(rolldlg(t), "the roll window")));
        t.check("it shows Visual, not Auditory", /Visual/.test(traits) && !/Auditory/.test(traits), traits);
        const msg = t.need(await t.roll({ tier: 3 }), "Demoralize's card"); t.check("the card is about the Deafened orc", flag(msg, "cc")?.rows?.some(r => r.name === "Deaf orc"), flag(msg, "cc")?.rows);
      } }
    ]
  },

  "n971-follow-through": {
    setup: t => two(t, THAUGRIM, ORC, { col: 10, name: "Orc" }),
    parts: [{ claim: "n971-follow-through#flow", text: "Trip with a Tier 2 gives Follow-Through by itself, the card says it, and the next Basic Attack counts its Boon", async run(t) {
      const msg = await attack(t, "Thaugrim", "Trip", 2), th = t.who("Thaugrim"); await t.until(() => has(th, /^Follow-Through/), { what: "Thaugrim has Follow-Through, with no button pressed", fail: true });
      const foot = () => t.$(".cc-ftgt", t.cardEl(msg)); await t.until(() => t.$(".cc-fapp", foot() ?? document.createElement("i")), { what: "the word on Trip's card", soft: true });   // the card is drawn again after the Effect came: two more writes
      const row = t.need(foot(), "the orc's row on Trip's card"); t.check("the card says Follow-Through beside the orc's name", say(t.$(".cc-tname", row)) === "Orc" && say(t.$(".cc-fapp", row)) === "Follow-Through", say(row));
      await t.select("Thaugrim"); await t.target("Orc"); await open(t, "Thaugrim", "Basic Attack"); await unfold(t); const l = line(t, "Follow-Through (Boon)");
      t.check("the Basic Attack's window counts 1 Boon from it", l?.on && l.amount === "\u25b21", l ?? "no such line");
    } }]
  },

  "n974-woven-seal": {
    setup: t => two(t, TIRZA, ACO),
    parts: [
      { claim: "n974-woven-seal#1", text: "Borrowed Pace held: a teal diamond seal is drawn on Tirza's token, with the spell's own picture loaded", async run(t) {
        const ti = t.who("Tirza"), aco = t.who(ACO); t.equal("no seal before", seals(t, ti).length, 0);
        const msg = await cast(t, "Tirza", "Borrowed Pace"); t.equal("the Acolyte's Save", await save(t, msg, ACO, 1), 1); await t.until(() => has(aco, /^Borrowed Pace/), { what: "Borrowed Pace on the Acolyte" });
        await t.until(() => seals(t, ti).length, { what: "a seal on Tirza's token", soft: true }); await t.until(() => loaded(seals(t, ti)[0]?.sprite?.obj), { timeout: 3000, soft: true });
        const s = seals(t, ti), own = effectsOf(aco.actor).find(e => /^Borrowed Pace/.test(e.name)); sealOn(t, "Tirza", s, { points: 4, color: 0x3fb8a8, name: "a teal diamond" });
        const pic = ti.item("Borrowed Pace").img; t.check("its picture is the spell's own", !!pic && s[0]?.pic.includes(file(pic)), { seal: s[0]?.pic, spell: pic, effect: own?.img }); t.check("and it is loaded", loaded(s[0]?.sprite?.obj));
      } },
      { claim: "n974-woven-seal#flow", after: "n974-woven-seal#1", text: "the Situational tab: Held on Ash Acolyte, the rounds left, End it on her turn only; pressed, the seal, the row and the Effect go", async run(t) {
        const row = async () => { const h = await situational(t, "Tirza"); return { held: /Held on Ash Acolyte/.test(h.textContent), left: /\d+ rounds? left/.exec(h.textContent)?.[0] ?? "", end: t.$('button[data-hud="woven"][data-name="Borrowed Pace"]', h) }; };
        const a = await row(); t.check("on her turn: the row, the rounds left, End it", a.held && a.left && say(a.end) === "End it", { ...a, end: !!a.end });
        await t.endTurn(); const b = await row(); t.check("on the Acolyte's turn: the row, no End it", b.held && !b.end, { ...b, end: !!b.end });
        await t.turnOf("Tirza"); const c = await row(); await t.click(t.need(c.end, "End it on her next turn")); await t.until(() => !has(t.who(ACO), /^Borrowed Pace/), { what: "the Acolyte's Effect gone", fail: true }); await t.sleep(400);
        t.equal("no seal left", seals(t, "Tirza").length, 0); t.check("no row left", !(await row()).held);
      } }
    ]
  },

  "n976-quick-study": {
    setup: t => two(t, TIRZA, ACO, { col: 10 }),
    parts: [{ claim: "n976-quick-study#flow", text: "Quick Study opens Assess at once for no AP; after a Tier 2 the Basic Attack goes against the lowest Defense and names it", async run(t) {
      const ap = t.ap("Tirza"); await t.use("Tirza", "Quick Study", { wait: 5000 }); const w = t.need(t.windowOf("rolldlg"), "the Assess window"); t.check("it is Assess's", /Assess/.test(say(t.$(".window-title", w.element)) || w.title), w.title);
      await t.roll({ tier: 2, wait: 300 }); const g = await t.window(".as-tier", { timeout: 15000 }); await t.click(t.need(t.$('[data-row="group"][data-k="guard"]', g.element), "Guard in the Assess window")); await t.click(t.need(t.$("[data-confirm]", g.element), "Learn")); await t.sleep(500);
      t.equal("no AP is spent", t.ap("Tirza"), ap);
      const s = t.who(ACO).actor.system, all = [["AD", s.armorDC], ["WD", s.wardDC], ...["Body", "Mind", "Appeal", "Instinct"].map(a => [a.slice(0, 2), 11 + s.attributes[a.toLowerCase()]])], low = Math.min(...all.map(x => x[1])), which = all.filter(x => x[1] === low).map(x => x[0]);
      await t.select("Tirza"); await t.target(ACO); await open(t, "Tirza", "Basic Attack"); const vs = say(t.$(".rd-term.vs", rolldlg(t))), grp = say(t.$('[data-key="g:def"]', rolldlg(t)));
      t.check(`it rolls against the lowest Defense, ${which.join(" or ")} ${low}, and names it`, low < s.armorDC && which.some(n => vs === `vs ${low} ${n}` && new RegExp(`${n} ?${low}`).test(grp)), { vs, grp, all });
    } }]
  },

  "n977-assess": {
    setup: t => two(t, TIRZA, ACO, { col: 11 }),
    parts: [
      { claim: "n977-assess#1", text: "with Dice So Nice on, the Assess window opens only after its 3D dice stop", async run(t) {
        const d3 = game.dice3d; if (!d3 || (typeof d3.isEnabled === "function" && !d3.isEnabled())) t.skip("Dice So Nice isn't on in this world");
        const log = t.hooks("diceSoNiceRollComplete", a => a[0]), since = t.now(); await t.use("Tirza", "Assess", { wait: 5000 }); await t.roll({ tier: 2, wait: 10 });
        const up = await t.until(() => t.$(".application.pickwin .as-tier") && { at: t.now() }, { what: "the Assess window", timeout: 20000, every: 10 }); const id = cardOf(t, since, "cc")?.id, end = log.find(x => x.args === id)?.at; t.need(end || log.length, "Dice So Nice's end of the roll");
        t.check("the window is later than the dice's stop", end !== undefined && up.at >= end, { dice: Math.round(end ?? -1), window: Math.round(up.at) }); await t.closeWindow(".as-tier");
      } },
      { claim: "n977-assess#1", fresh: true, text: "with the system's own roll animation, the Assess window opens only once it has left the screen", async run(t) {
        if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) t.skip("the browser asks for less motion: there is no roll animation");
        await t.setting("rollAnim", true); await t.use("Tirza", "Assess", { wait: 5000 }); let from = null, last = null;
        await t.roll({ tier: 2, wait: 10 }); const up = await t.until(() => { const now = t.now(), on = !!t.$(".ra-anchor"); if (on) { from ??= now; last = now; } return t.$(".application.pickwin .as-tier") && { at: now, on }; }, { what: "the Assess window", timeout: 20000, every: 10 });
        t.check("the animation ran", from !== null); t.check("the window came once it had left the screen", from !== null && !up.on && up.at >= last, { animation: [from, last].map(Math.round), window: Math.round(up.at), stillThere: up.on }); t.equal("it says Tier 2", say(t.$(".application.pickwin .as-tier")), "Tier 2");
      } },
      { claim: "n977-assess#flow", fresh: true, timeout: 60000, text: "the window's picture, Tier and six groups; Other's question on the roll's card, answered there; Guard is Known the third time", async run(t) {
        const again = async () => { await ready(t, "Tirza", ACO); const at = t.now(); await t.use("Tirza", "Assess", { wait: 5000 }); await t.roll({ tier: 2, wait: 300 }); const w = await t.window(".as-tier", { timeout: 15000 }); return { w, msg: cardOf(t, at, "cc") }; };
        const groups = w => t.$$('[data-row="group"]', w.element), pick = async (w, k) => t.click(t.need(t.$(`[data-row="group"][data-k="${k}"]`, w.element), `the group ${k}`)), learn = async w => { await t.click(t.need(t.$("[data-confirm]", w.element), "Learn")); await t.until(() => !w.rendered || !w.element?.isConnected, { what: "the Assess window closed" }); await t.sleep(300); };
        const a = await again(), img = t.$("img", a.w.element); t.equal("the Tier", say(t.$(".as-tier", a.w.element)), "Tier 2"); t.equal("six groups", groups(a.w).length, 6); t.check("the Acolyte's picture", !!img && (img.getAttribute("src") ?? "").includes(file(t.who(ACO).actor.img)), img?.getAttribute("src"));
        await pick(a.w, "other"); await t.type(t.need(t.$(".as-q", a.w.element), "the question's field"), "Does it fear water?"); await learn(a.w);
        const card = () => t.$(".cc-assess", t.cardEl(a.msg)); await t.until(() => /Does it fear water\?/.test(say(card())), { what: "the question on the roll's own card", fail: true });
        await t.type(t.need(t.$(".as-gm input.as-q", card()), "the field for the answer"), "Yes, very much", { enter: true });
        await t.until(() => /Yes, very much/.test(say(card())), { what: "the answer on the card", fail: true }); t.check("the field is gone", !t.$(".as-gm", card()));
        const b = await again(); await pick(b.w, "guard"); await learn(b.w);
        const c = await again(), g = groups(c.w).find(x => x.dataset.k === "guard"), s = t.who(ACO).actor.system; t.equal("the third time Guard is", say(t.$(".pw-otag", g)), "Known"); t.equal("with its numbers", say(t.$(".pw-osub", g)), `AD ${s.armorDC}, WD ${s.wardDC}`); await t.closeWindow(c.w);
      } }
    ]
  },

  "n1026-stoke-pick": {
    async setup(t) {
      await dress(); await t.spawn(KAELA, { col: 8, row: 8, name: "Kaela" }); for (const [n, c, r] of [["Orc one", 12, 8], ["Orc two", 13, 8], ["Orc three", 13, 9]]) await t.spawn(ORC, { col: c, row: r, name: n });
      await t.combat(null, { order: ["Kaela", "Orc one", "Orc two", "Orc three"] }); await t.turnOf("Kaela"); await t.openChat(); await t.select("Kaela");
    },
    parts: [{ claim: "n1026-stoke-pick#1", text: "Stoke, then Blood Bloom on three orcs: before any Save each orc is ringed and numbered on the map, a click on one chooses it, and only its damage has the dice", async run(t) {
      const orcs = ["Orc one", "Orc two", "Orc three"].map(t.who), since = t.now(), bar = () => t.$$(".twod12-linebar").find(b => /which creature/i.test(say(b))) ?? null;
      await open(t, "Kaela", "Stoke"); await go(t); await t.until(() => has(t.who("Kaela"), /^Stoked/), { what: "Kaela Stoked" }); await t.sleep(400); await t.select("Kaela");
      await open(t, "Kaela", "Blood Bloom"); await go(t); await t.until(() => t.$(".twod12-areabar"), { what: "the bar that places the area" }); await t.mapClick({ x: 1300, y: 900 });
      await t.until(bar, { what: "the question which creature takes the dice", timeout: 8000, fail: true }); await t.frames(3);
      t.check("no Save is rolled yet", !(flag(cardOf(t, since, "saveCard"), "saveCard")?.rows ?? []).some(r => r.result)); t.equal("the creatures to choose", t.$$("button.lb-opt", bar()).map(b => b.getAttribute("aria-label")), orcs.map(o => o.name));
      const seen = t.drawn(canvas.interface, { deep: 5 }), rings = seen.filter(d => kindOf(d) === "Graphics" && d.visible).flatMap(d => shapes(d.obj).filter(s => s.circle).map(s => ({ ...s, obj: d.obj }))), nums = seen.filter(d => /^\d+$/.test(String(d.obj.text ?? "")) && d.visible && d.obj.parent);
      // a ring's circle is drawn at the orc's middle, in the map's own pixels; its number hangs on the ring
      const mid = r => r.obj.geometry?.graphicsData?.[0]?.shape ?? (o => ({ x: o?.args[0], y: o?.args[1] }))(r.obj.ops?.find(o => o.op === "drawCircle")), near = (p, o, d) => !!p && Math.hypot(p.x - o.center.x, p.y - o.center.y) <= d;
      t.equal("orcs with a ring around them", orcs.map(o => rings.some(r => near(mid(r), o, 2) && r.circle > 45)), [true, true, true]); t.equal("orcs with a number on the ring", orcs.map(o => nums.some(d => near({ x: d.obj.parent.x - 46, y: d.obj.parent.y + 46 }, o, 12))), [true, true, true]);
      await t.mapClick("Orc two"); await t.until(() => !bar(), { what: "the click on Orc two answers it", fail: true });
      const msg = await t.until(() => cardOf(t, since, "saveCard"), { what: "the Save card", timeout: 8000 }); for (const o of orcs) await save(t, msg, o.name, 1);
      await damage(t, msg); const d = flag(msg, "ccDmg"), dice = o => (d.groups[d.rows.find(r => r.uuid === o.doc.uuid)?.g]?.comps ?? []).map(c => c.formula).filter(f => /d8/.test(f ?? "")).join();
      t.equal("the d8s in each orc's damage", orcs.map(dice), ["", "1d8!", ""]); t.equal("the damage each took: 2d4! + 2, and the 1 of the d8 for the one chosen", orcs.map(lethal), [4, 5, 4]);
    } }]
  },

  "n1004-deafened-look": {
    setup: t => two(t, KAELA, ORC),
    parts: [
      { claim: "n1004-deafened-look#1", text: "Deafened given in the condition window: its ear is drawn on her token and her sheet, and it isn't Blinded's picture", async run(t) {
        const k = t.who("Kaela"), before = discs(t, k).length; await t.click(t.need((await palette(t, k)).querySelector('[data-status-row="deafened"]'), "Deafened in the condition window"));
        const e = await t.until(() => fx(k, "deafened"), { what: "Deafened on Kaela" }), own = () => [...(k.token.effects?.children ?? [])].find(o => srcOf(o).includes("deafened.svg")) ?? null;
        await t.until(() => loaded(own()) && discs(t, k).length > before, { timeout: 5000, soft: true });
        t.check("the token has the ear's picture, loaded", loaded(own()), srcOf(own())); t.equal("and one more disc is drawn beside it", discs(t, k).length, before + 1);
        const el = await t.sheet(k, { tab: SHEET_FX }), row = () => el.querySelector(`.ps-erow[data-effect-id="${e.id}"] .ps-eic img`), img = await t.until(() => picOk(row()) && row(), { timeout: 3000, soft: true }) ?? row();
        t.check("the sheet has it, loaded, and not Blinded's", picOk(img) && /\/deafened\.svg/.test(img.src), img?.src ?? "no picture"); await k.actor.sheet.close({ animate: false });
      } },
      { claim: "n1004-deafened-look#flow", text: "Fire Bolt's window has one line for Deafened, 1 Bane; a Basic Attack's has none", async run(t) {
        if (!fx(t.who("Kaela"), "deafened")) await t.put("Kaela", "Deafened"); await t.select("Kaela"); await t.target(ORC);
        await open(t, "Kaela", "Fire Bolt"); await unfold(t); const l = line(t, "Deafened"), n = t.$$(".rd-lname", rolldlg(t)).filter(x => /Deafened/.test(say(x))).length; t.check("Fire Bolt: one line, 1 Bane, and it counts", n === 1 && l?.on && l.amount === "\u25bc1", { n, l }); await shut(t);
        await open(t, "Kaela", "Basic Attack"); await unfold(t); t.check("Basic Attack: no Bane from it", !line(t, "Deafened")?.on, line(t, "Deafened"));
      } },
      { claim: "n1004-deafened-look#1", kind: "look", text: "the ear and Blinded's eye told apart at the token's size", question: "Olhe os dois \u00edcones redondos em volta do token da Kaela no mapa: d\u00e1 para distinguir de relance a orelha cortada (Deafened) do olho cortado (Blinded)?", async run(t) {
        await t.turnOf(ORC); await t.release(); await t.untarget();   // the orc acts: Foundry's turn marker lies round it, not over her icons (Lucas, the first real run)
        await t.put("Kaela", "Deafened"); await t.put("Kaela", "Blinded"); await t.release(); t.check("it isn't her turn", t.fight.combatant?.tokenId !== t.who("Kaela").id); const c = t.who("Kaela").center; canvas.pan({ x: c.x, y: c.y + 60, scale: 1 }); await t.sleep(900);
        // the second real run: the discs were empty frames, some 30 minutes after their pictures were loaded. Foundry unloads what it wasn't asked for in a while: that is brought
        // on now for these pictures alone, the map is drawn anew, and the colors inside each disc are read from what is drawn
        const TL = foundry.canvas?.TextureLoader, art = /icons\/conditions\/painted\//;
        if (TL?.loader?.expireCache && canvas.draw) {
          const H = await t.system("tokenhalo"), src = "systems/twod12/icons/conditions/painted/deafened.svg", held = H.loadLine(src), life = TL.CACHE_TTL;
          try { for (const n of ["deafened", "blinded"]) TL.unpinSource?.(src.replace("deafened", n)); TL.CACHE_TTL = -1; await TL.loader.expireCache({ exclude: { has: s => !art.test(String(s)) } }); } catch (e) { t.note(`Foundry's pictures couldn't be aged: ${e.message}`); } finally { TL.CACHE_TTL = life; }
          t.note(`the picture this map held is ${held && (held.destroyed || !held.baseTexture || held.baseTexture.destroyed) ? "unloaded" : "still loaded"}`);
          await canvas.draw(); await t.until(() => canvas.ready && t.who("Kaela").token, { what: "the map drawn anew", timeout: 15000 }); await t.sleep(1500); canvas.pan({ x: c.x, y: c.y + 60, scale: 1 }); await t.sleep(300);
        }
        const px = canvas.app?.renderer?.extract?.pixels?.bind(canvas.app.renderer.extract); if (!px) return t.note("the discs' colors can't be read here");
        const inks = discs(t, "Kaela").map(d => { const a = px(d.texture), n = Math.round(Math.sqrt(a.length / 4)), seen = new Set(); for (let y = Math.round(n * 0.3); y < n * 0.7; y += 2) for (let x = Math.round(n * 0.3); x < n * 0.7; x += 2) { const i = (y * n + x) * 4; seen.add(`${a[i] >> 4},${a[i + 1] >> 4},${a[i + 2] >> 4}`); } return seen.size; });
        t.check("every disc has its picture inside, not only the frame", inks.length >= 2 && inks.every(k => k > 3), inks);
      } }
    ]
  },

  "n938-stoke-resolves": {
    async setup(t) { await two(t, KAELA, ORC); const E = await t.system("effects"); const one = await t.until(() => effectsOf(t.who("Kaela").actor).find(e => e.name === "Fireblood 1"), { what: "Fireblood 1 on Kaela" }); await E.bumpValued(one, 1); },
    parts: [{ claim: "n938-stoke-resolves#1", text: "Stoked goes when Fire Bolt is used, Fireblood 2 only after its card; each icon leaves her token; the damage has 2d8! more and she gains no stack", timeout: 45000, async run(t) {
      const k = t.who("Kaela"); await open(t, "Kaela", "Stoke"); await go(t); await t.until(() => has(k, /^Stoked/), { what: "Kaela Stoked" }); await t.sleep(700); t.check("she has 2 stacks and is Stoked", has(k, /^Fireblood 2/) && has(k, /^Stoked/), names(k));
      if (!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) await t.setting("rollAnim", true);
      await t.select("Kaela"); await t.target(ORC); const icons = discs(t, k).length, log = t.hooks(["deleteActiveEffect", "createChatMessage", "createActiveEffect", "updateActiveEffect"], a => a[0]), seen = [];
      await open(t, "Kaela", "Fire Bolt"); const watch = t.sample(() => { const n = discs(t, k).length; if (n !== seen.at(-1)?.n) seen.push({ n, at: Math.round(t.now()) }); return n; }, 9000), at = t.now(); await t.roll({ tier: 2, wait: 300 });
      const msg = await t.until(() => cardOf(t, at, "cc"), { what: "Fire Bolt's card", timeout: 12000 }), gone = re => log.find(x => x.hook === "deleteActiveEffect" && x.args.parent === k.actor && re.test(x.args.name))?.at ?? null;
      await t.until(() => gone(/^Fireblood/), { what: "Fireblood 2 gone after the card", timeout: 14000, fail: true }); const card = log.find(x => x.hook === "createChatMessage" && x.args.id === msg.id)?.at;
      t.check("Stoked goes before the card", gone(/^Stoked/) !== null && gone(/^Stoked/) < card, { stoked: gone(/^Stoked/), card }); t.check("Fireblood 2 after it", gone(/^Fireblood/) > card, { fireblood: gone(/^Fireblood/), card });
      await watch; const first = n => seen.find(x => x.n === n)?.at ?? NaN; t.check("each icon leaves the token, one after the other", icons >= 2 && first(icons - 1) < first(icons - 2) && seen.at(-1).n === icons - 2, { icons, seen });
      await t.setting("rollAnim", false); await damage(t, msg); const comps = (flag(msg, "ccDmg")?.groups ?? []).flatMap(g => g.comps ?? []).map(c => c.formula); t.equal("the damage's d8s", comps.filter(f => /d8/.test(f ?? "")).sort(), ["1d8!", "2d8!"]);
      t.check("Kaela gains no stack", !names(k).some(n => /^(Fireblood|Stoked)/.test(n)) && !log.some(x => x.hook === "createActiveEffect" && x.args.parent === k.actor && /^Fireblood/.test(x.args.name)), names(k));
    } }]
  },

  "fx10-own-fire": {
    async setup(t) { await dress(); await t.spawn(KAELA, { col: 9, row: 8, name: "Kaela" }); await t.spawn(ORC, { col: 20, row: 8, name: "Orc" }); await t.combat(null, { order: ["Kaela", "Orc"] }); await t.turnOf("Kaela"); await t.openChat(); await t.select("Kaela"); },
    parts: [
      { claim: "fx10-own-fire#flow", text: "Kaela alone in her own Blood Bloom: her row says Immunity to the Fire, and Apply deals her nothing", async run(t) {
        const k = t.who("Kaela"), msg = await cast(t, "Kaela", "Blood Bloom", { at: { x: 1000, y: 900 } }); t.equal("her Save", await save(t, msg, "Kaela", 1), 1); await damage(t, msg);
        const words = () => tight(t.cardEl(msg)); await t.until(() => /Takes0/.test(words()), { timeout: 3000, soft: true }); t.check("the card: Immunity Fire \u22124, Takes 0", /ImmunityFire\u22124Takes0/.test(words()), words().slice(-300));
        const undo = t.$('[data-twod12="ccUndo"]', t.cardEl(msg)); if (undo) { await t.click(undo); await t.sleep(400); } await press(t, msg, '[data-twod12="ccApply"]', "Apply"); await t.sleep(500); t.equal("the damage she took", hurt(k), 0);
      } },
      { claim: "fx10-own-fire#1", fresh: true, text: "with an orc in it too, each of the two has a row on the card", async run(t) {
        await t.who("Orc").doc.update({ x: 1100, y: 800 }, { animate: false }); await t.sleep(300); await t.select("Kaela");
        const msg = await cast(t, "Kaela", "Blood Bloom", { at: { x: 1000, y: 900 } });
        t.equal("the rows of the card", flag(msg, "saveCard").rows.map(r => r.name).sort(), ["Kaela", "Orc"]);
      } }
    ]
  },

  "n936-fundamentals": {
    async setup(t) { await two(t, THAUGRIM, ORC, { col: 10, name: "Orc" }); for (const n of ["Press the Advantage", "Second Wind"]) await t.give("Thaugrim", n, "features"); await t.select("Thaugrim"); await t.target("Orc"); },
    parts: [
      { claim: "n936-fundamentals#2", text: "a Tier 3: Push 2 from the card; then Follow opens the straight-line bar on the map, and he goes along the line, no farther than the orc went", timeout: 45000, async run(t) {
        const th = t.who("Thaugrim"), orc = t.who("Orc"), msg = await attack(t, "Thaugrim", "Basic Attack", 3), row = await t.until(() => t.$$(".cc-line", t.cardEl(msg)).find(x => /^Press the Advantage/.test(say(t.$("b", x)))), { what: "the line Press the Advantage on the card" });
        t.check("the card offers Push 2 on a Tier 3", /On Tier 3, you can Push them 2/.test(say(row)), say(row)); await t.click(t.need(t.$$('[data-twod12-inline="Move"]', row)[1], "the Tier 3's Push"));
        await t.until(() => /Pushedupto2squares/.test(tight(t.$(".twod12-forcedbar"))), { what: "the bar that pushes the orc up to 2 squares" }); await t.mapClick(12, 8); await t.until(() => orc.col === 12, { what: "the orc pushed 2 squares", timeout: 6000 }); await t.sleep(400);
        const follow = await t.until(() => t.$$('[data-twod12-inline="Move"]', t.cardEl(msg)).find(b => /^Follow/.test(say(b))), { what: "Follow on the card" }); t.equal("the offer", say(follow), "Follow (Advance 2)"); await t.click(follow);
        const bar = await t.until(() => t.$(".twod12-chargebar"), { what: "the straight-line bar" }); t.check("it says a straight line toward the target", /in a straight line toward the target/.test(say(bar)), say(bar)); t.check("it is on the screen, and nothing covers it", t.inView(bar) && !t.covered(bar), () => ({ box: t.box(bar), over: t.covered(bar)?.className }));
        await t.mapClick(11, 8); await t.sleep(300); if (bar.isConnected) { const b = t.$(".lb-main", bar); if (b && !b.disabled) await t.click(b); }
        await t.until(() => th.col !== 9 || th.row !== 8, { what: "Thaugrim goes", timeout: 6000, fail: true }); await Promise.race([Promise.resolve(th.token.movementAnimationPromise), t.sleep(3000)]); await t.sleep(300);
        t.check("he stands on the line, 2 squares on at most", th.row === 8 && th.col > 9 && th.col <= 11, [th.col, th.row]);
      } },
      { claim: "n936-fundamentals#flow", fresh: true, text: "a Tier 2 offers Push 1; Steel Yourself's card has Second Wind with 3 Guard and 4 Guard, and 3 Guard gives 3 Guard", async run(t) {
        const th = t.who("Thaugrim"), msg = await attack(t, "Thaugrim", "Basic Attack", 2), row = await t.until(() => t.$$(".cc-line", t.cardEl(msg)).find(x => /^Press the Advantage/.test(say(t.$("b", x)))), { what: "the line Press the Advantage on the card" });
        await t.click(t.need(t.$$('[data-twod12-inline="Move"]', row)[0], "the Tier 2's Push")); const bar = await t.until(() => t.$(".twod12-forcedbar"), { what: "the bar that pushes" }); t.check("Push 1", /Pushedupto1squareAway/.test(tight(bar)), say(bar)); await t.key("Escape"); await t.sleep(300);
        await ready(t, "Thaugrim"); const at = t.now(); await open(t, "Thaugrim", "Steel Yourself", { ap: 1 }); await go(t); const card = await t.until(() => cardOf(t, at, "cc"), { what: "Steel Yourself's card" });
        const chips = await t.until(() => { const l = t.$$(".cc-line", t.cardEl(card)).find(x => /^Second Wind/.test(say(t.$("b", x)))); return l && t.$$('[data-twod12-inline="Guard"]', l); }, { what: "the line Second Wind on the card" });
        t.equal("its buttons", chips.map(say), ["3 Guard", "4 Guard"]); const was = Number(th.actor.system.guard) || 0; await t.click(chips[0]); await t.until(() => Number(th.actor.system.guard) !== was, { timeout: 3000, soft: true }); t.equal("his Guard", [was, Number(th.actor.system.guard)], [0, 3]);
      } }
    ]
  },

  "w949-thaugrim-looks": {
    setup: t => two(t, THAUGRIM, ORC, { col: 10, name: "Orc" }),
    parts: [
      { claim: "w949-thaugrim-looks#1", text: "Shove's and Trip's Body and Signature buttons: none cut, none outside the window, none over another, easy to read, in both looks and themes", timeout: 45000, async run(t) {
        const held = t.who("Thaugrim").actor.items.filter(i => i.type === "weapon" && i.system.wielded); t.check("both his hands are on the Mattock", held.length === 1 && Number(held[0].system.hands) === 2, held.map(w => w.name));
        for (const [look, theme] of [["modern", "dark"], ["modern", "light"], ["classic", "dark"], ["classic", "light"]]) {
          await t.look(look); await t.theme(theme);
          for (const n of ["Shove", "Trip"]) {
            const at = `${n}, ${look} ${theme}`; await t.select("Thaugrim"); await t.target("Orc"); await open(t, "Thaugrim", n); const el = rolldlg(t), all = t.$$('.rd-bar button[data-act="roll"]', el), main = ["Roll \u00b7 Body +2", "Roll \u00b7 Signature vs. Body +2"].map(w => all.find(b => say(b) === w && !b.disabled));
            t.check(`${at}: a Body and a Signature button`, main.every(Boolean), all.map(say));
            t.equal(`${at}: buttons cut or outside the window`, all.filter(b => !t.inside(b, t.$(".window-content", el)) || t.cutText(b).length).map(say), []);
            const r = all.map(b => t.box(b)); t.check(`${at}: none over another`, all.every((b, i) => all.every((c, j) => j <= i || r[i].right <= r[j].left + 1 || r[j].right <= r[i].left + 1 || r[i].bottom <= r[j].top + 1 || r[j].bottom <= r[i].top + 1)), r);
            for (const b of main.filter(Boolean)) { t.readable(`${at}: ${say(b)}`, b); const px = parseFloat(t.css(b, "fontSize")); t.check(`${at}: letters of 12 px or more`, px >= 12, px); }
            await shut(t);
          }
        }
      } },
      { claim: "w949-thaugrim-looks#2", fresh: true, text: "Dying, 3 damage to both pools: the window asks which Check, the question above its buttons, and Body Check goes on to the roll", async run(t) {
        const th = t.who("Thaugrim"); await dying(t, th); const hit = await t.damage(th, { vigor: 3, resolve: 3, from: "Orc" }), w = await t.window("pw-down", { timeout: 6000 }), q = t.need(t.$(".kf-q", w.element), "the question"), foot = t.need(t.$(".kf-foot", w.element), "the buttons");
        t.check("it asks", /3 Vigor and 3 Resolve damage\. Which Check do you make\?/.test(say(q)), say(q)); t.equal("its buttons", t.$$("button[data-k]", w.element).map(say), ["Body Check", "Mind Check"]);
        const a = t.box(q), b = t.box(foot); t.check("the question is above its buttons, both in the window", a.height > 0 && a.bottom <= b.top + 1 && t.inside(q, w.element) && t.inside(foot, w.element), { question: a, buttons: b }); t.check("the window is on the screen", t.inView(w.element), t.box(w.element));
        await t.click(button(t, "Body Check", w.element)); t.check("Body Check opens its roll", !!(await t.until(() => rolldlg(t) || !w.rendered, { timeout: 4000, soft: true })), hit.landed);
      } },
      { claim: "w949-thaugrim-looks#2", kind: "player", text: "the Down window is on his player's screen, not on the GM's", question: "Na tela do JOGADOR, apareceu a janela do Thaugrim que pergunta qual Check fazer (\u201cWhich Check do you make?\u201d)?", async run(t) {
        const th = t.who("Thaugrim"); await dying(t, th); await t.own(th); await t.sleep(500); await t.damage(th, { vigor: 3, resolve: 3, from: "Orc" }); await t.sleep(1500); t.check("no Down window on the GM's screen", !t.windowOf("pw-down"));
      } }
    ]
  },

  "n898-hex": {
    setup: t => two(t, TIRZA, ACO, { col: 11 }),
    parts: [
      { claim: "n898-hex#1", text: "Lay a Hex costs 1 AP, and no seal is drawn on Tirza's own token", async run(t) {
        const ap = t.ap("Tirza"); await open(t, "Tirza", "Lay a Hex"); await go(t); await t.until(() => has(t.who("Tirza"), /^Lay a Hex/), { what: "Lay a Hex on Tirza" }); await t.sleep(500);
        t.equal("the AP it takes", ap - t.ap("Tirza"), 1); t.equal("seals on her token", seals(t, "Tirza").length, 0);
      } },
      { claim: "n898-hex#2", text: "Crooked Step, its Save failed: a violet seal with Tirza's picture is drawn on the Acolyte's token, and it goes with the curse", timeout: 60000, async run(t) {
        const aco = t.who(ACO), ti = t.who("Tirza"); await t.select("Tirza"); await t.target(ACO); await open(t, "Tirza", "Crooked Step");
        const t3 = say(t.$$(".rdc-l", rolldlg(t)).find(e => /^Tier 3/.test(say(e)))); t.check("its Tier 3's words", /Thetarget'snext\[?Move\]?Actioncosts1extrasquaretostart\(EoT\)/.test(tight(t3)), t3); await shut(t);
        const msg = await cast(t, "Tirza", "Crooked Step"); t.equal("the Acolyte's Save", await save(t, msg, ACO, 1), 1); await t.until(() => seals(t, aco).length, { timeout: 4000, soft: true }); await t.until(() => loaded(seals(t, aco)[0]?.sprite?.obj), { timeout: 3000, soft: true });
        const s = seals(t, aco), pic = file(ti.doc.texture?.src); sealOn(t, ACO, s, { points: 6, color: 0x9a6ad6, name: "a violet hexagon" }); t.check("it has Tirza's picture", pic && s[0]?.pic.includes(decodeURIComponent(pic)), { seal: s[0]?.pic, token: pic }); t.check("and it is loaded", loaded(s[0]?.sprite?.obj)); t.equal("none on Tirza", seals(t, ti).length, 0);
        let n = 0, held = true; for (; n < 8 && has(aco, /Crooked Step/); n++) { held &&= seals(t, aco).length === 1; await t.endTurn(); } await t.sleep(400);
        t.check("it stays as long as the curse", held && n > 0 && n < 8, { turns: n, left: names(aco) }); t.equal("and is gone after it", seals(t, aco).length, 0);
      } },
      { claim: "n898-hex#4", fresh: true, text: "an Ash Acolyte Down by Kindling: the mouse over its burning square shows Hazardous Terrain [HT: Entering], beside the pointer and on the screen", async run(t) {
        const aco = t.who(ACO), n0 = t.scene.regions.size; await t.health(aco, { vigor: aco.actor.system.pool - 1 }); await t.damage(aco, { vigor: 5, from: "Tirza" }); const w = await t.window(/Kindling/, { timeout: 5000, soft: true }); if (w) { await t.click(t.need(t.$("button.rd-go", w.element), "Kindling's Use")); }
        await t.until(() => t.scene.regions.size > n0, { what: "the burning square", timeout: 5000 }); await t.sleep(400); await t.untarget(); const p = await t.mapMove(aco); await t.sleep(250);
        const tip = t.need(t.$(".twod12-zonetip"), "the area's tooltip"), m = t.toScreen(p), b = t.box(tip); t.check("it is shown, with its words", t.css(tip, "display") !== "none" && tight(tip).includes("HazardousTerrain[HT:Entering]"), say(tip));
        t.check("beside the pointer, on the screen", t.inView(tip) && b.left - m.x < 60 && m.x - b.right < 60 && b.top - m.y < 60 && m.y - b.bottom < 60, { tip: b, mouse: m }); await t.mapMove(4, 4); await t.sleep(250); t.equal("the mouse elsewhere: hidden", t.css(tip, "display"), "none");
      } }
    ]
  },

  "n939-sustained": {
    async setup(t) {
      await dress(); await t.spawn(TIRZA, { col: 9, row: 8, name: "Tirza" }); await t.spawn(ORC, { col: 12, row: 8, name: "Orc" }); const i = await t.give("Tirza", "Mind Needle", "actions");   // she doesn't have it: added, with the trait and a Condition of 1 round
      const versions = foundry.utils.deepClone(i.toObject().system.versions); for (const v of versions) for (const n of [1, 2, 3]) v[`x${n}`] = "@Condition[vulnerable|value:1|rounds:1]{Vulnerable 1 (1 round)}"; await i.update({ "system.traits": [...i.system.traits, "sustained"], "system.versions": versions });
      await t.combat(null, { order: ["Tirza", "Orc"] }); await t.turnOf("Tirza"); await t.openChat(); await t.select("Tirza"); await t.target("Orc");
    },
    parts: [
      { claim: "n939-sustained#flow", timeout: 60000, text: "the Situational tab holds Mind Needle with Hold (off on the turn it was cast) and End it; Hold takes 1 AP; unpaid, a bar asks after the turn: Hold it, then Let it end", async run(t) {
        const orc = t.who("Orc"), on = () => !!fx(orc, "vulnerable"), rows = async () => { const h = await situational(t, "Tirza"); return Object.fromEntries(t.$$('[data-hud="sustain"][data-name="Mind Needle"]', h).map(b => [b.dataset.what, b])); };
        const msg = await attack(t, "Tirza", "Mind Needle", 2); await damage(t, msg); await t.until(on, { what: "Vulnerable on the orc" }); const a = await rows(); t.check("cast this turn: Hold is there and off, End it is on", a.hold?.disabled === true && a.end?.disabled === false && say(a.end) === "End it", { hold: a.hold?.outerHTML, end: a.end?.outerHTML });
        await t.endTurn(); await t.turnOf("Tirza"); const b = await rows(), ap = t.ap("Tirza"); t.equal("on her next turn", say(b.hold), "Hold \u00b7 1 AP"); await t.click(b.hold); await t.sleep(500); t.equal("it takes", ap - t.ap("Tirza"), 1);
        const bar = () => t.$$(".twod12-linebar").find(x => /Mind Needle/.test(say(x)) && /hold it/.test(say(x))) ?? null, C = await t.system("combat");
        await t.endTurn(); t.check("the Condition stays, with no question", on() && !bar());
        const ask = async words => { await t.turnOf("Tirza"); await t.setAP("Tirza", 1); const p = Promise.resolve(C.endTurnFor(t.fight)); p.catch(() => {}); await t.until(bar, { what: "the bar that asks", timeout: 6000, fail: true }); const now = t.ap("Tirza"); await t.click(t.need(button(t, words, bar()), `${words} on the bar`)); await t.until(() => !bar(), { what: "the bar answered" }); await t.sleep(900); return now; };
        const full = await ask(/^Hold it/); t.equal("her AP when it asks, regained", full, 4); t.equal("Hold it takes 1 AP", t.ap("Tirza"), 3); t.check("the Condition stays", on());
        await ask(/^Let it end/); t.check("Let it end: the Condition is gone", !on(), names(orc));
      } },
      { claim: "n939-sustained#3", kind: "player", text: "the bar that asks is on her player's screen, not on the GM's", question: "Na tela do JOGADOR, apareceu a barra que pergunta se a Tirza segura o Mind Needle por mais 1 rodada (\u201chold it\u201d)?", async run(t) {
        await t.own("Tirza"); await t.sleep(500); const msg = await attack(t, "Tirza", "Mind Needle", 2); await damage(t, msg); await t.until(() => fx(t.who("Orc"), "vulnerable"), { what: "Vulnerable on the orc" }); await t.endTurn(); await t.turnOf("Tirza");
        const C = await t.system("combat"); Promise.resolve(C.endTurnFor(t.fight)).catch(() => {}); await t.sleep(2500); t.check("no such bar on the GM's screen", !t.$$(".twod12-linebar").some(x => /Mind Needle/.test(say(x))));
      } }
    ]
  },

  "w949-tirza-looks": {
    async setup(t) { await dress(); await t.openChat(); },
    parts: [
      { claim: "w949-tirza-looks#1", timeout: 60000, text: "Hold the Hex on a creature under two of her Actions: one window lists both, the second is picked and gains a round, and the card names it", async run(t) {
        await two(t, TIRZA, ACO, { col: 11 }); const aco = t.who(ACO), left = n => effectsOf(aco.actor).find(e => flag(e, "cause")?.actionName === n)?.getFlag(F, "remaining");
        await open(t, "Tirza", "Lay a Hex"); await go(t); await t.sleep(600); await t.select("Tirza"); await t.target(ACO); t.equal("Crooked Step's Save", await save(t, await cast(t, "Tirza", "Crooked Step"), ACO, 1), 1);
        await t.endTurn(); await t.turnOf("Tirza"); await t.select("Tirza"); await t.target(ACO); t.equal("Hexing Stare's Save", await save(t, await cast(t, "Tirza", "Hexing Stare"), ACO, 1), 1); await t.until(() => left("Hexing Stare") !== undefined, { what: "Hexing Stare's Effect" });
        const was = [left("Crooked Step"), left("Hexing Stare")], since = t.now(); await t.select("Tirza"); await t.target(ACO); await t.use("Tirza", "Hold the Hex", { wait: 100 }); const w = await t.until(() => { const x = t.windowOf(/^Extend/); if (x) return x; if (rolldlg(t)) return go(t).then(() => null); return null; }, { what: "the window that asks which Action", timeout: 8000, every: 200 });
        t.check("it asks which Action", /which Action/i.test(say(t.$(".pa-q", w.element))), say(w.element)); t.equal("it lists both", t.$$(".pa-t", w.element).map(say), ["Crooked Step", "Hexing Stare"]);
        await t.click(t.need(t.$$(".pa-opt", w.element)[1], "the second Action")); if (await t.until(() => rolldlg(t), { timeout: 700, soft: true })) await go(t); await t.until(() => left("Hexing Stare") !== was[1], { timeout: 4000, soft: true }); await t.sleep(400); t.equal("the rounds left, Crooked Step's and Hexing Stare's", [left("Crooked Step"), left("Hexing Stare")], [was[0], was[1] + 1]);
        const its = effectsOf(aco.actor).find(e => flag(e, "cause")?.actionName === "Hexing Stare").name, cards = tight(t.messages(since).map(m => t.cardEl(m)?.textContent ?? "").join(" ")); t.check("the card names what it extended", cards.includes(tight(`${its} +1 round`)), { its, card: cards.slice(-240) });
      } },
      { claim: "w949-tirza-looks#2", fresh: true, timeout: 60000, text: "Borrowed Pace on a wolf: dragged, her movement area reaches 1 square more than before, and the wolf's reaches as far as hers", async run(t) {
        await t.spawn(TIRZA, { col: 14, row: 9, name: "Tirza" }); await t.spawn(WOLF, { col: 17, row: 11, name: "Wolf" }); await t.combat(null, { order: ["Tirza", "Wolf"] }); await t.turnOf("Tirza"); await t.openChat();
        const M = await t.system("move"), squares = who => M.dragRangeSquares(t.who(who).combatant, t.fight).squares, map = canvas.interface;
        // the drag held over a square: how far the area drawn round the token goes to each side, in squares (its bounds less the space itself), and the ruler's words
        const reach = async (who, by) => {
          const old = new Set(map.children), c = { ...t.who(who).center }, h = await t.drag(who, by, { drop: false }); t.need(!h.fallback, `a real drag of ${who} (Foundry took none from the pointer's events)`); await t.sleep(200);
          const areas = [...map.children].filter(g => !old.has(g) && Array.isArray(g.geometry?.graphicsData)).map(g => ({ n: g.geometry.graphicsData.length, b: g.getLocalBounds() })).filter(x => x.b.width >= 300 && Math.abs(x.b.x + x.b.width / 2 - c.x) < 60).sort((x, y) => y.n - x.n);
          t.note(`${who}'s ruler: ${h.labels().join(" | ") || "no label"}`); await h.cancel(); await t.sleep(300); return areas.length ? Math.round((areas[0].b.width / 100 - 1) / 2) : null;
        };
        const s0 = squares("Tirza"), r0 = await reach("Tirza", [2, 0]); await t.select("Tirza"); await t.target("Wolf"); const wolf0 = t.who("Wolf").actor.system.moveSpeed ?? t.who("Wolf").actor.system.speed; t.check("the wolf is faster than her", wolf0 > s0, [wolf0, s0]);
        const T = await save(t, await cast(t, "Tirza", "Borrowed Pace"), "Wolf", 1); t.equal("the wolf's Save", T, 1); await t.until(() => has(t.who("Wolf"), /^Borrowed Pace/), { what: "Borrowed Pace on the wolf" }); await t.sleep(300);
        const s1 = squares("Tirza"), r1 = await reach("Tirza", [2, 0]); t.equal("the squares a drag of hers has", s1, s0 + 1); t.equal("the area drawn for her, before and after", [r0, r1], [s0, s0 + 1]);
        await t.endTurn(); const w1 = squares("Wolf"), rw = await reach("Wolf", [2, 0]); t.equal("the wolf's squares are hers", w1, s1); t.equal("and the area drawn for it", rw, s1);
      } },
      { claim: "w949-tirza-looks#flow", fresh: true, timeout: 60000, text: "Mind Needle's Strained line on an orc behind a goblin: Ragde's window then shows its Cover one level lower", async run(t) {
        await t.spawn(RAGDE, { col: 8, row: 9, name: "Ragde" }); await t.spawn(TIRZA, { col: 8, row: 6, name: "Tirza" }); await t.spawn(GOBLIN, { col: 10, row: 9, name: "Goblin" }); await t.spawn(ORC, { col: 13, row: 9, name: "Orc" }); await t.give("Tirza", "Mind Needle", "actions"); const orc = t.who("Orc");
        await t.combat(null, { order: ["Ragde", "Tirza", "Goblin", "Orc"] }); await t.turnOf("Ragde"); await t.openChat(); await t.select("Ragde"); await mode(t, "Ragde", "Channel Elements", "Fire Gate"); await t.turnOf("Tirza");
        const cover = async () => { await t.select("Ragde"); await t.target("Orc"); await t.use("Ragde", "Elemental Blast (Fire)", { wait: 600 }); if (!rolldlg(t)) await t.click(await t.until(() => { for (const w of t.$$(".application")) { const b = button(t, "Use it anyway", w); if (b) return b; } return null; }, { what: "Use it anyway (it is Tirza's turn)" })); await t.until(() => rolldlg(t), { what: "Ragde's roll window" }); await unfold(t); const l = t.$$(".rd-line", rolldlg(t)).filter(x => /cover/i.test(say(t.$(".rd-lname", x)))).map(x => say(x)).join(" / "); await shut(t); return l; };
        const before = await cover(); t.check("before: Low cover, 1 Bane", /\u25bc1/.test(before) && /Low cover/.test(before), before); await t.health(orc, { strained: true }); await t.sleep(300);
        await t.select("Tirza"); await t.target("Orc"); await damage(t, await attack(t, "Tirza", "Mind Needle", 3)); await t.until(() => has(orc, /^Mind Needle/), { what: "Mind Needle's Effect on the orc" });
        const after = await cover(); t.check("after: Low cover \u2192 No cover, and no Bane", /Low cover \u2192 No cover/.test(after) && !/\u25bc1/.test(after), { before, after });
      } }
    ]
  },

  "w949-ragde-looks": {
    async setup(t) { await dress(); await t.spawn(RAGDE, { col: 9, row: 8, name: "Ragde" }); await t.spawn(ORC, { col: 20, row: 8, name: "Orc" }); await t.combat(null, { order: ["Ragde", "Orc"] }); await t.turnOf("Ragde"); await t.openChat(); await t.select("Ragde"); await mode(t, "Ragde", "Channel Elements", "Fire Gate"); await ready(t, "Ragde"); },
    parts: [
      { claim: "w949-ragde-looks#2", timeout: 45000, text: "Heat Haze's 1 AP, no Frequency warned of at its first use; You too on: Ragde's own row asks his Save, he rolls it; its second use has the warning", async run(t) {
        const warns = () => say(t.$(".rd-warns", rolldlg(t))); await open(t, "Ragde", "Heat Haze", { ap: 1 }); t.check("the first use warns of no Frequency", !/\bUsed\b/.test(warns()), warns()); await shut(t);
        const msg = await cast(t, "Ragde", "Heat Haze", { ap: 1, you: true }), b = await t.until(() => t.$('[data-twod12="saveRoll"]', t.cardEl(msg)), { what: "his Save's Roll on the card" }); t.equal("whose Saves the card asks", flag(msg, "saveCard").rows.map(r => r.name), ["Ragde"]); b.scrollIntoView?.({ block: "center" }); await t.sleep(200); t.check("his Roll is in sight", b.getBoundingClientRect().width > 0 && !t.covered(b), t.box(b));
        t.equal("and he can roll it", await save(t, msg, "Ragde", 1), 1); await t.endTurn(); await t.turnOf("Ragde"); await t.select("Ragde"); await open(t, "Ragde", "Heat Haze", { ap: 1 }); t.check('the second use warns "Used this encounter"', /Used this encounter/.test(warns()), warns()); await shut(t);
      } },
      { claim: "w949-ragde-looks#2", fresh: true, text: "You too on and an orc in the area: he still gets his own Save", async run(t) {
        await t.who("Orc").doc.update({ x: 1000, y: 800 }, { animate: false }); await t.sleep(300); await ready(t, "Ragde"); const msg = await cast(t, "Ragde", "Heat Haze", { ap: 1, you: true });
        t.equal("whose Saves the card asks", flag(msg, "saveCard").rows.map(r => r.name).sort(), ["Orc", "Ragde"]);
      } },
      { claim: "w949-ragde-looks#1", fresh: true, text: 'the 0 AP first puts the smoke on him, and the 1 AP after it has no "Used this encounter" warning', async run(t) {
        await zeroApWorks(t); await ready(t, "Ragde"); await open(t, "Ragde", "Heat Haze", { ap: 0 }); await go(t); await t.until(() => has(t.who("Ragde"), /^Heat Haze \(Smoke\)/), { what: "the smoke on Ragde", fail: true });
        await t.select("Ragde"); await open(t, "Ragde", "Heat Haze", { ap: 1 }); const w = say(t.$(".rd-warns", rolldlg(t))); t.check("no such warning, nor Used this turn", !/Used this (encounter|turn)/.test(w), w);
      } },
      { claim: "w949-ragde-looks#3", fresh: true, text: 'on another creature\'s turn the 0 AP switches the smoke off, with no "not your turn" question', async run(t) {
        await zeroApWorks(t); const r = t.who("Ragde"); await t.put(r, "Heat Haze (Smoke)", { origin: r }); await t.turnOf("Orc"); await t.select(r); await t.use(r, "Heat Haze", { ap: 0, wait: 1500 });
        t.check("no question", !t.$$(".application").some(w => /not your turn/i.test(say(w)))); if (rolldlg(t)) await go(t); await t.until(() => !has(r, /^Heat Haze \(Smoke\)/), { what: "the smoke gone", fail: true });
      } },
      { claim: "w949-ragde-looks#2", kind: "player", text: "his Save is asked on his player's screen", question: "Na tela do JOGADOR, o cart\u00e3o do Heat Haze no chat mostra o bot\u00e3o Roll para o Ragde fazer o pr\u00f3prio Save?", async run(t) {
        await t.own("Ragde"); await t.sleep(500); await ready(t, "Ragde"); const msg = await cast(t, "Ragde", "Heat Haze", { ap: 1, you: true }); t.equal("whose Saves the card asks", flag(msg, "saveCard").rows.map(r => r.name), ["Ragde"]);
      } }
    ]
  },

  "n948-half-line": {
    async setup(t) {
      await dress(); await t.spawn(AVELINE, { col: 9, row: 8, name: "Aveline" }); await t.spawn(SYLWEN, { col: 11, row: 8, name: "Sylwen" }); await t.spawn(ORC, { col: 11, row: 9, name: "Orc" });
      await t.combat(null, { order: ["Aveline", "Orc", "Sylwen"] }); await t.turnOf("Aveline"); await t.openChat(); await t.select("Aveline"); await t.target("Orc");
    },
    parts: [{ claim: "n948-half-line#flow", timeout: 75000, text: "the orc she Judged hits Sylwen, Aveline answers with Shield of Faith: the damage is halved, the Reactions report says it, and no line of its own does", async run(t) {
      const syl = t.who("Sylwen"); await open(t, "Aveline", "Judge"); await go(t); await t.until(() => t.who("Aveline").actor.getFlag(F, "quarry"), { what: "the orc Judged" }); await t.sleep(300); await t.turnOf("Orc"); await t.select("Orc"); await t.target("Sylwen");
      const since = t.now(), msg = await attack(t, "Orc", "Basic Attack", 2); await damage(t, msg, { die: 3, wait: false }); const rx = await t.until(() => t.messages(since).find(m => t.$('[data-twod12="rxUse"]', t.cardEl(m))), { what: "the Reactions' message, with Use", timeout: 8000 });
      const full = Number(/(\d+)held/.exec(tight(t.cardEl(rx)))?.[1]) || 0; await press(t, rx, '[data-twod12="rxUse"]', "Shield of Faith's Use"); const w = await t.until(() => rolldlg(t), { timeout: 5000, soft: true }); if (w) { t.check("it is Shield of Faith's window", /Shield of Faith/.test(say(w))); await go(t); }
      await t.afterReactions(() => lethal(syl) > 0, { what: "the damage on Sylwen", fail: true }); await t.sleep(600); const took = lethal(syl); t.check("the damage is halved, rounded up", full > 1 && took === Math.ceil(full / 2), { full, took });
      const card = tight(t.cardEl(msg)); t.check("the report on the hit's card says it", card.includes(`Sylwentakes${took},not${full}`) && /ShieldofFaith/.test(card), card.slice(-300)); t.equal('lines that say "takes half of the damage"', t.messages(since).map(m => say(t.cardEl(m))).filter(x => /takes half of the damage/i.test(x)), []);
    } }]
  },

  "stack-two-auras": {
    async setup(t) {   // the two hand-made Effects: "+1 Defense, Support", and an Aura of 2 squares that gives it to allies
      await dress(); const make = (name, rules) => Item.create({ name, type: "effect", img: "icons/svg/aura.svg", system: { rules } }), gift = t.need(await make("Steady Ranks", [{ ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus", named: "support" }]), "the Effect"), aura = t.need(await make("Steady Ranks Aura", [{ ruleType: "aura", size: "2", inside: [{ row: "givesEffect", affects: "allies", effect: { uuid: gift.uuid, name: gift.name } }] }]), "the Aura");
      await t.spawn(SYLWEN, { col: 12, row: 8, name: "Sylwen" }); await t.spawn(AVELINE, { col: 11, row: 8, name: "Aveline" }); await t.spawn(DURGAN, { col: 13, row: 8, name: "Durgan" }); await t.spawn(ORC, { col: 24, row: 8, name: "Orc" });
      await t.combat(null, { order: ["Sylwen", "Aveline", "Durgan", "Orc"] }); await t.turnOf("Sylwen"); await t.select("Sylwen"); t.shared.ad0 = await armorNow(t); const E = await t.system("effects"); for (const n of ["Aveline", "Durgan"]) { const a = t.who(n).actor; await E.createEffect(a, aura, E.originInfo(a.uuid)); }
      await t.until(() => dock(t).length === 2, { what: "the two instances in Sylwen's dock", timeout: 6000 }); await t.sleep(500);
    },
    parts: [
      { claim: "stack-two-auras#1", text: "one of the two icons in her dock is really fainter than the other, and her Armor Defense is 1 higher, not 2", async run(t) {
        const l = dock(t).map(i => ({ off: i.classList.contains("fx-off"), opacity: parseFloat(t.css(i, "opacity")) })), off = l.find(x => x.off), on = l.find(x => !x.off); t.check("one is marked as not counting", l.length === 2 && !!off && !!on, l);
        t.check("and drawn fainter, but not gone", off?.opacity < 0.75 * on?.opacity && off?.opacity > 0.25, l); t.check("both are in sight", dock(t).every(i => t.inView(i)), dock(t).map(i => t.box(i))); t.check("she had an Armor Defense before", t.shared.ad0 > 0, t.shared.ad0); t.equal("her Armor Defense", await armorNow(t), t.shared.ad0 + 1);
      } },
      { claim: "stack-two-auras#2", timeout: 45000, text: "Aveline walks away: frame by frame the dock goes from two icons to one and is never without one that counts; nothing is put back, and the +1 stays", async run(t) {
        const syl = t.who("Sylwen"), log = t.hooks(["createActiveEffect", "deleteActiveEffect"], a => a[0]), SB = await t.system("statbreak"), watch = t.sample(() => ({ icons: dock(t).map(i => (i.classList.contains("fx-off") ? "off" : "on")).join("+"), dim: dock(t).some(i => !i.classList.contains("fx-off") && parseFloat(getComputedStyle(i).opacity) < 0.95), ad: SB.statBreakdowns(syl.actor).ad.total }), 6000);
        const E = t.who("Aveline"); await E.doc.move([{ x: 1000, y: 800 }]); await t.sleep(500); await E.doc.move([{ x: 900, y: 1300 }, { x: 800, y: 1500 }]); await t.until(() => dock(t).length === 1, { what: "one icon left", timeout: 4000, fail: true }); const seen = await watch, steps = seen.map(x => x.value.icons).filter((x, i, l) => x !== l[i - 1]);
        t.check("the dock's icons: two, then one that counts", /^(on\+off|off\+on)$/.test(steps[0]) && steps.at(-1) === "on" && steps.length <= 3 && steps.every(x => x.split("+").includes("on")), steps); t.check("the one that stays never fades in anew", !seen.some(x => x.value.dim), seen.filter(x => x.value.dim).length);
        t.equal("her Armor Defense at every frame", [...new Set(seen.map(x => x.value.ad))], [t.shared.ad0 + 1]); t.equal("what came and went on her", log.filter(x => x.args.parent === syl.actor).map(x => `${x.hook === "createActiveEffect" ? "put on" : "taken off"} ${x.args.name}`), ["taken off Steady Ranks"]);
      } },
      { claim: "stack-two-auras#1", kind: "look", text: "the instance that doesn't count is faint enough to notice and clear enough to read", question: "No canto superior direito da tela, nos \u00edcones de efeitos da Sylwen (os dois iguais, de aura), um est\u00e1 mais apagado: d\u00e1 para notar a diferen\u00e7a e ainda ver o desenho dele?", async run(t) { await t.select("Sylwen"); await t.sleep(500); } }
    ]
  },

  "n945-lingering": {
    async setup(t) { await dress(); await t.spawn(ORC, { col: 12, row: 8, name: "Orc" }); await t.spawn(KAELA, { col: 9, row: 8, name: "Kaela" }); await t.combat(null, { order: ["Orc", "Kaela"] }); await t.turnOf("Orc"); await t.openChat(); await t.select("Orc"); },
    parts: [
      { claim: "n945-lingering#1", text: "Lingering in the condition window, on the orc's token and on its sheet: the name, and the drop's picture really loaded in the three", async run(t) {
        const orc = t.who("Orc"), pal = await palette(t, orc), row = t.need(pal.querySelector('[data-status-row="lingering"]'), "Lingering in the condition window"), img = row.querySelector("img"); t.equal("its name there", say(row.querySelector(".twod12-sname")), "Lingering"); await t.until(() => picOk(img), { timeout: 3000, soft: true }); t.check("its picture there", picOk(img) && /\/lingering\.svg/.test(img.src), img?.src); t.check("nothing says Bleed", !/bleed/i.test(say(pal)));
        await t.click(row); const w = await t.window(/^Lingering/, { timeout: 5000 }); await t.click(t.need(button(t, "Apply", w.element), "Apply")); const e = await t.until(() => fx(orc, "lingering"), { what: "Lingering on the orc" }), own = () => [...(orc.token.effects?.children ?? [])].find(o => srcOf(o).includes("lingering.svg")) ?? null; await t.until(() => loaded(own()), { timeout: 4000, soft: true });
        t.check("the Effect's name", /^Lingering\b/.test(e.name), e.name); t.check("the token has the drop's picture, loaded", loaded(own()), srcOf(own())); const el = await t.sheet(orc, { tab: SHEET_FX }), its = () => el.querySelector(`.ps-erow[data-effect-id="${e.id}"]`), pic = await t.until(() => picOk(t.$(".ps-eic img", its())) && t.$(".ps-eic img", its()), { timeout: 3000, soft: true });
        t.check("the sheet: the name and the picture", /^Lingering\b/.test(say(t.$("b a", its()))) && picOk(pic) && /\/lingering\.svg/.test(pic.src), its()?.outerHTML?.slice(0, 300)); await orc.actor.sheet.close({ animate: false });
      } },
      { claim: "n945-lingering#flow", after: "n945-lingering#1", timeout: 45000, text: "its damage comes at the end of the orc's turn, Shake Off's Tier 3 ends it, and a card's button gives the same name and picture", async run(t) {
        const orc = t.who("Orc"), was = lethal(orc); await t.dice(1); await t.endTurn(); await t.dice(null); await t.until(() => lethal(orc) > was, { what: "Lingering's damage at the end of the orc's turn", fail: true }); await t.turnOf("Orc"); await t.select("Orc"); await t.target("Orc"); await open(t, "Orc", "Shake Off"); t.check("Shake Off is a Body Save", /Body Save/.test(say(rolldlg(t))), say(rolldlg(t)).slice(0, 160));
        await t.dice([11, 10]); await go(t); await t.until(() => !fx(orc, "lingering"), { what: "a Tier 3 ends it", timeout: 8000, fail: true }); await t.dice(null);
        await ready(t, "Orc", "Kaela"); await t.use("Orc", "Barbed Javelin", { wait: 1200 }); if (!rolldlg(t)) await t.click(t.need(t.$(".pickwin [data-confirm], .pickwin .pa-opt"), "the question before the Barbed Javelin")); const msg = t.need(await t.roll({ tier: 3 }), "its card");
        const chip = await t.until(() => t.$$('[data-twod12-inline="Condition"]', t.cardEl(msg)).find(x => /lingering/.test(x.dataset.cfg ?? "")), { what: "Lingering's button on the card" }); t.check("the button says Lingering", /^Lingering/.test(say(chip)), say(chip)); await t.untarget(); await t.select("Kaela"); await t.click(chip);
        const e = await t.until(() => fx(t.who("Kaela"), "lingering"), { what: "Lingering on Kaela" }); t.check("the same name and picture", /^Lingering\b/.test(e.name) && /\/lingering\.svg$/.test(e.img), [e.name, e.img]);
      } }
    ]
  },

  "n880-warn-mark": {
    setup: t => two(t, THAUGRIM, ORC, { col: 10, name: "Orc" }),
    parts: [
      { claim: "n880-warn-mark#1", text: "Raven's Beak on an orc that isn't Prone: a \u26a0 right after the card's name, small, a vivid red that can be read, in both looks and themes; the reason under the mouse", timeout: 45000, async run(t) {
        await t.select("Thaugrim"); await open(t, "Thaugrim", "Raven's Beak"); const why = t.$$(".rd-warn", rolldlg(t)).map(say).find(x => /isn't Prone \(its Requirement\)/.test(x)); t.check("the window warns first", !!why); const msg = t.need(await t.roll({ tier: 2 }), "Raven's Beak's card"), mark = () => t.need(t.$(".cc-warn", t.cardEl(msg)), "the \u26a0 on the card"), name = () => t.$(".cc-head .cc-name", t.cardEl(msg));
        t.check("right after the name, once", name()?.nextElementSibling === mark() && t.$$(".cc-warn", t.cardEl(msg)).length === 1); mark().scrollIntoView?.({ block: "center" }); await t.sleep(300);
        for (const [look, theme] of [["modern", "dark"], ["modern", "light"], ["classic", "dark"], ["classic", "light"]]) { await t.look(look); await t.theme(theme); await t.sleep(300); const at = `${look} ${theme}`, [r, g, b] = t.rgba(t.css(mark(), "color")); t.check(`${at}: a vivid red`, r - Math.max(g, b) >= 140, [r, g, b]); t.check(`${at}: no bigger than the name`, parseFloat(t.css(mark(), "fontSize")) <= parseFloat(t.css(name(), "fontSize")) && t.box(mark()).height > 5, [t.css(mark(), "fontSize"), t.css(name(), "fontSize")]); t.readable(`${at}: the \u26a0`, mark(), 3); }
        await t.hover(mark()); await t.until(() => game.tooltip?.element === mark(), { timeout: 2500, soft: true }); t.equal("the mouse over it shows the reason", say(game.tooltip?.tooltip), why); await t.unhover();
      } },
      { claim: "n880-warn-mark#2", text: "against a Prone orc: no \u26a0, and no warning in the window", async run(t) {
        await t.put("Orc", "Prone"); await ready(t, "Thaugrim", "Orc"); await open(t, "Thaugrim", "Raven's Beak"); t.equal("the window's warnings about Prone", t.$$(".rd-warn", rolldlg(t)).map(say).filter(x => /Prone/.test(x)), []); const msg = t.need(await t.roll({ tier: 2 }), "its card"); t.check("the card is there", !!t.$(".cc-head .cc-name", await t.until(() => t.cardEl(msg), { what: "the card in the chat" }))); t.equal("the \u26a0s on it", t.$$(".cc-warn", t.cardEl(msg)).length, 0);
      } },
      { claim: "n880-warn-mark#1", kind: "look", text: "the vivid red \u26a0 is easy to see beside the card's name", question: "No \u00faltimo cart\u00e3o do chat (Raven's Beak), voc\u00ea nota o \u26a0 vermelho ao lado do nome sem precisar procurar?", async run(t) {
        await t.select("Thaugrim"); await attack(t, "Thaugrim", "Raven's Beak", 2); await t.openChat(); await t.sleep(500);
      } }
    ]
  },

  "n946-gates": {
    async setup(t) { await dress(); await t.spawn(RAGDE, { col: 9, row: 8, name: "Ragde" }); await t.spawn(ORC, { col: 10, row: 8, name: "Orc" }); await t.combat(null, { order: ["Ragde", "Orc"] }); await t.turnOf("Ragde"); await t.openChat(); await t.select("Ragde"); },
    parts: [
      { claim: "n946-gates#2", text: "Ragde's sheet open on Actions, the Earth Gate used from the HUD: the sheet and the HUD show its two Actions by themselves", async run(t) {
        const el = await t.sheet("Ragde", { tab: "actions" }), tab = () => t.$('.tab[data-tab="actions"]', el), four = root => GATED.filter(n => say(root).includes(n)); t.equal("no Gate: of the four, the sheet shows", four(tab()), []); t.check("and Channel Elements", say(tab()).includes("Channel Elements")); t.equal("the Build tab lists", four(t.$('.tab[data-tab="build"]', el)), GATED);
        await mode(t, "Ragde", "Channel Elements", "Earth Gate"); await t.until(() => four(tab()).length, { what: "the open sheet changes by itself", timeout: 5000, fail: true }); t.equal("the Earth Gate: the sheet shows", four(tab()), ["Elemental Blast (Earth)", "Living Stone"]); t.equal("the HUD shows", await gated(t), ["Elemental Blast (Earth)", "Living Stone"]); await t.who("Ragde").actor.sheet.close({ animate: false });
      } },
      { claim: "n946-gates#flow", after: "n946-gates#2", timeout: 45000, text: "the Fire Gate on his next turn: its two instead; its Effect deleted: none; the Earth Gate again: an orc's Strike offers Living Stone", async run(t) {
        await t.endTurn(); await t.turnOf("Ragde"); await t.select("Ragde"); await mode(t, "Ragde", "Channel Elements", "Fire Gate"); t.equal("the Fire Gate: the HUD shows", await gated(t), ["Elemental Blast (Fire)", "Heat Haze"]);
        await t.need(effectsOf(t.who("Ragde").actor).find(e => /Fire Gate/.test(e.name)), "the Fire Gate's Effect").delete(); await t.sleep(500); t.equal("the Gate's Effect deleted: the HUD shows", await gated(t), []);
        await ready(t, "Ragde"); await mode(t, "Ragde", "Channel Elements", "Earth Gate"); await t.turnOf("Orc"); await t.select("Orc"); await t.target("Ragde"); const since = t.now(), msg = await attack(t, "Orc", "Basic Attack", 2); await damage(t, msg, { die: 3, wait: false });
        const rx = await t.until(() => t.messages(since).find(m => t.$('[data-twod12="rxUse"]', t.cardEl(m))), { what: "the Reactions' message", timeout: 8000 }); t.check("the Strike offers Living Stone", /Living Stone/.test(say(t.cardEl(rx))), say(t.cardEl(rx)).slice(0, 300)); await press(t, rx, '[data-twod12="rxPass"]', "Pass"); await t.sleep(400);
      } }
    ]
  },
};
return __x; })(),
/* ======== recipes-e.mjs */ (() => { const __x = {};
// Group E: NPC cards and hit effects (foundry/test-reset/ledger-E.json). README.md says how a recipe is written; recipes-e.notes.md what the bench can't show.
const SYL = "Sylwen (level 1)", DUR = "Durgan (level 1)", AVE = "Aveline (level 1)", THA = "Thaugrim (level 1)", TIR = "Tirza (level 1)", DNK = "Durnik Hearthguard (level 1)", TOB = "Tobin (level 1)";
const ACO = "Ash Acolyte", PRI = "Ash Priest", TEM = "Ash Templar", PYR = "Pyre Guard", ORC = "Orc Warrior", GOB = "Goblin Sneak";
const flag = (m, k) => m?.getFlag?.("twod12", k) ?? null, cc = m => flag(m, "cc"), dmg = m => flag(m, "ccDmg");
const plain = m => String(m?.content ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ").trim();
const fx = (h, name) => [...h.actor.effects].find(e => e.name.startsWith(name)) ?? null, fxNames = h => [...h.actor.effects].map(e => e.name);
const vigor = h => (h.actor.system.damage?.bodyLethal ?? 0) + (h.actor.system.damage?.bodyNonlethal ?? 0), resolve = h => (h.actor.system.damage?.mindLethal ?? 0) + (h.actor.system.damage?.mindNonlethal ?? 0);
const cf = (h, k) => h.combatant?.getFlag("twod12", k) ?? null, moving = h => Number(cf(h, "evadeMove")) || 0;

/** "The encounter ends", which the system asks when the fight of the staging before was deleted, closed unanswered. */
async function quiet(t) { for (let i = 0; i < 6; i++) { if (t.windowOf(/encounter ends/i)) await t.closeWindow(/encounter ends/i); await t.sleep(100); } }
/** The creatures ([name, col, row, called, options]) on the map, in a begun fight in that order; damage waits for Apply, as in the tests' own steps; the chat open. */
async function stage(t, list, { fight = true } = {}) {
  await t.setting("autoApplyDamage", false); await t.openChat(); await quiet(t);
  for (const [name, col, row, called, o] of list) await t.spawn(name, { col, row, name: called ?? name, ...o });
  if (fight) await t.combat(null, { order: list.map(l => l[3] ?? l[0]) });
}
/** A card's own button in the chat, pressed. */
async function press(t, msg, sel, what, find = () => true) {
  const el = await t.until(() => { const c = t.cardEl(msg); return c && t.$$(sel, c).filter(find)[0]; }, { what: `${what} on the card`, timeout: 5000 });
  return t.click(el);
}
/** Its turn's 4 AP, its Reaction, its Strikes and Frequencies again, so that one staging can show several uses. */
async function fresh(t, ...who) { for (const x of who) { const h = t.who(x); if (h.actor.getFlag("twod12", "usage")) await h.actor.unsetFlag("twod12", "usage"); await h.combatant.update({ "flags.twod12.ap": 4, "flags.twod12.rap": 1, "flags.twod12.usedHere": null, "flags.twod12.turnLog": [] }); } await t.sleep(100); }
/** Uses an Action with its own button against these targets, the Tier forced in its roll window; answers its card's message. */
async function act(t, who, name, targets = [], tier = 2, o = {}) {
  await t.select(who); if (targets.length) await t.target(...targets); else await t.untarget();
  const at = t.now(); await t.use(who, name, { ...(tier ? { tier } : { roll: true }), ...o });   // no Tier: a use with no roll, its window's Use button
  return t.until(() => t.messages(at).find(m => cc(m)?.name === name), { what: `${name}'s card`, timeout: 8000 });
}
/** The card's Damage button, its window's Roll; answers the message that holds the damage. */
async function rollDamage(t, msg) {
  const at = t.now(); await press(t, msg, '[data-twod12="rollDamage"], [data-twod12="ccSaveDamage"]', "the Damage button");
  const got = () => t.messages(at).find(m => dmg(m)) ?? (dmg(msg) ? msg : null);
  await t.until(() => got() || t.windowOf("dmgwin"), { what: "the damage window or the damage", timeout: 5000 });
  if (!got()) await t.click(t.need(t.$("[data-act=roll]", t.windowOf("dmgwin").element), "the damage window's Roll button"));
  return t.until(got, { what: "the damage rolled", timeout: 8000 });
}
const landed = m => (dmg(m)?.rows ?? []).length > 0 && dmg(m).rows.every(r => r.applied);
/** Presses Apply on the damage card. wait: until every row has landed. */
async function apply(t, msg, { wait = true } = {}) {
  if (!landed(msg)) await press(t, msg, '[data-twod12="ccApplyAll"], [data-twod12="ccApply"]', "the Apply button");
  if (wait) await t.until(() => landed(msg), { what: "the damage applied", timeout: 8000 });
}
/** Who a card asks for a Save. The card comes first and its Saves are written on it a moment later: another write to the server. */
async function savers(t, msg) { await t.until(() => flag(msg, "saveCard")?.rows, { what: "the Saves on the card", timeout: 6000, soft: true }); await t.sleep(100); return flag(msg, "saveCard")?.rows ?? []; }
/** The Action, its damage rolled and applied by the card's buttons. */
async function strike(t, who, name, targets, tier, o = {}) { const card = await act(t, who, name, targets, tier, o), d = await rollDamage(t, card); await apply(t, d, o); await t.sleep(300); return { card, dmg: d }; }
/** The bar that shows whom an Emanation around its user takes: its main button. */
async function around(t) { const b = await t.until(() => t.$(".twod12-areabar .lb-main"), { timeout: 2500, soft: true }); if (b) await t.click(b); return !!b; }
/** The window a use with no roll opens ("Use \u00b7 Kindling"): its Use button. False when none came. */
async function sayUse(t, name, timeout = 4000) {
  const w = await t.until(() => t.windowOf(new RegExp(`Use.*${name}`)), { timeout, soft: true }); if (!w) return false;
  await t.click(t.need(t.$("[data-act=roll]", w.element), `the Use button of ${name}'s window`)); return true;
}
/** Uses an Action with an Area: its window's Use button, then a click on the map at this point (null: an Emanation around its user, nothing to place). Its card's message. */
async function area(t, who, name, point) {
  await t.select(who); await t.untarget(); const at = t.now(); await t.use(who, name);
  const w = await t.window("rolldlg", { timeout: 5000 }); await t.click(t.need(t.$("[data-act=roll]", w.element), "the window's Use button"));
  if (point) { await t.until(() => t.$(".twod12-areabar"), { what: "the question where the area goes", timeout: 5000 }); await t.mapClick(point); } else await around(t);
  return t.until(() => t.messages(at).find(m => cc(m)?.name === name), { what: `${name}'s card`, timeout: 8000 });
}
/** This creature's roll window for that Action against the target: its line whose name begins so, or null. Then the window is closed with nothing rolled. */
async function lineIn(t, who, action, target, name) {
  await t.turnOf(who); await fresh(t, who); await t.select(who); await t.target(target); await t.use(who, action);
  const w = await t.window("rolldlg", { timeout: 5000 }), l = (await ledger(t, w)).find(x => x.name.startsWith(name)) ?? null, out = l && { name: l.name, amount: l.amount };
  await t.closeWindow(w); await t.sleep(200); return out;
}
/** The Reactions window's row of this Reaction, or null. */
const rxRow = (t, name) => t.$$("#twod12-stack .st-row").find(r => t.text(r).includes(name)) ?? null;
/** The GM's Cancel on the Reactions windows that this step isn't about. */
async function noReactions(t) { for (let i = 0; i < 6; i++) { const b = t.$("#twod12-stack [data-st-act=cancel], #twod12-stack [data-st-act=skipAll]"); if (!b) return; if (!b.disabled) await t.click(b); await t.sleep(400); } }
/** A Save card's Roll button of this creature, its window's Roll, on dice that give this Tier (no Doubles). */
async function save(t, msg, who, tier) {
  await savers(t, msg); const h = t.who(who), rows = () => t.need(flag(msg, "saveCard"), "the Saves on the card").rows, i = rows().findIndex(r => r.uuid === h.doc.uuid || r.uuid === h.actor.uuid || r.name === h.name), st = flag(msg, "saveCard");
  t.need(i >= 0, `${h.name}'s row on the Save card`);
  const need = st.cfg.dc - (h.actor.system.attributes[st.cfg.attr] ?? 0);
  await t.dice(tier === 1 ? { d12: [1, 2, 3], d3: [1, 1, 1] } : tier === 3 ? { d12: [11, 10, 9], d3: [1, 1, 1] } : { d12: [Math.ceil((need + 3) / 2) + 1, need + 3 - Math.ceil((need + 3) / 2) - 1, 1], d3: [1, 1, 1] });
  await press(t, msg, `[data-twod12="saveRoll"][data-idx="${i}"], [data-twod12="saveRoll"]`, `${h.name}'s Roll button`, b => Number(b.dataset.idx) === i);
  const w = await t.window("ckd", { timeout: 5000 }), lines = await ledger(t, w);
  await t.click(t.need(t.$("[data-act=roll]", w.element), "the Save window's Roll button"));
  const r = await t.until(() => rows()[i]?.result, { what: `${h.name}'s Save rolled`, timeout: 8000 }); await t.dice(null); await t.sleep(300);
  return { lines, tier: r.tier, result: r };
}
/** Put back on this square, as an undone movement: nothing is paid and no Reaction asked. */
async function back(t, who, col, row) { const h = t.who(who); await h.doc.update({ x: col * 100, y: row * 100 }, { twod12Move: "undo", animate: false }); await t.sleep(300); }

/* ---- the map's drawing (n934-classic-hit) */
/** The parts about motion don't hold on a computer that asks for less of it. */
async function motion(t) { if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) t.skip("this computer asks for reduced motion: the system draws no jolt"); await t.system("mapmark"); }
const sprites = t => t.drawn(canvas.interface).filter(x => x.kind === "Sprite").map(x => x.obj);
/** Aveline's Smite on the orc: a Tier 2, or a Critical (Doubles on a Tier 3: the window's own "force a Tier" stops at 3). Answers the function that rolls its damage, which lands by itself. */
async function smite(t, crit = false) {
  await fresh(t, "Aveline"); await t.health("Orc", { vigor: 0 }); await t.sleep(1500); let card = await act(t, "Aveline", "Smite", ["Orc"], 2);
  if (crit) { const r = cc(card).rows[0]; await t.dice({ tier: 4, need: r.dc - r.mods.reduce((a, m) => a + (Number(m.v) || 0), 0) }); await fresh(t, "Aveline"); card = await act(t, "Aveline", "Smite", ["Orc"], 0); await t.dice(null); t.need(cc(card).rows[0].crit, "a Critical on the dice"); }
  return () => rollDamage(t, card);
}
/** What is drawn over this creature while do_() runs, frame by frame: the cut's pictures, its mesh's place, the number (what it is painted with). do_ may answer the function that lands the blow. */
async function filmHit(t, who, do_) {
  const h = t.who(who), C = await t.system("classicfx"); C.preloadNumberIcons();   // as the system does when the map opens in Classic
  const body = new Map(["body", "mind", "crit"].flatMap(k => C.strikeTextures(k, 1).map((x, i) => [x, i]))), land = who === "Orc" ? await do_() : do_; await t.reveal(h.center); await t.sleep(200);
  const old = new Set(t.drawn(canvas.interface).map(x => x.obj)), at = () => [h.token.mesh.x, h.token.mesh.y], home = at(), out = { cut: [], home, moved: 0, number: null, text: null, last: {} }, pics = new Set(), first = {};   // first: the first cut and the first number (a blow of two kinds of damage has two)
  const look = () => {
    const [x, y] = at(); out.moved = Math.max(out.moved, Math.abs(x - home[0]), Math.abs(y - home[1])); const all = t.drawn(canvas.interface).filter(o => !old.has(o.obj)), cut = all.find(o => o.kind === "Sprite" && body.has(o.obj.texture) && (first.cut ?? o.obj) === o.obj), num = all.find(o => o.kind === "Sprite" && !body.has(o.obj.texture) && o.obj.texture?.width > 1 && (first.num ?? o.obj) === o.obj), words = all.find(o => o.kind === "Text" && /^\u2212\d/.test(o.text));
    if (cut) first.cut ??= cut.obj; if (num) first.num ??= num.obj;
    if (cut) out.cut.push({ i: body.get(cut.obj.texture), x: cut.obj.position.x, y: cut.obj.position.y });
    if (num) { pics.add(num.obj.texture); if (!out.number) out.number = paint(t, num.obj); out.number.pics = pics.size; }
    if (words && !out.text) out.text = { fill: fillOf(t, words.obj.style?.fill ?? ""), size: Number(words.obj.style?.fontSize) || 0 };
    out.last = { cut: !!cut, number: !!num };
  };
  const film = t.sample(look, 4000); await land(); await film; await t.sleep(300); out.end = at(); return out;
}
/** What a painted number is made of: how many of its points are painted, how many where its icon stands (the first 26 of its 100 px-grid pixels, drawn twice as large), and in which ink. */
function paint(t, sprite) {
  const p = t.pixels(sprite), k = p.width / (sprite.texture.width || p.width), out = { painted: p.painted, high: sprite.texture.height, icon: 0, gold: 0, red: 0, blue: 0 }, near = (q, c) => Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) + Math.abs(q[2] - c[2]) < 40;
  for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) { const q = p.at(x, y); if (q[3] < 128) continue; if (x > 12 * k && x < 60 * k) { out.icon++; continue; } if (near(q, [240, 188, 54])) out.gold++; else if (near(q, [255, 138, 110])) out.red++; else if (near(q, [143, 180, 255])) out.blue++; }
  return out;
}
/** While Lucas looks: these texts float over the creature again and again. */
async function again(t, who, texts, every) { const F = await t.system("floattext"), a = t.who(who).actor, show = () => F.floatOver(a, texts.map(x => ({ ...x }))), clock = setInterval(show, every); t.onCleanup(() => clearInterval(clock)); show(); }

/* ---- the tally on the screen (n934-classic-tally) */
const isRed = (t, c) => { const [r, g, b] = t.rgba(c); return r > 110 && r > 1.8 * g && r > 1.8 * b; };
const isBronze = (t, c) => { const [r, g, b] = t.rgba(c); return r > g && g > b && r - b > 50; };
/** Durgan's Favored Basic Attack on the orc (9, 4 and 7), filmed: its bar, its dice, the dropped one's line. */
async function tally(t) {
  await t.select("Durgan"); await t.target("Orc"); await t.use("Durgan", "Basic Attack"); const w = await t.window("rolldlg", { timeout: 5000 });
  await ledger(t, w); await t.click(t.need(t.$('[data-act=qtog][data-k="fav"]', w.element), "the Favored button of the roll window")); await t.dice([9, 4, 7]);
  const f = { shell: null, timing: [], alpha: new Set(), dice: 0, dropped: 0, droppedText: "", line: null }, at = t.now(), film = t.sample(() => {
    const s = t.$("#twod12-rollanim-layer .ra-shell"), a = t.$("#twod12-rollanim-layer .ra-anchor"); if (!s || !a || a.classList.contains("fade-out")) return;
    const c = getComputedStyle(s); f.shell = f.shell ?? { top: c.borderTopColor, bottom: c.borderBottomColor, ground: c.backgroundImage, color: c.backgroundColor, hi: c.getPropertyValue("--cl-e-hi").trim(), lo: c.getPropertyValue("--cl-e-lo").trim() }; f.alpha.add(Number(c.opacity) * Number(getComputedStyle(a).opacity));
    const dice = t.$$(".ra-num:not(.total)", s), out = dice.filter(d => d.classList.contains("rejected")); f.dice = Math.max(f.dice, dice.length); f.dropped = Math.max(f.dropped, out.length); for (const e of [s, ...dice]) { const g = getComputedStyle(e); if (g.animationName && g.animationName !== "none") f.timing.push(g.animationTimingFunction); }
    if (out[0]) { f.droppedText = t.text(out[0]); const l = getComputedStyle(out[0], "::after"), m = /matrix\(([-\d.]+), ([-\d.]+)/.exec(l.transform); f.line = { color: l.backgroundColor, width: parseFloat(l.width), die: out[0].offsetWidth, shown: !!m && Math.hypot(+m[1], +m[2]) > 0.9 }; }
  }, 6500); await t.click(t.need(t.$("[data-act=roll]", w.element), "the roll window's Roll button")); await film; await t.dice(null); f.timing = [...new Set(f.timing)];
  f.card = await t.until(() => t.messages(at).find(m => cc(m)?.name === "Basic Attack"), { what: "the attack's card" }); return f;
}
/** The least contrast of this text on its plate, whose ground is a gradient (t.contrast reads plain colors only): against each of its colors, over black and over white. */
function onGradient(t, el, plate) {
  const c = getComputedStyle(plate), stops = [...`${c.backgroundImage} ${c.backgroundColor}`.matchAll(/(?:rgba?|color|oklab|oklch|lab)\([^()]*\)|#[\da-f]{3,8}\b/gi)].map(m => t.rgba(m[0])).filter(x => x[3] > 0.5), ink = t.luminance(t.rgba(t.css(el, "color")));
  const all = stops.flatMap(x => [0, 255].map(u => t.luminance([0, 1, 2].map(i => x[i] * x[3] + u * (1 - x[3]))))).map(b => (Math.max(b, ink) + 0.05) / (Math.min(b, ink) + 0.05)); return { ratio: all.length ? Math.round(Math.min(...all) * 100) / 100 : 0, stops: stops.length, ink: t.css(el, "color"), ground: c.backgroundImage.slice(0, 120) };
}
/** A text's fill as [r, g, b], as PIXI 7 (a word) or a later one (a number) keeps it. */
const fillOf = (t, f) => (typeof f === "number" ? [f >> 16, (f >> 8) & 255, f & 255] : t.rgba(Array.isArray(f) ? f[0] : f).slice(0, 3));
/** The card's damage rolled: its plate on the screen, measured while it is up. */
async function tile(t, card) {
  let got = null; const film = t.sample(() => { const e = t.$("#twod12-rollanim-layer .ra-dmg-tile"), n = e && t.$(".ra-dmg-num", e); if (n) got = { bottom: t.css(e, "borderBottomColor"), ink: t.css(n, "color"), words: t.text(e), contrast: onGradient(t, n, e) }; }, 5000);
  const d = await rollDamage(t, card); await film; await apply(t, d, { wait: false }); await t.sleep(300); await noReactions(t); return got;
}

/* ---- the Pyre Guard (n899-not-one-step) */
const GUARD = [[TIR, 7, 9, "Tirza"], [PYR, 7, 11, "Guard"]], POT = [[PYR, 7, 9, "Guard"], [ACO, 9, 11, "Acolyte"], [THA, 9, 9, "Thaugrim"]];
/** Tirza walks 4 squares along the row, out of the Guard's 2 squares, and Not One Step is used with a Spear Thrust of that Tier, its damage applied. */
async function pastGuard(t, tier) {
  await t.turnOf("Tirza"); await t.select("Tirza"); const h = t.who("Tirza"), at = t.now(); await t.move("Tirza", { col: 11, row: 9 }); t.need(h.col === 11, "Tirza moved 4 squares");
  const row = await t.until(() => rxRow(t, "Not One Step"), { what: "Not One Step in the Reactions window", timeout: 6000, fail: true }), before = { left: Number(cf(h, "moveLeft")) || 0, ap: t.ap("Tirza") };
  await t.click(t.need(t.$("[data-st-act=use]", row), "its Use button")); await sayUse(t, "Not One Step"); await t.until(() => t.windowOf(/Spear Thrust/), { what: "Spear Thrust's roll window", timeout: 6000 }); await t.roll({ tier });
  const spear = await t.until(() => t.messages(at).find(m => cc(m)?.name === "Spear Thrust"), { what: "Spear Thrust's card" }); t.check("the Guard's Spear Thrust is rolled against Tirza", cc(spear).rows?.[0]?.name === "Tirza" && cc(spear).rows[0].tier === tier, cc(spear).rows?.[0]);
  if (cc(spear).hasDamage) await apply(t, await rollDamage(t, spear)); await t.sleep(1200); return { h, before, line: t.messages(at).map(m => /\S+ ?'s movement is disrupted by Not One Step[^.]*\.?/.exec(plain(m))?.[0]).find(Boolean) ?? "" };
}
/** The burning cards that the end of this creature's turn posts. */
async function burns(t, who) { await t.turnOf(who); const at = t.now(); await t.endTurn(); await t.sleep(900); return t.messages(at).filter(m => dmg(m)?.rows.some(r => r.name === who)); }
const chips = (t, msg) => t.$$("a[data-twod12-inline]", t.cardEl(msg) ?? document.createElement("i")).map(e => ({ el: e, kind: e.dataset.twod12Inline, cfg: JSON.parse(e.dataset.cfg ?? "{}"), label: t.text(e) }));
/** The lines of the roll that count in the open roll window: [{ name, amount, el }]. Its part "The roll" is opened first when it is folded. */
async function ledger(t, w) {
  const head = () => t.need(t.$('[data-act=grp][data-key="g:roll"], [data-act=grp][data-key="ck:roll"]', w.element), "the roll window's part of the roll");
  if (head().getAttribute("aria-expanded") !== "true") { await t.click(head()); await t.until(() => head().getAttribute("aria-expanded") === "true", { what: "the roll's lines open" }); }
  return t.$$(".rd-line.on", head().closest(".rd-grp")).map(e => ({ name: t.text(t.$(".rd-lname", e)), amount: t.text(t.$(".rd-amt", e)), el: e }));
}

__x.default = {
  "n984-orc-charge": {
    async setup(t) {
      await stage(t, [[ORC, 6, 9, "Orc"], [SYL, 11, 9, "Sylwen"], [DUR, 11, 12, "Durgan"]]);
    },
    parts: [
      { claim: "n984-orc-charge#1", text: "the Charge's own Basic Attack button opens a roll window for Hamstringing Axe, on the screen, with the Charge's 1 Boon and no other", async run(t) {
        await t.turnOf("Orc"); await t.select("Orc"); await t.target("Sylwen");
        const orc = t.who("Orc"); await t.use("Orc", "Charge", { roll: true });
        const go = await t.until(() => { const b = t.$(".twod12-chargebar .lb-w-go"); return b && !b.disabled && b; }, { what: "the Charge bar's button", timeout: 6000 });
        await t.click(go); await t.until(() => orc.col === 10, { what: "the orc next to Sylwen", timeout: 6000 });
        const card = await t.until(() => t.messages().find(m => cc(m)?.name === "Charge" && chips(t, m).some(c => c.kind === "Use")), { what: "the Charge's card with its button" });
        await t.sleep(500); await noReactions(t); await t.select("Orc"); await t.target("Sylwen");
        await t.click(chips(t, card).find(c => c.kind === "Use").el);
        const w = await t.window("rolldlg", { timeout: 5000 }), whole = t.inView(w.element), was = t.box(w.element), on = await ledger(t, w);
        t.check("it is a window for Hamstringing Axe", /Hamstringing Axe/.test(t.text(t.$(".rd-name", w.element))), t.text(t.$(".rd-name", w.element)));
        t.check("one line counts: the Charge, 1 Boon", on.length === 1 && on[0].name === "Charge" && on[0].amount === "\u25b21", on.map(l => [l.name, l.amount]));
        t.check("the window is whole on the screen as it opens", whole, was);
        t.equal("one roll window is open", t.$$(".application.rolldlg").length, 1);
      } },
      { claim: "n984-orc-charge#2", fresh: true, timeout: 60000, text: "one Lingering card a round, at the end of Sylwen's own turn, through two rounds and a real swap", async run(t) {
        const syl = t.who("Sylwen"), log = [], burns = () => t.messages().filter(m => /^Lingering/.test(dmg(m)?.name ?? "") && dmg(m).rows.some(r => r.name === "Sylwen")).length;
        await t.put("Sylwen", "Lingering", { origin: "Orc" });
        const seen = t.hooks("combatTurnChange", ([c, prior]) => `${c.combatants.get(prior?.combatantId)?.name ?? "none"}/${prior?.turn}>${c.combatant?.name}`);
        const end = async () => { const who = t.fight.combatant.name, n = burns(), r = t.fight.round; await t.endTurn(); await t.sleep(500); await noReactions(t); log.push(`${r}: ${who}${burns() > n ? ` burns x${burns() - n}` : ""}`); };
        t.equal("the orc acts first", t.fight.combatant.name, "Orc"); const r0 = t.fight.round;
        for (let i = 0; i < 3; i++) await end();
        t.equal("round 1: one card, as Sylwen's turn ends", log, [`${r0}: Orc`, `${r0}: Sylwen burns x1`, `${r0}: Durgan`]);
        log.length = 0; await end();
        t.need(t.fight.combatant.name === "Sylwen", "Sylwen's second turn"); const n = burns(); await t.select("Sylwen");
        await t.click(await t.until(() => t.$$(".tp.act [data-tc=swap]").find(b => !b.disabled), { what: "the Swap button of the turn order" }));
        // an ally with the swap badge is clicked in the order; when the order has an empty place too, a window lists both
        const id = t.who("Durgan").combatant.id; await t.click(await t.until(() => t.$(`[data-combatant-id="${id}"].swapok`) ?? t.$(`.pickwin [data-k="${id}"]`), { what: "Durgan as the ally to swap with" }));
        const yes = t.$(".pickwin [data-confirm]"); if (yes && !yes.disabled) await t.click(yes);
        await t.until(() => t.fight.combatant.name === "Durgan", { what: "Durgan's turn after the swap" }); await t.sleep(900);
        t.equal("the swap ends no turn of hers: no card", burns(), n);
        await end(); await end();
        t.equal("round 2: one card, as her turn ends, now after his", log, [`${r0 + 1}: Orc`, `${r0 + 1}: Durgan`, `${r0 + 1}: Sylwen burns x1`]);
        t.check("she still has it", fx(syl, "Lingering"), fxNames(syl));
        t.note(`combatTurnChange, prior combatant/turn > now: ${seen.map(x => x.args).join("; ")}`);
      } }
    ]
  },

  "ash-acolyte": {
    parts: [
      { claim: "ash-acolyte#1", fresh: true, timeout: 45000, text: "six Ash Acolytes of one creature: 3 ticks each, rolled in squads of 2, each squad one place of the order on the screen", async run(t) {
        await t.openChat(); await quiet(t); await t.spawn(DNK, { col: 13, row: 9, name: "Durnik" }); await t.spawn(ACO, { col: 7, row: 7 });
        for (let i = 1; i < 6; i++) await t.spawn(ACO, { of: ACO, col: 7 + (i % 2), row: 7 + Math.floor(i / 2) });
        const c = await t.combat(null, { begin: false }), acos = t.creatures.filter(h => h.name.startsWith(ACO)), ids = acos.map(h => h.combatant.id);
        t.equal("the six tokens are one creature's", new Set(acos.map(h => h.combatant.actorId)).size, 1);
        await c.updateEmbeddedDocuments("Combatant", ids.map(_id => ({ _id, initiative: null }))); await t.sleep(200);
        await t.dice([3, 4, 9, 6, 2, 1]); await (await t.system("initwindow")).rollCreatures(c, ids); await t.dice(null); await t.sleep(300);
        // the question which one of a squad goes now is answered with the first
        let begun = false; const go = c.startCombat().then(() => { begun = true; }); go.catch(() => {});
        await t.until(async () => { const b = t.$(".squadpick button[data-id]:not([data-id=__cancel])"); if (b) await t.click(b); return begun; }, { what: "the fight begun", timeout: 10000 });
        await t.until(() => t.$$("#twod12-carousel .tp").length >= 7, { what: "the order on the screen" }); await t.sleep(400);
        const plates = t.$$("#twod12-carousel .tp").filter(p => ids.includes(p.dataset.combatantId)), pos = plates.map(p => ["sq-start", "sq-mid", "sq-end"].find(k => p.classList.contains(k)) ?? "alone"), init = plates.map(p => t.text(t.$(".tp-seal", p)));
        if (!t.equal("the order shows three pairs", pos, ["sq-start", "sq-end", "sq-start", "sq-end", "sq-start", "sq-end"])) t.note(`each one's squad, Initiative, actor's name: ${acos.map(h => `${String(h.combatant.getFlag("twod12", "init")?.squad ?? "none").slice(0, 4) || "leads"} ${h.combatant.initiative} ${h.actor.name}`).join("; ")}`);
        t.check("the two of a pair have one Initiative", [0, 2, 4].every(i => init[i] === init[i + 1]) && init.every(Boolean), init);
        const h = acos.find(x => x.combatant.id === c.combatant.id) ?? acos[0]; await t.select(h);
        const bar = await t.until(() => t.$$("#twod12-hud .hb-bval").map(t.text).find(x => /tick/.test(x)), { what: "the HUD's bar of ticks" });
        t.equal("the HUD's bar says 3 ticks", bar, "3/3 ticks");
      } },
      { claim: "ash-acolyte#2", fresh: true, text: "an Acolyte hit on a Tier 1 loses 1 tick, and \"\u22121 Tick\" is drawn over its token and rises", async run(t) {
        await stage(t, [[SYL, 7, 9, "Sylwen"], [ACO, 8, 9, "Acolyte"]]); await t.turnOf("Sylwen");
        const aco = t.who("Acolyte"), d = await rollDamage(t, await act(t, "Sylwen", "Darting Blade", ["Acolyte"], 1)); await t.reveal(aco.center);
        const film = t.sample(() => t.drawn(canvas.interface).filter(x => /^[\u2212+]\d/.test(x.text)).map(x => ({ text: x.text, x: x.box.x, y: x.box.y })), 2500); await apply(t, d);
        const seen = (await film).flatMap(f => f.value ?? []), b = t.tokenBox(aco);
        t.equal("one tick of its 3 is lost", aco.actor.system.ticksLeft, 2);
        t.equal("what floats says so, and no other number", [...new Set(seen.map(x => x.text))], ["\u22121 Tick"]);
        t.check("it stands over that token", seen.length && seen.every(x => x.x > b.left && x.x < b.right) && seen[0].y > b.top - 5 && seen[0].y < b.bottom, { first: seen[0], token: b });
        t.check("and rises", seen.length > 3 && seen.at(-1).y < seen[0].y - 5, [seen[0]?.y, seen.at(-1)?.y]);
      } },
      { claim: "ash-acolyte#3", fresh: true, text: "Ember Toss, applied: Durnik loses Resolve and no Vigor", async run(t) {
        await stage(t, [[ACO, 7, 9, "Acolyte"], [DNK, 10, 9, "Durnik"]]); await t.turnOf("Acolyte"); const dnk = t.who("Durnik");
        await strike(t, "Acolyte", "Ember Toss", ["Durnik"], 2);
        t.check("he loses Resolve", resolve(dnk) > 0, dnk.actor.system.damage); t.equal("and no Vigor", vigor(dnk), 0);
      } },
      { claim: "ash-acolyte#4", fresh: true, timeout: 45000, text: "a Wolf's Bite that lands starts its Evade 1 by itself once applied (no button on the card); a Tier 3 makes the target Prone, a Tier 2 doesn't", async run(t) {
        await stage(t, [["Wolf", 8, 9, "Wolf"], [DNK, 9, 9, "Durnik"]]); await t.turnOf("Wolf"); const wolf = t.who("Wolf"), dnk = t.who("Durnik");
        const two = await act(t, "Wolf", "Bite", ["Durnik"], 2), d2 = await rollDamage(t, two); await t.sleep(900);
        t.check("the card has no Evade button (the test's text says one; the Evade comes by itself)", !chips(t, two).some(c => c.cfg.kind === "evade"), chips(t, two).map(c => c.label));
        t.equal("rolled and not applied: no Evade yet", moving(wolf), 0);
        await apply(t, d2); await t.until(() => moving(wolf), { what: "the Evade 1 after the damage", timeout: 4000, fail: true });
        t.equal("applied: Evade 1", moving(wolf), 1); t.check("a Tier 2 doesn't make him Prone", !dnk.actor.statuses.has("prone"));
        await wolf.combatant.update({ "flags.twod12.evadeMove": 0 }); await fresh(t, "Wolf");
        const three = await act(t, "Wolf", "Bite", ["Durnik"], 3); t.check("a Tier 3's card says Prone", chips(t, three).some(c => c.cfg.cond === "prone"), chips(t, three).map(c => c.label));
        await apply(t, await rollDamage(t, three)); await t.sleep(400); t.check("and its damage makes him Prone", dnk.actor.statuses.has("prone"), fxNames(dnk));
      } },
      { claim: "ash-acolyte#4", fresh: true, text: "a Bite that misses gives the Evade 1 too (Hit and Run: after the wolf uses Bite)", async run(t) {
        await stage(t, [["Wolf", 8, 9, "Wolf"], [DNK, 9, 9, "Durnik"]]); await t.turnOf("Wolf");
        const miss = await act(t, "Wolf", "Bite", ["Durnik"], 1); await t.sleep(1500);
       
        t.check("a Bite that misses gives the Evade 1, by a button or by itself", moving(t.who("Wolf")) === 1 || chips(t, miss).some(c => c.cfg.kind === "evade"), { evade: moving(t.who("Wolf")), buttons: chips(t, miss).map(c => c.label) });
      } },
      { claim: "ash-acolyte#5", fresh: true, text: "Pounce's Advance takes the Wolf round a corner: it stops there, its squares paid by that Advance and no AP", async run(t) {
        await stage(t, [["Wolf", 6, 7, "Wolf"], [DNK, 11, 9, "Durnik"]]); await t.turnOf("Wolf"); const wolf = t.who("Wolf");
        await t.select("Wolf"); await t.target("Durnik"); await t.use("Wolf", "Pounce", { wait: 600 });
        if (t.windowOf("rolldlg")) await t.roll({ tier: 2, wait: 300 });
        const bar = await t.until(() => t.$(".twod12-setupbar .lb-go"), { what: "the Setup's bar with Continue" });
        t.equal("the Setup gives an Advance of its Speed", Number(cf(wolf, "freeMove")), wolf.actor.system.moveSpeed ?? wolf.actor.system.speed); const ap = t.ap("Wolf"), free = Number(cf(wolf, "freeMove"));
        await t.move("Wolf", [{ col: 6, row: 9 }, { col: 9, row: 9 }]);
        t.equal("it stands at the end of the path, past the corner", [wolf.col, wolf.row], [9, 9]);
        t.equal("5 of its squares are gone", Number(cf(wolf, "freeMove")), free - 5); t.equal("and no AP", t.ap("Wolf"), ap);
        await t.click(bar); if (await t.until(() => t.windowOf("rolldlg"), { timeout: 1200, soft: true })) await t.roll({ tier: 2 });
        const card = await t.until(() => t.messages().find(m => cc(m)?.name === "Pounce" && cc(m).rows?.length), { what: "Pounce's card", timeout: 8000 });
        t.check("then the attack is rolled against Durnik", cc(card).rows.some(r => r.name === "Durnik"), cc(card).rows.map(r => r.name));
      } },
      { claim: "ash-acolyte#6", fresh: true, timeout: 45000, text: "an Acolyte Pushed by Shove into the ravine of The Sunken Road (its own Region, copied here): it stands there and nothing else happens", async run(t) {
        const pack = t.need([...game.packs].find(p => p.documentName === "Scene" && String(p.collection).startsWith("twod12.")), "the compendium of scenes"), road = t.need([...await pack.getIndex()].find(e => /Sunken Road/.test(e.name)), "The Sunken Road");
        const src = (await pack.getDocument(road._id)).toObject(), hole = t.need((src.regions ?? []).find(r => /ravine/i.test(r.name)), "its ravine");
        await stage(t, [[DNK, 7, 9, "Durnik"], [ACO, 8, 9, "Acolyte"]]); await t.turnOf("Durnik"); const aco = t.who("Acolyte");
        const pit = await t.region({ col: 9, row: 7, w: 3, h: 5 }, { name: hole.name, behaviors: hole.behaviors, flags: hole.flags ?? {}, color: hole.color });
        const card = await act(t, "Durnik", "Shove", ["Acolyte"], 2, { ap: 1 }); await t.sleep(600);
        if (!t.$(".twod12-forcedbar")) { const c = t.need(chips(t, card).find(x => x.cfg.kind === "pushed"), "the Pushed button on Shove's card"); await t.click(c.el); }
        await t.until(() => t.$(".twod12-forcedbar"), { what: "the question where the Acolyte goes" });
        const said = t.messages().length, ticks = aco.actor.system.ticksLeft, had = fxNames(aco);
        await t.mapClick(9, 9); await t.until(() => aco.col === 9, { what: "the Acolyte Pushed 1 square" }); await t.sleep(1200);
        if (pit.tokens) t.check("Foundry counts it inside the Region", pit.tokens.has(aco.doc), [...pit.tokens].map(x => x.name)); else t.note("this Region has no list of its tokens: only the square was read"); t.equal("in the square chosen", [aco.col, aco.row], [9, 9]);
        t.equal("it has lost no tick", aco.actor.system.ticksLeft, ticks); t.equal("no Effect came", fxNames(aco), had);
        t.equal("no damage card came", t.messages().slice(said).filter(m => dmg(m)).length, 0); t.check("it isn't Down", !aco.actor.system.atZero);
      } }
    ]
  },

  "ash-priest": {
    parts: [
      { claim: "ash-priest#flow", fresh: true, text: "Word of Ash on a Tier 3, applied: Durnik loses Resolve to Psychic damage and is Half-Blinded until his turn ends", async run(t) {
        await stage(t, [[PRI, 6, 9, "Priest"], [DNK, 10, 9, "Durnik"]]); await t.turnOf("Priest"); const dnk = t.who("Durnik");
        const { dmg: d } = await strike(t, "Priest", "Word of Ash", ["Durnik"], 3);
        t.check("the damage is Psychic, to Resolve", dmg(d).groups[0].comps.every(c => c.sub === "Ps" && c.pool === "M"), dmg(d).groups[0].comps.map(c => [c.pool, c.sub]));
        t.check("he loses Resolve and no Vigor", resolve(dnk) > 0 && vigor(dnk) === 0, dnk.actor.system.damage); t.check("he is Half-Blinded", fx(dnk, "Half-Blinded"), fxNames(dnk));
        await t.turnOf("Durnik"); t.check("still, while his turn runs", fx(dnk, "Half-Blinded"), fxNames(dnk)); await t.endTurn(); t.check("not after it", !fx(dnk, "Half-Blinded"), fxNames(dnk));
      } },
      { claim: "ash-priest#2", fresh: true, timeout: 45000, text: "Sermon of Ash follows the tokens: an ally moved within 2 squares gains it and its Save window counts 1 Boon; moved away it loses it; an enemy never has it", async run(t) {
        await stage(t, [[PRI, 7, 9, "Priest"], [ACO, 10, 9, "Ally"], [ACO, 10, 11, "Helper"], [TIR, 5, 9, "Tirza"]]); const ally = t.who("Ally"), has = h => fx(h, "Sermon of Ash");
        await t.sleep(600); t.check("at 3 squares the ally has none", !has(ally), fxNames(ally));
        await t.move("Ally", { col: 9, row: 9 }, { method: "api" }); await t.until(() => has(ally), { what: "Sermon of Ash on the ally at 2 squares", timeout: 4000, fail: true }); t.check("at 2 squares it has it", has(ally));
        t.check("Tirza, an enemy at 2 squares, has none", !has(t.who("Tirza")), fxNames(t.who("Tirza")));
        await t.turnOf("Helper"); const s = await save(t, await act(t, "Helper", "Anoint in Ash", ["Ally"], 0), "Ally", 2);
        t.check("its Save window counts 1 Boon from it", s.lines.some(l => l.name.startsWith("Sermon of Ash") && l.amount === "\u25b21"), s.lines.map(l => [l.name, l.amount]));
        await t.move("Ally", { col: 11, row: 9 }, { method: "api" }); await t.until(() => !has(ally), { what: "Sermon of Ash gone from the ally at 4 squares", timeout: 4000, fail: true }); t.check("away again it has none", !has(ally));
      } }
    ]
  },

  "n890-priest": {
    // a 1 Burst on the corner (8, 9) covers columns 7 and 8 of rows 8 and 9: Thaugrim, Tirza and the Acolyte stand in it, Durnik just below
    async setup(t) { await stage(t, [[PRI, 4, 9, "Priest"], [THA, 8, 9, "Thaugrim"], [TIR, 8, 8, "Tirza"], [ACO, 7, 9, "Acolyte"], [DNK, 7, 10, "Durnik"]]); },
    parts: [
      { claim: "n890-priest#1", timeout: 60000, text: "Censer Smoke's Burst, placed with a click on the map: only Thaugrim and Tirza are asked a Body Save, DC 14, with no attack roll; no Region stays; a Tier 1 is Dazed 1 and Half-Blinded, a Tier 2 Half-Blinded", async run(t) {
        await t.turnOf("Priest"); const before = t.scene.regions.size, tha = t.who("Thaugrim"), tir = t.who("Tirza"), all = () => t.creatures.map(h => h.actor.system.totalDamage ?? 0), was = all();
        const card = await area(t, "Priest", "Censer Smoke", { x: 800, y: 900 }), rows = await savers(t, card);
        t.equal("who is asked for the Save", rows.map(r => r.name).sort(), ["Thaugrim", "Tirza"]);
        t.equal("which Save", [cc(card).saveName, cc(card).dc], ["Body Save", 14]); t.check("no attack roll", cc(card).kind === "save" && !(cc(card).rows ?? []).length);
        const ap = t.ap("Thaugrim"), one = await save(t, card, "Thaugrim", 1), two = await save(t, card, "Tirza", 2);
        t.equal("the Tiers rolled", [one.tier, two.tier], [1, 2]);
        t.equal("a Tier 1 takes 1 AP at once", t.ap("Thaugrim"), ap - 1); t.check("and gives Half-Blinded", fx(tha, "Half-Blinded"), fxNames(tha));
        t.check("a Tier 2 gives Half-Blinded alone", fx(tir, "Half-Blinded") && !fx(tir, "Dazed") && t.ap("Tirza") === 4, { fx: fxNames(tir), ap: t.ap("Tirza") });
        t.equal("nobody takes damage", all(), was); t.equal("no Region of the Area is left", t.scene.regions.size, before);
      } },
      { claim: "n890-priest#3", timeout: 75000, text: "the open Action's sheet, Details, its Area line: \"Only a creature that has no Fire Resistance or Immunity\", inside the window", async run(t) {
        const item = t.who("Priest").item("Censer Smoke", "action"), el = await t.sheet(item, { tab: "details" });
        const line = await t.until(() => t.$$(".fr-m", el).find(e => /Only a creature/.test(t.text(e))), { what: "the Area's line of who it takes" });
        t.check("the words", /Only a creature that has no Fire Resistance or Immunity/.test(t.text(line)), t.text(line));
        line.scrollIntoView?.({ block: "center" }); await t.sleep(200); t.check("it is seen, inside the window", t.visible(line) && t.inside(line, el), { line: t.box(line), sheet: t.box(el) }); t.equal("no word of it is cut", t.cutText(line), []);
        // the pictures of Foundry's own that the compendia ask for: the first real run found that one of them (Censer Smoke's cloud) isn't in Foundry
        const pics = new Set(); for (const p of [...game.packs].filter(x => typeof x.getDocuments === "function" && ["Actor", "Item"].includes(x.documentName) && String(x.collection).startsWith("twod12."))) for (const d of await p.getDocuments()) for (const x of [d, ...(d.items ?? []), ...(d.effects ?? [])]) if (/^icons\//.test(x.img ?? "")) pics.add(x.img);
        if (!pics.size) return t.note("no picture of the compendia was read"); const gone = (await Promise.all([...pics].map(src => new Promise(ok => { const i = new Image(); i.onload = () => ok(""); i.onerror = () => ok(src); setTimeout(() => ok(""), 5000); i.src = foundry.utils.getRoute(src); })))).filter(Boolean); t.equal(`Foundry's own pictures that aren't there (of ${pics.size})`, gone, []);
      } },
      { claim: "n890-priest#5", fresh: true, timeout: 75000, text: "Durnik takes the Acolyte Down: Feed the Pyre is offered and Daunts him with no roll; his rolls take 1 Bane while he sees the priest, not with a wall between them, and on his next turn too", async run(t) {
        const dnk = t.who("Durnik"), aco = t.who("Acolyte"); await t.turnOf("Durnik"); await aco.actor.update({ "system.damage.bodyLethal": aco.actor.system.ticksMax - 1 });
        const d = await rollDamage(t, await act(t, "Durnik", "Basic Attack", ["Acolyte"], 3)); await apply(t, d, { wait: false });
        await sayUse(t, "Kindling");   // the Acolyte's own Last Gasp, first
        const row = await t.until(() => rxRow(t, "Feed the Pyre"), { what: "Feed the Pyre in the Reactions window", timeout: 6000, fail: true });
        t.check("it is the priest's, against Durnik", /Priest/.test(t.text(row)) && /Durnik/.test(t.text(row)), t.text(row));
        await t.click(t.need(t.$("[data-st-act=use]", row), "its Use button")); await sayUse(t, "Feed the Pyre");
        const it = await t.until(() => fx(dnk, "Daunted"), { what: "Durnik Daunted", timeout: 8000, fail: true }); await t.sleep(500); await noReactions(t);
        t.equal("of the priest, for 1 round", [it.origin, it.flags.twod12.duration.until, Number(it.flags.twod12.duration.rounds)], [t.who("Priest").actor.uuid, "rounds", 1]);
        const own = t.messages().filter(m => cc(m)?.name === "Feed the Pyre"); t.check("with no roll", own.length > 0 && own.every(m => !(cc(m).rows ?? []).length && cc(m).kind !== "save"), own.map(m => cc(m).kind));
        const line = () => lineIn(t, "Durnik", "Shove", "Priest", "Daunted");
        t.equal("his roll takes 1 Bane from it", (await line())?.amount, "\u25bc1");
        const w = await t.wall([5, 0, 5, 20]); await t.sleep(2300);   // conditions.mjs keeps what a creature sees for 2 seconds
        t.equal("a wall between them: no line", await line(), null); await w.delete(); await t.sleep(2300);
        t.equal("the wall gone: the Bane again", (await line())?.amount, "\u25bc1");
        await t.endTurn(); t.check("his turn over, he is still Daunted", fx(dnk, "Daunted"), fxNames(dnk)); await t.turnOf("Durnik");
        t.equal("on his next turn the Bane counts", (await line())?.amount, "\u25bc1"); await t.endTurn(); t.check("and it ends with that turn", !fx(dnk, "Daunted"), fxNames(dnk));
      } }
    ]
  },

  "ash-templar": {
    parts: [
      { claim: "ash-templar#flow", fresh: true, timeout: 60000, text: "Brand of Dread rolls Arms against Armor Defense for [R] Slash; Call of the Pyre's Pulled button pulls; Pyre Burst asks each creature beside it, no other, an Instinct Save", async run(t) {
        await stage(t, [[TEM, 7, 9, "Templar"], [DNK, 6, 9, "Durnik"], [THA, 8, 10, "Thaugrim"], [ACO, 7, 8, "Acolyte"], [SYL, 11, 9, "Sylwen"]]); await t.turnOf("Templar"); const dnk = t.who("Durnik"), syl = t.who("Sylwen");
        const { card, dmg: d } = await strike(t, "Templar", "Brand of Dread", ["Durnik"], 2), r = cc(card).rows[0];
        t.check("it rolls Arms", r.mods.some(m => m.label === "Arms") && !r.mods.some(m => m.label === "Power"), r.mods); t.equal("against his Armor Defense", [r.dcLabel, r.dc], ["AD", dnk.actor.system.armorDC]);
        t.check("[R] Slash", dmg(d).groups[0].comps.every(c => c.pool === "M" && c.sub === "Sl") && resolve(dnk) > 0 && vigor(dnk) === 0, { comps: dmg(d).groups[0].comps.map(c => [c.pool, c.sub]), lost: dnk.actor.system.damage });
        await noReactions(t); await fresh(t, "Templar"); const call = await act(t, "Templar", "Call of the Pyre", ["Sylwen"], 2); await t.sleep(600);
        t.check("a Tier 2's card has Pulled 2", chips(t, call).some(c => c.cfg.kind === "pulled" && /Pulled 2/.test(c.label)), chips(t, call).map(c => c.label));
        if (!t.$(".twod12-forcedbar")) await t.click(t.need(chips(t, call).find(c => c.cfg.kind === "pulled"), "the Pulled button").el);
        await t.until(() => t.$(".twod12-forcedbar"), { what: "the question where Sylwen goes" }); await t.mapClick(9, 9); await t.until(() => syl.col === 9, { what: "Sylwen Pulled 2 squares" }); await t.sleep(500);
        await noReactions(t); await fresh(t, "Templar"); const burst = await area(t, "Templar", "Pyre Burst", null), rows = await savers(t, burst);
        t.equal("Pyre Burst asks the three beside it (Sylwen is 2 squares away)", rows.map(x => x.name).sort(), ["Acolyte", "Durnik", "Thaugrim"]); t.equal("an Instinct Save", cc(burst).saveName, "Instinct Save");
        const s = await save(t, burst, "Thaugrim", 1); t.equal("his Roll button rolls his Save against the templar's DC", [s.tier, s.result.row.dc], [1, t.who("Templar").actor.system.saveDC.power]);
      } }
    ]
  },

  "n892-templar": {
    async setup(t) { await stage(t, [[TEM, 8, 9, "Templar"], [THA, 7, 9, "Thaugrim"], [ACO, 9, 9, "Acolyte"], [TIR, 10, 9, "Tirza"]]); },
    parts: [
      { claim: "n892-templar#flow", timeout: 45000, text: "Searing Cut's damage is Fire; Brand of Dread on a Tier 3 makes Thaugrim Daunted of the templar until his turn ends", async run(t) {
        const tha = t.who("Thaugrim"); await t.turnOf("Templar"); const { dmg: d } = await strike(t, "Templar", "Searing Cut", ["Thaugrim"], 2);
        t.check("Fire", dmg(d).groups[0].comps.every(c => c.sub === "Fi") && vigor(tha) > 0, { comps: dmg(d).groups[0].comps.map(c => c.sub), lost: vigor(tha) });
        await noReactions(t); await fresh(t, "Templar"); await strike(t, "Templar", "Brand of Dread", ["Thaugrim"], 3); await noReactions(t); const it = fx(tha, "Daunted");
        t.check("Daunted of the templar", it?.origin === t.who("Templar").actor.uuid, fxNames(tha)); await t.turnOf("Thaugrim"); await t.endTurn(); t.check("and it ends with his turn", !fx(tha, "Daunted"), fxNames(tha));
        await t.health("Thaugrim", { vigor: 0, resolve: 0 });
      } },
      { claim: "n892-templar#3", timeout: 75000, text: "Tirza hits the Acolyte: Shield the Faithful comes up in the chat and in its window, whole on the screen, before a tick is lost; used, the templar takes the rounded-up half and the Acolyte the rest", async run(t) {
        await t.turnOf("Tirza"); await fresh(t, "Tirza", "Templar"); const aco = t.who("Acolyte"), tem = t.who("Templar"), ticks = aco.actor.system.ticksLeft, had = vigor(tem);
        const card = await act(t, "Tirza", "Basic Attack", ["Acolyte"], 3); await t.dice(7); const at0 = t.now(), log = t.hooks(["diceSoNiceRollStart", "diceSoNiceRollComplete", "updateChatMessage"], a => a), d = await rollDamage(t, card);
        if (game.dice3d) {   // the damage is on its card only after its own dice, though the attack's were still on the table at the press
          const written = log.find(x => x.hook === "updateChatMessage" && x.args[0]?.id === d.id && foundry.utils.hasProperty(x.args[1] ?? {}, "flags.twod12.ccDmg"))?.at, n = k => log.filter(x => x.hook === k && x.args[0] === d.id && x.at <= written).length;
          t.note(`Dice So Nice: the damage on its card ${Math.round(t.now() - at0)} ms after the press`); if (written && n("diceSoNiceRollStart")) t.check("the damage is on its card only after its dice have landed", n("diceSoNiceRollComplete") >= n("diceSoNiceRollStart"), log.filter(x => /^dice/.test(x.hook)).map(x => [x.hook, Math.round(x.at - at0)]).concat([["written", Math.round(written - at0)]]));
        } await t.dice(null); await apply(t, d, { wait: false });
        const row = await t.until(() => rxRow(t, "Shield the Faithful"), { what: "Shield the Faithful in the Reactions window", timeout: 6000, fail: true }), panel = t.$("#twod12-stack");
        t.check("its window is whole on the screen", t.inView(panel), t.box(panel)); t.check("and the message is in the chat", t.messages().some(m => flag(m, "rx") && !flag(m, "rx").done && /Shield the Faithful/.test(t.text(t.cardEl(m)))));
        t.equal("no tick is lost yet, and no Vigor of the templar's", [aco.actor.system.ticksLeft, vigor(tem) - had], [ticks, 0]);
        await t.click(t.need(t.$("[data-st-act=use]", row), "its Use button")); t.check("a Use pressed the moment it is on the screen is taken", !!(await t.until(() => !t.$("#twod12-stack [data-st-act=use]"), { timeout: 3000, soft: true })));
        const again = rxRow(t, "Shield the Faithful"), b2 = again && t.$("[data-st-act=use]:not([disabled])", again); if (b2) await t.click(b2); await sayUse(t, "Shield the Faithful"); await t.afterReactions(() => landed(d), { what: "the damage landed" }); await t.sleep(400);
        const n = dmg(d).groups[0].comps.reduce((a, c) => a + c.total, 0), half = Math.ceil(n / 2);
        t.equal(`the templar takes ${half} of the ${n}`, vigor(tem) - had, half); t.check("the chat says who takes what", t.messages().some(m => new RegExp(`takes ${half} of the damage \\(half, rounded up\\), Acolyte the other ${n - half}`).test(plain(m))), t.messages().slice(-3).map(plain)); t.check("the Acolyte loses ticks for the rest", aco.actor.system.ticksLeft < ticks, aco.actor.system.ticksLeft);
      } },
      { claim: "n892-templar#5", fresh: true, timeout: 60000, text: "Pyre Burst: a Tier 1 is [V] 13 + 2d12 Fire; applied, a Region of the templar's square and the eight around it is on the map, seen, for 2 rounds, and hits nobody as it comes", async run(t) {
        await t.turnOf("Templar"); const tha = t.who("Thaugrim"), burst = await area(t, "Templar", "Pyre Burst", null); t.equal("no ring before the damage", t.scene.regions.size, 0);
        await save(t, burst, "Thaugrim", 1); await save(t, burst, "Acolyte", 3); await t.dice(1); const d = await rollDamage(t, burst); await t.dice(null);
        const g = dmg(d).groups.find(x => x.tier === 1); t.equal("a Tier 1's damage", [g.comps[0].formula.replace(/\s/g, ""), g.comps[0].pool, g.comps[0].sub], ["2d12+13", "B", "Fi"]);
        await apply(t, d); const lost = vigor(tha); await around(t); const region = await t.until(() => [...t.scene.regions][0], { what: "the ring's Region", timeout: 6000, fail: true }); await t.sleep(700);
        const z = region.flags.twod12, b = region.shapes.map(s => (typeof s.toObject === "function" ? s.toObject() : s)), cells = [...z.zone.cells].sort();
        t.equal("its nine squares", cells, [8, 9, 10].flatMap(i => [7, 8, 9].map(j => `${i},${j}`)).sort()); t.equal("for 2 rounds", [z.duration.type, z.duration.rounds], ["rounds", 2]);
        const draw = canvas.regions?.placeables?.find(p => p.document === region) ?? null; if (draw) { const r = draw.bounds ?? draw.getBounds?.(); t.check("drawn over them", r && Math.abs(r.x - 700) < 3 && Math.abs(r.y - 800) < 3 && Math.abs(r.width - 300) < 6 && Math.abs(r.height - 300) < 6, r); } else t.note("the Region's own drawing on the map wasn't found: its place wasn't read");
        t.check("it is seen without the Regions tool", [1, 2, 3].includes(region.visibility), region.visibility);   t.check("with a color of its own", !!region.color, region.color); t.check("its shapes are there", b.length > 0);   // V14: 0 and 4 show on that layer only
        t.equal("it hits nobody as it comes", [vigor(tha), t.who("Acolyte").actor.system.ticksLeft], [lost, 3]);
      } },
      { claim: "n892-templar#6", after: "n892-templar#5", timeout: 60000, text: "in that ring, the end of Thaugrim's turn posts one card, [V] 2 Fire for him; the Acolyte's one card, 0 (Resistance Fire 2)", async run(t) {
        await t.health("Thaugrim", { vigor: 0 }); const cards = (from, name) => t.messages(from).filter(m => /Pyre Burst \[HT/.test(dmg(m)?.name ?? plain(m)) && dmg(m)?.rows.some(r => r.name === name));
        const ends = async name => { await t.turnOf(name); const h = t.who(name), at = t.now(), was = h.actor.system.totalDamage ?? 0; await t.endTurn(); await t.until(() => cards(at, name)[0], { what: `the ring's card for ${name}`, timeout: 5000, fail: true }); await t.sleep(700); const l = cards(at, name); for (const m of l) await apply(t, m); await t.sleep(300); return { n: l.length, took: (h.actor.system.totalDamage ?? 0) - was }; };
        t.equal("Thaugrim: one card, 2 Vigor", await ends("Thaugrim"), { n: 1, took: 2 }); t.equal("the Acolyte: one card, nothing", await ends("Acolyte"), { n: 1, took: 0 });
      } }
    ]
  },

  "n902-howl": {
    parts: [
      { claim: "n902-howl#3", fresh: true, timeout: 75000, text: "Howl: a Tier 2 only deals its damage; a Tier 3's Daunted button Daunts Durnik; his roll takes 1 Bane while he sees the Wolf, none with a wall between them; it ends with his turn", async run(t) {
        await stage(t, [["Wolf", 7, 9, "Wolf"], [DNK, 10, 9, "Durnik"]]); await t.turnOf("Wolf"); const dnk = t.who("Durnik");
        const { card } = await strike(t, "Wolf", "Howl", ["Durnik"], 2); t.check("a Tier 2's card has no button, and its damage lands on Resolve", !chips(t, card).length && resolve(dnk) > 0 && !fx(dnk, "Daunted"), { chips: chips(t, card).map(c => c.label), fx: fxNames(dnk) });
        await fresh(t, "Wolf"); const three = await act(t, "Wolf", "Howl", ["Durnik"], 3), c = await t.until(() => chips(t, three).find(x => x.cfg.cond === "daunted"), { what: "the Daunted button on a Tier 3's card", fail: true }); t.equal("its words", c.label, "Daunted");
        await t.release(); await t.click(c.el); await t.until(() => fx(dnk, "Daunted"), { what: "Durnik Daunted by the click", fail: true }); t.equal("of the Wolf", fx(dnk, "Daunted").origin, t.who("Wolf").actor.uuid);
        const line = () => lineIn(t, "Durnik", "Shove", "Wolf", "Daunted"); t.equal("his roll takes 1 Bane", (await line())?.amount, "\u25bc1");
        const w = await t.wall([9, 0, 9, 20]); await t.sleep(2300); t.equal("behind a wall: no line", await line(), null); await w.delete(); await t.sleep(2300); t.equal("the wall gone: the Bane again", (await line())?.amount, "\u25bc1");
        t.check("it lasts his turn", fx(dnk, "Daunted")); await t.endTurn(); t.check("and ends with it", !fx(dnk, "Daunted"), fxNames(dnk));
      } }
    ]
  },

  "n934-classic-hit": {
    async setup(t) { await stage(t, [[AVE, 8, 9, "Aveline"], [ORC, 9, 9, "Orc"]]); await t.setting("autoApplyDamage", true); await t.look("classic"); await t.turnOf("Aveline"); },
    parts: [
      { claim: "n934-classic-hit#1", timeout: 45000, text: "Classic, Smite on the orc: the cut's pictures are painted and stand on it, the token jolts and ends on the pixel where it was, the number has its heart and breaks up", async run(t) {
        await motion(t); await t.look("classic"); const C = await t.system("classicfx"), pics = C.strikeTextures("body", 1);
        t.equal("the cut has 7 pictures", pics.length, 7);
        const made = pics.map(tx => t.pixels(new PIXI.Sprite(tx))), inks = p => { const l = new Set(); for (let y = 1; y < p.height; y += Math.max(1, Math.floor(p.height / 24))) for (let x = 1; x < p.width; x += Math.max(1, Math.floor(p.width / 24))) { const q = p.at(x, y); if (q[3] > 200) l.add(q.slice(0, 3).join()); } return l.size; };
        t.check("each is painted, not empty", made.every(p => p.painted > 0), made.map(p => p.painted)); t.check("with more than one color", Math.max(...made.map(inks)) > 1, made.map(inks));
        const got = await fetch(foundry.utils.getRoute(C.iconSrc({ kind: "damage" }))).catch(() => null); t.check("the heart's picture can be loaded", got?.ok, got?.status ?? "no answer");
        const f = await filmHit(t, "Orc", () => smite(t)), seen = f.cut.map(x => x.i);
        t.check("the cut plays its pictures in order, then is gone", new Set(seen).size >= 4 && seen.every((x, i) => !i || x >= seen[i - 1]) && !f.last.cut, seen);
        t.check("on the orc's middle", f.cut.length && f.cut.every(x => Math.abs(x.x - 950) < 1 && Math.abs(x.y - 950) < 1), f.cut[0]);
        t.check("the token jolts", f.moved > 0.5, `${f.moved} px`); t.equal("and ends exactly where it was", f.end, f.home);
        t.check("the number is drawn, with its icon at the left", f.number?.painted > 0 && f.number.icon > 0, f.number && { painted: f.number.painted, icon: f.number.icon }); t.check("it breaks up in held pictures and is gone", f.number?.pics >= 2 && !f.last.number, f.number?.pics);
      } },
      { claim: "n934-classic-hit#2", timeout: 45000, text: "Classic, a Critical: the number is gold and larger than a plain hit's, and the token is back in its place", async run(t) {
        await motion(t); await t.look("classic"); const a = await filmHit(t, "Orc", () => smite(t)), b = await filmHit(t, "Orc", () => smite(t, true)); t.need(a.number && b.number, "the two numbers over the orc");
        t.check("larger", b.number.high > a.number.high, [a.number.high, b.number.high]); t.check("gold, where a hit's is red", b.number.gold > b.number.red && a.number.red > a.number.gold, { hit: [a.number.gold, a.number.red], crit: [b.number.gold, b.number.red] });
        t.equal("the token is back", b.end, b.home);
      } },
      { claim: "n934-classic-hit#3", text: "Classic, damage to Aveline's Resolve: the number is drawn with its icon, and the icon is the brain's picture, which loads", async run(t) {
        await motion(t); await t.look("classic"); const C = await t.system("classicfx"), src = C.iconSrc({ kind: "damage", pool: "mind" }), got = await fetch(foundry.utils.getRoute(src)).catch(() => null);
        t.check("the brain's picture loads", /damage\/r\.svg$/.test(src) && got?.ok, { src, status: got?.status ?? "no answer" }); const was = resolve(t.who("Aveline"));
        const f = await filmHit(t, "Aveline", () => t.hit("Orc", "Aveline", 6, { pool: "M", sub: "Ps", strike: false, title: "A blow to Resolve" }));
        t.check("she loses Resolve", resolve(t.who("Aveline")) > was, t.who("Aveline").actor.system.damage); t.check("the number is drawn with an icon at its left", f.number?.painted > 0 && f.number.icon > 0, f.number); t.check("in Resolve's blue", f.number && f.number.blue > f.number.red, f.number && { blue: f.number.blue, red: f.number.red });
      } },
      { claim: "n934-classic-hit#4", text: "Classic, Hindered on the orc: its text ends above the token's top edge and stays 2.8 seconds", async run(t) {
        await motion(t); await t.look("classic"); await t.sleep(300); const h = t.who("Orc"); await t.reveal(h.center); const old = new Set(sprites(t)), top = t.tokenBox(h).top;
        const film = t.sample(() => { const o = t.drawn(canvas.interface).find(x => x.kind === "Sprite" && !old.has(x.obj) && x.box?.width > 0); return o ? { top: o.box.top, bottom: o.box.bottom } : null; }, 4200); await t.put("Orc", "Hindered", { origin: "Aveline" });
        const seen = (await film).filter(x => x.value), first = seen[0], last = seen.at(-1); t.need(first, "Hindered's text over the orc");
        t.check("it rises", last.value.bottom < first.value.bottom, [first.value, last.value]); t.check("and ends clear above the token", last.value.bottom < top, { bottom: last.value.bottom, token: top }); t.near("it stays 2800 ms", last.at - first.at, 2800, 250);
        await fx(h, "Hindered")?.delete(); await t.sleep(300);
      } },
      { claim: "n934-classic-hit#5", timeout: 45000, text: "Modern, a hit and a Critical: the Critical's number is gold and larger, and the token ends on the pixel where it was both times", async run(t) {
        await motion(t); await t.look("modern"); const a = await filmHit(t, "Orc", () => smite(t)), b = await filmHit(t, "Orc", () => smite(t, true)); await t.look("classic"); t.need(a.text && b.text, "the two numbers over the orc");
        t.check("gold, and a hit's isn't", b.text.fill.join() === "240,212,138" && a.text.fill.join() !== b.text.fill.join(), [a.text, b.text]); t.check("larger", b.text.size > a.text.size, [a.text.size, b.text.size]);
        t.check("the token jolts both times", a.moved > 0.5 && b.moved > 0.5, [a.moved, b.moved]); t.equal("and is back, after the hit", a.end, a.home); t.equal("and after the Critical", b.end, b.home);
      } },
      { claim: "n934-classic-hit#1", kind: "look", text: "in Classic the cut on a hit looks painted", question: "Olhe o orc no mapa (o golpe se repete): o corte parece pintado, no estilo do Classic?", async run(t) { await motion(t); await t.look("classic"); await t.reveal(t.who("Orc").center); await again(t, "Orc", [{ text: "\u22129", kind: "damage", pool: "body", color: "#f0a099" }], 2600); } },
      { claim: "n934-classic-hit#4", kind: "look", text: "in Classic there is time to read Hindered's text", question: "Olhe o orc no mapa (o texto se repete): dá tempo de ler \u201c+ Hindered\u201d antes de sumir?", async run(t) { await motion(t); await t.look("classic"); await t.reveal(t.who("Orc").center); const U = await t.system("util"); await again(t, "Orc", [{ text: "+ Hindered", kind: "fx", color: "#efe6d5", img: U.condPic("systems/twod12/icons/conditions/hindered.svg") }], 4600); } }
    ]
  },

  "n934-classic-tally": {
    async setup(t) { await stage(t, [[DUR, 8, 9, "Durgan"], [ORC, 9, 9, "Orc"], [PYR, 8, 12, "Guard"]]); await t.setting("rollAnim", true); await t.turnOf("Durgan"); },
    parts: [
      { claim: "n934-classic-tally#1", timeout: 90000, text: "Classic, Dark and Light, a Favored attack and its damage: bronze edges, held steps, no fade while it is up, a red line across the dropped die alone", async run(t) {
        await motion(t); await t.look("classic"); t.shared.plate = {};
        for (const mode of ["dark", "light"]) {
          await t.theme(mode); await t.turnOf("Durgan"); await fresh(t, "Durgan"); const f = await tally(t), bronze = f.shell?.hi, low = f.shell?.lo, same = (a, b) => !!a && !!b && t.rgba(a).slice(0, 3).join() === t.rgba(b).slice(0, 3).join();
          t.need(f.shell, `the tally's bar, in ${mode}`); t.shared.plate[mode] = f.shell;
          t.check(`${mode}: its edges are Classic's bronze`, same(f.shell.top, bronze) && same(f.shell.bottom, low) && isBronze(t, f.shell.top) && isBronze(t, f.shell.bottom), { got: [f.shell.top, f.shell.bottom], bronze: [bronze, low] });
          t.check(`${mode}: it moves in steps`, f.timing.length > 0 && f.timing.every(x => /step/.test(x)), f.timing); t.equal(`${mode}: no fade while it is up`, [...f.alpha], [1]);
          t.equal(`${mode}: three dice, one dropped`, [f.dice, f.dropped], [3, 1]); t.equal(`${mode}: the lowest one`, f.droppedText, "4");
          t.check(`${mode}: a red line crosses it`, f.line && isRed(t, f.line.color) && f.line.width >= f.line.die * 0.9 && f.line.shown, f.line);
          const d = await tile(t, f.card); t.check(`${mode}: its damage has a plate of the same bronze`, d && same(d.bottom, low) && isBronze(t, d.bottom), d);
        }
      } },
      { claim: "n934-classic-tally#2", after: "n934-classic-tally#1", timeout: 60000, text: "Not One Step's callout has the tally's plate: the same edges and the same ground, in Dark and in Light", async run(t) {
        await t.look("classic");
        for (const mode of ["dark", "light"]) {
          await t.theme(mode); await t.turnOf("Durgan"); await fresh(t, "Durgan", "Guard"); await back(t, "Durgan", 8, 10); // it is up for two seconds: read as it comes, while Durgan walks
          const read = () => { const e = t.$(".tf-card.rx"); return e && { words: t.text(e), top: t.css(e, "borderTopColor"), bottom: t.css(e, "borderBottomColor"), ground: t.css(e, "backgroundImage"), color: t.css(e, "backgroundColor") }; };
          const [c] = await Promise.all([t.until(read, { what: `the callout, in ${mode}`, timeout: 7000 }), t.move("Durgan", { col: 11, row: 10 })]), p = t.shared.plate[mode];
          t.check(`${mode}: it names the Reaction and its creature`, /Not One Step/.test(c.words) && /Guard/.test(c.words), c.words);
          t.equal(`${mode}: the same edges`, [c.top, c.bottom], [p.top, p.bottom]); t.check(`${mode}: the same ground`, !!p.ground && c.ground.endsWith(p.ground) && c.color === p.color, { callout: c.ground, plate: p.ground }); await noReactions(t);
        }
      } },
      { claim: "n934-classic-tally#3", timeout: 45000, text: "Modern, Light: the Slash number is a dark grey, 4.5 to 1 or more against its plate", async run(t) {
        await t.look("modern"); await t.theme("light"); await back(t, "Durgan", 8, 9); await t.turnOf("Orc"); await fresh(t, "Orc"); await noReactions(t);
        const d = await tile(t, await act(t, "Orc", "Hamstringing Axe", ["Durgan"], 2)); t.need(d, "the damage's plate"); t.check("it is Slash", /Slash/.test(d.words), d.words);
        const [r, g, b] = t.rgba(d.ink); t.check("a dark grey", Math.max(r, g, b) < 110 && Math.max(r, g, b) - Math.min(r, g, b) <= 24, d.ink); t.check("4.5 to 1 or more on its plate", d.contrast.stops > 0 && d.contrast.ratio >= 4.5, d.contrast);
      } },
      { claim: "n934-classic-tally#1", kind: "look", timeout: 60000, text: "in Classic the tally's plates read as bronze, in Dark and in Light", question: "Veja a contagem dos dados acima da HUD (ela se repete, no escuro e no claro): as placas parecem de bronze?", async run(t) {
        await t.look("classic"); const card = await act(t, "Durgan", "Basic Attack", ["Orc"], 2), anim = t.need(flag(card, "rollAnim"), "the roll's animation on its card"), R = await t.system("rollanim"); let on = true, light = false, busy = Promise.resolve(); t.onCleanup(async () => { on = false; clearInterval(clock); await busy; });
        const show = () => { if (!on) return; busy = (async () => { light = !light; await t.theme(light ? "light" : "dark"); if (on) R.emitRollAnim(anim); })().catch(() => {}); }; const clock = setInterval(show, 5500); show();
      } }
    ]
  },

  "w949-gm-looks": {
    // a wall along column 11 to row 9: behind it from the goblin are Aveline and goblin 2; Tobin sees one corner of the goblin (High Cover); Durgan and goblin 3 see it
    async setup(t) { await t.wall([11, 0, 11, 9]); await stage(t, [[GOB, 12, 6, "Goblin 1"], [AVE, 9, 6, "Aveline"], [DUR, 12, 11, "Durgan"], [GOB, 9, 7, "Goblin 2"], [GOB, 9, 11, "Goblin 3"], [TOB, 8, 12, "Tobin"]]); },
    parts: [
      { claim: "w949-gm-looks#1", timeout: 45000, text: "Goblin 1 Hides: selected, \"Unsensed\" is drawn under Aveline and Goblin 2, \"Hidden\" under Tobin, and nothing under who sees it", async run(t) {
        await t.turnOf("Goblin 1"); await act(t, "Goblin 1", "Hide", [], 2); await t.sleep(500); await t.release(); await t.select("Goblin 1");
        const words = () => t.drawn(canvas.interface).filter(x => x.kind === "Text" && x.visible && /^(Unsensed|Hidden)$/.test(x.text)); await t.until(() => words().length, { what: "the marks on the map", fail: true });
        const under = x => t.creatures.find(h => { const b = t.tokenBox(h); return x.box.x > b.left && x.box.x < b.right && x.box.y > b.bottom - 2 && x.box.y < b.bottom + b.height * 0.6; })?.name ?? "nobody";
        t.equal("the marks, and under whom", words().map(x => `${x.text} under ${under(x)}`).sort(), ["Hidden under Tobin", "Unsensed under Aveline", "Unsensed under Goblin 2"]);
        await t.select("Goblin 3"); t.equal("another goblin selected: no mark", words().length, 0);
      } },
      { claim: "w949-gm-looks#flow", timeout: 45000, text: "Aveline takes Goblin 2 Down: Goblin Shriek is offered to Goblin 3, who has Line of Effect to her, and not to Goblin 1 behind the wall", async run(t) {
        await t.turnOf("Aveline"); await fresh(t, "Aveline", "Goblin 1", "Goblin 3"); const g = t.who("Goblin 2"); await g.actor.update({ "system.damage.bodyLethal": g.actor.system.ticksMax - 1 });
        const d = await rollDamage(t, await act(t, "Aveline", "Basic Attack", ["Goblin 2"], 3)); await apply(t, d, { wait: false }); await t.until(() => rxRow(t, "Goblin Shriek"), { what: "Goblin Shriek in the Reactions window", timeout: 6000, fail: true });
        const rows = t.$$("#twod12-stack .st-row").map(t.text).filter(x => /Goblin Shriek/.test(x)); t.check("one goblin is offered it, Goblin 3", rows.length === 1 && /Goblin 3/.test(rows[0]), rows); await noReactions(t);
      } },
      { claim: "w949-gm-looks#2", timeout: 45000, text: "the fight over, the Encounter Log's JSON shows it and Copy copies it: one whole JSON with the map in it, and no error", async run(t) {
        const clip = game.clipboard, had = Object.hasOwn(clip, "copyPlainText"), real = clip.copyPlainText, copied = []; clip.copyPlainText = async x => { copied.push(x); }; t.onCleanup(() => { if (had) clip.copyPlainText = real; else delete clip.copyPlainText; });
        if (!t.messages().length) { await t.turnOf("Durgan"); await act(t, "Durgan", "Basic Attack", ["Goblin 1"], 1); }
        await t.fight.delete(); await t.sleep(1200); await quiet(t); (await t.system("enclog")).toggleEncounterLog(); const w = await t.window("twod12-encounter-log"), press = async q => t.click(await t.until(() => t.$(q, w.element), { what: `${q} in the Encounter Log` }));
        await press('[data-tab="export"]'); await press('[data-fmt="json"]'); await t.until(() => t.$('[data-fmt="json"].primary', w.element), { what: "JSON chosen" }); t.check("JSON shows the text in the window", /^\s*\{/.test(t.$(".el-pre", w.element)?.textContent ?? "")); t.equal("and copies nothing yet", copied.length, 0);
        await press('[data-el="copy-current"]'); await t.until(() => copied.length, { what: "the text copied", fail: true }); let out = null; try { out = JSON.parse(copied.at(-1)); } catch (e) { out = null; }
        t.check("one whole JSON of this fight", copied.length === 1 && out?.log?.length > 0 && JSON.stringify(out.creatures).includes("Goblin"), Object.keys(out ?? {}));
        t.check("with the map: its rows and the wall", out?.map?.grid?.length > 0 && out.map.walls?.length === 1, out?.map && { cols: out.map.cols, rows: out.map.rows, walls: out.map.walls?.length });
      } }
    ]
  },

  "last-gasp": {
    parts: [
      { claim: "last-gasp#1", fresh: true, timeout: 60000, text: "a Darting Blade takes the wisp Down: its damage lands, Dying Flare goes off by itself and asks Sylwen's Save, and her Evade 2 comes after that Save", async run(t) {
        await stage(t, [[SYL, 8, 9, "Sylwen"], ["Grave Wisp", 9, 9, "Wisp"], [ORC, 12, 9, "Orc"]]); await t.turnOf("Sylwen"); const syl = t.who("Sylwen"), wisp = t.who("Wisp"), log = [], t0 = t.now(), add = x => { if (log.at(-1)?.x !== x) log.push({ x, at: Math.round(t.now() - t0) }); };
        await t.health("Wisp", { vigor: wisp.actor.system.pool - 1 }); await t.sleep(500);
        for (const [h, f] of [["createChatMessage", m => { if (cc(m)?.name) add(`card ${cc(m).name}`); }], ["updateActor", (a, ch) => { if (a === wisp.actor && ch.system?.damage) add(a.system.totalDamage >= a.system.pool ? "wisp Down" : "wisp hurt"); }], ["updateCombatant", (c, ch) => { if (c.id === syl.combatant.id && Number(ch.flags?.twod12?.evadeMove) > 0) add("Evade"); }]]) t.hooks(h, a => f(...a));
        const seen = () => log.map(e => e.x), card = await act(t, "Sylwen", "Darting Blade", ["Wisp"], 2), d = await rollDamage(t, card); await t.sleep(900); t.equal("rolled, not applied: neither Flare nor Evade", seen(), ["card Darting Blade"]);
        await apply(t, d, { wait: false }); const flare = () => t.messages().find(m => cc(m)?.name === "Dying Flare");
        const asked = await t.until(() => flare() || t.windowOf(/Use.*Dying Flare/), { what: "Dying Flare", timeout: 5000 });
        if (!flare()) { await t.sleep(1500); }
        t.check("it goes off by itself, with no window to press", asked && !t.windowOf(/Use.*Dying Flare/), seen()); t.check("no Evade before its card", !seen().includes("Evade"), log);
        if (!flare()) { await sayUse(t, "Dying Flare"); await around(t); }
        const f = await t.until(flare, { what: "Dying Flare's card", timeout: 6000 }), rows = await savers(t, f); t.equal("it asks Sylwen alone, an Instinct Save", [rows.map(r => r.name), cc(f).saveName], [["Sylwen"], "Instinct Save"]);
        await t.sleep(3000); t.check("3 seconds on, the Save not rolled: her Evade still waits", !moving(syl), log);
        await save(t, f, "Sylwen", 2); await t.until(() => moving(syl), { what: "her Evade after the Save", timeout: 5000, fail: true }); t.equal("it is an Evade 2, once", [moving(syl), seen().filter(x => x === "Evade").length], [2, 1]); t.note(`in order: ${log.map(e => `${e.x} ${e.at}`).join("; ")}`);
      } },
      { claim: "last-gasp#2", fresh: true, text: "a Darting Blade that the wisp's Guard takes whole: the Evade starts, with no Reaction before it", async run(t) {
        await stage(t, [[SYL, 8, 9, "Sylwen"], ["Grave Wisp", 9, 9, "Wisp", { system: { guard: 40 } }]]); await t.turnOf("Sylwen"); const syl = t.who("Sylwen"), w = t.who("Wisp"); if (w.actor.system.guard !== 40) await w.actor.update({ "system.guard": 40 });
        await strike(t, "Sylwen", "Darting Blade", ["Wisp"], 1); await t.until(() => moving(syl), { what: "the Evade", timeout: 4000, fail: true });
        t.check("the Guard took it all", w.actor.system.guard < 40 && !w.actor.system.totalDamage, { guard: w.actor.system.guard, lost: w.actor.system.totalDamage }); t.equal("Evade 2", moving(syl), 2); t.check("no Dying Flare", !t.messages().some(m => cc(m)?.name === "Dying Flare"));
      } },
      { claim: "last-gasp#3", fresh: true, text: "Tobin Assesses a wisp on a Tier 2: he picks one group, Last Gasp among them; picked, the card lists it and names Dying Flare", async run(t) {
        await stage(t, [[TOB, 7, 9, "Tobin"], ["Grave Wisp", 10, 9, "Wisp"]]); await t.turnOf("Tobin"); await t.select("Tobin"); await t.target("Wisp"); const at = t.now(); await t.use("Tobin", "Assess"); await t.until(() => t.windowOf("rolldlg") || t.windowOf("pickwin"), { what: "Assess's window" });
        if (t.windowOf("rolldlg")) await t.roll({ tier: 2, wait: 1200 });
        const groups = () => [...foundry.applications.instances.values()].filter(x => x.element?.isConnected && x.element.classList.contains("pickwin")).flatMap(x => t.$$("[data-k]", x.element).map(b => ({ x, b, say: t.text(b) })));
        const { x: w, b: row } = await t.until(() => groups().find(g => /Last Gasp/.test(g.say)), { what: () => `Last Gasp among the groups to learn (there: ${groups().map(g => g.say.slice(0, 40)).join(" | ") || "no window with groups"})`, timeout: 9000 }); await t.click(row); const yes = t.$("[data-confirm]", w.element); if (yes?.isConnected && !yes.disabled) await t.click(yes);
        const card = await t.until(() => t.messages(at).find(m => cc(m)?.name === "Assess" && cc(m).assess?.items?.length), { what: "Assess's card with what he learned", timeout: 6000 }); await t.sleep(300);
        t.equal("it lists Last Gasp alone", cc(card).assess.items.map(i => i.l), ["Last Gasp"]); t.check("which names Dying Flare", /Last Gasp[\s\S]*Dying Flare/.test(t.text(t.cardEl(card))), t.text(t.cardEl(card)));
      } }
    ]
  },

  "n899-not-one-step": {
    parts: [
      { claim: "n899-not-one-step#1", fresh: true, timeout: 45000, text: "Tirza Advances 4 squares past the Pyre Guard; Not One Step with a Spear Thrust of Tier 1: she keeps her square, the movement she has left and her AP", async run(t) {
        await stage(t, GUARD); const { h, before, line } = await pastGuard(t, 1); t.equal("she keeps her square", [h.col, h.row], [11, 9]); t.equal("her movement and her AP", [Number(cf(h, "moveLeft")) || 0, t.ap("Tirza")], [before.left, before.ap]); t.check("she has movement left to keep", before.left > 0, before.left); t.equal("no line says otherwise", line, "");
      } },
      { claim: "n899-not-one-step#2", fresh: true, timeout: 45000, text: "the same with a Tier 3: she is taken back to the last square she left within 2 of the Guard and stays there; the chat says it; moving again costs 1 AP", async run(t) {
        await stage(t, GUARD); const { h, before, line } = await pastGuard(t, 3); await t.until(() => h.col === 8, { what: "Tirza taken back", timeout: 5000, soft: true }); await t.sleep(900);
        t.equal("the square", [h.col, h.row], [8, 9]); t.near("her picture stands there too", h.token.x, 800, 1); t.check("the chat's words", /^Tirza ?'s movement is disrupted by Not One Step: it ends here\.?$/.test(line), line);
        t.equal("no movement is left", [Number(cf(h, "moveLeft")) || 0, Number(cf(h, "freeMove")) || 0], [0, 0]); await noReactions(t); await t.move("Tirza", { col: 9, row: 9 }); await t.sleep(300); t.equal("the next square is a new Advance, 1 AP", [h.col, t.ap("Tirza")], [9, before.ap - 1]); await noReactions(t);
      } },
      { claim: "n899-not-one-step#3", fresh: true, timeout: 60000, text: "Pitch Pot on a Tier 3 puts Lingering [V] 1d4 Fi (Bo/In) on Thaugrim, a Tier 2 doesn't; it burns him once as his turn ends", async run(t) {
        await stage(t, POT); const h = t.who("Thaugrim"); await t.turnOf("Guard"); await strike(t, "Guard", "Pitch Pot", ["Thaugrim"], 2); await noReactions(t); t.check("a Tier 2 puts none", !fx(h, "Lingering"), fxNames(h));
        await fresh(t, "Guard"); await strike(t, "Guard", "Pitch Pot", ["Thaugrim"], 3); await noReactions(t); t.equal("a Tier 3 does", fxNames(h).filter(n => /^Lingering/.test(n)), ["Lingering [V] 1d4 Fi (Bo/In)"]);
        const l = await burns(t, "Thaugrim"); t.equal("one card burns him as his turn ends", l.map(m => dmg(m).groups[0].comps.map(c => `${c.pool} ${c.sub}`).join()), ["B Fi"]);
      } },
      { claim: "n899-not-one-step#4", fresh: true, timeout: 60000, text: "with Ash Catches already on him, the two Fire Lingerings don't both burn", async run(t) {
        await stage(t, POT); const h = t.who("Thaugrim"); await t.turnOf("Acolyte"); await save(t, await act(t, "Acolyte", "Anoint in Ash", ["Thaugrim"], 0), "Thaugrim", 1); await t.turnOf("Guard"); await strike(t, "Guard", "Pitch Pot", ["Thaugrim"], 2); await noReactions(t);
        t.need(fx(h, "Ash Catches"), `Ash Catches on Thaugrim (he has: ${fxNames(h).join(", ")})`); await fresh(t, "Guard"); await strike(t, "Guard", "Pitch Pot", ["Thaugrim"], 3); await noReactions(t); const l = await burns(t, "Thaugrim");
        t.equal("one card burns him, the higher one", l.length, 1);
      } }
    ]
  }
};
return __x; })(),
/* ======== recipes-f.mjs */ (() => { const __x = {};
// Group F's recipes: chains, what needs a player's window, Dice So Nice, sound. How one is written: README.md, "Writing a recipe".
// The "player" parts want one player's window beside the GM's (an incognito window, both in view). The script runs on the GM's page only: a question says the
// one thing to do or look at over there, and what the GM's page can read (documents, chat, flags) is checked from here.
const F = "twod12", AVE = "Aveline (level 1)", DUR = "Durgan (level 1)", SYL = "Sylwen (level 1)", KAE = "Kaela (level 1)", TOB = "Tobin (level 1)", THA = "Thaugrim (level 1)", TIR = "Tirza (level 1)";
const ORC = "Orc Warrior", GOB = "Goblin Sneak", OGRE = "Ogre Chieftain";
const PJ = "JANELA DO JOGADOR: ";
/** An element's words, a space between two pieces ("▼2 Vulnerable"), as the eye reads them. */
const words = el => { const out = [], walk = n => { for (const c of n?.childNodes ?? []) c.nodeType === 3 ? out.push(c.data) : walk(c); }; walk(el); return out.join(" ").replace(/\s+/g, " ").trim(); };
const flag = (d, k) => d?.getFlag?.(F, k);
const allMessages = () => [...(game.messages?.contents ?? game.messages ?? [])];
const lastWith = k => allMessages().filter(m => flag(m, k)).at(-1) ?? null;
const statuses = h => [...h.actor.statuses];
const kill = (t, h) => t.health(h, { vigor: h.actor.system.pool });

/* ---------------------------------------------------------------- chains */
/** The newest chain card: its message, its state and what the chat shows of it. */
function card(t) {
  const msg = lastWith("chainRun"), el = msg ? t.cardEl(msg) : null, box = el?.querySelector(".cc-card.chn"); if (!box) return null;
  const st = flag(msg, "chainRun"), rows = [...box.querySelectorAll(".chn-it")].map(e => ({ el: e, name: words(e.querySelector(".cc-cname")), num: words(e.querySelector(".chn-num")), words: words(e), wait: e.classList.contains("wait"), off: e.classList.contains("off"), roll: !!e.querySelector('[data-chn="roll"]') }));
  return { msg, st, el: box, rows, names: rows.map(r => r.name), head: words(box.querySelector(".chn-head, .cc-savehead .cc-sh-l")), rule: words(box.querySelector(".chn-rule")), foot: words(box.querySelector(".chn-ft, .chn-end")), chn: [...box.querySelectorAll("[data-chn]")].map(b => b.dataset.chn) };
}
/** The card once ask(card) holds: its state is written, then drawn. */
const cardWhen = (t, ask, what, timeout = 6000) => t.until(() => { const c = card(t); return c && ask(c) ? c : null; }, { what: `the chain's card: ${what}`, timeout });
/** A button of the chain's card, a creature's row's when it is named. */
const button = (t, act, name = null) => { const c = t.need(card(t), "the chain's card"), at = name ? t.need(c.rows.find(r => r.name.startsWith(name)), `${name}'s row on the card`).el : c.el; return t.need(at.querySelector(act.startsWith("[") ? act : `[data-chn="${act}"]`), `the card's button ${act}${name ? ` of ${name}` : ""}`); };
const PICK = k => `[data-chn="pick"][data-k="${k}"]`;   // v0.1.25: the Attribute is picked before Begin
async function press(t, act, name = null) { const rev = Number(card(t)?.st.rev) || 0; await t.click(button(t, act, name)); await cardWhen(t, c => (Number(c.st.rev) || 0) > rev, `written after ${act}`); await t.sleep(80); return card(t); }
/** Uses a [Chain] Action against these creatures; the card it posts. */
async function startChain(t, who, action, targets) {
  await t.openChat(); await t.select(who); await t.target(...targets);
  const { window } = await t.use(who, action, { wait: 5000 }); await t.click(t.need(t.$('[data-act="roll"]', t.need(window, `the window of ${action}`).element), "the window's Use button"));
  const c = await cardWhen(t, x => x.st.cur === -1, "posted"); await t.sleep(150); return card(t) ?? c;
}
const rollWindows = () => [...(foundry.applications.instances?.values?.() ?? [])].filter(w => w.rendered !== false && w.element?.classList?.contains("rolldlg"));
const titleOf = w => words(w?.element?.querySelector(".window-title")) || w?.title || "";
const dcIn = w => { const f = w.element.querySelector('[data-field="noTargetDc"]'); return f ? Number(f.value) : null; };
/** Presses Roll in this window with these faces on its d12s (dc: typed first) and waits until it is gone. */
async function rollIn(t, w, faces, { dc = null } = {}) {
  if (dc !== null) { await t.type(t.need(w.element.querySelector('[data-field="noTargetDc"]'), "the window's DC field"), String(dc)); await t.sleep(80); }
  const log = await t.dice(faces); await t.click(t.need(w.element.querySelector('[data-act="roll"]'), "the window's Roll button")); await t.until(() => !w.rendered || !w.element?.isConnected, { what: "the roll window closed" }); return log;
}
/** The window is whole on the screen and nothing lies over its Roll button. */
function wellPlaced(t, label, w) { t.check(`${label} is whole on the screen`, t.inView(w.element), () => t.box(w.element)); const go = t.need(w.element.querySelector('[data-act="roll"]'), "its Roll button"), over = t.covered(go); t.check(`${label}: nothing covers its Roll button`, !over, over); }
/** An Effect on a creature: "rolls against them, N Banes" (when: only these). */
async function banesAgainst(t, who, banes, when = []) {
  const E = await t.system("effects"), I = Item.implementation ?? Item, h = t.who(who);
  return E.createEffect(h.actor, new I({ _id: "liveBanesAgainst", name: "Off Balance (Test)", type: "effect", img: "icons/svg/aura.svg", system: { rules: [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes }, when }] } }), E.originInfo(h.actor.uuid));
}
/** The chain tests' Setup: "rolls against them, 1 Bane, only Tumble", made as its text says. */
const tumbleBane = (t, who) => banesAgainst(t, who, 1, ["action:name:tumble"]);
const LINKS = ["Orc", "Goblin", "Ogre"];
/** Tobin beside an orc, a goblin and an ogre, the fight begun, his turn. */
async function tumbleSetup(t) {
  await t.spawn(TOB, { col: 6, row: 9, name: "Tobin" }); await t.spawn(ORC, { col: 8, row: 9, name: "Orc" }); await t.spawn(GOB, { col: 10, row: 9, name: "Goblin" }); await t.spawn(OGRE, { col: 12, row: 8, name: "Ogre" });
  await t.combat(null, { order: ["Tobin", "Orc", "Goblin", "Ogre"] }); await t.turnOf("Tobin");
}
/** The four heroes and the ogre, who gets the Action the test's text describes. */
async function saveSetup(t, heroes) {
  await t.spawn(OGRE, { col: 10, row: 10, name: "Ogre" });
  for (const [i, n] of heroes.entries()) await t.spawn(`${n} (level 1)`, { col: 7 + i * 2, row: 7, name: n });
  await t.who("Ogre").actor.createEmbeddedDocuments("Item", [{ name: "Test Save Chain", type: "action", system: { traits: ["chain", "save", "power"], vs: "body", targets: "Up to 4 creatures", distance: "10 sq.", chainStops: ["roll:critical"], versions: [{ ap: 2, t1: [{ pool: "B", dice: "2d6" }], t2: [{ pool: "B", dice: "1d6" }], x3: "No effect." }] } }]);
  await t.combat(null, { order: ["Ogre", ...heroes] }); await t.turnOf("Ogre");
}
/** Every line drawn across the card at an element's top or bottom edge: [{ y, el }]. */
function edgeLines(t, els) {
  const out = [];
  for (const el of els) { const b = t.box(el); for (const side of ["Top", "Bottom"]) { const w = parseFloat(t.css(el, `border${side}Width`)) || 0, a = t.rgba(t.css(el, `border${side}Color`))[3]; if (w > 0 && a > 0 && t.css(el, `border${side}Style`) !== "none") out.push({ y: side === "Top" ? b.top : b.bottom, el }); } }
  return out;
}

/* ---------------------------------------------------------------- a player's window */
/** The connected player, once their window shows the tests' scene; own: the creatures they get. */
async function seat(t, ...own) {
  const p = t.player(); for (const n of own) await t.own(n);
  await t.until(() => p.viewedScene === t.scene.id, { what: `the window of ${p.name} on the tests' scene (is it in view, beside this one?)`, timeout: 15000 }); await t.sleep(600); return p;
}
/** Who wrote a message: the user's id. */
const authorId = m => m?.author?.id ?? m?.author ?? null;

/* ---------------------------------------------------------------- the keyboard, by Foundry's own way in */
/** A key as Foundry's KeyboardManager takes it (emulateKeypress, V14's API). Where there is none, the page's own event; false when no manager was found. */
async function foundryKey(t, code, { ctrl = false, shift = false } = {}) {
  document.activeElement?.blur?.();
  const K = game.keyboard?.constructor, go = K?.emulateKeypress ?? foundry.helpers?.interaction?.KeyboardManager?.emulateKeypress;
  if (typeof go !== "function") { await t.key(code.replace(/^Key/, "").toLowerCase(), { ctrl, shift, code }); return false; }
  const C = K?.emulateKeypress ? K : foundry.helpers.interaction.KeyboardManager; C.emulateKeypress(false, code, { ctrlKey: ctrl, shiftKey: shift }); C.emulateKeypress(true, code, { ctrlKey: ctrl, shiftKey: shift }); await t.frames(1); return true;
}
/** Ctrl+Z. */
async function ctrlZ(t) { if (await foundryKey(t, "KeyZ", { ctrl: true })) return; t.note("no KeyboardManager here: the keybinding's own function was called"); (await t.system("move")).undoMoveShortcut(); }
const step = h => ({ at: [h.col, h.row].join(), ap: flag(h.combatant, "ap"), left: flag(h.combatant, "moveLeft") ?? 0, undo: (flag(h.combatant, "moveUndo") ?? []).length, history: (h.doc.movementHistory ?? []).length });
/** The bar of a movement with squares left goes as the part ends, by its own End move. */
const endBar = t => t.onCleanup(() => { document.querySelector(".twod12-freebar .lb-end")?.click(); });
const paid = (t, h, n) => t.until(() => step(h).undo === n, { what: `${n} movement${n === 1 ? "" : "s"} of ${h.name} on her undo list` });

/* ---------------------------------------------------------------- Dice So Nice */
/** The module, or SKIP. */
function dsn(t) { const d = game.dice3d; if (!d || (typeof d.isEnabled === "function" && !d.isEnabled())) t.skip("Dice So Nice is off (Manage Modules, then its settings, Enable 3D dice): turn it on and run this test again"); return d; }
/** Its throws as they start and land, beside these hooks: [{ hook, at, args }]. */
const dsnLog = (t, more = []) => t.hooks(["diceSoNiceRollStart", "diceSoNiceRollComplete", ...more], a => a);
/** When each throw a system asks for by itself (showForRoll, with no message) has stopped: [{ at, shown }]. Its diceSoNiceRollComplete comes for a message's throw alone (its ThrowPipeline.js), so a Save's has none. */
function dsnThrows(t) {
  const d = game.dice3d, ends = [], real = d?.showForRoll, own = !!d && Object.hasOwn(d, "showForRoll"); if (typeof real !== "function") return ends;
  d.showForRoll = function (...a) { const p = real.apply(this, a); Promise.resolve(p).then(shown => { ends.push({ at: t.now(), shown: shown !== false }); }, () => {}); return p; };
  t.onCleanup(() => { if (own) d.showForRoll = real; else delete d.showForRoll; }); return ends;
}
/** Does its wait for a message with no throw on answer at all? Told in the report: the system waits for it with no limit of its own (inline.mjs, ccdamage.mjs). */
async function dsnWaitAnswers(t, d) {
  const m = await ChatMessage.create({ content: "no dice" }), at = t.now(), r = await Promise.race([Promise.resolve(d.waitFor3DAnimationByMessageID(m.id)).then(() => "answered"), t.sleep(10000).then(() => "")]);
  return { ok: r === "answered", ms: Math.round(t.now() - at) };
}

/* ---------------------------------------------------------------- sound */
const SETS = ["guitar/heroes", "guitar/enemies"], NAMES = ["step1", "step2", "step3", "step4", "step5", "step6", "bane", "explode", "tier1", "tier2", "tier3", "crit", "crit2", "damage"];
/** The 28 files, fetched and decoded here as the system does it: [{ name, buffer, ring (ms) }]; the ones that failed: { name, error }. */
async function guitarFiles(t) {
  if (typeof OfflineAudioContext === "undefined") t.skip("this browser has no web audio");
  const R = await t.system("riffs"), dec = new OfflineAudioContext(2, 1, 44100);
  return t.shared.files ??= await Promise.all(SETS.flatMap(s => NAMES.map(async n => {
    try { const res = await fetch(foundry.utils.getRoute(`systems/twod12/sounds/riffs/${s}/${n}.ogg`)); if (!res.ok) throw new Error(`HTTP ${res.status}`); const buffer = await dec.decodeAudioData(await res.arrayBuffer()); return { name: `${s}/${n}`, buffer, ring: Math.round(R.rungOut(buffer.getChannelData(0), buffer.sampleRate) * 1000) }; }
    catch (e) { return { name: `${s}/${n}`, error: e.message }; }
  })));
}
/** Which of the files a buffer played is: the same length and the same samples; "" for a cue made in code. */
function fileOf(files, b) {
  const some = x => { const d = x.getChannelData(0), out = []; for (let i = 1; i < 12; i++) out.push(d[Math.floor((d.length * i) / 12)]); return out.join(); };
  return b ? files.find(f => f.buffer && f.buffer.length === b.length && some(f.buffer) === some(b))?.name ?? "" : "";
}
/** The guitar on, its files loaded, and everything the page plays written down: [{ at, what: "file" (the guitar) | "cue" (the
 *  system's own) | "other" (not the system's audio: Foundry's or a module's) | "down", name }]; others(): what "other" and the cues were, for the report.
 *  The 3D dice's own rattle (Dice So Nice's sound files) is no sound of the system's nor of Foundry's: it is left out. */
async function listen(t, { sounds = "guitar", anim = true } = {}) {
  const files = await guitarFiles(t);
  if (anim && globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) t.skip("this computer asks for reduced motion, so the system shows no roll animation");
  await t.setting("combatSfx", true); await t.setting("heroSounds", sounds); await t.setting("enemySounds", sounds); await t.setting("rollAnim", anim); if (sounds === "guitar") await (await t.system("riffs")).loadRiffs();
  if (game.settings.settings.has("core.globalInterfaceVolume") && !(Number(await t.setting("core.globalInterfaceVolume")) > 0)) { await t.setting("core.globalInterfaceVolume", 0.5); t.note("Foundry's Interface volume was at 0: at half while this part ran"); }
  const ctx = t.need((await t.system("rollaudio")).sharedAudioContext(), "the system's audio"); if (ctx.state !== "running") { try { ctx.resume?.()?.catch?.(() => {}); } catch (e) { /* asked below */ } await t.until(() => ctx.state === "running", { timeout: 1500, soft: true }); }
  if (ctx.state !== "running") t.skip(`the browser keeps the sound off (${ctx.state}): click anywhere on the page, then run this test again`);
  const log = [], asked = [], play = game.audio?.play, own = Object.hasOwn(game.audio ?? {}, "play");   // Foundry's AudioHelper#play: the sounds it was asked for, by name
  if (typeof play === "function") { try { game.audio.play = function (src, ...a) { asked.push(String(src?.src ?? src)); return play.call(this, src, ...a); }; } catch (e) { t.note("AudioHelper#play can't be listened to"); } t.onCleanup(() => { if (own) game.audio.play = play; else delete game.audio.play; }); }
  const spy = (C, k, f) => { const P = globalThis[C]?.prototype; if (!P?.[k]) return; const own = Object.hasOwn(P, k), real = P[k]; P[k] = function (...a) { try { f(this, a); } catch (e) { /* only a diary */ } return real.apply(this, a); }; t.onCleanup(() => { if (own) P[k] = real; else delete P[k]; }); };
  const rattles = [], DSN = /modules\/dice-so-nice\//, SP = globalThis.foundry?.audio?.Sound?.prototype, sndPlay = SP?.play;   // what a Dice So Nice sound plays: its buffer, or its length
  if (typeof sndPlay === "function") { SP.play = function (...a) { try { if (DSN.test(String(this.src))) rattles.push({ buffer: this.buffer ?? null, long: this.duration }); } catch (e) { /* only a diary */ } return sndPlay.apply(this, a); }; t.onCleanup(() => { SP.play = sndPlay; }); }
  const rattle = x => !!x.buffer && rattles.some(r => r.buffer === x.buffer || (r.long > 0 && Math.abs(r.long - x.long) < 0.002));
  spy("AudioBufferSourceNode", "start", n => { const name = fileOf(files, n.buffer); log.push({ at: t.now(), what: n.context !== ctx ? "other" : name ? "file" : "cue", name, long: n.buffer?.duration, buffer: n.buffer }); });
  spy("OscillatorNode", "start", n => log.push({ at: t.now(), what: n.context !== ctx ? "other" : "cue", name: "" })); spy("AudioParam", "setTargetAtTime", (n, a) => { if (a[0] === 0) log.push({ at: t.now(), what: "down", name: "" }); });
  return { log, files, others: () => [...log.filter(x => x.what === "cue" || (x.what === "other" && !rattle(x))).map(x => `${x.what === "cue" ? "a cue of the system" : "not the system's"}${x.long ? `, ${x.long.toFixed(2)} s` : ""}`), ...asked.map(s => `Foundry was asked for ${s}`)], names: () => log.filter(x => x.what === "file").map(x => x.name), ringOf: n => files.find(f => f.name === n)?.ring ?? 0 };
}
/** One attack with the Basic Attack, with these d12s; nothing is clicked while the tally runs (a click skips it). Answers { fade, gone, msg }: the times its bar began to fade and left. */
async function attack(t, by, on, faces, { tally = true } = {}) {
  await t.until(() => !t.$(".ra-anchor"), { what: "the tally before this one gone", timeout: 15000 }); await t.turnOf(by); await t.target(on); const { window } = await t.use(by, "Basic Attack", { wait: 5000 }); t.need(window, "the attack's window");
  await t.dice(faces); const fade = t.appears(".ra-anchor.fade-out"), msg = await t.roll();
  if (tally) { await t.until(() => t.$(".ra-anchor") || fade.at, { what: "the tally's bar", timeout: 6000 }); await t.until(() => fade.at, { what: "the tally's bar fading", timeout: 14000 }); await t.sleep(400); } else await t.sleep(2500);
  return { fade: fade.at, msg };
}

/* ================================================================================================================================ the tests */
__x.default = {
  "n1030-init-player": {
    async setup(t) {
      await t.spawn(AVE, { col: 8, row: 9, name: "Aveline" }); await t.spawn(KAE, { col: 8, row: 11, name: "Kaela" });
      await t.spawn(GOB, { col: 14, row: 7, name: "Seen Goblin" }); await t.spawn(GOB, { col: 14, row: 9, name: "Hidden Goblin", hidden: true }); await t.spawn(GOB, { col: 15, row: 12, name: "Walled Goblin" });
      await t.wall([14, 11, 14, 16]); await t.wall([14, 11, 18, 11]);
      const c = await t.combat(null, { begin: false }); await c.updateEmbeddedDocuments("Combatant", [...c.combatants].map(x => ({ _id: x.id, initiative: null })));
    },
    parts: [
      { claim: "n1030-init-player#1", text: "the player's window: one Roll, its biggest button; whole on the screen; the party; In sight without the hidden goblin or the one behind a wall, and no word of who rolled", async run(t) {
        const c = t.fight, ave = t.who("Aveline"), W = await t.system("initwindow"), V = await t.system("initview");
        await c.updateEmbeddedDocuments("Combatant", ["Aveline", "Kaela"].map(n => ({ _id: t.who(n).combatant.id, [`flags.${F}.init.who`]: "wait" })));   // the players' own rolls: the GM's Roll leaves them
        await c.rollInitiative([...c.combatants].map(x => x.id));   // the tracker's Roll All
        const gm = await t.window("twod12-initiative"); t.shared.gm = gm;
        // the player's own window, opened on this page: it reads whose creature it is and what is in sight as the page of Aveline's player would
        await t.select(ave);   // with her token selected a GM sees the map with her eyes
        const w = new W.PlayerInitWindow(c), mine = () => w.list.map(x => ({ ...x, mine: x.id === ave.combatant.id, pc: x.id === ave.combatant.id || x.pc, seen: !!canvas.tokens.get(x.tokenId)?.visible }));
        w._html = () => V.playerHtml(mine(), W.callOf(c), { npcMode: "visible", started: false }, w.ui);
        await w.render({ force: true }); await t.until(() => w.element?.querySelector(".ix-you"), { what: "the player's window" }); await t.sleep(200); t.shared.w = w;
        const go = t.$$('button[data-act="proll"]', w.element), size = b => { const r = t.box(b); return r.width * r.height; }, others = t.$$(".window-content button", w.element).filter(b => !go.includes(b));
        t.equal("one Roll button", go.length, 1);
        t.check("it is the biggest button of the window", others.length > 0 && others.every(b => size(b) < size(go[0])), () => `${size(go[0])} px², the others ${others.map(size).join(", ")}`);
        t.check("the window is whole on the screen", t.inView(w.element), t.box(w.element)); t.equal("no text is cut", t.cutText(w.element), []);
        t.check("the party is listed", t.$$(".ix-party .ix-pl", w.element).some(e => /Kaela/.test(words(e))), words(w.element));
        await t.click(t.need(t.$('[data-act="foes"]', w.element), "In sight")); await t.until(() => w.ui.foes && t.$$(".ix-party", w.element).length > 1, { what: "In sight unfolded" });
        const sight = () => `${words(t.$('[data-act="foes"]', w.element))}: ${t.$$(".ix-party", w.element).slice(1).flatMap(p => [...p.children]).map(words).join(", ")}`, first = sight();
        t.check("the hidden goblin isn't in sight", !/Hidden/.test(first), first); t.check("the goblin behind the wall isn't in sight", !/Walled/.test(first), first); t.check("the goblin in the open is", /Seen Goblin/.test(first), first);
        await t.click(t.need(t.$('[data-act="roll"]', gm.element), "the GM's Roll")); await t.until(() => ["Seen", "Hidden", "Walled"].every(n => Number.isFinite(t.who(`${n} Goblin`).combatant.initiative)), { what: "the goblins' rolls" }); await t.sleep(300);
        t.equal("the goblins have rolled: In sight reads the same", sight(), first);
      } },
      { claim: "n1030-init-player#2", after: "n1030-init-player#1", text: "Roll in that window: the result stands in the button's place, and the GM's row for Aveline shows it", async run(t) {
        const w = t.shared.w, id = t.who("Aveline").combatant.id;
        // in a world where no player owns a hero nobody is waited for, so the GM's window closed itself after his Roll: opened again, as the tracker's Roll does
        if (!t.windowOf("twod12-initiative")) { (await t.system("initwindow")).InitWindow.show(t.fight); await t.window("twod12-initiative"); await t.until(() => t.$(`[data-unit][data-ids="${id}"]`, t.windowOf("twod12-initiative").element), { what: "Aveline's row in the GM's window" }); }
        await t.click(t.need(t.$('button[data-act="proll"]', w.element), "the Roll button"));
        const n = await t.until(() => t.who("Aveline").combatant.initiative, { what: "Aveline's roll" }); await t.sleep(300);
        t.check("the button is gone", !t.$('button[data-act="proll"]', w.element)); t.equal("the result stands there", words(t.$(".ix-you .iw-res", w.element)), String(n));
        t.equal("the GM's row for her shows it", words(t.$(`[data-unit][data-ids="${id}"] .iw-res`, t.need(t.windowOf("twod12-initiative"), "the GM's window").element)), String(n));
      } },
      { claim: "n1030-init-player#1", kind: "player", fresh: true, text: "the window opens by itself on the player's screen, with one big Roll, the party and one creature in sight; their roll reaches the GM's row", async run(t) {
        const p = await seat(t, "Aveline"), c = t.fight, ave = t.who("Aveline"); await c.rollInitiative([...c.combatants].map(x => x.id)); const gm = await t.window("twod12-initiative"); await t.sleep(800);
        await t.ask(`${PJ}abriu sozinha a janela Initiative, inteira na tela, com um botão Roll grande? (Ainda não aperte Roll.)`);
        await t.ask(`${PJ}acima do Roll há 4 atributos. Aperte Body: a linha mudou para "Body Check"? Os botões estão bons de ler?`);
        await t.ask(`${PJ}nessa janela aparecem a Kaela e "In sight: 1 creature"?`);
        t.check("nobody has rolled Aveline's yet", ave.combatant.initiative === null, ave.combatant.initiative);
        await t.ask(`${PJ}aperte Roll. O resultado apareceu no lugar do botão?`);
        const n = await t.until(() => ave.combatant.initiative, { what: "the player's roll reaching the GM", timeout: 3000, fail: true }); await t.sleep(200);
        t.equal("it was the player's roll", flag(ave.combatant, "init")?.by, p.name); t.equal("a Body Check, as picked", flag(ave.combatant, "init")?.rolledAttr, "body"); t.equal("the GM's row for her shows it", words(t.$(`[data-unit][data-ids="${ave.combatant.id}"] .iw-res`, gm.element)), String(n));
      } }
    ]
  },

  "n1031-check-player": {
    async setup(t) {
      await t.spawn(AVE, { col: 8, row: 9, name: "Aveline" }); await t.spawn(ORC, { col: 14, row: 9, name: "Orc" }); await t.combat(null, { order: ["Aveline", "Orc"] }); await t.turnOf("Aveline");
      const a = t.who("Aveline"); await t.dice([2, 3]);   // a low roll on the Dying Table: nothing worse than Dying
      await kill(t, a); const w = await t.window("pw-down", { timeout: 6000 }); await t.click(t.need(t.$('.kf-foot [data-k="fight"]', w.element), "Keep fighting in the Down window"));
      const on = () => flag(a.actor, "downChoice") === "fighting" && a.actor.statuses.has("dying"); if (!(await t.until(on, { timeout: 3000, soft: true }))) { const again = t.windowOf("pw-down")?.element.querySelector('.kf-foot [data-k="fight"]'); if (again) { t.note("Keep fighting pressed once more: the window was still there"); await t.click(again); } }
      await t.until(on, { timeout: 8000, what: () => `Aveline Dying and fighting on (her choice: ${flag(a.actor, "downChoice") ?? "none"}; ${[...a.actor.statuses].join(", ") || "no condition"}; damage ${a.actor.system.totalDamage} of ${a.actor.system.pool}; window: ${t.windowOf("pw-down") ? t.text(t.windowOf("pw-down").element).slice(0, 160) : "closed"})` }); await t.sleep(200); await t.dice(null);
    },
    parts: [
      { claim: "n1031-check-player#1", text: "she ends her turn Dying: the orc's turn begins at once; after the Check her EoT Effect ends and her AP come back, once (with Dice So Nice on: after its dice land)", async run(t) {
        const d3 = game.dice3d && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()); if (!d3) t.note("Dice So Nice is off: the order was read without its dice");
        await dyingTurn(t, async (log, a) => {
          await t.dice([10, 8]); await t.endTurn(); await t.until(() => log().some(x => x.what === "ap"), { what: "her AP back", timeout: 12000 }); await t.sleep(700);
          const l = log(), at = w => l.find(x => x.what === w)?.at ?? NaN, n = w => l.filter(x => x.what === w).length;
          t.check("the orc's turn begins before the Check is over", at("turn") < at("check") && t.fight.combatant.tokenId === t.who("Orc").id, l);
          t.equal("one Check", n("check"), 1); t.check("her EoT Effect ends after the Check", n("eot") === 1 && at("eot") >= at("check"), l); t.check("her AP come back after that, once", n("ap") === 1 && at("ap") >= at("eot"), l);
          if (d3) { t.check("Dice So Nice threw the Check's dice", n("landed") > 0, l); t.check("the EoT Effect waits until they have landed", at("eot") >= at("landed") - 20, l); }
          t.check("she is still Dying, so the rest was the turn's end", a.actor.statuses.has("dying") || a.actor.statuses.has("dead"), statuses(a));
        });
      } },
      { claim: "n1031-check-player#dsn", text: "Dice So Nice: its wait for a message with no throw on answers (the system waits for it with no limit), and dice added to a message are thrown", timeout: 40000, async run(t) {
        const d = dsn(t), r = await dsnWaitAnswers(t, d); t.check("the wait answers within 10 s with nothing to wait for", r.ok, r); t.note(`answered after ${r.ms} ms`);
        const log = dsnLog(t), m = await ChatMessage.create({ content: "dice added later" }), one = await new Roll("2d6").evaluate(); await m.update({ rolls: [JSON.stringify(one.toJSON())] }); await t.until(() => log.some(x => x.hook === "diceSoNiceRollComplete"), { timeout: 9000, soft: true });
        t.check("a roll that an update adds to a message is thrown", log.some(x => x.args[0] === m.id), log.map(x => x.hook));
      } },
      { claim: "n1031-check-player#2", fresh: true, text: "Unconscious and no longer Dying: nothing before 1 hour; then the question which damage goes, whole on the screen and free; she gets up with 1 Health left", async run(t) {
        const a = t.who("Aveline"), pool = a.actor.system.pool, bar = () => t.$$("button").filter(b => /^(Vigor|Resolve) damage$/.test(words(b)) && !b.closest(".chat-log, #chat"));
        await unconscious(t, a); t.equal("the hour is counted from now, not from the ten minutes she lay there Dying", flag(a.actor, "unconsciousAt"), game.time.worldTime);
        await t.clock(3000); t.check("nothing before the hour is over", a.actor.statuses.has("unconscious") && !bar().length, statuses(a));
        await t.clock(600); const b = await t.until(() => (bar().length === 2 ? bar() : null), { what: "the question: Vigor damage or Resolve damage", fail: true }); await t.sleep(300);
        const box = b[0].closest(".twod12-pickbar, .twod12-linebar") ?? b[0].parentElement, hud = t.hudEl(); t.check("the question is whole on the screen", t.inView(box), t.box(box));
        for (const x of b) t.check(`nothing covers ${words(x)}`, !t.covered(x), () => t.covered(x));
        if (hud && !hud.contains(box)) t.check("it stands above the HUD", t.box(box).bottom <= t.box(hud).top + 1, () => [t.box(box).bottom, t.box(hud).top]); t.equal("no text is cut", t.cutText(box), []);
        await t.click(b.find(x => /^Resolve/.test(words(x)))); await t.until(() => !a.actor.statuses.has("unconscious"), { what: "Aveline awake", fail: true }); const s = a.actor.system;
        t.equal("she has 1 Health left", s.pool - s.totalDamage, 1); t.equal("the damage came off her Resolve", [s.damage.bodyLethal, s.damage.mindLethal], [pool - 8, 7]);
      } },
      { claim: "n1031-check-player#1", kind: "player", fresh: true, text: "the player ends her turn: their page rolls the Check, the orc's turn has begun, the EoT Effect ends and the AP come back once", async run(t) {
        const p = await seat(t, "Aveline");
        await dyingTurn(t, async (log, a) => {
          await t.ask(`${PJ}selecione a Aveline e termine o turno dela (botão Next, ou Shift+Q). O turno do Orc começou logo, e o Body Check dela foi rolado? (Se abrir lá uma janela com Keep fighting, aperte esse botão antes do OK aqui.)`);
          await t.until(() => log().some(x => x.what === "ap"), { what: "her AP back", timeout: 10000, fail: true }); await t.sleep(500); const l = log(), at = w => l.find(x => x.what === w)?.at ?? NaN, n = w => l.filter(x => x.what === w).length;
          t.equal("the Check is the player's roll, once", l.filter(x => x.what === "check").map(x => x.by), [p.id]); t.equal("it is the orc's turn", t.fight.combatant.tokenId, t.who("Orc").id);
          t.check("the EoT Effect ended once, after the Check", n("eot") === 1 && at("eot") >= at("check"), l); t.check("the AP came back once, after that", n("ap") === 1 && at("ap") >= at("eot"), l);
        });
      } },
      { claim: "n1031-check-player#2", kind: "player", fresh: true, text: "after 1 hour the player, not the GM, is asked which damage goes; she gets up with 1 Health left", async run(t) {
        const a = t.who("Aveline"), pool = a.actor.system.pool; await unconscious(t, a); await seat(t, "Aveline"); await t.clock(3600); await t.sleep(800);
        t.check("the GM is not asked", !t.$$("button").some(b => /^Vigor damage$/.test(words(b)) && !b.closest(".chat-log, #chat"))); t.check("she still lies there until the player answers", a.actor.statuses.has("unconscious"), statuses(a));
        await t.ask(`${PJ}apareceu a pergunta "Vigor damage" ou "Resolve damage", inteira na tela? Se sim, aperte Resolve damage lá, em até 2 minutos, e depois OK aqui.`);
        await t.until(() => !a.actor.statuses.has("unconscious"), { what: "Aveline awake", timeout: 4000, fail: true }); const s = a.actor.system; t.equal("she has 1 Health left, off her Resolve", [s.pool - s.totalDamage, s.damage.bodyLethal, s.damage.mindLethal], [1, pool - 8, 7]);
      } }
    ]
  },

  "n832-undo-shared": {
    async setup(t) { await t.spawn(SYL, { col: 6, row: 9, name: "Sylwen" }); await t.spawn(KAE, { col: 6, row: 12, name: "Kaela" }); await t.spawn(ORC, { col: 20, row: 9, name: "Orc" }); await t.combat(null, { order: ["Sylwen", "Kaela", "Orc"] }); await t.turnOf("Sylwen"); },
    parts: [
      { claim: "n832-undo-shared#1", text: "Ctrl+Z puts her back where the drag started, with its AP, squares and Foundry's own movement history; with another token selected the system takes no movement, and Foundry's own undo gives it back whole", async run(t) {
        endBar(t); const s = t.who("Sylwen"), was = step(s); await t.select(s); await t.drag(s, [3, 0]); await paid(t, s, 1); const gone = step(s);
        t.equal("she stands 3 squares on", gone.at, "9,9"); t.equal("it cost 1 AP", gone.ap, was.ap - 1); t.check("Foundry has the movement in its history", gone.history > was.history, [was.history, gone.history]);
        // Kaela hasn't moved: the system's shortcut takes nobody's movement and lets Foundry's own Ctrl+Z run (move.mjs undoMoveShortcut), which undoes this user's last change
        // on the map, whoever is selected: this GM's drag of Sylwen. Then her AP and squares must come back with her, never her place alone
        const M = await t.system("move"); t.equal("whose movement the shortcut takes with her selected", M.pickUndoTokenId(), s.id); await t.select("Kaela"); t.equal("with Kaela selected it takes nobody's", M.pickUndoTokenId(), "");
        await ctrlZ(t); await t.sleep(900); const k = step(s), whole = x => [x.at, x.ap, x.left, x.undo].join(" "); t.check("then Foundry's own undo takes her drag back whole, or leaves it whole", [whole(was), whole(gone)].includes(whole(k)), { before: whole(was), dragged: whole(gone), now: whole(k) }); t.note(`Ctrl+Z with Kaela selected: Foundry's own undo ${whole(k) === whole(gone) ? "left Sylwen's drag" : "took Sylwen's drag back"}`);
        if (step(s).undo === 0) { await t.select(s); await t.drag(s, [3, 0]); await paid(t, s, 1); }
        await t.select(s); await ctrlZ(t); await t.until(() => step(s).undo === 0, { what: "the drag off her undo list", fail: true }); await t.sleep(600); t.equal("her place, AP, squares, undo list and Foundry's history are as before the drag", step(s), was);
        const seen = t.need(s.token, "her token"); t.near("the token is drawn there again", seen.x, s.doc.x, 2);
      } },
      { claim: "n832-undo-shared#3", text: "Ctrl+Z while Foundry still moves the token undoes the drag just made, not the one before it", async run(t) {
        endBar(t); const s = t.who("Sylwen"), n = step(s).undo; await t.select(s); await t.move(s, [2, 0]); await paid(t, s, n + 1); const first = step(s);
        const going = t.move(s, [2, 0], { wait: false }); await t.until(() => step(s).at !== first.at, { what: "the second drag dropped", every: 5 }); await ctrlZ(t); await going; await t.sleep(1800);
        const now = step(s); t.equal("she is where the first drag ended, the second one given back", [now.at, now.ap, now.left, now.undo], [first.at, first.ap, first.left, first.undo]);
      } },
      { claim: "n832-undo-shared#2", fresh: true, text: "the undo needs nothing the page remembered: a copy of move.mjs just loaded, as after F5, puts her back (the real F5 is the player's part)", async run(t) {
        endBar(t); const s = t.who("Sylwen"), was = step(s), entry = [...document.querySelectorAll("script[src]")].map(x => x.src).find(x => /\/module\/twod12\.mjs/.test(x)), ground = entry ? entry.replace(/twod12\.mjs.*$/, "move.mjs") : new URL(foundry.utils.getRoute("systems/twod12/module/move.mjs"), document.baseURI).href; await t.select(s); await t.move(s, [3, 0]); await paid(t, s, 1);
        endBar(t); const M = await import(`${ground}?live-reload=${Date.now()}`); t.check("it is another copy, with an empty memory", M !== (await t.system("move")));
        t.equal("it answers that a movement was undone", await M.undoLastMove(s.id), true); await t.sleep(700); t.equal("her place, AP, squares and undo list are as before", step(s), was);
      } },
      { claim: "n832-undo-shared#1", kind: "player", fresh: true, text: "the player drags her, the GM presses Ctrl+Z: undone on both screens", async run(t) {
        await seat(t, "Sylwen"); const s = t.who("Sylwen"), was = step(s);
        await t.ask(`${PJ}arraste a Sylwen 3 quadrados. Ela andou nas duas telas?`); await paid(t, s, 1); t.check("she moved, for AP", step(s).at !== was.at && step(s).ap < was.ap, step(s));
        await t.select(s); await ctrlZ(t); await t.until(() => step(s).undo === 0, { what: "the drag undone by the GM", fail: true }); await t.sleep(600); const now = step(s); t.equal("she is back, with her AP and squares", [now.at, now.ap, now.left], [was.at, was.ap, was.left]);
        await t.ask("O GM desfez o movimento agora. A Sylwen voltou ao quadrado de onde saiu também na JANELA DO JOGADOR?");
      } },
      { claim: "n832-undo-shared#3", kind: "player", text: "the player's Ctrl+Z right after dropping undoes that drag", async run(t) {
        await seat(t, "Sylwen"); const s = t.who("Sylwen"), was = step(s), moves = t.hooks("moveToken", a => a[0]?.id);
        await t.ask(`${PJ}arraste a Sylwen 3 quadrados e aperte Ctrl+Z assim que soltar. Ela voltou?`); await t.sleep(800); const now = step(s);
        t.check("she did move", moves.some(x => x.args === s.id), "no movement of hers reached the GM"); t.equal("she is back, with her AP and squares, and nothing left to undo", [now.at, now.ap, now.left, now.undo], [was.at, was.ap, was.left, was.undo]);
      } },
      { claim: "n832-undo-shared#2", kind: "player", text: "after a real F5 the undo still works (on the player's page: the GM's F5 would end this script)", async run(t) {
        const p = await seat(t, "Sylwen"), s = t.who("Sylwen"), was = step(s), left = t.hooks("userConnected", a => [a[0]?.id, a[1]]);
        await t.ask(`${PJ}arraste a Sylwen 2 quadrados, aperte F5 e espere o mapa voltar. Depois aperte OK.`); t.check("the player's page was loaded again", left.some(x => x.args[0] === p.id && x.args[1] === false), "nobody left the game meanwhile"); t.check("her movement is still there to undo", step(s).undo === was.undo + 1, step(s));
        await seat(t); await t.ask(`${PJ}selecione a Sylwen e aperte Ctrl+Z. Ela voltou ao quadrado de onde saiu?`); await t.sleep(500); const now = step(s); t.equal("she is back, with her AP and squares", [now.at, now.ap, now.left, now.undo], [was.at, was.ap, was.left, was.undo]);
      } },
      { claim: "n832-undo-shared#4", kind: "player", fresh: true, text: "a player who doesn't own her can't undo her move", async run(t) {
        const p = await seat(t, "Kaela"), s = t.who("Sylwen"); if (s.actor.testUserPermission?.(p, "OWNER")) t.skip(`${p.name} owns every new creature here: log in a user with the role Player`);
        await t.move(s, [3, 0]); await paid(t, s, 1); const gone = step(s);
        await t.ask(`${PJ}este jogador não é dono da Sylwen. Clique nela, aperte Ctrl+Z e veja se há um botão Undo ou Move back para ela. Ela ficou parada e nada disso funcionou?`); await t.sleep(400); t.equal("she stands where she was, her movement paid", step(s), gone);
      } }
    ]
  },

  "chain-save": {
    async setup(t) { await saveSetup(t, ["Aveline", "Durgan", "Sylwen", "Kaela"]); },
    parts: [
      { claim: "chain-save#1", text: "the card: one head, the Tier lines, the stop's line, a row a creature, one Begin and no Roll all; exactly one line between two blocks", async run(t) {
        const c = await startChain(t, "Ogre", "Test Save Chain", ["Aveline", "Durgan", "Sylwen", "Kaela"]), dc = 11 + t.who("Ogre").actor.system.powerMod;
        t.equal("the head", c.head, `Body Save · DC ${dc} · Chain 4 creatures`); t.equal("one head", c.el.querySelectorAll(".cc-savehead").length, 1); t.check("the Tier lines", /T1 ?Vigor 2d6 ?T2 ?Vigor 1d6/.test(words(c.el)), words(c.el));
        t.equal("the stop's line", c.rule, "The chain stops on a Critical."); t.equal("one row a creature", c.names, ["Aveline", "Durgan", "Sylwen", "Kaela"]); t.equal("the foot", c.foot, "4 Saves, top first Begin"); t.equal("one Begin", c.chn.filter(x => x === "begin").length, 1); t.check("no Roll all", !c.el.querySelector('[data-twod12="saveRollAll"]'));
        const blocks = [".cc-savehead", ".cc-stiers", ".chn-rule", ".chn-rows", ".chn-ft"].map(q => t.need(c.el.querySelector(q), `the card's ${q}`)), rows = [...blocks[3].querySelectorAll(".chn-it")], lines = edgeLines(t, [...blocks, ...rows]);
        const between = (a, b) => { const lo = t.box(a).bottom - 3, hi = t.box(b).top + 3; return lines.filter(l => l.y >= lo && l.y <= hi && (l.el === a || l.el === b || a.contains(l.el) || b.contains(l.el))).length; };
        const what = ["the head", "the Tier lines", "the stop's line", "the rows", "the foot"]; for (let i = 1; i < blocks.length; i++) t.equal(`one line between ${what[i - 1]} and ${what[i]}`, between(blocks[i - 1], blocks[i]), 1);
        t.check("one line between two rows", rows.slice(1).every((r, i) => lines.filter(l => (l.el === r && Math.abs(l.y - t.box(r).top) < 2) || (l.el === rows[i] && Math.abs(l.y - t.box(rows[i]).bottom) < 2)).length === 1), () => lines.map(l => `${l.el.className} ${Math.round(l.y)}`));
        t.check("the card's columns hold: no name cut", !t.cutText(blocks[3]).length, t.cutText(blocks[3]));
      } },
      { claim: "chain-save#3", after: "chain-save#1", timeout: 60000, text: "reordered and begun: one Save window at a time in that order, only the row now has Roll, the waiting rows are dimmed; then Damage rolls each Tier once", async run(t) {
        await press(t, "up", "Sylwen"); await press(t, "up", "Sylwen"); const c0 = await press(t, "up", "Kaela"); t.equal("the new order, numbered", c0.rows.map(r => `${r.num} ${r.name}`), ["1 Sylwen", "2 Aveline", "3 Kaela", "4 Durgan"]);
        await press(t, "begin");
        for (const [k, [name, faces]] of [["Sylwen", [7, 8]], ["Aveline", [2, 5]], ["Kaela", [3, 4]], ["Durgan", [2, 3]]].entries()) {
          const w = await t.window(new RegExp(`Body Save.*${name}`)), c = await cardWhen(t, x => x.st.cur >= 0 && x.rows[k].roll, `${name}'s Save is now`);
          t.equal(`one window, ${name}'s`, rollWindows().map(x => new RegExp(name).test(titleOf(x))), [true]); t.check(`the head counts ${k + 1} of 4`, c.head.endsWith(`Chain ${k + 1} of 4`), c.head); t.equal("only the row now has Roll", c.rows.map(r => r.roll), [0, 1, 2, 3].map(i => i === k));
          if (k === 1) {
            t.check("the row now says whose Save it is", /Aveline makes their Save\./.test(c.rows[1].words), c.rows[1].words); t.check("the rows after it wait", c.rows.slice(2).every(r => r.wait && /Waiting$/.test(r.words)), c.rows.map(r => r.words));
            const ink = r => t.contrast(r.el.querySelector(".cc-cname")).ratio, lit = ink(c.rows[1]); t.check("the waiting rows are dimmed beside the row now", c.rows.slice(2).every(r => ink(r) < lit * 0.85), () => c.rows.slice(1).map(ink)); for (const r of c.rows.slice(2)) t.readable(`${r.name}, dimmed,`, r.el.querySelector(".cc-cname"), 3);
          }
          await rollIn(t, w, faces); await cardWhen(t, x => /T\d/.test(x.rows[k].words), `${name}'s result`);
        }
        const end = await cardWhen(t, x => x.st.cur === -2, "over"); t.check("the head says 4 of 4", end.head.endsWith("Chain 4 of 4"), end.head); t.equal("each row shows its Tier", end.rows.map(r => /T(\d)/.exec(r.words)?.[1]), ["2", "1", "1", "1"]); t.check("and its total", end.rows.every(r => /\d+/.test(words(r.el.querySelector(".cc-svtot")))), end.rows.map(r => r.words));
        const log = await t.dice({ d6: [6, 5, 2] }), hurt = n => t.who(n).actor.system.totalDamage; await t.click(button(t, '[data-twod12="ccSaveDamage"]')); await t.until(() => ["Sylwen", "Aveline", "Kaela", "Durgan"].every(n => hurt(n) > 0), { what: "everyone's damage", timeout: 9000, fail: true }); await t.sleep(400);
        t.equal("three d6 in all: 2d6 for Tier 1, 1d6 for Tier 2, each once", log.map(x => x.faces), [6, 6, 6]); t.check("the three on Tier 1 rolled the same damage", ["Aveline", "Kaela", "Durgan"].every(n => hurt(n) >= hurt("Sylwen")), () => ["Sylwen", "Aveline", "Kaela", "Durgan"].map(hurt));
      } },
      { claim: "chain-save#4", fresh: true, text: "a second press on Damage while the first still lands deals nothing more (bugs-F.md, 3)", async run(t) {
        await startChain(t, "Ogre", "Test Save Chain", ["Aveline", "Durgan"]); await press(t, "begin"); for (const n of ["Aveline", "Durgan"]) { await rollIn(t, await t.window(new RegExp(`Body Save.*${n}`)), [2, 3]); await cardWhen(t, x => /T\d/.test(x.rows[n === "Aveline" ? 0 : 1].words), `${n}'s result`); }
        await cardWhen(t, x => x.st.cur === -2, "over");
        const log = await t.dice({ d6: [1, 1, 1, 1] }), q = '[data-twod12="ccSaveDamage"]', a = t.who("Aveline"); const b0 = button(t, q); await t.click(b0); let again = 0;
        await t.until(() => { const b = card(t)?.el.querySelector(q); if (!b || b === b0 || b.disabled || !b.isConnected) return false; again++; b.click(); return true; }, { timeout: 2500, every: 5, soft: true }); await t.until(() => a.actor.system.totalDamage > 0, { what: "the damage landing", timeout: 8000 }); await t.sleep(2500); t.equal("the damage was rolled once: 2d6", log.map(x => x.faces), [6, 6]); if (!again) t.note("no new Damage button came while the damage landed");
      } },
      { claim: "chain-save#2", kind: "player", fresh: true, text: "the player gets the Save windows of their own creatures, one at a time and in order; the GM gets the others'", async run(t) {
        await seat(t, "Aveline", "Durgan"); await startChain(t, "Ogre", "Test Save Chain", ["Aveline", "Durgan", "Sylwen"]); await press(t, "begin"); await t.sleep(900); t.equal("no Save window opened on the GM's page", rollWindows().map(titleOf), []);
        await t.ask(`${PJ}abriu uma janela só, "Body Save: Aveline"? Aperte Roll nela; depois abre a do Durgan, aperte Roll também. Aí aperte OK aqui. (Se um Critical parar a corrente antes, aperte Pular.)`);
        const c = await cardWhen(t, x => x.st.rows.filter(r => r.state === "done" || r.state === "stop").length >= 2 || x.st.cur === -2, "the player's two Saves on it", 5000);
        t.check("their results are on the GM's card", c.rows.slice(0, 2).every(r => /T\d/.test(r.words)) || /stopped at 1/.test(c.head), c.rows.map(r => r.words)); if (c.st.cur !== -2) t.check("now the GM gets Sylwen's, whose player isn't there", /Sylwen/.test(titleOf(await t.window("rolldlg"))), rollWindows().map(titleOf)); else t.note("a Critical Save stopped the chain before Sylwen's");
      } }
    ]
  },

  "chain-save-crit": {
    async setup(t) { await saveSetup(t, ["Aveline", "Durgan", "Sylwen"]); },
    parts: [
      { claim: "chain-save-crit#1", text: "Durgan's Critical stops the chain: head, gold pill, Stops, Sylwen Not reached and dimmed, the last line; Sylwen is never asked", timeout: 45000, async run(t) {
        await startChain(t, "Ogre", "Test Save Chain", ["Aveline", "Durgan", "Sylwen"]); await press(t, "begin"); await rollIn(t, await t.window(/Body Save.*Aveline/), [2, 5]); await rollIn(t, await t.window(/Body Save.*Durgan/), [10, 11], { dc: 1 });
        const c = await cardWhen(t, x => x.st.cur === -2, "stopped"), [ave, dur, syl] = c.rows; await t.sleep(500);
        t.check("the head says Chain stopped at 2", c.head.endsWith("Chain stopped at 2"), c.head); t.check("Durgan's row says Stops", /Stops/.test(dur.words), dur.words); t.check("Aveline's has neither", !/Stops/.test(ave.words) && !ave.el.querySelector(".cc-pill.crit"), ave.words);
        const pill = t.need(dur.el.querySelector(".cc-pill.crit"), "the Critical pill on Durgan's row"), bg = t.rgba(t.css(pill, "backgroundColor")), gold = t.rgba(t.css(pill, "--ui-crit-bg")); t.near("the pill has the theme's gold", Math.max(...bg.slice(0, 3).map((v, i) => Math.abs(v - gold[i]))), 0, 3);
        t.check("a gold: more red than green, more green than blue", bg[3] > 0.9 && bg[0] > bg[1] + 15 && bg[1] > bg[2] + 30, bg); t.readable("the pill's words", pill);
        t.check("Sylwen's row reads Not reached", /Not reached$/.test(syl.words) && syl.off && !syl.roll, syl.words); const dim = r => parseFloat(t.css(r.el.querySelector(".cc-cname"), "opacity")) || 0; t.check("it is dimmed beside Aveline's", dim(syl) > 0 && dim(syl) <= 0.7 && dim(ave) === 1, [dim(syl), dim(ave)]);
        t.equal("the last line", c.foot, "The chain stops: Durgan's Save is a Tier 3, a Critical."); t.equal("nobody asked Sylwen", rollWindows().map(titleOf), []);
      } },
      { claim: "chain-save-crit#2", after: "chain-save-crit#1", text: "Damage deals every row's; the card folds to its head and the two who rolled; the Encounter Log says stopped at Durgan", async run(t) {
        await t.dice({ d6: [6, 5] }); await t.click(button(t, '[data-twod12="ccSaveDamage"]')); await t.until(() => t.who("Aveline").actor.system.totalDamage > 0, { what: "Aveline's damage", timeout: 8000, fail: true });
        const el = () => t.cardEl(lastWith("chainRun")), fold = await t.until(() => { const d = el()?.querySelector("details.cc-fold"); return d && !el().querySelector('[data-twod12="ccSaveDamage"]') ? d : null; }, { what: "the card folded", timeout: 6000, fail: true }); await t.sleep(200);
        t.check("the rows are inside the fold, closed", !!fold.querySelector(".chn-rows") && !fold.hasAttribute("open")); const chips = [...el().querySelectorAll(".cc-foldc")].map(e => ({ w: words(e), crit: !!e.querySelector(".cc-pill.crit") }));
        t.check("its chips are Aveline and Durgan, his a Critical", chips.length === 2 && chips.some(x => /Durgan/.test(x.w) && x.crit) && chips.some(x => /Aveline/.test(x.w) && !x.crit), chips);
        (await t.system("enclog")).toggleEncounterLog(); const w = await t.window("twod12-encounter-log"), tab = t.$('[data-tab="log"]', w.element); if (tab) await t.click(tab); await t.until(() => /Test Save Chain/.test(words(w.element)), { what: "the Action in the Encounter Log", fail: true }); t.check("the Encounter Log says stopped at Durgan", /chain: 2 of 3, stopped at Durgan/.test(words(w.element)), () => words(w.element).slice(0, 280));
      } }
    ]
  },

  "chain-order": {
    setup: tumbleSetup,
    parts: [
      { claim: "chain-order#1", text: "a row dragged by its handle with the mouse goes to the top; the arrow moves it down one; the cross takes a row out; the numbers follow", async run(t) {
        const c = await startChain(t, "Tobin", "Tumble", LINKS); t.equal("the first order", c.names, LINKS); const ogre = c.rows[2], grip = t.need(ogre.el.querySelector(".chn-grip"), "the ogre's handle"); grip.scrollIntoView?.({ block: "center" }); await t.sleep(150);
        // the browser's own drag can't be started by a script: its events, at the mouse's real places, on what lies under the mouse there
        const g = t.box(grip), first = t.box(c.rows[0].el), from = t.at(g.x, g.y), top = { x: first.x, y: first.top + first.height * 0.25 }, over = t.at(top.x, top.y); t.check("the handle is what the mouse finds there, in the ogre's row", from?.closest?.(".chn-it") === ogre.el, from); t.check("the row can be dragged", ogre.el.draggable === true); t.check("the mouse is over the first row", over?.closest?.(".chn-it") === c.rows[0].el, over);
        const data = typeof DataTransfer === "function" ? new DataTransfer() : { setData() {} }, fire = (el, type, x, y) => el.dispatchEvent(new (globalThis.DragEvent ?? PointerEvent)(type, { bubbles: true, cancelable: true, composed: true, dataTransfer: data, clientX: x, clientY: y }));
        const rev = Number(c.st.rev) || 0; fire(from?.closest?.(".chn-it") ?? ogre.el, "dragstart", g.x, g.y); await t.frames(1); fire(over?.closest?.(".chn-it") ? over : c.rows[0].el, "dragover", top.x, top.y); await t.frames(1);
        const mid = card(t); t.equal("the row follows the mouse before it is let go, renumbered", mid.rows.map(r => `${r.num} ${r.name}`), ["1 Ogre", "2 Orc", "3 Goblin"]); fire(ogre.el, "drop", top.x, top.y); fire(ogre.el, "dragend", top.x, top.y);
        await t.until(() => (Number(card(t)?.st.rev) || 0) > rev, { what: "the dragged order is written", timeout: 3000, fail: true }); await t.sleep(100); const a = card(t); t.equal("dropped: the order is written", [a.st.order.map(i => a.st.rows.find(r => r.i === i).name), card(t).rows.map(r => r.num)], [["Ogre", "Orc", "Goblin"], ["1", "2", "3"]]);
        const b = await press(t, "down", "Ogre"); t.equal("its arrow: down one", b.rows.map(r => `${r.num} ${r.name}`), ["1 Orc", "2 Ogre", "3 Goblin"]); const d = await press(t, "rm", "Orc"); t.equal("the cross: the orc's row is gone, the numbers close up", d.rows.map(r => `${r.num} ${r.name}`), ["1 Ogre", "2 Goblin"]);
      } },
      { claim: "chain-order#3", after: "chain-order#1", text: "with the orc targeted beside the others the crosshairs bring it back last; T alone lets the other targets go, Shift+T keeps them", async run(t) {
        await t.target("Ogre", "Goblin", "Orc"); const c = await press(t, "retarget"); t.equal("the orc comes back last", c.names, ["Ogre", "Goblin", "Orc"]);
        const orc = t.who("Orc"), now = () => [...game.user.targets].map(x => x.document?.name ?? x.name).sort(), over = async () => { canvas.tokens.activate?.(); await t.mapMove(orc); await t.until(() => canvas.tokens.hover === orc.token || orc.token.hover, { what: "the mouse over the orc's token (Foundry's hover)", timeout: 2000 }); };
        await t.target("Ogre", "Goblin"); await over(); await foundryKey(t, "KeyT", { shift: true }); await t.sleep(300); t.equal("Shift+T adds the orc to the targets", now(), ["Goblin", "Ogre", "Orc"]);
        await t.target("Ogre", "Goblin"); await over(); await foundryKey(t, "KeyT"); await t.sleep(300); t.equal("T alone targets the orc and lets go of the others", now(), ["Orc"]);
        const one = await press(t, "retarget"); t.equal("the crosshairs take the creatures targeted now, the orc alone", one.names, ["Orc"]);
      } },
      { claim: "chain-order#1", kind: "player", fresh: true, text: "on the player's screen: nothing to press while Tobin isn't theirs; once he is, their drag, arrow and cross change the order on the GM's card", async run(t) {
        const p = await seat(t); if (t.who("Tobin").actor.testUserPermission?.(p, "OWNER")) t.note(`${p.name} owns every new creature: the first question means nothing`);
        await startChain(t, "Tobin", "Tumble", LINKS); await t.sleep(500); await t.ask(`${PJ}no chat, o card Tumble mostra só "Tobin sets the order, then the GM begins.", sem setas, X, pegador nem Begin?`);
        await t.own("Tobin"); await t.sleep(400); await press(t, "down", "Orc"); const c0 = await press(t, "up", "Orc"); t.equal("the order at the start", c0.names, LINKS);
        await t.ask(`${PJ}agora o jogador é dono do Tobin. No card Tumble, arraste o Ogre pelo pegador (os pontinhos) até o topo. Ele ficou em 1?`); await t.sleep(300); t.equal("the GM's card has the player's order", card(t).rows.map(r => `${r.num} ${r.name}`), ["1 Ogre", "2 Orc", "3 Goblin"]);
        await t.ask(`${PJ}aperte a seta para baixo do Ogre uma vez, depois o X do Orc. Sobraram Ogre e Goblin?`); await t.sleep(300); t.equal("the GM's card: the ogre down one, then the orc gone", card(t).rows.map(r => `${r.num} ${r.name}`), ["1 Ogre", "2 Goblin"]);
      } }
    ]
  },

  "chain-begin": {
    async setup(t) { await tumbleSetup(t); await tumbleBane(t, "Orc"); },
    parts: [
      { claim: "chain-begin#1", timeout: 45000, text: "Begin waits for the Attribute; Appeal picked and Begin pressed twice: one window at a time, (link 1 of 3) to (link 3 of 3), on the screen and free, each against its creature's Appeal DC; the orc's alone has the Bane; each roll's card comes, the chain's card under it", async run(t) {
        await startChain(t, "Tobin", "Tumble", LINKS); t.check("Begin waits for the Attribute", button(t, "begin").disabled); await press(t, PICK(0)); const b = button(t, "begin"), dc = n => 11 + t.who(n).actor.system.attributes.appeal, mod = t.who("Tobin").actor.system.attributes.appeal; t.equal("picked, the button", words(b), "Begin: Appeal"); await t.click(b); if (b.isConnected && !b.disabled) await t.click(b);
        for (const [k, [name, faces]] of [["Orc", [7, 8]], ["Goblin", [5, 6]], ["Ogre", [9, 10]]].entries()) {
          const w = await t.window(new RegExp(`${name}.*\\(link`), { timeout: 6000 }); await t.sleep(250); t.check(`${name}: (link ${k + 1} of 3)`, titleOf(w).endsWith(`(link ${k + 1} of 3)`), titleOf(w)); t.equal(`${name}: one window`, rollWindows().map(titleOf).length, 1); wellPlaced(t, `the window (link ${k + 1} of 3)`, w); const said = words(w.element);
          t.check(`${name}: against its own Appeal DC`, dcIn(w) === dc(name) || new RegExp(`Against ${name}: Appeal DC ?${dc(name)}\\b`).test(said), `${dcIn(w)}, expected ${dc(name)}`); t.equal(`${name}: the Bane in its window`, /▼1 Off Balance/.test(said), name === "Orc");
          if (!k) { const c = await cardWhen(t, x => x.st.cur >= 0, "begun"); t.equal("Begin and the order's buttons are gone", c.chn.filter(x => ["begin", "up", "down", "rm", "retarget"].includes(x)), []); }
          const had = allMessages().length; await rollIn(t, w, faces); const c = await cardWhen(t, x => /T\d/.test(x.rows[k].words), `${name}'s result`), r = c.st.rows.find(x => x.name === name), total = faces[0] + faces[1] + mod - (name === "Orc" ? 1 : 0);
          t.equal(`${name}: the roll's total, the Bane counted for the orc only`, [r.total, r.dc], [total, dc(name)]); t.check(`${name}: the row says total vs DC`, c.rows[k].words.endsWith(`${r.total} vs DC ${r.dc}`) && c.rows[k].words.includes(`T${r.tier}`), c.rows[k].words); const said2 = allMessages().slice(-2).map(m => words(t.cardEl(m)));
          t.check(`${name}: the roll's own card came, the chain's card under it`, allMessages().length > had && new RegExp(`Appeal.*${name}`).test(said2[0]) && allMessages().at(-1).id === c.msg.id, () => said2.map(x => x.slice(0, 80)));
        }
        t.equal("one chain card in the chat", allMessages().filter(m => flag(m, "chainRun")).length, 1); t.equal("the chain is over", card(t).st.cur, -2);
      } },
      { claim: "chain-begin#2", fresh: true, text: "the Effect that Set it up makes gives the orc's window its Bane (bugs-F.md, 4)", async run(t) {
        const orc = t.who("Orc"), I = Item.implementation ?? Item, none = async () => {}; for (const e of [...orc.actor.effects].filter(x => /Off Balance/.test(x.name))) await e.delete();
        await (await t.system("checkstage")).stageRecipes()["chain-begin"].stage({ spawn: async n => ({ actor: n === ORC ? orc.actor : null }), createWorldEffect: async (name, rules) => new I({ _id: "liveRecipeBane00", name, type: "effect", img: "icons/svg/aura.svg", system: { rules } }), startCombat: none, select: none, target: none }); t.check("the recipe gave the orc its Effect", [...orc.actor.effects].some(e => /Tumble Bane/.test(e.name)), [...orc.actor.effects].map(e => e.name));
        await startChain(t, "Tobin", "Tumble", ["Orc", "Goblin"]); await press(t, PICK(0)); await t.click(button(t, "begin")); const w = await t.window(/link 1 of 2/); t.check("the orc's window has its 1 Bane", /▼1 Tumble Bane/.test(words(w.element)), () => words(w.element).slice(0, 280));
      } },
      { claim: "chain-begin#3", fresh: true, text: "a Tier 1 stops Tumble's chain, as its Basic Action says (bugs-F.md, 2)", async run(t) {
        const c = await startChain(t, "Tobin", "Tumble", LINKS); t.check("the card says that the chain can stop", !/goes to the last target/.test(c.rule), c.rule);
        await press(t, PICK(0)); await t.click(button(t, "begin")); await rollIn(t, await t.window(/link 1 of 3/), [1, 2]); const e = await cardWhen(t, x => /T\d/.test(x.rows[0].words), "the first roll"); t.equal("the first roll is a Tier 1", e.st.rows[0].tier, 1); t.equal("the chain has stopped there", e.st.cur, -2);
      } },
      { claim: "chain-begin#1", kind: "player", fresh: true, text: "the GM presses Begin: every window opens on Tobin's player's screen only, one after another, and their rolls reach the GM's card", async run(t) {
        const p = await seat(t, "Tobin"); await startChain(t, "Tobin", "Tumble", LINKS); await t.ask(`${PJ}no card Tumble, clique em Appeal. O botão ficou marcado, sem nenhum Begin no card do jogador?`); t.equal("the player's choice is on the GM's Begin", words(button(t, "begin")), "Begin: Appeal"); await press(t, "begin"); await t.sleep(900); const here = t.appears(".application.rolldlg"); t.equal("no roll window on the GM's page", rollWindows().map(titleOf), []);
        await t.ask(`${PJ}abriu uma janela só, inteira na tela, "Appeal roll vs Orc" com "(link 1 of 3)", e com 1 Bane (▼1 Off Balance)? Ainda não role.`);
        await t.ask(`${PJ}aperte Roll. Abriu em seguida a do Goblin, "(link 2 of 3)", sem Bane? Role essa e a próxima; depois aperte OK aqui. (Se a corrente parar num Tier 1, "The chain stops", aperte OK também: isso está certo.)`);
        const c = await cardWhen(t, x => x.st.cur === -2, "over", 5000), did = c.st.order.map(i => c.st.rows.find(r => r.i === i)).filter(r => ["done", "stop"].includes(r.state)); t.check("the rolls are on the GM's card", did.length === 3 || did.at(-1)?.state === "stop", c.rows.map(r => r.words)); t.check("each with its total against that creature's Appeal DC", did.every(r => Number.isFinite(r.total) && r.dc === 11 + t.who(r.name).actor.system.attributes.appeal), did.map(r => [r.name, r.total, r.dc]));
        t.check("the player rolled them", allMessages().filter(m => authorId(m) === p.id && /Appeal/.test(m.content)).length >= did.length, allMessages().map(authorId)); t.check("the GM never got a window", here.at === null, "a roll window opened on the GM's page");
      } }
    ]
  },

  "chain-gm": {
    async setup(t) { await tumbleSetup(t); await tumbleBane(t, "Orc"); },
    parts: [
      { claim: "chain-gm#flow", timeout: 45000, text: "with nobody for Tobin, Begin: Instinct gives the GM every window, one at a time, each against its creature's Instinct DC", async run(t) {
        await startChain(t, "Tobin", "Tumble", LINKS); await press(t, PICK(1)); const b = button(t, "begin"); t.equal("the button", words(b), "Begin: Instinct"); await t.click(b);
        for (const [k, [name, faces]] of [["Orc", [7, 8]], ["Goblin", [6, 9]], ["Ogre", [9, 10]]].entries()) {
          const w = await t.window(new RegExp(`${name}.*\\(link`), { timeout: 6000 }), dc = 11 + t.who(name).actor.system.attributes.instinct; await t.sleep(200); t.check(`${name}: (link ${k + 1} of 3)`, titleOf(w).endsWith(`(link ${k + 1} of 3)`), titleOf(w)); t.equal(`${name}: one window, an Instinct roll`, rollWindows().map(x => /^Instinct roll/.test(titleOf(x))), [true]); t.check(`${name}: against its Instinct DC`, dcIn(w) === dc || new RegExp(`Instinct DC ?${dc}\\b`).test(words(w.element)), `${dcIn(w)}, expected ${dc}`);
          await rollIn(t, w, faces); const c = await cardWhen(t, x => /T\d/.test(x.rows[k].words), `${name}'s result`); t.equal(`${name}: that DC is on its row`, c.st.rows.find(x => x.name === name).dc, dc);
        }
        t.equal("the chain is over", (await cardWhen(t, x => x.st.cur === -2, "over")).rows.length, 3);
      } }
    ]
  },

  "dsn-effects-wait": {
    async setup(t) {
      await t.spawn(KAE, { col: 7, row: 9, name: "Kaela" }); await t.spawn(TIR, { col: 7, row: 11, name: "Tirza" }); await t.spawn(ORC, { col: 11, row: 9, name: "Orc" }); await t.combat(null, { order: ["Kaela", "Tirza", "Orc"] }); await t.turnOf("Kaela");
      await t.put("Orc", "Vulnerable", { value: 2, origin: "Kaela" }); await t.openChat();
    },
    parts: [
      { claim: "dsn-effects-wait#1", text: "Blood Bloom used: its card with the orc's Save, no die rolled; Their Saves reads Vulnerable ▼2 once", async run(t) {
        const { window: w0 } = await t.use("Kaela", "Blood Bloom", { wait: 5000 }), old = new Set(rollWindows()), log = await t.dice({}); t.need(w0, "Blood Bloom's window"); await t.click(t.need(t.$('[data-act="place"]', w0.element), "the window's Place button")); await t.sleep(400); await t.mapClick("Orc");
        const w = await t.until(() => rollWindows().find(x => x.element.isConnected && !x.element.hidden && /Their Saves/.test(words(x.element)) && (!old.has(x) || !x.element.querySelector('[data-act="place"].rd-placebig'))), { what: "Blood Bloom's window with the area placed" });
        const fold = t.$$('[data-act="grp"]', w.element).find(b => /Their Saves/.test(words(b))); if (fold?.getAttribute("aria-expanded") === "false") { await t.click(fold); await t.sleep(80); }
        const said = words(w.element), i = said.indexOf("Their Saves"), j = said.indexOf("The damage", i), theirs = said.slice(i, j > i ? j : i + 200); t.equal("Their Saves names Vulnerable once", (theirs.match(/Vulnerable/g) ?? []).length, 1); t.check("as ▼2", /▼2 Vulnerable/.test(theirs), theirs);
        await t.click(t.need(t.$('[data-act="roll"]', w.element), "its Use button")); const m = await t.until(() => lastWith("saveCard"), { what: "the Save card" }); await t.sleep(400); t.equal("no die was rolled on use", log.map(x => x.faces), []); t.check("the card has the orc's Save still to roll", !!t.cardEl(m)?.querySelector('[data-twod12="saveRoll"]') && /Orc/.test(words(t.cardEl(m))), words(t.cardEl(m)));
      } },
      { claim: "dsn-effects-wait#2", after: "dsn-effects-wait#1", text: "the orc's Save rolls its two d12 only; the card reads Vulnerable ▼2 once and its total has those Banes (bugs-F.md, 1)", async run(t) {
        const m = t.need(lastWith("saveCard"), "Blood Bloom's card"); await t.click(t.need(t.cardEl(m).querySelector('[data-twod12="saveRoll"]'), "the Save's Roll")); const w = await t.window("rolldlg"), said = words(w.element); t.check("the window takes 2 Banes off", /▼2 Vulnerable/.test(said), said.slice(0, 280)); const log = await rollIn(t, w, [2, 5]);
        const r = await t.until(() => flag(lastWith("saveCard"), "saveCard")?.rows[0].result, { what: "the Save's result on the card", timeout: 12000 }); await t.sleep(300); t.equal("two d12 and nothing else", log.map(x => x.faces), [12, 12]); const c = words(t.cardEl(lastWith("saveCard"))); t.equal("the card names Vulnerable once", (c.match(/Vulnerable/g) ?? []).length, 1);
        t.check("the card's sum reads Vulnerable as Banes", /(▼|−) ?2 Vulnerable/.test(c), c.slice(0, 280)); t.equal("the total: 2 + 5 + Instinct − 2", r.total, 2 + 5 + t.who("Orc").actor.system.attributes.instinct - 2);
      } },
      { claim: "dsn-effects-wait#3", after: "dsn-effects-wait#2", text: "Damage pressed: only now the damage dice roll, the Tier's, and they land on the orc (with Dice So Nice on: thrown then, and landed first)", async run(t) {
        const o = t.who("Orc"), was = o.actor.system.totalDamage, m = t.need(lastWith("saveCard"), "the Save card"), on = !!game.dice3d && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()), log = await t.dice({ d4: [2, 2, 2] }), h = dsnLog(t, ["updateActor"]); await t.sleep(500); t.equal("nothing rolls before the press", [log.length, h.filter(x => x.hook === "diceSoNiceRollStart").length], [0, 0]);
        await t.click(t.need(t.cardEl(m).querySelector('[data-twod12="ccSaveDamage"]'), "the card's Damage button")); await t.until(() => o.actor.system.totalDamage > was, { what: "the damage on the orc", timeout: 12000, fail: true }); await t.sleep(300); t.check("only d4s, the Tier's damage", log.length > 0 && log.every(x => x.faces === 4), log.map(x => x.faces));
        if (!on) t.skip("Dice So Nice is off (Manage Modules, then its settings, Enable 3D dice): turn it on and run this test again"); const land = h.find(x => x.hook === "diceSoNiceRollComplete"), hurt = h.find(x => x.hook === "updateActor" && x.args[0]?.uuid === o.actor.uuid); t.equal("Dice So Nice: one throw", h.filter(x => x.hook === "diceSoNiceRollStart").length, 1); t.check("the damage lands after its dice", land && hurt && hurt.at >= land.at - 20, h.map(x => [x.hook, Math.round(x.at)]));
      } },
      { claim: "dsn-effects-wait#2", fresh: true, text: "Tirza's Hexing Stare: the Effect of a failed Save comes on the orc, with Dice So Nice on only after the Save's dice have landed", async run(t) {
        await t.turnOf("Tirza"); await t.select("Tirza"); await t.target("Orc"); const { window: u } = await t.use("Tirza", "Hexing Stare", { wait: 5000 }); if (u) await t.click(t.need(t.$('[data-act="roll"]', u.element), "its Use button")); const m = await t.until(() => lastWith("saveCard"), { what: "Hexing Stare's Save card" }); await t.sleep(300);
        const on = !!game.dice3d && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()), h = dsnLog(t, ["createActiveEffect"]), ends = dsnThrows(t); await t.click(t.need(t.cardEl(m).querySelector('[data-twod12="saveRoll"]'), "the Save's Roll")); await rollIn(t, await t.window("rolldlg"), [2, 3]);
        const riled = () => h.find(x => x.hook === "createActiveEffect" && /^Riled/.test(x.args[0]?.name ?? "")); await t.until(riled, { what: "Riled on the orc", timeout: 12000, fail: true }); t.check("the orc is Riled", [...t.who("Orc").actor.effects].some(e => /^Riled/.test(e.name)));
        if (!on) t.skip("Dice So Nice is off (Manage Modules, then its settings, Enable 3D dice): turn it on and run this test again"); if (ends.length && !ends.some(x => x.shown)) t.skip("Dice So Nice showed no dice for this Save (its settings hide them)"); t.check("Riled comes after the dice have landed", ends.length > 0 && riled().at >= ends[0].at - 20, { log: h.map(x => [x.hook, Math.round(x.at)]), landed: ends.map(x => Math.round(x.at)) });
      } }
    ]
  },

  "fx10-players": {
    async setup(t) {
      await t.spawn(THA, { col: 7, row: 8, name: "Thaugrim" }); await t.spawn(KAE, { col: 6, row: 12, name: "Kaela" }); await t.spawn(ORC, { col: 8, row: 8, name: "Orc" });
      await t.who("Orc").actor.update({ "system.useEscalation": true }); await t.give("Orc", "Swing and a Miss", "features"); await t.give("Kaela", "Cinder Stride"); await t.combat(null, { order: ["Thaugrim", "Kaela", "Orc"] }); await t.turnOf("Thaugrim");
    },
    parts: [
      { claim: "fx10-players#1", text: "a Tier 2 against the orc raises nothing; a Tier 1 raises its Escalation by 1; a second one in the fight raises nothing", async run(t) {
        const o = t.who("Orc"), esc = () => o.actor.system.escalation, e0 = esc(), hit = async tier => { await t.setAP("Thaugrim", 4); await t.target("Orc"); await t.use("Thaugrim", "Basic Attack", { tier }); await t.sleep(900); return esc(); };
        t.equal("after a Tier 2", await hit(2), e0); t.equal("after a Tier 1", await hit(1), e0 + 1); t.equal("after another Tier 1", await hit(1), e0 + 1);
      } },
      { claim: "fx10-players#2", timeout: 45000, text: "Kaela's Cinder Stride: its Trail is on the map as the movement ends, drawn, over the 3 squares she left", async run(t) {
        await t.turnOf("Kaela"); const k = t.who("Kaela"), from = { col: k.col, row: k.row }, { window: w } = await t.use("Kaela", "Cinder Stride", { wait: 5000 }); if (w) await t.click(t.need(t.$('[data-act="roll"]', w.element), "its Use button")); await t.until(() => flag(k.combatant, "trail") && flag(k.combatant, "freeMove"), { what: "Cinder Stride's movement", timeout: 6000 });
        await t.move(k, [3, 0]); await t.until(() => (flag(k.combatant, "trail")?.steps?.length ?? 0) > 3, { what: "her 3 squares written down" }); t.equal("no Trail while she still moves", [...t.scene.regions].length, 0); await endMove(t); const r = await t.until(() => [...t.scene.regions][0], { what: "the Trail on the scene", timeout: 6000, fail: true }); await t.sleep(400); trailDrawn(t, r, from);
      } },
      { claim: "fx10-players#1", kind: "player", fresh: true, text: "a Tier 1 from the player's screen raises the orc's Escalation by 1, by the GM's page; once in the fight", async run(t) {
        const p = await seat(t, "Thaugrim", "Kaela"), o = t.who("Orc"), e0 = o.actor.system.escalation, ups = t.hooks("updateActor", a => ({ id: a[0]?.uuid, esc: a[1]?.system?.escalation, by: a[3] })); await banesAgainst(t, o, 5);   // the player's dice can't be set from here: with 5 Banes a Tier 1 is more likely than not
        await t.setAP("Thaugrim", 4); await t.ask(`${PJ}selecione o Thaugrim, mire no Orc e use Basic Attack até sair um Tier 1. Saiu? (Se acabar o AP antes, aperte Pular.)`); await t.sleep(700); if (o.actor.system.escalation === e0 && !allMessages().some(m => authorId(m) === p.id && (flag(m, "cc")?.rows ?? []).some(r => r.tier === 1))) t.skip("no Tier 1 came from the player: run it again"); const mine = ups.filter(x => x.args.id === o.actor.uuid && x.args.esc !== undefined);
        t.equal("the orc's Escalation is 1 higher", o.actor.system.escalation, e0 + 1); t.equal("the GM's page wrote it, once", mine.map(x => x.args.by), [game.user.id]); t.check("the player made the attack", allMessages().some(m => authorId(m) === p.id), allMessages().map(authorId));
      } },
      { claim: "fx10-players#2", kind: "player", fresh: true, text: "Cinder Stride from the player's screen: the Trail is made and drawn on both screens", async run(t) {
        const p = await seat(t, "Thaugrim", "Kaela"); if (p.role > (CONST.USER_ROLES?.PLAYER ?? 1)) t.note(`${p.name} has more than the role Player: whether a plain Player may make the Trail isn't shown`); await t.turnOf("Kaela"); const k = t.who("Kaela"), from = { col: k.col, row: k.row };
        await t.ask(`${PJ}selecione a Kaela, use Cinder Stride, arraste-a 3 quadrados para a direita em linha reta e aperte End move. A trilha de fogo aparece no mapa das duas telas?`); const r = await t.until(() => [...t.scene.regions][0], { what: "the Trail on the scene", timeout: 3000, fail: true }); await t.sleep(300); t.equal("she went 3 squares to the right", [k.col, k.row], [from.col + 3, from.row]); trailDrawn(t, r, from);
      } }
    ]
  },

  "n935-guitar": {
    async setup(t) { await t.spawn(AVE, { col: 8, row: 9, name: "Aveline" }); await t.spawn(ORC, { col: 9, row: 9, name: "Orc" }); await t.combat(null, { order: ["Aveline", "Orc"] }); await t.turnOf("Aveline"); },
    parts: [
      { claim: "n935-guitar#1", timeout: 45000, text: "the 28 files load and decode; an attack plays a note for each number and a riff on the result, the heroes' set; the bar fades only after the riff's own length, and nothing turns the riff down; the damage has its riff", async run(t) {
        const e = await listen(t), bad = e.files.filter(f => f.error || !(f.buffer.duration > 0.05)); t.equal("the 28 files decode", [e.files.length, bad.map(f => `${f.name}: ${f.error ?? "empty"}`)], [28, []]); t.note(`ms to ring out: ${e.files.filter(f => f.buffer).map(f => `${f.name.replace("guitar/heroes/", "h/").replace("guitar/enemies/", "e/")} ${f.ring}`).join(", ")}`);
        const a = await attack(t, "Aveline", "Orc", [7, 9]), anim = flag(a.msg, "rollAnim"), l = e.names(), riff = e.log.filter(x => /\/tier\d$/.test(x.name)), ring = e.ringOf(riff[0]?.name); t.check("every file played is the heroes'", l.length > 0 && l.every(n => n.startsWith("guitar/heroes/")), l); t.equal("nothing else sounds, Foundry's own dice sound neither", e.others(), []);
        t.equal("a note for each die, their sum and each modifier", l.filter(n => /\/step/.test(n)).length, t.need(anim, "the roll's animation on its card").dice.length + 1 + anim.mods.length); t.equal("one riff, its Tier's, last", [riff.length, l.at(-1)], [1, `guitar/heroes/tier${anim.tier}`]);
        t.check("the bar begins to fade only when the riff has rung out", a.fade - riff[0]?.at >= Math.max(1250, ring) - 40, `faded after ${Math.round(a.fade - riff[0]?.at)} ms, the riff rings ${ring} ms`); t.equal("nothing turns the riff down meanwhile", e.log.filter(x => x.what === "down" && x.at > riff[0]?.at + 5 && x.at < riff[0]?.at + ring).length, 0);
        const from = e.log.length, b = t.need([...t.cardEl(a.msg).querySelectorAll('[data-twod12="damage"], [data-twod12="ccDamage"], button')].find(x => x.matches('[data-twod12="damage"], [data-twod12="ccDamage"]') || words(x) === "Damage"), "the card's Damage button"); await t.click(b); await t.sleep(300); const w = t.windowOf("rolldlg") ?? t.windowOf("dmgwin"); if (w) await t.click(t.need([...w.element.querySelectorAll("button")].filter(x => /^(Roll|Damage)/.test(words(x))).at(-1), "the damage window's button"));
        const d = await t.until(() => e.log.slice(from).find(x => /\/damage$/.test(x.name)), { what: "the damage's riff", timeout: 12000, fail: true }); t.equal("the damage's riff is the heroes'", d.name, "guitar/heroes/damage");
      } },
      { claim: "n935-guitar#2", timeout: 45000, text: "the orc's attack plays the enemies' set, note for note and its riff", async run(t) {
        const e = await listen(t); await attack(t, "Orc", "Aveline", [6, 9]); const l = e.names(); t.check("notes and a riff", l.length > 2 && /\/tier\d$/.test(l.at(-1)), l); t.check("all of them the enemies' set", l.length > 0 && l.every(n => n.startsWith("guitar/enemies/")), l); const same = NAMES.filter(n => { const [h, x] = SETS.map(s => e.files.find(f => f.name === `${s}/${n}`)?.buffer); return h && x && fileOf([{ name: "x", buffer: h }], x); }); t.equal("no file is the same in both sets", same, []);
      } },
      { claim: "n935-guitar#3", text: "the roll animation off: the result's riff alone, no notes and no bar; with Dice So Nice on, not before its dice stop", async run(t) {
        const e = await listen(t, { anim: false }), h = dsnLog(t), on = !!game.dice3d && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()), bar = t.appears(".ra-anchor"); await attack(t, "Aveline", "Orc", [10, 11], { tally: false }); if (on) await t.until(() => e.names().length, { timeout: 15000, soft: true }); const l = e.names();
        t.check("one riff, the result's", l.length === 1 && /^heroes\/(tier\d|crit)$/.test(l[0]), l); t.equal("nothing else sounds", e.others(), []); t.check("no bar", bar.at === null); if (!on) t.skip("Dice So Nice is off (Manage Modules, then its settings, Enable 3D dice): turn it on and run this test again"); const land = h.find(x => x.hook === "diceSoNiceRollComplete"); t.check("it plays after the 3D dice stop", land && e.log.find(x => x.what === "file")?.at >= land.at - 20, h.map(x => [x.hook, Math.round(x.at)]));
      } },
      { claim: "n935-guitar#4", timeout: 45000, text: "on this page: Hit and collision sounds off, not a sound; Steel and leather, the old cues and no guitar", async run(t) {
        const e = await listen(t, { anim: false }); await t.setting("combatSfx", false); await attack(t, "Aveline", "Orc", [7, 9], { tally: false }); t.equal("with the sounds off nothing plays", [...e.names(), ...e.others()], []);
        await t.setting("combatSfx", true); await t.setting("heroSounds", "steel"); await t.setting("enemySounds", "steel"); await t.setting("rollAnim", true); await t.setAP("Aveline", 4); await attack(t, "Aveline", "Orc", [7, 9]); t.equal("Steel and leather: no guitar", e.names(), []); t.check("its own cues play", e.log.some(x => x.what === "cue"), "nothing was played");
      } },
      { claim: "n935-guitar#1", kind: "look", timeout: 45000, text: "the riff doesn't sound cut", question: "Você ouviu notas de guitarra e um riff no fim: o riff tocou até sumir, sem ser cortado?", async run(t) { await listen(t); await t.ask("Ligue o som do computador e aperte OK: vem um ataque com som de guitarra."); await attack(t, "Aveline", "Orc", [7, 9]); await t.sleep(600); } },
      { claim: "n935-guitar#2", kind: "look", timeout: 45000, text: "the enemies' set is darker", question: "Tocaram agora dois riffs: primeiro o dos heróis, depois o dos inimigos. O segundo soa mais sombrio?", async run(t) {
        const e = await listen(t), V = await t.system("riffs"), play = async (side, who) => { const v = V.rollVoice({ actorUuid: t.who(who).actor.uuid }); t.equal(`the ${side} set`, v.side, side); for (const c of ["land", "land", "merge"]) { v.cue(c); await t.sleep(350); } await t.sleep(Math.max(1500, v.result({ tier: 3 })) + 500); }; await play("heroes", "Aveline"); await play("enemies", "Orc"); t.check("both sets were played", ["guitar/heroes/tier3", "guitar/enemies/tier3"].every(n => e.names().includes(n)), e.names());
      } },
      { claim: "n935-guitar#4", kind: "player", timeout: 45000, text: "each window keeps its own choice of sounds: with this page silent, the player's plays the guitar, then nothing with its sounds off", async run(t) {
        await seat(t); await t.setting("combatSfx", false);
        await t.ask(`${PJ}abra 2d12 Settings, aba Me, Sound: escolha Guitar em Players' roll sounds, deixe Hit and collision sounds ligado, salve e clique uma vez no mapa. Pronto? (O próximo ataque sai sozinho, com o GM mudo.)`); await t.sleep(400); const a = await attack(t, "Aveline", "Orc", [7, 9], { tally: false }); t.check("the attack was made", !!flag(a.msg, "rollAnim") || !!a.msg, "no card came"); await t.sleep(game.dice3d ? 7000 : 2500); await t.ask("Você ouviu a guitarra? (Só a janela do jogador estava com som.)");
        await t.ask(`${PJ}agora desligue Hit and collision sounds e salve. Pronto? (Vem outro ataque.)`); await t.setAP("Aveline", 4); await t.sleep(400); await attack(t, "Aveline", "Orc", [7, 9], { tally: false }); await t.sleep(game.dice3d ? 7000 : 2500); await t.ask("Desta vez ficou sem guitarra e sem som de golpe? (O barulho dos dados 3D não conta.)"); await t.ask(`${PJ}volte Players' roll sounds e Hit and collision sounds como estavam e salve. Pronto?`);
      } }
    ]
  }
};

/* ---------------------------------------------------------------- steps of one test, long enough to stand apart */
/** n1031: she has an EoT Effect and 1 AP; go(log, her) ends her turn; log(): what happened since, [{ what, at, by }]. */
async function dyingTurn(t, go) {
  const a = t.who("Aveline"), c = a.combatant; await t.put(a, "Hindered", { value: 1, origin: "Orc", until: "endOfTurn", rounds: 1 }); await t.setAP(a, 1);
  t.check("she has her EoT Effect and 1 AP as her turn ends", [...a.actor.effects].some(e => /^Hindered/.test(e.name)) && t.ap(a) === 1, [[...a.actor.effects].map(e => e.name), t.ap(a)]);
  const seen = t.hooks(["combatTurnChange", "createChatMessage", "deleteActiveEffect", "updateCombatant", "diceSoNiceRollComplete"], x => x), log = () => seen.map(x => {
    const [d, ch] = x.args, w = x.hook === "combatTurnChange" ? "turn" : x.hook === "createChatMessage" ? (/Body Check/.test(d.content) ? "check" : "") : x.hook === "deleteActiveEffect" ? (/^Hindered/.test(d.name) && d.parent === a.actor ? "eot" : "") : x.hook === "updateCombatant" ? (d.id === c.id && ch?.flags?.[F]?.apRegained ? "ap" : "") : "landed";
    return w ? { what: w, at: Math.round(x.at), ...(w === "check" ? { by: authorId(d) } : {}) } : null; }).filter(Boolean);
  await go(log, a);
  // the question to go on fighting comes again after the Check: answered, so that it doesn't stand in the next staging
  { const w = await t.until(() => t.windowOf("pw-down"), { timeout: 2500, soft: true }), b = w && t.$('.kf-foot [data-k="fight"]', w.element); if (b) { await t.click(b); await t.sleep(300); } }
}
/** n1031: Down and Unconscious, no longer Dying, with damage of both kinds; ten minutes of it while still Dying, which don't count. */
async function unconscious(t, a) {
  const p = a.actor.system.pool; await a.actor.update({ "system.damage": { bodyLethal: p - 8, bodyNonlethal: 0, mindLethal: 8, mindNonlethal: 0 } }); await t.sleep(150);
  await a.actor.toggleStatusEffect("unconscious", { active: true }); await t.sleep(200); await t.clock(600); await a.actor.toggleStatusEffect("dying", { active: false }); await t.sleep(300);
  t.check("the staging: Unconscious, not Dying, at her Health Pool", a.actor.statuses.has("unconscious") && !a.actor.statuses.has("dying") && a.actor.system.totalDamage === p, [statuses(a), a.actor.system.totalDamage, p]);
}
/** The movement's End move button (the HUD's Situational tab, or the bar at the bottom). */
async function endMove(t) { const b = await t.until(() => t.$$("button.lb-end").find(x => /^End move/i.test(words(x))), { what: "the button End move" }); await t.click(b); }
/** fx10: the Trail's Region is shown to everyone, over the 3 squares she left, and drawn there. */
function trailDrawn(t, r, from) {
  t.check("it is Cinder Stride's", /^Cinder Stride/.test(r.name), r.name); t.equal("shown to everyone (Foundry's ALWAYS)", r.visibility, CONST.REGION_VISIBILITY?.ALWAYS ?? 2);
  const pts = [...r.shapes].flatMap(s => { const p = s.points ?? []; return p.length ? p.reduce((l, v, i) => (i % 2 ? (l.at(-1).push(v), l) : [...l, [v]]), []) : [[s.x, s.y], [s.x + s.width, s.y + s.height]]; }), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), want = [from.col * 100, from.row * 100, (from.col + 3) * 100, (from.row + 1) * 100];
  t.equal("over the 3 squares she left", [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], want);
  const o = t.need(canvas.regions?.get?.(r.id), "the Trail's object on the map"), b = o.bounds; t.check("it is visible on this map", (o.isVisible ?? o.visible) === true && o.visible !== false, [o.isVisible, o.visible]); t.check("drawn over those squares", b && Math.abs(b.x - want[0]) < 3 && Math.abs(b.y - want[1]) < 3 && Math.abs(b.width - 300) < 5 && Math.abs(b.height - 100) < 5, b && [b.x, b.y, b.width, b.height]);
}
return __x; })(),
/* ======== recipes-g.mjs */ (() => { const __x = {};
// Group G's recipes: the first sign in window and its switches by hand. How one is written: README.md, "Writing a recipe".
const F = "twod12", AVE = "Aveline (level 1)", DUR2 = "Durgan (level 2)", KAE = "Kaela (level 1)", TOB = "Tobin (level 1)", ORC = "Orc Warrior";
const onBench = () => /a stand-in/.test(game.version), dress = async () => { if (onBench()) await (await import("./_bench-g.mjs")).dress(); };
/** An element's words, a space between two pieces, as the eye reads them. */
const words = el => { const out = [], walk = n => { for (const c of n?.childNodes ?? []) c.nodeType === 3 ? out.push(c.data) : walk(c); }; walk(el); return out.join(" ").replace(/\s+([:,.;)])/g, "$1").replace(/\s+/g, " ").trim(); };
const flag = (d, k) => d?.getFlag?.(F, k), num = v => Number(v) || 0;

/* ---------------------------------------------------------------- the first sign in window */
const FIRST = "twod12-first", first = t => t.windowOf(FIRST);
/** Shuts it, saving nothing. One that he had open before the run would answer for the test's: it opens again when the world is loaded. */
async function shut(t) { t.onCleanup(async () => { await first(t)?.close({ animate: false }); }); if (first(t)) { t.note("the first sign in window was open: it was closed with nothing saved"); await t.closeWindow(FIRST); await t.sleep(200); } }
/**
 * What the system does when the world is ready, taken from its own registration (registerFirstSignIn: Hooks.once "ready"), to be run again here: a script can't load the page anew.
 * The two settings it registers are there already, so that half is left out.
 */
async function atReady(t) {
  const FS = await t.system("firstsignin"), S = game.settings, own = Object.hasOwn(S, "register"), once = Hooks.once, reg = S.register, got = [];
  try { S.register = () => {}; try { Hooks.once = (h, f) => { if (h === "ready") got.push(f); return 0; }; } catch (e) { /* locked: found in Foundry's own list below */ }
    const had = [...(Hooks.events?.ready ?? [])]; FS.registerFirstSignIn(); if (!got.length) for (const x of [...(Hooks.events?.ready ?? [])].filter(y => !had.includes(y))) { got.push(x.fn); Hooks.off("ready", x.id); }
  } finally { try { Hooks.once = once; } catch (e) { /* locked */ } if (own) S.register = reg; else delete S.register; }
  return t.need(got.length === 1 ? got[0] : null, "what the window does when the world is ready");
}
/** The window waits for every ".pickwin" on the page, and his Encounter Builder is one (encounterbuilder.mjs) with no end of its own: it stays open, without that class while the part runs. */
function aside(t) { const his = t.$$(".pickwin"); if (!his.length) return; t.note(`left open, and not counted as a question that waits: ${his.map(w => words(w.querySelector(".window-title")) || w.id).join(", ")}`); for (const w of his) w.classList.remove("pickwin"); t.onCleanup(() => { for (const w of his) w.classList.add("pickwin"); }); }
/** Nobody has signed in here yet; the window opened as at a first load, once it is drawn. at: ms from "ready" to the window. */
async function firstLoad(t, { table = false, me = false } = {}) {
  await dress(); await shut(t); aside(t); await t.setting("signedInTable", table); await t.setting("signedInMe", me);
  const go = await atReady(t), t0 = t.now(), seen = t.appears(`#${FIRST} .sw`); Promise.resolve(go()).catch(e => console.error("twod12 | first sign in", e));
  const app = await t.window(FIRST, { timeout: 8000, fail: true, what: "the window opens by itself" }); await t.until(() => t.$(".sw", app.element), { what: "the window drawn" }); await t.sleep(400); return { app, el: app.element, at: (seen.at ?? t.now()) - t0 };
}
/** The window opened by hand (game.twod12.firstSignIn), both steps. */
async function openIt(t) { await dress(); await shut(t); t.need(game.twod12?.firstSignIn, "game.twod12.firstSignIn")(); const app = await t.window(FIRST); await t.until(() => t.$(".sw", app.element), { what: "the window drawn" }); await t.sleep(300); return app; }
const box = (t, app, key) => t.need(t.$(`input[data-sw="${key}"]`, app.element), `the switch ${key}`);
/** Presses a switch where the mouse does: on its drawn slide (the box itself is 1 px, unseen). */
async function flip(t, app, key) {
  const slide = t.need(t.$(`.fs-row[data-row="${key}"] .sw-tog i`, app.element), `the slide of ${key}`), was = box(t, app, key).checked; slide.scrollIntoView({ block: "center" }); await t.frames(2);
  const over = t.covered(slide); t.check(`nothing covers the switch ${key}`, !over, over); await t.click(slide); await t.until(() => box(t, app, key).checked !== was, { what: `the switch ${key} turned` }); await t.sleep(250);
}
/** Its loops run: loaded, playing, and new frames come. Told apart by what stands wrong. */
async function plays(t, label, list) {
  await t.until(() => list.every(v => v.readyState >= 2 && !v.paused), { timeout: 8000, soft: true }); const at = list.map(v => ({ time: v.currentTime, frames: v.getVideoPlaybackQuality?.().totalVideoFrames ?? null })); await t.sleep(900);
  list.forEach((v, i) => {
    const file = String(v.getAttribute("src")).split("/").at(-1), frames = v.getVideoPlaybackQuality?.().totalVideoFrames ?? null, run = { file, readyState: v.readyState, width: v.videoWidth, paused: v.paused, time: [at[i].time, v.currentTime], frames: [at[i].frames, frames], error: v.error?.message ?? "" };
    t.check(`${label}: ${file} plays`, v.readyState >= 2 && v.videoWidth > 0 && !v.paused && !v.error && v.currentTime !== at[i].time && (frames === null || frames > at[i].frames) && v.loop, run); t.check(`${label}: ${file} is on the screen`, t.visible(v), () => t.box(v));
  });
}
/** A computer that asks for less motion gets the loops standing still, on purpose (firstsignin.mjs, playing): they are started by the window's own button. */
async function rolling(t, app) { const b = t.$('[data-act="pause"]', app.element); if (b && /^Play/.test(words(b))) { t.note("this computer asks for reduced motion, so the loops wait: \"Play examples\" was pressed"); await t.click(b); await t.sleep(300); } }
const next = async (t, app) => { await t.click(t.need(t.$('.sw-foot [data-act="next"]', app.element), "Next")); await t.until(() => t.$(".fs-stage", app.element), { what: "the Me step" }); await t.sleep(200); };
const lookBox = (t, app, v) => t.need(t.$(`.fs-look input[data-me-key="look"][value="${v}"]`, app.element), `the look ${v}`);
const pickLook = (t, app, v) => t.click(t.need(lookBox(t, app, v).closest("label"), `the picture of ${v}`));
/** How an area of the page is painted: the colors, borders and letters of what it holds, by piece (its tag and classes, and which of those it is). null: it isn't there. */
const LOOKS = ["color", "backgroundColor", "backgroundImage", "borderTopColor", "borderBottomColor", "borderTopWidth", "borderRadius", "boxShadow", "fontFamily"];
const paint = (t, sel) => {
  const root = t.$(sel), n = {}, out = new Map(); if (!root) return null;
  for (const e of [root, ...root.querySelectorAll("*")].filter(x => t.visible(x)).slice(0, onBench() ? 25 : 150)) { const k = `${e.localName}.${[...e.classList].join(".")}`, c = getComputedStyle(e); out.set(`${k}#${n[k] = (n[k] ?? 0) + 1}`, LOOKS.map(p => c[p]).join("|")); } return out;
};

/* its sounds */
const SOUND_ROWS = ["heroSounds", "enemySounds", "combatSfx", "rxChime"];
/** What the system's sound sends to the speakers, measured: loud() is the highest swing of the last 40 ms. SKIP when this browser lets no sound out. */
async function tap(t) {
  if (typeof AudioNode === "undefined") t.skip("this browser has no web audio");
  if (game.settings.settings.has("core.globalInterfaceVolume") && !(num(await t.setting("core.globalInterfaceVolume")) > 0)) { await t.setting("core.globalInterfaceVolume", 0.5); t.note("Foundry's Interface volume was at 0: at half while this part ran"); }
  const ctx = t.need((await t.system("rollaudio")).sharedAudioContext(), "the system's audio"); if (ctx.state !== "running") { try { ctx.resume?.()?.catch?.(() => {}); } catch (e) { /* asked below */ } await t.until(() => ctx.state === "running", { timeout: 1500, soft: true }); }
  if (ctx.state !== "running") t.skip(`the browser keeps the sound off (${ctx.state}): click anywhere on the page, then run this test again`);
  const an = ctx.createAnalyser(), P = AudioNode.prototype, real = P.connect, buf = new Float32Array(2048); an.fftSize = 2048;
  P.connect = function (to, ...a) { const r = real.call(this, to, ...a); if (to === ctx.destination) try { real.call(this, an); } catch (e) { /* only a measure */ } return r; }; t.onCleanup(() => { P.connect = real; });
  return { loud() { an.getFloatTimeDomainData(buf); let m = 0; for (const x of buf) m = Math.max(m, Math.abs(x)); return m; } };
}
/** Every Play button of the four sound settings, one after another: [{ play, key, top (the loudest), lit (the button shone), ms }]. on: () => false stops it. */
async function pressPlays(t, app, sound, on = () => true) {
  const out = [];
  for (const key of SOUND_ROWS) {
    if (!on()) return out; await t.click(t.need(t.$(`[data-me="${key}"]`, app.element), `the setting ${key} in the list`)); await t.until(() => t.$(`.fs-merow.on[data-me="${key}"]`, app.element) && t.$(".fs-stage [data-play]", app.element), { what: `the Play buttons of ${key}` });
    for (const play of t.$$(".fs-stage [data-play]", app.element).map(b => b.dataset.play)) {
      if (!on()) return out; const b = () => t.$(`.fs-stage [data-play="${play}"]`, app.element), t0 = t.now(), r = { play, key, top: 0, lit: false, ms: 0 }; await t.sleep(250); await t.click(t.need(b(), `the button ${play}`)); r.lit = !!b()?.classList.contains("playing");
      while (b()?.classList.contains("playing") && t.now() - t0 < 12000) { r.top = Math.max(r.top, sound?.loud() ?? 0); await t.frames(1); }
      r.ms = Math.round(t.now() - t0); out.push(r);
    }
  }
  return out;
}

/* ---------------------------------------------------------------- what waits for a click */
const chips = el => [...(el?.querySelectorAll('[data-twod12="byHand"]') ?? [])], CHECK = '.fa-check[aria-label="given"]';
/** The lines with something to click, or already given, as the chat shows them, in their order: [{ msg, el, line, words, chips, given }]. */
function waiting(t, since) {
  return t.messages(since).flatMap(msg => { const el = t.cardEl(msg); return el ? t.$$(".follow .fl-line, .sysline", el).filter(l => chips(l).length || l.querySelector(CHECK)).map(line => ({ msg, el, line, words: words(line), chips: chips(line), given: line.querySelectorAll(CHECK).length })) : []; });
}
const waits = (t, since, ask, what) => t.until(() => waiting(t, since).find(ask) ?? null, { what, fail: true, timeout: 8000 });
/** Two presses on a chip with nothing between them, as a double click gives them. */
async function twice(t, chip) { const a = t.click(chip), b = t.click(chip, { force: true, detail: 2 }); await Promise.all([a, b]); await t.sleep(900); }
/** A line that waits is easy to see and to press: on the screen, readable, whole. */
function plainToSee(t, label, w) { w.chips[0]?.scrollIntoView({ block: "center" }); for (const c of w.chips) { const over = t.covered(c); t.check(`${label}: nothing covers "${words(c)}"`, !over, over); } t.readable(label, w.line); if (w.chips[0]) t.readable(`${label}, its chip`, w.chips[0]); t.equal(`${label}: nothing is cut`, t.cutText(w.line), []); }
const fxOf = (h, name) => [...h.actor.effects].filter(e => e.name.startsWith(name)), fxNames = h => [...h.actor.effects].map(e => e.name), hurt = h => num(h.actor.system.totalDamage);
/** The HUD's word for the state of the creature that is selected ("Bloodied", "Down"), "" when it says none. */
const hudTag = async (t, who) => { await t.select(who); await t.until(t.hudEl, { what: "the HUD" }); await t.sleep(500); const e = t.$$("#twod12-hud .hb-tag").filter(x => !/Guard/.test(words(x)))[0]; return { el: e ?? null, says: e ? words(e) : "" }; };
/** The words the system writes on a token (its ribbon). */
const ribbon = (t, who) => t.tokenDraw(who).filter(d => d.text && d.visible).map(d => d.text);
/** The Token HUD of a creature with its status palette open: Foundry's own; the system groups its palette. */
async function palette(t, who) {
  const hud = t.need(canvas.hud?.token, "Foundry's Token HUD (canvas.hud.token)"); await hud.bind(t.who(who).token); const el = await t.until(() => hud.rendered && hud.element, { what: "the Token HUD" }); hud.togglePalette?.("effects", true); t.onCleanup(() => hud.close({ animate: false }));
  return t.until(() => el.querySelector("[data-status-row]") && el, { what: "the status palette in groups" });
}
/** A card's button in the chat, pressed once it is there. */
const press = async (t, msg, sel, what) => t.click(await t.until(() => { const c = t.cardEl(msg); return c && t.$$(sel, c)[0]; }, { what: `${what} on the card`, timeout: 6000 }));
/** The Damage button of a roll's card, its window's Roll; the message that holds the damage, once it has landed. */
async function rollDamage(t, msg) {
  const at = t.now(), got = () => t.messages(at).find(m => flag(m, "ccDmg")) ?? (flag(msg, "ccDmg") ? msg : null); await press(t, msg, '[data-twod12="rollDamage"]', "the Damage button"); await t.until(() => got() || t.windowOf("dmgwin"), { what: "the damage window or the damage", timeout: 6000 });
  if (!got()) await t.click(t.need(t.$("[data-act=roll]", t.windowOf("dmgwin").element), "the damage window's Roll button")); const m = await t.until(got, { what: "the damage rolled", timeout: 8000 });
  await t.until(() => (flag(m, "ccDmg")?.rows ?? []).length && flag(m, "ccDmg").rows.every(r => r.applied), { what: "the damage applied by itself", timeout: 8000 }); await t.sleep(400); return m;
}
const windows = t => [...(foundry.applications.instances?.values?.() ?? [])].filter(w => w.rendered !== false && w.element?.isConnected && /pw-down|pickwin/.test(w.element.className)).map(w => words(w.element.querySelector(".window-title")) || w.title).filter(x => !/encounter ends/i.test(x));   // that one is the staging before's

__x.default = {
  "first-sign-in": {
    parts: [
      { claim: "first-sign-in#1", text: "at a first load the window opens by itself, about 2 seconds after the world is ready, with both steps for a GM", kind: "auto", async run(t) {
        const { app, el, at } = await firstLoad(t);
        t.check("between 1.4 and 3.5 seconds after", at >= 1400 && at <= 3500, `${Math.round(at)} ms`); t.equal("the steps", t.$$(".sw-tab", el).map(words), ["Table", "Me"]); t.check("it is whole on the screen", t.inView(el), () => t.box(el));
        const over = t.covered(t.$(".sw-foot .go", el)); t.check("nothing covers its Next button", !over, over); t.equal("nothing is cut", t.cutText(t.$(".sw-foot", el)), []);
        await t.closeWindow(app);
      } },
      { claim: "first-sign-in#1", text: "while a question of the system is up (as the one about updating the sheets) it waits, then it opens", kind: "auto", async run(t) {
        await dress(); await shut(t); aside(t); await t.setting("signedInTable", false); await t.setting("signedInMe", false); const P = await t.system("pickwindow"), go = await atReady(t), mine = () => t.$$(".pickwin").find(w => /Live test/.test(words(w))) ?? null;
        // a question of the test's own, in the window class that the one about the sheets has (both are pickwindow.mjs's): whatever is pressed on it, nothing is written
        P.pickConfirm({ title: "Live test: a question", text: "The test's own question. It closes by itself, and no answer changes anything.", confirm: "OK" }).catch(() => {});
        t.onCleanup(async () => { const w = mine(); if (!w) return; await t.click(w.querySelector("[data-cancel]")); await t.until(() => first(t), { timeout: 1500, soft: true }); await first(t)?.close({ animate: false }); });
        const ask = await t.until(mine, { what: "the test's question" }); Promise.resolve(go()).catch(() => {}); await t.sleep(3200); t.check("3 seconds later the question is still up, and no window over it", ask.isConnected && t.visible(ask) && !first(t));
        await t.click(t.need(t.$("[data-cancel]", ask), "the question's Cancel")); await t.window(FIRST, { timeout: 4000, fail: true, what: "the window opens once the question is answered" });
      } },
      { claim: "first-sign-in#1", text: "the three levels' loops play", kind: "auto", async run(t) {
        const app = await openIt(t); await rolling(t, app); const list = t.$$(".fs-level video", app.element); t.equal("there are three", list.length, 3); await plays(t, "the levels", list);
        t.equal("one for each level", list.map(v => /level-(\w+?)(?:-classic)?\.webm$/.exec(v.getAttribute("src"))?.[1]), ["full", "partial", "none"]);
      } },
      { claim: "first-sign-in#1", text: "the level picked is the one of the settings the world has", kind: "auto", timeout: 60000, async run(t) {
        const A = await t.system("autolevel"); await dress(); await shut(t);
        for (const id of ["partial", "none", "full"]) {
          for (const [k, v] of Object.entries(A.LEVELS.find(l => l.id === id).set)) await t.setting(k, v);
          const app = await openIt(t); t.equal(`the world on ${id}: the round button`, t.$$('input[name="fs-level"]', app.element).filter(x => x.checked).map(x => x.value), [id]);
          t.equal(`the world on ${id}: its switches`, t.$$("input[data-sw]", app.element).filter(x => x.checked).map(x => x.dataset.sw).sort(), Object.entries(A.LEVELS.find(l => l.id === id).set).filter(e => e[1]).map(e => e[0]).sort()); await t.closeWindow(app); await t.sleep(150);
        }
      } },
      { claim: "first-sign-in#2", text: "AP off, then Movement off: the example at the right is that switch's, on its Off side, and plays; \"2 changed\" stands above the list", kind: "auto", timeout: 45000, async run(t) {
        const app = await openIt(t), S = await t.system("firstsignin"), el = app.element; await rolling(t, app);
        for (const [key, name, n] of [["autoAp", "AP", 1], ["autoMovement", "Movement", 2]]) {
          await flip(t, app, key); const ex = t.need(t.$(".fs-ex", el), "the example"), s = S.SWITCHES.flatMap(g => g.list).find(x => x.key === key), v = t.need(t.$("video", ex), "its loop");
          t.equal(`${name}: the example's name`, words(t.$(".fs-h3", ex)), name); t.equal(`${name}: it shows its Off side`, t.$$(".fs-tab.on", ex).map(words), ["Off"]); t.equal(`${name}: its words`, words(t.$(".fs-cap", ex)), s.off); t.check(`${name}: its film`, new RegExp(`/${s.scene}-off(-classic)?\\.webm$`).test(v.getAttribute("src")), v.getAttribute("src"));
          await plays(t, name, [v]);
          const row = t.box(t.$(`.fs-row[data-row="${key}"]`, el)), e = t.box(v), pane = t.box(t.$(".fs-pane", el)); t.check(`${name}: the example is at the right of the switch, both in view`, e.left >= row.right - 1 && e.top >= pane.top - 1 && e.bottom <= pane.bottom + 1 && row.bottom <= pane.bottom + 1, { row, example: e, pane });
          t.equal(`${name}: the count`, words(t.$(".fs-status .sw-mark b", el)), `${n} changed`); t.equal(`${name}: only the switched rows say changed`, t.$$(".fs-row .sw-mark", el).map(m => m.closest(".fs-row").dataset.row), ["autoAp", "autoMovement"].slice(0, n));
        }
        const st = t.$(".fs-status", el), rows = t.$$(".fs-row", el); t.check("the count is above the list", t.box(st).bottom <= t.box(rows[0]).top + 1, { count: t.box(st), first: t.box(rows[0]) }); if (t.box(st).bottom < t.box(t.$(".fs-pane", el)).top) t.note("with Movement in view, the count is scrolled away above it: he has to scroll up to see \"2 changed\""); st.scrollIntoView({ block: "start" }); await t.frames(2); t.readable("the count", t.$(".sw-mark b", st));
      } },
      { claim: "first-sign-in#3", text: "Classic picked: the whole interface turns Classic at once, before anything is saved", kind: "auto", timeout: 60000, async run(t) {
        await t.spawn(AVE, { col: 8, row: 9, name: "Aveline" }); await t.select("Aveline"); await t.until(t.hudEl, { what: "the HUD" }); await t.openChat();
        const parts = { "this window": `#${FIRST}`, "the HUD": "#twod12-hud", "the scene controls": "#scene-controls", "the sidebar": "#sidebar", "the players": "#players", "the hotbar": "#hotbar" }, all = () => Object.fromEntries(Object.entries(parts).map(([k, sel]) => [k, paint(t, sel)]));
        // first the page as it is with Classic saved, with the same window at the same step: what the pick has to give
        await t.look("classic"); let app = await openIt(t); await next(t, app); await t.sleep(600); const want = all(); await t.closeWindow(app); await t.look("modern");
        app = await openIt(t); await next(t, app); t.check("the Me step starts on the look, Modern picked", lookBox(t, app, "modern").checked); await t.sleep(400); const was = all();
        const root = document.documentElement, t0 = t.now(); await pickLook(t, app, "classic"); await t.until(() => root.classList.contains("look-classic"), { what: "the page turns Classic", fail: true, timeout: 1000 }); t.check("within half a second", t.now() - t0 < 500, `${Math.round(t.now() - t0)} ms`);
        t.equal("nothing is saved yet", await t.setting("look"), "modern"); await t.sleep(600); const now = all();
        for (const k of Object.keys(parts)) {
          if (!was[k]?.size || !want[k]?.size) { t.note(`${k} (${parts[k]}) isn't on this screen`); continue; }
          const both = [...want[k].keys()].filter(x => was[k].has(x) && now[k]?.has(x)), turn = both.filter(x => was[k].get(x) !== want[k].get(x)), off = both.filter(x => now[k].get(x) !== want[k].get(x));   // off: a piece that isn't as Classic paints it
          t.check(`${k}: Classic paints it otherwise than Modern`, turn.length > 0, `${turn.length} of ${both.length} pieces`); t.check(`${k} is painted as with Classic saved`, both.length >= want[k].size * 0.8 && off.length <= both.length * 0.05, () => `${off.length} of ${both.length} pieces aren't (of ${want[k].size}): ${off.slice(0, 3).join(", ")}`);
        }
        t.check("the round button is on Classic", lookBox(t, app, "classic").checked);
      } },
      { claim: "first-sign-in#3", text: "each of the 12 Play buttons sends sound to the speakers", kind: "auto", timeout: 120000, async run(t) {
        const R = await t.system("riffs"), app = await openIt(t), sound = await tap(t), warned = t.warnings().length; await next(t, app); const got = await pressPlays(t, app, sound), sets = Object.keys(R.SOUND_SETS);
        t.equal("the buttons", got.map(x => x.play), [...sets.map(s => `${s}/heroes`), ...sets.map(s => `${s}/enemies`), "hit", "chime"]);
        for (const x of got) t.check(`${x.play}: the button lights up and sound goes out`, x.lit && x.top > 0.0005 && x.ms < 12000, x); t.equal("no recorded sound was missing", t.warnings().slice(warned).filter(w => /can't be played/.test(w.text)).map(w => w.text), []);
      } },
      { claim: "first-sign-in#3", text: "his ear hears each Play button", kind: "look", timeout: 60000, question: "Os botões Play estão tocando sozinhos. Dá para ouvir som em todos?", async run(t) {
        const app = await openIt(t); await tap(t); await next(t, app); let on = true; t.onCleanup(() => { on = false; }); (async () => { while (on) { await pressPlays(t, app, null, () => on && first(t) === app); if (first(t) !== app) return; await t.sleep(1500); } })().catch(() => {});
      } },
      { claim: "first-sign-in#4", text: "Finish saves what was picked and closes it; at the next load it doesn't open; 2d12 Settings shows the same", kind: "auto", timeout: 60000, async run(t) {
        const { app } = await firstLoad(t); await flip(t, app, "autoAp"); await flip(t, app, "autoMovement"); await next(t, app); await pickLook(t, app, "classic"); await t.sleep(200); const go = t.need(t.$(".sw-foot .go", app.element), "the last button"); t.equal("the last button", words(go), "Finish"); await t.click(go);
        await t.until(() => !first(t), { what: "the window closed", fail: true, timeout: 8000 }); const S = {}; for (const k of ["autoAp", "autoMovement", "autoTurns", "look", "signedInTable", "signedInMe"]) S[k] = await t.setting(k); t.equal("what is saved", S, { autoAp: false, autoMovement: false, autoTurns: true, look: "classic", signedInTable: true, signedInMe: true });
        t.check("the page stays Classic", document.documentElement.classList.contains("look-classic")); await (await atReady(t))(); await t.sleep(2600); t.check("ready again: no window", !first(t));
        (await t.system("settingswin")).openSettingsWindow(); const W = await t.window("twod12-settings"), el = W.element, shows = async (tab, key) => {
          await t.click(t.need(t.$(`.sw-tab[data-tab="${tab}"]`, el), `the tab ${tab}`)); await t.sleep(150);
          for (const g of t.$$(".sw-grp", el).map(b => b.dataset.group)) { await t.click(t.need(t.$(`.sw-grp[data-group="${g}"]`, el), `the group ${g}`)); await t.sleep(120); const c = t.$(`.sw-pane [data-k="${key}"]`, el); if (c) return c.type === "checkbox" ? words(c.closest(".sw-tog")) : c.value; } return "not there"; };
        t.equal("2d12 Settings: AP", await shows("world", "autoAp"), "Off"); t.equal("2d12 Settings: Movement", await shows("world", "autoMovement"), "Off"); t.equal("2d12 Settings: Turn start and end, untouched", await shows("world", "autoTurns"), "On"); t.equal("2d12 Settings: the look", await shows("client", "look"), "classic");
      } },
      { claim: "first-sign-in#5", text: "with AP and Movement off an Action takes no AP, and a drag goes through an enemy's space and spends nothing", kind: "auto", timeout: 90000, fresh: true, async run(t) {
        await t.setting("autoAp", false); await t.setting("autoMovement", false); await t.setting("offerReactions", false); await t.openChat(); const a = await t.spawn(AVE, { col: 8, row: 9, name: "Aveline" }), o = await t.spawn(ORC, { col: 9, row: 9, name: "Orc" }); await t.combat(null, { order: ["Aveline", "Orc"] }); await t.turnOf("Aveline");
        const ap = t.ap("Aveline"), kept = () => ({ ap: t.ap("Aveline"), left: num(flag(a.combatant, "moveLeft")), rap: num(flag(a.combatant, "rap")) }), was = kept(); t.check("she has AP to spend", ap >= 2, ap); await t.select("Aveline"); await t.target("Orc"); const { msg } = await t.use("Aveline", "Smite", { tier: 1 });
        t.check("Smite was used", /Smite/.test(flag(msg, "cc")?.name ?? ""), flag(msg, "cc")?.name); await t.sleep(600); t.equal("Smite took nothing", kept(), was); await t.untarget();
        const log = t.hooks(["moveToken"], ([d, m]) => ({ id: d.id, way: [m?.origin, ...(m?.passed?.waypoints ?? []), m?.destination].filter(Boolean).map(p => [Math.round(p.x / 100), Math.round(p.y / 100)]) })), r = await t.drag("Aveline", [4, 0]);
        t.check("the token went four squares, over the orc's", r.moved && a.col === 12 && a.row === 9 && o.col === 9, { at: [a.col, a.row], orc: [o.col, o.row] }); t.check("its way is the straight one, through the orc's square", log.filter(x => x.args.id === a.id).length > 0 && log.filter(x => x.args.id === a.id).every(x => x.args.way.every(p => p[1] === 9)), log.map(x => x.args.way)); t.equal("the drag spent nothing", kept(), was);
      } }
    ]
  },

  "conditions-by-hand": {
    async setup(t) {
      await dress(); await t.setting("autoConditions", false); await t.setting("autoStates", false); await t.setting("offerReactions", false); await t.openChat();   // no Reaction holds the damage: it isn't what this test asks
      await t.spawn(AVE, { col: 8, row: 9, name: "Aveline" }); await t.spawn(ORC, { col: 9, row: 9, name: "Orc Warrior" }); await t.combat(null, { order: ["Aveline", "Orc Warrior"] }); await t.turnOf("Aveline");
      await t.who("Aveline").actor.setFlag(F, "mastery", { longsword: { name: "Longsword", value: 10 } }); await t.sleep(200);   // her card has 0, and Thwart Cut is locked (and not listed) before 10
    },
    parts: [
      { claim: "conditions-by-hand#1", text: "Thwart Cut hits and its damage lands: the orc has no Pressed, and under the card stands \"Orc Warrior: Pressed 2\"", kind: "auto", timeout: 60000, async run(t) {
        const orc = t.who("Orc Warrior"), at = t.now(); await t.select("Aveline"); await t.target("Orc Warrior"); const { msg } = await t.use("Aveline", "Thwart Cut", { tier: 2 }), dmg = await rollDamage(t, t.need(msg, "Thwart Cut's card")); t.check("the damage landed", hurt(orc) > 0, hurt(orc)); t.equal("no Pressed on the orc", fxOf(orc, "Pressed").length, 0);
        const w = await waits(t, at, x => /Pressed/.test(x.words), "a line under the card with Pressed"), body = t.need(w.el.querySelector(".message-content"), "the card"); t.equal("the line", w.words, "Orc Warrior: Pressed 2"); t.equal("one such line in the chat", waiting(t, at).length, 1);
        t.check("it is on the damage's own card or the roll's, not a message of its own", [dmg.id, msg.id].includes(w.msg.id), w.msg.content?.slice(0, 80)); const card = t.need(body.querySelector(".cc-card, .twod12.chat:not(.follow)"), "the card's body"); t.check("it stands under the card", t.box(w.line).top >= t.box(card).bottom - 2, { line: t.box(w.line), card: t.box(card) });
        plainToSee(t, "the line", w); Object.assign(t.shared, { line: w.msg.id, at });
      } },
      { claim: "conditions-by-hand#2", needs: "conditions-by-hand#1", text: "clicked twice, \"Pressed 2\" is given once, and the line shows a check", kind: "auto", async run(t) {
        const orc = t.who("Orc Warrior"), w = t.need(waiting(t, t.shared.at).find(x => /Pressed/.test(x.words)), "the line"); await twice(t, t.need(w.chips[0], "its chip")); await t.until(() => fxOf(orc, "Pressed").length, { what: "Pressed on the orc", fail: true });
        t.equal("Pressed, once", fxOf(orc, "Pressed").map(e => flag(e, "value")), [2]); t.equal("its origin is Aveline", fxOf(orc, "Pressed").map(e => fromUuidSync(e.origin)?.name ?? e.origin), ["Aveline"]);
        const now = await waits(t, t.shared.at, x => x.given === 1, "the line with its check"); t.check("nothing is left to click", !now.chips.length && /^Orc Warrior: Pressed 2/.test(now.words), now.words); const i = now.line.querySelector(CHECK); t.check("the check is seen", t.visible(i), () => t.box(i)); await t.sleep(300); t.equal("and still once", fxOf(orc, "Pressed").length, 1);
      } },
      { claim: "conditions-by-hand#3", text: "damage past the orc's Vigor, then past its whole Health Pool, as much Lethal as Nonlethal (which asks the GM while the switch is on): no Bloodied, no skull, no window", kind: "auto", timeout: 60000, async run(t) {
        const orc = t.who("Orc Warrior"), s = () => orc.actor.system, quiet = async label => {
          await t.sleep(2500); t.equal(`${label}: no state on it`, [...orc.actor.statuses].filter(x => ["bloodied", "strained", "dead", "dying", "shattered", "unconscious", "prone"].includes(x)), []); t.equal(`${label}: nothing is written on its token`, ribbon(t, orc).filter(x => /bloodied|strained|dead|dying|shattered|unconscious|down/i.test(x)), []); t.equal(`${label}: the HUD says none`, (await hudTag(t, orc)).says, "");
          t.check(`${label}: no skull, and its turns go on`, !orc.combatant.isDefeated && !t.tokenDraw(orc).some(d => /skull|dead/i.test(d.src) && d.visible), t.tokenDraw(orc).filter(d => d.src).map(d => d.src)); t.equal(`${label}: no window asks`, windows(t), []); };
        await t.damage(orc, { vigor: Math.max(1, s().bdt + 1 - hurt(orc)), from: "Aveline" }); t.check("its Vigor is gone", s().vigorLeft === 0 && s().hpLeft > 0, [s().vigorLeft, s().hpLeft]); await quiet("past its Vigor");
        const half = Math.max(num(s().lethal), Math.ceil((s().pool + 2) / 2)); if (half > num(s().lethal)) await t.damage(orc, { vigor: half - num(s().lethal), from: "Aveline" }); await t.damage(orc, { vigor: half, nonlethal: true, from: "Aveline" });
        t.check("its Health Pool is gone, with as much Lethal as Nonlethal damage", s().hpLeft <= 0 && num(s().lethal) === num(s().nonlethal), [s().hpLeft, s().lethal, s().nonlethal]); await quiet("past its Health Pool"); t.check("no line offers a Breaking Point", !t.messages().some(m => /Breaking Point/.test(m.content)));
        await t.damage(orc, { vigor: 2, from: "Aveline" }); t.check("2 more Lethal, for the parts after this one: it isn't a tie any more", num(s().lethal) > num(s().nonlethal), [s().lethal, s().nonlethal]);
      } },
      { claim: "conditions-by-hand#4", needs: "conditions-by-hand#3", text: "Bloodied set from the token's palette: the token, the sheet and the HUD say it", kind: "auto", timeout: 60000, async run(t) {
        const orc = t.who("Orc Warrior"), pal = await palette(t, orc); await t.click(t.need(pal.querySelector('[data-status-row="bloodied"]'), "Bloodied in the palette")); await t.until(() => orc.actor.statuses.has("bloodied"), { what: "Bloodied on the orc" }); await canvas.hud.token.close({ animate: false }); await t.sleep(700);
        t.equal("the token's ribbon", ribbon(t, orc).filter(x => /bloodied|dead|dying/i.test(x)), ["Bloodied"]); const tag = await hudTag(t, orc); t.equal("the HUD", tag.says, "Bloodied"); t.check("the HUD's word is on the screen", tag.el && t.visible(tag.el)); if (tag.el) t.readable("the HUD's word", tag.el);
        const el = await t.sheet(orc, { tab: "effects" }), seen = t.$$('[data-action="openEffect"]', el).filter(e => words(e) === "Bloodied" && t.visible(e)); t.check("the sheet, under Conditions, once", seen.length === 1, () => t.$$('[data-action="openEffect"]', el).map(words)); if (seen[0]) t.readable("the sheet's word", seen[0]); await t.closeWindow(orc.actor.sheet);
      } },
      { claim: "conditions-by-hand#5", needs: "conditions-by-hand#4", text: "the switch on again: the orc's sheet and HUD say it is Down, from the damage it has", kind: "auto", timeout: 60000, async run(t) {
        const orc = t.who("Orc Warrior"); await t.setting("autoStates", true); await t.sleep(1200); t.check("it counts as Down", orc.actor.system.atZero === true, orc.actor.system.atZero); const el = await t.sheet(orc), down = t.$(".ps-downbox", el); t.check("the sheet has its Down box, with the word Dead (more Lethal damage)", !!down && /dead/i.test(words(down)), () => words(down ?? el).slice(0, 200)); if (down) t.check("the box is seen", t.visible(down)); await t.closeWindow(orc.actor.sheet);
        const tag = await hudTag(t, orc); t.check("the HUD marks it as Down, not only hurt", !!tag.el?.classList.contains("down"), tag.says || "no word"); t.shared.hud = tag.says;
      } },
      { claim: "conditions-by-hand#5", after: "conditions-by-hand#5", text: "the HUD says the sheet's word: an NPC at 0 is Dead, never Dying", kind: "auto", async run(t) { t.equal("the HUD", (await hudTag(t, t.who("Orc Warrior"))).says, "Dead"); } },
      { claim: "conditions-by-hand#5", after: "conditions-by-hand#5", text: "the token's ribbon says it too, and its turns are over", kind: "auto", async run(t) {
        const orc = t.who("Orc Warrior"); t.equal("the token's ribbon", ribbon(t, orc).filter(x => /bloodied|dead|dying|shattered|down/i.test(x)).map(x => x.toLowerCase()), ["dead"]); t.check("it has the state Dead, and its place in the turns is a dead one's", orc.actor.statuses.has("dead") && !!orc.combatant.isDefeated, fxNames(orc));
      } }
    ]
  },

  "turns-by-hand": {
    async setup(t) {
      await dress(); for (const k of ["autoBoons", "autoTurns", "autoEscalation", "autoZones", "offerReactions"]) await t.setting(k, false); await t.openChat();
      await t.spawn(KAE, { col: 6, row: 13, name: "Kaela" }); await t.spawn(TOB, { col: 10, row: 9, name: "Tobin" }); await t.spawn(DUR2, { col: 14, row: 12, name: "Durgan" }); await t.spawn(ORC, { col: 11, row: 9, name: "Orc Warrior" });
      await t.combat(null, { order: ["Kaela", "Tobin", "Durgan", "Orc Warrior"], exact: true });
    },
    parts: [
      { claim: "turns-by-hand#1", text: "Kaela's turn ends with Lingering and Pressed 2 on her: both wait on her End of Turn card, and each click does its part and shows a check", kind: "auto", timeout: 60000, async run(t) {
        const k = t.who("Kaela"); await t.turnOf("Kaela"); await t.put(k, "Pressed", { value: 2, origin: "Orc Warrior", until: "endOfTurn" }); await t.put(k, "Lingering", { origin: "Orc Warrior", over: { bleed: { dmg: "4", pool: "B", sub: "" } } }); const at = t.now(), was = hurt(k); await t.endTurn();
        const w = await waits(t, at, x => /Lingering/.test(x.words), "a line on the End of Turn card"); t.check("it is on the End of Turn card", /End of/.test(words(w.el)) && /Kaela/.test(words(w.el)), words(w.el).slice(0, 160)); t.equal("one line, hers", waiting(t, at).map(x => x.words), ["Kaela: Lingering Pressed 2 ends"]); t.equal("two things to click", w.chips.map(words), ["Lingering", "Pressed 2 ends"]);
        t.check("nothing has happened yet", hurt(k) === was && fxOf(k, "Pressed").length === 1 && fxOf(k, "Lingering").length === 1, [hurt(k) - was, fxNames(k)]); plainToSee(t, "the line", w);
        await twice(t, w.chips[1]); await t.until(() => !fxOf(k, "Pressed").length, { what: "Pressed ends", fail: true }); const two = await waits(t, at, x => x.given === 1, "a check beside Pressed 2 ends"); t.check("Lingering still waits", two.chips.map(words).join() === "Lingering" && hurt(k) === was, two.words);
        await twice(t, two.chips[0]); await t.until(() => hurt(k) > was, { what: "the Lingering damage lands", fail: true, timeout: 9000 }); await t.sleep(700); t.equal("4 Vigor damage, once", hurt(k) - was, 4); const done = await waits(t, at, x => x.given === 2, "both checks"); t.check("nothing is left to click", !done.chips.length, done.words); t.check("the checks are seen", [...done.line.querySelectorAll(CHECK)].every(i => t.visible(i)));
      } },
      { claim: "turns-by-hand#2", text: "round 2 begins: one line asks, and a click raises everyone's Escalation by 1", kind: "auto", timeout: 90000, async run(t) {
        const pcs = ["Kaela", "Tobin", "Durgan"].map(t.who), esc = () => pcs.map(h => num(h.actor.system.escalation)), at = t.now(), was = esc(); for (let i = 0; i < 6 && t.fight.round < 2; i++) await t.endTurn(); t.equal("it is round 2", t.fight.round, 2);
        const w = await waits(t, at, x => /Escalation/.test(x.words), "the line that asks"); t.equal("the line", w.words, "Round 2: Escalation +1"); t.equal("one line", waiting(t, at).filter(x => /Escalation/.test(x.words)).length, 1); t.equal("nobody was raised", esc(), was); plainToSee(t, "the line", w); await twice(t, w.chips[0]);
        await t.until(() => esc().every((v, i) => v === was[i] + 1), { what: "everyone raised by 1", fail: true }); await t.sleep(500); t.equal("by 1, for the two clicks", esc(), was.map(v => v + 1)); t.check("the line has its check", waiting(t, at).some(x => /Escalation/.test(x.words) && x.given === 1));
      } },
      { claim: "turns-by-hand#3", text: "Hearthward is placed, Kaela walks in and out: one line names her, a click gives her the Effect, and it stays when she leaves", kind: "auto", timeout: 90000, async run(t) {
        const d = t.who("Durgan"), k = t.who("Kaela"), zones = () => [...t.scene.regions].filter(r => flag(r, "zone")), has = h => fxOf(h, "Hearthward").length; await t.turnOf("Durgan"); await t.health(d, { surge: 3 }); await t.setAP(d, 4); const at = t.now(); await t.use("Durgan", "Hearthward", { roll: true });
        let bar = null; await t.until(() => { const b = t.$(".twod12-areabar .lb-main"); if (b && b !== bar && !b.disabled && t.visible(b)) { bar = b; t.click(b).catch(() => {}); } return zones().length === 1; }, { what: "Hearthward on the map (the bar that places it is pressed whenever it shows, after the dice)", timeout: 20000, every: 100 }); await t.sleep(900);
        const hers = () => waiting(t, at).filter(x => /Kaela/.test(x.words)); t.equal("no line names her while she is outside", hers().length, 0); await t.move(k, { col: 14, row: 13 }); await waits(t, at, x => /Kaela/.test(x.words), "a line that names Kaela"); await t.sleep(700); t.equal("one line names her", hers().map(x => x.words.replace(/^Hearthward: /, "")), ["Kaela: Hearthward (Boon)"]);
        t.equal("she has nothing yet", has(k), 0); plainToSee(t, "the line", hers()[0]); await twice(t, hers()[0].chips[0]); await t.until(() => has(k) === 1, { what: "Kaela has the Effect", fail: true }); await t.move(k, { col: 6, row: 13 }); await t.sleep(1500); t.equal("she is out, and keeps it, once", has(k), 1); t.equal("no new line for her", hers().length, 1);
      } },
      { claim: "turns-by-hand#4", text: "an attack with an ally at the other side of the orc: Flanking stands in the roll window, not ticked", kind: "auto", timeout: 60000, async run(t) {
        await t.move("Durgan", { col: 12, row: 9 }); await t.turnOf("Tobin"); await t.select("Tobin"); await t.target("Orc Warrior"); const { window: w } = await t.use("Tobin", "Basic Attack", { wait: 6000 }), el = t.need(w, "the roll window").element, line = () => t.$$(".rd-line", el).find(l => /^Flanking/.test(words(l.querySelector(".rd-lname"))));
        for (const g of t.$$('.rd-gh[aria-expanded="false"]', el)) if (!line()) { await t.click(g); await t.sleep(120); } const l = await t.until(line, { what: "Flanking in the window", fail: true }), b = t.need(l.querySelector(".rd-ltog"), "its box"); t.check("it is there to tick, and not ticked", l.classList.contains("off") && l.classList.contains("live") && b.getAttribute("aria-pressed") === "false", l.className); t.check("it is seen", t.visible(l));
        t.equal("no other Boon or Bane is ticked", t.$$(".rd-line.on", el).filter(x => /[\u25b2\u25bc]|Boon|Bane/.test(words(x.querySelector(".rd-amt")))).map(x => words(x.querySelector(".rd-lname"))), []); await t.click(b); await t.sleep(150); t.check("a click ticks it", line()?.classList.contains("on"), line()?.className); await t.closeWindow(w);
      } }
    ]
  }
};
return __x; })(),
/* ======== recipes-h.mjs */ (() => { const __x = {};
// Group H's recipes: the bars of Vigor, Resolve and Grit, the Breaking Point, healing. How one is written: README.md, "Writing a recipe". What stays open: recipes-h.notes.md.
const DUR = "Durgan (level 1)", ORC = "Orc Warrior", LOOKS = ["modern", "classic"], THEMES = ["dark", "light"];
/** Only on the bench (smoke.mjs), never in Foundry: what these recipes need there and _bench.mjs hasn't got (_bench-h.mjs, not in dist). */
const dress = async () => { if (/the bench|a stand-in/.test(game.version)) await (await import("./_bench-h.mjs")).dress(); };
const soon = async (t, label, fn, detail = () => "", timeout = 3000) => { const ok = await t.until(fn, { soft: true, timeout }); return t.check(label, ok, ok ? "" : detail()); };
const r1 = v => Math.round(v * 10) / 10, rnd = b => (b ? Object.fromEntries(["left", "top", "right", "bottom"].map(k => [k, r1(b[k])])) : null);
/** What is left: "Vigor/Grit/Resolve". */
const left = who => { const s = who.actor.system; return `${s.vigorLeft}/${s.gritLeft}/${s.resolveLeft}`; };
const closeSidebar = async t => { ui.sidebar.toggleExpanded(false); await t.sleep(300); };
const words = (t, e) => t.text(e).replace(/\s+/g, " ").trim();
const urlOf = v => /url\("?([^")]+)"?\)/.exec(v ?? "")?.[1] ?? "";
/** Does a picture's file load? win: the window that asks for it. */
const loads = async (src, win = globalThis) => { const i = new (win?.Image ?? Image)(), ok = new Promise(r => { i.onload = () => r(true); i.onerror = () => r(false); }); i.src = src; return (await ok) && i.naturalWidth > 0; };
const ratioOf = (t, a, b) => { const x = t.luminance(a), y = t.luminance(b); return r1((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)); };
const zoom = async (t, who, scale) => { const c = who.center; canvas.pan({ x: c.x, y: c.y, scale }); await t.sleep(450); };

/* ---------------------------------------------------------------- a token's bars, read from the pixels of their picture */
const barsOn = who => who.token.bars;
/** The picture of the bars (healthbar.mjs puts it on Foundry's own bar), or null while it is made. */
const picOf = (t, who) => t.drawn(t.need(barsOn(who), `${who.name}'s bars (Token#bars)`), { deep: 3 }).find(d => d.kind === "Sprite" && !d.obj.destroyed && d.obj.twod12Of?.tex) ?? null;
/** A color's name, by its channels alone, not by the system's list of colors. */
function hue([r, g, b, a = 255]) {
  if (a < 128) return "";
  if (Math.max(r, g, b) < 75) return "dark";
  if (Math.min(r, g, b) > 185 && r - b < 60) return "pale";
  if (r > 1.6 * g && r > 1.6 * b) return "red";
  if (r > g && b > 1.35 * g && b > r) return "violet";
  if (b > 1.25 * g && b > 1.4 * r) return "blue";
  if (g > 1.25 * r && g > 1.25 * b) return g > 170 ? "bright green" : "green";
  return r > g && g > b && r - b > 80 ? "bronze" : "";
}
/** The runs of one line of the picture, from left to right: [{ is, from, to }], 0 to 1 of the painted width. The rims, the seams and what is thinner than 0.8% are left out. */
function runs(p, y, x0, x1) {
  const all = [], out = [], w = x1 - x0 + 1, put = (l, r) => { const e = l.at(-1); if (e?.is === r.is) e.to = r.to; else l.push({ ...r }); };
  for (let x = x0; x <= x1; x++) { const is = hue(p.at(x, y)); if (is) put(all, { is, from: x, to: x + 1 }); }
  for (const r of all) if (r.to - r.from > w * (r.is === "dark" ? 0.025 : 0.008)) put(out, r);
  return out.map(r => ({ is: r.is, from: (r.from - x0) / w, to: (r.to - x0) / w }));
}
/** top: Vigor and Resolve's line, low: Grit's; box: the painted part on the screen; rgb(fx, fy): the color at a place of it. */
function readBars(t, who) {
  const d = t.need(picOf(t, who), `the picture of ${who.name}'s bars`), p = t.pixels(d.obj), W = p.width, H = p.height, on = (x, y) => p.at(x, y)[3] > 128;
  let x0 = 0, x1 = W - 1, y0 = 0, y1 = H - 1;
  while (x0 < W && !on(x0, H >> 1)) x0++;
  while (x1 > x0 && !on(x1, H >> 1)) x1--;
  while (y0 < H && !on(W >> 1, y0)) y0++;
  while (y1 > y0 && !on(W >> 1, y1)) y1--;
  t.need(x1 - x0 > 20 && y1 - y0 > 6, `something painted in ${who.name}'s bars (${W} x ${H})`);
  const h = y1 - y0 + 1, w = x1 - x0 + 1, sx = d.box.width / W, sy = d.box.height / H, line = f => runs(p, Math.round(y0 + h * f), x0, x1);
  return { top: line(0.285), low: line(0.75), rgb: (fx, fy) => p.at(Math.round(x0 + fx * (w - 1)), Math.round(y0 + fy * (h - 1))), high: h * sy, tex: d.obj.texture,
    box: { left: d.box.left + x0 * sx, right: d.box.left + (x1 + 1) * sx, top: d.box.top + y0 * sy, bottom: d.box.top + (y1 + 1) * sy } };
}
/** The colors in their order; the pale line at a fill's end left out. */
const names = l => l.filter(r => r.is !== "pale").map(r => r.is).filter((x, i, a) => x !== a[i - 1]).join(", ");
/** The bars once their picture is another one than `was`. */
async function newBars(t, who, was = null) { await t.until(() => { const d = picOf(t, who); return d && d.obj.texture !== was; }, { what: `a new picture of ${who.name}'s bars`, timeout: 4000 }); await t.frames(3); return readBars(t, who); }
/** What the screen shows of the picture: a screen pixel is the mean of the picture's pixels under it (3 across at zoom 1, 6 at 0.5). at(fx, fy): the color round a place of it;
 *  line(fy, from, to): each screen pixel's color between two places of a line. */
function onScreen(b) {
  const w = b.box.right - b.box.left, h = b.high, mean = (cx, cy) => { const l = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) l.push(b.rgb(Math.min(1, Math.max(0, (cx + (i + 0.5) / 6) / w)), Math.min(1, Math.max(0, (cy + (j + 0.5) / 6) / h)))); return [0, 1, 2].map(k => l.reduce((a, c) => a + c[k], 0) / l.length); };
  return { at: (fx, fy) => mean(fx * w - 0.5, fy * h - 0.5), line: (fy, from, to) => Array.from({ length: Math.max(1, Math.ceil((to - from) * w)) }, (_, i) => mean(Math.floor(from * w) + i, fy * h - 0.5)) };
}
/** The last hit's pale part on a token's bars: [{ x, w }] (the rectangles of the Graphics that healthbar.mjs keeps for it). */
function paleOn(who) {
  const g = barsOn(who)?.children?.map(b => b.twod12Ghost).find(o => o && !o.destroyed), data = g?.geometry?.graphicsData;
  if (!g) return [];
  return Array.isArray(data) ? data.filter(x => x.shape?.width > 0).map(x => ({ x: x.shape.x, w: x.shape.width })) : (g.ops ?? []).filter(o => o.op === "drawRect").map(o => ({ x: o.args[0], w: o.args[2] }));
}

/* ---------------------------------------------------------------- the bars in the HUD, on a sheet, in the Turn order */
const barAt = (t, root, who) => (root ? t.$$("twod12-health", root).find(e => e.dataset.key === who.actor.uuid) ?? null : null);
const barIn = (t, root, who) => { const e = barAt(t, root, who); return e && t.$("svg", e) ? e : null; };   // drawn
const hudBar = (t, who) => t.until(() => barIn(t, t.$("#twod12-hud"), who), { what: `${who.name}'s bars in the HUD` });
const sheetBar = (t, who) => t.until(() => barIn(t, who.actor.sheet.element, who), { what: `the bars on ${who.name}'s sheet` });
/** The part of a word's box that its digits fill: a font's box is taller than a line 18 px high, and what is past the digits is empty. */
const digits = (t, e) => { const b = t.box(e), half = 0.4 * (parseFloat(t.css(e, "fontSize")) || 0), y = (b.top + b.bottom) / 2; return half * 2 < b.bottom - b.top ? { ...b, left: b.left, right: b.right, width: b.width, top: y - half, bottom: y + half, height: half * 2 } : b; };
const numbers = (t, el) => t.$$("text.hs-t", el).map(t.text);   // Vigor, Resolve, Grit: the order they are drawn in
/** The pictures of the symbols that show: { vigor: [...], resolve, grit }. */
function symbols(t, el) {
  const out = { vigor: [], resolve: [], grit: [] };
  for (const i of t.$$("image", el)) { const k = /health\/(vigor|resolve|grit)-/.exec(i.getAttribute("href") ?? "")?.[1]; if (k && t.css(i, "display") !== "none") out[k].push(i); }
  return out;
}
/** A symbol in two halves: its picture twice, each cut by a path of its own. */
const halved = (t, el, k) => { const l = symbols(t, el)[k]; return l.length === 2 && l.every(i => i.closest("[clip-path]")); };
const fillOf = (t, el) => t.rgba(t.css(el, "fill"));
/** All that is measured of one drawing with numbers. want: Vigor's, Resolve's and Grit's. */
async function measure(t, el, where, want) {
  for (const [k, l] of Object.entries(symbols(t, el))) for (const i of l) { const src = i.getAttribute("href"); t.check(`${where}: the picture of ${k} loads`, await loads(src), src); }
  // from here on nothing is awaited: every box is of the same moment, and of the drawing that is there now
  const all = t.box(el), txt = t.$$("text.hs-t", el), tracks = t.$$(".hs-track", el).map(e => t.box(e)), s = symbols(t, el);
  t.equal(`${where}: the three numbers and no names`, words(t, el).replace(/ /g, ""), want.join(""));
  t.need(tracks.length === 3 && txt.length === 3 && ["vigor", "resolve", "grit"].every(k => s[k].length === 1), `${where}: three bars, three numbers, three symbols`);
  const [v, r, g] = tracks, [heart, brain, anvil] = ["vigor", "resolve", "grit"].map(k => t.box(s[k][0])), level = (a, b) => Math.abs(a.y - b.y) < 1.5;
  t.check(`${where}: Vigor left of Resolve, both over Grit`, v.right <= r.left && Math.abs(v.top - r.top) < 1.5 && Math.max(v.bottom, r.bottom) <= g.top && g.left <= v.left + 1.5 && g.right >= r.right - 1.5, [v, r, g].map(rnd));
  t.check(`${where}: the heart and the anvil at the left, the brain at the right, each level with its bar`, heart.right <= v.left + 1 && anvil.right <= g.left + 1 && brain.left >= r.right - 1 && level(heart, v) && level(anvil, g) && level(brain, r), [heart, anvil, brain].map(rnd));
  txt.forEach((e, i) => { const b = t.box(e), k = tracks[i]; t.check(`${where}: ${t.text(e)} is whole inside its bar`, b.width > 0 && b.left >= k.left - 0.5 && b.right <= k.right + 0.5 && b.y > k.top && b.y < k.bottom, { number: rnd(b), bar: rnd(k) }); });
  t.check(`${where}: nothing passes its own place`, all.width > 0 && [v, r, g, heart, brain, anvil].every(b => b.left >= all.left - 1 && b.right <= all.right + 1 && b.top >= all.top - 1.5 && b.bottom <= all.bottom + 1.5), rnd(all));
  const ink = fillOf(t, txt[0]), rim = t.rgba(t.css(txt[0], "stroke")), low = Math.min(...[...t.$$(".hs-fill", el), ...t.$$(".hs-track", el)].map(e => ratioOf(t, ink, fillOf(t, e))));
  t.check(`${where}: one ink for the three, 4.5 or more on each bar's color, on a dark rim`, low >= 4.5 && ratioOf(t, ink, rim) >= 7 && txt.every(e => t.css(e, "fill") === t.css(txt[0], "fill")), { lowest: low, rim: ratioOf(t, ink, rim) });
  return { fills: t.$$(".hs-fill", el).map(e => t.css(e, "fill")).join(), skin: t.$$(".hs-skin", el).length, pic: s.vigor[0].getAttribute("href") };
}
/** The part of a bar that a click changes, and a place on it beside the number. */
const barHit = (t, el, pool) => t.need(t.$$(`.hs-hit[data-pool="${pool}"]`, el).find(e => !e.dataset.action), `the bar of ${pool} to click`);
const beside = (t, hit) => { const b = t.box(hit); return { x: b.left + b.width * (hit.dataset.pool === "body" ? 0.3 : 0.16), y: b.y }; };
/** Foundry's Token HUD of a creature, with the system's boxes in it. */
async function tokenHud(t, who) {
  const hud = t.need(canvas.hud?.token, "Foundry's Token HUD (canvas.hud.token)");
  await hud.bind(who.token); t.onCleanup(() => hud.close({ animate: false }));
  return t.until(() => hud.rendered && hud.element?.querySelector(".twod12-hpbox.v") && hud.element, { what: "the Token HUD's red box" });
}

/* ---------------------------------------------------------------- the discs */
/** The place, in the map's interface group, of the layer that holds this object. */
const layerOf = obj => { for (let o = obj; o; o = o.parent) { const i = canvas.interface.children.indexOf(o); if (i >= 0) return i; } return -1; };
/** The condition discs that show: over the map's layers (top) and among the tokens' pictures (low; a disc's picture is 96 wide, tokenhalo.mjs BADGE). */
async function discs(t) {
  const M = await t.system("mapmark"), live = c => c.visible && !c.destroyed, pics = new Set(canvas.tokens.placeables.map(k => k.mesh));
  return { top: canvas.interface.children.filter(c => c.twod12Tier === M.Z.DISCS && live(c)), low: canvas.primary.children.filter(c => !pics.has(c) && live(c) && c.texture?.width === 96) };
}
/** Does a disc lie on this creature's square? */
const lies = (disc, who) => { const { x, y } = disc.position, r = disc.width / 2, d = who.doc, dx = x - Math.max(d.x, Math.min(x, d.x + 100)), dy = y - Math.max(d.y, Math.min(y, d.y + 100)); return dx * dx + dy * dy < r * r * 0.96; };
/** Puts a token on a square: no movement of his turn. */
const put = async (t, who, col, row) => { await who.doc.update({ x: col * 100, y: row * 100 }, { twod12Move: "undo", animate: false }); await t.sleep(300); };
/** A token under the mouse counts as in use, so its discs go over everything (tokenhalo.mjs `inUse`): the pointer goes to an empty square; a real mouse left on the token is BROKE. */
async function notHovered(t, who) {
  if (who.token.hover) await t.mapMove(who.col, 2);
  await t.until(() => !who.token.hover, { what: `the mouse away from ${who.name} (move the mouse off the map and off the Turn order, then run this part again)`, timeout: 2000 });
}
async function besideTheOrc(t, how) {
  const dur = t.who("Durgan"); await t.release(); await notHovered(t, dur); await t.sleep(400); await notHovered(t, dur);
  const orc = t.who("Orc"), { top, low } = await discs(t), all = canvas.primary.children, at = all.indexOf(orc.token.mesh), mine = low.filter(d => lies(d, orc)), over = top.filter(d => lies(d, orc));
  t.need(at >= 0, "the orc's picture among the map's");
  t.check(`${how}: some of his discs lie on the orc's square`, mine.length + over.length > 0, { over: top.map(d => [d.position.x, d.position.y].map(r1)), among: low.length, orc: [orc.doc.x, orc.doc.y] });
  t.check(`${how}: none of them is drawn over the orc's picture`, !over.length && mine.every(d => all.indexOf(d) < at), { discs: mine.map(d => `place ${all.indexOf(d)}, sort ${d.sort}`), orc: `place ${at}, sort ${orc.token.mesh.sort}`, overTheMap: over.length });
}

/* ---------------------------------------------------------------- breaking-point */
/** The orc's attack takes Durgan's Vigor to 0. */
async function strike(t) { const dur = t.who("Durgan"); await t.hit("Orc", dur, dur.actor.system.bdt + 3); await t.until(() => dur.actor.system.vigorLeft === 0, { what: "his Vigor at 0", timeout: 6000 }); await t.sleep(700); }
const breakLines = (t, since) => t.messages(since).filter(m => /Breaking Point/.test(m.content));

__x.default = {
  "grit-bars": {
    async setup(t) {
      await dress(); await closeSidebar(t);
      const all = [[DUR, "Durgan", 9], ["Goblin Sneak", "Goblin", 12], [ORC, "Orc", 15], ["Ash Priest", "Priest", 18]];
      for (const [who, name, col] of all) await t.spawn(who, { col, row: 9, name });
      await t.combat(null, { order: ["Durgan", "Orc", "Goblin", "Priest"] });
    },
    parts: [
      { claim: "grit-bars#1", text: "on the token: red, bronze and blue over green, on its lower edge, no symbol and no number, in both looks and at three zooms", kind: "auto", timeout: 45000, async run(t) {
        const orc = t.who("Orc"), seen = {};
        await t.release();
        for (const look of LOOKS) {
          await t.look(look); await zoom(t, orc, 1);
          const b = seen[look] = await newBars(t, orc, seen.modern?.tex), box = t.tokenBox(orc);
          t.equal(`${look}: the upper line, from left to right`, names(b.top), "red, bronze, blue");
          t.equal(`${look}: the lower line`, names(b.low), "green");
          t.check(`${look}: the bars end on the token's lower edge and keep to its width`, Math.abs(b.box.bottom - box.bottom) <= 1.5 && b.box.left >= box.left - 3 && b.box.right <= box.right + 3, { bars: rnd(b.box), token: rnd(box) });
          t.check(`${look}: they take under a third of the picture`, b.high > 12 && b.high < box.height / 3, r1(b.high));
          t.equal(`${look}: no symbol and no number on them`, t.drawn(barsOn(orc), { deep: 4 }).filter(d => d.visible && (d.text || (d.kind === "Sprite" && !d.obj.twod12Of?.tex))).length, 0);
        }
        const apart = [0.2, 0.8].map(x => { const a = seen.modern.rgb(x, 0.285), b = seen.classic.rgb(x, 0.285); return Math.max(...[0, 1, 2].map(i => Math.abs(a[i] - b[i]))); });
        t.check("the bars change with the look", seen.modern.tex !== seen.classic.tex && Math.max(...apart) > 6, apart);
        for (const z of [0.5, 1, 2]) {
          await zoom(t, orc, z); const b = readBars(t, orc), off = b.box.bottom - t.tokenBox(orc).bottom;
          t.check(`zoom ${z}: still on the edge, Grit's bar at least 3.5 px high`, Math.abs(off) <= 1.5 * Math.max(1, z) && b.high * 0.36 >= 3.5, { high: r1(b.high), off: r1(off) });
        }
      } },
      { claim: "grit-bars#1", text: "in the HUD and on the sheet: numbers and no names, the heart and the anvil left, the brain right, whole and readable, in both looks and themes", kind: "auto", timeout: 60000, async run(t) {
        const dur = t.who("Durgan"), want = ["22/22", "12/12", "16/16"], got = {};
        await t.look("modern"); await t.theme("dark"); await t.select(dur); await t.sheet(dur);
        for (const look of LOOKS) for (const theme of THEMES) {
          await t.look(look); await t.theme(theme); await t.sleep(300);
          got[`${look} ${theme}`] = [await measure(t, await hudBar(t, dur), `HUD, ${look} ${theme}`, want), await measure(t, await sheetBar(t, dur), `sheet, ${look} ${theme}`, want)];
        }
        ["HUD", "sheet"].forEach((k, i) => { const m = got["modern dark"][i], c = got["classic dark"][i]; t.check(`${k}: the bars change with the look`, m.pic !== c.pic && m.fills !== c.fills && m.skin === 0 && c.skin === 3, [m, c]); });
      } },
      { claim: "grit-bars#1", text: "on the token, at zoom 0.5 and 1, in both looks: the pale line where a bar ends is 3 to 1 or more on the empty track; each color is lighter than the empty track", kind: "auto", timeout: 60000, async run(t) {
        const pri = t.who("Priest"), s = pri.actor.system, half = { vigor: Math.ceil(s.bdt / 2), resolve: Math.ceil(s.mdt / 2) }, said = {};
        await t.release(); t.onCleanup(() => t.health(pri, { vigor: 0, resolve: 0 }));
        for (const [state, hurt, want] of [["half of each gone", half, ["red", "blue", "green"]], ["Vigor and some Grit gone", { ...half, vigor: s.bdt + Math.ceil(s.grit / 3) }, ["blue", "bright green"]]]) {
          let was = picOf(t, pri)?.obj.texture; await t.health(pri, hurt);
          for (const look of LOOKS) {
            await t.look(look); was = (await newBars(t, pri, was)).tex;
            for (const z of [0.5, 1]) {
              await zoom(t, pri, z); const b = readBars(t, pri), seen = onScreen(b), rows = [["top", 0.285], ["low", 0.75]].flatMap(([k, y]) => b[k].map((x, i) => ({ ...x, y, next: b[k][i + 1] }))), empty = rows.filter(x => x.is === "dark"), w = `${state}, ${look}, zoom ${z}`;
              t.need(empty.length, `${w}: an empty track`); const track = seen.at((empty[0].from + empty[0].to) / 2, empty[0].y), fills = rows.filter(x => want.includes(x.is));
              t.equal(`${w}: the colors there`, fills.map(x => x.is), want);
              for (const f of fills) {
                const own = seen.at((f.from + f.to) / 2, f.y), on = ratioOf(t, own, track); (said[look] ??= {})[f.is] = Math.min(on, said[look]?.[f.is] ?? 99);
                t.check(`${w}: ${f.is} on the empty track, 2 or more`, on >= 2, { ratio: on, color: own.map(Math.round), track: track.map(Math.round) });
                if (f.next?.is !== "dark" && f.next?.is !== "pale") continue;   // full: it ends at the bar's own end
                const px = seen.line(f.y, f.to - 0.01, f.to + 0.03), line = px.reduce((a, c) => (t.luminance(c) > t.luminance(a) ? c : a));
                t.check(`${w}: the pale line where ${f.is} ends, 3 or more on the empty track`, ratioOf(t, line, track) >= 3, { onTrack: ratioOf(t, line, track), line: line.map(Math.round) });
              }
            }
          }
        }
        t.note(`the bars' colors on the empty track: ${LOOKS.map(k => `${k} ${Object.entries(said[k]).map(e => e.join(" ")).join(", ")}`).join("; ")}`);
      } },
      { claim: "grit-bars#2", text: "-10 in the red box of the Token HUD: the red part shrinks to the left with a pale trail; the Turn order and the HUD follow; nothing jumps", kind: "auto", timeout: 45000, async run(t) {
        const orc = t.who("Orc");
        await t.look("modern"); await t.theme("dark"); ui.sidebar.changeTab("combat", "primary"); ui.sidebar.toggleExpanded(true); await t.sleep(500); await t.select(orc); await zoom(t, orc, 1);
        const was = await newBars(t, orc), hud = () => barIn(t, t.$("#twod12-hud"), orc), row = () => barIn(t, t.$("#combat"), orc), line = () => row()?.closest(".ct-c");
        await hudBar(t, orc); await t.until(row, { what: "the orc's bars in the Combat tab" }); t.need(line(), "the orc's row in the Combat tab");
        const red = t.$(".twod12-hpbox.v", await tokenHud(t, orc)), c = t.rgba(t.css(red, "borderTopColor"));
        t.check("the box typed in is the red one, with its Vigor", c[0] > 1.4 * c[1] && c[0] > 1.4 * c[2] && red.value === "21", { color: c, value: red.value });
        const spot = q => barAt(t, t.$(q), orc), places = () => JSON.stringify([...[spot("#twod12-hud"), spot("#combat"), spot("#combat")?.closest(".ct-c")].map(e => (e ? rnd(t.box(e)) : null)), rnd(picOf(t, orc)?.box)]), pale = el => (el ? t.$$(".hs-ghost", el).map(g => ({ x: Number(g.getAttribute("x")), w: Number(g.getAttribute("width")) })) : []), before = places();
        const film = t.sample(() => ({ map: paleOn(orc), hud: pale(hud()), row: pale(row()), places: places() }), 3000);   // the server's answer to the write comes in it too
        await t.type(red, "-10", { enter: true });
        const frames = (await film).map(f => f.value).filter(Boolean), now = await newBars(t, orc, was.tex), r0 = was.top[0], r2 = now.top[0];
        t.equal("10 Vigor damage, Grit and Resolve whole", left(orc), "11/16/13");
        t.equal("on the token: the red part, its empty place, the bronze line, the blue", names(now.top), "red, dark, bronze, blue");
        t.check("the red part begins where it did and ends further left, at 11 of 21", Math.abs(r2.from - r0.from) < 0.02 && Math.abs((r2.to - r2.from) / (r0.to - r0.from) - 11 / 21) < 0.05, [r0, r2]);
        for (const [k, where] of [["map", "on the token"], ["hud", "in the HUD"], ["row", "in the Turn order"]]) {
          const l = frames.map(f => f[k][0]).filter(Boolean), w = l.map(g => g.w);
          if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) { t.check(`${where}: no trail, as the computer asks for less motion`, !l.length); continue; }
          t.check(`${where}: a pale trail on what was lost shrinks to the left and goes`, w.length >= 3 && w.every((x, i) => !i || x <= w[i - 1] + 0.05) && w.at(-1) < w[0] * 0.7 && l.every(g => Math.abs(g.x - l[0].x) < 0.05) && !frames.at(-1)[k].length, { frames: w.length, first: l[0], last: l.at(-1), left: frames.at(-1)[k].length });
        }
        await soon(t, "the HUD says 11 of 21", () => numbers(t, hud())[0] === "11/21", () => numbers(t, hud()));
        await soon(t, "the Turn order says 11 of 21, in its words and in its bars", () => /11\/21/.test(words(t, line())) && row().dataset.h.startsWith("11 21 16 16 13 13"), () => [words(t, line()), row()?.dataset.h]);
        const moved = [...new Set(frames.map(f => f.places))].filter(p => p !== before);
        t.check("nothing jumps: the HUD's bars, the row, its bars and the token's bars keep their place at each frame", !moved.length, { before, then: moved.slice(0, 2) });
        t.check("the token's bars, as painted, stand where they stood", ["left", "top", "right", "bottom"].every(k => Math.abs(was.box[k] - now.box[k]) < 1), { before: rnd(was.box), after: rnd(now.box) });
      } },
      { claim: "grit-bars#3", needs: "grit-bars#2", text: "15 more: the red side empty before a bronze line; in the HUD the bar cracks, the heart breaks, Grit turns brighter and goes down; the ribbon says Bloodied", kind: "auto", timeout: 45000, async run(t) {
        const orc = t.who("Orc");
        await t.look("modern"); await t.select(orc); await zoom(t, orc, 1);
        const was = readBars(t, orc), h0 = await hudBar(t, orc);
        t.check("before it: no crack in the HUD, the heart whole", !t.$(".hs-shard", h0) && !halved(t, h0, "vigor"));
        await t.type(t.$(".twod12-hpbox.v", await tokenHud(t, orc)), "-15", { enter: true }); await t.until(() => left(orc) === "0/12/13", { what: "Vigor 0, Grit 12", fail: true });
        const b = await newBars(t, orc, was.tex); await t.sleep(1000);
        t.equal("on the token: an empty place, the bronze line, the blue", names(b.top), "dark, bronze, blue");
        t.check("the red side is empty over all its length", b.top[0].is === "dark" && b.top[0].from < 0.03 && b.top.find(r => r.is === "bronze").from > 0.4, b.top);
        t.equal("on the token: Grit brighter, then what it lost", names(b.low), "bright green, dark");
        t.check("Grit's part is 12 of 16 long, its color at least twice as bright as before", Math.abs(b.low[0].to - 0.75) < 0.04 && t.luminance(b.rgb(0.3, 0.75)) > 2 * t.luminance(was.rgb(0.3, 0.75)), [b.low[0], was.rgb(0.3, 0.75), b.rgb(0.3, 0.75)]);
        const tag = t.tokenDraw(orc, { deep: 3 }).find(d => d.visible && d.text === "Bloodied")?.box, box = t.tokenBox(orc);
        t.check("the ribbon says Bloodied and stands over the bars, inside the token", tag && tag.bottom <= b.box.top + 2 && tag.top > box.top && tag.left >= box.left - 1 && tag.right <= box.right + 1, { ribbon: rnd(tag), bars: rnd(b.box) });
        const h = await hudBar(t, orc), cracks = t.$$(".hs-shard", h).map(e => t.box(e)), tracks = t.$$(".hs-track", h).map(e => t.box(e)), number = t.box(t.$$("text.hs-t", h)[0]);
        t.equal("the HUD's numbers", numbers(t, h), ["0/21", "13/13", "12/16"]);
        t.check("in the HUD the red bar alone is cracked, clear of its number", cracks.length === 1 && cracks[0].left >= tracks[0].left - 1 && cracks[0].right <= number.left + 1.5, { cracks: cracks.map(rnd), number: rnd(number) });
        t.check("the heart is in two halves; the brain and the anvil are whole", halved(t, h, "vigor") && !halved(t, h, "resolve") && !halved(t, h, "grit"));
        const up = t.$$(".hs-up", h), g = t.$(".hs-fill.f-g", h);
        t.check("in the HUD Grit has two bright edges, and is 12 of 16 long", up.length === 2 && t.luminance(fillOf(t, up[0])) > 2 * t.luminance(fillOf(t, g)) && Math.abs(t.box(g).width / tracks[2].width - 0.75) < 0.02, { edges: up.map(e => t.css(e, "fill")), grit: rnd(t.box(g)) });
      } },
      { claim: "grit-bars#4", needs: "grit-bars#3", text: "Shift + right-click on the red box of the orc's sheet: violet stripes grow over Grit's line from the right, on the token too; what is left still shows", kind: "auto", timeout: 45000, async run(t) {
        const orc = t.who("Orc"), dur = t.who("Durgan"), from = [];
        await t.look("modern"); await zoom(t, orc, 1); await t.sheet(orc);
        let b = readBars(t, orc); const s0 = await sheetBar(t, orc);
        t.check("before it: no stripes", !names(b.low).includes("violet") && !t.$(".hs-nl, .hs-nle, .hs-nlr", s0));
        for (let i = 1; i <= 3; i++) {
          const hit = barHit(t, await sheetBar(t, orc), "body");
          await t.rightClick(hit, { shift: true, ...beside(t, hit) }); await t.until(() => orc.actor.system.nonlethal === i, { what: `${i} Nonlethal damage`, fail: true });
          b = await newBars(t, orc, b.tex); const v = b.low.filter(r => r.is === "violet"); from.push(v.length ? [v[0].from, v.at(-1).to] : null);
        }
        t.check("on the token the violet begins at Grit's right end and reaches further left each time", from.every(f => f && f[1] > 0.93) && from[1][0] < from[0][0] - 0.03 && from[2][0] < from[1][0] - 0.03, from);
        t.check("what is left of Grit still stands at its left, 9 of 16", b.low[0].is === "bright green" && Math.abs(b.low[0].to - 9 / 16) < 0.04, b.low);
        await t.until(() => { const e = barIn(t, orc.actor.sheet.element, orc); return e && numbers(t, e)[2] === "9/16"; }, { soft: true, timeout: 5000 });   // the sheet is drawn after the token: three clicks in a row, three drawings
        const s = await sheetBar(t, orc), track = t.box(t.$$(".hs-track", s)[2]), lanes = t.$$("rect", s).filter(e => /^url/.test(e.getAttribute("fill") ?? "") && !e.classList.contains("hs-skin")).map(e => t.box(e));
        t.check("on the sheet the stripes lie on Grit's line, from its right end, 3 of 16 long", lanes.length && lanes.every(q => q.top >= track.top - 1 && q.bottom <= track.bottom + 1) && Math.abs(Math.max(...lanes.map(q => q.right)) - track.right) < 1 && Math.abs((track.right - Math.min(...lanes.map(q => q.left))) / track.width - 3 / 16) < 0.03, { stripes: lanes.map(rnd), grit: rnd(track) });
        t.equal("the sheet keeps Grit's number", numbers(t, s)[2], "9/16");
        // Nonlethal damage taken while he still had Vigor: the stripes (from 8 of 16) reach over the Grit he has left (10 of 16)
        const old = picOf(t, dur)?.obj.texture; await dur.actor.update({ "system.damage": { bodyLethal: 20, bodyNonlethal: 8, mindLethal: 0, mindNonlethal: 0 } });
        const d = await newBars(t, dur, old), kinds = d.low.filter(r => r.to > 0.52 && r.from < 0.61).map(r => r.is);
        t.check("where they lie over what is left of Grit, its green shows between them", kinds.includes("violet") && kinds.some(k => /green/.test(k)), d.low);
      } },
      { claim: "grit-bars#5", fresh: true, text: "three conditions on Durgan alone, selected: his discs are over the orange frame and the bars", kind: "auto", async run(t) {
        const dur = t.who("Durgan");
        await put(t, dur, 9, 6); for (const c of ["Hindered", "Vulnerable", "Slowed"]) await t.put(dur, c);
        await t.select(dur); await t.until(async () => (await discs(t)).top.length >= 3, { what: "his discs over the map's layers", fail: true });
        const { top, low } = await discs(t), all = canvas.interface.children, border = t.need(dur.token.border, "the selection's frame (Token#border)"), frame = layerOf(border), bars = layerOf(barsOn(dur));
        t.need(frame >= 0 && bars >= 0, "the layer of the frame and of the bars in canvas.interface");
        const f = border.getBounds(), sq = t.tokenBox(dur); t.check("he is selected and his frame is drawn round him", dur.token.controlled && border.visible === true && f.width >= sq.width * 0.9 && f.height >= sq.height * 0.9, { selected: dur.token.controlled, visible: border.visible, frame: [f.width, f.height].map(r1), token: rnd(sq) });
        t.check("each disc is drawn after the frame and the bars", top.every(d => all.indexOf(d) > Math.max(frame, bars)) && !low.length, { discs: top.map(d => all.indexOf(d)), frame, bars, amongThePictures: low.length });
      } },
      { claim: "grit-bars#5.beside", after: "grit-bars#5", text: "beside the orc, nothing selected, both with the same sort, as Foundry makes them: no disc covers the orc's picture", kind: "auto", async run(t) {
        const orc = t.who("Orc"), dur = t.who("Durgan"); for (const k of [dur, orc]) await k.doc.update({ sort: 0 });
        await put(t, dur, orc.col + 1, orc.row); t.need(dur.doc.sort === orc.doc.sort, "the two tokens with one sort"); await besideTheOrc(t, "the same sort");
      } },
      { claim: "grit-bars#5.last", after: "grit-bars#5.beside", text: "the same, with Durgan over the orc in Foundry's order, as when he is dropped after it", kind: "auto", async run(t) {
        await t.who("Durgan").doc.update({ sort: 9 }); await t.sleep(300); await besideTheOrc(t, "Durgan put last");
      } },
      { claim: "grit-bars#5.up", after: "grit-bars#5.last", text: "the same, with Durgan 5 squares up", kind: "auto", async run(t) {
        const dur = t.who("Durgan"); await dur.doc.update({ elevation: 5 }, { twod12Move: "undo", animate: false }); await t.until(() => dur.token.mesh?.elevation === 5, { what: "his picture 5 up (Token#mesh.elevation)" }); await besideTheOrc(t, "Durgan 5 up");
      } },
      { claim: "grit-bars#6", fresh: true, text: "Durgan's sheet in a window of its own: the same bars; a click heals 1, a right-click deals 1, a right-click on Grit does nothing", kind: "auto", async run(t) {
        const dur = t.who("Durgan"), app = dur.actor.sheet;
        await t.look("modern"); await dur.actor.update({ "system.damage.bodyLethal": 5 }); await t.sheet(dur); const said = numbers(t, await sheetBar(t, dur));
        t.need(typeof app.detachWindow === "function", "ApplicationV2#detachWindow");
        let win = null;   // the other window: it is closed whatever became of the sheet
        t.onCleanup(async () => { try { await app.attachWindow({}); } catch (e) { /* closed already */ } try { await app.close({ animate: false }); } finally { if (win && win !== window && !win.closed) win.close?.(); } });
        await app.detachWindow({}); const own = () => app.element?.ownerDocument && app.element.ownerDocument !== document;
        if (!await t.until(own, { what: "the sheet in a window of its own", timeout: 6000, soft: true })) t.skip("this Foundry opened no window of its own for a script"); const page = app.element.ownerDocument; win = page.defaultView; await t.sleep(500);
        const first = await sheetBar(t, dur), w = t.box(first), s = t.box(t.$("svg", first)), styles = first.ownerDocument.defaultView?.getComputedStyle?.bind(first.ownerDocument.defaultView) ?? getComputedStyle;
        t.equal("the same numbers", numbers(t, first), said);
        t.check("the bars are drawn over their whole width", w.width > 150 && Math.abs(s.width - w.width) < 2 && s.height > 40, { element: rnd(w), drawing: rnd(s) });
        const pics = Object.entries(symbols(t, first)).flatMap(([k, l]) => l.map(i => [k, i.getAttribute("href")])); t.equal("a symbol beside each bar", pics.map(p => p[0]), ["vigor", "resolve", "grit"]);
        for (const [k, src] of pics) t.check(`the picture of ${k} loads in that window`, await loads(src, win), src);
        t.equal("in their colors", t.$$(".hs-fill", first).map(e => hue(t.rgba(styles(e).fill).slice(0, 3))), ["red", "blue", "green"]);
        for (const [label, pool, press, want] of [["a click on the red bar heals 1", "body", t.click, "18/16/12"], ["a right-click on it deals 1", "body", t.rightClick, "17/16/12"], ["a right-click on Grit does nothing", "grit", t.rightClick, "17/16/12"]]) {
          const hit = barHit(t, await sheetBar(t, dur), pool); await press(hit, beside(t, hit)); await t.sleep(500); t.equal(label, left(dur), want);
        }
        await soon(t, "the bars in that window follow", () => numbers(t, barIn(t, app.element, dur))[0] === "17/22"); t.check("the sheet stayed in that window through the clicks", own() && app.element.ownerDocument === page);
      } },
      { claim: "grit-bars#1", text: "the bars read at a glance", kind: "look", question: "Olhe as barras de vida em três lugares: nos tokens, na HUD embaixo e na ficha do orc aberta. Dá para ler todas sem esforço?", async run(t) {
        const orc = t.who("Orc"), app = orc.actor.sheet;
        await t.look("modern"); await t.health("Durgan", { vigor: 9, resolve: 4 }); await t.health(orc, { vigor: 25 }); await t.health("Priest", { vigor: 3, resolve: 24 });
        await t.select(orc); await t.sheet(orc); app.setPosition?.({ left: Math.max(20, innerWidth - (app.position?.width || 560) - 60), top: 60 });
        const c = t.who("Goblin").center; canvas.pan({ x: c.x + 380, y: c.y + 60, scale: 1 }); await t.sleep(900);
        for (const n of ["Durgan", "Orc", "Priest"]) t.need(picOf(t, t.who(n)), `${n}'s bars`); await hudBar(t, orc); await sheetBar(t, orc);
      } }
    ]
  },

  "breaking-point": {
    async setup(t) { await dress(); await t.spawn(DUR, { col: 10, row: 9, name: "Durgan" }); await t.spawn(ORC, { col: 11, row: 9, name: "Orc" }); await t.combat(null, { order: ["Orc", "Durgan"] }); },
    parts: [
      { claim: "breaking-point#1", text: "an attack takes Durgan's Vigor to 0: one line offers Prone; clicked twice he is Prone, once; the heart on his sheet breaks", kind: "auto", timeout: 45000, async run(t) {
        const dur = t.who("Durgan"), since = t.now();
        await t.openChat(); await t.sheet(dur); t.check("before it: the heart is whole", !halved(t, await sheetBar(t, dur), "vigor")); await strike(t);
        await t.until(() => breakLines(t, since).length, { what: "the line about the Breaking Point", fail: true, timeout: 6000 }); await t.sleep(600);
        const l = breakLines(t, since), card = () => t.cardEl(l[0]), chips = () => t.$$('[data-twod12="byHand"]', card()), prone = () => [...dur.actor.effects].filter(e => e.statuses?.has("prone")).length;
        await t.until(card, { what: "that line in the chat" });
        t.equal("one line", l.length, 1); t.check("it says who, what, and that it is a Breaking Point", /Durgan is Bloodied for the first time: a Breaking Point/.test(words(t, card())), words(t, card()));
        t.equal("it offers Prone alone", chips().map(t.text), ["Prone"]); t.readable("the offer", chips()[0]);
        let given = 0; { const id = Hooks.on("createActiveEffect", e => { if (e.parent === dur.actor && e.statuses?.has?.("prone")) given++; }); t.onCleanup(() => Hooks.off("createActiveEffect", id)); }   // an update of it isn't a second giving
        const chip = chips()[0], two = [t.click(chip), t.click(chip, { force: true })]; await Promise.all(two);
        await t.until(prone, { what: "Prone", fail: true }); await t.sleep(900); t.equal("clicked twice: Prone, once, given a single time", [prone(), given], [1, 1]);
        await soon(t, "the line shows that it was given", () => !chips().length && t.$(".fa-check", card()), () => words(t, card()));
        await soon(t, "the heart on his sheet is in two halves, the brain whole", () => { const e = barIn(t, dur.actor.sheet.element, dur); return e && halved(t, e, "vigor") && !halved(t, e, "resolve"); });
      } },
      { claim: "breaking-point#2", needs: "breaking-point#1", text: "healed to full the heart stays broken; Vigor at 0 again gives no second line", kind: "auto", timeout: 45000, async run(t) {
        const dur = t.who("Durgan");
        await t.sheet(dur); await t.health(dur, { vigor: 0, resolve: 0 }); await t.sleep(600);
        const el = await sheetBar(t, dur); t.equal("his Vigor is full", numbers(t, el)[0], "22/22"); t.check("the heart is still in two halves, the bar has no crack", halved(t, el, "vigor") && !t.$(".hs-shard", el));
        const since = t.now(); await strike(t); await t.sleep(1500); t.check("he is Bloodied again", dur.actor.system.bloodied); t.equal("no second line", breakLines(t, since).length, 0);
      } },
      { claim: "breaking-point#3", needs: "breaking-point#2", text: "healed to full and the encounter over: the heart on the open sheet is whole again", kind: "auto", async run(t) {
        const dur = t.who("Durgan"), whole = () => { const e = barIn(t, dur.actor.sheet.element, dur); return e && symbols(t, e).vigor.length === 1 && !halved(t, e, "vigor"); };
        // nothing of his is left for the encounter's end to change (Prone, Surge and its log): else that change draws the sheet too, and this would never show that the end itself does
        for (const e of [...dur.actor.effects].filter(x => x.statuses?.size)) await e.delete(); await t.health(dur, { vigor: 0, resolve: 0, surge: 0 }); await dur.actor.unsetFlag("twod12", "surgeLog");
        await t.sheet(dur); await t.sleep(500); t.check("before it ends: still broken", halved(t, await sheetBar(t, dur), "vigor"));
        let wrote = 0; for (const h of ["updateActor", "deleteActiveEffect", "updateActiveEffect"]) { const id = Hooks.on(h, d => { if (d === dur.actor || d.parent === dur.actor) wrote++; }); t.onCleanup(() => Hooks.off(h, id)); }
        await t.fight.delete(); await soon(t, "the heart is whole again, with nobody touching the sheet", whole, () => "still in two halves", 4000);
        if (wrote) t.note("something of his was written as the encounter ended: that may have drawn the sheet, not the end itself (the headless test asks for that)");
      } }
    ]
  },

  "grit-heal": {
    async setup(t) { await dress(); await closeSidebar(t); await t.spawn("Aveline (level 1)", { col: 9, row: 9, name: "Aveline" }); await t.spawn(DUR, { col: 11, row: 9, name: "Durgan" }); },
    parts: [
      { claim: "grit-heal#1", text: "Aveline's Rally Points: a coin for each one left, an empty place for a spent one, all on one line, in both looks and themes", kind: "auto", timeout: 45000, async run(t) {
        const ave = t.who("Aveline"), seen = new Set(), pic = e => urlOf(t.css(e, "backgroundImage"));
        await ave.actor.update({ "system.rallyUsed": 2 }); await t.sheet(ave);
        for (const look of LOOKS) for (const theme of THEMES) {
          await t.look(look); await t.theme(theme);
          const w = `${look} ${theme}`, line = t.need(t.$(".ps2-l.rally", ave.actor.sheet.element), "the line of the Rally Points"), pips = t.$$(".ps2-rpips i", line), on = pips.filter(e => e.classList.contains("on")), max = ave.actor.system.rallyMax;
          t.equal(`${w}: a place for each point, the last two of them spent`, pips.map(e => (on.includes(e) ? 1 : 0)).join(""), "1".repeat(max - 2) + "00"); t.need(on.length && on.length < max, "coins left and spent ones");
          const coin = pic(on[0]), seat = pic(pips.at(-1)); seen.add(coin);
          t.check(`${w}: the coin's picture on each one left, the empty place's on a spent one`, on.every(e => /\/coin(-on|-2)?(-light)?\.svg/.test(pic(e))) && pips.slice(-2).every(e => /\/coin-(off|seat)(-light)?\.svg/.test(pic(e))), [coin, seat]);
          for (const src of [coin, seat]) t.check(`${w}: ${src.split("/").pop()} loads`, await loads(src), src);
          // the coins and the number stand in a span one line high that cuts what is past it (actor-sheets.css, `.ps2-l.rally > span:first-child`): what broke to a second line is hidden there
          const clip = t.need(line.firstElementChild, "the coins' part of the line"), other = t.need(clip.nextElementSibling, "the Wounds' part of the line"), cut = t.css(clip, "overflow"), boxes = pips.map(e => t.box(e)), num = t.need(t.$(".ps2-rpips", line).nextElementSibling, "the number after the coins"), n = digits(t, num), b = t.box(clip), o = t.box(other), whole = x => x.width > 0 && x.top >= b.top - 0.5 && x.bottom <= b.bottom + 0.5 && x.left >= b.left - 0.5 && x.right <= b.right + 0.5;
          t.check(`${w}: each coin and the number are whole in the part of the line that shows them`, cut === "hidden" && boxes.every(whole) && whole(n), { overflow: cut, part: rnd(b), first: rnd(boxes[0]), last: rnd(boxes.at(-1)), number: rnd(n) });
          t.check(`${w}: one line: the coins are level, the Wounds stand at their right`, boxes.every(x => Math.abs(x.top - boxes[0].top) < 1) && o.left >= b.right - 1 && o.top < b.bottom && o.bottom > b.top, { part: rnd(b), wounds: rnd(o) });
        }
        t.equal("another picture for each look and theme", seen.size, 4);
      } },
      { claim: "grit-heal#2", text: "a Rally Point with Durgan Bloodied, missing Grit and Resolve: Grit first, then Vigor and Resolve with Change the split; the coin about to be spent; the chat's shares", kind: "auto", timeout: 45000, async run(t) {
        const dur = t.who("Durgan");
        await t.openChat(); await t.look("modern"); await t.theme("dark"); await t.health(dur, { vigor: 26, resolve: 11 }); t.equal("Vigor, Grit, Resolve before", left(dur), "0/12/1");
        // as he does it: Steel Yourself's 1 AP button in the HUD, Use in its window, then the Rally button on its card (a click on a coin of the sheet only sets how many are left)
        const since = t.now(), dlg = t.need((await t.use(dur, "Steel Yourself", { ap: 1, wait: 6000 })).window, "Steel Yourself's window"); await t.click(await t.until(() => t.$("button.rd-go[data-act=roll]", dlg.element), { what: "its Use button" }));
        await t.click(await t.until(() => t.messages(since).map(m => t.$('[data-twod12-inline="Rally"]', t.cardEl(m))).find(Boolean), { what: "the Rally button on Steel Yourself's card", timeout: 6000 }));
        const w = (await t.window("twod12-healwin")).element, say = () => t.$$(".hw2-bar", w).map(e => words(t, e)), up = () => say().map(s => { const m = /(\d+) → (\d+)/.exec(s); return m ? m[2] - m[1] : NaN; }); await t.sleep(300);
        for (const look of LOOKS) {
          await t.look(look); const rows = t.$$(".hw2-bar", w).map(e => t.box(e)), pips = t.$$(".hw2-pips i", w), go = pips.filter(e => e.classList.contains("go")), src = go[0] ? urlOf(t.css(go[0], "backgroundImage")) : "", green = t.css(t.$(".hw2-bar.g .tr .l", w), "backgroundColor");
          t.check(`${look}: from top to bottom Grit, Vigor, Resolve`, say().map(s => /^[A-Z][a-z]+/.exec(s)?.[0]).join() === "Grit,Vigor,Resolve" && rows.every((b, i) => !i || b.top >= rows[i - 1].bottom - 1), [say(), rows.map(rnd)]);
          t.check(`${look}: Grit's bar is green`, /green/.test(hue(t.rgba(green).slice(0, 3))), green);
          t.check(`${look}: the last coin alone has the picture of one about to be spent (the bronze edge), and it loads`, go.length === 1 && pips.at(-1) === go[0] && /\/coin-go(-light)?\.svg/.test(src) && await loads(src), [pips.map(e => e.className), src]);
          for (const [q, what] of [[".hw2-bar.g .nm", "Grit"], [".hw2-bar.v .nm", "Vigor"], [".hw2-bar.r .nn", "Resolve's numbers"], [".hw2-lk", "Change the split"]]) t.readable(`${look}: ${what}`, t.need(t.$(q, w), q));
          t.equal(`${look}: no text cut`, t.cutText(w), []);
        }
        await t.look("modern"); const a = up();
        t.check("Grit is filled whole first, the rest goes to the other two", /12 → 16/.test(say()[0]) && a[0] === 4 && a[1] + a[2] === dur.actor.system.rallyHeal - 4, say());
        const link = t.need(t.$('button[data-hw="split"]', w), "the button of the split"); t.equal("the button under them", t.text(link), "Change the split"); await t.click(link); await t.click(await t.until(() => t.$('button[data-hw="step"][data-k="r"][data-d="-1"]', w), { what: "the split's steps" })); await t.sleep(200);
        const b = up(); t.equal("a step moves 1 from Resolve to Vigor", b, [4, a[1] + 1, a[2] - 1]);
        await t.click(t.$('button[data-hw="go"]', w)); await t.until(() => dur.actor.system.gritLeft === 16, { what: "the heal", fail: true }); await t.sleep(500); t.equal("he got what the window said", left(dur), `${b[1]}/16/${1 + b[2]}`);
        const m = t.need(t.messages(since).find(x => /healmsg/.test(x.content)), "the heal's line in the chat"), el = await t.until(() => t.cardEl(m), { what: "that line in the chat" });
        t.check("the chat says how much went to each", words(t, el).includes(`4 Grit, ${b[1]} Vigor, ${b[2]} Resolve`) && t.visible(el), words(t, el));
      } }
    ]
  }
};
return __x; })(),
/* ======== recipes-i.mjs */ (() => { const __x = {};
// Group I's recipes: Foundry's own interface in the system's look (styles/core.css, look-classic.css section 37, coreui.mjs). How one is written: README.md, "Writing a recipe".
// The ids and classes are the ones those files aim at. A part of Foundry's that isn't there under that name is BROKE with the name, never a pass.
// What a color may be is said once, in kind() and the tests under it. Behind what lets the map through stands a mid grey, or the worse of black and white for a word.
const AVE = "Aveline (level 1)", ON = ':is([aria-pressed="true"], .active, .view)', MAP = { under: "#808080" };
const onBench = () => /a stand-in/.test(game.version), dress = async () => { if (onBench()) await (await import("./_bench-i.mjs")).dress(); };
/** Where Foundry's part ends: the edge core.css has (its @scope). */
const OURS = '.twod12, .twod12-actor, .twod12-styled, .placeable-hud, [id^="twod12-"], [class*="twod12-"]:not(html, body, .application, .window-content, .chat-message, button, a, i)';
/** Is it the system's own, inside this part? The players' box is Foundry's though the HUD carries it (hud.mjs placePlayers), as core.css section 8 has it. */
const mine = (e, root) => { const o = e.closest(OURS), box = e.closest("#players"); return !!o && o !== root && root.contains(o) && !(box && o.contains(box)); };
const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
const all = (t, sel, root) => t.$$(sel, root).filter(e => t.visible(e) && !mine(e, root ?? document.documentElement));
/** Foundry's part by name: on the page and on the screen, else BROKE with its name and its selector. */
const part = (t, name, sel, root) => t.need(all(t, sel, root)[0], `Foundry's ${name} on the screen (${sel}${t.$(sel, root) ? "; it is on the page, but hidden" : ""})`);
/** The element that holds the words, or the icon. */
const word = (t, e) => [e, ...t.$$("*", e)].find(x => own(x) && t.visible(x)) ?? e;
const icon = e => e.querySelector("i, svg") ?? e;

/* ---------------------------------------------------------------- colors */
const COLOR = /rgba?\([^)]*\)|color\([^)]*\)|#[\da-f]{3,8}\b/gi;
const colorsIn = (t, s) => [...String(s ?? "").matchAll(COLOR)].map(m => t.rgba(m[0]));
/** A color as the page itself works it out: null when the value is no color (t.rgba would call it black). `host`: where it stands, for what a color takes from its place. */
const known = (t, v, host = document.body) => { const s = String(v ?? "").trim(); if (!s || !CSS.supports("color", s)) return null; const p = document.createElement("span"); p.style.color = s; host.append(p); const c = t.rgba(getComputedStyle(p).color); p.remove(); return c; };
const inWords = c => `rgba(${c.map((v, i) => (i < 3 ? Math.round(v) : v)).join(", ")})`;
const chroma = c => Math.max(...c.slice(0, 3)) - Math.min(...c.slice(0, 3));
const hue = c => { const [r, g, b] = c, hi = Math.max(r, g, b), d = chroma(c); if (!d) return 0; return ((hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360; };
const hex = c => `#${c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
const far = (a, b) => Math.hypot(...[0, 1, 2].map(i => a[i] - b[i]));
/**
 * What the texts call blue-black, purple, orange, grey. Every color of ours has red over green over blue, and at most 119 between its strongest and its weakest channel. Foundry's
 * own, read in the public notes: #0b0a13 (blue-black), #302831, #584a75, #5d142b (purple, wine), #ee9b3a, #c9593f (orange).
 * blue: blue at least 4 over red and not under green. purple: green at least 5 under both. orange: 125 or more between the channels, hue 0 to 45. grey: 3 or less between them, neither near black nor near white.
 */
function kind(c) {
  const [r, g, b] = c, ch = chroma(c), h = hue(c); if (b - r >= 4 && b >= g) return "blue"; if (r - g >= 5 && b - g >= 5) return "purple"; if (ch >= 125 && (h <= 45 || h >= 350)) return "orange";
  return ch <= 3 && Math.max(r, g, b) > 24 && Math.max(r, g, b) < 232 ? "grey" : "";
}
const warm = c => c[0] >= c[1] && c[1] >= c[2] && c[0] - c[2] >= 4;
/** Bronze: hue 33 to 47 and 55 or more between the channels (#7d5b1f, #7a5820 lit from above, #8a6826, #c9a45a). A panel has at most 42 in the dark. */
const bronze = c => hue(c) >= 33 && hue(c) <= 47 && chroma(c) >= 55;
/** What the eye finds behind the element's words: its fill and all that shows through it. */
const ground = (t, e, o = MAP) => t.rgba(t.contrast(e, o).background);
const filled = (t, e) => t.rgba(t.css(e, "backgroundColor"))[3] > 0.05 || t.css(e, "backgroundImage") !== "none";
const solidBronze = (t, e) => { const c = ground(t, e); return filled(t, e) && bronze(c) && t.luminance(c) < 0.25; };
const line = (t, e, s) => { const w = parseFloat(t.css(e, `border${s}Width`)) || 0, c = t.rgba(t.css(e, `border${s}Color`)); return { w: t.css(e, `border${s}Style`) === "none" || c[3] < 0.15 ? 0 : w, c }; };
/** The colors of Foundry's part that are of these kinds: its fills, gradients, lines, shadows, words and icons. A player's own color, a color given by hand and what is ours are left out. */
function odd(t, root, kinds = ["blue", "purple", "orange"]) {
  const out = new Set(), named = e => `${e.localName}${e.id ? `#${e.id}` : ""}${[...e.classList].filter(c => !/^(fa-|lt-)/.test(c)).slice(0, 3).map(c => `.${c}`).join("")}`;
  for (const e of [root, ...t.$$("*", root)]) {
    if ((e !== root && mine(e, root)) || e.closest(".scene-player, .player-active, .player-name, .player-status, .notification, svg, img, video, canvas") || /color|background/.test(e.getAttribute("style") ?? "") || !t.visible(e)) continue;
    const say = (what, c) => { if (c[3] >= 0.15 && kinds.includes(kind(c))) out.add(`${kind(c)} ${hex(c)} ${what} of ${named(e)}`); }, bg = t.css(e, "backgroundImage"), sh = t.css(e, "boxShadow");
    say("fill", t.rgba(t.css(e, "backgroundColor"))); for (const c of colorsIn(t, /gradient\(/.test(bg) ? bg : "")) say("gradient", c); for (const c of colorsIn(t, sh === "none" ? "" : sh)) say("shadow", c);
    for (const s of ["Top", "Right", "Bottom", "Left"]) { const l = line(t, e, s); if (l.w) say("line", l.c); }
    if (own(e) || /(^| )fa-/.test(e.className)) say("words", t.rgba(t.css(e, "color")));
  }
  return [...out].slice(0, 6);
}
/** The words on their worst ground: over a black map and over a white one. */
const reads = (t, label, e, min = 4.5) => { const x = word(t, e), a = t.contrast(x, { under: "#000" }), b = t.contrast(x, { under: "#fff" }); return t.readable(label, x, min, { under: a.ratio < b.ratio ? "#000" : "#fff" }); };
const dark = (t, label, e) => { const c = ground(t, e); return t.check(`${label}: warm and dark`, warm(c) && t.luminance(c) <= 0.06, hex(c)); };
const light = (t, label, e) => { const c = ground(t, e), x = word(t, e), i = t.rgba(t.contrast(x, MAP).color); return t.check(`${label}: a light panel with dark words`, t.luminance(c) >= 0.35 && t.luminance(i) <= 0.2 && !["blue", "purple", "grey"].includes(kind(c)), `${hex(i)} on ${hex(c)}`); };
const thin = (t, label, e) => { const w = ["Top", "Right", "Bottom", "Left"].map(s => parseFloat(t.css(e, `border${s}Width`)) || 0); return t.check(`${label}: a line of 2 px at most`, Math.max(...w) <= 2, w); };
/** Foundry's bars, which it draws half see-through while the mouse is elsewhere. */
const BARS = "#scene-controls, #scene-navigation, #players, #hotbar, #sidebar, #sidebar-tabs, #sidebar-content";
/** No color of the page on its way to another, and no bar faded: what is read is where the color ends, at the bars' full strength. Both are Foundry's again at the part's end. */
async function still(t) { const s = document.createElement("style"); s.textContent = `*, *::before, *::after { transition: none !important; }\n.faded-ui, :is(${BARS}), :has(:is(${BARS})), :is(${[CONTROL, TAB, SCENE, SLOT, "#players > *"]}):not(:disabled) { opacity: 1 !important; }`; document.head.append(s); t.onCleanup(() => s.remove()); await t.frames(2); }
/** Each step by itself: what this Foundry lacks in one doesn't cost the others. All that was missing is named at the end, as BROKE, beside the checks that were made. */
async function each(t, ...steps) { const lost = []; for (const f of steps) try { await f(); } catch (e) { if (e?.constructor?.name !== "Broke") throw e; lost.push(e.message.replace(/^not found: /, "")); } t.need(!lost.length, lost.join("; and ")); }

/* ---------------------------------------------------------------- Foundry's parts */
const CONTROL = "#scene-controls .ui-control", TAB = '#sidebar .ui-control[data-action="tab"]', SCENE = "#scene-navigation .scene", BOX = '#players > :is([id^="players-"]:not(button), :has(li))', SLOT = "#hotbar .slot", TOOLS = "#sidebar .editor-menu";
const off = q => `${q}:not(${ON}, :disabled)`;
/** Foundry's hotbar is hidden while the HUD holds the macros (hud.mjs placeHotbar): shown for this part, as with the setting off. A redraw of the HUD hides it again, so it is looked at once more after the frames. */
const hotbar = async t => { const c = document.body.classList, k = "twod12-hot-docked", was = c.contains(k); t.onCleanup(() => c.toggle(k, was)); for (let i = 0; i < 8; i++) { c.remove(k); await t.frames(2); if (!c.contains(k)) break; } return part(t, "hotbar slot", SLOT); };
/** The scene shown. The tests' scene is viewed, not active, and V14 may keep such a one in the part of the list that folds: unfolded to be read, folded again at the part's end. */
async function sceneOn(t) {
  const n = ui.nav, el = t.$("#scene-navigation"), open = () => n?.expanded ?? el?.classList.contains("expanded");
  if (typeof n?.toggleExpanded === "function" && !open()) { n.toggleExpanded(true); t.onCleanup(() => n.toggleExpanded(false)); await t.until(() => all(t, SCENE + ON)[0], { timeout: 2000, soft: true }); await t.frames(2); }
  return part(t, "scene shown", SCENE + ON);
}
/** A line as it is typed in the chat's box. */
async function say(t, words) {
  t.need(typeof ui.chat?.processMessage === "function", "Foundry's reading of a typed line (ui.chat.processMessage)"); const since = t.now(); await ui.chat.processMessage(words);
  const m = await t.until(() => t.messages(since).at(-1), { what: `the message of "${words}"` }); return t.until(() => { const e = t.cardEl(m); return e && t.visible(e) ? e : null; }, { what: `"${words}" drawn in the chat`, timeout: 8000 });
}
/** The kinds of plain message and one of the system's own, in the chat. Said once in a test and read again by its next parts: Dice So Nice throws each roll. dice: false, no roll. */
async function talk(t, { dice = true } = {}) {
  await t.openChat(); const S = await t.system("sysmsg"), ids = (t.shared.talk ??= {}), out = {}, drawn = m => { const e = t.cardEl(m); return e && t.visible(e) ? e : null; };
  const lines = { plain: () => say(t, "I hold the door. Nobody gets past me."), whisper: () => say(t, "/w gm Is the altar still glowing?"), ...(dice ? { roll: () => say(t, "/r 2d12") } : {}), card: () => ChatMessage.create({ content: S.sysLine("fa-shield-heart", "<b>Aveline</b> gains <b>Guard 5</b>.") }) };
  for (const [k, make] of Object.entries(lines)) { let m = game.messages.get(ids[k]); if (!m) { const since = t.now(); await make(); m = await t.until(() => t.messages(since).at(-1), { what: `the message: ${k}` }); ids[k] = m.id; } out[k] = await t.until(() => drawn(m), { what: `the message drawn in the chat: ${k}`, timeout: 8000 }); }
  out.card = await t.until(() => t.$(".twod12.chat", out.card), { what: "the system's line in the chat" }); if (dice) await t.until(() => { const e = t.$(".dice-total", out.roll); return e && t.visible(e); }, { what: "the roll's total (.dice-total)", timeout: 8000 }); await t.sleep(200); return out;
}
const PIECES = [["plain", "the name", ".message-header .message-sender"], ["plain", "the time", ".message-header :is(time, .message-timestamp)"], ["plain", "the line", ".message-content"], ["whisper", "a whisper's name", ".message-header .message-sender"], ["whisper", "a whisper's words", ".message-content"], ["roll", "the result", ".dice-total"], ["roll", "the formula", ".dice-formula"], ["whisper", "whom it is for", ".whisper-to"]];
const readChat = (t, at, talked) => each(t, ...PIECES.map(([k, what, q]) => () => reads(t, `${at}${what}`, part(t, `message part: ${what}`, q, talked[k]))));
const shut = app => app?.close?.({ animate: false }), shutIt = (t, el) => shut(t.windowOf(el.id));
/** A window of Foundry's, open and drawn, and closed at the part's end. */
async function open(t, app, sel, what) { await app.render({ force: true }); const el = await t.until(() => { const e = app.element; return e?.isConnected && t.$(sel, e) ? e : null; }, { what: `${what} (${sel})`, timeout: 8000 }); t.onCleanup(() => shut(app)); await t.sleep(400); return el; }
const settings = async t => { const app = t.need(game.settings?.sheet, "Foundry's Configure Settings (game.settings.sheet)"), el = await open(t, app, "nav.tabs [data-tab]", "Configure Settings' list"); const core = t.$('nav.tabs [data-tab="core"]', el); if (core && !core.classList.contains("active")) { await t.click(core); await t.sleep(200); } return el; };
const sceneConfig = t => open(t, t.need(t.scene.sheet, "Configure Scene (the scene's sheet)"), "nav.tabs [data-tab]", "Configure Scene's tabs");
const PAGE = "<p>Two rows of broken pews lead to an altar of black stone.</p><h2>What the altar does</h2><ul><li>The candles wake first.</li></ul><table><thead><tr><th>Bell</th></tr></thead><tbody><tr><td>The Chieftain</td></tr></tbody></table>";
async function journal(t) {
  const e = await JournalEntry.create({ name: "The Ruined Chapel (test)", pages: [{ name: "The nave", type: "text", text: { content: PAGE, format: 1 } }] }); t.need(e, "a journal entry");
  const el = await open(t, e.sheet, "p", "the journal's page"); await t.until(() => pageIn(t, el), { what: "the page's own words in the journal's window", timeout: 8000 }); return el;
}
/** The page's text: what holds the paragraph written above, whatever Foundry calls it. */
const pageIn = (t, el) => t.$$("p", el).find(e => /Two rows of broken pews/.test(e.textContent) && t.visible(e))?.parentElement ?? null;
/** The window's other half, the list of its pages (v0.1.89: it was still Foundry's blue-black), and a page's name in it, read. */
const pagesIn = (t, el) => { const side = part(t, "journal's list of pages (.journal-sidebar)", ".journal-sidebar", el), name = t.need(t.$$("*", side).find(e => t.visible(e) && own(e) && /The nave/.test(e.textContent)), "the page's name in the journal's list"); reads(t, "a page's name in the list", name);
  const said = new Set(); for (const e of t.$$("*", side)) { const w = t.text(e).slice(0, 30); if (e === name || !own(e) || !t.visible(e) || e.closest(":disabled") || said.has(w) || said.size > 7) continue; said.add(w); reads(t, `the list's "${w}"`, e); } return side; };
const JOURNAL = [["a paragraph", "p"], ["a heading", "h2"], ["a list", "li"], ["a table's head", "th"], ["a table's row", "td"]];
const readPage = (t, at, el) => { for (const [what, q] of JOURNAL) { const e = part(t, `journal page: ${what}`, q, pageIn(t, el)), c = t.contrast(e, MAP); reads(t, `${at}the journal, ${what}`, e); t.check(`${at}the journal, ${what}: no picture behind it`, !c.picture, t.css(e, "backgroundImage")); } };

/** Only the chosen tab or row is filled; the others have no fill, no line, no glow. The one under the mouse differs. */
async function tabs(t, name, el, horizontal = false) {
  const l = all(t, "nav.tabs [data-tab]", el); t.need(l.length > 1, `${name}: two tabs or more on the screen (nav.tabs [data-tab])`); const chosen = l.filter(e => e.classList.contains("active")), rest = l.filter(e => !chosen.includes(e));
  t.check(`${name}: the chosen tab is filled`, chosen.length >= 1 && chosen.every(e => filled(t, e)), chosen.map(e => `${t.text(e)} ${t.css(e, "backgroundColor")}`));
  t.equal(`${name}: no other tab has a fill, a line or a glow`, rest.filter(e => filled(t, e) || ["Top", "Right", "Bottom", "Left"].some(s => line(t, e, s).w) || t.css(e, "boxShadow") !== "none" || t.css(e, "textShadow") !== "none").map(e => `${t.text(e)}: ${t.css(e, "backgroundColor")}, ${t.css(e, "boxShadow")}`), []);
  for (const e of [chosen[0], ...rest.slice(0, 3)].filter(Boolean)) reads(t, `${name}, the tab ${t.text(e)}`, e);
  if (!horizontal && rest[0]) { const was = ground(t, rest[0]), ink = t.rgba(t.css(rest[0], "color")); await t.hover(rest[0]); const f = far(ground(t, rest[0]), was) + far(t.rgba(t.css(rest[0], "color")), ink); await t.unhover(rest[0]); t.check(`${name}: the tab under the mouse differs`, f >= 12, Math.round(f)); }
}
const saveOnly = (t, name, el) => {
  const save = part(t, `Save button in ${name}`, '.form-footer button[type="submit"]', el), l = all(t, "button, a.button", el).filter(b => !b.matches(".header-control, [data-tab], .ui-control") && !b.closest(".window-header"));
  t.equal(`${name}: only Save is filled with bronze`, l.filter(b => solidBronze(t, b)).map(b => t.text(b)), [t.text(save)]); reads(t, `${name}, Save`, save);
};
const FIELD = ':is(input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="image"], [type="file"], [type="hidden"]), select, textarea):not(:disabled, [readonly])';
/** On the tab that shows: V14 keeps the others on the page. */
const onTab = e => { for (let x = e.closest(".tab[data-tab]"); x; x = x.parentElement?.closest(".tab[data-tab]")) if (!x.classList.contains("active")) return false; return true; };
const shown = (t, sel, el) => all(t, sel, el).filter(onTab);
/**
 * What a tick box is drawn with, the most seen first: [contrast, by what]. inner: the marks in it (letters before or after it, or an empty one's lines and fill) on the box; outer: its own
 * edge and fill on what lies around it. A box that the browser draws by itself has none of them: null.
 */
function marks(t, e, inner = true, outer = true) {
  const out = [], on = (el, c, what, a = 1) => { if (c[3] * a >= 0.15) out.push([t.contrast(el, { ...MAP, color: inWords([c[0], c[1], c[2], c[3] * a]) }).ratio, `${what} ${hex(c)}`]); }, get = (p, k) => t.rgba(t.css(e, k, p));
  const drawn = ["::before", "::after"].filter(p => !["none", "normal", ""].includes(t.css(e, "content", p) ?? "") && t.css(e, "display", p) !== "none" && t.css(e, "visibility", p) !== "hidden");
  if (!drawn.length && !["none", "", undefined].includes(t.css(e, "appearance"))) return null;
  if (inner) for (const p of drawn) {
    const a = parseFloat(t.css(e, "opacity", p)), op = Number.isFinite(a) ? a : 1; if (!/^(""|'')$/.test(t.css(e, "content", p))) { on(e, get(p, "color"), `the letter ${p}`, op); continue; }
    on(e, get(p, "backgroundColor"), `the fill ${p}`, op); for (const s of ["Top", "Right", "Bottom", "Left"]) if (parseFloat(t.css(e, `border${s}Width`, p)) > 0 && t.css(e, `border${s}Style`, p) !== "none") on(e, get(p, `border${s}Color`), `the line ${p}`, op);
  }
  if (outer) { const l = ["Top", "Right", "Bottom", "Left"].map(s => line(t, e, s)).filter(x => x.w); for (const x of l) on(e.parentElement, x.c, "the edge"); on(e.parentElement, t.rgba(t.css(e, "backgroundColor")), "the fill"); }
  return out.sort((a, b) => b[0] - a[0]);
}
/** One tick box as it is: ticked, its tick is read on it; empty, whatever shows of the box. */
function tickBox(t, name, e) {
  const l = marks(t, e, true, !e.checked), what = e.checked ? "a tick" : "an empty tick box"; if (!l) { const c = e.checked ? known(t, t.css(e, "accentColor"), e.parentElement) : null; if (c) t.check(`${name}: a tick is seen, 3 to 1 or more`, t.contrast(e, { ...MAP, color: inWords(c) }).ratio >= 3, `its accent ${hex(c)}`); else t.note(`${name}: ${what}: the browser draws it by itself, not read`); return; }
  t.check(`${name}: ${what} is seen, 3 to 1 or more`, l[0]?.[0] >= 3, l.length ? l.slice(0, 3).map(x => x.join(" by ")).join(", ") : "nothing of it is drawn");
  // how V14 draws an empty one isn't known: a solid glyph would be a filled square, which its contrast can't tell
  if (!e.checked) t.note(`${name}: an empty tick box is drawn so: ${["::before", "::after"].map(p => { const c = t.css(e, "content", p) ?? "none", w = [...String(c).replace(/["']/g, "")].map(x => (x > "~" ? `U+${x.codePointAt(0).toString(16)}` : x)).join(""); return `${p} ${w}, weight ${t.css(e, "fontWeight", p)}`; }).join("; ")}`);
}
/** What a slider is painted with: Foundry's own variables where it has them (their names are a guess: none is asked for), else the accent. */
const slider = (t, e) => { const l = ["--range-fill-color", "--range-thumb-background-color", "--range-track-color"].map(k => [k, t.css(e, k)]).filter(x => x[1]); return l.length ? l : [["accent-color", t.css(e, "accentColor")]]; };
async function fields(t, name, el, seen) {
  for (const e of shown(t, FIELD, el).slice(0, 6)) { seen.fields++; reads(t, `${name}, the field ${e.name || e.type || e.localName}`, e); }
  for (const e of [...shown(t, ".form-group > label", el).slice(0, 6), ...shown(t, ".form-group .hint", el).slice(0, 4)]) if (t.text(e)) reads(t, `${name}, "${t.text(e).slice(0, 30)}"`, e);
  const boxes = shown(t, 'input[type="checkbox"]:not(:disabled)', el), kinds = [["ticked", true], ["empty", false]]; for (const [k, v] of kinds) { const e = boxes.find(x => x.checked === v); if (e && !seen[k]) { seen[k]++; tickBox(t, name, e); } }
  // none of one kind here: a box of the other is turned over for the reading, with no event, so the form hears nothing, and back
  for (const [k, v] of kinds) if (!seen[k] && boxes[0]) { const e = boxes[0], was = e.checked; try { e.checked = v; await t.frames(1); seen[k]++; tickBox(t, name, e); } finally { e.checked = was; } await t.frames(1); }
  for (const e of shown(t, 'input[type="range"]:not(:disabled)', el).slice(0, 1)) {
    seen.sliders++; for (const [k, v] of slider(t, e)) { const c = known(t, v, e.parentElement); if (!c) { t.note(`${name}: the slider's ${k} is no color the page can say (${String(v).slice(0, 60)}), not read`); continue; } if (c[3] < 0.15) continue;
      t.check(`${name}: the slider's ${k} is warm`, !["blue", "purple", "orange"].includes(kind(c)), `${v}, ${hex(c)}`); if (!/track/.test(k)) t.check(`${name}: the slider's ${k} is seen, 3 to 1 or more`, t.contrast(e, { ...MAP, color: inWords(c) }).ratio >= 3, `${v}, ${hex(c)}`); }
  }
}
/** Configure Scene keeps its sliders behind a tab: the first tab that shows one is opened. */
async function sliderTab(t, el, name, seen) { for (const b of all(t, "nav.tabs [data-tab]", el)) { if (seen.sliders) return; await t.click(b); await t.sleep(150); await fields(t, name, el, seen); } t.need(seen.sliders, `a slider (input[type="range"]) in ${name}`); }
const head = (t, el, name) => part(t, `window head of ${name}`, ".window-header", el);
const report = async t => { const I = (await t.system("coreui")).coreUiInfo(); t.note(`names this Foundry lacks: ${I.namesNotInThisFoundry.join(", ") || "none"}; parts not on the page: ${I.partsNotOnThePage.join(", ") || "none"}`); return I; };

/* ---------------------------------------------------------------- the system's own windows with core.css on and off */
const PROPS = ["color", "backgroundColor", "backgroundImage", "borderTopColor", "borderTopWidth", "borderRadius", "boxShadow", "fontFamily", "fontSize", "accentColor", "outlineColor", "opacity"];
const snap = (t, root) => [root, ...t.$$("*", root)].filter(e => !e.closest("svg")).map(e => { const c = getComputedStyle(e); return { e, v: PROPS.map(p => c[p]) }; });
/**
 * What differs between two readings of the same elements. Left out and counted: a word that had Foundry's own ink or font (one the window never set) and now takes ours,
 * and a line in its own word's color. No size is read: a word in another font is wider, and so are its parents, and its neighbours move. The gallery's shoot-core.mjs leaves out the same.
 */
function changed(t, root, a, b) {
  const C = PROPS.indexOf("color"), inks = ["--ui-ink", "--ui-gold", "--ui-mute", "--ui-faint", "--ui-rule-gold"].map(k => t.css(root, k)).filter(Boolean).map(v => hex(t.rgba(v))), out = []; let took = 0;
  t.equal("the same elements in both readings", b.map(x => x.e).length === a.length && b.every((x, i) => x.e === a[i].e), true);
  b.forEach((x, i) => PROPS.forEach((p, j) => {
    const was = a[i]?.v[j], now = x.v[j]; if (was === now || (/color/i.test(p) && t.rgba(was).join() === t.rgba(now).join())) return;
    const fine = (p === "fontFamily" && /^"?Source S/.test(now)) || (/color/i.test(p) && p !== "backgroundColor" && (inks.includes(hex(t.rgba(now))) || now === x.v[C])); if (fine) { took++; return; }
    out.push(`${x.e.localName}.${[...x.e.classList].slice(0, 3).join(".")} ${p}: ${String(was).slice(0, 40)} -> ${String(now).slice(0, 40)}`);
  })); return { out: [...new Set(out)].slice(0, 6), took };
}

/* ---------------------------------------------------------------- the menu, the sidebar */
async function menu(t) {
  ui.sidebar.changeTab("actors", "primary"); ui.sidebar.toggleExpanded(true); await t.sleep(400); const a = t.who("Aveline").world, row = await t.until(() => t.$(`#sidebar [data-entry-id="${a.id}"]`), { what: "Aveline in the list of actors (#sidebar [data-entry-id])" }); row.scrollIntoView?.({ block: "center" }); await t.frames(2);
  await t.rightClick(row); t.onCleanup(() => ui.context?.close?.({ animate: false })); const el = await t.until(() => { const m = t.$("#context-menu"); return m && t.visible(m) ? m : null; }, { what: "the menu on a right click (#context-menu)" }); await t.sleep(300);
  const l = [".context-item", "li"].map(q => all(t, q, el)).find(x => x.length > 1); t.need(l, "two entries or more in the menu (#context-menu .context-item)"); return { el, l };
}
/** Bronze lines at an element's left: its border, or its shadow. */
const seam = (t, e) => { const l = line(t, e, "Left"), s = t.css(e, "boxShadow"); return [...(l.w && bronze(l.c) ? [`a border ${hex(l.c)}`] : []), ...(s === "none" ? [] : colorsIn(t, s).filter(c => c[3] > 0.15 && bronze(c)).map(c => `a shadow ${hex(c)}`))]; };
const EDGE = ["#sidebar", "#sidebar-content"];

/* ---------------------------------------------------------------- everything on Light */
async function lightBars(t, look) {
  await still(t); await t.look(look); await t.theme("light"); const said = await talk(t);
  await each(t, ...["plain", "whisper", "roll"].map(k => () => light(t, `the ${k} message`, part(t, `${k} message's words`, ".message-content", said[k]))), () => readChat(t, "the chat, ", said),
    ...[["a scene control", off(CONTROL)], ["a tab of the sidebar", off(TAB)]].map(([name, q]) => () => { const e = part(t, name, q), c = ground(t, e); t.check(`${name}: a light panel`, t.luminance(c) >= 0.35, hex(c)); reads(t, `${name}, its icon`, icon(e), 3); }),
    ...[["a scene control that is on", CONTROL + ON], ["the sidebar's tab that is on", TAB + ON]].map(([name, q]) => () => { const e = part(t, name, q); t.check(`${name}: solid bronze`, solidBronze(t, e), hex(ground(t, e))); reads(t, `${name}, its icon`, icon(e), 3); }),
    () => light(t, "the players' box", part(t, "players' box", BOX)), () => light(t, "the writing tools", part(t, "writing tools (the menu over the message box)", TOOLS)),
    async () => { const slot = await hotbar(t), sc = ground(t, slot); t.check("a hotbar slot: a light panel", t.luminance(sc) >= 0.3, hex(sc)); reads(t, "a hotbar slot's number", part(t, "hotbar slot's number", ".key", slot)); },
    async () => { const scene = await sceneOn(t); reads(t, "the scene's name", scene); if (look === "modern") light(t, "the scene shown", scene); });
}
async function lightWindows(t, look) {
  await still(t); await t.look(look); await t.theme("light");
  const m = await menu(t); light(t, "the menu on a right click", m.l[0]); reads(t, "the menu's entry", m.l[0]); await ui.context?.close?.({ animate: false });
  const page = await journal(t); light(t, "the journal's page", part(t, "journal page: a paragraph", "p", pageIn(t, page))); readPage(t, "", page); { const c = ground(t, pagesIn(t, page)); t.check("the journal's list of pages: a light panel", t.luminance(c) >= 0.35 && !kind(c), hex(c)); } await shutIt(t, page);
  for (const [name, get] of [["Configure Settings", settings], ["Configure Scene", sceneConfig]]) { const el = await get(t), seen = { fields: 0, ticked: 0, empty: 0, sliders: 0 }; reads(t, `${name}, its title`, part(t, "window title", ".window-title", el)); light(t, `${name}, a label`, part(t, `label in ${name}`, ".form-group > label", el)); for (const e of shown(t, FIELD, el).slice(0, 3)) light(t, `${name}, a field`, e); await fields(t, name, el, seen); t.need(seen.fields, `a field in ${name}`); await tabs(t, name, el); saveOnly(t, name, el); await shutIt(t, el); }
}
/** What the switch gives back: these parts' paint, as one text each. */
const PAINT = ["color", "backgroundColor", "backgroundImage", "borderTopColor", "borderBottomColor", "borderRadius", "boxShadow"];
const paintOf = (t, els, props = [...PAINT, "fontFamily"]) => Object.fromEntries(Object.entries(els).map(([k, e]) => { const c = getComputedStyle(e); return [k, props.map(p => c[p]).join(" | ")]; }));

__x.default = {
  "core-ui-modern": {
    async setup(t) { await dress(); await t.spawn(AVE, { col: 8, row: 8, name: "Aveline" }); },
    parts: [
      { claim: "core-ui-modern#1", timeout: 45000, text: "the scene controls and the sidebar's tabs in Modern, dark: warm dark panels, thin lines, the one that is on in solid bronze with a light icon, told apart when faded", async run(t) {
        await still(t); await t.openChat(); const his = parseFloat(t.css(t.$("#interface") ?? document.documentElement, "--ui-fade-opacity")), fades = [...new Set([0.5, ...(his > 0 && his < 1 ? [his] : [])])]; t.note(`Foundry's fade: ${his || "not said"}; worked out at ${fades.join(" and ")}`); await report(t);
        await each(t, ...[["the scene controls", CONTROL, "#scene-controls"], ["the sidebar's tabs", TAB, null]].map(([name, q, bar]) => () => {
          const on = part(t, `${name}: one that is on`, q + ON), no = part(t, `${name}: one that is off`, off(q)), c = ground(t, on), d = ground(t, no), ink = t.rgba(t.css(icon(on), "color"));
          t.check(`${name}: the one that is on is solid bronze`, solidBronze(t, on), hex(c)); t.check(`${name}: its icon is light`, t.luminance(ink) >= 0.6, hex(ink)); reads(t, `${name}, on`, icon(on), 3);
          dark(t, `${name}, off`, no); t.check(`${name}: the one that is off isn't bronze`, !solidBronze(t, no), hex(d)); reads(t, `${name}, off`, icon(no), 3); for (const e of [on, no]) thin(t, name, e);
          for (const f of fades) t.check(`${name}: on and off are told apart at an opacity of ${f} (worked out from the two fills, not seen faded), 25 or more between them`, far(c, d) * f >= 25, Math.round(far(c, d) * f));
          t.equal(`${name}: nothing blue-black, purple or orange`, odd(t, bar ? t.$(bar) : on.closest("nav, menu") ?? on), []);
        }));
      } },
      { claim: "core-ui-modern#1", text: "the scenes in Modern, dark: warm and dark, the one shown with a bronze line and unlike the others", async run(t) {
        await still(t); const scene = await sceneOn(t), others = all(t, off(SCENE)), l = line(t, scene, "Bottom"); dark(t, "the scene shown", scene); reads(t, "the scene's name", scene); thin(t, "the scene shown", scene); t.check("the scene shown has a bronze line", l.w > 0 && bronze(l.c), `${l.w} px ${hex(l.c)}`);
        if (others[0]) { dark(t, "another scene", others[0]); reads(t, "another scene's name", others[0]); t.check("the scene shown differs from another", far(ground(t, scene), ground(t, others[0])) + far(l.c, line(t, others[0], "Bottom").c) >= 40, `${hex(ground(t, scene))}, ${hex(ground(t, others[0]))}`); } else t.note("only one scene is in the list: no other to compare");
        t.equal("the scenes: nothing blue-black, purple or orange", odd(t, t.$("#scene-navigation")), []);
      } },
      { claim: "core-ui-modern#1", text: "the players and Foundry's hotbar in Modern, dark: warm dark panels, thin lines, words that read well", async run(t) {
        await still(t); await each(t,
          () => { const box = part(t, "players' box", BOX); dark(t, "the players' box", box); thin(t, "the players' box", box); reads(t, "a player's name", part(t, "player in the box", "li", box)); t.equal("the players: nothing blue-black, purple or orange", odd(t, box), []); },
          async () => { const slot = await hotbar(t); dark(t, "a hotbar slot", slot); thin(t, "a hotbar slot", slot); reads(t, "a hotbar slot's number", part(t, "hotbar slot's number", ".key", slot)); t.equal("the hotbar: nothing blue-black, purple or orange", odd(t, t.$("#hotbar")), []); });
      } },
      { claim: "core-ui-modern#2", timeout: 45000, text: "the chat in Modern, dark: a line, a whisper and a roll are dark cards like the system's own, and read well", async run(t) {
        await still(t); const s = await talk(t), ref = ground(t, s.card);
        for (const k of ["plain", "whisper", "roll"]) { const e = s[k], c = t.contrast(e, MAP), g = t.rgba(c.background); dark(t, `the ${k} message`, e); t.check(`the ${k} message: no parchment, no picture behind`, !c.picture && t.css(e, "backgroundImage") === "none", t.css(e, "backgroundImage")); t.check(`the ${k} message: the ground of the system's own card, 20 apart at most`, far(g, ref) <= 20, `${hex(g)}, the system's ${hex(ref)}`); t.equal(`the ${k} message: nothing blue-black, purple or orange`, odd(t, e), []); }
        for (const [k, q, px] of [["plain", ".message-content", 12], ["roll", ".dice-total", 14]]) { const n = parseFloat(t.css(word(t, part(t, `the ${k} message's words`, q, s[k])), "fontSize")); t.check(`the ${k} message: letters of ${px} px or more`, n >= px, n); }
        await readChat(t, "", s);
      } },
      ...[["Configure Settings", settings], ["the journal", journal], ["Configure Scene", sceneConfig]].map(([name, get]) => ({ claim: "core-ui-modern#3", timeout: 45000, text: `${name} in Modern, dark: the head's bronze line, ${name === "the journal" ? "a page that reads well" : "fields, tick boxes, sliders and tabs that read well, only the chosen tab and Save filled"}`, async run(t) {
        await still(t); const el = await get(t), h = head(t, el, name), l = line(t, h, "Bottom"), seen = { fields: 0, ticked: 0, empty: 0, sliders: 0 };
        // the journal's head has no border (V14.368): there, and only there, the line is a shadow inside its foot
        const sh = name === "the journal" ? t.css(h, "boxShadow") : "none", foot = /inset/.test(sh) && /(^|\s)0(px)? -1px 0(px)?( 0(px)?)?(\s|$)/.test(sh.replace(/rgba?\([^)]*\)|#[\da-f]{3,8}/gi, " ")) && colorsIn(t, sh).some(c => c[3] > 0.5 && bronze(c));
        t.check(`${name}: the head has a bronze line`, (l.w > 0 && bronze(l.c)) || foot, `${l.w} px ${hex(l.c)}, shadow ${sh}`); dark(t, `${name}: the head`, h); reads(t, `${name}: the title`, part(t, "window title", ".window-title", el));
        if (name === "the journal") { readPage(t, "", el); dark(t, "the journal's page", part(t, "journal page: a paragraph", "p", pageIn(t, el))); dark(t, "the journal's list of pages", pagesIn(t, el)); }
        else { await fields(t, name, el, seen); await tabs(t, name, el); saveOnly(t, name, el); dark(t, `${name}: the window`, part(t, `label in ${name}`, ".form-group > label", el)); }
        t.equal(`${name}: nothing blue-black, purple or orange`, odd(t, el), []);
        if (name === "Configure Settings") for (const [k, what] of [["fields", "a field"], ["ticked", "a tick box that is on"]]) t.need(seen[k], `${what} in Configure Settings, Core`); if (name === "Configure Scene") await sliderTab(t, el, name, seen);
        if (name === "Configure Scene") for (const b of all(t, "nav.tabs [data-tab]", el).slice(0, 8)) { await t.click(b); await t.sleep(120); const o = odd(t, el); if (o.length) t.note(`${name}, the tab ${t.text(b)}: ${o.join("; ")}`); }   // said, not judged: what is left of Foundry's own colors on the other tabs
      } })),
      { claim: "core-ui-modern#4", timeout: 90000, text: "Aveline's sheet and 2d12 Settings are the same with Foundry's interface styled and not, in both looks: core.css changes nothing in them", async run(t) {
        await still(t); const T = await t.system("theme"), W = await t.system("settingswin"); t.onCleanup(() => T.applyCoreUi());
        for (const look of ["modern", "classic"]) {
          await t.look(look); const sheet = await t.sheet("Aveline"); await W.openSettingsWindow(); const win = (await t.window("twod12-settings")).element; await t.sleep(400);
          for (const [name, el] of [["Aveline's sheet", sheet], ["2d12 Settings", win]]) {
            T.applyCoreUi(true); await t.frames(2); const probe = part(t, "scene control", CONTROL), lit = t.css(probe, "backgroundColor") + t.css(probe, "backgroundImage") + t.css(probe, "borderTopColor"), b = snap(t, el); T.applyCoreUi(false); await t.frames(2);
            t.check(`${look}: the switch does change Foundry's own part`, t.css(probe, "backgroundColor") + t.css(probe, "backgroundImage") + t.css(probe, "borderTopColor") !== lit, lit); const a = snap(t, el); T.applyCoreUi(true); await t.frames(2);
            t.check(`${look}, ${name}: 40 elements or more were read`, a.length >= 40, a.length); const r = changed(t, el, a, b); t.equal(`${look}, ${name}: the same with it on and off`, r.out, []); if (r.took) t.note(`${look}, ${name}: ${r.took} words with no ink or font of their own take ours from Foundry's`);
          }
          await t.closeWindow("twod12-settings"); await t.closeWindow(t.who("Aveline").actor.sheet);
        }
      } },
      { claim: "core-ui-modern#look", kind: "look", timeout: 45000, text: "Modern, dark, at a glance: the bars, the chat and Configure Settings", question: "Olhe as barras, o chat e a janela de configurações do Foundry. Está tudo em tons quentes, sem nada azul, cinza ou laranja, e fácil de ler?",
        async run(t) { await t.look("modern"); await t.theme("dark"); await talk(t, { dice: false }); const el = await settings(t); t.windowOf(el.id)?.setPosition?.({ left: 480, top: 70 }); await t.sleep(300); t.check("the window is on the screen", t.visible(el)); } }
    ]
  },

  "core-ui-classic": {
    async setup(t) { await dress(); await t.spawn(AVE, { col: 8, row: 8, name: "Aveline" }); await t.look("classic"); },
    parts: [
      { claim: "core-ui-classic#1", timeout: 45000, text: "the bars in Classic, dark: bronze edges, dark leather-brown plates, the one that is on in lit bronze", async run(t) {
        await still(t); await t.look("classic"); await t.openChat();
        const bar = (name, q, words, root) => {
          const on = part(t, `${name}: one that is on`, q + ON), no = words ? all(t, off(q))[0] : part(t, `${name}: one that is off`, off(q)), what = e => (words ? e : icon(e)), min = words ? 4.5 : 3;
          t.check(`${name}: the one that is on is bronze`, solidBronze(t, on), hex(ground(t, on))); reads(t, `${name}, on`, what(on), min); t.check(`${name}: lit from above, as the sheet's buttons`, /gradient\(/.test(t.css(on, "backgroundImage")), t.css(on, "backgroundImage"));
          if (no) { const l = line(t, no, "Top"); dark(t, `${name}, off`, no); t.check(`${name}, off: a bronze edge`, l.w > 0 && bronze(l.c), `${l.w} px ${hex(l.c)}`); reads(t, `${name}, off`, what(no), min); } else t.note("only one scene is in the list");
          t.equal(`${name}: nothing blue-black, purple or orange`, odd(t, root ? t.$(root) : on.closest("nav, menu") ?? on), []);
        };
        await each(t, () => bar("the scene controls", CONTROL, 0, "#scene-controls"), () => bar("the sidebar's tabs", TAB, 0, null),
          async () => { const slot = await hotbar(t), l = line(t, slot, "Top"); dark(t, "a hotbar slot", slot); t.check("a hotbar slot: a bronze edge", l.w > 0 && bronze(l.c), `${l.w} px ${hex(l.c)}`); reads(t, "a hotbar slot's number", part(t, "hotbar slot's number", ".key", slot)); t.equal("the hotbar: nothing blue-black, purple or orange", odd(t, t.$("#hotbar")), []); },
          async () => { await sceneOn(t); bar("the scenes", SCENE, 1, "#scene-navigation"); });
      } },
      ...[["Configure Settings", settings], ["the journal", journal]].map(([name, get]) => ({ claim: "core-ui-classic#1", timeout: 45000, text: `${name} in Classic, dark: the sheet's leather and bronze rim, and ${name === "the journal" ? "a page that reads well" : "fields and tabs that read well"}`, async run(t) {
        await still(t); await t.look("classic"); const sheet = await t.sheet("Aveline"), leather = x => /url\([^)]*leather/.test(x), rim = e => t.css(e, "borderImageSource") || t.css(e, "borderImage"), ours = part(t, "sheet's head (the system's own)", ".window-header", sheet), el = await get(t), h = head(t, el, name);
        t.check("the sheet's own head is leather", leather(t.css(ours, "backgroundImage")), t.css(ours, "backgroundImage")); t.check(`${name}: the head is the sheet's leather`, leather(t.css(h, "backgroundImage")) && far(t.rgba(t.css(h, "backgroundColor")), t.rgba(t.css(ours, "backgroundColor"))) <= 6, `${t.css(h, "backgroundImage").slice(0, 90)} on ${t.css(h, "backgroundColor")}`);
        t.check(`${name}: the frame is the bronze rim`, /url\([^)]*rim/.test(rim(el)), rim(el)); reads(t, `${name}: the title`, part(t, "window title", ".window-title", el));
        if (name === "the journal") {
          readPage(t, "", el); dark(t, "the journal's page", part(t, "journal page: a paragraph", "p", pageIn(t, el))); const side = pagesIn(t, el), under = t.rgba(t.css(el, "backgroundColor")), ss = t.css(side, "boxShadow");
          t.check("the journal's list of pages: no picture behind it, a warm color that what lies under the window shows through", t.css(side, "backgroundImage") === "none" && warm(under) && under[3] >= 0.8 && under[3] < 0.98, `${t.css(side, "backgroundImage")} on ${t.css(el, "backgroundColor")}`); t.check("a bronze seam beside it", ss !== "none" && colorsIn(t, ss).some(bronze), ss);
        } else { await fields(t, name, el, { fields: 0, ticked: 0, empty: 0, sliders: 0 }); await tabs(t, name, el); saveOnly(t, name, el); }
        t.equal(`${name}: nothing blue-black, purple or orange`, odd(t, el), []);
      } })),
      { claim: "core-ui-classic#2", timeout: 45000, text: "the menu on a right click in Classic: the same paint, and the entry under the mouse stands out", async run(t) {
        await still(t); await t.look("classic"); const { el, l } = await menu(t); dark(t, "the menu", el); t.check("the menu has the windows' bronze rim", /url\([^)]*rim/.test(t.css(el, "borderImageSource") || t.css(el, "borderImage")), t.css(el, "borderImageSource") || t.css(el, "borderImage"));
        for (const e of l.slice(0, 3)) {
          const name = t.text(e), was = ground(t, e), ink = t.rgba(t.css(word(t, e), "color")); reads(t, `"${name}"`, e); await t.hover(e); const now = ground(t, e), lit = t.rgba(t.css(word(t, e), "color"));
          t.check(`"${name}" under the mouse: another fill, 15 apart or more`, far(now, was) >= 15, `${hex(was)}, then ${hex(now)}`); t.check(`"${name}" under the mouse: lighter words`, t.luminance(lit) > t.luminance(ink), `${hex(ink)}, then ${hex(lit)}`); reads(t, `"${name}" under the mouse`, e); dark(t, `"${name}" under the mouse`, e); await t.unhover(e); await t.sleep(50);
          t.check(`"${name}" once the mouse has left: as it was`, far(ground(t, e), was) < 2, hex(ground(t, e)));
        }
        t.equal("the menu: nothing grey, blue-black, purple or orange", odd(t, el, ["blue", "purple", "orange", "grey"]), []);
      } },
      { claim: "core-ui-classic#3", timeout: 45000, text: "Classic: the players' box over the HUD has a bronze edge, the writing tools are a leather strap, and nothing in them is grey or purple", async run(t) {
        await still(t); await t.look("classic"); await t.openChat(); const GREY = ["blue", "purple", "orange", "grey"]; let tools = null;
        await each(t, async () => {
          const box = part(t, "players' box", BOX), sh = t.css(box, "boxShadow"), rim = colorsIn(t, sh === "none" ? "" : sh).filter(c => c[3] > 0.5 && bronze(c)), l = line(t, box, "Top");
          const good = [t.check("the players' box has a bronze edge", rim.length > 0 || (l.w > 0 && bronze(l.c)), `shadow ${sh}; border ${l.w} px ${hex(l.c)}`), dark(t, "the players' box", box), t.equal("the players' box: nothing grey, blue-black, purple or orange", odd(t, box, GREY), [])];
          if (good.includes(false)) t.note(`coreUi() says: ${(await t.system("coreui")).coreUiInfo().players.join("; ")}`); const hud = t.$("#twod12-hud"); if (!hud?.contains(box)) t.note("the players' box isn't inside the HUD now"); reads(t, "a player's name", part(t, "player in the box", "li", box));
        }, () => {
          tools = part(t, "writing tools (the menu over the message box)", TOOLS); const c = ground(t, tools); t.check("the writing tools are a strap: brown, lit from above", warm(c) && chroma(c) >= 15 && t.luminance(c) <= 0.06 && /gradient\(/.test(t.css(tools, "backgroundImage")), `${hex(c)}, ${t.css(tools, "backgroundImage").slice(0, 80)}`);
          t.equal("the writing tools: nothing grey, blue-black, purple or orange", odd(t, tools, GREY), []);
        }, () => { if (!tools) return; const btns = all(t, "button", tools); t.need(btns.length, "a button in the writing tools (.editor-menu button)"); for (const b of btns.slice(0, 5)) reads(t, `the writing tool ${t.text(b) || "with an icon"}`, t.text(b) ? b : icon(b), t.text(b) ? 4.5 : 3); },
        () => { const host = part(t, "message box", "#chat-message"), hc = t.rgba(t.css(host, "backgroundColor")); t.check("no black strip under the tools", hc[3] < 0.5 || t.luminance(hc) >= 0.008, t.css(host, "backgroundColor")); });
      } },
      { claim: "core-ui-classic#4", text: "Classic: no bronze line at the screen's edge with the sidebar closed, nor beside the chat; one beside the list of actors", async run(t) {
        await still(t); await t.look("classic"); const lines = () => EDGE.flatMap(q => seam(t, t.need(t.$(q), `Foundry's sidebar (${q})`)).map(x => `${q}: ${x}`)), closed = () => !t.need(t.$("#sidebar-content"), "Foundry's sidebar (#sidebar-content)").classList.contains("expanded");
        ui.sidebar.changeTab("actors", "primary"); ui.sidebar.toggleExpanded(true); await t.until(() => !closed(), { what: 'the open sidebar (#sidebar-content with the class "expanded")' }); await t.sleep(300); const open1 = lines(); t.check("the Actors tab: a bronze line beside the list", open1.length > 0, `${t.css("#sidebar-content", "boxShadow")}; the element's classes: ${t.$("#sidebar-content").className}`);
        ui.sidebar.toggleExpanded(false); await t.until(closed, { what: 'the closed sidebar (#sidebar-content without the class "expanded")' }); await t.sleep(500); t.equal("the closed sidebar: no bronze line", lines(), []);
        ui.sidebar.toggleExpanded(true); await t.until(() => !closed(), { what: "the sidebar open again" }); await t.sleep(300); t.equal("the Actors tab opened again: the same line", lines(), open1);
        ui.sidebar.changeTab("chat", "primary"); await t.sleep(300); t.equal("the chat: no bronze line", lines(), []);
      } },
      { claim: "core-ui-classic#look", kind: "look", timeout: 45000, text: "Classic, dark, at a glance: the bars and a journal page beside Aveline's sheet", question: "Compare as barras do Foundry e a janela do diário com a ficha da Aveline, ao lado. Combinam? A lista de páginas do diário deve ser marrom escura e lisa, um pouco transparente, com um fio de bronze ao lado da página.",
        async run(t) { await t.look("classic"); await t.theme("dark"); await t.openChat(); const el = await journal(t); t.windowOf(el.id)?.setPosition?.({ left: 470, top: 70, width: 480, height: 560 }); await t.sheet("Aveline"); t.who("Aveline").actor.sheet.setPosition?.({ left: 960, top: 70 }); await t.sleep(400); t.check("both windows are on the screen", t.visible(el) && t.visible(t.who("Aveline").actor.sheet.element)); } }
    ]
  },

  "core-ui-switch": {
    async setup(t) { await dress(); await t.spawn(AVE, { col: 8, row: 8, name: "Aveline" }); },
    parts: [
      ...["Modern", "Classic"].flatMap(look => [
        { claim: "core-ui-switch#1", timeout: 60000, text: `both of Foundry's schemes on Light, in ${look}: the chat's messages, the bars and the writing tools are light panels with dark words`, async run(t) { await lightBars(t, look.toLowerCase()); } },
        { claim: "core-ui-switch#1", timeout: 60000, text: `both of Foundry's schemes on Light, in ${look}: the menu, a journal page, Configure Settings and Configure Scene are light panels with dark words`, async run(t) { await lightWindows(t, look.toLowerCase()); } }]),
      { claim: "core-ui-switch#2", timeout: 90000, text: "Style Foundry's interface off: Foundry's own look at once, the messages in parchment too; the 2d12 sheet and card keep theirs; on again, all returns", async run(t) {
        await still(t); await t.look("modern"); await t.theme("dark"); const s = await talk(t), win = await settings(t), sheet = await t.sheet("Aveline"); await sceneOn(t).catch(() => null); await t.sleep(300);
        // found anew at each reading (a window may be drawn again when a setting changes); what this Foundry doesn't have is named at the end
        const where = { "a scene control that is on": [CONTROL + ON], "a scene control": [off(CONTROL)], "the sidebar's tab that is on": [TAB + ON], "the scene shown": [SCENE + ON], "the players' box": [BOX], "a hotbar slot": [SLOT], "the writing tools": [TOOLS], "a message": [".message-content", s.plain, 1], "a whisper": [".message-content", s.whisper, 1], "a roll's total": [".dice-total", s.roll], "a window's head": [".window-header", win], "the Save button": ['.form-footer button[type="submit"]', win] };
        const found = () => Object.fromEntries(Object.entries(where).map(([k, [q, root, whole]]) => [k, all(t, q, root)[0] && (whole ? root : all(t, q, root)[0])]).filter(e => e[1])), read = async props => { await hotbar(t).catch(() => null); return paintOf(t, found(), props); }, both = async () => [await read(), await read(PAINT)];
        const [on, ink] = await both(), missing = Object.keys(where).filter(k => !on[k]), a = snap(t, sheet), c = snap(t, s.card), scheme = e => ["themed", "theme-dark", "theme-light"].filter(k => e.classList.contains(k)).join(" "), styled = scheme(s.plain), t0 = t.now();
        const done = t.setting("styleFoundry", false); await t.until(() => !document.documentElement.classList.contains("twod12-core"), { what: "the switch off on the page (html without twod12-core)" }); t.check("it is off within 3 seconds, with no reload", t.now() - t0 < 3000, Math.round(t.now() - t0)); await done; await t.frames(3);
        const no = await read(PAINT); t.equal("every part has other colors, corners or shadows than with it on (its letters aside)", Object.keys(ink).filter(k => !no[k] || no[k] === ink[k]).map(k => (no[k] ? k : `${k}: gone`)), []);
        const kept = (what, root, was) => t.equal(`${what} keeps its look`, changed(t, root, snap(t, root), was).out, []); kept("Aveline's sheet", sheet, a); kept("the system's card", s.card, c);
        const fresh = await say(t, "Drawn with the switch off."), g = t.contrast(fresh, MAP), w = t.rgba(t.css(word(t, part(t, "message's words", ".message-content", fresh)), "color"));
        t.check("Foundry's message is light: a light ground, or a picture that has dark words on it", t.luminance(t.rgba(g.background)) >= 0.35 || (g.picture && t.luminance(w) <= 0.2), `${g.background}${g.picture ? ", a picture" : ""}, words ${hex(w)}`);
        t.equal("a message drawn before has the scheme that Foundry gives one drawn now", scheme(s.plain), scheme(fresh)); t.equal("and its paint", paintOf(t, { m: s.plain }).m, paintOf(t, { m: fresh }).m); t.check("that scheme isn't the one it had styled", scheme(s.plain) !== styled, styled);
        await t.setting("styleFoundry", true); await t.frames(3); const back = await read(); t.equal("on again: every part as before", Object.keys(on).filter(k => back[k] !== on[k]).map(k => `${k}: ${on[k]} -> ${back[k]}`), []);
        t.need(!missing.length, `these parts of Foundry's on the screen: ${missing.map(k => `${k} (${where[k][0]})`).join(", ")}`);
      } },
      { claim: "core-ui-switch#look", kind: "look", timeout: 45000, text: "Light, in Classic, at a glance: the bars, the chat and Configure Settings", question: "Agora no claro. As barras, o chat e a janela de configurações do Foundry estão claros, com letras escuras fáceis de ler? (A faixa do título da janela é de couro escuro mesmo.)",
        async run(t) { await t.look("classic"); await t.theme("light"); await talk(t, { dice: false }); const el = await settings(t); t.windowOf(el.id)?.setPosition?.({ left: 480, top: 70 }); await t.sleep(300); t.check("the window is on the screen", t.visible(el)); } }
    ]
  }
};
return __x; })()
];
export const built = "88d627ecd9";
export const recipes = Object.assign({}, ...SETS.map(s => s.default));
export const runner = RUNNER;
export const passed = {"n926-look-classic":["#1","#flow","#1 look"],"n954-action-rows":["#1","#1.2","#flow","#3","#3.2","#3.3"],"n928-faint-labels":["#1","#2","#3","#3.2","#3.3"],"n1016-sheet-theme":["#1","#2"],"n986-weapon-look":["#1","#flow","#3","#4"],"fx10-editor":["#flow","#3"],"fx11-worn-clock":["#flow","#4"],"fx12-while-it-holds":["#flow","#4","#5"],"fx13-item-text":["#flow","#2","#3","#4"],"n916-typed-card":["#flow","#1","#4","#5","#3 player"],"n918-sent-button":["#flow","#1"],"n920-buttons-everywhere":["#1","#flow","#3"],"n979-npc-hands-magic":["#1","#1.2","#2","#flow"],"w949-sylwen-looks":["#1","#2"],"n1029-init-map":["#1","#2","#3","#4","#5","#6"],"n987-heckle-pick":["#1","#1.2","#2","#3","#3.2","#4"],"n990-order-glance":["#1","#1.2","#1.3","#2","#3","#4"],"n993-reaction-offer":["#1","#1.2","#2","#3","#4","#flow"],"n1031-fall-place":["#1","#2","#3","#4"],"n998-next-compact":["#1","#2","#2.2","#3","#3.2","#3.3","#4","#4.2","#5","#1 look"],"n956-token-size":["#1","#1.2","#2.2","#3","#3.2","#4","#1 look","#2"],"n941-order-tabs":["#1","#2","#3","#4","#5","#6"],"n1014-fight-2-signs":["#1","#2","#3"],"n1020-down-window":["#1","#1.2","#1.3","#2","#3"],"n1023-one-window-look":["#1","#1.2","#2"],"n963-combat-window":["#1","#1.2","#1 look","#2","#2.2","#3","#4"],"n1032-swap-empty":["#1","#2"],"n1001-drag":["#1","#2","#3","#4","#4.2"],"fx10-trail-light":["#1","#2","#3","#4","#1.2"],"n1015-ogre-line":["#1","#2"],"n953-ah-line-cone":["#1","#2","#flow","#4","#flow.2"],"n961-over-heads":["#1","#flow","#3"],"n964-cone":["#1","#2","#3","#flow"],"n969-wolf-back":["#1","#3","#2"],"n989-pew-drag":["#1","#2"],"n931-area-air":["#1","#2","#3"],"w949-paladin-looks":["#1","#2","#2 look"],"n877-battering-charge":["#1","#flow","#3","#flow.2"],"n864-squares":["#1","#flow","#flow.2","#flow.3"],"merge-ot-zone":["#1","#2"],"heat-shimmer-damage":["#flow","#2","#flow.2"],"n869-heat-haze-cover":["#1","#2","#flow"],"batch-b-motion-perf":["#flow","#1 look","#2","#3","#2 look"],"fx5-zone-light":["#1","#2"],"n945-overcast-tier":["#2","#flow"],"n1021-how-demoralize":["#1","#flow"],"n971-follow-through":["#flow"],"n974-woven-seal":["#1","#flow"],"n976-quick-study":["#flow"],"n977-assess":["#1.2","#flow","#1"],"n1026-stoke-pick":["#1"],"n1004-deafened-look":["#flow","#1","#1 look"],"fx10-own-fire":["#flow","#1"],"n936-fundamentals":["#2","#flow"],"w949-thaugrim-looks":["#1","#2","#2 player"],"n898-hex":["#1","#2","#4"],"n939-sustained":["#flow","#3 player"],"w949-tirza-looks":["#1","#flow","#2"],"w949-ragde-looks":["#2","#2.2","#1","#3","#2 player"],"stack-two-auras":["#1","#2","#1 look"],"n945-lingering":["#1","#flow"],"n880-warn-mark":["#1","#2","#1 look"],"n946-gates":["#2","#flow"],"n984-orc-charge":["#1","#2"],"ash-acolyte":["#1","#2","#3","#4","#4.2","#5","#6"],"ash-priest":["#flow","#2"],"n890-priest":["#1","#5","#3"],"ash-templar":["#flow"],"n892-templar":["#flow","#3","#5","#6"],"n948-half-line":["#flow"],"n902-howl":["#3"],"n934-classic-hit":["#1","#2","#3","#4","#5","#1 look","#4 look"],"n934-classic-tally":["#1","#2","#3","#1 look"],"w949-gm-looks":["#1","#2","#flow"],"last-gasp":["#1","#2","#3"],"n899-not-one-step":["#1","#2","#3","#4"],"n1030-init-player":["#1","#2","#1 player"],"n832-undo-shared":["#1","#3","#2","#1 player","#3 player","#2 player","#4 player"],"chain-save":["#1","#3","#4","#2 player"],"chain-save-crit":["#1","#2"],"chain-order":["#1","#3","#1 player"],"chain-begin":["#1","#2","#3","#1 player"],"chain-gm":["#flow"],"dsn-effects-wait":["#1","#2","#2.2","#3"],"fx10-players":["#1","#2","#1 player","#2 player"],"n935-guitar":["#1","#2","#3","#4","#1 look","#2 look","#4 player"],"n938-stoke-resolves":["#1"],"n1031-check-player":["#1","#2","#dsn","#1 player","#2 player"],"first-sign-in":["#1","#1.2","#1.3","#1.4","#2","#3","#3.2","#3 look","#4","#5"],"conditions-by-hand":["#1","#2","#3","#4","#5","#5.2","#5.3"],"turns-by-hand":["#1","#2","#3","#4"],"grit-bars":["#1","#1.2","#1.3","#2","#3","#5","#5.beside","#5.last","#5.up","#6","#1 look","#4"],"breaking-point":["#1","#2","#3"],"grit-heal":["#2","#1"],"core-ui-modern":["#1","#1.2","#1.3","#2","#4","#look look","#3","#3.3","#3.2"],"core-ui-classic":["#1","#2","#3","#4","#1.2","#1.3","#look look"],"core-ui-switch":["#1","#1.3","#2","#look look","#1.2","#1.4"]};
export const start = () => RUNNER.start({ recipes, built, passed });
export default start;
