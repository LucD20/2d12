// Run with: node tools/tests/run.mjs (or node tools/tests/t578.mjs; build the packs first)
// v0.0.855 (Lucas, 2026-12-18: "Assign yourself to the current NPCs, including weapons"; book, Chapter 14, "Its weapon is an item from the Gear
// document", "An NPC's armor"): each playtest NPC's weapon is a copy of the compendium's (no Technique linked), its armor worn, the Ogre's Natural
// Armor its Feature; every weapon its Actions name is in its hands; the Orc's Spear keeps the Barbed Javelin's 6 squares.
import fs from "node:fs";
const ROOT = new URL("../../packs/_source/", import.meta.url);
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };
const read = (dir, f) => JSON.parse(fs.readFileSync(new URL(`${dir}/${f}`, ROOT), "utf8"));
const gear = t => Object.fromEntries(fs.readdirSync(new URL("weapons", ROOT)).filter(f => f.endsWith(`.${t}.json`)).map(f => read("weapons", f)).map(d => [d.name, d]));
const W = gear("weapon"), A = gear("armor");
const GEAR_MD = fs.readFileSync(new URL("../../../../book/rules-src/15-gear.md", import.meta.url), "utf8");
const want = {
  "Goblin Sneak": ["Dirk", "Buff Coat"], "Orc Warrior": ["Handaxe", "Spear", "Hauberk"], "Ogre Chieftain": ["Mace", "Natural Armor (Leather)"],
  "Ash Acolyte": ["Kukri", "Gambeson"], "Ash Priest": ["Mace"], "Pyre Guard": ["Spear", "Brigandine"], "Ash Templar": ["Arming Sword", "Field Harness"], "Grave Wisp": [], "Wolf": []
};
for (const f of fs.readdirSync(new URL("npcs", ROOT)).filter(f => f.endsWith(".json"))) {
  const a = read("npcs", f);
  if (!(a.name in want)) continue;
  const gearItems = a.items.filter(i => (i.type === "weapon" && i.name !== "Fists") || i.type === "armor" || (i.type === "feature" && i.name.startsWith("Natural Armor")));
  console.log(`  ${a.name}: ${gearItems.map(i => i.name).join(", ") || "nothing"}`);
  check(`${a.name}: its gear`, gearItems.map(i => i.name).join() === want[a.name].join(), gearItems.map(i => i.name));
  for (const i of gearItems.filter(i => i.type === "weapon")) {
    const g = W[i.name], inBook = GEAR_MD.includes(`| ${i.name} |`);
    // a placeholder weapon (Handaxe, Mace, Spear) is in the book's Gear table but not in the compendium (foundry/deprecated/)
    check(`${a.name}'s ${i.name}: ${g ? "the compendium's" : "the book's placeholder"}, no Technique`, inBook && (!g || (JSON.stringify(i.system.damage) === JSON.stringify(g.system.damage) && JSON.stringify(i.system.traits) === JSON.stringify(g.system.traits))) && !(i.system.actions ?? []).length);
  }
  for (const i of gearItems.filter(i => i.type === "armor")) check(`${a.name}'s ${i.name} is worn, its material ${i.system.material}`, i.system.worn && i.system.material === A[i.name]?.system.material);
  for (const act of a.items.filter(i => i.type === "action" && i.flags?.twod12?.weaponId)) check(`${a.name}: ${act.name}'s weapon is in its items`, a.items.some(i => i._id === act.flags.twod12.weaponId));
}
const orc = read("npcs", "orc-warrior.npc.json"), spear = orc.items.find(i => i.name === "Spear");
check("the Orc's Spear: on its back, its Range the Javelin's 6 squares", spear.system.wielded === false && spear.system.thrownRange === "6");
console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
