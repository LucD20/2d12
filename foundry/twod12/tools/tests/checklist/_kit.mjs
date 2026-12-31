// The checklist tests' kit: a small headless stand-in for a Foundry world, so a test of foundry/to-test.md can run the system's real modules
// on the real compendium documents (packs/_source, written by tools/build-packs.mjs) without Foundry.
//   import { kit } from "./_kit.mjs";  const K = await kit();
// What it is NOT: Foundry. It has no canvas drawing, no windows, no sockets, no dice animation. A test that passes here says the data and the
// logic agree with the checklist's Expect; what only a screen can show is printed as an EYES line and stays Lucas's.
// The lines a test prints:  "ok   label" / "FAIL label {evidence}" (check), "EYES text" (still Lucas's), and at the end one of
//   "VERDICT auto-pass | auto-fail | partial-pass | partial-fail | manual" (done), with "+stale" when a STALE line said the Expect is older
//   than the cards. run.mjs reads them.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));   // foundry/twod12
export const ROOTURL = new URL("../../../", import.meta.url).href;
export const REPO = path.resolve(ROOT, "../..");
export const src = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");   // a file of foundry/twod12 as text
const F = "twod12";

// ---------- the test's lines ----------
let fails = 0, oks = 0, eyes = 0;
export function check(label, ok, extra) {
  if (ok) oks++; else fails++;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${safe(extra)}` : ""}`);
  return !!ok;
}
const safe = x => { try { return JSON.stringify(x, (k, v) => (v instanceof Set ? [...v] : v))?.slice(0, 600); } catch (e) { return String(x).slice(0, 600); } };
/** A part of the Expect only a screen (or a live table) can show. */
export function needsEyes(text) { eyes++; console.log(`EYES ${text}`); }
export const note = text => console.log(`NOTE ${text}`);
/** A sentence of the Expect that the cards no longer do, because a later version changed them on purpose (the checklist's text is older than the
 *  card): not a bug, the test is to be rewritten in to-test.md. Name the version that changed it. */
let staleN = 0;
export function stale(text) { staleN++; console.log(`STALE ${text}`); }
/** The last line. With no check at all the test is "manual". */
export function done() {
  const v = !oks && !fails ? "manual" : fails ? (eyes ? "partial-fail" : "auto-fail") : eyes ? "partial-pass" : "auto-pass";
  console.log(`VERDICT ${v}${staleN ? "+stale" : ""} (${oks} ok, ${fails} failed, ${eyes} for Lucas's eyes${staleN ? `, ${staleN} out of date` : ""})`);
  setTimeout(() => process.exit(), 300);   // v0.0.990: a timer the code left (evadeafter.mjs waits 2 minutes) no longer keeps a finished test open
}

// ---------- foundry.utils ----------
const deepClone = o => (o === undefined ? undefined : JSON.parse(JSON.stringify(o, (k, v) => (v instanceof Set ? [...v] : v))));
const getProperty = (o, p) => String(p).split(".").reduce((x, k) => (x == null ? undefined : x[k]), o);
const hasProperty = (o, p) => { let x = o; for (const k of String(p).split(".")) { if (x == null || !(k in Object(x))) return false; x = x[k]; } return true; };
function setProperty(o, p, v) { const ks = String(p).split("."); let x = o; for (const k of ks.slice(0, -1)) { if (x[k] == null || typeof x[k] !== "object") x[k] = {}; x = x[k]; } x[ks.at(-1)] = v; return true; }
/** v0.0.992: V14's operators of an update: a key taken out, an object replaced whole (util.mjs unset, fxrules.mjs replaceWhole). */
class ForcedDeletion {}
class ForcedReplacement { static create(v) { return Object.assign(new ForcedReplacement(), { v }); } }
const isPlain = v => v && typeof v === "object" && !Array.isArray(v) && !(v instanceof Set) && !(v instanceof ForcedDeletion) && !(v instanceof ForcedReplacement);
function expandObject(o) { const out = {}; for (const [k, v] of Object.entries(o ?? {})) setProperty(out, k, isPlain(v) ? expandObject(v) : v); return out; }
function flattenObject(o, pre = "") { const out = {}; for (const [k, v] of Object.entries(o ?? {})) { if (isPlain(v) && Object.keys(v).length) Object.assign(out, flattenObject(v, `${pre}${k}.`)); else out[`${pre}${k}`] = v; } return out; }
/** Foundry's mergeObject, the part the system uses: deep, "-=key" deletes, in place unless inplace: false. */
function mergeObject(a, b, { inplace = true, insertKeys = true, overwrite = true } = {}) {
  const t = inplace ? a : deepClone(a);
  for (const [k, v] of Object.entries(expandObject(b ?? {}))) {
    if (k.startsWith("-=")) { delete t[k.slice(2)]; continue; }
    if (v instanceof ForcedDeletion) { delete t[k]; continue; }
    if (v instanceof ForcedReplacement) { t[k] = deepClone(v.v); continue; }
    if (isPlain(v) && isPlain(t[k])) mergeObject(t[k], v, { inplace: true, insertKeys, overwrite });
    else if (k in t ? overwrite : insertKeys) t[k] = v;
  }
  return t;
}
let idSeq = 0;
const randomID = (n = 16) => `k${String(++idSeq).padStart(4, "0")}`.padEnd(n, "x");
const escapeHTML = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

// ---------- the data fields and the data model ----------
class Field { constructor(o = {}) { this.o = o ?? {}; } initial() { const i = this.o.initial; return typeof i === "function" ? i() : i; } clean(v) { return v === undefined ? this.initial() : v; }
  get choices() { return this.o.choices; } get integer() { return this.o.integer; } get min() { return this.o.min; } get element() { return this.el; } getInitialValue() { return this.initial(); } }
class NumberField extends Field { initial() { const i = super.initial(); return i === undefined ? (this.o.nullable === false ? 0 : null) : i; } clean(v) { if (v === undefined || v === null || v === "") return this.initial(); let n = Number(v); if (!Number.isFinite(n)) return this.initial(); if (this.o.integer) n = Math.round(n); if (this.o.min !== undefined) n = Math.max(this.o.min, n); if (this.o.max !== undefined) n = Math.min(this.o.max, n); return n; } }
class StringField extends Field { initial() { const i = super.initial(); return i === undefined ? "" : i; } clean(v) { return v === undefined || v === null ? this.initial() : String(v); } }
class HTMLField extends StringField {}
class ColorField extends StringField {}
class BooleanField extends Field { initial() { return !!super.initial(); } clean(v) { return v === undefined ? this.initial() : !!v; } }
class ObjectField extends Field { initial() { const i = super.initial(); return i === undefined ? {} : deepClone(i); } clean(v) { return v === undefined || v === null ? this.initial() : deepClone(v); } }
class AnyField extends Field { clean(v) { return v === undefined ? super.initial() : deepClone(v); } }
class SchemaField extends Field { constructor(fields = {}, o = {}) { super(o); this.fields = fields; } initial() { return this.clean({}); } clean(v) { const out = {}; for (const [k, f] of Object.entries(this.fields)) out[k] = f.clean(v?.[k]); return out; } }
class ArrayField extends Field { constructor(el, o = {}) { super(o); this.el = el; } initial() { const i = super.initial(); return i === undefined ? [] : deepClone(i); } clean(v) { return Array.isArray(v) ? v.map(x => (this.el?.clean ? this.el.clean(x) : x)) : this.initial(); } }
class SetField extends ArrayField { initial() { return new Set(super.initial()); } clean(v) { return v instanceof Set ? new Set(v) : Array.isArray(v) ? new Set(v) : this.initial(); } }
class TypeDataModel {
  static migrateData(s) { return s; }
  static defineSchema() { return {}; }
  static get schema() { if (!Object.hasOwn(this, "_schema")) this._schema = new SchemaField(this.defineSchema()); return this._schema; }
  constructor(source = {}, { parent = null } = {}) {
    Object.defineProperty(this, "parent", { value: parent, writable: true, enumerable: false });
    Object.defineProperty(this, "_source", { value: {}, writable: true, enumerable: false });
    this._load(source);
  }
  _load(source) {
    const s = this.constructor.migrateData(deepClone(source ?? {})) ?? {};
    const clean = this.constructor.schema.clean(s);
    for (const k of Object.keys(this)) delete this[k];
    Object.assign(this, clean);
    this._source = deepClone(clean);
  }
  toObject() { return deepClone(this._source); }
  prepareBaseData() {}
  prepareDerivedData() {}
}

// ---------- collections and documents ----------
/** Foundry's Collection, enough of it: a Map that also iterates and filters as an array of its values. */
export class Coll extends Map {
  [Symbol.iterator]() { return this.values(); }
  get contents() { return [...this.values()]; }
  get size() { return super.size; }
  get length() { return super.size; }
  find(f) { return this.contents.find(f); }
  filter(f) { return this.contents.filter(f); }
  map(f) { return this.contents.map(f); }
  some(f) { return this.contents.some(f); }
  every(f) { return this.contents.every(f); }
  reduce(f, i) { return this.contents.reduce(f, i); }
  flatMap(f) { return this.contents.flatMap(f); }
  forEach(f) { this.contents.forEach(f); }
  getName(n) { return this.contents.find(d => d.name === n); }
  toObject() { return this.contents.map(d => d.toObject?.() ?? d); }
}
const world = { byUuid: new Map(), messages: [], notes: [], hooks: null, models: {} };
class Doc {
  constructor(data, { parent = null, pack = null } = {}) {
    this._id = data._id ?? randomID(); this.parent = parent; this.pack = pack;
    this.name = data.name ?? ""; this.img = data.img ?? ""; this.type = data.type ?? ""; this.flags = deepClone(data.flags ?? {});
    this.ownership = data.ownership ?? { default: 0 }; this.sort = data.sort ?? 0; this.folder = data.folder ?? null;
  }
  get id() { return this._id; }
  get isOwner() { return true; }
  get collection() { return this.parent ? this.parent[this.constructor.collectionName] : null; }
  testUserPermission() { return true; }
  getFlag(scope, k) { return this.flags?.[scope]?.[k]; }
  async setFlag(scope, k, v) { return this.update({ [`flags.${scope}.${k}`]: v }); }
  async unsetFlag(scope, k) { if (this.flags?.[scope]) delete this.flags[scope][k]; world.hooks.callAll(`update${this.documentName}`, this, { flags: { [scope]: { [`-=${k}`]: null } } }, {}, "gm"); return this; }
  _register() { world.byUuid.set(this.uuid, this); }
}
export class MiniItem extends Doc {
  static collectionName = "items";
  get documentName() { return "Item"; }
  constructor(data, opts = {}) {
    super(data, opts);
    const M = world.models.Item?.[this.type];
    this.system = M ? new M(data.system ?? {}, { parent: this }) : deepClone(data.system ?? {});
    this.effects = new Coll();
    this._register();
  }
  get actor() { return this.parent ?? null; }
  get isEmbedded() { return !!this.parent; }
  get uuid() { return this.parent ? `${this.parent.uuid}.Item.${this.id}` : this.pack ? `Compendium.${F}.${this.pack}.Item.${this.id}` : `Item.${this.id}`; }
  prepare() { this.system.prepareBaseData?.(); this.system.prepareDerivedData?.(); return this; }
  toObject() { return { _id: this.id, name: this.name, type: this.type, img: this.img, system: this.system.toObject?.() ?? deepClone(this.system), flags: deepClone(this.flags), effects: [] }; }
  async update(changes = {}, options = {}) {
    const d = this.toObject(); mergeObject(d, changes);
    this.name = d.name; this.img = d.img; this.flags = d.flags;
    if (this.system._load) this.system._load(d.system); else this.system = d.system;
    (this.parent ?? this).prepare?.();
    world.hooks.callAll("updateItem", this, expandObject(changes), options, "gm");
    return this;
  }
  async delete() { if (this.parent) await this.parent.deleteEmbeddedDocuments("Item", [this.id]); return this; }
}
export class MiniEffect extends Doc {
  static collectionName = "effects";
  get documentName() { return "ActiveEffect"; }
  constructor(data, opts = {}) {
    super(data, opts);
    this.statuses = new Set(data.statuses ?? []); this.disabled = !!data.disabled; this.origin = data.origin ?? null;
    this.duration = deepClone(data.duration ?? {}); this.changes = deepClone(data.changes ?? []); this.description = data.description ?? ""; this.system = deepClone(data.system ?? {});
    this._register();
  }
  get uuid() { return `${this.parent?.uuid ?? "World"}.ActiveEffect.${this.id}`; }
  get active() { return !this.disabled; }
  get isTemporary() { return true; }
  toObject() { return { _id: this.id, name: this.name, img: this.img, flags: deepClone(this.flags), statuses: [...this.statuses], disabled: this.disabled, origin: this.origin, duration: deepClone(this.duration), changes: deepClone(this.changes), description: this.description }; }
  async update(changes = {}, options = {}) {
    const d = this.toObject(); mergeObject(d, changes);
    this.name = d.name; this.img = d.img; this.flags = d.flags; this.statuses = new Set(d.statuses); this.disabled = !!d.disabled; this.origin = d.origin; this.duration = d.duration;
    this.parent?.prepare?.();
    world.hooks.callAll("updateActiveEffect", this, expandObject(changes), options, "gm");
    return this;
  }
  async delete(options = {}) { if (this.parent) await this.parent.deleteEmbeddedDocuments("ActiveEffect", [this.id], options); return this; }
}
export class MiniActor extends Doc {
  get documentName() { return "Actor"; }
  constructor(data, opts = {}) {
    super(data, opts);
    this._sys = deepClone(data.system ?? {});
    this.items = new Coll(); this.effects = new Coll();
    for (const i of data.items ?? []) { const it = new MiniItem(i, { parent: this }); this.items.set(it.id, it); }
    for (const e of data.effects ?? []) { const ef = new MiniEffect(e, { parent: this }); this.effects.set(ef.id, ef); }
    const M = world.models.Actor?.[this.type];
    this.system = M ? new M(this._sys, { parent: this }) : deepClone(this._sys);
    this.prototypeToken = deepClone(data.prototypeToken ?? {});
    this.token = null;   // a MiniToken once placed (kit.place)
    this._register();
    this.prepare();
  }
  get uuid() { return this.pack ? `Compendium.${F}.${this.pack}.Actor.${this.id}` : `Actor.${this.id}`; }
  get itemTypes() { const out = {}; for (const t of ["action", "feature", "talent", "weapon", "armor", "gear", "class", "folk", "effect"]) out[t] = []; for (const i of this.items) (out[i.type] ??= []).push(i); return out; }
  get statuses() { const s = new Set(); for (const e of this.effects) if (!e.disabled) for (const x of e.statuses) s.add(x); return s; }
  get appliedEffects() { return this.effects.filter(e => !e.disabled); }
  get temporaryEffects() { return this.effects.filter(e => !e.disabled); }
  allApplicableEffects() { return this.effects.contents; }
  getActiveTokens() { return this.token ? [this.token.object] : []; }
  getRollData() { return this.system; }
  prepare() {
    for (const i of this.items) i.prepare();
    if (this.system._load) { this.system._load(this._sys); this.system.prepareBaseData?.(); this.system.prepareDerivedData?.(); }
    return this;
  }
  toObject() { return { _id: this.id, name: this.name, type: this.type, img: this.img, system: deepClone(this._sys), flags: deepClone(this.flags), items: this.items.toObject(), effects: this.effects.toObject(), prototypeToken: deepClone(this.prototypeToken) }; }
  async update(changes = {}, options = {}) {
    const d = { name: this.name, img: this.img, system: this._sys, flags: this.flags }; mergeObject(d, changes);
    this.name = d.name; this.img = d.img; this._sys = d.system; this.flags = d.flags;
    this.prepare();
    world.hooks.callAll("updateActor", this, expandObject(changes), options, "gm");
    return this;
  }
  async createEmbeddedDocuments(kind, list = [], options = {}) {
    const out = [];
    for (const data of list) {
      const C = kind === "Item" ? MiniItem : MiniEffect, name = kind === "Item" ? "Item" : "ActiveEffect";
      if (world.hooks.call(`preCreate${name}`, { ...data, parent: this }, data, options, "gm") === false) continue;
      const d = new C(deepClone(data), { parent: this });
      (kind === "Item" ? this.items : this.effects).set(d.id, d); out.push(d);
    }
    this.prepare();
    for (const d of out) world.hooks.callAll(`create${kind === "Item" ? "Item" : "ActiveEffect"}`, d, options, "gm");
    return out;
  }
  async updateEmbeddedDocuments(kind, list = [], options = {}) { const col = kind === "Item" ? this.items : this.effects, out = []; for (const u of list) { const d = col.get(u._id); if (d) { const { _id, ...rest } = u; out.push(await d.update(rest, options)); } } return out; }
  async deleteEmbeddedDocuments(kind, ids = [], options = {}) {
    const col = kind === "Item" ? this.items : this.effects, name = kind === "Item" ? "Item" : "ActiveEffect", out = [];
    for (const id of ids) { const d = col.get(id); if (!d) continue; if (world.hooks.call(`preDelete${name}`, d, options, "gm") === false) continue; col.delete(id); world.byUuid.delete(d.uuid); out.push(d); }
    this.prepare();
    for (const d of out) world.hooks.callAll(`delete${name}`, d, options, "gm");
    return out;
  }
}

// ---------- a scene of squares, tokens, a combat, the chat ----------
/** A token on the kit's scene (100 px squares, 1 square = 1 "unit"). x, y in pixels at the token's top-left corner; col, row in squares. */
export class MiniToken {
  constructor(actor, { col = 0, row = 0, disposition = null, size = null } = {}) {
    this.id = randomID(); this.actor = actor; this.actorId = actor.id; this.name = actor.name; this.parent = scene; this.flags = {};
    const sz = size ?? (Number(actor.prototypeToken?.width) || 1);
    this.width = sz; this.height = sz; this.x = col * 100; this.y = row * 100; this.elevation = 0; this.hidden = false;
    this.disposition = disposition ?? (actor.type === "character" ? 1 : (actor.prototypeToken?.disposition ?? -1));
    this.actorLink = actor.type === "character"; this.detectionModes = []; this.sight = { enabled: true, range: 0 }; this.light = { bright: 0, dim: 0 };
    const doc = this;
    this.object = { id: this.id, document: doc, actor, name: this.name, get x() { return doc.x; }, get y() { return doc.y; }, get w() { return doc.width * 100; }, get h() { return doc.height * 100; },
      get center() { return { x: doc.x + doc.width * 50, y: doc.y + doc.height * 50 }; }, get bounds() { return { x: doc.x, y: doc.y, width: doc.width * 100, height: doc.height * 100 }; },
      isOwner: true, controlled: false, visible: true, isVisible: true, get isTargeted() { return game.user.targets.has(this); }, control() { this.controlled = true; }, release() { this.controlled = false; },
      setTarget(on = true) { if (on) game.user.targets.add(this); else game.user.targets.delete(this); } };
    actor.token = this;
  }
  get uuid() { return `Scene.${scene.id}.Token.${this.id}`; }
  get documentName() { return "Token"; }
  get col() { return Math.round(this.x / 100); }
  get row() { return Math.round(this.y / 100); }
  getFlag(s, k) { return this.flags?.[s]?.[k]; }
  async setFlag(s, k, v) { (this.flags[s] ??= {})[k] = v; return this; }
  async update(changes = {}, options = {}) {
    if (world.hooks.call("preUpdateToken", this, changes, options, "gm") === false) return this;
    mergeObject(this, changes); world.hooks.callAll("updateToken", this, changes, options, "gm"); return this;
  }
}
const scene = { id: "kitScene", name: "Kit scene", tokens: new Coll(), regions: new Coll(), walls: new Coll(), tiles: new Coll(), lights: new Coll(), flags: {}, grid: { type: 1, size: 100, distance: 1, units: "sq" }, width: 3000, height: 3000,
  getFlag(s, k) { return this.flags?.[s]?.[k]; }, darkness: 0, environment: { darknessLevel: 0, globalLight: { enabled: true } }, uuid: "Scene.kitScene" };
class MiniCombat {
  constructor() { this.id = randomID(); this.round = 0; this.turn = 0; this.started = false; this.combatants = new Coll(); this.flags = {}; this.scene = scene; this.active = true; }
  get uuid() { return `Combat.${this.id}`; }
  get turns() { return this.combatants.contents; }
  get combatant() { return this.started ? this.turns[this.turn] ?? null : null; }
  getFlag(s, k) { return this.flags?.[s]?.[k]; }
  async setFlag(s, k, v) { (this.flags[s] ??= {})[k] = v; world.hooks.callAll("updateCombat", this, { flags: { [s]: { [k]: v } } }, {}, "gm"); return this; }
  async unsetFlag(s, k) { delete this.flags?.[s]?.[k]; return this; }
  async update(changes = {}, options = {}) { mergeObject(this, changes); world.hooks.callAll("updateCombat", this, expandObject(changes), options, "gm"); return this; }
  add(actor) { const combat = this; const c = { id: randomID(), actor, actorId: actor.id, token: actor.token, tokenId: actor.token?.id, name: actor.name, flags: {}, parent: this, combat, initiative: 0, defeated: false, isOwner: true,
    getFlag(s, k) { return this.flags?.[s]?.[k]; }, async setFlag(s, k, v) { (this.flags[s] ??= {})[k] = v; world.hooks.callAll("updateCombatant", this, { flags: { [s]: { [k]: v } } }, {}, "gm"); return this; },
    async unsetFlag(s, k) { delete this.flags?.[s]?.[k]; return this; }, async update(ch = {}) { mergeObject(this, ch); world.hooks.callAll("updateCombatant", this, expandObject(ch), {}, "gm"); return this; } };
    this.combatants.set(c.id, c); return c; }
  getCombatantByActor(a) { return this.turns.find(c => c.actor === a || c.actorId === (a?.id ?? a)) ?? null; }
  getCombatantsByActor(a) { return this.turns.filter(c => c.actor === a || c.actorId === (a?.id ?? a)); }
  getCombatantByToken(t) { return this.turns.find(c => c.tokenId === (t?.id ?? t)) ?? null; }
  getCombatantsByToken(t) { return this.turns.filter(c => c.tokenId === (t?.id ?? t)); }
}
class MiniMessage {
  constructor(data) { this.id = randomID(); this.content = data.content ?? ""; this.flags = deepClone(data.flags ?? {}); this.speaker = data.speaker ?? {}; this.whisper = data.whisper ?? []; this.rolls = data.rolls ?? []; this.author = game.user; this.timestamp = Date.now(); }
  get uuid() { return `ChatMessage.${this.id}`; }
  getFlag(s, k) { return this.flags?.[s]?.[k]; }
  async setFlag(s, k, v) { (this.flags[s] ??= {})[k] = v; return this; }
  async update(ch = {}) { mergeObject(this, ch); world.hooks.callAll("updateChatMessage", this, expandObject(ch), {}, "gm"); return this; }
  async delete() { const i = world.messages.indexOf(this); if (i >= 0) world.messages.splice(i, 1); return this; }
  static async create(data = {}) { const list = Array.isArray(data) ? data : [data], out = list.map(d => new MiniMessage(d)); world.messages.push(...out); for (const m of out) world.hooks.callAll("createChatMessage", m, {}, "gm"); return Array.isArray(data) ? out : out[0]; }
  static getSpeaker({ actor = null, token = null } = {}) { return { actor: actor?.id ?? null, token: token?.id ?? null, alias: actor?.name ?? "" }; }
  static getWhisperRecipients() { return []; }
  static applyRollMode(d) { return d; }
}

// ---------- the globals ----------
function hookBus() {
  const lists = {}, ids = new Map(); let seq = 0;
  const H = {
    on(n, fn) { (lists[n] ??= []).push(fn); ids.set(++seq, [n, fn]); return seq; },
    once(n, fn) { const id = H.on(n, (...a) => { H.off(n, id); return fn(...a); }); return id; },
    off(n, idOrFn) { const fn = typeof idOrFn === "function" ? idOrFn : ids.get(idOrFn)?.[1], l = lists[n] ?? [], at = l.indexOf(fn); if (at >= 0) l.splice(at, 1); },
    call(n, ...a) { for (const fn of [...(lists[n] ?? [])]) if (fn(...a) === false) return false; return true; },
    callAll(n, ...a) { for (const fn of [...(lists[n] ?? [])]) fn(...a); return true; },
    count: n => (lists[n] ?? []).length, names: () => Object.keys(lists)
  };
  return H;
}
/** A namespace whose unknown members are empty classes (and namespaces again): a module that only names a Foundry class at import still loads. */
function loose(known = {}, label = "foundry") {
  const made = {};
  return new Proxy(known, { get(t, k) {
    if (k in t) return t[k];
    if (typeof k !== "string" || k === "then") return undefined;
    if (/^[A-Z]/.test(k)) return (made[k] ??= class { constructor() {} static DEFAULT_OPTIONS = {}; static PARTS = {}; static registerSheet() {} static unregisterSheet() {} render() { return this; } close() {} });
    return (made[k] ??= loose({}, `${label}.${k}`));
  } });
}
const settings = new Map([["twod12.signedInTable", true], ["twod12.signedInMe", true]]);   // v0.1.49: this world's first sign in is done, so its window doesn't open over a test
function installGlobals() {
  const Hooks = hookBus(); world.hooks = Hooks;
  const enrichHTML = async t => String(t ?? "");
  const mixin = c => c;
  globalThis.foundry = loose({
    utils: { deepClone, duplicate: deepClone, getProperty, hasProperty, setProperty, mergeObject, expandObject, flattenObject, randomID, escapeHTML, debounce: f => f, debouncedReload: () => {}, isEmpty: o => o == null || (typeof o === "object" && !Object.keys(o).length),
      getRoute: p => p, fromUuidSync: u => world.byUuid.get(u) ?? null, parseUuid: u => ({ uuid: u, id: String(u).split(".").at(-1) }), objectsEqual: (a, b) => JSON.stringify(a) === JSON.stringify(b), isNewerVersion: (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }) > 0 },
    abstract: loose({ TypeDataModel, DataModel: TypeDataModel }),
    data: loose({ operators: { ForcedDeletion, ForcedReplacement }, fields: loose({ SchemaField, NumberField, StringField, BooleanField, ArrayField, SetField, HTMLField, ObjectField, AnyField, ColorField }) }),
    applications: loose({ api: loose({ HandlebarsApplicationMixin: mixin, DialogV2: { confirm: async () => true, prompt: async () => null, wait: async () => null } }), instances: new Map(),
      ux: loose({ TextEditor: { implementation: { enrichHTML, getDragEventData: () => ({}) } } }), handlebars: { renderTemplate: async () => "", loadTemplates: async () => {} } })
  });
  globalThis.Hooks = Hooks;
  globalThis.CONFIG = { statusEffects: [], specialStatusEffects: {}, time: {}, Actor: { dataModels: {} }, Item: { dataModels: {} }, ActiveEffect: {}, Combat: {}, Token: {}, Canvas: {}, RegionBehavior: { dataModels: {} }, Dice: {}, ui: {}, TWOD12: null };
  globalThis.CONST = { TOKEN_DISPOSITIONS: { SECRET: -2, HOSTILE: -1, NEUTRAL: 0, FRIENDLY: 1 }, DOCUMENT_OWNERSHIP_LEVELS: { NONE: 0, LIMITED: 1, OBSERVER: 2, OWNER: 3 }, GRID_TYPES: { GRIDLESS: 0, SQUARE: 1 }, REGION_VISIBILITY: { LAYER: 0, GAMEMASTER: 1, ALWAYS: 2 },
    GRID_SNAPPING_MODES: { CENTER: 1, TOP_LEFT_CORNER: 16, CORNER: 0xff0 }, CHAT_MESSAGE_STYLES: { OTHER: 0 }, ACTIVE_EFFECT_MODES: { CUSTOM: 0, ADD: 2 }, WALL_SENSE_TYPES: { NONE: 0, NORMAL: 20 }, KEYBINDING_PRECEDENCE: { NORMAL: 0 } };
  const user = { id: "gm", name: "GM", isGM: true, active: true, targets: new Set(), character: null, flags: {}, getFlag(s, k) { return this.flags?.[s]?.[k]; }, async setFlag(s, k, v) { (this.flags[s] ??= {})[k] = v; }, updateTokenTargets() {}, isSelf: true };
  globalThis.game = {
    user, userId: "gm", users: Object.assign([user], { get: id => (id === "gm" ? user : null), activeGM: user, contents: [user] }),
    settings: { get: (s, k) => (settings.has(`${s}.${k}`) ? settings.get(`${s}.${k}`) : false), set: async (s, k, v) => { settings.set(`${s}.${k}`, v); return v; }, register: (s, k, o) => { if (!settings.has(`${s}.${k}`) && o && "default" in o) settings.set(`${s}.${k}`, o.default); }, registerMenu() {}, settings: new Map() },
    combat: null, combats: Object.assign([], { active: null, viewed: null }), messages: Object.assign(world.messages, { contents: world.messages, get: id => world.messages.find(m => m.id === id) ?? null }),
    actors: new Coll(), items: new Coll(), scenes: Object.assign(new Coll(), { active: scene, current: scene, viewed: scene }), packs: new Coll(), macros: new Coll(), folders: new Coll(), journal: new Coll(), modules: new Map(),
    socket: { on() {}, emit() {} }, system: { id: F, version: JSON.parse(src("system.json")).version }, i18n: { localize: s => s, format: (s, d) => s, has: () => false }, time: { worldTime: 0, advance: async () => {} },
    keybindings: { register() {}, get: () => [] }, keyboard: { isModifierActive: () => false, downKeys: new Set() }, dice3d: null, twod12: {}, ready: true, release: { generation: 14 }, clipboard: { copyPlainText: async () => {} }
  };
  globalThis.ui = { notifications: { info: (m) => world.notes.push({ kind: "info", text: String(m) }), warn: m => world.notes.push({ kind: "warn", text: String(m) }), error: m => world.notes.push({ kind: "error", text: String(m) }), notify: m => world.notes.push({ kind: "info", text: String(m) }) }, chat: { scrollBottom() {} }, combat: {}, sidebar: {}, windows: {} };
  const grid = { type: 1, size: 100, sizeX: 100, sizeY: 100, distance: 1, units: "sq", isSquare: true, isGridless: false, isHexagonal: false,
    getOffset: p => ({ i: Math.floor(p.y / 100), j: Math.floor(p.x / 100) }), getTopLeftPoint: o => ({ x: (o.j ?? Math.floor(o.x / 100)) * 100, y: (o.i ?? Math.floor(o.y / 100)) * 100 }), getCenterPoint: o => ({ x: (o.j ?? Math.floor(o.x / 100)) * 100 + 50, y: (o.i ?? Math.floor(o.y / 100)) * 100 + 50 }),
    getSnappedPoint: p => ({ x: Math.round(p.x / 100) * 100, y: Math.round(p.y / 100) * 100 }), measurePath: pts => { let d = 0; for (let i = 1; i < pts.length; i++) d += Math.max(Math.abs(pts[i].x - pts[i - 1].x), Math.abs(pts[i].y - pts[i - 1].y)) / 100; return { distance: d, cost: d, spaces: d }; } };
  globalThis.canvas = { ready: true, scene, grid, dimensions: { size: 100, distance: 1, width: 3000, height: 3000, sceneRect: { x: 0, y: 0, width: 3000, height: 3000 } }, tokens: { get placeables() { return scene.tokens.map(t => t.object); }, get controlled() { return scene.tokens.map(t => t.object).filter(o => o.controlled); }, get: id => scene.tokens.get(id)?.object ?? null, releaseAll() { for (const t of scene.tokens) t.object.controlled = false; } },
    regions: { get placeables() { return scene.regions.contents; } }, walls: { placeables: [], checkCollision: () => false }, tiles: { placeables: [] }, lighting: { placeables: [] }, stage: { scale: { x: 1 } }, app: { ticker: { add() {}, remove() {} } }, interface: {}, effects: {}, visibility: { testVisibility: () => true }, animatePan: async () => {}, ping: async () => {} };
  globalThis.ChatMessage = MiniMessage; globalThis.Combat = MiniCombat; globalThis.Actor = MiniActor; globalThis.Item = MiniItem; globalThis.ActiveEffect = MiniEffect;
  globalThis.fromUuid = async u => world.byUuid.get(u) ?? null; globalThis.fromUuidSync = u => world.byUuid.get(u) ?? null;
  globalThis.Roll = class { constructor(f) { this.formula = String(f); this.total = 0; this.terms = []; this.dice = []; } async evaluate() { return this; } async toMessage() { return null; } static create(f) { return new this(f); } };
  globalThis.Handlebars = { registerHelper() {}, registerPartial() {}, SafeString: class { constructor(s) { this.s = s; } toString() { return this.s; } } };
  globalThis.renderTemplate = async () => ""; globalThis.loadTemplates = async () => {};
  for (const n of ["Dialog", "Application", "FormApplication", "TokenDocument", "Token", "Scene", "Macro", "Ray", "PIXI", "Sequence", "AudioHelper"]) globalThis[n] ??= loose({}, n);
  if (!globalThis.document) globalThis.document = loose({ addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: () => loose({ style: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, appendChild() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], remove() {} }), body: loose({ classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, appendChild() {}, dataset: {} }), documentElement: loose({ style: { setProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false } }) }, "document");
  if (!globalThis.window) globalThis.window = globalThis;
  globalThis.addEventListener ??= () => {}; globalThis.removeEventListener ??= () => {};
  globalThis.requestAnimationFrame ??= f => setTimeout(f, 0);
}

// ---------- the compendiums ----------
const PACK_DIR = path.join(ROOT, "packs", "_source");
function loadPacks() {
  if (!fs.existsSync(PACK_DIR)) throw new Error("packs/_source is missing: run `node twod12/tools/build-packs.mjs` in foundry/ first (it writes the sources even without the Foundry CLI).");
  const raw = {};
  for (const p of fs.readdirSync(PACK_DIR)) { raw[p] = []; for (const f of fs.readdirSync(path.join(PACK_DIR, p))) if (f.endsWith(".json")) raw[p].push(JSON.parse(fs.readFileSync(path.join(PACK_DIR, p, f), "utf8"))); }
  return raw;
}

let ready = null;
/**
 * The kit. Sets the globals, loads the system's data models and every compendium document, and returns the helpers.
 *   K.raw            the packs' JSON as written: K.raw.npcs, K.raw.actions ... (arrays)
 *   K.item(name, pack?)      a compendium Item (a MiniItem with its real data model); K.rawItem(name, pack?) its JSON
 *   K.actor(name)            a NEW world copy of a compendium PC or NPC (a MiniActor: items, effects, system prepared by data.mjs), registered in game.actors
 *   K.place(actor, col, row) puts its token on the kit's scene (squares); K.combat(...actors) a started combat with them (round 1, turn 0)
 *   K.give(actor, effectOrConditionName, { value, origin (an actor or its uuid), rounds, until }) an Effect of the compendium put on the actor through effects.mjs createEffect
 *   K.messages / K.notes     what ChatMessage.create and ui.notifications received; K.lastCard() the last message's content
 *   K.mod(name)              import("module/<name>.mjs")
 *   K.text(html)             an HTML string as plain text (tags out, entities back, spaces merged)
 */
export async function kit({ registerHooks = false } = {}) {
  if (ready) return ready;
  installGlobals();
  const mod = name => import(`${ROOTURL}module/${name}${name.endsWith(".mjs") ? "" : ".mjs"}`);
  const D = await mod("data");
  const { TWOD12 } = await mod("config");
  globalThis.CONFIG.TWOD12 = TWOD12;
  world.models.Actor = { character: D.CharacterData, npc: D.NpcData };
  world.models.Item = { folk: D.FolkData, class: D.ClassData, feature: D.FeatureData, action: D.ActionData, weapon: D.WeaponData, armor: D.ArmorData, gear: D.GearData, talent: D.TalentData, effect: D.EffectData };
  const raw = loadPacks();
  const packOfItem = {}, items = {};
  for (const p of Object.keys(raw)) {
    if (["pcs", "npcs", "scenes"].includes(p)) continue;
    const col = new Coll();
    for (const j of raw[p]) { const it = new MiniItem(j, { pack: p }); it.prepare(); col.set(it.id, it); (items[j.name] ??= []).push(it); packOfItem[it.uuid] = p; }
    game.packs.set(`${F}.${p}`, Object.assign(col, { collection: `${F}.${p}`, metadata: { id: `${F}.${p}`, name: p, type: "Item" }, documentName: "Item", index: col, getDocument: async id => col.get(id) ?? null, getDocuments: async () => col.contents, getIndex: async () => col }));
  }
  const rawActors = [...(raw.pcs ?? []), ...(raw.npcs ?? [])];
  const K = {
    raw, world, scene, mod, TWOD12, check, needsEyes, note, stale, done, src,
    messages: world.messages, notes: world.notes,
    rawItem(name, pack = null) { const hit = (pack ? raw[pack] ?? [] : Object.entries(raw).filter(([p]) => !["pcs", "npcs", "scenes"].includes(p)).flatMap(([, l]) => l)).filter(j => j.name === name); return hit[0] ?? null; },
    item(name, pack = null) { const l = (items[name] ?? []).filter(i => !pack || i.pack === pack); return l[0] ?? null; },
    itemsNamed: name => items[name] ?? [],
    rawActor: name => rawActors.find(a => a.name === name) ?? null,
    actorNames: () => rawActors.map(a => a.name),
    actor(name, over = {}) {
      const j = rawActors.find(a => a.name === name);
      if (!j) throw new Error(`No compendium actor named "${name}". There are: ${rawActors.map(a => a.name).join(", ")}`);
      const a = new MiniActor({ ...deepClone(j), _id: randomID(), ...over });
      game.actors.set(a.id, a); return a;
    },
    /** One of the actor's own items by name (and type). */
    own(actor, name, type = null) { return actor.items.find(i => i.name === name && (!type || i.type === type)) ?? null; },
    place(actor, col = 0, row = 0, opts = {}) { const t = new MiniToken(actor, { col, row, ...opts }); scene.tokens.set(t.id, t); world.byUuid.set(t.uuid, t); return t; },
    combat(...actors) { const c = new MiniCombat(); for (const a of actors) { if (!a.token) K.place(a, scene.tokens.size * 3, 0); c.add(a); } c.started = true; c.round = 1; c.turn = 0; game.combat = c; game.combats.push(c); game.combats.active = c; game.combats.viewed = c; return c; },
    endCombat() { game.combat = null; game.combats.active = null; },
    /** v0.0.937: an actor learns a compendium Action or Feature it doesn't have (a spell its class can choose); returns its copy. */
    async learn(actor, name, type = "action") {
      if (!K.own(actor, name, type)) await actor.createEmbeddedDocuments("Item", [JSON.parse(JSON.stringify(K.rawItem(name)))]);
      return K.own(actor, name, type);
    },
    async give(actor, name, { value, origin = null, rounds, until, over = null, extra = {} } = {}) {
      const item = K.item(name, "conditions") ?? K.item(name, "effects") ?? K.item(name);
      if (!item) throw new Error(`No Effect or Condition named "${name}" in the compendiums.`);
      const E = await mod("effects");
      const o = { ...(over ?? {}) };
      if (value !== undefined) o.value = value;
      if (until || rounds) o.duration = { until: until ?? "rounds", rounds: rounds ?? 1 };
      const before = new Set(actor.effects.map(e => e.id));
      const from = !origin ? null : typeof origin === "string" ? E.originInfo(origin) : origin.actorUuid ? origin : E.originInfo(origin.uuid);   // createEffect takes the origin as originInfo gives it ({ actorUuid, ... })
      await E.createEffect(actor, item, from, Object.keys(o).length ? o : null, extra);
      return actor.effects.filter(e => !before.has(e.id));
    },
    lastCard: () => world.messages.at(-1)?.content ?? "",
    text: html => String(html ?? "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").trim(),
    setting(key, value) { settings.set(`${F}.${key}`, value); },
    Coll, MiniActor, MiniItem, MiniEffect, MiniToken, MiniCombat, MiniMessage
  };
  if (registerHooks) K.note?.("registerHooks is the test's own: import the module and call its register function.");
  ready = K;
  return K;
}
