// The path alarm (2026-12-26, step 1 of the restructure Lucas asked for): node tools/check-paths.mjs [repo root] ; exit 1 when a path that fails silently today is wrong.
// Reads tracked files and new ones git doesn't ignore. Needs git. Nothing is written.
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { pathToFileURL } from "node:url";
const ROOT = path.resolve(process.argv[2] ?? "."), SYS = path.join(ROOT, "foundry/twod12");
const tracked = execFileSync("git", ["-C", ROOT, "ls-files", "-co", "--exclude-standard", "-z"], { maxBuffer: 1 << 28 }).toString().split("\0").filter(f => f && fs.existsSync(path.join(ROOT, f)));
const has = new Set(tracked), read = f => fs.readFileSync(path.join(ROOT, f), "utf8"), bad = [], info = [];
const check = (n, ok, msg) => { if (!ok) bad.push(`${n}: ${msg}`); };
// 1. every path in system.json, in the same letter case
const sys = JSON.parse(read("foundry/twod12/system.json"));
for (const p of [...sys.esmodules ?? [], ...sys.scripts ?? [], ...sys.styles ?? [], ...(sys.languages ?? []).map(l => l.path)]) check("system.json", has.has("foundry/twod12/" + p), `${p} isn't a tracked file`);
const { PACKS } = await import(pathToFileURL(path.join(SYS, "tools/content.mjs")));
const packNames = new Set(Array.isArray(PACKS) ? PACKS.map(p => p.name ?? p[0] ?? p) : Object.keys(PACKS));
for (const p of sys.packs ?? []) check("system.json", p.path.replace(/\/$/, "") === `packs/${p.name}` && packNames.has(p.name), `pack ${p.name}: ${p.path} isn't what build-packs.mjs writes`);
// 2. every systems/twod12/... string in the shipped code, templates and css
let strings = 0;
for (const f of tracked.filter(f => /^foundry\/twod12\/(module|templates|styles|lang)\//.test(f) && /\.(mjs|hbs|css|json|html)$/.test(f))) for (const m of read(f).matchAll(/systems\/(?:twod12|\$\{[^}]+\})\/([\w./-]+)/g)) {
  if (m[1].startsWith("packs/")) continue; strings++;
  const p = "foundry/twod12/" + m[1].replace(/[.]$/, ""); const dir = p.replace(/\/?$/, "/");
  check("runtime path", has.has(p) || tracked.some(t => t.startsWith(p.endsWith("/") ? p : dir)), `${f} names systems/twod12/${m[1]}`);
}
// 3. css url(../x)
for (const f of tracked.filter(f => /^foundry\/twod12\/styles\/.*\.css$/.test(f))) for (const m of read(f).matchAll(/url\(\s*["']?(\.\.?\/[^"')?#]+)/g)) check("css url", has.has(path.posix.join(path.posix.dirname(f), m[1])), `${f} names ${m[1]}`);
// 4. relative imports, static and import(), in every tracked script; links and pictures in the live Markdown. What was broken before the restructure is listed once in tools/known-broken.json
const KNOWN = has.has("tools/known-broken.json") ? new Set(JSON.parse(read("tools/known-broken.json"))) : new Set(), found = []; const dirs = new Set(); for (const f of tracked) { let d = path.posix.dirname(f); while (d !== "." && !dirs.has(d)) { dirs.add(d); d = path.posix.dirname(d); } }
let imports = 0, links = 0; const loose = (n, f, t) => { const k = `${n}: ${f} -> ${t}`; found.push(k); check(n, KNOWN.has(k), `${f} names ${t}`); };
const GEN = /^foundry\/twod12\/packs\//;
for (const f of tracked.filter(f => /\.(mjs|cjs|js)$/.test(f) && !/^(archive|foundry\/deprecated)\//.test(f))) { if (fs.statSync(path.join(ROOT, f)).size > 3e6) continue; for (const m of read(f).matchAll(/^\s*(?:import|export)\s[^;"'\n]*?from\s*["'](\.[^"']*)["']|^\s*import\s*["'](\.[^"']+)["']|(?<!["'`\w])import\(\s*["'](\.[^"'`$]+)["']\s*\)/gm)) { const t = (m[1] ?? m[2] ?? m[3]).split("?")[0]; imports++; const p = path.posix.join(path.posix.dirname(f), t); if (!has.has(p) && !GEN.test(p)) loose("import", f, t); } }
for (const f of tracked.filter(f => f.endsWith(".md") && !f.startsWith("archive/"))) for (const m of read(f).replace(/`[^`\n]*`/g, "").matchAll(/\]\(<?([^)\s>]+)>?\)/g)) { if (/^[a-z][\w+.-]*:|^[#/@]/i.test(m[1]) || !/[./]/.test(m[1])) continue; links++; const p = path.posix.join(path.posix.dirname(f), decodeURI(m[1].split(/[#?]/)[0])).replace(/\/$/, ""); if (!has.has(p) && !dirs.has(p)) loose("link", f, m[1]); }
if (process.argv.includes("--write-known")) { fs.mkdirSync(path.join(ROOT, "tools"), { recursive: true }); fs.writeFileSync(path.join(ROOT, "tools/known-broken.json"), JSON.stringify([...new Set(found)].sort(), null, 1) + "\n"); console.log(new Set(found).size + " broken before the restructure, listed in tools/known-broken.json"); process.exit(0); }
// 5. rule globs, the deny rule, .ignore: each must match a tracked file (or be on the short list of generated folders)
const GENERATED = [/^foundry\/twod12\/packs\//, /^foundry\/mockups\/build-choices\/built\//];
const rx = g => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*\/?/g, "\u0001").replace(/\*/g, "[^/]*").replace(/\u0001/g, ".*") + "$");
let globs = 0;
for (const f of tracked.filter(f => /^\.claude\/rules\/.*\.md$/.test(f))) { const fm = read(f).match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  const list = [...fm.matchAll(/^\s*-\s*"?([^"\n]+?)"?\s*$/gm)].map(m => m[1]); check("rule", list.length > 0, `${f} has no paths`);
  for (const g of list) { globs++; check("rule glob", GENERATED.some(r => r.test(g)) || tracked.some(t => rx(g).test(t)), `${f}: "${g}" matches no file`); } }
for (const d of JSON.parse(read(".claude/settings.json")).permissions?.deny ?? []) { const g = d.match(/^\w+\(\.?\/?(.+)\)$/)?.[1]; if (g) check("deny rule", tracked.some(t => rx(g).test(t)), `${d} matches no file`); }
for (const l of read(".ignore").split("\n").filter(l => l && !l.startsWith("#"))) { const g = l.replace(/^\//, ""); check(".ignore", tracked.some(t => rx(g.endsWith("/") ? g + "**" : g).test(t)), `${l} matches no file`); }
// 6. the two silent readers of the book: the card loader and the weapon groups
const cards = (await import(pathToFileURL(path.join(ROOT, "book/cards/load.mjs")))).loadFoundryCards(); const n = Array.isArray(cards) ? cards.length : Object.keys(cards).length;
check("cards", n >= 150, `book/cards/load.mjs returns ${n} cards (at least 150 expected)`);
const gear = has.has("book/rules-src/15-gear.md") ? read("book/rules-src/15-gear.md") : ""; const groups = new Set([...gear.matchAll(/^\|\s*[^|]+?\s*\|\s*(Swords|Knives|Shields|Picks|Axes|Hammers|Polearms|Bows|Crossbows|Firearms|Unarmed)\s*\|/gm)].map(m => m[1]));
check("weapon groups", groups.size >= 5, `15-gear.md gives ${groups.size} weapon groups to build-packs.mjs`);
// 7. the release's trigger, and tests nobody would run
const rel = read(".github/workflows/release.yml"); for (const m of rel.matchAll(/["' ](?:\.\/)?(foundry\/twod12\/[\w./-]+\.(?:json|md|mjs))/g)) check("release", has.has(m[1]), `release.yml names ${m[1]}`); for (const m of rel.matchAll(/--exclude '((?!packs|node_modules)[^']+)'/g)) check("release", dirs.has("foundry/twod12/" + m[1]), `release.yml leaves out ${m[1]}, which isn't there`); check("release", /paths:.*foundry\/twod12\/\*\*/.test(rel) && has.has("foundry/twod12/system.json"), "the trigger's path has no system.json");
const all = tracked.filter(f => /\/t\d+[a-z]?\.mjs$/.test(f) && f.startsWith("foundry/twod12/")); check("tests", all.every(f => /tools\/tests\/t\d+[a-z]?\.mjs$/.test(f)), "a test sits in a subfolder, where run.mjs doesn't look");
// 8. the documents every session starts from: a path in backticks must exist
const BASES = ["", "foundry/mockups/", "book/", "foundry/", "foundry/twod12/", "book/cards/", "foundry/twod12/docs/"]; let paths = 0;
for (const f of tracked.filter(f => /^(CLAUDE|HANDOFF|MASTER-PLAN)\.md$|^\.claude\/skills\/.*\.md$/.test(f))) for (const m of read(f).matchAll(/`([\w.-]+(?:\/[\w.-]+)+\.(?:md|mjs|py|json|html|sh|css))`/g)) { if (/NN|BRANCH/.test(m[1]) || m[1].startsWith("packs/")) continue; paths++; check("start document", BASES.some(b => has.has(b + m[1])), `${f} names ${m[1]}`); }
for (const f of ["CLAUDE.md", "HANDOFF.md", "MASTER-PLAN.md"]) for (const m of read(f).matchAll(/`((?:book|foundry|archive|docs|tools)\/[\w./-]*\/)`/g)) { const d = m[1].replace(/\/$/, ""); if (/NN/.test(d) ) continue; paths++; check("start document", dirs.has(d) || /^foundry\/twod12\/packs/.test(d), `${f} names the folder ${m[1]}`); }
// 9. old homes that must stay empty (filled in by each move)
const EMPTY = tracked.filter(f => /^tools\/moves\/.*\.json$/.test(f)).flatMap(f => JSON.parse(read(f)).empty);
for (const e of EMPTY) for (const t of tracked.filter(t => new RegExp(e).test(t))) check("old home", false, `${t} came back (a branch from before the move?)`);
console.log(`checked: ${strings} runtime paths, ${imports} imports, ${links} links, ${globs} rule globs, ${paths} paths in the start documents, ${n} cards, ${groups.size} weapon groups, ${all.length} tests`);
if (bad.length) { console.log(bad.length + " broken:\n" + bad.slice(0, 40).join("\n") + "\nFix the path. A line goes into tools/known-broken.json only when the path is missing on purpose."); process.exit(1); } console.log("every path holds");
