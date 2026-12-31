// v0.0.292 (PACK ROLL-DIALOG): what the roll dialog shows, built from what useAction (actions.mjs) already computed: the Versions (traits, meta line,
// Tier table), the Modifier chips (each source by name, its scope: shared, or one creature's), the creatures and their Defenses, the blocked states.
// The dialog itself is rolldlg.mjs (pure) and rollwindow.mjs (the window).
import { boonsAuto } from "./autolevel.mjs";   // v0.1.54
import { tokenPic } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { apLessOf } from "./hooks.mjs";
import { areaWords } from "./linearea.mjs";
import { TWOD12, traitGroupOf, orderTraits, effectiveFrequency, FREQ_COLORS, distanceText, vsText, doomStatus, highlightText, weaponSubtypes } from "./config.mjs";
import { modifierList, savesAgainst, theirSideOfSave, ONE_TARGET_SYN } from "./effects.mjs";
import { bonusesNotNow, guardIgnoredBy } from "./bonus.mjs";
import { isFaded } from "./usage.mjs";
import { combatantOf, getAP, getRAP } from "./combat.mjs";
import { applyTalentMods } from "./preview.mjs";
import { esc } from "./util.mjs";
import { saveDcOf, spellMarks, rollTraits } from "./rollsource.mjs";
import { actionSlugOf } from "./facts.mjs";
import { cleanLabel, versionButtons } from "./cardview.mjs";
import { spendCant, priceTail, timeWord } from "./price.mjs";
import { versionCardLines } from "./cardlines.mjs";   // Pack CARD-ONE step 3
import { scopeOfId } from "./rolldlg.mjs";   // P1b: the scope of a modifier id
import { mapGate, inEncounter, escalationOf } from "./escalation.mjs";   // v0.0.854: the target's side, for the willing chip
import { givesOn, actorMagicRanks, formatSpellRanks, isSpellAction, overcastOfAction, parseSpellRanksFull, spellEligibility, stretchMarks, classMagicPlan } from "./magic.mjs";
import { plainEnrichers } from "./sheetmodel.mjs";
import { stretchCap } from "./roundrules.mjs";
import { overcastRanks, itemIdMarks, stretchesAsked } from "./rulequery.mjs";   // v0.0.939
/** v0.0.945 (Lucas: Blood Bloom's stretch showed "@Condition[bleed"): a spell's Overcast with each text's buttons drawn (html), and what it gives each of its Tiers drawn (givesHtml: { tier: html }). */
async function drawnOvercast(item) {
  const ov = overcastOfAction(item), TE = foundry.applications?.ux?.TextEditor?.implementation;
  const draw = async t => { try { return highlightText(await TE.enrichHTML(t, { relativeTo: item })); } catch (e) { return esc(plainEnrichers(t)); } };
  return { ...ov, path: await Promise.all(ov.path.map(async p => ({ ...p, html: await draw(p.text), givesHtml: p.gives ? Object.fromEntries(await Promise.all((p.tiers ?? []).map(async n => [n, await draw(givesOn(p.gives, n))]))) : {} }))) };
}
/** v0.1.54: a Boons and Banes line that applies starts ticked, or, with "Boons and Banes" off, waits for its tick. */
const begins = () => (boonsAuto() ? "on" : "off");
/** Pure but for the map's side (v0.0.854): the "Willing target (Favored)" chip of each target that is the roller, its ally, or Unconscious. */
export function willingChips(actor, creatures, c = {}) {
  const actorOf = u => (c.perT ?? []).find(p => p.actorUuid === u)?.actor ?? (c.targetToken?.actor?.uuid === u ? c.targetToken.actor : null) ?? (c.aimed ?? []).find(tk => tk.actor?.uuid === u)?.actor ?? null;
  const out = [];
  for (const cr of creatures ?? []) {
    const t = actorOf(cr.uuid);
    if (!t) continue;
    const out1 = !!t.statuses?.has?.("unconscious"), mine = t === actor || t.uuid === actor?.uuid || mapGate("side", actor, t) === "ally";
    if (!out1 && !mine) continue;
    out.push({ id: `syn:willing|${cr.uuid}`, scope: cr.uuid, row: "boons", kind: "fav", n: 1, label: "Willing target", start: out1 ? begins() : "off", tip: "" });
  }
  return out;
}

export { cleanLabel };

/** v0.0.962: on a Save Action, the chips that are the target's side (its Cover, the effects on it): counted on its own Save (saveTargets below), never as your Banes. */
export const markTheirs = (actor, chips) => { for (const x of chips) if (x.fx && theirSideOfSave(actor, x.fx)) x.theirs = true; return chips; };
/** The kinds of synthetic modifiers that are about one target (the creature's box), not about you (the shared panel). */
const TARGET_SYN = ONE_TARGET_SYN;
// v0.0.297: cleanLabel moved to cardview.mjs (pure: the sheet card's "Your roll" strip uses it too); re-exported here
const dcWord = info => (info?.defense === "armor" ? "AD" : info?.defense === "ward" ? "WD" : info?.defense === "vs" ? ({ body: "Bo", mind: "Mi", appeal: "Ap", instinct: "In" })[info.vs] ?? "DC" : "DC");

/** The roll modes Foundry offers, [[key, label]], and the chat's current one. */
export function rollModes() {
  try {
    // v0.0.620 (Lucas's console: "CONFIG.Dice.rollModes is deprecated in favor of CONFIG.ChatMessage.modes", V14): the V14 list first; the old one
    // only where it is missing. The chat's current mode: V14's setting "messageMode", else the old "rollMode"; one not in the list, the list's first.
    const v14 = CONFIG.ChatMessage?.modes;
    const list = Object.entries(v14 ?? CONFIG.Dice?.rollModes ?? {}).map(([k, v]) => [k, game.i18n.localize(typeof v === "string" ? v : v?.label ?? k)]);
    let cur = "";
    for (const key of v14 ? ["messageMode", "rollMode"] : ["rollMode"]) { try { const v = game.settings.get("core", key); if (v) { cur = v; break; } } catch (e) { /* not registered in this version */ } }
    if (!list.some(([k]) => k === cur)) cur = list[0]?.[0] ?? "publicroll";
    return { list, cur };
  } catch (e) { return { list: [], cur: "publicroll" }; }
}

/** Pure (v0.0.916, out of rollDialogInput): the modifiers (effects.mjs modifierList, the map's) as the dialog's chips; a creature's own under its uuid. */
export function modChips(mods, creatures = [], multi = false) {
  const tgtName = uuid => creatures.find(x => x.uuid === uuid)?.name ?? "";
  const single = !multi ? creatures[0]?.uuid : null;
  const scopeOf = id => {
    const s = String(id);
    if (s.includes("|")) return scopeOfId(s, creatures, single);   // P1b (C2): the rule is rolldlg.mjs's, shared with the Check window
    if (s.startsWith("syn:") && TARGET_SYN.has(s.slice(4)) && single) return single;
    return "shared";
  };
  const chips = [];
  for (const m of mods) {
    // v0.0.301 (PACK BB): a source that makes the roll Doomed or Favored (High cover: Doomed, and no Field Banes)
    if (!m.info && (m.doomed || m.favored) && !(m.boons || m.banes)) {
      const scope = scopeOf(m.id), label = cleanLabel(m.name, scope !== "shared" ? tgtName(scope) : "");
      chips.push({ id: m.id, fx: m.id, scope, row: m.doomed ? "banes" : "boons", kind: m.doomed ? "doom" : "fav", n: 1, label, start: m.match ? begins() : "na", force: !m.match, why: m.naWhy || m.predicate || "", tip: m.predicate ?? "", text: m.text ?? "", where: m.where ?? "", lasts: m.lasts ?? "", rule: m.rule ?? null });
      continue;
    }
    if (m.info || !(m.boons || m.banes)) continue;
    const scope = scopeOf(m.id), boon = (m.boons ?? 0) >= (m.banes ?? 0) && m.boons > 0, n = boon ? m.boons : m.banes;
    const label0 = cleanLabel(m.name, scope !== "shared" ? tgtName(scope) : "");
    const label = n > 1 && !/\d/.test(label0) ? `${label0} ×${n}` : label0;
    chips.push({ id: m.id, fx: m.id, scope, row: boon ? "boons" : "banes", kind: boon ? "boon" : "bane", n, bb: m.bb ?? "", label, start: m.match ? begins() : "na", force: !m.match, why: m.naWhy || m.predicate || "", tip: m.predicate ?? "", text: m.text ?? "", where: m.where ?? "", lasts: m.lasts ?? "", rule: m.rule ?? null });
  }
  return chips;
}

/**
 * c: { actor, item, versions, src, useTraits, dlgTraits, previewWeapon, multi, perT, targetToken, rollsAtOthers, isSelf, areaSet, areaOutcome, extraMods,
 *   forVersion(ap) → { steps, bonusSeen (Map) } (v0.1.3), newAction (v0.0.951: not a granted or free use: the Effects that end when a new Action starts are left out), usesReload, notices, opts, dcInfo, seen, seenWhy, mine, unseenYou, outOfRange, partsFor(version) → { tiers, crit, effects } }
 */
export async function rollDialogInput(c) {
  const { actor, item, src } = c, it = item.system;
  const tname = k => TWOD12.traits[k] ?? k;
  const traits = orderTraits([...c.useTraits].filter(k => !String(k).startsWith("__"))).map(k => { const g = traitGroupOf(k); return { key: k, label: tname(k), group: g, groupLabel: TWOD12.traitGroups.find(x => x.key === g)?.label ?? "Keywords", tip: TWOD12.traitHelp?.[k] ?? "" }; });
  // The AP the character has (in a started combat, on any turn): a Version that costs more is disabled
  const cbt = game.combat?.started ? combatantOf(actor) : null, have = cbt ? getAP(cbt) : null, rap = cbt && it.reaction ? getRAP(cbt) : 0;
  const freq = effectiveFrequency(it);
  const meta = { escalation: Number(it.escalation) || 0, targets: String(it.targets ?? "").trim(), dist: (() => { const d = distanceText(it); return /^\d+$/.test(d) ? `${d} sq.` : d.replace(/(\d+)\s*(?:squares?|sq\.?)$/i, "$1 sq."); })(),
    vs: vsText(it, { src, fists: item.getFlag?.("twod12", "basic") === "fists", rolls: true }), requirements: String(it.requirements ?? "").trim(), trigger: String(it.triggerText ?? "").trim(), triggerHtml: (() => { const t = String(it.trigger ?? "").trim(); try { return t ? highlightText(esc(t)) : ""; } catch (e) { return ""; } })(), triggerKind: it.reactionKind ?? "" };
  const versions = [];
  for (const v0 of c.versions) {
    const v = c.talentMods ? applyTalentMods(v0, c.talentMods) : v0;
    const parts = await c.partsFor(v);
    // v0.0.874: the daily 1 AP less (Combat Hallmark) shows its cost
    const vb = versionButtons([c.opts.useOption === "apLess" ? apLessOf(v.ap, !!it.reaction) : v.ap], { reaction: !!it.reaction, inCombat: !!cbt, ap: have, rap, free: !!c.opts.free, cant: [spendCant(actor, v)], tail: [priceTail(v)] })[0];   // v0.0.297: the sheet card's check
    // Pack CARD-ONE step 3: the card's lines of this Version, from the card model, in its order (the dialog places its Tier rows among them)
    let card = null;
    try { card = await versionCardLines(item, v0, { actor, weapon: c.previewWeapon ?? null, fists: item.getFlag?.("twod12", "weaponUse") === "fists", setupHtml: parts.setup || null }); } catch (e) { console.warn("twod12 | the card's lines", e); }
    versions.push({ ap: v.ap, cost: it.castingTime ? `${timeWord(it, 0)}${priceTail(v)}` : vb.cost, disabled: vb.off, why: vb.why, traits, meta: { ...meta, setup: parts.setup ?? "" }, tiers: parts.tiers, crit: parts.crit, effects: parts.effects, diceBy: parts.diceBy ?? null, effectsFrom: 1, noTiers: !!v.noTiers, hurts: /@Damage\[/.test(`${v.effects ?? ""} ${v.after ?? ""}`), areaSize: Number(v.areaSize) || 0, noArea: !!v.noArea, noFrequency: !!v.noFrequency, card });   // v0.0.872: noArea (v0.0.870 read it from here, where it wasn't), noFrequency   // v0.0.616 (Lucas: Burning Ground's Area didn't change between 2 and 3 AP): its size, for area.labels
  }
  // the creatures (several: each its own Defense; one: the target, or the DC of an Action with no target)
  let creatures;
  // v0.0.370 (Lucas): the target's token image beside its name
  const img = (tk, a) => tokenPic(tk) || (a?.img ?? "");
  const size = a => { const n = Number(a?.system?.size); return n > 3 ? (["", "Tiny", "Small", "Medium", "Large", "Huge", "Gargantuan"][n] ?? "") : ""; };
  if (c.multi && (c.perT?.length ?? 0) > 0) creatures = c.perT.map(p => ({ uuid: p.actorUuid, name: p.label ?? p.name, img: img(p.token, p.actor), size: size(p.actor), def: dcWord(p.dcInfo), dc: p.dcInfo.dc, dcParts: p.dcInfo.parts ?? [], dcFx: p.dcInfo.effects ?? [], owned: !!p.actor?.isOwner }));
  // v0.0.343 (Lucas, playtest 4: Double Shot's window showed one of its two targets): an Action that rolls nothing (no Modifier) aimed at several
  // creatures lists them all (it rolls nothing, so no Defense of theirs is used)
  else if (c.rollsAtOthers && (c.aimed?.length ?? 0) > 1) creatures = c.aimed.filter(tk => tk.actor).map(tk => ({ uuid: tk.actor.uuid, name: tk.name, img: img(tk, tk.actor), size: size(tk.actor), def: dcWord(c.dcInfo), dc: c.dcInfo.dc, owned: !!tk.actor.isOwner, plain: true }));
  else if (c.rollsAtOthers && c.targetToken?.actor) creatures = [{ uuid: c.targetToken.actor.uuid, name: c.targetToken.name, img: img(c.targetToken, c.targetToken.actor), size: size(c.targetToken.actor), def: dcWord(c.dcInfo), dc: c.dcInfo.dc, dcParts: c.dcInfo.parts ?? [], dcFx: c.dcInfo.effects ?? [], owned: !!c.targetToken.actor.isOwner, blocked: c.outOfRange || "" }];
  // v0.0.340 (Lucas: "allow to roll even without target for area effects, choosing a DC (default 13)"): an area with no creature in it (or not placed) rolls against a DC
  else if (c.rollsAtOthers && c.areaSet) creatures = [{ uuid: "none", name: c.areaOutcome?.ok ? "No creature in the area" : "No target", def: "DC", dc: c.opts.noTargetDc ?? 13, owned: true, area: true }];
  else creatures = [{ uuid: c.rollsAtOthers ? "none" : "self", name: c.rollsAtOthers ? "No target" : (c.isSelf ? "Your roll" : "No target"), def: "DC", dc: c.opts.noTargetDc ?? c.dcInfo.dc, owned: true }];
  const single = !c.multi ? creatures[0]?.uuid : null;
  const targetActors = c.multi ? c.perT.map(p => p.actor) : c.rollsAtOthers && c.targetToken?.actor ? [c.targetToken.actor] : c.helped ? [c.helped] : [];   // helped: the ally a Break Free frees (R2-016)
  // v0.1.3: the lines of the Version of this AP (a rule may ask the AP: "1 Boon with Actions of 2 AP or more"); the window shows the chosen one's
  const chipsAt = ap => {
    const chips = [], { steps, bonusSeen } = c.forVersion(ap);
    // Boons and Banes: your effects, the effects on the targets, and what the map gives (Flanking, Cover, range, Engaged, Obscured...)
    // the core rework A4: a Save Action shows the user's Boons and Banes too: its Banes left after cancelling give every target 1 Boon on its Save
    chips.push(...modChips([...modifierList(actor, c.dlgTraits, targetActors, null, { withDropped: true, newAction: c.newAction, ap }), ...c.extraMods], creatures, !!c.multi));   // v0.0.649: and what it drops, with why
    if (c.saveAct) markTheirs(actor, chips);
    // Favored and Doomed the roll already knows: your own (Unconscious) and the target's (Hidden, Hidden to it)
    const doom = doomStatus(actor);
    if (doom) chips.push({ id: "syn:doom", scope: "shared", row: "banes", kind: "doom", n: 1, label: doom, start: begins(), tip: "" });
    if (!c.multi && single && c.rollsAtOthers && !c.saveAct) {
      const hidden = c.seen === "hidden" || c.seen === "unsensed";
      if (hidden) chips.push({ id: "syn:tdoom", scope: single, row: "banes", kind: "doom", n: 1, label: c.seen === "hidden" ? "Hidden" : "Unsensed", start: begins(), tip: c.seen === "hidden" ? `By ${c.seenWhy} only` : "" });
      if (c.unseenYou) chips.push({ id: "syn:tfav", scope: single, row: "boons", kind: "fav", n: 1, label: c.mine === "hidden" ? "Hidden to it" : "Unsensed to it", start: begins(), tip: "" });
    }
    if (c.multi && !c.saveAct) for (const p of c.perT) (p.note ?? []).forEach((nt, k) => chips.push({ id: `syn:pnote|${p.actorUuid}|${k}`, scope: p.actorUuid, row: nt.cls === "boon" ? "boons" : "banes", kind: nt.cls === "boon" ? "fav" : "doom", n: 1, label: nt.text, start: begins(),
      tip: "" }));
    // v0.0.854 (book, Chapter 2, Willing and Unwilling: "An Action that rolls against a willing creature is Favored", chosen before the dice): a
    // target on the roller's side (or the roller) offers "Willing target", off; an Unconscious target counts as willing, so it starts on
    if (c.rollsAtOthers && !c.saveAct) for (const w of willingChips(actor, creatures, c)) chips.push(w);
    // the core rework A5: Exhausted N is N Banes on all your Rolls (Ch. 8): a modifier of its own (effects.mjs derivedMods), drawn with the others above
    // Damage: each Empowered source by name. v0.0.407 (book, Chapter 8; Lucas, 2026-11-13): Empowered has no value (the first damage on each of your
    // turns adds 1d6!), and Enfeebled is gone (an old effect's Enfeebled is no longer offered)
    steps.empowered.forEach((x, k) => chips.push({ id: `syn:emp:${k}`, scope: "shared", row: "damage", kind: "emp", n: 1, inc: false, ...(x.spend ? { spend: x.spend } : {}), label: "Empowered", srcName: x.name, start: "on", tip: "" }));
    // Nonlethal (Ch. 4): switching costs 1 Bane; an Action with the Nonlethal trait switches to Lethal
    if (!c.saveAct) { const nl = it.traits.has("nonlethal"); chips.push({ id: "syn:nl", scope: "shared", row: "banes", kind: "bane", n: 1, special: "nl", label: nl ? "Lethal" : "Nonlethal", start: "off", tip: "" }); }
    // v0.0.458 (Lucas, 2026-11-19; book Ch. 4): a Save Action doesn't roll, so switching it gives every creature 1 Boon on its Save (actions.mjs adds it to the Save card)
    else { const nl = it.traits.has("nonlethal"); chips.push({ id: "syn:nl", scope: "shared", row: "damage", kind: "boon", n: 1, special: "nl", label: `${nl ? "Lethal" : "Nonlethal"}: +1 Boon on each Save`, start: "off", tip: "" }); }
    // v0.0.747 (the Effect redesign, stage 3): Cornered's Boon on its Shove is modifierList's chip (a rule naming a Basic Action: final-spec 4.6 row 8)
    // v0.0.409 (pack F2; book, Smite): "you can spend your Reaction Point to roll 1 more Smite die" (off until ticked; paid when the Action is used)
    // v0.0.440 (Lucas, checklist: "the Reaction Point toggle is hidden"; the dice "need to grow"): always shown (pinned), and on, its die joins the Tiers
    // v0.0.613 (Smite's 3 AP Version, paladin-redesign decision 3b): the "1 AP: 1 more Smite die" chip is gone; the extra die is the 3 AP Version's
    // v0.0.748 (Lucas on v0.0.747, steady-draw-tiers: "lets do the functionality like the Dirty Fighting from rogue"): Steady Draw's 2dE is no
    // longer a chip here: it is chosen after the roll, once its Tier is known, in the damage window (actions.mjs steadyOffer)
    if (c.usesReload) chips.push({ id: "syn:reload", scope: "shared", row: "boons", kind: "fav", n: 1, special: "reload", pinned: true, label: "Reload shot", start: "off", tip: "Reload the weapon after." });
    // Passives: the Bonus Damage of your Features, Talents and effects, shown in the Tiers they add to (Radiant Zeal "+1d6 Ho" on T1-T3, Heavy Blows "+2" on T3)
    for (const [key, { b, tiers }] of bonusSeen.entries()) chips.push({ id: `pass:${key}`, ...(b.once ? { why: "chosen in the damage window" } : { bonusKey: key }), scope: "shared", row: "passives", kind: "pass", n: 0, label: b.effect, tag: b.dmg ? `+${b.dmg}${b.sub ? ` ${b.sub}` : ""}` : "", tiers, pool: b.pool, start: b.once ? "na" : "on",   // v0.0.710 (book, Dirty Fighting, S14): a once-a-round extra is chosen after the roll, on the card (was ticked here, v0.0.679)
        // v0.0.679 (Lucas on Dirty Fighting: "I thought the player picked when to use it"): a once-a-round extra damage is off until ticked
      tip: b.hover ? String(b.hover).replace(/<[^>]+>/g, "").slice(0, 200) : (b.dmg ? `+${b.dmg}${b.sub ? ` ${TWOD12.subtypes[b.sub === "W" ? c.previewWeapon?.system?.subtype ?? "" : b.sub] ?? ""}` : ""} damage` : b.text ?? ""), rule: b.srcUuid ? { uuid: b.srcUuid, label: b.effect } : null });
    const seenNames = new Set([...bonusSeen.values()].map(x => x.b.effect));
    for (const b of bonusesNotNow(actor, c.dlgTraits, { targets: targetActors, ap })) {
      if (seenNames.has(b.effect)) continue;
      seenNames.add(b.effect);
      chips.push({ id: `passna:${b.effect}`, scope: "shared", row: "passives", kind: "pass", n: 0, label: b.effect, tag: b.dmg ? `+${b.dmg}${b.sub ? ` ${b.sub}` : ""}` : "", tiers: b.tiers, pool: b.pool, start: "na", why: b.why, tip: "", rule: b.srcUuid ? { uuid: b.srcUuid, label: b.effect } : null });
    }
    // v0.0.880 (Lucas, 2026-12-19: "It should show how much guard it ignored in the roll dialog"): each target's Guard that this roll's damage
    // ignores (the roller's ignoresGuard rules, bonus.mjs guardIgnoredBy, as the damage reads them), shown only, never a switch
    if (c.rollsAtOthers && !c.saveAct) for (const cr of creatures) {
      if (!cr.uuid || cr.uuid === "none" || cr.uuid === "self") continue;
      let tgt = null; try { tgt = targetActors.find(a => a?.uuid === cr.uuid) ?? fromUuidSync(cr.uuid); } catch (e) { tgt = null; }
      const ig = tgt ? guardIgnoredBy(actor, c.dlgTraits, tgt, { targets: targetActors, ap }) : 0;
      if (!ig) continue;
      const g = Math.max(0, Number(tgt.system?.guard) || 0);
      chips.push({ id: `syn:ig|${cr.uuid}`, scope: c.multi ? cr.uuid : "shared", row: "passives", kind: "pass", n: 0, pinned: true, label: c.multi ? `Ignores Guard (${cr.name})` : "Ignores Guard",
        tag: ig === "all" ? (g ? `all ${g}` : "all") : g ? `${Math.min(ig, g)} of ${g}` : `${ig}`, start: "on", tip: "" });
    }
    return chips;
  };
  const openAp = c.opts.rdState?.ap ?? versions.find(v => !v.disabled)?.ap ?? versions[0]?.ap, byVersion = Object.fromEntries(versions.map(v => [v.ap, { chips: chipsAt(v.ap) }]));
  // what blocks the Roll: a spent Frequency (a granted use is free), a target out of range
  const blocked = [];
  const fd = c.opts.free ? null : isFaded(actor, item);
  // v0.0.872 (Lucas, 2026-12-19: "It doesn't use" the Encounter use): a spent Frequency is the warning of the Versions that count toward it (freqWhy)
  const freqWhy = fd?.faded ? fd.why : "";
  blocked.push(...(c.warns ?? []));   // v0.0.453: what the Action breaks but may still do (a weapon the card doesn't name): a warning, never a stop
  let hideDef = false, designer = false, stats = "all";
  try { hideDef = !game.user.isGM && game.settings.get("twod12", "hideEnemyDefenses") === true; designer = game.settings.get("twod12", "designerMode") === true; stats = game.settings.get("twod12", "rollDialogStats") ?? "all"; } catch (e) { /* settings not ready */ }
  const showStats = stats === "all" || (stats === "gm" && !!game.user?.isGM);
  if (hideDef && creatures.every(x => x.owned)) hideDef = false;   // your own creatures' Defenses are yours to see
  // v0.0.650 (the roll dialog, option D, step 6): a Save Action: what each target's Save starts with before it rolls (inline.mjs saveStartMods, the
  // one the Save card reads): its Attribute, its own Effects on a Save, Vulnerable and Cover from the area; the user's side is added in the dialog
  let saveTargets = null;
  if (c.saveAct) {
    try {
      const I = await import("./inline.mjs"), attr = it.vs && it.vs !== "roll" ? it.vs : "body";
      const toks = c.multi ? (c.perT ?? []).map(p => ({ uuid: p.actorUuid, tk: p.token })) : c.targetToken?.actor ? [{ uuid: c.targetToken.actor.uuid, tk: c.targetToken }] : [];
      const ex = I.saveAreaIds(toks.map(x => ({ uuid: x.tk?.document?.uuid ?? x.tk?.uuid })), actor.uuid), point = c.areaOutcome?.point ?? null;
      const userGives = savesAgainst(actor, rollTraits([...c.useTraits, ...itemIdMarks(item), ...stretchMarks(c.opts.rdState?.overcast?.path)], c.src, actionSlugOf(item)), { ap: c.versions?.[0]?.ap ?? null, targets: toks.map(x => x.tk?.actor).filter(Boolean) });   // v0.1.37; the first Version's AP: this list is one for every Version (the Save card reads the AP paid)
      saveTargets = {};
      for (const { uuid, tk } of toks) {
        const doc = tk?.document ?? tk, ta = doc?.actor;
        if (!ta) continue;
        const row = I.saveRowFor(doc, point, ex, { actionTraits: [...(it.traits ?? []), ...spellMarks(it.ranks)], user: actor, fromYou: !it.area && !!it.traits?.has?.("ranged"), userGives }), m = I.saveStartMods(ta, { attr, traits: [] }, row, new Set([...c.useTraits, ...spellMarks(it.ranks)]));
        saveTargets[uuid] = { attr: TWOD12.attributes[attr] ?? attr, mod: Number(ta.system?.attributes?.[attr]) || 0,
          mods: [...m.fx, ...m.extra].filter(x => x.match !== false && (x.boons || x.banes || x.favored || x.doomed)).map(x => ({ id: x.id, name: x.name, boons: Number(x.boons) || 0, banes: Number(x.banes) || 0, favored: !!x.favored, doomed: !!x.doomed, bb: x.bb ?? "", match: x.match !== false, why: x.naWhy || x.predicate || "", text: x.text ?? "" })) };
      }
    } catch (e) { console.warn("twod12 | the targets' Saves", e); saveTargets = null; }
  }
  const rm = rollModes();
  const fl = TWOD12.frequencies?.[freq] ?? "";
  let spell = null;
  if (isSpellAction(item)) {
    const actorRanks = actorMagicRanks(actor);
    const parsed = parseSpellRanksFull(item.printedRanks ?? it.ranks ?? "");   // v0.1.39: its stretches are counted from what the card writes
    const innate = !!it.traits?.has?.("innate");
    spell = {
      ranks: formatSpellRanks(parsed) || String(it.ranks ?? "").trim(),
      parsed, actorRanks,
      surge: Math.max(0, Math.trunc(Number(actor?.system?.surge)) || 0),
      baseSurge: Math.max(0, Math.trunc(Number(c.surgeCost)) || 0),
      innate,
      elig: spellEligibility(actorRanks, parsed, { innate, pathOnly: !!classMagicPlan(actor?.items?.find?.(i => i.type === "class"))?.pathOnly, stretchRanks: overcastRanks(actor, item, actorRanks) }),
      cap: stretchCap({ encounter: inEncounter(actor), npc: actor?.type === "npc", escalation: escalationOf(actor) ?? 0, round: globalThis.game?.combat?.round ?? 0 }),   // v0.0.937
      asked: stretchesAsked(actor, actionSlugOf(item)),   // v0.1.47: the stretches a rule asks about: choosing one reads the Action again (rollwindow.mjs)
      overcast: await drawnOvercast(item)
    };
  }
  return {
    name: item.name, flavor: it.flavor ?? "", reaction: !!it.reaction, freq, freqLabel: freq && !["none", ""].includes(freq) ? fl : "", freqColor: FREQ_COLORS[freq] ?? FREQ_COLORS[""],
    versions, ap: openAp,
    roll: { mod: Number(src.mod) || 0, name: String(src.chip ?? "").replace(/\s*Modifier$/i, "") || "Modifier" },
    multi: !!c.multi, self: !c.rollsAtOthers, area: c.areaSet ? { off: versions.filter(v => v.noArea).map(v => Number(v.ap)), label: areaWords(c.areaSet.shape, c.areaSet.distance), placed: !!c.areaOutcome?.ok,
      // v0.0.397: the size of each Version (the dialog's Version buttons choose it before the area is placed); no square grid: nothing to place
      labels: Object.fromEntries(versions.map(v => [v.ap, areaWords(c.areaSet.shape, v.areaSize || c.areaSet.distance)])),
      noPlace: !(globalThis.canvas?.ready && globalThis.canvas?.grid?.isSquare) } : null,
    nonlethalAction: it.traits.has("nonlethal"), chips: (byVersion[openAp] ?? byVersion[versions[0]?.ap])?.chips ?? [], byVersion, creatures, hideDef, designer, canForce: !!game.user?.isGM, blocked, freqWhy, rollMode: rm.cur, rollModes: rm.list, showAvg: showStats, showOdds: showStats,
    // v0.0.293: a Save Action: the targets roll the Save named on its Vs. line against your DC (11 + your Modifier)
    save: c.saveAct ? { label: vsText(it, { src, rolls: true }) || "Save", dc: saveDcOf(src, actor.system?.attributes), targets: saveTargets } : null,
    setupPending: !!c.setupPending,
    weaponSubs: (it.traits.has("weapon") && c.previewWeapon && weaponSubtypes(c.previewWeapon).length > 1
      && !versions.every(v => v.noTiers)
      && (it.traits.has("strike") || (it.versions ?? []).some(v => ["t1", "t2", "t3"].some(k => (v[k] ?? []).some(i => i.useW || i.useD)))))
      ? weaponSubtypes(c.previewWeapon).map(k => ({ key: k, label: TWOD12.subtypes[k] ?? k })) : [],
    notices: (c.notices ?? []).filter(n => !n.for || n.showInDialog).map(n => ({ text: n.text, why: n.why ?? "", active: !!n.active, tone: n.tone ?? "" })),
    spell
  };
}
export { esc };
