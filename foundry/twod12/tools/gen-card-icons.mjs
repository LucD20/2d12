// Writes icons/cards/<slug>.svg and icons/conditions/painted/<id>.svg from tools/icon-art.mjs (the style: foundry/icon-style.md):
//   node tools/gen-card-icons.mjs
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ART, COND_ART, iconSvg, slug } from "./icon-art.mjs";
for (const [dir, art] of [["cards", ART], ["conditions/painted", COND_ART]]) {
  const OUT = fileURLToPath(new URL(`../icons/${dir}/`, import.meta.url));
  mkdirSync(OUT, { recursive: true });
  const want = new Map(Object.entries(art).map(([n, a]) => [`${slug(n)}.svg`, iconSvg(a)]));
  for (const f of readdirSync(OUT)) if (f.endsWith(".svg") && !want.has(f)) rmSync(OUT + f);
  for (const [f, svg] of want) writeFileSync(OUT + f, svg);
  console.log(`icons/${dir}: ${want.size} icons`);
}
