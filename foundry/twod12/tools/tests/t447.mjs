// Run with: node tools/tests/run.mjs (or node tools/tests/t447.mjs)
// v0.0.680 (Lucas, 2026-12-05, the mockup foundry/mockups/senses-window/, option B; his answers: Sight one choice, Deaf a box, only Tremorsense
// offered by name): the Senses window's pure state (sensewindow.mjs) and its wiring.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const SW = await import(ROOTURL + "module/sensewindow.mjs");
const src = n => fs.readFileSync(new URL(n, ROOTURL), "utf8");
const st = SW.senseState({ hearing: 10, dimlight: true, darksight: false, list: [{ name: "Heat Sense", range: 4, gives: "obscured", needs: "heat" }] });
console.log("from the actor:", st.sight, st.hearing, st.rows.length, "| Dark Sight read:", SW.senseState({ dimlight: true, darksight: true }).sight, "| none:", SW.senseState({}).sight, SW.senseState({}).hearing);
SW.addRow(st); console.log("+ Add a sense:", JSON.stringify(st.rows[1]));
const filled = SW.setField(st, "n1", "tremorsense"); console.log("a book name fills its line:", JSON.stringify(st.rows[1]), "| redraw:", !!filled);
console.log("another name doesn't:", SW.setField(st, "n0", "Blindsense"), JSON.stringify(st.rows[0]));
SW.setField(st, "r0", "-3"); SW.setField(st, "g0", "nonsense"); console.log("range kept at 0 or more, a bad choice ignored:", st.rows[0].range, st.rows[0].gives);
SW.setField(st, "hearing", "8"); SW.setField(st, "deaf", true); console.log("Deaf:", st.hearing, "| unticked, back to:", (SW.setField(st, "deaf", false), st.hearing));
SW.addRow(st); console.log("an unnamed line: the footer says", JSON.stringify(SW.senseModel(st, "Orc").message));
st.sight = "dark"; SW.setField(st, "noHeat", true);
console.log("saved:", JSON.stringify(SW.senseResult(st)));
SW.removeRow(st, 0); console.log("removed the first:", st.rows.map(r => r.name || "(empty)").join(", "));
const m = SW.senseModel(SW.senseState({}), "Nari");
console.log("v0.0.682, the mockup's markup: one block", m.sections.length, /class="sw"/.test(m.sections[0].html), "| empty: none", /<small>none<\/small>/.test(m.sections[0].html), "| the line:", /No other senses/.test(m.sections[0].html), "| the box beside its word:", /<label class="sw-chk"><input type="checkbox" data-field="deaf"[^>]*><i aria-hidden="true"><\/i><span>Deaf<\/span>/.test(m.sections[0].html), "| Sight a choice that picks:", /data-row="sight" data-k="dim"/.test(m.sections[0].html), "| a fixed table:", /<colgroup>/.test(SW.senseModel(st, "Orc").sections[0].html), "| a remove button has an aria-label:", /sw-del" data-pwact="del:0" aria-label="Remove/.test(SW.senseModel(st, "Orc").sections[0].html), "| no hover text:", !/data-tooltip|title=/.test(JSON.stringify(SW.senseModel(st, "Orc"))));
console.log("wiring: the sheet opens it:", src("module/actor-sheets.mjs").includes("SW.senseModel(st, this.actor.name)"), "| the pick window redraws on an action / input that asks:", /if \(r === true\) this\.render\(\)/.test(src("module/pickwindow.mjs")), /=== true\) this\.render\(\); \} \}\);/.test(src("module/pickwindow.mjs")));
