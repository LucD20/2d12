// Run with: node tools/tests/run.mjs t733
// v0.1.3 (Effects review, "a homebrewer sees the issues"): the issues of an Ends, of "if it's applied again", of a Zone and its rows, of what a
// Reaction holds, and of a rule stored with a wrong value were read by the tests only. The sheet shows each under the line it is about, in the look a
// rule's issues have: "Off" (it doesn't work), "Not as written" (it is read as something else), "Warning" (nothing answers to it yet).
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.CONFIG.statusEffects = K.statusEffects();
const mod = m => import(new URL(`../../module/${m}.mjs`, import.meta.url).href);
const S = await mod("fxsheet"), X = await mod("fxreaction"), R = await mod("fxrules");
let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 900)}` : ""}`); };
/** The lines of a listing and its issues, in the order they are on the sheet. */
const seen = html => [...html.matchAll(/<div class="fl-ln([^"]*)"[^>]*>([\s\S]*?)<\/div>|<p class="fl-issue([^"]*)">([\s\S]*?)<\/p>|<h3>([^<]*)<\/h3>|<summary>([\s\S]*?)<\/summary>/g)]
  .map(m => (m[4] !== undefined ? `   ${m[3].trim() ? `(${m[3].trim()}) ` : ""}${m[4]}` : m[5] ?? m[6] ?? m[2]).replace(/<\/?b>/g, "*").replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+(?=\S)/g, (w, i) => (i ? " " : w)));
const count = html => (html.match(/class="fl-issue/g) ?? []).length;
const tab = o => S.fxTabHtml({ host: "effect", name: "HB Snare", rules: [], ends: {}, ifAppliedAgain: {}, ...o });

console.log("--- 1. Ends and \"If it's applied again\"");
const ends = { duration: { until: "rounds", rounds: 2 }, save: { attribute: "bod", dc: 13 }, theyRoll: { when: ["action:trait:spell", "action:tier"] }, untilRest: true, theyUseAction: { when: ["self:condition:chillz"] } };
const a = tab({ ends, ifAppliedAgain: { stacking: "add" } });
for (const x of seen(a).filter(x => !/^Rules/.test(x))) console.log(x);
check("each once, under its ending's line", count(a) === 5, count(a));
check("none: no line of it", count(tab({ ends: { duration: { until: "rounds", rounds: 2 }, theyRoll: { when: ["action:trait:spell"] } } })) === 0);

console.log("--- 2. a Zone and its rows");
const zone = { area: "setHere", shape: "circle", size: "@origin.pwo", inside: [{ row: "difficultTerrain", affects: "enemies" }, { row: "heals", affects: "allies", amount: "1d4 + x", when: ["cause:trait:spell"] }, { row: "dificultTerrain", affects: "enemies" }] };
const z = tab({ where: "onMap", zone });
for (const x of seen(z)) console.log(x);
check("each once", count(z) === 4, count(z));
check("a Zone left behind on an Effect that is on a creature says nothing", count(tab({ zone })) === 0);

console.log("--- 3. a rule stored with a wrong value: the listing shows what is read, its issue what was written");
const rules = [{ id: "a", ruleType: "stats", stat: "sped", amount: 1, countsAs: "bonus" }, { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [] }];
const r1 = tab({ rules, raw: rules, sel: "a" });
for (const x of seen(r1).filter(x => /^ {3}/.test(x))) console.log(x);
check("the wrong value is said, on the open rule", count(r1) === 1 && /Not as written/.test(r1));
check("an empty when is none: the other rule, open, says nothing", count(tab({ rules, raw: rules, sel: R.normRules(rules)[1].id })) === 0);

console.log("--- 4. a Reaction: what it holds, too");
const rx = X.reactionHtml({ reaction: true, reactionKind: "interrupt", trigger: { moment: "damage", when: ["target:is:self"] }, heldDamage: "halved", heldEffects: "gone", heldAction: { t3: "stops" } });
for (const x of seen(rx).filter(x => /^ {3}/.test(x))) console.log(x);
check("three", count(rx) === 3, count(rx));
const auto = X.reactionHtml({ reactionKind: "interrupt", trigger: { moment: "damage", when: ["target:is:self"] } });
for (const x of seen(auto).filter(x => /^ {3}/.test(x))) console.log(x);
check("a Feature that goes off by itself can't be an Interrupt: said", count(auto) === 1);
check("a good Reaction and an Action with none: nothing", count(X.reactionHtml({ reaction: true, reactionKind: "interrupt", trigger: { moment: "damage", when: ["target:is:self"] } })) === 0 && count(X.reactionHtml({})) === 0);
check("no hover text and no color of its own", ![a, z, r1, rx].some(h => /<p class="fl-issue[^>]*(title|data-tooltip|style)=/.test(h)));
console.log(fails ? `${fails} FAILED` : "all ok");
process.exit(fails ? 1 : 0);
