import { createRequire } from "node:module";
import { serve } from "./serve.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const OUT = process.argv[2], V = process.argv[3] ?? "today";
const { server, base } = serve();
const b = await chromium.launch();
await Promise.all(["ask", "entries", "target", "strip"].flatMap(s => ["dark", "light"].map(async th => {
  const pg = await b.newPage({ viewport: { width: 1504, height: 330 }, deviceScaleFactor: 1 });
  pg.on("pageerror", e => console.log(s, "ERR", e.message)); pg.on("console", m => m.type() === "error" && console.log(s, m.text()));
  await pg.goto(`${base}/hud.html?v=${V}&theme=${th}&s=${s}`); await pg.waitForSelector("body[data-ready]", { timeout: 15000 });
  if (s === "ask") await pg.hover(".hb-col:nth-child(2) .hb-ln").catch(() => {});
  await pg.screenshot({ path: `${OUT}/h-${V}-${s}-${th}.png` });
  if (s === "ask" && th === "dark") console.log(await pg.evaluate(() => { const r = e => { const x = document.querySelector(e)?.getBoundingClientRect(); return x ? [Math.round(x.x), Math.round(x.y), Math.round(x.width), Math.round(x.height)].join(",") : "-"; }; return [".twod12-hud", ".hud-main", ".h3-id", ".h3-top", ".hb-bars", ".h3-stats", ".h3-meta", ".h3-foot", ".hb-mid", ".h3-side", ".h3-hot", ".h3-sc.def", ".h3-sc.at", ".h3-hbtn", ".hb-st", ".hb-tab", ".h3-rt", ".hb-ch", ".h3-mc"].map(e => e + " " + r(e)).join("\n"); }));
})));
await b.close(); server.close();
