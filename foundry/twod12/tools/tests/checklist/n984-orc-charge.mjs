// foundry/to-test.md, n984-orc-charge (v0.0.984): "The orc's Charge and Lingering in a fight".
// Do: Charge with an Orc Warrior, then press its Basic Attack on the Charge's card.
// Expect: The roll window opens on Hamstringing Axe, with 1 Boon.
// Do: Have a creature with Lingering play two turns, and swap in one of them.
// Expect: One Lingering card a round, at the end of its own turn.
import { npcKit, check, pause, until, done } from "./_x-e.mjs";
const K = await npcKit();
const orc = K.actor("Orc Warrior"), syl = K.actor("Sylwen (level 1)"), dur = K.actor("Durgan (level 1)");
const c = await K.start([orc, 4, 5], [syl, 9, 5], [dur, 9, 12]);

// ---- 1: the Charge, through its own bar on the map
let bar = null;
const [charge] = await K.paged(async () => {
  const m = await K.act(orc, "Charge", [syl], 2);
  await until(() => bar && orc.token.col === 4, 1000); await pause(100); K.press(bar, ".lb-w-go"); await until(() => orc.token.col !== 4, 2000); await pause(300);
  return m;
}, b => { if (/lb-w-go/.test(b.inner)) bar ??= b; });
check("the Charge brings the orc next to Sylwen", !!bar && orc.token.col === 8 && orc.token.row === 5, [orc.token.col, orc.token.row]);
const chip = K.chips(charge).find(x => x.kind === "Use");
check("its card has the Basic Attack button, with 1 Boon", /Basic Attack \(1 Boon\)/.test(chip?.label ?? ""), K.chips(charge).map(x => x.label));
canvas.tokens.releaseAll(); orc.token.object.control(); K.ash.target(syl);
const wins = await K.realWindow(() => K.chipClick(charge, chip ?? { kind: "Use", cfg: {} })), w = wins[0];
check("pressed, one roll window opens, on Hamstringing Axe", wins.length === 1 && w.inp.name === "Hamstringing Axe" && /Hamstringing Axe/.test(K.text(w.html)), wins.map(x => x.inp.name));
const on = (w?.lines ?? []).filter(l => l.group === "roll" && l.state === "on");
check("with 1 Boon, the Charge's, and nothing else counted", on.length === 1 && on[0].amount === "▲1" && on[0].name === "Charge", on.map(l => [l.name, l.amount]));
check("against Sylwen", w?.inp.creatures.length === 1 && w.inp.creatures[0].name === syl.name, w?.inp.creatures?.map(x => x.name));

// ---- 2: Lingering, two turns, a swap in the second
await K.give(syl, "Lingering", { origin: orc });
const burns = () => K.messages.filter(m => K.dmgOf(m) && /^Lingering/.test(K.dmgOf(m).name)).map(m => K.dmgOf(m).rows[0].name.split(" ")[0]).join();
const log = [], who = () => c.combatant.name.split(" ")[0], end = async o => { const w0 = who(), r = c.round, n = burns(); await K.endTurn(o); const now = burns(); log.push(`${r}: ${w0}${now === n ? "" : ` burns ${now.slice(n.length).replace(/^,/, "")}`}`); };
while (who() !== "Orc") await end();
log.length = 0; const r0 = c.round;
await end(); await end(); await end();   // the orc, Sylwen, Durgan
check("round 1: one Lingering card, at the end of Sylwen's own turn", log.join("; ") === `${r0}: Orc; ${r0}: Sylwen burns Sylwen; ${r0}: Durgan`, log);
log.length = 0; await end();
const at = a => c.combatants.find(x => x.actor === a), C = await K.mod("combat"), before = burns();
await at(syl).update({ "flags.twod12.acted": false });
// Foundry's hook after a swap, and its prior state, are this test's guess at what Foundry sends
const prior = { round: c.round, turn: c.turn, combatantId: at(syl).id, tokenId: at(syl).tokenId };
await C.performSwap(c, at(syl).id, at(dur).id); Hooks.callAll("combatTurnChange", c, prior, {}); await pause(150);
check("round 2: Sylwen swaps with Durgan as her turn begins (hand-made hook): it is his turn, and she takes no Lingering for it", who() === "Durgan" && burns() === before, { who: who(), notes: K.notes.slice(-2) });
await end(); await end();
check("one Lingering card again, at the end of her turn, now after his (hand-made hook)", log.join("; ") === `${r0 + 1}: Orc; ${r0 + 1}: Durgan; ${r0 + 1}: Sylwen burns Sylwen` && c.round === r0 + 2, log);

// ---- the case that v0.0.984 fixed (Lucas: "Lingering triggered at the start and end of turn"): the hook's prior state already names the creature whose turn begins
log.length = 0; const r3 = c.round, order = c.turns.map(t => t.name.split(" ")[0]);
for (const _ of order) await end({ late: true });
check("with a prior state that already names the next creature (hand-made hook): still one card, at the end of her turn, none at its start", log.join("; ") === order.map(n => `${r3}: ${n}${n === "Sylwen" ? " burns Sylwen" : ""}`).join("; "), log);
// and a turn left open beside hers: the one that ended is still the one the hook names
while (who() !== "Sylwen") await end();
await at(dur).update({ "flags.twod12.apTurn": `${c.round - 1}:${at(dur).id}`, "flags.twod12.apRegained": "", "flags.twod12.frozen": null });
log.length = 0; const r4 = c.round; await end();
check("with another creature's turn left open too (hand-made data), the turn that ends is hers: one card", log.join() === `${r4}: Sylwen burns Sylwen`, log);
done();
