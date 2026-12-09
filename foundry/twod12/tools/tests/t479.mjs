// v0.0.724: Weapon/Armor/Shield Pass Audit & Canonical Effects + Option A Stat Breakdown Popover
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { defenseBonus, steadinessOf } from "../../module/defense.mjs";
import { statBreakdowns, statBreakdownPopHtml } from "../../module/statbreak.mjs";
import { isFaded } from "../../module/usage.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");

export default async function run() {
  // 1. Canonical Raised Shield & Boss Punch (Boon) Compendium Effect items exist (no inline hardcoded ActiveEffect in actions.mjs)
  const fxDir = path.join(ROOT, "packs/_source/effects");
  const raisedFx = JSON.parse(fs.readFileSync(path.join(fxDir, "raised-shield.effect.json"), "utf8"));
  assert.equal(raisedFx.system.valued, true, "Raised Shield Effect is valued");
  assert.equal(raisedFx.system.rules[0].byValue, true, "Raised Shield rule scales byValue");
  const bpFx = JSON.parse(fs.readFileSync(path.join(fxDir, "boss-punch-boon.effect.json"), "utf8"));
  assert.equal(bpFx.system.valued, true, "Boss Punch (Boon) Effect is valued");
  const actionsSrc = fs.readFileSync(path.join(ROOT, "module/actions.mjs"), "utf8");
  assert.ok(!actionsSrc.includes("Raised Shield (+"), "actions.mjs no longer hardcodes an inline Raised Shield ActiveEffect");

  // 2. defenseBonus honors r.byValue (e.g. Raised Shield 2 -> +2 AD)
  const mockActor = {
    type: "character",
    system: { armorDC: 14, wardDC: 12, speed: 4, moveSpeed: 3, steadiness: 1, bloodied: false, exhausted: 0 },
    items: new Map(),
    itemTypes: { feature: [], armor: [], weapon: [] },
    effects: [{
      id: "rs1", name: "Raised Shield 2", disabled: false, statuses: new Set(),
      flags: { twod12: { value: 2, rules: raisedFx.system.rules } },
      getFlag: (s, k) => (s === "twod12" ? ({ value: 2, rules: raisedFx.system.rules })[k] : undefined)
    }]
  };
  const db = defenseBonus(mockActor, "armor", new Set());
  assert.equal(db.total, 2, "defenseBonus multiplies byValue (Raised Shield 2 => +2 AD)");

  // 3. Gap Thrust Tier 3 rolls extra 1[D], Drop & Absorb has @Condition[prone|self], Slip Aside has @Move[evade|distance:1], Boss Punch uses Boss Punch (Boon)
  const gt = JSON.parse(fs.readFileSync(path.join(ROOT, "packs/_source/actions/gap-thrust.action.json"), "utf8"));
  assert.ok(gt.system.versions[0].t3.some(i => i.useD && i.dCount === 1), "Gap Thrust Tier 3 has 1[D] damage instance");
  const da = JSON.parse(fs.readFileSync(path.join(ROOT, "packs/_source/actions/drop-absorb.action.json"), "utf8"));
  assert.ok(da.system.versions[0].effects.includes("@Condition[prone|self]"), "Drop & Absorb has clickable @Condition[prone|self]");
  const sa = JSON.parse(fs.readFileSync(path.join(ROOT, "packs/_source/actions/slip-aside.action.json"), "utf8"));
  assert.ok(sa.system.versions[0].effects.includes("@Move[evade|distance:1]"), "Slip Aside has clickable @Move[evade|distance:1]");
  const bp = JSON.parse(fs.readFileSync(path.join(ROOT, "packs/_source/actions/boss-punch.action.json"), "utf8"));
  assert.ok(bp.system.versions[0].x1.includes("@Effect[Compendium.twod12.effects.Item."), "Boss Punch T1 applies canonical Effect");
  assert.ok(bp.system.versions[0].x3.includes("value:2"), "Boss Punch T3 applies value:2");

  // 4. Armor Reaction moments (strikeTier12, meleeStrikeHit) exist in moment.mjs
  const momentSrc = fs.readFileSync(path.join(ROOT, "module/moment.mjs"), "utf8");
  assert.ok(momentSrc.includes("strikeTier12:") && momentSrc.includes("meleeStrikeHit:"), "moment.mjs defines strikeTier12 and meleeStrikeHit");

  // 5. Unworn armor reaction is faded in usage.mjs & armor deletion cleans up armorId in twod12.mjs
  const arm = { id: "arm1", name: "Gothic Harness", type: "armor", system: { worn: false } };
  mockActor.items.set("arm1", arm);
  const armRx = { id: "rx1", name: "Steel Rebound", type: "action", system: { traits: new Set() }, getFlag: (s, k) => (s === "twod12" && k === "armorId" ? "arm1" : undefined) };
  assert.equal(isFaded(mockActor, armRx).faded, true, "unworn armor reaction is faded in usage.mjs");
  arm.system.worn = true;
  assert.equal(isFaded(mockActor, armRx).faded, false, "worn armor reaction is available");
  const twod12Src = fs.readFileSync(path.join(ROOT, "module/twod12.mjs"), "utf8");
  assert.ok(twod12Src.includes('item.type === "armor" ? "armorId"'), "twod12.mjs deletes armorId actions when armor is deleted");

  // 6. Option A statBreakdowns & popover HTML
  const sb = statBreakdowns(mockActor);
  assert.equal(sb.ad.total, 16, "statBreakdowns AD includes Raised Shield 2 (14 + 2 = 16)");
  assert.equal(sb.ad.cls, "up", "AD above base gets muted green 'up' class");
  assert.equal(sb.speed.cls, "dn", "Speed below base (3 < 4) gets muted red 'dn' class");
  const pop = statBreakdownPopHtml(sb.ad);
  assert.ok(pop.includes("Armor Defense") && pop.includes("Raised Shield 2") && pop.includes("+2") && pop.includes("16"), "popover renders breakdown rows and total");
  assert.equal(steadinessOf(mockActor).total, 1, "steadinessOf works cleanly");
}
