// On damage (Round 11 of the rules, Tags): "When you deal [Holy] damage to a creature with the [Profane] Tag, that creature gains [an Effect]"
// (Profane Judgment). A setting of an Effect or of a passive; the trigger runs when the damage is applied to the target. The roll dialog says
// beforehand that it can trigger, and a chat line says when it did.
import { applyEffects, originInfo } from "./effects.mjs";
import { tagChoices, TWOD12 } from "./config.mjs";
import { esc, hoverOf } from "./util.mjs";
import { isJudgedBy } from "./judge.mjs";
import { rulesOfType, flagOf } from "./rulequery.mjs";
import { toKey, slugOf } from "./facts.mjs";
/** v0.0.750 (stage 5): a damage moment's filters, read from its `when`: { sub (the subtype key), tag (a creature tag's slug), pool ("B" / "M") }. */
const dmgFilter = r => {
  const w = (r.when ?? []).filter(t => typeof t === "string"), pick = p => w.find(t => t.startsWith(p))?.slice(p.length) ?? "";
  const sub = pick("damage:subtype:"), pool = pick("damage:pool:");
  return { sub: sub ? (toKey("subtype", sub) || sub) : "", tag: pick("target:tag:"), pool: pool === "vigor" ? "B" : pool === "resolve" ? "M" : "" };
};
const norm = s => String(s ?? "").trim().toLowerCase();
/** v0.0.887: a damage rule about the damage its bearer takes (its `when` holds target:is:self). */
const takenBy = r => (r.when ?? []).includes("target:is:self");
const fxName = uuid => { try { return (typeof fromUuidSync === "function" && fromUuidSync(uuid)?.name) || "an effect"; } catch (e) { return "an effect"; } };

/** The triggers of a creature (effects and passives that are on) that this damage sets off: [{ sub, tag, fxUuid, source }]. comps: [{ sub, total }]. */
export function matchingTriggers(source, target, comps) {
  const subs = new Set((comps ?? []).filter(c => (Number(c.total) || 0) > 0 && c.sub).map(c => c.sub));
  let labels = {};
  try { labels = tagChoices() ?? {}; } catch (e) { /* no world tags */ }
  const tags = new Set([...(target?.system?.tags ?? [])].flatMap(k => [norm(k), norm(labels[k])]).filter(Boolean));
  if (isJudgedBy(source, target)) tags.add("profane");   // v0.0.409 (Judge): a creature Judged by you counts as Profane for you
  const out = new Map();
  const check = (fxUuid, sub, tag, pool, e) => {
    if (!fxUuid || (sub && !subs.has(sub)) || (tag && ![...tags].some(t => slugOf(t) === tag))) return;
    const p = pool && pool !== "any" ? pool : "";
    if (p && !(comps ?? []).some(c => (Number(c.total) || 0) > 0 && (c.pool === "M" ? "M" : "B") === p)) return;   // v0.0.323: "[V]" or "[R]" damage only
    out.set(fxUuid, { fxUuid, sub: sub || "", tag: tag || "", pool: p, source: String(e.name ?? ""), hover: hoverOf(flagOf(e, "hover") ?? flagOf(e, "source")?.hoverText, flagOf(e, "description")) });
  };
  for (const { rule: r, effect: e } of rulesOfType(source, "atMoment", { target })) {
    if (r.moment === "damage" && r.does === "givesEffect" && !takenBy(r)) { const f = dmgFilter(r); check(r.effect?.uuid, f.sub, f.tag, f.pool, e); }
  }
  // v0.0.887 (Lucas, 2026-12-20, Anoint in Ash: "the first time the target takes Fire damage [...] it also gains Lingering"): a damage rule whose
  // `when` holds target:is:self is the damaged creature's own: "when it takes [subtype] damage, it gains [Effect]"
  if (target && target !== source) for (const { rule: r, effect: e } of rulesOfType(target, "atMoment")) {
    if (r.moment === "damage" && r.does === "givesEffect" && takenBy(r)) { const f = dmgFilter(r); check(r.effect?.uuid, f.sub, "", f.pool, e); }
  }
  for (const { rule: r, effect: e } of rulesOfType(source, "grants", { target })) {
    if (r.effect && r.moment === "damage") { const f = dmgFilter(r); check(r.effect?.uuid, f.sub, f.tag, f.pool, e); }
  }
  return [...out.values()];
}

/** For the roll dialog: the triggers that this roll could set off on its targets, given the damage types it can deal. [{ text, icon, why }]. */
export function triggerNotices(source, targets, subs) {
  const out = [], seen = new Set();
  for (const t of targets ?? []) {
    for (const tr of matchingTriggers(source, t, [...(subs ?? [])].map(sub => ({ sub, total: 1 })))) {
      const text = tr.source;   // the chip is just the name; the hover says what it does (the item's own hover text or description)
      const key = `${t.uuid}|${text}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ text, icon: "fa-bolt", for: t.uuid, why: `${tr.hover ? `${tr.hover} ` : ""}[${TWOD12.subtypes[tr.sub] ?? "any"} damage to ${t.name} \u2192 ${fxName(tr.fxUuid)}]` });
    }
  }
  return out;
}

export async function runDamageTriggers(source, target, targetUuid, comps) {
  if (!source || !target) return;
  const hits = matchingTriggers(source, target, comps);
  if (!hits.length) return;
  await applyEffects(hits.map(h => h.fxUuid), [targetUuid], originInfo(source.uuid));
  if (typeof ChatMessage === "undefined") return;
  // v0.0.415 (pack CL): a sysLine each (was a plain block)
  const { sysLine } = await import("./sysmsg.mjs");
  const lines = hits.map(h => sysLine("fa-bolt", `<b>${esc(h.source)}</b> triggers: ${esc(target.name)} gains <b>${esc(fxName(h.fxUuid))}</b>.`));
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker?.({ actor: source }), content: lines.join("") });
}
