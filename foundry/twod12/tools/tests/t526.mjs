// v0.0.776 (Batch 1 on pack-776): restored impactfx fixes, Effect/Reaction Editor contrast & Escape, Damage Window guards/layout, HUD Hotbar scrim/keyboard, PIXI perf & Target Glance NPC size
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import * as DD from "../../module/dmgdlg.mjs";
import { hotbarModel, hotbarHtml } from "../../module/hudhotbar.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

// 1. Damage Window empty-roll & invalid-hand-dice guards
const sampleInp = {
  name: "Strike",
  subs: [["sl", "Slash"], ["fi", "Fire"]],
  targets: [{ uuid: "t1", name: "Orc", tier: 2, crit: false, head: [{ pool: "B", sub: "sl", t: "1d8+2" }] }],
  parts: { t1: [{ id: "p1", kind: "fixed", pool: "B", sub: "sl", t: "1d8+2", name: "Strike" }] },
  notes: {},
  extras: []
};
const st0 = DD.newDmgState(sampleInp);
assert.equal(DD.canRollDmg(sampleInp, st0), true, "canRollDmg is true when base damage exists");
assert.ok(!DD.dmgHtml(sampleInp, st0).includes('data-act="roll" disabled'), "Roll button enabled when damage exists");

const emptyInp = { ...sampleInp, parts: { t1: [] } };
const stEmpty = DD.newDmgState(emptyInp);
assert.equal(DD.canRollDmg(emptyInp, stEmpty), false, "canRollDmg is false when no damage instances exist");
assert.ok(DD.dmgHtml(emptyInp, stEmpty).includes('data-act="roll" disabled'), "Roll button disabled when no damage to roll");

const stBad = DD.newDmgState(sampleInp);
DD.dmgClick(sampleInp, stBad, "addhand");
DD.dmgField(stBad, "dice", 0, "not-dice");
assert.equal(DD.hasBadHand(stBad), true, "hasBadHand detects invalid typed dice");
assert.equal(DD.canRollDmg(sampleInp, stBad), false, "canRollDmg blocks submit while hand dice are invalid");
assert.ok(DD.dmgHtml(sampleInp, stBad).includes('data-act="roll" disabled'), "Roll button disabled with invalid hand dice");
DD.dmgField(stBad, "dice", 0, "1d6");
assert.equal(DD.canRollDmg(sampleInp, stBad), true, "canRollDmg re-enables once hand dice are valid");

// 2. Effect & Reaction Editor CSS contrast & Escape/Try-it fixes
const idCss = read("styles/items-dialogs.css");
assert.ok(idCss.includes(":not(.fl-b):not(.fl-x):not(:disabled)"), "items-dialogs.css excludes .fl-b, .fl-x, :disabled from legacy !important override");
assert.ok(idCss.includes(".twod12.rolldlg.dmgwin .rd-l2in { max-height: none; overflow: visible; }"), "dmgwin unclips .rd-l2in");
assert.ok(idCss.includes(".twod12.rolldlg.dmgwin .rd-line.choice .rd-amt { color: var(--ui-mute); text-decoration: none; }"), "dmgwin unticked choice is not struck through");
assert.ok(idCss.includes(".twod12.rolldlg.dmgwin .rd-gsubh:hover { background: none; }"), "dmgwin non-clickable target header has no hover tint");

const fxJs = read("module/fxsheet.mjs");
assert.ok(fxJs.includes("st.try = null"), "fxsheet.mjs Escape closes Try it");
assert.ok(fxJs.includes('<option value="">${esc(ph)}</option>${list.map'), "fxsheet.mjs Try it selects remain clearable");
const rxJs = read("module/fxreaction.mjs");
assert.ok(rxJs.includes('ev.target.closest?.(".fl-code")'), "fxreaction.mjs handles Escape inside .fl-code");

// 3. HUD Hotbar keyboard accessibility, drag-over, and key scrim
const hbHtml = hotbarHtml(hotbarModel([{ slot: 1, macro: { id: "m1", name: "Smite", img: "icons/smite.webp" } }], 1));
assert.ok(hbHtml.includes('role="button" tabindex="0"'), "hotbarHtml slots are keyboard-focusable buttons");
assert.ok(read("module/hudhotbar.mjs").includes('li.classList.add("drag-over")'), "hudhotbar.mjs toggles drag-over feedback");
assert.ok(read("styles/hud.css").includes("li.slot.full .key"), "hud.css adds scrim behind full hotbar slot key digits");

// 4. PIXI perf & Target Glance NPC size
assert.ok(read("module/healthbar.mjs").includes("__twod12Key === key"), "healthbar.mjs caches state overlay key");
assert.ok(!read("module/rangeoverlay.mjs").includes('"canvasPan"'), "rangeoverlay.mjs no longer rebuilds on canvasPan");
assert.ok(read("module/hud.mjs").includes("SIZE_NAME[Number(ts.size)]"), "hud.mjs maps numeric NPC size through SIZE_NAME");

console.log("t526 ok");
