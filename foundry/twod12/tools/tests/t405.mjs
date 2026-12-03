// Run with: node tools/tests/run.mjs (or node tools/tests/t405.mjs)
// v0.0.626 (Lucas, cond-icons: "very hard to see on a token"; he picked mockup token-icons "D with A"): the token set of condition icons (a dark
// plate, tools/gen-condition-icons.mjs), laid out by the system on the token (tokenfx.mjs): a quarter of a square, left side then right, "+N" past
// eight, a condition's value on its plate. The sheets and the dock keep drawing the line (util.mjs glyphStyle).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Hooks = { on() {}, once() {}, callAll() {} };

const T = await import(ROOTURL + "module/tokenfx.mjs");
const show = o => `${o.slots.map(s => `${s.x},${s.y}`).join(" ")}${o.more ? ` | +${o.more}` : ""}`;
console.log("4 on a 100 px token:", show(T.effectSlots(4)));
console.log("8:", show(T.effectSlots(8)));
console.log("10 (the last reads +3):", show(T.effectSlots(10)));
console.log("a Large token (200 px), 6:", show(T.effectSlots(6, { w: 200, h: 200, size: 25 })));
console.log("values:", T.effectNumber({ flags: { twod12: { value: 2 } } }), JSON.stringify(T.effectNumber({ flags: { twod12: {} } })), JSON.stringify(T.effectNumber(null)));

const G = await import(ROOTURL + "tools/gen-condition-icons.mjs");
const dir = ROOT + "icons/conditions/token/", files = fs.readdirSync(dir).filter(f => f.endsWith(".svg"));
console.log("the token set:", files.length, "files, each a plate and the line:", files.every(f => { const s = fs.readFileSync(dir + f, "utf8"); return s.includes(`fill="${G.PLATE.fill}"`) && s.includes('stroke-width="1.9"'); }), "| the same pictures as the line set:", files.every(f => fs.existsSync(ROOT + "icons/conditions/" + f)));
const U = await import(ROOTURL + "module/util.mjs");
console.log("the sheets draw the line:", U.glyphStyle("systems/twod12/icons/conditions/token/prone.svg").includes("icons/conditions/prone.svg"));
console.log("the statuses and the compendium read the token set:", src("module/twod12.mjs").includes("icons/conditions/token/${id}.svg") && src("tools/content.mjs").includes("icons/conditions/token/${id}.svg"), "| wired:", src("module/twod12.mjs").includes("registerTokenFx();"));
