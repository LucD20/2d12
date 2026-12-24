#!/usr/bin/env node
// Unified CLI for the live deterministic 2d12 Ruler.
// Usage:
//   node book/ruler/cli.mjs card [name|--all] [--def 13] [--mod 2] [--esc 1] [--weapon "Longsword"]   (default weapon: the card's own, else its class's)
//   node book/ruler/cli.mjs npc --rank standard [--hp mod] [--dmg mod] [--def mod] [--mod mod] [--speed 5] [--extra-dmg 0] [--extra-hp 0]
//   node book/ruler/cli.mjs encounter [--pcs 4] <cv1> <cv2> ...   (a Minion: its CV with an m, e.g. 30m or 40m)
//   node book/ruler/cli.mjs report

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import { evaluateCard, evaluateAllCards, loadLiveActionCards } from "./core/cards.mjs";
import { buildNpc, evaluateEncounter, RANKS, RIDER_MARGINS } from "./core/bestiary.mjs";
import { dieStats, rollOdds } from "./core/dice.mjs";
import { parseEncounterInput, analyzeEncounter, aggregatePlaytests, formatPlaytestReport } from "./core/playtest.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const pct = x => `${Math.round(x * 1000) / 10}%`;
const num = x => (x === null || x === undefined ? "—" : String(Math.round(x * 100) / 100));

function parseFlags(argv) {
  const flags = {}, pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) { flags[k] = next; i++; }
      else flags[k] = true;
    } else pos.push(a);
  }
  return { flags, pos };
}

/** The card table (CLI and report): weapon, EV for all targets, per target, per AP, and the At-will repeat. */
function cardTable(rows) {
  const out = ["| File | Card | Weapon | Ver | AP | EV | Per target | DE/AP | Ex% | Repeat (Doomed) |", "|---|---|---|---|---:|---:|---:|---:|---:|---:|"];
  for (const c of rows) {
    for (const v of c.versions) {
      if (v.ev <= 0) continue;
      const rep = v.repeatEv !== null ? `${num(v.repeatEv)} (${num(v.repeatDePerAp)}/AP)` : "—";
      out.push(`| ${c.file} | ${c.name}${c.area ? " [Area×2]" : ""} | ${c.usesWeapon ? c.weapon : "—"} | ${v.label} | ${v.ap} | ${num(v.ev)} | ${num(v.perTarget)} | ${num(v.dePerAp)} | ${v.explosionShare}% | ${rep} |`);
    }
  }
  return out;
}

function cmdCard(argv) {
  const { flags, pos } = parseFlags(argv);
  const opts = {
    mod: Number(flags.mod ?? 2),
    dc: Number(flags.def ?? flags.dc ?? 13),
    esc: Number(flags.esc ?? 1),
    weapon: flags.weapon ? String(flags.weapon) : "",
    areaTargets: Number(flags.targets ?? 2)
  };
  if (flags.all || !pos.length) {
    const rows = evaluateAllCards(opts);
    console.log(`Live Stage 0 cards (Mod +${opts.mod}, DC ${opts.dc}, Esc ${opts.esc}, Weapon ${opts.weapon || "the card's or its class's"}):\n`);
    for (const l of cardTable(rows)) console.log(l);
    return;
  }
  const q = pos.join(" ").toLowerCase();
  const match = loadLiveActionCards().find(c => c.name.toLowerCase().includes(q));
  if (!match) {
    console.error(`No live card matching "${pos.join(" ")}"`);
    process.exitCode = 1;
    return;
  }
  const res = evaluateCard(match, opts);
  console.log(`${res.name} (${res.file}) — ${res.frequency}${res.area ? " [Area]" : ""}${res.save ? " [Save]" : ""}${res.usesWeapon ? ` · ${res.weapon}` : ""}`);
  for (const v of res.versions) {
    const o = v.odds;
    console.log(`  ${v.label} (${v.ap} AP): EV ${num(v.ev)} (${num(v.dePerAp)}/AP) | Ex +${num(v.explosionBonus)} (${v.explosionShare}%) | T1 ${pct(o.p1)} / T2 ${pct(o.p2)} / T3 ${pct(o.p3)} (Crit ${pct(o.pCrit)})`);
    if (v.repeatEv !== null) console.log(`    Repeat (Doomed): EV ${num(v.repeatEv)} (${num(v.repeatDePerAp)}/AP)`);
  }
}

function cmdNpc(argv) {
  const { flags } = parseFlags(argv);
  const res = buildNpc({
    rank: flags.rank ?? "standard",
    hp: flags.hp ?? "moderate",
    dmg: flags.dmg ?? "moderate",
    def: flags.def ?? "moderate",
    ad: flags.ad ?? null,
    wd: flags.wd ?? null,
    mod: flags.mod ?? "moderate",
    arms: flags.arms ?? null,
    power: flags.power ?? null,
    speed: flags.speed ?? null,
    extraDmg: Number(flags["extra-dmg"] ?? 0),
    extraHp: Number(flags["extra-hp"] ?? 0)
  });
  console.log(`${res.rank} — CV ${res.cv} (raw ${res.rawCv}) | AP ${res.ap}`);
  console.log(`  Health: ${res.hp !== null ? `${res.hp} HP` : `${res.ticks} Ticks`} | AD ${res.ad} / WD ${res.wd} | Arms +${res.arms} / Power +${res.power} | Speed ${res.speed}`);
  console.log(`  Damage target: ${res.dmgPerTurn}/turn (~${res.dmgPerFight}/fight)`);
}

function cmdEncounter(argv) {
  const { flags, pos } = parseFlags(argv);
  const nPcs = Number(flags.pcs ?? 4);
  // "30m" / "40m" marks a Minion of that CV; a bare 30 is a Minion too (as the system reads it).
  const cvs = pos.map(t => { const m = /^(\d+(?:\.\d+)?)m$/i.exec(t); return m ? { cv: Number(m[1]), minion: true } : Number(t); })
    .filter(x => (typeof x === "object" ? x.cv > 0 : Number.isFinite(x) && x > 0));
  if (!cvs.length) {
    console.error("Provide enemy CVs, e.g.: node book/ruler/cli.mjs encounter --pcs 4 100 100 100");
    process.exitCode = 1;
    return;
  }
  const res = evaluateEncounter(cvs, nPcs);
  console.log(`Encounter (${res.enemyCount} enemies vs ${res.nPcs} PCs): Score ${res.score} · ${res.band}`);
  console.log(`  Total CV ${res.totalCv} (${res.cvPerPc} CV/PC) | Est. party Health share ~${Math.round(res.estHealthShare * 100)}%`);
}

function buildReportMarkdown() {
  const lines = [];
  lines.push("# 2d12 Deterministic Ruler — Current Snapshot", "");
  lines.push("Generated by `node book/ruler/cli.mjs report` using Foundry's live `calc.mjs` and `roundrules.mjs` math (4 AP end-of-turn, 3-tick Minions, 1/3 Rally, Chapter 14 3-rating Bestiary & Encounter Score).", "");

  lines.push("## 1. 2d12 Roll Odds (Mod +2 vs Defense)");
  lines.push("| Defense | Tier 1 | Tier 2 | Tier 3 | Crit | Favored T3 | Doomed T3 |");
  lines.push("|---:|---:|---:|---:|---:|---:|---:|");
  for (const dc of [11, 12, 13, 14, 15, 16]) {
    const n = rollOdds({ mod: 2, dc });
    const f = rollOdds({ mod: 2, dc, state: "favored" });
    const d = rollOdds({ mod: 2, dc, state: "doomed" });
    lines.push(`| ${dc} | ${pct(n.p1)} | ${pct(n.p2)} | ${pct(n.p3)} | ${pct(n.pCrit)} | ${pct(f.p3)} | ${pct(d.p3)} |`);
  }

  lines.push("", "## 2. Exploding Dice Reference (`dN!`)");
  lines.push("| Die | Plain Mean | Exploding Mean (`!`) | Bonus / Die | Expected Explosions / Die |");
  lines.push("|---|---:|---:|---:|---:|");
  for (const s of [4, 6, 8, 10, 12]) {
    const ds = dieStats(s, true);
    lines.push(`| d${s}! | ${ds.base} | ${ds.mean} | +${ds.explosionBonus} | ${Math.round(ds.expectedExplosions * 1000) / 10}% |`);
  }

  lines.push("", "## 3. Stage 0 Bestiary Ranks & Sample Encounters (4 PCs)");
  lines.push("| Rank | Base CV | AP | Health / Ticks | AD / WD | Arms / Power | Target Dmg/Turn |");
  lines.push("|---|---:|---:|---|---:|---:|---:|");
  for (const r of Object.values(RANKS)) {
    lines.push(`| ${r.label} | ${r.cv} | ${r.ap} | ${r.hp !== null ? `${r.hp} HP` : `${r.ticks} Ticks`} | ${r.def} | +${r.mod} | ${r.dmgPerTurn} |`);
  }

  lines.push("", "| Line-up (vs 4 PCs) | Score | Band | Total CV |");
  lines.push("|---|---:|---|---:|");
  const samples = [
    ["2 Standards", [100, 100]],
    ["3 Standards (Normal benchmark)", [100, 100, 100]],
    ["4 Standards", [100, 100, 100, 100]],
    ["3 Standards + 2 Grunts", [100, 100, 100, 50, 50]],
    ["1 Elite + 2 Standards", [200, 100, 100]],
    ["8 Minions (overflow 0.15 past 4)", [30, 30, 30, 30, 30, 30, 30, 30]]
  ];
  for (const [label, cvs] of samples) {
    const e = evaluateEncounter(cvs, 4);
    lines.push(`| ${label} | ${e.score} | **${e.band}** | ${e.totalCv} |`);
  }

  lines.push("", "## 4. Condition Rider Damage Margins (Chapter 14)");
  lines.push("| Condition | Margin (1 PC, pre-hit-chance) |");
  lines.push("|---|---:|");
  for (const [k, v] of Object.entries(RIDER_MARGINS)) lines.push(`| ${k} | ${v} |`);

  lines.push("", "## 5. Live Stage 0 Action & Spell Cards (Mod +2, DC 13, Esc 1; NPC Saves +2)");
  lines.push("Weapon: a Technique's own, else its class's (Paladin Longsword, Archer Hunting Bow, Scoundrel Dirk), else the Arming Sword. A Critical is Tier 3 plus the card's Critical row, when the row deals damage. Riders (conditions, movement) are not counted. An Area card counts 2 targets (Chapter 14).", "");
  lines.push(...cardTable(evaluateAllCards({ mod: 2, dc: 13, esc: 1 })));
  lines.push("");
  return lines.join("\n");
}

function cmdReport() {
  const md = buildReportMarkdown();
  const outPath = path.join(HERE, "current-report.md");
  fs.writeFileSync(outPath, md, "utf8");
  console.log(`Wrote ${outPath} (${md.split("\n").length} lines)`);
}

function cmdAnalyze(argv) {
  const { flags, pos } = parseFlags(argv);
  if (!pos.length) {
    console.error("Provide one or more Encounter Log JSON files:\n  node book/ruler/cli.mjs analyze <file1> [file2 ...] [--fight 1] [--cvs 100,100,100] [--pcs 4]");
    process.exitCode = 1;
    return;
  }
  const enemyCvs = flags.cvs ? String(flags.cvs).split(",").map(Number).filter(n => Number.isFinite(n) && n > 0) : null;
  const nPcs = flags.pcs ? Number(flags.pcs) : null;
  const only = flags.fight ? Number(flags.fight) : null, results = [], errors = [];
  for (const fp of pos) {
    try {
      parseEncounterInput(fs.readFileSync(fp, "utf8")).forEach((enc, k) => {
        if (only && k + 1 !== only) return;
        try { results.push(analyzeEncounter(enc, { enemyCvs, nPcs })); } catch (e) { errors.push(`${fp}, fight ${k + 1} (${enc.title}): ${e.message}`); }
      });
      if (only && !results.length && !errors.length) errors.push(`${fp}: it has no fight ${only}`);
    } catch (e) { errors.push(`${fp}: ${e.message}`); }
  }
  if (errors.length) { console.log(`**NOT READ (${errors.length}):**\n${errors.map(e => `- ${e}`).join("\n")}\n`); process.exitCode = 1; }
  if (results.length) console.log(results.length === 1 ? formatPlaytestReport(results[0]) : formatPlaytestReport(aggregatePlaytests(results)));
}

const [sub, ...rest] = process.argv.slice(2);
if (sub === "card") cmdCard(rest);
else if (sub === "npc") cmdNpc(rest);
else if (sub === "encounter") cmdEncounter(rest);
else if (sub === "report") cmdReport();
else if (sub === "analyze") cmdAnalyze(rest);
else {
  console.log("2d12 Deterministic Ruler CLI");
  console.log("  node book/ruler/cli.mjs card [name|--all] [--def 13] [--mod 2] [--esc 1] [--weapon Longsword]");
  console.log("  node book/ruler/cli.mjs npc --rank standard [--hp mod] [--dmg mod] [--def mod] [--mod mod] [--speed 5]");
  console.log("  node book/ruler/cli.mjs encounter [--pcs 4] <cv1> <cv2> ... (a Minion: 30m, 40m)");
  console.log("  node book/ruler/cli.mjs analyze <log1.json> [log2 ...] [--fight 1] [--cvs 100,100,100] [--pcs 4]");
  console.log("  node book/ruler/cli.mjs report");
}
