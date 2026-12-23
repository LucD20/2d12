// foundry/to-test.md, n938-fading-twice (v0.0.938): "A Fading condition that comes twice".
// Setup: A combat, on the turn of Kaela (level 1).
// Do: Put Vulnerable 2 (Fading) on an Orc Warrior, then Vulnerable 1 for 3 rounds.  Expect: The orc has both. Vulnerable 2 counts: rolls against it
// have 2 Boons, never 3.
// Do: End turns for one round.  Expect: Both are at 1, and it gives 1 Boon.
// Do: End turns for two more rounds.  Expect: The Fading one ends first; the other stays until its third round ends.
import { table, fight, endTurn, aim, use, check, needsEyes, note, done } from "./_b-table.mjs";
const K = await table();
const E = await K.mod("effects"), RD = await K.mod("rolldlg");
const ka = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); K.place(ka, 0, 0); K.place(orc, 1, 0);
const c = await fight(K, [ka, orc]);
const vul = K.item("Vulnerable", "conditions"), by = () => E.originInfo(ka.uuid);
const now = () => [...orc.effects].filter(e => /^Vulnerable/.test(e.name)).map(e => `${e.name} ${e.flags.twod12.duration.until === "fading" ? "(Fading)" : `(${e.flags.twod12.remaining} left)`}`).sort((a, b) => /Fading/.test(b) - /Fading/.test(a)).join(" + ");
globalThis.__twod12Pick = o => { return o.result(); };   // out of her turn the system asks first ("It is not Kaela's turn."): yes
/** Kaela's Basic Attack on the orc, in the real roll window: its Boons against him, and what the ledger says of each Vulnerable. */
const boons = async () => {
  aim(ka, orc);
  const r = await use(K, ka, K.own(ka, "Basic Attack", "action"), { tier: null }), calc = RD.creatureCalc(r.inp, r.st, r.inp.creatures[0].uuid);
  return { net: calc.boons - calc.banes, lines: r.lines.filter(l => /Vulnerable/.test(l.name)).map(l => `${l.amount} ${l.state} ${l.text}`) };
};
/** Ends turns until Kaela's own turn has just ended: a round, as the book counts it (Chapter 2, Rounds: at the end of the turn it was applied in, the first one not counting). */
const round = async () => { do await endTurn(c); while (c.combatant.actor !== ka); const atHers = now(); await endTurn(c); return atHers; };
await E.createEffect(orc, vul, by(), { value: 2, duration: { until: "fading" } });
await E.createEffect(orc, vul, by(), { value: 1, duration: { until: "rounds", rounds: 3 } });
check("the orc has both: Vulnerable 2 (Fading) and Vulnerable 1 for 3 rounds", now() === "Vulnerable 2 (Fading) + Vulnerable 1 (3 left)", now());
let b = await boons();
check("Vulnerable 2 counts: a roll against him has 2 Boons, not 3", b.net === 2 && b.lines.some(l => /^▲2 on/.test(l)) && b.lines.some(l => /^▲1 na .*counts once/.test(l)), b);
await endTurn(c);
check("the end of the turn they came in counts nothing", now() === "Vulnerable 2 (Fading) + Vulnerable 1 (3 left)", now());
const atHers = await round();
check("one round: both are at 1", now() === "Vulnerable 1 (Fading) + Vulnerable 1 (2 left)", now());
b = await boons();
check("and it gives 1 Boon", b.net === 1, b);
note(`the count is at the END of Kaela's next turn (book, Chapter 2, Rounds): when her next turn starts, a full trip around the tracker later, the orc still reads "${atHers}". Someone who stops there sees 2 and 1; the Do reads better as "End turns until Kaela's next turn has ended".`);
await round();
check("a second round: the Fading one has ended, the other stays", now() === "Vulnerable 1 (1 left)", now());
b = await boons();
check("it still gives 1 Boon", b.net === 1, b);
const third = await round();
check("the other stays until its third round ends, then goes", third === "Vulnerable 1 (1 left)" && now() === "", { third, now: now() });
b = await boons();
check("then no Boon", b.net === 0, b);
needsEyes("The orc's two Vulnerable icons on his token with their numbers, and the way you put them on him (the condition window's value, Fading and rounds).");
done();
