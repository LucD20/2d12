// Run with: node tools/tests/run.mjs (or node tools/tests/t412.mjs)
// v0.0.637 (Fable's reading of the Reactions stack, 2026-12-03): a moment about a creature that went Down on purpose (the mark fell: Judge's 0R; a
// Dying Flare with no attacker) no longer takes the "triggering creature dropped" path, which spent the Reaction with nothing asked.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const mo = fs.readFileSync(ROOT + "module/moment.mjs", "utf8");
console.log("the dropped path skips keepDown (v0.0.638: spentByDrop):", mo.includes("if (spentByDrop(st, r, sourceDown(st))) {") && mo.includes("if (!r || b.keepDown || r.fall || !STILL_MAKING.includes(b.kind)) return false;"));
console.log("the mark fell keeps it:", mo.includes('label: "Mark fell", face: faceOf(target), keepDown: true'), "| a Dying Flare with no attacker:", mo.includes("...(downs.length && !user ? { keepDown: true } : {})"));
