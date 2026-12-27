// Run with: node tools/tests/run.mjs t783
// The audit of 2026-12-27, F1-010 (book, Bestiary, Threatening): an NPC threatens within the Distance of its melee Basic attack, and with nothing else;
// a PC threatens with the Melee weapon they wield, and a Talent's melee Action of theirs doesn't make them threaten.
import { magicKit, check, done } from "./checklist/_c-magic.mjs";
const K = await magicKit(), FL = await K.mod("flanking"), W = await K.mod("weaponrange");
console.log("--- the Bestiary");
for (const n of K.raw.npcs) { const a = K.actor(n.name), p = FL.threatProfile(a), m = W.npcBasics(a).filter(i => i.system.traits.has("melee")); check(`${n.name}: ${p.max ? `up to ${p.max}` : "no one"}`, !!m.length === p.max > 0 && p.min === 1, m.map(i => `${i.name} (${i.system.distance})`)); }
console.log("--- only the Basic attack, at its Distance");
const orc = K.actor("Orc Warrior"), basic = W.npcBasics(orc).find(i => i.system.traits.has("melee")), max = () => FL.threatProfile(orc).max;
basic.system.distance = "Reach (3)"; check("a Basic attack at Reach (3)", max() === 3, max());
basic.system.distance = "2"; check("a Basic attack at Distance 2", max() === 2, max());
basic.system.basicAttack = false; check("the same Action, no Basic attack any more: no one", max() === 0 && FL.noThreatWhy(orc) === "no melee Basic attack", [max(), FL.noThreatWhy(orc)]);
console.log("--- a PC");
const tirza = K.actor("Tirza (level 1)");
const a = K.own(K.actor("Grave Wisp"), "Slipping Touch", "action") ?? null;
tirza.items.set?.("touch", a); check("Tirza, with a melee Action that deals damage and no Melee weapon in hand: no one", FL.threatProfile(tirza).max === 0 && [...tirza.items].some(i => i.name === "Slipping Touch"), FL.threatProfile(tirza));
done();
