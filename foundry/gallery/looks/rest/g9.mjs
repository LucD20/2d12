// Group 9: the windows the Tools drawer opens (toolbox.mjs): the World Clock (clock.mjs clockHtml), Cover height (heightcover.mjs heightHtml, and its
// chat snapshot) and Area height (areaheight.mjs areaHeightHtml).
import { draw, ready, win, IMG } from "./lib2.mjs";
game.time.worldTime = 2 * 86400 + 14 * 3600 + 20 * 60;
const CK = await import("../../../twod12/module/clock.mjs"), HC = await import("../../../twod12/module/heightcover.mjs"), AH = await import("../../../twod12/module/areaheight.mjs");
await draw("clock", "World Clock: the date and time, the steps, the jumps, Set the date folded", () => win("World Clock", "twod12 clockwin", CK.clockHtml(), { w: 400, tag: "div" }));
await draw("clock-set", "World Clock, Set the date open", () => win("World Clock", "twod12 clockwin", CK.clockHtml().replace("<details class=\"clock-set\"", "<details open class=\"clock-set\""), { w: 400, tag: "div" }));
const st = { nameA: "Kaela", nameT: "Orc Warrior", imgA: IMG.kaela, imgT: IMG.orc, wA: 1, wT: 1, hA: 3, hT: 0, dist: 5, blocks: { "2,0": 1, "2,1": 1, "3,0": 1 }, origin: "center", leaning: false, flipped: false };
await draw("height", "Cover height: the two heights and the distance, the side view with painted blocks, the result", () => win("Cover height: Kaela → Orc Warrior", "twod12 twod12-height", HC.heightHtml(st), { w: 640, tag: "div" }));
await draw("height-snap", "Cover height's chat snapshot", () => `<ol id="chat-log" class="mk-chat" style="width:340px"><li class="chat-message message flexcol"><div class="message-content">${HC.snapshotHtml("Cover height: Kaela → Orc Warrior", HC.heightHtml(st).match(/<svg[\s\S]*?<\/svg>/)?.[0] ?? "", st)}</div></li></ol>`);
// Area height on a made-up result (areaheight.mjs evalArea's R, in the frame's squares): the empty map here has no walls or senses to read
const cre = (id, name, side, x, y, z, size, status, num, o = {}) => ({ id, name, abbr: name.split(" ").length > 1 ? name.split(" ").map(w => w[0]).join("") : name.slice(0, 2).toUpperCase(), side, x, y, z, size, status, num, ...o });
const areaR = (o = {}) => ({ st: { shape: "burst", radius: 3, cx: 8, cy: 5, cz: 2 }, ok: true, around: null, locked: "", origin: { x: 8, y: 5 }, ground: [], reach: [], cut: false, veil: [12, 13, 14, 15].flatMap(x => [0, 1, 2, 3, 4, 5].map(y => ({ x, y }))),
  walls: [{ x1: 12, y1: 0, x2: 12, y2: 6 }], row: 4, mid: 4, cutName: "", lo: 0, hi: 10, z: 2, min: 0, max: 6, eye: "Kaela", say: "", centered: true,
  creatures: [cre("k", "Kaela", "ally", 3, 5, 0, 1, null, null, { eye: true }), cre("s", "Goblin Sneak", "foe", 6, 4, 0, 1, "hit", 1), cre("h", "?", "foe", 6, 7, 0, 1, "below", 2, { heard: true }), cre("a", "Harpy", "foe", 9, 4, 3, 1, "hit", 3, { fly: true }), cre("o", "Orc Warrior", "foe", 9, 6, 2, 1, "blocked", 4)], ...o });
const AP9 = await import("../../../twod12/module/areapics.mjs");
const disc = areaR(); for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) { if (AP9.cube(x, y, 0, disc.st)) disc.ground.push({ x, y }); if (AP9.cube(x, y, 2, disc.st)) disc.reach.push({ x, y }); }
await draw("area", "Area height: the map from above, the side view under it, who is hit", () => win("Area height", "twod12 twod12-areaheight", AH.areaHeightHtml({ shape: "burst", n: 3, side: "left" }, disc), { w: 850, tag: "div" }));
const lc = [4, 5, 6, 7, 8, 9].map(x => ({ x, y: 5 }));
await draw("area-line", "Area height, a Line", () => win("Area height", "twod12 twod12-areaheight", AH.areaHeightHtml({ shape: "line", n: 7, side: "left" }, areaR({ st: { shape: "line", cz: 0, height: 1, cx: 4, cy: 5, cells: lc.map(c => ({ j: c.x, i: c.y })), set: new Set(lc.map(c => `${c.x},${c.y}`)) }, ground: lc, reach: lc, row: 5, mid: 5, z: 0, locked: "Kaela", creatures: [cre("k", "Kaela", "ally", 3, 5, 0, 1, null, null, { eye: true }), cre("o", "Orc Warrior", "foe", 7, 5, 0, 1, "hit", 1)] })), { w: 850, tag: "div" }));
const cst = { shape: "cone", radius: 5, cx: 3, cy: 5, cz: 0, dir: { x: 1, y: 0 } }, cc = []; for (let y = 0; y < 10; y++) for (let x = 0; x < 16; x++) if (AP9.cube(x, y, 0, cst)) cc.push({ x, y });
await draw("area-cone", "Area height, a Cone, the GM with no token selected", () => win("Area height", "twod12 twod12-areaheight", AH.areaHeightHtml({ shape: "cone", n: 5, side: "left" }, areaR({ st: cst, ground: cc, reach: cc, row: 5, mid: 5, z: 0, locked: "Kaela", eye: "", veil: [] })), { w: 850, tag: "div" }));
await draw("area-empty", "Area height, no token selected", () => win("Area height", "twod12 twod12-areaheight", AH.areaHeightHtml({ shape: "burst", n: 3, side: "left" }, null, "Select your token on the map. The window shows what that creature sees."), { w: 850, tag: "div" }));
await ready();
