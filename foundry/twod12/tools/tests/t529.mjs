// Run with: node tools/tests/run.mjs (or node tools/tests/t529.mjs)
// v0.0.772 (P2, archive/foundry-plans/p2-plan.md section 4): the armor's category drawbacks as built-in named rules (config.mjs armorDrawbacks / armorCategories,
// passives.mjs categorySources), with an off-switch (limits ignoresDrawbacks). (a) A PC in each shipped armor and in none: Speed, the Stealth, Hide
// and Athletics lines, the Resistances, the Armor Defense rules (frozen on v0.0.771 first: only Noisy on Brigandine, Stiff, Slash 2 and Hide's Bane
// on Gothic Harness, Speed nowhere else and -2 with none moved).
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const RS = await import(ROOTURL + "module/rollsource.mjs");
const BD = await import(ROOTURL + "module/basic-data.mjs");
const E = await import(ROOTURL + "module/effects.mjs");
const SM = await import(ROOTURL + "module/speedmods.mjs");
const DF = await import(ROOTURL + "module/defense.mjs");
const { docs } = await import("../content.mjs");
const { TWOD12, requirementProblem } = await import(ROOTURL + "module/config.mjs");
const PS = await import(ROOTURL + "module/passives.mjs");
const MV = await import(ROOTURL + "module/move.mjs");
const IN = await import(ROOTURL + "module/inline.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const armorItem = (name, over = {}) => {
  const d = docs.find(x => x.type === "armor" && x.name === name);
  const system = { ...structuredClone(d.system), worn: true, ...over };
  return { id: `arm${name.replace(/\W/g, "")}`, uuid: `Item.arm${name.replace(/\W/g, "")}`, name, type: "armor", system, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; } };
};
const pc = (name, armor = null, type = "character", effects = []) => ({ id: name, effects, uuid: `Actor.${name}`, name, type, statuses: new Set(), items: armor ? [armor] : [], itemTypes: { armor: armor ? [armor] : [] }, system: { escalation: 0, attributes: { body: 2, mind: 1, appeal: 0, instinct: 1 } }, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; }, getActiveTokens: () => [] });
const skillT = s => new Set(["instinct", "__check", `__skill:${s}`]);
const hideT = RS.rollTraits(new Set(BD.BASIC_ACTIONS.hide.traits), null, "hide"), sneakT = RS.rollTraits(new Set(BD.BASIC_ACTIONS.sneak.traits), null, "sneak");
const bane = (a, t) => E.modifierList(a, t, []).filter(m => m.match && (m.banes || m.boons)).map(m => `${m.name} ${m.banes ? `${m.banes} Bane` : `${m.boons} Boon`}`).join(", ") || "none";
const res = a => RQ.resistRulesFor(a).map(x => `${x.rule.stat} ${x.rule.subtype} ${x.rule.amount} (${x.effect.name})`).join(", ") || "none";
const ad = a => { const b = DF.defenseBonus(a, "armor", new Set()); return `${b.total}${b.parts.length ? ` [${b.parts.map(p => `${p.name} ${p.bonus}`).join(", ")}]` : ""}`; };
const row = a => `Speed ${SM.applySpeedMods(a, 5)} | Stealth: ${bane(a, skillT("stealth"))} | Hide: ${bane(a, hideT)} | Sneak: ${bane(a, sneakT)} | Athletics: ${bane(a, skillT("athletics"))} | Resist: ${res(a)} | AD rules: ${ad(a)}`;

console.log("--- (a) a PC in each shipped armor, and in none (base Speed 5)");
for (const n of ["Gambeson", "Buff Coat", "Brigandine", "Gothic Harness"]) console.log(`${n}: ${row(pc("Tobin", armorItem(n)))}`);
console.log(`no armor: ${row(pc("Tobin"))}`);
console.log(`Gothic Harness carried, not worn: ${row(pc("Tobin", armorItem("Gothic Harness", { worn: false })))}`);

console.log("--- (b) the table and the sources");
const tbl = [...Object.entries(TWOD12.armorDrawbacks).flatMap(([k, d]) => d.rules.map(r => [k, r])), ...Object.entries(TWOD12.armorCategories).flatMap(([k, c]) => [...c.rules, ...Object.values(c.drawbackRules ?? {}).flat()].map(r => [k, r]))];
const bad = tbl.map(([k, r]) => [k, FR.ruleIssues(r, { host: "armor" })]).filter(([, i]) => i.length);
console.log(`${tbl.length} table rules; issues:`, JSON.stringify(bad));
check("every table rule passes ruleIssues", !bad.length);
const srcs = a => PS.passiveSources(a).filter(e => e.builtIn).map(e => `${e.name}${e.drawback ? ` [${e.drawback}]` : ""}: ${e.rules.length}`).join(", ") || "none";
const harness = armorItem("Gothic Harness"), aveline = pc("Aveline", harness);
console.log("Aveline wears a Gothic Harness:", srcs(aveline));
harness.system.worn = false; console.log("takes it off:", srcs(aveline));
harness.system.worn = true; harness.system.category = "medium"; console.log("its Category set to Medium:", srcs(aveline), "| Speed", SM.applySpeedMods(aveline, 5));
harness.system.category = "heavy";
console.log("the Orc Warrior (an NPC) wears it:", srcs(pc("Orc Warrior", armorItem("Gothic Harness"), "npc")), "| none worn:", srcs(pc("Orc Warrior", null, "npc")));
const every = ["none", "light", "medium", "heavy"].flatMap(c => PS.categorySources(pc("x", c === "none" ? null : armorItem("Gambeson", { category: c }))));
check("an NPC gets none; no built-in source holds ignoresDrawbacks", !PS.passiveSources(pc("Orc", armorItem("Gothic Harness"), "npc")).some(e => e.builtIn) && !every.some(e => e.rules.some(r => r.ignoresDrawbacks)));

console.log("--- (c) the switch: limits ignoresDrawbacks");
const fxOf = (id, name, rules) => { const fl = { rules: rules.map(r => FR.normRule(r)) }; return { id, name, disabled: false, statuses: new Set(), origin: "", flags: { twod12: fl }, getFlag: (s2, k) => fl[k] }; };
const quiet = fxOf("q", "Quiet Steps", [{ ruleType: "limits", ignoresDrawbacks: ["noisy"] }]);
const tobin = pc("Tobin", armorItem("Brigandine"), "character", [quiet]);
const nl = E.modifierList(tobin, skillT("stealth"), [], null, { withDropped: true }).filter(m => /Noisy/.test(m.name)).map(m => `${m.name} ${m.banes} Bane ${m.match ? "on" : `n/a (${m.naWhy})`}`);
console.log("Tobin (Brigandine) with Quiet Steps (\"Noisy doesn't apply\"), a Stealth Check:", nl.join("; "), "| the lines that count:", bane(tobin, skillT("stealth")));
check("Noisy is gone and comes back as an n/a line with its reason", bane(tobin, skillT("stealth")) === "none" && nl.length === 1 && /Quiet Steps: Noisy doesn't apply/.test(nl[0]));
const hideOnly = pc("Tobin", armorItem("Brigandine"), "character", [fxOf("h", "Soft Soles", [{ ruleType: "limits", ignoresDrawbacks: ["noisy"], when: ["action:name:hide"] }])]);
console.log("Soft Soles (\"Noisy doesn't apply to their Hide\"): Hide", bane(hideOnly, hideT), "| Sneak", bane(hideOnly, sneakT), "| a Stealth Check", bane(hideOnly, skillT("stealth")));
check("a switch limited to a roll (v0.0.781: Sneak has no roll, so no Noisy)", bane(hideOnly, hideT) === "none" && bane(hideOnly, skillT("stealth")) !== "none" && bane(hideOnly, sneakT) === "none");
const RQ2 = RQ, charge = BD.BASIC_ACTIONS.charge, advance = BD.BASIC_ACTIONS.advance;
const useOf = (a, key) => RQ2.useFacts(a, BD.BASIC_ACTIONS[key].traits, { basicKey: key });
const lancer = fxOf("l", "Lancer's Harness", [{ ruleType: "limits", ignoresDrawbacks: ["bulky"], when: ["action:name:charge"] }]);
const durgan = pc("Durgan", armorItem("Gothic Harness"), "character", [lancer]);
durgan.system.speed = 3; durgan.system.speedMinus = 0; durgan.system.moveSpeed = SM.applySpeedMods(durgan, 3);
console.log(`Durgan (Speed 3, Gothic Harness) with "Bulky doesn't apply when they Charge": standing ${durgan.system.moveSpeed} | for a Charge ${SM.speedFor(durgan, useOf(durgan, "charge"))} | for an Advance ${SM.speedFor(durgan, useOf(durgan, "advance"))} | no use ${SM.speedFor(durgan)}`);
console.log("Charge's Requirement (Speed 3): standing:", requirementProblem(charge, durgan) || "met", "| for this Charge:", requirementProblem(charge, durgan, null, { speed: SM.speedFor(durgan, useOf(durgan, "charge")) }) || "met");
const chip = (text, key) => IN.stampChip("Move", IN.parseInline("Move", text), { type: "action", name: BD.BASIC_ACTIONS[key].name, flags: { twod12: { basic: key } }, getFlag(s2, k) { return this.flags.twod12[k]; }, system: { traits: new Set(BD.BASIC_ACTIONS[key].traits), slug: "" } });
const chText = "charge|distance:speed+2*has(Battering Charge)|min:3|uncapped:yes";   // Charge's card
console.log("the chips' distances: Charge's", MV.moveDistance(chip(chText, "charge"), durgan), "| an Advance chip's speed", MV.moveDistance(chip("advance|distance:speed", "advance"), durgan), "| a chip of no Action, speed", MV.moveDistance(IN.parseInline("Move", "advance|distance:speed"), durgan));
check("the standing Speed keeps Bulky; the Charge doesn't; the Advance does", durgan.system.moveSpeed === 2 && SM.speedFor(durgan, useOf(durgan, "charge")) === 3 && SM.speedFor(durgan, useOf(durgan, "advance")) === 2 && !!requirementProblem(charge, durgan) && !requirementProblem(charge, durgan, null, { speed: 3 }) && MV.moveDistance(chip(chText, "charge"), durgan) === 3 && MV.moveDistance(chip("advance|distance:speed", "advance"), durgan) === 2);
const spurs = pc("Durgan", null, "character", [fxOf("s", "Spurs", [{ ruleType: "stats", stat: "speed", amount: 2, countsAs: "increase", when: ["action:name:charge"] }])]);
spurs.system.speed = 5; spurs.system.speedMinus = 0; spurs.system.moveSpeed = SM.applySpeedMods(spurs, 5);
console.log(`C12, Spurs ("+2 Speed for their Charge"): standing ${spurs.system.moveSpeed} | Charge ${SM.speedFor(spurs, useOf(spurs, "charge"))} | Advance ${SM.speedFor(spurs, useOf(spurs, "advance"))} | words:`, FR.plainText(FR.sentence(spurs.effects[0].flags.twod12.rules[0], { host: "effect" })));
check("a Speed rule that names an Action counts only for its use", spurs.system.moveSpeed === 5 && SM.speedFor(spurs, useOf(spurs, "charge")) === 7 && SM.speedFor(spurs, useOf(spurs, "advance")) === 5);
for (const r of [{ ruleType: "limits", ignoresDrawbacks: ["bulky"], when: ["action:name:charge"] }, { ruleType: "limits", ignoresDrawbacks: ["noisy"] }, { ruleType: "limits", ignoresDrawbacks: ["noisy", "loud"] }, { ruleType: "limits", ignoresDrawbacks: ["draining"], when: ["action:path:fire"] }, { ruleType: "limits", ignoresDrawbacks: ["no-armor"] }])
  console.log(JSON.stringify(r.ignoresDrawbacks), JSON.stringify(r.when ?? []), "->", FR.plainText(FR.sentence(r, { host: "armor" })), "|", FR.ruleLabel(r), "| points", FR.rulePoints(r).map(x => x.point).join(","), "| issues", JSON.stringify(FR.ruleIssues(r, { host: "armor" })), "| polarity", JSON.stringify(RQ.effectPolarity ? RQ.effectPolarity({ flags: { twod12: { rules: [FR.normRule(r)] } }, getFlag(s2, k) { return this.flags.twod12[k]; } }) : ""));
console.log("normRule keeps known keys only:", JSON.stringify(FR.normRule({ ruleType: "limits", ignoresDrawbacks: ["noisy", "loud", "noisy"] }).ignoresDrawbacks), "| none left: removed", !("ignoresDrawbacks" in FR.normRule({ ruleType: "limits", ignoresDrawbacks: ["loud"] })));
if (fails) { console.log(`${fails} failed`); process.exit(1); }
