// Run with: node tools/tests/run.mjs (or node tools/tests/t487.mjs)
// v0.0.732 (Lucas: "Keep 'Skips' only"): the chat lines that restated an Action are gone (draws, breaks free / stays Immobilized, thrown and
// lands, a Critical's AP, Release, Regrip, stows, reloads); the "skips" line stays.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const all = ["actions.mjs", "hands.mjs", "actor-sheets.mjs", "move.mjs", "inline.mjs", "encstart.mjs"].map(f => fs.readFileSync(ROOT + "module/" + f, "utf8")).join("\n");
const gone = { draws: "</b> draws ${esc(setupDraw.name)}", "breaks free": "</b> breaks free: Tier", "stays Immobilized": "</b> stays Immobilized: Tier 1", thrown: "is thrown and lands", "a Critical's AP": "(Critical): <b>${esc(actor.name)}</b> gains <b>${gainAp} AP</b>",
  Release: "<b>Release</b> (0 AP): ${esc(actor.name)}", Regrip: "sysLine(\"fa-hands\", `<b>Regrip</b>", stows: "</b> stows ${esc(w.name)}.", reloads: "reloads ${esc(pick.w.name)}" };
console.log("gone:", Object.entries(gone).map(([k, v]) => `${k} ${!all.includes(v)}`).join(" | "));
console.log("skips stays:", all.includes("</b> skips ${srcLink(item.name, item.uuid)}.") && all.includes("</b> skips ${slink}."));
