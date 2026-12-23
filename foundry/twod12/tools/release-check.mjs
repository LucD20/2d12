#!/usr/bin/env node
// A3 + lightweight B3 lint: Pre-release, branch, Book <-> Foundry card-sync, and dead-code hygiene guard.
// Usage:
//   node foundry/twod12/tools/release-check.mjs             # fast local release + card + hygiene checks
//   node foundry/twod12/tools/release-check.mjs --check-gh  # also check GitHub release & Latest status
//   node foundry/twod12/tools/release-check.mjs --full      # also run book/ruler/test.mjs + Foundry hygiene tests

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const THIS_FILE = fileURLToPath(import.meta.url);
const TOOLS_DIR = path.dirname(THIS_FILE);
export const SYS_ROOT = path.resolve(TOOLS_DIR, "..");
export const REPO_ROOT = path.resolve(SYS_ROOT, "../..");

const VALID_FREQ = new Set(["at-will", "turn", "round", "encounter", "daily"]);

/** 1. Check system.json version parity with docs/reference.md changelog & manifest URLs. */
export function checkVersionParity(sysRoot = SYS_ROOT) {
  const errors = [], warnings = [];
  const sysPath = path.join(sysRoot, "system.json");
  const refPath = path.join(sysRoot, "docs/reference.md");
  const sys = JSON.parse(fs.readFileSync(sysPath, "utf8"));
  const version = String(sys.version ?? "").trim();

  if (!/^\d+\.\d+\.\d+$/.test(version)) errors.push(`system.json version "${version}" is not valid semver`);
  if (!String(sys.manifest ?? "").includes("/releases/latest/download/system.json")) {
    warnings.push(`system.json manifest URL does not point to /releases/latest/download/system.json`);
  }

  const refText = fs.existsSync(refPath) ? fs.readFileSync(refPath, "utf8") : "";
  const re = new RegExp(`^- \\*\\*v${version.replace(/\./g, "\\.")}\\b`, "m");
  if (!re.test(refText)) {
    warnings.push(`docs/reference.md has no "- **v${version}" changelog entry yet (release.yml reads release notes from it)`);
  }

  return { ok: errors.length === 0, version, errors, warnings };
}

/** 2. Check generated files (checklist.json & module/basic-data.mjs) via their --check scripts. */
export function checkGeneratedFiles(sysRoot = SYS_ROOT) {
  const errors = [], info = [];
  for (const [label, script] of [
    ["checklist.json", "tools/build-checklist.mjs"],
    ["module/basic-data.mjs", "tools/gen-basic.mjs"]
  ]) {
    const r = spawnSync(process.execPath, [script, "--check"], { cwd: sysRoot, encoding: "utf8" });
    const out = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim();
    if (r.status !== 0) errors.push(`${label} stale: ${out}`);
    else info.push(out || `${label} OK`);
  }
  return { ok: errors.length === 0, errors, info };
}

/** 3. Check git branch against release.yml triggers and optionally check GitHub releases. */
export function checkBranchAndRelease(repoRoot = REPO_ROOT, { version = "", checkGh = false } = {}) {
  const warnings = [], info = [];
  const br = spawnSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd: repoRoot, encoding: "utf8" });
  const branch = (br.stdout ?? "").trim();
  const triggersRelease = branch === "main" || branch.startsWith("pack-");
  info.push(`branch: ${branch} (${triggersRelease ? "triggers release.yml" : "does NOT trigger release.yml"})`);
  if (!triggersRelease) warnings.push(`branch "${branch}" will not trigger .github/workflows/release.yml on push (only main and pack-* do)`);

  if (checkGh && version) {
    const exists = spawnSync("gh", ["release", "view", `v${version}`], { cwd: repoRoot, encoding: "utf8" });
    if (exists.status === 0) {
      warnings.push(`GitHub release v${version} ALREADY EXISTS — pushing without bumping system.json will skip publishing`);
    } else {
      info.push(`GitHub release v${version} does not exist yet (ready to publish on bump/push)`);
    }
    const latest = spawnSync("gh", ["release", "list", "-L", "1"], { cwd: repoRoot, encoding: "utf8" });
    if (latest.status === 0 && latest.stdout?.trim()) info.push(`GitHub Latest: ${latest.stdout.trim()}`);
  }
  return { ok: true, branch, warnings, info };
}

/** Collect known condition keys from twod12.mjs CONFIG.statusEffects. */
function loadKnownConditions(sysRoot = SYS_ROOT) {
  const out = new Set(["lingering"]);
  const p = path.join(sysRoot, "module/twod12.mjs");
  if (!fs.existsSync(p)) return out;
  const txt = fs.readFileSync(p, "utf8");
  const blk = txt.match(/CONFIG\.statusEffects\s*=\s*\[([\s\S]*?)\];/);
  if (blk) {
    for (const m of blk[1].matchAll(/\["([a-z0-9_-]+)"/gi)) out.add(m[1].toLowerCase());
  }
  // v0.0.631: a @Condition chip also applies an Effect of the packs by its name (effects.mjs conditionItem: Hide's "hide (tier 3)")
  for (const pack of ["conditions", "effects"]) {
    const dir = path.join(sysRoot, "packs/_source", pack);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".json") && !f.startsWith("_"))) {
      try { const n = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")).name; if (n) out.add(String(n).toLowerCase()); } catch (e) { /* not an item */ }
    }
  }
  return out;
}

/** 4. Lightweight Book <-> Foundry card linter (zero card unification). */
export function lintCards(cards = [], { knownTraits = new Set(), knownConditions = new Set() } = {}) {
  const errors = [], warnings = [];
  for (const c of cards) {
    const label = `${c.name ?? "?"} (${c._file ?? "?"})`;

    // Frequency check
    if (c.frequency) {
      const fk = String(c.frequency).trim().toLowerCase();
      if (!VALID_FREQ.has(fk)) errors.push(`${label}: unknown frequency "${c.frequency}"`);
    }

    // Trait key check
    for (const t of c.traits ?? []) {
      const tk = String(t).trim().toLowerCase();
      if (knownTraits.size && !knownTraits.has(tk)) {
        warnings.push(`${label}: trait "${t}" not in TWOD12.traits`);
      }
    }

    // Scan text strings for unclosed [[links]] or @Tag[...] and unknown @Condition[key]
    const texts = [];
    const walk = v => {
      if (typeof v === "string") texts.push(v);
      else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === "object") Object.values(v).forEach(walk);
    };
    walk(c);

    for (const s of texts) {
      if (/\[\[(?:(?!\]\]).)*$/.test(s)) errors.push(`${label}: unclosed [[...]] link in "${s.slice(0, 60)}"`);

      if (/@(?:Condition|Move|Area|Roll|Save|Check)\[[^\]]*$/.test(s)) {
        errors.push(`${label}: unclosed @Tag[...] in "${s.slice(0, 60)}"`);
      }

      if (knownConditions.size) {
        for (const m of s.matchAll(/@Condition\[([a-z0-9_-]+)([^|\]]*)/gi)) {
          const ck = m[1].toLowerCase(), whole = (m[1] + m[2]).trim().toLowerCase();
          if (!knownConditions.has(ck) && !knownConditions.has(whole)) warnings.push(`${label}: @Condition[${m[1]}] not in CONFIG.statusEffects`);
        }
      }
    }
  }
  return { ok: errors.length === 0, checked: cards.length, errors, warnings };
}

/** 5. Verify every visible (`config: true`) setting/menu in module/*.mjs is classified in settingsui.mjs. */
export async function auditSettingsCoverage(sysRoot = SYS_ROOT) {
  const { SETTINGS_GROUPS } = await import(new URL("../module/settingsui.mjs", import.meta.url).href);
  const mapped = new Set(SETTINGS_GROUPS.flatMap(g => g.keys));
  const modDir = path.join(sysRoot, "module");
  const unmapped = [];
  let totalVisible = 0;

  for (const f of fs.readdirSync(modDir).filter(x => x.endsWith(".mjs")).sort()) {
    const txt = fs.readFileSync(path.join(modDir, f), "utf8");
    for (const m of txt.matchAll(/game\.settings\.register(Menu)?\s*\([^;]+;/g)) {
      const stmt = m[0];
      const isMenu = Boolean(m[1]);
      if (!isMenu && /config\s*:\s*false/.test(stmt)) continue;
      const km = stmt.match(/,\s*["'`]([A-Za-z0-9_${}.]+)["'`]/);
      if (!km) continue;
      const key = km[1];
      if (key.includes("${")) continue;   // dynamic keys like group_${g.key}
      if (key === "settingsWindow") continue;   // v0.0.801: the button that opens the 2d12 Settings window, not a setting
      totalVisible++;
      if (!mapped.has(key)) unmapped.push(`${key} (${f})`);
    }
  }
  return { ok: unmapped.length === 0, totalVisible, unmapped };
}

/** 6. Audit unreferenced module exports (reported as warnings so macro/console APIs don't false-fail). */
export function auditUnusedExports(repoRoot = REPO_ROOT) {
  const sysRoot = path.join(repoRoot, "foundry/twod12");
  const modDir = path.join(sysRoot, "module");
  const scanDirs = [
    modDir,
    path.join(sysRoot, "tools"),
    path.join(sysRoot, "templates"),
    path.join(repoRoot, "book/ruler/core")
  ];

  const allFiles = [];
  const collect = d => {
    if (!fs.existsSync(d)) return;
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) {
        if (ent.name !== "node_modules") collect(full);
      } else if (/\.(mjs|js|hbs)$/.test(ent.name)) {
        allFiles.push({ full, txt: fs.readFileSync(full, "utf8") });
      }
    }
  };
  for (const d of scanDirs) collect(d);

  const unused = [];
  for (const f of fs.readdirSync(modDir).filter(x => x.endsWith(".mjs")).sort()) {
    const full = path.join(modDir, f);
    const txt = fs.readFileSync(full, "utf8");
    for (const m of txt.matchAll(/^export\s+(?:async\s+)?(?:function|const|class)\s+([A-Za-z0-9_]+)/gm)) {
      const sym = m[1];
      const re = new RegExp(`\\b${sym}\\b`);
      const usedElsewhere = allFiles.some(af => af.full !== full && re.test(af.txt));
      if (!usedElsewhere) unused.push(`${f}: ${sym}`);
    }
  }
  return { unused };
}

/** 7. Audit font files in foundry/twod12/fonts/ against modular CSS & JS modules (resolving @font-face families). */
export function auditOrphanFonts(sysRoot = SYS_ROOT) {
  const fontDir = path.join(sysRoot, "fonts");
  if (!fs.existsSync(fontDir)) return { orphans: [] };
  const fonts = fs.readdirSync(fontDir).filter(f => /\.(woff2?|ttf|otf)$/i.test(f));

  const cssDir = path.join(sysRoot, "styles");
  const modDir = path.join(sysRoot, "module");
  const sysCss = fs.existsSync(path.join(cssDir, "system.css")) ? fs.readFileSync(path.join(cssDir, "system.css"), "utf8") : "";
  const fileToFamily = new Map();
  for (const m of sysCss.matchAll(/@font-face\s*\{([^}]+)\}/g)) {
    const fam = m[1].match(/font-family\s*:\s*["']?([^;"']+)/i)?.[1]?.trim();
    const url = m[1].match(/fonts\/([^"')]+)/i)?.[1]?.trim();
    if (fam && url) fileToFamily.set(url, fam);
  }

  const stripComments = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const corpus = [
    ...fs.readdirSync(cssDir).filter(f => f.endsWith(".css") && f !== "system.css").map(f => stripComments(fs.readFileSync(path.join(cssDir, f), "utf8"))),
    ...fs.readdirSync(modDir).filter(f => f.endsWith(".mjs")).map(f => stripComments(fs.readFileSync(path.join(modDir, f), "utf8")))
  ].join("\n");

  const orphans = fonts.filter(f => {
    if (corpus.includes(f)) return false;
    const fam = fileToFamily.get(f);
    return !fam || !corpus.includes(fam);
  });
  return { orphans };
}

/** Main CLI runner. */
/**
 * v0.0.616 (Lucas, checklist v0.0.615: "I saw dirty trick mentioned, it is deprecated"; it was in a test's Do line): every bold name in the
 * Setup and Do lines of foundry/to-test.md is a compendium document (a PC by its first name: "Aveline" for "Aveline (Human Paladin, ...)") or one of the
 * words of the system's windows below. Reads the built packs (packs/_source): without them it can't check (a warning).
 */
const CHECKLIST_WORDS = new Set(["Conditions", "Guard", "When it works", "Ends", "Stacking & Exclusivity", "Details", "Effects", "Test checklist"]);
export function checklistNames(md, names) {
  const known = new Set([...names].flatMap(n => [n, String(n).replace(/\s*\(.*$/, "").trim()]));
  const unknown = new Map();   // a plural ("Orc Warriors") names its document
  for (const line of String(md ?? "").split("\n")) {
    if (!/^(Do|Setup):/.test(line)) continue;
    for (const m of line.matchAll(/\*\*([^*]+)\*\*/g)) if (!known.has(m[1]) && !known.has(m[1].replace(/s$/, "")) && !CHECKLIST_WORDS.has(m[1])) unknown.set(m[1], (unknown.get(m[1]) ?? 0) + 1);
  }
  return [...unknown.keys()];
}
function packNames(sysRoot = SYS_ROOT) {
  const root = path.join(sysRoot, "packs", "_source"), out = new Set();
  if (!fs.existsSync(root)) return null;
  for (const d of fs.readdirSync(root)) for (const f of fs.readdirSync(path.join(root, d))) {
    try { const j = JSON.parse(fs.readFileSync(path.join(root, d, f), "utf8")); if (j.name) out.add(j.name); for (const i of j.items ?? []) if (i?.name) out.add(i.name); } catch (e) { /* not a document */ }
  }
  // v0.0.836: a compendium's own label ("Playtest Scenes") is a name a Do line can use
  try { for (const pk of JSON.parse(fs.readFileSync(path.join(sysRoot, "system.json"), "utf8")).packs ?? []) if (pk.label) out.add(pk.label); } catch (e) { /* no system.json */ }
  return out;
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const checkGh = args.has("--check-gh");
  const full = args.has("--full");
  let failed = false;

  const logSection = (tag, title, detail = "") => console.log(`[${tag}] ${title}${detail ? ` — ${detail}` : ""}`);

  // 1. Version parity
  const vp = checkVersionParity(SYS_ROOT);
  logSection(vp.ok ? "PASS" : "FAIL", `Version parity (v${vp.version})`);
  for (const e of vp.errors) { console.log(`  FAIL: ${e}`); failed = true; }
  for (const w of vp.warnings) console.log(`  WARN: ${w}`);

  // 2. Generated files
  const gf = checkGeneratedFiles(SYS_ROOT);
  logSection(gf.ok ? "PASS" : "FAIL", "Generated files", gf.info.join(" | "));
  for (const e of gf.errors) { console.log(`  FAIL: ${e}`); failed = true; }

  // 3. Branch & GitHub release
  const br = checkBranchAndRelease(REPO_ROOT, { version: vp.version, checkGh });
  logSection(br.warnings.length ? "WARN" : "PASS", "Branch & Release", br.info.join(" | "));
  for (const w of br.warnings) console.log(`  WARN: ${w}`);

  // 4. Lightweight Book <-> Foundry Card Lint
  const { TWOD12 } = await import(new URL("../module/config.mjs", import.meta.url).href);
  const { loadFoundryCards } = await import(new URL("../../../book/cards/load.mjs", import.meta.url).href);
  const knownTraits = new Set([
    ...Object.keys(TWOD12.traits ?? {}),
    ...Object.keys(TWOD12.actionTraits ?? {}),
    ...Object.keys(TWOD12.weaponTraits ?? {})
  ].map(k => k.toLowerCase()));
  const cl = lintCards(loadFoundryCards(), { knownTraits, knownConditions: loadKnownConditions(SYS_ROOT) });
  logSection(cl.ok ? "PASS" : "FAIL", `Card & link lint (${cl.checked} live cards, ${cl.warnings.length} warnings)`);
  for (const e of cl.errors) { console.log(`  FAIL: ${e}`); failed = true; }
  for (const w of cl.warnings.slice(0, 10)) console.log(`  WARN: ${w}`);
  if (cl.warnings.length > 10) console.log(`  ... and ${cl.warnings.length - 10} more card warnings`);

  // 4b. The checklist names only what the compendium has (v0.0.616)
  const pn = packNames(SYS_ROOT);
  if (!pn) logSection("WARN", "Checklist names", "packs not built (cd foundry && node twod12/tools/build-packs.mjs): not checked");
  else {
    const bad = checklistNames(fs.readFileSync(path.join(REPO_ROOT, "foundry", "to-test.md"), "utf8"), pn);
    logSection(bad.length ? "FAIL" : "PASS", "Checklist names (to-test.md Do lines)", bad.length ? `not in the compendium: ${bad.join(", ")}` : "every bold name is in the compendium");
    if (bad.length) failed = true;
  }

  // 5. Settings coverage
  const sc = await auditSettingsCoverage(SYS_ROOT);
  logSection(sc.ok ? "PASS" : "FAIL", `Settings UI coverage (${sc.totalVisible} visible settings)`);
  for (const u of sc.unmapped) { console.log(`  FAIL: unmapped setting in settingsui.mjs: ${u}`); failed = true; }

  // 6. Dead exports & orphan fonts (advisory warnings)
  const ue = auditUnusedExports(REPO_ROOT);
  logSection(ue.unused.length ? "INFO" : "PASS", `Export hygiene (${ue.unused.length} exports not imported outside their module)`);
  const of = auditOrphanFonts(SYS_ROOT);
  logSection(of.orphans.length ? "WARN" : "PASS", "Font asset hygiene", of.orphans.length ? `unreferenced: ${of.orphans.join(", ")}` : "all fonts referenced");

  // 7. Full gate
  if (full) {
    const r1 = spawnSync(process.execPath, ["book/ruler/test.mjs"], { cwd: REPO_ROOT, encoding: "utf8" });
    logSection(r1.status === 0 ? "PASS" : "FAIL", "Ruler self-test", (r1.stdout || r1.stderr || "").trim());
    if (r1.status !== 0) failed = true;

    const r2 = spawnSync(process.execPath, ["tools/tests/run.mjs", "t164", "t264", "t337", "t366", "t367", "t368", "t369"], { cwd: SYS_ROOT, encoding: "utf8" });
    logSection(r2.status === 0 ? "PASS" : "FAIL", "Foundry hygiene tests", (r2.stdout || r2.stderr || "").trim().split("\n").at(-1));
    if (r2.status !== 0) failed = true;
  }

  console.log(failed ? "\nrelease-check: FAILED" : "\nrelease-check: OK");
  if (failed) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === THIS_FILE) {
  main().catch(e => { console.error(e); process.exitCode = 1; });
}
