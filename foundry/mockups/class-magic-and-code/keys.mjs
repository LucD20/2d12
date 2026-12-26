// The keys of `system` the item sheets don't show, by type: what the live schema has (schema.mjs, module/data.mjs) less what the sheets edit
// (SHOWN, read by hand from item-sheet.hbs, actionsheet.mjs, fxreaction.mjs, fxsheet.mjs, folksheet.mjs and classsheet.mjs), each in one of three groups:
//   HIDDEN   a setting with no field (or only part of one: `part`)
//   KEPT     what the system or the play writes (never in the code view)
//   OLD      from an earlier version, no card ships it
// A schema key in none of the four throws, so a new key can't be missed. `node keys.mjs` writes hidden-keys.md.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { SCHEMA } from "./schema.mjs";

const list = s => s.trim().split(/\s+/);
const V = "versions[].";
export const SHOWN = {
  action: list(`description slug category level traits targets distance requirements triggerText reaction reactionKind trigger reactsTo heldDamage disruptsMove heldEffects chainStops
    reactionUse reqFlank flavor setup areaCfg.size areaCfg.shape areaCfg.within areaCfg.targets areaCfg.center areaCfg.keep areaCfg.rounds areaCfg.withinRange areaCfg.when prerequisites vs
    frequency escalation overcast.school overcast.stretches marksTarget markKind basicAttack basicRating weaponUse weaponNeeds automation automationNote rules
    ${["ap", "noTiers", "areaSize", "areaRounds", "t1", "t2", "t3", "x1", "x2", "x3", "critical", "effects", "after", "fx.all"].map(k => V + k).join(" ")}`),
  feature: list("description hover flavor actions slug category level talents escalationPassive automation automationNote rules"),
  talent: list("description hover flavor level frequency slug traits actions choiceLabel choiceCount choiceOptions rules group prereqs prereqMode automation automationNote theme"),
  weapon: list("description traits subtype puncture.amount puncture.material range reach thrownRange weaponGroup masteryGroup damage.t1 damage.t2 damage.t3 actions rules"),
  armor: list("description category material bonus ward worn rules"),
  gear: list("description quantity weight cost use rules"),
  effect: list("description slug hoverText isCondition negative hasValue valueOptional maxValue appliedToUser keepsAfterEncounter automation automationNote rules ends ifAppliedAgain where zone"),
  folk: list("description attributes.body attributes.mind attributes.appeal attributes.instinct pickTwo vigor resolve pickHealth speed reach size steadiness flavor features arts rules"),
  // magic.*: mockup 1 gives them their fields
  class: list(`description rallyMod speedMod healthHigh healthLow stepHigh1 stepLow1 stepHigh2 stepLow2 stepHigh3 stepLow3 modHigh modLow modOrder flavor
    magic.paths magic.schools magic.pathsFrom magic.schoolsFrom magic.startPaths magic.startSchools magic.pathOnly
    levels[].sections[].title levels[].sections[].mode levels[].sections[].pick levels[].sections[].items levels[].sections[].pairs`)
};
const S = "levels[].sections[].";
export const HIDDEN = {
  action: {
    "ranks": ["the Path and School ranks a spell needs, on its bar"],
    "skill": ["the skill its Check adds"],
    "rollLabel": ["the name of its roll line on the card"],
    "structure": ["written as the book's cards: no [Mod] is added to a Tier by itself"],
    "lines": ["the card's own labeled lines, before the roll"],
    "special": ["the card's Special line"],
    "stateLines": ["the Bloodied and Strained lines, after the Tiers or before the roll"],
    "engagedOk": ["its [Ranged] roll isn't Doomed while you are Engaged"],
    "noOffhandBane": ["no Bane for the off hand on this [Strike]"],
    "bloodRelease": ["readies the release of its user's bloodline stacks"],
    "areaCfg.ht": ["the Hazardous Terrain its area leaves: entering, turn"],
    [V + "surge"]: ["the Surge this Version spends"],
    [V + "mode"]: ["the name of its Mode (the sheet offers Weapon and Power only)", "part"],
    [V + "modeTraits"]: ["the traits this Mode adds"],
    [V + "modeDistance"]: ["this Mode's Distance"],
    [V + "modeTargets"]: ["this Mode's Target"],
    [V + "modeVs"]: ["what this Mode rolls against"],
    [V + "requirements"]: ["this Version's Requirement"],
    [V + "special"]: ["this Version's Special line"],
    [V + "adds"]: ["what it adds to the Version it builds on"],
    [V + "base"]: ["the AP of the Version it builds on"],
    [V + "face"]: ["the lines the card prints for it, in place of its Tiers"],
    [V + "extraLines"]: ["its own labeled lines, after the Tiers"],
    [V + "ownState"]: ["the Bloodied or Strained line printed under this Version"],
    [V + "stateLines"]: ["this Mode's own Bloodied and Strained lines"],
    [V + "diceRule"]: ["how its dice change: smite, profane or heat"],
    [V + "noArea"]: ["it places no Area and acts on its user"],
    [V + "noFrequency"]: ["it doesn't count toward the Frequency"],
    [V + "chipRoll"]: ["the roll line when a button makes the roll"],
    [V + "chipTiers"]: ["that roll's three Tier texts"],
    [V + "orTiers"]: ["two Tiers on one line: 12 or 23"],
    [V + "tiersWritten"]: ["the Tiers the card prints: 1, 2, 3"],
    [V + "effectFirst"]: ["its Effect is printed above the roll"],
    [V + "fx.t1"]: ["Effects on a Tier 1 (the sheet takes one out, and can't add it)", "part"],
    [V + "fx.t2"]: ["Effects on a Tier 2 (the same)", "part"],
    [V + "fx.t3"]: ["Effects on a Tier 3 (the same)", "part"]
  },
  feature: {
    "choiceLabel": ["the heading of its choice"],
    "choiceCount": ["how many are chosen"],
    "choiceOptions": ["the Actions, Features and Talents to choose from"],
    "choosesOnRest": ["on a Rest its owner chooses a Talent of this category"],
    "escalationRung": ["the Escalation an Escalation Passive starts at"]
  },
  talent: {
    "category": ["the word before its level (Talent)"],
    "requirements": ["its Requirement as text, used when it has no Prerequisites"]
  },
  weapon: {
    "hands": ["the hands it is held with (Generate Weapon writes it)"],
    "subtypes": ["every damage subtype it can deal (Generate Weapon writes it)"],
    "shieldValue": ["the X of Shield X (Generate Weapon writes it)"]
  },
  armor: {}, gear: {},
  effect: { "userIsOrigin": ["it always needs its origin"] },
  folk: { "always": ["the Features every member has, beside the one it chooses"] },
  class: {
    "defensePoints": ["its Defense points at level 1"],
    "category": ["the word under its name (Class)"],
    [S + "kind"]: ["what a section is: items, attr, talent, magic, groups"],
    [S + "category"]: ["the category of a section's Talents"],
    [S + "quick"]: ["the cards Quick build picks"],
    [S + "modes"]: ["the ways to open groups (Dual Gate, Single Gate)"],
    [S + "groups"]: ["the groups to open (Earth, Fire), with what each gives and offers"],
    [S + "pickTitle"]: ["what the chosen cards are called (Spells)"],
    [S + "note"]: ["a line under the groups"]
  }
};
export const KEPT = {
  action: { area: "the Area line, from the Area settings", autoHover: "the hover text, from the rules" },
  feature: { autoHover: "the hover text, from the rules", chosenId: "the Talent chosen on the last Rest" },
  talent: { autoHover: "the hover text, from the rules" },
  weapon: { autoHover: "the hover text, from the rules", wielded: "in hand", hand: "which hand holds it", unloaded: "needs a Reload", dropped: "on the ground" },
  armor: { autoHover: "the hover text, from the rules", dropped: "on the ground" },
  gear: { autoHover: "the hover text, from the rules", inUse: "worn or held now" },
  effect: { autoHover: "the hover text, from the rules" },
  folk: { autoHover: "the hover text, from the rules", chosen: "the two Attributes its player chose" },
  class: { chosenA: "the player's Attributes", chosenB: "the player's Attributes", chosenAttrs: "the player's Attributes", modPriority: "the player's leading Modifier", modStage2: "the Modifier raised at Stage 1",
    [S + "id"]: "the section's own id" }
};
export const OLD = {
  class: { bodyMult: "", mindMult: "", weaponAttrs: "", magicAttrs: "", chosenWeapon: "", chosenMagic: "", choiceA: "written by every class; nothing in module/ reads it", choiceB: "written by every class; nothing in module/ reads it", features: "", repertoire: "", escPassives: "", escActives: "", [S + "freq"]: "only a Repertoire section reads it" }
};
/** Every key of a type as a path; a list of objects is walked only where the sheets edit it key by key (Versions, a class's sections). */
export const paths = (o, pre = "") => Object.entries(o).flatMap(([k, n]) => {
  const p = pre + k;
  if (n.t === "o" && !["stateLines"].includes(k) && !/^damage\.t/.test(p)) return paths(n.k, p + ".");
  if (n.t === "l" && n.of.t === "o" && ["versions", "levels", "sections"].includes(k)) return paths(n.of.k, p + "[].");
  return [p];
});
for (const [t, s] of Object.entries(SCHEMA)) {
  const all = paths(s), has = new Set([...SHOWN[t], ...Object.keys(HIDDEN[t]), ...Object.keys(KEPT[t] ?? {}), ...Object.keys(OLD[t] ?? {})]);
  const miss = all.filter(p => !has.has(p)), gone = [...has].filter(p => !all.includes(p));
  if (miss.length || gone.length) console.log(`${t}: in the schema and in no group: ${miss.join(" ") || "none"}; in a group and not in the schema: ${gone.join(" ") || "none"}`);
}

/* ---- a value that ships */
const SRC = fileURLToPath(new URL("../../twod12/packs/_source/", import.meta.url));
export const DOCS = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = `${d}/${f.name}`; if (f.isDirectory()) walk(p); else if (f.name.endsWith(".json")) { const j = JSON.parse(fs.readFileSync(p, "utf8")); const add = (x, host) => { if (x.system && SCHEMA[x.type]) DOCS.push({ ...x, host, file: p }); for (const i of x.items ?? []) add(i, x.name); }; add(j, ""); } } })(SRC.replace(/\/$/, ""));
const empty = v => v === "" || v === 0 || v === false || v == null || (Array.isArray(v) ? !v.length : typeof v === "object" && Object.values(v).every(empty));
const at = (o, parts) => { if (!parts.length) return [o]; const [k, ...rest] = parts; if (o == null) return []; return k.endsWith("[]") ? (o[k.slice(0, -2)] ?? []).flatMap(x => at(x, rest)) : at(o[k], rest); };
/** The first compendium item (then an actor's) that has a value of its own there: { name, host, value, n (how many compendium items) }. */
export function ships(type, path, dflt) {
  const hit = d => at(d.system, path.split(".")).filter(v => !empty(v) && JSON.stringify(v) !== JSON.stringify(dflt));
  const mine = DOCS.filter(d => d.type === type), own = mine.filter(d => !d.host && hit(d).length), any = own[0] ?? mine.find(d => hit(d).length);
  return any ? { name: any.name, host: any.host, value: hit(any)[0], n: own.length } : null;
}
const nodeAt = (type, path) => path.split(".").reduce((n, k) => { const o = n.t === "o" ? n.k : n; return k.endsWith("[]") ? o[k.slice(0, -2)].of : o[k]; }, { t: "o", k: SCHEMA[type] });
export const COUNT = Object.fromEntries(Object.entries(HIDDEN).map(([t, h]) => [t, Object.keys(h).length]));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cap = { action: "Action", feature: "Feature", talent: "Talent", weapon: "Weapon", armor: "Armor", gear: "Gear", effect: "Effect", folk: "Folk", class: "Class" };
  const cut = v => { const s = JSON.stringify(v).replace(/Compendium\.twod12\.(\w+)\.Item\.\w+/g, "(uuid in $1)").replace(/`/g, "'").replace(/\|/g, "\\|"); return s.length > 110 ? `${s.slice(0, 107)}...` : s; };
  const full = Object.entries(HIDDEN).flatMap(([t, h]) => Object.entries(h).map(([k, x]) => ({ t, k, w: x[0], part: x[1] === "part" }))), none = full.filter(x => !x.part), part = full.filter(x => x.part);
  const line = x => { const s = ships(x.t, x.k, nodeAt(x.t, x.k).d); return `| ${cap[x.t]} | \`${x.k}\` | ${x.w.replace(/\|/g, "\\|")} | ${s ? `\`${cut(s.value)}\` ${s.name}${s.host ? ` (on ${s.host})` : ""}` : "none ships"} |`; };
  const md = `# The keys the item sheets don't show

Written by \`keys.mjs\` from \`module/data.mjs\` (every key of the nine types is in one of the lists there; a new one prints a warning). A path with \`[]\` is inside each entry of a list. The value is the first one the compendium ships.

**${none.length} settings have no field** (${Object.entries(cap).map(([t, w]) => [w, none.filter(x => x.t === t).length]).filter(([, n]) => n).map(([w, n]) => `${w} ${n}`).join(", ")}). ${part.length} more have part of one.

## No field

| Type | Key | What it does | A value that ships |
|---|---|---|---|
${none.map(line).join("\n")}

## Part of a field

| Type | Key | What it does | A value that ships |
|---|---|---|---|
${part.map(line).join("\n")}

## Written by the system or by play

The code view leaves them out, and Save keeps them as they are.

| Type | Key | What it holds |
|---|---|---|
${Object.entries(KEPT).flatMap(([t, h]) => Object.entries(h).map(([k, w]) => `| ${cap[t]} | \`${k}\` | ${w} |`)).join("\n")}

## Old, on the Class

${Object.entries(OLD.class).map(([k, w]) => `- \`${k}\`${w ? `: ${w}` : ": from an earlier version; no class ships it"}`).join("\n")}
`;
  fs.writeFileSync(new URL("./hidden-keys.md", import.meta.url), md);
  console.log(`hidden-keys.md: ${none.length} with no field, ${part.length} with part of one`);
}
