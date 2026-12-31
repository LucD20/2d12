// v0.0.323 PACK EFFECT-SHEET: the Details tab of the Effect window (and the Passive of a Feature or Talent), Lucas's "Prototype C"
// (foundry/mockups/effect-rules-mockups.html): the hover card preview, the rule list and the selected rule's pane, Ends, Automation, Advanced.
//   fxTabHtml(model): the HTML, pure (the tests render it).
//   wireFxTab(sheet, root): the events. Every change edits a copy of the rules and Ends, then saves them (saveUpdate)
//   and the built hover text, in one update (the item sheet, or the applied effect's editor, which writes it into the effect).
// v0.0.750 (the Effect redesign, stage 5): the panes write the new shapes (final-spec 2.1-2.10): a part is there or not (no `.on`), each field its
// new name. A rule's `when` (and an ending's, an area row's) is shown read-only, in its words: stage 6 (the editor as a listing) edits it.
import { TWOD12, costsR } from "./config.mjs";
import * as R from "./fxrules.mjs";
import * as X from "./fxlines.mjs";
import * as C from "./fxcode.mjs";
import { tryRule, namedActions, fitsAction } from "./fxtry.mjs";
import { PART_NEW } from "./fxlines.mjs";
import { slugOf, actionSlugOf } from "./facts.mjs";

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
export const text = (f, v, ph = "", cls = "") => `<input type="text" class="fr-in ${cls}" data-fr-in="${f}" value="${esc(v)}" placeholder="${esc(ph)}" aria-label="${esc(ph || f)}">`;
export const sel = (f, cur, opts, label = "") => `<select class="fr-sel" data-fr-in="${f}" aria-label="${esc(label || f)}">${opts.map(([v, l, dis]) => `<option value="${esc(v)}"${String(cur) === String(v) ? " selected" : ""}${dis ? " disabled" : ""}>${esc(l)}</option>`).join("")}</select>`;
const grid = rows => `<div class="fr-pgrid">${rows.filter(Boolean).map(([l, c]) => `<span class="fr-pl">${l}</span><div class="fr-pc">${c}</div>`).join("")}</div>`;
const help = t => `<p class="fr-help">${t}</p>`;
const tiersRow = (f, list) => [1, 2, 3].map(t => `<span class="fr-tog${(list ?? []).includes(t) ? " on" : ""}" data-fr="tier" data-f="${f}" data-v="${t}" role="switch" aria-checked="${(list ?? []).includes(t)}" tabindex="0"><span class="box"></span>T${t}</span>`).join("");
const SUBS = () => Object.entries(TWOD12.subtypes ?? {}).map(([k, v]) => [k, k ? v : "None"]);
const DMG_SUBS = () => [...SUBS().slice(0, 1), ["W", "The weapon's"], ...SUBS().slice(1)];   // v0.0.345: Extra damage of the weapon's subtype (Marked Quarry)
const NAMES = [["", "n/a"], ["field", "Field"], ["environment", "Environment"], ["pressure", "Pressure"], ["support", "Support"], ["item", "Item"]];
const cap = s => String(s ?? "").replace(/^./, c => c.toUpperCase());

/** v0.0.750 (stage 5): a `when` in its words, read-only (stage 6 edits it). */

/* ------------------------------------------------------------------ drop zones */
/** A dropped Effect or Action ({ uuid, name }) at a path. */
function dropped(m, f, ref, label = "Drop an Effect or an Action here", small = "") {
  const info = m.items?.[ref?.uuid] ?? m.items?.[`name:${ref?.name}`] ?? null, name = info?.name || ref?.name || "";
  if (!ref?.uuid && !name) return `<div class="fr-drop" data-fr-drop="${f}">${label}${small ? `<br><small>${small}</small>` : ""}</div>`;
  const isA = info?.type === "action" || /(^|\.)action$/.test(f);
  return `<div class="fr-dropped${isA ? " is-a" : ""}" data-fr-drop="${f}"><span class="fr-dk">${isA ? "Action" : "Effect"}</span><b>${esc(name || "?")}</b>${isA && info?.cost ? `<span class="fr-cost">${esc(info.cost)}</span>` : ""}${info?.line ? `<div class="fr-m2">${esc(info.line)}</div>` : ""}<button type="button" class="fr-x" data-fr="has" data-f="${f}" aria-label="Remove">×</button></div>`;
}

/* ------------------------------------------------------------------ the fields under a line (v0.0.752: the listing; each line's controls) */
// A line of the listing (fxlines.mjs TYPE_LINES) opens its fields under it. Each control writes a path of its line (t493 checks every one).
const COMMON_CONDS = ["daunted", "hindered", "rattled", "pressed", "provoked", "riled", "slowed", "staggered", "vulnerable", "winded", "prone", "blinded", "half-blinded", "deafened", "dazed", "grabbed", "immobilized", "exhausted", "empowered", "quickened"];
const chipRow = (f, list, opts, addLabel = "+ add") => {
  const used = new Set(list ?? []);
  const chips = (list ?? []).map(k => `<span class="fr-chip g-keywords">${esc(opts.find(([v]) => v === k)?.[1] ?? k)}<button type="button" data-fr="untrait" data-f="${f}" data-v="${esc(k)}" aria-label="Remove ${esc(k)}">×</button></span>`).join("");
  return `${chips}<select class="fr-sel fr-tsel" data-fr-trait="${f}" aria-label="${esc(addLabel)}"><option value="">${esc(addLabel)}</option>${opts.filter(([v]) => !used.has(v)).map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select>`;
};
export { PART_NEW };
const lastKey = f => String(f).split(".").pop().replace(/^\d+$/, "");
const DEF = () => [["every", "every Defense"], ["armor", "Armor (AD)"], ["ward", "Ward (WD)"], ["body", "Vs. Body"], ["mind", "Vs. Mind"], ["appeal", "Vs. Appeal"], ["instinct", "Vs. Instinct"], ["steadiness", "Steadiness (being moved)"]];
const STATS = [["material", "Material"], ["coverGiven", "Cover Given"], ["sizeRank", "Size Rank"], ["surgeStart", "Starting Surge"], ["overcastRank", "Overcast Affinity"], ["defense", "Defense"], ["speed", "Speed"], ["guard", "Guard"], ["rally", "Rally Points"], ["resistance", "Resistance"], ["weakness", "Weakness"], ["immunity", "Immunity"], ["frequencyUses", "Frequency Uses"], ["attributes", "Attributes"]];
const COUNTS = [["bonus", "A bonus"], ["increase", "An increase"]];
const MOMENT_LABELS = { turnStart: "Start of each of their turns", turnEnd: "End of each of their turns", encounterStart: "Start of each encounter", damage: "When they deal damage", stateChange: "When a creature becomes Bloodied or Strained, or goes Down", actionUse: "After they use an Action", actionRoll: "When an Action's roll gets its Tier", effectGain: "When a creature gains an Effect" };   // v0.0.771 (stage 7b): the one list
const DOES_LABELS = { damage: "Damage", givesEffect: "Gives an Effect", postsMessage: "Message", offersAction: "Offers an Action", raisesEscalation: "+1 Escalation", copiesApplied: "Gains the same" };
const TO_OPTS = [["ownersAndGm", "Owners and GM"], ["everyone", "Everyone"]];
const ALL_WPROPS = () => Object.entries({ ...(TWOD12.removableProps ?? {}), ...(TWOD12.gainableProps ?? {}), ...(TWOD12.weaponTraits ?? {}) });   // v0.0.793 (P5): gainableProps
const WHAT = [["surgeCost", "Surge cost"], ["actionLine", "Action card line"], ["apCost", "AP cost"], ["evadeSquares", "Evade distance"], ["weaponProperty", "Weapon property"], ["startingMastery", "Starting Mastery"], ["actionText", "Action text"], ["rollChoice", "Roll choice"], ["useOption", "Daily choice"], ["distance", "Distance"], ["traits", "Traits"], ["toll", "Move toll"], ["chargeLine", "Charge line"]];
const SWL = [["Torch", "#ff9b3d"], ["Holy", "#ffd27a"], ["Moon", "#b8c8ff"], ["Fire", "#ff5a1f"], ["Arcane", "#b07cff"], ["Fey", "#7dffb0"]];
const WHO_OPTS = [["allies", "Allies"], ["enemies", "Enemies"], ["everyone", "Everyone"]];
const ta = (f, v, ph) => `<textarea class="fr-ta" data-fr-in="${f}" placeholder="${esc(ph)}" aria-label="${esc(ph)}">${esc(v ?? "")}</textarea>`;
const dmgRow = (b, d, extra = "") => `${text(`${b}.dice`, d.dice, "1d6", "dice")}${seg(`${b}.pool`, d.pool, [["B", "[V]"], ["M", "[R]"]])}${sel(`${b}.subtype`, d.subtype ?? "", extra === "w" ? DMG_SUBS() : SUBS(), "Subtype")}`;
/** FIELDS[type][line key](r, m): the controls a line opens. A flag part has none (its line is the whole setting). */
export const FIELDS = {
  rolls: {
    whoseRolls: r => seg("whoseRolls", r.whoseRolls, [["theirs", "the Rolls they make"], ["againstThem", "Rolls made against them"], ["savesAgainstThem", "Saves against their Actions"]], "w"),
    boonsAndBanes: (r, m) => { const b = r.boonsAndBanes; return grid([
      ["Boons", step("boonsAndBanes.boons", b.boons ?? 0, 0, 5, "boon")], ["Banes", step("boonsAndBanes.banes", b.banes ?? 0, 0, 5, "bane")],
      ["Always", tog("boonsAndBanes.favored", b.favored, "Favored") + tog("boonsAndBanes.doomed", b.doomed, "Doomed")],
      ["Named", seg("boonsAndBanes.named", b.named ?? "", NAMES, "w")],
      (m.valuedHost || b.timesValue) ? ["Value", tog("boonsAndBanes.timesValue", b.timesValue, "Times its value")] : null]); },
    oneTarget: () => `<span class="fr-m">Off: each target it fits takes it</span>`,   // v0.1.43
    lessDamage: r => grid([["Less damage", text("lessDamage.dice", r.lessDamage?.dice ?? "1d6", "1d6", "amt") + help("Rolled once; the damage is never below 0")]]),   // v0.0.864 (E6)
    ignoresGuard: r => grid([["Guard", text("ignoresGuard", r.ignoresGuard ?? "all", "all, or a number", "amt") + help("<code>all</code>: it goes past the Guard; a number: the Guard counts as that much lower")]]),   // v0.0.852 (M4)
    ignores: r => { const ig = r.ignores; return grid([
      ["Cover", [["lowCover", "Low"], ["mediumCover", "Medium"], ["highCover", "High"], ["oneCoverLevel", "1 level lower"]].map(([k, l]) => tog(`ignores.${k}`, ig[k], l)).join("")],
      ["Range Banes", seg("ignores.rangeBanes", ig.rangeBanes || NONE, [[NONE, "None"], ["one", "One"], ["far", "Far range"], ["all", "All"]], "w")],
      ["Engaged", tog("ignores.engagedBane", ig.engagedBane, "The Engaged Bane") + tog("ignores.engagedTargetBane", ig.engagedTargetBane, "Target Engaged with another")],
      ["Flanking", tog("ignores.flankingBoon", ig.flankingBoon, "No Boon from flanking")],
      ["Conditions", chipRow("ignores.conditions", ig.conditions ?? [], COMMON_CONDS.map(c => [c, cap(c)]), "+ condition")]]); },
    extraDamage: (r, m) => { const xd = r.extraDamage ?? []; return xd.map((d, i) => `<div class="fr-dent">${grid([
      ["Damage", dmgRow(`extraDamage.${i}`, d, "w")], ["", tog(`extraDamage.${i}.asAction`, d.asAction, "The Action's pool and subtype")], ["On", tiersRow(`extraDamage.${i}.tiers`, d.tiers)],
      ["Then", `${dropped(m, `extraDamage.${i}.effect`, d.effect, "Drop an Effect the target gains (optional)")}${d.text ? `<span class="fr-m">The card adds: ${esc(d.text)}</span>` : ""}${xd.length > 1 ? `<button type="button" class="fr-rm" data-fr="splice" data-f="extraDamage" data-i="${i}">Remove this damage</button>` : ""}`]])}</div>`).join("")
      + `<button type="button" class="fr-addd" data-fr="push" data-f="extraDamage">+ Another damage</button>` + help("Formulas: <code>@origin.pow</code>, <code>[Mod]</code>"); },
    showsNote: r => grid([["Title", text("showsNote.title", r.showsNote.title ?? "", "Title", "wide")], ["Text", ta("showsNote.text", r.showsNote.text, "Text")]])
  },
  stats: {
    stat: r => seg("stat", r.stat, STATS, "g"),
    defense: r => sel("defense", r.defense, DEF(), "Which Defense"),
    subtype: r => sel("subtype", r.subtype ?? "", SUBS().map(([k, v]) => [k, k ? v : "Choose a type"]), "Damage type"),
    attributes: r => chipRow("attributes", r.attributes ?? [], Object.entries(TWOD12.attributes ?? {}), "+ Attribute"),
    material: r => seg("material", r.material ?? "cloth", Object.entries(TWOD12.armorMaterials ?? {}), "w"),   // v0.0.851 (M3)
    fromRank: r => `<span class="fr-m">once it is</span> ${step("fromRank", r.fromRank ?? 2, 1, 10)} <span class="fr-m">or higher</span>`,   // v0.0.939
    coverLevel: r => seg("coverLevel", r.coverLevel ?? "medium", Object.entries(R.COVER_GIVEN), "w"),   // v0.0.869 (E15)
    frequency: r => seg("frequency", r.frequency, [["round", "Own Round Actions twice"], ["encounter", "Own Encounter Actions again"]], "w"),
    amount: r => (r.stat === "rally" || r.stat === "guard" ? text("amount", r.amount, "2 + @origin.pow", "wide") : amount("amount", r.amount, r.stat === "speed" ? -20 : -4, r.stat === "speed" ? 20 : ["resistance", "weakness"].includes(r.stat) ? 20 : 4)) + (r.stat === "overcastRank" ? "" : help(`Formulas: ${r.stat === "attributes" ? "" : "<code>@origin.pow</code>, "}<code>@value</code>`)),   // v0.1.3 (R13): what each reads
    countsAs: r => seg("countsAs", r.countsAs, r.stat === "speed" ? [...COUNTS, ["setTo", "Set to"], ["atMost", "At most"]] : COUNTS, "w"),   // v0.1.5 (Lucas, 11): only a Speed is set.   // v0.1.3 (M16): a Speed's cap, read since v0.0.879
    named: r => seg("named", r.named ?? "field", NAMES.slice(1), "w"),
    minimum: r => step("minimum", r.minimum ?? 1, 0, 30),
    alliesWithin: r => step("alliesWithin", r.alliesWithin ?? 2, 1, 99)
  },
  actionPoints: {
    how: r => seg("how", r.how, [["moreAtTurnStart", "More at turn start"], ["regainsLess", "Regains less at EoT"], ["losesNow", "Loses now"]], "w"),
    amount: r => `${amount("amount", r.amount, 0, 4, "1")} <span class="fr-m">AP</span>`
  },
  atMoment: {
    moment: r => sel("moment", r.moment, R.MOMENTS.map(k => [k, MOMENT_LABELS[k] ?? k]), "Moment"),
    does: (r, m) => {
      const ok = R.MOMENT_PAIRS[r.moment] ?? [], dos = ok.map(k => [k, DOES_LABELS[k]]);
      if (!ok.includes(r.does)) dos.push([r.does, `${DOES_LABELS[r.does] ?? r.does} (does nothing here)`]);
      let x = seg("does", r.does, dos, "g");
      if (r.does === "damage") x += grid([["Damage", `${text("dice", r.dice ?? "", "1d6", "dice")}${seg("pool", r.pool ?? NONE, [[NONE, "By Attr"], ["B", "[V]"], ["M", "[R]"]])}${sel("subtype", r.subtype ?? "", SUBS(), "Subtype")}`]]);
      else if (r.does === "givesEffect") x += dropped(m, "effect", r.effect, "Drop the Effect it gives");
      else if (r.does === "postsMessage") x += grid([["Post to", seg("message.to", r.message?.to ?? "ownersAndGm", TO_OPTS, "w")], ["Text", text("message.text", r.message?.text ?? "", "What the chat message says", "wide")]]);
      else if (r.does === "offersAction") x += dropped(m, "action", r.action, "Drop the Action they can use") + grid([["For", `${step("apCost", r.apCost ?? 0, 0, 4)} <span class="fr-m">AP</span> ${tog("asReaction", r.asReaction, "As a Reaction")}`]]);
      return x;
    },
    effectValue: r => { const v = r.effectValue; return `${seg("effectValue.how", v.how, [["raiseTo", "Set to"], ["raiseBy", "Raised by"]], "w")} ${step("effectValue.amount", v.amount ?? 1, 1, 20)} <span class="fr-m">at most</span> ${step("effectValue.max", v.max ?? 0, 0, 20)}`; },
    givesTo: r => `<span class="fr-m">${r.moment === "stateChange" ? "The creature that changed" : r.anyTarget ? "Each target of the Action" : r.moment === "actionRoll" ? "Each target that got the Tier" : "Each target that fits"}</span>`,
    anyTarget: () => `<span class="fr-m">Off: asked of each target by itself</span>`,
    against: () => `<span class="fr-m">Its “aimed at” creature</span>`,
    oncePer: r => seg("oncePer", r.oncePer, [["turn", "Once a turn"], ["encounter", "Once an encounter"]], "w")
  },
  grants: {
    grant: (r, m) => (r.action ? dropped(m, "action", r.action) + seg("actionAs", r.actionAs ?? "known", [["known", "The Action"], ["uses", "Uses of it"], ["offer", "Offers it"]], "w") : dropped(m, "effect", r.effect)),
    effectValue: r => { const v = r.effectValue; return `${seg("effectValue.how", v.how, [["raiseTo", "The highest counts"], ["raiseBy", "Raise the value"], ["halfLevel", "Half their level"]], "w")}${v.how !== "halfLevel" ? step("effectValue.amount", v.amount ?? 1, 1, 20) : ""}`; },
    uses: r => `${step("useCount", r.useCount ?? 1, 1, 9)} <span class="fr-m">uses for</span> ${step("apCost", r.apCost ?? 0, 0, 4)} <span class="fr-m">AP</span>`,
    boonsAndBanes: r => { const bb = r.boonsAndBanes ?? {}, k = bb.banes ? "banes" : "boons"; return step(`boonsAndBanes.${k}`, bb[k] ?? 0, 0, 5, k === "boons" ? "boon" : "bane"); },
    tierRiders: r => { const list = r.tierRiders ?? []; return list.map((rd, i) => `<div class="fr-dent">${grid([
      ["On", tiersRow(`tierRiders.${i}.tiers`, rd.tiers) + tog(`tierRiders.${i}.onCritical`, rd.onCritical, "Critical")],
      ["Then", `${text(`tierRiders.${i}.text`, rd.text ?? "", "What happens", "wide")}<button type="button" class="fr-rm" data-fr="splice" data-f="tierRiders" data-i="${i}">Remove</button>`]])}</div>`).join("")
      + (list.length < 2 ? `<button type="button" class="fr-addd" data-fr="push" data-f="tierRiders">+ On a tier</button>` : ""); }
  },
  changesAction: {
    what: r => seg("what", r.what, WHAT, "g"),
    toAp: r => `<span class="fr-m">to</span> ${step("toAp", r.toAp ?? 0, 0, 4)} <span class="fr-m">AP</span>`,
    squares: r => { const n = r.squares || 1; return `${step("squares", n, n < 0 ? -10 : 1, n < 0 ? -1 : 10)} <span class="fr-m">squares</span> ${seg("squares", String(n), [[String(Math.abs(n)), "Farther"], [String(-Math.abs(n)), "Shorter"]])}`; },
    distance: r => `+${step("plus", r.plus ?? 0, 0, 12)} <span class="fr-m">sq., a band</span> +${step("bandsPlus", r.bandsPlus ?? 0, 0, 12)} <span class="fr-m">or set to</span> ${text("setTo", r.setTo ?? "", "2 or 4/8/12", "dice")} ${seg("ifShorter", r.ifShorter ? "1" : "", [["", "Always"], ["1", "If shorter"]], "w")} <span class="fr-m">or times</span> ${step("times", r.times ?? 0, 0, 4)}`,   // v0.0.875 (E7); v0.0.881: times
    chargeLine: r => `<span class="fr-m">at least</span> ${step("minSquares", r.minSquares ?? 3, 1, 10)} <span class="fr-m">sq.</span> ${seg("throughDifficult", r.throughDifficult ? "1" : "", [["", "Not through DT"], ["1", "Through DT"]], "w")}`,   // v0.0.877 (E11)
    toll: (r, m) => `${text("dice", r.dice ?? "", "1d6", "dice")}${seg("pool", r.pool, [["B", "[V]"], ["M", "[R]"]])}${sel("subtype", r.subtype ?? "", SUBS(), "Subtype")} <span class="fr-m">or</span> ${step("orSquares", r.orSquares ?? 1, 0, 10)} <span class="fr-m">sq., then</span> ${dropped(m, "orEffect", r.orEffect, "Drop the Effect it gains")}`,   // v0.0.876 (E9)
    traitChange: r => `<span class="fr-m">gains</span> ${text("gains", (r.gains ?? []).join(", "), "melee", "wide")} <span class="fr-m">loses</span> ${text("loses", (r.loses ?? []).join(", "), "ranged", "wide")}`,   // v0.0.875 (E7)
    options: r => seg("options", (r.options ?? []).join(","), [["unfailing,apLess", "Unfailing or 1 AP less"], ["unfailing", "Unfailing"], ["apLess", "1 AP less"]], "w"),   // v0.0.874 (E13): once a day
    against: r => `<span class="fr-m">may roll against</span> ${sel("defense", r.defense ?? "instinct", R.ROLL_AGAINST.map(k => [k, R.rollAgainstW(k)]), "Defense")} <span class="fr-m">instead</span>`,   // v0.0.939
    modifier: r => `<span class="fr-m">may roll</span> ${sel("modifier", r.modifier ?? "signature", [["signature", "Signature Modifier"]], "Modifier")} <span class="fr-m">instead</span>`,   // v0.0.873 (E12)
    amount: r => `${amount("amount", r.amount ?? 1, -4, 4)} <span class="fr-m">Surge</span>`,   // v0.0.772 (P2, X3)
    oncePer: r => seg("oncePer", r.oncePer, [["turn", "First each turn"], ...(r.what === "toll" ? [] : [["encounter", "First each encounter"]])], "w"),
    weaponProperty: r => `${sel("weapons", r.weapons ?? "fists", [["fists", "Fists"], ["all", "All its weapons"]], "Weapon")} ${seg("gainsOrLoses", r.gainsOrLoses ?? "loses", [["loses", "Loses"], ["gains", "Gains"]])} ${sel("property", r.property ?? "", ALL_WPROPS(), "Property")}`,
    startingMastery: r => `${step("masteryCount", r.masteryCount ?? 1, 1, 5)} ${sel("masteryProperty", r.masteryProperty, [["any", "Any weapon or shield"], ...Object.entries(TWOD12.weaponTraits ?? {})], "Property")}${r.masteryProperty === "any" ? "" : ` <span class="fr-m">and</span> ${sel("masteryAlso", r.masteryAlso ?? "", [["", "(nothing more)"], ...Object.entries(TWOD12.weaponTraits ?? {})], "Second property")}`} <span class="fr-m">at</span> ${step("masteryValue", r.masteryValue ?? 3, 0, 15)} <span class="fr-m">Mastery</span>`,
    cardLine: r => sel("cardLine", r.cardLine ?? "bloodied", Object.entries(R.TARGET_STATES), "Card line"),
    line: r => text("line", r.line ?? "", "Shown on the Action's card", "wide"),
    secondUseOf: r => text("secondUseOf", r.secondUseOf ?? "", "A Feature's name", "wide"),
    extraDice: r => `<span class="fr-m">Extra [D]</span> ${step("extraDice", r.extraDice ?? 1, 0, 4)} <span class="fr-m">on a Tier</span> ${step("extraDiceTier", r.extraDiceTier ?? 3, 1, 3)}`,
    spendAp: r => `${step("spendAp", r.spendAp ?? 1, 0, 4)} <span class="fr-m">AP, once an encounter, for</span> ${text("spendForDice", r.spendForDice ?? "", "2dE", "dice")} <span class="fr-m">on</span> ${tiersRow("spendTiers", r.spendTiers)}`,
    criticalText: r => text("criticalText", r.criticalText ?? "", "Extra Critical text", "wide"),
    effectsText: r => ta("effectsText", r.effectsText, "Extra text added to the Action")
  },
  limits: {
    ignoresDrawbacks: r => chipRow("ignoresDrawbacks", r.ignoresDrawbacks ?? [], Object.entries(TWOD12.armorDrawbacks ?? {}).map(([k, d]) => [k, d.label]), "+ drawback"),   // v0.0.772 (P2, X1)
    movement: r => grid([["Direction", seg("movement.direction", r.movement.direction, [["closerToOrigin", "Closer to origin"], ["awayFromOrigin", "Away from origin"]], "w")],
      ["Rule", seg("movement.is", r.movement.is, [["difficultTerrain", "Is Difficult Terrain"], ["notAllowed", "Not allowed"]], "w")]]),
    movementMode: r => grid([["Mode", seg("movementMode.mode", r.movementMode.mode, [["walk", "Walk"], ["fly", "Fly"], ["swim", "Swim"], ["climb", "Climb"], ["burrow", "Burrow"]], "w")],   // v0.0.791
      ["Costs", seg("movementMode.is", r.movementMode.is, [["native", "1 a square (native)"], ["clumsy", "2 a square (clumsy)"]], "w")]])
  },
  senses: {
    sight: r => seg("sight", r.sight, [["obscured", "Sees all as Obscured"], ["cantSee", "Can't see (Blinded)"]], "w"),
    hearing: r => seg("hearing", r.hearing, [["cantHear", "Can't hear (Deafened)"]], "w"),
    perceived: r => grid([["Perceived", seg("perceivedShift", r.perceivedShift, [[-1, "1 step harder"], [1, "1 step easier"]], "w")], ["By", seg("perceivedBy", r.perceivedBy ?? "enemies", WHO_OPTS, "w")], ["Origin", has("exceptOrigin", r.exceptOrigin, "Not its origin")]]),
    light: (r, m) => { const lt = r.light, an = lt.animation; return grid([
      ["Bright", `${step("light.bright", lt.bright, 0, 12)} <span class="fr-m">squares</span>`], ["Dim", `${step("light.dim", lt.dim, 0, 12)} <span class="fr-m">squares</span>`],
      ["Color", colorRow("light.color", lt.color, SWL)],
      ["Intensity", `<input type="range" min="0" max="1" step="0.05" data-fr-in="light.alpha" value="${lt.alpha}" aria-label="Intensity"> <span class="fr-m">${lt.alpha}</span>`],
      ["Animation", `${sel("light.animation.type", an?.type ?? "", m.lightAnims ?? [["", "None"]], "Animation")}${an?.type ? ` <span class="fr-m">speed</span>${step("light.animation.speed", an.speed ?? 5, 1, 10)}<span class="fr-m">strength</span>${step("light.animation.intensity", an.intensity ?? 5, 1, 10)}` : ""}`]]); },
    givesSense: r => { const g = r.givesSense; return grid([["Name", text("givesSense.name", g.name ?? "", "Tremorsense", "wide")], ["Range", step("givesSense.range", g.range ?? 6, 1, 30)],
      ["Perceives as", seg("givesSense.perceivesAs", g.perceivesAs, [["clear", "Clear"], ["obscured", "Obscured"], ["hidden", "Hidden"]], "w")]]); }
  },
  aura: {
    size: r => `${text("size", r.size, "2 or @origin.pow", "dice")} <span class="fr-m">squares</span>`,
    inside: (r, m) => rowsHtml("inside", r.inside, m, "And this creature itself"),
    map: r => mapBody("", r, r.size)
  },
  coreBehavior: {
    behavior: r => sel("behavior", r.behavior, Object.entries(R.CORE_BEHAVIORS).map(([k, v]) => [k, v.label]), "Behavior")
  }
};

const ASW = [["Gold", "#e8a33a"], ["Holy", "#ffd27a"], ["Ally", "#4a8fd8"], ["Enemy", "#c0392b"], ["Arcane", "#9b6bd8"], ["Nature", "#4caf6a"]];
const colorRow = (f, v, sw) => `<span class="fr-colors"><input type="color" data-fr-in="${f}" value="${esc(/^#[0-9a-f]{6}$/i.test(v) ? v : "#e8a33a")}" aria-label="Color">${sw.map(([n, c]) => `<button type="button" class="fr-sw${v === c ? " on" : ""}" style="--c:${c}" data-fr="set" data-f="${f}" data-v="${c}">${n}</button>`).join("")}</span>`;
/** v0.1.3: an issue's line, under the rule, the ending, the row or the trigger it is about: "Off" (it doesn't work), "Not as written" (it works as the
 *  line says), "Warning". pre: what it names when its line isn't there. */
const AS_READ = /is read as|isn't read here|isn't a value here|is a list, like|are read$/;
export const issueHtml = (x, pre = "") => { const warn = /^warning: /.test(x); return `<p class="fl-issue${warn ? " warn" : ""}"><b>${warn ? "Warning" : AS_READ.test(x) ? "Not as written" : "Off"}</b> ${esc(pre)}${esc(x.replace(/^warning: /, ""))}</p>`; };
/** Lines with their issues under them: each after the last line of its key (at(line)); one with no line goes last, after its name. */
function withIssues(lines, html, issues, at) {
  const last = new Map(lines.map((l, i) => [String(at(l)), i])), out = lines.map((l, i) => html[i] + issues.filter(x => last.get(x.key) === i).map(x => issueHtml(x.text)).join(""));
  return out.join("") + issues.filter(x => !last.has(x.key)).map(x => issueHtml(x.text, x.key ? `${x.key}: ` : "")).join("");
}
/* v0.0.327 (PACK ZONE; v0.0.750: a list of rows, 2.10; v0.0.753: a listing): what an area does inside, the Aura's and the Zone's one block: each row a line
   ("for" who, its kind and words), its own `when` lines under it; a click opens its fields (Who, "And the origin", what it does). p: "inside", "zone.inside". */
function rowFields(p, i, row, m, selfLabel) {
  const b = `${p}.${i}`, g = [["Who", seg(`${b}.affects`, row.affects, WHO_OPTS, "w")], ["", has(`${b}.alsoOrigin`, row.alsoOrigin, selfLabel)]];
  let body = "";
  if (row.row === "givesEffect") body = dropped(m, `${b}.effect`, row.effect, "Drop the Effect they have while inside");
  else if (row.row === "heals" || row.row === "gainsGuard") g.push([row.row === "heals" ? "Heal" : "Guard", `${text(`${b}.amount`, row.amount, row.row === "heals" ? "1d4" : "@origin.pow", "dice")} <span class="fr-m">at the start of their turn</span>`]);
  else if (row.row === "hazardousTerrain") {
    g.push(["Triggers", ["entering", "turn", "movement"].map(k => `<span class="fr-tog${row.patterns.includes(k) ? " on" : ""}" data-fr="listtog" data-f="${b}.patterns" data-v="${k}" role="switch" aria-checked="${row.patterns.includes(k)}" tabindex="0"><span class="box"></span>${cap(k)}</span>`).join("")]);
    row.damage.forEach((d, j) => g.push([j ? "" : "Damage", `${text(`${b}.damage.${j}.dice`, d.dice, "1d6", "dice")}${seg(`${b}.damage.${j}.pool`, d.pool, [["B", "[V]"], ["M", "[R]"]])}${sel(`${b}.damage.${j}.subtype`, d.subtype ?? "", SUBS(), "Subtype")}${row.damage.length > 1 ? `<button type="button" class="fr-rm" data-fr="splice" data-f="${b}.damage" data-i="${j}">Remove</button>` : ""}`]));
    g.push(["", `<button type="button" class="fr-addd" data-fr="push" data-f="${b}.damage">+ Another damage</button>`]);
    body = dropped(m, `${b}.effect`, row.effect, "Drop an Effect a creature it affects gains (optional)");
  }
  else if (row.row === "obscuringTerrain") {
    g.push(["Level", seg(`${b}.level`, row.level, [["obscured", "Obscured"], ["hidden", "Hidden"]], "w")]);
    g.push(["Directions", ["in", "out", "through"].map(k => `<span class="fr-tog${row.directions.includes(k) ? " on" : ""}" data-fr="listtog" data-f="${b}.directions" data-v="${k}" role="switch" aria-checked="${row.directions.includes(k)}" tabindex="0"><span class="box"></span>${cap(k)}</span>`).join("")]);
  }
  return `<div class="fl-orow fl-fields">${grid(g)}${body}</div><div class="fl-orow">${btn("addmenu", "+ Only when…", ` data-ws="${b}"`)}${btn("splice", "remove", ` data-f="${p}" data-i="${i}"`)}</div>`;
}
function rowsHtml(p, list, m, selfLabel) {
  const rows = R.normInside(list), ctx = { names: m.names ?? {}, originName: m.originName };
  const list0 = X.rowLines(p, rows, ctx), lines = withIssues(list0, list0.map(l => {
    const open = m.line === l.id;
    const fields = !open ? "" : l.ws ? termFields(l, m) : rowFields(p, l.i, rows[l.i], m, selfLabel);
    const menu = m.add === `${p}.${l.i}` && !l.ws ? whenMenuHtml(`${p}.${l.i}`, rows[l.i], m) : "";
    return ln(l, open) + (open ? `<div class="fl-open">${fields}</div>` : "") + menu;
  }), p === "zone.inside" ? issuesAt(m, "zone") : [], l => (l.ws ? l.ws.split(".").pop() : l.i));
  const pick = m.pick?.ws?.startsWith(`${p}.`) ? pickerHtml(m.pick, m) : "";
  const orMenu = typeof m.add === "string" && m.add.startsWith(`${p}.`) && !lines.includes("fl-add") ? whenMenuHtml(m.add, rows[Number(m.add.split(".").pop())] ?? {}, m) : "";
  const kinds = m.add === `@rows:${p}` ? `<div class="fl-add"><div class="fl-agh"><b>What it does inside</b></div>${Object.entries(R.ROW_KINDS).map(([k, t]) => `<div class="fl-al" data-fr="addrow" data-p="${p}" data-v="${k}" role="button" tabindex="0"><span>${esc(t)}</span><i></i><code class="fl-hint">row: ${k}</code></div>`).join("")}</div>` : "";
  return `<div class="fl-lst fl-rows" data-p="${p}">${lines || ``}</div>${pick}${orMenu}${kinds}<div class="fl-foot-b">${btn("addmenu", "+ Add a row", ` data-ws="@rows:${p}" aria-expanded="${m.add === `@rows:${p}`}"`, m.add === `@rows:${p}` ? "on" : "")}</div>`;
}
const ROW_NEW = { givesEffect: () => ({ row: "givesEffect", affects: "enemies", effect: {} }), heals: () => ({ row: "heals", affects: "allies", amount: "1d4" }), hazardousTerrain: () => ({ row: "hazardousTerrain", affects: "enemies", patterns: ["entering", "turn"], damage: [{ dice: "1d6", pool: "B" }] }), difficultTerrain: () => ({ row: "difficultTerrain", affects: "enemies" }), obscuringTerrain: () => ({ row: "obscuringTerrain", affects: "everyone", alsoOrigin: true, level: "obscured", directions: ["in", "out", "through"] }), notSolidGround: () => ({ row: "notSolidGround", affects: "everyone", alsoOrigin: true }), gainsGuard: () => ({ row: "gainsGuard", affects: "allies", amount: "@origin.pow" }) };
/** The "Shown on the map" row (the Aura's and the Zone's). p: "" (a rule) or "zone.". */
const mapBody = (p, o, n) => `${tog(`${p}drawn`, o.drawn !== false, "Shown on the map")}${grid([["Outline", colorRow(`${p}outlineColor`, o.outlineColor ?? "", ASW)], ["Squares", colorRow(`${p}fillColor`, o.fillColor ?? "", ASW)]])}<div class="fr-aurapv" style="--o:${esc(o.outlineColor || "#e8a33a")};--f:${esc(o.fillColor || "#e8a33a")};--n:${Math.min(4, Math.max(1, Number(n) || 2))}"><span class="tok">Y</span></div>`;
const mapRow = (p, o, n) => `<div class="fr-part${o.drawn === false ? " off" : ""}"><header>${tog(`${p}drawn`, o.drawn !== false, "Shown on the map")}<span class="fr-psum">${o.drawn === false ? "off" : "outline and squares"}</span></header><div class="fr-pb">${grid([["Outline", colorRow(`${p}outlineColor`, o.outlineColor ?? "", ASW)], ["Squares", colorRow(`${p}fillColor`, o.fillColor ?? "", ASW)]])}
  <div class="fr-aurapv" style="--o:${esc(o.outlineColor || "#e8a33a")};--f:${esc(o.fillColor || "#e8a33a")};--n:${Math.min(4, Math.max(1, Number(n) || 2))}"><span class="tok">Y</span></div></div></div>`;
/* ------------------------------------------------------------------ Ends */
const ATTR_OPTS = [["body", "Body"], ["mind", "Mind"], ["appeal", "Appeal"], ["instinct", "Instinct"], ["betterOfBodyInstinct", "Better of Body / Instinct"], ["betterOfMindAppeal", "Better of Mind / Appeal"]];
const originStates = e => [["down", "Goes Down"], ["bloodied", "Becomes Bloodied"], ["strained", "Becomes Strained"]].map(([k, l]) => `<span class="fr-tog${(e.originBecomes ?? []).includes(k) ? " on" : ""}" data-fr="listtog" data-f="ends.originBecomes" data-v="${k}" role="switch" aria-checked="${(e.originBecomes ?? []).includes(k)}" tabindex="0"><span class="box"></span>${l}</span>`).join("");
/* v0.0.753 (stage 6): the Ends as a listing: each ending a line ("lasts", "until"), an ending's own `when` lines under it; a click opens its fields. */
const END_FIELDS = {
  duration: (e, m) => { const d = e.duration; if (m.zoneMode) { const until = d.until === "endOfEncounter" ? "endOfEncounter" : "rounds"; return grid([["Lasts", seg("ends.duration.until", until, [["rounds", "Rounds"], ["endOfEncounter", "EoE"]], "w")], until === "rounds" ? ["Rounds", step("ends.duration.rounds", d.rounds ?? 1, 1, 20)] : null]); }
    return grid([["Lasts", seg("ends.duration.until", d.until, [["endOfTurn", "EoT"], ["endOfOriginTurn", "Origin's EoT"], ["rounds", "Rounds"], ["fading", "Fading"], ["endOfEncounter", "EoE"], ["sleep", "Sleep"]], "w")], d.until === "rounds" ? ["Rounds", `${amount("ends.duration.rounds", d.rounds ?? 1, 1, R.DAY_ROUNDS)}${d.rounds >= 60 ? ` <span class="fr-m">${R.roundsSaid(d.rounds)}</span>` : ""}`] : null]) + (d.until === "fading" && !m.adv?.hasValue ? help("No value: lasts 1 round") : ""); },
  save: e => { const s = e.save; return grid([["Save", sel("ends.save.attribute", s.attribute, ATTR_OPTS, "Save")], ["DC", `${seg("ends.save.dc", s.dc === "origin" ? "origin" : "number", [["number", "A number"], ["origin", "The origin's"]], "w")}${s.dc !== "origin" ? step("ends.save.dc", s.dc, 5, 30) : ""}`],
    ["Rolled", seg("ends.save.rolled", s.rolled, [["endOfTurn", "End of their turn"], ["withShakeOff", "Shake Off (1 AP)"]], "w")], ["Tier 2", seg("ends.save.onTier2", s.onTier2, [["nothing", "Nothing"], ["ends", "Ends"], ["halvedAndEnds", "Halved & ends"]], "w")]]) + help("Tier 1: nothing. Tier 3: ends."); },
  originBecomes: e => grid([["Ends when", originStates(e)]]),
  theyUseAction: e => `${has("ends.theyUseAction.lastsThroughIt", !!e.theyUseAction?.lastsThroughIt, "It lasts through that Action (ends when they start another, or their turn ends)")} ${btn("addmenu", "+ Only when…", ' data-ws="ends.theyUseAction"')}`,
  theyRoll: () => btn("addmenu", "+ Only when…", ' data-ws="ends.theyRoll"'),
  originSustains: e => grid([["Cost", `${step("ends.originSustains.ap", e.originSustains.ap, 1, 4)} <span class="fr-m">AP on its origin's turn, for 1 more round</span>`]]),   // v0.0.939
  someoneEndsIt: e => { const so = e.someoneEndsIt; return grid([["Who", seg("ends.someoneEndsIt.who", so.who, [["origin", "The origin"], ["originOrCreatureInReach", "Anyone within Reach of it"]], "w")], ["Cost", `${step("ends.someoneEndsIt.ap", so.ap, 0, 3)} <span class="fr-m">AP, an Interact</span>`]]); }
};
/** The issues (R.itemIssueList) of one part of the item: [{ key, text }], the key after its ":" (an ending's name, a row's place), "" the part itself. */
const issuesAt = (m, part) => (m.issues ?? []).filter(x => x.at.startsWith(`${part}:`)).map(x => ({ key: x.at.slice(part.length + 1), text: x.text }));
const partIssues = (m, part) => (m.issues ?? []).filter(x => x.at === part).map(x => issueHtml(x.text)).join("");
function endsListHtml(eIn, m) {
  const e = R.normEnds(eIn), zone = !!m.zoneMode, ctx = { names: m.names ?? {}, originName: m.originName || "its origin" };
  const lines = X.endsLines(e, ctx, { zone });
  if (!zone && m.adv?.keepsAfterEncounter) lines.push({ id: "e:@keeps", key: "@keeps", kw: "stays", showKw: true, words: "after the encounter ends", stored: "keepsAfterEncounter" });
  const html = withIssues(lines, lines.map(l => {
    const open = m.line === l.id;
    let fields = "";
    if (open) fields = l.ws ? termFields(l, m) : l.key === "@keeps" ? `<div class="fl-orow">${btn("tog", "remove", ' data-f="@keepsAfterEncounter"')}</div>`
      : `<div class="fl-orow fl-fields">${END_FIELDS[l.key]?.(e, m) ?? ""}</div><div class="fl-orow">${btn("has", "remove", ` data-f="ends.${l.key}"`)}</div>`;
    const menu = !l.ws && m.add === `ends.${l.key}` ? whenMenuHtml(`ends.${l.key}`, e[l.key], m) : "";
    return ln(l, open) + (open ? `<div class="fl-open">${fields}</div>` : "") + menu;
  }), issuesAt(m, "ends"), l => (l.ws ? l.ws.slice(5) : l.key));
  const pick = m.pick?.ws?.startsWith("ends.") ? pickerHtml(m.pick, m) : "";
  const orMenu = typeof m.add === "string" && m.add.startsWith("ends.") && !html.includes("fl-add") ? whenMenuHtml(m.add, e[m.add.slice(5)], m) : "";
  const left = (zone ? X.ZONE_ENDS_LIST : X.ENDS_LIST).filter(([k]) => e[k] === undefined);
  const menu = m.add === "@ends" ? `<div class="fl-add">${left.map(([k, t]) => `<div class="fl-al" data-fr="has" data-f="ends.${k}" role="button" tabindex="0"><span>${esc(t)}</span><i></i><code class="fl-hint">${k}</code></div>`).join("")}${!zone && !m.adv?.keepsAfterEncounter ? `<div class="fl-al" data-fr="tog" data-f="@keepsAfterEncounter" role="button" tabindex="0"><span>Doesn't end at the end of the encounter</span><i></i><code class="fl-hint">keepsAfterEncounter</code></div>` : ""}</div>` : "";
  return `<div class="fl-lst fl-ends">${html || `<p class="fl-none">Lasts until removed.</p>`}</div>${pick}${orMenu}${menu}<div class="fl-foot-b">${btn("addmenu", "+ Add an ending", ` data-ws="@ends" aria-expanded="${m.add === "@ends"}"`, m.add === "@ends" ? "on" : "")}</div>`;
}

/** v0.0.327 (PACK ZONE): the Zone layout (Where it is: On the map): The area, What it does inside, On the map. m.zoneAction: the Action that places it. */
function zoneHtml(zIn, m) {
  const z = R.normZone(zIn), a = m.zoneAction;
  let area = `<div class="fr-sub">Shape and size</div>${seg("zone.area", z.area, [["fromAction", "From the Action"], ["setHere", "Set here"]], "w")}`;
  // v0.0.329 (Lucas: "effects can't be placed on the map"): Place on the map with either choice; no Action found: the shape set here is used
  const place = m.canPlace ? `<button type="button" class="fr-place" data-fr="placeZone"><i class="fa-solid fa-vector-square"></i> Place on the map</button>` : "";
  if (z.area === "fromAction" && a) {
    area += `<div class="fr-dropped is-a"><span class="fr-dk">Action</span><b>${esc(a.name)}</b>${a.cost ? `<span class="fr-cost">${esc(a.cost)}</span>` : ""}${a.freq ? ` <span class="fr-m">· ${esc(a.freq)}</span>` : ""}<div class="fr-m2">Area: ${esc(a.area || "?")} · Distance: ${esc(String(a.dist || "?").replace(/\.$/, ""))}${a.more ? ` · and ${a.more} more Action${a.more === 1 ? "" : "s"}` : ""}.</div></div>` + place;
  } else {
    const pv = R.previewCells(z.shape, z.size), N = pv.N;
    area += grid([["Shape", seg("zone.shape", z.shape, [["emanation", "Emanation"], ["burst", "Burst"], ["line", "Line"], ["cone", "Cone"], ["trail", "Trail"]], "w")], ["Size", `${text("zone.size", z.size, "2 or @origin.pow", "dice")} <span class="fr-m">${z.shape === "line" || z.shape === "cone" ? "squares long" : "squares"}</span>`]])
      + `<div class="fr-zpv" style="--o:${esc(z.outlineColor || "#e8a33a")};--f:${esc(z.fillColor || "#e8a33a")};grid-template-columns:repeat(${N},12px)">${Array.from({ length: N * N }, (_, i) => `<i class="${pv.cells.has(`${i % N},${Math.floor(i / N)}`) ? "in" : ""}${i === Math.floor(N * N / 2) ? " c" : ""}"></i>`).join("")}</div>`
      + place;
  }
  return `<section class="fr-sec"><h3>The area</h3>${area}${partIssues(m, "zone")}</section>
    <section class="fr-sec"><h3>Inside the area</h3>${rowsHtml("zone.inside", z.inside, m, `And the origin${m.originName ? ` (${esc(m.originName)})` : ""}`)}</section>
    <section class="fr-sec"><h3>On the map</h3>${mapRow("zone.", z, z.size)}</section>`;
}

/* ------------------------------------------------------------------ the listing (v0.0.752, stage 6: foundry/mockups/fx-editor/) */
// "What it does": each rule closed as its sentence; one opened as its listing (a line for each thing it holds: its keyword, its words from the
// sentence's clause, its stored name in grey). A click on a line opens its fields under it (and "or…", "make it unless", "remove" for a term).
// The footer: "+ Add" (the parts it can have, then "Only when…" by slot: only the families this rule can read), "Delete".
export const ln = (l, open, extra = "") => `<div class="fl-ln${open ? " sel" : ""}${l.neg ? " neg" : ""}${l.sub ? " sub" : ""}${l.content ? " content" : ""}" data-fr="line" data-ln="${esc(l.id)}" role="button" tabindex="0"${extra}><span class="fl-kw">${l.showKw ? esc(l.kw) : ""}</span><span class="fl-wd">${esc(l.words)}</span><code class="fl-hint">${esc(l.stored)}</code></div>`;
/** v0.0.755 (Try it): a line with its mark (holds, fails, unknown: a word beside its sign) and what was read; a hand switch or the AP stepper. */
const MARK = { holds: ["ok", "✓", "holds"], fails: ["no", "✕", "fails"], unknown: ["un", "–", "unknown"], invalid: ["no", "✕", "off"] };
function triedLn(l, open, t) {
  const mk = t ? MARK[t.answer] ?? MARK.unknown : null;
  let rd = "";
  if (t) {
    if (t.paid !== null && t.paid !== undefined) rd = `it cost <span class="fr-step"><button type="button" data-fr="trypaid" data-d="-1" aria-label="Less">−</button><span class="v">${t.paid}</span><button type="button" data-fr="trypaid" data-d="1" aria-label="More">+</button></span> <em>set by hand</em>`;
    else rd = esc(t.read);
    if (t.canHand && t.paid === null) rd += ` <span class="fl-hsw">${["holds", "fails", "unknown"].map(v => `<button type="button" data-fr="tryhand" data-ln="${esc(l.id)}" data-v="${v}" class="${t.hand && t.answer === v ? "on" : ""}" aria-pressed="${t.hand && t.answer === v}">${v}</button>`).join("")}</span>${t.hand ? " <em>by hand</em>" : ""}`;
  }
  return `<div class="fl-ln${open ? " sel" : ""}${l.neg ? " neg" : ""}${l.sub ? " sub" : ""}" data-fr="line" data-ln="${esc(l.id)}" role="button" tabindex="0"><span class="fl-mk${mk ? ` ${mk[0]}` : ""}">${mk ? `<i aria-hidden="true">${mk[1]}</i> ${mk[2]}` : ""}</span><span class="fl-kw">${l.showKw ? esc(l.kw) : ""}</span><span class="fl-wd">${esc(l.words)}</span><span class="fl-rd">${rd}</span><code class="fl-hint">${esc(l.stored)}</code></div>`;
}
export const btn = (fr, label, attrs = "", cls = "") => `<button type="button" class="fl-b${cls ? ` ${cls}` : ""}" data-fr="${fr}"${attrs}>${label}</button>`;
/** A term's fields: its value (a list, a name, a number), then or… / make it unless / remove. */
export function termFields(l, m) {
  const ij = ` data-i="${l.i}" data-j="${l.j}"${l.ws ? ` data-ws="${esc(l.ws)}"` : ""}`;
  if (l.content) return `<div class="fl-orow"><span class="fl-ol">Code only</span>${btn("wrm", "remove", ij)}</div>`;
  const t = l.term, neg = t && typeof t === "object" && t.not !== undefined, inner = neg ? t.not : t;
  let body = "";
  if (typeof inner === "string") {
    const p = inner.split(":"), F = X.familyOf(`${p[0]}:${p[1]}`);
    if (F && ["list", "roles", "closed"].includes(F.picker)) body = `<span class="fl-ol">${esc(F.menu.replace(/…$/, ""))}</span> ${valueButtons(X.valuesFor(F.key, { roles: F.only }), p[2], "wset", ij)}`;
    else if (F && (F.picker === "text" || F.picker === "search")) body = `<span class="fl-ol">${esc(F.menu.replace(/…$/, ""))}</span> <input type="text" class="fr-in" data-fl-wval${ij} value="${esc(p[2] ?? "")}" aria-label="Its key">`;
  } else if (inner && typeof inner === "object") {
    const op = ["atLeast", "atMost", "equals"].find(k => Array.isArray(inner[k]));
    if (op) { const n = inner[op][1]; body = `<span class="fl-ol">${esc(X.familyOf(inner[op][0])?.menu.replace(/…$/, "") ?? inner[op][0])}</span> ${typeof n === "number" ? `<span class="fr-step"><button type="button" data-fr="wnum" data-d="-1"${ij} aria-label="Less">−</button><span class="v">${n}</span><button type="button" data-fr="wnum" data-d="1"${ij} aria-label="More">+</button></span>` : `<code>${esc(n)}</code>`} <span class="fr-seg">${X.NUM_WORDS.map(([k, w]) => `<button type="button" data-fr="wop" data-v="${k}"${ij} class="${k === op ? "on" : ""}" aria-pressed="${k === op}">${w}</button>`).join("")}</span>`; }
  }
  return `${body ? `<div class="fl-orow">${body}</div>` : ""}<div class="fl-orow">${btn("wor", "or…", ij)}${btn("wneg", neg ? "make it “if”" : "make it “unless”", ij)}${btn("wrm", "remove", ij)}</div>`;
}
const valueButtons = (opts, cur, fr, attrs) => `<span class="fl-vals">${opts.map(([v, l]) => `<button type="button" class="fl-b${v === cur ? " on" : ""}" data-fr="${fr}" data-v="${esc(v)}"${attrs} aria-pressed="${v === cur}">${esc(l)}</button>`).join("")}</span>`;
/** The "+ Add" menu: the parts this rule can have, then "Only when…" by slot (decision 5: the full list), then what isn't offered here. */
function addMenuHtml(r, m, host) {
  const { offered } = X.partLines(r, { valued: m.valuedHost, host });
  const parts = offered.length ? `<div class="fl-ag"><div class="fl-agh"><b>Add to this rule</b></div>${offered.map(l => `<div class="fl-al" data-fr="addpart" data-part="${l.key}" role="button" tabindex="0"><span>${esc(l.title)}</span><i></i><code class="fl-hint">${esc(l.paths[0])}</code></div>`).join("")}</div>` : "";
  return `<div class="fl-add"><input type="text" class="fl-srch" data-fl-q placeholder="Search: a part, a trait, Bloodied, a Condition…" aria-label="Search what to add">${parts}${famsHtml(X.familiesFor(r, { host }), "")}</div>`;
}
/** "Only when…" by slot (decision 5: the full list), then what isn't offered here. ws: where the `when` is held ("" the rule). */
export function famsHtml(fam, ws) {
  const HINT = { list: "list ›", roles: "list ›", closed: "list ›", search: "search ›", text: "type ›", number: "number ›", flag: "" }, wa = ws ? ` data-ws="${esc(ws)}"` : "";
  const slots = fam.slots.map(s => `<div class="fl-ag"><div class="fl-agh"><b>${esc(s.title)}</b> <span>${esc(s.sub)}</span></div>${s.fams.map(f => `<div class="fl-al" data-fr="addfam" data-fam="${f.key}"${wa} role="button" tabindex="0"><span>${esc(f.menu)}</span><i>${HINT[f.picker]}</i><code class="fl-hint">${esc(f.key)}${f.picker === "flag" ? "" : ":…"}</code></div>`).join("")}</div>`).join("");
  return slots ? `<div class="fl-agh fl-only"><b>Only when…</b></div>${slots}` : "";
}
/** The "Only when…" menu of an ending's or an area row's own `when` (ws: "ends.theyUseAction", "inside.2", "zone.inside.2"). */
function whenMenuHtml(ws, holder, m) {
  const wr = X.whereReads(ws, m.host || "effect");
  const fam = X.familiesFor({ when: holder?.when }, wr);
  return `<div class="fl-add"><input type="text" class="fl-srch" data-fl-q placeholder="Search: a trait, Bloodied, a Condition…" aria-label="Search what to add">${famsHtml(fam, ws)}</div>`;
}
/** The picker of one family (after "+ Add › …"): a list, a search, a typed name, a number. pick: { fam, mode, i, j, op, n, roles }. */
export function pickerHtml(p, m) {
  const F = X.familyOf(p.fam);
  if (!F) return "";
  let body = "";
  if (["list", "roles", "closed"].includes(F.picker)) { const opts = X.valuesFor(F.key, { roles: p.roles }); body = opts.length ? valueButtons(opts, "", "pickv", "") : `<input type="text" class="fr-in" data-fl-pickin aria-label="Its key"> ${btn("pickt", "Add")}`; }
  else if (F.picker === "search") body = `${F.key === "action:name" ? `<p class="fl-ol"><a data-fr="addfam" data-fam="action:trait"${p.ws ? ` data-ws="${esc(p.ws)}"` : ""} role="button" tabindex="0">Pick a trait instead</a></p>` : ""}<input type="text" class="fl-srch typed" data-fl-search="${F.key === "action:name" ? "action" : "effect"}" placeholder="Type 2 letters or more" aria-label="Search by name"><div class="fl-res">${searchResultsHtml(m.searchRes ?? null)}</div>`;
  else if (F.picker === "text") body = `<input type="text" class="fr-in" data-fl-pickin placeholder="The name" aria-label="The name"> ${btn("pickt", "Add")}`;
  else if (F.picker === "number") { const op = p.op ?? "atLeast", n = p.n ?? 2; body = `<span class="fr-step"><button type="button" data-fr="pickn" data-d="-1" aria-label="Less">−</button><span class="v">${n}</span><button type="button" data-fr="pickn" data-d="1" aria-label="More">+</button></span> <span class="fr-seg">${X.NUM_WORDS.map(([k, w]) => `<button type="button" data-fr="pickop" data-v="${k}" class="${k === op ? "on" : ""}" aria-pressed="${k === op}">${w}</button>`).join("")}</span> ${btn("pickgo", "Add", "", "prim")}`; }
  return `<div class="fl-add fl-pick"><div class="fl-agh"><b>${esc(cap(F.menu.replace(/…$/, "")))}…</b> <span>${p.mode === "or" ? "an alternative (or)" : esc(X.slotTitle(F.slot))}</span><button type="button" class="fl-x" data-fr="pickx" aria-label="Close">×</button></div><div class="fl-pbody">${body}</div></div>`;
}
/** The search's results (an Action or an Effect by name; one result for each name, with every place it is found). */
export function searchResultsHtml(res) {
  if (!res) return "";
  if (!res.list.length) return `<p class="fl-ol">Nothing matches “${esc(res.q)}”.</p>`;
  return `<p class="fl-ol">${res.list.length} that match “${esc(res.q)}”</p>${res.list.map(x => `<div class="fl-al" data-fr="pickv" data-v="${esc(x.slug)}" role="button" tabindex="0"><span>${esc(x.name)}</span><i>${x.places.length > 1 ? `${x.places.length} places: ` : ""}${esc(x.places.join("; "))}</i><code class="fl-hint">${esc(x.fact)}</code></div>`).join("")}`;
}
/** v0.0.754: the code view's messages (a warning saves; an error, with its line, keeps Save off) and its footer's words. */
export function codeMsgsHtml(res) {
  const li = (x, warn) => `<li class="${warn ? "warn" : "err"}"><b>${warn ? "Warning" : "Line"}${x.line ? `${warn ? " · line " : " "}${x.line}` : ""}</b><span>${esc(x.text)}</span></li>`;
  return [...res.warnings.map(x => li(x, true)), ...res.errors.map(x => li(x, false))].join("");
}
export const codeSaid = res => (res.errors.length || res.changed ? "Not saved." : "No changes.");
/** The code view of one rule (decisions 7 and 10 of the mockup): its stored text, editable, checked as typed; Listing, { }, Revert, Save. */
function codeHtml(r, m, host) {
  const stored = C.ruleToCode(r), text = m.codeText ?? stored, res = C.checkCode(text, { host, known: m.known ?? null, self: m.self ?? "", rung: !!m.rung, id: r.id, stored });
  const n = text.split("\n").length;
  return `<div class="fl-code" data-rid="${esc(r.id)}"><div class="fl-cw"><pre class="fl-gut" aria-hidden="true">${Array.from({ length: n }, (_, i) => i + 1).join("\n")}</pre><textarea class="fl-src" data-fl-code spellcheck="false" rows="${Math.max(6, n + 1)}" aria-label="The rule as it is stored">${esc(text)}</textarea></div><div class="fl-pop" hidden></div>
    <ul class="fl-msgs">${codeMsgsHtml(res)}</ul><div class="fl-foot-b"><span class="fl-cmsg">${esc(codeSaid(res))}</span><span class="fl-sp"></span>${btn("listing", "Listing", res.errors.length ? " disabled" : "")}${btn("code", "{ }", ` aria-pressed="true" aria-label="The rule as code" data-rid="${esc(r.id)}"`, "on")}${btn("revert", "Revert", res.changed ? "" : " disabled")}${btn("codesave", "Save", res.changed && !res.errors.length ? "" : " disabled", "prim")}</div></div>`;
}
/** Try it's strip: who has it, the Action they use, the other creature (only what the rule reads); its × closes it. o: m.tryOpts. */
function tryStrip(t, o, needs) {
  const sel2 = (k, list, cur, ph) => `<select class="fr-sel" data-fl-try="${k}" aria-label="${esc(ph)}"><option value="">${esc(ph)}</option>${list.map(([v, l]) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  return `<div class="fl-try"><b>Try it</b><span class="fl-tp"><i>Who has it</i>${sel2("who", o.who ?? [], t.who, "pick a creature")}</span>${needs.action ? `<span class="fl-tp"><i>They use</i>${sel2("use", o.use ?? [], t.use, "pick an Action")}</span>` : ""}${needs.other ? `<span class="fl-tp"><i>The creature</i>${sel2("other", o.other ?? [], t.other, "pick a creature")}<em>${t.other ? (o.otherIsToken ? "a token on the scene" : "no token") : ""}</em></span>` : ""}<span class="fl-sp"></span><button type="button" class="fl-x" data-fr="tryx" aria-label="Close Try it">×</button></div>${t.err ? `<p class="fl-issue"><b>Try it</b> couldn't read the creatures: ${esc(t.err)}</p>` : ""}`;
}
/** A stored rule as it was written, for its issues; an empty `when` is none (null: nothing stored). */
function asStored(raw) {
  if (!raw || typeof raw !== "object") return null;
  const { when, ...r } = typeof raw.toObject === "function" ? raw.toObject() : raw;
  return Array.isArray(when) && !when.length || when === undefined ? r : { ...r, when };
}
/** One rule: closed, its sentence; opened, its listing. */
function ruleHtml(r, i, m, ctx, host) {
  const open = m.sel === r.id, spent = (m.applied?.spent ?? []).includes(r.id), draft = m.draft?.id === r.id;
  const said = `<div class="fl-rs" data-fr="open" data-rid="${esc(r.id)}" role="button" tabindex="0" aria-expanded="${open}"><span class="fl-car" aria-hidden="true">${open ? "▾" : "▸"}</span><p>${R.sentenceHtml(R.sentence(r, ctx))}${spent ? ' <em class="fr-spent">spent</em>' : ""}</p></div>`;
  if (!open) return `<div class="fl-rule" data-rid="${esc(r.id)}">${said}</div>`;
  const viewM = { ...m, names: ctx.names, originName: ctx.originName };
  const tried = m.try?.rid === r.id ? tryRule(r, { subjects: m.trySubjects ?? {}, hand: m.try.hand ?? {}, paid: m.try.paid ?? null, other: m.tryOpts?.otherIsToken ? "token" : "", names: ctx.names }) : null;
  const list = X.ruleListing(r, ctx, { valued: m.valuedHost }).lines.map(l => {
    if (r.ruleType === "aura" && l.key === "inside") return `<div class="fl-in">${rowsHtml("inside", r.inside, viewM, "And this creature itself")}</div>`;   // v0.0.753: its rows are lines
    const isOpen = m.line === l.id;
    let fields = "";
    if (isOpen) {
      if (l.id.startsWith("w:")) fields = termFields(l, m);
      else { const f = FIELDS[r.ruleType]?.[l.key]?.(r, viewM) ?? ""; fields = `${f ? `<div class="fl-orow fl-fields">${f}</div>` : ""}${l.head ? "" : `<div class="fl-orow">${btn("rmpart", "remove", ` data-part="${l.key}"`)}</div>`}`; }
    }
    return (tried ? triedLn(l, isOpen, tried.lines[l.id]) : ln(l, isOpen)) + (isOpen ? `<div class="fl-open" data-rid="${esc(r.id)}">${fields}</div>` : "");
  }).join("");
  const verdict = tried ? `<p class="fl-verdict ${MARK[tried.verdict.answer]?.[0] ?? "un"}"><i aria-hidden="true">${MARK[tried.verdict.answer]?.[1] ?? "–"}</i> <b>${esc(tried.verdict.head)}</b> ${esc(tried.verdict.words)}</p>` : "";
  if (m.code === r.id) return `<div class="fl-rule is-open${draft ? " draft" : ""}" data-rid="${esc(r.id)}">${said}<div class="fl-rb"><div class="fl-rh"><span>${esc(X.ruleHead(r, i))}</span><code class="fl-hint">the rule as it is stored</code></div>${codeHtml(r, m, host)}</div></div>`;
  const issues = R.ruleIssues(draft ? R.sparseRule(r) : asStored(m.raw?.[i]) ?? R.sparseRule(r), { host, known: m.known ?? null, self: m.self ?? "", rung: !!m.rung }).map(x => issueHtml(x)).join("");   // v0.1.3: as stored: what is read has only good values
  const need = draft ? X.draftNeeds(r) : "";
  const menu = m.pick && !m.pick.ws ? pickerHtml(m.pick, m) : m.add === true ? addMenuHtml(r, m, host) : "";
  return `<div class="fl-rule is-open${draft ? " draft" : ""}" data-rid="${esc(r.id)}">${said}<div class="fl-rb"><div class="fl-rh"><span>${esc(X.ruleHead(r, i))}</span><code class="fl-hint">ruleType: ${esc(r.ruleType)}</code></div>
    ${tried ? tryStrip(m.try, m.tryOpts ?? {}, tried.needs) : ""}<div class="fl-lst${tried ? " tried" : ""}" data-rid="${esc(r.id)}">${list}</div>${verdict}${issues}${need ? `<p class="fl-issue warn"><b>Not saved yet.</b> ${esc(need)}</p>` : ""}
    <div class="fl-foot-b">${btn("addmenu", "+ Add", ` aria-expanded="${m.add === true || !!(m.pick && !m.pick.ws)}"`, m.add === true || (m.pick && !m.pick.ws) ? "on" : "")}<span class="fl-sp"></span>${btn("try", "Try it", ` aria-pressed="${!!tried}"`, tried ? "on" : "")}${btn("code", "{ }", ` aria-pressed="false" aria-label="The rule as code" data-rid="${esc(r.id)}"`)}${btn("del", "Delete", ` data-rid="${esc(r.id)}"`, "quiet")}</div>${menu}</div></div>`;
}
/** "What it does": the rules, "+ New rule" and its type list (decision: no wizard; the ten types whatever the host). */
function whatHtml(rules, m, ctx, host) {
  const all = m.draft ? [...rules, R.normRule(m.draft)] : rules;
  const list = all.map((r, i) => ruleHtml(r, i, m, ctx, host)).join("");
  const types = m.newType ? `<div class="fl-add fl-types"><div class="fl-agh"><b>New rule</b></div>${X.TYPE_LIST.map(([k, n, d]) => `<div class="fl-al" data-fr="newtype" data-v="${k}" role="button" tabindex="0"><span>${esc(n)}</span><i>${esc(d)}</i><code class="fl-hint">ruleType: ${k}</code></div>`).join("")}</div>` : "";
  return `<section class="fr-sec fl-what"><h3>Rules (${rules.length})</h3><div class="fl-rules">${list}</div><div class="fl-newr">${btn("newrule", "+ New rule", ` aria-expanded="${!!m.newType}"`, m.newType ? "on" : "")}</div>${types}</section>`;
}

/* ------------------------------------------------------------------ the tab */
/**
 * m: { host ("effect" | "feature" | "talent" | "action" | "weapon" | "armor" | "gear" | "folk"), name, rules, ends, ifAppliedAgain, sel (a rule id),
 *   raw (the rules as stored, for their issues),
 *   names { ref: name }, items { ref: { name, type, valued, src, cost, freq, line } }, originName, bearerName, applied (null, or { spent: [ids] }),
 *   hover (the "Write it yourself" text), own (its field open), help (the ? on), auto { rank, note, ranks: [[key, label]] },
 *   adv { isCondition, hasValue, valueOptional, maxValue, appliedToUser, keepsAfterEncounter }, where ("onCreature" | "onMap"), zone, lightAnims, valuedHost }
 */
export function fxTabHtml(m) {
  const host = m.host || "effect", rules = R.normRules(m.rules), ends = R.normEnds(m.ends), again = R.normIfAppliedAgain(m.ifAppliedAgain);
  const ctx = { originName: m.originName || (m.applied ? "" : "its origin"), names: { ...(m.names ?? {}), ...Object.fromEntries(Object.entries(m.items ?? {}).map(([k, v]) => [k, v.name])) }, host };
  const onMap = host === "effect" && m.where === "onMap";   // v0.0.327 (PACK ZONE)
  const built = onMap ? `${R.plainText(R.zoneSentence(m.zone, { ...ctx, action: m.zoneAction }))} ${R.zoneEndsSentence(ends, ctx)}`
    : host === "effect" ? R.hoverCardText(rules, ends, ctx) : R.hoverCardText(rules, {}, ctx).replace(/\s*Lasts until removed\.$/, "");
  if (host === "effect") m = { ...m, issues: R.itemIssueList({ where: onMap ? "onMap" : "onCreature", ends: m.ends, ifAppliedAgain: m.ifAppliedAgain, ...(onMap ? { zone: m.zone } : {}) }, { host, known: m.known ?? null }) };   // v0.1.3: each under what it is about
  const own = String(m.hover ?? "").trim(), hoverKey = host === "effect" ? "@hoverText" : "@hover";
  const tip = `<div class="fr-tip" aria-live="polite"><b>${esc(m.name || "Effect")}</b> ${esc(own || built || "Does nothing yet.")}</div>
    <p class="fr-own">Hover text <a data-fr="own" role="button" tabindex="0">${own ? "Your own" : "Write your own"}</a>${m.own || own ? text(hoverKey, own, "Empty: built from the rules", "wide fr-ownin") : ""}</p>`;
  const what = whatHtml(rules, m, ctx, host);
  if (host !== "effect") return `<div class="fr-tab${m.help ? " fr-helpon" : ""}" data-host="${host}">${host === "action" ? "" : tip}${what}</div>`;   // v0.0.355: an Action's card is its preview
  const endsSec = `<section class="fr-sec"><h3>Ends at the first of:</h3><div data-scope="ends">${endsListHtml(ends, { ...m, names: ctx.names, originName: ctx.originName, zoneMode: onMap })}</div></section>`;
  const whereSec = `<section class="fr-sec"><h3>Where</h3>${seg("@where", onMap ? "onMap" : "onCreature", [["onCreature", "On a creature"], ["onMap", "On the map (a Zone)"]], "w")}</section>`;
  const body = onMap ? zoneHtml(m.zone, { ...m, names: ctx.names, originName: m.originName }) : what;
  const againOpen = !!again.stacking || !!again.exclusiveGroup || !!again.toggles || m.issues.some(x => x.at === "again");
  const againSec = `<details class="fr-adv"${againOpen ? " open" : ""}><summary>If it's applied again <span class="fr-psum">${esc(R.ifAppliedAgainSummary(again))}</span></summary>${grid([
    ["Stacking", sel("ifAppliedAgain.stacking", again.stacking ?? NONE, [[NONE, "Each keeps its own time; the highest applies"], ...Object.entries(R.STACKING_MODES)], "Stacking")],
    ["Exclusive group", text("ifAppliedAgain.exclusiveGroup", again.exclusiveGroup ?? "", "grab, woven, summon", "wide")],
    again.exclusiveGroup ? ["Max active", `${step("ifAppliedAgain.exclusiveGroupMax", again.exclusiveGroupMax ?? 1, 1, 10)} <span class="fr-m">per origin</span>`] : null,
    ["Toggle", tog("ifAppliedAgain.toggles", again.toggles, "Applied again by its origin: it is switched off")]   // v0.0.871 (the book, Chapter 2, Toggle)
  ])}${partIssues(m, "again")}</details>`;
  const a = m.auto ?? {}, dia = a.note ? "half" : "full";
  const autoSec = `<details class="fr-auto"><summary><span class="fr-dia ${dia}" aria-hidden="true"></span>${a.note ? "Partly automated" : "Automated"}</summary>
    ${grid([["Rank", sel("@automation", a.rank ?? "", a.ranks ?? [["", "(not set)"]], "Automation rank")], ["Done by hand", `<textarea class="fr-ta" data-fr-in="@automationNote" placeholder="What Foundry leaves to the players" aria-label="Done by hand">${esc(a.note ?? "")}</textarea>`]])}</details>`;
  const d = m.adv ?? {};
  const advSec = `<details class="fr-adv"><summary>Advanced</summary>${grid([["Kind", tog("@isCondition", d.isCondition, "A condition")], d.isCondition ? null : ["", tog("@negative", d.negative, "A negative effect")], ["", tog("@hasValue", d.hasValue, "It has a value")],
    d.hasValue ? ["", tog("@valueOptional", d.valueOptional, "Its value can be left out")] : null,   // v0.0.957: Hindered, or Hindered 2
    d.hasValue ? ["At most", `${step("@maxValue", d.maxValue ?? 0, 0, 20)} ${d.maxValue ? "" : ' <span class="fr-m">no cap</span>'}`] : null,   // v0.0.616: its value's cap
    ["Placed on", seg("@appliedToUser", String(!!d.appliedToUser), [["false", "the target"], ["true", "the creature that used the Action"]], "w")]])}</details>`;
  // v0.0.324 (Lucas): no "Origin: the creature that used the Action" switch: with an Action behind it, the origin is always its user; without one, it asks
  return `<div class="fr-tab${m.help ? " fr-helpon" : ""}" data-host="effect">${tip}${whereSec}${body}${endsSec}${againSec}${autoSec}${advSec}</div>`;
}

/* ------------------------------------------------------------------ the events */
/** What the item's own fields a control may change ("@field"). */
const ITEM_FIELDS = { where: "s", hover: "s", hoverText: "s", automation: "s", automationNote: "s", isCondition: "b", negative: "b", hasValue: "b", valueOptional: "b", maxValue: "n", appliedToUser: "b", userIsOrigin: "b", keepsAfterEncounter: "b" };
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
    // v0.0.774 (stage 7d): a Reaction with no card line says its trigger's sentence
    const kindW = s.reactionKind === "interrupt" ? "Interrupt" : "Trigger", said = strip(s.triggerText) || (R.MOMENT_LIST[s.trigger?.moment] ? R.triggerSentence(s.trigger, s.reactionKind) : "");
    const line = said ? `${kindW}: ${said}` : (strip(s.versions?.[0]?.effects) || strip(s.description)).slice(0, 120);
    return { name: doc.name, type: "action", cost: aps.length ? `${aps.join("/")}${costsR(s) ? "R" : " AP"}` : "", freq: TWOD12.frequencies?.[s.frequency] ?? "", line };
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
  const selfSlug = () => (host === "action" ? sys().slug || slugOf(sheet.item.name ?? "") : "");
  const plain = v => foundry.utils.deepClone(typeof v?.toObject === "function" ? v.toObject() : v);
  const work = () => ({
    rules: R.normRules(plain(sys().rules)),
    ends: R.normEnds(plain(sys().ends ?? {})),
    zone: R.normZone(plain(sys().zone ?? {})),
    ifAppliedAgain: R.normIfAppliedAgain(plain(sys().ifAppliedAgain ?? {})),
    draft: st.draft ? R.normRule(foundry.utils.deepClone(st.draft)) : null
  });
  /** Save. A new rule (the draft) is kept out of the item until it holds what its type needs (the mockup's choice 10). */
  const save = async (w, extra = {}) => {
    // v0.0.771 (stage 7b): a rule at a moment that names who does it is about the bearer's own (its readers run on the bearer's): the term says so
    for (const r of [...w.rules, ...(w.draft ? [w.draft] : [])]) if (R.asksWhose(r)) r.when = ownFirst(r.when ?? []);
    if (w.draft) {
      if (X.draftNeeds(w.draft)) { st.draft = w.draft; if (!Object.keys(extra).length) return sheet.render(); }
      else { w.rules.push(X.tidyRule(w.draft)); st.draft = null; }
    }
    const upd = { ...saveUpdate(w.rules, w.ends, host, st.names, host === "effect" ? w.zone : null, sys().where, st.zoneAction ?? null, host === "effect" ? w.ifAppliedAgain : null), ...extra };
    try { await sheet.item.update(upd); } catch (e) { console.warn("twod12 | rules", e); ui.notifications.warn("This effect can't be changed here."); }
  };
  const selected = w => (w.draft && st.sel === w.draft.id ? w.draft : w.rules.find(r => r.id === st.sel) ?? null);
  /** The object a path is in: "ends.…" Ends, "ifAppliedAgain.…", "zone.…" the Zone, anything else the opened rule. */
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
  /** Change the opened rule as a whole (its `when`, a part added or removed). */
  const onRule = async fn => {
    const w = work(), r = selected(w);
    if (!r) return;
    fn(r);
    if (Array.isArray(r.when) && !r.when.length) delete r.when;
    X.tidyRule(r);
    return save(w);
  };
  /** Change a `when`: the opened rule's (ws ""), an ending's ("ends.theyUseAction") or an area row's ("inside.2", "zone.inside.2"). */
  const setWhen = (fn, ws = "") => {
    if (!ws) return onRule(r => { const n = fn(r.when); if (n === undefined) delete r.when; else r.when = n; });
    const w = work(), [o, p] = scope(w, ws);
    if (!o) return;
    let h = get(o, p);
    if (!h || typeof h !== "object") { h = {}; put(o, p, h); }
    const n = fn(h.when);
    if (n === undefined) delete h.when; else h.when = n;
    if (ws.startsWith("ends.") && !Object.keys(h).length) put(o, p, true);
    return save(w);
  };
  /** After a change: a stat, a `what`, a `does` or a save's DC that needs its own keys; then the parts that no longer apply are cleared. */
  const fixUp = (r, p) => {
    if (p === "stat") { if (!["immunity", "frequencyUses"].includes(r.stat) && r.amount === undefined) r.amount = 1; if (["defense", "speed"].includes(r.stat)) { r.countsAs ??= "bonus"; if (r.stat === "defense") r.defense ??= "every"; } if (r.stat === "frequencyUses") r.frequency ??= "round"; if (r.stat === "coverGiven") { r.coverLevel ??= "medium"; delete r.amount; } if (r.stat === "attributes") r.attributes ??= ["body"]; }
    if (p === "save.dc" && r.save && r.save.dc === "number") r.save.dc = 13;
    if (p === "does" && r.does === "damage") r.dice ??= "1d6";
    if (p === "duration.until" && r.duration?.until === "rounds") r.duration.rounds ??= 1;
    if (r.ruleType) X.tidyRule(r);
  };
  const asType = (cur, v) => (v === NONE ? NONE : typeof cur === "number" ? (/^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v) : typeof cur === "boolean" ? v === "true" : /^-?\d+$/.test(v) && cur === undefined ? Number(v) : v);
  const closeMenus = () => { st.add = false; st.pick = null; st.orAt = null; st.searchRes = null; };
  /** A family picked in "+ Add": a flag is added at once; anything else opens its picker. */
  const pickFamily = (fam, ws = "") => {
    const F = X.familyOf(fam);
    if (!F) return;
    const w = work(), or = st.orAt;
    if (F.picker === "flag") { closeMenus(); return setWhen(when => (or ? X.addAlt(when, or.i, X.termFor(fam)) : X.addTerm(when, X.termFor(fam))), ws); }
    let fams = [];
    if (!ws) { const r = selected(w); if (r) fams = X.familiesFor(r, { host }).slots.flatMap(s => s.fams); }
    else { const [o, p] = scope(w, ws), h = o ? get(o, p) : null, wr = X.whereReads(ws, host); fams = X.familiesFor({ when: h?.when }, wr).slots.flatMap(s => s.fams); }
    st.add = false; st.searchRes = null;
    st.pick = { fam, ws, mode: or ? "or" : "", i: or?.i ?? -1, op: "atLeast", n: 2, roles: fams.find(x => x.key === fam)?.roles ?? F.only ?? null };
    return sheet.render();
  };
  /** A value picked: the term is written where the sentence puts it, or as the alternative of the term "or…" was asked on. */
  const pickValue = v => {
    const p = st.pick;
    if (!p || v === "") return;
    const t = X.termFor(p.fam, v, { op: p.op, n: p.n });
    closeMenus();
    return setWhen(when => (p.mode === "or" ? X.addAlt(when, p.i, t) : X.addTerm(when, t)), p.ws ?? "");
  };
  const ij = b => [Number(b.dataset.i), Number(b.dataset.j ?? -1)];
  const wsOf = b => b.dataset.ws ?? "";
  tab.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-fr]");
    if (!b || !tab.contains(b)) return;
    const a = b.dataset.fr, f = b.dataset.f;
    ev.preventDefault();
    // the listing (v0.0.752)
    if (a === "open") { const id = b.dataset.rid; st.sel = st.sel === id ? "" : id; st.line = ""; closeMenus(); return sheet.render(); }
    if (a === "line") { st.line = st.line === b.dataset.ln ? "" : b.dataset.ln; closeMenus(); return sheet.render(); }
    if (a === "addmenu") { const ws = b.dataset.ws || true, on = !(st.add === ws || (ws === true && st.pick && !st.pick.ws)); closeMenus(); st.add = on ? ws : false; return sheet.render(); }
    if (a === "addrow") { const pth = b.dataset.p, n = (get(pth.startsWith("zone.") ? work().zone : selected(work()) ?? {}, pth.replace(/^zone\./, "")) ?? []).length; closeMenus(); st.line = `row:${pth}.${n}`; return change(pth, cur => [...(cur ?? []), ROW_NEW[b.dataset.v]()]); }
    if (a === "newrule") { st.newType = !st.newType; return sheet.render(); }
    // Try it (v0.0.755)
    if (a === "try") { st.try = st.try?.rid === st.sel ? null : { rid: st.sel, who: "", use: "", other: "", paid: null, hand: {} }; return sheet.render(); }
    if (a === "tryx") { st.try = null; return sheet.render(); }
    if (a === "tryhand") { const h = (st.try.hand ??= {}), k = b.dataset.ln; if (h[k] === b.dataset.v) delete h[k]; else h[k] = b.dataset.v; return sheet.render(); }
    if (a === "trypaid") { st.try.paid = Math.max(0, (st.try.paid ?? sheet._tryAp ?? 0) + Number(b.dataset.d)); return sheet.render(); }
    // the code view (v0.0.754)
    if (a === "code") { if (st.code === b.dataset.rid) return; st.code = b.dataset.rid; st.codeText = null; closeMenus(); st.line = ""; if (!st.known) st.known = await knownSlugs(); return sheet.render(); }
    if (a === "listing") { st.code = ""; st.codeText = null; return sheet.render(); }
    if (a === "revert") { st.codeText = null; return sheet.render(); }
    if (a === "codesave") {
      const w = work(), r = selected(w) ?? (w.draft?.id === st.code ? w.draft : w.rules.find(x => x.id === st.code));
      if (!r) return;
      const res = C.checkCode(st.codeText ?? "", { host, known: st.known ?? null, self: selfSlug(), rung: !!sys().escalationPassive, id: r.id });
      if (!res.rule) return;
      st.codeText = null;
      if (w.draft?.id === r.id) w.draft = res.rule; else w.rules = w.rules.map(x => (x.id === r.id ? res.rule : x));
      return save(w);
    }
    if (a === "newtype") {
      const r = R.defaultRule(b.dataset.v);
      st.newType = false; st.sel = r.id; st.line = ""; closeMenus();
      const w = work(); w.draft = r;
      return save(w);
    }
    if (a === "addpart") return onRule(r => { const l = X.lineOf(r.ruleType, b.dataset.part); if (!l) return; Object.assign(r, l.seed(r, {})); st.line = `p:${l.key}`; closeMenus(); });
    if (a === "rmpart") return onRule(r => { const l = X.lineOf(r.ruleType, b.dataset.part); if (!l || l.head) return; for (const k of l.paths) delete r[k]; st.line = ""; });
    if (a === "addfam") return pickFamily(b.dataset.fam, wsOf(b));
    if (a === "pickv") return pickValue(b.dataset.v);
    if (a === "pickt") return pickValue(slugOf(tab.querySelector("[data-fl-pickin]")?.value ?? ""));
    if (a === "pickn") { if (st.pick) st.pick.n = Math.max(0, (st.pick.n ?? 2) + Number(b.dataset.d)); return sheet.render(); }
    if (a === "pickop") { if (st.pick) st.pick.op = b.dataset.v; return sheet.render(); }
    if (a === "pickgo") return pickValue("#");
    if (a === "pickx") { closeMenus(); return sheet.render(); }
    if (a === "wset") { const [i, j] = ij(b); return setWhen(when => X.setValueAt(when, i, j, b.dataset.v), wsOf(b)); }
    if (a === "wop") { const [i, j] = ij(b); return setWhen(when => X.setNumberAt(when, i, j, { op: b.dataset.v }), wsOf(b)); }
    if (a === "wnum") { const [i, j] = ij(b); return setWhen(when => { const t = j >= 0 ? when[i].or[j] : when[i], c = t?.not ?? t, k = ["atLeast", "atMost", "equals"].find(x => Array.isArray(c?.[x])); return X.setNumberAt(when, i, j, { n: Math.max(0, (Number(c?.[k]?.[1]) || 0) + Number(b.dataset.d)) }); }, wsOf(b)); }
    if (a === "wneg") { const [i, j] = ij(b); return setWhen(when => X.negateAt(when, i, j), wsOf(b)); }
    if (a === "wrm") { const [i, j] = ij(b); st.line = ""; return setWhen(when => X.removeAt(when, i, j), wsOf(b)); }
    if (a === "wor") { const [i] = ij(b); closeMenus(); st.add = wsOf(b) || true; st.orAt = { i }; return sheet.render(); }
    if (a === "del") {
      ev.stopPropagation();
      if (st.draft?.id === b.dataset.rid) { st.draft = null; st.sel = ""; return sheet.render(); }
      const w = work(); w.rules = w.rules.filter(r => r.id !== b.dataset.rid); if (st.sel === b.dataset.rid) st.sel = "";
      return save(w);
    }
    // the fields (and the Ends, the Zone, the item's own fields)
    if (a === "own") { st.own = !st.own; const k = host === "effect" ? "hoverText" : "hover"; if (!st.own && String(sys()[k] ?? "").trim()) return sheet.item.update({ [`system.${k}`]: "" }); return sheet.render(); }
    if (a === "has") {
      if (/^ends\.[a-zA-Z]+$/.test(f)) { const on = get(work().ends, f.slice(5)) === undefined; closeMenus(); st.line = on ? `e:${f.slice(5)}` : ""; }   // v0.0.753: an ending added opens; removed closes
      return change(f, cur => (cur === undefined || cur === false ? (PART_NEW[lastKey(f)]?.() ?? true) : NONE));
    }
    if (a === "uses") return change("nextRollOnly", () => NONE).then(() => {
      const w = work(), r = selected(w); if (!r) return;
      delete r.nextRollOnly; delete r.oncePer;
      if (b.dataset.v === "next") r.nextRollOnly = true; else if (b.dataset.v === "round") r.oncePer = "round";
      return save(w);
    });
    if (a === "listtog") return change(f, cur => { const l = [...(cur ?? [])], v = b.dataset.v; const n = l.includes(v) ? l.filter(x => x !== v) : [...l, v]; return n.length ? n : (f.endsWith("originBecomes") ? ["down"] : n); });
    if (a === "set") return change(f, cur => asType(cur, b.dataset.v));
    if (a === "tog") { if (f === "@keepsAfterEncounter") closeMenus(); } if (a === "tog") return change(f, cur => (f.endsWith("drawn") ? (cur === false ? NONE : false) : (cur ? NONE : true)));
    if (a === "step") return change(f, cur => {
      if (typeof cur === "string" && cur.trim() && !/^\s*[+-]?\d+\s*$/.test(cur)) return cur;   // a formula: − / + leave it as it is
      const v = Math.max(Number(b.dataset.min), Math.min(Number(b.dataset.max), (Number(cur) || 0) + Number(b.dataset.d)));
      return typeof cur === "string" ? String(v) : v;
    });
    if (a === "tier") return change(f, cur => { const t = Number(b.dataset.v), l = [...(cur ?? [])]; return (l.includes(t) ? l.filter(x => x !== t) : [...l, t]).sort(); });
    if (a === "untrait") return change(f, cur => (cur ?? []).filter(k => k !== b.dataset.v));
    if (a === "push") return change(f, cur => [...(cur ?? []), f.endsWith("tierRiders") ? { tiers: [3], text: "" } : f.endsWith("damage") ? { dice: "1d4", pool: "B" } : { dice: "1d4", pool: "B", tiers: [1, 2, 3] }]);
    if (a === "splice") { if (/inside$/.test(f)) st.line = ""; return change(f, cur => (cur ?? []).filter((x, i) => i !== Number(b.dataset.i))); }
    if (a === "placeZone") return sheet.placeZone?.();   // v0.0.327 (PACK ZONE): Set here, placed by hand
  });
  // the code view, as typed: the gutter, the messages, the buttons, the sentence above and the completion follow the text (no redraw: the cursor stays)
  let pop = [], popAt = 0, lastGood = null;
  const codeBox = el => el.closest(".fl-code");
  const codeTyped = el => {
    st.codeText = el.value;
    const box = codeBox(el), w = work(), r = selected(w) ?? w.rules.find(x => x.id === st.code) ?? w.draft;
    const res = C.checkCode(el.value, { host, known: st.known ?? null, self: selfSlug(), rung: !!sys().escalationPassive, id: r?.id, stored: r ? C.ruleToCode(r) : "" });
    if (res.rule) lastGood = res.rule;
    const n = el.value.split("\n").length;
    box.querySelector(".fl-gut").textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
    el.rows = Math.max(6, n + 1);
    box.querySelector(".fl-msgs").innerHTML = codeMsgsHtml(res);
    box.querySelector(".fl-cmsg").textContent = codeSaid(res);
    box.querySelector('[data-fr="listing"]').disabled = !!res.errors.length;
    box.querySelector('[data-fr="revert"]').disabled = !res.changed;
    box.querySelector('[data-fr="codesave"]').disabled = !(res.changed && !res.errors.length);
    const p = box.closest(".fl-rule")?.querySelector(".fl-rs p");
    if (p && res.rule) p.innerHTML = R.sentenceHtml(R.sentence(R.normRule(res.rule), { names: st.names }));
    showPop(el);
  };
  const showPop = el => {
    const box = codeBox(el), pe = box.querySelector(".fl-pop"), c = C.completions(el.value, el.selectionStart, { rule: lastGood ?? selected(work()), host });
    pop = c?.list?.slice(0, 10) ?? []; popAt = 0;
    if (!pop.length || (c.word === "" && !/[[,:]\s*"$/.test(el.value.slice(0, el.selectionStart)))) { pe.hidden = true; pop = []; return; }
    pe.hidden = false;
    pe.dataset.from = c.from;
    pe.innerHTML = `<div class="fl-ph">after <code>${esc(c.word || "\"")}</code> · what this rule can read · ↑ ↓ to move, Tab to take</div>${pop.map((x, i) => `<div class="fl-pr${i === popAt ? " on" : ""}"><code>${esc(x.label)}</code><span>${esc(x.words)}</span><em>${esc(x.note ?? "")}</em></div>`).join("")}`;
  };
  const takePop = el => {
    const x = pop[popAt], from = Number(codeBox(el).querySelector(".fl-pop").dataset.from);
    if (!x) return;
    const at = el.selectionStart;
    el.value = el.value.slice(0, from) + x.insert + el.value.slice(at);
    el.selectionStart = el.selectionEnd = from + x.insert.length;
    codeTyped(el);
  };
  tab.addEventListener("keydown", ev => {
    if (ev.target.matches?.("[data-fl-code]")) {
      const el = ev.target, pe = codeBox(el).querySelector(".fl-pop");
      if (!pe.hidden && pop.length) {
        if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); popAt = (popAt + (ev.key === "ArrowDown" ? 1 : pop.length - 1)) % pop.length; pe.querySelectorAll(".fl-pr").forEach((r, i) => r.classList.toggle("on", i === popAt)); return; }
        if (ev.key === "Tab" || ev.key === "Enter") { ev.preventDefault(); return takePop(el); }
        if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); pe.hidden = true; pop = []; return; }
      }
      if (ev.key === "Tab") { ev.preventDefault(); const at = el.selectionStart; el.value = `${el.value.slice(0, at)}  ${el.value.slice(el.selectionEnd)}`; el.selectionStart = el.selectionEnd = at + 2; return codeTyped(el); }
      if (ev.key === "Escape") {
        ev.preventDefault(); ev.stopPropagation();
        const box = codeBox(el), rev = box.querySelector('[data-fr="revert"]'), lst = box.querySelector('[data-fr="listing"]');
        if (rev?.disabled && lst && !lst.disabled) lst.click();
      }
      return;
    }
    if (ev.key === "Escape" && ev.target.closest?.(".fl-code")) {
      ev.preventDefault(); ev.stopPropagation();
      const box = ev.target.closest(".fl-code"), rev = box.querySelector('[data-fr="revert"]'), lst = box.querySelector('[data-fr="listing"]');
      if (rev?.disabled && lst && !lst.disabled) lst.click();
      return;
    }
    if (ev.key === "Escape" && (st.add || st.pick || st.newType || st.line || st.try)) { ev.preventDefault(); ev.stopPropagation(); closeMenus(); st.newType = false; st.line = ""; st.try = null; return sheet.render(); }
    if (ev.key === "Enter" && ev.target.matches?.("[data-fl-pickin]")) { ev.preventDefault(); return pickValue(slugOf(ev.target.value)); }
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches?.("[data-fr][tabindex]")) { ev.preventDefault(); ev.target.click(); }
  });
  if (st.add || st.pick) queueMicrotask(() => tab.querySelector("[data-fl-q], [data-fl-pickin], [data-fl-search]")?.focus({ preventScroll: true }));
  // "+ Add"'s search filters its lines in place; an Action's or an Effect's name is searched in the world, the compendiums and the actors.
  let names = null, timer = 0;
  tab.addEventListener("input", ev => {
    const el = ev.target;
    if (el.matches("[data-fl-code]")) return codeTyped(el);
    if (el.matches("[data-fl-q]")) {
      const q = el.value.trim().toLowerCase(), menu = el.closest(".fl-add");
      for (const row of menu.querySelectorAll(".fl-al")) row.hidden = !!q && !row.textContent.toLowerCase().includes(q);
      for (const g of menu.querySelectorAll(".fl-ag")) g.hidden = ![...g.querySelectorAll(".fl-al")].some(x => !x.hidden);
      return;
    }
    if (el.matches("[data-fl-search]")) {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const q = el.value.trim(), out = el.parentElement.querySelector(".fl-res");
        names ??= await nameIndex(el.dataset.flSearch);
        st.searchRes = q.length < 2 ? null : searchNames(names, q, el.dataset.flSearch);
        if (out) out.innerHTML = searchResultsHtml(st.searchRes);
      }, 150);
    }
  });
  tab.addEventListener("change", async ev => {
    const el = ev.target;
    if (el.matches("[data-fl-q], [data-fl-search], [data-fl-pickin], [data-fl-code]")) return;
    if (el.matches("[data-fl-try]") && st.try) { const k = el.dataset.flTry; st.try[k] = el.value; if (k === "use") st.try.paid = null; if (k === "who") { st.try.use = ""; st.try.paid = null; } return sheet.render(); }
    if (el.matches("[data-fl-wval]")) { const i = Number(el.dataset.i), j = Number(el.dataset.j ?? -1), v = slugOf(el.value); if (!v) return; return setWhen(when => X.setValueAt(when, i, j, v), el.dataset.ws ?? ""); }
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
  // Drops: on a drop zone, into that path ({ uuid, name }); anywhere else on the tab, a new Grants rule holding it (unless a Grants rule is opened: into it).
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
    if (r?.ruleType === "atMoment" && info.type === "effect") { r.does = "givesEffect"; r.effect = ref; return save(w); }
    if (r?.ruleType === "atMoment" && info.type === "action") { r.does = "offersAction"; r.action = ref; return save(w); }   // v0.1.8
    if (!(r?.ruleType === "grants")) { r = R.defaultRule("grants"); w.rules.push(r); st.sel = r.id; }
    delete r.effect; delete r.action;
    if (info.type === "action") { r.action = ref; r.actionAs ??= "known"; delete r.effectValue; }
    else { r.effect = ref; delete r.actionAs; }
    return save(w);
  });
}

/** The names an Action or an Effect search finds: the world's items, every compendium's, every actor's own (one entry for each place). */
export async function nameIndex(kind) {
  const out = [], take = (name, type, place) => { if (type === kind && name) out.push({ name, place }); };
  for (const it of game.items ?? []) take(it.name, it.type, "World items");
  for (const a of game.actors ?? []) for (const it of a.items ?? []) take(it.name, it.type, a.name);
  for (const p of game.packs ?? []) {
    if (p.documentName !== "Item") continue;
    try { for (const e of await p.getIndex({ fields: ["type"] })) take(e.name, e.type, p.metadata?.label ?? p.collection); } catch (e) { /* a pack that can't be read */ }
  }
  return out;
}
/**
 * v0.0.755: Try it's choices and facts, from the creatures and the Action picked. t: st.try. Returns { opts: { who, use, other, otherIsToken },
 * subjects, ap }. Who has it: the item's actor first, then the world's; the other creature: the scene's tokens first, then the world's actors.
 * A creature with no token on the scene has no side: ally / enemy, distance and the like stay unknown (decision 11.4).
 */
export async function tryContext(item, t, rule, { bearer = null } = {}) {
  const RQ = await import("./rulequery.mjs");
  const actors = [...(game.actors ?? [])].filter(a => ["character", "npc"].includes(a.type)).slice(0, 200);
  const owner = bearer ?? (item?.parent?.documentName === "Actor" ? item.parent : null);   // v0.0.757: the applied-Effect window passes its bearer
  const who = [...(owner ? [[owner.uuid, owner.name]] : []), ...actors.filter(a => a !== owner).map(a => [a.uuid, a.name])];
  // v0.0.915 (Lucas: "Try it gives back a lot of 'Unknown: it doesnt apply' on Fireblood"): an item on no creature starts with one that has it
  if (!t.who && who.length) t.who = (owner ?? actors.find(a => [...(a.items ?? [])].some(i => i.type === item?.type && i.name === item?.name)))?.uuid ?? who[0][0];
  const me = t.who ? await fromUuid(t.who) : null;
  const acts = [...(me?.items ?? [])].filter(i => i.type === "action");
  // v0.1.3 (the Effects review): an AP nobody wrote is unknown (null), never 0 AP; and an Action is a Reaction by its own switch (every one was)
  const apOf = i => { const v = i.system?.versions?.[0]?.ap ?? i.system?.ap; return v === "" || v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v); };
  const use = acts.map(i => [i.uuid, `${i.name}${apOf(i) === null ? "" : ` · ${apOf(i)} AP`}`]);
  // v0.0.757 (Lucas: "Sworn Blade 'try it' fails"): a rule that names its Action (Sworn Blade, Low Blow: action:name:basic-attack) starts with it picked
  // v0.0.915: the Action as its use reads it, its Path and School ranks too (Cinder Stride read "Path none")
  const evOf = i => RQ.eventOf(i.system?.traits ?? [], { name: actionSlugOf(i), basicKey: i.getFlag?.("twod12", "basic") ?? "", ranks: i.system?.ranks ?? "", ap: apOf(i), freq: i.system?.frequency ?? "", reaction: !!i.system?.reaction, released: false, use: true });   // released (v0.1.3): a plain use, no release in it
  const slugOfAct = i => evOf(i).action?.name ?? "";
  if (!t.use) for (const slug of namedActions(rule)) { const hit = acts.find(i => slugOfAct(i) === slug); if (hit) { t.use = hit.uuid; break; } }
  if (!t.use) t.use = acts.find(i => fitsAction(rule, evOf(i)))?.uuid ?? "";   // v0.0.915: else the first Action every line on the Action holds for
  const toks = [...(canvas?.ready ? canvas.tokens?.placeables ?? [] : [])].filter(tk => tk.actor && tk.actor !== me);
  const other = [...toks.map(tk => [tk.document.uuid, `${tk.name} (on the scene)`]), ...actors.filter(a => a !== me).map(a => [a.uuid, a.name])];
  const item2 = t.use ? await fromUuid(t.use) : null, od = t.other ? await fromUuid(t.other) : null;
  const otherActor = od?.documentName === "Token" ? od.actor : od, otherTok = od?.documentName === "Token" ? od.object : null;
  const myTok = me ? (me.getActiveTokens?.() ?? [])[0] ?? null : null;
  const subjects = {};
  if (me) subjects.self = RQ.creatureView(me, { bearer: me });
  const ap = item2 ? apOf(item2) : null;
  if (item2) { const ev = evOf(item2); subjects.action = { ...ev.action, display: item2.name }; if (ev.weapon) subjects.weapon = ev.weapon; }
  if (otherActor) {
    const v = RQ.creatureView(otherActor, { bearer: me });
    const view = Object.create(v);
    if (otherTok && myTok) {
      const same = otherTok.document.disposition === myTok.document.disposition;
      Object.defineProperties(view, { ally: { value: same }, enemy: { value: !same } });   // a neutral counts as an enemy, as a row reads it
      try { view.distance = (await import("./distance.mjs")).squaresBetween(myTok, otherTok); } catch (e) { /* no grid */ }
    }
    const pt = X.pointsOf(rule)[0], against = rule?.ruleType === "rolls" && rule.whoseRolls === "againstThem";
    if (pt === "D" || against) { subjects.user = view; subjects.target = subjects.self; } else { subjects.target = view; subjects.user = subjects.self; }
  } else if (subjects.self) subjects.user = subjects.self;
  return { opts: { who, use, other, otherIsToken: !!otherTok }, subjects, ap };
}
/** The slugs names answer to (the code view's warnings, ruleIssues' known): every Action's and Effect's name in the world, the compendiums and on actors. */
export async function knownSlugs() {
  const [a, e] = await Promise.all([nameIndex("action"), nameIndex("effect")]);
  return { name: new Set(a.map(x => slugOf(x.name))), effect: new Set(e.map(x => slugOf(x.name))) };
}
/** One result for each name (its slug), every place it is found listed. */
export function searchNames(index, q, kind = "action") {
  const k = q.trim().toLowerCase(), by = new Map();
  for (const x of index) {
    if (!x.name.toLowerCase().includes(k)) continue;
    const slug = slugOf(x.name);
    if (!by.has(slug)) by.set(slug, { slug, name: x.name, places: [], fact: `${kind}:name:${slug}` });
    const e = by.get(slug);
    if (!e.places.includes(x.place)) e.places.push(x.place);
  }
  return { q, list: [...by.values()].sort((a, b) => a.name.localeCompare(b.name)).slice(0, 30) };
}

/** v0.0.771 (stage 7b): "user:is:self" put in its place in the sentence's order: after what is used or rolled (action, source, roll, weapon; t509). */
function ownFirst(when) {
  const thing = t => /^(action|source|roll|weapon):/.test(typeof t === "string" ? t : JSON.stringify(t).replace(/^[^"]*"(?:not|or|and|atLeast|atMost|equals)"[^"]*"/, ""));
  const i = when.findIndex(t => !thing(t));
  return i < 0 ? [...when, "user:is:self"] : [...when.slice(0, i), "user:is:self", ...when.slice(i)];
}
