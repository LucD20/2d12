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

const old = R.normRule({ kind: "modact", mode: "basicLine", targetBasic: "basicWeaponAttack", state: "strainedBefore", extraD: 1 });
console.log("an old State read into the gate:", old.gate.targetState, "| no state field:", !("state" in old), "| lineState:", R.lineState(old));
ok(old.gate.targetState === "strainedBefore" && !("state" in old), "model");
const now = R.normRule({ kind: "modact", mode: "basicLine", lineText: "You can Slide the target 1.", gate: { targetState: "strained" } });
console.log("sentences:", R.plainText(R.sentence(old, { originName: "Sylwen" })), "|", R.plainText(R.sentence(now, { originName: "Aveline" })));
console.log("gate summary:", R.gateSummary(old.gate), "|", R.gateSummary(now.gate));
const boon = R.normRule({ kind: "value", gate: { targetState: "strainedBefore" } });
console.log("ruleActive, another rule, target not Strained / Strained:", R.ruleActive(boon, { targetStrained: false }), R.ruleActive(boon, { targetStrained: true }));
console.log("ruleActive, a Basic Action line's query (the state is its card line):", R.ruleActive(old, { targetAsLine: true }), "| without it:", R.ruleActive(old, {}));
ok(!R.ruleActive(boon, {}) && R.ruleActive(boon, { targetStrained: true }) && R.ruleActive(old, { targetAsLine: true }), "ruleActive");

const pane = V.fxTabHtml({ host: "feature", name: "Steady Draw", rules: [old], sel: old.id });
console.log("editor: State row gone:", !/data-f="state"/.test(pane) && !pane.includes(">State<"), "| Card line row:", /Card line/.test(pane), "| Target state offers before the roll:", pane.includes("Strained before the roll"));
ok(!/data-f="state"/.test(pane) && pane.includes("Strained before the roll"), "editor");

console.log("query passes targetAsLine:", /rulesOfKind\(actor, "modact", \{ targetAsLine: true \}\)/.test(src("module/hooks.mjs")), "| rulequery ctx:", /targetAsLine: !!opts\.targetAsLine/.test(src("module/rulequery.mjs")));
const readers = ["module/actions.mjs", "module/cardmodel.mjs"].map(f => `${f}: ${/rule\??\.state\b|\br\.state\b/.test(src(f)) ? "reads .state" : "lineState"}`);
console.log("readers:", readers.join(" | "));
const cards = ["archer", "paladin"].flatMap(c => JSON.parse(fs.readFileSync(ROOT + `../../book/cards/stage0/${c}.json`, "utf8")).cards).flatMap(c => c.foundry?.rules ?? []).filter(r => r.mode === "basicLine");
console.log("content:", JSON.stringify(cards.map(r => [r.gate?.targetState, "state" in r])));
ok(cards.length === 2 && cards.every(r => r.gate?.targetState && !("state" in r)), "content");
