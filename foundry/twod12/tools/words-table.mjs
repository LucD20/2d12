// The Effect redesign, stage 0 (foundry/mockups/fx-redesign/final-spec.md section 6): the words table. For every shipped rule (83), ending part
// (39), Zone row (8) and Reaction Trigger (21) in packs/_source (build the packs first), what the system says today: its sentence, its hover
// text and its "why not"; beside it the new words, proposed from the dictionary (final-spec.md section 3), for Lucas to read before stage 4.
// node tools/words-table.mjs   writes foundry/mockups/fx-redesign/words-table.md
// v0.0.749 (stage 4): Lucas approved the table ("All good", 2026-12-12); it is now the freeze of the words (t506) and today's words ARE its new
// words, so running this again would lose the "today" columns: it refuses without --force.
if (!process.argv.includes("--force")) { console.log("words-table.mjs: the table is frozen since v0.0.749 (t506 reads it); --force rewrites it"); process.exit(0); }
import fs from "node:fs";
import * as K from "./tests/t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const FX = await import(ROOTURL + "module/effects.mjs");
const BN = await import(ROOTURL + "module/bonus.mjs");
const OUT = new URL("../../mockups/fx-redesign/words-table.md", import.meta.url);

const ORIGIN = "Nari";   // the spec's example origin (Feint's or Daunted's creature)
const plain = t => FR.plainText(t);
const cell = t => String(t ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ").trim() || "—";
let seq = 0;
const asEffect = (h, origin = "Actor.nari") => {
  const id = `fx${++seq}`, tw = { rules: h.system.rules.map(r => FR.normRule(r)), ends: FR.normEnds(h.system.ends ?? {}), value: 1 };
  return { id, uuid: `A.${id}`, name: h.name, origin, disabled: false, statuses: new Set(), flags: { twod12: tw }, getFlag(s, k) { return s === "twod12" ? this.flags.twod12[k] : undefined; } };
};
const actor = effects => { const fx = [...effects]; fx.get = i => fx.find(e => e.id === i); return { id: "a", uuid: "Actor.a", name: "Kaela", effects: fx, statuses: new Set(), items: [], itemTypes: {}, system: { escalation: 0 }, flags: { twod12: {} }, getFlag() { return undefined; }, getActiveTokens: () => [] }; };
/** Today's "why not" of one rule: the gate's reason (nothing open), else the roll dialog's n/a chip or the extra damage's reason, else none. */
function whyNot(h, r, i) {
  const gate = FR.gateWhyNot(r, { seesOrigin: false, escalation: 0, originName: ORIGIN });
  if (gate) return `gate: ${gate}`;
  if (r.kind === "act" && r.dir === "by" && r.bb?.on) {
    const m = FX.modifierList(actor([asEffect(h)]), new Set(), [], null, { withDropped: true }).find(x => x.id.endsWith(`:${i}`));
    if (m && !m.match) return `n/a chip: ${m.naWhy || m.predicate}`;
  }
  if (r.kind === "act" && r.dir === "by" && r.dmg?.on) { const b = BN.bonusesNotNow(actor([asEffect(h)]), new Set()).find(x => x.why); if (b) return `n/a chip: ${b.why}`; }
  if (r.kind === "act" && r.dir === "against" && r.bb?.on) { const m = FX.modifierList(actor([]), new Set(), [{ ...actor([asEffect(h)]), uuid: "Actor.t", name: "<target>" }], null, {}).find(x => x.id.endsWith(`:${i}`)); return m && !m.match ? `n/a chip on the target's line: ${m.predicate}` : "none (it always counts)"; }
  return "none (it works or does nothing, silently)";
}

/* ---------------------------------------------------------------- the proposals (final-spec.md section 3's words; Lucas reads them before stage 4) */
// key: "host#rule index" for a rule, "host ends:part" for an ending, "host row:key" for a row, "host trigger" for a Reaction. Not listed: the words
// stay as today (a rule with no test only has its keys renamed: 4.2).
const P = {
  "conditions:Daunted#0": ["Their Rolls: 1 Bane, while they see Nari.", "n/a: \"they don't see Nari\""],
  "conditions:Daunted#1": ["Moving closer to Nari is Difficult Terrain for them, while they see Nari.", "off: \"they don't see Nari\""],
  "conditions:Immobilized#1": ["Two rules. They can't use [Move] Actions or Evade, except Break Free. · They can't willingly move.", "blocked: \"Immobilized: they can't use [Move] Actions or Evade\""],
  "conditions:Prone#0": ["Their [Melee] Actions: 1 Field Bane.", "n/a: \"only [Melee] Actions\""],
  "conditions:Prone#1": ["Rolls against them with [Melee] Actions: 1 Field Boon (on their Save against a [Melee, Save] Action: 1 Field Bane).", "n/a on the target's line: \"only [Melee] Actions\""],
  "conditions:Prone#2": ["Rolls against them with [Ranged] Actions: 1 Field Bane (on their Save against a [Ranged, Save] Action: 1 Field Boon).", "n/a on the target's line: \"only [Ranged] Actions\""],
  "conditions:Prone#3": ["They can't use [Move] Actions or Evade, except Crawl, Stand and Break Free.", "blocked: \"Prone: they can't use [Move] Actions or Evade\""],
  "conditions:Pressed#0": ["Their [Strike] Actions: 1 Pressure Bane times its value.", "n/a: \"only [Strike] Actions\""],
  "conditions:Provoked#0": ["Their Rolls: 1 Bane times its value, unless the Action's targets include Nari.", "n/a: \"its targets include Nari\"; with no origin: off, \"names its origin and has none\""],
  "conditions:Staggered#0": ["Chosen when applied: they can't use Reactions · Round Actions · [X] Actions.", "blocked: \"Staggered: they can't use a Reaction\""],
  "effects:Boss Punch (Boon)#0": ["Their [Strike] Actions against Goblin A: 1 Boon times its value, on their next roll only.", "n/a: \"only against Goblin A\" (on an item: \"against the creature it is aimed at\")"],
  "effects:Feint (Boon)#0": ["Their [Strike] Actions against Goblin A: 1 Boon times its value.", "n/a on each other target's line: \"only against Goblin A\""],
  "effects:Needling Word (Boon)#0": ["Their [Weapon] Actions against Goblin A: 1 Boon times its value.", "n/a: \"only against Goblin A\""],
  "effects:Heckle (Doomed)#0": ["Their Rolls against Goblin A are Doomed.", "n/a: \"only against Goblin A\""],
  "effects:Hide (Tier 3)#0": ["Their Seek and Point Out against Nari: 1 Bane (on Nari's line only).", "n/a: \"only their Seek or Point Out\"; on another target's line: \"only against Nari\""],
  "effects:Take Aim#0": ["Their [Ranged, Strike] Actions: 1 Boon.", "n/a: \"only [Ranged, Strike] Actions\""],
  "effects:Take Aim#1": ["Their [Ranged, Strike] Actions ignore one range Bane.", "none (an ignore isn't a chip)"],
  "effects:Unbound Mind#0": ["Their Saves against [Magical] Actions are Favored.", "n/a: \"only their Saves against [Magical] Actions\""],
  "features:Dirty Fighting#0": ["Their [Weapon] Actions with a Light weapon: +[Boons]d4! [R] Psychic damage, once a round.", "n/a: \"only with a Light weapon\"; \"used once this round already\""],
  "features:Shifting Aim#0": ["Their [Ranged, Strike] Actions: 1 Field Boon, after moving since their last Strike this turn.", "n/a: \"they haven't moved since their last Strike this turn\""],
  "npcs:Cornered#0": ["Their Shove: 1 Boon, while they're Bloodied.", "n/a: \"only their Shove\"; \"they aren't Bloodied\""],
  "weapons:Buff Coat#1": ["Their Break Free and Tumble: 1 Boon.", "n/a: \"only their Break Free or Tumble\""],
  "weapons:Gothic Harness#3": ["Their Stealth Checks: 1 Bane.", "n/a: \"only their Stealth Checks\""],
  "features:Fireblood#1": ["After they use a [Fire, Spell] Action that costs 2 AP or more, unless a release went into it: they gain Fireblood (raised by 1, at most 3), once a turn.", "none (a moment that misses does nothing)"],
  "features:Unburnt#0": ["Immune to Fire damage from their own [Fire, Spell] Actions.", "none (the damage row shows no Immunity)"],
  "features:Sworn Blade#0": ["Their Basic Attack, on its Strained line: You can Slide the target 1.", "none (the line sits in its slot)"],
  "features:Steady Draw#0": ["Their Basic Attack, on its Strained-before line: +1 die, or spend 1 AP for 2dE.", "none"],
  "features:Low Blow#0": ["Their Basic Attack, on its Bloodied-or-Strained-before line: a second use of Dirty Fighting.", "none"],
  "actions:Take the Opening#0": ["This Action's roll: 1 Boon.", "none (read only for its own roll)"],
  // endings (4.3): only the two with a test change words
  "effects:Boss Punch (Boon) ends:action": ["until they use a [Strike] Action whose targets include Goblin A", "—"],
  "effects:Feint (Boon) ends:action": ["until they use a [Strike] Action whose targets include Goblin A", "—"],
  "effects:Needling Word (Boon) ends:action": ["until they use a [Weapon] Action whose targets include Goblin A", "—"],
  "effects:Heckle (Doomed) ends:action": ["until they roll against Goblin A", "—"],
  "effects:Unbound Mind ends:action": ["until they make a Save", "—"],
  "effects:Never the Same Way Twice ends:action": ["until they have used an Action (it lasts through that Action)", "—"],
  "effects:Burning Ground row:diff": ["Its squares are Difficult Terrain for every creature, from the 3 AP Version.", "—"],
  // Reaction Triggers (4.5, stage 7: words of the draft `when`, shown so the facts are proven)
  "npcs:Backhand trigger": ["An enemy adjacent to them ends its turn.", "—"],
  "actions:Slip Away trigger": ["An enemy adjacent to them ends its turn.", "—"],
  "actions:Rebuke trigger": ["An enemy within 2 squares moves.", "—"],
  "actions:Snap Shot trigger": ["An enemy would enter a square adjacent to them.", "—"],
  "actions:Heckle trigger": ["An enemy within 5 squares that can hear them would use a Round or Encounter Action that isn't a Reaction.", "\"Goblin A can't hear you\""],
  "actions:Shield Wall trigger": ["A [Strike] Action targets an ally adjacent to them, while their shield is raised (the card; today: not tested).", "—"],
  "actions:Slip Aside trigger": ["A [Strike] Action against them gets a Tier 1 or 2.", "—"],
  "actions:Catch the Blade trigger": ["A [Melee, Strike] Action against them gets a Tier 2 or 3.", "—"],
  "actions:Steel Rebound trigger": ["A [Melee, Strike] Action against them gets a Tier 2 or 3.", "—"],
  "actions:Bulwark of Faith trigger": ["An enemy's [Strike] Action would damage an ally within 5 squares.", "—"],
  "actions:Shield of Faith trigger": ["A [Strike] Action from the creature they Judged would damage an ally within 5 squares.", "—"],
  "actions:Bear the Blow trigger": ["An Action would damage their Bound Ally, adjacent to them.", "—"],
  "actions:Drop & Absorb trigger": ["A [Strike] Action would deal Vigor damage to them, while they aren't Prone (the card; today: also an ally, Prone not tested).", "—"],
  "npcs:Dying Flare trigger": ["Damage would make them Down.", "—"],
  "npcs:Blood for Blood trigger": ["Vigor damage lands on them, while they're Bloodied.", "—"],
  "actions:Stone Blood trigger": ["A [Melee, Strike] Action damages them.", "—"],
  "actions:Take the Opening trigger": ["An ally's [Strike] Action damages an enemy they threaten and makes it Bloodied or Strained, or gets a Tier 3.", "—"],
  "npcs:Goblin Shriek trigger": ["An ally Goblin within 6 squares goes Down.", "—"],
  "actions:Judge trigger": ["The creature they Judged goes Down.", "—"],
  "actions:Rooted Line trigger": ["Forced Movement would move them or an ally within their Reach.", "—"],
  "actions:Unbound Mind trigger": ["They would make a Save against a [Magical] Action.", "—"]
};
const prop = k => (P[k] ? `**proposal:** ${P[k][0]}` : "as today (renames only)");
const propWhy = k => (P[k]?.[1] ? `**proposal:** ${P[k][1]}` : "as today");

/* ---------------------------------------------------------------- the table */
const lines = [
  "# The words table (stage 0 of the Effect redesign)",
  "",
  `Written by \`foundry/twod12/tools/words-table.mjs\` from \`packs/_source\` (system v0.0.744's words; its origin is called ${ORIGIN}, its aimed-at creature Goblin A). **For Lucas to read before stage 4** (final-spec.md section 6): stage 4 builds every sentence, hover text and "why not" from the **new words** column (decision 8c), and its test compares each shipped item with this table. The new words are **Claude's proposals** from the dictionary (final-spec.md section 3): change any cell. "As today" = the rule has no test, so only its keys are renamed (4.2) and its words stay.`,
  "",
  "Columns: **today's sentence** (`sentence`, what the editor and the roll dialog's line say) · **today's hover** (`hoverCardText`, the host's whole card, on its first row) · **today's why not** (the gate's reason with nothing open, else the roll dialog's n/a chip, else none) · **new words** · **new why not**.",
  ""
];
const rh = K.ruleHosts();
lines.push(`## 1. Rules (${rh.reduce((t, h) => t + h.system.rules.length, 0)} on ${rh.length} hosts)`, "", "| Host · rule | Today's sentence | Today's hover | Today's why not | New words | New why not |", "|---|---|---|---|---|---|");
for (const h of rh) {
  const hover = plain(FR.hoverCardText(h.system.rules, h.system.ends ?? {}, { originName: ORIGIN }));
  h.system.rules.forEach((raw, i) => {
    const r = FR.normRule(raw), k = `${h.key}#${i}`;
    lines.push(`| ${cell(`${h.name} r${i + 1}`)} | ${cell(plain(FR.sentence(r, { host: h.type, originName: ORIGIN })))} | ${i ? "(same card)" : cell(hover)} | ${cell(whyNot(h, r, i))} | ${cell(prop(k))} | ${cell(propWhy(k))} |`);
  });
}
const eh = K.endHosts();
lines.push("", `## 2. Endings (${eh.reduce((t, h) => t + K.endParts(h.system.ends).length, 0)} parts on ${eh.length} hosts)`, "", "Today's sentence is the part alone (`endsSentence`); today's hover is its Ends row (`endsSummaries`). An ending that misses does nothing, silently (no why not).", "", "| Host · part | Today's sentence | Today's hover (Ends row) | New words |", "|---|---|---|---|");
for (const h of eh) {
  const all = FR.normEnds(h.system.ends), sums = FR.endsSummaries(all, { originName: ORIGIN });
  for (const [part] of K.endParts(h.system.ends)) {
    const one = FR.normEnds({}), keys = part === "originState" ? ["originState", "down"] : [part];
    for (const p of keys) if (all[p]) one[p] = all[p];
    const k = `${h.key} ends:${part === "originState" ? "originState" : part}`;
    lines.push(`| ${cell(`${h.name} · ${part === "originState" ? "down / originState" : part}`)} | ${cell(FR.endsSentence(one, { originName: ORIGIN }))} | ${cell(sums[part === "originState" ? "down" : part] ?? "")} | ${cell(prop(k))} |`);
  }
}
const zh = K.zoneHosts();
lines.push("", `## 3. Zone rows (${zh.reduce((t, h) => t + K.zoneRowsOf(h.system.zone.inside).length, 0)} on ${zh.length} Zones)`, "", "Today's sentence is the row's (`insideSentences`); today's hover is its row summary (`insideSummary`, the card over a placed area). A row that misses does nothing, silently.", "", "| Zone · row | Today's sentence | Today's hover | New words |", "|---|---|---|---|");
for (const h of zh) {
  const x = FR.normInside(h.system.zone.inside), ctx = { originName: ORIGIN };
  for (const [key] of K.zoneRowsOf(h.system.zone.inside)) {
    const only = FR.normInside({}); for (const kk of ["carry", "carry2", "heal", "ht", "diff", "guard"]) only[kk] = { ...only[kk], on: false };
    only.carries = [];
    if (key.startsWith("carries")) only.carries = [x.carries[Number(key.match(/\d+/)[0])]]; else only[key] = x[key];
    const sum = key.startsWith("carries") ? FR.insideSummary(h.system.zone.inside, "carries", ctx) : FR.insideSummary(h.system.zone.inside, key, ctx);
    lines.push(`| ${cell(`${h.name} · ${key}`)} | ${cell(plain(FR.insideSentences(only, ctx).join(" ")))} | ${cell(sum)} | ${cell(prop(`${h.key} row:${key}`))} |`);
  }
}
const rx = K.reactionHosts();
lines.push("", `## 4. Reaction Triggers (${rx.length}; stage 7, shown so the facts are proven)`, "", "Today the Trigger's words are the card's own line (`system.trigger`); its test is the moment and its fields (no words of their own). A Reaction that isn't offered says nothing, except the blocked reasons (Feinted, \"triggers no Reactions\", sight, hearing).", "", "| Reaction | Today's Trigger (the card) | Today's test (moment fields) | New words (from the draft `when` of 4.5) | New why not |", "|---|---|---|---|---|");
for (const h of rx) {
  const k = `${h.key} trigger`;
  lines.push(`| ${cell(h.name)} | ${cell(h.system.trigger)} | ${cell(`${h.system.moment} ${JSON.stringify({ ...K.momentFields(h.system), moment: undefined }).replace(/"moment(\w)/g, (m, c) => `"${c.toLowerCase()}`)}`)} | ${cell(prop(k))} | ${cell(propWhy(k))} |`);
}
lines.push("", "## Assumptions", "", "- Hover text is the host's whole card (`hoverCardText` with the origin named), shown on its first rule's row.",
  "- \"Why not\" today is read with nothing open (no Escalation, the origin not seen, no traits): the gate's words first, else the n/a chip's clause (`modifierList` / `bonusesNotNow`).",
  "- The new words of a rule with no test are today's (decision 8c changes the clauses; a rule with no `when` has none).",
  "- The Reaction Triggers' new words follow the draft events and `when` of 4.5 (stage 7 approves them).", "");
fs.writeFileSync(OUT, lines.join("\n"));
console.log(`words table written: ${rh.reduce((t, h) => t + h.system.rules.length, 0)} rules, ${eh.reduce((t, h) => t + K.endParts(h.system.ends).length, 0)} ending parts, ${zh.reduce((t, h) => t + K.zoneRowsOf(h.system.zone.inside).length, 0)} rows, ${rx.length} Triggers; ${Object.keys(P).length} proposals`);
const missing = Object.keys(P).filter(k => !lines.some(l => l.includes(`**proposal:** ${P[k][0].replace(/\|/g, "\\|")}`)));
if (missing.length) console.log(`proposals that match no row: ${missing.join("; ")}`);
