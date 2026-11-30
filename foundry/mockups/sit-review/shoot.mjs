// node shoot.mjs [check]  (in foundry/mockups/sit-review/, after node build.mjs)
// Saves mockup-dark.png and mockup-light.png (the whole page, 2x). With "check": compares every "Today" column of the group
// sections with the replica's own page, element by element (x, y, width, height), and prints the differences.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch();
const rects = () => [...document.querySelectorAll(".h3-side")].map(side => { const o = side.getBoundingClientRect(), z = Number(getComputedStyle(side.closest(".mk") ?? side).zoom) || 1;
  return [...side.querySelectorAll("*")].map(e => { const r = e.getBoundingClientRect(); return [e.tagName, e.className, ...(r.width || r.height ? [r.left - o.left, r.top - o.top, r.width, r.height].map(n => Math.round(n * 10) / 10) : ["not drawn"])].join(" "); }); });
if (process.argv[2] === "check") {
  const tmp = join(mkdtempSync(join(tmpdir(), "sit-")), "rep.html");
  let bad = 0, n = 0;
  for (const theme of ["dark", "light"]) {
    execFileSync("node", [join(HERE, "replica/build.mjs"), tmp, ...(theme === "light" ? ["light"] : [])], { cwd: join(HERE, "replica") });
    const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
    await p.goto("file://" + tmp); await p.waitForTimeout(700);
    const ids = await p.evaluate(() => [...document.querySelectorAll("section.st")].map(s => s.dataset.id));
    const rr = await p.evaluate(rects), cols = await p.evaluate(() => [...document.querySelectorAll(".h3-side")].map(s => s.outerHTML.length));
    const R = Object.fromEntries(ids.map((id, i) => [id, rr[i]]));
    const q = await b.newPage({ viewport: { width: 1400, height: 900 } });
    await q.goto("file://" + join(HERE, "index.html") + "?theme=" + theme); await q.waitForTimeout(900);
    const mine = await q.evaluate(() => [...document.querySelectorAll(".today2 > div:first-child .mkw")].map(w => { const side = w.querySelector(".h3-side"), o = side.getBoundingClientRect();
      const st = e => { const c = getComputedStyle(e); return [c.color, c.backgroundColor, c.fontSize, c.fontWeight, c.borderLeftColor].join("|"); };
      return { id: w.querySelector(".mkn code")?.textContent, els: [...side.querySelectorAll("*")].map(e => { const r = e.getBoundingClientRect(); return [e.tagName, e.className, ...(r.width || r.height ? [r.left - o.left, r.top - o.top, r.width, r.height].map(n => Math.round(n * 10) / 10) : ["not drawn"])].join(" "); }), sty: [...side.querySelectorAll("*")].map(st) }; }));
    const sty = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll("section.st")].map(s => [s.dataset.id, [...s.querySelectorAll(".h3-side *")].map(e => { const c = getComputedStyle(e); return [c.color, c.backgroundColor, c.fontSize, c.fontWeight, c.borderLeftColor].join("|"); })])));
    for (const t of mine) { n++; const a = R[t.id]; if (!a) { console.log("no replica state", t.id); bad++; continue; }
      const d = t.els.filter((e, i) => e !== a[i]), ds = t.sty.filter((e, i) => e !== sty[t.id][i]);
      if (d.length || ds.length || t.els.length !== a.length) { bad++; console.log(theme, t.id, "differs:", d.length, "boxes,", ds.length, "styles", d.slice(0, 3), ds.slice(0, 2)); } }
  }
  console.log(bad ? `${bad} of ${n} Today columns differ from the replica` : `ok: ${n} Today columns (dark and light) equal the replica, element by element (box, color, fill, font size and weight)`);
} else {
  for (const theme of ["dark", "light"]) {
    const p = await b.newPage({ viewport: { width: 1360, height: 900 }, deviceScaleFactor: 2 });
    await p.goto("file://" + join(HERE, "index.html") + "?theme=" + theme); await p.waitForTimeout(900);
    await p.addStyleTag({ content: ".ctl{position:static!important} .mk.pu-a .h3-si.pulse{animation:none!important}" });
    // the page is about 30,000 px tall: taken in tiles of one viewport and joined (Python's PIL), since one capture that tall comes out with holes
    const h = await p.evaluate(() => document.documentElement.scrollHeight), dir = mkdtempSync(join(tmpdir(), "sit-shot-")), TILE = 2000, tiles = [];
    await p.setViewportSize({ width: 1360, height: TILE });
    for (let y = 0; y < h; y += TILE) {
      const hh = Math.min(TILE, h - y);
      await p.evaluate(yy => window.scrollTo(0, yy), y); await p.waitForTimeout(150);
      const sy = await p.evaluate(() => window.scrollY), f = join(dir, `t${tiles.length}.png`);
      await p.screenshot({ path: f, clip: { x: 0, y: y - sy, width: 1360, height: hh } }); tiles.push(f);
    }
    execFileSync("python3", ["-c", `
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ims = [Image.open(f) for f in sys.argv[2:]]
out = Image.new("RGB", (ims[0].width, sum(i.height for i in ims)))
y = 0
for i in ims:
    out.paste(i, (0, y)); y += i.height
out = out.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)  # 256 colors: a third of the size, no visible loss on flat UI
out.save(sys.argv[1], optimize=True)
print(out.size)
`, join(HERE, `mockup-${theme}.png`), ...tiles], { stdio: "inherit" });
    console.log(theme, "page height", h, "tiles", tiles.length);
  }
}
await b.close();
