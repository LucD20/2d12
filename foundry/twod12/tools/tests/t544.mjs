// Run with: node tools/tests/run.mjs (or node tools/tests/t544.mjs)
// v0.0.778 (Batch 3): Combat ergonomics, Canvas Overlays & Effects Tray, Narrow-Window & Legacy CSS cleanup.
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOTURL = new URL("../../", import.meta.url).href;
const ROOT = fileURLToPath(ROOTURL);
const read = f => fs.readFileSync(ROOT + f, "utf8");

const V = await import(ROOTURL + "module/hudview.mjs");

// 1. Target Glance: pingLink name, range band badge, live Cover
const tgHtml = V.targetGlanceHtml({
  name: "Goblin Archer",
  uuid: "Scene.s1.Token.t2",
  sub: "Grunt · Small",
  dist: "8 sq",
  band: { label: "Far · 1 Bane", warn: false },
  cover: "Medium",
  pills: [{ text: "Bloodied", cls: "vig" }],
  extra: "+1 more (1/2)"
});
assert.ok(tgHtml.includes('data-ping="Scene.s1.Token.t2"'), "Target Glance name uses pingLink");
assert.ok(tgHtml.includes('<span class="tg-dist">8 sq</span>'), "Target Glance renders distance");
assert.ok(tgHtml.includes('<span class="tg-band">Far · 1 Bane</span>'), "Target Glance renders range band");
assert.ok(tgHtml.includes("Cover: <b>Medium</b>"), "Target Glance renders live Cover");

const tgWarnHtml = V.targetGlanceHtml({
  name: "Ogre",
  uuid: "t3",
  dist: "18 sq",
  band: { label: "Out of range", warn: true },
  cover: ""
});
assert.ok(tgWarnHtml.includes('<span class="tg-band warn">Out of range</span>'), "Target Glance marks warn range bands");
assert.ok(!tgWarnHtml.includes("Cover:"), "Target Glance omits Cover when empty");

const hudSrc = read("module/hud.mjs");
assert.ok(hudSrc.includes("describeRangeBand(actor, n)"), "hud.mjs computes describeRangeBand for Target Glance");
assert.ok(hudSrc.includes("coverBetween(selfTok, tt)"), "hud.mjs computes coverBetween for Target Glance");

// 2. Party Strip statBreakdowns sync & modified classes
const pcHtml = V.partyCardHtml({
  key: "a:1",
  name: "Aldric",
  ad: 17,
  adCls: "up",
  wd: 11,
  wdCls: "dn",
  speed: 5,
  speedCls: "",
  rally: "2/3"
});
assert.ok(pcHtml.includes('<b class="is-up">17</b>'), "Party card applies is-up on boosted AD");
assert.ok(pcHtml.includes('<b class="is-dn">11</b>'), "Party card applies is-dn on penalized WD");
assert.ok(/async function partyCard[\s\S]*?statBreakdowns\(actor\)/.test(hudSrc), "partyCard uses statBreakdowns(actor)");

// 3. Combat Strip & Toolbox ergonomics
const carSrc = read("module/carousel.mjs");
assert.ok(carSrc.includes("shiftKey && tok") && carSrc.includes("tok.setTarget(!tok.isTargeted"), "Combat Strip supports Shift+click targeting");   // v0.0.941: in plateClick, shared with the Order tab
assert.ok(carSrc.includes("Cancel</button>") && carSrc.includes("Swap</button>"), "Active Swap button switches label to Cancel");
assert.ok(carSrc.includes('f.querySelector(".af-sep")') && carSrc.includes("sep.hidden = !showR"), "#twod12-apfloat hides dangling .af-sep when rapMax === 0");

const chromeCss = read("styles/chrome.css");
assert.ok(/#twod12-apfloat\s*\{[^}]*z-index:\s*85;/.test(chromeCss), "#twod12-apfloat z-index raised to 85");
assert.ok(!/\.t12-set-(?:bar|search|pill|sec)\s*\{[^}]*border-radius:\s*\d+px/.test(chromeCss), ".t12-set-* radii use --ui-radius-* tokens");
assert.ok(chromeCss.includes(".application.pickwin .tc-groups .cw-seg { flex-wrap: wrap; }"), ".tc-groups .cw-seg migrated to chrome.css");

const tbxSrc = read("module/toolbox.mjs");
assert.ok(tbxSrc.includes("ev.stopPropagation(); closeToolbox()"), "Toolbox Escape handler stops propagation");
assert.ok(tbxSrc.includes('window.addEventListener("resize", resizeHandler)'), "Toolbox repositions on window resize");
assert.ok(tbxSrc.includes("restoreFocus"), "Toolbox restores focus on close");

// 4. Canvas Overlays & Effects Tray
const rngSrc = read("module/rangeoverlay.mjs");
assert.ok(rngSrc.includes('import { UI_HEX } from "./config.mjs"'), "rangeoverlay.mjs uses UI_HEX");
assert.ok(!rngSrc.includes("0xe5a93c") && !rngSrc.includes("0x7cc4f2"), "rangeoverlay.mjs has no hardcoded hex palette literals");
assert.ok(rngSrc.includes("MK.PLATE_BG"), "rangeoverlay.mjs draws dark halo casing under perimeter lines");

const lightSrc = read("module/lightoverlay.mjs");
assert.ok(lightSrc.includes('import { UI_HEX } from "./config.mjs"'), "lightoverlay.mjs uses UI_HEX");
assert.ok(!lightSrc.includes("0xd8b02a") && !lightSrc.includes("0xc0392b"), "lightoverlay.mjs has no hardcoded hex palette literals");
assert.ok(/export function toggle[\s\S]*?!canvas\?\.grid\?\.isSquare/.test(lightSrc), "lightoverlay.mjs guards non-square grids in toggle()");

const fxSrc = read("module/effects.mjs");
assert.ok(fxSrc.includes('if (!ev.shiftKey) { ui.notifications?.info?.("Shift+right-click to remove this effect."); return; }'), "Effects Tray guards non-valued delete behind Shift+right-click");
assert.ok(fxSrc.includes("Click: open · Shift+right-click: remove"), "Effects Tray hover tip teaches Shift+right-click");

// 5. Narrow-Window @container layouts & Legacy CSS migration
const sheetCss = read("styles/actor-sheets.css");
assert.ok(/@container \(max-width: 560px\)[\s\S]*?\.skt \.sk-r[\s\S]*?\.skt \.sk-arts[\s\S]*?\.nbr \.nb-two[\s\S]*?\.nbr \.nb-band/.test(sheetCss), "actor-sheets.css has narrow @container rules for Skills, Arts, and Builder");

const dlgCss = read("styles/items-dialogs.css");
assert.ok(dlgCss.includes(".twod12-type .fr-tab { container-type: inline-size; }"), "Effect/Reaction editor sets container-type: inline-size");
assert.ok(/@container \(max-width: 560px\)[\s\S]*?\.fl-types \.fl-al[\s\S]*?\.fl-pr[\s\S]*?\.fl-lst\.tried \.fl-ln/.test(dlgCss), "items-dialogs.css has narrow @container rules for Effect/Reaction editor");

const hudCss = read("styles/hud.css");
assert.ok(hudCss.includes(".twod12-hudcard {") && hudCss.includes(".twod12-hudcard > .hc-x {"), ".twod12-hudcard migrated to hud.css");
const sysCss = read("styles/system.css");
assert.ok(!sysCss.includes(".twod12-hudcard"), ".twod12-hudcard removed from frozen system.css");
assert.ok(!sysCss.includes(".tc-groups .cw-seg"), ".tc-groups .cw-seg removed from frozen system.css");

console.log("t544 PASS");
