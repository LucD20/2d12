// Run with: node tools/tests/run.mjs (or node tools/tests/t446.mjs)
// v0.0.678, the Scoundrel's Foundry pass, version 2 (foundry/scoundrel-foundry-plan.md section 4; Lucas: "1. Yes 2. Now 3. First one"): the extensions
// E3 ([Boons] in a Bonus Damage: Dirty Fighting), E4 (__light: "with a Light weapon"), E5 (ign.flankAny: Gang Up), E8 (againOf: Low Blow's second use),
// E9 (the Bloodied/Strained target state and card line), E10 (a self-applied "vs. the target" rule takes the Action's target: Needling Word).
const ROOTURL = new URL("../../", import.meta.url).href;
const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), escapeHTML: s => String(s), mergeObject: (a, b) => ({ ...a, ...b }) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class { static create() {} };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {}, TextEditor: { enrichers: [] }, statusEffects: [], specialStatusEffects: { BLIND: "blind" } };
globalThis.game = { settings: { get: () => false }, user: { isGM: true, id: "u", targets: new Set() }, items: [], packs: [], actors: [], combat: null };
globalThis.ui = { notifications: { info() {}, warn() {} } };
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");
CONFIG.TWOD12 = TWOD12;
const B = await import(ROOTURL + "module/bonus.mjs"), R = await import(ROOTURL + "module/fxrules.mjs"), RR = await import(ROOTURL + "module/roundrules.mjs");
const A = await import(ROOTURL + "module/automation.mjs"), SL = await import(ROOTURL + "module/statelines.mjs"), E = await import(ROOTURL + "module/effects.mjs");
console.log("--- E3, [Boons]");
for (const n of [undefined, 0, 1, 2, 4]) console.log(`  [Boons]d4! with ${n === undefined ? "no roll yet" : `${n} Boons`}:`, JSON.stringify(B.boonsDamage("[Boons]d4!", n)));
console.log("  not a [Boons] damage:", B.boonsDamage("1d6", 3), "| [Mod] gone first:", B.boonsDamage(null, 2));
console.log("  counted Boons: 3 Boons 1 Bane", B.countedBoons({ bo: 3, ba: 1 }), "| 1 Boon 2 Banes", B.countedBoons({ bo: 1, ba: 2 }), "| none", B.countedBoons({}));
console.log("--- E4, a Light weapon");
console.log("  the term (v0.0.750):", R.whenText(["weapon:property:light"]), "| its stage 4 words:", R.plainText(R.sentence({ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["weapon:property:light"] })));
console.log("--- E5, Gang Up");
const C = (i, j) => [{ i, j }], T0 = C(5, 5);
const ally = [{ name: "across from you", cells: C(5, 6) }, { name: "beside it", cells: C(3, 5) }];
console.log("  partners, normal:", RR.flankPartners(C(5, 4), T0, ally).map(x => x.name).join(", ") || "none", "| with Gang Up:", RR.flankPartners(C(5, 4), T0, ally, true).map(x => x.name).join(", "));
const gu = R.normRule({ ruleType: "rolls", whoseRolls: "theirs", flanksWithAnyAlly: true });
console.log("  the rule keeps it:", gu.flanksWithAnyAlly, "| its sentence:", R.sentence(gu));
console.log("--- E8, Low Blow");
const names = new Set(["dirty fighting"]);
for (const [w, o] of [["another target, Strained", { targetUuid: "B", targetHurt: true, firstTargets: ["A"] }], ["the first target again", { targetUuid: "A", targetHurt: true, firstTargets: ["A"] }], ["another target, unhurt", { targetUuid: "B", targetHurt: false, firstTargets: ["A"] }], ["the second use spent", { targetUuid: "B", targetHurt: true, firstTargets: ["A"], secondUsed: true }], ["another Feature", { name: "Smite", targetUuid: "B", targetHurt: true }]])
  console.log(`  ${w}:`, A.againAllowed({ againNames: names, name: "Dirty Fighting", ...o }));
const lb = R.normRule({ ruleType: "changesAction", what: "actionLine", cardLine: "eitherBefore", line: "You can use Dirty Fighting a second time this round on this Action.", secondUseOf: "Dirty Fighting", when: ["action:name:basic-attack"] });
console.log("  the rule:", lb.secondUseOf, "| its card line:", lb.cardLine, "| summary:", R.sentence(lb));
console.log("--- E9, Bloodied/Strained");
console.log("  states:", R.TARGET_STATES.either, "/", R.TARGET_STATES.eitherBefore);
const FA = await import(ROOTURL + "module/facts.mjs");
for (const [w, t] of [["Bloodied", { bloodied: true }], ["Strained", { strained: true }], ["neither", {}]]) { const r = { ruleType: "rolls", whoseRolls: "theirs", when: [{ or: ["target:bloodied", "target:strained"] }] }, m = FA.testWhen(r.when, new FA.FactSet("R2", { target: { uuid: "Actor.t", bloodied: false, strained: false, ...t } }, { fills: ["target"] })).miss; console.log(`  a target ${w}:`, m ? R.whyNotWords(r, m) : "works"); }
console.log("  the lines that count:", SL.stateLinesFor({ eitherBefore: "BEFORE", either: "AFTER" }, { s: true }, { b: true }).join(", "), "| none:", SL.stateLinesFor({ eitherBefore: "BEFORE" }, {}, {}).length);
console.log("--- E10, vs. the target: the Effect's aim (flags.twod12.aimUuid) answers target:is:aim; withVsTarget is gone (v0.0.750)");
console.log("  gone:", !("withVsTarget" in E));
console.log("--- the Scoundrel's data (v0.0.678)");
{
  const C = await import(ROOTURL + "tools/content.mjs"), doc = n => C.docs.find(d => d.name === n);
  const df = doc("Dirty Fighting").system.rules, nw = doc("Needling Word").system, gu = doc("Get Under Its Skin").system, cd = doc("Cheap Distraction").system;
  console.log("  Dirty Fighting:", df.map(r => `${r.ruleType}${r.extraDamage?.length ? ` ${r.extraDamage[0].dice} ${r.extraDamage[0].subtype} ${r.oncePer}` : ""}${r.what === "startingMastery" ? ` mastery ${r.masteryProperty} ${r.masteryValue}` : ""}`).join(" + "), "| needs:", JSON.stringify(df[0].when));
  console.log("  Gang Up flanks with any ally:", doc("Gang Up").system.rules[0].flanksWithAnyAlly, "| Low Blow:", doc("Low Blow").system.rules[0].cardLine, doc("Low Blow").system.rules[0].secondUseOf);
  console.log("  Needling Word: after", nw.versions[0].after.replace(/Compendium\.[\w.]+/, "…"), "| Strained:", nw.stateLines.strained.replace(/Compendium\.[\w.]+/, "…"), "| no per-Tier slot:", ["t1", "t2", "t3"].every(k => !nw.versions[0].fx?.[k]?.length));
  const nb = doc("Needling Word (Boon)").system;
  console.log("  Needling Word (Boon): self", nb.appliedToUser, "| valued", nb.hasValue, "| when", JSON.stringify(nb.rules[0].when), "| timesValue", nb.rules[0].boonsAndBanes?.timesValue);
  console.log("  Get Under Its Skin: the Strained line drawn in the block of", gu.versions.filter(v => (v.ownState ?? []).includes("strained")).map(v => `${v.ap} AP`).join(", "), "| 3 AP Tiers:", [gu.versions[1].x1, gu.versions[1].x2, gu.versions[1].x3].map(x => x.match(/value:(\d)\|(\w+)/)?.slice(1).join(" ")).join(" / "));
  console.log("  Cheap Distraction: Bloodied before:", cd.stateLines.bloodiedBefore, "| 3 AP Vulnerable on every Tier:", [1, 2, 3].every(n => /vulnerable\|value:1\|rounds:1/.test(cd.versions[1][`x${n}`])));
  const sc = C.docs.find(d => d.type === "class" && d.name === "Scoundrel").system;
  console.log("  the class:", sc.healthHigh, sc.healthLow, sc.rallyMod, sc.armorTraining, "| level 1:", sc.levels[0].sections.map(x => x.id).join(","));
  const tb = C.pcs.find(p => p.name === "Tobin (level 1)");
  console.log("  Tobin: Mastery", JSON.stringify(tb.flags.twod12.mastery), "| items:", tb.items.filter(i => ["feature", "action"].includes(i.type) && !i.flags?.twod12?.basic).map(i => i.name).join(", "));
}
{
  const CC = await import(ROOTURL + "module/chatcards.mjs");
  const m = b => ({ rows: [{ preB: b, preS: false }] });
  console.log("  chat: a Bloodied/Strained line shows on a Bloodied target:", CC.showStateLine(m(true), "Bloodied/Strained"), "| on a target neither:", CC.showStateLine(m(false), "Bloodied/Strained"));
  const mt = t => ({ rows: [{ preB: true, preS: false, tier: t }] });   // v0.0.885: a line that names its Tier
  console.log("  v0.0.885: \"On Tier 3, Pushed 1\" on a Bloodied target's Tier 2:", CC.showStateLine(mt(2), "Bloodied", "On Tier 3, Pushed 1."), "| its Tier 3:", CC.showStateLine(mt(3), "Bloodied", "On Tier 3, Pushed 1."), "| not rolled yet:", CC.showStateLine({ rows: [{ preB: true }] }, "Bloodied", "On Tier 3, Pushed 1."), "| an Effect line naming a Tier:", CC.showStateLine(mt(2), "Effect", "On Tier 3, Prone."));
}
{
  const fs = await import("node:fs"), src = n => fs.readFileSync(new URL(n, ROOTURL), "utf8");
  // v0.0.710 (book, Dirty Fighting, S14: chosen after the roll): the roll dialog shows it as a note, the old dialog leaves it out (the card's button picks it)
  console.log("v0.0.710: a once-a-round extra damage is not picked before the roll (the roll dialog's note, the old dialog):", /start: b\.once \? "na" : "on"/.test(src("module/rollinput.mjs")), /filter\(\(\[, \{ b \}\]\) => !b\.once\)/.test(src("module/actions.mjs")));
  console.log("v0.0.679: an NPC's token has vision (the packs, a new NPC):", /disposition: -1, actorLink: false, sight: \{ enabled: true/.test(src("tools/build-packs.mjs")), /giveHearing\(actor\); giveVision\(actor\); \}   \/\/ v0\.0\.679/.test(src("module/twod12.mjs")));
}
