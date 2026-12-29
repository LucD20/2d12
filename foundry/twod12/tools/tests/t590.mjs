// Run with: node tools/tests/run.mjs (or node tools/tests/t590.mjs; build the packs first)
// v0.0.872 (Lucas, 2026-12-19: Heat Haze's toggle "doesn't use" the Encounter use): a Version that doesn't count toward its Action's Frequency
// (`noFrequency`): its use keeps the Frequency (markUsed keepFrequency) and the roll dialog doesn't warn it as spent. Also the fix of v0.0.870: the
// dialog's Versions carry noArea (rollinput.mjs), so a noArea Version shows no Area.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const RD = await import(ROOTURL + "module/rolldlg.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

console.log("--- 1. Heat Haze");
const hh = JSON.parse(src("packs/_source/actions/heat-haze.action.json"));
const v0 = hh.system.versions.find(v => v.ap === 0), v1 = hh.system.versions.find(v => v.ap === 1);
check("its 0 AP doesn't count toward the Encounter Frequency; its 1 AP does", v0.noFrequency === true && !v1.noFrequency && hh.system.frequency === "encounter", [v0.noFrequency, v1.noFrequency, hh.system.frequency]);
check("its card says so", /It doesn't spend the Encounter use\.$/.test(v0.effects));
check("the schema and cardgen have it", /noFrequency: bool\(\)/.test(src("module/data.mjs")) && /if \(v\.foundry\?\.noFrequency\) out\.noFrequency = true;/.test(src("tools/cardgen.mjs")));

console.log("--- 2. Used");
check("its use keeps the Frequency", /markUsed\(actor, item, \{ keepFrequency: unfailed \|\| !!version\?\.noFrequency, thisTurn: unfailed \}\)/.test(src("module/actions.mjs")));
const inp = { versions: [{ ap: 0, noFrequency: true }, { ap: 1 }], freqWhy: "Used this encounter", blocked: [] };
check("no spent-Frequency warning on the 0 AP; the 1 AP keeps it", !RD.warnings(inp, { ap: 0 }).includes("Used this encounter") && RD.warnings(inp, { ap: 1 }).includes("Used this encounter"));
const ri = src("module/rollinput.mjs");
check("the dialog's input: the warning apart, not in blocked", /const freqWhy = fd\?\.faded \? fd\.why : "";/.test(ri) && !/if \(fd\?\.faded\) blocked\.push/.test(ri) && /blocked, freqWhy,/.test(ri));
check("the dialog's foot reads it by Version", /\.\.\.\(inp\.freqWhy && !v\?\.noFrequency \? \[inp\.freqWhy\] : \[\]\)/.test(src("module/rolldlg.mjs")));

console.log("--- 3. The v0.0.870 fix");
check("the dialog's Versions carry noArea and noFrequency", /noArea: !!v\.noArea, noFrequency: !!v\.noFrequency, card \}\)/.test(ri));

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exitCode = 1;
