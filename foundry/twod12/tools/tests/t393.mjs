// Run with: node tools/tests/run.mjs (or node tools/tests/t393.mjs)
// v0.0.613 (pack 613; playtest 24, I6): the taking-damage sound, set B "the cut with weight" (foundry/mockups/pt24/sound): five variants, never the same twice running.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.game = { settings: { get: () => undefined } };
const IX = await import(ROOTURL + "module/impactfx.mjs");
const len = v => Math.round(1000 * Math.max(v.body.dur, v.noise.dur, v.click.dur));
console.log("the set:", IX.HIT_SET.map(v => `${v.id} ${len(v)} ms`).join(", "), "| HIT_GAIN:", IX.HIT_GAIN);
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const memo = { last: -1 }, seq = Array.from({ length: 400 }, () => IX.pickVariant(5, memo, rnd));
console.log("400 picks: never the same twice running:", seq.every((x, i) => i === 0 || x !== seq[i - 1]), "| every variant heard:", [0, 1, 2, 3, 4].every(k => seq.includes(k)), "| in range:", seq.every(x => x >= 0 && x < 5));
console.log("a rnd that repeats still moves on:", (() => { const m = { last: -1 }; const a = IX.pickVariant(5, m, () => 0.1), b = IX.pickVariant(5, m, () => 0.1); return a !== b; })(), "| one variant:", IX.pickVariant(1, { last: 0 }, () => 0.5));
