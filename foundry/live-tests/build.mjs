// Joins the runner and the recipes into dist/2d12-live-tests.js: one ES module that imports nothing, which the macro fetches. Plain node, nothing to install.
//   node build.mjs            writes it (after reading every recipe: a mistake in one stops the build)
//   node build.mjs --out F    writes it to F and leaves dist as it is (smoke.mjs proves that one)
//   node build.mjs --check    writes nothing: says if dist is behind the sources (exit code 1)
//   node build.mjs --claims F also lists the claims of F (lines "A <id>#<n> SCRIPT|LOOK|PLAYER ...") that no recipe has
//   node build.mjs --demo     keeps recipes-demo.mjs in; by itself it goes in only while the recipe files are all empty
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)), outAt = process.argv.indexOf("--out"), OUT = outAt > 0 ? path.resolve(process.argv[outAt + 1]) : path.join(here, "dist", "2d12-live-tests.js"), GROUPS = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];
const read = f => fs.readFileSync(path.join(here, f), "utf8").replace(/\r\n/g, "\n");
const problems = [];

/** A module as a function that returns its exports. It may export at the start of a line (const, let, function, class, default) and import nothing. */
function wrap(file) {
  const src = read(file), names = [];
  if (/^\s*import\s*(?:[\w{*"'])/m.test(src)) problems.push(`${file}: a static import; the bundle can't have one (t.system(name) loads a module of the system)`);
  let out = src.replace(/^export\s+default\s+/gm, "__x.default = ").replace(/^export\s+((?:async\s+)?(?:const|let|function\*?|class)\s+)([\w$]+)/gm, (m, k, n) => { names.push(n); return k + n; });
  if (/^export\b/m.test(out)) problems.push(`${file}: an export this build can't read: ${/^export\b.*$/m.exec(out)[0].slice(0, 80)}`);
  if (!out.endsWith("\n")) out += "\n";
  return `/* ======== ${file} */ (() => { const __x = {};\n${out}${names.length ? `Object.assign(__x, { ${names.join(", ")} });\n` : ""}return __x; })()`;
}

async function build() {
  const load = async f => (await import(`${pathToFileURL(path.join(here, f)).href}?${Date.now()}`)).default ?? {};
  const files = GROUPS.map(g => `recipes-${g}.mjs`), sets = await Promise.all(files.map(load)), empty = sets.every(s => !Object.keys(s).length);
  if (empty || process.argv.includes("--demo")) { files.push("recipes-demo.mjs"); sets.push(await load("recipes-demo.mjs")); }
  const all = {};
  sets.forEach((s, i) => { for (const [id, r] of Object.entries(s)) { if (id in all) problems.push(`${files[i]}: ${id} is in two files`); all[id] = r; } });
  const { readRecipes } = await import(pathToFileURL(path.join(here, "runner.mjs")).href), passed = JSON.parse(read("passed.json")), book = readRecipes(all, passed); problems.push(...book.wrong);
  const body = `const RUNNER = ${wrap("runner.mjs")};\nconst SETS = [\n${files.map(wrap).join(",\n")}\n];\n`;
  const mark = createHash("sha256").update(body + JSON.stringify(passed)).digest("hex").slice(0, 10);
  const text = `// Made by foundry/live-tests/build.mjs from runner.mjs and ${files.join(", ")}: don't edit it here.\n${body}export const built = "${mark}";\nexport const recipes = Object.assign({}, ...SETS.map(s => s.default));\nexport const runner = RUNNER;\nexport const passed = ${JSON.stringify(passed)};\nexport const start = () => RUNNER.start({ recipes, built, passed });\nexport default start;\n`;
  return { text, mark, book, files };
}

const { text, mark, book, files } = await build(), parts = [...book.byKey.values()], count = k => parts.filter(p => p.kind === k).length;
const at = process.argv.indexOf("--claims");
if (at > 0) {
  const want = fs.readFileSync(process.argv[at + 1], "utf8").split("\n").map(l => /^[A-I]\s+(\S+#\S+)\s+(SCRIPT|LOOK|PLAYER)\b/.exec(l)).filter(Boolean).map(m => [m[1], { SCRIPT: "auto", LOOK: "look", PLAYER: "player" }[m[2]]]);
  const have = new Map(); for (const p of parts) have.set(`${p.claim} ${p.kind}`, (have.get(`${p.claim} ${p.kind}`) ?? 0) + 1);
  const need = new Map(); for (const [c, k] of want) need.set(`${c} ${k}`, (need.get(`${c} ${k}`) ?? 0) + 1);
  const less = [...need].filter(([k, n]) => (have.get(k) ?? 0) < n); console.log(`${want.length} claims listed, ${less.length} with fewer parts than lines:`); for (const [k, n] of less) console.log(`  ${k}: ${have.get(k) ?? 0} of ${n}`);
}
if (problems.length) { console.error(`Not built:\n  ${problems.join("\n  ")}`); process.exit(1); }
const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "", line = `${files.length} recipe files, ${book.tests.length} tests, ${parts.length} parts (${count("auto")} auto, ${count("look")} look, ${count("player")} player), ${Math.round(text.length / 1024)} KB, ${mark}`;
if (process.argv.includes("--check")) { if (now !== text) { console.error(`dist is behind the sources: run node build.mjs (${line})`); process.exit(1); } console.log(`dist is up to date: ${line}`); }
else { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, text); console.log(`${path.relative(here, OUT)} written: ${line}`); }
