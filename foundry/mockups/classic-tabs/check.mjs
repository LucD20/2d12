// The check sheet: every picture of a set at 64 px, at the tab's size (22 px) on the dark and the light bar, and that size four times larger.
//   node check.mjs OUT.png [set ...]
import fs from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { KEYS, NAMES, svg } from "./sets.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const HERE = fileURLToPath(new URL(".", import.meta.url)), out = process.argv[2], sets = process.argv.slice(3).length ? process.argv.slice(3) : ["today", "a", "b", "c"];
const src = (s, k) => `data:image/svg+xml;base64,${Buffer.from(s === "today" ? fs.readFileSync(`${HERE}../../twod12/icons/classic/tab/${k}.svg`) : svg(s, k)).toString("base64")}`;
const SZ = Number(process.env.SIZE) || 22;
const html = `<style>body{margin:0;padding:10px;background:#444;font:12px sans-serif;color:#fff}.r{display:flex;gap:6px;margin:0 0 10px}.c{display:flex;flex-direction:column;align-items:center;gap:4px;width:100px}
.d,.l{display:flex;align-items:center;justify-content:center}.d{background:#2a1b10}.l{background:#eadcb8}.big{width:72px;height:72px}.real{width:44px;height:31px}.z{width:${SZ * 4}px;height:${SZ * 4}px;image-rendering:pixelated}</style>`
  + sets.map(s => `<div class="r">${KEYS.map(k => `<div class="c"><span class="d big"><img src="${src(s, k)}" width="64" height="64"></span><div style="display:flex"><span class="d real"><img src="${src(s, k)}" width="${SZ}" height="${SZ}"></span><span class="l real"><img src="${src(s, k)}" width="${SZ}" height="${SZ}"></span></div><b>${s} ${NAMES[k]}</b></div>`).join("")}</div>`).join("");
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1300, height: 400 }, deviceScaleFactor: 2 });
await pg.setContent(html); await pg.screenshot({ path: out, fullPage: true }); await b.close();
