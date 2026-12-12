// Run with: node tools/tests/run.mjs (or node tools/tests/t359.mjs)
// v0.0.610: Per-source Guard Effects (`value.stat: "guard"`, `ends.higherGuard`, parallel Guard damage, HUD pill value, sheet Guard +/-).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Combat = class {};
globalThis.CONFIG = { statusEffects: [], twod12: {} };
globalThis.Hooks = { on() {}, once() {} };
globalThis.game = { combat: null, user: { id: "u", isGM: true, isActiveGM: true }, items: [], packs: new Map(), actors: [], settings: { get: () => false }, socket: { emit() {} } };
globalThis.fromUuidSync = () => null;

const R = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const G = await import(ROOTURL + "module/guard.mjs");
const FS = await import(ROOTURL + "module/fxsheet.mjs");
const FX = await import(ROOTURL + "module/effects.mjs");

console.log("--- 1. fxrules.mjs: value.stat = guard & ends.higherGuard");
const gRule = R.normRule({ ruleType: "stats", stat: "guard", amount: "2 + @origin.pow" });
const gEnds = R.normEnds({ duration: { until: "rounds", rounds: 1 }, theyGainHigherGuard: true });
console.log("guard stat:", gRule.stat, "| amount:", gRule.amount, "| empty:", R.isEmptyRule(gRule), "| blank empty:", R.isEmptyRule({ ruleType: "stats", stat: "guard", amount: "" }));
console.log("sentence:", R.plainText(R.sentence(gRule)));
console.log("label:", R.ruleLabel(gRule));
console.log("ends summary:", R.endsSummaries(gEnds).theyGainHigherGuard, "| endsSentence:", R.endsSentence(gEnds));

console.log("--- 2. fxsheet.mjs: Guard stat & higherGuard Ends render cleanly");
const html = FS.fxTabHtml({ host: "effect", rules: [gRule], ends: gEnds, sel: 0, hover: "", desc: "", autoHover: true, rulesOn: true, help: false });
console.log("renders Guard option:", html.includes(">Guard<"), "| renders higherGuard:", html.includes("they gain a higher Guard"), "| no NaN/undefined:", !/\b(NaN|undefined)\b/.test(html));

console.log("--- 3. guard.mjs pure math: Lucas's Cinder Mantle + Lay On Hands scenario");
const eLoh = { id: "loh", guardLeft: 8, higherGuard: false };
const eCm = { id: "cm", guardLeft: 4, higherGuard: true };
const after4 = G.damageGuardEffects([eLoh, eCm], 4);
console.log("8 & 4 take 4 dmg -> updates:", JSON.stringify(after4.updates), "| deleted:", JSON.stringify(after4.deleted), "| maxLeft:", after4.maxLeft);
const after2More = G.damageGuardEffects([{ id: "loh", guardLeft: 4 }], 2);
console.log("4 takes 2 dmg -> updates:", JSON.stringify(after2More.updates), "| maxLeft:", after2More.maxLeft);
const after3More = G.damageGuardEffects([{ id: "loh", guardLeft: 2 }], 3);
console.log("2 takes 3 dmg -> deleted:", JSON.stringify(after3More.deleted), "| maxLeft:", after3More.maxLeft);
console.log("higherGuardEndedIds(gain 4 vs CM 4):", JSON.stringify(G.higherGuardEndedIds([eLoh, eCm], 4)));
console.log("higherGuardEndedIds(gain 6 vs CM 4):", JSON.stringify(G.higherGuardEndedIds([eLoh, eCm], 6)));
console.log("higherGuardEndedIds(gain 6, exclude cm):", JSON.stringify(G.higherGuardEndedIds([eLoh, eCm], 6, "cm")));

console.log("--- 4. rulequery.mjs + effects.mjs live lifecycle");
const mkActor = (pow = 2) => {
  const effs = [];
  let seq = 1;
  const wrap = obj => ({
    ...obj, id: obj.id ?? `e${seq++}`, disabled: !!obj.disabled,
    getFlag: (ns, k) => obj.flags?.[ns]?.[k]
  });
  const a = {
    id: "a1", uuid: "Actor.a1", name: "Pyra", type: "character", isOwner: true,
    system: { powerMod: pow, weaponMod: 1, signatureMod: pow, guard: 0, apGuard: 0, attributes: { body: 1, mind: 2, appeal: 1, instinct: 1 }, stage: 0 },
    items: [], itemTypes: {},
    get effects() { return Object.assign(effs, { get: id => effs.find(x => x.id === id) }); },
    async update(u) { if ("system.guard" in u) this.system.guard = u["system.guard"]; if ("system.apGuard" in u) this.system.apGuard = u["system.apGuard"]; },
    async createEmbeddedDocuments(type, docs) {
      const made = docs.map(d => wrap(JSON.parse(JSON.stringify(d))));
      effs.push(...made);
      return made;
    },
    async deleteEmbeddedDocuments(type, ids) {
      for (const id of ids) { const i = effs.findIndex(x => x.id === id); if (i >= 0) effs.splice(i, 1); }
    },
    async updateEmbeddedDocuments(type, updates) {
      for (const u of updates) {
        const e = effs.find(x => x.id === u._id);
        if (e && "flags.twod12.guardLeft" in u) e.flags.twod12.guardLeft = u["flags.twod12.guardLeft"];
      }
    }
  };
  return a;
};
const pyra = mkActor(2);
globalThis.fromUuidSync = u => (u === pyra.uuid ? pyra : null);
const cmItem = {
  uuid: "Item.cm", name: "Cinder Mantle", img: "icons/svg/fire.svg", type: "effect",
  system: {
    hasValue: false, isCondition: false, appliedToUser: true, where: "onCreature",
    rules: [
      R.normRule({ ruleType: "stats", stat: "guard", amount: "2 + @origin.pow" }),
      R.normRule({ ruleType: "stats", stat: "resistance", subtype: "Fi", amount: "2 + @origin.pow" })
    ],
    ends: gEnds, ifAppliedAgain: R.normIfAppliedAgain({})
  }
};
const cmFx = await FX.createEffect(pyra, cmItem, { actorUuid: pyra.uuid });
console.log("Cinder Mantle created (Pow +2): guardLeft =", RQ.effectGuardLeft(cmFx), "| actor.system.guard =", pyra.system.guard, "| polarity =", RQ.effectPolarity(cmFx));

// Gain lower/equal Guard (4) -> Cinder Mantle stays, Lay On Hands 4 added
await FX.grantGuardEffect(pyra, 4, { name: "Minor Ward" });
console.log("after Minor Ward 4: active =", pyra.effects.map(e => `${e.name}:${RQ.effectGuardLeft(e)}`).join(", "), "| system.guard =", pyra.system.guard);

// Gain higher Guard (8 from Lay On Hands) -> Cinder Mantle (ends.higherGuard) ends, Minor Ward (no higherGuard) stays, system.guard = 8
await FX.grantGuardEffect(pyra, 8, { name: "Lay On Hands" });
console.log("after Lay On Hands 8: active =", pyra.effects.map(e => `${e.name}:${RQ.effectGuardLeft(e)}`).join(", "), "| system.guard =", pyra.system.guard);

// Take 4 Guard damage -> Minor Ward (4 -> 0) deleted, Lay On Hands (8 -> 4) survives
const dmgRes = await FX.applyGuardDamage(pyra, 4);
await FX.syncActorGuard(pyra);
console.log("after 4 dmg: active =", pyra.effects.map(e => `${e.name}:${RQ.effectGuardLeft(e)}`).join(", "), "| maxLeft =", dmgRes.maxLeft, "| system.guard =", pyra.system.guard);

console.log("--- 5. HUD, sheet, and damage wiring checks");
console.log("hud.mjs reads guardLeft:", src("module/hud.mjs").includes('e.getFlag?.(F, "guardLeft")'),
  "| pcsheet.mjs shows guardLeft:", src("module/pcsheet.mjs").includes('e?.getFlag?.(F, "guardLeft")'),
  "| damage.mjs calls applyGuardDamage:", src("module/damage.mjs").includes("applyGuardDamage(actor, g.taken)"),
  "| actor-sheets.mjs routes +/-:", src("module/actor-sheets.mjs").includes("grantGuardEffect(this.actor, own + step"),
  "| ccdamage.mjs restores guardFx on Undo:", src("module/ccdamage.mjs").includes("if (r.applied.guardFx?.length && actor.isOwner)"));

console.log("--- 6. endsWithEncounter (v0.0.611): EoT, rounds, Fading, EoE, Guard, Lingering end; keepAfterCombat / untimed / Wound / Exhausted stay");
const fxOf = (flags = {}, extra = {}) => ({ flags: { twod12: flags }, statuses: new Set(extra.statuses ?? []), getFlag: (ns, k) => flags[k] });
console.log("EoT:", RQ.endsWithEncounter(fxOf({ duration: { until: "endOfTurn" } })),
  "| rounds:", RQ.endsWithEncounter(fxOf({ duration: { until: "rounds", rounds: 2 } })),
  "| Fading:", RQ.endsWithEncounter(fxOf({ duration: { until: "fading", rounds: 2 } })),
  "| EoE:", RQ.endsWithEncounter(fxOf({ duration: { until: "endOfEncounter" } })),
  "| Guard:", RQ.endsWithEncounter(fxOf({ guardLeft: 4 })),
  "| Lingering:", RQ.endsWithEncounter(fxOf({ rules: [R.normRule({ ruleType: "atMoment", moment: "turnEnd", does: "damage", dice: "1d6", pool: "B" })] })));
console.log("keepAfterCombat (on 2 rounds):", RQ.endsWithEncounter(fxOf({ duration: { until: "rounds", rounds: 2 }, ends: R.normEnds({}), keepsAfterEncounter: true })),
  "| untimed (hours/Rest):", RQ.endsWithEncounter(fxOf({ duration: { until: "" }, ends: R.normEnds({}) })),
  "| Wound:", RQ.endsWithEncounter(fxOf({ wound: true, duration: { until: "rounds" } })),
  "| Exhausted:", RQ.endsWithEncounter(fxOf({ duration: { until: "rounds" } }, { statuses: ["exhausted"] })));
console.log("fxsheet renders keepAfterCombat:", FS.fxTabHtml({ host: "effect", rules: [], ends: {}, add: "@ends" }).includes("Doesn't end at the end of the encounter"),
  "| escalation.mjs uses endsWithEncounter:", src("module/escalation.mjs").includes("filter(e => endsWithEncounter(e) || noDuration(e))"));
