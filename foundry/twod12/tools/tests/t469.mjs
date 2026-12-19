// Run with: node tools/tests/run.mjs (or node tools/tests/t469.mjs)
// v0.0.714 (Playtest 29: A1 Line of Effect on Judge & targeted Actions; A2 Lay on Hands straight-line tool)
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Combat = class {};
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] };
globalThis.game = { settings: { get: () => false }, user: { id: "u" } };

const { startPickOptions } = await import(ROOTURL + "module/encstart.mjs");
const { straightLineCosts } = await import(ROOTURL + "module/move.mjs");

console.log("--- A1: Line of Effect in startPickOptions");
const opts = startPickOptions({ disp: 1 }, [
  { id: "e1", name: "Orc 1", disp: -1, dist: 4, loe: true, seen: true },
  { id: "e2", name: "Orc 2 (behind wall)", disp: -1, dist: 4, loe: false, seen: true },
  { id: "e3", name: "Orc 3 (too far)", disp: -1, dist: 12, loe: false, seen: true },
  { id: "e4", name: "Orc 4 (not seen)", disp: -1, dist: 4, loe: true, seen: false },
  { id: "a1", name: "Ally", disp: 1, dist: 2, loe: true, seen: true }
], 10);
console.log(opts.map(o => `${o.id}: off=${o.off}${o.why ? ` (${o.why})` : ""}`).join(" | "));

console.log("--- A1: wired in encstart, actions, inline");
const es = src("module/encstart.mjs"), act = src("module/actions.mjs"), inl = src("module/inline.mjs");
console.log("encstart coverBetween:", es.includes("coverBetween(me, t)?.noLoE"),
  "| actions extra targets LoE:", act.includes("for (const tk of aimed.slice(1))") && act.includes("c2?.noLoE"),
  "| actions mark picker LoE:", act.includes("const optsMark = toks.map") && act.includes("No Line of Effect"),
  "| inline handleMark LoE:", inl.includes("coverBetween(selfTok, tok)?.noLoE"));

console.log("--- A2: straightLineCosts (1-2-1 diagonals + Difficult Terrain)");
const line = [{ i: 0, j: 0 }, { i: 0, j: 1 }, { i: 1, j: 2 }, { i: 2, j: 3 }, { i: 2, j: 4 }];
console.log("plain:", straightLineCosts(line).join(","));
console.log("with par0=1:", straightLineCosts(line, { par0: 1 }).join(","));
console.log("with DT at (1,2):", straightLineCosts(line, { dtAt: c => c.i === 1 && c.j === 2 }).join(","));

console.log("--- A2: wired in move.mjs and setup.mjs");
const mv = (src("module/move.mjs") + src("module/chargepick.mjs")), su = src("module/setup.mjs");
console.log("pickStraightLine exported:", mv.includes("export async function pickStraightLine(") && mv.includes("chargeAims(a, W, H, tokenCells(t))"),
  "| setup routes line:target:", su.includes('cfg.line === "target"') && su.includes("pickStraightLine(actor, token"));
// v0.0.776: the straight line's max is the card's distance capped at the Speed (moveDistance(cfg, actor); the arguments were swapped, always 1)
console.log("| setup line max moveDistance(cfg, actor):", su.includes("const max = moveDistance(cfg, actor)") && !su.includes("moveDistance(actor"));
