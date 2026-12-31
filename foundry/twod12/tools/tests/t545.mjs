// Run with: node tools/tests/run.mjs (or node tools/tests/t545.mjs)
// v0.0.779: In-Foundry Auto-Checklist Runner & Staging Engine (module/checkauto.mjs + module/checklist.mjs).
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href;
const ROOT = fileURLToPath(ROOTURL);
const read = f => fs.readFileSync(ROOT + f, "utf8");

const A = await import(ROOTURL + "module/checkauto.mjs");
const C = await import(ROOTURL + "module/checklist.mjs");

// 1. Pure actor extraction from Do: text
assert.deepEqual(
  A.extractActors("On **Durgan (level 1)** with **Shield of Faith**, fight an **Orc Warrior** and **Durgan (level 1)**."),
  ["Durgan (level 1)", "Orc Warrior"],
  "extractActors pulls unique known compendium actors in order and skips non-creatures"
);
assert.deepEqual(
  A.extractActors("When Sylwen (level 1) hits the Grave Wisp"),
  ["Sylwen (level 1)", "Grave Wisp"],
  "extractActors falls back to plain actor mentions when none are bolded"
);
assert.deepEqual(
  A.extractActors("No creatures named here"),
  [],
  "extractActors returns empty array when no known actors appear"
);

// 2. Assertion collector
const okA = A.makeAssertions();
okA.check("sheet opens", true);
okA.equal("AD value", 15, 15);
assert.equal(okA.allPassed(), true);
assert.equal(okA.summary(), "Auto: 2/2 checks passed");

const badA = A.makeAssertions();
badA.check("a", true);
badA.check("b", false, "missing");
badA.equal("c", 3, 4);
assert.equal(badA.allPassed(), false);
assert.ok(badA.summary().includes("Auto failed (2/3): b (missing); c (got 3, expected 4)"));

// 3. Capabilities & autoPlan against the live checklist.json
const list = JSON.parse(read("checklist.json"));
// v0.0.810: when every automated test has passed (none left on the list), a sample one with a recipe (armor-almain) is added to "Now"
// (the whole list may be empty too, since the live runs of 2026-12-30: then the sample gets a run of its own)
if (!list.groups.length) list.groups.push({ name: "Run 1: sample", items: [] });
if (!A.autoPlan(list, {}).autoIds.length) { const g = list.groups.find(x => x.name === "Now") ?? list.groups[0];
  g.items.unshift({ id: "armor-almain", v: "v0.0.809", rev: 2, title: "Almain Rivet cancels the flank's Boon", do: "**Durgan (level 1)** wears the Almain Rivet.", expect: "Sample." }); }
const plan0 = A.autoPlan(list, {});
assert.ok(plan0.autoIds.length >= 1, `expected an automated recipe on the list, got ${plan0.autoIds.length}`);
assert.equal(plan0.openAutoIds.length, plan0.autoIds.length, "all auto recipes start open with empty results");
// 2026-12-28 (the test reset): Lucas's list is short on purpose, so the smart staging is counted on the texts that tested-by-code.md keeps
const staged0 = A.autoPlan(C.parseChecklist(read("../tested-by-code.md")), {}).stageIds.length;
assert.ok(staged0 >= 25, `expected >= 25 stageable tests via recipes + smart staging, got ${staged0}`);

const firstAuto = C.flatItems(list).find(it => it.id === plan0.autoIds[0]);
const plan1 = A.autoPlan(list, { [firstAuto.id]: { r: "pass", rev: firstAuto.rev, ver: firstAuto.v.slice(1) } });
assert.equal(plan1.openAutoIds.length, plan0.openAutoIds.length - 1, "marking an auto test passed removes it from openAutoIds");

// v0.0.836: smite-light passed (Lucas's checklist on v0.0.835) and left the list; its item as it stood stands in
const playItem = C.flatItems(list).find(it => it.id === "smite-light") ?? { id: "smite-light", v: "v0.0.814", rev: 2, title: "Smite's light and its chat line",
  do: "When **Aveline (level 1)** uses the 3 AP Smite.", expect: "The chat card's Effect line reads \"Afterglow: Sheds Bright light in a 2 Emanation and Dim light 2 squares further. Is Vulnerable 1. Lasts 1 round.\"; the target gains the light, and it goes out when the Effect ends." };
const playCap = A.capabilitiesFor(playItem);
assert.equal(playCap.canAuto, true, "smite-light runs on its own (v0.0.812: its card line and the light read from the world)");
assert.equal(playCap.canStage, true, "playtest item with named PC is automatically stageable");
assert.deepEqual(playCap.actors, ["Aveline (level 1)", "Orc Warrior"], "smite-light infers Orc Warrior enemy target for Aveline");

// 3b. Smart stage plan: enemy/ally/copy inference, spacing, actor/target roles
const planEnemy = A.extractStagePlan("When an enemy within 2 squares of **Durgan (level 1)** moves.");
assert.deepEqual(planEnemy.spawns.map(s => s.name), ["Durgan (level 1)", "Orc Warrior"]);
assert.equal(planEnemy.distance, 2);
assert.equal(planEnemy.actorKey, "Orc Warrior");
assert.equal(planEnemy.targetKey, "Durgan (level 1)");

const planAlly = A.extractStagePlan("When the **Orc Warrior** strikes an ally of **Aveline (level 1)**.");
assert.deepEqual(planAlly.spawns.map(s => s.name), ["Orc Warrior", "Aveline (level 1)", "Durgan (level 1)"]);

const planGob = A.extractStagePlan("When a goblin ally of the **Goblin Sneak** goes Down.");
assert.equal(planGob.spawns.filter(s => s.name === "Goblin Sneak").length, 2, "goblin ally spawns a second Goblin Sneak");

const planAdj = A.extractStagePlan("When a PC ends its turn adjacent to the **Ogre Chieftain**.");
assert.equal(planAdj.distance, 1);
assert.ok(planAdj.spawns.some(s => s.name === "Aveline (level 1)"), "a PC infers Aveline");

// 3c. Dynamic Action matching (zero hardcoded card names)
const fakeActor = {
  items: [
    { type: "action", name: "Shield Wall", system: { reaction: true } },
    { type: "action", name: "Smite", system: { reaction: false } },
    { type: "action", name: "Basic Attack", system: { reaction: false } }
  ]
};
const matched = A.matchActionInDo(fakeActor, "When **Aveline (level 1)** uses the 3 AP Smite.");
assert.equal(matched?.item?.name, "Smite");
assert.equal(matched?.ap, 3);
assert.equal(A.matchActionInDo(fakeActor, "No action mentioned here"), null);

// 4. Checklist bar HTML with auto/stage/stageact/clean/busy states (and zero hover tooltips)
const barIdle = C.stripHtml({ list, res: {}, cursor: firstAuto.id, folded: false, version: "0.0.782", staged: 2 });
assert.ok(barIdle.includes('data-tc="run"'), "bar shows Run auto for auto-verifiable test");
assert.ok(barIdle.includes('data-tc="stage"'), "bar shows Stage for stageable test");
assert.ok(barIdle.includes('data-tc="stageact"'), "bar shows Stage & Use for stageable test");
assert.ok(barIdle.includes('data-tc="runall"'), "bar shows Run all (N) when open auto tests exist");
assert.ok(barIdle.includes('data-tc="clean"'), "bar shows Clean when staged > 0");
assert.ok(!/data-tooltip|title=/.test(barIdle), "bar HTML has no hover tooltips");

const barBusy = C.stripHtml({ list, res: {}, cursor: firstAuto.id, folded: false, version: "0.0.782", busy: "Running 1/10…" });
assert.ok(barBusy.includes("Running 1/10…"), "bar renders busy progress line");
assert.ok(barBusy.includes('data-tc="run" disabled'), "bar disables Run auto while busy");

// 5. List window model with Auto-test section and row badges/buttons (and zero hover tooltips)
const lm = C.listModel(list, {}, "0.0.782", firstAuto.id, { staged: 3 });
const autoSec = lm.sections.find(s => s.title === "Auto-test");
assert.ok(autoSec, "List window includes Auto-test section when automated tests exist");
assert.ok(autoSec.html.includes('data-row="__auto" data-k="runopen"'), "Auto-test section has Run open auto button");
assert.ok(autoSec.html.includes('data-row="__auto" data-k="runall"'), "Auto-test section has Re-run all button");
assert.ok(autoSec.html.includes('data-row="__auto" data-k="clean"'), "Auto-test section has Clean staged button");
const nowSec = lm.sections.find(s => s.html.includes(`data-row="${firstAuto.id}"`));   // v0.0.806: the auto tests are in "To automate", not "Now"
assert.ok(nowSec.html.includes('class="tc-badge auto">Auto<'), "Now rows show Auto badge");
assert.ok(nowSec.html.includes(`data-row="${firstAuto.id}" data-k="run"`), "Auto row has Run button");
assert.ok(nowSec.html.includes(`data-row="${firstAuto.id}" data-k="stage"`), "Stageable row has Stage button");
assert.ok(nowSec.html.includes(`data-row="${firstAuto.id}" data-k="stageact"`), "Stageable row has Use button");
assert.ok(!/data-tooltip|title=/.test(lm.sections.map(s => s.html).join("")), "List window has no hover tooltips");

// 6. Wiring checks
assert.ok(read("module/twod12.mjs").includes("autoChecklist:"), "twod12.mjs exposes game.twod12.autoChecklist");
const chromeCss = read("styles/chrome.css");
assert.ok(chromeCss.includes(".twod12-tests .tc-autorow") && chromeCss.includes(".application.pickwin .tc-badge.auto"), "chrome.css styles auto-checklist controls");

// 4. v0.0.795 (Lucas: "Make the automation of the current checklist, the ones you dont need my input"): the recipes of module/checkrecipes.mjs
// each name a test on the checklist and run it (none only stages: their Expect is read whole from the world)
const NEW = ["armor-new-world", "armor-buff-coat", "armor-field-harness", "armor-maximilian", "p2-armor-on-off", "p2-category-change", "stack-bulky-penalty",
  "stack-support-limit", "stack-cap-4", "stack-two-hindered", "stack-daunted-source", "audit-guard-renew", "rules-climb", "merge-party1-open",
  // v0.0.799 (Lucas: "Run P1b and the halving tests from the checklist. Automate whichever test you thing its possible to automate")
  "p1b-window", "p1b-card", "p1b-shared", "p1b-remove", "p1b-doomed", "p1b-unchanged", "ch1-half-pools", "ch1-half-subtype", "ch1-item-bb",
  // v0.0.807 (Lucas: "Write the recipes"; archive/foundry-plans/checklist-triage.md, AUTOMATE: the easy ones, the roll windows read by checkrecipes.mjs openRoll)
  "armor-almain", "armor-foot-combat", "rules-climb-athletics", "rules-climb-favored", "p1-shake-off", "p1-renamed-grab", "p1-slug", "audit-token-number",
  "armor-gothic", "armor-hauberk-corslet", "armor-coat-of-plates", "armor-gambeson", "armor-reivers-jack", "rules-fists-basic", "rules-harrying", "ai-hints-gone",
  "card-line-any", "stack-own-durations", "stack-resist-timers", "stack-prone-twice", "audit-renew", "audit-speed-order", "armor-lancer", "names-prone-words",
  "living-stone-ground",
  // v0.0.812 (Lucas: "Can any more checks from the checklist be automated?", then "Write the recipes"): module/checkrecipes2.mjs; a test whose
  // Expect is only partly read from the world has its auto part as "<id>-auto"
  "cinder-mantle", "unburnt", "burning-ground", "fix-living-stone-gate", "p2-surge", "ch1-save-two-attr", "stack-two-auras-auto", "audit-faint-disc-auto",
  "smite-light", "fx6-vtabs-ink", "armor-arming-doublet", "ai-enclog-auto", "armor-milanese", "armor-cuir-bouilli-auto", "n802-npc-basic-auto",
  "n802-leftover-auto", "rx7b-judge-auto", "rx7b-shield-wall-auto", "rx7c-push", "rx7b-rebuke-auto", "rx7b-rooted-auto", "rx7b-unbound", "rx7b-shriek-auto",
  "rx7b-backhand",
  // v0.0.861 (Lucas: "Check which things from the checklist can be auto-ran", then "yes"): module/checkrecipes3.mjs, the data and the Techniques
  "n861-techniques-auto", "n861-card-data-auto", "n861-npc-gear-auto", "n861-npc-armor-auto"];
const ids = new Set(C.flatItems(list).map(it => it.id));
for (const id of NEW) {
  assert.equal(typeof A.recipeFor(id)?.run, "function", `${id} has an auto run`);
  if (ids.has(id)) assert.ok(plan0.autoIds.includes(id), `${id} is in Run open auto`);   // a passed test leaves the list; its recipe stays
}
// v0.0.796 (Lucas's report of v0.0.795: four tests passed on a check of part of their Expect): the older recipes only stage
// v0.0.807: ai-hints-gone runs too now (its gone strings scanned on the opened sheets), and still stages
for (const id of ["batch-1-editors-and-dmgwin", "batch-3-ergonomics-and-css", "batch-a-ui-stability", "rx7d-editor", "rx7d-code", "rx7b-load", "rx7b-guard", "last-gasp", "log-map"]) {
  assert.equal(A.recipeFor(id)?.run, undefined, `${id} only stages (its Expect needs Lucas's eyes or a play)`);
  assert.equal(typeof A.recipeFor(id)?.stage, "function", `${id} still stages`);
}
assert.equal(typeof A.recipeFor("ai-hints-gone")?.stage, "function", "ai-hints-gone still stages");
assert.ok(read("module/checkrecipes.mjs").includes("autoTest: true"), "the hand-made Effect items are tagged, so Clean removes them");
// v0.0.812: the second file uses the first one's helpers (one copy), tags its Regions, and the runner checks nothing it made is left on the map
assert.ok(read("module/checkrecipes2.mjs").includes("recipeHelpers(h)") && read("module/checkrecipes.mjs").includes("export function recipeHelpers("), "checkrecipes2.mjs uses the shared helpers");
assert.ok(read("module/checkrecipes3.mjs").includes("recipeHelpers(h)"), "checkrecipes3.mjs uses the shared helpers");
assert.ok(read("module/checkrecipes2.mjs").includes("autoTest: true, zone"), "its Zones are tagged");
assert.ok(read("module/checkauto.mjs").includes("Nothing it made is left on the map"), "the runner checks the Regions, templates and drawings a test made are gone");

// 7. v0.0.897: Party 1 + Ash Cult smart staging, bespoke checkstage.mjs recipes, and inline compendium links
assert.deepEqual(
  A.extractActors("Have **Ragde (level 1)** cast Fault Line on **Ash Acolyte** and **Ash Templar**."),
  ["Ragde (level 1)", "Ash Acolyte", "Ash Templar"],
  "extractActors recognizes Party 1 and Ash Cult actors"
);
assert.deepEqual(
  A.extractActors("On **Tobin**'s card with two **Orc Warriors**"),
  ["Tobin (level 1)", "Orc Warrior"],
  "extractActors resolves short PC names and plural NPC names"
);
const ashPlan = A.extractStagePlan("In combat, have an **Ash Priest** use Censer Smoke on **Thaugrim (level 1)** and **Tirza (level 1)**.");
assert.equal(ashPlan.actorKey, "Ash Priest", "Ash Cult NPC leading Do: is selected as actorKey");
for (const id of ["n857-hammer-then-beak", "n858-wounding-shot", "n858-boss-punch", "n831-cuir-terrain", "n873-brutish-grip", "n868-oa-reach", "stack-two-auras", "chain-save", "chain-begin"]) {
  assert.equal(typeof A.recipeFor(id)?.stage, "function", `${id} has a bespoke staging recipe in checkstage.mjs`);
}
const linkIdx = C.buildLinkIndex([
  { name: "Nadziak", uuid: "Compendium.twod12.weapons.Item.nad1", type: "Item" },
  { name: "Aveline (level 1)", uuid: "Compendium.twod12.pcs.Actor.ave1", type: "Actor" },
  { name: "Orc Warrior", uuid: "Compendium.twod12.npcs.Actor.orc1", type: "Actor" }
]);
const linkedHtml = C.testText("Drop **Nadziak** on **Aveline** against **Orc Warriors** and **Unknown**.", linkIdx);
assert.ok(linkedHtml.includes('data-uuid="Compendium.twod12.weapons.Item.nad1"') && linkedHtml.includes('draggable="true"'), "testText turns compendium weapons into draggable links");
assert.ok(linkedHtml.includes('data-uuid="Compendium.twod12.pcs.Actor.ave1"'), "testText resolves short PC aliases to Actor compendium links");
assert.ok(linkedHtml.includes('data-uuid="Compendium.twod12.npcs.Actor.orc1"'), "testText resolves plural NPC names to Actor compendium links");
assert.ok(linkedHtml.includes("<b>Unknown</b>"), "testText keeps unknown bold words as plain <b>");
assert.ok(!/data-tooltip|title=/.test(linkedHtml), "compendium links have zero hover tooltips");
assert.ok(chromeCss.includes("a.tc-clink"), "chrome.css styles inline compendium links");

console.log("t545 PASS");
