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
const has = (text, ...bits) => { let i = 0; for (const b of bits) { i = text.indexOf(b, i); if (i < 0) return false; i += b.length; } return true; };   // v0.0.686 (the audit, E1): key names in order, not exact lines
const mo = src("module/moment.mjs"), dm = src("module/damage.mjs");
console.log("  wiring: damage passes the state before", has(dm, "stateBefore", "landedMoment", "before: stateBefore"), "| the moment opens on a Strike that made it so", has(mo, "from?.strike", "becameState(extra.before, extra.state)", '"allyStrikeState"'),
  "| the Reaction reads it", has(mo, "def.became", "becameState(ev.before, ev.state, S)"), "| the source is the owner's ally", has(mo, "def.sourceSide", "sideOk(def.sourceSide"));
console.log("  sides: an ally's source", M.sideOk("ally", 1, 1, false), "| an enemy's", M.sideOk("ally", 1, -1, false), "| the subject an enemy", M.sideOk("enemy", 1, -1, false));
const to = JSON.parse(src("packs/_source/actions/take-the-opening.action.json")).system;
console.log("  the card:", to.moment, to.momentTarget, "threat", to.momentThreat, "| its 1 Boon:", JSON.stringify(to.rules[0].when), to.rules[0].boonsAndBanes.boons, "| automation", to.automation);
console.log("--- Feint (Boon), an Effect item");
const fb = JSON.parse(src("packs/_source/effects/feint-boon.effect.json")).system;
console.log("  self", fb.appliedToUser, "| valued", fb.hasValue, "| when", JSON.stringify(fb.rules[0].when), "| timesValue", fb.rules[0].boonsAndBanes.timesValue, "| ends", fb.ends.duration?.until, JSON.stringify(fb.ends.theyUseAction));
const I = await import(ROOTURL + "module/inline.mjs"), { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");
const v = BASIC_ACTIONS.feint.versions[0];
console.log("  its Tiers carry it:", I.tierEffectChips(v.x2).length, I.tierEffectChips(v.x3)[0]?.includes("value:2"), "| none on a Tier 1:", I.tierEffectChips(v.x1).length, "| a chip after a movement waits:", I.tierEffectChips("@Move[pushed|distance:1] then @Effect[X]").length);
console.log("  no code builds it:", !src("module/effects.mjs").includes("applyFeintEffect") && !src("module/actions.mjs").includes("applyFeintEffect"), "| a no-damage Tier's Effect applies:", has(src("module/inline.mjs"), "@Effect", 'handleInline("Effect", parseInline("Effect"'));
console.log("  its end against the same creature: by behaviour in t453 (A1)");
