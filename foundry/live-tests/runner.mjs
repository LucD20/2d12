// The live test runner: it runs inside Lucas's own Foundry (V14, the 2d12 system), in a scene of its own, and answers with one report to paste back.
// README.md says how it is run, how a recipe is written and what each helper of `t` does. build.mjs joins this file and the recipes into dist/.
// It imports nothing by itself: the system's modules are loaded at run time, by the address Foundry loaded them from (importer below).
// What Lucas reads (the panel) is in Brazilian Portuguese; the report and the code are in English.

export const SYS = "twod12", FLAG = "liveTest", KEY = "twod12-live-tests", TESTED = "0.1.30";
export const GRID = 100, COLS = 30, ROWS = 20;   // the scene of the tests: 30 x 20 squares of 100 px, the first one is (0, 0)
const LIMIT = 30000, REPORT_MAX = 20000;
/** Dice So Nice throws one roll after another, and the system waits for each: what a recipe must see comes that much later (his fifth report: 8 s weren't enough). */
const thrown = ms => { const d = globalThis.game?.dice3d; return d && (typeof d.isEnabled !== "function" || d.isEnabled()) ? ms : 0; };

/* ================================================================ small pieces */
export class Broke extends Error {}      // the script could not do the step
export class Skip extends Error {}       // the part doesn't apply here
export class Halt extends Error {}       // out of time, or stopped
export class End extends Error {}        // the part ends here, its checks already say why
const rest = ms => new Promise(r => setTimeout(r, ms));
const cut = (s, n) => { const x = String(s ?? "").replace(/\s+/g, " ").trim(); return x.length > n ? `${x.slice(0, n - 1)}\u2026` : x; };
const json = v => { try { return JSON.stringify(v, (k, x) => (x instanceof Set ? [...x] : x instanceof Map ? [...x] : typeof x === "function" ? undefined : x)); } catch (e) { return undefined; } };
/** A value as the report shows it. */
export const show = v => { try { return typeof v === "string" ? v : v === undefined ? "undefined" : cut(v?.documentName ? `${v.documentName} ${v.name ?? v.id}` : v?.nodeType === 1 ? `<${v.localName} class="${v.className}">` : v instanceof Error ? `${v.name}: ${v.message}` : json(v) ?? String(v), 300); } catch (e) { return "something that can't be shown"; } };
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
export function importer() {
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
export function store(name = "") {
  const key = `${KEY}.${game.world?.id ?? "world"}${name ? `.${name}` : ""}`;
  const read = () => { try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? {}; } catch (e) { return {}; } };
  return { key, read, write(o) { const x = { ...o, at: Date.now() }; localStorage.setItem(key, JSON.stringify(x)); return x; }, patch(o) { try { return this.write({ ...read(), ...o }); } catch (e) { return null; } }, clear() { localStorage.removeItem(key); } };
}
/**
 * One run at a time in this browser: two tabs of the same world share the copy of his settings, so a second run would take the first one's settings for his.
 * The tab that runs says so every 2 s, and answers another tab that asks (a hidden tab's timers sleep, its answers don't). A tab that was closed or
 * loaded again lets go of it at once; one that died is waited for 75 s, but by itself. A tab that slept and lost it notices, and touches nothing more.
 */
export class Lock {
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
export function takeSnapshot() {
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
export async function putBack(s, { settings = s?.settings, clock = true, sidebar = true, wrote = null, kept = [] } = {}) {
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
export function baseSettings(keys = []) {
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
export class Keeper {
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
export class Ear {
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
export class Leash {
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
export function rgba(c) {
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
export const luminance = c => { const [r, g, b] = c.slice(0, 3).map(v => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const ratio = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** What an element's own background images paint: { stops: [[color, ...] for each gradient, the top one first], picture: a url() among them }. A gradient that is only a
 *  thin line (a size of its own, not repeated, under half the element) is left out: no word stands on it. */
export function gradients(cs, box = null) {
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
export function facesFor(tierOf, tier, need = 6) {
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
export function helper(run, ses, part, leash, out) {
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
export function readRecipes(recipes, passed = null) {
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
export function plan(book, mode, { test = null, results = {} } = {}) {
  const bad = k => ["FAIL", "BROKE"].includes(results[k]?.status);
  const want = p => (mode === "looks" ? p.kind === "look" : mode === "player" ? p.kind === "player" : mode === "failed" ? bad(p.key) : mode === "one" ? p.test.id === test && p.kind !== "player" : p.kind !== "player") && (["one", "every", "failed"].includes(mode) || !book.before?.has(p.key));
  return PHASES.flatMap(phase => book.tests.map(T => ({ phase, test: T.id, keys: T.parts.filter(p => p.kind === phase && want(p)).map(p => p.key) })).filter(j => j.keys.length));
}

/* ================================================================ may it start */
/** { refuse, warn }: what keeps it from starting, and what he should know. In Portuguese: the panel shows it. */
export function mayStart(mode, keeper = null) {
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
export class Runner {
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
export function guess(f, base = 0) {
  const s = typeof f === "function" ? String(f) : ""; let ms = base; if (!s) return ms;
  for (const m of s.matchAll(/\bsleep\((\d+)\)/g)) ms += Number(m[1]);
  for (const m of s.matchAll(/\bsample\([^;]*?,\s*(\d{3,5})\)/g)) ms += Number(m[1]);
  let known = 0; for (const m of s.matchAll(/\bt\.(\w+)\(/g)) if (COST[m[1]]) { ms += COST[m[1]]; known++; }
  return ms + Math.max(0, (s.match(/\bawait\b/g)?.length ?? 0) - known) * STEP;
}
const STEP = 260, STAGE = 3200;   // an awaited call of a recipe's own; clearing up after a test and beginning the next one
/** What a plan takes: { ms (as read from the code, or as it took here the last time), worst (every part runs out of time) }. */
export function howLong(book, jobs, results = {}) {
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
export class Panel {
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
export async function start({ recipes, built = "", passed = null }) {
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
