// Run with: node tools/tests/run.mjs (or node tools/tests/t418.mjs)
// v0.0.645 (the roll dialog's pack, step 1; book, Chapter 1, Save Actions): a Save Action's preview says what the book says: the user's own Boons
// don't apply, its Banes left give every target 1 Boon (at most 4), a Doomed roll makes their Saves Favored; one function (calc.mjs saveTurned)
// read by the dialog and by actions.mjs.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
const C = await import(ROOTURL + "module/calc.mjs");
globalThis.foundry = { utils: { randomID: () => "x" } };
const R = await import(ROOTURL + "module/rolldlg.mjs");
console.log("--- 1. saveTurned");
const t = (b, n, f, d) => JSON.stringify(C.saveTurned(b, n, f, d));
console.log("2 Boons:", t(2, 0), "| Favored:", t(0, 0, true), "| 3 Banes:", t(0, 3), "| 1 Boon 3 Banes:", t(1, 3), "| 7 Banes:", t(0, 7));
console.log("Doomed:", t(0, 0, false, true), "| Doomed and 2 Banes:", t(0, 2, false, true), "| Favored and Doomed:", t(0, 0, true, true));
console.log("--- 2. the preview's words");
const w = dl => R.saveTranslation(dl) || "(nothing)";
console.log("2 Boons, Favored:", w({ boons: 2, banes: 0, state: "favored" }));
console.log("3 Banes:", w({ boons: 0, banes: 3, state: "" }), "| 1 Bane:", w({ boons: 0, banes: 1, state: "" }));
console.log("Doomed:", w({ boons: 0, banes: 0, state: "doomed" }), "| Doomed, 2 Banes:", w({ boons: 0, banes: 2, state: "doomed" }));
console.log("--- 3. one function on both sides");
const a = src("module/actions.mjs");
console.log("actions.mjs reads saveTurned:", a.includes("const saveSide = saveAct ? saveUserSide(actor, data.fx, extraMods,") && a.includes("const own = saveSide") && src("module/effects.mjs").includes("return saveTurned(f.boons + (hand.boons ?? 0), f.banes + (hand.banes ?? 0)"), "| its Favored:", a.includes("if (own.favored) cfg.userDoomed = true;"));
console.log("the dialog's dice line passes the state:", src("module/rolldlg.mjs").includes('state: t.state ?? ""'));
