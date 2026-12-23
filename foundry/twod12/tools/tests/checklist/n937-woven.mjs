// foundry/to-test.md, n937-woven (v0.0.937): "One [Woven] spell at a time".
// Setup: A combat.
// Do: Cast Borrowed Pace with Tirza (level 1) on an Orc Warrior until Tier 1 or 2, then in a later turn on a Wolf until it lands.
// Expect: The orc's Borrowed Pace is gone and the wolf has it. Tirza's own Borrowed Pace (Pace), when the spell gives it, stays with the newest cast only.
import { magicKit, aim, use, check, done } from "./_c-magic.mjs";
const K = await magicKit();
const I = await K.mod("inline");
const t = K.actor("Tirza (level 1)"), orc = K.actor("Orc Warrior"), wolf = K.actor("Wolf");
K.place(t, 5, 5); K.place(orc, 8, 5); K.place(wolf, 8, 7);
const c = await K.fight(t, orc, wolf);
const mine = a => a.effects.filter(e => e.name.startsWith("Borrowed Pace")), names = a => mine(a).map(e => e.name), aimOf = e => e?.flags?.twod12?.aimUuid ?? "";
// a real cast: the roll window, the Save card, and the creature's Save rolled from it (inline.mjs saveRollAll) with fixed dice
const cast = async (target, dice) => {
  aim(t, target);
  let k = 0; Object.defineProperty(K.ash, "face", { get: () => dice[k++ % dice.length], configurable: true });
  const r = await use(K, t, K.own(t, "Borrowed Pace", "action"), { tier: 2 }), msg = r.msgs.find(m => m.getFlag("twod12", "saveCard"));
  await I.saveRollAll(msg); await K.ash.settle();
  return msg.getFlag("twod12", "saveCard")?.rows?.[0]?.result?.tier ?? 0;
};
const WHY = "the Save card gives the Tier's Effects with originInfo(cfg.actorUuid) (inline.mjs giveSaveTier), which names no Action, so rulequery.mjs enforceExclusivity can't tell that the target's Effect and Tirza's (Pace) come from one use: the second ends the first";

const t1 = await cast(orc, [1, 1]);   // 2 and Doubles: Tier 2
check("cast on the orc, its Save a Tier 1 or 2: the orc has Borrowed Pace and Tirza Borrowed Pace (Pace)", [1, 2].includes(t1) && names(orc).length === 1 && names(t).join() === "Borrowed Pace (Pace)", { tier: t1, orc: names(orc), tirza: names(t), why: WHY });
const had = names(orc).length === 1;
await K.round(c, 2);
const t2 = await cast(wolf, [1, 2]);   // 3: Tier 1
check("cast on the wolf in a later turn, its Save a Tier 1 or 2: the wolf has it", [1, 2].includes(t2) && names(wolf).length === 1, { tier: t2, wolf: names(wolf), why: WHY });
check("the orc's Borrowed Pace, there until then, is gone", had && names(orc).length === 0, { hadItBefore: had, now: names(orc) });
check("Tirza has one Borrowed Pace (Pace), the newest cast's (aimed at the wolf)", names(t).join() === "Borrowed Pace (Pace)" && aimOf(mine(t)[0]) === wolf.uuid, mine(t).map(e => [e.name, aimOf(e)]));
done();
