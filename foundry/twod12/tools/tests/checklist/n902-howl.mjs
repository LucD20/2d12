// foundry/to-test.md, n902-howl (v0.0.902): "The Wolf's Howl unnerves".
// Do: In combat, have a Wolf use Howl on Durnik Hearthguard (level 1) and get a Tier 1 or 2.
// Expect: It only deals its damage.
// Do: Use it until a Tier 3.
// Expect: The card shows a Daunted chip.
// Do: Click the chip, then roll with Durnik.
// Expect: Durnik is Daunted (EoT) and his rolls take 1 Bane while he sees the Wolf.
import { npcKit, check, note, done } from "./_x-e.mjs";
const K = await npcKit();
const wolf = K.actor("Wolf"), dur = K.actor("Durnik Hearthguard (level 1)");
await K.start([wolf, 5, 5], [dur, 7, 5]);

// ---- 1: a Tier 1 and a Tier 2, from the Action's use to the damage applied
const [one] = await K.act(wolf, "Howl", [dur], 1);
check("Tier 1: no damage to roll, no button, nothing on Durnik", !!K.ccOf(one) && !K.ccOf(one).hasDamage && !K.chips(one).length && !dur.effects.size && K.resolveLost(dur) === 0, { cc: K.ccOf(one)?.hasDamage, chips: K.chips(one) });
const [two] = await K.act(wolf, "Howl", [dur], 2), dmg2 = await K.rollDamage(two);
check("Tier 2: the card has no condition's button", K.ccOf(two)?.hasDamage && !K.chips(two).length, K.chips(two));
await K.applyAll(dmg2);
check("Tier 2, applied: its 1d10 lands on Resolve and nothing else does", K.resolveLost(dur) === 1 && K.vigorLost(dur) === 0 && !dur.effects.size, { lost: dur.system.damage, fx: dur.effects.map(e => e.name) });
// ---- 2: a Tier 3
const [three] = await K.act(wolf, "Howl", [dur], 3), chips = K.chips(three);
check("Tier 3: the card shows a Daunted chip", chips.length === 1 && chips[0].kind === "Condition" && chips[0].cfg.cond === "daunted" && chips[0].label === "Daunted", chips);
// ---- 3: the chip clicked, nobody selected and Durnik the card's target
canvas.tokens.releaseAll();
await K.chipClick(three, chips[0] ?? { kind: "Condition", cfg: {} });
const fx = K.fx(dur, "Daunted");
check("the click makes Durnik Daunted of the Wolf", !!fx && fx.origin === wolf.uuid && dur.statuses.has("daunted"), dur.effects.map(e => [e.name, e.origin]));
K.ash.turnOf(wolf); await K.fresh(wolf);
const [again] = await K.act(wolf, "Howl", [dur], 3), dmg3 = await K.rollDamage(again); await K.applyAll(dmg3);
check("applying a Tier 3's damage gives it too (no click), and he has it once", dur.effects.filter(e => e.name.startsWith("Daunted")).length === 1, dur.effects.map(e => e.name));
const seen = await K.counted(dur, "Basic Attack", wolf);
check("his roll's window counts 1 Bane from it", seen.opened === 1 && seen.on["Daunted (Wolf)"] === "▼1", seen.on);
check("and his next roll too, with another Action", (await K.counted(dur, "Shove", wolf)).on["Daunted (Wolf)"] === "▼1");
const blind = await K.walled(() => K.counted(dur, "Shove", wolf));
check("the Wolf out of his sight: the Bane doesn't count", blind.opened === 1 && !blind.on["Daunted (Wolf)"], blind.on);
K.ash.turnOf(wolf); await K.endTurn();   // the Wolf's turn ends, Durnik's begins
check("EoT: still on him while his own turn runs", !!K.fx(dur, "Daunted"));
await K.endTurn();
check("EoT: gone when his turn ends", !K.fx(dur, "Daunted"), dur.effects.map(e => [e.name, e.flags.twod12.duration]));
note("The chip goes to the selected token first: with the Wolf still selected it lands on the Wolf (inline.mjs handTargetTokens, v0.0.252).");
done();
