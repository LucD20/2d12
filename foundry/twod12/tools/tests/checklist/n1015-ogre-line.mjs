// foundry/to-test.md, n1015-ogre-line (v0.1.6): "The Ogre's moves and its Line".
// Setup: The Ogre Chieftain on open floor between pews; Tobin (level 1) beside its upper row, Sylwen (level 1) 3 squares away in its lower row.
// Do: Use Crack the Ground and aim at Sylwen, then press E or click Start on the bar.
// Expect: Start goes from 2/2 to 1/2, and the Line passes over Tobin and Sylwen.
// Do: Drag the ogre 4 squares straight.
// Expect: The ruler reads 4. If not, tell Claude and paste `game.twod12.rulerTrace()`: call it, drag, call it again.
// The Action is used (actions.mjs useAction) and its area aimed by the real placement (template.mjs), its keys and its bar's button pressed. The ruler is
// Foundry's measure asking the system's cost function; what 14.368 itself prices a big token between the pews (Lucas's fight: 5 for 4) is given to it.
import { mapTable, check, needsEyes, done, aim, pause } from "./_x-c.mjs";
const K = await mapTable();
const ogre = K.actor("Ogre Chieftain"), tobin = K.actor("Tobin (level 1)"), sylwen = K.actor("Sylwen (level 1)");
const o = K.place(ogre, 10, 10), t = K.place(tobin, 9, 10); K.place(sylwen, 7, 11);
K.pew(4, 8, 12, 2); K.pew(4, 12, 12, 2);   // the floor is the two rows between them
await K.startFight([ogre, tobin, sylwen]);
const crack = K.own(ogre, "Crack the Ground", "action");

/** Crack the Ground aimed at Sylwen: what the bar's Start says before and after `press`, the squares filled, who has a ring, then (click) placed there. */
const shoot = async (press, click) => {
  aim(ogre); await K.co(ogre).update({ "flags.twod12.ap": 4 });
  const read = () => ({ start: K.text(K.barButton(/^Start/)?.innerHTML), text: K.bar().text, squares: K.painted().join(" "), rings: K.rings().map(r => r.join()).sort().join(" ") });
  let before = null, after = null;
  const r = await K.play(ogre, crack, { at: async () => { K.mouse(7.5, 11.5); before = read(); await press(); after = read(); if (click) K.clickMap(7.5, 11.5); } });
  return { before, after, targets: K.targets().join(), msgs: r.msgs };
};
const byButton = await shoot(() => K.barButton(/^Start/).click(), false), byKey = await shoot(() => K.key("e"), true);
check("aimed at Sylwen, Start says 2/2 and the Line is her row alone", byKey.before.start === "Start: 2/2" && byKey.before.squares === "7,11 8,11 9,11", byKey.before);
check("E: Start goes from 2/2 to 1/2", byKey.after.start === "Start: 1/2", byKey);
check("the Start button does the same", byButton.before.start === "Start: 2/2" && byButton.after.start === "Start: 1/2" && byButton.after.squares === byKey.after.squares, byButton);
check("the Line passes over Tobin and Sylwen: their squares filled, a ring on each, both enemies counted", ["9,10", "7,11"].every(c => byKey.after.squares.split(" ").includes(c)) && byKey.after.rings === "7.5,11.5 9.5,10.5" && byKey.after.text.startsWith("2 enemies"), byKey.after);
check("placed there, both are its targets", byKey.targets === "Sylwen (level 1),Tobin (level 1)", byKey.targets);

// ---- the ruler
K.scene.tokens.delete(t.id); for (const z of K.zones()) await z.region.delete();   // the rows are free and plain for its 4 squares
K.foundryPrice = (from, to, step, token) => step + (from.j === 10 && (token?.document ?? token).width > 1 ? 1 : 0);   // what his Foundry did: one square of the four 1 dearer
const read = K.ruler(o, [[10, 10], [6, 10]]).cost;
check("the ruler reads 4 for 4 squares straight between the pews, whatever Foundry prices a step", read === 4, read);
K.scene.tokens.delete(sylwen.token.id); await K.co(ogre).update({ "flags.twod12.ap": 4 });
K.passedCost = r => r.cost + 1;   // Foundry handing the move its own 5
const moved = await K.drag(o, [6, 10]); await pause(60);
check("and the drag pays those 4 of its Speed 5", moved.why === "" && K.flag(ogre, "ap") === 3 && K.flag(ogre, "moveLeft") === 1, [moved, K.flag(ogre, "ap"), K.flag(ogre, "moveLeft")]);
const near = K.ruler(o, [[6, 10], [6, 9]]).cost;
check("(a step onto a pew still reads 2)", near === 2, near);
needsEyes("In Foundry: the Line on the map, and what Foundry 14's own ruler prices a big token beside the pews.");
done();
