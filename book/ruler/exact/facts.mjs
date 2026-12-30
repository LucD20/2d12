// What Lucas's logs say of single rolls, turns and targets, beside what the Ruler expects. A log can fail to contradict a number; it never proves one.
import fs from "node:fs";
import { analyzeEncounter, parseEncounterInput } from "../core/playtest.mjs";
import { reachOf } from "./cards.mjs";
import { rollOdds } from "./roll.mjs";

const LOGS = new URL("../logs/", import.meta.url);
export const readFights = () => JSON.parse(fs.readFileSync(new URL("./logs.json", import.meta.url), "utf8")).fights.map(f => ({ ...f, enc: JSON.parse(fs.readFileSync(new URL(f.file, LOGS), "utf8"))[f.at] }));
const STATE = s => { const t = String(s ?? "").toLowerCase(); if (t && !["favored", "doomed"].includes(t)) throw new Error(`a roll with the state "${s}"`); return { favored: t === "favored", doomed: t === "doomed" }; };

/** "Orc Warrior 2" is an Orc Warrior: from v0.0.984 the log numbers creatures of one kind. */
const kindOf = name => name.replace(/ \d+$/, "");

/** One fight's facts. live: the creatures and cards of today; an older version's card may have differed. */
export function fightFacts({ name, enc }, live) {
  const side = new Map(enc.creatures.map(c => [c.id, c.side])), named = new Map(enc.creatures.map(c => [c.id, c.side === "npc" ? kindOf(c.name) : c.name])), lines = enc.log.filter(l => l && !l.off), out = { name, rolls: [], turns: [], areas: [] };
  const turn = new Map(), key = l => `${l.r}|${l.t}|${l.own?.id}`;
  for (const l of lines) if (l.k === "turn" && side.has(l.who.id)) turn.set(key(l), { who: named.get(l.who.id), side: side.get(l.who.id), ap: Number(l.d.apSpent) || 0, move: 0, damage: 0, ticks: 0 });
  for (const l of lines) {
    const t = turn.get(key(l)), d = l.d ?? {}, own = l.own?.id === l.who?.id;
    if (l.k === "move" && t && own) t.move += Number(d.ap) || 0;
    // the damage of its own turn that reached a foe's Health; a Minion's is in ticks
    if (l.k === "dmg" && t && !d.manual && d.origin?.id === l.own?.id && side.get(l.who.id) && side.get(l.who.id) !== t.side) { if (d.ticks) t.ticks += Number(d.ticks); else t.damage += Number(d.n) || 0; }
    if (l.k !== "act" || !side.has(l.who.id)) continue;
    const foes = (d.tg ?? []).filter(x => side.has(x.id) && side.get(x.id) !== side.get(l.who.id));
    if (d.roll && foes.length === 1 && foes[0].tier && d.roll.dc) out.rolls.push({ side: side.get(l.who.id), tier: foes[0].tier, odds: rollOdds({ mod: d.roll.mod, dc: d.roll.dc, boons: d.roll.boons, banes: d.roll.banes, ...STATE(d.roll.state) }) });
    const card = live.cards.find(c => c.name === d.name && c.type === "action" && !!c.npc === (side.get(l.who.id) === "npc"));
    if (card && foes.length) { let reach = 1; try { reach = Math.max(...card.system.versions.filter(v => v.ap === d.ap).map(v => reachOf(card.system, v)), 1); } catch { continue; } if (reach > 1) out.areas.push({ side: side.get(l.who.id), card: d.name, reach, foes: new Set(foes.map(x => x.id)).size }); }
  }
  out.turns = [...turn.values()];
  const a = analyzeEncounter(parseEncounterInput(JSON.stringify([enc]))[0], {}), pcs = enc.creatures.filter(c => c.side === "pc");
  return { ...out, pcs: pcs.length, pool: pcs.reduce((s, c) => s + c.maxHp, 0), enemies: enc.creatures.filter(c => c.side === "npc").map(c => kindOf(c.name)), a, rounds: Math.max(...lines.filter(l => l.k === "turn").map(l => l.r)) };
}
/** Tiers seen beside Tiers expected, a side: { n, seen: [t1, t2, t3], due: [...], off: [how many standard errors] }. */
export function tierCount(rolls) {
  const seen = [0, 0, 0], due = [0, 0, 0], spread = [0, 0, 0];
  for (const r of rolls) { seen[r.tier - 1]++; [r.odds.t1, r.odds.t2, r.odds.t3].forEach((p, i) => { due[i] += p; spread[i] += p * (1 - p); }); }
  return { n: rolls.length, seen, due, off: seen.map((s, i) => (s - due[i]) / Math.sqrt(spread[i])) };
}
