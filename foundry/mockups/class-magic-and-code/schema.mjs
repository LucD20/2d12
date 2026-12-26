// Reads the item types' schemas out of module/data.mjs (the live file, with stand-ins for Foundry's field classes) as plain data:
// a node is { t: "s" | "n" | "b" | "l" | "o" | "any", d (its default), c (its choices), of (a list's or a set's entry), k (an object's keys) }.
const field = t => class { constructor(a, b) { this.t = t; if (t === "o" && a && !b && t === "o") this.k = a; else if (t === "l") { this.of = a; } else this.opt = a ?? {}; } };
const F = { NumberField: field("n"), StringField: field("s"), BooleanField: field("b"), HTMLField: field("s"), ObjectField: field("any"), AnyField: field("any"), ArrayField: field("l"), SetField: field("l"), SchemaField: field("o") };
const { stubs } = await import("../../twod12/tools/tests/t501-corpus.mjs"); stubs();
globalThis.foundry.data = { fields: F };
globalThis.foundry.abstract = { TypeDataModel: class { static migrateData(s) { return s; } } };
const D = await import("../../twod12/module/data.mjs");
const plain = f => {
  if (f.t === "o") return { t: "o", k: Object.fromEntries(Object.entries(f.k).map(([k, v]) => [k, plain(v)])) };
  if (f.t === "l") return { t: "l", of: plain(f.of) };
  if (f.t === "any") return { t: "any" };
  const c = f.opt?.choices, d = f.opt?.initial ?? (f.t === "n" ? 0 : f.t === "b" ? false : "");
  return { t: f.t, d, ...(c ? { c: Array.isArray(c) ? c : Object.fromEntries(Object.entries(c).map(([k, v]) => [k, typeof v === "string" ? v : v?.label ?? k])) } : {}), ...(f.opt?.min !== undefined ? { min: f.opt.min } : {}) };
};
export const TYPES = { action: "ActionData", feature: "FeatureData", talent: "TalentData", weapon: "WeaponData", armor: "ArmorData", gear: "GearData", effect: "EffectData", folk: "FolkData", class: "ClassData" };
export const SCHEMA = Object.fromEntries(Object.entries(TYPES).map(([t, c]) => [t, Object.fromEntries(Object.entries(D[c].defineSchema()).map(([k, v]) => [k, plain(v)]))]));
