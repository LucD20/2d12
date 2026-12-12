// Run with: node tools/tests/run.mjs (or node tools/tests/t398.mjs)
// v0.0.614 (Lucas, on fx-stage0-rules: two "state" settings on one rule; "Yes, move State to the gate"): the Basic Action line's own State is gone;
// which card line it writes into is the gate's Target state, which gains "Bloodied / Strained before the roll". Through every layer: the model
// (an old `state` read into the gate), the sentences, ruleActive (tested on other rules, a card line on a Basic Action line's query), the query
// (hooks.mjs basicLineRules), the readers (cardmodel / actions read lineState), the editor (no State row; the Target state options), the content.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const R = await import(ROOTURL + "module/fxrules.mjs");
const V = await import(ROOTURL + "module/fxsheet.mjs");
const ok = (c, m) => { if (!c) throw new Error(m); };

// v0.0.750 (the Effect redesign, stage 5): the card line is the rule's own `cardLine` (no gate); the Target state is a `target:` term of `when`.
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const H = await import(ROOTURL + "module/hooks.mjs");
const old = R.normRule({ ruleType: "changesAction", what: "basicActionLine", cardLine: "strainedBefore", extraDice: 1, extraDiceTier: 3, when: ["action:name:basic-attack"] });
console.log("the card line is the rule's own:", old.cardLine, "| no gate, no state field:", !("gate" in old) && !("state" in old), "| lineState:", H.lineState(old));
ok(old.cardLine === "strainedBefore" && !("state" in old) && !("gate" in old), "model");
const now = R.normRule({ ruleType: "changesAction", what: "basicActionLine", cardLine: "strained", line: "You can Slide the target 1.", when: ["action:name:basic-attack"] });
console.log("sentences:", R.plainText(R.sentence(old, { originName: "Sylwen" })), "|", R.plainText(R.sentence(now, { originName: "Aveline" })));
const boon = R.normRule({ ruleType: "stats", stat: "defense", defense: "every", amount: 1, countsAs: "bonus", when: ["target:strained"] });
const FA = await import(ROOTURL + "module/facts.mjs");
const vs = strained => RQ.testRule(boon, new FA.FactSet("R1", { target: { strained } }, { fills: ["target"] }));
console.log("a target term, target not Strained / Strained:", vs(false).answer, vs(true).answer);

const pane = V.fxTabHtml({ host: "feature", name: "Steady Draw", rules: [old], sel: old.id, line: "p:cardLine" });
console.log("editor: State row gone:", !/data-f="state"/.test(pane) && !pane.includes(">State<"), "| Card line row:", /data-fr-in="cardLine"/.test(pane), "| it offers before the roll:", pane.includes("Strained before the roll"));
ok(!/data-f="state"/.test(pane) && pane.includes("Strained before the roll"), "editor");

console.log("query: Basic Action lines are the rules whose `when` holds for the Basic Action:", /r\.what === "basicActionLine" && ruleHolds\(r, f, e/.test(src("module/hooks.mjs")));
const readers = ["module/actions.mjs", "module/cardmodel.mjs"].map(f => `${f}: ${/rule\??\.state\b|\br\.state\b/.test(src(f)) ? "reads .state" : "lineState"}`);
console.log("readers:", readers.join(" | "));
const cards = ["archer", "paladin"].flatMap(c => JSON.parse(fs.readFileSync(ROOT + `../../book/cards/stage0/${c}.json`, "utf8")).cards).flatMap(c => c.foundry?.rules ?? []).filter(r => r.what === "basicActionLine");
console.log("content:", JSON.stringify(cards.map(r => [r.cardLine, "gate" in r])));
ok(cards.length === 2 && cards.every(r => r.cardLine && !("gate" in r)), "content");
