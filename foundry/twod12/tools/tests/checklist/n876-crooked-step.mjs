// foundry/to-test.md, n876-crooked-step (v0.0.876): "Crooked Step's curse asks a price on the first Move". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_witch2.mjs";
const K = await rag();
const t = K.actor("Tirza (level 1)"), v = K.version(t, "Crooked Step");
const c2 = K.item("Crooked Step", "effects"), r = c2.system.rules[0];
check("Tier 1's curse (2 rounds): its first movement with an Action on its own turn asks a toll: [R] 1d10! Ps, or 1 square then Prone", v.x1.includes(`${c2.uuid}|who:targets|rounds:2]`) && r.what === "toll" && r.dice === "1d10!" && r.pool === "M" && r.subtype === "Ps" && r.orSquares === 1 && r.orEffect?.name === "Prone" && r.oncePer === "turn" && r.when.includes("self:own-turn"), { name: c2.name, r });
check("Tier 2: the same, 1 round", v.x2.includes(`${c2.uuid}|who:targets|rounds:1]`), v.x2);
needsEyes("The bottom bar asking before it moves, \"Move 1, then Prone\" ending the move, \"Take [R] 1d10! Ps\" dealing it once a turn, and a drag refused with \"use Advance from the HUD\".");
done();
