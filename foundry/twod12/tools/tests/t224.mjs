// Run with: node tools/tests/run.mjs (or node tools/tests/t224.mjs)
// v0.0.323 PACK EFFECT-SHEET (Lucas's design, foundry/mockups/effect-sheet-brief.md, section 9): the rules model (module/fxrules.mjs), the view
// (module/fxsheet.mjs), and what the readers learned. The brief's sentences word for word; every rule of the packs read the same twice; the Action filter (Chapter 1's roll kinds); formulas; "Next one only"; named bonuses; "Increase by";
// the Movement limit; the hover card's merged limits and the Ends sentence.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = new URL("../../", import.meta.url).pathname;
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const R = await import(ROOTURL + "module/fxrules.mjs");
const V = await import(ROOTURL + "module/fxsheet.mjs");
const { itemRules, itemEnds, spendableIds } = await import(ROOTURL + "module/rulequery.mjs");
const { topStep } = await import(ROOTURL + "module/calc.mjs");
const { tally } = await import(ROOTURL + "module/rolldlg.mjs");
const say = (r, ctx = {}) => R.plainText(R.sentence(r, { originName: "Ogre Chieftain", ...ctx }));
const D = R.defaultRule;

console.log("--- 5.1 On matching Actions (the brief's examples)");
console.log(say(D("act", { sees: true, bb: { on: true, banes: 1 } })));
console.log(say(D("act", { vs: "marked", filter: { all: ["strike"] }, uses: "next", bb: { on: true, boons: 1 }, emp: { on: true, mode: "inc", emp: 1 } })));
console.log(say(D("act", { filter: { all: ["strike"] }, uses: "round", dmg: { on: true, list: [{ dice: "1d6", pool: "B", sub: "Ho", tiers: [2, 3] }, { dice: "1d4", pool: "M", sub: "Ps", tiers: [3], fx: "F" }] } }), { names: { F: "Frightened" } }));
console.log(say(D("act", { filter: { all: ["projectile"] }, ign: { on: true, low: true, range: "one" } })));
console.log(say(D("act", { filter: { all: ["body"] }, note: { on: true, title: "Brute Force", text: "x" } })));
console.log(say(D("act", { dir: "against", vs: "notorigin", bb: { on: true, banes: 1 } })), "|", say(D("act", { bb: { on: true, boons: 5 } })), "|", say(D("act")));
console.log("filter in the book's notation:", [{ all: ["melee", "strike"], not: ["divine"] }, { all: ["strike"], any: ["melee", "ranged"], not: ["fear"] }, {}].map(f => R.filterText(f) || "any Action").join(" | "));
console.log("list labels:", ["act", "grant", "aura", "value", "moment", "modact", "limit", "sense"].map(k => R.ruleLabel(D(k))).join(" | "));
console.log("part summaries:", R.partSummary(D("act", { bb: { on: true, boons: 1 } }), "bb"), "|", R.partSummary(D("act", { bb: { on: false } }), "bb"), "|", R.partSummary(D("act", { ign: { on: true, low: true, range: "one" } }), "ign"));

console.log("--- 5.2 to 5.8");
const val = o => say(D("value", o));
console.log([val({ name: "support" }), val({ which: "ward", mode: "inc" }), val({ stat: "speed", mode: "set", val: "4" }), val({ stat: "speed", val: "2" }), val({ stat: "rally" }), val({ stat: "resist", rw: "immune", rwSub: "Fi" })].join("\n"));
const names = { S: "Sickened", Z: "Radiant Zeal", B: "Beacon's Step", W: "Weapon Attack", M: "Mark Quarry", BW: "Beacon's Ward" };
const g = o => say(D("grant", o), { names });
console.log([g({ item: "S", itemType: "effect", valued: true, val: 1 }), g({ item: "Z", itemType: "effect", when: "turn" }), g({ item: "S", itemType: "effect", valued: true, when: "damage", pool: "B" }),
  g({ item: "B", itemType: "action" }), g({ item: "W", itemType: "action", amode: "uses", riders: [{ tiers: [3], text: "the target is Hindered" }] }), g({ item: "M", itemType: "action", when: "enc", amode: "uses", msg: { on: true, text: "Choose a creature to mark." } })].join("\n"));
console.log([say(D("modact", { mode: "weaponProp" })), say(D("modact", { mode: "mastery" })), say(D("moment", { trigger: "allyState", do: "escalation", range: 5 })), say(D("value", { stat: "uses", freqWhich: "encounter" })), say(D("aura", { carry: { on: true, fx: "BW" } }), { names }), say(D("aura", { size: "@origin.pow", carry: { on: true, fx: "BW" } }), { names }), say(D("sense", { light: { on: true } })), say(D("limit", { moveDir: "closer", moveHow: "cant", sees: true }))].join("\n"));

console.log("--- the hover card: shared limits merged, then the rest; Ends");
const fr = [D("act", { sees: true, bb: { on: true, banes: 1 } }), D("limit", { moveDir: "closer", moveHow: "cant", sees: true })];
console.log(R.hoverCardText(fr, { time: { on: true, mode: "rounds", rounds: 1 }, save: { on: true, attr: "appeal" }, down: { on: true } }, { originName: "Ogre Chieftain" }));
console.log(R.hoverCardText([...fr, D("act"), D("sense", { light: { on: true } })], {}, { originName: "Ogre Chieftain" }), "(the empty rule is left out)");
for (const e of [{}, { time: { on: true, mode: "eot" } }, { time: { on: true, mode: "encounter" } }, { save: { on: true, attr: "instinct", when: "shakeOff", dc: "set", dcValue: 15 } }, { save: { on: true, attr: "mindappeal", dc: "origin" } }, { action: { on: true, filter: { all: ["strike"] } } }, { down: { on: true }, action: { on: true, filter: {} } }])
  console.log(R.endsSentence(e, { originName: "Ogre Chieftain" }), "|", JSON.stringify(R.endsSummaries(e, { originName: "Ogre Chieftain" })));

console.log("--- canonical rules across every Effect, Feature and Talent of the packs");
const items = [];
const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (f.isDirectory()) walk(`${d}/${f.name}`); else if (f.name.endsWith(".json")) { const j = JSON.parse(fs.readFileSync(`${d}/${f.name}`, "utf8")); items.push(j); for (const it of j.items ?? []) items.push(it); } } };
walk(ROOT + "packs/_source");
const stripId = rs => rs.map(({ id, ...rest }) => rest);
let n = 0; const differ = [], seen = new Set();
for (const it of items) {
  if (!["effect", "feature", "talent"].includes(it.type) || !it.system) continue;
  const key = `${it.type}|${it.name}`; if (seen.has(key)) continue; seen.add(key);
  const rs = itemRules(it.system, it.type);
  if (!rs.length) continue;
  n++;
  const twice = rs.map(R.normRule);
  if (JSON.stringify(stripId(rs)) !== JSON.stringify(stripId(twice))) differ.push(it.name);
}
console.log(`${n} items checked; differ: ${differ.join(", ") || "none"}`);

console.log("--- the Action filter (Chapter 1: an Attribute's Rolls are its Checks, Saves and Attribute Actions; Save and Check by roll kind)");
const roll = (...k) => new Set(k);
const rolls = { "Body Check": roll("body", "__check"), "Body Save": roll("body", "__save"), "Body Action (Shove)": roll("body", "handle", "strike", "__action", "__attr", "__attack"), "Weapon Strike (no Attribute: pack MOD)": roll("weapon", "strike", "melee", "__action", "__attack"), "Mind Save": roll("mind", "__save") };
for (const [label, f] of [["[Body]", { all: ["body"] }], ["[Save]", { all: ["__save"] }], ["[Check]", { all: ["__check"] }], ["[Body, Save]", { all: ["body", "__save"] }], ["one of [Body] or [Mind], not [Strike]", { any: ["body", "mind"], not: ["strike"] }], ["[Attack]", { all: ["__attack"] }]])
  console.log(label.padEnd(36), Object.entries(rolls).map(([k, t]) => `${k}: ${R.filterMatches(f, t) ? "yes" : "no"}`).join(" | "));
console.log("the picker's Roll group:", R.filterGroups().find(x => x.key === "roll").traits.map(R.traitLabel).join(", "));

console.log("--- formulas");
const vals = { origin: { pow: 3, body: 2 }, target: { pow: 1, body: 5 } };
for (const f of ["@origin.pow + 2", "floor(@target.body / 2)", "ceil(@target.body ÷ 2) × 2", "2", "", "@origin.pow + banana", "@origin.luck", "1d6 + 2"]) console.log(JSON.stringify(f).padEnd(30), JSON.stringify(R.evalFormula(f, vals)));
console.log("dice in damage:", JSON.stringify(R.evalFormula("1d6 + @origin.pow", vals, { dice: true })), "| words:", R.formulaWords("@origin.pow + 2"), "| oldFormula is gone (v0.0.739, formula.mjs reads @origin. itself):", R.oldFormula === undefined);

console.log("--- Next one only: spent rules; the effect ends when every spendable rule is spent");
const r1 = D("act", { id: "a", uses: "next", bb: { on: true, boons: 1 } }), r2 = D("act", { id: "b", uses: "next", emp: { on: true, emp: 1 } }), r3 = D("limit", { id: "c", moveDir: "closer", moveHow: "cant" });
console.log("none spent:", R.allSpent([r1, r2, r3], []), "| a:", R.allSpent([r1, r2, r3], ["a"]), "| a and b (the Movement limit is passive):", R.allSpent([r1, r2, r3], ["a", "b"]), "| only passive rules:", R.allSpent([r3], []));
console.log("spendableIds:", JSON.stringify(spendableIds([r1, r2, r3])));

console.log("--- named bonuses (the book's Stacking): different names add, the same name the highest, an unnamed one never adds to another");
const b = (...l) => R.bonusTotal(l.map(([name, n]) => ({ name, n })));
console.log("Support 1 + Field 1:", b(["support", 1], ["field", 1]), "| Support 1 + Support 2:", b(["support", 1], ["support", 2]), "| unnamed 2 + unnamed 1:", b(["", 2], ["", 1]), "| unnamed 2 + Support 1:", b(["", 2], ["support", 1]), "| unnamed 1 + Support 1 + Field 1:", b(["", 1], ["support", 1], ["field", 1]), "| with a -1 penalty:", b(["support", 1], ["", -1]));

console.log("--- Increase by (Empowered and Enfeebled)");
console.log("Set 2 + Set 1:", topStep([{ n: 2 }, { n: 1 }]), "| Set 2 + Increase 1:", topStep([{ n: 2 }, { n: 1, inc: true }]), "| Increase 1 alone:", topStep([{ n: 1, inc: true }]));
const t = tally([{ kind: "emp", n: 2, label: "A", start: "on" }, { kind: "emp", n: 1, inc: true, label: "Vow", start: "on" }], {});
console.log("the roll dialog's tally: Empowered", t.emp);

console.log("--- the Movement limit (move.mjs moveLimitBreaks)");
const MLB = R.moveLimitBreaks;
console.log("move.mjs uses it:", fs.readFileSync(ROOT + "module/move.mjs", "utf8").includes("moveLimitBreaks(l.dir"));
console.log("closer 4 -> 3:", MLB("closer", 4, 3), "| closer 4 -> 4:", MLB("closer", 4, 4), "| closer 4 -> 5:", MLB("closer", 4, 5), "| away 4 -> 5:", MLB("away", 4, 5));

console.log("--- the view (fxsheet.mjs)");
const all = Object.keys(R.RULE_KINDS).map(k => D(k));
const html = V.fxTabHtml({ host: "effect", name: "Frightened", rules: [...fr, ...all], ends: { save: { on: true } }, originName: "Ogre Chieftain", applied: { spent: [] } });
console.log("one row per rule:", (html.match(/class="fr-it[ "]/g) ?? []).length === fr.length + all.length, "| a trash bin on each:", (html.match(/data-fr="del"/g) ?? []).length === fr.length + all.length, "| + Add rule with 4 groups:", (html.match(/<optgroup label="(Rolls &amp; Combat|Triggers &amp; Grants|Limits &amp; Senses|World &amp; Core)"/g) ?? []).length === 4);
console.log("each kind has a pane:", all.every(r => V.fxTabHtml({ host: "talent", rules: all, sel: r.id }).includes(`data-rid="${r.id}"`)), "| Ends rows:", (html.match(/data-f="ends\.(time|save|down|action)\.on"/g) ?? []).length, "| a Passive has Works and no Ends:", V.fxTabHtml({ host: "feature", rules: fr }).includes("Escalation 1+") && !V.fxTabHtml({ host: "feature", rules: fr }).includes("fr-endlist"));
console.log("the hover card is plain:", /<div class="fr-tip"[^>]*><b>Frightened<\/b> While they see Ogre Chieftain: 1 Bane/.test(html), "| the pane's sentence is colored:", /class="fr-bn">1 Bane/.test(html));
const up = V.saveUpdate(fr, { save: { on: true } }, "effect");
console.log("one save writes:", Object.keys(up).join(", "));
console.log("the built hover text keeps {origin} for the applied copy:", up["system.autoHover"]);

console.log("--- v0.0.324 (Lucas on v0.0.323): Defense and Resist / Weak as formulas; no origin switch; the formula names at hand");
const dF = D("value", { val: "@origin.pow" }), rF = D("value", { stat: "resist", rwSub: "Fi", rwVal: "@target.body + 1" });
console.log(say(dF), "|", say(rF));
console.log("a number stays a number:", R.normRule(D("value", { stat: "resist", rwVal: "3" })).rwVal);
const html2 = V.fxTabHtml({ host: "effect", name: "X", rules: [dF], ends: {} });
console.log("no origin switch:", !html2.includes("@originFromUser"), "| the names list beside the formula:", html2.includes("fr-fi") && V.FORMULA_TIP.includes("Power Modifier") && !/<name>/.test(V.FORMULA_TIP), "| no light preview:", !V.fxTabHtml({ host: "effect", rules: [D("sense", { light: { on: true } })] }).includes("fr-lightpv"));
