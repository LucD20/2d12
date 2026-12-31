// Inline rolls for chat, descriptions and card text:
import { giveFx, holdChip, GIVES } from "./byhand.mjs";   // v0.1.52
import { conditionsAuto } from "./autolevel.mjs";
import { tokenPic } from "./tokenpic.mjs";   // v0.0.956: a token's picture at its size
import { expireOnUse, collectBonuses, extraChoices } from "./bonus.mjs";   // v0.0.458
import { slugOf, toSlug, actionSlugOf, testTerm } from "./facts.mjs";   // v0.0.771 (P1): a chip's Action
import { BASIC_ACTIONS } from "./basic-data.mjs";
import { useFactsOf, momentFacts, triggerTest, fxGift } from "./rulequery.mjs";
import { onceNow } from "./once.mjs";
import { chipWhen, roundsSaid } from "./fxrules.mjs";
// @Check[body|dc:14|adj:2|boon:1|bane:2|traits:divine]   @Damage[(1d4+1)[body,slash],1d6[mind,holy]]
// @Save[appeal|dc:13|t1:1d6[mind,holy]|t2:"text"|t3:0]   @Template[emanation|distance:2|targets:enemies|self:no|places:yes]
import { releaseOptions, regripPrompt } from "./hands.mjs";
import { repositionOpts } from "./moveops.mjs";
import { saveDcOf, chipTraits, spellMarks, rollTraits } from "./rollsource.mjs";
import { rollSourceFor } from "./hooks.mjs";   // v0.0.874: the DC and Modifier of an always-Signature Action (Combat Hallmark)
import { coverFromPoint, coverBetween } from "./cover.mjs";
import { senseModsVs } from "./sensemods.mjs";   // the audit, R2-016: a chip's roll against a creature
import { TWOD12, unconsciousDoom, doomStatus, cardVars, cardHead, prettyDamage, poolIcon, dtypeIcon } from "./config.mjs";
import { wentTo } from "./util.mjs";   // v0.0.916: who a chip went to
import { performCheck, performMultiCheck, checkHtml, esc, sgn, showDice, combineRolls, rollModeData } from "./roll.mjs";
import { buildRollAnim, buildSharedRollAnim, diceLanded, emitRollAnim } from "./rollanim.mjs";
import { tierOf, bbAmount } from "./calc.mjs";   // v0.0.751: a vs: Check's Tier against each creature; v0.0.780: bbAmount ("1 Bane (Pressure)")
import { traitChevrons } from "./config.mjs";
import { askRoll, enrich, adjLabelOf, ccRowOf, stateSources, modifiersForTarget } from "./actions.mjs";
import * as CC from "./chatcards.mjs";   // v0.0.283 (pack chat-cards): the one-target Save card
import { bookRoll, diceOfRoll, empoweredNow, markEmpoweredUsed, empoweredComponent, chooseEmpowered } from "./explode.mjs";   // v0.0.407: exploding dice, the Empowered die
import { saveTurnAround, modifierList, useOnceModifiers, resolveModifiers, applyEffects, applyCondition, originInfo, echoRounds, safeOnly, applyBoonEffect, damageSteps, conditionItem, safeSpares } from "./effects.mjs";
import { parseAttrs, needsOrigin } from "./condrules.mjs";   // v0.0.314 (pack AU): Bleed's Attributes
import { dealDamageEx } from "./damage.mjs";
import { postDamageCard } from "./dmgcard.mjs";
import { startTemplate, tokensInEmanation } from "./template.mjs";
import { sysCard, sysLine } from "./sysmsg.mjs";
import { handleMove, moveDistance } from "./move.mjs";
import { handleRally } from "./rally.mjs";
import { gainGuard } from "./guard.mjs";
import { handleUse } from "./freeuse.mjs";
import { squaresBetween } from "./distance.mjs";
import { areaShape, areaWords } from "./linearea.mjs";
import { evalExpr } from "./refs.mjs";
import { resolve } from "./formula.mjs";
import { ignoredBy, adjustCover, coverIgnored, coverLoweredOn } from "./automation.mjs";

/** Split on a separator that is not inside brackets, parentheses, braces or quotes. */
export function splitTop(str, sep) {
  const out = [];
  let depth = 0, quote = false, cur = "";
  for (const ch of str) {
    if (ch === '"') quote = !quote;
    if (!quote) {
      if ("[({".includes(ch)) depth++;
      else if ("])}".includes(ch)) depth--;
      if (ch === sep && depth === 0) { out.push(cur); cur = ""; continue; }
    }
    cur += ch;
  }
  out.push(cur);
  return out.map(s => s.trim());
}

const SUB = { ...Object.fromEntries(Object.entries(TWOD12.subtypes).filter(([k]) => k).map(([k, v]) => [v.toLowerCase(), k])), mental: "Ps" };
function parseTag(tags) {
  const o = { pool: "", sub: "", nl: undefined };
  for (const t of (tags ?? "").split(",").map(x => x.trim().toLowerCase()).filter(Boolean)) {
    if (t === "body" || t === "vigor" || t === "v") o.pool = "B"; else if (t === "mind" || t === "resolve" || t === "r") o.pool = "M"; else if (t === "choice") o.pool = "C";   // v0.0.356 (D46): the pools' names since pack R-core; body / mind still read
    else if (t === "nonlethal") o.nl = true; else if (t === "lethal") o.nl = false;
    else if (SUB[t]) o.sub = SUB[t];
  }
  return o;
}

/** Damage instances, plain text ("..."), and effect links (@UUID[...]) separated by top-level commas. */
export function parseParts(str) {
  const out = { damage: [], texts: [], uuids: [] };
  for (const part of splitTop(str ?? "", ",")) {
    if (!part || part === "0") continue;
    if (part.startsWith('"')) { out.texts.push(part.replace(/^"|"$/g, "")); continue; }
    if (part.startsWith("@UUID[")) { const m = part.match(/^@UUID\[([^\]]+)\]/); if (m) out.uuids.push(m[1]); continue; }
    const bare = part.match(/^(?:uuid:)?((?:Item|Actor|Compendium|Scene)\.[\w.\-]+)$/i);
    if (bare) { out.uuids.push(bare[1]); continue; }
    // The book's notation also reads: "[B] 1d8 Fi", "1d8 Fi", "1d4 Fire" (a leading [B]/[M] pool, a trailing subtype code or name).
    let p = part, pool0 = "", sub0 = "";
    const lead = p.match(/^\[(B|M|V|R)\]\s*/i);
    if (lead) { pool0 = ({ V: "B", R: "M" })[lead[1].toUpperCase()] ?? lead[1].toUpperCase(); p = p.slice(lead[0].length); }
    const tail = p.match(/\s+([A-Za-z]+)$/);
    if (tail) {
      const w = tail[1], code = w.length === 2 ? w[0].toUpperCase() + w[1].toLowerCase() : SUB[w.toLowerCase()];
      if (code && TWOD12.subtypes[code]) { sub0 = code; p = p.slice(0, -tail[0].length); }
    }
    const m = p.match(/^([\s\S]*?)(?:\[([^\[\]]*)\])?$/);
    let formula = m[1].trim();
    if (/^\([\s\S]*\)$/.test(formula)) formula = formula.slice(1, -1);
    const tag = parseTag(m[2]);
    if (formula) out.damage.push({ formula, ...tag, pool: tag.pool || pool0, sub: tag.sub || sub0 });
  }
  return out;
}

const yes = v => /^(yes|true|1|y)$/i.test(String(v));
export function parseInline(kind, inner) {
  const segs = splitTop(inner, "|");
  const cfg = { dc: 13, adj: 0, boon: 0, bane: 0, traits: [], tiers: {} };
  if (kind === "Damage") {
    cfg.parts = parseParts(segs[0]);
    cfg.nonlethal = segs.slice(1).some(s => s.toLowerCase() === "nonlethal");
    const lab = segs.slice(1).find(s => /^label\s*:/i.test(s));
    if (lab) cfg.label = lab.replace(/^label\s*:\s*/i, "");
    const to = segs.slice(1).find(s => /^to\s*:/i.test(s));   // v0.0.849: to:targets (chipTokens)
    if (to) cfg.to = to.replace(/^to\s*:\s*/i, "").trim().toLowerCase();
    return cfg;
  }
  if (kind === "Mark") { cfg.kind = String(segs[0] ?? "").trim().toLowerCase(); return cfg; }   // v0.0.418: @Mark[judge]
  // v0.0.867 (E8, Hold the Hex): @Extend[witch|rounds:1|loe:yes|once:yes] extends an Effect your [Witch] Action gave the target (extend.mjs)
  if (kind === "Extend") {
    cfg.trait = String(segs[0] ?? "").trim().toLowerCase();
    for (const s of segs.slice(1)) { const [k, v] = s.split(":").map(x => String(x ?? "").trim()); if (/^rounds$/i.test(k)) cfg.rounds = Math.max(1, Number(v) || 1); if (/^loe$/i.test(k)) cfg.loe = yes(v); if (/^once$/i.test(k)) cfg.once = yes(v); }
    cfg.rounds ??= 1;
    return cfg;
  }
  // pack TALENTS-PT: @Place[<actor uuid>|adjacent:yes|one:yes|eoe:yes|defense:action] places an object (the Ice Pillar: objects.mjs);
  // @Bounce[2|half] sends half of the damage dealt to the target to a creature within 2 squares of it (Ricochet: bounce.mjs)
  if (kind === "Place" || kind === "Bounce") {
    if (kind === "Place") cfg.uuid = String(segs[0] ?? "").trim(); else cfg.range = Math.max(1, Number(segs[0]) || 2);
    for (const sg of segs.slice(1)) { const [k, v = "yes"] = sg.split(":").map(x => x.trim()); if (k === "label") cfg.label = v; else if (k) cfg[k.toLowerCase()] = /^(yes|true|1)$/i.test(v) ? true : v; }
    return cfg;
  }
  if (kind === "Condition") {
    cfg.cond = segs[0].trim().toLowerCase();
    for (const s of segs.slice(1)) {
      const len = chipLength(s);   // v0.0.601 (Chapter 2, Fading): its value counts down on the rounds clock
      if (len) Object.assign(cfg, len);
      else if (/^label\s*:/i.test(s)) cfg.label = s.replace(/^label\s*:\s*/i, "");
      else if (/^crit\s*:/i.test(s)) cfg.crit = yes(s.replace(/^crit\s*:\s*/i, ""));   // v0.0.249: only the targets that rolled a Critical
      else if (/^tier\s*:/i.test(s)) cfg.tier = Math.max(0, Number(s.replace(/^tier\s*:\s*/i, "")) || 0);   // v0.0.267: only the targets that rolled that Tier or more
      else if (/^when\s*:/i.test(s)) cfg.when = chipWhen(s.replace(/^when\s*:\s*/i, ""));   // v0.1.55: was down:
      else if (/^to\s*:/i.test(s)) cfg.to = s.replace(/^to\s*:\s*/i, "").trim().toLowerCase();   // v0.0.409 (Shield of Faith): to:trigger, the Reaction's triggering creature
      else if (/^on\s*:/i.test(s)) cfg.onTiers = s.replace(/^on\s*:\s*/i, "").split(",").map(x => Number(x.trim())).filter(n => [1, 2, 3].includes(n));   // v0.0.358: exactly these Tiers (on:2)
      else if (/^(value|rounds?)\s*:\s*(?!eot$)(?=.*[a-z@(])/i.test(s.trim())) (cfg.exprs ??= {})[/^value/i.test(s.trim()) ? "value" : "rounds"] = s.replace(/^[a-z]+\s*:\s*/i, "").toLowerCase().replace(/\s+/g, "");   // v0.0.358: a formula (value:pow, rounds:stage)
      else if (/^value\s*:/i.test(s)) cfg.value = Math.max(1, Math.trunc(Number(s.replace(/^value\s*:\s*/i, ""))) || 1);   // v0.0.250: Enfeebled 1, Vulnerable 2
      // v0.0.685 (the Scoundrel's Get Under Its Skin, its Strained line: "The Provoked's value is 1 higher (at most 3)"): add:N raises the value
      // of that condition the creature has from you by N, max:M at most M (raisedValue); nothing when it has none
      else if (/^add\s*:/i.test(s)) cfg.add = Math.max(1, Math.trunc(Number(s.replace(/^add\s*:\s*/i, ""))) || 1);
      else if (/^max\s*:/i.test(s)) cfg.max = Math.max(1, Math.trunc(Number(s.replace(/^max\s*:\s*/i, ""))) || 1);
      else if (/^x\s*:/i.test(s)) cfg.x = s.replace(/^x\s*:\s*/i, "").trim().toLowerCase();   // Staggered (X): what it names (reactions, round, encounter, a trait)
      else if (/^side\s*:/i.test(s)) cfg.side = s.replace(/^side\s*:\s*/i, "").toLowerCase();
      else if (/^quiet\s*:/i.test(s)) cfg.quiet = yes(s.replace(/^quiet\s*:\s*/i, ""));
      else if (/^threaten\s*:/i.test(s)) cfg.threaten = yes(s.replace(/^threaten\s*:\s*/i, ""));
      // v0.0.314 (pack AU): Bleed's own values, @Condition[lingering|dmg:1d6|pool:R|sub:Ho|attrs:mi/ap|dc:15] (the condition's setting fills the rest)
      else if (/^(dmg|pool|sub|attrs|dc)\s*:/i.test(s)) {
        const [k, ...v] = s.split(":"), key = k.trim().toLowerCase(), val = v.join(":").trim();
        cfg.bleed ??= {};
        if (key === "dmg") cfg.bleed.dmg = val;
        else if (key === "pool") cfg.bleed.pool = ({ V: "B", R: "M", B: "B", M: "M" })[val.toUpperCase()] ?? "";
        else if (key === "sub") cfg.bleed.sub = val.length === 2 ? val[0].toUpperCase() + val[1].toLowerCase() : val;
        else if (key === "attrs") cfg.bleed.attrs = parseAttrs(val);
        else if (key === "dc") cfg.bleed.dc = Math.max(0, Number(val) || 13);
      }   // v0.0.252: the label shows no duration (the sentence says it)
    }
    return cfg;
  }
  if (kind === "Use") cfg.target = segs[0].trim();
  if (kind === "Cleave") cfg.n = Math.max(1, Number(segs[0]) || 1);
  if (kind === "Boon") cfg.n = Number(segs[0]) || 0;
  if (kind === "Book") cfg.ref = segs[0].trim();   // v0.0.246: @Book[Heading]{label}: a link to the book's anchor (the Journal import comes later)
  if (kind === "Heal") cfg.formula = segs[0].trim().toLowerCase().replace(/\s+/g, "");   // v0.0.250: @Heal[3d6+pow|s2:4d6+pow|s3:6d6+pow], @Heal[rp*2]
  if (kind === "Pause") cfg.label = segs[0].trim();   // v0.0.254: @Pause[After the damage]: the chain stops here; the rest is the next Apply button
  if (kind === "EndEffect") cfg.which = /^any$/i.test(segs[0].trim()) ? "any" : "eot1";   // v0.0.250: @EndEffect[eot1] / @EndEffect[any]
  if (kind === "Template") cfg.shape = segs[0].toLowerCase(); else if (kind === "Move") { const k = segs[0].toLowerCase(); cfg.kind = ["move", "walk"].includes(k) ? "advance" : k; } else if (kind === "Rally") cfg.n = Number(segs[0]) || 1; else if (kind === "Effect") cfg.uuid = segs[0].trim(); else if (kind === "Guard") cfg.formula = segs[0].trim().toLowerCase().replace(/\s+/g, "").replace(/\[mod\]/g, "mod"); else cfg.attr = segs[0].toLowerCase();
  for (const s of segs.slice(1)) {
    // v0.1.10 (Lucas, the Effects review, 22): an @Effect chip carries its length, written as a condition's ("rounds:2", "eot"), so one Effect serves two Tiers
    if (kind === "Effect") {
      const len = chipLength(s), f = s.trim().match(/^rounds?\s*:\s*(.*[a-z@(].*)$/i);
      if (len) { Object.assign(cfg, len); continue; }
      if (f) { (cfg.exprs ??= {}).rounds = f[1].toLowerCase().replace(/\s+/g, ""); continue; }
    }
    const k = s.indexOf(":");
    if (k < 0) continue;
    const key = s.slice(0, k).trim().toLowerCase(), val = s.slice(k + 1).trim();
    if (key === "roll") { cfg.rollKind = val.toLowerCase(); continue; }   // v0.0.670: roll:action, an Attribute Action roll (Tumble, Rouse), not a Check
    // v0.0.771 (P1, C1): action:<name> names the Action this chip's roll belongs to (its slug: action:Shake Off is shake-off); a chip in an Action's
    // text gets it from its card (stampChip)
    if (key === "action") { const a = slugOf(val); if (a) cfg.action = a; continue; }
    if (key === "eases" && kind === "Check") { cfg.eases = slugOf(val); cfg.dcSet = true; continue; }   // v0.1.0 (Rouse): rolled against what gave the target this condition; the Tier lowers or ends it (helpally.mjs)
    if (key === "dc" && /^targets$/i.test(val)) { cfg.dcTargets = true; cfg.dcSet = true; continue; }   // v0.0.510 (Tumble): the targeted creatures' Attribute DC
    // v0.0.751 (Lucas, 2026-12-12: "you dont roll against your own dc"): dc:@weapon / @power / @body... (the DC its creature sets) is a Save's only;
    // a Check rolls against a number or a target's Attribute DC (vs:)
    if (key === "dc") { const ref = val.match(/^@(weapon|power|signature|body|mind|appeal|instinct)(?:\.dc)?$/i); if (ref) { if (kind !== "Check") cfg.dcRef = ref[1].toLowerCase(); } else cfg.dc = Number(val) || 13; cfg.dcSet = true; continue; }
    // v0.0.751 (Lucas: "When it is against a modifier, it shows like 'Mind Check vs. Instinct'"): vs:<attribute> on a Check: each targeted creature's
    // DC of that Attribute (Chapter 1, Attribute DCs), one roll against each (Several Targets)
    if (key === "vs" && kind === "Check" && ["body", "mind", "appeal", "instinct"].includes(val.toLowerCase())) { cfg.vsAttr = val.toLowerCase(); cfg.dcTargets = true; cfg.dcSet = true; continue; }
    else if (key === "distance") { if (/^[\d.]+$/.test(val)) cfg.distance = Number(val) || 0; else { cfg.distance = 0; cfg.distanceExpr = val.toLowerCase().replace(/\s+/g, ""); } }
    else if (["adj", "boon", "bane"].includes(key)) cfg[key] = Number(val) || 0;
    else if (key === "boons") cfg.boon = Number(val) || 0;
    else if (key === "banes") cfg.bane = Number(val) || 0;
    else if (key === "count") cfg.count = Math.max(1, Number(val) || 1);
    else if (key === "ap") cfg.ap = Math.max(0, Number(val) || 0);
    else if (key === "distinct") cfg.distinct = yes(val);
    else if (key === "atwill") cfg.countAtWill = yes(val);   // v0.0.224: a Linked use that counts toward At-will Banes (a Charge's Weapon Attack)
    // v0.0.857 (the Picks, Hammer Then Beak): @Use[Basic Attack|subtype:blunt|weapon:card]: the used Action's damage subtype, chosen in its roll dialog
    // from the weapon's own subtypes (one it lacks is ignored), and the weapon the card's own Action is linked to (a Technique's weapon)
    else if (key === "subtype") { const c = SUB[val.toLowerCase()] ?? (TWOD12.subtypes[val] ? val : ""); if (c) cfg.weaponSub = c; }
    else if (key === "weapon") cfg.weaponFrom = val.toLowerCase();
    else if (key === "mod") { if (/^(no|none|0)$/i.test(val)) cfg.noMod = true; }   // v0.1.36: @Use[Basic Attack|mod:no]: that use adds no [Mod] to its damage (Opportunity Attack)
    else if (key === "nohandle") cfg.noHandle = yes(val);
    else if (key === "sight") cfg.sight = yes(val);
    else if (key === "empowered") cfg.empowered = val.toLowerCase().replace(/\s+/g, "");
    else if (key === "trait" || key === "traits") cfg.traits = val.split(",").map(x => x.trim().toLowerCase()).filter(Boolean);
    else if (key === "label") cfg.label = val;
    else if (key === "min") cfg.min = Math.max(0, Number(val) || 0);
    else if (key === "uncapped") cfg.uncapped = /^(yes|true)$/i.test(val);   // @Move[charge|distance:speed+2|uncapped:yes]: it may go beyond your Speed (an ability says so)
    else if (key === "pass") cfg.passEnemies = /^(enemies|yes|true)$/i.test(val);
    else if (key === "sneak") cfg.sneak = /^(yes|true)$/i.test(val);   // v0.0.513 (the Hide package, Sneak): the movement keeps Hide (hide.mjs)   // batch 4 (Tumble): @Move[advance|...|pass:enemies]: through enemies' spaces (never ending in one)
    else if (key === "terrain") cfg.ignoreTerrain = /^(ignore|ignores|yes|true)$/i.test(val);   // @Move[evade|distance:2|terrain:ignore]: it moves through creatures and ignores Difficult Terrain (Cut Through)
    // v0.0.528 (Lucas, 2026-11-26: Crawl "ignores difficult terrain"): @Move[advance|distance:1|dt:ignore]: Difficult Terrain costs it nothing extra (Darkness,
    // a Zone, an ally's or an Unconscious creature's space count 1); creatures are in its way as usual (an enemy blocks, no ending in an ally's space)
    else if (key === "dt") { if (/^(ignore|ignores|yes|true)$/i.test(val) && cfg.ignoreTerrain !== true) cfg.ignoreTerrain = "dt"; }
    else if (key === "upto") cfg.upto = /^(yes|true|1|y)$/i.test(val);
    else if (key === "expire") cfg.expire = val.toLowerCase();
    else if (key === "round" || key === "rounds") { if (/^eot$/i.test(val)) cfg.expire = "eot"; else cfg.rounds = Number(val) || 0; }   // v0.0.250 (Lucas): rounds:eot reads as EoT
    else if (key === "height") cfg.height = Math.max(1, Number(val) || 1);   // v0.0.214: a Line's height in squares (1 unless the card says otherwise)
    else if (key === "ht") cfg.ht = val;   // Hazardous Terrain: ht:entering+turn (or ht:yes for the default, Entering and Turn)
    else if (key === "difficult") cfg.difficult = /^(no|false|0)$/i.test(val) ? [] : (/^(yes|true|1|y)$/i.test(val) ? ["walk"] : (val.toLowerCase() === "all" ? Object.keys(TWOD12.movementActions) : val.toLowerCase().split(",").map(x => x.trim()).filter(Boolean)));
    else if (key === "difficultfor" || key === "dfor") cfg.dfor = val.toLowerCase();
    else if (/^t[123]$/.test(key)) cfg.tiers[key] = val;
    else if (key === "self") cfg.self = yes(val);
    else if (key === "within") cfg.within = Math.max(0, Number(val) || 0);   // v0.0.881: @Template[line|...|within:4]: placed within that Distance (Fault Line's chip)
    else if (key === "one") cfg.one = yes(val);   // v0.0.864 (E4): @Template[...|distance:0|at:target|one:yes]: one of the creature's squares
    else if (key === "htdamage") cfg.htDamage = val;   // v0.0.864 (E4): what the [HT] deals, as the book writes it ("[V] 2 Fi")
    else if (key === "to") cfg.to = val.toLowerCase();   // v0.0.849: to:targets, the user's targeted tokens (chipTokens: @Heal, @EndEffect)
    else if (key === "places" || key === "keep") cfg.places = yes(val);
    else if (key === "targets") cfg.targets = val.toLowerCase();
    else if (key === "at") cfg.at = val.toLowerCase();
    else if (key === "source") cfg.source = val;
    else if (key === "asreaction") cfg.asReaction = yes(val);   // v0.0.525 (B3-022): @Use[...|asreaction:yes]: the use is a Reaction (Judge's 0R)
    else if (key === "actor") cfg.actor = val;   // v0.0.345: @Use for this creature (a card of several creatures: the start-of-the-encounter stack)
    else if (key === "quick") cfg.quick = yes(val);
    else if (key === "reach") cfg.withinReach = yes(val);   // v0.0.174: a Reposition whose target must remain within your Reach (Relocate)
    // v0.0.246 (cards 1, Smite): who:pick asks "you or one ally" (a picker); area:N looks in an N Emanation around the card's target; pick:yes on a
    // Pushed / Pulled / Slid lists the creatures to move one by one; from:target makes the card's target the origin of the Forced Movement; from:start (v0.1.59) where that target stood (stood.mjs).
    else if (key === "who") cfg.who = val.toLowerCase();
    // v0.0.684: an @Effect chip's value (value:2; Feint's and Needling Word's Tier 3 lost it: only @Condition read it), and vs:held (Heckle: the
    // Effect is about one of the held Action's targets, picked when more than one)
    else if (key === "value" && kind === "Effect") { if (/[a-z@(]/i.test(val)) (cfg.exprs ??= {}).value = val.toLowerCase().replace(/\s+/g, ""); else cfg.value = Math.max(1, Math.trunc(Number(val)) || 1); }
    else if (key === "vs") cfg.vs = val.toLowerCase();
    // v0.0.358 (Lucas: "most number fields should allow a formula"): area, near, count and min read a formula too (refs.mjs evalExpr: pow, mod, stage, speed/2...),
    // worked out for the creature when the chip is used (handleInline)
    else if (["area", "near", "count", "min"].includes(key) && /[a-z@(]/i.test(val)) (cfg.exprs ??= {})[key] = val.toLowerCase().replace(/\s+/g, "");
    else if (key === "on") cfg.onTiers = val.split(",").map(x => Number(x.trim())).filter(n => [1, 2, 3].includes(n));   // v0.0.358: exactly these Tiers (on:2, on:1,3)
    else if (key === "area") cfg.area = Math.max(0, Number(val) || 0);
    else if (key === "pick") cfg.pick = yes(val);
    else if (key === "from") cfg.from = val.toLowerCase();
    else if (key === "into") cfg.into = val.toLowerCase();   // v0.1.59 (Footwork Lure): @Move[slid|distance:1|into:start]: into the squares its user left since this card first moved anybody (stood.mjs)
    else if (key === "doc") cfg.doc = val;
    else if (key === "crit") cfg.crit = yes(val);   // v0.0.249: @Condition[prone|crit:yes]: only the targets that rolled a Critical
    else if (key === "tier") cfg.tier = Math.max(0, Number(val) || 0);   // v0.0.267: tier:2: only the targets that rolled that Tier or more (a Grant's line on the Tier rows)
    // v0.0.250 (cards 3): s2:/s3: the formula at Stage 2 / 3 (Guard, Heal); side:allies / side:enemies (a chain's chip for one side of the card's targets); extra: a heal added to a Rally Point (Lay On Hands)
    else if (/^s\d+$/.test(key)) (cfg.stages ??= {})[key] = val.toLowerCase().replace(/\s+/g, "");   // v0.0.355: any Stage (s0: with Stage 0), not only s2 / s3
    else if (key === "side") cfg.side = val.toLowerCase();
    else if (key === "when") cfg.when = chipWhen(val);   // v0.1.42 (Eclipse): when:action:overcast, when:action:rolls,not action:overcast
    else if (key === "extra") cfg.extra = val.toLowerCase().replace(/\s+/g, "");
    else if (key === "bb") cfg.bb = ({ field: "field", environment: "environment", pressure: "pressure", support: "support", item: "item" })[val.toLowerCase()] ?? "";   // v0.0.301 (PACK BB): @Boon[-1|bb:pressure] = 1 Pressure Bane
    else if (key === "next") cfg.next = val.toLowerCase();   // v0.0.458: @Boon[-1|bb:pressure|next:roll]: spent by the next roll of any kind; v0.1.55: next:save, by the next Save
    else if (key === "must") cfg.must = yes(val);   // pack TALENTS-PT (book, Chapter 3: a movement you must make): the Setup warns when squares are left
    else if (key === "still") cfg.still = yes(val);   // pack TALENTS-PT: this movement doesn't count as leaving your square (Ricochet's Setup)
    else if (key === "stow") cfg.stow = val.toLowerCase();   // Darting Blade: prompt to stow the Setup-drawn weapon after Evade
    else if (key === "nofarther") cfg.noFarther = val.toLowerCase();   // Circling Shot: Evade must end no farther from the target
    else if (key === "trail") cfg.trail = val;   // v0.0.613 (book, Chapter 3, Trail; Cinder Stride): @Move[advance|distance:speed|trail:<Effect uuid>]: its Trail becomes that Effect's Zone (trail.mjs)
    else if (key === "line") cfg.line = /^target$/i.test(val) ? "target" : val;   // v0.0.588 (Lay On Hands): @Move[advance|distance:5|line:target]: in a straight line toward the target; v0.0.727: or toward a token by its id (Shove's Follow)
    else if (key === "follow") cfg.follow = yes(val);   // v0.0.727: @Move[pushed|distance:2|follow:yes]: the pusher may then Advance as far as the target went, in a straight line toward it (Shove)
    else if (key === "near") cfg.near = Math.max(0, Number(val) || 0);   // v0.0.254: the candidates within N squares of you (a Reaction's "an ally within 5 squares")
  }
  // A button always has the traits of what it is: Advance and Charge are Move. (Evade and Pushed have none.) A Save has its Attribute.
  if (kind === "Move") cfg.traits = [...new Set([...(cfg.kind === "advance" || cfg.kind === "charge" ? ["move"] : []), ...(cfg.traits ?? [])])];
  if (kind === "Boon" && /\brounds?\s*:\s*eot\b/i.test(inner)) cfg.rounds = "eot";
  // v0.0.771 (P1, C2): @ShakeOff is Shake Off's own Save: it names that Action wherever it is written
  if (kind === "ShakeOff" && !cfg.action) Object.assign(cfg, { action: actionSlugOf({ flags: { twod12: { basic: "shakeOff" } } }), actionOf: nonAttrTraits(BASIC_ACTIONS.shakeOff?.traits) });
  return cfg;
}
/** Pure (v0.1.42): the chips a Tier gives by itself now: one with a when: only while it holds of the Action answered (held: moment.mjs rowState); with none, never. */
export function chipsNow(chips, held = null) {
  const facts = useFactsOf(null, null, { ...Object.fromEntries(["traits", "circle", "ap", "freq", "reaction", "paid", "moved", "released", "overcast", "rolls"].map(k => [k, held?.[k] ?? null])), ranks: held?.ranks ?? "", name: held?.slug ?? "", point: "U2" });
  return chips.filter(c => { const w = /\|\s*when:([^|\]]*)/i.exec(String(c))?.[1]; return !w || chipWhen(w).every(t => testTerm(t, facts) === "holds"); });
}
/** Pure (v0.1.10, one reader for @Condition and @Effect): a length written on a chip: "eot", "eoe", "fading", "sleep", "2", "rounds:2" -> { dur, rounds }; null: not one. */
export function chipLength(seg) {
  const m = String(seg ?? "").trim().toLowerCase().match(/^(?:(?:rounds?|duration)\s*:\s*)?(eot|eoe|fading|sleep|\d+)$/);
  return !m ? null : /^\d/.test(m[1]) ? { dur: "rounds", rounds: Math.max(1, Number(m[1])) } : { dur: m[1] };
}
/** Pure: a chip's length as an applied duration ({ until, rounds }), or null: what the Effect or condition says itself. value: a Fading one lasts as many rounds. */
export const chipDuration = cfg => (cfg?.dur === "eot" ? { until: "endOfTurn" } : cfg?.dur === "eoe" ? { until: "endOfEncounter" } : cfg?.dur === "sleep" ? { until: "sleep" } : cfg?.dur === "fading" ? { until: "fading", rounds: cfg.value ?? 1 } : cfg?.dur === "rounds" ? { until: "rounds", rounds: cfg.rounds } : null);
/** The traits of an Action that aren't one of the four Attributes (a chip's roll keeps its own Attribute only). */
const nonAttrTraits = traits => [...(traits ?? [])].map(t => String(t).toLowerCase()).filter(t => !(t in (TWOD12.attributes ?? {})));
/**
 * v0.0.771 (P1, C2; plan section 2): a @Check, @ShakeOff or @Move chip in an Action's text belongs to that Action: when it names none (action:),
 * it gets the card's (facts.mjs actionSlugOf: the Basic key, the slug field, the name) and the card's traits but the Attributes (actionOf). A @Save
 * chip keeps the Action as its source (a Save against an Action is not the saver's Action). Pure; returns cfg.
 */
export function stampChip(kind, cfg, doc) {
  if (!cfg || cfg.action || !["Check", "ShakeOff", "Move"].includes(kind) || doc?.type !== "action" || doc?.documentName === "ChatMessage") return cfg;
  const action = actionSlugOf(doc);
  if (action) Object.assign(cfg, { action, actionOf: nonAttrTraits(doc.system?.traits) });
  return cfg;
}

/**
 * Pure (v0.0.751, Lucas 2026-12-12: "I want them to show the DC. Like: @Check[mind|dc:13] shows 'Mind Check DC 13'. When it is against a modifier,
 * it shows like 'Mind Check vs. Instinct'"; the Attributes in full, a Save in the same order): a Check's or a Save's words: its name, then its DC,
 * always (13 too). A custom label (label: or {...}) replaces the name; the DC still follows it when the button writes one (dc:N, vs:) or it is a
 * Save, unless the label already says "DC" or "vs." (a label in running text with no DC written reads as the sentence around it says).
 * cfg: parseInline's (cfg.dc already the Save's DC); dcText: "DC 14" (default from cfg.dc).
 */
export function rollChipLabel(kind, cfg, braces = null, dcText = `DC ${cfg?.dc ?? 13}`) {
  const A = { body: "Body", mind: "Mind", appeal: "Appeal", instinct: "Instinct" };
  const name = cfg.label ?? braces ?? `${A[cfg.attr] ?? cfg.attr} ${kind}`, custom = cfg.label != null || braces != null;
  const tail = kind === "Check" && cfg.vsAttr ? `vs. ${A[cfg.vsAttr]}` : kind === "Check" && cfg.dcTargets ? `vs. ${A[cfg.attr] ?? cfg.attr}` : dcText;
  const show = !custom || kind === "Save" || !!cfg.vsAttr || (cfg.dcSet && !cfg.dcTargets);
  return show && !/\b(DC|vs\.?)(\s|$)/i.test(name) ? `${name} ${tail}` : name;
}

/** The DC of a Save written on this Action (an Item owned by a creature) or on its chat card, or null when it can't be told. */
function saveDcFor(doc) {
  try {
    if (!doc) return null;
    if (doc.documentName === "ChatMessage") return Number(doc.getFlag?.("twod12", "action")?.saveDc) || null;
    const actor = doc.parent?.documentName === "Actor" ? doc.parent : null;
    if (doc.documentName !== "Item" || !actor?.system?.attributes || !doc.system?.versions) return null;
    // v0.0.520 (the cleanup audit, B1-006; book, Chapter 1, Saves): only a Save Action's DC is 11 + its Modifier; any other Save a card asks for
    // uses the DC it writes (dc:N), or 13
    if (!doc.system.traits?.has?.("save")) return TWOD12.baseDC ?? 13;
    return saveDcOf(rollSourceFor(actor, doc), actor.system.attributes);
  } catch (e) { return null; }
}

/** The creature a card, an Item or an Effect belongs to (for numbers that are calculated from its stats), or null. */
export function actorOfDoc(doc) {
  try {
    if (!doc) return null;
    if (doc.documentName === "Actor") return doc;
    if (doc.documentName === "ChatMessage") { const u = doc.getFlag?.("twod12", "action")?.actorUuid, a = u ? fromUuidSync(u) : null; return a?.documentName === "Actor" ? a : (a?.actor ?? null); }
    return doc.parent?.documentName === "Actor" ? doc.parent : null;
  } catch (e) { return null; }
}

function mkEl(kind, cfg, label, icon) {
  const a = document.createElement("a");
  a.classList.add("twod12-inline");
  a.dataset.twod12Inline = kind;
  a.dataset.cfg = JSON.stringify(cfg);
  if (kind === "Condition" || kind === "Effect") a.draggable = true;   // v0.0.418 (playtest 5, G1): dragged onto a token, it applies there (twod12.mjs)
  // v0.0.352 (Step 6): the icon uses the chip, the name opens what it names (twod12.mjs's click; openChip)
  a.innerHTML = `${icon.startsWith("<") ? icon : `<i class="fa-solid ${icon}"></i>`} <span class="ti-name">${esc(label)}</span>`;
  return a;
}

/**
 * v0.0.246 (Lucas, mockup "Chosen" row): the area chips' icons, each the shape's footprint: an Emanation is the creature's square (faded, with a dot)
 * and its ring; a Burst a circle with a crosshair and a center ring (it sits on a corner); a Line is you (faded), two squares and an arrow.
 * v0.0.247: an <i> masked with the SVG file (icons/area-*.svg, system.css): an inline <svg> is stripped from a chat card, an <i> is not.
 */
export const AREA_ICONS = { emanation: '<i class="areaic emanation"></i>', burst: '<i class="areaic burst"></i>', line: '<i class="areaic line"></i>', cone: '<i class="areaic cone"></i>' };
/** The chip's words for an area, as the book writes it: "1 Emanation", "2 Burst", "Line 6", "Cone 5" (v0.0.964: "6 Line" before). */
export const areaLabel = areaWords;

/**
 * v0.0.246 (Lucas): the Modifier of the creature whose card, sheet or damage this text belongs to, so that a chip's "[Mod]" can show the number
 * ("Guard 1d8+3"): the Action card's roll, a damage card's origin, or the roll the Action would make from the sheet. null when there is none.
 */
export function modForDoc(doc) {
  try {
    if (!doc) return null;
    if (doc.documentName === "ChatMessage") {
      const a = doc.getFlag?.("twod12", "action");
      if (a && a.attrVal !== undefined && Number.isFinite(Number(a.attrVal))) return Number(a.attrVal);
      const d = doc.getFlag?.("twod12", "dmgCard");
      return Number.isFinite(d?.originMod) ? d.originMod : null;
    }
    const actor = actorOfDoc(doc);
    if (doc.documentName === "Item" && actor?.system?.attributes && doc.system?.versions) { const src = rollSourceFor(actor, doc); return src.kind ? (Number(src.mod) || 0) : null; }
  } catch (e) { /* no creature to read it from */ }
  return null;
}
/** v0.0.250: the creature's Power Modifier and Stage for a text (the card's creature, a damage card's origin, the item's owner). */
export function powForDoc(doc) {
  try { const a = doc?.documentName === "ChatMessage" ? (() => { const u = doc.getFlag?.("twod12", "action")?.actorUuid ?? doc.getFlag?.("twod12", "dmgCard")?.originUuid ?? doc.getFlag?.("twod12", "dmgMulti")?.originUuid; const d = u ? fromUuidSync(u) : null; return d?.documentName === "Actor" ? d : (d?.actor ?? null); })() : actorOfDoc(doc); const v = Number(a?.system?.powerMod); return a && Number.isFinite(v) ? v : null; } catch (e) { return null; }
}
export function stageForDoc(doc) {
  try { const a = doc?.documentName === "ChatMessage" ? (() => { const u = doc.getFlag?.("twod12", "action")?.actorUuid ?? doc.getFlag?.("twod12", "dmgCard")?.originUuid ?? doc.getFlag?.("twod12", "dmgMulti")?.originUuid; const d = u ? fromUuidSync(u) : null; return d?.documentName === "Actor" ? d : (d?.actor ?? null); })() : actorOfDoc(doc); const v = Number(a?.system?.stage); return a && Number.isFinite(v) && v >= 0 ? v : 0; } catch (e) { return 0; }   // v0.0.407: Stages 0 to 3
}
/** v0.0.255: what a Rally Point heals, for a Guard RP chip: the card's first target's, else the creature's own; null when unknown. */
export function rallyForDoc(doc) {
  try {
    if (doc?.documentName === "ChatMessage") {
      const t = (doc.getFlag?.("twod12", "action")?.targets ?? doc.getFlag?.("twod12", "dmgCard")?.targets ?? [])[0];
      const d = t?.uuid ? fromUuidSync(t.uuid) : null, a = d?.documentName === "Actor" ? d : (d?.actor ?? null);
      if (a) return Number(a.system?.rallyHeal) || 0;
    }
    const a = doc?.documentName === "ChatMessage" ? (() => { const u = doc.getFlag?.("twod12", "action")?.actorUuid; const d = u ? fromUuidSync(u) : null; return d?.documentName === "Actor" ? d : (d?.actor ?? null); })() : actorOfDoc(doc);
    return a ? (Number(a.system?.rallyHeal) || 0) : null;
  } catch (e) { return null; }
}
/** "+1d6+Pow" with the Power Modifier 3 reads "+1d6+3"; with none known, the word stays. */
export const withPow = (label, pow) => (pow === null || pow === undefined || !/\bPow\b|\[Pow\]/.test(label) ? label : label.replace(/\s*\+\s*(?:\[Pow\]|Pow)\b/g, `+${pow}`).replace(/\[Pow\]|\bPow\b/g, String(pow)));
/** The formula a chip uses at this Stage (s2: / s3: on the chip), else its own. */
/** v0.0.355 (the audit's D51): the highest sN: at or below the Stage, for any Stage number (an empty Stage uses the one before it). */
export const stagedFormula = (cfg, stage) => { const n = Object.keys(cfg?.stages ?? {}).map(k => Number(k.slice(1))).filter(x => x <= Number(stage) && cfg.stages[`s${x}`]).sort((a, b) => b - a)[0]; return (n != null && cfg.stages[`s${n}`]) || cfg?.formula || ""; };
/** "3d6+pow" -> "3d6 + Pow"; "rp*2" -> "twice a Rally Point's heal"; "1d8+mod" -> "1d8 + [Mod]". */
export const healText = f => { const s = String(f ?? ""); if (/^rp\*(\d+)$/.test(s)) { const n = Number(s.slice(3)); return `${({ 2: "twice", 3: "three times" })[n] ?? `${n} ×`} a Rally Point's heal`; } return s.replace(/\+/g, " + ").replace(/\*/g, " × ").replace(/\bpow\b/g, "Pow").replace(/\bmod\b/g, "[Mod]").replace(/\brp\b/g, "a Rally Point's heal"); };
/** "Guard 1d8 + [Mod]" with the Modifier 3 reads "Guard 1d8+3" (Lucas's spelling); with no Modifier known, the words stay. */
export const withMod = (label, mod) => (mod === null || mod === undefined || !/\[Mod\]/.test(label) ? label : label.replace(/\s*\+\s*\[Mod\]/g, `+${mod}`).replace(/\[Mod\]/g, String(mod)));

export function registerInline() {
  const list = CONFIG.TextEditor?.enrichers ?? CONFIG.ux?.TextEditor?.enrichers;
  if (!list) return console.warn("twod12 | text enrichers are not available");
  list.push({
    id: "twod12-inline",
    pattern: /@(Check|Damage|Save|Template|Move|Rally|Guard|Effect|Condition|Use|Cleave|Reload|Release|Regrip|Boon|Book|Heal|EndEffect|Pause|Swap|ShakeOff|Mark|Place|Bounce|Extend)\[((?:[^\[\]]|\[(?:[^\[\]]|\[[^\[\]]*\])*\])*)\](?:\{([^}]+)\})?/g,
    enricher: async (match, options) => {
      const kind = match[1];
      const cfg = stampChip(kind, parseInline(kind, match[2]), options?.relativeTo);   // v0.0.771 (P1): its card's Action
      // v0.0.246: "[Mod]" in a chip's words becomes the number of the creature the text belongs to (the tooltip says whose). v0.0.250: "Pow" too (the Power Modifier), and a Stage formula.
      const modN = modForDoc(options?.relativeTo), powN = powForDoc(options?.relativeTo), stageN = stageForDoc(options?.relativeTo);
      // v0.0.420 (the tooltip review): the calculation is kept in data-calc, no longer shown on hover.
      // v0.0.352 (Lucas, playtest 4, Step 6: "calculated buttons in a slightly different text colour, the calculation on hover"): a chip whose
      // number was worked out for this creature (its [Mod] / Pow, its Stage's dice, a Rally Point, a distance from its Speed) has the class calc
      const inlineEl = (k, c, label, icon) => { const l2 = withPow(withMod(label, modN), powN); const el = mkEl(k, c, l2, icon); if (l2 !== label) { el.classList.add("calc"); el.dataset.calc = `Calculated: ${label} with this creature's ${[modN !== null ? `[Mod] ${modN}` : "", powN !== null ? `Pow ${powN}` : ""].filter(Boolean).join(", ")} = ${l2}`; } return el; };
      const staged = el => { if (cfg.stages && stagedFormula(cfg, stageN) !== cfg.formula) { el.classList.add("calc"); el.dataset.calc = `Calculated: Stage ${stageN}: ${stagedFormula(cfg, stageN)} (Stage 0: ${cfg.formula})${el.dataset.calc ? `. ${el.dataset.calc}` : ""}`; } return el; };
      if (kind === "Heal") return staged(inlineEl("Heal", cfg, cfg.label ?? match[3] ?? `Heal ${healText(stagedFormula(cfg, stageN))}`, "fa-hand-holding-medical"));
      if (kind === "Pause") return inlineEl("Pause", cfg, cfg.label || "After the damage", "fa-pause");
      if (kind === "Swap") return inlineEl("Swap", cfg, match[3] ?? "Swap squares", "fa-right-left");   // v0.0.410 (Hold the Line, Trade Places)
      if (kind === "ShakeOff") return inlineEl("ShakeOff", cfg, match[3] ?? "Shake Off: the Save", "fa-droplet-slash");   // v0.0.414 (book, Shake Off)
      if (kind === "Mark") return inlineEl("Mark", cfg, match[3] ?? "Apply effect", "fa-crosshairs");
      if (kind === "Extend") return inlineEl("Extend", cfg, match[3] ?? `Extend +${cfg.rounds} round${cfg.rounds === 1 ? "" : "s"}`, "fa-hourglass-half");   // v0.0.867 (E8)
      if (kind === "Place") return inlineEl("Place", cfg, cfg.label ?? match[3] ?? "Place it", "fa-cube");   // pack TALENTS-PT (the Ice Pillar)
      if (kind === "Bounce") return inlineEl("Bounce", cfg, cfg.label ?? match[3] ?? "Bounce", "fa-share");   // pack TALENTS-PT (Ricochet)   // v0.0.418 (playtest 5, G4: Judge with no target)
      if (kind === "EndEffect") return inlineEl("EndEffect", cfg, cfg.label ?? match[3] ?? (cfg.which === "any" ? "End one effect" : "End one effect (EoT or 1 round left)"), "fa-wand-magic-sparkles");
      if (kind === "Book") {
        const el = mkEl("Book", cfg, cfg.label ?? match[3] ?? cfg.ref, "fa-book-open");
        el.classList.add("book"); el.dataset.rule = `${cfg.ref}: a rule of the book${cfg.doc ? ` (${cfg.doc})` : ""}`;
        return el;
      }
      if (kind === "Check" || kind === "Save") {
        const a = TWOD12.attributes[cfg.attr];
        if (!a) return null;
        // A Save with no DC written takes the DC of the Action that makes it: 11 + the Modifier that sets it (Saves in the rules).
        if (kind === "Save" && !cfg.dcSet) { const dc = saveDcFor(options?.relativeTo); if (dc) cfg.dc = dc; }
        // dc:@weapon.dc (or @power, @signature, @body...): the DC this creature sets (system.saveDC), read when the text is shown.
        if (cfg.dcRef) { const dc = actorOfDoc(options?.relativeTo)?.system?.saveDC?.[cfg.dcRef]; if (dc) cfg.dc = dc; }
        const dcText = cfg.dcRef && !actorOfDoc(options?.relativeTo)?.system?.saveDC ? `DC 11 + ${cfg.dcRef[0].toUpperCase()}${cfg.dcRef.slice(1)}` : `DC ${cfg.dc}`;
        const label = rollChipLabel(kind, cfg, match[3], dcText);
        if (kind === "Check") return inlineEl("Check", cfg, label, "fa-dice-d20");
        const span = document.createElement("span");
        span.classList.add("twod12-inline-group");
        span.append(inlineEl("Save", cfg, label, "fa-shield-halved"));
        const card = inlineEl("SaveCard", cfg, "", "fa-comment");
        card.classList.add("chatbtn");
        card.setAttribute("aria-label", "Create a save card for the targeted tokens");
        span.append(card);
        return span;
      }
      if (kind === "Damage") {
        const label = cfg.label ?? match[3] ?? (cfg.parts.damage.map(p => `${p.formula}${p.sub ? " " + TWOD12.subtypes[p.sub] : ""}`).join(", ") || "Damage");
        return inlineEl(kind, cfg, label, "fa-heart-crack");
      }
      if (kind === "Condition") {
        const nm = cfg.cond.charAt(0).toUpperCase() + cfg.cond.slice(1);
        const dur = cfg.dur === "eot" ? " (EoT)" : cfg.dur === "fading" ? " (Fading)" : cfg.dur === "sleep" ? " (until a Sleep)" : (cfg.dur === "rounds" ? ` (${roundsSaid(cfg.rounds)})` : "");
        const el = inlineEl("Condition", cfg, cfg.label ?? match[3] ?? `${nm}${cfg.value ? ` ${cfg.value}` : ""}${cfg.quiet ? "" : dur}`, "fa-triangle-exclamation");
        if (cfg.quiet && dur) el.dataset.rule = `${nm}${dur}`;
        return el;
      }
      if (kind === "Use") {
        const total = cfg.count ?? 1;
        return inlineEl("Use", cfg, cfg.label ?? match[3] ?? `${cfg.target.replace(/^(category|trait):/i, "")}${total > 1 ? ` \u00d7${total}` : ""}`, "fa-bolt");
      }
      if (kind === "Reload") return inlineEl("Reload", cfg, cfg.label ?? match[3] ?? "Weapon reloaded", "fa-bullseye");
      if (kind === "Release") return inlineEl("Release", cfg, cfg.label ?? match[3] ?? "Release", "fa-hand");
      if (kind === "Regrip") return inlineEl("Regrip", cfg, cfg.label ?? match[3] ?? "Regrip", "fa-hands");
      if (kind === "Cleave") return inlineEl("Cleave", cfg, cfg.label ?? match[3] ?? `Cleave ${cfg.n}`, "fa-crosshairs");
      if (kind === "Boon") {
        if (match[3]) cfg.name = match[3];
        const n = Math.abs(cfg.n), what = cfg.next === "save" ? "Save" : `${cfg.traits.length ? cfg.traits.map(t => TWOD12.traits[t] ?? t).join(" ") : "Roll"}${cfg.vs === "target" ? " against the target" : ""}`;
        return inlineEl("Boon", cfg, cfg.label ?? match[3] ?? `${bbAmount(n, cfg.bb, cfg.n < 0 ? "Bane" : "Boon")} on the next ${what}`, cfg.n < 0 ? "fa-chevron-down" : "fa-chevron-up");   // v0.0.780: "1 Bane (Pressure)"
      }
      if (kind === "Rally") return inlineEl("Rally", cfg, cfg.label ?? match[3] ?? `${cfg.n} Rally Point${cfg.n === 1 ? "" : "s"}${cfg.extra ? ` (+${healText(cfg.extra)})` : ""}`, "fa-heart-pulse");
      if (kind === "Effect") return inlineEl("Effect", cfg, cfg.label ?? match[3] ?? "Apply the effect", "fa-shield-halved");
      if (kind === "Guard") {
        // v0.0.255 (Lucas): "Guard RP" shows the number: the card's target's Rally Point heal (the first target), else this creature's own
        const rp = /\brally\b/.test(cfg.formula) ? rallyForDoc(options?.relativeTo) : null;
        const lbl = cfg.stages && stagedFormula(cfg, stageN) !== cfg.formula ? null : cfg.label ?? match[3];
        const text = rp !== null && (lbl === undefined || lbl === null || /\bRP\b/.test(lbl)) ? (lbl ? lbl.replace(/\bRP\b/, String(rp)) : `Guard ${rp}`) : lbl ?? `Guard ${guardText(stagedFormula(cfg, stageN))}`;
        const el = staged(inlineEl("Guard", cfg, text, "fa-shield-heart"));
        if (rp !== null) { el.classList.add("calc"); el.dataset.calc = `Calculated: Guard equal to what one of their Rally Points heals (${rp})`; }
        return el;
      }
      if (kind === "Move") {
        // A distance that is calculated (floor(speed/2)) shows its number for the creature whose card or sheet this is, with a calculator.
        const calc = !!cfg.distanceExpr && !cfg.label && !match[3];
        const who = calc ? actorOfDoc(options?.relativeTo) : null, value = who ? moveDistance(cfg, who) : null;
        let n = cfg.distanceExpr ? (value || cfg.distanceExpr.replace(/[a-z]+/g, w => w[0].toUpperCase() + w.slice(1))) : (cfg.distance || 1);
        // v0.0.880 (Lucas, Lay On Hands' "Advance 5" with Speed 4): on a creature's own card or sheet, a number above its Speed shows the Speed
        if (!calc && !cfg.uncapped && ["advance", "evade", "charge"].includes(cfg.kind) && Number(cfg.distance) > 0) {
          const me = actorOfDoc(options?.relativeTo), cap = me ? moveDistance(cfg, me) : null;
          if (Number.isFinite(cap) && cap > 0 && cap < Number(cfg.distance)) n = cap;
        }
        const name = { pushed: "Pushed", pulled: "Pulled", slid: "Slid", evade: "Evade", charge: "Charge", reposition: "Reposition" }[cfg.kind] ?? "Advance", icon = { pushed: "fa-hand", pulled: "fa-hand-back-fist", slid: "fa-route", evade: "fa-wind", charge: "fa-person-running-fast", reposition: "fa-arrows-up-down-left-right" }[cfg.kind] ?? "fa-person-running";
        const el = inlineEl("Move", cfg, cfg.label ?? match[3] ?? `${name} ${n}`, icon);
        if (calc) el.classList.add("calc");   // v0.0.352
        if (calc) { const c = document.createElement("i"); c.className = "fa-solid fa-calculator calc"; c.dataset.calc = value ? `Calculated from your stats: ${cfg.distanceExpr} = ${value}` : `Calculated: ${cfg.distanceExpr}`; el.append(" ", c); }
        return el;
      }
      // v0.0.246 (Lucas): an area chip reads "1 Emanation", "2 Burst", "Line 6", with the shape's footprint as its icon (AREA_ICONS).
      const shape = areaShape(cfg.shape);
      return inlineEl(kind, cfg, cfg.label ?? match[3] ?? areaLabel(shape, cfg.distance || 1), AREA_ICONS[shape]);
    }
  });
}

function rollers() {
  const ctl = (canvas.tokens?.controlled ?? []).filter(t => t.actor);
  if (ctl.length) return ctl.map(t => ({ actor: t.actor, token: t }));
  const a = game.user.character;
  if (!a) { ui.notifications.warn("Select a token or assign a character first."); return []; }
  return [{ actor: a, token: a.getActiveTokens()[0] ?? null }];
}

/** v0.0.756: pure: a Tier's damages named, not rolled yet (total null): the Save card's Damage button rolls them (saveDamage). */
export const unrolledComps = (list, nonlethalAll) => (list ?? []).map(p => ({ pool: p.pool || "B", sub: p.sub, nl: nonlethalAll ? true : p.nl, kind: "D", formula: p.formula, total: null, dice: [] }));
/** v0.0.756: pure: are a group's damages still to roll (a Save card's, named by unrolledComps)? */
export const needsRoll = comps => (comps ?? []).some(c => !Number.isFinite(Number(c?.total)) || c?.total === null);
export async function rollParts(list, nonlethalAll) {
  const comps = [], rolls = [];
  for (const p of list) {
    try {
      const r = await bookRoll(p.formula).evaluate();   // v0.0.407: a die written with ! explodes (explode.mjs)
      rolls.push(r);
      comps.push({ pool: p.pool || "B", sub: p.sub, nl: nonlethalAll ? true : p.nl, kind: "D", formula: p.formula, total: r.total, dice: diceOfRoll(r) });
    } catch (e) { ui.notifications.warn(`Invalid dice formula: ${p.formula}`); }
  }
  return { comps, rolls };
}

/**
 * Several Targets (v0.0.160): a Save card rolls each Tier's damage when it appears, once, and every creature that lands on a Tier takes that
 * Tier's roll. The dice are shown together. Returns { t1: comps, t2: comps, t3: comps } (a Tier with no damage is left out).
 */
async function prerollTiers(cfg, targets = [], { roll = true } = {}) {
  const out = {}, all = [];
  let empFirst = null;
  // v0.0.407 (book, Chapter 8): the Save Action's user Empowered: its first damage on each of its turns adds 1d6! (once a turn; Enfeebled is gone)
  let empUser = null;
  try {
    const user = cfg.saveAction && cfg.actorUuid ? fromUuidSync(cfg.actorUuid) : null;
    // v0.0.468: the roll dialog's Empowered when the Save Action came through it (cfg.empOn: on by the condition or by hand, off if switched off)
    const wants = typeof cfg.empOn === "boolean" ? cfg.empOn : !!damageSteps(user, new Set([...(cfg.actionTraits ?? []), "__action"])).empowered.length;
    if (user && wants && empoweredNow(user)) empUser = user;
  } catch (e) { console.warn("twod12 | Empowered on a Save", e); }
  for (let n = 1; n <= 3; n++) {
    const parts = parseParts(cfg.tiers?.[`t${n}`]);
    if (!parts.damage.length) continue;
    // v0.0.756 (Lucas, checklist v0.0.755 dsn-effects-wait: "It rolled the damage as soon as I clicked on it; it didnt wait for me to click on
    // damage"): the Save card on the Action's card rolls nothing now; its damages are only named, for Empowered's choice (saveDamage rolls them)
    if (!roll) { (empFirst ??= []).push(...unrolledComps(parts.damage, cfg.nonlethal)); continue; }
    const { comps, rolls } = await rollParts(parts.damage, cfg.nonlethal);
    if (comps.length) { out[`t${n}`] = comps; (empFirst ??= []).push(...comps); }   // v0.0.525 (B2-061): every damage the Action deals, to choose from
    all.push(...rolls);
  }
  // v0.0.426 (the audit; book, Chapter 8, Empowered: one creature takes it): one die, kept apart; saveDamage gives it to one creature
  if (empUser && empFirst) {
    const kind = await chooseEmpowered(empFirst);
    if (roll) { const ec = await empoweredComponent(kind, all); if (ec) out.emp = ec; }
    else if (kind) out.empKind = { pool: kind.pool || "B", sub: kind.sub ?? "" };   // v0.0.756: its die is rolled with the damage (saveDamage)
  }
  if (all.length) { try { await showDice(all); } catch (e) { /* no dice to show */ } }
  if (empUser && (out.emp || out.empKind)) await markEmpoweredUsed(empUser);
  // v0.0.467 (Lucas, 2026-11-20: "For save Actions, you decide the Empowered die before the enemies roll their Saves"; book, Chapter 8): the
  // creature that takes the die is chosen now, on the map bar (one creature: that one); if it then takes no damage, the die is lost
  if (out.emp || out.empKind) {
    const list = (targets ?? []).filter(t => t?.uuid);
    let pickUuid = list[0]?.uuid ?? "";
    if (list.length > 1 && typeof document !== "undefined") {
      try {
        const { pickBar } = await import("./pickbar.mjs");
        const tokOf = u => { try { const d = fromUuidSync(u); return d?.object ?? d?.getActiveTokens?.()[0] ?? null; } catch (e) { return null; } };
        const pick = await pickBar({ icon: "fa-burst", cancel: false, text: `<b>Empowered</b>: ${esc(empUser?.name ?? "")}'s ${esc(cfg.source || "Action")} damages several creatures. Which one takes the 1d6! (Chapter 8)? Choose before their Saves.`,
          options: list.map((t, i) => { const tk = tokOf(t.uuid); return { id: String(i), label: t.name ?? tk?.name ?? "?", token: tk ?? undefined, img: tokenPic(tk) }; }) });   // v0.0.592 (R7): rows of pictures (pickbar.mjs)
        if (pick !== null && pick !== undefined && list[Number(pick)]) pickUuid = list[Number(pick)].uuid;
      } catch (e) { console.warn("twod12 | Empowered pick", e); }
    }
    out.empFor = pickUuid;
    const who = list.find(t => t.uuid === pickUuid)?.name ?? "";
    if (who) { try { await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: empUser }), content: sysLine("fa-burst", `<b>${esc(empUser?.name ?? "")}</b>'s Empowered 1d6! goes to <b>${esc(who)}</b> (chosen before the Saves).`) }); } catch (e) { /* no chat */ } }
  } else if (cfg.saveAction && cfg.actorUuid) {
    // a diagnostic: Empowered on the user, but its die isn't rolled now (already used this turn, or not the user's turn)
    try { const u = fromUuidSync(cfg.actorUuid); if (u && damageSteps(u, new Set([...(cfg.actionTraits ?? []), "__action"])).empowered.length) console.info(`twod12 | Empowered on a Save Action: ${u.name}'s die is not rolled now (${empoweredNow(u) ? "no damage on this Action's Tiers" : "already used this turn, or not their turn"})`); } catch (e) { /* none */ }
  }
  return out;
}
/** A Tier's line on a Save card once its damage is rolled: the amounts, with the dice in the tooltip, then its texts and effects. */
async function tierRolled(parts, comps) {
  const bits = comps.map(c => `<span>${prettyDamage(esc(`[${({ B: "V", M: "R" })[c.pool || "B"] ?? c.pool}] ${c.total}${c.sub ? ` ${c.sub}` : ""}${c.nl ? " NL" : ""}`))}</span>`);
  bits.push(...parts.texts.map(t => prettyDamage(esc(t))));
  for (const u of parts.uuids) bits.push(`\u2726 ${esc((await fromUuid(u))?.name ?? "?")}`);
  return bits.join("<br>") || "&mdash;";
}

async function tierSummary(parts) {
  const bits = parts.damage.map(p => `[${({ B: "V", M: "R" })[p.pool || "B"] ?? p.pool}] ${p.formula}${p.sub ? ` ${p.sub}` : ""}${p.nl ? " NL" : ""}`);
  bits.push(...parts.texts);
  for (const u of parts.uuids) bits.push(`\u2726 ${(await fromUuid(u))?.name ?? "?"}`);
  return bits.map(b => prettyDamage(esc(b))).join("<br>") || "&mdash;";   // [M] and Ho as the brain and the colored type, like on Action cards
}

/** Roll the tier's damage, deal it to the actor right away and post a card showing what happened. */
async function resolveSaveTier(actor, title, subtitle, cfg, tier, pre = null) {
  const parts = parseParts(cfg.tiers[`t${tier}`]);
  if (!parts.damage.length && !parts.texts.length && !parts.uuids.length && !cfg.fx?.length) return;
  const { comps, rolls } = pre ?? await rollParts(parts.damage, cfg.nonlethal);
  // v0.0.320 (book, Ch. 1 Riders): after Resist and Immune, a damaging Tier's effects happen only if its damage landed
  const dealt = comps.length ? await dealDamageEx(actor, comps, { tick: { tier, save: true } }) : null, summary = dealt?.text ?? "";   // the Bestiary's rebuild: a Minion's ticks by its own Save
  const names = [];
  // v0.0.418 (playtest 5): what the Tier gives, as on an attack: when its damage landed, or a Tier with no damage
  if (!dealt || dealt.landed) { const g = await giveSaveTier(cfg, tier, actor); names.push(...g.effects, ...g.chips); }
  const applied = dealt && !dealt.landed ? `${esc(actor.name)} takes <b>${esc(summary)}</b>: the rest of this Tier doesn't happen.`
    : `${esc(actor.name)}${summary ? ` takes <b>${summary}</b> damage` : ""}${names.length ? `${summary ? "; " : " gains "}${esc(names.join(", "))}` : ""}.`;
  await postDamageCard({ actor, title, subtitle, comps, rolls: pre ? [] : rolls, texts: await Promise.all(parts.texts.map(t => enrich(t))), applied });
}

/** Pure (v0.0.510, Tumble): a Check against creatures' Attribute DC (Chapter 1: 11 + the Attribute): the highest. v0.0.782 (Tumble, one roll a
 *  creature): no Bane for the others; doCheck rolls each creature on its own. creatures: actors (or { system: { attributes } }). null with none. */
export function targetsCheckDc(key, creatures = [], bonusOf = null) {
  const list = (creatures ?? []).filter(Boolean);
  if (!list.length) return null;
  const dcs = list.map(a => attrDcOf(a, key, bonusOf));
  return { dc: Math.max(...dcs), banes: 0, names: list.map(a => a.name ?? "?").join(", "), count: list.length };
}
/** Pure (v0.0.751): a creature's Attribute DC (Chapter 1: 11 + the Attribute, its Stage Increases in it; bonusOf(actor, key): an Effect's bonus to
 *  that Defense, as defense.mjs computeDC adds it). */
export function attrDcOf(a, key, bonusOf = null) {
  return (TWOD12.vsBase ?? 11) + (Math.trunc(Number(a?.system?.attributes?.[key])) || 0) + (bonusOf ? Math.trunc(Number(bonusOf(a, key))) || 0 : 0);
}
/** Pure (v0.0.751, vs:<attribute>): a Check against each creature's DC of that Attribute (Chapter 1, Several Targets: one roll, the DC and the Tier of
 *  each creature on its own; no Bane for the others). dc: the highest (the window's field). null with none. */
export function targetsEachDc(key, creatures = [], bonusOf = null) {
  const list = (creatures ?? []).filter(Boolean);
  if (!list.length) return null;
  const each = list.map(a => ({ name: a.name ?? "?", uuid: a.uuid ?? "", dc: attrDcOf(a, key, bonusOf) }));
  return { dc: Math.max(...each.map(e => e.dc)), banes: 0, names: each.map(e => e.name).join(", "), count: each.length, attr: key, each };
}
/**
 * Pure (v0.0.771, P1, C6; P1b, C1): the creatures a chip's Check is rolled against are its roll's targets (their "rolls against them" rules count):
 * every dc:targets and vs: chip's creatures. A vs: Check against several is split (chipSplit): one roll, each creature's rules on its own result.
 */
export const chipRollTargets = (cfg, list) => (!cfg?.dcTargets ? [] : (list ?? []).filter(Boolean));
/** Pure (P1b): a vs: Check against two creatures or more is split by creature (Chapter 1, Several Targets); dc:targets stays one roll, one Tier. */
export const chipSplit = (cfg, list) => !!cfg?.dcTargets && !!cfg?.vsAttr && (list ?? []).filter(Boolean).length > 1;
/**
 * Pure (P1b, C6): the specs of a split Check, one a creature (as an Action's roll against several, actions.mjs): its DC; its rules on rolls against
 * it and yours (modifiersForTarget of the window's fx, resolved by resolve(ids)); yours by hand for all, its own by hand (data.perTarget); Favored /
 * Doomed: yours for all, its own (its block, its rules). each: [{ uuid, dc }]; data: the window's answer; mod: the Attribute's.
 */
export function splitSpecs(each, data, { mod = 0, adjLabel = "", resolve }) {
  const manB = Number(data.boons) || 0, manN = Number(data.banes) || 0, adj = Number(data.mod) || 0, gFav = data.favored === "on", gDoom = data.doomed === "on";
  return (each ?? []).map(e => {
    const f = resolve(modifiersForTarget(data.fx, e.uuid)), pt = data.perTarget?.[e.uuid] ?? null;
    const ownB = Number(pt?.boons) || 0, ownN = Number(pt?.banes) || 0, ownFlat = Number(pt?.flat) || 0;
    return { key: e.uuid, mod, adj: adj + ownFlat, adjLabel, dc: e.dc, boons: f.boons + manB + ownB, banes: f.banes + manN + ownN,
      favored: gFav || !!pt?.favored || !!f.favored, doomed: gDoom || !!pt?.doomed || !!f.doomed, sources: f.sources, manualBoons: manB + ownB, manualBanes: manN + ownN };
  });
}
/** v0.0.751: an Effect's bonus to a creature's Attribute DC (defense.mjs defenseBonus, as an Action's roll counts it), or null when it can't be read. */
async function defenseBonusOf() {
  try { const { defenseBonus } = await import("./defense.mjs"); return (a, k) => Number(defenseBonus(a, k, new Set())?.total) || 0; } catch (e) { return null; }
}
/** v0.0.751 (vs: with nobody targeted): the creature to roll against, picked on the bottom bar (its token on the map, or its picture); null: none. */
async function pickVsCreature(actor, key) {
  const toks = (globalThis.canvas?.tokens?.placeables ?? []).filter(t => t.actor && t.visible !== false && !t.document?.hidden && t.actor.uuid !== actor.uuid && t.actor.id !== actor.id);
  if (!toks.length) { ui.notifications.warn("Target a creature first."); return null; }
  const { pickBar } = await import("./pickbar.mjs");
  const id = await pickBar({ icon: "fa-crosshairs", text: `<b>Against whom?</b> ${esc(actor.name)}'s ${esc(TWOD12.attributes[key] ?? key)} DC of the creature you pick.`, options: toks.map(t => ({ id: t.id, label: t.name, token: t })) });
  return toks.find(t => t.id === id)?.actor ?? null;
}
export async function doCheck(kind, cfg, ctx = {}) {
  // A Save carries the traits of the Action that caused it ("from"), so Talents can give bonuses against, say, Divine Actions.
  const fromList = kind === "Save" ? (ctx.message?.getFlag?.("twod12", "action")?.traits ?? []) : [];
  const key = cfg.attr;
  if (!(key in TWOD12.attributes)) return ui.notifications.warn(`Unknown attribute: ${key}`);
  const label = `${TWOD12.attributes[key]} ${kind === "Save" ? "Save" : cfg.rollKind === "action" ? "roll" : "Check"}`;   // v0.0.670: "Appeal roll" (an Attribute Action roll)
  let lastTier = null;   // v0.0.782: the Tier of the last roll; v0.0.783: a chain's link reads it (chainrun.mjs), with ctx.out { total, dc, crit }
  // v0.0.783 ([Chain]): a link is rolled by the card's creature (ctx.roller), never the token selected on the answerer's client
  const by = ctx.roller ? [{ actor: ctx.roller }] : rollers();
  if (!by.length) wentTo(ctx, []);
  for (const { actor } of by) {
    const mod = actor.system.attributes[key] ?? 0;
    // v0.0.176 (book 2026-10-25): only the light where the TARGET is matters, so the light where you stand no longer changes a Check
    // (the "requires sight" penalties of Dim light and Darkness are gone; |sight:yes is still read and does nothing).
    const tierPreview = kind === "Save" && cfg.tiers ? { t1: cfg.tiers.t1 ?? "", t2: cfg.tiers.t2 ?? "", t3: cfg.tiers.t3 ?? "" } : null;
    // v0.0.510 (Lucas on v0.0.508: Tumble's Check "should roll against their attribute"): dc:targets, the targeted creatures' DC of this Attribute
    // (v0.0.782: one roll a creature, below); with no target, the written DC
    // v0.0.727 (Lucas: "Appeal roll and Instinct roll from Tumble should automatically target the target's roll"): with nobody targeted now, the
    // creatures the Action's card was used against
    // v0.0.731 (Lucas on v0.0.729: "Tumble is always targeting the user instead of the target"): a card on its user (Target: You, flag self) has
    // no creatures of its own; the roller and the card's user are left out by uuid (a token's actor and the sheet's can be two objects)
    const fa = ctx.message?.getFlag?.("twod12", "action") ?? null, notMe = a => a && a.uuid !== actor.uuid && a.uuid !== fa?.actorUuid && a.id !== actor.id;
    const cardTargets = () => (fa?.self ? [] : (fa?.targets ?? [])).map(t => { try { const d = t?.uuid ? fromUuidSync(t.uuid) : null; return d?.documentName === "Actor" ? d : (d?.actor ?? null); } catch (e) { return null; } });
    // v0.0.751: vs:<attribute>: each creature's DC of that Attribute (targetsEachDc); an Effect's bonus to that Defense counts (as an Action's)
    const vsKey = cfg.vsAttr || key, bonusOf = await defenseBonusOf();
    const listNow = () => {
      if (!cfg.dcTargets) return [];
      if (ctx.vsCreature) return [ctx.vsCreature];   // v0.0.782: one creature of a Tumble's path; v0.0.783: a [Chain] link's (chainrun.mjs)
      const now = [...(game.user?.targets ?? [])].map(t => t.actor).filter(notMe);
      return now.length ? now : cardTargets().filter(notMe);
    };
    const vsFor = list => (!cfg.dcTargets ? null : cfg.vsAttr ? targetsEachDc(vsKey, list, bonusOf) : targetsCheckDc(key, list, bonusOf));
    let list0 = listNow(), vs0 = vsFor(list0);
    if (cfg.vsAttr && !vs0) { const a = await pickVsCreature(actor, vsKey); if (!a) continue; list0 = [a]; vs0 = targetsEachDc(vsKey, [a], bonusOf); }
    // v0.0.783 ([Chain]): the v0.0.782 loop over several creatures is gone: a [Chain] Action's card walks its links (chainrun.mjs), one doCheck a
    // link with ctx.vsCreature; a dc:targets chip on a card without the trait rolls once, against the highest DC (targetsCheckDc)
    // v0.0.653 (Lucas, the Check window's mockup: Tumble's Bane named, an "Against" line, a Target button): the creatures past the first are a named
    // source ("A second creature"), no longer an unnamed Bane on the card's; the window's Target reads the creatures targeted now (listNow again)
    const vsMod = v => (v?.banes ? [{ id: "syn:vs", name: v.banes === 1 ? "A second creature" : `${v.banes} more creatures`, boons: 0, banes: v.banes, match: true, where: label, text: "" }] : []);
    // the audit, R2-016 (book, Chapter 2, Against a creature): the creatures this roll is against: a dc:targets or vs: Check's, and the one an Action
    // targets though its roll has a set DC (ctx.against: Rouse); their rules on rolls against them count, and how each perceives the other
    const foesOf = list => (kind !== "Check" ? [] : ctx.against ? [ctx.against] : chipRollTargets(cfg, list)), xMods = (v, list) => [...(kind === "Save" ? castGives(ctx.message) : []), ...vsMod(v), ...foesOf(list).flatMap(a => senseModsVs(actor, a))];
    const rollTr = chipTraits(kind, cfg, key), fromSet = fromList.length ? new Set(fromList) : null;
    const linkW = ctx.chainLink || ctx.about ? ` (${ctx.chainLink || ctx.about})` : "";   // v0.0.783: "link 2 of 4" in the window and the log
    const data = await askRoll(actor, {
      title: `${label}: ${actor.name}${vs0 ? ` vs ${vs0.names}` : ""}${linkW}`,
      heading: `${label}${linkW}`,
      noFail: kind !== "Save" && cfg.rollKind === "action",   // v0.0.854: "I want to fail" is a Save's or a Check's, not an Attribute Action roll's
      attrKey: key,
      traits: rollTr,   // v0.0.670: roll:action counts as an Attribute Action roll; v0.0.771 (P1, C3): and the chip's Action
      from: fromSet,
      tiers: tierPreview,
      extraMods: xMods(vs0, list0),
      vs: vs0,
      // v0.0.771 (P1, C6): the creatures it rolls against are its roll's targets, so their rules on rolls against them count (chipRollTargets);
      // the Target button reads them again and rebuilds the list (mods)
      targetActors: foesOf(list0),
      retarget: cfg.dcTargets ? async () => { const l = listNow(), v = vsFor(l); return { ...(v ?? {}), mods: [...modifierList(actor, rollTr, foesOf(l), fromSet, { withDropped: true }), ...xMods(v, l)] }; } : null,
      defaults: {
        dc: vs0?.dc ?? cfg.dc,
        mod: cfg.adj,
        boons: cfg.boon,
        banes: cfg.bane,
        doomed: unconsciousDoom(actor, key, kind),
        doomedWhy: `${doomStatus(actor) || "Unconscious"}: all your Rolls are Doomed`,
        doomedLabel: `${doomStatus(actor) || "Unconscious"} (Doomed)`
      }
    });
    if (!data) continue;
    wentTo(ctx, actor);
    const vsT = data.vs === undefined ? vs0 : data.vs;
    const fxm = resolveModifiers(actor, data.fx, data.extraMods ?? xMods(vs0, list0));
    const manB = Number(data.boons) || 0, manN = Number(data.banes) || 0;
    const mode = rollModeData(data.rollMode);
    // P1b (C6): a vs: Check against two creatures or more is split (Chapter 1, Several Targets): the dice are shared; each creature's DC, its rules on
    // rolls against it (modifiersForTarget), what was added by hand in its block (perTarget) and its Favored / Doomed are its own; yours count for all
    const gone = new Set(data.removed ?? []), live = list0.filter(a => !gone.has(a?.uuid));
    const splitEach = kind === "Check" && chipSplit(cfg, live) && (vsT?.each?.length ?? 0) > 1 ? vsT.each.filter(e => !gone.has(e.uuid)) : null;
    let multiRoll = null, splitRes = null;
    if (splitEach) {
      const extra = data.extraMods ?? xMods(vs0, list0);
      multiRoll = await performMultiCheck(splitSpecs(splitEach, data, { mod, adjLabel: adjLabelOf(data), resolve: ids => resolveModifiers(actor, ids, extra) }));
      splitRes = multiRoll.results.map((r, i) => ({ ...splitEach[i], chk: r.chk }));
    }
    const dc = splitRes ? Math.max(...splitRes.map(r => r.dc)) : Number(data.dc) || 13;
    const chk = splitRes ? splitRes[0].chk : await performCheck({ mod, boons: fxm.boons + manB, banes: fxm.banes + manN, dc, adj: Number(data.mod) || 0, adjLabel: adjLabelOf(data), favored: data.favored === "on", doomed: data.doomed === "on", sources: fxm.sources, manualBoons: manB, manualBanes: manN });
    lastTier = splitRes ? null : Number(chk.tier) || null;
    if (ctx.out) Object.assign(ctx.out, { total: Number(chk.total) || 0, dc, crit: !!chk.crit });
    // v0.0.793 (P1b plan C7; Lucas 2026-12-15, yes): a chip's Check uses up the once-a-round and next-roll rules that were in it, as an Action's roll does
    useOnceModifiers(actor, rollTr, foesOf(live), fromSet, data.fx).catch(e => console.warn("twod12 | once per round", e));
    expireOnUse(actor, rollTr, new Set(), { rolled: true, rollOnly: true, from: fromSet, tier: lastTier, crit: !!chk.crit }).catch(() => {});   // v0.0.458: a Bane "on its next roll" is spent by a Save or a Check too   // v0.0.736: a Save meets an Ends "they make a Save" (Unbound Mind)
    // v0.0.511 (core rework section R: Tumbles and their Checks): a card's Check goes to the Encounter Log (a Save is logged by its own card)
    // v0.0.751 (vs:): one roll, each creature's own DC and Tier (Chapter 1, Several Targets); one creature: the DC of the window (it can be changed)
    const each = splitRes ?? (vsT?.each?.length ? vsT.each.map(e => ({ ...e, dc: vsT.each.length === 1 ? dc : e.dc })) : null);
    const tierVs = e => (e.chk ? e.chk : { ...chk, dc: e.dc, ...tierOf(Number(chk.total) || 0, e.dc, !!chk.doubles, !!chk.triple) });   // P1b: a split row is its own roll
    if (kind === "Check") { try { const { logCheck } = await import("./enclog.mjs"); if (each) for (const e of each) logCheck(actor, { label, total: Number(tierVs(e).total) || 0, dc: e.dc, tier: tierVs(e).tier, vs: e.name, banes: 0 }); else logCheck(actor, { label: `${label}${linkW}`, total: Number(chk.total) || 0, dc, tier: Number(chk.tier) || 0, vs: vsT?.names ?? "", banes: vsT?.banes ?? 0 }); } catch (e) { /* no log */ } }
    const labels = [`\u2264 ${dc - 1}`, `${dc}\u2013${dc + 6}`, `\u2265 ${dc + 7}`];
    const dbl = chk.doubles;
    const rows = [];
    for (let n = 1; n <= 3; n++) {
      const cls = dbl ? (n === chk.tier ? "up" : (n === chk.base ? "hit" : "")) : (n === chk.tier ? "hit" : "");
      const body = kind === "Save" ? await tierSummary(parseParts(cfg.tiers[`t${n}`])) : `Tier ${n}`;
      rows.push(`<tr class="${cls}"><th>${labels[n - 1]}</th><td>${body}</td></tr>`);
    }
    const pre = kind === "Save" ? await rollParts(parseParts(cfg.tiers[`t${chk.tier}`]).damage, cfg.nonlethal) : null;
    const all = combineRolls([...(multiRoll ? multiRoll.rolls : chk.rolls), ...(pre?.rolls ?? [])]);
    // v0.0.514 (Lucas on v0.0.513: "Appeal check from Tumble is using old chat card"; foundry-backlog: "the inline Check chip still old"): a Check is drawn as
    // roll.mjs rollCheck draws one, the chat card of an Action (the stamp, the ladder against its DC, the breakdown); the old block only if that fails
    if (kind === "Check") {
      let content = "";
      try {
        const CC = await import("./chatcards.mjs"), { ccRowOf } = await import("./actions.mjs");
        const dcLabel = vsT ? `${TWOD12.attributes[vsKey]} DC` : "DC";
        const rows = each ? each.map(e => ccRowOf({ ...tierVs(e), dcLabel }, e.name, e.uuid, TWOD12.attributes[key] ?? "Modifier"))
          : [{ ...ccRowOf({ ...chk, dcLabel }, String(vsT?.names ?? actor?.name ?? ""), "", TWOD12.attributes[key] ?? "Modifier") }];
        const shared = multiRoll ? { d: multiRoll.dice.d.map(x => x.faces), mod: mod + (Number(data.mod) || 0) } : null;   // P1b (C8): the dice once, a row a creature
        content = CC.checkCardContent({ kind: "attack", name: `${label}${vsT ? ` vs ${vsT.names}` : ""}`, freq: "", cost: "", traitsHtml: "", flavor: "", hasDamage: false, outcomes: {}, rows, locked: true, ...(shared ? { shared } : {}) });   // v0.0.728: the same card as roll.mjs rollCheck

      } catch (e) { console.warn("twod12 | the Check card", e); content = ""; }
      const rollAnim = multiRoll ? buildSharedRollAnim(multiRoll.dice, { title: `${label} vs ${vsT.names}`, mod: mod + (Number(data.mod) || 0), modLabel: TWOD12.attributes[key] ?? "Modifier" })
        : buildRollAnim(chk, { title: `${label}${vsT ? ` vs ${vsT.names}` : ""}`, modLabel: TWOD12.attributes[key] ?? "Modifier", dc });
      if (content) { await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), rolls: all ? [all] : [], content, ...mode, ...(rollAnim ? { flags: { twod12: { rollAnim } } } : {}) }); continue; }
    }
    const rollAnim = buildRollAnim(chk, { title: label, modLabel: TWOD12.attributes[key] ?? "Modifier", dc });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }), rolls: all ? [all] : [], ...mode,
      ...(rollAnim ? { flags: { twod12: { rollAnim } } } : {}),
      content: `<div class="twod12 chat action"><div class="ahead"><b>${esc(label)}</b><span>DC ${dc}</span></div>${checkHtml(`${TWOD12.attributes[key]} ${sgn(mod)}`, chk, [])}<table class="tiers">${rows.join("")}</table></div>`
    });
    if (kind !== "Save") continue;
    await resolveSaveTier(actor, label, labels[chk.tier - 1], cfg, chk.tier, pre);
  }
  return lastTier;
}

async function doDamage(cfg, ctx = {}) {
  // the audit, R1-013: a chip of an Action's card deals the Action's kind: Nonlethal by its trait, or as it was switched when the Action was used
  const nl = cfg.nonlethal || !!ctx?.message?.getFlag?.("twod12", "action")?.nl;
  const { comps, rolls } = await rollParts(cfg.parts.damage, nl);
  if (!comps.length && !cfg.parts.texts.length && !cfg.parts.uuids.length) return;
  // v0.0.541 (Lucas, playtest 12: "Rebuke targeted Aveline instead of the triggering creature"): a chip run in a chain (a Reaction's Use, an Action's
  // "after") deals its damage to the chain's targets, and names its user as the damage's origin; a button clicked by hand: the selected tokens first
  const chainT = (ctx?.targets ?? []).filter(t => t?.uuid);
  // v0.0.694 (Lucas's fight with the Ogre Chieftain: Backhand's damage on Durgan logged as "?", "[twod12 B14] ... originUuid: \"\""): a chip
  // clicked on an Action's card is that card's creature's damage, named by its card, as a chain's is
  const card = ctx?.message?.documentName === "ChatMessage" ? ctx.message : null, cardF = card?.getFlag?.("twod12", "action") ?? null;
  const actor = (ctx?.actor?.documentName === "Actor" ? ctx.actor : (card ? actorOfDoc(card) : null)) ?? (cfg.to === "targets" ? chipOrigin(ctx) : null);   // v0.0.849
  // v0.0.849: to:targets, clicked by hand: the user's targets, never the selected token
  const handT = !chainT.length && !reactionCardTokens(ctx).length && cfg.to === "targets" ? chipTokens(ctx, cfg) : null;
  if (handT && !handT.length) { wentTo(ctx, []); return ui.notifications.warn(TO_TARGETS_WARN); }
  const cardName = cardF?.itemId ? (actor?.items?.get?.(cardF.itemId)?.name ?? "") : "";
  const hit = chainT.length ? chainT.map(t => ({ uuid: t.uuid, name: t.name ?? "" })) : (handT ?? (reactionCardTokens(ctx).length ? reactionCardTokens(ctx) : handTargetTokens({}))).map(t => ({ uuid: t.document.uuid, name: t.name }));   // v0.0.252: the selected tokens first (v0.0.543: a Reaction's card: its target)
  wentTo(ctx, hit);
  await postDamageCard({
    actor, title: ctx?.source || cardName || "Damage", comps, rolls, texts: await Promise.all(cfg.parts.texts.map(t => enrich(t))),
    fx: cfg.parts.uuids.map(u => ({ uuid: u, mode: "auto" })), originUuid: actor?.uuid ?? "",
    targets: hit, defaultNl: nl, safe: chipSafe(ctx)
  });
}

/** The creature a button acts for: the one the after-damage chain names, the card's creature, the selected token or your character. */
export const originActor = ctx => ctx?.actor ?? actorOfDoc(ctx?.message) ?? canvas.tokens?.controlled[0]?.actor ?? game.user.character ?? null;
const tokenOfActor = a => a?.token?.object ?? a?.getActiveTokens?.()[0] ?? null;
/** v0.0.249: a Move chip's distance for a creature on this Tier (t2:1|t3:2 on the chip: Word of Radiance's Pushed 1 / 2), else the chip's distance. */
export const tierDistance = (cfg, tier) => { const v = cfg?.tiers?.[`t${tier}`]; return v !== undefined && /^\d+$/.test(String(v)) ? Number(v) : null; };
/** The tokens of the card's targets: the chain's, the Action card's, or a damage card's. */
export function cardTargetTokens(ctx) {
  const list = ctx?.targets ?? ctx?.message?.getFlag?.("twod12", "action")?.targets ?? ctx?.message?.getFlag?.("twod12", "dmgCard")?.targets ?? [];
  return list.map(t => { try { return fromUuidSync(t.uuid)?.object ?? null; } catch (e) { return null; } }).filter(Boolean);
}
/**
 * v0.0.252 (Lucas): a chip clicked by hand on a card goes to the tokens you have selected; with none selected, to the tokens you target; with none,
 * to the card's targets. A chain (the Apply buttons, after the damage) brings its own targets and is not touched.
 */
/** v0.0.543 (Lucas, playtest 13: Backhand "targeted the OC instead of Durgan"): a Reaction's card (used against its triggering creature) deals its
 *  damage and its Forced Movement to its own targets, whatever token is selected (the GM selects the reacting creature to use it). */
export function reactionCardTokens(ctx) {
  const rx = ctx?.message?.getFlag?.("twod12", "action");
  return rx?.triggerUuid && rx.targets?.length ? cardTargetTokens({ message: ctx.message }) : [];
}
/**
 * v0.0.849 (Lucas, n829-pressed-walks-away: "It applied to the orc, button presses apply to the selected token. Should we make a 'target:'
 * entry?"): a chip with to:targets clicked by hand goes to the user's targeted tokens only, never the selected one (that one stays the origin,
 * chipOrigin); none targeted: [] (the chip warns and applies nothing). Without to:, handTargetTokens (selected, else targeted, else the card's).
 */
export function chipTokens(ctx, cfg) {
  if (cfg?.to !== "targets") return handTargetTokens(ctx);
  return [...(game.user?.targets ?? [])].filter(t => t.actor);
}
/** v0.0.849: who a to:targets chip comes from: the Action behind it, else the selected token, else the card's speaker. */
export function chipOrigin(ctx) {
  return (ctx?.actor?.documentName === "Actor" ? ctx.actor : null) ?? actorOfDoc(ctx?.message) ?? canvas.tokens?.controlled?.[0]?.actor ?? null;
}
export const TO_TARGETS_WARN = "This button applies to your targeted tokens: target one first.";
export function handTargetTokens(ctx) {
  if (ctx?.targets) return cardTargetTokens(ctx);
  const sel = (canvas.tokens?.controlled ?? []).filter(t => t.actor);
  if (sel.length) return sel;
  const tg = [...(game.user?.targets ?? [])].filter(t => t.actor);
  if (tg.length) return tg;
  return cardTargetTokens(ctx);
}

/**
 * Who a "you or one ally" button (@Guard, @Effect) is for (v0.0.181): the targeted creatures on the card's creature's side;
 * with none, the card's creature itself (self:yes: always the card's creature). The enemy you just hit is never chosen by accident.
 * v0.0.246 (cards 1, Smite): area:N looks for the allies in an N Emanation around the card's target ("in the light"); who:pick asks which one
 * creature gains it, you first (no question when you are the only one); who:all gives it to every ally found.
 */
async function allyRecipients(cfg, ctx, what = "the effect") {
  const origin = originActor(ctx);
  if (cfg.self || cfg.who === "self") return { origin, who: [origin].filter(Boolean) };
  // v0.0.255 (Lucas): the card's targets are the recipients when it has them (no question asked); the picker only when it has none
  // v0.0.343 (Lucas, playtest 4: Smite 3 AP's Guard went to the creature hit): not for who:pick or an area / near search: there the card's targets
  // are where to look (the enemy hit), never the recipients
  if (ctx.targets?.length && cfg.who !== "self" && cfg.who !== "pick" && !(cfg.area > 0) && !(cfg.near > 0)) {
    const list = [];
    for (const t of ctx.targets) { try { const d = await fromUuid(t.uuid); const a = d?.documentName === "Actor" ? d : d?.actor; if (a) list.push(a); } catch (e) { /* gone */ } }
    if (list.length) return { origin, who: list };
  }
  const me = tokenOfActor(origin);
  const side = me?.document?.disposition ?? canvas.tokens?.controlled[0]?.document?.disposition ?? 1;
  const mine = t => t.actor && t.document?.disposition === side && t.id !== me?.id;
  let allies;
  if (cfg.area > 0) allies = tokensInEmanation(cardTargetTokens(ctx), cfg.area).filter(mine).map(t => t.actor);
  else if (cfg.near > 0 && me) allies = tokensInEmanation([me], cfg.near).filter(mine).map(t => t.actor);   // v0.0.254: within N squares of you (Shield of Faith, Bulwark of Faith)
  else allies = handTargetTokens(ctx).filter(mine).map(t => t.actor);   // v0.0.252: the selected tokens first (a hand click), the chain's own otherwise
  if (cfg.who !== "pick") return { origin, who: allies.length ? allies : [origin].filter(Boolean) };
  const cands = [...(origin ? [origin] : []), ...allies.filter(a => a !== origin)];
  if (cands.length <= 1) return { origin, who: cands };
  // v0.0.247 (Lucas): the question is a bar at the bottom (pickbar.mjs), not a Foundry window
  const { pickBar } = await import("./pickbar.mjs");
  const pick = await pickBar({ icon: "fa-shield-heart", text: `Who gains <b>${esc(what)}</b>? ${cfg.area > 0 ? `You, or an ally within ${cfg.area} of the target` : "You, or one ally"}.`,
    options: cands.map((a, n) => ({ id: String(n), label: a === origin ? `You (${a.name})` : a.name, cls: a === origin ? "you" : "", token: tokenOfActor(a) })) });   // v0.0.248: the token on the map can be clicked too
  if (pick == null || pick === "done") return { origin, who: [], cancelled: true };
  return { origin, who: [cands[Number(pick)]] };
}

/** The @Effect[uuid] button (v0.0.181): applies an Effect item to you or the targeted allies ("you or one ally gain +1 Defense"). */
async function handleEffect(cfg, ctx) {
  let what = "the effect";
  const len = chipDuration(cfg);   // v0.1.10: its own length, in place of the Effect's
  let over = cfg.value || len ? { ...(cfg.value ? { value: cfg.value } : {}), ...(len ? { duration: len } : {}) } : null;   // v0.0.678 (Needling Word's Strained line): a valued Effect's value ("value:2")
  try { what = (await fromUuid(cfg.uuid))?.name ?? what; } catch (e) { /* not loaded */ }
  // v0.0.684 (E7, Heckle: "That Action is Doomed against one of its targets, your choice"): vs:held: the Effect's "vs. the target" rules are about
  // one of the held Action's targets (the Reaction's use carries them: moment.mjs heldTargets), picked when there are several; none: not applied
  if (cfg.vs === "held") {
    const held = (ctx.heldTargets ?? ctx.message?.getFlag?.("twod12", "action")?.heldTargets ?? []).filter(t => t?.actorUuid);
    // v0.0.691 (Lucas's playtest on v0.0.690: Heckle on the Ogre Chieftain gave Riled, its Crushing Grip wasn't Doomed): no target known for the
    // held Action (none targeted yet when it was held): the Effect goes on with no creature named, so it works on the held Action's roll itself
    if (!held.length) console.warn(`[twod12 held] ${what}: the held Action named no target; its Effect works on that Action's next roll`);
    let one = held[0];
    if (held.length > 1) {
      // v0.0.987 (the mockup pick-windows, A): asked in the HUD, with what the choice does: "Great Sweep is Doomed against which target?"
      const { pickTarget } = await import("./pickbar.mjs"), [, name, does] = /^(.*?)(?:\s*\(([^)]*)\))?$/.exec(what.replace(/^\s*Effect:\s*/i, "")) ?? [null, what, ""], act = held[0].action || "The Action";
      one = await pickTarget(held, { name: name || what, by: held[0].user ?? "", text: !does ? `Against which target of ${act}?` : /^(Doomed|Favored)$/i.test(does) ? `${act} is ${does} against which target?` : `${act}: ${does} against which target?` });
      if (!one) return;
    }
    if (one) over = { ...(over ?? {}), aim: one.actorUuid };
  }
  // v0.0.880 (Lucas, Boss Punch: "the 2 boons was giving to anyone targeted, not the original target [...] likely should get the token ID"): a
  // clicked who:targets chip with no targets passed takes its card's own targets (the Action's), so the Effect is aimed at them
  if (cfg.who === "targets" && !ctx.targets?.length) {
    const card = (ctx.message?.getFlag?.("twod12", "action")?.targets ?? []).filter(t => t?.uuid);
    if (card.length) ctx = { ...ctx, targets: card.map(t => ({ uuid: t.uuid, name: t.name })) };
  }
  // v0.0.250: a chain's chip for a side (side:enemies) goes to those creatures, no question asked (Hallowed Dawn's light on the enemies)
  if (ctx.targets?.length && (cfg.side || cfg.who === "targets")) {
    const origin = originActor(ctx), mod = Number.isFinite(ctx.attrVal) ? ctx.attrVal : null;
    await applyEffects([cfg.uuid], ctx.targets.map(t => t.uuid), { ...originInfo(origin?.uuid ?? ""), ...echoRounds(chipEcho(ctx)), ...safeOnly(chipSafe(ctx)), ...(mod !== null ? { mod } : {}), cause: chipCause(ctx, origin) }, over);
    wentTo(ctx, ctx.targets);
    return;
  }
  const { origin, who, cancelled } = await allyRecipients(cfg, ctx, what);
  if (cancelled) return;
  if (!who.length) { wentTo(ctx, []); return ui.notifications.warn("Select your token, or target the ally that gains the effect."); }
  const act = ctx.message?.getFlag?.("twod12", "action");
  const mod = Number.isFinite(ctx.attrVal) ? ctx.attrVal : (Number.isFinite(act?.attrVal) ? act.attrVal : null);
  const uuids = who.map(a => a.getActiveTokens?.()[0]?.document?.uuid ?? a.uuid);
  wentTo(ctx, who);
  await applyEffects([cfg.uuid], uuids, { ...originInfo(origin?.uuid ?? ""), ...echoRounds(chipEcho(ctx)), ...safeOnly(chipSafe(ctx)), ...(mod !== null ? { mod } : {}), cause: chipCause(ctx, origin) }, over);
}
/** v0.0.742 (the Effects engine, Stage 6; v0.0.750: its cause, was context): the cause of an Effect or Condition a chip applies: the caller's (ctx.cause: a damage row's), else the
 *  Action of the card it is on (its action flag, else its damage card's), the Tier the caller names (a no-damage Tier's chips: ctx.tier), else the
 *  card's, its AP and traits. Nothing known: an empty context. */
function chipCause(ctx, origin) {
  if (ctx?.cause) return ctx.cause;
  const f = ctx?.message?.getFlag?.("twod12", "action") ?? null, d = f ? null : ctx?.message?.getFlag?.("twod12", "dmgCard") ?? null;
  let action = d?.name ?? "";
  try { if (f) action = origin?.items?.get?.(f.itemId)?.name ?? globalThis.fromUuidSync?.(f.actorUuid)?.items?.get?.(f.itemId)?.name ?? ""; } catch (e) { action = ""; }
  const g = f ?? d ?? {};
  return { actionName: action, tier: Number(ctx?.tier ?? g.tier) || 0, ap: g.ap ?? null, traits: [...(g.traits ?? [])] };
}

/** Pure (v0.0.952; book, Overcast): the rounds Echo adds to what a chip applies: the caller's (ctx.echo), else its card's. */
/** Overcast's Safe, on what a chip deals or gives: the caller's (ctx.safe), else its card's. */
export const chipSafe = ctx => !!(ctx?.safe ?? ctx?.message?.getFlag?.("twod12", "action")?.safe ?? ctx?.message?.getFlag?.("twod12", "dmgCard")?.safe);
export const chipEcho = ctx => Number(ctx?.echo ?? ctx?.message?.getFlag?.("twod12", "action")?.echo ?? ctx?.message?.getFlag?.("twod12", "dmgCard")?.echo) || 0;

/** "1d8+mod" -> "1d8 + [Mod]"; "rally" -> "a Rally Point's heal". */
export const guardText = f => String(f ?? "").replace(/\+/g, " + ").replace(/\bmod\b/g, "[Mod]").replace(/\bpow\b/g, "Pow").replace(/\brally\b/g, "a Rally Point's heal");

/**
 * The @Guard[formula] button (v0.0.181; book: Guard, Chapter 4): @Guard[1d8+mod], @Guard[2d6|self:yes], @Guard[rally] (the creature's own Rally Point heal).
 * mod is the Modifier of the card's roll (or the origin's Signature Modifier). It goes to the targets (or the selected tokens); self:yes: the card's creature.
 * Each creature keeps the higher of its Guard and the new value.
 */
async function handleGuard(cfg, ctx) {
  const act = ctx.message?.getFlag?.("twod12", "action");
  const origin0 = originActor(ctx);
  const mod = Number.isFinite(ctx.attrVal) ? ctx.attrVal : (Number.isFinite(Number(act?.attrVal)) && act?.attrVal !== undefined ? Number(act.attrVal) : (Number(origin0?.system?.signatureMod) || 0));
  const formula = stagedFormula(cfg, Number(origin0?.system?.stage) || 0);   // v0.0.250: the Stage's dice (s2: / s3: on the chip)
  const { origin, who, cancelled } = await allyRecipients(cfg, ctx, `Guard ${withMod(guardText(formula), mod)}`);
  if (cancelled) return;
  wentTo(ctx, who);
  if (!who.length) return ui.notifications.warn("Select your token, or target the ally that gains the Guard.");
  for (const a of who) {
    // v0.0.409 (pack F2, Lay On Hands): pow is the Action's user's Power Modifier
    const f = String(formula || "0").replace(/\bmod\b/g, `(${mod})`).replace(/\bpow\b/g, `(${Number(origin0?.system?.powerMod) || 0})`).replace(/\brally\b/g, `(${Number(a.system?.rallyHeal) || 0})`);
    const roll = await bookRoll(f).evaluate();
    const now = Number(a.system?.guard) || 0, next = gainGuard(now, roll.total);
    if (roll.total > 0) {
      const { grantGuardEffect } = await import("./effects.mjs");
      await grantGuardEffect(a, roll.total, { name: ctx.source || act?.name || "Guard", originUuid: origin?.uuid ?? null });
    }
    // v0.0.246: a system line (the standing rule for chat messages)
    // v0.0.347 (Step 3): into the card whose button or chain gave it (followup.mjs), else its own line as before
    const { postFollow } = await import("./followup.mjs");
    await postFollow(ctx.message, "fa-shield-heart", `<b>${esc(a.name)}</b> ${next > now ? `gains <b>Guard ${next}</b>` : `keeps Guard ${now} (the higher; the new Guard was ${roll.total})`} <small>(${esc(withMod(guardText(formula), mod))} = ${roll.total})</small>.`, { speaker: ChatMessage.getSpeaker({ actor: origin ?? a }), rolls: /d/.test(f) ? [roll] : [], cls: "guardmsg" });
  }
}

/**
 * v0.0.410 (pack F2; book, Swapping Places): @Swap[]: you and the card's target (or the targeted token) swap squares at the same moment, each moved
 * by a Reposition (no Move Action, no Reactions: the forced flag). v0.0.431 (the book audit Q33, Chapter 3): only two creatures of the same Size swap.
 */
async function handleSwap(cfg, ctx) {
  const me = tokenOfActor(originActor(ctx)), them = cardTargetTokens(ctx)[0] ?? [...(game.user.targets ?? [])][0] ?? null;
  if (!me || !them || them.id === me.id) return ui.notifications.warn("Swap squares: your token and the target's must be on the map (target the ally).");
  const a = me.document, b = them.document;
  if ((a.width ?? 1) !== (b.width ?? 1) || (a.height ?? 1) !== (b.height ?? 1)) return ui.notifications.warn(`${me.name} and ${them.name} are not the same Size: they can't swap squares (Chapter 3, Swapping Places).`);
  const move = async (d, x, y) => { if (d.isOwner) await d.update({ x, y }, repositionOpts({ animate: true })); else game.socket.emit("system.twod12", { type: "pushMove", tokenUuid: d.uuid, x, y, reposition: true }); };
  const [ax, ay, bx, by] = [a.x, a.y, b.x, b.y];
  await Promise.all([move(a, bx, by), move(b, ax, ay)]);
  wentTo(ctx, [me, them]);
  const { postFollow } = await import("./followup.mjs");
  await postFollow(ctx.message, "fa-right-left", `<b>${esc(me.name)}</b> and <b>${esc(them.name)}</b> swap squares (a Reposition each).`);
}

/**
 * v0.0.246 (cards 1, Smite 3 AP): the chips an Action's Version lists under "After the damage" run one after the other once the damage is applied
 * (the Guard's "who" question, then the Pushes, one creature at a time). `text` is the Version's field: the same chips as in any text.
 * ctx: { actor, targets: [{ uuid, name }], attrVal } (the damage card's creature, targets and Modifier).
 */
export async function runAfter(text, ctx = {}, { side = "" } = {}) {
  const re = /@(\w+)\[((?:[^\[\]]|\[(?:[^\[\]]|\[[^\[\]]*\])*\])*)\](?:\{([^}]+)\})?/g;
  let m;
  while ((m = re.exec(String(text ?? "")))) {
    const cfg = parseInline(m[1], m[2]);
    if (m[3]) cfg.label = m[3];
    // v0.0.250: a chip for one side (side:allies / side:enemies) runs with that side's creatures among the targets; an Apply button for a side runs only its chips
    if (side && cfg.side && cfg.side !== side) continue;
    const own = cfg.side && !(m[1] === "Move" && cfg.area > 0);   // v0.1.59: on a Move with an Area, the side is that of the creatures around the target (forcedmove.mjs)
    let targets = own ? sideTargets(ctx, cfg.side) : ctx.targets;
    if (own && !targets?.length) continue;
    // v0.0.267: a chip for a Tier (tier:2) or a Critical (crit:yes) runs for the targets that rolled it; a target without a result (a click by hand) passes
    // v0.0.334: after a Save Action, tier:N means that Tier or worse for the target (tier:1: only those who rolled a Tier 1)
    if (cfg.onTiers?.length) { targets = (targets ?? []).filter(t => t.tier === undefined || cfg.onTiers.includes(Number(t.tier) || 0)); if (!targets.length) continue; }   // v0.0.358
    // v0.1.55 (was down:): a chip's when:, of each target once the damage landed ("target:becomes:down": they are Down now; "not ...": they aren't:
    // Death's Reprieve, "If this keeps the target from going Down"); a target that says it (t.down) is believed
    if (cfg.when?.length) { const kept = []; for (const t of targets ?? []) { let a = null; try { const d = await fromUuid(t.uuid); a = d?.documentName === "Actor" ? d : (d?.actor ?? null); } catch (e) { a = null; }
      if (a && triggerTest(cfg.when, momentFacts("damage", { targets: [{ actor: a, becomes: new Set(t.down ?? a.system?.atZero ? ["down"] : []) }] })).answer === "holds") kept.push(t); } targets = kept; if (!targets.length) continue; }
    if (cfg.tier || cfg.crit) { targets = (targets ?? []).filter(t => t.tier === undefined ? true : (!cfg.tier || (ctx.save ? (Number(t.tier) || 0) <= cfg.tier : (Number(t.tier) || 0) >= cfg.tier)) && (!cfg.crit || t.crit)); if (!targets.length) continue; }
    // v0.1.52: with "Conditions and Effects" off, what a chain gives by itself waits for a click (byhand.mjs); a step clicked on the card is a click
    if (ctx.byItself && GIVES.has(m[1]) && !conditionsAuto()) { try { await holdChip(m[1], m[2], { ...ctx, targets, message: ctx.message ?? ctx.held ?? null }, cfg, m[3] ?? ""); } catch (e) { console.warn("twod12 | a held chip", e); } continue; }
    try { await handleInline(m[1], cfg, { ...ctx, targets, message: ctx.message ?? null }); } catch (e) { console.error("twod12 | after the damage", e); }
  }
}
/** The chain's targets on one side of the card's creature (allies: its side, the creature itself included; enemies: the other sides). */
export function sideTargets(ctx, side) {
  const me = tokenOfActor(originActor(ctx)), mine = me?.document?.disposition ?? 1;
  return (ctx?.targets ?? []).filter(t => { let tok = null; try { tok = fromUuidSync(t.uuid); } catch (e) { tok = null; } const d = tok?.disposition ?? tok?.document?.disposition ?? tok?.object?.document?.disposition; if (d === undefined) return side === "allies"; return side === "allies" ? d === mine : d !== mine && d !== 0; });
}

/**
 * v0.0.250 (cards 3): the @Heal chip. The formula (the Stage's: s2: / s3:) is rolled once for every target when it has dice (the book: a heal to
 * several creatures is rolled once); "rp*2" is each creature's own Rally Point heal, no dice. Each creature's answerer then chooses the split
 * in the Heal window (healwin.mjs), on their own client.
 */
async function handleHeal(cfg, ctx) {
  const origin = originActor(ctx);
  const targets = ctx.targets?.length ? ctx.targets : chipTokens(ctx, cfg).map(t => ({ uuid: t.document.uuid, name: t.name }));
  if (!targets.length && cfg.to === "targets") { wentTo(ctx, []); return ui.notifications.warn(TO_TARGETS_WARN); }   // v0.0.849
  const list = targets.length ? targets : (origin ? [{ uuid: origin.uuid, name: origin.name }] : []);
  if (!list.length) { wentTo(ctx, []); return ui.notifications.warn("Target the creatures that heal first."); }
  const formula = stagedFormula(cfg, Number(origin?.system?.stage) || 0);
  const pow = Number(origin?.system?.powerMod) || 0, mod = Number.isFinite(ctx.attrVal) ? ctx.attrVal : (Number(origin?.system?.weaponMod) || 0);
  const source = ctx.message?.getFlag?.("twod12", "action")?.itemId ? (origin?.items?.get(ctx.message.getFlag("twod12", "action").itemId)?.name ?? "") : (ctx.source ?? "");
  const actors = [];
  for (const t of list) { try { const d = await fromUuid(t.uuid); const a = d?.documentName === "Actor" ? d : d?.actor; if (a) actors.push(a); } catch (e) { /* gone */ } }
  if (!actors.length) return;
  wentTo(ctx, actors);
  const perCreature = /\brp\b/.test(formula);
  let shared = null, roll = null;
  if (!perCreature) { roll = await bookRoll(String(formula).replace(/\bpow\b/g, `(${pow})`).replace(/\bmod\b/g, `(${mod})`)).evaluate(); shared = roll.total; }
  // v0.0.739: per creature (rp, its Rally heal) through the one resolver (formula.mjs), rounded, never below 0
  const amountFor = a => (perCreature ? resolve(formula, { vars: { rp: Number(a.system?.rallyHeal) || 0, pow, mod } }, { round: "round", min: 0 }).value : shared);
  const { sysCard } = await import("./sysmsg.mjs");
  const text = perCreature ? actors.map(a => `${esc(a.name)} ${amountFor(a)}`).join(" · ") : actors.map(a => esc(a.name)).join(", ");
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: origin ?? actors[0] }), rolls: roll ? [roll] : [],
    content: sysCard({ title: source || "Heal", lead: `${esc(origin?.name ?? "")} heals ${esc(withPow(healText(formula), pow))}${shared !== null ? ` = <b>${shared}</b>` : ""}`, text: `${text}. Each creature chooses what it removes.`, cls: "healmsg" }) });
  const { promptHeal } = await import("./healwin.mjs");
  for (const a of actors) await promptHeal(a, amountFor(a), { source: source || "Heal", lead: `<b>${esc(a.name)}</b> heals` });
}
/** v0.0.250: the @EndEffect chip: each target's answerer ends one effect (eot1: EoT or 1 round left; any: every non-permanent one) in a window. */
async function handleEndEffect(cfg, ctx) {
  const origin = originActor(ctx);
  const targets = ctx.targets?.length ? ctx.targets : chipTokens(ctx, cfg).map(t => ({ uuid: t.document.uuid, name: t.name }));
  wentTo(ctx, targets);
  if (!targets.length) return ui.notifications.warn(cfg.to === "targets" ? TO_TARGETS_WARN : "Target the creature first.");
  const source = ctx.message?.getFlag?.("twod12", "action")?.itemId ? (origin?.items?.get(ctx.message.getFlag("twod12", "action").itemId)?.name ?? "") : (ctx.source ?? "");
  const { promptEndEffect } = await import("./healwin.mjs");
  for (const t of targets) { try { const d = await fromUuid(t.uuid); const a = d?.documentName === "Actor" ? d : d?.actor; if (a) await promptEndEffect(a, cfg.which ?? "any", { source }); } catch (e) { /* gone */ } }
}

/**
 * v0.0.414 (book, Chapter 6, Shake Off; Chapter 8, Lingering): the @ShakeOff chip: the targeted creature (none targeted: the Action's user) makes a
 * Save with the better of its Lingering's two Attributes against its DC (13 unless it writes one), one Save for each Lingering it has. Tier 3: it
 * ends. Tier 2: it ends after half its damage at the end of the current turn, whoever's it is (v0.0.427; conditions.mjs bleedAtTurnEnd reads the flag shakeHalf). Tier 1: no effect.
 * v0.1.5: or against another Effect that says Shake Off ends it (condrules.mjs shakenOf): its own Attribute, DC and Tier 2.
 */
async function handleShakeOff(cfg, ctx) {
  const origin = originActor(ctx);
  const { shakenOf, shakeOffCardParts } = await import("./condrules.mjs");
  // v0.0.462 (Lucas, checklist v0.0.459: "When I use shake off, it doesnt roll against the target, it says I dont have Lingering"): the lookup took
  // the selected token (Kaela) before the targeted one (Durgan). The candidates now come in order: the card's targets, your targets, the selected
  // tokens, yourself; the first group with a Lingering is the one (none has one: the first group, to say so)
  const lingering = a => [...(a?.effects ?? [])].some(e => !e.disabled && shakenOf(e));
  const toActors = async list => { const out = []; for (const t of list) { try { const d = t.actor ? t : await fromUuid(t.uuid ?? t.document?.uuid); const a = d?.documentName === "Actor" ? d : d?.actor; if (a && !out.includes(a)) out.push(a); } catch (e) { /* gone */ } } return out; };
  const groups = [await toActors(ctx.targets ?? []), await toActors([...(game.user?.targets ?? [])].map(t => t.actor).filter(Boolean)), await toActors((canvas?.tokens?.controlled ?? []).map(t => t.actor).filter(Boolean)), origin ? [origin] : []].filter(g => g.length);
  let actors = groups.find(g => g.some(lingering))?.filter(lingering) ?? groups[0] ?? [];
  if (!actors.length) { wentTo(ctx, []); return ui.notifications.warn("Target a creature with a Lingering (or none, for yourself)."); }
  for (const actor of actors) {
    let list = [...(actor.effects ?? [])].filter(e => !e.disabled).map(e => [e, shakenOf(e)]).filter(([, b]) => b);
    if (!list.length) { ui.notifications.info(`${actor.name} has nothing Shake Off can end.`); continue; }
    // v0.0.521 (the cleanup audit, B2-066; book, Chapter 8, Several Lingerings): one Shake Off ends one Lingering, chosen by the creature that uses
    // it (the pick bar), with that Lingering's Attributes and DC
    if (list.length > 1) {
      const { pickBar } = await import("./pickbar.mjs");
      const id = await pickBar({ icon: "fa-hand", text: `<b>Shake Off</b>: <b>${esc(actor.name)}</b> has ${list.length} ${list.every(([, b]) => b.lingering) ? "Lingerings" : "effects Shake Off can end"}. Which one?`, options: list.map(([e, b]) => ({ id: e.id, label: b.label })), cancel: "Cancel" }).catch(() => "");
      list = list.filter(([e]) => e.id === id);
      if (!list.length) continue;
    }
    for (const [e, b] of list) {
      const keys = (b.attrs?.length ? b.attrs : ["body", "instinct"]).filter(k => k in TWOD12.attributes);
      const key = keys.reduce((best, k) => ((actor.system.attributes?.[k] ?? 0) > (actor.system.attributes?.[best] ?? -99) ? k : best), keys[0] ?? "body");
      const dc = Number(b.dc) || 13, label = `Shake Off: ${TWOD12.attributes[key]} Save`;
      const onCard = ctx.message?.getFlag?.("twod12", "cc")?.kind === "noroll" && !!ctx.message.canUserModify?.(game.user, "update");
      const data = await askRoll(actor, {
        title: `${label}: ${actor.name}`,
        heading: label, noRollMode: onCard,   // v0.0.654: its result goes on the Shake Off card: no roll mode
        attrKey: key,
        traits: chipTraits("ShakeOff", cfg, key),   // v0.0.771 (P1, C3): Shake Off's Save names Shake Off
        tiers: b.lingering ? { t1: "No effect (Lingering continues).", t2: "Half damage at end of turn, then ends.", t3: "Lingering ends immediately." } : { t1: "No effect.", t2: shakeOffResult(2, b) === "ends" ? "It ends." : "No effect.", t3: "It ends." },
        defaults: {
          dc,
          doomed: unconsciousDoom(actor, key, "Save"),
          doomedWhy: `${doomStatus(actor) || "Unconscious"}: all your Rolls are Doomed`,
          doomedLabel: `${doomStatus(actor) || "Unconscious"} (Doomed)`
        }
      });
      if (!data) continue;
      wentTo(ctx, actor);
      const fxm = resolveModifiers(actor, data.fx), manB = Number(data.boons) || 0, manN = Number(data.banes) || 0, dcUsed = Number(data.dc) || dc;
      const chk = await performCheck({ mod: actor.system.attributes?.[key] ?? 0, boons: fxm.boons + manB, banes: fxm.banes + manN, dc: dcUsed, adj: Number(data.mod) || 0, adjLabel: adjLabelOf(data), favored: data.favored === "on", doomed: data.doomed === "on", sources: fxm.sources, manualBoons: manB, manualBanes: manN });
      expireOnUse(actor, chipTraits("ShakeOff", cfg, key), new Set(), { rolled: true, rollOnly: true, tier: Number(chk.tier) || null, crit: !!chk.crit }).catch(() => {});   // v0.0.458: a Bane "on its next roll" is spent by a Save or a Check too
      const what = shakeOffResult(chk.tier, b);
      // v0.0.426 (the audit: Shake Off on another player's creature failed for lack of permission): the GM ends or flags it when you don't own it
      if (what !== "none") {
        if (e.isOwner) await (what === "ends" ? e.delete() : e.setFlag("twod12", "shakeHalf", true));
        else if (game.users?.activeGM) game.socket.emit("system.twod12", { type: "shakeOff", effectUuid: e.uuid, what });
        else ui.notifications.warn("A GM must be connected to end an effect on another player's creature.");
      }
      // v0.0.465 (Lucas, checklist v0.0.464, shake-off-other: "the save on the chat is using a very old style"): one card in the system's look: the Save
      // and its result as the lead, what happens to the Lingering under it (was the old roll card, then a line)
      const parts = shakeOffCardParts({ name: actor.name, attr: TWOD12.attributes[key], total: chk.total, dc: dcUsed, tier: chk.tier, lingering: b.label, what });
      // v0.0.654 (Lucas on v0.0.653: "delete the 'shake off X: body save lingering etc' chat message, make the result inside the Shake Off
      // message"): the Save's result is written on the card its button sits on (a card with no roll: its model's results); a card that can't take
      // it (none, or not yours to change) gets the old card as before
      const rollAnim = buildRollAnim(chk, { title: "Shake Off", modLabel: TWOD12.attributes[key] ?? "Modifier", dc: dcUsed, actorUuid: actor?.uuid ?? "" });
      if (await writeOnCard(ctx.message, { tier: chk.tier, ...parts, lead: parts.lead.replace(/: <b>Tier \d<\/b>$/, "") }, chk.rolls)) {
        if (rollAnim) emitRollAnim(rollAnim, { blind: data.rollMode === "blindroll" });
      } else {
        await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), rolls: chk.rolls, ...rollModeData(data.rollMode), ...(rollAnim ? { flags: { twod12: { rollAnim } } } : {}), content: sysCard({ title: "Shake Off", ...parts, cls: "shakeoff" }) });
      }
    }
  }
}
/** v0.0.654: a roll's result written on the no-roll Action card it came from (its model's results, its rolls added). False when it can't be. */
async function writeOnCard(msg, row, rolls = []) {
  const old = msg?.getFlag?.("twod12", "cc");
  if (!old || old.kind !== "noroll" || !msg.canUserModify?.(game.user, "update")) return false;
  const m = foundry.utils.deepClone(old); m.results = [...(m.results ?? []), row];
  try {
    const roll = [...(msg.rolls ?? []), ...rolls].map(r => (typeof r === "string" ? r : JSON.stringify(r)));
    await msg.update({ content: CC.replaceCard(msg.content, old, m), "flags.twod12.cc": m, rolls: roll });
    if (rolls.length) await diceLanded(msg.id);
    return true;
  } catch (e) { console.warn("twod12 | Shake Off on its card", e); return false; }
}
/** Pure (v0.0.414): Shake Off's Tiers: 3 ends the Lingering, 2 ends it after half this turn's damage, 1 nothing. v0.1.5: b (condrules.mjs shakenOf): an
 *  Effect that is no Lingering has nothing to halve: its Tier 2 ends it, or does nothing. */
export const shakeOffResult = (tier, b = null) => (tier >= 3 ? "ends" : tier !== 2 ? "none" : !b || b.lingering ? "half" : b.onTier2 === "nothing" ? "none" : "ends");

/** v0.0.246: a book link. A Journal page named like the heading opens it (the Journal import comes later); until then, a note. */
export async function openBook(cfg) {
  const ref = String(cfg.ref ?? "").trim();
  if (!ref) return;
  for (const j of game.journal ?? []) {
    const page = j.pages?.find?.(p => String(p.name ?? "").toLowerCase() === ref.toLowerCase());
    if (page) return j.sheet.render(true, { pageId: page.id });
  }
  // v0.0.335: the system's window, not a Foundry dialog (the standing rule)
  const { pickConfirm } = await import("./pickwindow.mjs");
  await pickConfirm({ title: ref, confirm: "Close", cancel: false,
    text: `<b>${esc(ref)}</b> is a rule of the book${cfg.doc ? ` (${esc(cfg.doc)})` : ""}: read it there.`, note: `When the book is imported into Foundry as a Journal, this link opens its page.` });
}

/**
 * v0.0.352 (Lucas, playtest 4, Step 6: "clicking the left side (the symbol) uses it, clicking the right side (the name) opens the sheet of the
 * feature"): a chip's name opens what it names: a condition or an Effect its item, a movement or a rule its book rule (v0.0.453: an @Use chip's name
 * uses it, as its symbol does: Lucas, playtest 6, Charge's Weapon Attack opened the item sheet). Returns
 * true when something was opened (otherwise the click uses the chip, as before).
 */
const MOVE_REF = { pushed: "Pushed", pulled: "Pulled", slid: "Slid", reposition: "Reposition", advance: "Advance", walk: "Advance", evade: "Evade", charge: "Charge", crawl: "Crawl", shift: "Shift", climb: "Climb", jump: "Jump" };
const RULE_REF = { Swap: "Swapping Places", Guard: "Guard", Heal: "Heal", Rally: "Rally Points", Check: "Checks", Save: "Saves", Template: "Areas", Damage: "Damage", Boon: "Boons and Banes", Cleave: "Cleave", Reload: "Reload", Release: "Hands", Regrip: "Hands", EndEffect: "Effects" };
export async function openChip(kind, cfg, ctx = {}) {
  try {
    if (kind === "Condition" && cfg.cond) { const it = await conditionItem(cfg.cond); if (it?.sheet) { it.sheet.render(true); return true; } }
    if (kind === "Effect" && cfg.uuid) { const d = await fromUuid(cfg.uuid); if (d?.sheet) { d.sheet.render(true); return true; } }
    // v0.0.453 (Lucas, playtest 6: "Clicking on weapon attack from Charge is opening the weapon attack item-sheet"): a Use chip's name uses it too
    const ref = kind === "Move" ? MOVE_REF[cfg.kind] : RULE_REF[kind];
    if (ref) { await openBook({ ref }); return true; }
  } catch (e) { console.warn("twod12 | chip name", e); }
  return false;
}

/** v0.0.358: a chip's number options written as formulas (cfg.exprs), worked out for the creature that uses it. Pure but for evalExpr. */
export function resolveExprs(cfg, actor) {
  if (!cfg?.exprs) return cfg;
  const out = { ...cfg };
  for (const [k, e] of Object.entries(cfg.exprs)) { let v = 0; try { v = Math.max(0, Math.trunc(Number(evalExpr(e, actor)) || 0)); } catch (err) { v = 0; } out[k] = k === "value" || k === "count" ? Math.max(1, v) : v; if (k === "rounds") { out.dur = "rounds"; out.rounds = Math.max(1, v); } }
  return out;
}
export async function handleInline(kind, cfg0, ctx = {}) {
  const cfg = cfg0?.exprs ? resolveExprs(cfg0, originActor(ctx)) : cfg0;
  if (kind === "Book") return openBook(cfg);
  if (kind === "Heal") return handleHeal(cfg, ctx);
  if (kind === "Pause") return;   // a marker between the steps of a chain (actions.mjs applyAfter runs one step at a time)
  if (kind === "Swap") return handleSwap(cfg, ctx);
  if (kind === "EndEffect") return handleEndEffect(cfg, ctx);
  if (kind === "ShakeOff") return handleShakeOff(cfg, ctx);
  if (kind === "Mark") return handleMark(cfg, ctx);
  if (kind === "Extend") return (await import("./extend.mjs")).handleExtend(cfg, ctx);   // v0.0.867 (E8)
  if (kind === "Place") return (await import("./objects.mjs")).handlePlace(cfg, ctx);   // pack TALENTS-PT
  if (kind === "Bounce") return (await import("./bounce.mjs")).handleBounce(cfg, ctx);   // pack TALENTS-PT
  if (kind === "Guard") return handleGuard(cfg, ctx);
  if (kind === "Effect") return handleEffect(cfg, ctx);
  if (kind === "Move") return handleMove(cfg, ctx);
  if (kind === "Rally") return handleRally(cfg, ctx);
  if (kind === "Condition") return handleCondition(cfg, ctx);
  if (kind === "Use") return handleUse(cfg, ctx);
  if (kind === "Cleave") return handleCleave(cfg, ctx);
  if (kind === "Reload") return handleReloadWeapon(ctx);
  if (kind === "Release") return handleRelease(ctx);
  if (kind === "Regrip") return handleRegrip(ctx);
  if (kind === "Check" && cfg.eases) return (await import("./helpally.mjs")).handleEase(cfg, ctx);   // v0.1.0
  if (kind === "Check" || kind === "Save") return doCheck(kind, cfg, ctx);
  if (kind === "Damage") return doDamage(cfg, ctx);
  if (kind === "SaveCard") return postSaveCard(cfg, ctx);
  if (kind === "Template") return startTemplate(cfg, ctx);
  if (kind === "Boon") return boonFlow(cfg, ctx);
}

/**
 * v0.0.418 (playtest 5, G4): the @Mark[kind] chip ("@Mark[judge]{Apply Effect}"): the card's creature marks the selected or targeted token, as its
 * Action does when used with a target (mark.mjs; the kind "judge": Judged). Judge's card shows it when the Action was used with no target.
 */
async function handleMark(cfg, ctx = {}) {
  const f = ctx.message?.getFlag?.("twod12", "action");
  let user = null; try { const d = f?.actorUuid ? await fromUuid(f.actorUuid) : null; user = d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { user = null; }
  user ??= ctx.actor ?? null;
  if (!user) return ui.notifications.warn("This button works from the card of the Action that marks.");
  if (!user.isOwner) return ui.notifications.warn(`Only ${user.name}'s player (or the GM) can mark with it.`);   // v0.0.421 (the audit)
  const mine = new Set(user.getActiveTokens?.().map(t => t.id) ?? []);
  // v0.0.532 (playtest 11, the marks): the creature targeted, else the card's target (the mark placed again by hand), else a selected one
  let cardTok = null; try { const u = f?.targets?.[0]?.uuid; const d = u ? await fromUuid(u) : null; cardTok = d?.object ?? null; } catch (e) { cardTok = null; }
  const tok = [...(game.user?.targets ?? [])].find(t => t.actor && !mine.has(t.id)) ?? (cardTok && !mine.has(cardTok.id) ? cardTok : null) ?? (canvas.tokens?.controlled ?? []).find(t => t.actor && !mine.has(t.id));
  if (!tok) return ui.notifications.warn("Target the creature first.");
  const selfTok = user.getActiveTokens?.()[0] ?? null;
  if (selfTok) {
    const { coverBetween } = await import("./cover.mjs");
    if (coverBetween(selfTok, tok)?.noLoE) return ui.notifications.warn(`No Line of Effect to ${tok.name}: all four corners are blocked.`);
  }
  const { setQuarry, markWords, markedWord } = await import("./mark.mjs");
  await setQuarry(user, tok, cfg.kind ?? "");
  wentTo(ctx, tok);
  // v0.0.867 (Lucas, 2026-12-19): the mark is a word beside the creature on the Action's card (actions.mjs appliedOnCard), not a line after it
  const what = markWords(cfg.kind ?? "");
  if (ctx.message) await (await import("./actions.mjs")).appliedOnCard(ctx.message, tok.name, markedWord(cfg.kind ?? ""), `<b>${esc(tok.name)}</b> ${what} <b>${esc(user.name)}</b>.`);
}

/**
 * Cleave N: you deal your Attribute as damage (the type and subtype of the weapon) to up to N creatures adjacent to the original target.
 * Target them, click the button, and a damage card for them is posted: apply it from there.
 */
async function handleCleave(cfg, ctx = {}) {
  const f = ctx.message?.getFlag?.("twod12", "action");
  if (!f) return ui.notifications.warn("Cleave works from the card of the Action that rolled it.");
  const origins = (f.targets ?? []).map(t => { try { return fromUuidSync(t.uuid)?.object; } catch (e) { return null; } }).filter(Boolean);
  const originIds = new Set((f.targets ?? []).map(t => t.uuid));
  let picked = [...game.user.targets].filter(t => !originIds.has(t.document.uuid));
  if (!picked.length) return ui.notifications.warn(`Target up to ${cfg.n} creature${cfg.n === 1 ? "" : "s"} next to the original target.`);
  const ok = [], skipped = [];
  for (const t of picked) {
    if (origins.length && !origins.some(o => squaresBetween(o, t) <= 1)) skipped.push(t.name); else ok.push(t);
  }
  if (skipped.length) ui.notifications.warn(`Not adjacent to the original target: ${skipped.join(", ")}.`);
  if (ok.length > cfg.n) ui.notifications.warn(`Cleave ${cfg.n}: only the first ${cfg.n} of the ${ok.length} targets are used.`);
  const chosen = ok.slice(0, cfg.n);
  if (!chosen.length) return;
  const actor = f.actorUuid ? await fromUuid(f.actorUuid) : null;
  const itemName = actor?.items?.get(f.itemId)?.name ?? "Cleave";
  const attr = Number(f.attrVal) || 0;
  await postDamageCard({
    actor, title: itemName, subtitle: `Cleave ${cfg.n}`, color: f.color,
    comps: [{ kind: "D", pool: "B", sub: f.weaponSub ?? "", formula: String(attr), total: attr, dice: [] }],
    targets: chosen.map(t => ({ uuid: t.document.uuid, name: t.name })), originUuid: f.actorUuid, defaultNl: !!f.nl, safe: !!f.safe
  });
}

/** Release: the creature lets go of a weapon it holds: a two-handed weapon is then held with one hand, or the weapon is dropped (no longer held). */
async function handleRelease(ctx = {}) {
  const f = ctx.message?.getFlag?.("twod12", "action");
  let actor = null;
  try { actor = f?.actorUuid ? await fromUuid(f.actorUuid) : null; } catch (e) { /* not loaded */ }
  actor ??= canvas.tokens?.controlled[0]?.actor ?? game.user.character ?? null;
  if (!actor?.isOwner) return ui.notifications.warn("Select your token first.");
  const buttons = releaseOptions(actor);   // the same choices as the free-hand prompt (hands.mjs)
  if (!buttons.length) return ui.notifications.info(`${actor.name} holds no weapon. (Dropping another object needs no roll.)`);
  const { pickButtons } = await import("./hands.mjs");   // v0.0.415 (pack CL): the pick window (was a DialogV2)
  // v0.0.748: one thing to let go of: it is let go at once (no window)
  const pick = buttons.length === 1 ? buttons[0].action : await pickButtons({ title: `Release: ${actor.name}`, text: "What do you let go of?", buttons });
  if (!pick) return;
  const [kind, id] = String(pick).split(":"), w = actor.items.get(id);
  if (!w) return;
  if (kind === "one") await w.update({ "system.hands": 1 }); else await w.update({ "system.wielded": false, "system.dropped": true });   // on the ground (v0.0.139)
  ui.notifications.info(kind === "one" ? `${actor.name} holds ${w.name} with one hand.` : `${actor.name} drops ${w.name}.`);
}

/** v0.0.211: Regrip from its card (the Action already paid its AP): the choices for the creature that used it. */
async function handleRegrip(ctx = {}) {
  const f = ctx.message?.getFlag?.("twod12", "action");
  let actor = null;
  try { actor = f?.actorUuid ? await fromUuid(f.actorUuid) : null; } catch (e) { /* not loaded */ }
  actor ??= canvas.tokens?.controlled[0]?.actor ?? game.user.character ?? null;
  if (!actor?.isOwner) return ui.notifications.warn("Select your token first.");
  const o = actor.getFlag?.("twod12", "itemOrder") ?? [], k = id => { const n = o.indexOf(id); return n < 0 ? 9999 : n; };
  await regripPrompt(actor, [...actor.itemTypes.weapon].sort((x, y) => k(x.id) - k(y.id)));
}

/** v0.0.748 (Lucas on v0.0.747: "Release should prompt the release automatically, not needing a click on the chat button"; "Regrip isnt
 *  automated"): the Basic Action Release or Regrip, used (its AP paid, its card posted), asks what it does at once. */
export async function runHandAction(key, ctx = {}) {
  if (key === "release") return handleRelease(ctx);
  if (key === "regrip") return handleRegrip(ctx);
}

/** The weapon (with the Reload property) of the creature that used the Action is loaded again. */
async function handleReloadWeapon(ctx = {}) {
  const f = ctx.message?.getFlag?.("twod12", "action");
  let actor = null;
  try { actor = f?.actorUuid ? await fromUuid(f.actorUuid) : null; } catch (e) { /* not loaded */ }
  actor ??= canvas.tokens?.controlled[0]?.actor ?? game.user.character ?? null;
  if (!actor?.isOwner) return ui.notifications.warn("Select your token first.");
  // v0.0.221 (Lucas; book: Reload, Distance Reach): your own unloaded weapon, or an ally's within your Reach. Several: you choose one.
  const emptyOf = a => (a?.itemTypes?.weapon ?? []).filter(w => w.system.wielded && w.system.traits.has("reload") && w.system.unloaded);
  const opts = emptyOf(actor).map(w => ({ w, who: actor, label: `Your ${w.name}` }));
  const me = actor.token?.object ?? actor.getActiveTokens?.()[0] ?? null;
  if (me) {
    const reach = Math.max(1, Number(actor.system?.reach) || 1);
    const { tokenDistance } = await import("./light.mjs");
    for (const t of canvas.tokens?.placeables ?? []) {
      if (t.id === me.id || !t.actor || t.document.hidden || (t.document.disposition ?? 0) !== (me.document.disposition ?? 0) || tokenDistance(me, t) > reach) continue;
      for (const w of emptyOf(t.actor)) opts.push({ w, who: t.actor, sub: `${t.name}'s, within Reach` });
    }
  }
  if (!opts.length) return ui.notifications.info(`No unloaded weapon in hand: neither ${actor.name}'s nor an ally's within Reach.`);
  let pick = opts[0];
  if (opts.length > 1) {
    const { pickOne } = await import("./pickwindow.mjs");   // v0.0.415 (pack CL): was a DialogV2
    const k = await pickOne({ title: `Reload: ${actor.name}`, text: "Which weapon do you reload?", options: opts.map((o, n) => ({ k: String(n), l: o.w.name, sub: o.sub })) });
    if (k == null) return;
    pick = opts[Number(k)];
  }
  if (pick.w.isOwner) await pick.w.update({ "system.unloaded": false });
  else game.socket.emit("system.twod12", { type: "reloadWeapon", uuid: pick.w.uuid });   // the GM reloads an ally's weapon you don't own
  // v0.0.732 (Lucas: "Keep 'Skips' only"): no narration line
}

/** The condition goes on the targets of the card (or the targeted / selected tokens), with the duration written on the button. */
/** v0.0.418 (playtest 5, G1-G3): apply a condition chip ("@Condition[prone]", "@Condition[dazed|value:1]") to the context's targets, as its
 *  button would (the origin: ctx.actor). Used when a Tier lands (ccdamage.mjs applyRow, resolveSaveTier). */
/** v0.0.418 (playtest 5, G1): a condition or effect chip dropped on a token: it applies to that token, as its button would (the card's creature the
 *  origin). */
export async function dropChip(kind, cfg, tokenDoc, message = null) {
  const targets = [{ uuid: tokenDoc.uuid, name: tokenDoc.name }];
  // v0.0.421 (the audit): through handleInline, which works out the formula options (value:pow, rounds:stage...)
  if (kind === "Condition") return handleInline("Condition", { ...cfg, crit: false, to: "" }, { targets, message });
  if (kind === "Effect") return handleInline("Effect", { ...cfg, who: "targets" }, { targets, message });
  if (kind === "Boon") return handleInline("Boon", { ...cfg, self: false }, { targets, message });   // v0.1.55
}
/** Pure (v0.0.421, the audit): the conditions a Tier's text gives by itself: its @Condition chips, but not one written after a movement ("Slid 1,
 *  then Grabbed": it waits for that movement, a button to click after it, or the movement would meet the condition's Immobilized). */
export const tierConditionChips = text => { const s = String(text ?? ""), mi = s.search(/@Move\[/); return (mi < 0 ? s : s.slice(0, mi)).match(/@(?:Condition|Boon)\[[^\]]*\]/g) ?? []; };
/** Pure (v0.0.683, Feint's Boon an Effect item): the Effects written in a Tier's text (@Effect[...]), before any movement, which apply by themselves
 *  when that Tier lands with no damage, as its conditions do (a damaging Tier's run from its damage card). */
export const tierEffectChips = text => { const s = String(text ?? ""), mi = s.search(/@Move\[/); return (mi < 0 ? s : s.slice(0, mi)).match(/@Effect\[[^\]]*\]/g) ?? []; };
/**
 * v0.0.900 (Lucas, n887: "it didnt give Thaugrim anything"; n885: "Steadiness didnt apply automatically"): what a Save's Tier gives by itself: its
 * Effects (the Version's, cfg.fx, and those of the Tier's parts), then the Conditions, Boons and Effects written in its text. One place for
 * one creature's Save, everyone's and the Resolve button, so none of them leaves a kind out. Their origin is the Action's user.
 * Returns the names it gave: { effects, chips }.
 */
export async function giveSaveTier(cfg, tier, actor, msg = null) {
  // v0.0.950 (Lucas, n883: "It didnt show her picture (to identify the hex) and extend didnt work"): what a Save gives keeps its cause, as an attack's does
  const cause = { actionName: cfg.source ?? "", tier, ap: cfg.ap ?? null, traits: [...(cfg.actionTraits ?? [])], ...(cfg.answers ? { answers: cfg.answers } : {}) };   // v0.1.55: answers, whose Action this Reaction answered (answeredActionOver)
  const text = cfg.tiers[`t${tier}`], uuids = [...new Set([...parseParts(text).uuids, ...(cfg.fx ?? [])])], effects = [], given = [];
  if (uuids.length) {
    if (await giveFx(uuids, [actor.uuid], { ...originInfo(cfg.actorUuid ?? ""), ...echoRounds(cfg.echo), ...safeOnly(cfg.safe), cause }, null, { msg })) for (const u of uuids) effects.push((await fromUuid(u?.uuid ?? u))?.name ?? "?");
  }
  const chips = chipsNow(saveTierChips(text), cfg.answered), user = chips.length && cfg.actorUuid ? await Promise.resolve(fromUuid(cfg.actorUuid)).catch(() => null) : null;
  for (const chip of chips) {
    try { await applyConditionChip(chip, { targets: [{ uuid: actor.uuid, name: actor.name }], actor: user, cause, echo: cfg.echo ?? 0, safe: !!cfg.safe, held: msg }); if (conditionsAuto()) given.push(await givenName(chip)); } catch (e) { console.warn("twod12 | a Tier's condition or Effect", e); }
  }
  return { effects, chips: given };
}
/** Pure (v0.0.900): a Save Tier's chips that apply by themselves: its Conditions and Boons, then its Effects, one written after a movement too (Mirror
 *  Flicker's Banes): a Save Tier's movement is made by its button, so nothing else would give it. */
export const saveTierChips = text => [...tierConditionChips(text), ...(String(text ?? "").match(/@Effect\[[^\]]*\]/g) ?? [])];
/** The name of what a chip gave: its label, else the Condition's word or the Effect item's name with its value (as byhand.mjs holdChip writes it). */
async function givenName(chip) {
  const label = chip.match(/\{([^}]*)\}/)?.[1], [, kind, inner] = chip.match(/^@(\w+)\[([^\]]*)/);
  if (label || kind !== "Effect") return label || inner.split("|")[0];
  const cfg = parseInline("Effect", inner);
  let name = ""; try { name = (await fromUuid(cfg.uuid))?.name ?? ""; } catch (e) { /* not loaded */ }
  return `${name || "an Effect"}${cfg.value ? ` ${cfg.value}` : ""}`;
}
/** Pure (v0.0.440, Lucas, checklist: Seizing Cut "didn't slide automatically"): a Tier's movement (Pushed, Pulled, Slid, Repositioned, Evade) and
 *  the conditions, boons and Effects written after it ("Slid 1, then Grabbed"), which run by themselves, in that order, when the Tier lands. null: none. */
export const tierMoveThen = text => {
  const s = String(text ?? ""), m = s.match(/@Move\[((?:pushed|pulled|slid|reposition)\b[^\]]*|evade\b[^\]]*\b(?:nofarther|auto):[^\]]*)\]/);
  if (!m) return null;
  return { move: m[1], conds: s.slice(m.index + m[0].length).match(/@(?:Condition|Boon|Effect)\[[^\]]*\]/g) ?? [] };
};
/**
 * Pure (the audit, C1-010; book, Chapter 3, Forced Movement: "only the highest value applies"): the movements one Action gives one creature (texts:
 * its Tier's, its Critical's...), the same kind once, at the highest value, with what each writes after its movement. valueOf(cfg): a chip's squares.
 * Returns { texts (what runs, in order), values (Map kind -> the value) }.
 */
export function highestMoves(texts, valueOf = cfg => Number(cfg.distance) || 1) {
  const out = [], values = new Map();
  for (const text of (texts ?? []).filter(Boolean)) {
    const mt = tierMoveThen(text), cfg = mt ? parseInline("Move", mt.move) : null;
    if (!cfg) continue;
    const n = Number(valueOf(cfg)) || 0, had = out.find(x => x.kind === cfg.kind);
    if (!had) { out.push({ kind: cfg.kind, text: String(text) }); values.set(cfg.kind, n); continue; }
    if (n > values.get(cfg.kind)) { had.text = atDistance(had.text, cfg.kind, n); values.set(cfg.kind, n); }
    had.text += mt.conds.map(c => ` ${c}`).join("");
  }
  return { texts: out.map(x => x.text), values };
}
/** Pure: a text's movement of this kind, at n squares. */
export const atDistance = (text, kind, n) => String(text).replace(new RegExp(`(@Move\\[${kind}\\b[^\\]]*?\\bdistance:)[^|\\]]*`), `$1${n}`);
/** Pure: a text without its movements of these kinds (a Bloodied line whose Push the Tier already gave). */
export const withoutMoves = (text, kinds) => [...kinds].reduce((t, k) => t.replace(new RegExp(`@Move\\[${k}\\b[^\\]]*\\](?:\\{[^}]*\\})?`, "g"), ""), String(text ?? ""));
/** v0.0.440: runs a Tier's movement on its creatures, one at a time, then the conditions/boons written after it. ctx: { targets, actor, message, attrVal }. */
export async function runTierMove(text, ctx = {}) {
  const mt = tierMoveThen(text);
  if (!mt || !(ctx.targets ?? []).length) return false;
  try { await handleInline("Move", parseInline("Move", mt.move), ctx); } catch (e) { console.warn("twod12 | a Tier's movement", e); }
  for (const chip of mt.conds) { try { await applyConditionChip(chip, ctx); } catch (e) { console.warn("twod12 | a condition after the movement", chip, e); } }
  return true;
}
export async function applyConditionChip(chip, ctx = {}) {
  if (ctx.zone === undefined ? !conditionsAuto() : !ctx.zone) {   // v0.1.52 (zone: an area's own: true when it is given with the square, by "Auras and Zones")
    const h = String(chip).match(/^@(Condition|Effect|Boon)\[([^\]]*)\]/);
    if (h) { const cfg = parseInline(h[1], h[2]); return holdChip(h[1], h[2], { ...ctx, message: ctx.held ?? ctx.message ?? null }, cfg); }
  }
  const b = String(chip).match(/^@Boon\[([^\]]*)\]/);
  if (b) return handleInline("Boon", parseInline("Boon", b[1]), ctx);
  const ef = String(chip).match(/^@Effect\[([^\]]*)\]/);   // v0.0.683: a no-damage Tier's Effect
  if (ef) return handleInline("Effect", parseInline("Effect", ef[1]), ctx);
  const m = String(chip).match(/^@Condition\[([^\]]*)\]/);
  if (!m) return;
  return handleInline("Condition", parseInline("Condition", m[1]), ctx);   // v0.0.421: with its formula options worked out
}

async function handleCondition(cfg, ctx = {}) {
  const msg = ctx.message;
  const f = msg?.getFlag?.("twod12", "action") ?? msg?.getFlag?.("twod12", "dmgCard");
  let actors = [];
  const toActor = async uuid => { const d = await fromUuid(uuid); return d?.documentName === "Actor" ? d : d?.actor; };
  if (cfg.to === "trigger" && f?.triggerUuid) {   // v0.0.409 (Shield of Faith): the Reaction's triggering creature
    actors = [await toActor(f.triggerUuid)];
    // v0.0.410 (book, A Reaction's Target): doing something to the triggering creature needs Line of Effect to it; without it that part doesn't happen
    try {
      const td = await fromUuid(f.triggerUuid), tt = td?.object ?? td?.getActiveTokens?.()[0], me = (ctx.actor ?? (f.actorUuid ? await fromUuid(f.actorUuid) : null))?.getActiveTokens?.()[0];
      const { coverBetween } = await import("./cover.mjs");
      if (tt && me && coverBetween(me, tt)?.noLoE) {
        const { postFollow } = await import("./followup.mjs");
        await postFollow(ctx.message, "fa-eye-slash", `No Line of Effect to <b>${esc(tt.name)}</b>: it isn't ${esc(cfg.cond)}.`);
        return;
      }
    } catch (e) { /* no map: apply */ }
  }
  else if (ctx.targets?.length) actors = await Promise.all(ctx.targets.filter(t => !cfg.crit || t.crit).map(t => toActor(t.uuid)));   // v0.0.249: the chain's targets (crit:yes: the Criticals only)
  else actors = chipTokens(ctx, cfg).map(t => t.actor);   // v0.0.252 (Lucas): a hand click goes to the selected tokens, else the targeted, else the card's (the card's Self no longer wins); v0.0.849: to:targets, the targeted only
  actors = actors.filter(Boolean);
  if (!actors.length && !cfg.crit) wentTo(ctx, []);
  if (!actors.length && cfg.to === "targets" && !ctx.targets?.length) return ui.notifications.warn(TO_TARGETS_WARN);
  if (!actors.length) return cfg.crit && ctx.targets?.length ? ui.notifications.info("No Critical: nothing to apply.") : ui.notifications.warn("Target or select a token first.");
  let src = ctx.actor ?? (f?.actorUuid ? await fromUuid(f.actorUuid) : ((cfg.to === "targets" ? chipOrigin(ctx) : null) ?? game.combat?.combatant?.actor ?? null));   // v0.0.849: to:targets, the selected token or the speaker
  // v0.0.316 (Lucas): a condition that needs an origin (Daunted, Provoked, Grabbed) takes the Action's user only when its Effect says so and an
  // Action is behind the chip; otherwise it always asks (click a token)
  const condIt = await conditionItem(cfg.cond);
  if (condIt && needsOrigin(condIt.system)) {
    const user = ctx.actor ?? (f?.actorUuid ? await fromUuid(f.actorUuid) : null) ?? (cfg.to === "targets" ? chipOrigin(ctx) : null);   // v0.0.849
    if (user) src = user;   // v0.0.324 (Lucas: "isn't this the default?"): with an Action behind the chip, its user is the origin (the old switch is gone)
    else {
      const { askOrigin } = await import("./conditions.mjs");
      const u = await askOrigin(condIt, actors);
      if (!u) return;
      src = await fromUuid(u);
    }
  }
  if (cfg.add) { const up = await raiseCondition(cfg, actors, src, chipCause(ctx, src)); if (up.length) wentTo(ctx, up); return; }
  const dur = chipDuration(cfg);
  const extra = { ...(cfg.bleed ? { bleed: cfg.bleed } : {}), ...(cfg.threaten ? { endWhenUnthreatened: true } : {}), ...(cfg.x ? { x: cfg.x } : {}) };
  const found = await applyCondition(cfg.cond, actors, dur, { ...originInfo(src?.uuid ?? ""), ...echoRounds(chipEcho(ctx)), ...safeOnly(chipSafe(ctx)), ...(Number.isFinite(ctx.attrVal) ? { mod: ctx.attrVal } : Number.isFinite(f?.attrVal ?? f?.originMod) ? { mod: f.attrVal ?? f.originMod } : {}), cause: chipCause(ctx, src) }, cfg.value ?? null, extra);
  wentTo(ctx, actors);
  ui.notifications.info(`${cfg.cond.charAt(0).toUpperCase() + cfg.cond.slice(1)}${cfg.value ? ` ${cfg.value}` : ""} applied to ${actors.map(a => a.name).join(", ")}${found ? "" : " (as a status: there is no Effect item with that name)"}.`);
}

/** Pure (v0.0.685): a condition's value raised by add, at most max (0: no cap); 0 when the creature doesn't have it (cur 0), cur when it can't rise. */
export const raisedValue = (cur, add, max = 0) => { const c = Math.max(0, Math.trunc(Number(cur)) || 0); if (!c) return 0; const n = c + Math.max(0, Number(add) || 0); return max > 0 ? Math.max(c, Math.min(max, n)) : n; };
/** v0.0.685: @Condition[provoked|add:1|max:3]: the condition each creature has from src (or from anyone, for one that needs no origin) gets a higher
 *  value, its duration kept (applied again, v0.0.779: each instance keeps its own duration, the highest applies (effects.mjs covers); a Fading one's value is its time). */
async function raiseCondition(cfg, actors, src, cause = {}) {
  const done = [], up = [];
  for (const a of actors) {
    const mine = [...(a?.effects ?? [])].filter(e => !e.disabled && e.statuses?.has?.(cfg.cond) && (!e.origin || !src?.uuid || String(e.origin) === String(src.uuid)));
    const e = mine.sort((x, y) => (Number(y.getFlag?.("twod12", "value")) || 0) - (Number(x.getFlag?.("twod12", "value")) || 0))[0];
    const cur = Number(e?.getFlag?.("twod12", "value")) || 0, next = raisedValue(cur, cfg.add, cfg.max ?? 0);
    if (!next || next === cur) continue;
    const d0 = e.getFlag?.("twod12", "duration") ?? {}, rem = Number(e.getFlag?.("twod12", "remaining")) || Number(d0.rounds) || 1;
    const dur = d0.until === "fading" ? { until: "fading", rounds: next } : d0.until === "rounds" ? { until: "rounds", rounds: rem } : d0.until ? { until: d0.until } : null;
    await applyCondition(cfg.cond, [a], dur, { ...originInfo(src?.uuid ?? ""), cause: e.getFlag?.("twod12", "cause") ?? cause }, next);   // v0.1.41: still the Action's that gave it (else this chip's)
    done.push(`${a.name} ${cur} → ${next}`); up.push(a);
  }
  if (done.length) ui.notifications.info(`${cfg.cond.charAt(0).toUpperCase() + cfg.cond.slice(1)} raised: ${done.join(", ")}.`);
  return up;
}

/* ---- Save card: one row per targeted token: name | check result | damage taken ---- */
const saveLabels = dc => [`\u2264 ${dc - 1}`, `${dc}\u2013${dc + 6}`, `\u2265 ${dc + 7}`];

const sdie = (f, dbl) => `<span class="die d12${f === 12 ? " boom" : ""}${dbl ? " dbl" : ""}">${f}</span>`;
const sside = (f, cls, sign) => f?.length ? `<span class="plus">${sign}</span><span class="dgroup ${cls}">${f.map(x => `<span class="die d3 ${cls}">${x}</span>`).join("")}</span>` : "";
/** The check dice and the damage dice of one finished save, as chips (same look as the check card). */
const diceRowHtml = (d, tier = 0) => {
  if (!d) return "";
  // each damage roll has its symbols in front: a heart or a brain, and the damage type's icon ("Body Bl" is a heart and a hammer)
  const sym = c => `${c.pool ? poolIcon(c.pool) : ""}${c.sub ? `<span class="dtic" aria-label="${esc(TWOD12.subtypes[c.sub] ?? c.sub)}" style="color:${TWOD12.subtypeInk[c.sub] ?? "inherit"};--sc-d:${TWOD12.subtypeColors?.[c.sub] ?? TWOD12.subtypeInk[c.sub] ?? "inherit"}">${dtypeIcon(c.sub)}</span>` : ""}`;   // v0.0.443: its bright color on a dark card (E6)
  const dmg = (d.dmg ?? []).filter(c => c.faces?.length).map(c => `${c.pool || c.sub ? `<span class="dsym">${sym(c)}</span>` : ""}<span class="dgroup dmgdice">${c.faces.map(f => `<span class="die d${c.d}">${f}</span>`).join("")}</span>`).join("");
  const anySym = (d.dmg ?? []).some(c => c.faces?.length && (c.pool || c.sub));
  return `<div class="dice sdice">${tier ? `<span class="rtag rolled${tier === 1 ? " fail" : ""}">Tier ${tier}</span>` : ""}<span class="dgroup">${d.d1.map((f, i) => sdie(f, d.doubles && i === 0)).join("")}</span><span class="plus">+</span><span class="dgroup">${d.d2.map((f, i) => sdie(f, d.doubles && i === 0)).join("")}</span>${sside(d.boon, "boon", "+")}${sside(d.bane, "bane", "&minus;")}${dmg ? `<span class="grow"></span>${anySym ? "" : '<i class="fa-solid fa-burst sdicon"></i>'}${dmg}` : ""}</div>`;
};

/** What a creature took, in the Save card's last column: just the total damage, and (small) any other effect. Cards from before keep their text. */
const dmgCellHtml = res => {
  if (!("amount" in res)) return esc(res.dmg || "\u2014");
  return (res.amount != null ? `<b class="samt">${res.amount}</b>` : "") || "\u2014";   // v0.0.249: the texts go on their own line under the row (they broke the columns)
};
const extraLineHtml = res => (res && "amount" in res && res.extra ? `<div class="sextraline">${prettyDamage(esc(res.extra))}</div>` : "");

async function saveCardHtml(st) {
  const cfg = st.cfg, dc = cfg.dc, attr = TWOD12.attributes[cfg.attr];
  const labels = saveLabels(dc);
  const rows = [];
  for (let n = 1; n <= 3; n++) {
    const parts = parseParts(cfg.tiers[`t${n}`]), rolled = st.tierDmg?.[`t${n}`];
    rows.push(`<tr class="t${n}"><th>${labels[n - 1]}</th><td>${rolled ? await tierRolled(parts, rolled) : await tierSummary(parts)}</td></tr>`);
  }
  const traits = cfg.traits.length ? `<div class="traits">${traitChevrons(cfg.traits, { compact: true })}</div>` : "";   // a chat card: tight chips (v0.0.180)
  const targets = st.rows.map((r, i) => {
    const res = r.result;
    const mid = res ? `<span class="shield small ${res.total >= dc ? "win" : "lose"}"><b class="rtotal">${res.total}</b><small class="vsdc">DC ${dc}</small></span>` : `<button type="button" data-twod12="saveRoll" data-idx="${i}">${esc(attr)}</button>`;
    return `<div class="srow"><span class="sname"><i class="fa-solid fa-crosshairs"></i> ${esc(r.name)}</span>${mid}<span class="sdmg ${res ? `t${res.tier}` : ""}">${res ? dmgCellHtml(res) : ""}</span></div>${extraLineHtml(res)}${res ? diceRowHtml(res.dice, res.tier) : ""}`;
  }).join('<hr class="sep">');
  return `<div class="twod12 chat action savecard" style="${st.color ? cardVars(st.color) : ""}">${cardHead(`${attr} Save`, "", `<span class="apmark dmgtag">DC ${dc}</span>`)}${traits}
    <div class="orn">&#10022; &#10022; &#10022;</div><table class="tiers">${rows.join("")}</table><div class="orn">&#10022;</div><div class="stargets"><div class="srow sthead"><span class="sname"><button type="button" class="tgt" data-twod12="retargetSave" aria-label="Retarget"><i class="fa-solid fa-bullseye"></i></button> Name</span><span class="scol">Save</span><span class="scol r">Damage</span></div>${targets || "<i>No targets</i>"}</div></div>`;
}

/**
 * The Save of a Save Action (v0.0.159): the Save on its Vs. line, DC 11 + the Modifier its traits name, and each Tier's damage as the book writes it
 * ([Mod] = your Modifier, on the Tiers where the card has it: Tier 1 and 2) and the Tier's text. Its targets roll it (Tier 1 is the worst for them).
 */
export function saveActionCfg(actor, item, version, src) {
  const it = item.system, mod = Number(src?.mod) || 0;
  const subName = k => (TWOD12.subtypes[k] ?? "").toLowerCase();
  const tier = n => {
    const parts = [];
    for (const i of version[`t${n}`] ?? []) {
      const tag = `[${[i.pool === "M" ? "mind" : "body", subName(i.subtype)].filter(Boolean).join(",")}]`;
      if (i.dice && i.useAt) parts.push(`${i.dice}+${mod}${tag}`);
      else if (i.dice) parts.push(`${i.dice}${tag}`);
      else if (i.useAt) parts.push(`${mod}${tag}`);
    }
    const x = String(version[`x${n}`] ?? "").replace(/<[^>]+>/g, "").trim();
    if (x && !/^no effect\.?$/i.test(x)) parts.push(`"${x.replace(/"/g, "'")}"`);
    return parts.join(", ") || "0";
  };
  return { attr: it.vs && it.vs !== "roll" ? it.vs : "body", dc: saveDcOf(src, actor.system?.attributes), adj: 0, boon: 0, bane: 0, traits: [], tiers: { t1: tier(1), t2: tier(2), t3: tier(3) }, saveAction: true, source: item.name, mod, ap: version.ap ?? null, actorUuid: actor.uuid, diceRule: version.diceRule ?? "", actionTraits: [...(it.traits ?? []), ...spellMarks(it.ranks)],   /* v0.0.428: Word of Radiance's d8s (saveDamage) */
    // v0.0.334 (Lucas, Rebuke): the Version's Effects (applied when the damage is applied and lands) and its "After the damage" chain
    fx: (version.fx?.all ?? []).filter(x => x?.uuid && (x.mode ?? "auto") === "auto").map(fxGift), after: String(version.after ?? "").trim() };
}

/** v0.1.44 (Flash Flood, with no [Save] trait): what its user's rules give the Saves a card's text asks for, kept on the card as the Action was used (actions.mjs saveGives); what is for the casting alone (once) only on the turn it was cast. */
export const castGives = msg => { const g = msg?.getFlag?.("twod12", "action")?.saveGives; return (g?.list ?? []).filter(m => !m.once || g.at === onceNow("turn", game.combat)); };
/** v0.0.747: the Save Action a Save card's row turns the saver's rules around against: its traits and its user. */
const saveUse = cfg => { let user = null; try { const d = cfg?.actorUuid ? fromUuidSync(cfg.actorUuid) : null; user = d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { /* none */ } return { actionTraits: cfg?.actionTraits ?? [], user, fromYou: !!cfg?.fromYou, userGives: cfg?.userGives ?? [] }; };
/** v0.0.419: the token ids that give no Cover against the area: its creatures (the targets) and the creature using the Action. */
const areaIds = (targets, actorUuid = "") => {
  const ids = (targets ?? []).map(t => String(t.uuid ?? "").split(".").pop()).filter(Boolean);
  try { const a = actorUuid ? fromUuidSync(actorUuid) : null; const act = a?.documentName === "Actor" ? a : a?.actor; for (const t of act?.getActiveTokens?.() ?? []) ids.push(t.id); } catch (e) { /* none */ }
  return ids;
};
/**
 * The banes and boons a creature takes on a Save Action's Save: its "rolls against them" rules turned around (v0.0.747, decision 5b: Vulnerable N
 * gives N Banes, Prone a Field Bane against a [Melee] Save Action and a Field Boon against a [Ranged] one; effects.mjs saveTurnAround); Cover from
 * the area's center gives Field Boons (Low 1, Medium 2), and High cover makes the Save Favored (v0.0.301, PACK BB; book Ch. 1, Saves).
 * use: { actionTraits (the Save Action's), user (the creature that uses it), userGives (what its own rules give these Saves: effects.mjs savesAgainst) }.
 */
export function saveRowMods(tokenDoc, point, exclude = [], use = {}) {
  const out = { boon: 0, bane: 0, favored: false, why: [], mods: [] };
  const a = tokenDoc?.actor;
  for (const m of [...(use.userGives ?? []), ...saveTurnAround(a, use.user ?? null, use.actionTraits ?? [])]) {   // v0.1.37: what its user gives the Saves too
    out.boon += m.boons; out.bane += m.banes; if (m.favored) out.favored = true; if (m.doomed) out.doomed = true;
    const bits = [m.boons ? bbAmount(m.boons, m.bb, "Boon") : "", m.banes ? bbAmount(m.banes, m.bb, "Bane") : "", m.favored ? "Favored" : "", m.doomed ? "Doomed" : ""].filter(Boolean);
    out.why.push(m.bb || m.favored || m.doomed ? `${m.name}: ${bits.join(", ")}` : m.name); out.mods.push(m);   // v0.0.780 (Lucas, Q5): "Prone: 1 Bane (Field)"
  }
  try {
    // v0.0.980 (book, Chapter 1, Save Actions: with no area only a [Ranged] Action counts it; v0.0.981): the user's own square, with what lowers or ignores
    // Cover for its Actions (use.fromYou: only an Action's own Saves, never a Save a card or a zone asks for)
    const from = !point && use.fromYou && a && use.user && a !== use.user ? use.user.getActiveTokens?.()[0] ?? null : null, tr = new Set(use.actionTraits ?? []);
    if ((point || from) && tokenDoc?.object && canvas?.grid) {
      // v0.0.419 (book, Chapter 3, Cover against an area): the creatures inside the area (the Save's creatures) never give Cover against it
      const c0 = from ? coverBetween(from, tokenDoc.object) : coverFromPoint(point, tokenDoc.object, { exclude });   // counted from the center of the area (its Point of Origin)
      const c1 = adjustCover(c0, { ...(from ? { lower: ignoredBy(use.user, "coverLower", tr, a).length + coverLoweredOn(a, use.user, tr).length } : {}), higher: a ? ignoredBy(a, "coverHigher", new Set()).length : 0 });
      const c = from && c1?.banes && coverIgnored(use.user, ["", "low", "medium", "high"][c1.banes] ?? "", tr, null, "", a).length ? null : c1;
      if (c?.level >= 3 && !c.noLoE) { out.favored = true; out.why.push(`${c.label}: Favored`); out.mods.push({ id: "syn:save:cover", name: c.label, boons: 0, banes: 0, favored: true, match: true }); }
      else if (c?.level > 0 && !c.noLoE) { const n = Math.min(2, c.level); out.boon += n; out.why.push(`${c.label}: ${bbAmount(n, "field", "Boon")}`); out.mods.push({ id: "syn:save:cover", name: c.label, boons: n, banes: 0, bb: "field", match: true }); }
    }
  } catch (e) { console.warn("twod12 | cover from the area", e); }
  return out;
}

/** A Save card for these targets (each player rolls their own Save), from a Save Action or an [HT] area that repeats it. */
export async function postSaveFor(cfg, targets, { point = null, source = "", note = "" } = {}) {
  const rows = [];
  for (const t of targets) {
    const doc = await fromUuid(t.uuid).catch(() => null);
    const m = saveRowMods(doc, point, areaIds(targets, cfg.actorUuid), saveUse(cfg));
    rows.push({ uuid: t.uuid, name: t.name, result: null, boon: m.boon, bane: m.bane, favored: m.favored, doomed: m.doomed, why: m.why.join("; "), mods: m.mods });
  }
  const head = `<div class="twod12 chat"><b>${esc(source || cfg.source || "Save")}</b>: ${note ? `${note} ` : ""}${rows.length ? `${rows.map(r => esc(r.name)).join(", ")} roll${rows.length === 1 ? "s" : ""} a DC ${cfg.dc} ${esc(TWOD12.attributes[cfg.attr] ?? cfg.attr)} Save.` : "no creature is in the area."}</div>`;
  if (!rows.length) { const { sysLine } = await import("./sysmsg.mjs"); return ChatMessage.create({ content: sysLine("fa-shield-halved", head.replace(/^<div class="twod12 chat">|<\/div>$/g, "")) }); }   // v0.0.415: a sysLine
  const st = { cfg, color: "", rows, point: point ? { x: point.x, y: point.y } : null, ex: areaIds(targets, cfg.actorUuid), tierDmg: await prerollTiers(cfg, rows) };   // each Tier's damage rolled once, now; v0.0.748: point, ex (liveRow)
  await ChatMessage.create({ content: await saveCardHtml(st), flags: { twod12: { saveCard: st } } });
}

export async function postSaveCard(cfg, ctx = {}) {
  // The tokens targeted now; if none, the targets of the Action card the Save came from.
  const fromCard = ctx.message?.getFlag?.("twod12", "action")?.targets ?? [];
  const targets = game.user.targets.size ? [...game.user.targets].map(t => ({ uuid: t.document.uuid, name: t.name })) : fromCard.map(t => ({ uuid: t.uuid, name: t.name }));
  if (!(cfg.attr in TWOD12.attributes)) return ui.notifications.warn(`Unknown attribute: ${cfg.attr}`);
  wentTo(ctx, targets);
  if (!targets.length) return ui.notifications.warn("Target at least one token first.");
  { const g = castGives(ctx.message); if (g.length) cfg = { ...cfg, userGives: g }; }   // v0.1.44
  const st = { cfg, color: ctx.message?.getFlag?.("twod12", "action")?.color ?? "", rows: targets.map(t => ({ uuid: t.uuid, name: t.name, result: null })), tierDmg: await prerollTiers(cfg, targets) };
  await ChatMessage.create({ content: await saveCardHtml(st), flags: { twod12: { saveCard: st } } });
}

async function writeSaveCard(msg, st) {
  if (st.cc) {   // v0.0.283: the new Save card lives on the Save Action's own card
    const old = msg.getFlag("twod12", "cc"), m = foundry.utils.deepClone(old);
    // v0.0.286: one row per creature (several targets: each rolls its own Save on the same card)
    m.creatures = st.rows.map(r => ({ uuid: r.uuid, name: r.name, result: r.result?.row ?? null, damageDone: !!(r.damageDone || st.damageDone), hasDamage: !!r.result && !!(r.result.ccComps ?? []).length }));
    delete m.target; delete m.result; delete m.damageDone; delete m.hasDamage;
    m.dealing = !!st.dealing;   // written false, not deleted: an update merges a flag's object
    m.tline.names = st.rows.map(r => r.name);
    return msg.update({ content: CC.replaceCard(msg.content, old, m), "flags.twod12.saveCard": st, "flags.twod12.cc": m });
  }
  await msg.update({ content: await saveCardHtml(st), "flags.twod12.saveCard": st });
}
/** v0.0.283: each Tier of a Save as the card shows it: one line per pool, then its riders (its texts, its effects' names). */
export async function saveTierOutcomes(cfg) {
  const out = {};
  for (const n of [1, 2, 3]) {
    const p = parseParts(cfg.tiers?.[`t${n}`]);
    const riders = [...await Promise.all(p.texts.map(t => enrich(t)))];
    for (const u of p.uuids) riders.push(`<span class="fxname">${esc((await fromUuid(u).catch(() => null))?.name ?? "?")}</span>`);
    out[n] = { parts: p.damage.map(d => ({ pool: d.pool || "B", t: d.formula, sub: d.sub })), riders };
  }
  return out;
}
/** v0.0.283: a one-target Save Action: its own card becomes the Save card (the target's owner rolls on it); the Tier's damage waits for the Damage button. */
export async function ccSaveOnCard(msg, cfg, targets, { model, point = null, chain = null }) {
  const { content, m, st } = await ccSaveParts(cfg, targets, { model, point, chain });
  await msg.update({ content, "flags.twod12.cc": m, "flags.twod12.saveCard": st });
}
/**
 * v0.1.11 (Lucas: "stoke didnt seem to work on blood boom"; book, Stoke: "one of its targets of your choice (chosen before any roll or Save)"): the
 * stacks released into a Save Action (cfg.release: { n, source }, blood.mjs): the creature that takes them, chosen on the map bar before the Saves
 * (one creature: that one). The dice are rolled with its damage (saveDamage). { n, source, for } or null.
 */
async function chooseRelease(cfg, rows) {
  const n = Math.trunc(Number(cfg.release?.n)) || 0, list = (rows ?? []).filter(r => r?.uuid);
  if (!(n > 0) || !list.length) return null;
  const source = cfg.release.source || "Release", by = cfg.actorUuid ? fromUuidSync(cfg.actorUuid) : null, tokOf = u => { try { const d = fromUuidSync(u); return d?.object ?? d?.getActiveTokens?.()[0] ?? null; } catch (e) { return null; } };
  let got = list[0];
  if (list.length > 1 && typeof document !== "undefined") {
    try {
      const { pickBar } = await import("./pickbar.mjs");
      const pick = await pickBar({ icon: "fa-fire", cancel: false, text: `<b>${esc(source)}</b>: which creature takes ${n}d8! more from ${esc(cfg.source || "the Action")}? Choose before the Saves.`,
        options: list.map((t, k) => { const tk = tokOf(t.uuid); return { id: String(k), label: t.name ?? tk?.name ?? "?", token: tk ?? undefined, img: tokenPic(tk) }; }) });
      got = list[Number(pick ?? 0)] ?? got;
    } catch (e) { console.warn("twod12 | the release's creature", e); }
  }
  try { await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: by?.actor ?? by }), content: sysLine("fa-fire", `<b>${esc(source)}</b>: <b>${esc(got.name)}</b> takes ${n}d8! more (chosen before the Saves).`) }); } catch (e) { /* no chat */ }
  return { n, source, for: got.uuid };
}
/** v0.0.748: the Save card's content, model and state (ccSaveOnCard writes them on an Action's card, postSaveFor on a card of its own). */
async function ccSaveParts(cfg, targets, { model, point = null, chain = null }) {
  targets = [].concat(targets);   // v0.0.286: one creature or several, a row each
  const rows = [], ex = areaIds(targets, cfg.actorUuid);
  for (const t of targets) { const doc = await fromUuid(t.uuid).catch(() => null), mods = saveRowMods(doc, point, ex, saveUse(cfg)); rows.push({ uuid: t.uuid, name: t.name, result: null, boon: mods.boon, bane: mods.bane, favored: mods.favored, doomed: mods.doomed, why: mods.why.join(", "), mods: mods.mods }); }
  // v0.0.748: the area's center and the creatures that give no Cover are kept, so each Save reads its row again when it is rolled (liveRow)
  const st = { cfg, color: "", cc: true, rows, point: point ? { x: point.x, y: point.y } : null, ex, tierDmg: await prerollTiers(cfg, rows, { roll: false }), ...(chain ? { chain } : {}) };   // v0.0.426: a damage-free Save Action's use-time chain (retargetSave)
  const rel = await chooseRelease(cfg, rows);
  if (rel) st.release = rel;
  const m = { ...model, kind: "save", saveName: `${TWOD12.attributes[cfg.attr] ?? cfg.attr} Save`, dc: cfg.dc, tiers: await saveTierOutcomes(cfg), creatures: rows.map(r => ({ uuid: r.uuid, name: r.name, result: null, damageDone: false, hasDamage: false })) };
  m.tline = { ...m.tline, names: rows.map(r => r.name), retargetKind: "retargetSave" };
  return { content: CC.cardContent(m), m, st };
}
/**
 * v0.0.748 (Lucas on v0.0.747, fx-save-vulnerable: "it seems to get the effects when the roll is made, not when I click Roll"): a
 * Save's row as it is when the Save is rolled, not when the card was posted (Lucas: Vulnerable 2 changed to 1 before the roll still gave 2). The
 * creature's Effects, the area's Cover (from the kept center) and the user's side are read again.
 */
async function liveRow(st, row) {
  try {
    const doc = await fromUuid(row.uuid).catch(() => null);
    if (!doc) return row;
    const m = saveRowMods(doc, st.point ?? null, st.ex ?? [], saveUse(st.cfg));
    return { ...row, boon: m.boon, bane: m.bane, favored: m.favored, doomed: m.doomed, why: m.why.join("; "), mods: m.mods };
  } catch (e) { return row; }
}
const dealingNow = new Set();   // v0.1.24: the Save cards whose damage this client is dealing
/** v0.0.283: the Save card's Damage button: the target's Tier as a damage message (its effects ride on the damage). */
export async function saveDamage(msg) {
  if (dealingNow.has(msg.id)) return;
  dealingNow.add(msg.id);
  try { return await saveDamageIn(msg); } finally { dealingNow.delete(msg.id); }
}
async function saveDamageIn(msg) {
  const st = foundry.utils.deepClone(msg.getFlag("twod12", "saveCard"));
  // v0.0.286: every creature that rolled and whose damage wasn't posted yet, one group per Tier (rolled once per Tier: Several Targets)
  const ready = (st?.rows ?? []).map((r, i) => ({ r, i })).filter(({ r }) => r.result && !r.damageDone && !st.damageDone && (r.result.ccComps ?? []).length);
  if (!ready.length) return;
  if (!msg.isAuthor && !game.user.isGM) return ui.notifications.warn("Only the author of this card or the GM can roll its damage.");
  // v0.1.24: marked before the damage is rolled: what follows waits for the dice, its Effects and Reactions, and the Damage button stood on the card meanwhile (a second click dealt it again)
  const markDone = async on => { const live = globalThis.game?.messages?.get?.(msg.id) ?? msg, s2 = foundry.utils.deepClone(live.getFlag("twod12", "saveCard")) ?? st; for (const { i } of ready) if (s2.rows?.[i]) s2.rows[i].damageDone = on; s2.dealing = on; await writeSaveCard(live, s2); };
  await markDone(true);
  try { await dealSaveDamage(msg, st, ready); } catch (e) { try { await markDone(false); } catch (x) { console.warn("twod12 | the Save card's damage", x); } throw e; }
}
/**
 * v0.1.41 (Feed on Misery on a Save spell): the extra damage the user's own rules add to a Save Action's damage, as an attack's does (bonus.mjs
 * collectBonuses). rows: [{ uuid, name, tier, comps }] (the Tier's own damage: asAction takes its pool and subtype; a creature that takes none gets no
 * extra). Left out: a target's rules and "your next roll" (a Save Action makes no Roll), what counts a weapon's die or the roll's Boons, and
 * a Tier that deals no damage (no Damage button there yet: foundry-backlog.md).
 */
export function saveExtras(user, cfg, rows, docOf, given = []) {   // v0.1.43: given, the once-a-round ones this card gave already (its Saves dealt a few at a time)
  if (!user || !cfg?.saveAction) return rows.map(() => []);
  const traits = rollTraits(cfg.actionTraits ?? [], null, cfg.source ?? "");   // as an attack's: its name and its Circle too
  return rows.map(r => {
    const target = docOf(r.uuid);
    if (!target || !r.comps?.length || (cfg.safe && safeSpares(cfg.actorUuid, r.uuid))) return [];
    const version = { [`t${r.tier}`]: r.comps.map(c => ({ pool: c.pool, subtype: c.sub, dice: c.formula || "1" })) };
    return collectBonuses(user, traits, r.tier, { mod: cfg.mod ?? 0, target, targets: rows.map(x => docOf(x.uuid)).filter(Boolean), version, ap: cfg.ap ?? null, weapon: null, boons: 0, keepUsed: true }).filter(b => b.dmg && !b.against && !b.spend && (!b.used || given.includes(b.once)));
  });
}
/**
 * v0.1.41: who takes a once-a-round extra on a Save card: their uuids (none: it is kept for later this round). choice: extraChoices' entry. v0.1.43: the
 * creature picked, for a rule's oneTarget; else each one it fits, as on an attack, once its user says so.
 */
async function chooseExtra(cfg, choice, rows) {
  const can = rows.filter(r => choice.per[r.uuid]);
  const one = !!choice.bonus.oneTarget && can.length > 1, all = one ? can.slice(0, 1) : can;
  if (typeof document === "undefined") return all.map(r => r.uuid);
  const { pickBar } = await import("./pickbar.mjs"), tokOf = u => { try { const d = fromUuidSync(u); return d?.object ?? d?.getActiveTokens?.()[0] ?? null; } catch (e) { return null; } };
  const pick = await pickBar({ icon: "fa-sparkle", cancel: "Not now", text: `<b>${esc(choice.bonus.effect)}</b> (once a round): ${one ? `which creature takes ${esc(choice.bonus.dmg)} more` : `${esc(can.map(r => r.name).join(", "))}: ${esc([...new Set(can.map(r => choice.per[r.uuid]))].join(" or "))} more`} from ${esc(cfg.source || "the Action")}?`,
    options: !one ? [{ id: "0", label: "Use it" }] : can.map((r, k) => { const tk = tokOf(r.uuid); return { id: String(k), label: r.name ?? tk?.name ?? "?", token: tk ?? undefined, img: tokenPic(tk) }; }) });
  return pick === null || pick === undefined ? [] : one ? [can[Number(pick)]?.uuid].filter(Boolean) : all.map(r => r.uuid);
}
async function dealSaveDamage(msg, st, ready) {
  const cfg = st.cfg, m = msg.getFlag("twod12", "cc");
  const tiers = [...new Set(ready.map(x => x.r.result.tier))].sort((a, b) => a - b);
  const groups = tiers.map(t => { const parts = parseParts(cfg.tiers[`t${t}`]), first = ready.find(x => x.r.result.tier === t).r.result;
    return { tier: t, crit: false, comps: (st.tierDmg?.[`t${t}`] ?? first.ccComps ?? []).map(c => ({ pool: c.pool, sub: c.sub, nl: c.nl, total: c.total, formula: c.formula, dice: c.dice, kind: c.kind ?? "D" })), fx: [...parts.uuids, ...(cfg.fx ?? [])].map(u => ({ ...(u?.uuid ? u : { uuid: u }), mode: "auto", rider: true })), riders: m?.tiers?.[t]?.riders ?? [], conds: saveTierChips(cfg.tiers[`t${t}`]) }; });
  let actor = null; try { actor = cfg.actorUuid ? await fromUuid(cfg.actorUuid) : null; } catch (e) { actor = null; }
  // v0.0.756 (Lucas: the damage "didnt wait for me to click on damage"): a Tier's damage is rolled here, once (Several Targets: the next creature
  // on that Tier takes the same), and Empowered's die with it; the dice show on the card (postCcDamage's rolls)
  const dmgRolls = [], rolledNow = {};
  for (const g of groups) {
    if (!needsRoll(g.comps)) continue;
    const { comps, rolls } = await rollParts(g.comps.map(c => ({ formula: c.formula, pool: c.pool, sub: c.sub, nl: c.nl })), cfg.nonlethal);
    dmgRolls.push(...rolls);
    g.comps = comps.map(c => ({ pool: c.pool, sub: c.sub, nl: c.nl, total: c.total, formula: c.formula, dice: c.dice, kind: c.kind ?? "D" }));
    rolledNow[`t${g.tier}`] = g.comps;
  }
  st.tierDmg = { ...(st.tierDmg ?? {}), ...rolledNow };
  if (st.tierDmg.empKind && !st.tierDmg.emp && !st.empDone) { const ec = await empoweredComponent(st.tierDmg.empKind, dmgRolls); if (ec) st.tierDmg.emp = ec; }
  const gOf = ready.map(({ r }) => tiers.indexOf(r.result.tier));
  // v0.0.428 (the audit: Word of Radiance's d8s against a Profane creature never rolled on its Save card): a creature that is Profane for the user
  // (Judged by it, or the Tag) gets its own roll of its Tier, d6s as d8s, on a line of its own
  const extraRolls = [];
  if (cfg.diceRule === "profane") {
    let user = null; try { user = cfg.actorUuid ? await fromUuid(cfg.actorUuid) : null; } catch (e) { user = null; }
    const { isProfaneFor } = await import("./judge.mjs");
    for (let k = 0; k < ready.length; k++) {
      const r = ready[k].r; let doc = null; try { doc = await fromUuid(r.uuid); } catch (e) { doc = null; }
      if (!user || !doc || !isProfaneFor(user, doc.object ?? doc)) continue;
      const p = parseParts(String(cfg.tiers?.[`t${r.result.tier}`] ?? "").replace(/(\d+)d6(!?)/g, "$1d8$2"));
      if (!p.damage.length) continue;
      const { comps, rolls } = await rollParts(p.damage, cfg.nonlethal);
      extraRolls.push(...rolls);
      groups.push({ ...groups[gOf[k]], comps: comps.map(c => ({ pool: c.pool, sub: c.sub, nl: c.nl, total: c.total, formula: c.formula, dice: c.dice, kind: c.kind ?? "D" })) });
      gOf[k] = groups.length - 1;
    }
    if (extraRolls.length) { try { await showDice(extraRolls); } catch (e) { /* no dice to show */ } }
  }
  // v0.0.426 (the audit; book, Chapter 8, Empowered: one creature takes it): the die rolled with the Tiers goes to the first creature whose damage
  // is dealt (its own group, so the others on its Tier don't take it), once
  if (st.tierDmg?.emp && !st.empDone) {
    // v0.0.467 (book, Chapter 8: chosen before the Saves): the creature chosen when the card was posted (empFor); not among these Saves yet: it
    // waits; it takes no damage: the die is lost. An older card with no choice: the first creature, as before
    const want = st.tierDmg.empFor ?? "";
    let k = want ? ready.findIndex(x => x.r.uuid === want) : 0;
    if (want && k < 0) k = -1;
    if (k >= 0 && !(groups[gOf[k]]?.comps ?? []).length) { st.empDone = true; k = -1; }
    if (k >= 0) {
    const g0 = groups[gOf[k]], ec = { ...st.tierDmg.emp, kind: "E" };
    if (g0) {
      if (ready.filter(x => x.r.result.tier === ready[k].r.result.tier && gOf[ready.indexOf(x)] === gOf[k]).length === 1) g0.comps = [...g0.comps, ec];
      else { const at = groups.length; groups.push({ ...g0, comps: [...g0.comps, ec] }); gOf[k] = at; }
      st.empDone = true;
    }
    }
  }
  // v0.1.11 (book, Stoke): the released stacks' dice, on the Tier of the creature chosen before the Saves; its own group, so the others don't take them
  if (st.release && !st.releaseDone) {
    const k = ready.findIndex(x => x.r.uuid === st.release.for), g0 = k >= 0 ? groups[gOf[k]] : null;
    if (g0?.comps?.length) {
      const { comps, rolls } = await rollParts([{ formula: `${st.release.n}d8!`, pool: "B", sub: g0.comps.find(c => c.sub)?.sub ?? "" }], cfg.nonlethal);
      dmgRolls.push(...rolls);
      groups.push({ ...g0, comps: [...g0.comps, ...comps] }); gOf[k] = groups.length - 1;
      st.releaseDone = true;
    }
  }
  // v0.1.41: the user's own extra damage: what always applies to every creature it fits, a once-a-round one when its user says so (chooseExtra)
  const usedOnce = {};
  try {
    const user = actor?.documentName === "Actor" ? actor : actor?.actor ?? null, docOf = u => { const d = fromUuidSync(u); return d?.documentName === "Actor" ? d : d?.actor ?? null; };
    const rows = ready.map(({ r }, k) => ({ uuid: r.uuid, name: r.name, tier: r.result.tier, comps: (groups[gOf[k]]?.comps ?? []).filter(c => c.kind !== "E") })), given = st.extraDone ?? [], found = saveExtras(user, cfg, rows, docOf, given);
    const mine = found.map(l => l.filter(b => !b.once));
    for (const x of extraChoices(rows.map((r, k) => ({ uuid: r.uuid, held: found[k].filter(b => b.once) })))) {
      // v0.1.43: given at an earlier press of Damage: the next creatures it fits take it too, unless it is for one
      const before = given.includes(x.once), to = !before ? await chooseExtra(cfg, x, rows) : x.bonus.oneTarget ? [] : rows.filter(r => x.per[r.uuid]).map(r => r.uuid);
      if (to.length && !before) usedOnce[x.once] = to.map(u => docOf(u)?.uuid ?? u);
      rows.forEach((r, k) => { if (to.includes(r.uuid)) mine[k].push(...found[k].filter(b => b.once === x.once)); });
    }
    const rolled = new Map(st.extraRolls ?? []), made = new Map();
    for (let k = 0; k < rows.length; k++) {
      if (!mine[k].length) continue;
      const add = [], at = gOf[k];
      for (const b of mine[k]) {
        const key = JSON.stringify([rows[k].tier, b.effect, b.dmg, b.pool, b.sub]);
        if (!rolled.has(key)) { const { comps, rolls } = await rollParts([{ formula: b.dmg, pool: b.pool, sub: b.sub }], cfg.nonlethal); dmgRolls.push(...rolls); rolled.set(key, comps.map(c => ({ ...c, src: b.effect, srcUuid: b.srcUuid ?? "", label: b.effect, name: b.effect }))); }
        add.push(...rolled.get(key));
      }
      const gk = JSON.stringify([at, mine[k].map(b => [b.effect, b.dmg, b.pool, b.sub])]);
      if (!made.has(gk)) { made.set(gk, groups.length); groups.push({ ...groups[at], comps: [...groups[at].comps, ...add] }); }
      gOf[k] = made.get(gk);
    }
    st.extraRolls = [...rolled]; st.extraDone = [...given, ...Object.keys(usedOnce)];   // the same dice for the next creature on that Tier
    if (user && Object.keys(usedOnce).length) await (await import("./once.mjs")).markOnce(user, Object.keys(usedOnce), usedOnce);
  } catch (e) { console.warn("twod12 | a Save's extra damage", e); }
  // v0.0.463 (Lucas, checklist v0.0.462, consecrated: "it shows both 1d6 and 1d8, but apply only applies the 1d8"): a Tier's group left with no
  // creature (its only one took its own d8 roll above) is not shown
  { const used = [...new Set(gOf)].sort((x, y) => x - y), map = new Map(used.map((g, n) => [g, n])); if (used.length < groups.length) { const kept = used.map(g => groups[g]); groups.length = 0; groups.push(...kept); for (let j = 0; j < gOf.length; j++) gOf[j] = map.get(gOf[j]); } }
  const { postCcDamage } = await import("./ccdamage.mjs");
  await postCcDamage({ actor, title: cfg.source || m?.name || "Save", groups, targets: ready.map(({ r }, i) => ({ uuid: r.uuid, name: r.name, tier: r.result.tier, g: gOf[i] })), nl: !!cfg.nonlethal, originUuid: cfg.actorUuid ?? "", traits: cfg.actionTraits ?? [], srcId: msg.id, into: msg, after: cfg.after ?? "", ap: cfg.ap ?? null, echo: cfg.echo ?? 0, safe: !!cfg.safe, save: true, rolls: dmgRolls, actLog: cfg.logId ?? "" });   // v0.0.881: credited to its Action in the Encounter Report
  // v0.0.715 (B1): re-read the live message and saveCard flag after postCcDamage so concurrent Save rolls are never overwritten back to "Roll"
  const liveMsg = globalThis.game?.messages?.get?.(msg.id) ?? msg;
  const stNow = foundry.utils.deepClone(liveMsg.getFlag("twod12", "saveCard")) ?? st;
  stNow.dealing = false;
  if (st.empDone) stNow.empDone = true;
  if (st.extraRolls?.length) Object.assign(stNow, { extraDone: st.extraDone ?? [], extraRolls: st.extraRolls });
  if (st.releaseDone) stNow.releaseDone = true;
  stNow.tierDmg = { ...(stNow.tierDmg ?? {}), ...rolledNow, ...(st.tierDmg?.emp ? { emp: st.tierDmg.emp } : {}) };   // v0.0.756: kept for the Tier's next creature
  for (const { i } of ready) if (stNow.rows?.[i]) stNow.rows[i].damageDone = true;
  await writeSaveCard(liveMsg, stNow);
}

async function storeSaveResult(messageId, idx, result) {
  const msg = game.messages.get(messageId);
  const st = foundry.utils.deepClone(msg?.getFlag("twod12", "saveCard"));
  if (!st || st.rows[idx].result) return;
  const { tierDmg, ...rest } = result;
  if (tierDmg?.length && !st.tierDmg?.[`t${result.tier}`]) st.tierDmg = { ...(st.tierDmg ?? {}), [`t${result.tier}`]: tierDmg };
  st.rows[idx].result = rest;
  await writeSaveCard(msg, st);
}

/** Replace the card's targets with the currently targeted (or selected) tokens, keeping finished rows. */
export async function retargetSave(msg) {
  const st = foundry.utils.deepClone(msg.getFlag("twod12", "saveCard"));
  if (!st) return;
  const toks = game.user.targets.size ? [...game.user.targets] : (canvas.tokens?.controlled ?? []);
  if (!toks.length) return ui.notifications.warn("Select or target a token first.");
  const old = new Map(st.rows.map(r => [r.uuid, r]));
  if (st.cc && st.rows.some(r => r.result)) return ui.notifications.warn("The Save was rolled: its target can't change now.");
  st.rows = toks.map(t => old.get(t.document.uuid) ?? { uuid: t.document.uuid, name: t.name, result: null });
  // v0.0.426 (the audit's gap): a damage-free Save Action used with no target ran no chain on use (Rebuke's Hindered): a new creature gets it now
  const fresh = st.chain?.chips ? st.rows.filter(r => !(st.chain.done ?? []).includes(r.uuid)) : [];
  if (fresh.length) st.chain.done = [...(st.chain.done ?? []), ...fresh.map(r => r.uuid)];
  try { await writeSaveCard(msg, st); } catch (e) { return ui.notifications.warn("Only the author of this card or the GM can change its targets."); }
  if (fresh.length) {
    let actor = null; try { actor = st.cfg?.actorUuid ? await fromUuid(st.cfg.actorUuid) : null; } catch (e) { actor = null; }
    try { await runAfter(st.chain.chips, { actor, targets: fresh.map(r => ({ uuid: r.uuid, name: r.name })), attrVal: st.chain.attrVal ?? null, message: msg, byItself: true, source: st.chain.source ?? "" }); }
    catch (e) { console.warn("twod12 | the Save card's chain after a retarget", e); }
  }
}

export function registerInlineSocket() {
  import("./socket.mjs").then(({ registerSocketHandler }) => {
    registerSocketHandler("saveResult", async data => {
      await storeSaveResult(data.messageId, data.idx, data.result);
    }, { gmOnly: true });
    // Reload on an ally's weapon you don't own (the chip above sends it): the GM loads it. v0.0.829: it was registered by move.mjs
    registerSocketHandler("reloadWeapon", async data => { const w = await fromUuid(data.uuid); if (w) await w.update({ "system.unloaded": false }); }, { gmOnly: true });
  }).catch(() => {});
}

/** Pure (v0.0.498, Pass 3): convert a Save card's cfg + row modifiers into named toggleable chips for the Save Roll Dialog instead of anonymous counters. */
export function saveExtraMods(cfg = {}, row = {}) {
  const out = [];
  let usedBoon = 0, usedBane = 0;
  if (cfg.nlSwitched) {
    usedBoon += 1;
    out.push({ id: "syn:save:nl", name: cfg.nonlethal ? "Nonlethal Save" : "Lethal Save", boons: 1, banes: 0, match: true, where: "the user's choice", text: "" });
  }
  const mine = (cfg.userBy ?? []).find(x => x.uuid === row?.uuid), ub = Number(mine ? mine.boons : cfg.userBanes) || 0;   // v0.0.962: the user's own modifiers against this creature alone
  usedBoon += Number(cfg.userBanes) || 0;
  if (ub > 0) {
    out.push({ id: "syn:save:ub", name: "The user's Banes, turned around", boons: ub, banes: 0, match: true, where: "the user's side", text: "" });
  }
  if (mine ? mine.favored : cfg.userDoomed) out.push({ id: "syn:save:ud", name: "The user's Doomed, turned around", boons: 0, banes: 0, favored: true, match: true, where: "the user's side", text: "" });   // v0.0.536: the user's Doomed makes the Saves Favored
  const remBoon = Math.max(0, (Number(cfg.boon) || 0) - usedBoon);
  const remBane = Math.max(0, (Number(cfg.bane) || 0) - usedBane);
  if (remBoon) out.push({ id: "syn:save:cfgb", name: cfg.source || "Action bonus", boons: remBoon, banes: 0, match: true });
  if (remBane) out.push({ id: "syn:save:cfgn", name: cfg.source || "Action penalty", boons: 0, banes: remBane, match: true });
  if (Array.isArray(row?.mods) && row.mods.length) {
    for (const m of row.mods) out.push({ ...m, match: m.match !== false });
  } else {
    if (Number(row?.boon) > 0) out.push({ id: "syn:save:rowb", name: row.why || "Save bonus", boons: Number(row.boon), banes: 0, match: true });
    if (Number(row?.bane) > 0) out.push({ id: "syn:save:rown", name: row.why || "Save penalty", boons: 0, banes: Number(row.bane), match: true });
    if (row?.favored) out.push({ id: "syn:save:rowf", name: "High cover", boons: 0, banes: 0, favored: true, match: true });
  }
  return out;
}

/**
 * v0.0.650 (the roll dialog, option D, step 6): what a creature's Save starts with: its own Effects on a Save (modifierList with the Save's traits)
 * and the card's row (Vulnerable, Cover from the area, the user's side in cfg). Read by the Save card's "Roll all" and by the roll dialog's "Their
 * Saves" (rollinput.mjs, before the roll; the user's side is added there live), so the two can't disagree.
 */
export function saveStartMods(actor, cfg = {}, row = {}, fromSet = null) {
  const traits = new Set([...(cfg.traits ?? []), cfg.attr, "__save"]);
  return { traits, fx: modifierList(actor, traits, [], fromSet), extra: saveExtraMods(cfg, row) };
}
/** v0.0.650: a target's row for the dialog (saveRowMods, kept private as before). */
export const saveRowFor = (tokenDoc, point, exclude = [], use = {}) => saveRowMods(tokenDoc, point, exclude, use);
export { areaIds as saveAreaIds };

/** v0.0.736: a Save card's Save is held for the "you would make a Save" Interrupts (moment.mjs saveMoment: Unbound Mind); the Action's user is the source. */
async function saveInterrupts(msg, actor, cfg, fromList) {
  try {
    const by = msg.getFlag?.("twod12", "action")?.actorUuid ?? cfg.actorUuid ?? "";
    await (await import("./moment.mjs")).saveMoment(actor, { fromUuid: by, traits: [...(fromList ?? [])], label: `${TWOD12.attributes[cfg.attr] ?? ""} Save`.trim(), msgId: msg?.id ?? "" });
  } catch (e) { console.warn("twod12 | the would-Save moment", e); }
}
/** v0.1.35 (Coven's Due): a creature's Save against an Action is that Action's roll for its user's own rules (automation.mjs raiseAtOwnRoll), with the Save's Tier. */
async function saveOfAction(msg, actor, chk) {
  const f = msg?.getFlag?.("twod12", "action");
  if (!f?.actorUuid || !globalThis.game?.combat?.started) return;
  try {
    const d = await fromUuid(f.actorUuid), by = d?.actor ?? d, item = by?.items?.get?.(f.itemId);
    if (!item || by.uuid === actor.uuid) return;
    const { seenBy } = await import("./states.mjs"), { raiseAtOwnRoll } = await import("./automation.mjs");
    await raiseAtOwnRoll(by, item, [{ actor, tier: chk.tier, crit: !!chk.crit, ...(seenBy(by, actor) ?? {}) }], { traits: new Set(f.igTraits ?? f.traits ?? []), ap: f.ap ?? null, paid: f.apPaid ?? null });
  } catch (e) { console.warn("twod12 | Escalation at a Save", e); }
}
/** v0.0.556: Roll all pending owned targets on a Save card in one click (no N modal dialogs). */
export async function saveRollAll(msg) {
  const st0 = msg.getFlag("twod12", "saveCard");
  if (!st0?.rows?.length) return;
  if (Array.isArray(msg.getFlag("twod12", "chainRun")?.order)) return;   // v0.0.784 ([Chain]): a chain's creatures save one at a time, in its order (chainrun.mjs)
  const cfg = st0.cfg, key = cfg.attr;
  const fromList = msg.getFlag?.("twod12", "action")?.traits ?? cfg.fromTraits ?? [];
  const fromSet = fromList.length ? new Set(fromList) : null;
  const allRolls = [];
  let rolledAny = false;
  for (let idx = 0; idx < st0.rows.length; idx++) {
    const st = msg.getFlag("twod12", "saveCard");
    const row = st?.rows?.[idx];
    if (!row || row.result) continue;
    const actor = (await fromUuid(row.uuid))?.actor;
    if (!actor?.isOwner) continue;
    rolledAny = true;
    // v0.0.736 (Unbound Mind): the "you would make a Save" Interrupts, before its modifiers are read (an Effect they put on it counts)
    await saveInterrupts(msg, actor, cfg, fromList);
    const mod = actor.system.attributes[key] ?? 0;
    const doomed = unconsciousDoom(actor, key, "Save");
    const { fx: fxList, extra: extraMods } = saveStartMods(actor, cfg, await liveRow(st, row), fromSet);   // v0.0.650: the one the roll dialog reads too; v0.0.748: read now
    const fxm = resolveModifiers(actor, [...fxList, ...extraMods].filter(x => x.match).map(x => x.id), extraMods);
    const isDoom = !!(doomed || fxm.doomed);
    const stSrc = stateSources(fxm.favored ? (fxm.favBy ?? []) : [], isDoom ? [...(fxm.doomBy ?? []), ...(doomed ? [doomStatus(actor) || "Unconscious"] : [])] : []);
    const chk = await performCheck({ mod, boons: fxm.boons, banes: fxm.banes, dc: cfg.dc, adj: Number(cfg.adj) || 0, adjLabel: "", favored: !!fxm.favored, doomed: isDoom, sources: [...fxm.sources, ...stSrc], manualBoons: 0, manualBanes: 0 });
    expireOnUse(actor, new Set(["__save", ...(cfg.traits ?? []), key]), new Set(), { rolled: true, rollOnly: true, from: fromSet, tier: Number(chk.tier) || null, crit: !!chk.crit }).catch(() => {});
    try { const { logSave } = await import("./enclog.mjs"), LF = await import("./logfacts.mjs"); const fa = msg.getFlag?.("twod12", "action"); logSave(actor, { label: `${TWOD12.attributes[key]} Save`, src: LF.sourcesOf(chk), total: chk.total, dc: cfg.dc, tier: chk.tier, action: (() => { try { const a0 = fa?.actorUuid ? fromUuidSync(fa.actorUuid) : null; return (a0?.actor ?? a0)?.items?.get?.(fa.itemId)?.name ?? ""; } catch (e) { return ""; } })() }); } catch (e) { /* ok */ }
    await saveOfAction(msg, actor, chk);
    const parts = parseParts(cfg.tiers[`t${chk.tier}`]);
    const shared = st.tierDmg?.[`t${chk.tier}`] ?? null;
    const { comps, rolls } = shared ? { comps: shared.map(c => ({ ...c })), rolls: [] } : st.cc ? { comps: unrolledComps(parts.damage, cfg.nonlethal), rolls: [] } : await rollParts(parts.damage, cfg.nonlethal);   // v0.0.756: cc: its Damage button rolls it
    allRolls.push(...chk.rolls, ...rolls);
    if (st.cc) {
      chk.dcLabel = "DC";
      const r = ccRowOf(chk, actor.name, row.uuid, TWOD12.attributes[key]);
      if (!comps.length) await giveSaveTier(cfg, chk.tier, actor, msg);
      const result = { total: chk.total, tier: chk.tier, row: r, ccComps: comps.map(c => ({ pool: c.pool, sub: c.sub, nl: c.nl, total: c.total, formula: c.formula, dice: c.dice, kind: c.kind ?? "D" })), tierDmg: shared || needsRoll(comps) ? null : comps };
      if (game.user.isGM || msg.isAuthor) await storeSaveResult(msg.id, idx, result);
      else game.socket.emit("system.twod12", { type: "saveResult", messageId: msg.id, idx, result });
    }
  }
  if (rolledAny && allRolls.length) await showDice(allRolls);
}

const saveRolling = new Set();
export async function saveRoll(msg, idx) {
  const rk = `${msg?.id ?? ""}:${idx}`;
  if (saveRolling.has(rk)) return;
  saveRolling.add(rk);
  try { return await saveRollInner(msg, idx); } finally { saveRolling.delete(rk); }
}
/** v0.0.784 ([Chain]): on a chain's Save card only the creature whose link is now may save (its window, from chainrun.mjs saveHere). Pure. */
export const chainLetsSave = (ch, row) => { if (!Array.isArray(ch?.order)) return true; const now = ch.cur >= 0 ? (ch.rows ?? []).find(r => r.i === ch.cur) : null; return !!now && !!row && (now.uuid ? now.uuid === row.uuid : now.name === row.name); };
/** A creature's Save on a Save card: true once its result is sent to the card (stored here, or through the GM). */
async function saveRollInner(msg, idx) {
  const st = msg.getFlag("twod12", "saveCard");
  const row = st?.rows[idx];
  if (!row || row.result) return;
  if (!chainLetsSave(msg.getFlag?.("twod12", "chainRun"), row)) return;
  const actor = (await fromUuid(row.uuid))?.actor;
  if (!actor?.isOwner) return ui.notifications.warn("Only the owner of that token can roll its save.");
  const cfg = st.cfg, key = cfg.attr, mod = actor.system.attributes[key] ?? 0;
  // v0.0.498 (Pass 3): Save modifiers (Vulnerable, Cover, Nonlethal, Caster's Banes) appear as named toggleable chips with live breakdown.
  const fromList = msg.getFlag?.("twod12", "action")?.traits ?? cfg.fromTraits ?? [];
  await saveInterrupts(msg, actor, cfg, fromList);   // v0.0.736 (Unbound Mind): before the roll dialog reads its modifiers
  const tierPreview = cfg.tiers ? { t1: cfg.tiers.t1 ?? "", t2: cfg.tiers.t2 ?? "", t3: cfg.tiers.t3 ?? "" } : null;
  const doomed = unconsciousDoom(actor, key, "Save");
  const row0 = await liveRow(st, row), extraMods = saveExtraMods(cfg, row0);   // v0.0.748: the row read when the dialog opens...
  const data = await askRoll(actor, {
    title: `${TWOD12.attributes[key]} Save: ${actor.name}`,
    heading: `${TWOD12.attributes[key]} Save`, noRollMode: true,   // v0.0.653: its result is written on the Save card: no roll mode
    attrKey: key,
    traits: new Set([...(cfg.traits ?? []), key, "__save"]),
    from: fromList.length ? new Set(fromList) : null,
    tiers: tierPreview,
    extraMods,
    defaults: {
      dc: cfg.dc,
      mod: cfg.adj,
      boons: 0,
      banes: 0,
      ...(doomed ? { doomed: true, doomedWhy: `${doomStatus(actor) || "Unconscious"}: all your Rolls are Doomed`, doomedLabel: `${doomStatus(actor) || "Unconscious"} (Doomed)` } : {})
    }
  });
  if (!data) return;
  // v0.0.748: ...and again when Roll is clicked: a row's modifier keeps its tick from the dialog, with what it gives now; one new since the
  // dialog opened counts (its Effect came on the creature in between)
  const extraNow = saveExtraMods(cfg, await liveRow(st, row)), seen = new Set(extraMods.map(x => String(x.id)));
  const fxm = resolveModifiers(actor, [...(data.fx ?? []), ...extraNow.filter(x => x.match && !seen.has(String(x.id))).map(x => x.id)], extraNow);
  const manB = Number(data.boons) || 0, manN = Number(data.banes) || 0, dc = Number(data.dc) || cfg.dc;
  // v0.0.533: the sources that made the Save Favored or Doomed, by name, for the card's written sum (actions.mjs stateSources)
  const stSrc = stateSources(data.favored === "on" || fxm.favored ? [...(fxm.favBy ?? []), ...(data.rd?.shared?.favored ?? [])] : [], data.doomed === "on" || fxm.doomed ? [...(fxm.doomBy ?? []), ...(data.rd?.shared?.doomed ?? [])] : []);
  const chk = await performCheck({ mod, boons: fxm.boons + manB, banes: fxm.banes + manN, dc, adj: Number(data.mod) || 0, adjLabel: adjLabelOf(data), favored: data.favored === "on" || fxm.favored, doomed: data.doomed === "on" || fxm.doomed, sources: [...fxm.sources, ...stSrc], manualBoons: manB, manualBanes: manN });
  expireOnUse(actor, new Set(["__save", ...(cfg.traits ?? []), key]), new Set(), { rolled: true, rollOnly: true, from: fromList.length ? new Set(fromList) : null, tier: Number(chk.tier) || null, crit: !!chk.crit }).catch(() => {});   // v0.0.458: a Bane "on its next roll" is spent by a Save or a Check too
  // v0.0.532 (playtest 11: a Save Action that hurts nobody wrote no line): each creature's Save and its Tier go to the Encounter Log
  try { const { logSave } = await import("./enclog.mjs"), LF = await import("./logfacts.mjs"); const fa = msg.getFlag?.("twod12", "action"); logSave(actor, { label: `${TWOD12.attributes[key]} Save`, src: LF.sourcesOf(chk), total: chk.total, dc, tier: chk.tier, action: (() => { try { const a0 = fa?.actorUuid ? fromUuidSync(fa.actorUuid) : null; return (a0?.actor ?? a0)?.items?.get?.(fa.itemId)?.name ?? ""; } catch (e) { return ""; } })() }); } catch (e) { console.warn("twod12 | the Save's log line", e); }
  await saveOfAction(msg, actor, chk);
  // The damage of the tier rolled is calculated right away and every die (check and damage) is thrown at once.
  const parts = parseParts(cfg.tiers[`t${chk.tier}`]);
  // Several Targets: the damage of a Tier is rolled once, by the first creature on that Tier, and every other creature on it takes the same.
  const shared = st.tierDmg?.[`t${chk.tier}`] ?? null;
  const { comps, rolls } = shared ? { comps: shared.map(c => ({ ...c })), rolls: [] } : st.cc ? { comps: unrolledComps(parts.damage, cfg.nonlethal), rolls: [] } : await rollParts(parts.damage, cfg.nonlethal);   // v0.0.756: cc: its Damage button rolls it
  const saveAnim = buildRollAnim(chk, { title: `${TWOD12.attributes[key]} Save`, modLabel: TWOD12.attributes[key] ?? "Modifier", dc, actorUuid: actor?.uuid ?? "" });
  await showDice([...chk.rolls, ...rolls]);
  // v0.0.748 (Lucas: "Effects are being placed before Dice so Nice animations finish"): the Tier's Effects wait for the roll's animation too
  if (saveAnim) await emitRollAnim(saveAnim);
  if (st.cc) {   // v0.0.283: the new Save card: the result is drawn on the card; the damage waits for its Damage button (effects with no damage land now)
    chk.dcLabel = "DC";
    const r = ccRowOf(chk, actor.name, row.uuid, TWOD12.attributes[key]);
    if (!comps.length) await giveSaveTier(cfg, chk.tier, actor, msg);   // v0.0.418 (playtest 5): with damage, they ride on the Damage button when it lands
    const result = { total: chk.total, tier: chk.tier, crit: !!chk.crit, row: r, ccComps: comps.map(c => ({ pool: c.pool, sub: c.sub, nl: c.nl, total: c.total, formula: c.formula, dice: c.dice, kind: c.kind ?? "D" })), tierDmg: shared || needsRoll(comps) ? null : comps };   // v0.0.784: crit, the saver's own (Q4)
    if (game.user.isGM || msg.isAuthor) await storeSaveResult(msg.id, idx, result);
    else game.socket.emit("system.twod12", { type: "saveResult", messageId: msg.id, idx, result });
    return true;
  }
  const bits = [], extras = [];
  let amount = null;
  let dealt = null;   // v0.0.320: Resist / Weak / Immune; v0.0.432: the riders happen whatever damage is dealt (Ch. 1 Riders)
  if (comps.length) { dealt = await dealDamageEx(actor, comps, { tick: { tier: chk.tier, save: true, action: msg?.id ?? "" } }); bits.push(dealt.text); amount = comps.reduce((s, c) => s + c.total, 0); }   // the Bestiary's rebuild: a Minion's ticks by its own Save
  bits.push(...parts.texts); extras.push(...parts.texts);
  for (const n of (await giveSaveTier(cfg, chk.tier, actor, msg)).effects) { bits.push(`\u2726 ${n}`); extras.push(`\u2726 ${n}`); }
  const tip = `${TWOD12.attributes[key]} ${sgn(mod)}${chk.adj ? `, modifier ${sgn(chk.adj)}` : ""}: 2d12 ${chk.d1.join("+")} + ${chk.d2.join("+")}${chk.bo ? `, +${chk.bo} Boon${chk.bo === 1 ? "" : "s"}` : ""}${chk.ba ? `, \u2212${chk.ba} Bane${chk.ba === 1 ? "" : "s"}` : ""}${chk.five ? `, 5 b/b: ${chk.five === "favored" ? "Favored" : "Doomed"}` : ""}${chk.doubles ? ", doubles" : ""} = ${chk.total} vs DC ${dc} (${saveLabels(dc)[chk.tier - 1]})${comps.length ? `. Damage: ${comps.map(c => `${c.formula} [${c.dice.map(d => d.results.join("+")).join(" ")}] = ${c.total}`).join("; ")}` : ""}`;
  const result = {
    total: chk.total, tier: chk.tier, crit: !!chk.crit, tip, dmg: bits.join("; "), amount, extra: extras.join("; "), tierDmg: shared ? null : comps,
    dice: { d1: chk.d1, d2: chk.d2, boon: chk.boonFaces, bane: chk.baneFaces, doubles: chk.doubles, dmg: comps.flatMap(c => c.dice.map(d => ({ d: d.faces, faces: d.results, formula: c.formula, pool: c.pool, sub: c.sub }))) }
  };
  if (game.user.isGM || msg.isAuthor) await storeSaveResult(msg.id, idx, result);
  else game.socket.emit("system.twod12", { type: "saveResult", messageId: msg.id, idx, result });
  return true;
}

/** @Boon: put boons or banes on the next matching roll of the card's targets (or of the user, with self:yes). v0.1.55: vs:target: on the user's next one against each target. */
async function boonFlow(cfg, ctx = {}) {
  const f = ctx.message?.getFlag?.("twod12", "action");
  let src = ctx.actor ?? null;
  if (!src) try { src = f?.actorUuid ? await fromUuid(f.actorUuid) : null; } catch (e) { /* not loaded */ }
  src ??= canvas.tokens?.controlled[0]?.actor ?? game.user.character ?? null;
  let actors;
  if (cfg.self) actors = src ? [src] : [];
  else {
    const list = ctx.targets?.length ? ctx.targets : (f?.targets ?? []);
    const fromCard = list.map(t => { try { const d = fromUuidSync(t.uuid); return d?.documentName === "Actor" ? d : d?.actor ?? null; } catch (e) { return null; } }).filter(Boolean);
    actors = fromCard.length ? fromCard : [...game.user.targets].map(t => t.actor).filter(Boolean);
  }
  const aims = cfg.vs === "target" && !cfg.self ? actors.filter(a => a !== src) : null;
  if (aims) actors = src && aims.length ? [src] : [];
  wentTo(ctx, actors);
  if (!actors.length) return ui.notifications.warn(cfg.self ? "Select your token first." : "Target a creature first.");
  const origin = { ...originInfo(src?.uuid ?? null), ...echoRounds(chipEcho(ctx)), ...safeOnly(chipSafe(ctx)), cause: chipCause(ctx, src) };
  // v0.0.781 (the new Stacking): the Boon is its card's effect (its Rules name), so two different cards' Boons both count, one card's once
  let card = null;
  try { card = f?.itemId ? (src?.items?.get?.(f.itemId) ?? null) : (ctx.item ?? null); } catch (e) { card = null; }
  const slug = card ? actionSlugOf(card) : toSlug("effect", origin.cause?.actionName ?? "");   // v0.1.55: on a damage or Save card, its Action's name
  for (const a of actors) for (const aim of aims ?? [null]) await applyBoonEffect(a, { ...cfg, ...(slug ? { slug } : {}), ...(aim ? { aim: aim.uuid } : {}) }, origin);
  ui.notifications.info(`${actors.map(a => a.name).join(", ")}: ${cfg.name || "effect"} applied.`);
}
