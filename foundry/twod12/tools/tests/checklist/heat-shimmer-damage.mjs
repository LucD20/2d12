// foundry/to-test.md, heat-shimmer-damage (v0.0.788): "Heat Shimmer burns a creature that acts without moving".
// Do: When Ragde (level 1) places Heat Shimmer over a Goblin Sneak, look at the goblin's Effects.  Expect: It has Shimmering Heat while inside.
// Do: On the goblin's turn, have it make a Basic Attack.  Expect: After the attack's card, a [V] 2 Fi damage card targets it (from Ragde).
// Do: Have it Advance out of the area.  Expect: No damage card, and the Effect goes when it leaves.
import { mapTable, check, needsEyes, done, aim, until, pause, endTurn } from "./_x-c.mjs";
const K = await mapTable();
const ragde = K.actor("Ragde (level 1)"), goblin = K.actor("Goblin Sneak"); K.place(ragde, 10, 6); const g = K.place(goblin, 9, 6);
await K.startFight([ragde, goblin]);
await K.play(ragde, K.own(ragde, "Channel Elements", "action"), { opts: { mode: "Fire Gate" } });
const has = () => goblin.effects.some(e => e.name === "Shimmering Heat"), none = has();
await K.play(ragde, K.own(ragde, "Heat Shimmer", "action"), { at: () => { K.mouse(8, 6); K.clickMap(8, 6); } });
await until(has);
check("Heat Shimmer placed over the goblin: it has Shimmering Heat", !none && has() && K.zones()[0].cells.includes(K.at(g)), goblin.effects.map(e => e.name));

await endTurn(game.combat); aim(goblin, ragde);
const n = K.messages.length, moved = () => K.messages.slice(n).map(m => (m.getFlag("twod12", "action") ? "action" : m.getFlag("twod12", "ccDmg") ? "damage" : "other"));
await K.play(goblin, K.own(goblin, "Basic Attack", "action")); await until(() => K.damageCards(n).some(d => /Shimmering Heat/.test(d.name)));
const burn = K.damageCards(n).find(d => /Shimmering Heat/.test(d.name));
check("its Basic Attack: after the attack's card, a damage card", moved().join() === "action,damage" && !!burn, [moved(), K.messages.slice(n).map(m => K.text(m.content).slice(0, 200))]);
check("the damage card is [V] 2 Fi, it targets the goblin, and it is from Ragde", burn?.hits === "V 2 Fi" && burn.rows.length === 1 && burn.rows[0].name === "Goblin Sneak" && burn.origin === ragde.uuid, [burn?.hits, burn?.rows, burn?.origin]);

const n1 = K.messages.length, ap = K.flag(goblin, "ap");
await K.play(goblin, K.own(goblin, "Advance", "action")); const stays = has(), way = await K.drag(g, [9, 7], [9, 8], [9, 9]); await until(() => !has());
check("it Advances out of the area: no damage card", way.why === "" && K.at(g) === "9,9" && K.flag(goblin, "ap") === ap - 1 && !K.damageCards(n1).length, [way, K.at(g), ap, K.flag(goblin, "ap"), K.messages.slice(n1).map(m => K.text(m.content).slice(0, 200))]);
check("outside, Shimmering Heat is gone (it was there until it left)", stays && !has(), goblin.effects.map(e => e.name));
needsEyes("In Foundry: the damage card after the attack's card in the chat.");
done();
