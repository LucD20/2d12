// The two maps (2026-12-26, steps 6 and 7 of the restructure). foundry/module-map.md: one line for each file of foundry/twod12/module/.
// foundry/mockups/README.md: what each mockup decided.
//   node tools/maps.mjs             drops the module map's lines of deleted files and adds one for each new file, under "Not placed yet"
//   node tools/maps.mjs --check     writes nothing; exit 1 when the module map and the folder differ, a file is there twice, a line is over 170 characters, or
//                                   the mockups' index names something that isn't there
//   node tools/maps.mjs --mockups   lists the mockups with no line yet (never an error: a round in progress may have none)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), MAP = path.join(ROOT, "foundry/module-map.md"), DIR = path.join(ROOT, "foundry/twod12/module"), NEW = "## Not placed yet";
const files = fs.readdirSync(DIR).filter(f => f.endsWith(".mjs")).sort(), text = fs.readFileSync(MAP, "utf8").replace(/\r\n/g, "\n");
const nameOf = l => l.match(/^- `([\w-]+\.mjs)`: \S/)?.[1], lines = text.split("\n"), rows = lines.filter(l => l.startsWith("- ")), named = rows.map(nameOf);
const missing = files.filter(f => !named.includes(f)), gone = named.filter(n => n && !files.includes(n));
const MOCK = path.join(ROOT, "foundry/mockups"), index = new Set(fs.readFileSync(path.join(MOCK, "README.md"), "utf8").split(/\r?\n/).filter(l => l.startsWith("- `")).flatMap(l => [...l.split(" (2026-")[0].matchAll(/`([^`]+)`/g)].map(m => m[1])));
if (process.argv.includes("--mockups")) { const none = fs.readdirSync(MOCK, { withFileTypes: true }).map(e => e.name + (e.isDirectory() ? "/" : "")).filter(n => n !== "README.md" && !n.startsWith(".") && !index.has(n)); console.log(none.length ? "no line in foundry/mockups/README.md yet:\n" + none.join("\n") : `every mockup has its line (${index.size})`); process.exit(0); }
if (process.argv.includes("--check")) {
  const bad = [...missing.map(f => `${f} has no line`), ...gone.map(f => `${f} is in the map and not in module/`), ...named.filter((n, i) => n && named.indexOf(n) !== i).map(n => `${n} is there twice`),
    ...rows.filter(l => !nameOf(l)).map(l => `not a file's line: ${l.slice(0, 80)}`), ...rows.filter(l => l.length > 170).map(l => `over 170 characters: ${l.slice(0, 80)}`), ...[...index].filter(n => !fs.existsSync(path.join(MOCK, n))).map(n => `foundry/mockups/README.md names ${n}, which isn't there`)];
  console.log(bad.length ? `the maps are out of date (node tools/maps.mjs fixes the module map's list):\n${bad.join("\n")}` : "the module map has every file, and the mockups' index names only what is there");
  process.exit(bad.length ? 1 : 0);
}
// a new file's first words, to be rewritten by whoever adds it: its first comment without what is in parentheses
const words = f => { const t = fs.readFileSync(path.join(DIR, f), "utf8").split("\n").find(l => /^\s*(\/\/|\/\*)/.test(l)) ?? ""; let d = 0, s = ""; for (const c of t.replace(/^\s*\/[/*]+\s*/, "")) { if (c === "(") d++; if (!d) s += c; if (c === ")" && d) d--; } return s.replace(/^v[\d.]+\s*:?\s*/, "").replace(/\s+/g, " ").replace(/ ([:;,.])/g, "$1").replace(/^[\s:.,]+/, "").trim().slice(0, 110) || "say here what it does"; };
let out = lines.filter(l => !gone.includes(nameOf(l))).join("\n").replace(/\n+$/, "\n");
if (missing.length) { if (!out.includes("\n" + NEW + "\n")) out += `\n${NEW}\n`; out = out.replace(NEW + "\n", NEW + "\n" + missing.map(f => `- \`${f}\`: ${words(f)}\n`).join("")); }
out = out.replace(new RegExp(`\\n*${NEW}\\n+(?=## |$)`), "\n");   // an empty "Not placed yet" goes
if (out !== text) fs.writeFileSync(MAP, out);
console.log(`${files.length} files; added ${missing.length}${missing.length ? " (" + missing.join(", ") + "): write what each does" : ""}; dropped ${gone.length}`);
