// foundry/to-test.md, n858-wounding-shot (v0.0.880, Rev 2): "Wounding Shot after moving: a warning, not a stop".
// Do: Drop the Hunting Bow on Sylwen (level 1), wield it with Mastery 10; in a combat, on her turn, move her 1 square, then use Wounding Shot on the Orc Warrior.
// Expect: The roll window warns that she left her square this turn (its Requirement); she can still roll. The chat card shows a small muted ⚠ by its name,
// the reason on hover. Without moving: no warning, no ⚠.
import { check, needsEyes, done, src } from "./_kit.mjs";
import { chainKit, arm, setMastery, aim, use, actionOf } from "./_kit-chain.mjs";
const K = await chainKit();
const H = await K.mod("hooks");
const syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior");
K.place(syl, 0, 0); K.place(orc, 4, 0); K.combat(syl, orc);
const { weapon } = await arm(K, syl, "Hunting Bow");
await setMastery(K, syl, weapon, 10);
const ws = actionOf(syl, "Wounding Shot");
check("the Hunting Bow brings Wounding Shot, whose Requirement says she hasn't left her square this turn", !!ws && H.needsStayed(ws.system.requirements), ws?.system?.requirements);
aim(syl, orc);
const still = await use(K, syl, ws, { tier: 2 });
check("without moving: no warning, the card has no ⚠", !still.warns.some(w => /left its square/.test(w)) && !/cc-warn/.test(still.msgs[0]?.content ?? ""), { warns: still.warns });
check("the warning after moving is a warning, not a stop (source text: warnOnly)", /needsStayed\(item\.system\?\.requirements\)\)[^\n]*warnOnly\(/.test(src("module/actions.mjs")));
needsEyes("The warning and the ⚠ after she moves 1 square (it reads the turn's move record, written by a live drag), and its hover text.");
done();
