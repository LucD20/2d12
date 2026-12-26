// v0.0.905: Spells tab, Path & School ranks, Roll Dialog Overcast ledger, and Magic selection in Creation & Class Choices (was t603 there).
import fs from "node:fs";

const F = class { constructor(...a) { this.a = a; } };
globalThis.foundry = { abstract: { TypeDataModel: class { static migrateData(s) { return s; } } }, data: { fields: { SchemaField: F, NumberField: F, StringField: F, BooleanField: F, ArrayField: F, SetField: F, HTMLField: F, ObjectField: F } },
  applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => String(t ?? "") } } } }, utils: { deepClone: x => JSON.parse(JSON.stringify(x)) } };
globalThis.Combat = class {}; globalThis.CONFIG = { statusEffects: [], time: {} }; globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: {} };
globalThis.game = { settings: { get: () => false }, combat: null, user: { getFlag: () => undefined } }; globalThis.fromUuid = async () => null;

const ROOT = new URL("../../", import.meta.url);
const M = await import(ROOT + "module/magic.mjs");
const RD = await import(ROOT + "module/rolldlg.mjs");
const CW = await import(ROOT + "module/createwin.mjs");
const CC = await import(ROOT + "module/chatcards.mjs");

// 1. magic.mjs: rank parsing, eligibility, Overcast parsing & state, Carry distance, class plans
const p1 = M.parseSpellRanksFull("Fire 1 • Evocation 1");
const p2 = M.parseSpellRanksFull("Fire 2, Evocation 1");
console.log("--- magic.mjs");
console.log("parse & format:", M.formatSpellRanks(p1), "|", M.formatSpellRanks(p2));

const kaela = { paths: { fire: 1 }, schools: { evocation: 1 } };
const kaelaUp = { paths: { fire: 2 }, schools: { evocation: 2 } };
console.log("elig met:", M.spellEligibility(kaela, p1).ok, "| unmet:", M.spellEligibility(kaela, p2).ok, M.spellEligibility(kaela, p2).missing.join(","), "| innate:", M.spellEligibility(kaela, p2, { innate: true }).ok);

const ovParsed = M.overcastOfAction({ overcast: { school: ["safe", "carry", "echo"], stretches: [{ surge: 1, text: "Target also takes 1d6 Fire." }, { surge: 2, text: "Burst increases by 1." }] } });
console.log("overcastOfAction:", "school=" + ovParsed.school.join(","), "| path=" + ovParsed.path.map(x => `${x.surge}:${x.id}`).join(","));

const ovLocked = M.overcastState(ovParsed, M.spellEligibility(kaela, p1), { surgeHave: 2 });
console.log("overcast locked at rank 1:", ovLocked.rows.map(r => `${r.id}:${!r.disabled}:${r.why}`).join(" | "));

const ovOpen = M.overcastState(ovParsed, M.spellEligibility(kaelaUp, p1), { surgeHave: 2, pickedSchool: ["carry"], pickedPath: [ovParsed.path[0].id] });
console.log("overcast unlocked at rank 2:", "extraSurge=" + ovOpen.extraSurge, "carry=" + ovOpen.carry, "echo=" + ovOpen.echo, "safe=" + ovOpen.safe, "p1Locked=" + ovOpen.rows.find(r => r.id === ovParsed.path[1].id)?.why);
console.log("applyCarryDistance:", M.applyCarryDistance("8 / 12 / 16 sq."), "|", M.applyCarryDistance("5 sq."));

// 2. Class magic plans (Kineticist is Path-only, no School!)
const cls = f => JSON.parse(fs.readFileSync(new URL(`packs/_source/classes/${f}.class.json`, ROOT)));   // v0.1.10: from the class item, not its name
const sorcPlan = M.classMagicPlan(cls("sorcerer-fire-bloodline"));
const kinePlan = M.classMagicPlan({ magic: { paths: 2, pathOnly: true } });   // a Path-only class with no Gates
const palPlan = M.classMagicPlan(cls("paladin"));
console.log("plans:", "sorc=" + sorcPlan.pathBudget + "/" + sorcPlan.schoolBudget + "/fixed:" + sorcPlan.fixedPaths.join(","), "| kine=" + kinePlan.pathBudget + "/" + kinePlan.schoolBudget + "/pathOnly:" + kinePlan.pathOnly, "| pal=" + palPlan);

const fakeSpells = [
  { uuid: "sp:firebolt", name: "Firebolt", cost: "1 AP", fqKey: "atwill", fq: "At-will", ranks: "Fire 1 · Evocation 1", parsed: p1 },
  { uuid: "sp:firegate", name: "Fire Gate", cost: "1 AP", fqKey: "round", fq: "Round", ranks: "Fire 1", parsed: M.parseSpellRanksFull("Fire 1") },
  { uuid: "sp:inferno", name: "Inferno", cost: "2 AP", fqKey: "encounter", fq: "Encounter", ranks: "Fire 2 · Evocation 1", parsed: p2 }
];
let mstSorc = M.initMagicState(sorcPlan);
const sorcBefore = M.eligibleSpells(fakeSpells, mstSorc, sorcPlan).map(s => s.name);
mstSorc = M.stepMagicRank(sorcPlan, mstSorc, "school", "evocation", 1, fakeSpells);
const sorcAfter = M.eligibleSpells(fakeSpells, mstSorc, sorcPlan).map(s => s.name);
mstSorc = M.toggleMagicSpell(sorcPlan, mstSorc, "sp:firebolt", fakeSpells);
console.log("sorcerer filter:", sorcBefore.join(","), "->", sorcAfter.join(","), "| picked:", mstSorc.spells.join(","));

let mstKine = M.initMagicState(kinePlan);
mstKine = M.stepMagicRank(kinePlan, mstKine, "path", "fire", 1, fakeSpells);
mstKine = M.stepMagicRank(kinePlan, mstKine, "school", "evocation", 1, fakeSpells); // ignored for pathOnly
const kineHtml = M.magicPaneHtml(kinePlan, mstKine, fakeSpells, {});
console.log("kineticist path-only:", "evocation=" + mstKine.schools.evocation, "| eligible=" + M.eligibleSpells(fakeSpells, mstKine, kinePlan).map(s => s.name).join(","), "| no Schools heading:", !/>Schools</.test(kineHtml));

// 3. Roll Dialog Overcast ledger (attack roll + noRoll spell + Carry live distance + unmet rank warning)
console.log("--- rolldlg.mjs Overcast");
const spellInp = {
  name: "Test Spell", flavor: "", reaction: false, freq: "atwill", freqLabel: "At-will", freqColor: "#4c7a2e",
  versions: [{ ap: 1, cost: "1 AP", disabled: false, traits: [{ key: "spell", label: "Spell", group: "magic" }], meta: { dist: "8 / 12 / 16 sq.", targets: "1 creature", vs: "AD" }, tiers: { 1: { parts: [{ pool: "B", t: "1d6", sub: "Fi" }], riders: [] }, 2: { parts: [{ pool: "B", t: "2d6", sub: "Fi" }], riders: [] }, 3: { parts: [{ pool: "B", t: "3d6", sub: "Fi" }], riders: [] } }, noTiers: false }],
  ap: 1, roll: { mod: 2, name: "Power" }, multi: false, self: false, area: null, chips: [],
  creatures: [{ uuid: "c1", name: "Goblin", def: "AD", dc: 12, owned: true }],
  blocked: [], rollMode: "publicroll", rollModes: [["publicroll", "Public"]],
  spell: { ranks: "Fire 1 · Evocation 1", parsed: p1, actorRanks: kaelaUp, surge: 2, baseSurge: 0, innate: false, elig: M.spellEligibility(kaelaUp, p1), overcast: ovParsed }
};
const st0 = RD.newState(spellInp);
st0.fold["g:overcast"] = true;
const h0 = RD.dialogHtml(spellInp, st0);
RD.toggleOvercast(st0, "school", "carry");
const h1 = RD.dialogHtml(spellInp, st0);
const res1 = RD.result(spellInp, st0);
console.log("overcast ledger:", h0.includes('data-key="g:overcast"'), "| Carry distance live:", h0.includes("8 / 12 / 16 sq.") && h1.includes("10 / 14 / 18 sq."), "| Surge on Roll btn:", h1.includes("1 Surge"), "| result:", JSON.stringify(res1.overcast));

const noRollInp = { ...spellInp, versions: [{ ...spellInp.versions[0], noTiers: true }] };
const stNo = RD.newState(noRollInp);
stNo.fold["g:overcast"] = true;
console.log("noRoll spell shows Overcast:", RD.dialogHtml(noRollInp, stNo).includes('data-key="g:overcast"'));

const unmetInp = { ...spellInp, spell: { ...spellInp.spell, parsed: p2, actorRanks: kaela, elig: M.spellEligibility(kaela, p2) } };
console.log("unmet rank warns without blocking:", RD.blockedReason(unmetInp, RD.newState(unmetInp)) === "", "| warn:", RD.warnings(unmetInp, RD.newState(unmetInp)).join("; "));

// 4. Chat card Overcast line & template checks
const ccHtml = CC.headHtml({ name: "Test Spell", freq: "atwill", cost: "1 AP", overcast: { cost: 1, labels: ["Carry (+2 sq)"] } });
const pcTpl = fs.readFileSync(new URL("templates/actor-sheet-pc.hbs", ROOT), "utf8");
const cwSrc = fs.readFileSync(new URL("module/classwindow.mjs", ROOT), "utf8");
console.log("--- UI wiring");
console.log("chat overcast line:", ccHtml.includes("cc-ov") && ccHtml.includes("Carry (+2 sq)"));
console.log("PC Spells tab read-only (no steppers):", pcTpl.includes('data-tab="spells"') && !/data-action=".*rank/i.test(pcTpl));
console.log("ClassWindow Magic tab:", cwSrc.includes('data-cwtab="magic"') && cwSrc.includes("magicPaneHtml"));
console.log("Creation stepsFor:", CW.stepsFor({ sys: cls("sorcerer-fire-bloodline").system }).join(","), "|", CW.stepsFor({ sys: cls("paladin").system }).join(","));

// 5. v0.0.907: the Magic step beside the Gates (v0.0.904) and in the Choices window, clicked through and written on a character
console.log("--- v0.0.907: the Magic step's clicks, the Gates' Paths");
const CH = await import(ROOT + "module/choiceswin.mjs"), CL = await import(ROOT + "module/classlevels.mjs"), CLW = await import(ROOT + "module/classwindow.mjs");
const lv = sections => [{ sections }], spellSec = { id: "ws", kind: "magic", title: "Spells", pick: 2, items: [], quick: [] }, witch = { uuid: "c:witch", name: "Witch", sys: { magic: { paths: 1, schools: 2 }, levels: lv([spellSec]), defensePoints: 1 } };
const gates = { id: "g", kind: "groups", title: "Gates", modes: [{ id: "dual", name: "Dual", groups: 2, pick: 0 }], groups: [{ id: "earth", name: "Earth", grants: [], items: [] }, { id: "fire", name: "Fire", grants: [], items: [] }] };
const kin = { uuid: "c:kin", name: "Kineticist", sys: { magic: { pathOnly: true }, levels: lv([gates]) } };
console.log("steps:", CW.stepsFor(witch).join(","), "| with Gates:", CW.stepsFor(kin).join(","));
const csrc = { folks: [], classes: [witch, kin], talents: [], spells: fakeSpells, rows: Object.fromEntries(fakeSpells.map(s => [s.uuid, s])), cards: {} };
let cst = CW.crAct(csrc, CW.crState(csrc), "cls", "c:witch");
const magicMiss = v => CW.crMissing(csrc, cst, v).filter(m => /^(Paths|Schools|Spells)/.test(m[1])).map(m => `${m[0]}:${m[1]}`).join("; ") || "nothing";
console.log("missing:", magicMiss());
cst = CW.crAct(csrc, cst, "mrank", "path", "fire", "1"); for (const k of ["evocation", "alteration"]) cst = CW.crAct(csrc, cst, "mrank", "school", k, "1");
cst = CW.crAct(csrc, cst, "mspell", "sp:firebolt"); console.log("after the ranks and 1 spell:", magicMiss());
cst = CW.crAct(csrc, cst, "mspell", "sp:firegate"); console.log("2 spells:", magicMiss(), "|", M.magicSummaryText(cst.magic), "|", cst.magic.spells.join(","));
cst = CW.crAct(csrc, cst, "step", "9"); console.log("the last step:", CW.stepsFor(witch)[cst.step], "| the class changed drops it:", CW.crAct(csrc, cst, "cls", "c:kin").magic);
cst = CW.crAct(csrc, cst, "step", "3"); console.log("the pane:", (CW.crHtml(csrc, cst).match(/data-cr="mspell"/g) ?? []).length, "spells listed");
const v0 = CH.choicesView({ built: false, hasClass: false, magic: true }), v1 = CH.choicesView({ built: true, magic: true });
console.log("Choices, before level 1:", v0.steps.join(","), "| after:", v1.steps.join(","), "| a click there:", CH.choicesAllows(v0, "mrank"), CH.choicesAllows(v1, "mrank"));
const actorOf = sys => { const cls = { system: { levels: sys.levels }, update: async () => {} }, a = { type: "character", system: { healthHigh: "vigor", magic: { paths: {} } }, items: [], itemTypes: { class: [cls] }, log: [],
  update: async d => a.log.push(d), createEmbeddedDocuments: async (_t, ds) => { for (const d of ds) a.items.push({ ...d, getFlag: (s, k) => d.flags?.[s]?.[k] }); } }; return a; };
foundry.utils.mergeObject = (a, b) => ({ ...a, twod12: { ...(a.twod12 ?? {}), ...b.twod12 } });
globalThis.fromUuid = async u => { const s = fakeSpells.find(x => x.uuid === u); return s ? { uuid: u, name: s.name, type: "action", toObject: () => ({ name: s.name, type: "action", flags: {} }) } : null; };
const aw = actorOf(witch.sys), rw = { grant: [], attrs: [], picks: {}, magic: cst.magic };
await CLW.applyLevel(aw, 1, rw); await CLW.applyLevel(aw, 1, rw);
console.log("the Witch's ranks:", M.magicSummaryText(aw.log.find(d => d["system.magic"])?.["system.magic"]), "| spells, applied twice:", aw.items.map(i => `${i.name} (${i.flags.twod12.classSection})`).join(", "));
const ak = actorOf(kin.sys), picks = CL.groupPick(CL.groupPick(CL.groupPick({}, gates, "mode", "dual"), gates, "group", "earth"), gates, "group", "fire");
await CLW.applyLevel(ak, 1, { grant: [], attrs: [], picks });
console.log("the Gates' Paths:", JSON.stringify(ak.log.find(d => d["system.magic.paths"])?.["system.magic.paths"]));

// 6. v0.0.908 (Lucas: "Only magic step"): a class's "magic" section, from the packs (build them first)
console.log("--- v0.0.908: spells only in the Magic step");
const OL = await import(ROOT + "module/outline.mjs"), packDir = new URL("packs/_source/", ROOT).pathname, docs = {};
for (const p of ["actions", "features", "classes"]) for (const f of fs.readdirSync(packDir + p)) { const j = JSON.parse(fs.readFileSync(packDir + p + "/" + f)); if (j.system) docs[`Compendium.twod12.${p}.Item.${j._id}`] = j; }
const nameOf = u => docs[u]?.name ?? u, real = Object.entries(docs).filter(([, d]) => M.isLearnable(d)).map(([uuid, d]) => ({ uuid, name: d.name, parsed: M.parseSpellRanksFull(d.system.ranks) })).sort((a, b) => a.name.localeCompare(b.name));
console.log("spells to learn:", real.map(s => s.name).join(", "));
for (const [cn, ranks] of [["Sorcerer: Fire Bloodline", [["school", "alteration"]]], ["Witch", [["path", "fire"], ["school", "abjuration"], ["school", "evocation"]]]]) {
  const c = Object.values(docs).find(d => d.type === "class" && d.name === cn), plan = M.magicStepPlan(c), lm = CL.levelModel(c.system, 1, { info: () => null });
  console.log(`${cn}: Level 1 asks for`, lm.sections.filter(x => x.need).map(x => x.s.title).join(", ") || "nothing", "| knows", plan.spellBudget, "| Schools", plan.schoolBudget, "| its own Innate:", plan.own.map(nameOf).join(", ") || "none");
  const say = (label, m) => { const b = M.magicBudget(plan, m, real); console.log(`  ${label}: ${M.magicSummaryText(m)} | ${b.spellSpent} / ${b.spellMax} | short: ${b.short} | done: ${b.done} | ${m.spells.map(nameOf).join(", ") || "none"}`); };
  say("Quick build", M.quickMagicState(plan, null, real));
  let m = M.initMagicState(plan); for (const [k, v] of ranks) m = M.stepMagicRank(plan, m, k, v, 1, real);
  for (const s of M.eligibleSpells(real, m, plan)) m = M.toggleMagicSpell(plan, m, s.uuid, real);
  say("by hand", m);
}
const tree = n => { const o = OL.buildOutline({ level: 1, levels: lv([spellSec]), items: Array.from({ length: n }, (_, i) => ({ id: `i${i}`, row: { name: `S${i}` }, type: "action", flags: { classLevel: 1, classSection: "ws" } })) }).levels[0]; return `${o.parts[0].n}: ${o.parts[0].kids.map(k => k.name ?? k.slot).join(", ")} (${o.open} open)`; };
console.log("the Build tab:", tree(2), "|", tree(0), "| the record:", JSON.stringify(CH.picksOf({ levels: lv([spellSec]) }, 1, {}, [{ flags: { classLevel: 1, classSection: "ws" }, source: "sp:firebolt" }])));
