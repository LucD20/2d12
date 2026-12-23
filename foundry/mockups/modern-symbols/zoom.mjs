// The check at reading size: every symbol at 18 px and 16 px drawn at 1x, then the pixels shown four times larger.   node zoom.mjs OUTDIR
import fs from "node:fs";
import { createRequire } from "node:module";
import { CODES, TREATS, svg, uri } from "./sets.mjs";
import { REPO } from "./serve.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2] ?? "."; fs.mkdirSync(out, { recursive: true });
const classic = c => uri(fs.readFileSync(`${REPO}/foundry/twod12/icons/damage/${c}.svg`, "utf8"));
const strip = g => `<div class="${g}">${[["C", c => classic(c)], ...TREATS.map(t => [t.key, c => uri(svg(c, t.key, g))])].map(([k, f]) => `<p>${[18, 16].map(s => CODES.map(c => `<img width="${s}" height="${s}" src="${f(c)}">`).join("")).join("<i></i>")}</p>`).join("")}</div>`;
const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 600, height: 100 }, deviceScaleFactor: 1 });
await pg.setContent(`<style>body{margin:0}div{padding:4px 6px}.dark{background:#16110e}.light{background:#f4ebd8}p{margin:0;display:flex;gap:3px;padding:3px 0}i{width:12px}</style>${strip("dark")}${strip("light")}`);
const png = (await pg.screenshot({ fullPage: true })).toString("base64");
const p2 = await browser.newPage({ viewport: { width: 100, height: 100 } });
await p2.setContent(`<body style="margin:0"><img style="width:2400px;image-rendering:pixelated;display:block" src="data:image/png;base64,${png}">`);
await p2.screenshot({ path: `${out}/zoom.png`, fullPage: true }); await browser.close();
