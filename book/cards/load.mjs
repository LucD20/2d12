// The cards (book/cards/*.json) for Node: the Foundry build (tools/content.mjs, tools/gen-basic.mjs) and the ruler (book/ruler/spec.mjs).
// One source per card; the format: book/cards/README.md. No dependency.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const CARDS_DIR = path.dirname(fileURLToPath(import.meta.url));

/**
 * The set-aside cards (the cleanup audit, 2026-11-26): set-aside/*.json (the placeholder weapons' Techniques, the Talents set aside in the book,
 * Opportunity Attack). No live build shows them: they are read only for the checks (a name written twice, the book's set-aside list) and as the
 * fixtures of the tests (content.mjs deprecatedDocs, foundry/deprecated/) and the frozen ruler, each asking for them with { setAside: true }.
 */
export const SET_ASIDE_DIR = "set-aside";
const readFile = (dir, f, label) => {
  try { return JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); }
  catch (e) { throw new Error(`${label}: ${e.message}`); }
};
/**
 * Every card of every file, in file order (each knows its `_file`). Throws on a card with no name or a name written twice, the set-aside
 * files' names included. With { setAside: true } the set-aside cards are returned too, each in its file's place (`_file` "set-aside/<file>").
 */
export function loadCards(dir = CARDS_DIR, { setAside = false } = {}) {
  const out = [], seen = new Map(), aside = path.join(dir, SET_ASIDE_DIR);
  const files = fs.readdirSync(dir).filter(f => f.endsWith(".json")).map(f => ({ f, label: f, from: dir }));
  if (fs.existsSync(aside)) files.push(...fs.readdirSync(aside).filter(f => f.endsWith(".json")).map(f => ({ f, label: `${SET_ASIDE_DIR}/${f}`, from: aside, aside: true })));
  files.sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : 0));
  for (const { f, label, from, aside: isAside } of files) {
    const data = readFile(from, f, label);
    for (const c of data.cards ?? []) {
      if (!c.name) throw new Error(`${label}: a card has no name`);
      if (seen.has(c.name)) throw new Error(`${label}: the card "${c.name}" is also in ${seen.get(c.name)}`);
      seen.set(c.name, label);
      if (!isAside || setAside) out.push({ ...c, _file: label });
    }
  }
  return out;
}
/** Is this card one of set-aside/? */
export const isSetAside = c => String(c?._file ?? "").startsWith(`${SET_ASIDE_DIR}/`);

export const isReaction = c => Boolean(c.interrupt || c.trigger);
export const hasVersions = c => Array.isArray(c.versions) && c.versions.length > 0;
/** "damage; effect text" -> [damage, text] (the first ";" splits; a cell with no damage is all text). */
export const splitTier = t => { const i = t.indexOf(";"); return i < 0 ? [t.trim(), ""] : [t.slice(0, i).trim(), t.slice(i + 1).trim()]; };
/** Does this text read as damage the book writes ("0", "[B] 1[W] + [Mod] + [M] 1d6 Ho", "[B] [Mod] Pi")? */
// v0.0.407 (pack "Stage 0 in Foundry"): a die can be written with ! (1d4!: it explodes)
// v0.0.809 (the auto test rules-harrying on v0.0.807): each term can carry its own subtype ("[V] 1d4! Pi + [R] 1d4! Ps"), not only the last
const DMG_TERM = String.raw`(\[(B|M|V|R)\]\s*)?(\d*\[[WD]\]|\[Mod\]|\d+d\d+!?|\d+)(\s+(Ac|Bl|Co|El|Fi|Fo|Ho|Pi|Ps|Sl|Th|Un))?`;
const DMG_RE = new RegExp(String.raw`^(0|-|${DMG_TERM}(\s*\+\s*${DMG_TERM})*)$`);
export const isDamage = t => DMG_RE.test(t.trim());
/** The book's [[links]] to their label (Foundry and the ruler have no links). */
export const stripLinks = s => String(s ?? "").replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2").replace(/\[\[([^\]]+)\]\]/g, "$1");
/** The book's **bold** to plain text. */
export const stripBold = s => String(s ?? "").replace(/\*\*(.+?)\*\*/g, "$1");

/* ------------------------------------------------------------------ the Structure (2026-11-16) for Foundry (pack F2, v0.0.409) */
// The book draws stage0/*.json itself (cards.py). Foundry reads a class's Structure cards once its Foundry pass is done (FOUNDRY_STRUCTURE): each
// is turned into the old card shape below (versions, tiers, effects, vs, interrupt / trigger, setup, notes), so cardgen.mjs builds the item as
// before. The class's old file stays for the ruler (spec.mjs reads loadCards: the ruler's builds are written on the old cards until its own pass).
export const STRUCTURE_DIR = "stage0";
/**
 * v0.0.412 (pack F3 part 2): a Structure file laid OVER an old file: its cards replace the old cards of the same name, its new names are added,
 * and the old file's other cards stay, but the ones listed in `drop` (the gear: the two bows' and the two swords' Techniques; the placeholder
 * weapons keep theirs).
 */
export const FOUNDRY_OVERLAY = { "set-aside/gear.json": { file: "gear.json", drop: ["Skirmish Shot", "Heartseeker", "Guarded Cut", "Reaping Sweep"] },
  "set-aside/talents.json": { file: "talents-pt.json" },   // pack TALENTS-PT (2026-11-20): the four playtest Talents (Ricochet takes the old Talent's place)
  // the Bestiary's rebuild (2026-11-25, book/bestiary-design.md): a rebuilt creature's cards (stage0/bestiary.json, each with its `npc`); its old cards
  // leave Foundry and stay in ../bestiary.json as the fixtures of the tests that exercised their machinery (content.mjs OLD_CLASS_DOCS)
  // (the Goblin Sneak's, the Grave Wisp's and the Ogre Chieftain's old cards too, 2026-11-25: the Foundry pass of the four playtest creatures)
  "bestiary.json": { file: "bestiary.json", drop: ["Cleaver", "Brutal Swing", "Avenge Kin", "Rusty Knife", "Dirty Trick", "Chilling Touch", "Dread Whisper", "Club", "Overhead Smash", "Ground Slam", "Rally the Tribe", "Low Blow"] } };   // v0.0.678: Low Blow, the deprecated Bandit Thug's card, leaves for the Scoundrel's
/** The Structure files Foundry reads in the place of the old file's cards (the whole old file leaves Foundry). */
export const FOUNDRY_STRUCTURE = { "paladin.json": "paladin.json", "archer.json": "archer.json", "sorcerer.json": "sorcerer.json", "spells.json": "spells.json", "combat-talents.json": "combat-talents.json", "folk.json": "folk.json", "skill-talents.json": "skill-talents.json", "scoundrel.json": "scoundrel.json" };   // v0.0.678: the Scoundrel (its Foundry pass, version 2)   // v0.0.663: the four Skill Talents (book, Chapter 11)   // v0.0.658: the folk features (book, Chapter 11)   // v0.0.604: the Sorcerer (Fire Bloodline) and the first spells (new files: no old file to replace)   // v0.0.411 (pack F3): the Archer too
const costAp = cost => { const m = String(cost ?? "").match(/(\d+)/); return m ? Number(m[1]) : 0; };
/** The lines of a body ([{ label, text }]) sorted into the old card's fields (pure). */
export function readBody(lines = []) {
  const o = { tiers: [null, null, null], or: null, effects: [], notes: [], rules: [], text: [], seq: [] };   // seq: the Effect and Special lines in their order
  // v0.0.419 (card-structure.md, A1): a Special written above the Attack or Save line says how the roll is made: it stays above it (a labeled line)
  const rollAt = lines.findIndex(x => ["Attack", "Save"].includes(String(x?.label ?? "").trim()));
  // v0.0.429 (CARD-ONE step 6): an Effect written above the roll stays above it (Rebuke, Reckoning, Hit and Run)
  const effAt = lines.findIndex(x => String(x?.label ?? "").trim() === "Effect");
  if (rollAt >= 0 && effAt >= 0 && effAt < rollAt) o.effectFirst = true;
  for (const [i, { label, text }] of lines.entries()) {
    const l = String(label ?? "").trim(), t = String(text ?? "").trim();
    // v0.0.613 (card-structure part 3, revised 2026-12-02): a costlier Version that writes what it adds ("As the 2 AP Version, with ...")
    if (!l && /^As the \d+ AP Version\b/i.test(t)) { o.adds = t; o.base = Number(t.match(/\d+/)[0]); continue; }
    if (l === "Special" && rollAt >= 0 && i < rollAt) { o.rules.push(`**Special:** ${t}`); (o.lines ??= []).push({ label: l, text: t }); continue; }
    let m;
    if (l === "Attack") o.vs = /Ward Defense/i.test(t) ? "WD" : /Armor Defense/i.test(t) ? "AD" : t.replace(/^.*?vs\.\s*/i, "");
    else if (l === "Save") o.vs = `${t} Save`;
    else if ((m = l.match(/^Tier ([123])$/))) o.tiers[Number(m[1]) - 1] = t;
    else if ((m = l.match(/^Tier ([123]) or ([123])$/))) o.or = { tiers: [Number(m[1]), Number(m[2])], text: t };
    else if (l === "Critical") o.critical = t;   // v0.0.411 (Quick Shots, Volley): the Version's Critical
    else if (l === "Bloodied") o[rollAt >= 0 && i < rollAt ? "bloodiedBefore" : "bloodied"] = t;   // core rework batch 3: Structure cards' Bloodied / Strained lines
    else if (l === "Strained") o[rollAt >= 0 && i < rollAt ? "strainedBefore" : "strained"] = t;
    else if (l === "Bloodied/Strained") o[rollAt >= 0 && i < rollAt ? "eitherBefore" : "either"] = t;   // v0.0.678 (E9, Low Blow)
    else if (l === "Effect") { o.effects.push(t); o.seq.push(t); }
    else if (l === "Interrupt") o.interrupt = t;
    else if (l === "Trigger") o.trigger = t;
    else if (l === "Setup") o.setup = t;
    else if (l === "Requirement") o.requirements = t;
    else if (l === "Prerequisite") o.prerequisites = t;
    else if (l === "Passive") o.text.push(t);
    else if (l === "Special") { o.notes.push(t); o.seq.push(`Special: ${t}`); }
    else { o.rules.push(l ? `**${l}:** ${t}` : t); (o.lines ??= []).push({ label: l, text: t }); }   // v0.0.411: the labeled line itself too (the card draws it)
  }
  return o;
}
/** A body's tiers as the old three cells: the Tier lines, or "Tier 1 or 2" on two of them and "No effect." on the third; null: no tiers. */
const tierCells = b => {
  if (b.tiers.every(x => x == null) && !b.or) return null;
  // a cell that is only damage drops the Structure's final period ("[R] 1d6 Ho." is the old "[R] 1d6 Ho")
  const cell = t => { const m = String(t).match(/^(.*?)\.\s*$/); return m && isDamage(m[1]) ? m[1] : t; };
  return [1, 2, 3].map(n => cell(b.tiers[n - 1] ?? (b.or?.tiers.includes(n) ? b.or.text : "No effect.")));
};
/**
 * A Structure card as an old card (pure): `structure: 2` cards of stage0/. A block is a Version ("1 AP", "2R") or a Mode (any other heading: the
 * Version's `mode` is its name, with the block's own traits, Distance, Target and roll as `modeTraits`, `modeDistance`, `modeTargets`, `modeVs`).
 * The card's `foundry` stays; a block's `foundry` is its Version's. `foundry.tiers` (a card or a block) replaces the tier cells Foundry reads
 * (Smite: the book's "your Smite dice" as dice Foundry rolls); a one-Version card writes its Version's extras in `foundry.version`.
 */
export function fromStructure(c) {
  const top = readBody([...(c.body ?? []), ...(c.after ?? [])]), passive = String(c.cost ?? "").trim() === "Passive" && !c.foundry?.trigger;   // v0.0.887: a Feature with a trigger goes off by itself: an Action Foundry uses (moment.mjs isAutoFeature)
  const out = { name: c.name, category: c.category, level: c.level, flavor: c.flavor, traits: c.traits ?? [], structure: 2, _file: c._file };
  for (const k of ["frequency", "escalation", "ranks", "distance", "area", "target", "foundry", "ruler", "book", "weapon", "armor", "mastery", "talent", "npc"]) if (c[k] !== undefined) out[k] = c[k];
  { const x = String(c.cost ?? "").split("\u00b7").map(p => /^\s*X\s+(.+?)\s*$/.exec(p)).find(Boolean); if (x) out.xCost = { name: x[1], least: Number(JSON.stringify(c.body ?? []).match(/Choose X \(at least (\d+)\)/i)?.[1]) || 1 }; }   // v0.1.37 (Veiled Cast: "1 AP · X Surge")
  { const sg = Number(String(c.cost ?? "").match(/(\d+)\s*Surge\b/i)?.[1] ?? 0); if (sg > 0) out.surgeCost = sg; }   // v0.0.862 (Party 1, Frays of Sleep: "2 AP · 1 Surge"): the Surge it spends (cardgen: each Version's)   // v0.0.412: a Technique's weapon; v0.0.721: an Armor Reaction's armor
  for (const k of ["vs", "interrupt", "trigger", "setup", "requirements", "prerequisites", "bloodied", "strained", "bloodiedBefore", "strainedBefore", "either", "eitherBefore"]) if (top[k] !== undefined) out[k] = top[k];
  if (top.rules.length) out.rules = top.rules.join(" ");
  if (top.lines?.length) out.lines = top.lines;   // v0.0.411: the card's own labeled lines before the roll (Judged, Smite dice)
  if (top.notes.length) out.notes = top.notes.join(" ");
  if (c.overcast) out.overcast = c.overcast;   // v0.0.952: a spell's Overcast is data; the book (cards.py) and Foundry (magic.mjs) write its line from it
  if (passive) {
    out.text = [...top.text, ...top.effects].join(" ");
    // v0.0.663 (the Skill Talents): a passive card's paragraphs kept apart, and its Tier lines (a Check it lets you make), for a Talent's description
    if (top.text.length + top.effects.length > 1) out.paras = [...top.text, ...top.effects];
    if (top.tiers.some(x => x != null)) out.tierLines = top.tiers.map((t, i) => t == null ? null : { label: `Tier ${i + 1}`, text: t }).filter(Boolean);
    return out;
  }
  const version = (b, ap, extra = {}) => {
    const v = { ap, ...extra };
    const cells = b.foundry?.tiers ?? tierCells(b);
    if (cells) v.tiers = cells;
    // v0.0.411: the Effect lines are the Version's effects; a block's Special lines its `special` (the card draws each under its label)
    const eff = b.seq ? b.seq.filter(t => !t.startsWith("Special: ")) : b.effects, sp = b.seq ? b.seq.filter(t => t.startsWith("Special: ")).map(t => t.slice(9)) : [];
    if (eff.length) v.effects = eff.join(" ");
    if (sp.length) v.special = sp.join(" ");
    if (b.critical) v.critical = b.critical;
    if (b.or?.tiers?.length === 2 && !(b.foundry?.tiers)) v.orTiers = b.or.tiers.join("");   // v0.0.426: "Tier 2 or 3" as written (the card draws one line)
    // v0.0.429 (CARD-ONE step 6): the Tiers the card writes (Circling Shot has no Tier 1 line); the effect written above the roll
    const written = [1, 2, 3].filter(n => b.tiers?.[n - 1] != null || b.or?.tiers?.includes(n));
    if (written.length && written.length < 3 && !(b.foundry?.tiers)) v.tiersWritten = written.join("");
    if (b.effectFirst) v.effectFirst = true;
    if (b.foundry) { v.foundry = { ...b.foundry }; delete v.foundry.tiers; if (!Object.keys(v.foundry).length) delete v.foundry; }   // its tiers are the Version's tiers now
    return v;
  };
  const blocks = c.blocks ?? [];
  if (!blocks.length) {
    // one Version: its Specials are the card's notes (after the table); the card's foundry.version is the Version's foundry block
    const v = version({ ...top, seq: top.effects, foundry: c.foundry?.version }, costAp(c.cost));
    if (c.overreach) v.extraLines = [...(v.extraLines ?? []), { label: "Overreach", text: `**${c.overreach.cost}:** ${c.overreach.text}` }];   // v0.1.31: the card's Overreach line, as the book writes it (cards.py overreach_text)
    out.versions = [v];
    return out;
  }
  // v0.0.613: an Area that changes with the cost sits on each block (Burning Ground's 1 / 2 Burst): the card's Area is the blocks' sizes
  if (!out.area && blocks.some(bl => bl.area)) { const am = blocks.map(bl => String(bl.area ?? "").match(/^(\d+)\s+(.+)$/) ?? String(bl.area ?? "").match(/^(Line|Cone)\s+(\d+)$/)?.map((x, i, m) => [x, m[2], m[1]][i])); if (am.every(Boolean) && new Set(am.map(x => x[2])).size === 1) out.area = `${am.map(x => x[1]).join(" / ")} ${am[0][2]}`; }
  const parsed = blocks.map(bl => readBody(bl.body));
  // v0.0.968 (Heat Haze asked for a Body Save): an Attack or Save line written inside an AP block is the card's, when the card has none above its blocks
  if (out.vs === undefined) {
    const vs = [...new Set(parsed.filter((b, i) => /^\d+\s*(AP|R)$/i.test(String(blocks[i].heading ?? "").trim())).map(b => b.vs).filter(Boolean))];
    if (vs.length > 1) throw new Error(`${c._file ?? ""}: "${c.name}": its Versions roll against ${vs.join(" and ")}, and Foundry reads one for the card`);
    if (vs.length) out.vs = vs[0];
  }
  const STATE_KEYS = ["bloodied", "strained", "bloodiedBefore", "strainedBefore", "either", "eitherBefore"];
  // v0.0.678 (Lucas: "Teach foundry"; Get Under Its Skin's Strained line sits in its 2 AP block): a Version block's own Bloodied / Strained line is the
  // card's (a costlier block "As the N AP Version" has it too); a card's own line wins
  for (const b of parsed) for (const k of STATE_KEYS) if (b[k] !== undefined && out[k] === undefined) out[k] = b[k];
  out.versions = blocks.map((bl, bi) => {
    let b = parsed[bi]; const h = String(bl.heading ?? "").trim(), m = h.match(/^(\d+)\s*(AP|R)$/i);
    // v0.0.613: "As the N AP Version, ...": the N AP block's roll, Tiers, Critical and Effects are this one's too (its own lines added; its
    // foundry.tiers, when the Tiers change, are written resolved); the block's book lines are kept as `face` for the card
    let face = null, extraLines = [];
    if (b.adds) {
      const bi0 = blocks.findIndex(x => String(x.heading ?? "").trim().match(/^(\d+)/)?.[1] === String(b.base));
      if (bi0 < 0 || bi0 === bi) throw new Error(`${c._file ?? ""}: "${c.name}", block "${h}": "As the ${b.base} AP Version" names no other block`);
      const b0 = parsed[bi0];
      face = (bl.body ?? []).map(x => ({ label: String(x.label ?? ""), text: String(x.text ?? "") }));
      extraLines = (b.lines ?? []).filter(x => x.label);
      b = { ...b0, ...b, tiers: b.tiers.some(x => x != null) ? b.tiers : b0.tiers, or: b.or ?? b0.or, critical: b.critical ?? b0.critical, seq: [...b0.seq, ...b.seq], effects: [...b0.effects, ...b.effects], lines: [] };
    }
    // v0.0.426 (the audit's gap): a Special above the roll inside a block isn't carried to Foundry (only the card's own is): refuse it rather than
    // drop it silently; write it at the card level, or carry a Version's lines through cardgen first
    if ((b.lines ?? []).some(x => x.label === "Special")) throw new Error(`${c._file ?? ""}: "${c.name}", block "${h}": a Special above the Attack / Save line inside a block isn't read by Foundry yet`);
    const shared = top.tiers.some(x => x != null) || top.or ? { tiers: top.tiers, or: top.or } : {};   // a roll written above the blocks is every block's
    const merged = { ...b, ...(b.tiers.some(x => x != null) || b.or ? {} : shared), seq: [...top.effects, ...b.seq], foundry: bl.foundry, critical: b.critical ?? top.critical };
    const extra = {};
    if (!m) {
      // pack TALENTS-PT: a [Split] card's "Weapon mode" / "Power mode" is the Split Action's mode (split.mjs: "weapon" / "power"); any other heading an Art's Mode
      const sm = h.match(/^(weapon|power) mode$/i);
      extra.mode = sm && (c.traits ?? []).includes("split") ? sm[1].toLowerCase() : h;
      if (bl.traits?.length) extra.modeTraits = bl.traits;
      if (bl.distance) extra.modeDistance = bl.distance;
      if (bl.target) extra.modeTargets = bl.target;
      if (b.vs) extra.modeVs = b.vs;
    }
    const v = version(merged, m ? Number(m[1]) : costAp(c.cost), extra);
    if (b.setup) v.setup = b.setup;
    if (face) { v.adds = b.adds; v.base = b.base; v.face = face; if (extraLines.length) v.extraLines = extraLines; }
    else if ((b.lines ?? []).some(x => x.label)) v.extraLines = b.lines.filter(x => x.label);   // a block's own labeled line (not Tier / Effect / Special)
    { const own = STATE_KEYS.filter(k => parsed[bi][k] !== undefined && !face); if (own.length) v.ownState = own; }   // v0.0.678: the lines this block writes (drawn in it)
    // v0.0.864 (E4, Elemental Blast's Fire Gate): an Art's Mode that writes a line in other words than the card's first keeps its own text
    if (extra.mode && !face) { const st = Object.fromEntries(STATE_KEYS.filter(k => parsed[bi][k] !== undefined && parsed[bi][k] !== out[k]).map(k => [k, parsed[bi][k]])); if (Object.keys(st).length) v.stateText = st; }
    return v;
  });
  return out;
}
/** The Structure cards of stage0/ (each with structure: 2 and its _file), by file name. */
export function loadStructure(dir = path.join(CARDS_DIR, STRUCTURE_DIR)) {
  const out = {};
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".json")).sort()) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    out[f] = (data.cards ?? []).map(c => ({ ...c, structure: 2, _file: `${STRUCTURE_DIR}/${f}` }));
  }
  return out;
}
/**
 * The cards Foundry builds (pack F2, v0.0.409): loadCards(), with each file of FOUNDRY_STRUCTURE replaced by its Structure file (read through
 * fromStructure). The ruler keeps loadCards(). The set-aside files are laid under it in their old places (so an overlay's card keeps its place)
 * and left out, unless { setAside: true }.
 */
export function loadFoundryCards(dir = CARDS_DIR, { setAside = false } = {}) {
  const all = loadCards(dir, { setAside: true }), st = loadStructure(path.join(dir, STRUCTURE_DIR));
  const out = [], over = new Map();
  for (const [oldFile, o] of Object.entries(FOUNDRY_OVERLAY)) for (const c of st[o.file] ?? []) over.set(c.name, { c, oldFile });
  const dropped = new Set(Object.values(FOUNDRY_OVERLAY).flatMap(o => o.drop ?? []));
  for (const c of all) {
    if (FOUNDRY_STRUCTURE[c._file] || dropped.has(c.name)) continue;
    const o = over.get(c.name);
    if (o && o.oldFile === c._file) { out.push(fromStructure(o.c)); over.delete(c.name); } else out.push(c);
  }
  for (const { c } of over.values()) out.push(fromStructure(c));   // an overlay's new names
  const names = new Set(out.map(c => c.name));
  for (const [oldFile, newFile] of Object.entries(FOUNDRY_STRUCTURE)) for (const c of st[newFile] ?? []) {
    if (names.has(c.name)) throw new Error(`${newFile}: the card "${c.name}" is also in another file`);
    names.add(c.name); out.push(fromStructure(c));
  }
  return setAside ? out : out.filter(c => !isSetAside(c));
}
