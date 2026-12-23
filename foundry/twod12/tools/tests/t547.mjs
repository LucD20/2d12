// Run with: node tools/tests/run.mjs (or node tools/tests/t547.mjs; build the packs first)
// v0.0.792 (Lucas, 2026-12-16, "yes, build Climb as an Athletics roll plus foundry and the book's rule that with Speed 1 or more you can always
// spend your whole Advance to move 1 square"): (1) a card whose roll line names a skill Check (Climb: "Athletics Check") carries that skill; its
// roll adds the skill's points and is a Check of that skill (roll:skill:athletics, so Stiff's Bane reaches it). (2) book, Chapter 3: with Speed 1
// or more a whole Advance always moves 1 square, whatever that square costs (payMove; the drag's area shows the adjacent squares).
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");
const RS = await import(ROOTURL + "module/rollsource.mjs");
const MV = await import(ROOTURL + "module/move.mjs");
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");

console.log("--- 1. Climb is an Athletics Check");
const climb = BASIC_ACTIONS.climb;
check("the generated Climb carries skill athletics", climb?.skill === "athletics", climb);
check("only cards whose roll line names a skill carry one", Object.entries(BASIC_ACTIONS).filter(([, v]) => v.skill).map(([k]) => k).join() === "climb");
const it = { ...climb, traits: new Set(climb.traits) };
const pc = { attributes: { body: 2, instinct: 1 }, skills: { athletics: 3 } };
const s = RS.rollSource(pc, it, "body");
console.log("PC (Body 2, Athletics 3):", JSON.stringify(s));
check("Body 2 + Athletics 3 = +5, a Check", s.mod === 5 && s.check === true && s.skill === "athletics" && s.label === "Athletics Check (Body)");
const tr = RS.rollTraits(["move"], s, "Climb");
check("its roll is a Check of Athletics (roll:skill:athletics) and not an Attribute Action", tr.has("__skill:athletics") && tr.has("__check") && !tr.has("__attr"), [...tr]);
const npc = RS.rollSource({ attributes: { body: 1, instinct: 2 }, modSource: "role" }, it, "instinct");
check("a creature with no skill points rolls its Attribute (0 points)", npc.mod === 2 && npc.skill === "athletics", npc);
const plain = RS.rollSource(pc, { ...it, skill: "" }, "body");
check("an Action with no skill is unchanged (an Attribute roll)", plain.mod === 2 && !plain.skill && !plain.check, plain);
const stiff = JSON.stringify(TWOD12).includes("roll:skill:athletics");
check("Stiff answers roll:skill:athletics (config)", stiff);

console.log("--- 2. a whole Advance always moves 1 square (payMove)");
const P = o => { const r = MV.payMove(o); return `spent ${r.spent} free ${r.free} left ${r.left}${r.floor ? " floor" : ""}`; };
const rows = [
  ["Speed 1, a fresh Advance, a climb step that costs 2", { need: 2, free: 0, left: 0, walk: 1, oneSquare: true }],
  ["Speed 1, the same step, not 1 square apart (2 AP)", { need: 2, free: 0, left: 0, walk: 1, oneSquare: false }],
  ["Speed 2, a step that costs 4 (climbing through Difficult Terrain)", { need: 4, free: 0, left: 0, walk: 2, oneSquare: true }],
  ["Speed 2, 1 square left, a step that costs 4", { need: 4, free: 0, left: 1, walk: 2, oneSquare: true }],
  ["Speed 3, a step that costs 2 (no floor needed)", { need: 2, free: 0, left: 0, walk: 3, oneSquare: true }],
  ["Speed 1, an Advance already granted (free 1), a step that costs 2", { need: 2, free: 1, left: 0, walk: 1, oneSquare: true }],
  ["Speed 2, free 1 (less than a whole Advance), a step that costs 2", { need: 2, free: 1, left: 0, walk: 2, oneSquare: true }],
  ["Speed 1, evading, a step that costs 2", { need: 2, free: 0, left: 0, walk: 1, oneSquare: true, evading: true }],
  ["Speed 0, a step", { need: 1, free: 0, left: 0, walk: 0, oneSquare: true }],
];
for (const [l, o] of rows) console.log(`${l}: ${P(o)}`);
check("Speed 1 pays 1 AP for the 2-cost step", MV.payMove(rows[0][1]).spent === 1 && MV.payMove(rows[0][1]).floor);
check("a longer path pays as before", MV.payMove(rows[1][1]).spent === 2);
check("a granted whole Advance pays the step and ends", (r => r.spent === 0 && r.free === 0 && r.floor)(MV.payMove(rows[5][1])));
check("fewer free squares than a whole Advance: no floor", !MV.payMove(rows[6][1]).floor);
check("an Evade never takes the floor", !MV.payMove(rows[7][1]).floor);
check("Speed 0 never moves", MV.payMove(rows[8][1]).spent === 0 && MV.payMove(rows[8][1]).short);
check("one square apart: a king's step", MV.oneSquareApart({ i: 1, j: 1 }, { i: 2, j: 2 }) && !MV.oneSquareApart({ i: 1, j: 1 }, { i: 1, j: 3 }) && !MV.oneSquareApart({ i: 1, j: 1 }, { i: 1, j: 1 }));
const near = MV.oneStepSpaces([{ i: 5, j: 5 }], (a, b) => b.i === 4 && b.j === 5);
check("the adjacent squares, less a blocked one", near.length === 7 && !near.some(x => x.i === 4 && x.j === 5), near);
const wall = MV.oneStepSpaces([{ i: 5, j: 5 }], () => false, x => (x.i === 6 ? Infinity : 2));
check("a square it can't enter is left out", wall.length === 5, wall);

console.log("--- 3. wiring");
const mv = src("module/move.mjs");
check("chargeMovement pays with payMove", (mv.includes("const paid = spendState(moveState(c, PLAN_FLAGS), { cost, ...speeds,") && src("module/movepay.mjs").includes("const paid = payMove({ need, free: num(st.freeMove), left: num(st.moveLeft), walk, whole, later, oneSquare, evading: useEvade > 0 });")));
check("the drag's area and the banner's show the 1-square step", mv.includes("{ minOne: !!info.fresh }") && mv.includes("{ minOne: kind === \"walk\" }"));
check("the generator reads the skill from the roll line", src("tools/cardgen.mjs").includes("if (k) sys.skill = k;"));

console.log(fails ? `${fails} FAILED` : "all ok");
