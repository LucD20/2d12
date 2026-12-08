// Run with: node tools/tests/run.mjs (or node tools/tests/t467.mjs)
// v0.0.712 (Lucas, 2026-12-08: "Does the encounter log, log positions?" "Yes, do that now. Remember to take into account undo movement button
// clicks."): a movement's and a forced movement's squares, every creature's square at the start of a round, an undone movement struck with its
// squares, and (playtest 28) one dragged movement in pieces written as one line in the report.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] };
globalThis.game = { settings: { get: () => false }, user: { id: "u" } };
const E = await import(ROOTURL + "module/enclog.mjs");

console.log("--- a square's name (the book's diagrams: a column letter, a row number)");
const g = { size: 100, sceneX: 300, sceneY: 200, distance: 5, gridless: false };
console.log("top-left:", E.squareName({ x: 300, y: 200 }, g), "| E4:", E.squareName({ x: 700, y: 500 }, g), "| column 27:", E.squareName({ x: 300 + 26 * 100, y: 200 }, g),
  "| Large:", E.squareName({ x: 800, y: 700, w: 2, h: 2 }, g), "| 2 up:", E.squareName({ x: 700, y: 500, elevation: 10 }, g), "| 1 down:", E.squareName({ x: 700, y: 500, elevation: -5 }, g),
  "| gridless:", JSON.stringify(E.squareName({ x: 700, y: 500 }, { ...g, gridless: true })), "| no grid:", JSON.stringify(E.squareName({ x: 1, y: 1 }, null)));

console.log("--- the lines");
console.log(E.lineText({ k: "move", d: { mode: "Advance", n: 5, ap: 1, from: "E4", to: "H6" } }));
console.log(E.lineText({ k: "move", d: { mode: "Advance", n: 0.4, from: "E4", to: "E4" } }), "| no squares:", E.lineText({ k: "move", d: { mode: "Evade", n: 1 } }));
console.log(E.lineText({ k: "push", d: { target: { id: "g", name: "Goblin" }, mode: "Pushed", n: 2, from: "F4", to: "H4" } }));
console.log(E.lineText({ k: "pos", d: { list: [{ who: { id: "a", name: "Durgan" }, sq: "C3" }, { who: { id: "o", name: "Ogre" }, sq: "F6-G7" }] } }));

console.log("--- a turn: pieces of one Advance, one undone");
const own = { id: "o", name: "Ogre" };
const log = [
  { id: "p1", r: 1, ...E.ROUND_TURN, k: "pos", who: { id: "", name: "" }, d: { list: [{ who: { id: "o", name: "Ogre" }, sq: "A1-B2" }, { who: { id: "k", name: "Kaela" }, sq: "J9" }] } },
  { id: "m1", r: 1, t: 0, own, k: "move", who: own, d: { mode: "Advance", n: 1, ap: 1, from: "A1-B2", to: "B1-C2" } },
  { id: "m2", r: 1, t: 0, own, k: "move", who: own, d: { mode: "Advance", n: 4, from: "B1-C2", to: "F1-G2" } },
  { id: "m3", r: 1, t: 0, own, k: "move", who: own, d: { mode: "Advance", n: 3, ap: 1, from: "F1-G2", to: "F4-G5" }, off: true, why: "Undone" },
  { id: "m4", r: 1, t: 0, own, k: "move", who: own, d: { mode: "Advance", n: 2, ap: 1, from: "F1-G2", to: "H2-I3" } },
  { id: "a1", r: 1, t: 0, own, k: "act", who: own, d: { name: "Crushing Grip", ap: 1, tg: [{ id: "k", name: "Kaela", tier: 2 }] } },
  { id: "k1", r: 1, t: 1, own: { id: "k", name: "Kaela" }, k: "move", who: { id: "k", name: "Kaela" }, d: { mode: "Evade", n: 1, from: "J9", to: "K9" } }
];
console.log("the short text:\n" + E.exportText(log, { short: false }));
const md = E.exportAnalysis(log, [{ id: "o", name: "Ogre", side: "npc" }, { id: "k", name: "Kaela", side: "pc" }]);
console.log("the report's log:\n" + md.slice(md.indexOf("## Turn-by-Turn Log")).split("\n").filter(l => l.startsWith("- ") || l.startsWith("#")).join("\n"));

console.log("--- wired");
const mv = src("module/move.mjs"), el = src("module/enclog.mjs");
console.log("a drag's squares (from its undo record):", mv.includes("tokenSquare(undoCtx.doc, undoCtx.from), to: tokenSquare(undoCtx.doc, undoCtx.to)"), "| a Charge's:", mv.includes("at: { from: chargeFrom, to: tokenSquare(doc) }"),
  "| a forced movement's:", mv.includes("{ from: pushFrom, to: tokenSquare(target.document) }"), "| an undo strikes the line:", mv.includes('patchLine(entry.enclogId, { off: true, why: "Undone" })'),
  "| the round's positions:", el.includes('if ("round" in (changes ?? {})) logPositions(combat)'), "| once a round, by the active GM:", el.includes("if (!game.user?.isActiveGM || !combat?.started) return;") && el.includes('logOf(combat).some(e => e.k === "pos" && e.r === r)'));
