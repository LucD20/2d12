// Run with: node tools/tests/run.mjs (or node tools/tests/t453.mjs)
// v0.0.686, the audit of v0.0.672 to v0.0.685 (archive/foundry-plans/audit-686-plan.md), tested by behaviour: A1 a "vs. the target" Effect kept per target;
// A2 Gang Up's flanking only with its Ignore part on; A3 a Critical row's Effect; A4 Low Blow's state from its rule; B1 Feint's Critical as the
// Effect item "Feinted (Critical)"; C1 the editor's Chosen switch.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href;
const ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");

globalThis.Hooks = { on() {}, off() {}, once() {} };
globalThis.Combat = class {};
globalThis.CONFIG = { time: {}, Canvas: { detectionModes: {} } };
globalThis.CONST = { KEYBINDING_PRECEDENCE: { PRIORITY: 1 } };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.foundry = {
  applications: { api: { ApplicationV2: class {}, DialogV2: {} }, ux: { TextEditor: { implementation: { enrichHTML: async h => h } } } },
  utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), randomID: () => "id_1" }
};
globalThis.game = {
  system: { version: "0.0.498" },
  user: { id: "gm", isGM: true, isActiveGM: true },
  settings: { register() {}, get: () => false },
  combat: null
};
globalThis.canvas = {
  grid: { size: 100, distance: 1, isSquare: true },
  tokens: { controlled: [], placeables: [], get: () => null },
  regions: { placeables: [] }
};
const FX = await import(ROOTURL + "module/effects.mjs"), CR = await import(ROOTURL + "module/condrules.mjs"), FL = await import(ROOTURL + "module/flanking.mjs");
const AU = await import(ROOTURL + "module/automation.mjs"), I = await import(ROOTURL + "module/inline.mjs");
const item = f => { const d = JSON.parse(fs.readFileSync(new URL(`packs/_source/effects/${f}.effect.json`, ROOTURL), "utf8")); return { ...d, uuid: `Compendium.twod12.effects.Item.${d._id}` }; };
let effSeq = 0;
function makeActor(uuid, name) {
  const list = [];
  const effects = Object.assign(list, { get: id => list.find(e => e.id === id) ?? null });
  return { uuid, name, isOwner: true, statuses: new Set(), system: {}, items: [], itemTypes: { action: [] }, effects,
    createEmbeddedDocuments: async (type, arr) => arr.map(d => { const f = d.flags?.twod12 ?? {}; const e = { id: `ef_${++effSeq}`, name: d.name, disabled: false, origin: d.origin ?? "", statuses: new Set(d.statuses ?? []), getFlag: (ns, k) => (ns === "twod12" ? f[k] : undefined) }; list.push(e); return e; }),
    deleteEmbeddedDocuments: async (type, ids) => { for (const id of ids) { const i = list.findIndex(e => e.id === id); if (i >= 0) list.splice(i, 1); } } };
}
const tob = makeActor("Actor.tob", "Tobin"), orcA = makeActor("Actor.orcA", "Orc A"), orcB = makeActor("Actor.orcB", "Orc B"), dur = makeActor("Actor.dur", "Durgan");
const map = new Map([tob, orcA, orcB, dur].map(a => [a.uuid, a]));
globalThis.fromUuidSync = u => map.get(u) ?? null;
const vsOf = a => a.effects.map(e => `${e.getFlag("twod12", "aimUuid")}=${e.getFlag("twod12", "value")}`).join(", ");

console.log("--- A1: a vs.-the-target Effect is kept per target");
const feint = structuredClone((await import("./_aimed.mjs")).AIMED); feint.uuid ??= `Compendium.twod12.effects.Item.${feint._id}`;
await FX.createEffect(tob, feint, { actorUuid: tob.uuid }, { aim: orcA.uuid, value: 2 });
await FX.createEffect(tob, feint, { actorUuid: tob.uuid }, { aim: orcB.uuid, value: 1 });
console.log("  Feint T3 on A, then T2 on B:", vsOf(tob));
const boonsVs = t => FX.resolveModifiers(tob, FX.modifierList(tob, new Set(["strike"]), [t]).filter(m => m.match).map(m => m.id)).sources.reduce((n, s) => n + (s.boons || 0), 0);
console.log("  a Strike vs A has", boonsVs(orcA), "Boons | vs B", boonsVs(orcB));
await FX.createEffect(tob, feint, { actorUuid: tob.uuid }, { aim: orcA.uuid, value: 1 });
console.log("  T2 on A again keeps the higher:", vsOf(tob));
const heckle = item("heckle-doomed");
await FX.createEffect(orcA, heckle, { actorUuid: tob.uuid }, { aim: dur.uuid });
await FX.createEffect(orcA, heckle, { actorUuid: "Actor.other" }, { aim: tob.uuid });
console.log("  two Hecklers on one creature, two targets:", orcA.effects.length, "Effects:", orcA.effects.map(e => e.getFlag("twod12", "aimUuid")).join(", "));

console.log("--- A2: Gang Up flanks only with its flanksWithAnyAlly part");
const gang = on => ({ uuid: `Item.gang${on}`, name: "Gang Up", type: "effect", system: { rules: [{ ruleType: "rolls", whoseRolls: "theirs", ...(on ? { flanksWithAnyAlly: true } : {}) }] } });
const g1 = makeActor("Actor.g1", "G1"), g0 = makeActor("Actor.g0", "G0");
await FX.createEffect(g1, gang(true), { actorUuid: g1.uuid }, null); await FX.createEffect(g0, gang(false), { actorUuid: g0.uuid }, null);
console.log("  on:", FL.flanksWithAny(g1), "| off:", FL.flanksWithAny(g0), "| no rule:", FL.flanksWithAny(dur));

console.log("--- A3 and B1: Feint's Critical, an Effect item in its Critical row");
const { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");
const crit = BASIC_ACTIONS.feint.versions[0].critical;
console.log("  the row's Effect chips:", I.tierEffectChips(crit).length, "| its conditions:", I.tierConditionChips(crit).length);
const nr = item("feinted-critical");
await FX.createEffect(orcB, nr, { actorUuid: tob.uuid }, null);
console.log("  Feinted (Critical): no Reactions vs Tobin", CR.reactionsOffVs(orcB, tob.uuid), "| vs Durgan", CR.reactionsOffVs(orcB, dur.uuid), "| ends", nr.system.ends.duration?.until);
console.log("  no code builds it:", !fs.readFileSync(new URL("module/effects.mjs", ROOTURL), "utf8").includes("applyFeintNoReactions") && !fs.readFileSync(new URL("module/damage.mjs", ROOTURL), "utf8").includes("applyFeintNoRx"));

console.log("--- A4: a second use reads its rule's target state");
const st = { b: { bloodied: true }, s: { strained: true }, n: {} };
for (const g of ["eitherBefore", "bloodiedBefore", "strainedBefore", ""]) console.log(`  ${g || "(none)"}: Bloodied`, AU.stateMet(g, st.b), "| Strained", AU.stateMet(g, st.s), "| neither", AU.stateMet(g, st.n));
const lb = JSON.parse(fs.readFileSync(new URL("../../book/cards/stage0/scoundrel.json", ROOTURL), "utf8"));
const find = o => (o && typeof o === "object") ? (Array.isArray(o) ? o.map(find).find(Boolean) : (o.secondUseOf ? o : Object.values(o).map(find).find(Boolean))) : null;
const { lineState } = await import(ROOTURL + "module/hooks.mjs");
console.log("  Low Blow's rule asks:", lineState(find(lb)));

console.log("--- C1: the editor's Chosen switch");
const fs2 = fs.readFileSync(new URL("module/fxsheet.mjs", ROOTURL), "utf8");
console.log("  a switch for chosen:", src("module/fxlines.mjs").includes("R.LIMIT_FLAGS.map(k => L(k") && src("module/fxrules.mjs").includes('"chosenWhenApplied", "firstSquareOnly"'), "| Staggered's item has it:", JSON.parse(fs.readFileSync(new URL("packs/_source/conditions/staggered.effect.json", ROOTURL), "utf8")).system.rules.some(r => r.ruleType === "limits" && r.chosenWhenApplied));
