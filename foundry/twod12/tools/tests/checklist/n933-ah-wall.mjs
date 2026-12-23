// foundry/to-test.md, n933-ah-wall (v0.0.933): "Behind a wall" (the Area height window).
// Do: With Kaela (level 1) selected, drag the area behind a wall.
// Expect: Red, "No Line of Effect to the Point of Origin.", and nobody listed.
// Do: Put it on her side, by the end of a short wall that an Orc Warrior stands behind but that Kaela can see around.
// Expect: The orc is "Blocked".
// The window's own reading, pointer handler and HTML (areaheight.mjs AreaHeightWindow, areapics.mjs), on walls the test draws.
import { mapKit, aim, asPlayer, heightWindow, check, needsEyes, done } from "./_a-map.mjs";
const K = await mapKit();
const CV = await K.mod("cover");
const ka = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
const kt = K.place(ka, 6, 8), ot = asPlayer(K.place(orc, 11, 7));
aim(ka);
const RED = "#d9534a", GOLD = "#a88540";

// a long wall between her and the orc's side
K.wall(9, 2, 9, 14);
let w = await heightWindow(K), s = w.drag_(12, 8);
check("the window looks through Kaela's eyes", /^Seen by Kaela\./.test(s.by), s.by);
check('behind the wall it says "No Line of Effect to the Point of Origin.", as a warning', s.total === "No Line of Effect to the Point of Origin." && s.warn, s.total);
check("the area on the map is red, not gold", s.map.includes(`fill="${RED}"`) && !s.map.includes(`fill="${GOLD}"`));
check("nobody is listed", s.rows.length === 0, s.rows);
s = w.drag_(7, 7);
check("back on her side it is gold, with no warning", !s.warn && s.map.includes(`fill="${GOLD}"`) && !s.map.includes(`fill="${RED}"`), s.total);
// the orc behind it isn't seen, so moving the area there told her nothing of it; with the wall gone the same spot lists it
K.map.walls.length = 0; w.read(); s = w.drag_(12, 8);
check("with no wall there, the same place lists the orc as Hit", s.rows.length === 1 && s.rows[0].status === "hit" && /Orc Warrior/.test(s.rows[0].text), s.rows);

// a short wall: the orc behind it (above it), the area at its end on Kaela's side
K.wall(10, 8, 12, 8); w.read();
check("Kaela has Line of Effect to the orc around the short wall, and to the area's corner", !CV.coverBetween(kt.object, ot.object).noLoE && CV.pointInLoE(kt.object, { x: 1000, y: 900 }), CV.coverBetween(kt.object, ot.object));
s = w.drag_(10, 9);
check('by the wall\'s end the orc is listed as "Blocked"', !s.warn && s.rows.length === 1 && s.rows[0].status === "blocked" && /Orc Warrior.*Blocked$/.test(s.rows[0].text), s.rows);
check('the count says "Nobody hit. 1 blocked.", and a line says why', s.total === "Nobody hit. 1 blocked." && s.html.includes("Blocked: a wall stands between it and the Point of Origin."), s.total);
needsEyes("With walls drawn in Foundry: the drag as it feels, the red area and the Blocked mark as they look.");
done();
