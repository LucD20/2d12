// foundry/to-test.md, n928-faint-labels (v0.0.928): "Faint labels in Modern".
// Setup: Look on Modern, the sheet of Aveline (level 1) open and her token selected in a fight against an Orc Warrior. Do every step in Light, then again in Dark.
// 1. Do: Look at the HUD's Surge badge and the Vigor and Resolve bars.   Expect: Surge and the words on both bars are easy to read.
// 2. Do: Hover an Action's line in the HUD.   Expect: The Distance and [V/R] on that line are easy to read.
// 3. Do: Move the sheet's title bar over a bright part of the map.
//    Expect: The window's title and the sheet's Level line are easy to read, and the title bar is still see-through. Nothing moved.
// How: every sentence is about reading and place, so nothing here is checked by code: a script in Foundry measures the contrasts. This file only makes sure
// that what the script measures is drawn, by the names (selectors) it uses, in the real HUD and sheet; if one is missing it throws (CRASH).
import { note, needsEyes, done } from "./_kit.mjs";
import { fight } from "./_b-table.mjs";
import { world, words } from "./_x-a.mjs";
const W = await world(), { K } = W;
const av = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior"); K.place(av, 0, 0); K.place(orc, 1, 0);
await fight(K, [av, orc]);
const hud = await W.hud(av), sheet = await W.open(av);
const drawn = (what, ok, seen) => { if (!ok) throw new Error(`the script has nothing to measure: ${what}. Seen: ${JSON.stringify(seen)}`); note(`drawn: ${what}`); };
drawn("Surge on the HUD's badge (.h3-surge .k)", words(hud.querySelector(".h3-surge .k")) === "Surge", words(hud).slice(0, 200));
drawn("Vigor and Resolve on their bars (.hb-bar .hb-bw)", /^Vigor33\/33,Resolve17\/17$/.test(hud.querySelectorAll(".hb-bar .hb-bw").map(words).join()), hud.querySelectorAll(".hb-bar .hb-bw").map(words));
const smite = hud.querySelector(`.hb-ln[data-item-id="${K.own(av, "Smite", "action")?.id}"]`);
drawn("the distance and [V/R] on Smite's line (.hb-ln .h3-dist, .h3-pool)", words(smite?.querySelector(".h3-dist")) === "[V/R]1 sq." && words(smite.querySelector(".h3-pool")) === "[V/R]", smite?.outerHTML.slice(0, 300));
drawn("the sheet's Level line (in .window-content)", /^Level 1 · Stage 0 · Human Paladin/.test(words(sheet.element.querySelector(".window-content"))), words(sheet.element).slice(0, 120));
needsEyes("the contrast of each of them, in Light and in Dark; the see-through title bar; nothing moved");
done();
