// foundry/to-test.md, n928-faint-labels (v0.0.928): "Faint labels in Modern".
// Setup: Look on Modern, the sheet of Aveline (level 1) open and her token selected in a fight against an Orc Warrior. Do every step in Light, then again in Dark.
// 1. Do: Look at the HUD's Surge badge and the Vigor and Resolve bars.   Expect: Surge and the words on both bars are easy to read.
// 2. Do: Hover an Action's line in the HUD.   Expect: The Distance and [V/R] on that line are easy to read.
// 3. Do: Move the sheet's title bar over a bright part of the map.
//    Expect: The window's title and the sheet's Level line are easy to read, and the title bar is still see-through. Nothing moved.
// How: a script in Foundry (foundry/live-tests, recipes-a.mjs) measures the contrasts; this file makes sure that what the script measures is drawn, by the
// names (selectors) it uses, in the real HUD and sheet; if one is missing it throws (CRASH). v0.1.25: one contrast is reckoned here from the style sheets:
// the HUD line's inks, hovered, over the darkest map (4.48 in the first live run).
import { check, note, needsEyes, done, src } from "./_kit.mjs";
import { fight } from "./_b-table.mjs";
import { world, words } from "./_x-a.mjs";
const W = await world(), { K } = W;
const av = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior"); K.place(av, 0, 0); K.place(orc, 1, 0);
await fight(K, [av, orc]);
const hud = await W.hud(av), sheet = await W.open(av);
const drawn = (what, ok, seen) => { if (!ok) throw new Error(`the script has nothing to measure: ${what}. Seen: ${JSON.stringify(seen)}`); note(`drawn: ${what}`); };
drawn("Surge on the HUD's badge (.h3-surge .k)", words(hud.querySelector(".h3-surge .k")) === "Surge", words(hud).slice(0, 200));
drawn("Vigor, Grit and Resolve on their bars (twod12-health)", /^Vigor 22 of 22, Grit 16 of 16, Resolve 12 of 12$/.test(hud.querySelector("twod12-health")?.getAttribute("aria-label") ?? ""), hud.querySelector("twod12-health")?.getAttribute("aria-label"));
const smite = hud.querySelector(`.hb-ln[data-item-id="${K.own(av, "Smite", "action")?.id}"]`);
drawn("the distance and [V/R] on Smite's line (.hb-ln .h3-dist, .h3-pool)", words(smite?.querySelector(".h3-dist")) === "[V/R]1 sq." && words(smite.querySelector(".h3-pool")) === "[V/R]", smite?.outerHTML.slice(0, 300));
drawn("the sheet's Level line (in .window-content)", /^Level 1 · Stage 0 · Human Paladin/.test(words(sheet.element.querySelector(".window-content"))), words(sheet.element).slice(0, 120));

// ---- the line's inks on the hovered line, the see-through panel over a black map and a gray one
const tok = src("styles/tokens.css"), css = src("styles/hud.css"), at = tok.indexOf("\n.theme-light {"), T = { dark: tok.slice(0, at), light: tok.slice(at) };
const num = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lum = c => { const [r, g, b] = c.map(v => v / 255).map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; }, lay = (top, a, under) => top.map((v, i) => v * a + under[i] * (1 - a));
const val = (t, k) => num(new RegExp(`  ${k}: (#[0-9a-f]{6});`).exec(T[t])[1]);
/** The color a rule of hud.css writes: var(--x), or color-mix(in srgb, var(--x) N%, var(--y)). */
const inkOf = (t, sel) => { const c = css.slice(css.indexOf(`${sel} {`)).match(/[{;]\s*color: ([^;]+);/)[1], m = /^color-mix\(in srgb, var\((--[\w-]+)\) (\d+)%, var\((--[\w-]+)\)\)$/.exec(c); return m ? lay(val(t, m[1]), m[2] / 100, val(t, m[3])) : val(t, /^var\((--[\w-]+)\)$/.exec(c)[1]); };
const alpha = Number(/\.h3-wrap \{[^}]*background: color-mix\(in srgb, var\(--ui-panel\) (\d+)%, transparent\)/.exec(css)[1]) / 100;
for (const [t, map] of [["light", [0, 0, 0]], ["light", [128, 128, 128]], ["dark", [0, 0, 0]], ["dark", [128, 128, 128]]]) {
  const h = /--ui-hover: rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/.exec(T[t]), under = lay(h.slice(1, 4).map(Number), Number(h[4]), lay(val(t, "--ui-panel"), alpha, map));
  const got = Object.fromEntries([".h3-dist", ".h3-dist.d-in", ".h3-dist.d-long", ".h3-dist.d-out", ".h3-pool.v", ".h3-pool.r"].map(s => [s, ratio(inkOf(t, `.twod12-hud ${s}`), under)]));
  check(`${t}, over a ${map[0] ? "gray" : "black"} map: the Distance (also against a target) and the pools read at 4.5 or more on the hovered line`, Object.values(got).every(r => r >= 4.5), got);
}
needsEyes("the contrast of each of them, in Light and in Dark; the see-through title bar; nothing moved");
done();
