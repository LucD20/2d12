// foundry/to-test.md, n876-crooked-step (v0.0.876): "Crooked Step's curse asks a price on the first Move". (Do / Expect: see foundry/to-test.md.)
import { rag, check, needsEyes, done } from "./_witch2.mjs";
const K = await rag();
const t = K.actor("Tirza (level 1)"), v = K.version(t, "Crooked Step");
const c2 = K.byUuid(v.fx.t1[0].uuid), r = c2.system.rules[0];
check("Tier 1's curse (2 rounds): its first [Move] Action on its own turn asks a toll: 1 more AP, or 1 square then Prone", c2.name === "Crooked Step (2 rounds)" && r.what === "toll" && r.ap === 1 && r.orSquares === 1 && r.orEffect?.name === "Prone" && r.oncePer === "turn" && r.when.includes("action:trait:move") && r.when.includes("self:own-turn"), { name: c2.name, r });
check("Tier 2: the same, 1 round", K.byUuid(v.fx.t2[0].uuid)?.system.ends.duration.rounds === 1 && K.byUuid(v.fx.t2[0].uuid)?.system.rules[0].what === "toll");
needsEyes("The bottom bar asking before it moves, \"Move 1, then Prone\" ending the move, \"Pay 1 AP\" taking the AP once a turn, and a drag refused with \"use Advance from the HUD\".");
done();
