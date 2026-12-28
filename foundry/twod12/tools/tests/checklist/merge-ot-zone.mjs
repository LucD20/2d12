// foundry/to-test.md, merge-ot-zone (v0.0.786): "Heat Shimmer places an [OT: Obscured] Zone that Sight reads".
// Do: With Ragde (level 1), use Heat Shimmer on a square between him and a Goblin Sneak in bright light, then hover the placed area.
// Expect: A 2 Burst Zone for 1 round whose card says "Everyone: [OT: Obscured]".
// Do: Target the goblin with Ragde.  Expect: Ragde perceives it as Obscured (the reason names Heat Shimmer [OT]).
// Do: Put him where the line to the goblin only touches the area's corner.  Expect: It is still Clear.
// Heat Shimmer is used through its real roll window and placed by a click; what he perceives is read on the roll window of a Strike and from senses.mjs.
import { mapTable, check, needsEyes, done, aim } from "./_x-c.mjs";
const K = await mapTable();
const S = await K.mod("senses");
const ragde = K.actor("Ragde (level 1)"), goblin = K.actor("Goblin Sneak"), r = K.place(ragde, 3, 6), g = K.place(goblin, 13, 6);
await K.startFight([ragde, goblin]);
await K.play(ragde, K.own(ragde, "Channel Elements", "action"), { opts: { mode: "Fire Gate" } });
const sees = () => S.perceive(r.object, g.object), before = sees();
/** Ragde targets the goblin and opens an Elemental Blast: the roll window's words. */
const opened = async () => { aim(ragde, goblin); return K.text((await K.play(ragde, K.own(ragde, "Elemental Blast (Fire)", "action"), { roll: false })).html).replace(/\s+/g, " "); };
const clearWin = await opened(); aim(ragde);

await K.play(ragde, K.own(ragde, "Heat Shimmer", "action"), { at: () => { K.mouse(8, 6); K.clickMap(8, 6); } });
const z = K.zones(), tip = await K.zoneTip(8.5, 6.5);
check("Heat Shimmer placed: a 2 Burst Zone (12 squares around the point)", z.length === 1 && z[0].name === "Heat Shimmer" && z[0].cells.join(" ") === "6,5 6,6 7,4 7,5 7,6 7,7 8,4 8,5 8,6 8,7 9,5 9,6", z.map(x => [x.name, x.cells]));
check("it is there for 1 round", z[0]?.remaining === 1, z.map(x => x.remaining));
check('hovered, its card says Everyone, [OT: Obscured], 1 round', /^Heat Shimmer Everyone:? \[OT: Obscured\].* 1 round$/.test(tip), tip);

const now = sees(), win = await opened();
check("he saw the goblin as Clear before, and perceives it as Obscured through the area; the reason names Heat Shimmer [OT]", before.level === "clear" && now.level === "obscured" && /Heat Shimmer \[OT\]/.test(now.why), [before, now]);
check("the goblin targeted: the roll window says it is Obscured (it didn't before)", /Obscured/.test(win) && !/Obscured/.test(clearWin), [win.slice(0, 600), clearWin.slice(0, 600)]);

// the diagonal through the area's corners (7,4) and (6,5), and the one next to it
K.put(r, 4, 6); K.put(g, 9, 1); const corner = sees();
K.put(r, 4, 7); K.put(g, 9, 2); const inside = sees();
check("a line that only touches the area's corners: still Clear; one square over, through the area: Obscured", corner.level === "clear" && inside.level === "obscured", [corner, inside]);
needsEyes("In Foundry: the area on the map and its card under the mouse.");
done();
