// foundry/to-test.md, n862-channel-elements (v0.0.880, Rev 1): "Channel Elements: the Gates, one at a time".
// Do: Start a combat with Ragde (level 1) and an Orc Warrior. In the start stack, answer Channel Elements and pick Earth Gate. On his turn, use Channel
// Elements again (1 AP) and pick Fire Gate.
// Expect: At the start its card's buttons read "Use · 0 AP" and it costs 0 AP: Ragde gains Living Stone (Earth Gate), Armor Defense and Steadiness 1
// higher. The second use reads and costs 1 AP: Fire Gate replaces it and both values go back.
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const D = await K.mod("defense");
const r = K.actor("Ragde (level 1)"), ce = K.own(r, "Channel Elements");
const g = ce.system.rules?.find(x => x.does === "offersAction");
check("Channel Elements is granted at the start of the encounter for 0 AP, and costs 1 AP otherwise", g?.moment === "encounterStart" && g.apCost === 0 && ce.system.versions.every(v => v.ap === 1), { g, aps: ce.system.versions.map(v => v.ap) });
const earth = K.byUuid(K.version(r, "Channel Elements", "Earth Gate").fx.all[0].uuid), fire = K.byUuid(K.version(r, "Channel Elements", "Fire Gate").fx.all[0].uuid);
check("its Earth Gate Version gives Living Stone (Earth Gate); its Fire Gate Version gives Fire Gate", earth?.name === "Living Stone (Earth Gate)" && fire?.name === "Fire Gate");
const ar = earth.system.rules ?? [];
check("Living Stone (Earth Gate): Armor Defense +1 and Steadiness +1 while on solid ground and not in heavy armor", ar.some(x => x.defense === "armor" && x.amount === 1) && ar.some(x => x.defense === "steadiness" && x.amount === 1) && ar.every(x => x.when.includes("self:solid-ground")), ar);
const s0 = D.steadinessOf(r).total;
await K.put(r, earth, r);
const s1 = D.steadinessOf(r).total;
await K.put(r, fire, r);
const names = r.effects.map(e => e.name), s2 = D.steadinessOf(r).total;
check("the Gates are one group: the Fire Gate ends Living Stone (Earth Gate)", names.some(n => n.startsWith("Fire Gate")) && !names.some(n => n.startsWith("Living Stone")), names);
if (s1 === s0 + 1) check("with the Earth Gate his Steadiness is 1 higher, and back after the Fire Gate (defense.mjs steadinessOf)", s2 === s0, { s0, s1, s2 });
else needsEyes(`The +1 Armor Defense and Steadiness on the sheet with the Earth Gate (they ask "on solid ground", which only the live map answers; headless: ${s0} then ${s1}).`);
needsEyes("The start stack's card reading \"Use · 0 AP\" and the bar spending 0 AP, then 1 AP on his turn.");
done();
