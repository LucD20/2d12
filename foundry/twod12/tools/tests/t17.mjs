// Run with: node tools/tests/run.mjs (or node tools/tests/t17.mjs)
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
// v0.0163 (was: archetype and weight Health): the Bestiary NPC model. v0.0.665 (the sheets pass, item 5: the NPC Builder remade; book, Chapter 14):
// rewritten for the typed model: every number typed, the rank's defaults, the ratings as presets (npcnumbers.mjs), the CV on the presets' slope, and
// the derived NPC (AP, Modifiers, Defenses). The old ratings model (npcBuild, the Custom switch) is gone.
class F { constructor(o) { this.o = o; } }
globalThis.foundry = { abstract: { TypeDataModel: class { static migrateData(s) { return s; } } }, data: { fields: { SchemaField: F, NumberField: F, StringField: F, BooleanField: F, ArrayField: F, SetField: F, HTMLField: F } } };
const { NpcData } = await import(ROOTURL + "module/data.mjs");
const N = await import(ROOTURL + "module/npcnumbers.mjs");
const { diceFor } = await import(ROOTURL + "module/npcbuilder.mjs");
console.log("--- the ranks (Chapter 14: CV 30 / 50 / 100 / 200; Health 24 (12/12), 50 (25/25), 99 (50/49); a Minion 3 ticks)");
for (const [k, r] of Object.entries(N.NPC_RANKS)) console.log(k.padEnd(9), `CV ${r.cv}  Vigor ${r.vigor} Resolve ${r.resolve}${r.ticks ? `  ticks ${r.ticks}` : ""}  presets ${JSON.stringify(N.npcPresets(k).health)}`);
console.log("the other presets (every rank):", JSON.stringify(Object.fromEntries(["ad", "wd", "arms", "power", "speed"].map(k => [k, N.npcPresets("standard")[k]]))));
console.log("--- the CV a step (Health and damage 12%, a Defense point 2%, a Modifier point 3%, a Speed point 5%)");
const D = { vigor: 25, resolve: 25, damage: "moderate", ad: 13, wd: 13, arms: 2, power: 2, speed: 5 };
for (const [label, x] of [["the default", {}], ["Health High (63)", { vigor: 32, resolve: 31 }], ["Health Low (40)", { vigor: 20, resolve: 20 }], ["Health 56 (off the presets)", { vigor: 28, resolve: 28 }],
  ["damage High", { damage: "high" }], ["Health High, damage Low", { vigor: 32, resolve: 31, damage: "low" }], ["AD 14, WD 12 (a point moved)", { ad: 14, wd: 12 }], ["Speed 7", { speed: 7 }], ["Speed 3", { speed: 3 }], ["Arms +3, Power +3", { arms: 3, power: 3 }]])
  console.log(label.padEnd(30), JSON.stringify(N.cvParts("standard", { ...D, ...x })), "CV", N.computedCv("standard", { ...D, ...x }));
console.log("--- the playtest creatures (the book: Goblin Sneak 30, Grave Wisp 55, Orc Warrior 100, Ogre Chieftain 200)");
const C = await import(ROOTURL + "tools/content.mjs");
for (const n of ["Goblin Sneak", "Grave Wisp", "Orc Warrior", "Ogre Chieftain"]) {
  const s = C.actors.find(a => a.name === n).system, v = { vigor: s.vigor, resolve: s.resolve, damage: s.damageRating, ad: s.armorDef, wd: s.wardDef, arms: s.arms, power: s.power, speed: s.speed };
  console.log(n.padEnd(15), `${s.role}  CV ${N.computedCv(s.role, v)}  ${JSON.stringify(N.cvParts(s.role, v))}`);
}
console.log("a typed CV wins:", N.npcCvOf("standard", { ...D, cvTyped: 120 }), "| 0 is computed:", N.npcCvOf("standard", { ...D, cvTyped: 0 }));
console.log("--- ratingOf (a value of the GM's own: \"\")", ["health 50", "health 63", "health 56"].map(t => { const n = Number(t.split(" ")[1]); return `${t}: "${N.ratingOf("standard", "health", n)}"`; }).join(" | "), `| a Minion's Health: "${N.ratingOf("minion", "health", 0)}"`);
console.log("--- the rank changes (a preset keeps its rating, a value of its own scales, the split kept)");
console.log("Standard High 32/31 -> Elite", JSON.stringify(N.rankChange("standard", "elite", { vigor: 32, resolve: 31 })), "| the Orc 31/19 -> Elite", JSON.stringify(N.rankChange("standard", "elite", { vigor: 31, resolve: 19 })),
  "| 28/28 -> Grunt", JSON.stringify(N.rankChange("standard", "grunt", { vigor: 28, resolve: 28 })), "| -> Minion", JSON.stringify(N.rankChange("standard", "minion", D)), "| Minion -> Standard", JSON.stringify(N.rankChange("minion", "standard", { vigor: 0, resolve: 0 })));
console.log("a typed total keeps the split:", JSON.stringify(N.splitHealth(60, 31, 19)), JSON.stringify(N.splitHealth(10, 0, 0)), "| any split (no floor):", JSON.stringify(N.splitHealth(50, 49, 1)));
console.log("--- the notes (allowed, with a small note):", JSON.stringify(N.rangeNotes({ attributes: { body: 4, mind: -2, appeal: 0, instinct: 3 }, speed: 9 })), "| none:", JSON.stringify(N.rangeNotes({ attributes: { body: 3 }, speed: 3 })));
console.log("--- the derived NPC");
const mk = sys => { const m = Object.create(NpcData.prototype); Object.assign(m, { level: 1, damage: { bodyLethal: 0, bodyNonlethal: 0, mindLethal: 0, mindNonlethal: 0 }, attributes: { body: 0, mind: 0, appeal: 0, instinct: 0 },
  role: "standard", vigor: 25, resolve: 25, armorDef: 13, wardDef: 13, arms: 2, power: 2, speed: 5, damageRating: "moderate", cvTyped: 0, ticks: 3, reachBase: 1, armor: "medium", bodyWounds: 0, mindWounds: 0, parent: { type: "npc", items: [], itemTypes: { armor: [] } }, ...sys }); m.prepareDerivedData(); return m; };
for (const [label, sys] of [["the Orc Warrior", { vigor: 31, resolve: 19, attributes: { body: 2, mind: -1, appeal: 1, instinct: 1 } }], ["a Minion", { role: "minion", vigor: 0, resolve: 0, wardDef: 12, speed: 6 }], ["an Elite, Power +3", { role: "elite", vigor: 50, resolve: 49, power: 3 }], ["Arms typed past the cap", { arms: 9 }]]) {
  const m = mk(sys); console.log(label.padEnd(24), `pool ${m.pool}  AP ${m.apPerTurn}  RP ${m.reactionApMax}  Arms ${m.weaponMod}  Power ${m.powerMod}  Signature ${m.signatureMod} from ${m.signatureFrom}  AD ${m.armorDC} WD ${m.wardDC}  Speed ${m.speed}  CV ${m.cv} (computed ${m.cvComputed})  ${m.roleLabel}${m.isMinion ? `  ticks ${m.ticksMax}` : ""}`);
}
console.log("numbers outside the ranges are never prevented:", (() => { const m = mk({ armorDef: 1, wardDef: 18, speed: 12, attributes: { body: 5, mind: -3, appeal: 0, instinct: 0 } }); return `AD ${m.armorDC} WD ${m.wardDC} Speed ${m.speed} Body ${m.attributes.body} Mind ${m.attributes.mind}`; })());
console.log("--- dice that come close (the Modifier taken out)");
console.log([0, 0.4, 1, 2.5, 3, 4, 5.5, 7, 8, 10, 12.5].map(x => `${x}->${diceFor(x) || "[Mod]"}`).join("  "));
void ROOT;
