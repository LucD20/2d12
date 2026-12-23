// foundry/to-test.md, n931-area-wall (v0.0.931): "Line of Effect to the Point of Origin".
// Setup: Kaela (level 1) next to a wall.
// Do: Aim Blood Bloom behind the wall and click.  Expect: Red, "No Line of Effect to the Point of Origin.", and the click places nothing.
// Do: Aim at a corner on her side and click.  Expect: It places.
// Do: Repeat with her Leaning at the wall's end.  Expect: She can also place where her Leaning corner reaches.
// The real placement runs (actions.mjs useAction > template.mjs), its mouse moved and clicked by the test.
import { mapKit, aim, use, RED, check, needsEyes, done } from "./_a-map.mjs";
const K = await mapKit();
const L = await K.mod("lean");
const ka = K.actor("Kaela (level 1)"), bloom = K.own(ka, "Blood Bloom", "action"), tok = K.place(ka, 5, 5);
tok.isOwner = true;
K.wall(6, 3, 6, 6);   // along her right side, ending at her square's bottom-right corner
/** Uses Blood Bloom, aims at a corner and clicks it: what the bar and the map show, and whether the area was placed. Cancelled when it wasn't. */
async function aimAt(x, y) {
  aim(ka);
  const run = use(K, ka, bloom, { tier: null }), notes = K.notes.length;
  if (!await K.waitPlacing()) throw new Error("Blood Bloom asked for no area.");
  K.mouse(x, y);
  const bar = K.bar(), fills = K.fills();
  K.clickMap(x, y);
  const placed = !K.placing();
  if (!placed) K.key("Escape");
  const r = await run;
  return { text: bar.text, warn: bar.warn, placeOff: bar.placeOff, red: fills.length > 0 && fills.every(c => c === RED), placed, rolled: r.windows > 0, notes: K.notes.slice(notes).map(n => n.text) };
}
const behind = await aimAt(8, 5);
check('behind the wall: the bar says "No Line of Effect to the Point of Origin." as a warning, with Place off', behind.text === "No Line of Effect to the Point of Origin." && behind.warn && behind.placeOff, behind);
check("its squares are filled red", behind.red, behind);
check("the click places nothing (the area still waits for a place) and nothing is rolled", !behind.placed && !behind.rolled, behind);
const near = await aimAt(3, 4);
check("a corner on her side: no warning, not red, and the click places it (the roll window follows)", !near.warn && !near.red && near.placed && near.rolled, near);
await K.give(ka, "Leaning");
await L.leanTo(tok, "br");
check("she is Leaning at the wall's end (her bottom-right corner, the wall's end)", ka.statuses.has("leaning") && L.leanOf(tok)?.corner === "br", { st: [...ka.statuses], lean: L.leanOf(tok) });
const round = await aimAt(8, 5);
check("Leaning: the same corner behind the wall is now placed", !round.warn && !round.red && round.placed && round.rolled, round);
const own = await aimAt(3, 7);
check("and a corner on her side still places", own.placed && !own.warn, own);
await L.leanTo(tok, "tl");
const away = await aimAt(8, 5);
check("Leaning at a corner that doesn't reach it (top-left), it is refused again", !away.placed && away.text === "No Line of Effect to the Point of Origin.", away);
needsEyes("With walls drawn in Foundry: the red squares and the bar's red sentence as they look, and the Leaning token at a real wall's end.");
done();
