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
// v0.0.627 (Lucas, v0.0.626 report: the icons came out bare, in Foundry's column): the system draws them in a layer of its own from the actor's
// Effects; Foundry's sprites are only hidden (no wrap of Token#_refreshEffects); a condition on the line set (an older world) reads the token set
console.log("a line-set condition reads the token set:", JSON.stringify(T.tokenIconOf("systems/twod12/icons/conditions/prone.svg")), "| token set:", JSON.stringify(T.tokenIconOf("systems/twod12/icons/conditions/token/prone.svg")), "| other art gets a plate:", JSON.stringify(T.tokenIconOf("icons/svg/fire.svg")));
console.log("icons shown:", JSON.stringify(T.tokenIcons([{ img: "systems/twod12/icons/conditions/vulnerable.svg", flags: { twod12: { value: 2 } } }, { img: "systems/twod12/icons/conditions/token/dead.svg", flags: { core: { overlay: true } } }, { img: "" }, { img: "icons/svg/fire.svg", disabled: true }])));
console.log("no wrap of Foundry's layout:", !src("module/tokenfx.mjs").includes("prototype._refreshEffects ="), "| drawn on refreshToken:", src("module/tokenfx.mjs").includes('Hooks.on("refreshToken"'));
// v0.0.628 (Lucas, v0.0.627: "Nothing shows on the tokens now"): the Effects are found also where temporaryEffects lists none, and Foundry's own icons
// are hidden only once the system's layer has drawn (else they stay, with a console line saying why)
const fx = (o) => ({ img: "x.svg", active: true, ...o });
console.log("temporaryEffects first:", T.shownEffects({ temporaryEffects: [fx({ name: "A" })], effects: [fx({ name: "B", showIcon: 2 })] }).map(e => e.name).join(","),
  "| else the applied Effects that ask for an icon:", T.shownEffects({ temporaryEffects: [], appliedEffects: [fx({ name: "Sys", showIcon: 2 }), fx({ name: "Status", statuses: new Set(["prone"]) }), fx({ name: "Never", showIcon: 0 }), fx({ name: "Off", active: false, showIcon: 2 }), fx({ name: "Plain" })] }).map(e => e.name).join(","));
const tf = src("module/tokenfx.mjs");
console.log("Foundry's hidden only after the layer drew:", tf.indexOf("for (const c of foundrySmall(token)) c.visible = false;") > tf.indexOf("placeLayer(token, next);"), "| the console report:", src("module/twod12.mjs").includes("tokenIcons: t =>"));
