// Round 5 (Nonlethal as a fill on Grit's line; Grit's symbol): builds ../round5.html, one file with no network. As build4.mjs: a patched copy of the game's own
// module/healthshape.mjs (CRACK, round 4's fix; TALLY, where round5-tally.js and the symbols hang) and the game's own markup from foundry/gallery/looks. The
// game's files are only read. round5-icons.mjs draws the symbols.
//   node foundry/mockups/health-shapes/src/build5.mjs && node foundry/mockups/health-shapes/src/shoot5.mjs
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { gritIcons } from "./round5-icons.mjs";
import { serve, REPO } from "../../../gallery/looks/serve.mjs";
const require = createRequire(import.meta.url); let pw; try { pw = require("playwright"); } catch { pw = require("/opt/node22/lib/node_modules/playwright"); }
const HERE = path.dirname(fileURLToPath(import.meta.url)), SYS = path.join(REPO, "foundry/twod12"), rd = f => fs.readFileSync(path.join(HERE, f), "utf8");
const uri = f => `data:${{ ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg" }[path.extname(f)]};base64,${fs.readFileSync(f).toString("base64")}`;

/* ---- the copy of the drawing: [what stands in healthshape.mjs, what stands in the copy] ---- */
const CRACK = [
  ["const fits = k => l[k].w > z.an * (WORD[k].length * 0.5 + 3.6);",
   `const wide = k => l[k].w > z.an * (WORD[k].length * 0.5 + 3.6), GW = 0.17, JW = 0.2;
  // where a box at 0 breaks: between its word and its numbers. cut: { x: from the box's left end, q: how much of its full width it has }
  const cut = k => {
    const r = l[k], half = Math.max(1.7, r.h * GW) + Math.max(1.8, r.h * JW), b = r.w - (z.an ? z.an * (0.35 + lenOf(\`0/\${full[k]}\`)) : 0), a = wide(k) && z.an ? z.an * (0.4 + { v: 2.32, r: 3.46 }[k]) : 0, room = (b - a - 2) / (2 * half);
    if (!z.an) return { x: r.w * 0.5, q: 1, word: false };
    if (a && room >= 0.7) { const q = Math.min(1, room); return { x: clamp(r.w * 0.5, a + 1 + half * q, b - 1 - half * q), q, word: true }; }
    return { x: Math.min(r.w * 0.22, b - 1 - half), q: 1, word: false };
  };
  const fits = k => (o.oldCrack || k === "g" || !out[k] ? wide(k) : cut(k).word);`],
  ["x = r.x + r.w * (z.an && !fits(k) ? 0.22 : 0.5), g = Math.max(1.7, r.h * 0.17), j = Math.max(1.8, r.h * 0.2),",
   "at = o.oldCrack ? { x: r.w * (z.an && !fits(k) ? 0.22 : 0.5), q: 1 } : cut(k), x = r.x + at.x, g = Math.max(1.7, r.h * 0.17) * at.q, j = Math.max(1.8, r.h * 0.2) * at.q,"]
];
const TALLY = [
  ["  for (const k of [\"v\", \"r\", \"g\"]) s += hole(grow(l[k], z.hb), z.hb);", "  const ty = tallyOf(size, h, o, { z, l, C, box, x0, x1, ym, yb, st, c, id0 }); s += ty.under;\n  for (const k of [\"v\", \"r\", \"g\"]) s += hole(grow(l[k], z.hb), z.hb);"],
  ["  // ---- a bar at 0, broken through", "  s += ty.fill;\n  // ---- a bar at 0, broken through"],
  ["y = n2(cy(k) + z.an * 0.35), id", "y = n2(cy(k) + z.an * 0.35 - (k === \"g\" ? ty.up : 0)), id"],
  ["const words = cls => `", "const words = c0 => ((cls, more) => `"],
  ["text-anchor=\"end\">${left[k]}/${full[k]}</text>`;", "text-anchor=\"end\">${left[k]}/${full[k]}</text>${more}`)(k === \"g\" ? c0 + ty.halo : c0, k === \"g\" ? ty.word(c0 + ty.halo).replace(\"@y\", y) : \"\");"],
  // Grit's symbol: any of round5-icons.mjs; on the icon sheet it breaks at 0 as the others do
  ["n2(z.ic * 0.96), false)", "n2(z.ic * 0.96), !!o.breakG && full.g > 0 && !left.g)"],
  ["d=\"${OUT[k]}\"", "d=\"${(k === \"g\" && o.gout) || OUT[k]}\""],
  ["{ classic = false, art = {}, scale = 1, ghost = null } = {}", "{ classic = false, art = {}, scale = 1, ghost = null, ...more } = {}"],
  ["{ classic, map: true, art, ghost })", "{ classic, map: true, art, ghost, ...more })"],
  [".hs-symo{fill:#0a0806;", "${NL_MAP}.hs-symo{fill:#0a0806;"],
  ["classic = this.ownerDocument.documentElement.classList.contains(\"look-classic\")", "classic = this.dataset.look ? this.dataset.look === \"classic\" : this.ownerDocument.documentElement.classList.contains(\"look-classic\"), gi = this.dataset.gi"],
  ["art: HEALTH_ART[classic ? \"classic\" : \"modern\"], ghost, edit: this.dataset.edit === \"1\" }", "art: gi ? { ...HEALTH_ART[classic ? \"classic\" : \"modern\"], g: classic ? GI[gi].classic : GI[gi] } : HEALTH_ART[classic ? \"classic\" : \"modern\"], ghost, edit: this.dataset.edit === \"1\", tally: this.dataset.tally, nl: this.dataset.nl, breakG: this.dataset.brk === \"1\" }"]
];
let mod = fs.readFileSync(path.join(SYS, "module/healthshape.mjs"), "utf8");
for (const [a, b] of [...CRACK, ...TALLY]) { if (mod.split(a).length !== 2) throw new Error(`healthshape.mjs changed: found ${mod.split(a).length - 1} times: ${a.slice(0, 90)}`); mod = mod.replace(a, () => b); }
mod = mod.replace(/^const ICONS = .*$/m, "").replace(/`\$\{ICONS\}([^`]+)`/g, (m, f) => JSON.stringify(uri(path.join(SYS, "icons", f)))).replace(/^export /gm, "").replace("/* ---- the sizes.", () => `${rd("round5-tally.js")}\n/* ---- the sizes.`);
if (/import\.meta|ICONS/.test(mod)) throw new Error("the copy still asks for a file");

/* ---- the game's own markup round the bars ---- */
const { server, base } = serve(), browser = await pw.chromium.launch(), p0 = await browser.newPage({ viewport: { width: 1300, height: 1500 } });
const go = async u => { await p0.goto(`${base}/${u}&look=modern&theme=dark`); await p0.waitForFunction(() => document.body.dataset.ready === "1" || document.querySelector("twod12-health svg")); };
const clean = s => s.replace(/<twod12-health[^>]*>.*?<\/twod12-health>/gs, "<i data-bar></i>").replace(/ src="[^"]*"/g, "").replace(/ (data-hud|data-key|data-ct|data-action|data-combatant-id|role|tabindex|aria-[\w-]+|data-tooltip)="[^"]*"/g, "").replace(/ style="[^"]*mask-image[^"]*"/g, "");
const snip = {};
await go("sheet.html?who=aveline"); snip.sheet = clean(await p0.evaluate(() => [".ps2-plate", ".ps2-stats"].map(s => document.querySelector(s).outerHTML).join("")));
await go("hud.html?s=ask"); snip.hud = clean(await p0.evaluate(() => document.querySelector(".h3-id").outerHTML));
await go("tracker.html?s=gm"); snip.row = clean(await p0.evaluate(() => [...document.querySelectorAll(".it-row")].find(e => /Kaela/.test(e.textContent)).outerHTML)).replace(" acted", "");
const pics = Object.fromEntries([["aveline", "pcs/aveline.png"], ["kaela", "pcs/kaela.webp"], ["durgan", "pcs/durgan.png"], ["sylwen", "pcs/sylwen.webp"]].map(([k]) => [k, null]));
{ // the portraits, small
  for (const [k, f] of [["aveline", "pcs/aveline.png"], ["kaela", "pcs/kaela.webp"], ["durgan", "pcs/durgan.png"], ["sylwen", "pcs/sylwen.webp"]]) pics[k] = await p0.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement("canvas"); c.width = c.height = 200; const s = Math.max(200 / i.width, 200 / i.height); c.getContext("2d").drawImage(i, (200 - i.width * s) / 2, 0, i.width * s, i.height * s); return c.toDataURL("image/webp", 0.85); }, `../../twod12/art/${f}`);
}
const js = `const GI = ${JSON.stringify(await gritIcons(SYS))}, SNIP = ${JSON.stringify(snip).replace(/<\//g, "<\\/")}, PICS = ${JSON.stringify(pics)};\n${mod.replace(/<\//g, "<\\/")}\n${rd("round5.js")}`;
const sheets = JSON.parse(fs.readFileSync(path.join(SYS, "system.json"), "utf8")).styles.map(s => typeof s === "string" ? s : s.src);
const doc = css => `<!doctype html>\n<html lang="en" class="twod12-type look-classic">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Health, round 5: Nonlethal fills Grit's line</title>\n${css}\n<style>\n${rd("round5.css")}</style>\n</head>\n<body class="theme-dark">\n<div class="pg"></div>\n<script type="module">\n${js}\n</script>\n</body>\n</html>\n`;
const p = await browser.newPage({ viewport: { width: 1400, height: 900 } }); p.on("console", m => console.log(m.text().slice(0, 200))); p.on("pageerror", e => console.log("PAGE ERROR", e.message));
await p.route("**/hs-dev5.html", r => r.fulfill({ contentType: "text/html", body: doc(sheets.map(s => `<link rel="stylesheet" href="../../twod12/${s}">`).join("\n")) }));
await p.goto(`${base}/hs-dev5.html`); await p.waitForFunction(() => document.body.dataset.ready === "1");
// only the rules this page uses, as build.mjs does it
const used = await p.evaluate(() => {
  const D = String.raw`::?(?:before|after|marker|placeholder|selection|backdrop|first-letter|first-line|-webkit-[\w-]+(?:\([^)]*\))?|-moz-[\w-]+)|:(?:hover|focus-visible|focus-within|focus|active)(?![\w-])`, keep = new Set();
  const alone = new RegExp(`(^|[\\s>+~,(])(?:${D})`, "g"), dyn = new RegExp(D, "g");
  const hits = sel => { try { return !!document.querySelector(sel.replace(alone, "$1*").replace(dyn, "")); } catch { return true; } };
  const walk = rules => { for (const r of rules) { if (r instanceof CSSStyleRule) { if (!keep.has(r) && hits(r.selectorText)) keep.add(r); } else if (r.cssRules && !(r instanceof CSSKeyframesRule)) walk(r.cssRules); } };
  for (const t of ["dark", "light"]) for (const l of ["modern", "classic"]) { window.R5.set(l, t); for (const s of document.styleSheets) if (s.href) walk(s.cssRules); }
  const out = rules => { let t = ""; for (const r of rules) { if (r instanceof CSSStyleRule) { if (keep.has(r)) t += r.cssText + "\n"; } else if (r instanceof CSSFontFaceRule) t += r.cssText + "\n"; else if (r instanceof CSSKeyframesRule) continue; else if (r.cssRules) { const b = out(r.cssRules); if (b) t += r.cssText.slice(0, r.cssText.indexOf("{") + 1) + "\n" + b + "}\n"; } } return t; };
  return [...document.styleSheets].filter(s => s.href).map(s => out(s.cssRules)).join("");
});
let css = used.replace(/@font-face \{[^}]*\}\n?/g, m => /Source (Sans|Serif)/.test(m) && !/style: italic/.test(m) ? m : "");
const mine = rd("round5.css") + rd("round5.js") + mod;
for (let i = 0; i < 8; i++) { const u = new Set([...(css + mine).matchAll(/var\((--[\w-]+)/g)].map(m => m[1])); css = css.replace(/(--[\w-]+):((?:[^;{}"']|"[^"]*"|'[^']*')*);/g, (m, n) => u.has(n) ? m : ""); }
const miss = new Set(); css = css.replace(/url\("?([^")]+)"?\)/g, (m, u) => { if (/^(data:|#)/.test(u)) return m; const f = path.resolve(SYS, "styles", u); if (!fs.existsSync(f)) { miss.add(u); return "none"; } return `url("${uri(f)}")`; }).replace(/<\//g, "<\\/");
fs.writeFileSync(path.join(HERE, "../round5.html"), doc(`<style>\n${css}</style>`));
console.log("round5.html", Math.round(fs.statSync(path.join(HERE, "../round5.html")).size / 1024), "KB; missing:", [...miss].join(", ") || "none");
await browser.close(); server.close();
