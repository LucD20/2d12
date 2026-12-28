// foundry/to-test.md, n1001-drag (v0.1.2): "Dragging a held creature".
// Setup: The Ogre Chieftain beside Durgan (level 1), in a combat, on the Ogre's turn. Give Durgan Grabbed with the Ogre as its source.
// Do: On the Ogre's HUD, open the Situational tab.  Expect: "Holding Durgan", with a Drag button.
// Do: Click Drag and start to drag the Ogre's token.  Expect: The area is about half as wide, and the ruler counts 2 a square.
// Do: Drop it 2 squares away, with a turn.  Expect: Durgan follows its path and ends beside it, still held.
// Do: Use up the Advance, or press End movement.
// Expect: If the Ogre just left more than one square, Durgan's possible squares light up and a click puts him there. Drag goes off and he is still held.
// The HUD is drawn by hud.mjs and its buttons are pressed through its own click listener; the drag goes through preMoveToken, the update and moveToken.
import { mapTable, check, needsEyes, done, pause, until } from "./_x-c.mjs";
const K = await mapTable();
const FX = await K.mod("effects"), RQ = await K.mod("rulequery"), H = await K.mod("held"), MK = await K.mod("mapmark"), D = await K.mod("distance");
const ogre = K.actor("Ogre Chieftain"), dur = K.actor("Durgan (level 1)");
const o = K.place(ogre, 10, 10), d = K.place(dur, 12, 10);
await K.startFight([ogre, dur]);
const page = () => K.page.getElementById("twod12-hud"), row = () => K.situational(page()).find(r => /^Holding/.test(r)) ?? "", dragBtn = () => page().querySelector('.h3-p-sit [data-hud="helddrag"]');
const held = () => H.holds(ogre, dur) && RQ.hasCore(dur, "forcedMoveLock");
await FX.applyCondition("grabbed", [dur], { until: "endOfEncounter", rounds: 1 }, { actorUuid: ogre.uuid, mod: 3 });

// ---- the tab
d.object.setTarget(true);   // so the Target tab has something to show, and pressing a tab changes the pane
const hud = await K.openHud(ogre), pane = () => hud.querySelector(".h3-side").dataset.rtab;
await hud.querySelector('[data-rtab="tgt"]').click();
const first = pane(); await hud.querySelector('[data-rtab="sit"]').click();
check("the Situational tab is the open one after its button is pressed", first === "tgt" && pane() === "sit", [first, pane()]);
d.object.setTarget(false);
check('it says "Holding Durgan", with a Drag button that can be pressed', /^Holding Durgan/.test(row()) && K.text(dragBtn()?.innerHTML) === "Drag" && !dragBtn().disabled, row());

// ---- the area while its token is dragged (refreshToken with Foundry's preview), and the ruler's price
const area = () => {
  canvas.tokens.preview = { children: [1] }; Hooks.callAll("refreshToken", { isPreview: true, _original: o.object, document: o, id: o.id });
  const cells = K.painted(MK.INK).map(c => c.split(",").map(Number)), js = cells.map(c => c[0]);
  canvas.tokens.preview = { children: [] }; Hooks.callAll("refreshToken", o.object);
  return { wide: cells.length ? Math.max(...js) - Math.min(...js) + 1 : 0, left: K.painted(MK.INK).length };
};
const path = [[10, 10], [9, 10], [9, 9]], before = area(), plain = K.ruler(o, path).cost;
await dragBtn().click(); await pause(300);
const dragging = area(), dear = K.ruler(o, path).cost;
check("the area while it is dragged is about half as wide as before", before.wide === 12 && dragging.wide === 6 && !dragging.left, [before, dragging]);
check("the ruler counts 2 a square: 4 for 2 squares, where it read 2", plain === 2 && dear === 4, [plain, dear]);

// ---- 2 squares, with a turn
const way = [K.at(d)]; Hooks.on("updateToken", (doc, ch) => { if (doc === d && ("x" in ch || "y" in ch) && way.at(-1) !== K.at(d)) way.push(K.at(d)); });
const moved = await K.drag(o, [9, 10], [9, 9]);
check("the drop is accepted: 1 AP for the 2 squares", moved.why === "" && K.at(o) === "9,9" && K.flag(ogre, "ap") === 3, [moved, K.at(o), K.flag(ogre, "ap")]);
const left1 = ["11,10", "11,11"], left2 = ["9,11", "10,11"];   // the squares the Ogre left at each step
check("Durgan follows its path: into a square it left at each step", way.length === 3 && left1.includes(way[1]) && left2.includes(way[2]), way);
check("and ends beside it, still held", D.squaresBetween(o.object, d.object) === 1 && held(), [K.at(o), K.at(d)]);

// ---- the Advance is used up (Speed 5, 4 paid: no square left for another): the squares to choose from
const pick = () => K.page.querySelectorAll(".twod12-pickbar").at(-1) ?? null;
await until(pick);
const lit = K.painted(0xc9a24a);
check("the Advance used up: both squares the Ogre just left are lit, to choose from", !!pick() && lit.join(" ") === left2.slice().sort().join(" "), lit);
const other = left2.find(c => c !== K.at(d)), [cx, cy] = other.split(",").map(Number);
K.clickMap(cx + 0.5, cy + 0.5); await until(() => !K.flag(ogre, "dragging")); await pause(60);
check("a click on the other one puts him there", K.at(d) === other && !pick(), [K.at(d), other]);
await pause(300);
check("Drag goes off and he is still held", !K.flag(ogre, "dragging") && held(), K.flag(ogre, "dragging"));
check("the open HUD says so by itself: its button reads Drag again", K.text(dragBtn()?.innerHTML) === "Drag" && !/Dragging/.test(row()), row());

// ---- the other way to end it: End movement, the Advance not used up
await K.co(ogre).update({ "flags.twod12.ap": 4, "flags.twod12.moveLeft": 0, "flags.twod12.diagPar": 0 });
K.put(o, 10, 10); K.put(d, 12, 10); await K.openHud(ogre); await dragBtn().click(); await pause(300);
await K.drag(o, [9, 10]);
const CAR = await K.mod("carousel"), had = Number(K.flag(ogre, "moveLeft"));
CAR.orderClick("tc", "endmove"); await until(pick);   // the turn order's own End move button
check("End movement with squares left asks for his square too, and ends the Advance", had === 3 && !(K.flag(ogre, "moveLeft") > 0) && K.painted(0xc9a24a).join(" ") === "11,10 11,11", [had, K.flag(ogre, "moveLeft"), K.painted(0xc9a24a)]);
pick()?.querySelector('[data-id="__cancel"]')?.click(); await until(() => !K.flag(ogre, "dragging")); await pause(60);
check("left there: Drag is off and he is still held", !K.flag(ogre, "dragging") && held() && D.squaresBetween(o.object, d.object) === 1, K.flag(ogre, "dragging"));
needsEyes("In Foundry: the HUD on the screen, the drag with Foundry's own ruler label, Durgan's token sliding along the path, the lit squares.");
done();
