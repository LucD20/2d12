// foundry/to-test.md, n862-stonebind (v0.0.862): "Stonebind Grit's Hindered and Steadiness".
// Do: With Ragde (level 1), use Stonebind Grit on an Orc Warrior until it fails the Save with a Tier 1, then on another with a Tier 2.
// Expect (v0.1.10: one Effect, its length on the Tier's chip): Tier 1: Hindered (2 rounds) and Stonebind Grit (2 rounds) with value 2: the orc's Steadiness is 2 lower. Tier 2: Hindered (1 round) and
// Steadiness 1 lower for 1 round.
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const D = await K.mod("defense"), I = await K.mod("inline");
const r = K.actor("Ragde (level 1)");
await K.learn(r, "Stonebind Grit");   // v0.0.937: not one of its spells or Talents any more
const v = K.version(r, "Stonebind Grit");
const fxIn = x => K.byUuid(x.match(/@Effect\[([^|\]]+)/)?.[1]);
check("Tier 1: Hindered for 2 rounds; Tier 2: Hindered for 1 round (its buttons)", /@Condition\[hindered\|rounds:2\]/.test(v.x1) && /@Condition\[hindered\|rounds:1\]/.test(v.x2), { x1: v.x1, x2: v.x2 });
for (const [tier, x, value, rounds] of [[1, v.x1, 2, 2], [2, v.x2, 1, 1]]) {
  const orc = K.actor("Orc Warrior"), before = D.steadinessOf(orc).total, fx = fxIn(x);
  await I.applyConditionChip(x.match(/@Effect\[[^\]]*\]/)[0], { targets: [{ uuid: orc.uuid, name: orc.name }], actor: r });
  const e = orc.effects.find(z => z.name.startsWith("Stonebind Grit"));
  check(`Tier ${tier}: Stonebind Grit, value ${value}, ${rounds} round${rounds > 1 ? "s" : ""}`, !!fx && e?.flags.twod12.value === value && e.flags.twod12.duration.rounds === rounds, { fx: fx?.name, flags: e?.flags.twod12.duration });
  check(`Tier ${tier}: the orc's Steadiness is ${value} lower`, D.steadinessOf(orc).total === before - value, { before, now: D.steadinessOf(orc) });
}
needsEyes("The Save's Tier and the buttons on the card in the chat, and the icons on the orc's token.");
done();
