// Run with: node tools/tests/run.mjs (or node tools/tests/t561.mjs)
// v0.0.834 (the movement reorganization, step 9; foundry/move-audit.md T6): the kind of a move is one option, twod12Move ("forced", "own",
// "undo", "lean"), read through moveops.mjs. The four old flags are gone. A Charge and a straight-line Advance move as "own": the creature's
// movement, so the Reaction windows count it (Lucas, 2026-12-17: "Yes"). Ctrl+Z and Move back take Foundry's movement back with one function.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url), src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const O = await import(new URL("module/moveops.mjs", ROOTURL)), S = await import(new URL("module/movestate.mjs", ROOTURL));

console.log("--- moveKind: every shape Foundry hands the options in");
for (const k of O.MOVE_KINDS) console.log(`${k}:`, O.moveKind({ twod12Move: k }), O.moveKind({ options: { twod12Move: k } }), O.moveKind({ operation: { twod12Move: k } }), "| not the creature's own movement:", O.notOwnMove({ twod12Move: k }));
console.log("a creature's own drag:", JSON.stringify(O.moveKind({})), JSON.stringify(O.moveKind(undefined)), JSON.stringify(O.moveKind({ animate: true }, null)), "| not its own:", O.notOwnMove({}));
console.log("the first one found:", O.moveKind({}, { twod12Move: "undo" }), "| moveOpts:", JSON.stringify(O.moveOpts("own", { animate: true })));

console.log("--- who reads it, kind by kind (what each reader does)");
const kinds = ["", ...O.MOVE_KINDS];
const table = {
  "the drag's pipeline charges it": k => k === "",
  "the Reaction windows count it (moment.mjs)": k => k === "" || k === "own",
  "it ends Hide (hide.mjs, unless a Sneak's piece)": k => !O.notOwnMove({ twod12Move: k }),
  "Lean's nudge (lean.mjs, unthreatened.mjs skip it)": k => k === "lean",
  "a Trail and the areas read it as taken back": k => k === "undo"
};
for (const [what, f] of Object.entries(table)) console.log(`${what}:`, kinds.map(k => `${k || "drag"} ${f(k) ? "yes" : "no"}`).join(", "));

console.log("--- revertRecorded: Foundry's recorded movement taken back (Ctrl+Z and Move back)");
const calls = [];
const doc = (hist, fn) => ({ movementHistory: hist, revertRecordedMovement: fn });
const ok = async id => { calls.push(id ?? "(none)"); return true; };
console.log("more history than before, its id:", await O.revertRecorded(doc([1, 2, 3], ok), "m2", 2), calls.splice(0).join());
console.log("no id, the movement started the history:", await O.revertRecorded(doc([1, 2], ok), "", 0), calls.splice(0).join());
console.log("no id, history before it (not tried: Foundry would take back the whole turn):", await O.revertRecorded(doc([1, 2, 3], ok), "", 2), calls.length);
console.log("nothing recorded since:", await O.revertRecorded(doc([1, 2], ok), "m2", 2), calls.length, "| no such method:", await O.revertRecorded({ movementHistory: [1] }, "m1", 0));
const warned = []; console.warn = (...a) => warned.push(String(a[0]));
console.log("it throws:", await O.revertRecorded(doc([1], async () => { throw new Error("x"); }), "m1", 0), "| warned:", warned.join());

console.log("--- one snapshot of the movement before a move (moveBefore)");
console.log(JSON.stringify(S.moveBefore({ getFlag: (s, k) => ({ freeMove: 2, evadeMove: "1", ap: 3 }[k]) })), "| no combatant:", JSON.stringify(S.moveBefore(null)));

console.log("--- wired");
const all = fs.readdirSync(new URL("module/", ROOTURL)).filter(f => f.endsWith(".mjs"));
const old = all.filter(f => f !== "moveops.mjs" && /twod12(Forced|Willing|Undo|Lean)\b/.test(src(`module/${f}`)));
console.log("no module still writes or reads the four old flags:", old.length === 0 ? "none" : old.join(", "));
const mv = (src("module/move.mjs") + src("module/forcedmove.mjs")) + src("module/chargepick.mjs"), mo = src("module/moment.mjs"), hd = src("module/hide.mjs");
console.log("a Charge and a line Advance move as the creature's own:", (mv.match(/await moveThrough\(doc, points, "own"(?:, \{ charge: true \})?\);/g) ?? []).length, "| Forced Movement is the default:", mv.includes('async function moveThrough(doc, points, kind = "forced", {'));
console.log("only Forced Movement is forced for the Reaction windows:", mo.includes('forced: kind === "forced",'), "| a move taken back opens none:", mo.includes('if (kind === "lean" || kind === "undo" || movement?.method === "undo") return;'));
console.log("Hide holds through Forced Movement and a move taken back:", hd.includes("!notOwnMove(opts)) {"));
console.log("Move back and Ctrl+Z share the snapshot and the revert:", mo.includes("const flags = c ? moveBefore(c) : null;") && mv.includes("...moveBefore(c), ap: getAP(c),"), mo.includes("await revertRecorded(doc, b.movementId, b.histLen)") && mv.includes("await revertRecorded(doc, moveId, entry.histLen)"));
