// Run with: node tools/tests/run.mjs (or node tools/tests/t619.mjs)
// v0.0.927 (Lucas: "The AP chips should all be the same, sheet, chat, strip etc", "fix the token hud not showing the new icons"): one AP mark and one
// cost chip everywhere, in both looks; the Token HUD's status palette shows the painted condition icons.
import fs from "node:fs";
import { apLabel } from "../../module/config.mjs";
import { condPic } from "../../module/util.mjs";
globalThis.foundry ??= { applications: { api: { ApplicationV2: class {} } } };
const { costCls } = await import("../../module/pickwindow.mjs");
const url = p => new URL(`../../${p}`, import.meta.url), src = p => fs.readFileSync(url(p), "utf8"), bare = s => s.replace(/\/\*[\s\S]*?\*\//g, "");
let bad = 0; const say = (t, ok) => { if (!ok) bad++; console.log(`${t}: ${ok ? "yes" : "NO"}`); };
/** The bodies of every rule with a selector that ends with sel, the last first (a later rule wins). */
const rule = (css, sel) => [...bare(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(x => x[1].split(/,(?![^(]*\))/).some(s => s.trim().endsWith(sel) && !/frozen|dense|:not/.test(s))).map(x => x[2].replace(/\s+/g, " ").trim()).reverse().join("; ");
const val = (body, k) => body.match(new RegExp(`(?:^|; ?)${k}: ([^;]+)`))?.[1] ?? "";
const sheet = src("styles/actor-sheets.css"), hud = src("styles/hud.css"), chrome = src("styles/chrome.css"), paint = src("styles/look-classic.css");
const places = { sheet: s => rule(sheet, `.ps2-pips .pip${s}`), hud: s => rule(hud, `:is(.twod12-hud, .twod12-ctw) .hm-ap i${s === ".slowed" ? ".x" : s}`), strip: s => rule(chrome, `#twod12-carousel .tp-marks .hm-ap i${s === ".slowed" ? ".x" : s}`), dock: s => rule(chrome, `.twod12.tt .tt-pips i${s}`) };

console.log("--- 1. One AP mark");
const same = (s, k, of = Object.keys(places)) => { const v = of.map(p => (k === "border-color" ? val(places[p](s), k) || val(places[p](s), "border").split(" ").pop() : val(places[p](s), k))); return v[0] && new Set(v).size === 1; };
say("Modern, empty: one ground and edge", same("", "background") && same("", "border-color"));
say("Modern, there: one fill and edge", same(".on", "background") && same(".on", "border-color"));
say("Modern, taken by Slowed: one strike and edge", same(".slowed", "background", ["sheet", "hud", "strip"]) && same(".slowed", "border-color", ["sheet", "hud", "strip"]));
for (const art of ["socket", "gem-ap", "gem-gold", "gem-struck"]) { const m = [...bare(paint).matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(x => x[2].includes(`var(--art-${art})`)); say(`Classic's ${art}: one rule for the sheet, the HUD and the strip`, m.length === 1 && [".ps2-pips .pip", ".twod12-hud", "#twod12-carousel"].every(p => m[0][1].includes(p))); }

const art = s => [...bare(paint).matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(x => x[1].includes(s)).map(x => x[2].match(/--art-[a-z-]+/)?.[0]).find(Boolean);
console.log("Classic, spent by this step:", art(".tt-pips i.sp"), "| frozen:", art(".tp.frozen .tp-marks .hm-ap i.on"));
const pic = n => fs.readFileSync(url(`icons/classic/part/${n}.svg`), "utf8"), states = ["socket", "gem-ap", "gem-spent", "gem-struck", "gem-frozen", "gem-gold"];
say("six states, six pictures", new Set(states.map(pic)).size === states.length);

console.log("--- 2. One cost chip");
console.log("read as:", [apLabel([1]), apLabel([0]), apLabel([2, 1]), apLabel([1], true)].map(h => h.replace(/<[^>]+>/g, "")).join(" | "));
console.log("a pick window's tag:", ["1 AP", "0 AP", "2/3 AP", "2 or 3 AP", "free", "1R", "Now", "Weapon", ""].map(t => `${t || "none"}=${costCls(t).trim() || "-"}`).join(", "));
const chip = bare(src("styles/primitives.css")); say("the chat's, the windows' and the item sheets' share one rule", /\.apmark[^{}]*\.pw-otag\.ap[^{}]*\.is-cost[^{}]*\{[^}]*--ui-btn-primary-bg/.test(chip) && /\.rmark[^{}]*\.pw-otag\.ap\.rx[^{}]*\.is-cost[^{}]*\{[^}]*--ui-btn-rx-bg/.test(chip));

console.log("--- 3. The Token HUD's status icons");
const token = fs.readdirSync(url("icons/conditions/token")); say("every status has its painted picture", token.length > 0 && token.every(f => fs.existsSync(url(`icons/conditions/painted/${f}`))));
console.log("from Foundry's:", ["systems/twod12/icons/conditions/token/prone.svg", "/vtt/systems/twod12/icons/conditions/prone.svg", "icons/svg/skull.svg"].map(condPic).join(" | "));
say("the palette asks for it", /setAttribute\("src", condPic\(/.test(src("module/statuspal.mjs")));
console.log("--- 4. Classic's small AP marks (v0.1.25, Lucas: \"os AP pips estao um pouco dificeis de ler\")");
{
  const tk = src("styles/look-classic-tokens.css"), hex = k => tk.match(new RegExp(`${k}: (#[0-9a-f]{6})`))?.[1] ?? "#000000", lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }, of = (sel, k) => val(rule(paint, sel), k), name = v => v.match(/--[a-z0-9-]+/)?.[0], bright = v => Number(v.match(/brightness\(([\d.]+)\)/)?.[1] ?? 1);
  const edge = of(".h3-glance .gl-ap", "-webkit-text-stroke-color"), w = Number(tk.match(/--look-glance-edge: ([\d.]+)px/)?.[1] ?? 0), at = s => (edge ? ratio(hex(name(of(s, "color"))), hex(name(edge))) : 0);
  say("the number over the HUD, and a 0, against the dark edge round them: 7 or more, the edge 2 px or more", at(".h3-glance .gl-ap") >= 7 && at(".h3-glance .gl-ap.none") >= 7 && w >= 2);
  const pip = s => bright([...bare(paint).matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(x => x[1].trim().endsWith(s) && x[2].includes("filter"))?.[2] ?? "");
  say("a lit pip lighter than its picture, an empty one darker", pip(".hm-ap i.on") > 1.2 && pip(".hm-ap i:not(.on, .x)") < 0.75);
}
if (bad) process.exit(1);
