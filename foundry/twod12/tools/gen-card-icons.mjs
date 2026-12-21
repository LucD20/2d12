// Writes icons/cards/<slug>.svg from tools/icon-art.mjs (the style: foundry/icon-style.md):  node tools/gen-card-icons.mjs
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ART, iconSvg, slug } from "./icon-art.mjs";
const OUT = fileURLToPath(new URL("../icons/cards/", import.meta.url));
mkdirSync(OUT, { recursive: true });
const want = new Map(Object.entries(ART).map(([n, a]) => [`${slug(n)}.svg`, iconSvg(a)]));
for (const f of readdirSync(OUT)) if (f.endsWith(".svg") && !want.has(f)) rmSync(OUT + f);
for (const [f, svg] of want) writeFileSync(OUT + f, svg);
console.log(`icons/cards: ${want.size} icons`);
