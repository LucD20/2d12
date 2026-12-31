// foundry/to-test.md, n884-talent-category (v0.0.884): "The playtest Talents' Actions say Combat Talent".
// Do: Open Durnik Hearthguard (level 1)'s sheet and read Oath of Burden and Bear the Blow (Shared Burden's Actions).
// Expect: Each card's head reads "Combat Talent 1", not "Playtest Talent 1".
import { rag, check, needsEyes, done } from "./_rag.mjs";
const K = await rag();
const CFG = await K.mod("config");
const du = K.actor("Durnik Hearthguard (level 1)");
for (const n of ["Oath of Burden", "Bear the Blow"]) await K.learn(du, n);   // a Talent he no longer starts with
for (const n of ["Oath of Burden", "Bear the Blow"]) {
  const s = K.own(du, n, "action").system, head = CFG.categoryText({ group: s.group, category: s.category, level: s.level });
  check(`${n}'s head reads "Combat Talent 1" (config.mjs categoryText on its data)`, head === "Combat Talent 1", { head, category: s.category, level: s.level });
}
needsEyes("The head drawn at the far right of the sheet's card title.");
done();
