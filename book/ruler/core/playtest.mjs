// The playtest log analyzer: Foundry's Encounter Log as JSON (its JSON button, or a world's saved fights). It reads the log or stops with an error:
// a file it can't read never becomes "0%" (2026-12-24; it used to take Markdown reports too, and any other text as an empty fight).

import { evaluateEncounter, HEALTH_SHARE_BANDS } from "./bestiary.mjs";

const bandOfPct = pct => HEALTH_SHARE_BANDS.find(b => pct / 100 <= b.max)?.label ?? "Deadly";
/** Every kind of line enclog.mjs writes. A new one is an error here until someone says what it means. */
const KINDS = ["act", "block", "check", "cond", "dmg", "down", "heal", "move", "note", "pos", "push", "regain", "rx", "save", "state", "turn", "up"];

/** The fights of a file: one exported fight, one saved fight or a world's list of them. Throws when a fight can't be counted, and says why. */
export function parseEncounterInput(text) {
  let data;
  try { data = JSON.parse(String(text ?? "")); } catch { throw new Error("not JSON. Export the fight with the Encounter Log's JSON button (a Markdown report can't be counted)"); }
  const list = Array.isArray(data) ? data : [data];
  if (!list.length) throw new Error("the list of fights is empty");
  return list.map((x, k) => {
    const enc = { title: x?.title ?? x?.label ?? `fight ${k + 1}`, outcome: x?.outcome ?? "", creatures: x?.creatures, log: x?.log };
    const why = whyNot(enc);
    return why ? { ...enc, error: why } : enc;
  });
}

/** Why a fight can't be counted, or "". */
function whyNot({ creatures, log }) {
  if (!Array.isArray(log) || !log.length) return "it has no log lines";
  if (!Array.isArray(creatures) || !creatures.length) return "it has no creatures";
  const ids = new Set();
  for (const c of creatures) {
    if (!c?.id || !["pc", "npc"].includes(c.side)) return `a creature has no id or no side (${c?.name ?? "?"})`;
    if (c.side === "pc" && !(Number(c.maxHp) > 0)) return `${c.name} has no Health Pool`;
    ids.add(c.id);
  }
  for (const side of ["pc", "npc"]) if (!creatures.some(c => c.side === side)) return `it has no ${side === "pc" ? "PC" : "enemy"}`;
  for (const e of log) {
    if (e?.off) continue;
    if (!KINDS.includes(e?.k)) return `a log line of a kind this tool doesn't know (${e?.k})`;
    if (e.k !== "dmg" && e.k !== "heal") continue;
    const id = (e.d?.target ?? e.who)?.id, n = e.d?.n;
    if (!ids.has(id)) return `round ${e.r}: a ${e.k} line on a creature that isn't in the list (${(e.d?.target ?? e.who)?.name ?? "?"})`;
    if (!Number.isFinite(n)) return `round ${e.r}: a ${e.k} line with no number`;
    if (e.k === "dmg" && (Number.isFinite(e.d.v) || Number.isFinite(e.d.r)) && (Number(e.d.v) || 0) + (Number(e.d.r) || 0) !== n) return `round ${e.r}: a damage line whose Vigor and Resolve don't add up to it`;
  }
  return "";
}

/** Who dealt a line's damage, for the creature that took it: "enemies", "allies", "self", "nobody" (no name: a hazard, a Lingering) or "hand" (a correction). */
function dealtBy(d, target, byId) {
  if (d.manual) return "hand";
  if (!d.origin?.id) return "nobody";
  if (d.origin.id === target.id) return "self";
  const src = byId.get(d.origin.id);
  return d.ally || (src && src.side === target.side) ? "allies" : "enemies";
}

/**
 * One fight of parseEncounterInput: the party's Health taken and who took it, the Tiers rolled, the exploding dice, the Actions used and what looks
 * wrong in the log. Health taken (Lucas, 2026-12-01): all the damage that reached the PCs' Health, healed or not, over their Health Pools.
 */
export function analyzeEncounter(enc, { enemyCvs = null, nPcs = null } = {}) {
  if (enc.error) throw new Error(enc.error);
  const creatures = enc.creatures ?? [];
  const log = (enc.log ?? []).filter(e => !e?.off);
  const byId = new Map(creatures.map(c => [c.id, c]));
  const nameOf = ref => byId.get(ref?.id)?.fullName ?? byId.get(ref?.id)?.name ?? ref?.name ?? "?";

  const rounds = enc.rounds || Math.max(1, ...log.map(e => Number(e.r) || 1));
  const pcs = creatures.filter(c => c.side === "pc");
  const npcs = creatures.filter(c => c.side !== "pc");
  const pcCount = nPcs ?? pcs.length;

  // 1. Party Health pressure & Rally Points
  let partyMaxHp = 0, partyNet = 0, partyRaw = 0, partyRp = 0, partyHeal = 0, totalRawAll = 0;
  const from = { enemies: 0, nobody: 0, allies: 0, self: 0, hand: 0 };
  for (const c of pcs) partyMaxHp += Number(c.maxHp);
  for (const e of log) {
    const d = e.d ?? {}, tgt = byId.get((d.target ?? e.who)?.id);
    if (e.k === "dmg") {
      const raw = Number(d.raw ?? d.n) || 0;
      totalRawAll += raw;
      if (tgt.side === "pc") { partyNet += d.n; partyRaw += raw; from[dealtBy(d, tgt, byId)] += d.n; }
    } else if (e.k === "heal" && tgt.side === "pc") { partyRp += Number(d.rp) || 0; partyHeal += d.n; }
  }

  const partyTakenPct = Math.round((partyNet / partyMaxHp) * 1000) / 10;
  const actualBand = bandOfPct(partyTakenPct);
  const rpPerPc = Math.round((partyRp / pcCount) * 100) / 100;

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
      expectedEx += fc.dice / (sides - 1);   // a die that explodes again and again: 1 in N, and again
      expectedExDmg += fc.dice * 0.5;   // N - 1 and another roll in place of N: (N + 2) / 2 on average, half a point over a plain die
    }
  }

  // 3. Action frequency counts & Anomaly detection
  const actions = new Map();
  const anomalies = [];
  const downs = [], paid = new Map(), tiers = { pc: [0, 0, 0], npc: [0, 0, 0] };

  for (const e of log) {
    const d = e.d ?? {};
    if (e.k === "act" && d.name) {
      actions.set(d.name, (actions.get(d.name) ?? 0) + 1);
      if (!d.free && !d.react && Number(d.ap) > 0) paid.set(`${e.r}|${e.t}|${e.who?.id}`, d.name);
      if (d.save) continue;
      const side = byId.get(e.who?.id)?.side;
      for (const t of d.tg ?? []) if (side && t.tier >= 1 && t.tier <= 3) tiers[side][t.tier - 1]++;
    }
    if (e.k === "move" && Number.isFinite(d.n) && !Number.isInteger(d.n)) anomalies.push(`R${e.r}: ${nameOf(e.who)} moved a fraction of a square (${d.n})`);
    if (e.k === "down") downs.push(`R${e.r || 1} ${nameOf(e.who)}`);
  }
  for (const e of log) if (e.k === "turn" && e.d?.apSpent === 0 && paid.has(`${e.r}|${e.t}|${e.who?.id}`)) anomalies.push(`R${e.r}: ${nameOf(e.who)} spent 0 AP, but used ${paid.get(`${e.r}|${e.t}|${e.who?.id}`)}`);

  return {
    title: enc.title,
    outcome: enc.outcome,
    rounds,
    pcCount,
    npcCount: npcs.length,
    party: { maxHp: partyMaxHp, net: partyNet, raw: partyRaw, takenPct: partyTakenPct, actualBand, rp: partyRp, rpPerPc, healed: partyHeal, from },
    tiers,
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
    const NAMES = { enemies: "enemies", nobody: "no one named (a hazard, a Lingering)", allies: "their own side", self: "themselves", hand: "corrections by hand" };
    lines.push(`- **Who took it:** ${Object.entries(res.party.from).filter(([k, n]) => n || k === "enemies").map(([k, n]) => `${NAMES[k]} ${n}`).join(" · ")}. Healed: ${res.party.healed}.`);
    for (const [side, name] of [["pc", "The party's rolls"], ["npc", "The enemies' rolls"]]) { const t = res.tiers[side], sum = t[0] + t[1] + t[2]; if (sum) lines.push(`- **${name}:** ${sum}: ${t.map((n, k) => `Tier ${k + 1} ${n} (${Math.round(n / sum * 100)}%)`).join(" · ")}`); }
    if (res.downs.length) lines.push(`- **Downs:** ${res.downs.join(", ")}`);
    const ex = res.explosions;
    lines.push("", "## Exploding Dice Impact");
    if (ex.dice > 0) {
      lines.push(`- **Total:** **${ex.exploded}/${ex.dice}** dice exploded (**${ex.rate}%** vs. ${ex.expectedEx} if every die could explode; the log doesn't say which can)`);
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
