// Run with: node tools/tests/run.mjs (or node tools/tests/t499.mjs)
// v0.0.742 (the Effects engine, Stage 6): the applier passes context. An applied Effect stores what gave it (flags.twod12.context: origin, action,
// tier, ap, traits; effects.mjs contextFrom); each sender passes its part (origin.ctx); its rules read it as facts (context:tier:N, context:ap:N,
// context:trait:x) and as @context.k in a formula; rulesOfKind's entries carry it; the dock card names the Action and its Tier.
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
globalThis.game = { system: { version: "0.0.742" }, user: { id: "gm", isGM: true, isActiveGM: true }, settings: { register() {}, get: () => false }, combat: null };
globalThis.canvas = { grid: { size: 100, distance: 1, isSquare: true }, tokens: { controlled: [], placeables: [], get: () => null }, regions: { placeables: [] } };
const FX = await import(ROOTURL + "module/effects.mjs"), RQ = await import(ROOTURL + "module/rulequery.mjs"), F = await import(ROOTURL + "module/fxrules.mjs");
const item = f => { const d = JSON.parse(fs.readFileSync(new URL(`packs/_source/effects/${f}.effect.json`, ROOTURL), "utf8")); return { ...d, uuid: `Compendium.twod12.effects.Item.${d._id}` }; };
let effSeq = 0;
function makeActor(uuid, name) {
  const list = [];
  const effects = Object.assign(list, { get: id => list.find(e => e.id === id) ?? null });
  return { uuid, name, isOwner: true, statuses: new Set(), system: {}, items: [], itemTypes: { action: [] }, effects,
    createEmbeddedDocuments: async (type, arr) => arr.map(d => { const f = d.flags?.twod12 ?? {}; const e = { id: `ef_${++effSeq}`, name: d.name, disabled: false, origin: d.origin ?? "", statuses: new Set(d.statuses ?? []), flags: { twod12: f }, getFlag: (ns, k) => (ns === "twod12" ? f[k] : undefined), setFlag: async (ns, k, v) => { f[k] = v; } }; list.push(e); return e; }),
    deleteEmbeddedDocuments: async (type, ids) => { for (const id of ids) { const i = list.findIndex(e => e.id === id); if (i >= 0) list.splice(i, 1); } } };
}
const tob = makeActor("Actor.tob", "Tobin"), orc = makeActor("Actor.orc", "Orc Warrior"), a2 = makeActor("Actor.a2", "Durgan"), a3 = makeActor("Actor.a3", "Sera");
const map = new Map([tob, orc, a2, a3].map(a => [a.uuid, a]));
globalThis.fromUuidSync = u => map.get(u) ?? null;

console.log("--- contextFrom: what each kind of sender passes");
const show = c => JSON.stringify(c);
console.log("  nothing:", show(FX.contextFrom(null)));
console.log("  an origin with no ctx (an aura, a Zone with none):", show(FX.contextFrom({ actorUuid: "Actor.tob" })));
console.log("  srcName and traits only (an older sender):", show(FX.contextFrom({ actorUuid: "Actor.tob", srcName: "Snap Shot: Critical", traits: ["weapon", "ranged"] })));
console.log("  a no-roll Version (no Tier):", show(FX.contextFrom({ actorUuid: "Actor.tob", srcName: "Raise Shield", ctx: { action: "Raise Shield", ap: 1, traits: new Set(["weapon"]) } })));
console.log("  a Tier 3 (Feint):", show(FX.contextFrom({ actorUuid: "Actor.tob", ctx: { action: "Feint", tier: 3, ap: 1, traits: ["focus", "mind"] } })));
console.log("  a damage row (Tier 2, AP from the card):", show(FX.contextFrom({ actorUuid: "Actor.orc", srcName: "Brutal Swing", ctx: { action: "Brutal Swing", tier: 2, ap: "2", traits: ["weapon", "strike"] } })));
console.log("  a 0 AP Reaction keeps AP 0; a Tier above 3 caps:", show(FX.contextFrom({ ctx: { tier: 5, ap: 0 } })));

console.log("--- each sender passes its context (origin.ctx)");
const senders = [
  ["actions.mjs, a no-roll Version", "module/actions.mjs", /applyEffects\(auto, isSelf[^\n]*ctx: \{ action: item\.name, ap: version\.ap, traits/],
  ["actions.mjs, a Tier's effects", "module/actions.mjs", /const how = t => \(\{ \.\.\.how0, ctx: \{ action: item\.name, tier: t, ap: version\.ap/],
  ["actions.mjs, a no-damage Tier's chips name the Tier", "module/actions.mjs", /applyConditionChip\(chip, \{ targets: uuids\.map[^\n]*message: cmsg, tier: t \}/],
  ["actions.mjs, Raise Shield", "module/actions.mjs", /createEffect\(actor, fxItem, \{ \.\.\.originInfo\(actor\.uuid\), srcName: item\.name, ctx: \{/],
  ["actions.mjs, the damage card keeps the AP", "module/actions.mjs", /traits: f\.traits \?\? \[\], ap: f\.ap, srcId/],
  ["ccdamage.mjs, a row's Tier", "module/ccdamage.mjs", /ctx: \{ action: s\.name \?\? "", tier: Number\(r\.tier\) \|\| 0, ap: s\.ap/],
  ["damage.mjs, the card's (5 senders)", "module/damage.mjs", /cardOrigin\(f, /g],
  ["inline.mjs, an @Effect chip (2 senders)", "module/inline.mjs", /ctx: chipContext\(ctx, origin\)/g],
  ["inline.mjs, an @Condition chip", "module/inline.mjs", /ctx: chipContext\(ctx, src\)/],
  ["ccdamage.mjs, a row's Conditions take its context", "module/ccdamage.mjs", /applyConditionChip\(chip, \{[^\n]*context: origin\.ctx \}/],
  ["template.mjs, a placed Zone keeps it (2 kinds)", "module/template.mjs", /ctx: zctx/g],
  ["zone.mjs, a Zone's Effects", "module/zone.mjs", /\.\.\.\(w\.zone\.ctx \? \{ ctx: w\.zone\.ctx \} : \{\}\)/],
  ["areafx.mjs, an [HT]'s Effect", "module/areafx.mjs", /\.\.\.\(area\.zone\?\.ctx \? \{ ctx: area\.zone\.ctx \} : \{\}\)/],
  ["effects.mjs, stored on the applied Effect", "module/effects.mjs", /context: contextFrom\(origin\)/]
];
for (const [what, f, re] of senders) console.log(`  ${what}:`, re.global ? (src(f).match(re) ?? []).length : re.test(src(f)));

console.log("--- stored on the applied Effect (Tobin's Feint, Tier 3, on an Orc Warrior)");
const feint = item("feint-boon");
await FX.createEffect(tob, feint, { actorUuid: tob.uuid, ctx: { action: "Feint", tier: 3, ap: 1, traits: ["focus", "mind"] } }, { vsTarget: orc.uuid, value: 2 });
const fe = tob.effects[0];
console.log("  context:", show(fe.getFlag("twod12", "context")), "| value:", fe.getFlag("twod12", "value"));
console.log("  the dock card's From Action:", JSON.stringify(FX.actOf(fe)));
console.log("  srcName wins when given:", JSON.stringify(FX.actOf({ getFlag: (ns, k) => ({ srcName: "Snap Shot", context: { action: "x", tier: 2 } })[k] })), "| no Tier:", JSON.stringify(FX.actOf({ getFlag: (ns, k) => ({ srcName: "Raise Shield", context: { tier: 0 } })[k] })));
const ent = RQ.rulesOfKind(tob, "act");
console.log("  rulesOfKind entries carry it:", ent.length, ent.map(x => `${x.context.action} T${x.context.tier}`).join(", "));
console.log("  a passive's context:", show(RQ.contextOf({ passive: true })));

console.log("--- facts and @context");
console.log("  contextFacts:", F.contextFacts(fe.getFlag("twod12", "context")).join(", "));
console.log("  contextFacts of none / AP null:", JSON.stringify(F.contextFacts(null)), JSON.stringify(F.contextFacts({ tier: 0, ap: null, traits: [] })));
console.log("  factsOf with a context:", [...RQ.factsOf(tob, { context: { tier: 2, ap: 2 } }).has].filter(k => k.startsWith("context:")).join(", "), "| without:", [...RQ.factsOf(tob).has].filter(k => k.startsWith("context:")).length);
console.log("  @context.tier on the Feint:", RQ.numberOf("@context.tier", { actor: tob, effect: fe }), "| @context.ap * 2 + 1:", RQ.numberOf("@context.ap * 2 + 1", { actor: tob, effect: fe }), "| given wins:", RQ.numberOf("@context.tier", { actor: tob, effect: fe, context: { tier: 1 } }), "| no effect:", RQ.numberOf("@context.tier + 5", { actor: tob }));

console.log("--- a rule with when: [\"context:tier:3\"] opens only from a Tier 3");
const gated = structuredClone(feint);
gated.name = "Test (Tier 3 only)"; gated.uuid = "Compendium.twod12.effects.Item.testT3"; gated.system.selfApplied = false;
gated.system.rules = [{ id: "r1", kind: "act", bb: { on: true, boons: 1 }, gate: { when: ["context:tier:3"] } }, { id: "r2", kind: "act", bb: { on: true, banes: 1 }, gate: { when: [{ not: "context:trait:fire" }] } }];
for (const [a, tier, traits] of [[a2, 2, ["fire"]], [a3, 3, ["mind"]]]) {
  await FX.createEffect(a, gated, { actorUuid: tob.uuid, ctx: { action: "Test", tier, ap: 2, traits } });
  const on = RQ.rulesOfKind(a, "act").map(x => x.rule.id), all = RQ.rulesOfKind(a, "act", { withInactive: true }).filter(x => x.inactive).map(x => `${x.rule.id}: ${x.why}`);
  console.log(`  ${a.name}, Tier ${tier} [${traits}]: on [${on.join(", ")}]; off: ${all.join(" | ") || "none"}`);
}
console.log("  the words:", F.termWords("context:tier:3", "sum"), "/", F.termWords("context:ap:2", "clause"), "/", F.termWords({ not: "context:trait:fire" }, "clause"));
console.log("  normWhen keeps them:", JSON.stringify(F.normWhen(["context:tier:3", "context:ap:0", { gte: ["esc", 2] }])));
console.log("  a rule with no when ignores the context (parity):", RQ.rulesOfKind(tob, "act").length === 1);
