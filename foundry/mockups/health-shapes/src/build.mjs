// Builds ../index.html (one file, no network): the page of src/, the game's own sheet header and defense line drawn by foundry/gallery/looks,
// and the rules of the game's stylesheets that this page uses, with their fonts and pictures inside.
//   node foundry/mockups/health-shapes/src/build.mjs   (about 10 s; needs Playwright)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { serve, REPO } from "../../../gallery/looks/serve.mjs";
const require = createRequire(import.meta.url); let pw; try { pw = require("playwright"); } catch { pw = require("/opt/node22/lib/node_modules/playwright"); }
const HERE = path.dirname(fileURLToPath(import.meta.url)), SYS = path.join(REPO, "foundry/twod12"), rd = f => fs.readFileSync(path.join(HERE, f), "utf8");
const uri = f => `data:${{ ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg" }[path.extname(f)]};base64,${fs.readFileSync(f).toString("base64")}`;
const { server, base } = serve(), browser = await pw.chromium.launch();
const p0 = await browser.newPage({ viewport: { width: 610, height: 1500 } });
await p0.goto(`${base}/sheet.html?who=aveline&look=modern&theme=dark`); await p0.waitForFunction(() => document.body.dataset.ready === "1");
const snip = await p0.evaluate(() => { const q = s => document.querySelector(s); q(".ps2-port").removeAttribute("src"); return { head: q(".ps2-plate").outerHTML, defs: q(".ps2-l.grid").outerHTML, guardSym: q(".ps2-guard svg").outerHTML }; });
snip.head = snip.head.replace(/ src="[^"]*"/g, "");
await p0.goto(`${base}/hud.html?s=strip&look=modern&theme=dark`); await p0.waitForFunction(() => document.body.dataset.ready === "1");
snip.card = await p0.evaluate(() => document.querySelector(".hb-pc").outerHTML.replace(/ src="[^"]*"/, "").replace(/ (data-hud|data-key|role|tabindex)="[^"]*"/g, "").replace("Guard 4", "Guard 0"));
const ic = d => uri(path.join(SYS, "icons", d)), DATA = { mv: ic("modern/dark/v.svg"), mr: ic("modern/dark/r.svg"), lv: ic("modern/light/v.svg"), lr: ic("modern/light/r.svg"), cv: ic("damage/v.svg"), cr: ic("damage/r.svg"), ...snip };
const js = `const DATA = ${JSON.stringify(DATA).replace(/<\//g, "<\\/")};\n${rd("shapes.js")}\n${rd("art.js")}\n${rd("page.js")}`;
const sheets = JSON.parse(fs.readFileSync(path.join(SYS, "system.json"), "utf8")).styles.map(s => typeof s === "string" ? s : s.src);
const doc = css => `<!doctype html>\n<html lang="en" class="twod12-type">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Health: Vigor, Grit and Resolve</title>\n${css}\n<style>\n${rd("page.css")}</style>\n</head>\n<body class="theme-dark">\n${rd("page.html")}<script>\n${js}\n</script>\n</body>\n</html>\n`;
const p = await browser.newPage({ viewport: { width: 1280, height: 900 } }); p.on("console", m => console.log(m.text().slice(0, 160))); p.on("pageerror", e => console.log("PAGE ERROR", e.message));
await p.route("**/hs-dev.html", r => r.fulfill({ contentType: "text/html", body: doc(sheets.map(s => `<link rel="stylesheet" href="../../twod12/${s}">`).join("\n")) }));
await p.goto(`${base}/hs-dev.html`); await p.waitForFunction(() => document.body.dataset.ready === "1");
const used = await p.evaluate(() => {
  const D = String.raw`::?(?:before|after|marker|placeholder|selection|backdrop|first-letter|first-line|-webkit-[\w-]+(?:\([^)]*\))?|-moz-[\w-]+)|:(?:hover|focus-visible|focus-within|focus|active)(?![\w-])`, keep = new Map();
  const alone = new RegExp(`(^|[\\s>+~,(])(?:${D})`, "g"), dyn = new RegExp(D, "g");
  const hits = sel => { try { return !!document.querySelector(sel.replace(alone, "$1*").replace(dyn, "")); } catch { console.log("kept, not read:", sel); return true; } };
  const walk = rules => { for (const r of rules) { if (r instanceof CSSStyleRule) { if (!keep.get(r) && hits(r.selectorText)) keep.set(r, 1); } else if (r.cssRules && !(r instanceof CSSKeyframesRule)) walk(r.cssRules); } };
  for (const t of ["dark", "light"]) for (const l of [false, true]) { setTheme(t); document.documentElement.classList.toggle("look-classic", l); for (const s of document.styleSheets) if (s.href) walk(s.cssRules); }
  const out = rules => { let t = ""; for (const r of rules) { if (r instanceof CSSStyleRule) { if (keep.get(r)) t += r.cssText + "\n"; } else if (r instanceof CSSFontFaceRule) t += r.cssText + "\n"; else if (r instanceof CSSKeyframesRule) continue; else if (r.cssRules) { const b = out(r.cssRules); if (b) t += r.cssText.slice(0, r.cssText.indexOf("{") + 1) + "\n" + b + "}\n"; } } return t; };
  return [...document.styleSheets].filter(s => s.href).map(s => out(s.cssRules)).join("");
});
let css = used.replace(/@font-face \{[^}]*\}\n?/g, m => /Source (Sans|Serif)/.test(m) && !/italic;|style: italic/.test(m) ? m : "");
const mine = rd("page.css") + rd("shapes.js") + rd("page.js");   // custom properties nothing reads are left out, round by round
for (let i = 0; i < 8; i++) { const used = new Set([...(css + mine).matchAll(/var\((--[\w-]+)/g)].map(m => m[1])); css = css.replace(/(--[\w-]+):((?:[^;{}"']|"[^"]*"|'[^']*')*);/g, (m, n) => used.has(n) ? m : ""); }
const miss = new Set(); css = css.replace(/url\("?([^")]+)"?\)/g, (m, u) => { if (/^(data:|#)/.test(u)) return m; const f = path.resolve(SYS, "styles", u); if (!fs.existsSync(f)) { miss.add(u); return "none"; } return `url("${uri(f)}")`; });
css = css.replace(/<\//g, "<\\/");
fs.writeFileSync(path.join(HERE, "../index.html"), doc(`<style>\n${css}</style>`));
console.log("index.html", Math.round(fs.statSync(path.join(HERE, "../index.html")).size / 1024), "KB; css", Math.round(css.length / 1024), "KB; missing:", [...miss].join(", ") || "none");
if (process.argv.includes("--check")) {   // the page with the game's whole stylesheets against the built one: the same pixels?
  const q = await browser.newPage({ viewport: { width: 1280, height: 900 } }); await q.goto("file://" + path.join(HERE, "../index.html")); await q.waitForFunction(() => document.body.dataset.ready === "1");
  for (const t of ["dark", "light"]) for (const l of ["modern", "classic"]) { const [a, b] = await Promise.all([p, q].map(async x => { await x.click(`[data-do=${t}]`); await x.click(`[data-do=${l}]`); await x.waitForTimeout(400); return x.screenshot({ fullPage: true }); })); console.log(t, l, "same as with the whole stylesheets:", a.equals(b)); if (!a.equals(b) && process.env.OUT) { fs.writeFileSync(`${process.env.OUT}/full-${t}-${l}.png`, a); fs.writeFileSync(`${process.env.OUT}/built-${t}-${l}.png`, b); } }
}
await browser.close(); server.close();
