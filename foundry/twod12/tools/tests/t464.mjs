// Run with: node tools/tests/run.mjs (or node tools/tests/t464.mjs)
// v0.0.709 (Lucas, playtest 28, on Tumble's "costs 1 square": "Correct"): during a Tumble an enemy's space counts as a normal square, so a
// Bloodied enemy's space adds nothing; an ally's, a Down creature's and a non-Tumble move keep their Difficult Terrain.
const ROOTURL = new URL("../../", import.meta.url).href;
const R = await import(ROOTURL + "module/roundrules.mjs");
const t = o => R.tumbleNormal(o);
console.log("Tumble through a Bloodied enemy: normal square?", t({ tumbling: true, unwilling: true, bloodied: true }));
console.log("Advance (no Tumble) through a Bloodied enemy: normal?", t({ tumbling: false, unwilling: true, bloodied: true }));
console.log("Tumble through an ally: normal?", t({ tumbling: true, unwilling: false, bloodied: true }));
console.log("Tumble through an Unconscious enemy: normal?", t({ tumbling: true, unwilling: true, bloodied: true, down: true }));
console.log("Tumble through an enemy not Bloodied (blocks otherwise, passes as a normal square): handled by passing, tumbleNormal:", t({ tumbling: true, unwilling: true, bloodied: false }));
