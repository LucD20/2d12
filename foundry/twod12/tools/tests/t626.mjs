// Run with: node tools/tests/run.mjs (or node tools/tests/t626.mjs; build the packs first)
// v0.0.936 (the class pages' sync, 1 of 3; Lucas, 2026-12-23: "Start the Foundry sync"): the Weaponmaster for the Fighter, the Gate lock on spells (a
// `limits` rule on action:path, the use's ranks given to the block's readers), the fixed Modifiers, the levels above 1 switched off, "<Attribute> DC".
import * as KC from "./t501-corpus.mjs";
KC.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const C = await import(ROOTURL + "tools/content.mjs");
const CG = await import(ROOTURL + "tools/cardgen.mjs");
const CR = await import(ROOTURL + "module/condrules.mjs");
const HK = await import(ROOTURL + "module/hooks.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const doc = (type, name) => C.docs.find(d => d.type === type && d.name === name);
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };

console.log("--- 1. The classes");
const classes = C.docs.filter(d => d.type === "class");
check("the Weaponmaster, no Fighter", classes.some(c => c.name === "Weaponmaster") && !classes.some(c => c.name === "Fighter"));
// v0.1.31 (the book's level 2): the class's Escalation hook and a Combat Talent, then a Skill Talent (Paladin, Archer, Scoundrel) or a Fundamental (Weaponmaster)
check("nothing above level 2, in any class", classes.every(c => (c.system.levels ?? []).slice(2).every(l => !(l.sections ?? []).length) && !(c.system.repertoire ?? []).length));
const HOOK = { Paladin: "Kindled Wrath", Archer: "Thrill of the Kill", Scoundrel: "Swing and a Miss", "Sorcerer: Fire Bloodline": "Unchecked Power", Weaponmaster: "Battle Rhythm", Witch: "Coven's Due", Kineticist: "Gates Thrown Wide" };
for (const c of classes) {
  const l2 = c.system.levels[1].sections, third = { Paladin: "Skill Talent", Archer: "Skill Talent", Scoundrel: "Skill Talent", Weaponmaster: "Fundamental" }[c.name] ?? "Out-of-Combat Spell";
  check(`${c.name}, level 2: ${HOOK[c.name]}, Combat Talent, ${third}`, l2.map(s => s.title).join() === ["Features", "Combat Talent", ...(third ? [third] : [])].join() && l2[0].mode === "granted" && l2[0].items.join() === C.uuidOf("features", HOOK[c.name]) && !!doc("feature", HOOK[c.name]) && l2[1].category === "combat", l2.map(s => s.title));
}
check("their cards stay in the compendium", ["Kindled Wrath", "Thrill of the Kill", "Swing and a Miss", "Combat Hallmark"].every(n => doc("feature", n)) && ["Volley", "Bulwark of Faith"].every(n => C.docs.some(d => d.name === n)));
const order = Object.fromEntries(classes.map(c => [c.name, c.system.modOrder]));
check("Modifiers: Weaponmaster Arms; Sorcerer and Witch Power; the others choose", order.Weaponmaster === "weapon" && order["Sorcerer: Fire Bloodline"] === "power" && order.Witch === "power" && ["Paladin", "Archer", "Scoundrel", "Kineticist"].every(n => order[n] === "either"), order);
const wm = doc("class", "Weaponmaster").system.levels[0].sections, names = s => s.items.map(u => C.docs.find(d => C.uuidOf("features", d.name) === u)?.name);
console.log("  " + wm.map(s => `${s.title}${s.kind === "items" ? `: ${names(s).join(", ")}` : ""}`).join(" | "));
check("two of six Fundamentals", wm.find(s => s.title === "Fundamentals").pick === 2 && names(wm.find(s => s.title === "Fundamentals")).length === 6);

console.log("--- 2. The Gate lock");
const gates = { id: "gs", name: "Gate Spells", type: "feature", system: { rules: doc("feature", "Gate Spells").system.rules.map(r => FR.normRule(r)) }, flags: {}, getFlag };
const fx = n => ({ id: n, name: n, uuid: `Actor.R.ActiveEffect.${n}`, disabled: false, statuses: new Set(), flags: { twod12: { rules: [], ends: {}, baseName: n } }, getFlag });
const ragde = on => ({ id: "R", name: "Ragde", uuid: "Actor.R", type: "character", effects: on ? [fx(on)] : [], items: [gates], itemTypes: { feature: [gates] }, statuses: new Set(), system: { attributes: {} }, flags: {}, getFlag });
const why = (on, spell) => { const s = doc("action", spell).system; return CR.useBlockedWhy(ragde(on), { traits: new Set(s.traits), name: spell.toLowerCase().replace(/ /g, "-"), freq: s.frequency, ranks: s.ranks }); };
const EARTH = "Living Stone (Earth Gate)", FIRE = "Fire Gate";
console.log(`  "${why("", "Fault Line")}"`);
check("no Gate active: every Gate's spell is refused", ["Fault Line", "Stonebind Grit", "Heat Shimmer"].every(n => why("", n)));
check("the Earth Gate: its spells, not Fire's", !why(EARTH, "Fault Line") && !why(EARTH, "Stonebind Grit") && !!why(EARTH, "Heat Shimmer"));
check("the Fire Gate: its spells, not Earth's", !why(FIRE, "Heat Shimmer") && !!why(FIRE, "Fault Line"));
check("an Action that is no spell isn't touched", !why("", "Channel Elements") && !why("", "Living Stone"));
const byItem = (on, n) => { const s = doc("action", n).system; return CR.useBlockedWhy(ragde(on), { item: { name: n, type: "action", system: { ...s, traits: new Set(s.traits) }, flags: {}, getFlag } }); };
check("both readers of a use give the Action, and its ranks are read from it (v0.1.3)", !!byItem("", "Fault Line") && !byItem(EARTH, "Fault Line") && src("module/actions.mjs").includes("blockUse = { item, traits: blockTraits, basicKey }") && src("module/moment.mjs").includes("use = { item, reaction: true }"));

console.log("--- 3. The Weaponmaster's lines");
const pc = JSON.parse(src("packs/_source/pcs/thaugrim-level-1.pc.json"));
const mk = n => { const d = doc("feature", n); return { id: n, name: n, type: "feature", system: { rules: d.system.rules.map(r => FR.normRule(r)) }, flags: {}, getFlag }; };
const items = ["Follow-Through", "Weaponmaster's Basic Attack", "Press the Advantage", "Second Wind"].map(mk);
const T = { id: "T", name: "Thaugrim", uuid: "Actor.T", type: "character", effects: [], items, itemTypes: { feature: items }, statuses: new Set(), system: { attributes: {} }, flags: {}, getFlag };
const { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");
const basic = k => ({ id: k, name: BASIC_ACTIONS[k].name, type: "action", system: { traits: new Set(BASIC_ACTIONS[k].traits ?? []) }, flags: { twod12: { basic: k } }, getFlag });
const key = n => Object.keys(BASIC_ACTIONS).find(k => BASIC_ACTIONS[k].name === n);
const from = it => HK.actionLineRules(T, it).map(x => x.item.name).join(", ");
for (const n of ["Feint", "Grab", "Shove", "Trip", "Basic Attack", "Steel Yourself", "Advance"]) console.log(`  ${n}: ${from(basic(key(n))) || "-"}`);
const NOROLL = ["Shield Wall", "Hammer Then Beak"];
const techs = C.docs.filter(d => d.type === "action" && d.system.category === "Weapon Technique");
check("Follow-Through on every Weapon Technique that rolls, not on Shield Wall or Hammer Then Beak", techs.length >= 10 && techs.every(d => from({ id: d.name, name: d.name, type: "action", system: { ...d.system, traits: new Set(d.system.traits) }, flags: {}, getFlag }) === (NOROLL.includes(d.name) ? "" : "Follow-Through")), techs.map(d => d.name));
const ft = doc("effect", "Follow-Through (Boon)").system;
check("its Effect: aimed at the target, on you, 1 Boon and 1d4! on Tier 2 or 3, ended by the next [Weapon, Strike] Action", ft.appliedToUser && ft.rules.length === 2 && ft.rules.every(r => r.when.includes("target:is:aim")) && JSON.stringify(ft.rules[1].extraDamage[0].tiers) === "[2,3]" && !!ft.ends.theyUseAction);
check("Thaugrim is one, Mastery 10 with his Mattock", pc.items.some(i => i.type === "class" && i.name === "Weaponmaster") && Object.values(pc.flags.twod12.mastery).some(m => m.value === 10) && ["Master of One", "Follow-Through", "Through the Press", "Brutish Grip"].every(n => pc.items.some(i => i.name === n)));

console.log("--- 4. The cards' words");
check("vsKey reads an Attribute's DC", CG.vsKey("Instinct DC") === "instinct" && CG.vsKey("Appeal DC") === "appeal" && CG.vsKey("Instinct") === "instinct" && CG.vsKey("DC 13") === "" && CG.vsKey("Action DC") === "action");
check("Harrying Shot and Needling Word still roll against the DC", doc("action", "Harrying Shot").system.vs === "instinct" && doc("action", "Needling Word").system.vs === "appeal");
check("Mind Needle has no Innate; Hexing Stare keeps it", !doc("action", "Mind Needle").system.traits.includes("innate") && doc("action", "Hexing Stare").system.traits.includes("innate"));
check("Heat Haze writes its Requirement", /Fire Gate is active/.test(JSON.stringify(doc("action", "Heat Haze").system)));

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
