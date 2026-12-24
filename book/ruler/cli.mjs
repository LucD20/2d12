#!/usr/bin/env node
// Unified CLI for the live deterministic 2d12 Ruler.
// Usage:
//   node book/ruler/cli.mjs cards [name] [--who Paladin] [--def 13] [--save 1] [--mod 2] [--weapon Longsword] [--unread] [--draft file.json] [--json]
//   node book/ruler/cli.mjs verdict [name] [--who Paladin] [--weapon Longsword] [--mod 2] [--def 13] [--save 1] [--draft file.json]   (is it in its band?)
//   node book/ruler/cli.mjs turn [--weapon Longsword] [--mod 2] [--def 13]   (the plain PC's turn, what 1 AP is worth)
//   node book/ruler/cli.mjs weapons [--mod 2]   (what each weapon is worth)
//   node book/ruler/cli.mjs creature [name or rank] [--weapon Longsword]   (its turn, how long it lasts, its once-a-fight extra)
//   node book/ruler/cli.mjs conditions [--weapon Longsword] [--save 1]   (what a Condition is worth, in three fights)
//   node book/ruler/cli.mjs lineup ["Ash Priest, 2 wolf"] [--pcs 4] [--health 45.5]   (what a fight takes from the party; no line-up: the book's twelve)
//   node book/ruler/cli.mjs facts   (what Lucas's logs say, beside the Ruler)
//   node book/ruler/cli.mjs npc --rank standard [--hp mod] [--dmg mod] [--def mod] [--mod mod] [--speed 5] [--extra-dmg 0] [--extra-hp 0]
//   node book/ruler/cli.mjs encounter [--pcs 4] <cv1> <cv2> ...   (a Minion: its CV with an m, e.g. 30m or 40m)

import fs from "node:fs";
import process from "node:process";

import { buildNpc, evaluateEncounter } from "./core/bestiary.mjs";
import { parseEncounterInput, analyzeEncounter, aggregatePlaytests, formatPlaytestReport } from "./core/playtest.mjs";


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

/** Every live card's price (exact/): the whole report, one card in full, or the cards whose words no one has read. */
async function cmdCards(argv) {
  const { flags, pos } = parseFlags(argv), { build, markdown, detail, weaponTable } = await import("./exact/report.mjs"), { TARGET } = await import("./exact/cards.mjs");
  const allowed = ["who", "def", "save", "mod", "weapon", "unread", "draft", "json"], odd = Object.keys(flags).filter(k => !allowed.includes(k));
  if (odd.length) throw new Error(`no such option: --${odd.join(", --")}`);
  const card = pos.join(" "), opts = { target: { dc: flags.def ? whole("def", flags.def) : TARGET.dc, save: flags.save ? whole("save", flags.save) : TARGET.save }, mod: flags.mod ? whole("mod", flags.mod) : null, weapon: flags.weapon ? String(flags.weapon) : "" };
  const d = build({ card, who: flags.who ? String(flags.who) : "", draft: flags.draft ? String(flags.draft) : "", ...opts });
  if (d.cards.some(c => c.errors.length || c.unread)) process.exitCode = 1;
  if (flags.json) console.log(JSON.stringify(d.cards, null, 1));
  else if (flags.unread) console.log(d.cards.filter(c => c.unread).map(c => detail(c)).join("\n") || "Every card's words have been read.");
  else if (card) console.log(d.cards.map(c => detail(c)).join("\n"));
  else { console.log(markdown(d, { ...opts, part: !!(flags.who || flags.draft) })); if (!flags.who && !flags.draft) console.log(weaponTable(d, opts)); }
}

const whole = (k, v) => { if (!Number.isInteger(Number(v)) || v === true) throw new Error(`--${k} needs a whole number`); return Number(v); };
/** The verdicts, the plain turn and the weapons (exact/verdict.mjs, exact/turn.mjs). */
async function cmdWeigh(what, argv) {
  const { flags, pos } = parseFlags(argv), S = await import("./exact/say.mjs"), { TARGET } = await import("./exact/cards.mjs");
  const allowed = { verdict: ["who", "def", "save", "mod", "weapon", "draft"], turn: ["def", "mod", "weapon"], weapons: ["def", "mod"], creature: ["def", "save", "weapon"], conditions: ["save", "weapon"], lineup: ["pcs", "health"], facts: [] }[what], odd = Object.keys(flags).filter(k => !allowed.includes(k));
  if (odd.length) throw new Error(`no such option: --${odd.join(", --")}`);
  const target = { dc: flags.def ? whole("def", flags.def) : TARGET.dc, save: flags.save ? whole("save", flags.save) : TARGET.save }, mod = flags.mod ? whole("mod", flags.mod) : null, weapon = flags.weapon ? String(flags.weapon) : "";
  if (what === "turn") console.log(S.sayTurns({ weapon, target, mod: mod ?? 2 }));
  else if (what === "weapons") console.log(S.sayWeapons({ target, mod: mod ?? 2 }));
  else if (what === "creature") console.log(S.sayCreatures({ name: pos.join(" "), target, ...(weapon ? { weapon } : {}) }));
  else if (what === "facts") console.log(S.sayFacts());
  else if (what === "lineup") console.log(S.sayLineups({ text: pos.join(" "), ...(flags.pcs ? { pcs: Number(flags.pcs) } : {}), ...(flags.health ? { health: Number(flags.health) } : {}) }));
  else if (what === "conditions") console.log(S.sayConditions({ save: target.save, ...(weapon ? { weapon } : {}) }));
  else { const card = pos.join(" "), d = S.verdicts({ card, who: flags.who ? String(flags.who) : "", draft: flags.draft ? String(flags.draft) : "", target, weapon, mod }); if (d.errors.length) process.exitCode = 1; console.log(S.sayVerdicts(d, { target, full: !!card })); }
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
if (sub === "cards" || sub === "card") await cmdCards(rest).catch(e => { console.error(e.message); process.exitCode = 1; });
else if (["verdict", "turn", "weapons", "creature", "conditions", "lineup", "facts"].includes(sub)) await cmdWeigh(sub, rest).catch(e => { console.error(e.message); process.exitCode = 1; });
else if (sub === "npc") cmdNpc(rest);
else if (sub === "encounter") cmdEncounter(rest);
else if (sub === "analyze") cmdAnalyze(rest);
else {
  console.log("2d12 Deterministic Ruler CLI");
  console.log("  node book/ruler/cli.mjs cards [name] [--who Paladin] [--def 13] [--save 1] [--mod 2] [--weapon Longsword] [--unread] [--draft file.json] [--json]");
  console.log("  node book/ruler/cli.mjs verdict [name] [--who Paladin] [--weapon Longsword] [--mod 2] [--def 13] [--save 1] [--draft file.json]");
  console.log("  node book/ruler/cli.mjs turn [--weapon Longsword] [--mod 2] [--def 13]");
  console.log("  node book/ruler/cli.mjs weapons [--mod 2]");
  console.log("  node book/ruler/cli.mjs creature [name or rank]");
  console.log("  node book/ruler/cli.mjs conditions");
  console.log("  node book/ruler/cli.mjs lineup [\"3 standard, 2 grunt\"] [--pcs 4] [--health 45.5]");
  console.log("  node book/ruler/cli.mjs facts");
  console.log("  node book/ruler/cli.mjs npc --rank standard [--hp mod] [--dmg mod] [--def mod] [--mod mod] [--speed 5]");
  console.log("  node book/ruler/cli.mjs encounter [--pcs 4] <cv1> <cv2> ... (a Minion: 30m, 40m)");
  console.log("  node book/ruler/cli.mjs analyze <log1.json> [log2 ...] [--fight 1] [--cvs 100,100,100] [--pcs 4]");
}
