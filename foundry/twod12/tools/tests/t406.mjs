// Run with: node tools/tests/run.mjs (or node tools/tests/t406.mjs)
// v0.0.629 (Lucas: "Lets do the discs as an optional setting, on by default", from his lucd20-automations Effects Halo): the conditions as discs in a
// ring outside the token (tokenhalo.mjs), the client setting conditionDiscs (on), the square plates (tokenfx.mjs) only when it is off.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Hooks = { on() {}, once() {}, callAll() {} };
const H = await import(ROOTURL + "module/tokenhalo.mjs");
const r2 = n => Math.round(n * 10) / 10;
const lay = (n, o) => { const { r, points } = H.haloLayout(n, o); return `r ${r2(r)}: ${points.map(p => `${r2(p.x)},${r2(p.y)}`).join(" ")}`; };
console.log("3 on a 100 px square:", lay(3, { grid: 100 }));
console.log("how many fit the first ring, the next start a second:", (() => { const { points } = H.haloLayout(14, { grid: 100 }); const d = points.map(p => Math.round(Math.hypot(p.x, p.y))); return [...new Set(d)].join(" / "); })());
console.log("a 2 x 1 token is an ellipse:", lay(2, { grid: 100, width: 2, height: 1 }));
console.log("line icons:", H.lineIconOf("systems/twod12/icons/conditions/token/prone.svg"), H.lineIconOf("/systems/twod12/icons/conditions/dazed.svg"), H.lineIconOf("icons/svg/fire.svg"));
const T = await import(ROOTURL + "module/tokenfx.mjs");
console.log("the setting off reads off, else on:", (globalThis.game = { settings: { get: () => false } }, T.discsOn()), (globalThis.game = { settings: { get: () => { throw new Error("x"); } } }, T.discsOn()));
const tw = src("module/twod12.mjs");
console.log("registered (client, on, reloads):", /"conditionDiscs", \{[^}]*scope: "client"[^}]*default: true, requiresReload: true/.test(tw), "| wired:", tw.includes("registerTokenHalo();"), "| in the settings window:", src("module/settingsui.mjs").includes('"conditionDiscs"'));
console.log("the plates step aside while the discs are on:", src("module/tokenfx.mjs").includes("if (discsOn()) {"));
