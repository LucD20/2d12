// Run with: node tools/tests/run.mjs (or node tools/tests/t546.mjs; build the packs first)
// v0.0.791 (Lucas, 2026-12-16, "Yes", to building the Climb Feature and the movement modes' cost; book, Chapter 3, Movement Modes and Climbing):
// a `limits` rule's movementMode part ({ mode, is: native | clumsy }). Climbing, swimming and burrowing cost 2 squares a square (as Difficult
// Terrain) unless a native row says 1; a clumsy row makes any mode cost 2 (a hawk on land); native wins. The Climb Feature carries a native climb
// row and a Favored rule on the Climb Action. Its words, its editor line and field, the movement cost's reader and the Feature in the packs.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const FL = await import(ROOTURL + "module/fxlines.mjs");
const FS = await import(ROOTURL + "module/fxsheet.mjs");
const { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");
const CM = await import(ROOTURL + "module/cardmodel.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");

console.log("--- 1. the rule part (fxrules.mjs)");
const n = FR.normRule({ ruleType: "limits", movementMode: { mode: "teleport", is: "maybe" } });
check("an unknown mode or cost falls back to climb, native", n.movementMode.mode === "climb" && n.movementMode.is === "native", n.movementMode);
const clumsyWalk = FR.normRule({ ruleType: "limits", movementMode: { mode: "walk", is: "clumsy" } });
check("a clumsy row keeps its mode", clumsyWalk.movementMode.mode === "walk" && clumsyWalk.movementMode.is === "clumsy");
check("the modes: walk, fly, swim, climb, burrow; clumsy by default: swim, climb, burrow", FR.MOVE_MODES.join() === "walk,fly,swim,climb,burrow" && FR.CLUMSY_BY_DEFAULT.join() === "swim,climb,burrow");
const ctx = { host: "feature", originName: "Nari", aimName: "Goblin A" };
check("the words: native", FR.plainText(FR.sentence(n, ctx)) === "Climbing costs them 1 square a square.", FR.plainText(FR.sentence(n, ctx)));
check("the words: clumsy", FR.plainText(FR.sentence(clumsyWalk, ctx)) === "Walking costs them 2 squares a square (as Difficult Terrain).", FR.plainText(FR.sentence(clumsyWalk, ctx)));
check("the label", FR.ruleLabel(n) === "Native: Climb" && FR.ruleLabel(clumsyWalk) === "Clumsy: Walk", [FR.ruleLabel(n), FR.ruleLabel(clumsyWalk)]);
check("a movementMode row is not empty; a limits rule with nothing is", !FR.isEmptyRule(n) && FR.isEmptyRule({ ruleType: "limits" }));
check("no issues: the part is in the type's registry", FR.ruleIssues(n).length === 0, FR.ruleIssues(n));

console.log("--- 2. the Favored rule's words (one Action's name: \"is\")");
const fav = FR.normRule({ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { favored: true }, when: ["action:name:climb"] });
check("Their Climb is Favored.", FR.plainText(FR.sentence(fav, ctx)) === "Their Climb is Favored.", FR.plainText(FR.sentence(fav, ctx)));
const favAll = FR.normRule({ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { favored: true }, when: ["roll:save"] });
check("a plural head keeps \"are\"", / are /.test(FR.plainText(FR.sentence(favAll, ctx))), FR.plainText(FR.sentence(favAll, ctx)));

console.log("--- 3. the editor (fxlines.mjs, fxsheet.mjs)");
const line = (FL.TYPE_LINES.limits ?? []).find(l => l.key === "movementMode" || l.path === "movementMode" || l.id === "movementMode");
check("the limits listing has the movementMode line", !!line || src("module/fxlines.mjs").includes('L("movementMode", "limit"'));
check("its field writes movementMode.mode and movementMode.is", typeof FS.FIELDS.limits?.movementMode === "function" && src("module/fxsheet.mjs").includes('seg("movementMode.mode"') && src("module/fxsheet.mjs").includes('seg("movementMode.is"'));

console.log("--- 4. the movement cost (move.mjs)");
const mv = src("module/move.mjs"), pay = src("module/movepay.mjs");   // v0.0.828: clumsyIn is in movepay.mjs (move.mjs exports it again)
const body = pay.slice(pay.indexOf("export function clumsyIn"), pay.indexOf("export function hardStepCost"));
const clumsyIn = new Function("CLUMSY_BY_DEFAULT", `${body.replace("export function", "return function")}`)(FR.CLUMSY_BY_DEFAULT);
check("climbing with no rule: clumsy", clumsyIn("climb", []) === true);
check("walking with no rule: not clumsy; flying: not clumsy (the book's placeholder: as on the ground)", clumsyIn("walk", []) === false && clumsyIn("fly", []) === false);
check("climbing with the Climb Feature's native row: not clumsy", clumsyIn("climb", [{ mode: "climb", is: "native" }]) === false);
check("a native row for another mode changes nothing", clumsyIn("swim", [{ mode: "climb", is: "native" }]) === true);
check("a clumsy walk (a hawk on land)", clumsyIn("walk", [{ mode: "walk", is: "clumsy" }]) === true);
check("native wins over clumsy", clumsyIn("climb", [{ mode: "climb", is: "clumsy" }, { mode: "climb", is: "native" }]) === false);
check("both measures read it: the ruler's step (hardStep) and the movement area", (mv.match(/allTerrainDifficult\) \|\| clumsyMove\(/g) ?? []).length === 1 && mv.includes("const m = moverOf(tok.document, c ?? null)") && mv.includes("const m = moverOf(doc);"));

console.log("--- 5. the Climb Feature and the Climb Action");
const feat = JSON.parse(fs.readFileSync(new URL("packs/_source/features/climb.feature.json", ROOTURL), "utf8"));
check("the Feature is in the features pack with its two rules", feat.type === "feature" && feat.system.rules.length === 2, feat.system.rules);
check("a native climb row", feat.system.rules.some(r => r.ruleType === "limits" && r.movementMode?.mode === "climb" && r.movementMode?.is === "native"));
check("Climb's Check Favored", feat.system.rules.some(r => r.ruleType === "rolls" && r.boonsAndBanes?.favored && JSON.stringify(r.when) === '["action:name:climb"]'));
check("the Climb Action's roll line reads Athletics Check (rollLabel)", BASIC_ACTIONS.climb?.rollLabel === "Athletics Check" && CM.rollLine({ ...BASIC_ACTIONS.climb, traits: new Set(BASIC_ACTIONS.climb.traits) }, "DC 13")?.label === "Athletics Check");

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
