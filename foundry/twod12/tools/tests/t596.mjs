// Run with: node tools/tests/run.mjs (or node tools/tests/t596.mjs; build the packs first)
// v0.0.878 (E5 of foundry/party1-auto-plan.md; Lucas, 2026-12-19: the Stone Slab "Ends with the Line", its Defense the "Power DC"): Fault Line.
// A Line with a Distance (book Chapter 3, Line: the Point of Origin is any square within the Distance you have Line of Effect to, its first square;
// at least half of its squares within the Distance): linearea.mjs lineFromPoint, halfWithin; template.mjs's two clicks; sitframe.mjs's bar.
// @Place[...|in:area] (objects.mjs areaOfAction: an empty square of the area the same Action placed; the object goes with it); the Stone Slab actor.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const LA = await import(ROOTURL + "module/linearea.mjs");
const SF = await import(ROOTURL + "module/sitframe.mjs");
const OB = await import(ROOTURL + "module/objects.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const xy = cs => cs.map(c => `${c.x},${c.y}`).join(" ");

console.log("--- 1. A Line with a Distance (pure)");
check("Line 4 straight: the Point of Origin, then 3 squares", xy(LA.lineFromPoint({ x: 5, y: 5 }, { x: 9, y: 5 }, 4)) === "5,5 6,5 7,5 8,5", LA.lineFromPoint({ x: 5, y: 5 }, { x: 9, y: 5 }, 4));
check("Line 6 straight: 6 squares", LA.lineFromPoint({ x: 0, y: 0 }, { x: 0, y: 1 }, 6).length === 6);
check("aimed past the end or short of it: the same squares", xy(LA.lineFromPoint({ x: 5, y: 5 }, { x: 6, y: 5 }, 4)) === "5,5 6,5 7,5 8,5");
check("diagonal: every second diagonal counts 2 (Line 4: 3 squares after the start's 0)", xy(LA.lineFromPoint({ x: 0, y: 0 }, { x: 5, y: 5 }, 4)) === "0,0 1,1 2,2", LA.lineFromPoint({ x: 0, y: 0 }, { x: 5, y: 5 }, 4));
check("aimed at its own square: nothing", LA.lineFromPoint({ x: 2, y: 2 }, { x: 2, y: 2 }, 4).length === 0);
const reach = c => c.x <= 3;
check("half within: 2 of 4 is enough, 1 of 4 isn't, 3 of 5 is, 2 of 5 isn't", LA.halfWithin([{ x: 2 }, { x: 3 }, { x: 4 }, { x: 5 }], reach) && !LA.halfWithin([{ x: 3 }, { x: 4 }, { x: 5 }, { x: 6 }], reach)
  && LA.halfWithin([{ x: 1 }, { x: 2 }, { x: 3 }, { x: 4 }, { x: 5 }], reach) && !LA.halfWithin([{ x: 2 }, { x: 3 }, { x: 4 }, { x: 5 }, { x: 6 }], reach));
check("no squares: not placed", !LA.halfWithin([], reach));

console.log("--- 2. The bar");
const b0 = SF.areaBarModel({ shape: "line", n: 4, within: 4, atPoint: true, started: false });
check("first click: choose the Point of Origin, Set origin on", /Choose the Point of Origin \(within 4 sq\.\)/.test(b0.text) && b0.main.label === "Set origin" && !b0.main.off, b0);
const b1 = SF.areaBarModel({ shape: "line", n: 4, within: 4, atPoint: true, started: true, placed: true, far: true, inside: 1, total: 4 });
check("aimed too far: how many squares are within", b1.warn && b1.text === "Too far: 1 of 4 squares within 4 sq. (half needed)." && b1.main.off && b1.main.label === "Place", b1);
const b2 = SF.areaBarModel({ shape: "line", n: 4, within: 0, placed: true, count: "2 enemies" });
check("a Line with no Distance is as before", b2.text === "2 enemies" && b2.main.label === "Place" && !b2.main.off, b2);

console.log("--- 3. The placing (source)");
const T = src("module/template.mjs");
check("template: a Line gets its Distance now", /place\(shape, n, \{ within: shape === "cone" \? 0 : Number\(cfg\.within\) \|\| 0,/.test(T) && !/within: shape === "line" \? 0/.test(T));
check("template: two clicks, Esc goes back, the half rule", /const atPoint = isLine && within > 0/.test(T) && /if \(atPoint && start\) \{ start = null;/.test(T) && /halfWithin\(c\.cells/.test(T));
check("template: a region rebuilds it from its flag (atPoint)", /if \(flag\.atPoint\)/.test(T) && /atPoint: true/.test(T));

console.log("--- 4. @Place in:area");
const R = (id, originUuid, srcName) => ({ id, flags: { twod12: { zone: { originUuid, srcName, name: srcName, cells: ["1,1"] } } } });
const regs = [R("a", "Actor.r", "Fault Line"), R("b", "Actor.x", "Fault Line"), R("c", "Actor.r", "Burning Ground"), R("d", "Actor.r", "Fault Line"), { id: "e", flags: {} }];
check("the user's newest area of that Action", OB.areaOfAction(regs, "Actor.r", "Fault Line")?.id === "d");
check("another's, another Action's: none", OB.areaOfAction(regs, "Actor.z", "Fault Line") === null && OB.areaOfAction(regs, "Actor.x", "Burning Ground") === null);
const O = src("module/objects.mjs");
check("objects: the squares of the area, empty; it goes with its area", /cfg\.in === "area"/.test(O) && /areaCells\.filter\(c => !occupied/.test(O) && /Hooks\.on\("deleteRegion"/.test(O) && /placed\?\.area === doc\.id/.test(O));

console.log("--- 5. The data");
const fl = JSON.parse(src("packs/_source/actions/fault-line.action.json")).system;
const slab = fs.readdirSync(new URL("packs/_source/npcs/", ROOTURL)).find(f => /^stone-slab/.test(f));
const sa = slab ? JSON.parse(src(`packs/_source/npcs/${slab}`)) : null;
check("the Stone Slab: solid, breaks at 5", sa?.flags?.twod12?.object?.solid === true && sa.flags.twod12.object.breakAt === 5, sa?.flags);
const chip = /@Place\[Compendium\.twod12\.npcs\.Actor\.\w+\|in:area\|defense:action\]\{Stone Slab\}/;
check("Fault Line: 4 sq. Distance, the 3 AP Effect and the Overcast have the button, the 2 AP hasn't", fl.areaCfg.within === 4 && fl.areaCfg.shape === "line" && chip.test(fl.versions.find(v => v.ap === 3).effects)
  && !/@Place/.test(fl.versions.find(v => v.ap === 2).effects) && chip.test(fl.overcast.stretches[0].text) && fl.automation === "gold", fl.versions.map(v => v.effects));

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
