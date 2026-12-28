// foundry/to-test.md, n931-area-air (v0.0.931): "A lasting area in the air, and one around a flyer".
// Do: With Kaela (level 1) place Burning Ground 1 square up.  Expect: The fire covers its 4 squares.
// Do: Place it again 2 squares up.  Expect: A notice says nothing stays on the map.
// Do: Set Ragde (level 1)'s elevation to 3 squares and use Heat Haze with a Goblin Sneak on the ground beside him.
// Expect: Heat Haze's bar opens the side view, with the goblin Below and not a target.
// The Actions are used through their real roll window and placed on the map (template.mjs); the Zone is the Region the system makes.
import { mapTable, check, needsEyes, stale, done, aim } from "./_x-c.mjs";
const K = await mapTable();
const kaela = K.actor("Kaela (level 1)"), ragde = K.actor("Ragde (level 1)"), goblin = K.actor("Goblin Sneak");
K.place(kaela, 5, 5); const r = K.place(ragde, 15, 15), g = K.place(goblin, 16, 15);
await K.startFight([kaela, ragde, goblin]);
const burn = K.own(kaela, "Burning Ground", "action");
/** Burning Ground (its 2 AP Version, a 1 Burst) placed this many squares up, by its bar's own button; solid: "In empty air" is turned off first (a tree is there). */
const fire = async (up, solid) => {
  aim(kaela); await K.co(kaela).update({ "flags.twod12.ap": 4 }); await burn.unsetFlag("twod12", "used"); const n = K.notes.length, bar = {};
  await K.play(kaela, burn, { ap: 2, at: async () => { K.mouse(9, 6); for (let i = 0; i < up; i++) await K.bar().el.querySelector(".lb-up").click(); if (solid) await K.barButton(/^In empty air/).click();
    Object.assign(bar, { height: K.text(K.bar().el.querySelector(".lb-z").innerHTML), text: K.bar().text, warn: K.bar().warn }); K.clickMap(9, 6); bar.placed = !K.placing(); } });
  const out = { ...bar, zones: K.zones().map(z => z.cells.join(" ")), notes: K.notes.slice(n).map(x => x.text) };
  for (const z of K.zones()) await z.region.delete();
  return out;
};
const bare = await fire(1, false);
stale("Older than the code: placed in empty air (nothing solid and no creature by its Point of Origin), Burning Ground isn't placed at all: it has no roll to take the Bane (template.mjs noAir, v0.0.961)");
check("in empty air it is refused, with its reason (v0.0.961)", !bare.placed && bare.warn && /In empty air/.test(bare.text) && bare.notes.some(t => /no roll and no Save can't take it/.test(t)) && !bare.zones.length, bare);
const one = await fire(1, true);
check("1 square up, by something solid: the fire stays on the map over its 4 squares", one.placed && one.height === "1 sq. up" && one.zones.join() === "8,5 8,6 9,5 9,6", one);
const two = await fire(2, true);
check("2 squares up: a notice says that nothing stays on the map, and no fire is there", two.placed && two.height === "2 sq. up" && !two.zones.length && two.notes.some(t => /covers no ground, so nothing stays on the map/.test(t)), two);

// ---- Heat Haze around a flyer
game.combat.turn = game.combat.turns.findIndex(c => c.actor === ragde); aim(ragde); await r.update({ elevation: 3 });
await K.give(ragde, "Fire Gate");   // its Requirement
let side = "", bar = "";
await K.play(ragde, K.own(ragde, "Heat Haze", "action"), { ap: 1, confirm: b => { side = K.side(); bar = b.text; } });
check("Heat Haze from 3 squares up: its bar opens the side view, with the goblin Below", /Side view/.test(side) && /Goblin Sneak ground Below/.test(side), side);
check("and the goblin isn't a target: the bar names nobody, and nobody is targeted", /No creature in the area/.test(bar) && !K.targets().includes("Goblin Sneak"), [bar, K.targets()]);
needsEyes("In Foundry: the fire on the ground and the side view as they look.");
done();
