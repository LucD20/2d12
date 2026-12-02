// Playtest Log Analyzer & Explosion Die Impact Tracker (B1).
// Accepts BOTH Foundry Encounter Log JSON (exportJson / archived encounter)
// AND pasted Markdown Encounter Reports (Copy for Analysis).

import { dieStats } from "./dice.mjs";
import { evaluateEncounter, HEALTH_SHARE_BANDS } from "./bestiary.mjs";

const bandOfPct = pct => HEALTH_SHARE_BANDS.find(b => pct / 100 <= b.max)?.label ?? "Deadly";

/** Auto-detect and parse Foundry Encounter Log JSON or Markdown Encounter Report text. */
export function parseEncounterInput(text) {
  const s = String(text ?? "").trim();
  if (!s) throw new Error("Empty encounter input");
  if (s.startsWith("{") || s.startsWith("[")) {
    const data = JSON.parse(s);
    const enc = Array.isArray(data) ? data[0] : data;
    return {
      format: "json",
      title: enc?.title ?? "Encounter",
      outcome: enc?.outcome ?? "",
      creatures: Array.isArray(enc?.creatures) ? enc.creatures : [],
      log: Array.isArray(enc?.log) ? enc.log : []
    };
  }
  return parseMarkdownReport(s);
}

/** Parse a `Copy for Analysis` Markdown Encounter Report into the normalized encounter shape. */
function parseMarkdownReport(md) {
  const titleM = md.match(/^#\s+2d12 Encounter Report\s+—\s+(.+?)\s*\((\d+)\s+rounds?(?:\s*·\s*(.+?))?\)/m);
  const title = titleM?.[1]?.trim() ?? "Encounter";
  const rounds = Number(titleM?.[2]) || 1;
  const outcome = titleM?.[3]?.trim() ?? "";

  const creatures = [];
  const log = [];

  // Parse Incoming Damage & Health Pressure table
  const incSec = md.match(/## Incoming Damage[\s\S]*?\n\|---[^\n]*\n([\s\S]*?)(?:\n\n|\n\*\*Exploding|\n## )/);
  let seenPartyTotal = false;
  if (incSec) {
    for (const line of incSec[1].split("\n")) {
      if (!line.startsWith("|")) continue;
      const cols = line.split("|").slice(1, -1).map(c => c.trim());
      if (cols.length < 11) continue;
      const name = cols[0].replace(/\*\*/g, "");
      if (name === "Party Total") { seenPartyTotal = true; continue; }
      const raw = Number(cols[1]) || 0;
      const red = Number(cols[2]) || 0;
      const netM = cols[5].match(/(\d+)\s*\((\d+)\/(\d+)\)/);
      const net = netM ? Number(netM[1]) : (Number(cols[5]) || 0);
      const v = netM ? Number(netM[2]) : net;
      const r = netM ? Number(netM[3]) : 0;
      const maxHp = Number(cols[6]) || 0;
      const healM = cols[7].match(/(\d+)\s*\((\d+)\)/);
      const rp = healM ? Number(healM[2]) : 0;
      creatures.push({
        id: name,
        fullName: name,
        abbr: name,
        side: seenPartyTotal ? "npc" : "pc",
        maxHp,
        _parsed: { raw, red, net, v, r, rp }
      });
    }
  }

  // Parse Exploding dice summary line if present
  const exLine = md.match(/\*\*Exploding dice:\*\*\s*([^\n]+)/);
  if (exLine) {
    const perWho = [...exLine[1].matchAll(/([A-Za-z0-9 _-]+?)\s+(\d+)\s*(?:\/|of)\s*(\d+)(?:\s*\(\+(\d+)\))?/g)];
    for (const m of perWho) {
      const who = m[1].replace(/^—\s*/, "").trim();
      const exN = Number(m[2]) || 0, diceN = Number(m[3]) || 0, exDmgN = Number(m[4]) || 0;
      if (!who || /^(?:Exploding|bonus)/i.test(who)) continue;
      log.push({ r: 1, k: "dmg", who: { id: "?", name: "?" }, d: { origin: { id: who, name: who }, n: 0, raw: 0, diceN, exN, exDmgN } });
    }
  }

  // Parse Turn-by-Turn Log lines for anomalies & action counts
  const turnSec = md.match(/## Turn-by-Turn Log([\s\S]*)$/);
  if (turnSec) {
    let curRound = 1;
    for (const line of turnSec[1].split("\n")) {
      const rm = line.match(/^###\s+Round\s+(\d+)/);
      if (rm) { curRound = Number(rm[1]) || curRound; continue; }
      const tm = line.match(/^\*\*(.+?)\*\*\s*(?:\[AP\s+(\d+)\/(\d+)(?:,\s*kept\s+(\d+))?\])?\s*:\s*(.+)$/);
      if (tm) {
        const who = tm[1].trim();
        const apSpent = tm[2] !== undefined ? Number(tm[2]) : null;
        const apMax = tm[3] !== undefined ? Number(tm[3]) : null;
        const body = tm[5];
        log.push({ r: curRound, k: "turn", who: { id: who, name: who }, d: { apSpent, apMax, rawLine: body } });
      }
    }
  }

  return { format: "markdown", title, outcome, rounds, creatures, log };
}

/**
 * Analyze a single normalized encounter (from JSON or Markdown) for balance calibration,
 * exploding-die impact & swings, action usage, and automated bug/anomaly detection.
 */
export function analyzeEncounter(enc, { enemyCvs = null, nPcs = null } = {}) {
  const creatures = enc.creatures ?? [];
  const log = (enc.log ?? []).filter(e => !e?.off);
  const byId = new Map(creatures.map(c => [c.id, c]));
  const nameOf = ref => byId.get(ref?.id)?.fullName ?? byId.get(ref?.id)?.abbr ?? ref?.name ?? "?";

  const rounds = enc.rounds || Math.max(1, ...log.map(e => Number(e.r) || 1));
  const pcs = creatures.filter(c => c.side === "pc");
  const npcs = creatures.filter(c => c.side !== "pc");
  const pcCount = nPcs ?? (pcs.length || 4);

  // 1. Party Health pressure & Rally Points
  let partyMaxHp = 0, partyNet = 0, partyRaw = 0, partyRp = 0, totalRawAll = 0;
  if (enc.format === "markdown") {
    for (const c of pcs) {
      partyMaxHp += c.maxHp || 0;
      partyNet += c._parsed?.net || 0;
      partyRaw += c._parsed?.raw || 0;
      partyRp += c._parsed?.rp || 0;
    }
    for (const c of creatures) totalRawAll += c._parsed?.raw || 0;
  } else {
    for (const c of pcs) partyMaxHp += Number(c.maxHp) || 0;
    for (const e of log) {
      const d = e.d ?? {};
      if (e.k === "dmg") {
        const raw = Number(d.raw ?? d.n) || 0;
        const net = Number(d.n) || 0;
        totalRawAll += raw;
        const tgt = byId.get(d.target?.id ?? e.who?.id);
        if (tgt?.side === "pc") { partyNet += net; partyRaw += raw; }
      } else if (e.k === "heal" && Number(d.rp) > 0) {
        const tgt = byId.get(d.target?.id ?? e.who?.id);
        if (tgt?.side === "pc") partyRp += Number(d.rp) || 0;
      }
    }
  }

  const partyTakenPct = partyMaxHp > 0 ? Math.round((partyNet / partyMaxHp) * 1000) / 10 : 0;
  const actualBand = bandOfPct(partyTakenPct);
  const rpPerPc = pcCount > 0 ? Math.round((partyRp / pcCount) * 100) / 100 : 0;

  // Encounter Score comparison (if CVs supplied or present on NPCs)
  const cvs = Array.isArray(enemyCvs) && enemyCvs.length
    ? enemyCvs
    : npcs.map(c => Number(c.cv) || 0).filter(n => n > 0);
  const predicted = cvs.length ? evaluateEncounter(cvs, pcCount) : null;

  // 2. Explosion Die Impact & Swing Detection
  let totalDice = 0, totalEx = 0, totalExDmg = 0;
  const exByCreature = new Map();
  const exByFace = new Map();
  const swings = [];

  // Track cumulative damage per creature to detect explosion threshold swings (Bloodied / Down)
  const cumDmg = new Map();
  for (const e of log) {
    if (e.k !== "dmg") continue;
    const d = e.d ?? {};
    const dn = Number(d.diceN) || 0;
    const en = Number(d.exN) || 0;
    const ed = Number(d.exDmgN) || 0;
    if (dn > 0) {
      totalDice += dn;
      totalEx += en;
      totalExDmg += ed;
      const whoName = nameOf(d.origin);
      const cur = exByCreature.get(whoName) ?? { name: whoName, dice: 0, exploded: 0, exDmg: 0 };
      cur.dice += dn; cur.exploded += en; cur.exDmg += ed;
      exByCreature.set(whoName, cur);

      for (const [face, stats] of Object.entries(d.exFaces ?? {})) {
        const fc = exByFace.get(face) ?? { face, dice: 0, exploded: 0, exDmg: 0 };
        fc.dice += Number(stats.dice) || 0;
        fc.exploded += Number(stats.exploded) || 0;
        fc.exDmg += Number(stats.exDmg) || 0;
        exByFace.set(face, fc);
      }
    }

    // Swing detection on target (when net damage & exDmg are present on the hit)
    const tgtId = d.target?.id ?? e.who?.id;
    const tgt = byId.get(tgtId);
    const hitNet = Number(d.n) || 0;
    const hitExDmg = Number(d.exDmg) || 0;
    if (tgt && tgt.maxHp > 0 && hitNet > 0) {
      const prev = cumDmg.get(tgtId) ?? 0;
      const next = prev + hitNet;
      cumDmg.set(tgtId, next);
      if (hitExDmg > 0) {
        const withoutEx = prev + Math.max(0, hitNet - hitExDmg);
        const half = Math.ceil(tgt.maxHp / 2);
        if (prev < tgt.maxHp && next >= tgt.maxHp && withoutEx < tgt.maxHp) {
          swings.push({ round: e.r || 1, kind: "Down", target: nameOf(d.target ?? e.who), origin: nameOf(d.origin), exDmg: hitExDmg, dealt: hitNet });
        } else if (prev < half && next >= half && withoutEx < half) {
          swings.push({ round: e.r || 1, kind: "Half-HP", target: nameOf(d.target ?? e.who), origin: nameOf(d.origin), exDmg: hitExDmg, dealt: hitNet });
        }
      }
    }
  }

  // Expected explosions & expected explosion bonus damage from per-face breakdown (or +0.5/die fallback)
  let expectedEx = 0;
  let expectedExDmg = 0;
  if (exByFace.size) {
    for (const fc of exByFace.values()) {
      const sides = Number(fc.face.replace(/^d/i, "")) || 8;
      const ds = dieStats(sides, true);
      expectedEx += fc.dice * ds.expectedExplosions;
      expectedExDmg += fc.dice * ds.explosionBonus;
    }
  } else if (totalDice > 0) {
    expectedEx = totalDice * (1 / 7);   // ~d8 baseline when face sizes aren't in legacy markdown
    expectedExDmg = totalDice * 0.5;    // exact +0.5/die regardless of die size!
  }

  // 3. Action frequency counts & Anomaly detection
  const actions = new Map();
  const anomalies = [];
  const downs = [];

  for (const e of log) {
    const d = e.d ?? {};
    if (e.k === "act" && d.name) {
      actions.set(d.name, (actions.get(d.name) ?? 0) + 1);
      if (d.target?.id && e.who?.id && d.target.id === e.who.id && !d.ally && !/self|heal|rally|guard|stance/i.test(d.name)) {
        anomalies.push(`R${e.r || 1}: ${nameOf(e.who)} targeted itself with ${d.name}`);
      }
    }
    if (e.k === "move" && Number.isFinite(Number(d.sq)) && !Number.isInteger(Number(d.sq))) {
      anomalies.push(`R${e.r || 1}: ${nameOf(e.who)} logged fractional move (${d.sq} sq)`);
    }
    if (e.k === "down") downs.push(`R${e.r || 1} ${nameOf(e.who)}`);
    if (e.k === "turn") {
      if (d.apSpent === 0 && (d.actionsUsed > 0 || (d.rawLine && /\b(Strike|Advance|Evade|Charge|Smite|Shot|Axe|Howl)\b/i.test(d.rawLine)))) {
        anomalies.push(`R${e.r || 1}: ${nameOf(e.who)} logged AP 0/${d.apMax ?? "?"} despite taking Actions`);
      }
      if (d.apSpent === null && enc.format === "markdown") {
        anomalies.push(`R${e.r || 1}: ${nameOf(e.who)} turn missing [AP s/m] tag`);
      }
      if (d.rawLine) {
        const dec = d.rawLine.match(/\b(?:Advance|Evade|Charge|Moved)\s+(\d+\.\d+)/i);
        if (dec) anomalies.push(`R${e.r || 1}: ${nameOf(e.who)} fractional movement (${dec[0]})`);
      }
    }
  }

  return {
    title: enc.title,
    outcome: enc.outcome,
    rounds,
    pcCount,
    npcCount: npcs.length,
    party: { maxHp: partyMaxHp, net: partyNet, raw: partyRaw, takenPct: partyTakenPct, actualBand, rp: partyRp, rpPerPc },
    predicted,
    downs,
    explosions: {
      dice: totalDice,
      exploded: totalEx,
      rate: totalDice > 0 ? Math.round((totalEx / totalDice) * 1000) / 10 : 0,
      expectedEx: Math.round(expectedEx * 10) / 10,
      exDmg: totalExDmg,
      expectedExDmg: Math.round(expectedExDmg * 10) / 10,
      dmgSharePct: totalRawAll > 0 ? Math.round((totalExDmg / totalRawAll) * 1000) / 10 : 0,
      byCreature: [...exByCreature.values()].sort((a, b) => b.exDmg - a.exDmg || b.exploded - a.exploded),
      byFace: [...exByFace.values()].sort((a, b) => Number(a.face.slice(1)) - Number(b.face.slice(1))),
      swings
    },
    topActions: [...actions.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12),
    anomalies
  };
}

/** Combine multiple encounter analyses into a multi-playtest rollup. */
export function aggregatePlaytests(list = []) {
  if (!list.length) throw new Error("No encounters to aggregate");
  const count = list.length;
  const avgRounds = Math.round((list.reduce((s, a) => s + a.rounds, 0) / count) * 10) / 10;
  const avgTakenPct = Math.round((list.reduce((s, a) => s + a.party.takenPct, 0) / count) * 10) / 10;
  const avgRpPerPc = Math.round((list.reduce((s, a) => s + a.party.rpPerPc, 0) / count) * 100) / 100;

  let dice = 0, exploded = 0, exDmg = 0, expectedEx = 0, expectedExDmg = 0;
  const byFace = new Map();
  const swings = [];
  const anomalies = [];

  for (const a of list) {
    dice += a.explosions.dice;
    exploded += a.explosions.exploded;
    exDmg += a.explosions.exDmg;
    expectedEx += a.explosions.expectedEx;
    expectedExDmg += a.explosions.expectedExDmg;
    for (const f of a.explosions.byFace) {
      const cur = byFace.get(f.face) ?? { face: f.face, dice: 0, exploded: 0, exDmg: 0 };
      cur.dice += f.dice; cur.exploded += f.exploded; cur.exDmg += f.exDmg;
      byFace.set(f.face, cur);
    }
    for (const sw of a.explosions.swings) swings.push({ fight: a.title, ...sw });
    for (const an of a.anomalies) anomalies.push(`[${a.title}] ${an}`);
  }

  return {
    rollup: true,
    count,
    fights: list.map(a => ({ title: a.title, rounds: a.rounds, takenPct: a.party.takenPct, actualBand: a.party.actualBand, predictedScore: a.predicted?.score ?? null, predictedBand: a.predicted?.band ?? null, exDmg: a.explosions.exDmg, exploded: a.explosions.exploded, dice: a.explosions.dice })),
    avgRounds,
    avgTakenPct,
    avgRpPerPc,
    explosions: {
      dice,
      exploded,
      rate: dice > 0 ? Math.round((exploded / dice) * 1000) / 10 : 0,
      expectedEx: Math.round(expectedEx * 10) / 10,
      exDmg,
      expectedExDmg: Math.round(expectedExDmg * 10) / 10,
      byFace: [...byFace.values()].sort((a, b) => Number(a.face.slice(1)) - Number(b.face.slice(1))),
      swings
    },
    anomalies
  };
}

/** Format a single encounter analysis or multi-playtest rollup as concise Markdown. */
export function formatPlaytestReport(res) {
  const lines = [];
  if (res.rollup) {
    lines.push(`# 2d12 Playtest Rollup (${res.count} fights)`, "");
    lines.push(`- **Average:** ${res.avgRounds} rounds · **${res.avgTakenPct}%** party Health taken · ${res.avgRpPerPc} RP/PC`);
    lines.push(`- **Exploding Dice:** **${res.explosions.exploded}/${res.explosions.dice}** (${res.explosions.rate}%, expected ${res.explosions.expectedEx}) · **+${res.explosions.exDmg} bonus damage** (expected +${res.explosions.expectedExDmg}) · **${res.explosions.swings.length}** threshold swings`);
    lines.push("", "| Fight | Rounds | Predicted | Actual | Explosions |");
    lines.push("|---|---:|---|---|---|");
    for (const f of res.fights) {
      const pred = f.predictedScore !== null ? `${f.predictedScore} (${f.predictedBand})` : "—";
      lines.push(`| ${f.title} | ${f.rounds} | ${pred} | ${f.takenPct}% (${f.actualBand}) | ${f.exploded}/${f.dice} (+${f.exDmg}) |`);
    }
  } else {
    lines.push(`# Playtest Review — ${res.title} (${res.rounds} ${res.rounds === 1 ? "round" : "rounds"}${res.outcome ? ` · ${res.outcome}` : ""})`, "");
    const predStr = res.predicted ? ` · Predicted Score **${res.predicted.score} (${res.predicted.band})**` : "";
    lines.push(`- **Party Health Taken:** ${res.party.net}/${res.party.maxHp} (**${res.party.takenPct}% · ${res.party.actualBand}**) · ${res.party.rp} RP (${res.party.rpPerPc}/PC)${predStr}`);
    if (res.downs.length) lines.push(`- **Downs:** ${res.downs.join(", ")}`);
    const ex = res.explosions;
    lines.push("", "## Exploding Dice Impact");
    if (ex.dice > 0) {
      lines.push(`- **Total:** **${ex.exploded}/${ex.dice}** dice exploded (**${ex.rate}%** vs. ${ex.expectedEx} expected)`);
      lines.push(`- **Bonus Damage:** **+${ex.exDmg}** (expected **+${ex.expectedExDmg}**, **${ex.dmgSharePct}%** of raw damage)`);
      if (ex.byCreature.length) {
        lines.push(`- **By Creature:** ${ex.byCreature.map(c => `${c.name} ${c.exploded}/${c.dice} (+${c.exDmg})`).join(" · ")}`);
      }
      if (ex.byFace.length) {
        lines.push(`- **By Die Size:** ${ex.byFace.map(f => `${f.face}! ${f.exploded}/${f.dice} (+${f.exDmg})`).join(" · ")}`);
      }
      if (ex.swings.length) {
        lines.push(`- **Threshold Swings (${ex.swings.length}):** ${ex.swings.map(s => `R${s.round} ${s.origin} → ${s.target} (${s.kind}, +${s.exDmg} ex)`).join("; ")}`);
      }
    } else {
      lines.push("- No exploding damage dice recorded in this log.");
    }
    if (res.topActions.length) {
      lines.push("", "## Top Actions Used");
      lines.push(res.topActions.map(([name, n]) => `${name} ×${n}`).join(" · "));
    }
  }

  lines.push("", "## Anomaly & Bug Check");
  if (res.anomalies.length) {
    for (const a of res.anomalies) lines.push(`- ⚠️ ${a}`);
  } else {
    lines.push("- No log anomalies detected.");
  }
  lines.push("");
  return lines.join("\n");
}
