// Run with: node tools/tests/run.mjs (or node tools/tests/t451.mjs)
// v0.0.684, the Scoundrel's Foundry pass, version 3 (foundry/scoundrel-foundry-plan.md): E7, Heckle's Interrupt. The moment wouldUse (an enemy within
// N would use an Action; momentFreq: which Frequencies, momentHears: its target must hear you), held in useAction after the AP and before the roll;
// the Effect "Heckle (Doomed)" put on the user against one of the held Action's targets (an @Effect chip's vs:held); and an @Effect chip's value:
// (Feint's and Needling Word's Tier 3 had lost it: only @Condition read it).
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
const M = await import(ROOTURL + "module/moment.mjs"), I = await import(ROOTURL + "module/inline.mjs");
console.log("--- the moment");
console.log("  wouldUse:", JSON.stringify(M.MOMENTS.wouldUse), "| its words:", TWOD12.moments.wouldUse);
console.log("  Frequencies [round, encounter]: round", M.freqOk(["round", "encounter"], "round"), "| encounter", M.freqOk(["round", "encounter"], "encounter"), "| at-will", M.freqOk(["round", "encounter"], "atwill"), "| none set", M.freqOk(["round", "encounter"], ""), "| no list: any", M.freqOk([], "atwill"), M.freqOk(undefined, ""));
const has = (text, ...bits) => { let i = 0; for (const b of bits) { i = text.indexOf(b, i); if (i < 0) return false; i += b.length; } return true; };   // v0.0.686 (the audit, E1): key names in order, not exact lines
const mo = src("module/moment.mjs"), ac = src("module/actions.mjs"), il = src("module/inline.mjs");
console.log("  the Reaction filters on it:", has(mo, "def.use", "freqOk(item.system.momentFreq, ev.freq)"), "| hears you:", has(mo, "item.system.momentHears", "hears(", "can't hear you"),
  "| an Interrupt held:", has(mo, "export async function useMoment", 'kinds: ["wouldUse"]', 'only: "interrupt"', "hold: true", "heldTargets"));
console.log("  the targets carried: the row", has(mo, "function rowState", "heldTargets: ev.heldTargets"), "| the run", has(mo, "async function resolveStack", "heldTargets: r.heldTargets"), "| the use", has(mo, "export async function runHere", "heldTargets: data.heldTargets"), "| the card's flag", has(ac, "triggerUuid: opts.triggerUuid", "heldTargets: opts.heldTargets"), "| the chain", has(ac, "runAfter(", "heldTargets: opts.heldTargets"));
const hold = ac.indexOf("await M.useMoment(actor, item,"), spend = ac.indexOf("if (apCost > 0 && !(await spendAP("), roll = ac.indexOf("const fxm = resolveModifiers(actor, data.fx");
console.log("  useAction holds after the AP and before the roll:", spend > 0 && hold > spend && roll > hold, "| not a Reaction:", has(ac, "game.combat?.started", "!it.reaction", "!opts.asReaction", "M.useMoment("), "| what it gained joins the roll:", has(ac, "M.useMoment(", "gained", "data.fx = ["));
console.log("--- the chips");
const e1 = I.parseInline("Effect", "x|who:targets|value:2"), e2 = I.parseInline("Effect", "x|who:targets|vs:held"), e3 = I.parseInline("Effect", "x|value:pow");
console.log("  value:2", e1.value, "| vs:held", e2.vs, "| a formula", JSON.stringify(e3.exprs), "| a Condition's value still", I.parseInline("Condition", "riled|value:1|rounds:1").value);
console.log("  vs:held picks one of the held targets:", has(il, 'cfg.vs === "held"', "heldTargets", "vsTarget: one.actorUuid"));
console.log("--- the cards");
const hk = JSON.parse(src("packs/_source/actions/heckle.action.json")).system, hd0 = JSON.parse(src("packs/_source/effects/heckle-doomed.effect.json")).system;
const FXR = await import(ROOTURL + "module/fxrules.mjs"), hd = { ...hd0, rules: hd0.rules.map(FXR.normRule), ends: FXR.normEnds(hd0.ends) };   // v0.0.738: stored sparse
console.log("  Heckle:", hk.reactionKind, hk.moment, "within", hk.momentRange, "| of", hk.momentFreq.join(), "| hears", hk.momentHears, "| on", hk.momentTarget, "| automation", hk.automation);
console.log("  its chain:", hk.versions[0].after.replace(/Compendium\.[\w.]+/, "…"));
console.log("  Heckle (Doomed): doomed", hd.rules[0].bb.doomed, "| vs", hd.rules[0].vs, "| any Action:", !hd.rules[0].filter.all.length, "| ends", hd.ends.time.mode, hd.ends.action.filter.all.join(), "| self", !!hd.selfApplied);
const fb = JSON.parse(src("packs/_source/actions/feint.action.json")).system.versions[0];
console.log("  Feint's Tier 3 carries its value:", I.parseInline("Effect", I.tierEffectChips(fb.x3)[0].slice(8, -1)).value);
