// Puts index.html together: the system's CSS (with the Classic look's), fonts, the page's sources and every cue (as mp3, base64) go inline.
// Run: node build.mjs   (needs ffmpeg; the OGG files in sounds/ come from python3 src/gen.py)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), SYS = path.join(HERE, "../../twod12"), RIFFS = path.join(HERE, "../tally-riffs");
const rd = f => fs.readFileSync(f, "utf8");
const b64 = f => fs.readFileSync(f).toString("base64");
const MIME = { svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", webp: "image/webp", woff2: "font/woff2" };
const uri = f => `data:${MIME[path.extname(f).slice(1)]};base64,${b64(f)}`;
const inlineUrls = (css, base) => css.replace(/url\("(\.\.\/[^"]+)"\)/g, (m, rel) => { const f = path.join(base, rel); return fs.existsSync(f) ? `url("${uri(f)}")` : m; });
/** The lines of a stylesheet from the one that matches `a` up to the one that matches `b`. */
const cut = (css, a, b, name) => { const l = css.split("\n"), i = l.findIndex(a), j = l.findIndex((s, k) => k > i && b(s)); if (i < 0 || j < 0) throw new Error(`${name}: its section moved`); return l.slice(i, j).join("\n"); };

const S = `${SYS}/styles`;
const tokens = inlineUrls(rd(`${S}/tokens.css`), S);
const overlays = cut(rd(`${S}/overlays.css`), l => l.startsWith(".twod12-rollanim-layer {"), l => l.includes("UNCONSCIOUS VIEW VEIL"), "overlays.css").replace(/\/\*[^*]*$/, "");
// The Classic look as the system has it: its values, and look-classic.css section 36 (the tally).
const classic = inlineUrls(rd(`${S}/look-classic-tokens.css`), S) + "\n" + cut(rd(`${S}/look-classic.css`), l => l.includes(" 36. The roll tally"), l => l.startsWith("/* ---- 26. The Order tab"), "look-classic.css");
const fonts = [["Source Sans 3", "source-sans-3"], ["Source Serif 4", "source-serif-4"]].map(([n, f]) => `@font-face { font-family: "${n}"; src: url("${uri(`${SYS}/fonts/${f}.woff2`)}") format("woff2"); font-weight: 200 900; font-style: normal; }`).join("\n");

// The page plays mp3 (every browser decodes it; Safari may refuse OGG in decodeAudioData). The files for Foundry are the OGGs.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "classic-sounds-"));
const AUDIO = {}, sides = ["heroes", "enemies"];
const sets = [...["loot", "melee", "forge", "armory", "town", "arcade"].flatMap(d => sides.map(s => [`${d}/${s}`, `${HERE}/sounds/${d}/${s}`, "96k"])), ["guitar/heroes", `${RIFFS}/sounds/h1`, "128k"], ["guitar/enemies", `${RIFFS}/sounds/e`, "128k"]];
for (const [set, dir, rate] of sets) for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".ogg")).sort()) {
  const mp3 = path.join(tmp, "cue.mp3");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${dir}/${f}`, "-c:a", "libmp3lame", "-b:a", rate, "-map_metadata", "-1", mp3]);
  AUDIO[`${set}/${f.replace(".ogg", "")}`] = b64(mp3);
}
fs.rmSync(tmp, { recursive: true });

const js = [`${RIFFS}/src/today.js`, `${HERE}/src/tally.js`, `${HERE}/src/page.js`].map(rd).join("\n");
const html = rd(`${HERE}/src/page.html`)
  .replace("/*{{REAL}}*/", () => [fonts, tokens, overlays].join("\n"))
  .replace("/*{{CLASSIC}}*/", () => classic)
  .replace("/*{{PAGE}}*/", () => rd(`${HERE}/src/page.css`))
  .replace("/*{{JS}}*/", () => `const AUDIO = ${JSON.stringify(AUDIO)};\nconst MAP = "${uri(`${HERE}/src/map-stone.jpg`)}";\n${js}`);
fs.writeFileSync(`${HERE}/index.html`, html);
console.log("index.html", (html.length / 1048576).toFixed(2), "MB,", Object.keys(AUDIO).length, "cues");
