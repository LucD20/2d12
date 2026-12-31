// Found by conditions-by-hand (its last step). An NPC at 0 dies or falls Unconscious (Chapter 4, NPCs Going Down; v0.1.73: "An NPC never breaks"), and its sheet says so;
// the HUD says Dying or Shattered. Red until the bug is fixed (foundry/test-reset/bugs-G.md, 1 and 3): its name starts with "_", so the suite leaves it out; the fix takes that off.
// Setup: An Orc Warrior in a fight, selected.
// Do: Deal it Lethal damage past its Health Pool. Expect: The HUD says Dead, as its sheet and its token do.
// Do: The same with Resolve damage. Expect: Dead, not Shattered.
// Do: With "Bloodied, Strained and Down" off, fill its Health Pool, then switch it on. Expect: It is Dead: its token and its place in the turns say so.
import { check, done } from "./_kit.mjs";
import { switches } from "./_x-g.mjs";
const B = await switches(), { K } = B, F = "twod12", HB = await K.mod("healthbar"), D = await K.mod("damage");
const orc = K.actor("Orc Warrior"), two = K.actor("Orc Warrior", { name: "Orc Two" }), ave = K.actor("Aveline (level 1)"); K.place(orc, 9, 9); K.place(ave, 8, 9); K.place(two, 12, 9); await B.fight([[ave, 20], [orc, 10], [two, 5]]);
const hud = (a = orc) => B.tagOf(a), token = (a = orc) => HB.planHealthBar(a.system, a.statuses, 100).overlay?.label ?? "";
const deal = async (v, r, a = orc) => { await D.applyToActor(a, { B: { l: v, n: 0 }, M: { l: r, n: 0 } }, { announce: false }); await B.pause(250); };
const heal = async () => { await orc.update({ "system.damage.bodyLethal": 0, "system.damage.mindLethal": 0 }); await B.pause(250); };

await deal(orc.system.pool + 2, 0); const a = { dead: orc.statuses.has("dead"), token: token(), hud: await hud() };
check("killed by Vigor damage, it is Dead, and its token says so", a.dead && /dead/i.test(a.token), a);
check("and the HUD says Dead", a.hud === "Dead", a.hud);
await heal(); await deal(0, orc.system.pool + 2); const b = { dead: orc.statuses.has("dead"), hud: await hud() };
check("killed by Resolve damage, the HUD says Dead", b.dead && b.hud === "Dead", b);
await game.settings.set(F, "autoStates", false); await deal(two.system.pool + 2, 0, two);
check("(another orc) the switch off, nothing marks it", !two.statuses.has("dead") && !two.system.atZero, [...two.statuses]);
await game.settings.set(F, "autoStates", true); await B.pause(400); const c = { down: two.system.atZero, dead: two.statuses.has("dead"), token: token(two), hud: await hud(two) };
check("the switch on again: it is Dead", c.down && c.dead && /dead/i.test(c.token), c);
done();
