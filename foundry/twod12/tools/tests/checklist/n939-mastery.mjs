// foundry/to-test.md, n939-mastery (v0.0.939): "Choosing the weapons you start with". (Do / Expect: see foundry/to-test.md.)
// The real drop (grants.mjs) and the real choice (mastery.mjs chooseStartMastery) with its own test door: a picker that answers for the window.
import { kit, check, needsEyes, done, src } from "./_kit.mjs";
const K = await kit();
const G = await K.mod("grants"), M = await K.mod("mastery");
const av = K.actor("Aveline (level 1)");
const drop = async name => { await G.handleDrop(av, K.item(name, "features")); return av.items.find(i => i.name === name && i.type === "feature"); };
const choose = async (item, ...want) => {
  const asked = [];
  await M.chooseStartMastery(av, item.id, { picker: async o => { asked.push(o); const n = want[asked.length - 1]; return o.options.find(x => x.l === n)?.k ?? null; } });
  return asked;
};
const names = o => o.options.map(x => x.l).sort(), same = (a, b) => JSON.stringify([...new Set(a)].sort()) === JSON.stringify([...new Set(b)].sort());
const five = n => M.storedMastery(av, n) === 5 && M.masteryRows(av).find(r => r.name === n)?.value === 5;
const weapons = K.raw.weapons.filter(w => w.type === "weapon" && !/^(fists?|unarmed)$/i.test(w.name)), kind = w => w.system.masteryGroup || w.name;
const carried = () => av.itemTypes.weapon.filter(w => w.name !== "Fists");

const jt = await drop("Jack of Trades");
const note1 = M.startMasteryOf(av).find(x => x.itemId === jt?.id);
check("Jack of Trades is on her, and her Mastery tab's line asks for 2 weapons or shields", !!jt && note1?.what === "2 weapons or shields" && !note1.chosen, note1);
check("the line's link is the choice (source text)", /data-action="chooseStartMastery" data-item="\{\{itemId\}\}">choose your \{\{what\}\}/.test(src("templates/actor-sheet-pc.hbs")) && /static async chooseStartMastery\(event, target\) \{ await chooseStartMastery\(this\.actor, target\.dataset\.item\); \}/.test(src("module/actor-sheets.mjs")));
const a = await choose(jt, "Dirk", "Buckler");
check("it asks twice", a.length === 2 && /1 of 2/.test(a[0].text) && /2 of 2/.test(a[1].text), a.map(x => x.text));
check("the first lists every weapon and shield of the compendium but Fists", same(names(a[0]), [...weapons.map(kind), ...carried().map(M.groupOf)]) && names(a[0]).includes("Buckler") && !names(a[0]).some(n => /fist|unarmed/i.test(n)) && weapons.length > 1, names(a[0]));
check("the second lists the same without the one just chosen", same(names(a[1]), names(a[0]).filter(n => n !== "Dirk")), names(a[1]));
check("both have 5 Mastery", five("Dirk") && five("Buckler"), M.masteryOf(av));
check("the line then says them", M.startMasteryOf(av).find(x => x.itemId === jt.id).chosen === "Dirk and Buckler", M.startMasteryOf(av));

const df = await drop("Dirty Fighting"), b = await choose(df, "Buckler");
const light = weapons.filter(w => ["light", "melee"].every(t => w.system.traits.includes(t)));
check("Dirty Fighting asks once", !!df && b.length === 1, b.length);
check("it lists only Light Melee weapons and the Buckler (all of them), no Fists", same(names(b[0]), light.map(kind)) && names(b[0]).includes("Buckler") && light.every(w => w.name === "Buckler" || !w.system.traits.includes("shield")) && !names(b[0]).some(n => /fist|unarmed/i.test(n)), names(b[0]));
needsEyes("The pick window opening from the link on the Mastery tab: twice for Jack of Trades, once for Dirty Fighting.");
done();
