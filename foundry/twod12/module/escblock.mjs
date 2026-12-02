// The Granted area and the Escalation block (v0.0.194, Lucas; mockup foundry/mockups/granted-C2-ladder.html), above the Actions and
// Favorites tabs' lists. This file builds their data; actor-sheets.mjs renders it with the sheet's own Action rows.
//   Granted: one ticket per granted use (an effect's Grant setting: Double Shot, Pinning Shot, Twin Shot): uses left, cost, source and
//     duration, what it adds (different targets, Boons, the source's Bonus Damage and riders).
//   Escalation: a ladder of rungs 6 down to 1 (v0.0.407; only the rungs with something show). Each rung lists the Escalation Passives whose threshold is that number (Active, Ready, Used,
//     greyed below it) and the Escalation Actions (the Apex) that need that level (greyed until the level is reached or while their Frequency is used;
//     nothing is spent since pack R, v0.0.243).
import { passiveSources } from "./passives.mjs";
import { escalationOf } from "./escalation.mjs";
import { onceKey, onceBlocked, tsKey } from "./automation.mjs";
import { turnCycleBlocked } from "./usage.mjs";
import { TWOD12 } from "./config.mjs";
import { normGate } from "./fxrules.mjs";
import { itemRules, effectRules } from "./rulequery.mjs";
const F = "twod12";

/* ------------------------------------------------------------------ Escalation */
/** Is this Feature an Escalation Passive? (its box, an "Escalation" Category, or the class's Escalation Passives list) */
export function isEscPassive(it, cls = null) {
  if (it?.type !== "feature") return false;
  return !!it.system?.escalationPassive || /escalation/i.test(String(it.system?.category ?? "")) || (cls?.system?.escPassives ?? []).includes(it.getFlag?.(F, "sourceUuid"));
}
/** The Escalation a passive needs: its settings' lowest minimum, or "Escalation is N or more" in its text (Hallowed Stance), or 1. At most 3. */
export function passiveThreshold(it, cls = null) {
  // v0.0.289 (PACK SHEET, Lucas: Searing Blows and Reckoning read "always on"): the class section it was picked in says its rung ("Escalation 2 Passive")
  const k = cls ?? it?.parent?.itemTypes?.class?.[0] ?? null, secId = it?.getFlag?.(F, "classSection");
  const sec = secId ? (k?.system?.levels ?? []).flatMap(l => l.sections ?? []).find(x => x.id === secId) : null;
  const rung = Number(String(sec?.title ?? "").match(/^Escalation\s+(\d)/i)?.[1]) || 0;
  if (rung) return Math.min(6, rung);   // v0.0.409 (pack F2): Escalation runs 1 to 6 (the abilities at 2 / 4 / 6)
  const own = Math.trunc(Number(it?.system?.escalationRung)) || 0;   // v0.0.409: the card's own rung (a Feature dropped outside its class section)
  if (own > 0) return Math.min(6, own);
  const mins = itemRules(it?.system, "feature").map(r => normGate(r.gate, r).minEsc).filter(n => n > 0);
  if (mins.length) return Math.min(6, ...mins);
  const m = String(it?.system?.description ?? "").match(/Escalation is (\d) or more/i);
  return m ? Math.min(6, Math.max(1, Number(m[1]))) : 1;
}
const ownIndex = (c, actor) => c.turns.findIndex(x => x.actor === actor || (actor?.isToken && x.tokenId === actor.token?.id));

/**
 * A passive's tag: "off" (below its threshold), "ready" (its once-a-round effect is waiting: Killer's Focus' Effect is on the creature,
 * or a once-per-round setting not used yet: Elusive), "used" (used this turn-cycle), or "active" (works, nothing to track).
 */
export function passiveState(actor, it, now = escalationOf(actor) ?? 0, combat = globalThis.game?.combat ?? null) {
  if (now < passiveThreshold(it)) return "off";
  // An Effect each turn (Killer's Focus, Radiant Zeal): there = Ready; given this turn-cycle and gone = Used; not given yet = Active.
  for (const r of itemRules(it.system, "feature")) {
    const fxUuid = (r.kind === "moment" && r.trigger === "turnStart" && r.do === "grantEffect") ? r.fx
      : (r.kind === "grant" && r.itemType === "effect" && r.when === "turn") ? r.item : "";
    if (!fxUuid) continue;
    if ([...(actor.effects ?? [])].some(e => !e.disabled && e.getFlag?.(F, "effectUuid") === fxUuid)) return "ready";
    const at = (actor.getFlag?.(F, "tsGiven") ?? {})[tsKey(fxUuid)];
    if (combat?.started && at && turnCycleBlocked(combat.round, combat.turn, ownIndex(combat, actor), at)) return "used";
    return "active";
  }
  // A once-per-round setting (Elusive's Bane, a once-per-round Bonus Damage): its use is remembered on the creature.
  const keys = [];
  for (const e of passiveSources(actor).filter(p => p.id.startsWith(`passive-${it.id}-`))) {
    effectRules(e).forEach((r, i) => {
      if (r.kind !== "act" || r.uses !== "round") return;
      if (r.bb?.on) keys.push(onceKey(e, "m", i));
      if (r.dmg?.on) keys.push(onceKey(e, "b", i));
    });
  }
  if (keys.length) return combat?.started && keys.every(k => onceBlocked(actor, k)) ? "used" : "ready";
  return "active";
}
export const PASSIVE_TAG = { active: "Active", ready: "Ready", used: "Used", off: "" };

/**
 * The ladder: { show, now, open, rungs: [{ n, lit, passives: [{ id, name, state, tag, tip }], actives: [rows] }] }.
 * actionRow(item) gives the sheet's own Action row; an Apex whose Escalation isn't reached (nothing is spent: pack R), while Unconscious, or whose Frequency is used
 * is greyed and its Use button off; a used Round / Turn / Encounter Action reads "Round 0/1".
 */
export function escalationModel(actor, { actionRow, isFaded, open = null, openPass = null } = {}) {
  const now = escalationOf(actor) ?? 0, cls = actor.itemTypes?.class?.[0] ?? null;
  const passives = (actor.itemTypes?.feature ?? []).filter(f => isEscPassive(f, cls));
  const actives = (actor.itemTypes?.action ?? []).filter(i => Number(i.system?.escalation) > 0);
  const down = !!actor.statuses?.has?.("unconscious");
  const rungs = Array.from({ length: TWOD12.escalation.max }, (x, k) => TWOD12.escalation.max - k).map(n => ({   // v0.0.407: 6 to 1
    n, lit: now >= n,
    passives: passives.filter(p => passiveThreshold(p, cls) === n).map(p => {
      const state = passiveState(actor, p, now);
      // v0.0.215 (Lucas, playtest 2): clicking a Passive shows its description under it (desc), instead of opening the Feature window.
      return { id: p.id, name: p.name, state, tag: PASSIVE_TAG[state], tip: `${p.name} · Escalation ${n}+: ${String(p.system?.hover || p.system?.description || "").replace(/<[^>]+>/g, "").trim()}`,
        desc: (String(p.system?.description || p.system?.hover || "").trim() || "<p><em>No description.</em></p>"), open: !!openPass?.has?.(p.id) };
    }),
    actives: actives.filter(i => Math.min(3, Number(i.system.escalation)) === n).map(i => {
      const row = actionRow ? actionRow(i) : { id: i.id, name: i.name };
      const f = isFaded ? isFaded(actor, i) : { faded: false };
      const used = f.faded && /used/i.test(f.why ?? "");
      const off = now < n || down || f.faded;
      return { ...row, faded: off, useOff: off, fadedWhy: down ? "Unconscious" : (now < n ? `Needs Escalation ${n} (now ${now})` : (f.faded ? f.why : "")), freqText: used ? `${TWOD12.frequencies[row.freq] ?? row.freqText} 0/1` : row.freqText, inLadder: true };
    })
  })).map(r => ({ ...r, any: r.passives.length + r.actives.length > 0 }));
  const show = passives.length + actives.length > 0;
  const started = !!globalThis.game?.combat?.started;
  return { show, now, pips: Array.from({ length: TWOD12.escalation.max }, (x, k) => ({ on: now >= k + 1 })), open: open ?? started, rungs: rungs.filter(r => r.any) };
}

/* ------------------------------------------------------------------ Granted */
const tierWord = tiers => { const t = [...(tiers ?? [])].map(x => Number(String(x).replace("t", ""))).sort(); return t.length && t.length < 3 ? ` T${t[0]}${t.length > 1 ? `–${t.at(-1)}` : ""}` : ""; };
/** What a grant adds, as short badges ("≠ targets", "+1 Boon", "+1d6 Pi", "Immobilized T2–3") and as long lines for the expanded body. */
export function grantBadges(g, effect) {
  const short = [], long = [];
  if (g.distinct) { short.push("≠ targets"); long.push("Each use needs a different target"); }
  if (g.boons) { short.push(`+${g.boons} Boon${g.boons === 1 ? "" : "s"}`); long.push(`${g.boons} Boon${g.boons === 1 ? "" : "s"} on it`); }
  // v0.0.264: "On [a result], [what happens]"; v0.0.266: both lines, the badge short (the chips as their labels, cut), the whole line in the body
  const plain = t => String(t ?? "").replace(/@\w+\[[^\]]*\]\{([^}]*)\}/g, "$1").replace(/@(\w+)\[[^\]]*\]/g, "$1").replace(/\s+/g, " ").trim();
  for (const [on, does, text] of [[g.on, g.does, g.text], [g.on2, g.does2 ?? "text", g.text2]]) {
    if (!on || (does === "text" && !text)) continue;
    const w = TWOD12.grantOnChoices?.[on] ?? on, when = w.replace(/^a /, "").replace(" or more", "+");
    if (does === "text") { const p = plain(text); short.push(`${when}: ${p.length > 28 ? `${p.slice(0, 27).trim()}…` : p}`); long.push(`On ${w}, the card says "${p}"`); }
    else { short.push(`half on ${when}`); long.push(`On ${w}, the target's next damage is halved`); }
  }
  for (const r of effectRules(effect)) {
    if (r.kind !== "act" || !r.dmg?.on) continue;
    for (const d of r.dmg.list ?? []) {
      const pool = d.pool || "B";
      if (d.dice) { short.push(`+${d.dice}${d.sub ? ` ${d.sub}` : ""}`); long.push(`+[${({ B: "V", M: "R" })[pool] ?? pool}] ${d.dice}${d.sub ? ` ${TWOD12.subtypes[d.sub] ?? d.sub}` : ""} damage${tierWord(d.tiers) ? ` on${tierWord(d.tiers)}` : ""}`); }
      if (d.text) { short.push(`${String(d.text).replace(/\s*\((?:EoT|.*round.*)\)\s*$/i, "")}${tierWord(d.tiers)}`); long.push(`${d.text}${tierWord(d.tiers) ? ` on${tierWord(d.tiers)}` : ""}`); }
    }
  }
  return { short, long };
}
