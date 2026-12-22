// Renders each icon of a set alone at 24 px on a clear ground into OUTDIR (outside the repository), for measure.py.
//   node measure.mjs OUTDIR            round 3 into OUTDIR/g, round 2 into OUTDIR/f
import fs from "node:fs";
import { createRequire } from "node:module";
import G from "./set-g.mjs"; import F from "../round-2/set-f.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2]; if (!out) throw new Error("give an output folder outside the repository");
const br = await chromium.launch(), pg = await br.newPage();
for (const [dir, set] of [["g", G], ["f", F]]) { fs.mkdirSync(`${out}/${dir}`, { recursive: true });
  for (const [k, art] of Object.entries(set.icons)) { await pg.setContent(`<style>body{margin:0;background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" style="display:block">${art}</svg>`); await pg.screenshot({ path: `${out}/${dir}/${k}.png`, omitBackground: true, clip: { x: 0, y: 0, width: 24, height: 24 } }); } }
await br.close();
