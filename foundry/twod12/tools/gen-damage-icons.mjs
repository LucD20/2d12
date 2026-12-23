// Writes icons/damage/<key>.svg (ac, bl, ... un, v, r) from tools/damage-icon-art.mjs:   node tools/gen-damage-icons.mjs
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DAMAGE_ART, damageSvg } from "./damage-icon-art.mjs";
const OUT = fileURLToPath(new URL("../icons/damage/", import.meta.url));
mkdirSync(OUT, { recursive: true });
const want = new Map(Object.keys(DAMAGE_ART).map(k => [`${k.toLowerCase()}.svg`, damageSvg(k)]));
for (const f of readdirSync(OUT)) if (f.endsWith(".svg") && !want.has(f)) rmSync(OUT + f);
for (const [f, svg] of want) writeFileSync(OUT + f, svg);
console.log(`icons/damage: ${want.size} icons`);
