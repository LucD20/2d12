// Run with: node tools/tests/run.mjs (or node tools/tests/t585.mjs; build the packs first)
// v0.0.867 (Lucas, 2026-12-19: "Build it directly"): what an Action applied is a word beside its target on its card (Judge: "Ash Acolyte ✓ Judged";
// chatcards.mjs footHtml, actions.mjs appliedOnCard), and E8 of foundry/party1-auto-plan.md: @Extend[witch|rounds:1|loe:yes] (Hold the Hex),
// an Effect's time extended, the extension lost with the Line of Effect (extend.mjs).
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const CC = await import(ROOTURL + "module/chatcards.mjs");
const MK = await import(ROOTURL + "module/mark.mjs");
const EX = await import(ROOTURL + "module/extend.mjs");
const IN = await import(ROOTURL + "module/inline.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

console.log("--- 1. The applied word on the card");
const base = { v: 1, kind: "noroll", name: "Judge", cost: "0 AP", tline: { targets: "An enemy you can see", names: ["Ash Acolyte"] } };
const one = CC.footHtml({ ...base, tline: { ...base.tline, applied: { "Ash Acolyte": "Judged" } } });
check("one target: its name, then the word", /<b class="cc-tname">Ash Acolyte<\/b><span class="cc-fapp">[^<]*<i [^>]*><\/i> Judged<\/span>/.test(one), one);
check("nothing applied: the name alone", !/cc-fapp/.test(CC.footHtml(base)));
const two = CC.footHtml({ ...base, tline: { ...base.tline, names: ["A", "B"], applied: { A: "Judged", B: "Judged" } } });
check("several: their count", /2 targets<\/b><span class="cc-fapp">[\s\S]*2 Judged/.test(two), two);
check("the words of a mark", MK.markedWord("judge") === "Judged" && MK.markedWord("bound") === "Bound Ally" && MK.markedWord("") === "Marked");
const act = src("module/actions.mjs"), inl = src("module/inline.mjs");
check("the mark goes on the card, not a line after it", /appliedOnCard\(cmsg, t\.name, markedWord\(it\.markKind\)/.test(act) && !/postFollow\(cmsg, "fa-crosshairs", `<b>\$\{esc\((markTok|tok)\.name\)\}<\/b> \$\{markWords/.test(act));
check("the @Mark button too", /appliedOnCard\(ctx\.message, tok\.name, markedWord/.test(inl));
check("appliedOnCard draws the card again from its model", /export async function appliedOnCard[\s\S]{0,700}CC\.replaceCard\(msg\.content, old, m\)/.test(act));

console.log("--- 2. @Extend");
const cfg = IN.parseInline("Extend", "witch|rounds:1|loe:yes");
check("parsed: the trait, the rounds, the Line of Effect", cfg.trait === "witch" && cfg.rounds === 1 && cfg.loe === true, cfg);
check("rounds default 1, no Line of Effect", IN.parseInline("Extend", "witch").rounds === 1 && !IN.parseInline("Extend", "witch").loe);
const W = "Actor.tirza";
const fl = { duration: { until: "rounds", rounds: 1 }, remaining: 1, cause: { originUuid: W, traits: ["witch", "spell"] } };
check("hers, from a [Witch] Action, in rounds: extendable", EX.extendable(fl, W, "witch"));
check("another creature's: not", !EX.extendable(fl, "Actor.other", "witch"));
check("not a [Witch] Action's: not", !EX.extendable({ ...fl, cause: { originUuid: W, traits: ["spell"] } }, W, "witch"));
check("until the end of a turn or the encounter: not", !EX.extendable({ ...fl, duration: { until: "endOfTurn" } }, W, "witch") && !EX.extendable({ ...fl, duration: { until: "endOfEncounter" } }, W, "witch"));
const u1 = EX.extendUpdate(fl, 1, W, true);
check("extended: 2 rounds left, the extension kept apart", u1["flags.twod12.remaining"] === 2 && u1["flags.twod12.extension"].rounds === 1 && u1["flags.twod12.extension"].loe === true, u1);
const fl2 = { ...fl, remaining: 2, extension: u1["flags.twod12.extension"] };
const u2 = EX.extendUpdate(fl2, 1, W, false);
check("extended again: the extensions add up and keep the Line of Effect ending", u2["flags.twod12.remaining"] === 3 && u2["flags.twod12.extension"].rounds === 2 && u2["flags.twod12.extension"].loe === true, u2);
const d1 = EX.dropExtension(fl2);
check("Line of Effect lost before the first count: back to its own 1 round", !d1.end && d1.update["flags.twod12.remaining"] === 1 && d1.update["flags.twod12.extension"].rounds === 0, d1);
check("once: extended counts, and still does when the extension was lost; a new one doesn't", EX.wasExtended(fl2) && EX.wasExtended({ extension: d1.update["flags.twod12.extension"] }) && !EX.wasExtended(fl));
check("lost once only the extra round is left: it ends", EX.dropExtension({ ...fl2, remaining: 1 }).end === true);
const ex = src("module/extend.mjs");
check("a player's click: the GM writes it", /registerSocketHandler\("extendEffect", doExtend, \{ gmOnly: true \}\)/.test(ex) && /emitSocket\("extendEffect"/.test(ex));
check("checked after moves, walls and turns", /Hooks\.on\("moveToken"/.test(ex) && /"createWall", "updateWall", "deleteWall"/.test(ex) && /Hooks\.on\("updateCombat"/.test(ex));
check("no card name in the module", !/Hold the Hex/.test(ex.replace(/^\/\/.*$/gm, "")));

const E = (name, actionName) => ({ name, flags: { twod12: { cause: { actionName } } } });
const g = EX.byAction([E("Hindered", "Stonebind Grit"), E("Riled 1", "Hexing Stare"), E("Steadiness", "Stonebind Grit"), E("X", ""), E("Y", "")]);
check("v0.0.936: grouped by the Action that gave them; one with no Action alone", JSON.stringify(g.map(x => [x.name, x.list.map(e => e.name)])) === JSON.stringify([["Stonebind Grit", ["Hindered", "Steadiness"]], ["Hexing Stare", ["Riled 1"]], ["X", ["X"]], ["Y", ["Y"]]]), g);
check("the whole group is extended", /for \(const fx of group\.list\)/.test(ex));

console.log("--- 3. Hold the Hex");
const hh = JSON.parse(fs.readFileSync(new URL("packs/_source/actions/hold-the-hex.action.json", ROOTURL), "utf8"));
check("its Effect is the button", /^@Extend\[witch\|rounds:1\|loe:yes\|once:yes\|onuse\]\{Extend\} every effect that \[Witch\] Action gave the target for a number of rounds by 1 round\. Each application can be extended only once\. If you lose Line of Effect/.test(hh.system.versions[0].effects), hh.system.versions[0].effects);
check("gold", hh.system.automation === "gold");

console.log(fails ? `${fails} failed` : "all ok");
if (fails) process.exitCode = 1;
