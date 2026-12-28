// foundry/to-test.md, n864-squares (v0.0.864): "Difficult and burning squares under a creature".
// Setup: Drop Stonebind Grit on Ragde (level 1). In combat with an Orc Warrior, Earth Gate active. No window asks first in any step, and the targets stay.
// Do: Cast Stonebind Grit on the orc and press its Effect's button.  Expect: The orc's square becomes Difficult Terrain (2 rounds).
// Do: Use Living Stone when a Strike would hit him and press its button.  Expect: Ragde's own square becomes Difficult Terrain.
// Do: With the Fire Gate, get a Critical with Elemental Blast and press the button on its Critical row.
// Expect: One square of the orc (the nearest to Ragde) becomes [HT: Turn] 2 Fi for 1 round.
// Do: End the combat.  Expect: All three are removed.
// The Critical is the GM's forced one. The orc has one square, so "the nearest" is also asked of the Ogre Chieftain (2 x 2). Using a Reaction on
// yourself lets go of the user's targets (moment.mjs), so the orc is targeted again before Living Stone's button is pressed.
import { mapTable, pageOf, check, needsEyes, done, pause, until, aim, endTurn } from "./_x-c.mjs";
const K = await mapTable();
const MO = await K.mod("moment"), A = await K.mod("actions");
const ragde = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior"), ogre = K.actor("Ogre Chieftain");
const grit = await K.drop(ragde, "Stonebind Grit"), o = (K.place(ragde, 5, 5), K.place(orc, 8, 5)); K.place(ogre, 8, 3);
await K.startFight([ragde, orc, ogre]); MO.registerMomentHooks();
const gate = m => K.play(ragde, K.own(ragde, "Channel Elements", "action"), { opts: { mode: m } });
const cardIn = list => list.find(m => m.getFlag("twod12", "action")), aimed = () => [...game.user.targets].map(t => t.name).join();
/** What a new Region covers: its squares, its Difficult Terrain, its rounds, its [HT]. */
const read = g => {
  const cells = []; void canvas.regions.placeables;
  for (let x = 0; x < 15; x++) for (let y = 0; y < 15; y++) if (g.testPoint({ x: x * 100 + 50, y: y * 100 + 50 })) cells.push(`${x},${y}`);
  const ht = g.flags.twod12.zone?.inside?.find(x => x.row === "hazardousTerrain");
  return { cells: cells.join(" "), difficult: g.behaviors.some(b => b.type === "modifyMovementCost" && b.system.difficulties.walk === 2), rounds: g.flags.twod12.remaining, ht: ht ? `${ht.patterns} ${ht.damage.map(d => `${d.dice}${d.pool} ${d.subtype}`)}` : "" };
};
/** A button of a card, pressed: the areas it put on the map, and whether anything was asked or the targets changed. */
const quiet = [];
const press = async (msg, words) => {
  const had = new Set(K.scene.regions.map(g => g.id)), open = foundry.applications.instances.size, before = aimed(), n = K.notes.length;
  const pressed = K.chip(msg, words); await Promise.race([pressed, pause(1000)]);
  const bar = K.bar(); if (bar) { bar.el.querySelector(".lb-main").click(); await pressed; }   // an area waiting to be placed: said below
  await pause(150);
  quiet.push({ asked: foundry.applications.instances.size - open, bar: !!bar, notes: K.notes.slice(n), before, after: aimed() });
  return K.scene.regions.filter(g => !had.has(g.id)).map(read);
};

// ---- Stonebind Grit
await gate("Earth Gate"); aim(ragde, orc);
const stone = await press(cardIn((await K.play(ragde, grit)).msgs), /Difficult Terrain/);
check("Stonebind Grit's button: the orc's square is Difficult Terrain, 2 rounds", stone.length === 1 && stone[0].cells === "8,5" && stone[0].difficult && stone[0].rounds === 2, stone);

// ---- Living Stone, when the orc's Strike would damage him
await K.own(ragde, "Living Stone", "action").unsetFlag("twod12", "offer");
await endTurn(game.combat); K.put(o, 6, 5); aim(orc, ragde);
const strike = cardIn((await K.play(orc, K.own(orc, "Basic Attack", "action"))).msgs); await A.openDamage(strike, { shift: true });
const applied = K.apply(strike), rx = () => K.messages.find(m => m.flags.twod12?.rx); await until(rx);
const had = new Set(K.messages), mine = () => cardIn(K.messages.filter(m => !had.has(m)));
await K.answering(async () => { MO.rxClick(rx(), pageOf(rx().content).querySelector('[data-twod12="rxUse"]'), {}); await until(mine); });
await applied; aim(ragde, orc);
const own = await press(mine(), /Difficult Terrain/);
check("Living Stone's button, used against the orc's Strike: Ragde's own square is Difficult Terrain", /^Living Stone/.test(K.text(mine().content)) && own.length === 1 && own[0].cells === "5,5" && own[0].difficult, own);

// ---- the Fire Gate's Critical, on his next turn
while (game.combat.combatant.actor !== ragde) await endTurn(game.combat);
await gate("Fire Gate");
const blast = async who => { aim(ragde, who); return cardIn((await K.play(ragde, K.own(ragde, "Elemental Blast (Fire)", "action"), { tier: 4 })).msgs); };
const crit = await blast(orc), chipRow = pageOf(crit.content).querySelectorAll("[data-twod12-inline]").find(x => /HT: Turn/.test(x.textContent))?.closest(".cc-critbox");
const fire = await press(crit, /HT: Turn/), big = await press(await blast(ogre), /HT: Turn/);
check("the Critical row's button: the orc's square is [HT: Turn] 2 Fi for 1 round", /^\s*Critical/.test(chipRow?.textContent ?? "") && fire.length === 1 && fire[0].cells === "6,5" && fire[0].ht === "turn 2B Fi" && fire[0].rounds === 1, [fire, chipRow?.textContent]);
check("of a creature with four squares, one burns: the nearest to Ragde", big.length === 1 && big[0].cells === "8,4" && big[0].ht === "turn 2B Fi", big);
check("no button opened a window or an area to place, and none gave a warning", quiet.length === 4 && quiet.every(q => !q.asked && !q.bar && !q.notes.length), quiet);
check("the targets stay after each button", quiet.every(q => q.before && q.after === q.before), quiet);

// ---- the combat ends
const there = K.scene.regions.map(g => read(g).cells).sort(); Hooks.callAll("deleteCombat", game.combat); await pause(100);
check("the combat ended: all of them are gone from the map", there.join(" / ") === "5,5 / 6,5 / 8,4 / 8,5" && K.scene.regions.length === 0, [there, K.scene.regions.map(read)]);
needsEyes("In Foundry: the squares drawn on the map, and the buttons on the cards.");
done();
