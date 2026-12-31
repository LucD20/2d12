// v0.0.283 (pack chat-cards; brief: foundry/mockups/chat-cards-brief.md, section 4.7): the damage message. Posting it, Apply (one row, or Apply all,
// which skips the rows with a choice), Undo, Full / Half / Double, and the choices the damaged creature makes (Ch. 4 Guard over both pools,
// Ch. 1 a Resist split across both pools), asked of its owner. The card itself is drawn by chatcards.mjs.
// Order per creature: the damage per subtype, then Resist / Weak / Immune (once per subtype per Action), then Guard, then Health.
// A rider (a Tier's own effects, the "After the damage" chain) lands only if the damage did: more than 0 after Resist and Immune (Ch. 1 Riders).
import { giveFx } from "./byhand.mjs";   // v0.1.52
import { statesAuto } from "./autolevel.mjs";
import { eotWord } from "./fxrules.mjs";   // v0.1.21
import { stateLinesFor, moveAltFor, moveAddFor, isMoveAddLine } from "./statelines.mjs";   // the core rework batch 2 & 3
import * as CC from "./chatcards.mjs";
import { esc } from "./util.mjs";
import { damageOdds } from "./calc.mjs";
import { resistRulesFor, numberOf, fxGift } from "./rulequery.mjs";
import { damageLinesFrom, damageLinesMods } from "./sheetmodel.mjs";
import { TWOD12 } from "./config.mjs";
import { guardIgnoreN, guardSeen, guardIgnoredLabel } from "./guard.mjs";   // v0.0.852 (M4)
import { boxesOf, statesOf } from "./healthboxes.mjs";   // the three boxes (the trial of 2026-12-31)
import { guardIgnoredBy } from "./bonus.mjs";
import { buildDamageAnim, diceLanded, emitDamageAnim } from "./rollanim.mjs";
const F = "twod12", SOCKET = "system.twod12";

const actorOf = uuid => { try { const d = fromUuidSync(uuid); return d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { return null; } };
const RW_KIND = { immunity: "immune", resistance: "resist", weakness: "weak" };   // v0.0.750: a `stats` rule's stat, the line's kind
function resistLineOf(a, r, e) {
  const kind = RW_KIND[r.stat];
  if (kind === "immune") return { kind, sub: r.subtype, n: 0 };
  if (typeof r.amount === "number" || /^\s*\d+\s*$/.test(String(r.amount ?? ""))) return { kind, sub: r.subtype, n: Math.trunc(Number(r.amount)) || 0 };
  let o = null; try { const d = e.origin ? fromUuidSync(e.origin) : null; o = d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (err) { o = null; }
  return { kind, sub: r.subtype, n: numberOf(r.amount, { actor: a, effect: e, origin: o ?? a }) };
}
/**
 * v0.0.320 (pack AU part 2): the creature's Resist / Weak / Immune: its own line (system.dmgMods, the Builder's chips) and canonical `value` (`resist`)
 * rules across its active effects and item passives; the highest of each counts.
 */
export function dmgModsOf(a, src = null) {   // v0.0.612: src (damageSrc): the damage in hand (a rule limited to the creature's own Actions: Unburnt)
  try { return damageLinesMods(creatureDamageLines(a, src)); } catch (e) { console.warn("twod12 | damage lines", e); }   // v0.0.333: one source for the sheet and the card
  const extra = [];
  for (const { rule: r, effect: e } of resistRulesFor(a, src)) extra.push(resistLineOf(a, r, e));
  return CC.mergeDmgMods(CC.parseDmgMods(a?.system?.dmgMods ?? ""), extra);
}
const modsOf = dmgModsOf;
/**
 * v0.1.3: what a Resistance can ask about the damage in hand (rulequery.mjs damageFacts): who deals it, its Action's traits, its Tier on this
 * creature, the pools and the subtypes of its components (a [C] one's pool isn't chosen yet: none).
 */
export function damageSrc({ originUuid = "", traits = [], tier = 0 } = {}, comps = []) {
  const some = k => [...new Set((comps ?? []).filter(c => c.total !== 0).map(c => c[k]).filter(v => v && v !== "C"))];
  return { originUuid: originUuid ?? "", traits: traits ?? [], tier: Number(tier) || 0, pools: some("pool"), subtypes: some("sub") };
}

/**
 * v0.0.333 (PACK RWI; book, Chapter 1, Resist, Weak and Immune): every Immune / Resist / Weak line of a creature with its source, the highest of
 * each kind and subtype kept (sheetmodel.mjs damageLinesFrom).
 */
export function creatureDamageLines(a, src = null) {
  const names = Object.fromEntries(Object.entries(TWOD12.subtypes ?? {}).filter(([k]) => k));
  const parsed = t => { const p = CC.parseDmgMods(t ?? ""); return [...Object.entries(p.resist).map(([sub, n]) => ({ kind: "resist", sub, n })), ...Object.entries(p.weak).map(([sub, n]) => ({ kind: "weak", sub, n })), ...p.immune.map(sub => ({ kind: "immune", sub }))]; };
  const sources = [];
  if (String(a?.system?.dmgMods ?? "").trim()) sources.push({ name: a.name, type: "actor", uuid: a.uuid ?? "", lines: parsed(a.system.dmgMods) });   // (v0.0.772: an item's dmgMods is retired: no item has it)
  const byEffect = new Map();
  for (const { rule: r, effect: e } of resistRulesFor(a, src)) {
    if (!byEffect.has(e)) byEffect.set(e, []);
    byEffect.get(e).push(resistLineOf(a, r, e));
  }
  for (const [e, lines] of byEffect) {
    if (!lines.length) continue;
    const pid = /^passive-(.+)-\d+$/.exec(e.id ?? "")?.[1], item = pid ? a.items?.get?.(pid) : null;
    if (item) { const ty = ["weapon", "armor", "gear", "folk"].includes(item.type) ? "item" : item.type === "talent" ? "talent" : "feature"; sources.push({ name: item.name, type: ty, uuid: item.uuid ?? "", lines }); continue; }
    if (e.builtIn) { sources.push({ name: e.name, type: "item", uuid: e.srcUuid ?? "", lines }); continue; }   // v0.0.772 (P2, C10): "Heavy armor", from the worn armor
    if (String(e.id ?? "").startsWith("passive-")) { sources.push({ name: e.name, type: "feature", uuid: "", lines }); continue; }
    const d = e.getFlag?.(F, "duration") ?? {}, left = Number(e.getFlag?.(F, "remaining") ?? d.rounds) || 0;
    sources.push({ name: e.name, type: "effect", uuid: e.uuid ?? "", temporary: true, remaining: d.until === "rounds" && left > 0 ? left : d.until === "fading" ? (Number(e.getFlag?.(F, "value")) || left || null) : eotWord(d.until) ? "eot" : null, lines });
  }
  return damageLinesFrom(sources, names);
}

/** The preview of one row (what changes the damage for that creature) and its choice, from the creature as it is now. */
export function rowPreview(comps, actor, src = null) {
  const dm = modsOf(actor, src), mods = CC.dmgModsFor(comps, dm), a = CC.afterResist(comps, dm);
  // v0.0.852 (M4; book, Chapter 4, Ignoring Guard): the row's ig ("all", or N: the Guard counts as N lower), named on the Guard's line
  const ig = src?.ig ?? (src?.ignoresGuard ? "all" : 0), gNow = Math.max(0, Number(actor?.system?.guard) || 0), seen = guardSeen(gNow, ig), n = guardIgnoreN(ig);
  const g = Math.min(seen, a.B + a.M);
  if (g > 0) mods.push({ v: -g, label: guardIgnoredLabel(gNow, ig), kind: "guard" });
  else if (n > 0 && gNow > 0) mods.push({ v: 0, label: guardIgnoredLabel(gNow, ig), kind: "guard" });   // v0.0.880: "all" says so, not a missing line
  return { mods, choice: CC.choiceOf(comps, dm, seen) };
}

/** The card's model from its stored state. */
export function dmgModel(s) {
  const top = s.groups?.[0];
  let designer = null;
  try { const o = top ? damageOdds(top.comps) : null; if (o?.hasDice) designer = { avg: Math.round(o.avg * 10) / 10, atLeast: Math.round(o.atLeast * 100) }; } catch (e) { designer = null; }
  return { kind: "dmg", name: s.name, nl: !!s.nl, groups: (s.groups ?? []).map(g => ({ tier: g.tier, crit: g.crit, comps: g.comps, riders: g.riders ?? [], rows: g.rows ?? [] })), rows: s.rows ?? [], designer, note: s.note ?? "", noNl: !!s.noNl };
}

/** Pure (Overcast's Safe; book, Chapter 10: "its damage affects only your enemies. Its other effects still affect every creature"): the creatures `spared`
 *  names go to a group of their own Tier with no damage in it; a group left with nobody goes. */
export function spareFrom(groups, targets, spared) {
  const gs = groups.map(g => ({ ...g })), copy = new Map(), was = targets.map(t => (Number.isInteger(t.g) ? t.g : Math.max(0, groups.findIndex(x => x.tier === t.tier))));
  const at = targets.map((t, i) => {
    const g = was[i];
    if (!groups[g]?.comps?.length || !spared(t.uuid)) return g;
    if (!copy.has(g)) { copy.set(g, gs.length); gs.push({ ...groups[g], comps: [], safe: true }); }
    return copy.get(g);
  });
  if (!copy.size) return { groups, targets };
  const keep = gs.map((g, i) => i).filter(i => at.includes(i) || (i < groups.length && !was.includes(i)));
  return { groups: keep.map(i => gs[i]), targets: targets.map((t, i) => ({ ...t, tier: t.tier ?? groups[was[i]]?.tier, g: keep.indexOf(at[i]) })) };
}

/**
 * Post a damage message. groups: [{ tier, crit, comps, fx, riders (HTML) }]; targets: [{ uuid, name, tier, crit, g (its group) }].
 * comps: [{ pool, sub, nl, total, formula, dice, kind, src, emp, label }]. The old flags (dmgCard / damage) stay for the modules that read them.
 */
export async function postCcDamage({ actor = null, title, groups, targets = [], nl = false, originUuid = "", originMod = null, after = "", areaPoint = null, strike = false, ignoresGuard = false, igTraits = null, srcId = "", rolls = [], escalation = false, note = "", noNl = false, save = false, into = null, replace = false, fresh = false, lines = null, traits = [], logAt = null, extras = [], ap = null, echo = 0, indirect = false, actLog = "", safe = false }) {
  // v0.0.613 (playtest 24, B14: "? 0/1" in the Encounter Log's exploding dice, a damage line with no creature): a card posted for a creature
  // with no origin uuid of its own (a Save card whose chip named no actor, a Lingering or a Zone whose origin was not kept) takes that creature's
  if (!originUuid && actor?.uuid) originUuid = actor.uuid;   // v0.0.604: traits, the source Action's (Unburnt; v0.0.612: a `value` rule's `own`, rulequery.mjs resistRulesFor)   // v0.0.315: note (a short line, no ↳ box: Bleed's Save), noNl (no Lethal tag)
  if (safe) { const { safeSpares } = await import("./effects.mjs"); ({ groups, targets } = spareFrom(groups, targets, u => safeSpares(originUuid, u))); }
  const hitAt = targets.map(t => actorOf(t.uuid)).filter(Boolean);
  const rows = targets.map(t => {
    const g = Number.isInteger(t.g) ? t.g : Math.max(0, groups.findIndex(x => x.tier === t.tier));
    // v0.0.852 (M4): the Guard this row's damage ignores: given (t.ig), all (ignoresGuard), else the user's ignoresGuard rules for this target
    const ig = t.ig ?? (ignoresGuard ? "all" : igTraits && actor ? guardIgnoredBy(actor, igTraits, actorOf(t.uuid), { crit: !!t.crit, tier: t.tier ?? groups[g]?.tier, ap, targets: hitAt }) : 0);   // v0.1.3 (C13): its Tier, the AP
    const p = rowPreview(groups[g]?.comps ?? [], actorOf(t.uuid), { ...damageSrc({ originUuid, traits, tier: t.tier ?? groups[g]?.tier }, groups[g]?.comps), ig });   // v0.0.612: the source and its Action's traits (Unburnt)
    // the core rework batch 2: the target's Bloodied / Strained before this Action's damage (a card's "Bloodied" line written above the roll reads it)
    const ta = actorOf(t.uuid), pre = { b: !!ta?.system?.bloodied, s: !!ta?.system?.strained };
    return { uuid: t.uuid, name: t.name, tier: t.tier ?? groups[g]?.tier ?? 0, crit: !!t.crit, g, mods: groups[g]?.safe ? [] : p.mods, choice: p.choice, applied: null, pre, ...(ig ? { ig } : {}) };
  });
  const gs = groups.map((g, i) => ({ conds: g.conds ?? [], move: g.move ?? "", critMove: g.critMove ?? "", tier: g.tier ?? 0, crit: !!g.crit, ...(g.safe ? { safe: true } : {}), ...(g.lower?.length && !g.safe ? { lower: g.lower } : {}), comps: g.comps.map(c => ({ pool: c.pool || "B", sub: c.sub ?? "", nl: c.nl, total: Number(c.total) || 0, formula: c.formula ?? "", dice: c.dice ?? [], kind: c.kind ?? "", src: c.src ?? "", emp: c.emp ?? 0, label: c.label ?? "" })), fx: g.fx ?? [], riders: g.riders ?? [], rows: rows.map((r, k) => (r.g === i ? k : -1)).filter(k => k >= 0) }));
  const state = { name: title, nl: !!nl, groups: gs, rows, originUuid, originMod, after, areaPoint, strike: !!strike, indirect: !!indirect, ...(ignoresGuard ? { ignoresGuard: true } : {}), ...(igTraits ? { igTraits: [...igTraits] } : {}), srcId, escalation: !!escalation, note, noNl: !!noNl, save: !!save, traits: [...(traits ?? [])], ...(Number.isFinite(Number(ap)) && ap !== null && ap !== "" ? { ap: Number(ap) } : {}), ...(Number(echo) > 0 ? { echo: Number(echo) } : {}), ...(safe ? { safe: true } : {}), ...(extras?.length ? { extras: [...extras] } : {}), ...(logAt ? { logAt } : {}), ...(actLog ? { actLog } : {}), lines: lines && Object.values(lines).some(x => String(x ?? "").trim()) ? { ...lines } : null };   // v0.0.334: save: from a Save Action (its chain runs on the Tiers the damage landed: 1 and 2)
  const first = gs[0];
  let da = null;
  if (rolls?.length && first?.comps?.length) {
    try { da = buildDamageAnim(first.comps, { title, actorUuid: actor?.uuid ?? "" }); } catch (e) { /* no anim */ }
  }
  // v0.0.388: into a card that draws its damage (an attack or Save card); an old card (no card model) still gets a damage message
  // v0.0.597 (fresh, a retarget's damage): the old rows go as with replace, the card's rolls stay (its attack roll among them)
  let msg = null;
  if (into && ["attack", "save"].includes(into.getFlag?.(F, "cc")?.kind) && typeof into.update === "function") {
    msg = await writeInto(into, state, rolls, { replace: replace || fresh, keepRolls: fresh && !replace, da });
  } else {
    msg = await ChatMessage.create({
      speaker: ChatMessage.getSpeaker(actor ? { actor } : {}), rolls, content: CC.cardContent(dmgModel(state)),
      flags: { [F]: { ...(da ? { dmgAnim: da } : {}), ccDmg: state, cc: dmgModel(state), damage: (first?.comps ?? []).map(c => ({ pool: c.pool, subtype: c.sub, total: c.total, formula: c.formula, nonlethal: c.nl })),
        dmgCard: { comps: first?.comps ?? [], targets: targets.map(t => ({ uuid: t.uuid, name: t.name, tier: t.tier, crit: !!t.crit })), name: title, fx: first?.fx ?? [], originUuid, originMod, after, areaPoint, strike: !!strike, traits: [...(traits ?? [])], ...(state.ap !== undefined ? { ap: state.ap } : {}), ...(state.echo ? { echo: state.echo } : {}), ...(safe ? { safe: true } : {}) } } }
    });
  }
  if (msg && autoApplyEnabled()) await autoApplyDamageCard(msg);
  return msg;
}

/**
 * v0.1.36: the damage a rule deals to its bearer (Lingering at the end of a turn, an atMoment `damage`, a toll's price): rolled and posted on a damage
 * card of its own, whose target is that creature. dice: what the rule says, its names already numbers (rulequery.mjs diceOf); by: who dealt it;
 * change(comps): a last change (Lingering halved by a Shake Off). Awaited, the damage is applied too when "Apply damage by itself" is on. Null: nothing rolled.
 */
export async function postRuleDamage(actor, { dice, pool = "B", subtype = "", by = null, title = "", originUuid = "", note = "", traits = [], logAt = null, change = null }) {
  const { parseParts, rollParts } = await import("./inline.mjs"), parts = parseParts(`[${pool === "M" ? "R" : "V"}] ${dice}${subtype ? ` ${subtype}` : ""}`);
  if (!parts.damage.length) return null;
  const { comps, rolls } = await rollParts(parts.damage, false), tok = actor.token?.object ?? actor.getActiveTokens?.()[0] ?? null;
  change?.(comps);
  return postCcDamage({ indirect: true, actor: by ?? actor, title, groups: [{ tier: 0, comps, fx: [], riders: [] }], targets: tok ? [{ uuid: tok.document.uuid, name: tok.name, tier: 0, g: 0 }] : [], rolls, originUuid, note, noNl: true, traits, logAt });
}

/**
 * v0.0.388 (pack ONE, Lucas: "C"): one message per Action. The damage is written into the attack or Save card it was rolled from: the card's model
 * keeps it (flags.cc.dmg, drawn by chatcards.mjs damageInHtml) and the damage's state stays flags.ccDmg, so Apply, Undo, Full / Half / Double and the
 * chain work on that message as they did on a damage message. A Save card's later damage (creatures that rolled later) is added to it; replace
 * (the GM's "Roll the damage again") starts over. The dice show with Dice So Nice; the rolls are kept on the message.
 */
// v0.1.43: a group is joined only when its damage is the same (a creature with its own Empowered die or extra gave it to the next one on its Tier)
const dealt = g => JSON.stringify((g.comps ?? []).map(c => [c.pool, c.sub ?? "", !!c.nl, c.total, c.formula ?? ""]));
export function mergeDamage(old, add) {
  if (!old) return add;
  const s = structuredClone(old), base = s.rows.length;
  s.rows.push(...add.rows.map(r => ({ ...r, g: r.g })));
  add.groups.forEach((g, gi) => {
    const idx = add.rows.map((r, k) => (r.g === gi ? base + k : -1)).filter(k => k >= 0);
    const same = s.groups.findIndex(x => x.tier === g.tier && !!x.crit === !!g.crit && !!x.safe === !!g.safe && dealt(x) === dealt(g));
    if (same >= 0) { s.groups[same].rows.push(...idx); idx.forEach(k => { s.rows[k].g = same; }); }
    else { s.groups.push({ ...g, rows: idx }); idx.forEach(k => { s.rows[k].g = s.groups.length - 1; }); }
  });
  return s;
}
async function writeInto(msg, state, rolls = [], { replace = false, keepRolls = false, da = null } = {}) {
  const text = r => JSON.stringify(r.toJSON ? r.toJSON() : r), added = rolls.map(text), nextRolls = m => (replace && !keepRolls ? added : [...(m.rolls ?? []).map(text), ...added]);
  const hasDsn = !!(globalThis.game?.dice3d && rolls.length && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()));
  // v0.0.715 (B2): throw 3D dice and play damage animation BEFORE revealing the damage numbers on the chat card
  let rollsWritten = false;
  if (hasDsn) {
    await msg.update({ rolls: nextRolls(msg) });
    rollsWritten = true;
    await diceLanded(msg.id, 30000);
  }
  if (da) { try { await emitDamageAnim(da); } catch (e) { /* no anim */ } }
  const live = globalThis.game?.messages?.get?.(msg.id) ?? msg;
  if (hasDsn && live === msg && globalThis.game?.messages?.get && !game.messages.get(msg.id)) return null;   // the card was deleted while its dice rolled
  // what the card holds is read now: another creature's damage may have been written on it while these dice rolled
  const prev = replace ? null : live.getFlag(F, "ccDmg"), old = Array.isArray(prev?.rows) && Array.isArray(prev?.groups) ? prev : null;
  const s = mergeDamage(old, { ...state, srcId: msg.id });
  const cc = live.getFlag(F, "cc"), next = { ...cc, dmg: dmgModel(s) }, first = s.groups[0];
  await live.update({
    content: CC.replaceCard(live.content, cc, next),
    ...(rollsWritten ? {} : { rolls: nextRolls(live) }),
    [`flags.${F}.ccDmg`]: s,
    [`flags.${F}.cc`]: next,
    [`flags.${F}.damage`]: (first?.comps ?? []).map(c => ({ pool: c.pool, subtype: c.sub, total: c.total, formula: c.formula, nonlethal: c.nl }))
  });
  return live;
}
/** Is this message a card holding its own damage (pack ONE) rather than a damage message? */
const holdsDamage = msg => { const k = msg.getFlag(F, "cc")?.kind; return k === "attack" || k === "save"; };

/** v0.1.26: why a card kept its old text: it is gone from the chat (nothing to say), it isn't this user's, or an error, which goes to the console (it was
 *  told as "Only the author of this card or the GM can change it" to the GM too). */
export function notSaved(msg, e) {
  if (globalThis.game?.messages?.get && !game.messages.get(msg?.id)) return false;
  if (!msg?.isAuthor && !game.user?.isGM) ui.notifications.warn("Only the author of this card or the GM can change it.");
  else { console.error("twod12 | a card could not be changed", e); ui.notifications.error("This card could not be changed (the error is in the console, F12)."); }
  return false;
}
async function save(msg, s) {
  if (holdsDamage(msg)) {
    const cc = msg.getFlag(F, "cc"), next = { ...cc, dmg: dmgModel(s) };
    try { await msg.update({ content: CC.replaceCard(msg.content, cc, next), [`flags.${F}.ccDmg`]: s, [`flags.${F}.cc`]: next }); return true; }
    catch (e) { return notSaved(msg, e); }
  }
  try { await msg.update({ content: CC.cardContent(dmgModel(s)), [`flags.${F}.ccDmg`]: s, [`flags.${F}.cc`]: dmgModel(s) }); return true; }
  catch (e) { return notSaved(msg, e); }
}

/* ---- the choices, asked of the creature's owner (here, or through the socket) ---- */
const waiting = new Map();
export function registerCcSocket() {
  import("./socket.mjs").then(({ registerSocketHandler, emitSocket }) => {
    registerSocketHandler("ccAsk", async d => {
      if (d.userId !== game.user.id) return;
      const { pickBar } = await import("./pickbar.mjs");
      const id = await pickBar({ icon: "fa-shield-halved", text: d.text, options: d.options, cancel: false });   // v0.0.591 (R11 / P7 C): no way-out button (one of the options is the answer)
      emitSocket("ccAnswer", { reqId: d.reqId, id: id ?? d.options?.[0]?.id ?? "" });
    });
    registerSocketHandler("ccAnswer", d => {
      if (waiting.has(d.reqId)) { waiting.get(d.reqId)(d.id); waiting.delete(d.reqId); }
    });
  }).catch(() => {});
}
/** Ask the creature's answerer (an active owner who is a player, else the GM): resolves to an option's id (the first after 2 minutes). */
export async function askOwner(actor, text, options) {
  const { answererFor } = await import("./healwin.mjs");
  const who = answererFor(actor);
  if (!who || who.id === game.user.id) {
    const { pickBar } = await import("./pickbar.mjs");
    return (await pickBar({ icon: "fa-shield-halved", text, options })) ?? options[0].id;
  }
  const reqId = foundry.utils.randomID();
  return new Promise(res => {
    waiting.set(reqId, res);
    game.socket.emit(SOCKET, { type: "ccAsk", userId: who.id, reqId, text, options });
    ui.notifications.info(`Waiting for ${who.name} to choose for ${actor.name}.`);
    setTimeout(() => { if (waiting.has(reqId)) { waiting.delete(reqId); res(options[0].id); } }, 120000);
  });
}
const POOLS = [{ id: "B", label: "Vigor first" }, { id: "M", label: "Resolve first" }];

/* ---- Apply, Undo, Full / Half / Double ---- */
/** Apply one row with a factor; ask = false: a row with a choice is skipped (Apply all). Returns true when it was applied. */
async function applyRow(s, i, factor = 1, { ask = true, rerun = false, msgId = "", gate = null, landed: all = null } = {}) {
  const r = s.rows[i], g = s.groups[r?.g];
  if (!r || !g || (r.applied && !rerun)) return false;
  const actor = actorOf(r.uuid);
  if (!actor) { ui.notifications.warn(`${r.name} is not on the scene any more.`); return false; }
  const D = await import("./damage.mjs");
  let comps = g.comps;
  // [C] damage: the origin chooses the pool (here: the user applying it)
  if (comps.some(c => c.pool === "C")) {
    const { pickBar } = await import("./pickbar.mjs");
    const p = (await pickBar({ icon: "dti dti-v", text: `<b>${esc(s.name)}</b>: the [C] damage goes to`, options: [{ id: "B", label: "Vigor" }, { id: "M", label: "Resolve" }] })) ?? "B";
    comps = comps.map(c => (c.pool === "C" ? { ...c, pool: p } : c));
  }
  // v0.0.612 (the book, Sorcerer: Fire Bloodline, Unburnt; S31): the damage's source and its Action's traits go with the question, so an Immunity
  // limited to the creature's own [Fire, Spell] Actions (a `value` rule's `own`) counts for this damage only
  const dm = modsOf(actor, damageSrc({ ...s, tier: r.tier }, comps));
  const guard0 = Number(actor?.system?.guard) || 0;   // v0.0.859: the Guard before the hit (the log notes an ignore only when there was one)
  const ig = r.ig ?? (s.ignoresGuard ? "all" : 0), effGuard = guardSeen(actor?.system?.guard, ig);   // v0.0.852 (M4)
  const choice = CC.choiceOf(comps, dm, effGuard, factor);
  if (choice && !ask) return false;
  const choices = {};
  for (const x of CC.dmgModsFor(comps, dm).filter(x => x.split)) choices[x.sub] = await askOwner(actor, `<b>${esc(actor.name)}</b>: Resistance ${esc(CC.subName(x.sub))} reduces which part first?`, POOLS);
  // v0.0.320 (book, Ch. 1): Weak's extra over both pools goes where the origin chooses
  const weakTo = {}, src0 = actorOf(s.originUuid ?? "");
  for (const sub of src0 ? CC.weakSplits(comps, dm) : []) weakTo[sub] = await askOwner(src0, `<b>${esc(src0.name)}</b>: Weakness ${esc(CC.subName(sub))} on <b>${esc(actor.name)}</b>: the extra damage goes to`, [{ id: "B", label: "Vigor" }, { id: "M", label: "Resolve" }]);
  const a = CC.afterResist(comps, dm, { factor, choices, weakTo });
  let guardFirst = "B";
  if (effGuard > 0 && a.B > 0 && a.M > 0 && effGuard < a.B + a.M) guardFirst = await askOwner(actor, `<b>${esc(actor.name)}</b>: the Guard takes which damage first?`, POOLS);
  // Lethal / Nonlethal: a component's own, else the card's
  const nlShare = p => { const all = comps.filter(c => (c.pool === "M" ? "M" : "B") === p), tot = all.reduce((x, c) => x + c.total, 0), n = all.filter(c => c.nl ?? s.nl).reduce((x, c) => x + c.total, 0); return tot ? n / tot : (s.nl ? 1 : 0); };
  const split = (n, p) => { const k = Math.round(n * nlShare(p)); return { l: n - k, n: k }; };
  const buckets = { B: split(a.B, "B"), M: split(a.M, "M"), subs: a.subs };   // v0.0.797: subs, so a later "takes half" halves each subtype
  const nowOf = () => { const x = actor.system; return { "system.damage.bodyLethal": x.damage.bodyLethal, "system.damage.bodyNonlethal": x.damage.bodyNonlethal, "system.damage.mindLethal": x.damage.mindLethal, "system.damage.mindNonlethal": x.damage.mindNonlethal, "system.guard": x.guard ?? 0 }; };
  const sys = actor.system, undo = nowOf();
  // v0.0.995: while it waits with the card's other rows, one landing before it can change this creature (Bear the Blow's half): that is not this row's to undo
  const wait = gate && (async (entry, mark) => {
    let was = null;
    const res = await gate(entry, () => { mark?.(); was = nowOf(); });
    if (was) for (const [k, v] of Object.entries(nowOf())) undo[k] = Math.max(0, undo[k] + v - was[k]);
    return res;
  });
  const guardFx = r.applied?.guardFx ?? [...(actor.effects ?? [])].filter(e => !e.disabled && Number(e.getFlag?.(F, "guardLeft")) > 0).map(e => (typeof e.toObject === "function" ? e.toObject() : JSON.parse(JSON.stringify(e))));
  if (r.applied?.undo) Object.assign(undo, r.applied.undo);
  const report = {};   // v0.0.463: what the reductions and the Guard took (the breakdown after Apply)
  // the Bestiary's rebuild (2026-11-25; book, Bestiary, Ticks): a Minion's ticks by this row's Tier (a Save card's: its own Save, turned over; Tier 0:
  // damage with no Tier, a zone's, a Lingering's), once for this Action (its card: srcId)
  const tick = { tier: Number(r.tier) || 0, save: !!s.save, action: s.srcId || "" };
  if (a.B + a.M > 0) await D.applyToActor(actor, buckets, { announce: false, from: { uuid: s.originUuid ?? "", strike: !!s.strike, tier: Number(r.tier) || 0, traits: [...(s.traits ?? [])], direct: !s.indirect, msgId, name: s.name ?? "", ig }, guardFirst, ignoresGuard: ig, report, comps, factor, nl: !!s.nl, tick, crit: !!r.crit, gate: wait, landed: all });   // pack TALENTS-PT: the components (a split, share.mjs)
  else if (wait) await wait(null);   // no damage: its Effects still land in the card's order
  const took = { B: buckets.B.l + buckets.B.n, M: buckets.M.l + buckets.M.n, ...(Number.isFinite(buckets.ticks) ? { ticks: buckets.ticks } : {}) };
  const bd = (Number(undo["system.damage.bodyLethal"]) || 0) + (Number(undo["system.damage.bodyNonlethal"]) || 0) + took.B, md = (Number(undo["system.damage.mindLethal"]) || 0) + (Number(undo["system.damage.mindNonlethal"]) || 0) + took.M;
  const after = statesOf(boxesOf(sys), bd, md);
  let bl = after.bloodied, st = after.strained;
  let down = sys.pool > 0 && (bd + md) >= sys.pool;
  // a Minion: Bloodied or Strained at 1 tick left, by the pools of that damage (roundrules.mjs minionState)
  if (sys.isMinion) { const R = await import("./roundrules.mjs"), ms = R.minionState({ max: sys.ticksMax ?? sys.pool, lost: bd + md, by: took.ticks ? `${a.B > 0 ? "B" : ""}${a.M > 0 ? "M" : ""}` : sys.tickBy }); bl = ms.bloodied; st = ms.strained; }
  if (!statesAuto()) { bl = !!sys.bloodied; st = !!sys.strained; down = !!sys.atZero; }   // v0.1.52: as set by hand
  const landed = CC.riderLands(a.B + a.M);
  const firstTime = !r.applied?.ridersDone;
  const E = await import("./effects.mjs");
  const origin = { ...E.originInfo(s.originUuid), ...E.echoRounds(s.echo), ...E.safeOnly(s.safe), srcName: s.name ?? "", escalation: !!s.escalation, ...(Number.isFinite(s.originMod) ? { mod: s.originMod } : {}), ...(s.traits?.length ? { traits: [...s.traits] } : {}),
    cause: { actionName: s.name ?? "", tier: Number(r.tier) || 0, ap: s.ap ?? null, traits: [...(s.traits ?? [])] } };   // v0.0.742: the context of what it gives (this row's Tier)   // v0.0.612: the source Action's traits stay on the effects it gives (a Lingering's own damage: Unburnt)
  const rawPre = (await import("./share.mjs")).groupComps(comps, factor).reduce((sum, g) => sum + g.total, 0);   // v0.0.797: each subtype halved on its own
  // v0.1.29 (fight 4: a hit with no line): what an Effect took off the roll before the card (Frays of Sleep, actions.mjs) is raw damage too, and reduced
  const lowered = (g.lower ?? []).map(x => ({ ...x, kind: "reduce", v: Math.ceil(x.v * factor) })), low = lowered.reduce((n, x) => n + x.v, 0);
  let dmgLogId = "";
  if (took.B + took.M > 0 || rawPre + low > 0) {
    let src = null; try { src = s.originUuid ? await fromUuid(s.originUuid) : null; } catch (e) { src = null; }
    const netTot = took.B + took.M;
    // v0.0.532 (playtest 11: "the Grave Wisp's row: Raw 15, Net 21"): a Weakness adds to the damage (its Weak Holy 3 on two Drawing Lights): the
    // raw damage is what would land before the reductions, Weak's extra in it, so Raw is never below what landed
    // v0.0.582 (playtest 8's report: "Goblin Sneak 1 takes 2 Vigor (raw 9, −7)", Reduced 7 and Attempted 450%): a Minion's ticks are no reduction:
    // its line counts the ticks it lost, Raw and Net alike, and keeps the damage that removed them as a note
    const minion = Number.isFinite(took.ticks);
    const rawLog = minion ? netTot : Math.max(rawPre, a.B + a.M) + low;
    const redBy = minion ? 0 : Math.max(0, rawLog - netTot);
    const cuts = [...(minion ? [] : lowered), ...(report.mods ?? [])];
    const redParts = cuts.filter(m => m.v).map(m => `${m.label} −${m.v}`);
    if (a.B + a.M < rawPre) redParts.unshift(`Resistance −${rawPre - (a.B + a.M)}`);
    const protMod = cuts.find(m => m.byUuid) ?? cuts.find(m => /^Judge \((.+)\)$/.test(m.label));
    let protActor = null;
    if (protMod?.byUuid) { try { const d = await fromUuid(protMod.byUuid); protActor = d?.actor ?? d ?? null; } catch (e) { protActor = null; } }
    else if (protMod) { const m = /^Judge \((.+)\)$/.exec(protMod.label); protActor = m ? (game.actors?.find?.(x => x.name === m[1]) ?? null) : null; }
    const sameSideCheck = (await import("./damagelog.mjs")).sameSide;
    const srcTok = src?.documentName === "Token" ? src : src?.token ?? src?.getActiveTokens?.()[0]?.document ?? src?.prototypeToken ?? null;
    const tgtTok = actor?.token ?? actor?.getActiveTokens?.()[0]?.document ?? actor?.prototypeToken ?? null;
    const isAlly = !!src && ((src?.actor ?? src)?.uuid === actor.uuid || sameSideCheck(srcTok?.disposition, tgtTok?.disposition));
    const enclog = await import("./enclog.mjs");
    if (!src) console.warn(`[twod12 B14] a damage line with no source creature: "${s.name}" on ${actor.name} (originUuid: "${s.originUuid ?? ""}"); the Encounter Log writes it as "?"`);
    const ig0 = ig, hadGuard = guard0 > 0;   // v0.0.859 (pricing): what the line notes
    const named = (g.comps ?? []).filter(c => c.label && c.kind !== "A" && Number(c.total) > 0).map(c => ({ name: c.label, n: Number(c.total) || 0 }));
    try { dmgLogId = (await enclog.logDamageCard({ act: s.actLog ?? "", ig: hadGuard ? ig0 : 0, named, origin: src, target: actor, v: took.B, r: took.M, raw: rawLog, reducedBy: redBy, reducedSource: protActor, reducedNote: redParts.join(", "), ally: isAlly, note: g.crit ? "Critical" : "", extras: s.extras ?? [], mods: cuts, ...(minion ? { ticks: took.ticks, ticksFrom: Math.max(rawPre, a.B + a.M) } : {}), ...enclog.explodedOf(g.comps), countDice: s.rows.findIndex(x => x.g === r.g) === i, at: s.logAt ?? null })) || "";   /* v0.0.631: logAt, a Lingering's turn */ } catch (e) { console.warn("twod12 | encounter dmg log", e); }
    if (netTot > 0) {
      try { await (await import("./damagelog.mjs")).logDamage({ originUuid: s.originUuid ?? "", originName: src?.name ?? s.name ?? "", targetName: r.name, targetUuid: r.uuid ?? "", amount: netTot }); } catch (e) { console.warn("twod12 | damage log", e); }
      try { await D.applyDownEffects({ ...s, fx: g.fx }, actor, r.uuid, game.messages?.get?.(msgId) ?? null); } catch (e) { console.warn("twod12 | Down effects", e); }
      try { await (await import("./triggers.mjs")).runDamageTriggers(src, actor, r.uuid, comps, { from: { strike: !!s.strike, tier: Number(r.tier) || 0, traits: [...(s.traits ?? [])], direct: !s.indirect }, cause: origin.cause }); } catch (e) { console.warn("twod12 | triggers", e); }
    }
  }
  if (firstTime) {
    const card = game.messages?.get?.(msgId) ?? null;   // v0.1.52: where what isn't given by itself is written
    const auto = (g.fx ?? []).filter(x => x.mode === "auto" && (!x.rider || landed)).map(fxGift);
    await giveFx(auto, [r.uuid], origin, null, { msg: card });
    // v0.0.418 (playtest 5, G1-G3: Brutal Swing's Prone, Dread Whisper's Dazed, Snap Shot's Hindered): the Tier's conditions, when its damage landed
    if (landed && (g.conds ?? []).length) {
      const { applyConditionChip } = await import("./inline.mjs");
      let user = null; try { const d = s.originUuid ? await fromUuid(s.originUuid) : null; user = d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { user = null; }
      for (const chip of g.conds) { try { await applyConditionChip(chip, { targets: [{ uuid: r.uuid, name: r.name, crit: !!r.crit }], actor: user, attrVal: Number.isFinite(s.originMod) ? s.originMod : null, cause: origin.cause, echo: s.echo ?? 0, safe: !!s.safe, held: card }); } catch (e) { console.warn("twod12 | a Tier's condition", chip, e); } }
    }
    // v0.0.440 (Lucas, checklist: Seizing Cut "didn't slide automatically"): the Tier's forced movement, then the conditions written after it
    // the audit, C1-010 (book, Chapter 3): the Tier's, the Critical's and the Bloodied / Strained lines' movements of one kind are one, at the highest value
    if (landed && (g.move || g.critMove)) {
      const { runTierMove, tierMoveThen, parseInline, highestMoves, atDistance } = await import("./inline.mjs"), { moveDistance } = await import("./move.mjs");
      let user = null; try { const d = s.originUuid ? await fromUuid(s.originUuid) : null; user = d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { user = null; }
      const state = { b: bl, s: st }, valueOf = cfg => moveDistance(cfg, user), own = highestMoves([g.move, g.critMove], valueOf);
      const lines = stateLinesFor(s.lines, r.pre ?? {}, state, r.tier ?? 0).filter(t => !isMoveAddLine(t)), all = highestMoves([...own.texts, ...lines], valueOf).values;
      r.moved = [...own.values.keys()];   // the chain leaves these kinds out of the lines (runChainIn)
      for (const text of own.texts) {
        const cfg = parseInline("Move", tierMoveThen(text).move);
        const dist = all.get(cfg.kind) + moveAddFor(s.lines, r.pre ?? {}, state, r.tier ?? 0, cfg.kind);
        let moveText = dist === own.values.get(cfg.kind) ? text : atDistance(text, cfg.kind, dist);
        const alt = moveAltFor(s.lines, r.pre ?? {}, state, r.tier ?? 0, cfg.kind);
        if (alt === "slid") {
          const origWord = cfg.kind === "pushed" ? "Push" : "Pull", why = bl ? "Bloodied" : "Strained";
          const { pickBar } = await import("./pickbar.mjs");
          // v0.0.591 (the Situational tab, R1): the Action's name the title, the sentence a whole one
          const pick = await pickBar({ icon: "fa-route", text: `<b>${esc(s.name)}</b>: ${esc(r.name)} is ${why}. Slide ${dist} instead of ${origWord.toLowerCase()}ing?`, options: [{ id: "slid", label: `Slide ${dist}` }, { id: cfg.kind, label: `${origWord} ${dist}` }] });
          if (!pick) moveText = "";
          else if (pick === "slid") moveText = moveText.replace(new RegExp(`@Move\\[${cfg.kind}\\b`), "@Move[slid");
        }
        // the Bestiary's rebuild: the movement's Collision belongs to this Action (no second tick on a Minion it already ticked)
        if (moveText) try { await D.withTickScope(s.srcId || "", () => runTierMove(moveText, { targets: [{ uuid: r.uuid, name: r.name, crit: !!r.crit }], actor: user, attrVal: Number.isFinite(s.originMod) ? s.originMod : null, message: game.messages?.get?.(s.srcId) ?? null, held: card })); } catch (e) { console.warn("twod12 | a Tier's movement", e); }
      }
    }
  }
  const rwi = [...CC.dmgModsFor(comps, dm).map(x => ({ kind: x.kind, sub: x.sub, label: x.label, v: x.v })), ...(report.mods ?? [])];   // v0.0.484: keep sub so Resist/Weak/Immune show in the post-Apply breakdown ledger
  r.applied = { took, mods: rwi, state: (down || (bl && st)) ? "down" : bl ? "bloodied" : st ? "strained" : "", post: { b: bl, s: st }, logId: dmgLogId, factor, undo, ...(guardFx.length ? { guardFx } : {}), landed, ridersDone: true, chainDone: r.applied?.chainDone ?? false };
  return true;
}
/** v0.0.995: several rows of one card applied: their damage waits together, so a Reaction to it is asked once, for whichever creature its user picks
 *  (together.mjs). Returns the rows applied, in the card's order. */
export async function applyRows(s, keys, msgId = "") {
  const { landTogether, groupsOnce } = await import("./together.mjs"), { damageMoments, landedMoments } = await import("./moment.mjs"), done = [], landed = [];
  try {
    for (const g of groupsOnce(keys, k => s.rows[k]?.uuid)) {
      const ok = await landTogether(g.map(k => gate => applyRow(s, k, 1, { ask: false, msgId, gate, landed })), damageMoments);
      done.push(...g.filter((k, n) => ok[n]));
    }
  } finally { if (landed.length) landedMoments(landed); }   // v0.1.9 (book, Chapter 2, At its moment): the Triggers, once all of it has landed
  return done.sort((a, b) => a - b);
}
/** The "After the damage" chain, once, for the rows just applied whose damage landed (s.lines on any landed Tier, gated by stateLinesFor; s.after on any landed
 *  Tier too: the Scoundrel's Foundry pass, the book's Chapter 2, an Effect line happens whatever the roll unless it names its Tiers (a chip's tier:N). */
async function runChain(s, idx, msg = null) {   // v0.0.404: msg, the card (the chain's lines go into it)
  // the Bestiary's rebuild (2026-11-25): the chain's Pushes are this Action's (a Minion it ticked loses no second tick to their Collision)
  const D = await import("./damage.mjs");
  return D.withTickScope(s.srcId || "", () => runChainIn(s, idx, msg));
}
async function runChainIn(s, idx, msg = null) {
  const landed = idx.map(i => s.rows[i]).filter(r => r?.applied?.landed && !r.applied.chainDone);
  const afterList = landed;   // was Tier 2+ (the old "General Effects only on Tier 2 and 3"); a card names its Tiers with tier:N
  if ((!s.lines || !landed.length) && (!s.after || !afterList.length)) return;
  for (const r of landed) r.applied.chainDone = true;
  let actor = null; try { actor = s.originUuid ? await fromUuid(s.originUuid) : null; } catch (e) { actor = null; }
  const { runAfter, withoutMoves } = await import("./inline.mjs");
  // the core rework batch 2 & 3: each target's Bloodied / Strained lines, after its damage landed (any Tier unless the line itself names a Tier)
  if (s.lines && landed.length) {
    const user = actor?.documentName === "Actor" ? actor : (actor?.actor ?? null);
    for (const r of landed) {
      const a = actorOf(r.uuid), texts = stateLinesFor(s.lines, r.pre ?? {}, { b: !!a?.system?.bloodied, s: !!a?.system?.strained }, r.tier ?? 0);
      for (const t of texts) {
        try { (await import("./enclog.mjs")).logStateChange(a, a?.system?.bloodied ? "Bloodied" : "Strained", { cardLine: `${s.name}: ${String(t).replace(/@\w+\[[^\]]*\](\{([^}]*)\})?/g, (_, __, l) => l ?? "").trim()}`, line: true }); } catch (e) { /* no log */ }   // v0.0.582: the card's line, not a new state
        if (isMoveAddLine(t)) continue;   // already folded into the Tier's single forced movement in applyRow
        try { await runAfter(withoutMoves(t, r.moved ?? []), { save: !!s.save, actor: user, targets: [{ uuid: r.uuid, name: r.name, tier: r.tier, crit: !!r.crit, comps: s.groups?.[r.g]?.comps ?? [], factor: Number(r.applied?.factor) || 1 }], attrVal: Number.isFinite(s.originMod) ? s.originMod : null, message: msg, byItself: true, echo: s.echo ?? 0, safe: !!s.safe }); }
        catch (e) { console.warn("twod12 | a Bloodied / Strained line", e); }
      }
    }
  }
  if (!s.after || !afterList.length) return;
  // pack TALENTS-PT: each target's damage as dealt (its group's components and the factor applied: Ricochet's half, bounce.mjs)
  await runAfter(s.after, { save: !!s.save, actor: actor?.documentName === "Actor" ? actor : (actor?.actor ?? null), targets: afterList.map(r => ({ uuid: r.uuid, name: r.name, tier: r.tier, crit: !!r.crit, comps: s.groups?.[r.g]?.comps ?? [], factor: Number(r.applied?.factor) || 1 })), attrVal: Number.isFinite(s.originMod) ? s.originMod : null, areaPoint: s.areaPoint ?? null, message: msg, byItself: true, echo: s.echo ?? 0, safe: !!s.safe });
}
async function lockSource(s) {
  const src = s.srcId ? game.messages.get(s.srcId) : null;
  if (src && !src.getFlag(F, "ccApplied")) { try { await src.setFlag(F, "ccApplied", true); } catch (e) { /* not the author */ } }
}
const busy = new Set();

function autoApplyEnabled() {
  try { return game.settings.get(F, "autoApplyDamage") === true; } catch (e) { return false; }
}

/** Row indices eligible for automatic damage application (unapplied, no Resist/Guard split choice, no [C] pool choice). */
export function autoApplyRows(s) {
  if (!s?.rows?.length) return [];
  return CC.applyAllRows(s.rows).filter(k => {
    const r = s.rows[k], g = s.groups?.[r?.g];
    if (!g) return false;
    return !(g.comps ?? []).some(c => c.pool === "C");
  });
}

async function autoApplyDamageCard(msg) {
  if (!msg?.id || busy.has(msg.id)) return;
  const s0 = msg.getFlag?.(F, "ccDmg");
  if (!s0?.rows?.length) return;
  if (!msg.isAuthor && !game.user?.isGM) return;
  const eligible = autoApplyRows(s0);
  if (!eligible.length) return;
  busy.add(msg.id);
  try {
    const s = foundry.utils.deepClone(s0), done = await applyRows(s, eligible, msg.id);
    if (!done.length) return;
    await save(msg, s);
    await lockSource(s);
    busy.delete(msg.id);   // v0.0.700 (B3): damage is committed; don't block the card while runChain waits on Reactions
    await runChain(s, done, msg);
    await save(msg, s);
  } catch (e) {
    console.warn("twod12 | autoApplyDamage", e);
  } finally {
    busy.delete(msg.id);
  }
}

export async function ccDamageClick(kind, button, msg) {
  if (busy.has(msg.id)) { console.warn(`[twod12 busy] ${kind} on a damage card already being applied (playtest 26, Heckle / Slip Away)`, new Error().stack); return ui.notifications.info("This damage is being applied (or waits for a Reactions message or a choice)."); }
  const s0 = msg.getFlag(F, "ccDmg");
  if (!s0) return;
  if (!msg.isAuthor && !game.user.isGM) return ui.notifications.warn("Only the author of this card or the GM can apply it.");
  busy.add(msg.id);
  try {
    const s = foundry.utils.deepClone(s0), i = Number(button.dataset.row), f = Number(button.dataset.factor) || 1;
    if (kind === "ccDmgTarget") {
      const toks = game.user.targets.size ? [...game.user.targets] : (canvas.tokens?.controlled ?? []);
      if (!toks.length) return ui.notifications.warn("Target or select a token first.");
      const user = actorOf(s.originUuid ?? "");   // v0.0.852 (M4): each new row's ignored Guard, from the user's rules for that target
      s.rows = toks.map(t => { const ig = s.ignoresGuard ? "all" : s.igTraits && user ? guardIgnoredBy(user, s.igTraits, t.actor, { crit: !!s.groups[0]?.crit, tier: s.groups[0]?.tier, ap: s.ap, targets: toks.map(x => x.actor).filter(Boolean) }) : 0; const p = rowPreview(s.groups[0]?.comps ?? [], t.actor, { ...damageSrc({ ...s, tier: s.groups[0]?.tier }, s.groups[0]?.comps), ig }); return { ...(ig ? { ig } : {}), uuid: t.document.uuid, name: t.name, tier: s.groups[0]?.tier ?? 0, crit: !!s.groups[0]?.crit, g: 0, mods: p.mods, choice: p.choice, applied: null }; });
      s.groups.forEach((g, gi) => { g.rows = gi === 0 ? s.rows.map((r, k) => k) : []; });
      await save(msg, s);
    } else if (kind === "ccApply") { if (await applyRow(s, i, f, { msgId: msg.id })) { await save(msg, s); await lockSource(s); busy.delete(msg.id); await runChain(s, [i], msg); await save(msg, s); } }
    else if (kind === "ccApplyAll") {
      // v0.0.398: the multi-target card's Apply all is a Tier's (data-group): only that group's rows
      const only = button?.dataset?.rows ? button.dataset.rows.split(",").map(Number) : null;   // v0.0.400: an "N×" line's rows
      const gsel = button?.dataset?.group, inGroup = k => (only ? only.includes(k) : true) && (gsel === undefined || gsel === "" || (Number.isInteger(s.rows[k]?.g) ? s.rows[k].g === Number(gsel) : (s.groups?.[Number(gsel)]?.rows ?? []).includes(k)));
      const done = await applyRows(s, CC.applyAllRows(s.rows).filter(inGroup), msg.id);
      if (!done.length) ui.notifications.info("Each row left needs a choice: apply them one by one.");
      await save(msg, s); if (done.length) await lockSource(s); busy.delete(msg.id); await runChain(s, done, msg); await save(msg, s);
    } else if (kind === "ccUndo" || kind === "ccAdjust") {
      const r = s.rows[i];
      if (!r?.applied) return;
      const actor = actorOf(r.uuid);
      if (r.applied.logId) { try { await (await import("./enclog.mjs")).patchLine(r.applied.logId, { off: true, why: kind === "ccUndo" ? "undone" : "adjusted" }); } catch (e) { /* no log */ } }
      if (actor) {
        await (await import("./damage.mjs")).writeDamage(actor, r.applied.undo, { twod12Reset: true });
        if (r.applied.guardFx?.length && actor.isOwner) {
          const toUpdate = [], toCreate = [];
          for (const snap of r.applied.guardFx) {
            const cur = snap._id ? actor.effects.get(snap._id) : null;
            if (cur) toUpdate.push({ _id: cur.id, [`flags.${F}.guardLeft`]: snap.flags?.[F]?.guardLeft ?? 0 });
            else { const copy = { ...snap }; delete copy._id; toCreate.push(copy); }
          }
          if (toUpdate.length) await actor.updateEmbeddedDocuments("ActiveEffect", toUpdate);
          if (toCreate.length) await actor.createEmbeddedDocuments("ActiveEffect", toCreate);
        }
      }
      if (actor) { try { await (await import("./moment.mjs")).undoReports(msg, actor.uuid); } catch (e) { console.warn("twod12 | the Reactions report", e); } }
      if (kind === "ccUndo") { r.applied = null; await save(msg, s); }
      else if (await applyRow(s, i, f, { rerun: true, msgId: msg.id })) await save(msg, s);
    }
  } finally { busy.delete(msg.id); }
}

/** The damage stamp opens its roll card: the chat scrolls to it and it flashes. */
export function openSource(msg) {
  const id = msg.getFlag(F, "ccDmg")?.srcId;
  const el = id ? document.querySelector(`#chat [data-message-id="${id}"], .chat-log [data-message-id="${id}"]`) : null;
  if (!el) return ui.notifications.info("Its roll card is not in the chat log any more.");
  el.querySelector(".cc-card")?.classList.remove("collapsed");
  import("./chatscroll.mjs").then(m => m.releaseChatLogs()).catch(() => {});   // v0.0.421: this scroll unpins the chat (it doesn't jump back down)
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.classList.add("cc-flash"); setTimeout(() => el.classList.remove("cc-flash"), 1600);
}

/** v0.0.346: an Action's card in a window (the start-of-the-encounter stack's Card button). */
export async function openItemCardWindow(item) {
  const { buildSoloCard } = await import("./actioncard.mjs");
  const html = await buildSoloCard(item);
  const { ApplicationV2 } = foundry.applications.api;
  class CardWindow extends ApplicationV2 {
    static DEFAULT_OPTIONS = { classes: ["twod12", "cc-window"], window: { resizable: true }, position: { width: 440, height: "auto" } };
    async _renderHTML() { const d = document.createElement("div"); d.className = "twod12 chat"; d.innerHTML = html; return d; }
    _replaceHTML(result, content) { content.replaceChildren(result); }
  }
  new CardWindow({ window: { title: item?.name ?? "Card" } }).render(true);
}

/** The Card button: the Action's full card in a window, with the roll's sources (the same as the breakdown's hovers: never hover-only). */
export async function openCardWindow(msg) {
  const f = msg.getFlag(F, "action"), m = msg.getFlag(F, "cc");
  let item = null;
  try { const a = f?.actorUuid ? await fromUuid(f.actorUuid) : null; item = a?.items?.get?.(f.itemId) ?? null; } catch (e) { item = null; }
  // v0.0.322 (Lucas): the new card (as the sheets show it), with its title line; "This roll" stays under it
  const { buildSoloCard } = await import("./actioncard.mjs");
  const card = item ? await buildSoloCard(item) : "";
  const src = (m?.rows ?? []).map(r => {
    const bb = CC.boonBaneLines(r).map(x => `${x.kind === "boon" ? "Boon" : "Bane"} ${x.val >= 0 ? "+" : "−"}${Math.abs(x.val)}${x.name ? `: ${esc(x.name)}` : ""}`);
    const mods = (r.mods ?? []).filter(x => Number(x.v)).map(x => `${x.v > 0 ? "+" : "−"}${Math.abs(x.v)} ${esc(x.label)}`);
    return `<li><b>${esc(r.name || "Roll")}</b>: 2d12 ${r.d1.join("+")} · ${r.d2.join("+")}${r.dropped ? ` (dropped ${r.dropped.join("+")})` : ""}${[...bb, ...mods].length ? `; ${[...bb, ...mods].join("; ")}` : ""} = ${r.total}</li>`;
  }).join("");
  const extra = (m?.sources ?? []).map(x => `<li>${esc(x)}</li>`).join("");
  const html = `${card}${src || extra ? `<div class="cc-card cc-srcs"><b>This roll</b><ul>${src}${extra}</ul></div>` : ""}`;
  const { ApplicationV2 } = foundry.applications.api;
  class CardWindow extends ApplicationV2 {
    static DEFAULT_OPTIONS = { classes: ["twod12", "cc-window"], window: { resizable: true }, position: { width: 440, height: "auto" } };
    async _renderHTML() { const d = document.createElement("div"); d.className = "twod12 chat"; d.innerHTML = html; return d; }
    _replaceHTML(result, content) { content.replaceChildren(result); }
  }
  new CardWindow({ window: { title: item?.name ?? m?.name ?? "Card" } }).render(true);
}
