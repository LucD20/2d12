// A card of book/cards/*.json to Foundry item data (pack CS, 2026-11-03). Used by tools/gen-basic.mjs (the Basic Actions: module/basic-data.mjs)
// and, from CS-2 on, by tools/content.mjs (the compendium items). The Foundry text of a Version is the book's text (links and bold stripped,
// then convertEffects makes its buttons) plus the card's Foundry-only `append` (buttons the text can't derive, map instructions).
// Data to data: no card is named here; the rules are the ones book/cards/README.md lists.
// The generators read Foundry globals when they load: give them stand-ins (content.mjs does the same; `??=` keeps its own).
globalThis.foundry ??= { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks ??= { on() {} }; globalThis.Combat ??= class {}; globalThis.CONFIG ??= {}; globalThis.game ??= { settings: { get: () => true } };
const { parseTierFull, convertEffects } = await import("../module/gen.mjs");
const { TWOD12 } = await import("../module/config.mjs");   // v0.0.792: the skills, for a card whose roll line names one
const { loadFoundryCards, isReaction, hasVersions, splitTier, isDamage, stripLinks, stripBold } = await import(new URL("../../../book/cards/load.mjs", import.meta.url).href);   // a URL, not a path: a Windows path is not a valid ESM import (v0.0.231)
export const loadCards = loadFoundryCards;
// v0.0.246 (cards 1, Lucas): the book's [[links]] stay links in Foundry. A link to a card of the compendium opens that item (anyone can read it: Hide);
// any other link is a book link (@Book[Heading]{label}: the book's anchor; the Journal import comes later). A Basic Action has no compendium item: a book link.
const CARD_BY_NAME = new Map(loadCards().map(c => [c.name.toLowerCase(), c]));
export function foundryLinks(text) {
  return String(text ?? "").replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, ref, label) => {
    const r = ref.trim(), l = (label ?? r).trim(), c = CARD_BY_NAME.get(r.toLowerCase());
    return c && c.foundry !== false && !c.foundry?.basic ? `{{link:${c.name}|${l}}}` : `@Book[${r}]{${l}}`;   // v0.0.360: a card with no Foundry item (foundry: false) is a book link
  });
}

const FREQ = { "at-will": "atwill", turn: "turn", round: "round", encounter: "encounter", daily: "daily" };
const SUB = { Ac: "Ac", Bl: "Bl", Co: "Co", El: "El", Fi: "Fi", Fo: "Fo", Ho: "H", Pi: "Pi", Ps: "Ps", Sl: "S", Th: "Th", Un: "Un" };
const ATTRS = ["body", "mind", "appeal", "instinct"];

export const frequencyKey = f => { const k = FREQ[String(f ?? "").toLowerCase()]; if (k === undefined) throw new Error(`unknown Frequency "${f}"`); return k; };
export const traitKeys = traits => [...new Set(traits ?? [])].sort();   // v0.0.594: the book's trait words are Foundry's keys (power, projectile, firearm; no map)
/** The book's Distance to the item's: Weapon -> weapon, Reach -> reach, "5 sq." -> "5", none -> "self" for a card whose Target is You (or has none), else "". */
export function distanceKey(c) {
  const t = String(c.distance ?? "").trim();
  if (!t) return !c.target || /^you$/i.test(String(c.target).trim()) ? "self" : "";   // v0.0.728 (Lucas: "Target: You", book Chapter 1)
  if (/^weapon(\s*\((normal|far|maximum) range\))?$/i.test(t)) return "weapon";   // v0.0.427: "Weapon (Normal range)" (an area's placement, areaOf)
  if (/^reach(\s*\(\d+\))?$/i.test(t)) return "reach";   // v0.0.520 (the cleanup audit, B3-075): an NPC card writes its Reach "Reach (1)" / "Reach (2)": the creature's Reach
  if (/^self$/i.test(t)) return "self";
  const m = t.match(/^(\d+)\s*sq\.?$/i);
  return m ? m[1] : t;
}
/** The book's Vs to the item's: AD, WD and a DC -> "" (the traits say which Defense); an Attribute -> its key; "A or B (the one used to roll)" -> roll; "Instinct Save" or "Instinct DC" -> instinct. */
export function vsKey(vs) {
  const t = String(vs ?? "").trim();
  if (!t || /^(AD|WD)$/i.test(t) || /^DC\s*\d+$/i.test(t)) return "";
  if (/^GM DC\b/i.test(t)) return "";   // the rules session of 2026-12-15: Climb's Check, against a DC the GM sets (usually 13)
  if (/^Action DC$/i.test(t)) return "action";   // the core rework B11: Break Free's Check
  if (/^Assess DC$/i.test(t)) return "assess";   // v0.0.655: Assess's Check (the creature's Assess DC: 13, 16 rare)
  if (/\(the one used to roll\)/i.test(t) || /\bor\b/i.test(t)) return "roll";
  const m = t.match(/^(\w+)(?:\s+(?:Save|DC))?$/);   // v0.0.936: "Instinct DC", as the book writes an Attack against an Attribute
  if (m && ATTRS.includes(m[1].toLowerCase())) return m[1].toLowerCase();
  throw new Error(`unknown Vs "${vs}"`);
}

/** The Defense a roll line names when its traits wouldn't give it ("armor" / "ward"), else "": a card's (Heartfire: Power vs. Armor Defense) or a Mode's (Tempest Strike's Power mode). */
export function namedDefense(vs, traits) {
  const w = String(vs ?? "").trim().toUpperCase(), t = traits ?? [];
  if (!/^(AD|WD)$/.test(w)) return "";
  const dflt = t.includes("weapon") ? "AD" : t.includes("power") ? "WD" : t.includes("signature") || t.includes("arms") ? "AD" : "";
  return dflt && dflt !== w ? (w === "AD" ? "armor" : "ward") : "";
}

/** The book's damage of one tier ("[B] 1[W] + [Mod] + [M] 1d6 Ho") to Foundry's tier tokens ("1WB,1d6MH").
 *  A [Weapon] Action adds the Weapon Modifier on Tiers 2 and 3 by itself (actions.mjs attrFrom), so its [Mod] is left out there (not for a Save Action). */
export function tierTokens(dmg, weaponAction, tier) {
  const s = String(dmg ?? "").trim();
  if (!s || s === "0" || s === "-") return "";
  let pool = "B", flat = null;
  const subOf = {};   // v0.0.426: a subtype is its own pool's ("[V] 1[W] + [Mod] + [R] 1d6! Ho": the Holy is the Resolve dice's, not the [Mod]'s)
  const tokens = [];
  for (let p of s.split("+").map(x => x.trim()).filter(Boolean)) {
    let m;
    if ((m = p.match(/^\[(B|M|V|R)\]\s*(.*)$/))) { pool = ({ V: "B", R: "M" })[m[1]] ?? m[1]; p = m[2].trim(); }   // pack R-core: [V] Vigor / [R] Resolve are Foundry's B / M pools
    if ((m = p.match(/^(.*?)\s+(Ac|Bl|Co|El|Fi|Fo|Ho|Pi|Ps|Sl|Th|Un)$/))) { subOf[pool] = SUB[m[2]]; p = m[1].trim(); }
    if (p) tokens.push({ p, pool });
  }
  const out = [];
  for (const { p, pool: pl } of tokens) {
    let m;
    const sub = subOf[pl] ?? "";
    if ((m = p.match(/^(\d*)\[W\]$/))) out.push({ k: "w", t: `${m[1] || 1}W${pl}${sub}` });   // pack TALENTS-PT: "[V] 1[W] + [Mod] Co" (Rime Strike): the weapon's damage takes the written type
    else if ((m = p.match(/^(\d*)\[D\]$/))) out.push({ k: "d", t: `${m[1] || 1}D${pl}${sub}` });   // core rework batch 3: [D], the weapon's die on that Tier
    else if (p === "[Mod]") { if (!(weaponAction && tier >= 2)) out.push({ k: "at", t: `Mod${pl}${sub}` }); }
    else if (/^\d+d\d+!?$/.test(p)) out.push({ k: "dice", t: `${p}${pl}${sub}` });   // v0.0.407: a die written with ! explodes
    else if (/^\d+$/.test(p)) flat = { n: p, pool: pl };
    else throw new Error(`can't read the damage "${dmg}" (the part "${p}")`);
  }
  if (flat !== null) { const d = out.find(x => x.k === "dice"); if (d) d.t = d.t.replace(/^(\d+d\d+!?)/, `$1+${flat.n}`); else out.push({ k: "dice", t: `${flat.n}${flat.pool}${subOf[flat.pool] ?? ""}` }); }   // "[B] 1[W] + [Mod] + 4": a flat 4 of its own
  return out.map(x => x.t).join(",");
}

/** The Foundry text of a book text: bold stripped, the links kept (foundryLinks), the buttons convertEffects derives, then the Foundry-only append. */
// v0.0.341 (Lucas: "the buttons aware isn't necessary, just make buttons normally"): the Tier text keeps its buttons; the chain runs by itself too
const fxText = (book, append) => [convertEffects(stripBold(foundryLinks(book ?? ""))).replace(/^(@\w+\[(?:[^\[\]]|\[[^\[\]]*\])*\](?:\{[^}]*\})?)\.$/, "$1"), append ?? ""].filter(Boolean).join(" ");   // a cell that is one button keeps no final period
const appendOf = (v, key) => { const a = v.foundry?.append; if (!a) return ""; if (typeof a === "string") return key === "effects" ? a : ""; return a[key] ?? ""; };

/** One Version of a card as the item's version data. */
export function versionData(c, v, resolve = s => s) {
  // v0.0.520 (the cleanup audit, B2-015): a Version whose roll a button in its Foundry text makes (foundry.byChip: Shake Off's Save, rolled by the
  // Lingering creature with its Lingering's Attributes) is one Effect in Foundry, written in full (foundry.text); the book's Tiers are that button's
  // v0.0.525 (B2-015, Shake Off's face): the book's Save line and three Tiers are kept for the faces (chipRoll, chipTiers: the card model draws them,
  // the Save line ending in the button, foundry.chip); the Use still makes no roll (its Effect text, for the older faces, stays)
  const chip = v.foundry?.byChip && v.tiers?.length === 3 ? { tiers: v.tiers, vs: String(c.vs ?? "").replace(/\s*Save$/, ""), btn: v.foundry.chip ?? "" } : null;
  if (v.foundry?.byChip) v = { ...v, tiers: undefined, critical: undefined };
  // v0.0.426 (the audit: Smite lost its Signature Modifier, Trick Shots' "[V] [Mod]" dealt nothing, Seizing Cut's Tier 2 got one the book doesn't
  // write): a Structure card's [Mod] stays where it is written (Chapter 1: a Modifier is added only where the card writes [Mod]); rollsource.mjs adds
  // none for it. The old cards keep the old way (the Weapon Modifier added from Tier 2).
  const weaponAction = (c.traits ?? []).includes("weapon") && !(c.traits ?? []).includes("save") && !c.structure;   // a Save Action's tiers are the target's result: its [Mod] stays explicit
  const fx = { all: [] };
  // v0.0.265: an entry can be { "uuid": "{{fx:X}}", "mode": "conditional" } (the damage card's Effects button applies it: Deathmark's shot when the target goes Down)
  for (const k of Object.keys(v.foundry?.fx ?? {})) if (k !== "all") throw new Error(`${c.name}: foundry.fx.${k} is gone (v0.1.65): write @Effect[...|who:targets] in the Tier's text`);
  for (const [k, list] of Object.entries(v.foundry?.fx ?? {})) fx[k] = list.map(u => (typeof u === "object" && u ? { uuid: resolve(u.uuid), mode: u.mode || "auto", ...(u.when ? { when: u.when } : {}), ...(u.duration ? { duration: u.duration } : {}) } : { uuid: resolve(u), mode: "auto" }));
  // v0.0.246 (Lucas): a Version's `foundry.text` is its Foundry text written in full ("As 1 AP, but..." is the book's; Foundry says it all); `foundry.after` the chips that run after the damage.
  const out = { ap: v.ap, noTiers: !v.tiers, t1: [], t2: [], t3: [], x1: "", x2: "", x3: "", effects: resolve(fxText(v.foundry?.text ?? v.effects, appendOf(v, "effects"))), fx };
  if (v.foundry?.after) out.after = resolve(v.foundry.after);
  if (chip) { out.chipRoll = resolve([fxText(chip.vs), chip.btn].filter(Boolean).join(" ")); out.chipTiers = chip.tiers.map(t => resolve(fxText(t))); }
  if (v.requirements) out.requirements = stripLinks(v.requirements);   // v0.0.520 (the cleanup audit, B2-015): a Version's own Requirement (Crawl's 2 AP)
  // v0.0.409 (pack F2, Shield of Faith): replacements in the converted text (a button the book's words can't say: Provoked on the triggering creature)
  for (const [a, b] of v.foundry?.sub ?? []) out.effects = out.effects.split(a).join(resolve(b));
  // v0.0.254 (Lucas): a card's inline Actions are written on its last Version's Foundry text (a link to the item and its line), so the sheet's preview shows them after "you gain the following Action:"
  if (c.inline?.length && v === (c.versions ?? [])[(c.versions ?? []).length - 1]) out.effects += " " + c.inline.map(a => resolve(`{{link:${a.name}|${a.name}}} \u2014 ${[a.cost, a.frequency, a.traits?.length ? `[${a.traits.join(", ")}]` : "", a.interrupt ? `Interrupt: ${a.interrupt}` : "", a.trigger ? `Trigger: ${a.trigger}` : "", a.target ? `Target: ${a.target}` : "", a.effects ? `Effects: ${convertEffects(stripBold(foundryLinks(a.effects)))}` : ""].filter(Boolean).join(" | ")}`)).join(" ");
  // the core rework B11 (Break Free): a book Version with only its Tier 1 and an Effects cell is "Tier 1" + "Tier 2 or 3" (cards.py's label): three tiers here
  if (v.tiers?.length === 1 && v.effects) {
    v = { ...v, tiers: [v.tiers[0], v.effects, v.effects], orTiers: "23" };
    out.effects = ""; out.orTiers = "23";
  }
  if (v.tiers) {
    if (v.tiers.length !== 3) throw new Error(`${c.name}: a Version needs three tiers`);
    v.tiers.forEach((cell, i) => {
      const [d, x] = splitTier(cell);
      let dmg = isDamage(d) ? d : "", text = isDamage(d) ? x : cell.trim();
      const addDM = text.match(/^add\s+(\d*)\[D\]\.?(?:\s*(.*))$/i);
      if (addDM && dmg) { dmg = `${dmg} + ${addDM[1] || 1}[D]`; text = (addDM[2] ?? "").trim(); }
      const r = parseTierFull(tierTokens(dmg, weaponAction, i + 1));
      out[`t${i + 1}`] = r.insts;
      out[`x${i + 1}`] = resolve(fxText(text, appendOf(v, `x${i + 1}`)));
    });
  }
  for (const [a, b] of v.foundry?.sub ?? []) for (const k of ["x1", "x2", "x3"]) if (out[k]) out[k] = out[k].split(a).join(resolve(b));
  // v0.0.334 (Lucas, Rebuke and Skirmish Shot): a Tier's Foundry text written in full (foundry.x1 / x2 / x3), as it is: no buttons made from it
  // (what it does runs by itself after the damage: the Version's foundry.after chain and its Effects)
  for (const n of [1, 2, 3]) if (typeof v.foundry?.[`x${n}`] === "string") out[`x${n}`] = resolve(v.foundry[`x${n}`]);
  if (v.critical) out.critical = resolve(fxText(v.critical, appendOf(v, "critical")));
  if (typeof v.foundry?.critical === "string") out.critical = resolve(v.foundry.critical);   // v0.0.338: the Critical's Foundry text as it is (its effect runs after the damage)
  if (v.mode) out.mode = v.mode;
  if (v.orTiers) out.orTiers = v.orTiers;
  if (v.tiersWritten) out.tiersWritten = v.tiersWritten;   // v0.0.429: the Tiers the card writes (cardmodel.mjs tierLines draws only those)
  if (v.effectFirst) out.effectFirst = true;   // v0.0.429: the Effect written above the roll   // v0.0.426: the card writes "Tier 2 or 3" / "Tier 1 or 2" (cardmodel.mjs tierLines draws one line)
  // v0.0.409 (pack F2): an Art's Mode (a Structure block): its own traits, Distance, Target and roll
  if (v.modeTraits?.length) out.modeTraits = traitKeys(v.modeTraits);
  if (v.modeDistance) out.modeDistance = distanceKey({ distance: v.modeDistance, target: v.modeTargets });
  if (v.modeTargets) out.modeTargets = stripLinks(v.modeTargets);
  if (v.modeVs) out.modeVs = vsKey(v.modeVs) || namedDefense(v.modeVs, [...(c.traits ?? []), ...(v.modeTraits ?? []), ...((c.traits ?? []).includes("split") ? [v.mode] : [])]);
  if (v.foundry?.diceRule) out.diceRule = v.foundry.diceRule;
  if (v.special) out.special = resolve(fxText(v.special));   // v0.0.411: a Structure block's Special
  // v0.0.613 (I9): a Version that writes what it adds (load.mjs fromStructure: adds, base, face); its labeled lines (Afterglow)
  // the face's words stay words (no condition buttons: the Version's own Effects apply them, I7's one button for each thing)
  const faceText = t => resolve(boldHtml(foundryLinks(t ?? "")));
  if (v.adds) { out.adds = faceText(v.adds); out.base = Number(v.base) || 0; out.face = (v.face ?? []).map(l => ({ label: l.label ?? "", text: faceText(l.text) })); }
  if (v.ownState?.length) out.ownState = v.ownState;   // v0.0.678: the Bloodied / Strained lines its block writes (the card model draws them there)
  // v0.0.864 (E4): a Mode's own Bloodied / Strained text (load.mjs stateText), its buttons made as the card's; foundry.sub replaces in it and in the Critical too
  if (v.stateText) out.stateLines = Object.fromEntries(Object.entries(v.stateText).map(([k, t]) => [k, resolve(fxText(t))]));
  for (const [a, b] of v.foundry?.sub ?? []) { if (out.critical) out.critical = out.critical.split(a).join(resolve(b)); for (const k of Object.keys(out.stateLines ?? {})) out.stateLines[k] = out.stateLines[k].split(a).join(resolve(b)); }
  if (v.extraLines?.length) out.extraLines = v.extraLines.map(l => ({ label: l.label, text: faceText(l.text) }));
  if (v.foundry?.areaSize) out.areaSize = v.foundry.areaSize;
  if (v.foundry?.noArea) out.noArea = true;
  if (v.foundry?.noFrequency) out.noFrequency = true;   // v0.0.872: a Version that doesn't count toward the Action's Frequency (Heat Haze's 0 AP toggle)   // v0.0.870 (Lucas, 2026-12-19: "Add it"): a Version that places no Area and acts on its user (Heat Haze's 0 AP)   // v0.0.261 (Consecrated Ground): this version's rounds for the kept area
  // v0.0.426 (the audit: Rescue's Reposition 2 was held within the Paladin's Reach; book, Chapter 3: "Your Reach and the creature's Size don't limit
  // it"): only a card that says so keeps the target within its Reach (Relocate: "must remain within your Reach throughout the whole movement")
  if (!/remain within your Reach/i.test(String(c.requirements ?? ""))) for (const k of ["effects", "x1", "x2", "x3", "critical", "after"]) if (typeof out[k] === "string") out[k] = out[k].replace(/(@Move\[reposition\|[^\]]*?)\|reach:yes/g, "$1");
  return out;
}

/** The book's **bold** to <b> (descriptions are HTML). */
const boldHtml = s => String(s ?? "").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
/** The book's Area ("2 / 3 Emanation", "1 Burst") and Distance ("5 sq.", "Your weapon's normal range") to the item's areaCfg; "Aura N" is a Distance, not an area template. */
export function areaOf(c) {
  const a = String(c.area ?? "").trim();
  if (!a) return null;
  // the Bestiary's rebuild (2026-11-25): the book writes a Line "Line 3" (the shape first): read as "3 Line"; a Cone the same
  const m = a.match(/^(\d+(?:\s*\/\s*\d+)*)\s+(Emanation|Burst|Line)$/i) ?? (() => { const l = a.match(/^(Line|Cone)\s+(\d+(?:\s*\/\s*\d+)*)$/i); return l ? [l[0], l[2], l[1]] : null; })();
  if (!m) return null;   // "Aura 2": the Distance below
  const sizes = m[1].split("/").map(x => Number(x.trim()));
  const cfg = { size: sizes[0], shape: m[2].toLowerCase(), within: 0, targets: "all", center: false, keep: false, rounds: 0 };
  const d = String(c.distance ?? "").trim(), r = d.match(/weapon's (normal|far|maximum) range/i);
  // v0.0.426 (the audit: Volley's and Covering Fire's Burst could be placed at any distance); v0.0.427 (Lucas: "normal range. Put 'Distance: Weapon
  // (Normal range)'"): the card writes which range; a bare "Weapon" on an area is its normal range too
  const wr = d.match(/^weapon\s*\((normal|far|maximum) range\)$/i);
  if (r) cfg.withinRange = r[1].toLowerCase(); else if (wr) cfg.withinRange = wr[1].toLowerCase(); else if (/^weapon$/i.test(d)) cfg.withinRange = "normal"; else if (d) cfg.within = Number(distanceKey(c)) || 0;
  Object.assign(cfg, c.foundry?.areaCfg ?? {});
  return { cfg, sizes };
}
/** The item's system data of a card (an Action). `resolve` turns {{fx:Name}} into the Effect's uuid (content.mjs). */
/** A costed card with no table ("1R" and prose: Opportunity Attack) reads as one Version whose text is the card's text. */
export const versionsOf = c => (hasVersions(c) ? c.versions : c.cost ? [{ ap: Number(String(c.cost).match(/\d+/)?.[0] ?? 0), effects: c.text ?? "", foundry: (c.foundry?.append || c.foundry?.sub) ? { ...(c.foundry?.append ? { append: c.foundry.append } : {}), ...(c.foundry?.sub ? { sub: c.foundry.sub } : {}) } : undefined, ruler: c.ruler?.line }] : []);
/** v0.0.246: a placeholder card (`placeholder: true`: an Action the book hasn't written yet, Hide) is an Action item with no Versions, so links to it open something to read. */
export const isAction = c => hasVersions(c) || Boolean(c.cost) || Boolean(c.placeholder);
export function cardSystem(c, resolve = s => s) {
  if (!isAction(c)) throw new Error(`${c.name}: an Action card needs versions`);
  const area = areaOf(c);
  const aura = /^Aura \d+$/i.test(c.area ?? "");   // v0.0.249 (Lucas): an Aura is the Area line ("Area: Aura 2"), not a Distance
  const sys = { category: c.category, level: c.level ?? c.foundry?.level ?? 0, traits: traitKeys(c.traits), targets: stripLinks(c.target ?? ""), distance: area ? undefined : distanceKey(c), frequency: c.placeholder && !c.frequency ? "" : !c.frequency && (c.foundry?.castingTime || /Feature/.test(String(c.category))) ? "none" : frequencyKey(c.frequency) };   // v0.0.887: a Feature that goes off by itself has no Frequency
  if (sys.distance === undefined) delete sys.distance;   // an Action with an Area places it from its areaCfg (within or the weapon's range)
  if (area) sys.areaCfg = area.cfg;
  if (aura) sys.area = c.area.trim();
  const vs = c.foundry?.vs !== undefined ? c.foundry.vs : vsKey(c.vs); if (vs) sys.vs = vs;
  else if ((c.traits ?? []).includes("save") && (c.versions ?? []).some(v => v.tiers && !v.modeVs)) throw new Error(`${c._file ?? ""}: "${c.name}" is a Save Action and writes no Attribute for it: Foundry would ask for a Body Save`);   // v0.0.968
  // v0.0.613 (playtest 24, B15): a card whose Attack line names a Defense its traits wouldn't give (Heartfire, Fire Bolt: Power vs. Armor Defense)
  else if (namedDefense(c.vs, c.traits)) sys.vs = namedDefense(c.vs, c.traits);   // v0.0.520: foundry.vs, when a button reads the book's Vs. (Shake Off: "")
  if (c.rollLabel) sys.rollLabel = c.rollLabel;   // 2026-12-15: the roll line's label the card writes (Climb: "Athletics Check"), as the book shows it
  // v0.0.792 (book, Chapter 11, in a fight: a skill is added when a card names it, "Athletics Check"): the skill its roll line names
  { const m = String(c.rollLabel ?? "").match(/^(\w+) Check$/), k = m ? Object.keys(TWOD12.skills).find(x => TWOD12.skills[x].label === m[1]) : ""; if (k) sys.skill = k; }
  if (c.escalation) sys.escalation = c.escalation;
  if (c.ranks) sys.ranks = c.ranks;   // v0.0.604: a spell's ranks (its bar)
  if (isReaction(c)) { sys.reaction = true; sys.reactionKind = c.interrupt ? "interrupt" : "trigger"; sys.triggerText = stripLinks(c.interrupt ?? c.trigger); }
  // v0.0.771 (stage 7b): when a Reaction is offered (foundry.trigger: { moment, when }; an Action used as one too: Judge's 0R)
  if (c.foundry?.trigger) sys.trigger = JSON.parse(JSON.stringify(c.foundry.trigger));
  if (c.requirements) sys.requirements = stripLinks(c.requirements);
  if (c.prerequisites) sys.prerequisites = stripLinks(c.prerequisites);
  // the core rework batch 2: the Bloodied and Strained lines (their words become buttons, as an Effect's)
  // v0.0.678 (E9): Bloodied/Strained too; a card's foundry.stateLines.<k> is that line's Foundry text as it is (Needling Word's Strained line)
  for (const k of ["bloodied", "strained", "bloodiedBefore", "strainedBefore", "either", "eitherBefore"]) {
    const fx = c.foundry?.stateLines?.[k];
    if (typeof fx === "string") { sys.stateLines ??= {}; sys.stateLines[k] = resolve(fx); }
    else if (c[k]) { sys.stateLines ??= {}; sys.stateLines[k] = resolve(fxText(c[k])); }
  }
  if (c.setup) sys.setup = typeof c.foundry?.setup === "string" ? resolve(c.foundry.setup) : resolve(fxText(c.setup, c.foundry?.appendSetup));   // pack TALENTS-PT: a Setup's Foundry text written in full (Ricochet's must / still movement)
  const prose = [c.rules, c.notes, ...(c.placeholder ? [c.text] : [])].filter(Boolean).map(t => `<p>${boldHtml(foundryLinks(t))}</p>`).join("");
  if (prose) sys.description = resolve(prose);
  if (c.category === "Basic attack") sys.basicAttack = true;   // an NPC's Basic attack stands in for the Weapon Attack NPCs don't have
  sys.versions = versionsOf(c).map((v, i) => { const d = versionData(c, v, resolve); if (area && i > 0 && area.sizes[i] && area.sizes[i] !== area.sizes[0]) d.areaSize = area.sizes[i]; return d; });
  // v0.0.862 (Party 1, Frays of Sleep): a cost that adds Surge ("2 AP · 1 Surge") is each Version's Surge (actions.mjs pays it on use)
  { const sg = Number(c.surgeCost ?? String(c.cost ?? "").match(/(\d+)\s*Surge\b/i)?.[1] ?? 0); if (sg > 0) for (const d of sys.versions) d.surge = sg; }
  // v0.1.37 (Veiled Cast: "1 AP · X Surge", load.mjs xCost): X is chosen on use; each Version keeps the least it can be (price.mjs xOf)
  if (c.xCost) for (const d of sys.versions) Object.assign(d, { chooseX: true }, c.xCost.name === "Surge" ? { surge: c.xCost.least } : { spends: { uuid: "", name: c.xCost.name, amount: c.xCost.least } });
  // v0.1.15: an Effect as a cost ("2 AP · 3 Fury"): the card's cost, or a Version's own `cost`; the Effect is found by its name (price.mjs)
  versionsOf(c).forEach((v, i) => { const m = String(v.cost ?? c.cost ?? "").split("\u00b7").map(x => /^\s*(\d+)\s+(.+?)\s*$/.exec(x)).find(x => x && !/^(AP|Surge)$/i.test(x[2])); if (m) sys.versions[i].spends = { uuid: "", name: m[2], amount: Number(m[1]) }; });
  if (c.flavor) sys.flavor = c.flavor;
  // v0.0.411 (pack F2, the card's look): a Structure card's labeled lines and Special, for the card (its prose stays the description for the other surfaces)
  if (c.structure) { sys.structure = true; if (c.lines?.length) sys.lines = c.lines.map(l => ({ label: l.label, text: resolve(fxText(l.text)) })); if (c.notes) sys.special = resolve(fxText(c.notes)); }
  // v0.0.429 (CARD-ONE step 6): a Basic Action's rules and notes are its Special lines on the card, as the book draws them (Weapon Attack's above
  // the roll, Steel Yourself's at the end); its description keeps them for the other surfaces
  else if (c.category === "Basic Action") { if (c.rules) sys.lines = [{ label: "Special", text: resolve(fxText(c.rules)) }]; if (c.notes) sys.special = resolve(fxText(c.notes)); }
  if (c.foundry?.rules) { sys.rules = JSON.parse(resolve(JSON.stringify(c.foundry.rules))); }
  if (c.overcast) sys.overcast = { school: [...(c.overcast.school ?? [])], stretches: (c.overcast.stretches ?? []).map(x => ({ surge: x.surge, text: resolve(linkGives(fxText(x.text), x.gives)), tiers: [...(x.tiers ?? [])], gives: x.gives ? resolve(fxText(x.gives)) : "", ...(x.heldLess ? { heldLess: x.heldLess } : {}) })) };   // v0.0.952
  for (const k of ["weaponUse", "weaponNeeds", "noOffhandBane", "castingTime", "automation", "automationNote", "marksTarget", "markKind", "reactionUse", "basicAttack", "basicRating", "modifiers", "reactsTo", "heldDamage", "heldLess", "takesTarget", "heldAction", "heldEffects", "reqFlank", "engagedOk", "bloodRelease", "chainStops"]) if (c.foundry?.[k] !== undefined) sys[k] = k === "heldLess" ? String(c.foundry[k]) : c.foundry[k];   // v0.0.783: chainStops, a [Chain] Action's stop (a when list)
  if (sys.noOffhandBane === undefined && /don't take the off-hand Bane/i.test(String(sys.special ?? ""))) sys.noOffhandBane = true;
  return sys;
}

/** v0.1.36 (Brittle Frost): a stretch whose `gives` is a written chip shows that button in its own words, where the text says the chip's label. */
const linkGives = (text, gives) => { const label = String(gives ?? "").match(/^@\w+\[[^\]]*\]\{([^}]*)\}$/)?.[1]; return label ? text.replace(label, () => gives) : text; };

/**
 * v0.0.249 (Lucas, inline Actions): a card's `inline` list, each as a card of its own (an Action item in the "Inline" folder; the parent's effect
 * carries it with the "inline" setting while it lasts). Written by Lucas as one line: Name — cost | Frequency | [traits] | Interrupt: ... | Effects: ...
 */
export const inlineCards = c => (c.inline ?? []).map(a => ({ name: a.name, category: "Inline Action", flavor: a.flavor, traits: a.traits ?? [], frequency: a.frequency, target: a.target, cost: a.cost, interrupt: a.interrupt, trigger: a.trigger, requirements: a.requirements, text: a.effects, foundry: { img: c.foundry?.img, folder: "Inline", automation: a.automation ?? c.foundry?.automation, automationNote: a.automationNote, append: a.append, inlineOf: c.name, ...Object.fromEntries(["trigger", "reactsTo", "heldDamage"].filter(k => a[k] !== undefined).map(k => [k, a[k]])) }, _file: c._file }));
/** The item's system data of a Feature or Talent card (no Versions): its text is the description (plus the Foundry-only `append`), its automation is canonical rules[]. */
export function featureSystem(c, resolve = s => s) {
  if (isAction(c)) throw new Error(`${c.name}: a Feature card has no versions`);
  const category = String(c.category).replace(/\s*\(Passive\)$/, "");
  const text = [boldHtml(foundryLinks(c.text ?? "")), c.foundry?.append ?? ""].filter(Boolean).join(" ");
  const sys = { category, level: c.level ?? c.foundry?.level ?? 0, description: text ? resolve(`<p>${text}</p>`) : "" };
  if (c.foundry?.rules) { sys.rules = JSON.parse(resolve(JSON.stringify(c.foundry.rules))); }
  if (c.foundry?.actions) sys.actions = c.foundry.actions.map(n => resolve(`{{action:${n}}}`));
  if (c.flavor) sys.flavor = c.flavor;
  for (const k of ["automation", "automationNote", "talents", "choosesOnRest"]) if (c.foundry?.[k] !== undefined) sys[k] = c.foundry[k];   // v0.0.874: choosesOnRest (E13)
  if (/escalation/i.test(category) || c.foundry?.escalationPassive) sys.escalationPassive = true;
  if (c.structure && Number(c.escalation) > 0) sys.escalationRung = Number(c.escalation);   // v0.0.409: a Structure card's rung (2 / 4 / 6)
  return sys;
}

/** The item's system data of a Talent card (`talent` on the card: group, theme, prerequisites, choices as data). A Talent with Versions is also an Action
 *  (cardSystem) that the Talent grants; its description is then the Talent's own `talent.description`, not the Action's text. */
export function talentSystem(c, resolve = s => s) {
  const t = c.talent ?? {};
  const sys = { category: "Talent", level: c.level ?? c.foundry?.level ?? 1, group: t.group ?? "combat" };
  if (t.theme) sys.theme = t.theme;
  if (t.traits) sys.traits = [...t.traits];
  if (t.prereqs) sys.prereqs = t.prereqs;
  if (t.prereqMode) sys.prereqMode = t.prereqMode;
  const text = isAction(c) ? (t.description ?? "") : [boldHtml(foundryLinks(c.text ?? "")), c.foundry?.append ?? ""].filter(Boolean).join(" ");
  // v0.0.663 (the Skill Talents): a passive Talent's paragraphs each in its own <p>, then its Tier lines (the Check it lets you make)
  const paras = !isAction(c) && c.paras ? c.paras.map(p => `<p>${boldHtml(foundryLinks(p))}</p>`).join("") : text ? `<p>${text}</p>` : "";
  const tiers = !isAction(c) && c.tierLines ? `<ul>${c.tierLines.map(l => `<li><strong>${l.label}:</strong> ${boldHtml(foundryLinks(l.text))}</li>`).join("")}</ul>` : "";
  if (paras || tiers) sys.description = resolve(paras + tiers);
  const actions = [...(isAction(c) ? [c.name] : []), ...(c.foundry?.actions ?? [])];
  if (actions.length) sys.actions = actions.map(n => resolve(`{{action:${n}}}`));
  if (t.modifiers) sys.modifiers = t.modifiers;
  if (t.choiceLabel) { sys.choiceLabel = t.choiceLabel; sys.choiceCount = t.choiceCount ?? 1; sys.choiceOptions = (t.choiceOptions ?? []).map(n => resolve(`{{action:${n}}}`)); }
  // v0.0.863: an Action's rules are the Action's (it is granted, above); the Talent carrying them too would apply them twice (Vicious Swing)
  if (c.foundry?.rules && !isAction(c)) { sys.rules = JSON.parse(resolve(JSON.stringify(c.foundry.rules))); }
  if (c.flavor) sys.flavor = c.flavor;
  for (const k of ["automation", "automationNote"]) if (c.foundry?.[k] !== undefined) sys[k] = c.foundry[k];
  return sys;
}

/** A Basic Action as basic.mjs keeps it (the entry of BASIC_ACTIONS): the item's fields plus the key, flat. */
export function basicEntry(c, resolve = s => s) {   // v0.0.683: resolve, {{fx:Name}} (Feint's Boon)
  if (!c.foundry?.basic) throw new Error(`${c.name}: a Basic Action needs foundry.basic (its key)`);
  const s = cardSystem(c, resolve);
  const e = { name: c.name, img: c.foundry.img ?? "icons/svg/sword.svg", frequency: s.frequency, traits: s.traits, targets: s.targets, vs: s.vs ?? "", distance: s.distance };
  if (s.requirements) e.requirements = s.requirements;
  if (s.weaponUse) e.weaponUse = s.weaponUse;
  if (s.rollLabel) e.rollLabel = s.rollLabel;
  if (s.skill) e.skill = s.skill;
  if (s.weaponNeeds) e.weaponNeeds = s.weaponNeeds;
  if (s.description) e.description = s.description;
  if (s.lines) e.lines = s.lines;
  // v0.0.510 (Lucas on v0.0.508: Tumble's Check "should roll against their attribute"): foundry.checkDc "targets": its Checks roll against the targeted
  // creatures' Attribute DC (the highest; 1 Bane for each creature beyond the first: inline.mjs doCheck)
  if (c.foundry?.checkDc === "targets" && e.lines) e.lines = e.lines.map(l => ({ ...l, text: String(l.text ?? "").replace(/@Check\[(\w+)((?:\|[^\]|]*)*)\]/g, "@Check[$1$2|dc:targets]") }));   // v0.0.429 (CARD-ONE step 6): its Specials as the card's lines
  if (s.special) e.special = s.special;
  if (s.reaction) Object.assign(e, { reaction: true, reactionKind: s.reactionKind, triggerText: s.triggerText });   // pack R-core: Opportunity Attack, the basic Reaction
  for (const k of ["trigger", "reactsTo", "heldDamage", "heldLess", "takesTarget", "heldAction", "heldEffects", "chainStops"]) if (s[k] !== undefined) e[k] = s[k];   // v0.0.771 (stage 7b): its trigger
  e.flavor = c.flavor ?? "";
  e.versions = s.versions;
  // v0.0.727 (Lucas, shove-follow: "Is this hard coded btw? It will likely be used more times"): foundry.pushFollow: its Pushes offer the Follow
  // (an Advance as far as the target went, in a straight line toward it: move.mjs pushFlow), as the chip's follow:yes, never by the card's name
  if (c.foundry?.pushFollow) e.versions = e.versions.map(v => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === "string" ? x.replace(/@Move\[pushed((?:\|[^\]|]*)*)\]/g, "@Move[pushed$1|follow:yes]") : x])));
  if (s.automation) e.automation = s.automation;   // v0.0.418 (playtest 5, A5): the card's Bronze / Silver / Gold rating
  return e;
}
