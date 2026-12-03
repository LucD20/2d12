// Run with: node tools/tests/run.mjs (or node tools/tests/t416.mjs)
// v0.0.643 (Lucas: "Fix the 24's bugs and AP regained"; the open AP items of playtests 18 and 19): the Encounter Log's "[AP spent/had, kept]"
// reads the AP the turn began with (its Turn Log), not the most AP, so a turn begun short no longer reads as AP left unspent.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
const T = await import(ROOTURL + "module/ticker.mjs");
const show = o => `[AP ${o.apSpent}/${o.apMax}${o.apKept ? `, kept ${o.apKept}` : ""}] began ${o.began}`;
console.log("--- 1. the AP a turn began with");
const line = (k, b, a) => T.makeLine(k, k, b, a, 4);
console.log("a full turn, 2 spent:", show(T.turnApOf([line("regain", 0, 4), line("start", 4, 4), line("act", 4, 3), line("move", 3, 2)], 2, 4)));
console.log("a Reaction before its turn (began with 3):", show(T.turnApOf([line("regain", 0, 4), line("react", 4, 3), line("start", 3, 3), line("act", 3, 2)], 2, 4)));
console.log("began with 0 (a regain missed), nothing spent:", show(T.turnApOf([line("start", 0, 0)], 0, 4)));
console.log("Quickened (+1 at the start):", show(T.turnApOf([line("regain", 0, 4), line("start", 4, 5), line("act", 5, 1)], 1, 4)));
console.log("no Turn Log: the most AP:", show(T.turnApOf(null, 1, 4)), "| only the regain:", show(T.turnApOf([line("regain", 0, 3)], 3, 3)));
console.log("--- 2. the wiring");
const cb = src("module/combat.mjs"), el = src("module/enclog.mjs");
console.log("the turn's end reads it:", cb.includes('ta = turnApOf(curC.getFlag(F, "turnLog"), getAP(curC), apPerTurn(curC))'), "| a short start in the console:", cb.includes("began its turn with ${ta.began} AP of"));
console.log("the open turn too:", (el.match(/turnApOf\(c\.getFlag\?\.\(F, "turnLog"\)/g) ?? []).length, "| no 'max - left' left:", !el.includes("Math.max(0, max - left)"));
