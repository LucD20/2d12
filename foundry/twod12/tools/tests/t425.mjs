// Run with: node tools/tests/run.mjs (or node tools/tests/t425.mjs)
// v0.0.651 (the roll dialog, option D, step 7; Lucas, 2026-12-04, "All default, go": a group's fold is remembered per user): savedFolds keeps only the
// ledger's four group keys; the window restores them from a user flag on a fresh open (not on a restart, which carries its own state) and writes the
// flag on a heading's click; the old chip panel (foldRow, rowsHtml, chipHtml, chipMeta, ROWS, LADDER_TIP), its handlers and its CSS are gone.
globalThis.foundry ??= { utils: {} };
const ROOTURL = new URL("../../", import.meta.url).href;
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const fs = await import("node:fs");
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const W = src("module/rollwindow.mjs"), css = src("styles/items-dialogs.css");

console.log("--- the fold memory");
console.log("the group keys:", RD.FOLD_KEYS.join(", "));
console.log("kept:", JSON.stringify(RD.savedFolds({ "g:roll": true, "g:def": false, "shared|banes|off": true, "g:dmg": "yes" })), "| nothing saved:", JSON.stringify(RD.savedFolds(undefined)));
console.log("restored on a fresh open only:", /if \(!o\.state\) Object\.assign\(this\.st\.fold, RD\.savedFolds\(game\.user\?\.getFlag\?\.\("twod12", "rollFolds"\)\)\)/.test(W));
console.log("written on a heading's click:", /a === "grp"\) \{ st\.fold\[b\.dataset\.key\] = !st\.fold\[b\.dataset\.key\]; game\.user\?\.setFlag\?\.\("twod12", "rollFolds", RD\.savedFolds\(st\.fold\)\)/.test(W));
const st = RD.newState({ versions: [{ ap: 1 }] });
Object.assign(st.fold, RD.savedFolds({ "g:each": true }));
console.log("a saved group starts open:", st.fold["g:each"] === true, "| the state has no 'open' any more:", !("open" in st));

console.log("--- the old chip panel is gone");
console.log("exports gone:", ["foldRow", "rowsHtml", "chipHtml", "chipMeta", "ROWS", "LADDER_TIP", "isBuff"].filter(k => k in RD).join(", ") || "all");
console.log("handlers gone:", ['a === "rm"', 'a === "fold"', 'a === "open"', 'a === "rule"', "[data-manual]", ".rd-cbox.multi"].filter(k => W.includes(k)).join(", ") || "all");
console.log("CSS gone:", ["rd-chip", "rd-chipwrap", "rd-cbody", "rd-offtog", "rd-offdrawer", "rd-quick", "rd-row", "rd-copen", "rd-cline", "rd-bbn", "rd-fold"].filter(k => new RegExp(`\\.${k}\\b(?!-)`).test(css)).join(", ") || "all");
console.log("rd- classes drawn with no CSS rule (hooks only; a new one shows here):", (() => { const html = RD.dialogHtml({ name: "X", versions: [{ ap: 1, traits: [], meta: {}, tiers: {} }], ap: 1, roll: { mod: 1, name: "Body" }, chips: [], creatures: [{ uuid: "o", name: "Orc", def: "AD", dc: 13 }] }, RD.newState({ versions: [{ ap: 1 }] }));
  return [...new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/)).filter(c => /^rd-/.test(c)))].filter(c => !new RegExp(`\\.${c}\\b`).test(css)).join(", ") || "none missing"; })());
