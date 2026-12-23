// foundry/to-test.md, n933-ah-gm (v0.0.933): "The GM's window and its Snapshot" (the Area height window).
// Do: As GM, with no token selected, open Area height near a Goblin Sneak hidden from the players and an Orc Warrior they see.
// Expect: The window says "Seen by the GM: everyone." and shows both.
// Do: Press Snapshot.
// Expect: The chat picture shows the orc and not the goblin, and its Hit line doesn't name the goblin.
// The window's own reading, HTML and snapshot() (areaheight.mjs); the picture is read as the SVG it is made from.
import { mapKit, heightWindow, snapshot, check, needsEyes, note, done } from "./_a-map.mjs";
const K = await mapKit();
const gob = K.actor("Goblin Sneak"), orc = K.actor("Orc Warrior"), ka = K.actor("Kaela (level 1)");
const gt = K.place(gob, 9, 7), ot = K.place(orc, 11, 7);
gt.hidden = true;                                  // the GM's own Hidden (the eye on the token)
gt.displayName = 30; ot.displayName = 30;          // Display Name: hovered by anyone
canvas.tokens.releaseAll();
const inPic = (html, t) => html.includes(`data-ah-cre="${t.id}"`);   // a token drawn in the picture (a name with no room is left to the list)

let w = await heightWindow(K), s = w.drag_(10, 8);
check('the window says "Seen by the GM: everyone."', s.by.startsWith("Seen by the GM: everyone."), s.by);
check("its map, its side view and its list show both, both Hit", [gt, ot].every(t => inPic(s.map, t) && inPic(s.side, t) && s.rows.some(r => r.text.includes(t.name) && r.status === "hit")) && s.rows.length === 2, { map: K.text(s.map), rows: s.rows });
let c = await snapshot(K, w);
check("the chat picture shows the orc and not the goblin", /Orc Warrior/.test(c.text) && !/Goblin/.test(c.text) && !c.svg.includes(gt.id) && c.svg.includes(ot.id), c.text);
check('its Hit line names the orc alone ("Hit: Orc Warrior")', c.hit === "Hit: Orc Warrior" && !/Goblin/.test(c.card), c.hit);
check("the picture is on the card", /<img class="hc-snapimg" src="twod12-snapshots\/test\.png"/.test(c.card));

// with a player's creature on the map, the picture is what that creature sees: a goblin it can't see, though the token isn't hidden, stays out too
ka.hasPlayerOwner = true; const kt = K.place(ka, 6, 8); kt.displayName = 30;
gt.hidden = false; K.wall(9, 6, 9, 8); K.wall(9, 8, 10, 8); w.read(); s = w.drag_(10, 9);
check("with Kaela on the map and the goblin behind walls from her: the GM still sees both", s.by.startsWith("Seen by the GM: everyone.") && [gt, ot, kt].every(t => inPic(s.map, t)) && s.rows.some(r => /Goblin Sneak/.test(r.text)), s.rows);
c = await snapshot(K, w);
check("and the Snapshot has Kaela and the orc, not the goblin", inPic(c.svg, kt) && inPic(c.svg, ot) && !/Goblin/.test(c.text + c.card) && !c.svg.includes(gt.id), { text: c.text, hit: c.hit });

// Foundry's default Display Name is None: then the players don't know the orc's name, and the picture doesn't give it away
K.map.walls.length = 0; gt.hidden = true; ot.displayName = 0; w.read(); w.drag_(10, 8);
c = await snapshot(K, w);
check('an orc whose token shows no name is a "?" in the picture and the Hit line', c.svg.includes(ot.id) && !/Orc/.test(c.text + c.card) && /^Hit: .*\?/.test(c.hit), { text: c.text, hit: c.hit });
note("A token's Display Name is Foundry's default (None) on the compendium's NPCs: unless it is changed, the Snapshot's orc is a \"?\", and only its place shows it.");
needsEyes("The Snapshot's picture itself in the chat (the conversion to a PNG and its upload are the browser's).");
done();
