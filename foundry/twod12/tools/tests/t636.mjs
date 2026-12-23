// v0.0.948 (Lucas's notes on v0.0.943): a worn item never colors a stat and an Effect still does; "Your roll" lists only what can apply to the Action;
// the token's wheel uses the painted pictures; no "takes half" chat lines; the class sheet's shared rows and the New character window's Armor Training
// are gone; a press on an opened card selects its text, the title drags.
import fs from "node:fs";
import { kit } from "./checklist/_kit.mjs";
const K = await kit(), src = f => fs.readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
const B = await K.mod("statbreak"), AC = await K.mod("actioncard"), T = await K.mod("tokenfx");
const line = a => { const b = B.statBreakdowns(a); return Object.values(b).map(x => `${x.short} ${x.total}${x.cls ? ` ${x.cls}` : ""}`).join(", ") + ` | Speed: ${b.speed.rows.map(r => `${r.label} ${r.val}`).join(", ")}`; };
const av = K.actor("Aveline (level 1)");
console.log("Aveline, Bulky:", line(av));
const real = av.system.moveSpeed;
av.system.moveSpeed = real - 1; console.log("and Speed 1 lower from an Effect:", line(av)); av.system.moveSpeed = real;
const tobin = K.actor("Tobin (level 1)"), strip = n => { const r = AC.rollStripSources(tobin, tobin.itemTypes.action.find(i => i.name === n)); return r.chips.map(c => `${c.label}${c.applies ? "" : " (struck)"}`).join(", ") || "nothing"; };
for (const n of ["Heckle", "Needling Word", "Basic Attack", "Hide"]) console.log(`Tobin, ${n}:`, strip(n));
const V = await K.mod("cardview");
console.log("used this round stays struck:", V.notThisWhy("used once this round already"));
console.log("the token's picture:", T.tokenIconOf("systems/twod12/icons/conditions/token/prone.svg").src, "| the wheel:", src("module/tokenhalo.mjs").includes("loadLine(condPic(line), token)"));
console.log("no chat line for the half:", !/turned away<|takes <b>half/.test(src("module/damage.mjs")), "| still counted:", src("module/damage.mjs").includes("cuts.push"));
console.log("shared rows gone:", !src("module/classsheet.mjs").includes("every class shares</b>"), "| New character without Armor Training:", !/armorTraining/.test(src("module/createwin.mjs")));
console.log("the card's text selects:", /el\.draggable = !ev\.target\.closest\?\.\("\.ar-card/.test(src("module/actor-sheets.mjs")), "| pressed buttons keep their weight:", !/crwin \.seg button\[aria-pressed="true"\] \{[^}]*font-weight/.test(src("styles/items-dialogs.css")));
