// v0.0.723: Playtest bugfix pass (8 bugs reported on v0.0.722):
//  1. Durgan AD = 14 (Gothic Harness Steadiness uses stat:"defense", which:"steadiness", plus legacy normRule fallback)
//  2. Armor-granted actions (flags.twod12.armorId) excluded from Build tab / slotless()
//  3. Sheet Basic Actions use 5 columns matching HUD
//  4. Raise Shield creates a canonical 1-round ActiveEffect granting +X AD
//  5. State-change callouts (Bloodied/Strained/Down) are silent and trigger audio has no heavy drumHit
//  6. Non-damage [Weapon] actions (Raise Shield) do not show weapon damage subtype toggles
//  7. __skill:stealth filter preserved in normRule/normFilter so Gothic Harness does NOT give a Bane on Demoralize
//  8. Encounter Builder meter needle maps piecewise-linearly to Easy/Normal/Hard/Deadly (25/45/55/85)
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { normRule, traitLabel } from "../../module/fxrules.mjs";
import { slotless } from "../../module/sheetmodel.mjs";
import { TWOD12 } from "../../module/config.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");

export default async function run() {
  globalThis.foundry ??= { applications: { api: { ApplicationV2: class {}, HandlebarsApplicationMixin: C => C }, sheets: { ActorSheetV2: class {} } }, utils: {} };
  globalThis.TWOD12 = TWOD12;
  const { encounterMeterPct } = await import("../../module/encounterbuilder.mjs");
  const { basicGroupsOf } = await import("../../module/actor-sheets.mjs");
  // 1. Gothic Harness Steadiness rule: canonical + legacy normalization (no +1 AD/WD leak)
  const gh = JSON.parse(fs.readFileSync(path.join(ROOT, "packs/_source/weapons/gothic-harness.armor.json"), "utf8"));
  const steadyRule = gh.system.rules.find(r => r.kind === "value" && r.which === "steadiness");
  assert.ok(steadyRule && steadyRule.stat === "defense", "Gothic Harness must use stat:'defense', which:'steadiness'");
  const normSteady = normRule({ ruleType: "stats", stat: "defense", defense: "every", amount: 1, countsAs: "bonus" });
  assert.equal(normSteady.stat, "defense", "legacy stat:'steadiness' normalizes to stat:'defense'");
  assert.equal(normSteady.which, "steadiness", "legacy stat:'steadiness' normalizes to which:'steadiness' (not 'all')");

  // 2. Armor-granted actions excluded from slotless() and Build tab
  const armorAction = { id: "a1", kind: "action", flags: { armorId: "arm1" } };
  assert.deepEqual(slotless([armorAction], {}, id => id === "arm1"), [], "armor-granted action is not slotless");
  const pcsheetSrc = fs.readFileSync(path.join(ROOT, "module/pcsheet.mjs"), "utf8");
  assert.ok(pcsheetSrc.includes("fl.armorId"), "pcsheet Build tab skips fl.armorId");

  // 3. Sheet Basic Actions use 5 columns matching HUD
  const fakeRows = TWOD12.hudBasicGroups.map(g => ({ name: g.names[0] }));
  assert.equal(basicGroupsOf(fakeRows).length, 5, "basicGroupsOf groups into 5 columns matching HUD");
  assert.ok(pcsheetSrc.includes("TWOD12.hudBasicGroups ?? TWOD12.basicGroups"), "pcsheet uses hudBasicGroups");
  const actorCss = fs.readFileSync(path.join(ROOT, "styles/actor-sheets.css"), "utf8");
  assert.ok(actorCss.includes("repeat(5, minmax(0, 1fr))"), "actor-sheets.css sets .ps2-bgrid to 5 columns");

  // 4. Raise Shield uses actor.createEmbeddedDocuments("ActiveEffect", ...) (no missing createEffects import)
  const actionsSrc = fs.readFileSync(path.join(ROOT, "module/actions.mjs"), "utf8");
  assert.ok(!actionsSrc.includes("createEffects"), "actions.mjs no longer calls non-existent createEffects");
  assert.ok(actionsSrc.includes('actor.createEmbeddedDocuments("ActiveEffect"') && actionsSrc.includes("raisedShield"), "Raise Shield creates ActiveEffect directly");

  // 5. State-change callouts are silent & trigger cue has no drumHit
  const statesSrc = fs.readFileSync(path.join(ROOT, "module/states.mjs"), "utf8");
  const trigSrc = fs.readFileSync(path.join(ROOT, "module/triggerfx.mjs"), "utf8");
  const audioSrc = fs.readFileSync(path.join(ROOT, "module/rollaudio.mjs"), "utf8");
  assert.ok(statesSrc.includes("silent: true"), "states.mjs silences Bloodied/Strained/Down callouts");
  assert.ok(trigSrc.includes("if (!payload.silent) playRollCue"), "triggerfx.mjs respects payload.silent");
  const trigBlock = audioSrc.slice(audioSrc.indexOf('cue === "trigger"'));
  assert.ok(!trigBlock.includes("drumHit"), "trigger audio cue no longer plays heavy drumHit");

  // 6. Roll dialog hides weapon damage subtype toggle on noTiers / non-damage actions
  const rollInputSrc = fs.readFileSync(path.join(ROOT, "module/rollinput.mjs"), "utf8");
  assert.ok(rollInputSrc.includes("!versions.every(v => v.noTiers)"), "rollinput.mjs gates weaponSubs against noTiers actions like Raise Shield");

  // 7. __skill:stealth preserved in normRule/normFilter (does not match Demoralize)
  const noisyRule = normRule({ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["roll:skill:stealth"] });
  assert.deepEqual(noisyRule.filter.any, ["__skill:stealth"], "__skill:stealth is preserved in normFilter");
  assert.equal(traitLabel("__skill:stealth"), "Stealth Checks", "traitLabel formats __skill:stealth cleanly");

  // 8. Encounter Builder meter needle maps Easy/Normal/Hard/Deadly cleanly to 0-25 / 25-50 / 50-75 / 75-100%
  assert.ok(encounterMeterPct(20) > 0 && encounterMeterPct(20) <= 25, "Easy (20) sits in Easy 0-25%");
  assert.ok(encounterMeterPct(38) > 25 && encounterMeterPct(38) <= 50, "Normal (38) sits in Normal 25-50%");
  assert.ok(encounterMeterPct(50) > 50 && encounterMeterPct(50) <= 75, "Hard (50) sits in Hard 50-75%");
  assert.ok(encounterMeterPct(60) > 75 && encounterMeterPct(60) <= 100, "Deadly (60) sits in Deadly 75-100%");
}
