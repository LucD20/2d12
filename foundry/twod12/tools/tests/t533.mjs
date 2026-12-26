// Run with: node tools/tests/run.mjs (or node tools/tests/t533.mjs)
// v0.0.780 (Lucas, 2026-12-14, "Yes, adopt it"; book, Chapter 1, Named Boons and Banes; archive/foundry-plans/names-plan.md): a name goes in parentheses after
// the amount it limits ("1 Boon (Support)", "2 Banes (Field)", "+1 bonus to every Defense (Support)"); unnamed stays bare. calc.mjs bbAmount, a
// `stats` rule's sentence, gen.mjs reading the new form (and the old one), cardview.mjs cleanLabel on both, and the guard: no shipped rule
// sentence, pack text or card text writes the old order ("1 Field Bane") again.
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const C = await import(ROOTURL + "module/calc.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const G = await import(ROOTURL + "module/gen.mjs");
const CV = await import(ROOTURL + "module/cardview.mjs");
const RD = await import(ROOTURL + "module/rolldlg.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 600)}` : ""}`); };

console.log("--- bbAmount");
check("1 Boon, 2 Banes (Field), 1 Bane (Pressure), 3 Boons (Support), a bad name bare", C.bbAmount(1, "", "Boon") === "1 Boon" && C.bbAmount(2, "field", "Bane") === "2 Banes (Field)"
  && C.bbAmount(1, "Pressure", "Bane") === "1 Bane (Pressure)" && C.bbAmount(3, "support", "Boon") === "3 Boons (Support)" && C.bbAmount(1, "fire", "Boon") === "1 Boon");

console.log("--- the sentences");
const say = r => FR.plainText(FR.sentence(FR.normRule(r), { host: "effect", originName: "Nari", aimName: "Goblin A" }));
const s1 = say({ ruleType: "stats", stat: "defense", defense: "every", amount: 1, countsAs: "bonus", named: "support" });
check(`a named bonus: "${s1}"`, /^\+1 bonus to every Defense \(Support\)/.test(s1));
const s2 = say({ ruleType: "stats", stat: "speed", amount: -1, countsAs: "bonus", named: "field" });
check(`a named penalty: "${s2}"`, /penalty to every Speed \(Field\)/.test(s2));
const s3 = say({ ruleType: "stats", stat: "defense", defense: "every", amount: 1, countsAs: "bonus" });
check(`an unnamed bonus stays bare: "${s3}"`, /^\+1 bonus to every Defense\.?$/.test(s3));
const s4 = say({ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 2, named: "pressure" } });
check(`a roll rule: "${s4}"`, /2 Banes \(Pressure\)/.test(s4));
check("the roll window's note", RD.bbNotes({ capped: [{ name: "Field", side: "Banes", raw: 3, kept: 2 }] })[0] === "3 Banes (Field), 2 count");

console.log("--- the Boon buttons read both orders");
const nw = G.convertEffects("[V] 1d4 Pi; 1 Bane (Pressure) on its next roll."), od = G.convertEffects("[V] 1d4 Pi; 1 Pressure Bane on its next roll.");
check(`the same button: ${nw}`, nw === od && nw.includes("@Boon[-1|bb:pressure|next:roll]{1 Bane (Pressure)}"));

console.log("--- cleanLabel");
check("the old tag, the new tag, the colon", ["Target is Engaged (1 Field Bane)", "Target is Engaged (1 Bane (Field))", "Target is Engaged: 1 Bane (Field)", "Target is Engaged (2 Banes)"].every(n => CV.cleanLabel(n) === "Target is Engaged"));

console.log("--- the guard: no old order left");
const OLD = /\b\d+ (Field|Pressure|Support) (Boons?|Banes?)\b|\b(Field|Pressure|Support) (bonus|penalty)\b/;
const bad = [];
for (const h of K.ruleHosts()) h.system.rules.forEach((r, i) => { const w = FR.plainText(FR.sentence(FR.normRule(r), { host: h.type, originName: "Nari", aimName: "Goblin A" })); if (OLD.test(w)) bad.push(`${h.name} r${i + 1}: ${w}`); });
check("every shipped rule's sentence", !bad.length, bad);
const src = new URL("packs/_source/", ROOTURL), packBad = [];
const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = new URL(f.name + (f.isDirectory() ? "/" : ""), d); if (f.isDirectory()) walk(p); else if (f.name.endsWith(".json")) { const t = fs.readFileSync(p, "utf8"); if (OLD.test(t)) packBad.push(f.name); } } };
if (fs.existsSync(src)) walk(src);
check("every pack document (descriptions, cards, Effect names)", !packBad.length, packBad);
const cards = new URL("../../book/cards/", ROOTURL), cardBad = [];
for (const sub of ["", "stage0/", "set-aside/"]) {
  const d = new URL(sub, cards);
  for (const f of fs.readdirSync(d).filter(x => x.endsWith(".json") && x !== "structure.json")) fs.readFileSync(new URL(f, d), "utf8").split("\n").forEach((l, i) => { if (OLD.test(l) && !l.includes("{{fx:")) cardBad.push(`${sub}${f}:${i + 1}`); });
}
check("every card file (an {{fx:...}} identifier aside)", !cardBad.length, cardBad);
if (fails) process.exit(1);
