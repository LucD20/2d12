// v0.0.323 PACK EFFECT-SHEET: the Details tab of the Effect window (and the Passive of a Feature or Talent), Lucas's "Prototype C"
// (foundry/mockups/effect-rules-mockups.html): the hover card preview, the rule list and the selected rule's pane, Ends, Automation, Advanced.
//   fxTabHtml(model): the HTML, pure (the tests render it).
//   wireFxTab(sheet, root): the events. Every change edits a copy of the rules and Ends, then saves them (saveUpdate)
//   and the built hover text, in one update (the item sheet, or the applied effect's editor, which writes it into the effect).
// v0.0.750 (the Effect redesign, stage 5): the panes write the new shapes (final-spec 2.1-2.10): a part is there or not (no `.on`), each field its
// new name. A rule's `when` (and an ending's, an area row's) is shown read-only, in its words: stage 6 (the editor as a listing) edits it.
import { TWOD12 } from "./config.mjs";
import * as R from "./fxrules.mjs";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const get = (o, path) => String(path).split(".").reduce((a, k) => (a == null ? a : a[k]), o);
/** Write one path; the value NONE removes the key (a part or an optional key left out: sparse). */
const NONE = "__none";
const put = (o, path, v) => {
  const ks = String(path).split("."), last = ks.pop();
  const t = ks.reduce((a, k, i) => (a[k] ??= /^\d+$/.test(ks[i + 1] ?? last) ? [] : {}), o);
  if (v === NONE || v === undefined) delete t[last]; else t[last] = v;
};

/* ------------------------------------------------------------------ small controls */
// Every control names what it changes: data-f (a path in the rule, or "ends.…" / "@field" for the item), data-fr (the action).
const seg = (f, cur, opts, cls = "") => `<span class="fr-seg ${cls}">${opts.map(([v, l]) => `<button type="button" data-fr="set" data-f="${f}" data-v="${esc(v)}" class="${String(cur) === String(v) ? "on" : ""}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join("")}</span>`;
const step = (f, cur, min = 0, max = 5, cls = "", signed = false) => `<span class="fr-step ${cls}"><button type="button" data-fr="step" data-f="${f}" data-d="-1" data-min="${min}" data-max="${max}" aria-label="Less">−</button><span class="v">${signed && Number(cur) > 0 ? "+" : ""}${esc(cur)}</span><button type="button" data-fr="step" data-f="${f}" data-d="1" data-min="${min}" data-max="${max}" aria-label="More">+</button></span>`;
/** v0.0.325 (Lucas: the ⓘ showed one short sentence: Foundry reads a tooltip as HTML, and "<name>" was taken for a tag): the list, one line each. */
export const FORMULA_TIP = ["<b>A number or a formula</b>", "+ − × ÷, ( ), floor( ), ceil( ), round( ), min( ), max( ), abs( )", "<b>@origin.</b>… the origin's value", "<b>@target.</b>… the affected creature's value", "<b>@value</b> the effect's value", "<b>pow</b> Power Modifier", "<b>wpn</b> Arms Modifier", "<b>sig</b> Signature Modifier", "<b>body</b>, <b>mind</b>, <b>appeal</b>, <b>instinct</b> its Attributes", "<b>stage</b> its Stage", "Examples: @origin.pow + 2 · floor(@target.body / 2)"].join("<br>");
/** A number or a formula, with − / + that change a plain number. */
const amount = (f, cur, min, max, ph = "1") => `<span class="fr-step fr-amt"><button type="button" data-fr="step" data-f="${f}" data-d="-1" data-min="${min}" data-max="${max}" aria-label="Less">−</button>${text(f, cur, ph, "amt")}<button type="button" data-fr="step" data-f="${f}" data-d="1" data-min="${min}" data-max="${max}" aria-label="More">+</button></span>`;
const tog = (f, on, label) => `<span class="fr-tog${on ? " on" : ""}" data-fr="tog" data-f="${f}" role="switch" aria-checked="${!!on}" tabindex="0"><span class="box"></span>${label}</span>`;
/** A key that is there or not (a part, an ending, a flag): data-fr="has" adds its default or removes it. */
const has = (f, on, label) => `<span class="fr-tog${on ? " on" : ""}" data-fr="has" data-f="${f}" role="switch" aria-checked="${!!on}" tabindex="0"><span class="box"></span>${label}</span>`;
const text = (f, v, ph = "", cls = "") => `<input type="text" class="fr-in ${cls}" data-fr-in="${f}" value="${esc(v)}" placeholder="${esc(ph)}" aria-label="${esc(ph || f)}">`;
const sel = (f, cur, opts, label = "") => `<select class="fr-sel" data-fr-in="${f}" aria-label="${esc(label || f)}">${opts.map(([v, l, dis]) => `<option value="${esc(v)}"${String(cur) === String(v) ? " selected" : ""}${dis ? " disabled" : ""}>${esc(l)}</option>`).join("")}</select>`;
const grid = rows => `<div class="fr-pgrid">${rows.filter(Boolean).map(([l, c]) => `<span class="fr-pl">${l}</span><div class="fr-pc">${c}</div>`).join("")}</div>`;
const help = t => `<p class="fr-help">${t}</p>`;
/** A part: its switch adds it (its default) or removes it. */
const part = (key, on, title, sum, body) => `<div class="fr-part${on ? "" : " off"}"><header>${has(key, on, title)}<span class="fr-psum">${on ? esc(sum) : "off"}</span></header><div class="fr-pb">${on ? body : ""}</div></div>`;
const tiersRow = (f, list) => [1, 2, 3].map(t => `<span class="fr-tog${(list ?? []).includes(t) ? " on" : ""}" data-fr="tier" data-f="${f}" data-v="${t}" role="switch" aria-checked="${(list ?? []).includes(t)}" tabindex="0"><span class="box"></span>T${t}</span>`).join("");
const SUBS = () => Object.entries(TWOD12.subtypes ?? {}).map(([k, v]) => [k, k ? v : "None"]);
const DMG_SUBS = () => [...SUBS().slice(0, 1), ["W", "The weapon's"], ...SUBS().slice(1)];   // v0.0.345: Extra damage of the weapon's subtype (Marked Quarry)
const NAMES = [["", "n/a"], ["field", "Field"], ["pressure", "Pressure"], ["support", "Support"]];
const cap = s => String(s ?? "").replace(/^./, c => c.toUpperCase());

/** v0.0.750 (stage 5): a `when` in its words, read-only (stage 6 edits it). */
const whenWords = (list, names = null) => R.whenText(list, names);
const whenLine = (list, label = "Only") => (list?.length ? ["When", `<span class="fr-m">${esc(label)} ${esc(whenWords(list))}</span>`] : null);

/* ------------------------------------------------------------------ drop zones */
/** A dropped Effect or Action ({ uuid, name }) at a path. */
function dropped(m, f, ref, label = "Drop an Effect or an Action here", small = "Effects from the Effects and Conditions compendiums, Actions from any card") {
  const info = m.items?.[ref?.uuid] ?? m.items?.[`name:${ref?.name}`] ?? null, name = info?.name || ref?.name || "";
  if (!ref?.uuid && !name) return `<div class="fr-drop" data-fr-drop="${f}">${label}<br><small>${small}</small></div>`;
  const isA = info?.type === "action" || /(^|\.)action$/.test(f);
  return `<div class="fr-dropped${isA ? " is-a" : ""}" data-fr-drop="${f}"><span class="fr-dk">${isA ? "Action" : "Effect"}</span><b>${esc(name || "?")}</b>${isA && info?.cost ? `<span class="fr-cost">${esc(info.cost)}</span>` : ""}${info?.line ? `<div class="fr-m2">${esc(info.line)}</div>` : ""}<button type="button" class="fr-x" data-fr="has" data-f="${f}" aria-label="Remove">×</button></div>`;
}

/* ------------------------------------------------------------------ the panes */
const COMMON_CONDS = ["daunted", "hindered", "rattled", "pressed", "provoked", "riled", "slowed", "staggered", "vulnerable", "winded", "prone", "blinded", "half-blinded", "dazed", "grabbed", "immobilized", "exhausted", "empowered", "quickened"];
const HOST_HINTS = {
  feature: "Works while this Feature is on the sheet",
  talent: "Works while this Talent is on the sheet",
  action: "Works while this Action is on the sheet",
  weapon: "Works while this Weapon is wielded",
  armor: "Works while this Armor is worn",
  gear: "Works while this Gear is carried",
  folk: "Works as part of this Folk"
};
const chipRow = (f, list, opts, addLabel = "+ add") => {
  const used = new Set(list ?? []);
  const chips = (list ?? []).map(k => `<span class="fr-chip g-keywords">${esc(opts.find(([v]) => v === k)?.[1] ?? k)}<button type="button" data-fr="untrait" data-f="${f}" data-v="${esc(k)}" aria-label="Remove ${esc(k)}">×</button></span>`).join("");
  return `${chips}<select class="fr-sel fr-tsel" data-fr-trait="${f}" aria-label="${esc(addLabel)}"><option value="">${esc(addLabel)}</option>${opts.filter(([v]) => !used.has(v)).map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select>`;
};
/** The default of each part, each ending and each optional key the switches add (the panes' "has"). */
export const PART_NEW = {
  boonsAndBanes: () => ({ boons: 1 }), empowered: () => ({ amount: 1 }), extraDamage: () => [{ dice: "1d4", pool: "B", tiers: [1, 2, 3] }], ignores: () => ({ lowCover: true }),
  raisesOwnCover: () => true, flanksWithAnyAlly: () => true, showsNote: () => ({ title: "", text: "" }),
  blocksActions: () => true, cantReactToOrigin: () => true, cantWillinglyMove: () => true, movement: () => ({ direction: "closerToOrigin", is: "difficultTerrain" }),
  allTerrainDifficult: () => true, ignoresDifficultTerrain: () => true, passesThroughCreatures: () => true, creaturesNotDifficultTerrain: () => true,
  movementTriggersNoReactions: () => true, actionsTriggerNoReactions: () => true, cantUseConsumables: () => true, chosenWhenApplied: () => true,
  light: () => ({ bright: 1, dim: 2, color: "#ffd27a", alpha: 0.5 }), givesSense: () => ({ name: "Sense", range: 6, perceivesAs: "hidden" }),
  timesValue: () => true, endsAtTurnEnd: () => true, restFromNextRegain: () => true, exceptOrigin: () => true, nextRollOnly: () => true,
  distinctTargets: () => true, askOnHud: () => true, asReaction: () => true, message: () => ({ to: "ownersAndGm", text: "" }), effectValue: () => ({ how: "raiseTo", amount: 1 }),
  effect: () => ({}), action: () => ({}), lastsThroughIt: () => true, alsoOrigin: () => true, drawn: () => false,
  // the endings (final-spec 2.2, Ends)
  duration: () => ({ until: "rounds", rounds: 1 }), save: () => ({ attribute: "betterOfBodyInstinct", dc: 13, rolled: "endOfTurn", onTier2: "ends" }), originBecomes: () => ["down"],
  theyUseAction: () => true, theyRoll: () => true, theyLeaveSquare: () => true, originStopsThreatening: () => true, theyGainHigherGuard: () => true,
  someoneEndsIt: () => ({ who: "origin", ap: 1 }), originPlacesAgain: () => true
};
const lastKey = f => String(f).split(".").pop().replace(/^\d+$/, "");

function rollsPane(r, m) {
  const b = r.boonsAndBanes, theirs = r.whoseRolls !== "againstThem";
  const fav = b && (b.favored || (b.boons ?? 0) - (b.banes ?? 0) >= 5) ? '<span class="fr-fav">Favored</span>' : b && (b.doomed || (b.banes ?? 0) - (b.boons ?? 0) >= 5) ? '<span class="fr-doom">Doomed</span>' : "";
  const uses = r.nextRollOnly ? "next" : r.oncePer === "round" ? "round" : "every";
  const rows = [
    ["On Rolls", seg("whoseRolls", r.whoseRolls, [["theirs", "made by them"], ["againstThem", "made against them"]], "w")],
    whenLine(r.when),
    ["Uses", `<span class="fr-seg w">${[["every", "Every time"], ["round", "Once a round"], ["next", "Next one only"]].map(([v, l]) => `<button type="button" data-fr="uses" data-v="${v}" class="${uses === v ? "on" : ""}" aria-pressed="${uses === v}">${l}</button>`).join("")}</span>`]
  ];
  let parts = part("boonsAndBanes", !!b, "Boons and Banes", R.partSummary(r, "boonsAndBanes"), b ? grid([
    ["Boons", step("boonsAndBanes.boons", b.boons ?? 0, 0, 5, "boon") + fav],
    ["Banes", step("boonsAndBanes.banes", b.banes ?? 0, 0, 5, "bane")],
    ["Auto", tog("boonsAndBanes.favored", b.favored, "Favored") + tog("boonsAndBanes.doomed", b.doomed, "Doomed")],
    ["Named", seg("boonsAndBanes.named", b.named ?? "", NAMES, "w")],
    (m.valuedHost || b.timesValue) ? ["Value", tog("boonsAndBanes.timesValue", b.timesValue, "Times the condition's value")] : null
  ]) + help("Five or more Boons or Banes left after the limits and cancelling make the Roll Favored or Doomed (Chapter 1). A name (Field, Pressure, Support) caps that name at 2.") : "");
  if (theirs) parts += part("empowered", !!r.empowered, "Empowered", R.partSummary(r, "empowered"), r.empowered ? grid([["Empowered", step("empowered.amount", r.empowered.amount ?? 1, 1, 5)]]) + help("Upgrades damage dice by one step (d4 → d6 → d8 → d10 → d12) on matching Rolls.") : "");
  // v0.0.343: extra damage on Rolls made against them too (Open Season: the allies' [Strike] Actions against the Quarry)
  const xd = r.extraDamage ?? [];
  parts += part("extraDamage", !!r.extraDamage, "Extra damage", R.partSummary(r, "extraDamage"), xd.map((d, i) => `<div class="fr-dent">${grid([
      ["Damage", `${text(`extraDamage.${i}.dice`, d.dice, "1d6", "dice")}${seg(`extraDamage.${i}.pool`, d.pool, [["B", "[V]"], ["M", "[R]"]])}${sel(`extraDamage.${i}.subtype`, d.subtype ?? "", DMG_SUBS(), "Subtype")}`],
      ["On", tiersRow(`extraDamage.${i}.tiers`, d.tiers)],
      ["Then", `${dropped(m, `extraDamage.${i}.effect`, d.effect, "Drop an Effect the target gains (optional)", "from the Effects and Conditions compendiums")}${d.text ? `<span class="fr-m">The card adds: ${esc(d.text)}</span>` : ""}${xd.length > 1 ? `<button type="button" class="fr-rm" data-fr="splice" data-f="extraDamage" data-i="${i}">Remove this damage</button>` : ""}`]
    ])}</div>`).join("") + `<button type="button" class="fr-addd" data-fr="push" data-f="extraDamage">+ Another damage</button>` + help("A number, dice or a formula (<code>@origin.pow</code>, <code>[Mod]</code> the Action's Modifier)."));
  if (theirs) {
    const ig = r.ignores ?? {}, condOpts = COMMON_CONDS.map(c => [c, cap(c)]);
    parts += part("ignores", !!r.ignores, "Ignores", R.partSummary(r, "ignores"), grid([
      ["Cover", [["lowCover", "Low"], ["mediumCover", "Medium"], ["highCover", "High"], ["oneCoverLevel", "1 level lower"]].map(([k, l]) => tog(`ignores.${k}`, ig[k], l)).join("")],
      ["Range Banes", seg("ignores.rangeBanes", ig.rangeBanes ?? NONE, [[NONE, "None"], ["one", "One"], ["all", "All"]], "w")],
      ["Engaged", tog("ignores.engagedBane", ig.engagedBane, "The Engaged Bane") + tog("ignores.engagedTargetBane", ig.engagedTargetBane, "Target Engaged with another")],
      ["Conditions", chipRow("ignores.conditions", ig.conditions ?? [], condOpts, "+ condition")]
    ]));
    parts += part("raisesOwnCover", !!r.raisesOwnCover, "Raises their own cover", "+1 level (to High)", help("Their own cover counts one level higher, at most High."));
    parts += part("flanksWithAnyAlly", !!r.flanksWithAnyAlly, "Flanks with any ally", "any ally who threatens it", help("A target is flanked with any ally who threatens it (Gang Up)."));
  }
  const n = r.showsNote ?? {};
  parts += part("showsNote", !!r.showsNote, "Shows a note", R.partSummary(r, "showsNote"), grid([["Title", text("showsNote.title", n.title ?? "", "Title", "wide")], ["Text", `<textarea class="fr-ta" data-fr-in="showsNote.text" placeholder="Shown in the roll dialog of matching Rolls" aria-label="Note text">${esc(n.text ?? "")}</textarea>`]]));
  return `<div class="fr-addsh first">Which Rolls</div>${grid(rows)}<div class="fr-addsh">What it adds</div>${parts}`;
}

const DEF = () => [["every", "every Defense"], ["armor", "Armor (AD)"], ["ward", "Ward (WD)"], ["body", "Vs. Body"], ["mind", "Vs. Mind"], ["appeal", "Vs. Appeal"], ["instinct", "Vs. Instinct"], ["steadiness", "Steadiness (being moved)"]];
const STATS = [["defense", "Defense"], ["speed", "Speed"], ["guard", "Guard"], ["rally", "Rally Points"], ["resistance", "Resistance"], ["weakness", "Weakness"], ["immunity", "Immunity"], ["frequencyUses", "Frequency Uses"], ["attributes", "Attributes"]];
const COUNTS = [["bonus", "A bonus"], ["increase", "An increase"], ["setTo", "Set to"]];
function statsPane(r) {
  const rows = [["Changes", seg("stat", r.stat, STATS, "g")], whenLine(r.when)];
  if (r.stat === "defense") {
    rows.push(["Amount", `${amount("amount", r.amount, -4, 4)} ${sel("defense", r.defense, DEF(), "Which Defense")}`]);
    rows.push(["Counts as", seg("countsAs", r.countsAs, COUNTS, "w")]);
    if (r.countsAs === "bonus") rows.push(["Named", seg("named", r.named ?? "", NAMES, "w")]);
    rows.push(["Options", has("timesValue", r.timesValue, "Times the condition's value")]);
  } else if (r.stat === "speed") {
    rows.push(["Amount", `${amount("amount", r.amount, -6, 6, "2")} <span class="fr-m">every Speed</span>`]);
    rows.push(["Counts as", seg("countsAs", r.countsAs, COUNTS, "w")]);
    if (r.countsAs === "bonus") rows.push(["Named", seg("named", r.named ?? "", NAMES, "w")]);
    rows.push(["Options", has("timesValue", r.timesValue, "Times the condition's value")]);
    rows.push(["Minimum", `${text("minimum", r.minimum ?? "", "none", "dice")} <span class="fr-m">squares (optional floor)</span>`]);
  } else if (r.stat === "attributes") {   // E2: Riled, Winded
    rows.push(["Attributes", chipRow("attributes", r.attributes ?? [], Object.entries(TWOD12.attributes), "+ Attribute")]);
    rows.push(["Amount", amount("amount", r.amount, -4, 4, "-1")]);
    rows.push(["Options", has("timesValue", r.timesValue, "Times the condition's value")]);
  } else if (r.stat === "guard") {
    rows.push(["Guard", amount("amount", r.amount, 1, 30, "2 + @origin.pow")]);
  } else if (r.stat === "rally") {
    rows.push(["Each heals", `${text("amount", r.amount, "@origin.pow + 2", "wide")} <span class="fr-m">more</span>`]);
    if (r.alliesWithin) rows.push(["Allies", `<span class="fr-m">and its allies within ${r.alliesWithin} squares (an Aura carrying this effect is the new way)</span>`]);
  } else if (["resistance", "weakness", "immunity"].includes(r.stat)) {
    rows.push(["Has", `${r.stat !== "immunity" ? amount("amount", r.amount, 1, 20) : ""} ${sel("subtype", r.subtype ?? "", SUBS().map(([k, v]) => [k, k ? v : "Choose a type"]), "Damage type")}`]);
  } else {
    rows.push(["Gives", seg("frequency", r.frequency, [["round", "Own Round Actions twice"], ["encounter", "Own Encounter Actions again"]], "w")]);
  }
  const h = r.stat === "guard" ? "Evaluated when applied (e.g. <code>2 + @origin.pow</code>). Each Guard is its own Effect showing its remaining Guard on the HUD; the sheet shows the highest, and Guard damage reduces every Guard Effect at once (ending this Effect at 0)."
    : r.stat === "rally" ? "<code>@origin.pow</code> is the origin's Power Modifier, <code>@target.pow</code> the affected creature's (also wpn, sig, body, mind, appeal, instinct, stage). For allies around it, put this effect on an Aura."
    : ["resistance", "weakness", "immunity"].includes(r.stat) ? "Chapter 1: once per Action or effect, on all its damage of that type, both pools together; the highest of each counts."
    : r.stat === "frequencyUses" ? "Extra Frequency uses for the creature's own Actions (not Basic Actions)."
    : r.countsAs === "bonus" ? "Named bonuses work as named Boons and Banes: different names add, the same name keeps the highest, an unnamed one never adds to another." : r.countsAs === "increase" ? "An increase adds to everything else." : "Set to replaces the value.";
  return grid(rows) + help(h);
}

function apPane(r) {
  const rows = [
    ["Timing", seg("how", r.how, [["moreAtTurnStart", "More at turn start"], ["regainsLess", "Regains less at EoT"], ["losesNow", "Loses now"]], "w")],
    whenLine(r.when),
    ["Amount", `${amount("amount", r.amount, 0, 4, "1")} <span class="fr-m">AP</span>`],
    ["Scaling", has("timesValue", r.timesValue, "Times the condition's value")],
    r.how === "regainsLess" ? ["Spend", has("endsAtTurnEnd", r.endsAtTurnEnd, "Ends after spending AP")] : null,
    r.how === "losesNow" ? ["Overflow", has("restFromNextRegain", r.restFromNextRegain, "Remainder carries to next turn")] : null
  ];
  const h = r.how === "losesNow" ? "Immediately subtracts AP when applied (any remainder reduces the next turn's AP regain), then ends."
    : r.how === "regainsLess" ? "Lowers the AP regained at the end of the creature's turn (Slowed; the highest one counts). Max AP goes down with it."
    : "Adds AP at the start of each of the creature's turns (Quickened; the highest one counts). Max AP goes up with it.";
  return grid(rows) + help(h);
}

const MOMENT_LABELS = { turnStart: "Start of each of its turns", turnEnd: "End of each of its turns", encounterStart: "Start of each encounter", dealsDamage: "When it deals damage", markedGoesDown: "When the creature it marked goes Down", allyBloodiedOrDown: "When an ally becomes Bloodied or goes Down", damagedEnemyGoesDown: "When an enemy it damaged goes Down", afterAction: "After it uses an Action", enemyMissesStrike: "When an enemy misses it with a Strike" };
const DOES_LABELS = { damage: "Damage", givesEffect: "Gives an Effect", postsMessage: "Message", raisesEscalation: "+1 Escalation" };
const TO_OPTS = [["ownersAndGm", "Owners and GM"], ["everyone", "Everyone"]];
function atMomentPane(r, m) {
  const ok = R.MOMENT_PAIRS[r.moment] ?? [], dos = ok.map(k => [k, DOES_LABELS[k]]);
  if (!ok.includes(r.does)) dos.push([r.does, `${DOES_LABELS[r.does] ?? r.does} (does nothing here)`]);
  const rows = [["Moment", sel("moment", r.moment, R.MOMENTS.map(k => [k, MOMENT_LABELS[k] ?? k]), "Moment")], whenLine(r.when), ["Does", seg("does", r.does, dos, "g")]];
  let extra = "";
  if (r.does === "damage") rows.push(["Damage", `${text("dice", r.dice ?? "", "1d6", "dice")}${seg("pool", r.pool ?? NONE, [[NONE, "By Attr"], ["B", "[V]"], ["M", "[R]"]])}${sel("subtype", r.subtype ?? "", SUBS(), "Subtype")}`]);
  else if (r.does === "givesEffect") {
    extra = dropped(m, "effect", r.effect, "Drop the Effect it gives", "from the Effects and Conditions compendiums");
    if (r.moment === "afterAction") {
      const v = r.effectValue;
      rows.push(["Its value", v ? `${seg("effectValue.how", v.how, [["raiseTo", "Set to"], ["raiseBy", "Raised by"]], "w")} ${step("effectValue.amount", v.amount ?? 1, 1, 20)} <span class="fr-m">at most</span> ${step("effectValue.max", v.max ?? 0, 0, 20)}` : has("effectValue", false, "Set or raise its value")]);
    }
  } else if (r.does === "postsMessage") {
    const msg = r.message ?? {};
    rows.push(["Post to", seg("message.to", msg.to ?? "ownersAndGm", TO_OPTS, "w")]);
    rows.push(["Text", text("message.text", msg.text ?? "", "What the chat message says", "wide")]);
  }
  rows.push(["Only", seg("oncePer", r.oncePer ?? NONE, [[NONE, "Every time"], ["turn", "Once a turn"], ["encounter", "Once an encounter"]], "w")]);
  const h = r.does === "raisesEscalation" ? "Raises the creature's Escalation by 1 when the moment happens."
    : r.does === "damage" ? "Deals damage automatically at the chosen moment (e.g. turn-end lingering damage)."
    : r.moment === "afterAction" ? "When the creature uses an Action its `when` names, it gains the Effect; an Effect with a value is set or raised, up to the cap."
    : "Fires automatically at the selected moment.";
  return grid(rows) + extra + help(h);
}

const GRANT_WHEN = [[NONE, "While this effect lasts"], ...R.GRANT_MOMENTS.map(k => [k, MOMENT_LABELS[k] ?? k])];
function grantsPane(r, m) {
  const isA = !!r.action;
  const head = isA ? dropped(m, "action", r.action) : dropped(m, "effect", r.effect);
  const info = (isA ? m.items?.[r.action?.uuid] : m.items?.[r.effect?.uuid]) ?? null;
  const rows = [["When", seg("moment", r.moment ?? NONE, GRANT_WHEN, "g")], whenLine(r.when)];
  if (!isA && (info?.valued || r.effectValue)) {
    const v = r.effectValue;
    rows.push(["Value", v ? `${seg("effectValue.how", v.how, [["raiseTo", "The highest counts"], ["raiseBy", "Raise the value"], ["halfLevel", "Half its level"]], "w")}${v.how !== "halfLevel" ? step("effectValue.amount", v.amount ?? 1, 1, 20) : ""}` : has("effectValue", false, "Set its value")]);
  }
  if (isA) {
    if (!r.moment) rows.push(["Gives", seg("actionAs", r.actionAs ?? "known", [["known", "The Action"], ["uses", "Uses of it"], ["offer", "Offers it"]], "w")]);
    if (r.actionAs === "uses" || r.moment) {
      rows.push(["Uses", `${step("useCount", r.useCount ?? 1, 1, 9)} <span class="fr-m">uses for</span> ${step("apCost", r.apCost ?? 0, 0, 4)} <span class="fr-m">AP</span>`]);
      if (!r.moment) {
        const bb = r.boonsAndBanes ?? {}, k = bb.banes ? "banes" : "boons";
        rows.push(["Roll", `${step(`boonsAndBanes.${k}`, bb[k] ?? 0, 0, 5, k === "boons" ? "boon" : "bane")}`]);
        rows.push(["Against", has("distinctTargets", r.distinctTargets, "A different creature each time")]);
        rows.push(["HUD", has("askOnHud", r.askOnHud, "Waits on HUD (can cancel)")]);
      }
    }
  }
  let riders = "";
  if (isA && r.actionAs === "uses" && !r.moment) {
    const list = r.tierRiders ?? [];
    riders = `<div class="fr-addsh">On its tiers</div><div class="fr-riders">${list.map((rd, i) => `<div class="fr-dent">${grid([
      ["On", tiersRow(`tierRiders.${i}.tiers`, rd.tiers) + tog(`tierRiders.${i}.onCritical`, rd.onCritical, "Critical")],
      ["Then", `${text(`tierRiders.${i}.text`, rd.text ?? "", "What happens", "wide")}<button type="button" class="fr-rm" data-fr="splice" data-f="tierRiders" data-i="${i}">Remove</button>`]
    ])}</div>`).join("")}${list.length < 2 ? `<button type="button" class="fr-addd" data-fr="push" data-f="tierRiders">+ On a tier</button>` : ""}</div>`;
  }
  let msg = "";
  if (r.moment) msg = grid([["Message", has("message", !!r.message, "Post to chat") + (r.message ? ` ${seg("message.to", r.message.to ?? "ownersAndGm", TO_OPTS)}` : "")], r.message ? ["", text("message.text", r.message.text ?? "", "What the message says", "wide")] : null]);
  const note = isA ? (r.actionAs === "offer" ? "The Situational tab shows the Action's buttons while this effect lasts (an Action the creature already has; it is off if the creature lacks it)." : r.actionAs === "known" && !r.moment ? "The creature has the Action (the sheet's Granted section) while this effect lasts." : "Granted uses don't count toward the Action's Frequency or the 3 Strikes; 0 AP is free.")
    : !r.moment ? "This creature has it; it ends with this effect." : r.moment === "dealsDamage" ? "The damaged creature gains it, with its own duration." : "This creature gains it each time, with its own duration.";
  return head + grid(rows) + riders + msg + help(note);
}

const ALL_WPROPS = () => Object.entries({ ...(TWOD12.removableProps ?? {}), ...(TWOD12.weaponTraits ?? {}) });
const WHAT = [["basicActionLine", "Basic Action line"], ["apCost", "AP cost"], ["evadeSquares", "Evade distance"], ["weaponProperty", "Weapon property"], ["startingMastery", "Starting Mastery"], ["actionText", "Action text"]];
function changesActionPane(r) {
  const rows = [["Modifies", seg("what", r.what, WHAT, "g")], whenLine(r.when, "")];
  if (r.what === "basicActionLine") {
    rows.push(["Card line", sel("cardLine", r.cardLine ?? NONE, [[NONE, "None"], ...Object.entries(R.TARGET_STATES)], "Card line")]);
    rows.push(["Line text", text("line", r.line ?? "", "Shown on the Basic Action card", "wide")]);
    rows.push(["Second use", text("secondUseOf", r.secondUseOf ?? "", "A Feature's name: its once-a-round extra damage again, on another target", "wide")]);   // v0.0.678 (E8)
    rows.push(["Extra [D]", `${step("extraDice", r.extraDice ?? 0, 0, 4)} <span class="fr-m">extra dice on Tier</span> ${step("extraDiceTier", r.extraDiceTier ?? 3, 1, 3)}`]);
    rows.push(["Spend AP", `${step("spendAp", r.spendAp ?? 0, 0, 4)} <span class="fr-m">AP, once an encounter</span>`]);
    if (r.spendAp > 0) {
      rows.push(["Spend bonus", text("spendForDice", r.spendForDice ?? "", "e.g. 2dE or 1d6", "dice")]);
      rows.push(["Spend tiers", tiersRow("spendTiers", r.spendTiers)]);
    }
  } else if (r.what === "apCost") {
    rows.push(["AP cost", `<span class="fr-m">to</span> ${step("toAp", r.toAp ?? 0, 0, 4)} <span class="fr-m">AP</span>`]);
  } else if (r.what === "evadeSquares") {
    rows.push(["Distance", `+${step("squares", r.squares ?? 1, 1, 6)} <span class="fr-m">extra square(s) on Evade</span>`]);
  } else if (r.what === "weaponProperty") {
    rows.push(["Weapon", sel("weapons", r.weapons ?? "fists", [["fists", "Fists"], ["all", "All its weapons"]], "Weapon")]);
    rows.push(["Property", `${seg("gainsOrLoses", r.gainsOrLoses ?? "loses", [["loses", "Loses"], ["gains", "Gains"]])} ${sel("property", r.property ?? "", ALL_WPROPS(), "Property")}`]);
  } else if (r.what === "startingMastery") {
    rows.push(["Weapon", `<span class="fr-m">the player chooses one with</span> ${sel("masteryProperty", r.masteryProperty, Object.entries(TWOD12.weaponTraits ?? {}), "Property")}`]);
    rows.push(["Starts at", `${step("masteryValue", r.masteryValue ?? 3, 0, 15)} <span class="fr-m">Mastery</span>`]);
  } else {
    rows.push(["Critical", text("criticalText", r.criticalText ?? "", "Extra Critical text (optional)", "wide")]);
    rows.push(["Effects", `<textarea class="fr-ta" data-fr-in="effectsText" placeholder="Extra text appended to the Action" aria-label="Effects text">${esc(r.effectsText ?? "")}</textarea>`]);
  }
  return grid(rows) + help("Modifies a Basic Action, an Action card, an AP cost, the Evade distance, or Weapon properties and Mastery. Which Action: its `when` (stage 6 edits it).");
}

const LIMIT_TOGS = [["cantWillinglyMove", "Can't willingly move"], ["allTerrainDifficult", "All terrain is Difficult Terrain"], ["ignoresDifficultTerrain", "Ignores Difficult Terrain"],
  ["movementTriggersNoReactions", "Its movement triggers no enemy Reactions"], ["actionsTriggerNoReactions", "Its Actions trigger no enemy Reactions"],
  ["passesThroughCreatures", "Pass through creatures without Collision"], ["creaturesNotDifficultTerrain", "Creatures aren't Difficult Terrain"],
  ["cantReactToOrigin", "No Reactions triggered by the origin"], ["cantUseConsumables", "Can't use consumables"]];
function limitsPane(r) {
  const rows = [
    // v0.0.686 (the audit, C1; Chapter 8, Staggered (X)): the type is chosen when the condition is applied (the condition window); fxrules.mjs chosenBlock
    ["Chosen", has("chosenWhenApplied", r.chosenWhenApplied, "Chosen when applied: Reactions, a Frequency or a trait (the condition window asks)")],
    ["Blocks", has("blocksActions", r.blocksActions, "Blocks the Actions its `when` names")],
    r.blocksActions ? whenLine(r.when, "Actions:") : whenLine(r.when),
    ["Limits", LIMIT_TOGS.map(([k, l]) => has(k, r[k], l)).join("")]
  ];
  const mv = r.movement;
  const movePart = part("movement", !!mv, "Movement toward the origin", mv ? `${mv.direction === "awayFromOrigin" ? "away" : "closer"}: ${mv.is === "notAllowed" ? "not allowed" : "Difficult Terrain"}` : "off", mv ? grid([
    ["Direction", seg("movement.direction", mv.direction, [["closerToOrigin", "Closer to origin"], ["awayFromOrigin", "Away from origin"]], "w")],
    ["Rule", seg("movement.is", mv.is, [["difficultTerrain", "Is Difficult Terrain"], ["notAllowed", "Not allowed"]], "w")]
  ]) : "");
  return grid(rows) + movePart + help("Restricts Reactions, Actions, Movement, directional movement toward/away from an origin, or consumables.");
}

const SWL = [["Torch", "#ff9b3d"], ["Holy", "#ffd27a"], ["Moon", "#b8c8ff"], ["Fire", "#ff5a1f"], ["Arcane", "#b07cff"], ["Fey", "#7dffb0"]];
const WHO_OPTS = [["allies", "Allies"], ["enemies", "Enemies"], ["everyone", "Everyone"]];
function sensesPane(r, m) {
  const anims = m.lightAnims ?? [["", "None"]];
  const rows = [
    ["Sight", seg("sight", r.sight ?? NONE, [[NONE, "Normal"], ["obscured", "Sees all as Obscured"], ["cantSee", "Can't see (Blinded)"]], "w")],
    whenLine(r.when),
    ["Perceived as", seg("perceivedShift", r.perceivedShift ?? NONE, [[-1, "1 step harder"], [NONE, "Normal"], [1, "1 step easier"]], "w")],
    r.perceivedShift ? ["By", seg("perceivedBy", r.perceivedBy ?? "enemies", WHO_OPTS, "w")] : null,
    r.perceivedShift ? ["Origin", has("exceptOrigin", r.exceptOrigin, "Exclude the origin")] : null
  ];
  const lt = r.light, an = lt?.animation;
  const lightPart = part("light", !!lt, "Token Light", lt ? `Bright ${lt.bright} / Dim ${lt.dim}` : "off", lt ? grid([
    ["Bright", `${step("light.bright", lt.bright, 0, 12)} <span class="fr-m">squares</span>`],
    ["Dim", `${step("light.dim", lt.dim, 0, 12)} <span class="fr-m">squares beyond the Bright light</span>`],
    ["Color", colorRow("light.color", lt.color, SWL)],
    ["Intensity", `<input type="range" min="0" max="1" step="0.05" data-fr-in="light.alpha" value="${lt.alpha}" aria-label="Intensity"> <span class="fr-m">${lt.alpha}</span>`],
    ["Animation", `${sel("light.animation.type", an?.type ?? "", anims, "Animation")}${an?.type ? ` <span class="fr-m">speed</span>${step("light.animation.speed", an.speed ?? 5, 1, 10)}<span class="fr-m">strength</span>${step("light.animation.intensity", an.intensity ?? 5, 1, 10)}` : ""}`]
  ]) + help("The Bright and Dim light follow the book's Light rules (Obscured, the Hide penalty); color and animation are only the look.") : "");
  const g = r.givesSense;
  const sensePart = part("givesSense", !!g, "Gives a Sense", g ? `${g.name} ${g.range}` : "off", g ? grid([
    ["Name", text("givesSense.name", g.name ?? "", "Tremorsense", "wide")], ["Range", step("givesSense.range", g.range ?? 6, 1, 30)],
    ["Perceives as", seg("givesSense.perceivesAs", g.perceivesAs, [["clear", "Clear"], ["obscured", "Obscured"], ["hidden", "Hidden"]], "w")]
  ]) : "");
  return grid(rows) + lightPart + sensePart + help("Controls sight penalties, perception step shifts, token illumination and senses.");
}

function corePane(r) {
  const opts = Object.entries(R.CORE_BEHAVIORS).map(([k, v]) => [k, v.label]);
  const info = R.CORE_BEHAVIORS[r.behavior];
  return grid([["Behavior", sel("behavior", r.behavior, opts, "Core engine behavior")], whenLine(r.when)]) + help(info?.help ?? "Attaches a built-in spatial or subsystem behavior to this Effect or item.");
}

const ASW = [["Gold", "#e8a33a"], ["Holy", "#ffd27a"], ["Ally", "#4a8fd8"], ["Enemy", "#c0392b"], ["Arcane", "#9b6bd8"], ["Nature", "#4caf6a"]];
const colorRow = (f, v, sw) => `<span class="fr-colors"><input type="color" data-fr-in="${f}" value="${esc(/^#[0-9a-f]{6}$/i.test(v) ? v : "#e8a33a")}" aria-label="Color">${sw.map(([n, c]) => `<button type="button" class="fr-sw${v === c ? " on" : ""}" style="--c:${c}" data-fr="set" data-f="${f}" data-v="${c}">${n}</button>`).join("")}</span>`;
/* v0.0.327 (PACK ZONE; v0.0.750: a list of rows, 2.10): what an area does inside, the Aura's and the Zone's one block: each row a kind (Gives an Effect,
   Heals, Hazardous Terrain, Difficult Terrain, Gains Guard), who it affects and "And the origin". p: the list's path ("inside", "zone.inside"). */
function insideHtml(p, list, m, selfLabel, head = true) {
  const rows = R.normInside(list), names = m.names ?? {};
  const out = rows.map((row, i) => {
    const b = `${p}.${i}`, g = [["Who", seg(`${b}.affects`, row.affects, WHO_OPTS, "w")], ["", has(`${b}.alsoOrigin`, row.alsoOrigin, selfLabel)], whenLine(row.when)];
    let body = "";
    if (row.row === "givesEffect") body = dropped(m, `${b}.effect`, row.effect, "Drop the Effect they have while inside", "from the Effects and Conditions compendiums") + help("Gained on entering, lost on leaving or when the area ends. While carried, its own Ends are not used.");
    else if (row.row === "heals" || row.row === "gainsGuard") g.push([row.row === "heals" ? "Heal" : "Guard", `${text(`${b}.amount`, row.amount, row.row === "heals" ? "1d4" : "@origin.pow", "dice")} <span class="fr-m">at the start of each of their turns inside</span>`]);
    else if (row.row === "hazardousTerrain") {
      g.push(["Triggers", ["entering", "turn", "movement"].map(k => `<span class="fr-tog${row.patterns.includes(k) ? " on" : ""}" data-fr="listtog" data-f="${b}.patterns" data-v="${k}" role="switch" aria-checked="${row.patterns.includes(k)}" tabindex="0"><span class="box"></span>${cap(k)}</span>`).join("")]);
      row.damage.forEach((d, j) => g.push([j ? "" : "Damage", `${text(`${b}.damage.${j}.dice`, d.dice, "1d6", "dice")}${seg(`${b}.damage.${j}.pool`, d.pool, [["B", "[V]"], ["M", "[R]"]])}${sel(`${b}.damage.${j}.subtype`, d.subtype ?? "", SUBS(), "Subtype")}${row.damage.length > 1 ? `<button type="button" class="fr-rm" data-fr="splice" data-f="${b}.damage" data-i="${j}">Remove</button>` : ""}`]));
      g.push(["", `<button type="button" class="fr-addd" data-fr="push" data-f="${b}.damage">+ Another damage</button>`]);
      body = dropped(m, `${b}.effect`, row.effect, "Drop an Effect a creature it affects gains (optional, with its own Ends)", "from the Effects and Conditions compendiums")
        + help("Entering: enters the area (a creature inside when it appears counts). Turn: ends its turn there. Entering and Turn share one hit per turn-cycle; Movement hits once per Movement (Chapter 3).");
    } else body = help("Its squares count double for movement, for the creatures it affects. Forced Movement ignores it.");
    return `<div class="fr-part"><header><span class="fr-tog on"><span class="box"></span>${esc(R.ROW_KINDS[row.row])}</span><span class="fr-psum">${esc(R.rowSummary(row, { names }))}</span><button type="button" class="fr-rm" data-fr="splice" data-f="${p}" data-i="${i}">Remove</button></header><div class="fr-pb">${grid(g)}${body}</div></div>`;
  });
  const add = `<select class="fr-sel fr-addsel" data-fr-addrow="${p}" aria-label="Add a row"><option value="">+ What it does inside</option>${Object.entries(R.ROW_KINDS).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join("")}</select>`;
  return `${head ? `<div class="fr-addsh">What it does inside</div>` : `<div class="fr-addsh first"></div>`}${out.join("")}${add}`;
}
const ROW_NEW = { givesEffect: () => ({ row: "givesEffect", affects: "enemies", effect: {} }), heals: () => ({ row: "heals", affects: "allies", amount: "1d4" }), hazardousTerrain: () => ({ row: "hazardousTerrain", affects: "enemies", patterns: ["entering", "turn"], damage: [{ dice: "1d6", pool: "B" }] }), difficultTerrain: () => ({ row: "difficultTerrain", affects: "enemies" }), gainsGuard: () => ({ row: "gainsGuard", affects: "allies", amount: "@origin.pow" }) };
/** The "Shown on the map" row (the Aura's and the Zone's). p: "" (a rule) or "zone.". */
const mapRow = (p, o, n) => `<div class="fr-part${o.drawn === false ? " off" : ""}"><header>${tog(`${p}drawn`, o.drawn !== false, "Shown on the map")}<span class="fr-psum">${o.drawn === false ? "off" : "outline and squares"}</span></header><div class="fr-pb">${grid([["Outline", colorRow(`${p}outlineColor`, o.outlineColor ?? "", ASW)], ["Squares", colorRow(`${p}fillColor`, o.fillColor ?? "", ASW)]])}
  <div class="fr-aurapv" style="--o:${esc(o.outlineColor || "#e8a33a")};--f:${esc(o.fillColor || "#e8a33a")};--n:${Math.min(4, Math.max(1, Number(n) || 2))}"><span class="tok">Y</span></div>${help("Off: the area still works, it isn't drawn.")}</div></div>`;
function auraPane(r, m) {
  return grid([["Size", `<span class="fr-m">Aura</span> ${text("size", r.size, "2 or @origin.pow", "dice")} <span class="fr-m">squares</span>`], whenLine(r.when)])
    + help("Counted from every square it occupies (Chapter 3, Aura). Allies and enemies are judged from this creature's side; a neutral creature counts as an enemy.")
    + insideHtml("inside", r.inside, m, "And this creature itself")
    + `<div class="fr-addsh">On the map</div>${mapRow("", r, r.size)}`;
}
export const PANES = {   // v0.0.737: exported for test t493 (each field path it writes is a declared key of its type)
  rolls: rollsPane, stats: statsPane, actionPoints: apPane, atMoment: atMomentPane, grants: grantsPane, changesAction: changesActionPane, limits: limitsPane, senses: sensesPane, aura: auraPane, coreBehavior: corePane
};

/* ------------------------------------------------------------------ Ends */
/** v0.0.602 (playtest 22, Lucas: "make the effect item works as a picked duration"): the Fading row's help (Chapter 2, Fading). */
const fadingHelp = valued => (valued ? "Fading (Chapter 2): its value is the rounds left; it counts down like Rounds, the value −1 at each count, and ends at 0." : "Fading (Chapter 2) needs a value to fade: without one (Advanced: It has a value), it lasts 1 round.");
const ATTR_OPTS = [["body", "Body"], ["mind", "Mind"], ["appeal", "Appeal"], ["instinct", "Instinct"], ["betterOfBodyInstinct", "Better of Body / Instinct"], ["betterOfMindAppeal", "Better of Mind / Appeal"]];
const endPart = (k, on, title, sum, body) => `<div class="fr-part${on ? "" : " off"}"><header>${has(`ends.${k}`, on, title)}<span class="fr-psum">${on ? esc(sum) : "off"}</span></header><div class="fr-pb">${on ? body : ""}</div></div>`;
const originStates = e => [["down", "Goes Down"], ["bloodied", "Becomes Bloodied"], ["strained", "Becomes Strained"]].map(([k, l]) => `<span class="fr-tog${(e.originBecomes ?? []).includes(k) ? " on" : ""}" data-fr="listtog" data-f="ends.originBecomes" data-v="${k}" role="switch" aria-checked="${(e.originBecomes ?? []).includes(k)}" tabindex="0"><span class="box"></span>${l}</span>`).join("");
function endsHtml(e, m) {
  if (m.zoneMode) return zoneEndsHtml(e, m);
  const sm = R.endsSummaries(e, m), d = e.duration, s = e.save, ua = e.theyUseAction, ro = e.theyRoll;
  return `<div class="fr-endlist">
    ${endPart("duration", !!d, "Time", sm.duration, d ? grid([["Lasts", seg("ends.duration.until", d.until, [["endOfTurn", "EoT"], ["rounds", "Rounds"], ["fading", "Fading"], ["endOfEncounter", "EoE"]], "w")], d.until === "rounds" ? ["Rounds", step("ends.duration.rounds", d.rounds ?? 1, 1, 20)] : null]) + help(d.until === "fading" ? fadingHelp(m.adv?.hasValue) : "Rounds count down at the end of the origin's turn. EoT ends at the end of the affected creature's turn.") : "")}
    ${endPart("save", !!s, "A Save / Shake Off", sm.save, s ? grid([["Save", sel("ends.save.attribute", s.attribute, ATTR_OPTS, "Save")], ["DC", `${seg("ends.save.dc", s.dc === "origin" ? "origin" : "number", [["number", "A number"], ["origin", "The origin's"]], "w")}${s.dc !== "origin" ? step("ends.save.dc", s.dc, 5, 30) : ""}`],
      ["Rolled", seg("ends.save.rolled", s.rolled, [["endOfTurn", "End of their turn"], ["withShakeOff", "Shake Off (1 AP)"]], "w")], ["Tier 2", seg("ends.save.onTier2", s.onTier2, [["nothing", "Nothing"], ["ends", "Ends"], ["halvedAndEnds", "Halved & ends"]], "w")]]) + help("Tier 1: nothing. Tier 3: it ends.") : "")}
    ${endPart("originBecomes", !!e.originBecomes, "Origin state", sm.originBecomes, grid([["Ends when", originStates(e)]]) + help("Unconscious or leaving the scene count as Down."))}
    ${endPart("theyUseAction", !!ua, "They use an Action", sm.theyUseAction, grid([whenLine(ua?.when, "an Action"), ["", has("ends.theyUseAction.lastsThroughIt", !!ua?.lastsThroughIt, "It lasts through that Action (ends when they start another, or their turn ends)")]]))}
    ${endPart("theyRoll", !!ro, "They roll", sm.theyRoll, grid([whenLine(ro?.when, "a roll")]))}
    ${endPart("theyLeaveSquare", !!e.theyLeaveSquare, "They leave their square", sm.theyLeaveSquare ?? "", help("Ends as soon as the affected creature leaves its current square."))}
    ${endPart("originStopsThreatening", !!e.originStopsThreatening, "Origin stops threatening", sm.originStopsThreatening ?? "", help("Ends when the origin no longer threatens this creature."))}
    ${endPart("theyGainHigherGuard", !!e.theyGainHigherGuard, "They gain a higher Guard", sm.theyGainHigherGuard ?? "", help("Ends if the creature gains a Guard strictly higher than this Effect's remaining Guard (including unspent-AP Guard)."))}
    <div class="fr-part${m.adv?.keepsAfterEncounter ? "" : " off"}"><header>${tog("@keepsAfterEncounter", !!m.adv?.keepsAfterEncounter, "Doesn't end at the end of the encounter")}<span class="fr-psum">${m.adv?.keepsAfterEncounter ? "stays" : "default"}</span></header><div class="fr-pb">${help("By default, effects measured in turns or rounds (EoT, rounds, Fading, EoE), Guard, and Lingering end when an encounter ends. Tick this for effects that last beyond a fight (minutes, hours, until a Rest).")}</div></div>
  </div>`;
}

/** v0.0.327 (PACK ZONE): a Zone's Ends: Time (Rounds or This encounter: no EoT), Origin goes Down, Someone uses an Action, Its origin places it again. */
function zoneEndsHtml(e, m) {
  const o = m.originName || "the origin", d = e.duration, so = e.someoneEndsIt;
  const dis = (title, why) => `<div class="fr-part off dis"><header><span class="fr-tog" aria-disabled="true"><span class="box"></span>${title}</span><span class="fr-psum">${why}</span></header></div>`;
  const until = d?.until === "endOfEncounter" ? "endOfEncounter" : "rounds";
  return `<div class="fr-endlist">
    ${endPart("duration", !!d, "Time", until === "endOfEncounter" ? "EoE" : `${d?.rounds ?? 1} round${(d?.rounds ?? 1) === 1 ? "" : "s"}`, grid([["Lasts", seg("ends.duration.until", until, [["rounds", "Rounds"], ["endOfEncounter", "EoE"]], "w")], until === "rounds" ? ["Rounds", step("ends.duration.rounds", d?.rounds ?? 1, 1, 20)] : null]) + help("Counts down at the end of the slot in which it was placed (Chapter 2). No EoT: a placed area has no turn of its own. An Action that sets its own rounds (its Version) keeps them."))}
    ${dis("A Save", "not for a Zone")}
    ${endPart("originBecomes", !!e.originBecomes, "Origin goes Down", o, grid([["Ends when", originStates(e)]]) + help("Unconscious or leaving the scene count too."))}
    ${dis("They use an Action", "not for a Zone")}
    ${endPart("someoneEndsIt", !!so, "Someone uses an Action", so ? `${so.who === "origin" ? o : "anyone in Reach"} · ${so.ap} AP` : "", so ? grid([["Who", seg("ends.someoneEndsIt.who", so.who, [["origin", "The origin"], ["originOrCreatureInReach", "Anyone within Reach of it"]], "w")], ["Cost", `${step("ends.someoneEndsIt.ap", so.ap, 0, 3)} <span class="fr-m">AP, an Interact</span>`]]) + help("Dismissing it (the origin) or putting it out (stamping on embers, anyone in Reach): the Zone's card in the chat has the button.") : "")}
    ${endPart("originPlacesAgain", !!e.originPlacesAgain, "Its origin places it again", o, help("When its origin places this Zone again, the earlier one ends (Burning Ground's Special): one of it at a time for each origin."))}
  </div>${help("A Save has no bearer to roll it: the rows stay greyed so the list keeps the same rows as on a creature.")}`;
}
/** v0.0.327 (PACK ZONE): the Zone layout (Where it is: On the map): The area, What it does inside, On the map. m.zoneAction: the Action that places it. */
function zoneHtml(zIn, m) {
  const z = R.normZone(zIn), a = m.zoneAction;
  let area = `<div class="fr-sub">Shape and size</div>${seg("zone.area", z.area, [["fromAction", "From the Action"], ["setHere", "Set here"]], "w")}`;
  // v0.0.329 (Lucas: "effects can't be placed on the map"): Place on the map with either choice; no Action found: the shape set here is used
  const place = m.canPlace ? `<button type="button" class="fr-place" data-fr="placeZone"><i class="fa-solid fa-vector-square"></i> Place on the map</button>` : "";
  if (z.area === "fromAction" && a) {
    area += `<div class="fr-dropped is-a"><span class="fr-dk">Action</span><b>${esc(a.name)}</b>${a.cost ? `<span class="fr-cost">${esc(a.cost)}</span>` : ""}${a.freq ? ` <span class="fr-m">· ${esc(a.freq)}</span>` : ""}<div class="fr-m2">Area: ${esc(a.area || "?")} · Distance: ${esc(String(a.dist || "?").replace(/\.$/, ""))}${a.more ? ` · and ${a.more} more Action${a.more === 1 ? "" : "s"}` : ""}. Its Place Area button keeps the area on the map.</div></div>` + place;
    area += help("The card's Area line is the only place the shape is written: change the card, and every Zone it places changes with it. Every area spreads from its Point of Origin (Chapter 3, Areas).");
  } else {
    const pv = R.previewCells(z.shape, z.size), N = pv.N;
    if (z.area === "fromAction") area += `<p class="fr-m">No Action applies this effect yet, so its area is the one below. Put it in an Action's effects for the Action's own area.</p>`;
    area += grid([["Shape", seg("zone.shape", z.shape, [["emanation", "Emanation"], ["burst", "Burst"], ["line", "Line"], ["trail", "Trail"]], "w")], ["Size", `${text("zone.size", z.size, "2 or @origin.pow", "dice")} <span class="fr-m">${z.shape === "line" ? "squares long" : "squares"}</span>`]])
      + `<div class="fr-zpv" style="--o:${esc(z.outlineColor || "#e8a33a")};--f:${esc(z.fillColor || "#e8a33a")};grid-template-columns:repeat(${N},12px)">${Array.from({ length: N * N }, (_, i) => `<i class="${pv.cells.has(`${i % N},${Math.floor(i / N)}`) ? "in" : ""}${i === Math.floor(N * N / 2) ? " c" : ""}"></i>`).join("")}</div>`
      + place
      + help("Placed by hand (a GM's trap): press Place on the map, or drag the Effect onto the map, and draw it where you want. An Emanation stays where it is placed; for an area that follows a creature, use an Aura rule instead.");
  }
  return `<section class="fr-sec"><h3>The area</h3>${area}</section>
    <section class="fr-sec"><h3>What it does inside <small>shared with the Aura</small></h3>${insideHtml("zone.inside", z.inside, m, `And the origin${m.originName ? ` (${esc(m.originName)})` : ""}`, false)}</section>
    <section class="fr-sec"><h3>On the map</h3>${mapRow("zone.", z, z.size)}</section>`;
}

/* ------------------------------------------------------------------ the tab */
/**
 * m: { host ("effect" | "feature" | "talent" | "action" | "weapon" | "armor" | "gear" | "folk"), name, rules, ends, ifAppliedAgain, sel (a rule id),
 *   names { ref: name }, items { ref: { name, type, valued, src, cost, freq, line } }, originName, bearerName, applied (null, or { spent: [ids] }),
 *   hover (the "Write it yourself" text), own (its field open), help (the ? on), auto { rank, note, ranks: [[key, label]] },
 *   adv { isCondition, hasValue, maxValue, appliedToUser, keepsAfterEncounter }, where ("onCreature" | "onMap"), zone, lightAnims, valuedHost }
 */
export function fxTabHtml(m) {
  const host = m.host || "effect", rules = (m.rules ?? []).map(R.normRule), ends = R.normEnds(m.ends), again = R.normIfAppliedAgain(m.ifAppliedAgain);
  const ctx = { originName: m.originName || (m.applied ? "" : "its origin"), names: { ...(m.names ?? {}), ...Object.fromEntries(Object.entries(m.items ?? {}).map(([k, v]) => [k, v.name])) }, host };
  const selR = rules.find(r => r.id === m.sel) ?? rules[0] ?? null, spent = new Set(m.applied?.spent ?? []);
  const onMap = host === "effect" && m.where === "onMap";   // v0.0.327 (PACK ZONE)
  const built = onMap ? `${R.plainText(R.zoneSentence(m.zone, { ...ctx, action: m.zoneAction }))} ${R.zoneEndsSentence(ends, ctx)}`
    : host === "effect" ? R.hoverCardText(rules, ends, ctx) : R.hoverCardText(rules, {}, ctx).replace(/\s*Lasts until removed\.$/, "");
  const own = String(m.hover ?? "").trim(), hoverKey = host === "effect" ? "@hoverText" : "@hover";
  const tip = `<div class="fr-tip" aria-live="polite"><b>${esc(m.name || "Effect")}</b> ${esc(own || built || "Does nothing yet.")}</div>
    <p class="fr-own">This is what players see on hover. <a data-fr="own" role="button" tabindex="0">${own ? "Your own text (empty it to go back)" : "Write it yourself"}</a>${m.own || own ? text(hoverKey, own, "Leave empty to keep the text built from the rules", "wide fr-ownin") : ""}</p>`;
  const list = rules.map(r => {
    const k = R.RULE_TYPES[r.ruleType] ?? { tile: "?", cls: "rule" };
    return `<div class="fr-it${selR?.id === r.id ? " on" : ""}${spent.has(r.id) ? " spent" : ""}" data-fr="sel" data-rid="${esc(r.id)}" role="button" tabindex="0"><span class="fr-kind k-${k.cls}">${k.tile}</span><span class="fr-itxt">${esc(R.ruleLabel(r, ctx))}${spent.has(r.id) ? ' <em class="fr-spent">spent</em>' : ""}</span><button type="button" class="fr-trash" data-fr="del" data-rid="${esc(r.id)}" aria-label="Remove this rule"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 4h10M6.5 4V2.5h3V4M4.5 4l.7 9.5h5.6l.7-9.5M7 6.5v5M9 6.5v5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`;
  }).join("");
  const add = `<select class="fr-sel fr-addsel" data-fr-add aria-label="Add a rule"><option value="">+ Add rule</option>${R.ADD_MENU.map(([g, ks]) => `<optgroup label="${esc(g)}">${ks.map(k => `<option value="${k}">${esc(R.RULE_TYPES[k].title)}</option>`).join("")}</optgroup>`).join("")}</select>`;
  let pane = `<p class="fr-m">Add a rule, or drop an Effect or an Action here.</p>`;
  if (selR) {
    const viewM = { ...m, names: ctx.names, originName: ctx.originName };
    const body = PANES[selR.ruleType]?.(selR, viewM) ?? help("A rule of an unknown type: it does nothing.");
    pane = `<h4>${esc(R.RULE_TYPES[selR.ruleType]?.title ?? selR.ruleType)}</h4><div class="fr-says">${R.sentenceHtml(R.sentence(selR, ctx))}</div><div class="fr-pane-body" data-rid="${esc(selR.id)}">${body}</div>`;
  }
  const hostNote = HOST_HINTS[host] ? ` · ${HOST_HINTS[host]}` : "";
  const what = `<section class="fr-sec"><h3>What it does <small>${rules.length} rule${rules.length === 1 ? "" : "s"}${hostNote}</small></h3><div class="fr-md"><div class="fr-lst">${list}<div class="fr-adds">${add}</div></div><div class="fr-pane">${pane}</div></div></section>`;
  if (host !== "effect") return `<div class="fr-tab${m.help ? " fr-helpon" : ""}" data-host="${host}">${host === "action" ? "" : tip}${what}</div>`;   // v0.0.355: an Action's card is its preview
  const endsSec = `<section class="fr-sec"><h3>Ends <small>at the first of these; none ticked: until removed</small></h3><div data-scope="ends">${endsHtml(ends, { ...m, names: ctx.names, originName: ctx.originName, zoneMode: onMap })}</div></section>`;
  const whereSec = `<section class="fr-sec"><h3>Where it is <small>an effect is worn or placed</small></h3>${seg("@where", onMap ? "onMap" : "onCreature", [["onCreature", "On a creature"], ["onMap", "On the map (a Zone)"]], "w")}
    ${help("On a creature: the rules below need a bearer. On the map: the effect has no bearer; it is the area, and what it does to creatures inside. Switching keeps both sides' settings.")}</section>`;
  const body = onMap ? zoneHtml(m.zone, { ...m, names: ctx.names, originName: m.originName }) : what;
  const againOpen = !!again.stacking || !!again.exclusiveGroup;
  const againSec = `<details class="fr-adv"${againOpen ? " open" : ""}><summary>If it's applied again <span class="fr-psum">${esc(R.ifAppliedAgainSummary(again))}</span></summary>${grid([
    ["Stacking", sel("ifAppliedAgain.stacking", again.stacking ?? NONE, [[NONE, "Keep the higher and longer"], ...Object.entries(R.STACKING_MODES)], "Stacking")],
    ["Exclusive group", text("ifAppliedAgain.exclusiveGroup", again.exclusiveGroup ?? "", "e.g. grab, woven, summon (optional)", "wide")],
    again.exclusiveGroup ? ["Max active", `${step("ifAppliedAgain.exclusiveGroupMax", again.exclusiveGroupMax ?? 1, 1, 10)} <span class="fr-m">per origin</span>`] : null
  ])}${help("Controls how multiple copies of this effect stack and whether applying it replaces older effects in the same exclusivity group.")}</details>`;
  const a = m.auto ?? {}, dia = a.note ? "half" : "full";
  const autoSec = `<details class="fr-auto"><summary><span class="fr-dia ${dia}" aria-hidden="true"></span>${a.note ? "Partly automated" : "Automated"}</summary>
    ${grid([["Rank", sel("@automation", a.rank ?? "", a.ranks ?? [["", "(not set)"]], "Automation rank")], ["Players do", `<textarea class="fr-ta" data-fr-in="@automationNote" placeholder="What the players do themselves" aria-label="Players do">${esc(a.note ?? "")}</textarea>`]])}
    ${help("The rank is the diamond chip the cards show (Bronze to Gold). Automated when nothing is left to the players; Players do: what Foundry doesn't do yet (the diamond's tooltip).")}</details>`;
  const d = m.adv ?? {};
  const advSec = `<details class="fr-adv"><summary>Advanced</summary>${grid([["Kind", tog("@isCondition", d.isCondition, "A condition (a named state of the book)")], ["", tog("@hasValue", d.hasValue, "It has a value (like Vulnerable 2)")],
    d.hasValue ? ["At most", `${step("@maxValue", d.maxValue ?? 0, 0, 20)} <span class="fr-m">(0 = no cap)</span>`] : null,   // v0.0.616: its value's cap
    ["Placed on", seg("@appliedToUser", String(!!d.appliedToUser), [["false", "the target"], ["true", "the creature that used the Action"]], "w")]])}
    ${help("These are the effect's own fields, as before. The JSON tab shows everything.")}</details>`;
  // v0.0.324 (Lucas): no "Origin: the creature that used the Action" switch: with an Action behind it, the origin is always its user; without one, it asks
  return `<div class="fr-tab${m.help ? " fr-helpon" : ""}" data-host="effect">${tip}${whereSec}${body}${endsSec}${againSec}${autoSec}${advSec}</div>`;
}

/* ------------------------------------------------------------------ the events */
/** What the item's own fields a control may change ("@field"). */
const ITEM_FIELDS = { where: "s", hover: "s", hoverText: "s", automation: "s", automationNote: "s", isCondition: "b", hasValue: "b", maxValue: "n", appliedToUser: "b", userIsOrigin: "b", keepsAfterEncounter: "b" };
/**
 * The update of one save: the rules (sparse), Ends, ifAppliedAgain, Zone, and the hover text built from them. Pure. v0.0.750 (final-spec 2.9):
 * Ends, ifAppliedAgain and the Zone are written whole (ForcedReplacement: replaceWhole), so a key taken out is gone.
 */
export function saveUpdate(rules, ends, host = "effect", names = {}, zone = null, where = "onCreature", action = null, ifAppliedAgain = null) {
  const clean = rules.map(R.normRule), normE = R.normEnds(ends);
  const upd = {
    "system.rules": clean.map(R.sparseRule),
    "system.autoHover": host === "effect"
      ? R.hoverCardText(clean, normE, { originName: "{origin}", names, host })
      : R.hoverCardText(clean, {}, { originName: "its origin", names, host }).replace(/\s*Lasts until removed\.$/, "")
  };
  if (host === "effect" && zone) {
    upd["system.zone"] = R.replaceWhole(R.sparseZone(zone));
    if (where === "onMap") upd["system.autoHover"] = `${R.plainText(R.zoneSentence(zone, { originName: "{origin}", names, action }))} ${R.zoneEndsSentence(normE, { originName: "{origin}" })}`;
  }
  if (host === "effect") {
    upd["system.ends"] = R.replaceWhole(R.sparseEnds(normE));
    if (ifAppliedAgain) upd["system.ifAppliedAgain"] = R.replaceWhole(R.sparseIfAppliedAgain(ifAppliedAgain));
  }
  return upd;
}
/** Read a dropped document: an Effect or an Action, its name and what the pane shows. */
export async function dropInfo(doc) {
  if (!doc) return null;
  const s = doc.system ?? {};
  if (doc.type === "action") {
    const aps = [...new Set((s.versions ?? []).map(v => Number(v.ap) || 0))].sort((a, b) => a - b);
    const strip = h => String(h ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const line = strip(s.trigger) ? `${s.reactionKind === "interrupt" ? "Interrupt" : "Trigger"}: ${strip(s.trigger)}` : (strip(s.versions?.[0]?.effects) || strip(s.description)).slice(0, 120);
    return { name: doc.name, type: "action", cost: aps.length ? `${aps.join("/")}${s.reaction ? "R" : " AP"}` : "", freq: TWOD12.frequencies?.[s.frequency] ?? "", line };
  }
  if (doc.type === "effect") {
    const rs = (s.rules ?? []).map(R.normRule), en = R.normEnds(s.ends ?? {});
    const usesOrigin = JSON.stringify(rs.map(r => r.when ?? [])).includes("origin") || rs.some(r => (r.ruleType === "coreBehavior" && r.behavior === "heldInReach") || (r.ruleType === "limits" && (r.movement || r.cantReactToOrigin))) || !!en.originBecomes;
    const src = s.isCondition && usesOrigin ? "by"   /* v0.0.686 (the audit): one word, no condition name in code */ : "";
    return { name: doc.name, type: "effect", valued: !!s.hasValue, src };
  }
  return null;
}

/**
 * Wire the tab. sheet: { item (the document, or the applied effect's temporary item), host, _fr (the view's state: sel, own), render() }.
 * The changes are saved with saveUpdate; a token is asked for an origin with the bottom bar (pickbar.mjs).
 */
export function wireFxTab(sheet, root) {
  const tab = root.querySelector(".fr-tab");
  if (!tab || tab.dataset.wired) return;
  tab.dataset.wired = "1";
  const st = (sheet._fr ??= { sel: "", own: false, names: {} });
  const host = tab.dataset.host || "effect";
  const sys = () => sheet.item.system;
  const plain = v => foundry.utils.deepClone(typeof v?.toObject === "function" ? v.toObject() : v);
  const work = () => ({
    rules: (plain(sys().rules) ?? []).map(R.normRule),
    ends: R.normEnds(plain(sys().ends ?? {})),
    zone: R.normZone(plain(sys().zone ?? {})),
    ifAppliedAgain: R.normIfAppliedAgain(plain(sys().ifAppliedAgain ?? {}))
  });
  const save = async (w, extra = {}) => {
    const upd = { ...saveUpdate(w.rules, w.ends, host, st.names, host === "effect" ? w.zone : null, sys().where, st.zoneAction ?? null, host === "effect" ? w.ifAppliedAgain : null), ...extra };
    try { await sheet.item.update(upd); } catch (e) { console.warn("twod12 | rules", e); ui.notifications.warn("This effect can't be changed here."); }
  };
  const selected = w => w.rules.find(r => r.id === (st.sel || w.rules[0]?.id));
  /** The object a path is in: "ends.…" Ends, "ifAppliedAgain.…", "zone.…" the Zone, anything else the selected rule. */
  const scope = (w, path) => {
    for (const k of ["ends", "ifAppliedAgain", "zone"]) if (path.startsWith(`${k}.`)) return [w[k], path.slice(k.length + 1)];
    return [selected(w), path];
  };
  /** Change one path ("@field" on the item). */
  const change = async (path, fn) => {
    if (path.startsWith("@")) { const k = path.slice(1); const v = fn(get(sys(), k)); return sheet.item.update({ [`system.${k}`]: ITEM_FIELDS[k] === "b" ? (v === true || v === "true") : ITEM_FIELDS[k] === "n" ? Math.max(0, Math.trunc(Number(v)) || 0) : v }); }
    const w = work(), [o, p] = scope(w, path);
    if (!o) return;
    put(o, p, fn(get(o, p)));
    fixUp(o, p);
    return save(w);
  };
  /** After a change: a stat, a `what`, a `does` or a save's DC that needs its own keys. */
  const fixUp = (r, p) => {
    if (p === "stat") { if (!["immunity", "frequencyUses"].includes(r.stat) && r.amount === undefined) r.amount = 1; if (["defense", "speed"].includes(r.stat)) { r.countsAs ??= "bonus"; if (r.stat === "defense") r.defense ??= "every"; } if (r.stat === "frequencyUses") r.frequency ??= "round"; if (r.stat === "attributes") r.attributes ??= ["body"]; }
    if (p === "save.dc" && r.save && r.save.dc === "number") r.save.dc = 13;
    if (p === "does" && r.does === "damage") r.dice ??= "1d6";
    if (p === "duration.until" && r.duration?.until === "rounds") r.duration.rounds ??= 1;
  };
  const asType = (cur, v) => (v === NONE ? NONE : typeof cur === "number" ? (/^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v) : typeof cur === "boolean" ? v === "true" : /^-?\d+$/.test(v) && cur === undefined ? Number(v) : v);
  tab.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-fr]");
    if (!b || !tab.contains(b)) return;
    const a = b.dataset.fr, f = b.dataset.f;
    if (a === "sel") { if (ev.target.closest("[data-fr='del']")) return; st.sel = b.dataset.rid; return sheet.render(); }
    ev.preventDefault();
    if (a === "del") { ev.stopPropagation(); const w = work(); w.rules = w.rules.filter(r => r.id !== b.dataset.rid); if (st.sel === b.dataset.rid) st.sel = ""; return save(w); }
    if (a === "own") { st.own = !st.own; const k = host === "effect" ? "hoverText" : "hover"; if (!st.own && String(sys()[k] ?? "").trim()) return sheet.item.update({ [`system.${k}`]: "" }); return sheet.render(); }
    if (a === "has") return change(f, cur => (cur === undefined || cur === false ? (PART_NEW[lastKey(f)]?.() ?? true) : NONE));
    if (a === "uses") return change("nextRollOnly", () => NONE).then(() => {
      const w = work(), r = selected(w); if (!r) return;
      delete r.nextRollOnly; delete r.oncePer;
      if (b.dataset.v === "next") r.nextRollOnly = true; else if (b.dataset.v === "round") r.oncePer = "round";
      return save(w);
    });
    if (a === "listtog") return change(f, cur => { const l = [...(cur ?? [])], v = b.dataset.v; const n = l.includes(v) ? l.filter(x => x !== v) : [...l, v]; return n.length ? n : (f.endsWith("originBecomes") ? ["down"] : n); });
    if (a === "set") return change(f, cur => asType(cur, b.dataset.v));
    if (a === "tog") return change(f, cur => (f.endsWith("drawn") ? (cur === false ? NONE : false) : (cur ? NONE : true)));
    if (a === "step") return change(f, cur => {
      if (typeof cur === "string" && cur.trim() && !/^\s*[+-]?\d+\s*$/.test(cur)) return cur;   // a formula: − / + leave it as it is
      const v = Math.max(Number(b.dataset.min), Math.min(Number(b.dataset.max), (Number(cur) || 0) + Number(b.dataset.d)));
      return typeof cur === "string" ? String(v) : v;
    });
    if (a === "tier") return change(f, cur => { const t = Number(b.dataset.v), l = [...(cur ?? [])]; return (l.includes(t) ? l.filter(x => x !== t) : [...l, t]).sort(); });
    if (a === "untrait") return change(f, cur => (cur ?? []).filter(k => k !== b.dataset.v));
    if (a === "push") return change(f, cur => [...(cur ?? []), f.endsWith("tierRiders") ? { tiers: [3], text: "" } : f.endsWith("damage") ? { dice: "1d4", pool: "B" } : { dice: "1d4", pool: "B", tiers: [1, 2, 3] }]);
    if (a === "splice") return change(f, cur => (cur ?? []).filter((x, i) => i !== Number(b.dataset.i)));
    if (a === "placeZone") return sheet.placeZone?.();   // v0.0.327 (PACK ZONE): Set here, placed by hand
  });
  tab.addEventListener("keydown", ev => { if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches?.("[data-fr][tabindex]")) { ev.preventDefault(); ev.target.click(); } });
  tab.addEventListener("change", async ev => {
    const el = ev.target;
    if (el.matches("[data-fr-add]")) {
      const type = el.value; el.value = "";
      if (!type) return;
      const w = work(), r = R.defaultRule(type);
      w.rules.push(r); st.sel = r.id;
      return save(w);
    }
    if (el.matches("[data-fr-addrow]")) {   // v0.0.750: a row of an Aura's or a Zone's inside
      const kind = el.value; el.value = "";
      if (!ROW_NEW[kind]) return;
      return change(el.dataset.frAddrow, cur => [...(cur ?? []), ROW_NEW[kind]()]);
    }
    if (el.matches("[data-fr-trait]")) { const v = el.value; el.value = ""; if (!v) return; return change(el.dataset.frTrait, cur => [...new Set([...(cur ?? []), v])]); }
    if (el.matches("[data-fr-in]")) {
      const f = el.dataset.frIn, v = el.type === "range" ? Number(el.value) : el.value;
      return change(f, cur => (v === NONE ? NONE : typeof cur === "number" && el.type !== "text" ? Number(v) || 0 : (el.tagName === "SELECT" && v === "" && !f.startsWith("@") ? NONE : v)));
    }
  });
  // Drops: on a drop zone, into that path ({ uuid, name }); anywhere else on the tab, a new Grants rule holding it (unless a Grants rule is selected: into it).
  tab.addEventListener("dragover", ev => ev.preventDefault());
  tab.addEventListener("drop", async ev => {
    ev.preventDefault(); ev.stopPropagation();
    let data = null;
    try { data = JSON.parse(ev.dataTransfer?.getData("text/plain") || "null"); } catch (e) { data = null; }
    const doc = data?.uuid ? await fromUuid(data.uuid) : null;
    const info = await dropInfo(doc);
    if (!info) return ui.notifications.warn("Drop an Effect or an Action.");
    st.names[doc.uuid] = doc.name;
    const zone = ev.target.closest("[data-fr-drop]")?.dataset.frDrop;
    const w = work(), ref = { uuid: doc.uuid, name: doc.name };
    if (zone && zone !== "effect" && zone !== "action") {
      if (info.type !== "effect") return ui.notifications.warn("Drop an Effect here.");
      const [o, p] = scope(w, zone);
      if (!o) return;
      put(o, p, ref);
      return save(w);
    }
    let r = selected(w);
    if (!(r?.ruleType === "grants")) { r = R.defaultRule("grants"); w.rules.push(r); st.sel = r.id; }
    delete r.effect; delete r.action;
    if (info.type === "action") { r.action = ref; r.actionAs ??= "known"; if (r.moment === "dealsDamage") delete r.moment; delete r.effectValue; }
    else { r.effect = ref; delete r.actionAs; }
    return save(w);
  });
}
