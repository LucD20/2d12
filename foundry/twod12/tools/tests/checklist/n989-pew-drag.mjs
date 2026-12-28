// foundry/to-test.md, n989-pew-drag (v0.0.989): "A drag over the edge of a pew".
// Setup: The Burnt Chapel, a fight on Tobin's turn: Tobin (level 1) on the floor diagonal to a pew's corner square, Kaela (level 1) on the floor beside both squares.
// Do: Drag Tobin that one diagonal onto the pew.  Expect: The ruler says 2 (1 more for the pew). 1 AP is spent and 3 squares are left.
// Do: On an Orc Warrior's turn, drag it from that pew square along the same diagonal, past Kaela.  Expect: It moves; no message about Kaela's space.
// The pews are the scene's own Regions (its file in the compendium). Foundry marks points of its own where a drag crosses a pew's edge: they are given to the
// drag as Foundry's log showed them (n989-pew-edge.mjs has the same drags with other squares and without the mark). They are the kit's points, not a
// real drag's: what Foundry 14 adds by itself is still to be seen in Foundry.
import { mapTable, check, needsEyes, done } from "./_x-c.mjs";
const K = await mapTable();
const chapel = K.sceneRegions("Burnt Chapel"), dt = canvas.regions.placeables.filter(r => r.document.behaviors.some(b => b.type === "modifyMovementCost" && !b.disabled));
const onPew = (x, y) => dt.some(r => r.document.testPoint({ x: x * 100 + 50, y: y * 100 + 50 }));
const P = [8, 8], T = [7, 9], B = [7, 8];   // the pew's corner square, Tobin's, Kaela's (the point halfway between the two first is in hers)
check("in the Burnt Chapel that square is a pew's corner, and the floor around it is plain", chapel?.grid?.size === 100 && onPew(...P) && onPew(9, 8) && ![T, B, [8, 9]].some(q => onPew(...q)), dt.length);
const tobin = K.actor("Tobin (level 1)"), kaela = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
const t = K.place(tobin, ...T); K.place(kaela, ...B); const o = K.place(orc, 20, 20);
const c = await K.startFight([tobin, kaela, orc]);
const read = K.ruler(t, [T, P]).cost;
check("the ruler's price of that one diagonal is 2 (1 more for the pew)", read === 2, read);
let n = K.notes.length;
const moved = await K.drag(t, P);
check("the drag, with the half-way points the kit adds, spends 1 AP and leaves 3 squares", moved.why === "" && K.at(t) === P.join() && K.flag(tobin, "ap") === 3 && K.flag(tobin, "moveLeft") === 3, [moved, K.flag(tobin, "ap"), K.flag(tobin, "moveLeft")]);

K.put(t, 25, 25); K.put(o, ...P); c.turn = c.turns.findIndex(x => x.actor === orc); n = K.notes.length;
const past = await K.drag(o, T);
check("the orc's diagonal off the pew, past Kaela, goes through with the half-way points the kit adds", past.why === "" && K.at(o) === T.join() && K.flag(orc, "ap") === 3, [past, K.at(o)]);
check("with no message about Kaela's space", !K.notes.slice(n).length, K.notes.slice(n));
// a token standing half off the squares: its half-way points are told apart by Foundry's mark alone
K.put(o, 8.3, 8.3); n = K.notes.length; const offGrid = await K.drag(o, T);
check("(the same from half off the squares: only Foundry's own mark tells the half-way points)", offGrid.why === "" && K.at(o) === T.join() && !K.notes.slice(n).length, [offGrid, K.at(o)]);
K.put(o, 6, 8); const thru = await K.drag(o, [8, 8]);   // (through her square it is still refused, by her name)
check("(a drag through her square is refused, and says so)", /Kaela.*space blocks/.test(thru.why), thru);
needsEyes("In Foundry: what the ruler's label says while the token is dragged, and both drags with the points Foundry itself adds at the pew's edge.");
done();
