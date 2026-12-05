// Run with: node tools/tests/run.mjs (or node tools/tests/t450.mjs)
// v0.0.683, the Scoundrel's Foundry pass, version 3 (foundry/scoundrel-foundry-plan.md): E6, Take the Opening's trigger (the moment allyStrikeState:
// an ally's [Strike] makes the target Bloodied or Strained, this blow and not before); Feint's Boon as the Effect item "Feint (Boon)" (Lucas
// approved), applied from its Tier text as a no-damage Tier's Effect; a "vs. the target" Effect ends only on an Action against that creature.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const src = n => fs.readFileSync(new URL(n, ROOTURL), "utf8");
const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), escapeHTML: s => String(s), mergeObject: (a, b) => ({ ...a, ...b }) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class {};
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {}, TextEditor: { enrichers: [] }, statusEffects: [], specialStatusEffects: { BLIND: "blind" } };
globalThis.game = { settings: { get: () => false }, user: { isGM: true, id: "u", targets: new Set() }, items: [], packs: [], actors: [], combat: null };
globalThis.ui = { notifications: { info() {}, warn() {} } };
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");
CONFIG.TWOD12 = TWOD12;
const M = await import(ROOTURL + "module/moment.mjs");
console.log("--- E6, Take the Opening");
console.log("  the moment:", JSON.stringify(M.MOMENTS.allyStrikeState), "| its words:", TWOD12.moments.allyStrikeState);
const no = { bloodied: false, strained: false }, bl = { bloodied: true, strained: false }, st = { bloodied: false, strained: true }, both = { bloodied: true, strained: true };
console.log("  became Bloodied:", M.becameState(no, bl), "| Strained:", M.becameState(no, st), "| already Bloodied, now Strained:", M.becameState(bl, both), "| already Bloodied, still:", M.becameState(bl, bl), "| nothing:", M.becameState(no, no));
console.log("  State Bloodied only: Strained", M.becameState(no, st, "bloodied"), "| Bloodied", M.becameState(no, bl, "bloodied"), "| a Minion (no state):", M.becameState(null, bl));
const mo = src("module/moment.mjs"), dm = src("module/damage.mjs");
console.log("  wiring: damage passes the state before", dm.includes("state: stateAfter, before: stateBefore"), "| the moment opens on a Strike that made it so", mo.includes('dealt > 0 && from?.strike && becameState(extra.before, extra.state) ? ["allyStrikeState"]'),
  "| the Reaction reads it", mo.includes("if (def.became) { if (!becameState(ev.before, ev.state, S)) continue; }"), "| the source is the owner's ally", mo.includes("if (def.sourceSide && !(ev.source?.actor && sideOk(def.sourceSide,"));
console.log("  sides: an ally's source", M.sideOk("ally", 1, 1, false), "| an enemy's", M.sideOk("ally", 1, -1, false), "| the subject an enemy", M.sideOk("enemy", 1, -1, false));
const to = JSON.parse(src("packs/_source/actions/take-the-opening.action.json")).system;
console.log("  the card:", to.moment, to.momentTarget, "threat", to.momentThreat, "| its 1 Boon:", to.rules[0].filter.all.join(), to.rules[0].bb.boons, "| automation", to.automation);
console.log("--- Feint (Boon), an Effect item");
const fb = JSON.parse(src("packs/_source/effects/feint-boon.effect.json")).system;
console.log("  self", fb.selfApplied, "| valued", fb.valued, "| vs", fb.rules[0].vs, "| byValue", fb.rules[0].bb.byValue, "| needs", fb.rules[0].filter.all.join(), "| ends", fb.ends.time.mode, fb.ends.action.filter.all.join());
const I = await import(ROOTURL + "module/inline.mjs"), { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");
const v = BASIC_ACTIONS.feint.versions[0];
console.log("  its Tiers carry it:", I.tierEffectChips(v.x2).length, I.tierEffectChips(v.x3)[0]?.includes("value:2"), "| none on a Tier 1:", I.tierEffectChips(v.x1).length, "| a chip after a movement waits:", I.tierEffectChips("@Move[pushed|distance:1] then @Effect[X]").length);
console.log("  no code builds it:", !src("module/effects.mjs").includes("applyFeintEffect") && !src("module/actions.mjs").includes("applyFeintEffect"), "| a no-damage Tier's Effect applies:", src("module/inline.mjs").includes('if (ef) return handleInline("Effect", parseInline("Effect", ef[1]), ctx);'));
console.log("  its end against the same creature:", src("module/effects.mjs").includes("ends = normEnds({ ...ends, action: { ...ends.action, targetUuid: over.vsTarget } })"));
