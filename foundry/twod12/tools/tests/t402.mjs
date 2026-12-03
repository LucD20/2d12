// Run with: node tools/tests/run.mjs (or node tools/tests/t402.mjs)
// v0.0.619 (Lucas, 2026-12-03, on pt24-bg-back: "its wrong right", then "A"; the book, Chapter 3, "Once per turn-cycle, counted from the hit"):
// an [HT] area that affected a creature can't affect it again until the same turn of the next round (fxrules.mjs htMayHit).
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const { htMayHit } = await import(new URL("../../module/fxrules.mjs", import.meta.url).href);
const may = (at, round, turn) => htMayHit("entering", at, { round, turn, own: 1 });
console.log("--- his console: Kaela (turn 0) places Burning Ground on the Orc Warrior (its own turn 1) in round 4");
console.log("round 4 turn 2, walking back in after its own turn:", may([4, 0], 4, 2), "(was a hit)", "| in its own turn (4, 1):", may([4, 0], 4, 1), "| round 5, turn 0:", may([4, 0], 5, 0), "| round 5, turn 1:", may([4, 0], 5, 1));
console.log("--- a creature standing in it (hit at the end of its own turn, round 4 turn 1): its next turn's end (5, 1):", may([4, 1], 5, 1), "| before it (5, 0):", may([4, 1], 5, 0));
console.log("never hit:", may(null, 1, 0), "| a hit recorded after now (the round moved back) is stale:", may([6, 0], 5, 0), may([5, 2], 5, 1));
