// Builds the sheet-tabs mockup: index.html (reads ../../twod12/styles/tokens.css) and standalone/index.html (the CSS and two font faces inlined).
// Mockup only: nothing here is loaded by the system.
//   node foundry/mockups/sheet-tabs/build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const SYS = path.resolve(here, "../../twod12");
const part = (v, title, text) => `<section class="part" id="p${v}"><h2>${title}</h2>
<p>${text}</p>
<div class="cols"><figure><figcaption><b>PC, 540 px.</b> Click a tab, or use the arrow keys and Enter.</figcaption><div id="s${v}"></div></figure>
<div class="side"><figure><figcaption><b>States</b></figcaption><div class="states" id="st${v}"></div></figure>
<figure><figcaption><b>NPC, 540 px</b></figcaption><div id="n${v}"></div></figure>
<figure class="narrow"><figcaption><b>Narrowest width with nothing cut:</b> <span id="m${v}"></span></figcaption><div id="w${v}"></div></figure></div></div></section>`;
const BODY = `<div class="mk"><span><b>Sheet tabs</b> mockup, nothing is applied</span><nav><a href="#p0">0 Today</a><a href="#pa">A</a><a href="#pb">B</a><a href="#pc">C</a><button type="button" id="theme">Light</button></nav></div>
<section class="part" id="p0"><h2>0. Today</h2>
<p>Ten tabs at 540 px: every word is cut. The selected tab is a gold word on a thin line.</p>
<div class="cols"><figure><div id="s0"></div></figure></div></section>
${part("a", "A. Symbols, the selected tab opens", "Nine symbols and one tab with its name. The selected tab is filled with the page's color and joined to it, under a thick gold edge. A symbol shows its name on hover and on keyboard focus.")}
${part("b", "B. Symbols only", "Ten equal cells across the width. The selected cell is filled and sits on a thick gold edge; its name is the heading under the bar.")}
${part("c", "C. Short words", "Every word whole at 13.5 px. Inventory reads Gear; Favorites keeps its star. The selected tab is a solid bronze block.")}`;
const page = css => `<!DOCTYPE html>
<html lang="en" class="theme-dark twod12-type">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sheet tabs (mockup)</title>
<meta name="claude:search" content="Clickable mockup of a tabletop RPG character sheet's tab bar in three variations: symbols with the selected tab named, symbols only, and short words. Dark by default with a Light switch.">
${css}
</head>
<body>
${BODY}
<script>${fs.readFileSync(path.join(here, "app.js"), "utf8")}</script>
</body>
</html>
`;
fs.writeFileSync(path.join(here, "index.html"), page(`<link rel="stylesheet" href="../../twod12/styles/tokens.css">\n<link rel="stylesheet" href="tabs.css">`));
const font = f => `url(data:font/woff2;base64,${fs.readFileSync(path.join(SYS, "fonts", f)).toString("base64")})`;
const own = fs.readFileSync(path.join(here, "tabs.css"), "utf8").replace(/url\("\.\.\/\.\.\/twod12\/fonts\/([^"]+)"\)/g, (m, f) => font(f));
const sys = fs.readFileSync(path.join(SYS, "styles", "tokens.css"), "utf8");
if (/url\(\s*["']?(?!data:)/.test(own + sys)) throw new Error("a url() of the CSS is not inlined");
fs.mkdirSync(path.join(here, "standalone"), { recursive: true });
const alone = page(`<style>${sys}\n${own}</style>`);
fs.writeFileSync(path.join(here, "standalone", "index.html"), alone);
console.log("built: index.html, standalone/index.html", Math.round(alone.length / 1024) + " KB");
