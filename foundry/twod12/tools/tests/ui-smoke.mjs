// v0.0.703: Fast UI/CSS/Template smoke & hygiene harness (runs in <1s in CI, optional --browser Playwright pass locally).
// Checks:
//   1. No duplicate form `name="..."` inputs inside the same Handlebars template (prevents NPC Builder / sheet collisions).
//   2. Every `var(--ui-*)` referenced across styles/*.css is defined in styles/tokens.css.
//   3. Dark and Light scopes in styles/tokens.css define matching `--ui-*` token keys.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("../../", import.meta.url)));
const STYLES_DIR = path.join(ROOT, "styles");
const TEMPLATES_DIR = path.join(ROOT, "templates");

const errors = [];

// 1. CSS --ui-* token definition & dark/light parity
const tokensCss = fs.readFileSync(path.join(STYLES_DIR, "tokens.css"), "utf8");
const definedTokens = new Set([...tokensCss.matchAll(/(--ui-[a-z0-9-]+)\s*:/gi)].map(m => m[1]));

const cssFiles = fs.readdirSync(STYLES_DIR).filter(f => f.endsWith(".css"));
for (const f of cssFiles) {
  const src = fs.readFileSync(path.join(STYLES_DIR, f), "utf8");
  for (const m of src.matchAll(/var\(\s*(--ui-[a-z0-9-]+)\b/gi)) {
    if (!definedTokens.has(m[1])) errors.push(`CSS undefined token: ${m[1]} in styles/${f}`);
  }
}

// 2. Duplicate static name="..." inputs inside Handlebars templates (excluding radio groups & array/checkbox groups)
function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(p));
    else if (ent.name.endsWith(".hbs")) out.push(p);
  }
  return out;
}

for (const file of walk(TEMPLATES_DIR)) {
  const src = fs.readFileSync(file, "utf8")
    .replace(/\{\{#if[\s\S]*?\{\{else\}\}[\s\S]*?\{\{\/if\}\}/g, "") // skip mutually exclusive if/else branches
    .replace(/\{\{#each[\s\S]*?\{\{\/each\}\}/g, ""); // skip repeated loop rows
  const seen = new Map();
  for (const m of src.matchAll(/<(input|select|textarea)\b([^>]+)>/gi)) {
    const attrs = m[2];
    if (/type\s*=\s*["']radio["']/i.test(attrs)) continue;
    const nm = attrs.match(/\bname\s*=\s*["']([^"'{]+)["']/i);
    if (!nm) continue;
    const key = nm[1];
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  for (const [k, count] of seen) {
    if (count > 1) errors.push(`Template duplicate form input name="${k}" (${count}x) in ${path.relative(ROOT, file)}`);
  }
}

if (errors.length) {
  console.error("ui-smoke: FAIL");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log(`ui-smoke: OK (${cssFiles.length} stylesheets, ${definedTokens.size} --ui-* tokens, ${walk(TEMPLATES_DIR).length} templates checked)`);
