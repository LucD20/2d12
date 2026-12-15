// Run with: node tools/tests/run.mjs t535 (or node tools/tests/t535.mjs)
// Spell Card Option A (2026-12-15): Path and School live on the bar (ranks), not in traits;
// action:path / action:school / source:path / source:school / cause:path / cause:school match spells cleanly;
// every [Spell] implies [Handle] and [Incanted] unless Subtle / Subtle (H) / Subtle (I) removes them.
const ROOTURL = new URL("../../", import.meta.url).href;
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const CF = await import(ROOTURL + "module/config.mjs");
const FA = await import(ROOTURL + "module/facts.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const RS = await import(ROOTURL + "module/rollsource.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra)}` : ""}`); };

const me = { id: "kaela", uuid: "Actor.kaela", name: "Kaela", type: "character", effects: [], statuses: new Set(), system: { escalation: 1, powerMod: 2, attributes: {} }, flags: { twod12: {} }, getFlag(s, k) { return this.flags.twod12[k]; }, getActiveTokens: () => [] };

console.log("--- 1. parseSpellRanks and Path / School fact matching");
const parsed = CF.parseSpellRanks("Astral 1 • Thaumaturgy 1");
check("parseSpellRanks extracts path and school", parsed.paths.join(",") === "astral" && parsed.schools.join(",") === "thaumaturgy", parsed);
const src = RS.rollSource(me.system, { traits: new Set(["power", "spell"]), ranks: "Astral 1 • Thaumaturgy 1" });
const rt = RS.rollTraits(new Set(["power", "spell"]), src, "frays-of-sleep");
const rf = RQ.rollFacts(me, rt);
check("action:path and action:school hold for matching spell", FA.testTerm("action:path:astral", rf) === "holds" && FA.testTerm("action:school:thaumaturgy", rf) === "holds");
check("non-matching path/school fail", FA.testTerm("action:path:fire", rf) === "fails" && FA.testTerm("action:school:evocation", rf) === "fails");
const df = RQ.damageFacts(me, { originUuid: me.uuid, traits: [...rt], pools: ["M"], subtypes: ["Ps"] });
check("source:path and source:school hold on damage", FA.testTerm("source:path:astral", df) === "holds" && FA.testTerm("source:school:thaumaturgy", df) === "holds");
const cause = FA.causeOf({ ap: 2, traits: [...rt] });
check("causeOf extracts paths and schools", cause.paths.has("astral") && cause.schools.has("thaumaturgy"));

console.log("--- 2. implied [Handle] and [Incanted] on [Spell] + Subtle variants");
const uPlain = RQ.useFacts(me, new Set(["power", "spell"]));
const uSubtle = RQ.useFacts(me, new Set(["power", "spell", "subtle"]));
const uSubtleI = RQ.useFacts(me, new Set(["power", "spell", "subtlei"]));
const uSubtleH = RQ.useFacts(me, new Set(["power", "spell", "subtleh"]));
const uStrike = RQ.useFacts(me, new Set(["arms", "strike"]));
check("plain [Spell] implies Handle and Incanted", FA.testTerm("action:trait:handle", uPlain) === "holds" && FA.testTerm("action:trait:incanted", uPlain) === "holds");
check("[Spell, Subtle] removes both Handle and Incanted", FA.testTerm("action:trait:handle", uSubtle) === "fails" && FA.testTerm("action:trait:incanted", uSubtle) === "fails");
check("[Spell, Subtle (I)] removes Incanted only", FA.testTerm("action:trait:handle", uSubtleI) === "holds" && FA.testTerm("action:trait:incanted", uSubtleI) === "fails");
check("[Spell, Subtle (H)] removes Handle only", FA.testTerm("action:trait:handle", uSubtleH) === "fails" && FA.testTerm("action:trait:incanted", uSubtleH) === "holds");
check("non-spell [Strike] does not imply Handle or Incanted", FA.testTerm("action:trait:handle", uStrike) === "fails" && FA.testTerm("action:trait:incanted", uStrike) === "fails");

if (fails) { console.log(`${fails} failed`); process.exit(1); }
