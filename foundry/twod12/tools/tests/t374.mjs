// Playtest 23 Batch 4 (Token HUD Redesign):
// 1. Surge moved from .h3-stats to clickable .h3-surge badge in .h3-top (Bronze/Gold) + .h3-surgepop editor & change log
// 2. Fireblood / class resources moved from .h3-stats to minimal single-line Verdigris Teal row in Situational tab (clickable feature link + count)
// 3. Compact core stats row (.h3-meta: Spd, Rch, Size, Stdy) rendered in .h3-id
// 4. pushSurgeLog tracks deltas and caps history at 12 entries
import fs from "node:fs";
import { tokenBarHtml, surgePopHtml } from "../../module/hudview.mjs";
import { pushSurgeLog } from "../../module/escalation.mjs";

let log = pushSurgeLog([], { from: 0, to: 1, why: "Encounter start", round: 1 });
log = pushSurgeLog(log, { from: 1, to: 2, why: "Round 2 start", round: 2 });
log = pushSurgeLog(log, { from: 2, to: 1, why: "Manual edit", round: 2 });
console.log("1. pushSurgeLog:", log.length, log.map(e => `${e.rd}:${e.why}:${e.d}>${e.val}`).join(" | "));

const html = tokenBarHtml({
  h3: true, npc: false, name: "Kaela", sub: "Human Fire Sorcerer · Lv 1", img: "", guard: 0,
  surge: { value: 1, log },
  meta: { speed: 5, speedChg: false, reach: 1, sizeNum: 3, sizeShort: "M", sizeName: "Medium", steadiness: 0, steadinessChg: false },
  bars: [{ name: "Vigor", cls: "v", left: 27, max: 27 }, { name: "Resolve", cls: "r", left: 14, max: 14 }],
  defs: [
    { key: "ad", word: "AD", value: 12 }, { key: "wd", word: "WD", value: 13 },
    { word: "Body", label: "BO", value: "0", hud: "attr", data: { key: "body" } }
  ],
  tabs: [{ k: "act", label: "Actions", count: 4 }], tab: "act", cols: [],
  right: { resources: [{ name: "Fireblood", value: 2, max: 3, itemUuid: "Actor.k.Item.fb" }], view: "sit" }
});
const statsBlock = html.match(/<div class="h3-stats">[\s\S]*?<\/div><div class="h3-meta">/)?.[0] ?? "";
console.log("2. Surge in .h3-top, not .h3-stats:", html.includes('class="h3-surge" data-hud="surgepop"') && !statsBlock.includes("Surge") && !statsBlock.includes("Fireblood"));
console.log("3. Core stats row (.h3-meta):", html.includes('<span class="k">Spd</span><b>5</b>') && html.includes('<span class="k">Rch</span><b>1</b>') && html.includes('<span class="k">Size</span><b>M</b>') && html.includes('<span class="k">Stdy</span><b>0</b>'));
console.log("4. Situational resource row:", html.includes('class="h3-si res-row"') && html.includes('data-hud="openitem" data-uuid="Actor.k.Item.fb">Fireblood</button>') && html.includes('<span class="h3-res-val">2<small>/3</small></span>'));

const pop = surgePopHtml({ value: 1, log, canEdit: true });
console.log("5. surgePopHtml:", pop.includes('data-surge-act="dec"') && pop.includes('data-surge-act="inc"') && pop.includes("Manual edit") && pop.includes("Encounter start"));

const tokens = fs.readFileSync(new URL("../../styles/tokens.css", import.meta.url), "utf8");
const hudCss = fs.readFileSync(new URL("../../styles/hud.css", import.meta.url), "utf8");
console.log("6. Verdigris Teal tokens & CSS:", tokens.includes("--ui-class-res-border:") && hudCss.includes("var(--ui-class-res-border)") && hudCss.includes(".h3-surge"));
