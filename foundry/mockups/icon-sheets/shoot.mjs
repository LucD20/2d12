// One PNG a sheet (sheet-1.png ... at 2x, dark) and the checks: every listed card has art (build.mjs throws if not), each SVG is valid and draws
// alone as an <img>, no <text>, no two alike, no console error, and the standalone copy asks nothing outside.
//   node foundry/mockups/icon-sheets/shoot.mjs
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LIST } from "./build.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
let bad = 0; const fail = (...a) => { bad++; console.log("FAIL", ...a); };
const seen = new Map();
for (const { n, name, svg } of LIST) {
  if (/<text|<image|<foreignObject|href=|<script/i.test(svg)) fail(n, name, "holds a text, an image or a link");
  const art = svg.replace(/<defs>.*?<\/defs>/, "").replace(/<rect width="32" height="32" fill="url\(#g\)"\/>/, "");
  if (seen.has(art)) fail(n, name, "is the same art as", seen.get(art)); else seen.set(art, name);
}
const b = await chromium.launch();
for (const alone of [false, true]) {
  const url = `file://${here}/${alone ? "standalone/" : ""}index.html`;
  for (const theme of alone ? ["dark"] : ["dark", "light"]) {
    const pg = await b.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 });
    pg.on("console", m => { if (m.type() === "error") fail("console:", m.text()); });
    pg.on("pageerror", e => fail("error:", e.message));
    pg.on("request", r => { if (alone && !r.url().startsWith(url) && !r.url().startsWith("data:")) fail("outside request:", r.url()); });
    pg.on("requestfailed", r => fail("request failed:", r.url()));
    await pg.goto(`${url}?theme=${theme}`); await pg.evaluate(() => document.fonts.ready);
    const res = await pg.evaluate(async () => {
      const out = [];
      for (const i of document.images) { try { await i.decode(); } catch { out.push("an <img> does not draw: " + (i.closest("figure")?.textContent ?? i.alt)); continue; }
        if (!i.naturalWidth) out.push("empty <img>"); const x = new DOMParser().parseFromString(atob(i.src.split(",")[1]), "image/svg+xml"); if (x.querySelector("parsererror")) out.push("not valid SVG: " + i.alt); }
      if (document.documentElement.scrollWidth > innerWidth + 1) out.push("the page scrolls sideways");
      return { out, imgs: document.images.length, nums: [...document.querySelectorAll("figure[data-n]")].map(f => +f.dataset.n) };
    });
    res.out.forEach(x => fail(x));
    if (res.nums.some((v, i) => v !== i + 1) || res.nums.length !== LIST.length) fail("the numbers don't run 1 to", LIST.length);
    if (!alone && theme === "dark") { for (const s of [1, 2, 3]) await pg.locator(`#s${s}`).screenshot({ path: `${here}/sheet-${s}.png` }); console.log(`${res.imgs} <img> drawn, ${LIST.length} icons numbered`); }
    if (!alone && theme === "light") await pg.locator("#s3").screenshot({ path: `${here}/sheet-3-light.png` });
    await pg.close();
  }
}
await b.close();
console.log(bad ? `${bad} FAILED` : "sheets written, all checks passed; standalone asks nothing outside");
process.exit(bad ? 1 : 0);
