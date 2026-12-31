// On damage (Round 11 of the rules, Tags): "When you deal [Holy] damage to a creature with the [Profane] Tag, that creature gains [an Effect]"
// (Profane Judgment). A setting of an Effect or of a passive; the trigger runs when the damage is applied to the target. The roll dialog says
// beforehand that it can trigger, and a chat line says when it did.
import { giveFx } from "./byhand.mjs";   // v0.1.52
import { originInfo } from "./effects.mjs";
import { momentRules, valueFromRule } from "./automation.mjs";
import { tagChoices, TWOD12 } from "./config.mjs";
import { mapGate } from "./escalation.mjs";
import { esc, hoverOf } from "./util.mjs";
import { isJudgedBy } from "./judge.mjs";
import { flagOf, momentFacts } from "./rulequery.mjs";
import { onceKey, onceOk, stampOnce, writeOnce } from "./once.mjs";   // v0.1.8: "once a turn"
import { seenBy } from "./states.mjs";
import { toKey, slugOf } from "./facts.mjs";
/** The damage type a damage rule names first, for the words of the roll window's chip ("" : none). */
const subNamed = r => { const t = (r.when ?? []).find(x => typeof x === "string" && x.startsWith("damage:subtype:"))?.slice(15) ?? ""; return t && (toKey("subtype", t) || t); };
/** v0.0.887: a damage rule about the damage its bearer takes (its `when` holds target:is:self). */
const takenBy = r => (r.when ?? []).includes("target:is:self");
const fxName = uuid => { try { return (typeof fromUuidSync === "function" && fromUuidSync(uuid)?.name) || "an effect"; } catch (e) { return "an effect"; } };
/** The Tags a damage rule reads on the damaged creature: each by its key and its label, and Profane for one Judged by who damages it (v0.0.409, Judge). */
function tagsOf(source, target) {
  let labels = {};
  try { labels = tagChoices() ?? {}; } catch (e) { /* no world tags */ }
  const tags = new Set([...(target?.system?.tags ?? [])].flatMap(k => [slugOf(k), slugOf(labels[k])]).filter(Boolean));
  if (isJudgedBy(source, target)) tags.add("profane");
  return tags;
}

/**
 * The damage moment's rules that this damage sets off: [{ fxUuid, rule, sub, source, hover }], one an Effect. v0.1.3 (the Effects review, R3): the
 * whole `when` of each (automation.mjs momentRules). comps: [{ sub, total, pool }]; from: moment.mjs damageSource, what dealt it ({ traits, direct,
 * tier }; none: a rule that asks is closed). mayFire: before the roll (triggerNotices): the pools and the Tier aren't known.
 */
export function matchingTriggers(source, target, comps, { from = null, mayFire = false } = {}) {
  const hurt = (comps ?? []).filter(c => (Number(c.total) || 0) > 0), out = new Map();
  const damage = { pools: mayFire ? null : hurt.map(c => (c.pool === "M" ? "M" : "B")), subtypes: hurt.map(c => c.sub).filter(Boolean) };
  // v0.0.887 (Lucas, 2026-12-20, Anoint in Ash: "the first time the target takes Fire damage [...] it also gains Lingering"): the damaged creature's
  // own rules are the ones whose `when` holds target:is:self; the others are about the damage their bearer deals
  const run = (bearer, taken) => {
    const party = a => (a ? { actor: a, side: mapGate("side", a, bearer), distance: seenBy(bearer, a)?.distance ?? null } : { actor: null });
    const mf = momentFacts("damage", { self: bearer, user: party(source), targets: target ? [{ ...party(target), tags: tagsOf(source, target) }] : [], source: from, damage });
    for (const { rule: r, effect: e, index } of momentRules(bearer, "damage", "givesEffect", mf, { mayFire })) {
      const key = onceKey(e, "h", index);
      if (takenBy(r) === taken && !out.has(r.effect.uuid) && onceOk(r, bearer, key)) out.set(r.effect.uuid, { bearer, key, fxUuid: r.effect.uuid, rule: r, sub: subNamed(r), source: String(e.name ?? ""), hover: hoverOf(flagOf(e, "hover") ?? flagOf(e, "source")?.hoverText, flagOf(e, "description")) });
    }
  };
  // v0.1.5 (Lucas, the Effects review, 12; book, Chapter 4, Dealing and taking damage): "deals" is damage to another creature; "takes" is any damage,
  // one's own and one with no creature behind it too
  if (source && target && source !== target && !(source.uuid && source.uuid === target.uuid)) run(source, false);
  if (target) run(target, true);
  return [...out.values()];
}

/** For the roll dialog: the triggers that this roll could set off on its targets, given the damage types it can deal and the Action's traits. [{ text, icon, why }]. */
export function triggerNotices(source, targets, subs, traits = []) {
  const out = [], seen = new Set();
  for (const t of targets ?? []) {
    for (const tr of matchingTriggers(source, t, [...(subs ?? [])].map(sub => ({ sub, total: 1 })), { from: { traits: [...traits], direct: true }, mayFire: true })) {
      const text = tr.source;   // the chip is just the name; the hover says what it does (the item's own hover text or description)
      const key = `${t.uuid}|${text}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ text, icon: "fa-bolt", for: t.uuid, why: `${tr.hover ? `${tr.hover} ` : ""}[${TWOD12.subtypes[tr.sub] ?? "any"} damage to ${t.name} \u2192 ${fxName(tr.fxUuid)}]` });
    }
  }
  return out;
}

/** The damage landed on the target (its card's Apply): its rules give their Effects. from: what the caller gave damage.mjs applyToActor; cause: the
 *  context the card gives with its own Effects (the Action, the Tier, the traits). */
export async function runDamageTriggers(source, target, targetUuid, comps, { from = null, cause = null } = {}) {
  if (!target) return;
  const { damageSource } = await import("./moment.mjs"), hits = matchingTriggers(source, target, comps, { from: from ? damageSource(from) : null });
  if (!hits.length) return;
  for (const h of hits) { const kept = {}; stampOnce(h.rule, h.bearer, kept, h.key); await writeOnce(h.bearer, kept); }
  // given together (effects.mjs applyEffects: what holds one of them asks about all), apart only when their rules say other values
  const byValue = new Map(); let given = true;
  for (const h of hits) { h.value = valueFromRule(h.rule, await fromUuid(h.fxUuid).catch(() => null), target); byValue.set(h.value, [...(byValue.get(h.value) ?? []), h.fxUuid]); }
  for (const [value, uuids] of byValue) given = await giveFx(uuids, [targetUuid], { ...originInfo(source?.uuid ?? ""), ...(cause ? { cause } : {}) }, value === undefined ? null : { value }, { lead: `<b>${esc([...new Set(hits.filter(h => uuids.includes(h.fxUuid)).map(h => h.source))].join(", "))}</b> triggers:` });
  if (!given || typeof ChatMessage === "undefined") return;   // v0.1.52: held, its line said so
  // v0.0.415 (pack CL): a sysLine each (was a plain block)
  const { sysLine } = await import("./sysmsg.mjs");
  const lines = hits.map(h => sysLine("fa-bolt", `<b>${esc(h.source)}</b> triggers: ${esc(target.name)} gains <b>${esc(fxName(h.fxUuid))}${h.value === undefined ? "" : ` ${h.value}`}</b>.`));
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker?.({ actor: source ?? target }), content: lines.join("") });
}
