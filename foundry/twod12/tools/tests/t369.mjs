// Run with: node tools/tests/t369.mjs
// A3 + lightweight B3 lint (release-check.mjs): version parity, card lint, settings coverage, orphan fonts.
const ROOTURL = new URL("../../", import.meta.url).href;
const RC = await import(ROOTURL + "tools/release-check.mjs");

console.log("--- 1. Version parity on current repo");
const vp = RC.checkVersionParity();
console.log("version parity ok:", vp.ok, "| errors:", vp.errors.length);

console.log("--- 2. lintCards catches bad frequency, unknown trait, unclosed link, unknown @Condition");
const bad = RC.lintCards([
  { name: "Broken Card", _file: "test.json", frequency: "Sometimes", traits: ["strike", "madeup"], text: "See [[Missing bracket and @Condition[bogus]" }
], { knownTraits: new Set(["strike"]), knownConditions: new Set(["prone"]) });
console.log("bad card ok:", bad.ok, "| errors:", bad.errors.length, "| warnings:", bad.warnings.length);

const good = RC.lintCards([
  { name: "Clean Card", _file: "test.json", frequency: "At-will", traits: ["strike"], text: "Inflict @Condition[prone] (see [[Prone]])." }
], { knownTraits: new Set(["strike"]), knownConditions: new Set(["prone"]) });
console.log("good card ok:", good.ok, "| errors:", good.errors.length, "| warnings:", good.warnings.length);

console.log("--- 3. Settings UI coverage (100% of visible settings mapped)");
const sc = await RC.auditSettingsCoverage();
console.log("all visible settings mapped:", sc.ok, "| unmapped:", sc.unmapped);

console.log("--- 4. Orphan font audit detects retired lilita-one.woff2");
const of = RC.auditOrphanFonts();
console.log("lilita-one flagged as orphan:", of.orphans.includes("lilita-one.woff2"));
