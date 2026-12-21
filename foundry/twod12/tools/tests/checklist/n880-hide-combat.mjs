// foundry/to-test.md, n880-hide-combat (v0.0.880): "Hide counts only the combat's creatures".
// Do: When the Goblin Sneak Hides in a combat while a token that isn't in the combat stands on the scene.
// Expect: The Hide card and the Hidden marks list only creatures in the combat; out of combat, every token counts as before.
import { rag, check, needsEyes, src, done } from "./_rag.mjs";
const K = await rag();
const HD = await K.mod("hide");
const g = K.actor("Goblin Sneak"), a = K.actor("Aveline (level 1)"), out = K.actor("Orc Warrior");
K.place(g, 0, 0); K.place(a, 3, 0); K.place(out, 0, 3);
check("out of combat: no limit (hide.mjs fightTokenIds gives null: every token counts)", HD.fightTokenIds() === null);
K.combat(g, a);
const ids = HD.fightTokenIds();
check("in a combat on this scene: only the combat's tokens (the Orc out of it is not among them)", ids instanceof Set && ids.has(a.token.id) && ids.has(g.token.id) && !ids.has(out.token.id), ids && [...ids]);
check("hideCandidates skips a token outside that set (source text)", /if \(inFight && !inFight\.has\(t\.id\)\) continue;/.test(src("module/hide.mjs")));
needsEyes("The Hide card's list and the Hidden marks on the map (who can't see the goblin is read from the live canvas).");
done();
