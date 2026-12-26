// Run with: node tools/tests/run.mjs (or node tools/tests/t716.mjs)
// v0.1.FX (C20): damage written with names. A damage formula reads what a number formula reads (@value, @cause., @self., bare names, the functions,
// has( )) and keeps its dice for the roller. Before: "not a damage formula", so 0, with no word to who wrote it.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href; rootPath(ROOTURL);
globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
const { diceText, resolve } = await import(ROOTURL + "module/formula.mjs"), { evalFormula } = await import(ROOTURL + "module/fxrules.mjs");
let bad = 0, n = 0;
const check = (what, got, want) => { n++; const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok ? "" : ` ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`}`); };
const me = { pow: 3, body: 2, level: 5 }, S = { self: me, target: me, origin: { pow: 3, body: 4 }, value: 2, cause: { tier: 3, ap: 2 }, has: x => ["Boots", "Weapon Infusion (Thrown)"].includes(x) };
const text = (t, o) => { const r = diceText(t, S, o); return r.ok ? r.value : `(${r.error})`; };

console.log("--- the names, the functions, has( )");
for (const [t, want] of [["@value + 1d6", "2 + 1d6"], ["1d6 + @cause.tier", "1d6 + 3"], ["1d6 + max(1, @origin.pow)", "1d6 + 3"], ["1d6 + has(Weapon Infusion (Thrown))", "1d6 + 1"], ["1d6 + has(Gloves)", "1d6 + 0"],
  ["(@value)d4", "2d4"], ["(@value + 1)d6!", "3d6!"], ["min(@value, 5)d6", "2d6"], ["1d6 + round(@self.level / 2)", "1d6 + 3"], ["1d6 + body", "1d6 + 2"], ["floor((1d6 + @origin.pow) / 2)", "floor((1d6 + 3) / 2)"]]) check(t, text(t), want);
check("the same through evalFormula", evalFormula("1d6 + max(1, @origin.pow)", S, { dice: true }), { ok: true, value: "1d6 + 3", error: "" });
check("a number formula: has( ) of a name with parentheses", resolve("2 * has(Weapon Infusion (Thrown))", S).value, 2);

console.log("--- what it read before, the same");
for (const [t, want] of [["1d6 + @origin.pow", "1d6 + 3"], ["2d6! + @target.body", "2d6! + 2"], ["3d6 × 2", "3d6 * 2"], ["1d6 x 2", "1d6 * 2"], ["2x3", "2*3"], ["6 ÷ 2", "6 / 2"], ["1d8 − 1", "1d8 - 1"], ["", ""]]) check(t || "(nothing)", text(t), want);
check("a creature the reader doesn't give counts 0", diceText("1d6 + @self.pow").value, "1d6 + 0");

console.log("--- the marks its reader replaces");
for (const [t, want] of [["1d4 + [Mod]", "1d4 + [Mod]"], ["[Boons]d4! + @value", "[Boons]d4! + 2"], ["2[D] + @origin.pow", "2[D] + 3"], ["[W]", "[W]"], ["[foo]", "(not a damage formula)"]]) check(`${t}, kept for the roll`, text(t, { marks: true }), want);
check("no reader to replace one: no damage", text("1d4 + [Mod]"), "(not a damage formula)");

console.log("--- what it can't read says why, and counts 0");
for (const [t, want] of [["1d6 + @origin.powr", "(unknown name powr)"], ["1d6 + bodyy", "(not a damage formula)"], ["max(1d6, 2)", "(not a damage formula)"], ["1dd6", "(not a damage formula)"], ["!1d8", "(not a damage formula)"]]) check(t, text(t), want);
check("... 0", diceText("1d6 + @origin.powr", S).value, "0");
check("@value where there is none", diceText("1d6 + @value").ok, false);
console.log(bad ? `${bad} FAILED` : `all ${n} ok`);
process.exitCode = bad ? 1 : 0;
