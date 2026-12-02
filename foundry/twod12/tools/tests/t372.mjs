// Playtest 23 Batch 1 + Batch 2 fixes:
// 1. Burning Ground exploding dice (1d8!) in evalFormula(..., { dice: true })
// 2. Hazardous Terrain remaining rounds read from region flags.twod12.remaining
// 3. Encounter Log: Charge excludes stale pre-selected targets; openTurnOf snapshots combatant synchronously
// 4. PC sheet follows Interface dark theme when Foundry Applications colorScheme is Default ("")
// 5. Stoke [V] 1dE Fi inline highlighting
// 6. Stoke / Judge card double horizontal line fix in cards-chat.css
import fs from "node:fs";
import { evalFormula } from "../../module/fxrules.mjs";
import { zoneTipLines } from "../../module/zonetip.mjs";
import { highlightText } from "../../module/config.mjs";
import { syncDefaultAppTheme } from "../../module/theme.mjs";

const f1 = evalFormula("1d8!", {}, { dice: true });
const f2 = evalFormula("2d6! + @origin.pow", { origin: { pow: 2 } }, { dice: true });
const fBad = evalFormula("!1d8", {}, { dice: true });
console.log("1. evalFormula exploding dice:", f1.ok, f1.value, "| with ref:", f2.ok, f2.value, "| stray !:", fBad.ok);

const z2 = zoneTipLines({ ends: { time: { on: true, mode: "rounds", rounds: 2 } }, remaining: 2 });
const z1 = zoneTipLines({ ends: { time: { on: true, mode: "rounds", rounds: 2 } }, remaining: 1 });
const zSrc = fs.readFileSync(new URL("../../module/zonetip.mjs", import.meta.url), "utf8");
console.log("2. zonetip remaining:", z2.join("/"), "->", z1.join("/"), "| reads region flag:", zSrc.includes('r.getFlag?.(F, "remaining")'));

const actSrc = fs.readFileSync(new URL("../../module/actions.mjs", import.meta.url), "utf8");
const encSrc = fs.readFileSync(new URL("../../module/enclog.mjs", import.meta.url), "utf8");
console.log("3. enclog:", actSrc.includes('basicKey === "charge"'), "| sync openTurnOf:", encSrc.includes("combat?.turns?.[combat?.turn]"));

const mkEl = (...cls) => {
  const s = new Set(cls);
  return { classList: { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), contains: x => s.has(x) }, classes: () => [...s].sort().join(" ") };
};
globalThis.game = { settings: { get: () => ({ colorScheme: { applications: "", interface: "dark" } }) } };
const elDef = mkEl("twod12-actor", "themed", "theme-light");
const flipped = syncDefaultAppTheme(elDef, null, "dark");
const elPerApp = mkEl("twod12-actor", "themed", "theme-light");
const keptPerApp = syncDefaultAppTheme(elPerApp, { options: { theme: "light" } }, "dark");
globalThis.game = { settings: { get: () => ({ colorScheme: { applications: "light", interface: "dark" } }) } };
const elExp = mkEl("twod12-actor", "themed", "theme-light");
const keptExp = syncDefaultAppTheme(elExp, null, "dark");
console.log("4. sheet dark fallback:", flipped, elDef.classes(), "| per-app kept:", keptPerApp, elPerApp.classes(), "| explicit kept:", keptExp, elExp.classes());

const hl = highlightText("[V] 1dE Fi");
console.log("5. 1dE highlight:", hl);

const css = fs.readFileSync(new URL("../../styles/cards-chat.css", import.meta.url), "utf8");
console.log("6. double-line CSS:", css.includes(":has(+ .cc-slot:empty + .cc-foot)") && css.includes(":has(+ .cc-slot:empty:last-child)"));
