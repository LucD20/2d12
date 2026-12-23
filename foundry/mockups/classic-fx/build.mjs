// Puts index.html together: the real CSS, the fonts and the pictures go inline. Run: node build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), SYS = path.join(HERE, "../../twod12");
const rd = f => fs.readFileSync(f, "utf8");
const MIME = { svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", webp: "image/webp", woff2: "font/woff2" };
const uri = f => `data:${MIME[path.extname(f).slice(1)]};base64,${fs.readFileSync(f).toString("base64")}`;
const inlineUrls = (css, base) => css.replace(/url\("(\.\.\/[^"]+)"\)/g, (m, rel) => { const f = path.join(base, rel); return fs.existsSync(f) ? `url("${uri(f)}")` : m; });

const tokens = inlineUrls(rd(`${SYS}/styles/tokens.css`), `${SYS}/styles`);
const ov = rd(`${SYS}/styles/overlays.css`).split("\n");
const from = ov.findIndex(l => l.startsWith(".twod12-rollanim-layer {")), to = ov.findIndex(l => l.includes("UNCONSCIOUS VIEW VEIL")) - 1;
const overlays = ov.slice(from, to).join("\n");
const prim = rd(`${SYS}/styles/primitives.css`);
const dti = prim.slice(prim.indexOf("i.dti.dti.dti {"), prim.indexOf("i.dti.dti.dti-ac")) + [..."ac bl co el fi fo ho pi ps sl th un v r".split(" ")].map(k => `i.dti.dti.dti-${k} { background-image: var(--art-dmg-${k}); }`).join("\n");
const fonts = [["Source Sans 3", "source-sans-3"], ["Source Serif 4", "source-serif-4"]].map(([n, f]) => `@font-face { font-family: "${n}"; src: url("${uri(`${SYS}/fonts/${f}.woff2`)}") format("woff2"); font-weight: 200 900; font-style: normal; }`).join("\n");
// The Classic values, as the system has them; only the selector's root changes (a stage here, <html> in Foundry).
const clTokens = inlineUrls(rd(`${SYS}/styles/look-classic-tokens.css`), `${SYS}/styles`).replace(/html\.look-classic/g, ".look-classic");
const clFx = rd(`${HERE}/src/classic-fx.css`).replace(/html\.look-classic/g, ".look-classic");

const I = `${SYS}/icons`;
const ASSETS = {
  mapGrass: uri(`${HERE}/src/map-grass.jpg`), mapStone: uri(`${HERE}/src/map-stone.jpg`),
  tok: Object.fromEntries(["orc", "durgan", "goblin", "aveline"].map(n => [n, uri(`${HERE}/src/tok-${n}.png`)])),
  dmg: Object.fromEntries("v r sl pi bl fi ps ho".split(" ").map(k => [k, uri(`${I}/damage/${k}.svg`)])),
  guard: uri(`${I}/classic/stat/guard.svg`),
  card: Object.fromEntries(["shield-of-faith", "smite", "opportunity-attack", "judge", "kindled-wrath", "bear-the-blow"].map(k => [k, uri(`${I}/cards/${k}.svg`)])),
  cond: Object.fromEntries(["prone", "slowed", "dazed"].map(k => [k, uri(`${I}/conditions/painted/${k}.svg`)]))
};
const js = ["hit.js", "tally.js", "trig.js", "page.js"].map(f => rd(`${HERE}/src/${f}`)).join("\n");
const html = rd(`${HERE}/src/page.html`)
  .replace("/*{{REAL}}*/", () => [fonts, tokens, overlays, dti].join("\n"))
  .replace("/*{{CLASSIC}}*/", () => clTokens + "\n" + clFx)
  .replace("/*{{PAGE}}*/", () => rd(`${HERE}/src/page.css`))
  .replace("/*{{JS}}*/", () => `const ASSETS = ${JSON.stringify(ASSETS)};\n${js}`);
fs.writeFileSync(`${HERE}/index.html`, html);
console.log("index.html", (html.length / 1048576).toFixed(2), "MB");
