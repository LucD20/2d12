// Group 9: the windows the Tools drawer opens (toolbox.mjs): the World Clock (clock.mjs clockHtml), Cover height (heightcover.mjs heightHtml, and its
// chat snapshot) and Area height (areaheight.mjs areaHeightHtml on its own sandbox, seedFromScene with no token on the map).
import { draw, ready, win, IMG } from "./lib2.mjs";
game.time.worldTime = 2 * 86400 + 14 * 3600 + 20 * 60;
const CK = await import("../../../twod12/module/clock.mjs"), HC = await import("../../../twod12/module/heightcover.mjs"), AH = await import("../../../twod12/module/areaheight.mjs");
await draw("clock", "World Clock: the date and time, the steps, the jumps, Set the date folded", () => win("World Clock", "twod12 clockwin", CK.clockHtml(), { w: 400, tag: "div" }));
await draw("clock-set", "World Clock, Set the date open", () => win("World Clock", "twod12 clockwin", CK.clockHtml().replace("<details class=\"clock-set\"", "<details open class=\"clock-set\""), { w: 400, tag: "div" }));
const st = { nameA: "Kaela", nameT: "Orc Warrior", imgA: IMG.kaela, imgT: IMG.orc, wA: 1, wT: 1, hA: 3, hT: 0, dist: 5, blocks: { "2,0": 1, "2,1": 1, "3,0": 1 }, origin: "center", leaning: false, flipped: false };
await draw("height", "Cover height: the two heights and the distance, the side view with painted blocks, the result", () => win("Cover height: Kaela → Orc Warrior", "twod12 twod12-height", HC.heightHtml(st), { w: 640, tag: "div" }));
await draw("height-snap", "Cover height's chat snapshot", () => `<ol id="chat-log" class="mk-chat" style="width:340px"><li class="chat-message message flexcol"><div class="message-content">${HC.snapshotHtml("Cover height: Kaela → Orc Warrior", HC.heightHtml(st).match(/<svg[\s\S]*?<\/svg>/)?.[0] ?? "", st)}</div></li></ol>`);
await draw("area", "Area height: the shape and its size, the top view and the side view, the creatures' list with who is hit", () => win("Area Height Calculator (3D)", "twod12 twod12-areaheight", AH.areaHeightHtml(AH.seedFromScene()), { w: 960, tag: "div" }));
await draw("area-line", "Area height, a Line", () => win("Area Height Calculator (3D)", "twod12 twod12-areaheight", AH.areaHeightHtml({ ...AH.seedFromScene(), shape: "line", cz: 1, sliceMode: "blast" }), { w: 960, tag: "div" }));
await ready();
