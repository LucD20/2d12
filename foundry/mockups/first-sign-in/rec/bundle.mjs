// Copies what the page uses from the system, so the folder works alone:  node bundle.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), SYS = path.join(OUT, "../../twod12");
const cp = (from, to = from) => { const t = path.join(OUT, to); fs.mkdirSync(path.dirname(t), { recursive: true }); fs.copyFileSync(path.join(SYS, from), t); };
for (const f of ["system", "theme", "tokens", "primitives", "chrome", "look-classic-tokens", "look-classic"]) cp(`styles/${f}.css`, `css/${f}.css`);
for (const f of ["rollaudio", "riffs"]) cp(`module/${f}.mjs`, `js/${f}.mjs`);
for (const f of ["source-sans-3.woff2", "source-sans-3-italic.woff2", "source-serif-4.woff2", "SOURCE-SANS-3-LICENSE.txt", "SOURCE-SERIF-4-LICENSE.txt"]) cp(`fonts/${f}`);
for (const s of ["heroes", "enemies"]) for (const f of fs.readdirSync(path.join(SYS, "sounds/riffs", s))) cp(`sounds/riffs/${s}/${f}`);
for (const f of fs.readdirSync(path.join(SYS, "sounds/riffs")).filter(f => /\.(md|txt)$|licen/i.test(f))) cp(`sounds/riffs/${f}`);
for (const f of ["rim-hud", "leather", "plate"]) cp(`icons/classic/part/${f}.svg`);   // the pictures Classic asks for in this window (check.mjs lists any other as a 404)
