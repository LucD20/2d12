// Run with: node tools/tests/run.mjs t731
// v0.1.FX (Effects review R24, C18, H16): Empowered is a switch. The book (Chapter 8, Empowered) gives one 1d6! on the first damage of a turn, with no
// value; the editor offered 1 to 5 and the sentence said "Empowered 3", while the roll read 1 whatever was written.
import { homebrew } from "./_homebrew.mjs";
const H = await homebrew(), { K, R, E } = H, X = await K.mod("fxlines"), V = await K.mod("fxsheet");
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };
const said = r => R.plainText(R.sentence(r, { host: "effect" }));

for (const n of [undefined, 1, 3]) {
  const r = { id: "e", ruleType: "rolls", whoseRolls: "theirs", empowered: n === undefined ? {} : { amount: n } };
  check(`written ${n ?? "{}"}: the sentence has no number`, said(r) === "Their Rolls: Empowered.", said(r));
  check(`written ${n ?? "{}"}: stored as the switch`, JSON.stringify(R.sparseRule(r).empowered) === '{"amount":1}', R.sparseRule(r));
}
check("with a Boon", said({ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, empowered: {} }) === "Their Rolls: 1 Boon and Empowered.");
const a = K.actor("Durgan (level 1)");
await H.put(a, H.effect("Fury", [H.rule("rolls", { whoseRolls: "theirs", empowered: { amount: 3 } })]));
check("the roll reads it on", JSON.stringify(E.damageSteps(a, new Set(["strike"])).empowered.map(x => x.n)) === "[1]", E.damageSteps(a, new Set(["strike"])).empowered);

const rule = { id: "e", ruleType: "rolls", whoseRolls: "theirs", empowered: { amount: 1 } };
const html = V.fxTabHtml({ host: "effect", name: "Fury", rules: [rule], sel: "e", line: "p:empowered" });
const open = /<div class="fl-open"[^>]*>(.*?)<\/div>\s*<\/div>/s.exec(html)?.[1] ?? "";
check("the editor: its line has no field, only remove", X.partLines(rule).shown.some(l => l.key === "empowered") && !html.includes("empowered.amount") && open.includes('data-part="empowered"'), open.slice(0, 300));
console.log(fails ? `${fails} FAILED` : "all ok");
process.exit(fails ? 1 : 0);
