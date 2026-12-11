// v0.0.323 PACK EFFECT-SHEET: the Details tab of the Effect window (and the Passive of a Feature or Talent), Lucas's "Prototype C"
// (foundry/mockups/effect-rules-mockups.html): the hover card preview, the rule list and the selected rule's pane, Ends, Automation, Advanced.
//   fxTabHtml(model): the HTML, pure (the tests render it).
//   wireFxTab(sheet, root): the events. Every change edits a copy of the rules and Ends, then saves them with what they compile to (fxrules.mjs compile)
//   and the built hover text, in one update (the item sheet, or the applied effect's editor, which writes it into the effect).
import { TWOD12, tagChoices } from "./config.mjs";
import * as R from "./fxrules.mjs";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const get = (o, path) => String(path).split(".").reduce((a, k) => (a == null ? a : a[k]), o);
const put = (o, path, v) => { const ks = String(path).split("."), last = ks.pop(); const t = ks.reduce((a, k) => (a[k] ??= /^\d+$/.test(k) ? [] : {}), o); t[last] = v; };

/* ------------------------------------------------------------------ small controls */
// Every control names what it changes: data-f (a path in the rule, or "ends.…" / "@field" for the item), data-fr (the action).
const seg = (f, cur, opts, cls = "") => `<span class="fr-seg ${cls}">${opts.map(([v, l]) => `<button type="button" data-fr="set" data-f="${f}" data-v="${esc(v)}" class="${String(cur) === String(v) ? "on" : ""}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join("")}</span>`;
const step = (f, cur, min = 0, max = 5, cls = "", signed = false) => `<span class="fr-step ${cls}"><button type="button" data-fr="step" data-f="${f}" data-d="-1" data-min="${min}" data-max="${max}" aria-label="Less">−</button><span class="v">${signed && Number(cur) > 0 ? "+" : ""}${esc(cur)}</span><button type="button" data-fr="step" data-f="${f}" data-d="1" data-min="${min}" data-max="${max}" aria-label="More">+</button></span>`;
/** v0.0.325 (Lucas: the ⓘ showed one short sentence: Foundry reads a tooltip as HTML, and "<name>" was taken for a tag): the list, one line each. */
export const FORMULA_TIP = ["<b>A number or a formula</b>", "+ − × ÷, ( ), floor( ), ceil( )", "<b>@origin.</b>… the origin's value", "<b>@target.</b>… the affected creature's value", "<b>pow</b> Power Modifier", "<b>wpn</b> Arms Modifier", "<b>sig</b> Signature Modifier", "<b>body</b>, <b>mind</b>, <b>appeal</b>, <b>instinct</b> its Attributes", "<b>stage</b> its Stage", "Examples: @origin.pow + 2 · floor(@target.body / 2)"].join("<br>");
const fhelp = () => "";   // v0.0.420 (the tooltip review, H: removed): the formula help icon showed only a hover
/** A number or a formula, with − / + that change a plain number. */
const amount = (f, cur, min, max, ph = "1") => `<span class="fr-step fr-amt"><button type="button" data-fr="step" data-f="${f}" data-d="-1" data-min="${min}" data-max="${max}" aria-label="Less">−</button>${text(f, cur, ph, "amt")}<button type="button" data-fr="step" data-f="${f}" data-d="1" data-min="${min}" data-max="${max}" aria-label="More">+</button></span>${fhelp()}`;
const tog = (f, on, label) => `<span class="fr-tog${on ? " on" : ""}" data-fr="tog" data-f="${f}" role="switch" aria-checked="${!!on}" tabindex="0"><span class="box"></span>${label}</span>`;
const text = (f, v, ph = "", cls = "") => `<input type="text" class="fr-in ${cls}" data-fr-in="${f}" value="${esc(v)}" placeholder="${esc(ph)}" aria-label="${esc(ph || f)}">`;
const sel = (f, cur, opts, label = "") => `<select class="fr-sel" data-fr-in="${f}" aria-label="${esc(label || f)}">${opts.map(([v, l, dis]) => `<option value="${esc(v)}"${String(cur) === String(v) ? " selected" : ""}${dis ? " disabled" : ""}>${esc(l)}</option>`).join("")}</select>`;
const grid = rows => `<div class="fr-pgrid">${rows.filter(Boolean).map(([l, c]) => `<span class="fr-pl">${l}</span><div class="fr-pc">${c}</div>`).join("")}</div>`;
const help = t => `<p class="fr-help">${t}</p>`;
const part = (key, on, title, sum, body, path = `${key}.on`) => `<div class="fr-part${on ? "" : " off"}"><header>${tog(path, on, title)}<span class="fr-psum">${on ? esc(sum) : "off"}</span></header><div class="fr-pb">${body}</div></div>`;
const SUBS = () => Object.entries(TWOD12.subtypes ?? {}).map(([k, v]) => [k, k ? v : "None"]);
const DMG_SUBS = () => [...SUBS().slice(0, 1), ["W", "The weapon's"], ...SUBS().slice(1)];   // v0.0.345: Extra damage of the weapon's subtype (Marked Quarry)
const NAMES = [["", "n/a"], ["field", "Field"], ["pressure", "Pressure"], ["support", "Support"]];

/** The origin chip of a rule: "Origin: Ogre Chieftain [⌖ Change]" (Change only where there is a map and an applied effect). */
const originChip = (m, f = "origin", ownRef = "") => {
  const name = ownRef ? (m.names?.[ownRef] ?? m.originName) : m.originName;
  return `<span class="fr-origin">Origin: <b>${esc(name || "whoever applies it")}</b>${m.applied ? `<button type="button" data-fr="origin" data-f="${f}">⌖ Change</button>` : ""}</span>`;
};

/* ------------------------------------------------------------------ the Action filter */
function filterBox(m, f, flt, from = null) {
  const used = new Set([...flt.all, ...flt.any, ...flt.not]);
  const opts = R.filterGroups().map(g => `<optgroup label="${esc(g.label)}">${g.traits.filter(k => !used.has(k)).map(k => `<option value="${esc(k)}">${esc(R.traitLabel(k))}</option>`).join("")}</optgroup>`).join("");
  const clause = (key, label) => `<div class="fr-clause${key === "not" ? " not" : ""}"><span>${label}</span><div>${flt[key].map(k => `<span class="fr-chip g-${R.traitGroup(k)}">${esc(R.traitLabel(k))}<button type="button" data-fr="untrait" data-f="${f}.${key}" data-v="${esc(k)}" aria-label="Remove ${esc(R.traitLabel(k))}">×</button></span>`).join("")}
    <select class="fr-sel fr-tsel" data-fr-trait="${f}.${key}" aria-label="Add a trait to ${label}"><option value="">+ trait</option>${opts}</select></div></div>`;
  const fromRow = from ? `<div class="fr-clause"><span>Saves against</span><div>${from.map(k => `<span class="fr-chip g-${R.traitGroup(k)}">${esc(R.traitLabel(k))}<button type="button" data-fr="untrait" data-f="from" data-v="${esc(k)}" aria-label="Remove">×</button></span>`).join("")}
    <select class="fr-sel fr-tsel" data-fr-trait="from" aria-label="Saves against Actions with"><option value="">+ trait</option>${R.filterGroups().map(g => `<optgroup label="${esc(g.label)}">${g.traits.filter(k => !k.startsWith("__")).map(k => `<option value="${esc(k)}">${esc(R.traitLabel(k))}</option>`).join("")}</optgroup>`).join("")}</select></div></div>` : "";
  return `<div class="fr-filter"><div class="fr-reads">Actions: <b>${esc(R.filterText(flt) || "any Action")}</b></div>${clause("all", "Has all of")}${clause("any", "Has one of")}${clause("not", "But not")}${fromRow}
    ${help("A Save or a Check in the Roll group matches by roll kind (Chapter 1, Rolls): a Save matches Saves, a Check matches Checks. An Attribute matches that Attribute's Checks, Saves and Attribute Actions. Attack: an Action that rolls against another creature. Saves against: the traits of the Action that forces the Save.")}</div>`;
}

/* ------------------------------------------------------------------ drop zones */
function dropped(m, f, ref, fallbackName, label = "Drop an Effect or an Action here", small = "Effects from the Effects and Conditions compendiums, Actions from any card") {
  const info = m.items?.[ref] ?? null, name = info?.name || fallbackName || "";
  if (!ref && !name) return `<div class="fr-drop" data-fr-drop="${f}">${label}<br><small>${small}</small></div>`;
  const isA = (info?.type ?? (/^(category|trait):/.test(name) ? "action" : "")) === "action";
  return `<div class="fr-dropped${isA ? " is-a" : ""}" data-fr-drop="${f}"><span class="fr-dk">${isA ? "Action" : "Effect"}</span><b>${esc(name || "?")}</b>${isA && info?.cost ? `<span class="fr-cost">${esc(info.cost)}</span>` : ""}${isA && info?.freq ? ` <span class="fr-m">· ${esc(info.freq)}</span>` : ""}<button type="button" class="fr-x" data-fr="clr" data-f="${f}" aria-label="Remove">×</button>${isA && info?.line ? `<div class="fr-m2">${esc(info.line)}</div>` : ""}</div>`;
}

/* ------------------------------------------------------------------ the panes */
const VS = [["any", "any creature"], ["origin", "the origin"], ["marked", "the marked one"], ["notorigin", "anyone but the origin"], ["target", "a specific target"]];
const BASIC_OPTS = [
  ["", "(any Action)"],
  ["basicWeaponAttack", "Basic Attack"], ["weaponAttack", "Weapon Attack"], ["charge", "Charge"], ["fists", "Fists"], ["reload", "Reload"],
  ["advance", "Advance"], ["evade", "Evade"], ["tumble", "Tumble"], ["sneak", "Sneak"], ["crawl", "Crawl"], ["stand", "Stand"], ["breakFree", "Break Free"],
  ["shove", "Shove"], ["trip", "Trip"], ["haul", "Haul"], ["relocate", "Relocate"], ["demoralize", "Demoralize"], ["feint", "Feint"],
  ["steelYourself", "Steel Yourself"], ["tend", "Tend"], ["aid", "Aid"], ["hide", "Hide"], ["seek", "Seek"], ["pointOut", "Point Out"],
  ["interact", "Interact"], ["shakeOff", "Shake Off"], ["regrip", "Regrip"], ["release", "Release"], ["lean", "Lean"]
];
const COMMON_CONDS = ["daunted", "hindered", "rattled", "pressed", "provoked", "riled", "slowed", "staggered", "vulnerable", "winded", "prone", "blinded", "half-blinded", "dazed", "grabbed", "immobilized", "exhausted", "imperiled", "lingering"];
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
  const pick = `<select class="fr-sel fr-tsel" data-fr-trait="${f}" aria-label="${esc(addLabel)}"><option value="">${esc(addLabel)}</option>${opts.filter(([v]) => v && !used.has(v)).map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select>`;
  return `<div>${chips}${pick}</div>`;
};
const worldTagOpts = () => {
  let tags = {};
  try { tags = tagChoices() ?? {}; } catch (e) { tags = Object.fromEntries(TWOD12.defaultTags.map(t => [t.toLowerCase(), t])); }
  return Object.values(tags).map(n => [n.toLowerCase(), n]);
};

/** Compact collapsible "When it works" conditional gate shared across all 10 rule kinds. */
function gateHtml(r, m, host) {
  const g = R.normGate(r.gate, r), maxEsc = Number(TWOD12.escalationMax) || 6;
  const open = R.hasGate(g);
  const escOpts = [[0, "Always"], ...Array.from({ length: maxEsc }, (_, i) => [i + 1, i ? `${i + 1}+` : "Escalation 1+"])];
  const rows = [
    ["Escalation", seg("minEsc", g.minEsc, escOpts, "g")],
    ["Vision", tog("gate.sees", g.sees, "While they see the origin")],
    g.sees ? ["Origin", originChip(m, "gate.origin", g.origin)] : null,
    ["Bearer state", seg("gate.selfState", g.selfState, [["", "Any"], ["bloodied", "Bloodied"], ["strained", "Strained"]], "w")],
    ["Target state", seg("gate.targetState", g.targetState, [["", "Any"], ...Object.entries(R.TARGET_STATES)], "w")],   // v0.0.614: "before the roll" too
    ["Turn state", sel("gate.turnMove", g.turnMove, Object.entries(R.GATE_TURN_MOVES), "Turn state")],
    ["Has condition", text("gate.hasCond", g.hasCond, "Optional (e.g. Prone)", "wide")],
    ["Lacks condition", text("gate.lacksCond", g.lacksCond, "Optional (e.g. Frightened)", "wide")]
  ];
  return `<div class="fr-works"><details class="fr-adv fr-gate"${open ? " open" : ""}><summary>When it works <span class="fr-psum">${esc(R.gateSummary(g, m))}</span></summary>${grid(rows)}</details></div>`;
}

function actPane(r, m) {
  const fav = (r.bb.favored || r.bb.boons - r.bb.banes >= 5) ? '<span class="fr-fav">Favored</span>' : (r.bb.doomed || r.bb.banes - r.bb.boons >= 5) ? '<span class="fr-doom">Doomed</span>' : "";
  const showFrom = r.from.length || r.filter.all.includes("__save");
  const rows = [
    ["On Rolls", seg("dir", r.dir, [["by", "made by them"], ["against", "made against them"]], "w")],
    ["With", filterBox(m, "filter", r.filter, showFrom ? r.from : null)],
    ["Basic Action", sel("filter.basic", r.filter.basic ?? "", BASIC_OPTS, "Basic Action")],
    [r.dir === "by" ? "Against" : "Made by", seg("vs", r.vs, VS, "g")],
    ["Uses", seg("uses", r.uses, [["every", "Every time"], ["round", "Once a round"], ["next", "Next one only"]], "w")],
    ["Only", tog("sees", r.sees, "While they see the origin")],
    (r.vs === "origin" || r.vs === "notorigin" || r.sees) ? ["Origin", originChip(m, "origin", r.origin)] : null
  ];
  if (r.attrs.length) rows.push(["Also", `<span class="fr-m">only ${esc(r.attrs.map(a => TWOD12.attributes[a]).join(" or "))} Rolls (kept from the old setting)</span>`]);
  let parts = part("bb", r.bb.on, "Boons and Banes", R.partSummary(r, "bb"), grid([
    ["Boons", step("bb.boons", r.bb.boons, 0, 5, "boon") + fav],
    ["Banes", step("bb.banes", r.bb.banes, 0, 5, "bane")],
    ["Auto", tog("bb.favored", r.bb.favored, "Favored") + tog("bb.doomed", r.bb.doomed, "Doomed")],
    ["Named", seg("bb.name", r.bb.name, NAMES, "w")],
    (m.valuedHost || r.bb.byValue) ? ["Value", tog("bb.byValue", r.bb.byValue, "Times the condition's value")] : null
  ]) + help("Five or more Boons or Banes left after the limits and cancelling make the Roll Favored or Doomed (Chapter 1). A name (Field, Pressure, Support) caps that name at 2."));
  if (r.dir === "by") {
    parts += part("emp", r.emp.on, "Empowered", R.partSummary(r, "emp"), help("Upgrades damage dice by one step (d4 → d6 → d8 → d10 → d12) on matching Rolls."));
  }
  // v0.0.343: extra damage on Rolls made against them too (Open Season: the allies' [Strike] Actions against the Quarry)
  parts += part("dmg", r.dmg.on, "Extra damage", R.partSummary(r, "dmg"), r.dmg.list.map((d, i) => `<div class="fr-dent">${grid([
      ["Damage", `${text(`dmg.list.${i}.dice`, d.dice, "1d6", "dice")}${fhelp()}${seg(`dmg.list.${i}.pool`, d.pool, [["B", "[V]"], ["M", "[R]"]])}${sel(`dmg.list.${i}.sub`, d.sub, DMG_SUBS(), "Subtype")}`],
      ["On", [1, 2, 3].map(t => `<span class="fr-tog${d.tiers.includes(t) ? " on" : ""}" data-fr="tier" data-f="dmg.list.${i}.tiers" data-v="${t}" role="switch" aria-checked="${d.tiers.includes(t)}" tabindex="0"><span class="box"></span>T${t}</span>`).join("")],
      ["Then", `${dropped(m, `dmg.list.${i}.fx`, d.fx, d.fxName, "Drop an Effect the target gains (optional)", "from the Effects and Conditions compendiums")}${d.text ? `<span class="fr-m">The card adds: ${esc(d.text)}</span>` : ""}${r.dmg.list.length > 1 ? `<button type="button" class="fr-rm" data-fr="splice" data-f="dmg.list" data-i="${i}">Remove this damage</button>` : ""}`]
    ])}</div>`).join("") + `<button type="button" class="fr-addd" data-fr="push" data-f="dmg.list">+ Another damage</button>` + help("A number, dice or a formula (<code>@origin.pow</code>, <code>[Mod]</code> the Action's Modifier)."));
  if (r.dir === "by") {
    const condOpts = COMMON_CONDS.map(c => [c, c[0].toUpperCase() + c.slice(1)]);
    parts += part("ign", r.ign.on, "Ignores", R.partSummary(r, "ign"), grid([
      ["Cover", ["low", "medium", "high"].map(k => tog(`ign.${k}`, r.ign[k], k[0].toUpperCase() + k.slice(1))).join("") + tog("ign.coverLower", r.ign.coverLower, "1 level lower") + tog("ign.coverHigher", r.ign.coverHigher, "Your cover +1 (to High)")],
      ["Range Banes", seg("ign.range", r.ign.range, [["none", "None"], ["one", "One"], ["all", "All"]], "w")],
      ["Engaged", tog("ign.engaged", r.ign.engaged, "The Engaged Bane") + tog("ign.engagedTarget", r.ign.engagedTarget, "Target Engaged with another")],
      ["Conditions", chipRow("ign.ignoreCond", r.ign.ignoreCond, condOpts, "+ condition")],
      ["Flanking", tog("ign.flankAny", r.ign.flankAny, "With any ally who threatens it")]   // v0.0.678 (E5, Gang Up)
    ]));
  }
  parts += part("note", r.note.on, "Shows a note", R.partSummary(r, "note"), grid([["Title", text("note.title", r.note.title, "Title", "wide")], ["Text", `<textarea class="fr-ta" data-fr-in="note.text" placeholder="Shown in the roll dialog of matching Rolls" aria-label="Note text">${esc(r.note.text)}</textarea>`]]));
  return `<div class="fr-addsh first">Which Rolls</div>${grid(rows)}<div class="fr-addsh">What it adds</div>${parts}`;
}

const DEF = () => [["all", "every Defense"], ["armor", "Armor (AD)"], ["ward", "Ward (WD)"], ["body", "Vs. Body"], ["mind", "Vs. Mind"], ["appeal", "Vs. Appeal"], ["instinct", "Vs. Instinct"], ["steadiness", "Steadiness (being moved)"]];
function valuePane(r, m) {
  const rows = [["Changes", seg("stat", r.stat, [["defense", "Defense"], ["speed", "Speed"], ["guard", "Guard"], ["rally", "Rally Points"], ["resist", "Resistance / Weakness"], ["uses", "Frequency Uses"], ["attribute", "Attributes"]], "g")]];
  if (r.stat === "defense") {
    rows.push(["Amount", `${amount("val", r.val, -4, 4)} ${sel("which", r.which, DEF(), "Which Defense")}`]);
    rows.push(["Counts as", seg("mode", r.mode, [["bonus", "A bonus"], ["inc", "An increase"], ["set", "Set to"]], "w")]);
    if (r.mode === "bonus") rows.push(["Named", seg("name", r.name, NAMES, "w")]);
    rows.push(["Against", seg("vs", r.vs, [["any", "Any creature"], ["origin", "The origin"], ["marked", "The marked one"]], "w")]);
    rows.push(["Target Tags", chipRow("tags", r.tags, worldTagOpts(), "+ tag")]);
    rows.push(["Only", tog("sees", r.sees, "While they see the origin")]);
    if (r.sees || r.vs === "origin") rows.push(["Origin", originChip(m, "origin", r.origin)]);
  } else if (r.stat === "speed") {
    rows.push(["Amount", `${amount("val", r.val, -6, 6, "2")} ${sel("stype", r.stype, [["all", "every Speed"], ["walk", "Walk"], ["fly", "Fly (later)", true], ["climb", "Climb (later)", true], ["swim", "Swim (later)", true]], "Which Speed")}`]);
    rows.push(["Counts as", seg("mode", r.mode, [["bonus", "A bonus"], ["inc", "An increase"], ["set", "Set to"]], "w")]);
    if (r.mode === "bonus") rows.push(["Named", seg("name", r.name, NAMES, "w")]);
    rows.push(["Options", tog("byValue", r.byValue, "Times the condition's value")]);
    rows.push(["Minimum", `${text("min", r.min === "" ? "" : String(r.min), "none", "dice")} <span class="fr-m">squares (optional floor)</span>`]);
    rows.push(["Only", tog("sees", r.sees, "While they see the origin")]);
    if (r.sees) rows.push(["Origin", originChip(m, "origin", r.origin)]);
  } else if (r.stat === "attribute") {   // E2: Riled, Winded
    rows.push(["Attributes", chipRow("attrs", r.attrs ?? [], Object.entries(TWOD12.attributes), "+ Attribute")]);
    rows.push(["Amount", amount("val", r.val, -4, 4, "-1")]);
    rows.push(["Options", tog("byValue", r.byValue, "Times the condition's value")]);
  } else if (r.stat === "guard") {
    rows.push(["Guard", `${amount("val", r.val, 1, 30, "2 + @origin.pow")}${fhelp()}`]);
  } else if (r.stat === "rally") {
    rows.push(["Each heals", `${text("rally", r.rally, "@origin.pow + 2", "wide")} <span class="fr-m">more</span>${fhelp()}`]);
    if (r.rallyRange) rows.push(["Allies", `<span class="fr-m">and its allies within ${r.rallyRange} squares (kept from the old setting; an Aura carrying this effect is the new way)</span>`]);
  } else if (r.stat === "resist") {
    rows.push(["Has", `${seg("rw", r.rw, [["resist", "Resistance"], ["weak", "Weakness"], ["immune", "Immunity"]])}${r.rw !== "immune" ? amount("rwVal", r.rwVal, 1, 20) : ""} ${sel("rwSub", r.rwSub, SUBS().map(([k, v]) => [k, k ? v : "Choose a type"]), "Damage type")}`]);
    // v0.0.612 (Sorcerer S31, Unburnt): only against the damage of the bearer's own Actions with all of these traits
    rows.push(["Only", tog("own.on", !!r.own?.on, "Against the damage of its own Actions")]);
    if (r.own?.on) rows.push(["With all of", chipRow("own.traits", r.own.traits ?? [], Object.entries(TWOD12.traits ?? {}).sort((a, b) => String(a[1]).localeCompare(String(b[1]))), "+ trait")]);
  } else {
    rows.push(["Gives", seg("freqWhich", r.freqWhich, [["round", "Own Round Actions twice"], ["encounter", "Own Encounter Actions again"]], "w")]);
  }
  const h = r.stat === "guard" ? "Evaluated when applied (e.g. <code>2 + @origin.pow</code>). Each Guard is its own Effect showing its remaining Guard on the HUD; the sheet shows the highest, and Guard damage reduces every Guard Effect at once (ending this Effect at 0)."
    : r.stat === "rally" ? "<code>@origin.pow</code> is the origin's Power Modifier, <code>@target.pow</code> the affected creature's (also wpn, sig, body, mind, appeal, instinct, stage). For allies around it, put this effect on an Aura."
    : r.stat === "resist" ? `Chapter 1: once per Action or effect, on all its damage of that type, both pools together; the highest of each counts.${r.own?.on ? " Limited to its own Actions: it counts only for damage this creature is the source of, from an Action with every trait listed (its areas and the Lingering it gives included); the sheet's Damage block doesn't list it." : ""}`
    : r.stat === "uses" ? "Extra Frequency uses for the creature's own Actions (not Basic Actions)."
    : r.mode === "bonus" ? "Named bonuses work as named Boons and Banes: different names add, the same name keeps the highest, an unnamed one never adds to another." : r.mode === "inc" ? "An increase adds to everything else." : "Set to replaces the value.";
  return grid(rows) + help(h);
}

function apPane(r) {
  const rows = [
    ["Timing", seg("mode", r.mode, [["turnStart", "At turn start"], ["regain", "Regain at EoT"], ["loseNow", "Lose immediately"]], "w")],
    ["Amount", `${amount("amount", r.amount, -4, 4, "1")} <span class="fr-m">AP</span>`],
    ["Scaling", tog("byValue", r.byValue, "Times the condition's value")],
    r.mode !== "loseNow" ? ["Max AP", tog("maxDelta", r.maxDelta, "Changes Max AP too")] : null,
    r.mode === "regain" ? ["Spend", tog("endAfterSpend", r.endAfterSpend, "Ends after spending AP")] : null,
    r.mode === "loseNow" ? ["Overflow", tog("carryToRegain", r.carryToRegain, "Remainder carries to next turn")] : null
  ];
  const h = r.mode === "loseNow" ? "Immediately subtracts AP when applied (any remainder reduces the next turn's AP regain), then ends."
    : r.mode === "regain" ? "Modifies AP regained at the end of the creature's turn (negative values reduce AP regained)."
    : "Modifies AP gained at the start of each turn (positive values add AP; negative values reduce AP).";
  return grid(rows) + help(h);
}

const MOMENT_TRIGS = [
  ["turnStart", "Start of each of its turns"],
  ["turnEnd", "End of each of its turns"],
  ["encStart", "Start of each encounter"],
  ["onDamage", "When it deals damage"],
  ["markDown", "When the creature it marked goes Down"],
  ["allyState", "When an ally becomes Bloodied or goes Down"],
  ["damagedDown", "When an enemy it damaged goes Down"],
  ["onReaction", "When it uses a Reaction"],
  ["afterAction", "After it uses an Action"]   // v0.0.612 (Sorcerer S31)
];
const MOMENT_DOS = [["damage", "Damage"], ["heal", "Heal"], ["guard", "Guard"], ["grantEffect", "Grant Effect"], ["message", "Message"], ["escalation", "+1 Escalation"]];
function momentPane(r, m) {
  const rows = [["Trigger", sel("trigger", r.trigger, MOMENT_TRIGS, "Trigger")]];
  if (r.trigger === "allyState") rows.push(["Within", `${step("range", r.range, 0, 12)} <span class="fr-m">squares (0 = any distance)</span>`]);
  if (r.trigger === "onDamage") {
    rows.push(["Damage", seg("dmgPool", r.dmgPool, [["any", "any"], ["B", "[V]"], ["M", "[R]"]], "w")]);
    rows.push(["Type", sel("dmgSub", r.dmgSub, SUBS().map(([k, v]) => [k, k ? v : "any type"]), "Damage type")]);
    const tagOpts = worldTagOpts(), cur = String(r.dmgTag ?? "").trim(), known = !cur || tagOpts.some(([, n]) => n.toLowerCase() === cur.toLowerCase());
    const val = tagOpts.find(([, n]) => n.toLowerCase() === cur.toLowerCase())?.[1] ?? cur;
    rows.push(["Target Tag", sel("dmgTag", val, [["", "any creature"], ...tagOpts.map(([, n]) => [n, n]), ...(known ? [] : [[cur, `${cur} (not in Tags)`]])], "Target Tag")]);
  }
  if (r.trigger === "afterAction") {   // v0.0.612: which Action (its traits), its least cost, once a turn
    rows.push(["Action", filterBox(m, "filter", r.filter)]);
    rows.push(["Costs", `${step("minAp", r.minAp, 0, 4)} <span class="fr-m">AP or more (0 = any cost)</span>`]);
    rows.push(["Only", tog("oncePerTurn", r.oncePerTurn, "Once a turn (in an encounter)")]);
  }
  rows.push(["Does", seg("do", r.do, MOMENT_DOS, "g")]);
  let extra = "";
  if (r.do === "damage") {
    rows.push(["Damage", `${text("dmg", r.dmg, "1d6", "dice")}${seg("pool", r.pool, [["", "By Attr"], ["B", "[V]"], ["M", "[R]"]])}${sel("sub", r.sub, SUBS(), "Subtype")}`]);
  } else if (r.do === "heal" || r.do === "guard") {
    rows.push(["Amount", `${text("formula", r.formula, r.do === "guard" ? "@origin.pow" : "1d4", "wide")}`]);
  } else if (r.do === "grantEffect") {
    extra = dropped(m, "fx", r.fx, r.fxName, "Drop the Effect to grant", "from the Effects and Conditions compendiums");
    if (r.trigger === "afterAction") {   // v0.0.612: an Effect with a value: set or raised, its most, and "not when a release went into it"
      rows.push(["Its value", `${seg("valMode", r.valMode, [["set", "Set to"], ["increase", "Raised by"]], "w")} ${step("val", r.val, 1, 20)}`]);
      rows.push(["At most", `${step("valMax", r.valMax, 0, 20)} <span class="fr-m">(0 = no cap)</span>`]);
      rows.push(["Not", tog("notOnRelease", r.notOnRelease, "When a release went into that Action")]);
    }
  } else if (r.do === "message") {
    rows.push(["Post to", seg("msg.to", r.msg.to, [["owners", "Owners and GM"], ["all", "Everyone"]], "w")]);
    rows.push(["Text", text("msg.text", r.msg.text, "What the chat message says", "wide")]);
  }
  const h = r.do === "escalation" ? "Once an encounter, raises the creature's Escalation by 1 when the trigger happens."
    : r.do === "damage" ? "Deals damage automatically at the chosen moment (e.g. turn-end lingering damage)."
    : r.do === "guard" ? "Grants Guard (does not stack with existing Guard; keeps the higher value)."
    : r.trigger === "afterAction" ? (r.do === "grantEffect" ? "When the creature uses an Action the filter matches (and that cost enough AP), it gains the Effect; an Effect with a value is set or raised, up to the cap. Once a turn: the first matching use of the turn counts, even at the cap. A release (an Action that releases this Effect's value into the next matching one) gives nothing when the option is on." : "This trigger runs Grant Effect only.")
    : "Fires automatically at the selected moment.";
  return grid(rows) + extra + help(h);
}

const WHEN_FX = [["lasts", "While this effect lasts"], ["turn", "Start of each of its turns"], ["enc", "Start of each encounter"], ["damage", "When it deals damage"]];
const WHEN_A = [["lasts", "While this effect lasts"], ["turn", "Start of each of its turns"], ["enc", "Start of each encounter"], ["markDown", "When its mark goes Down"]];
function grantPane(r, m) {
  const info = m.items?.[r.item] ?? null, name = info?.name || r.itemName;
  let rows = [];
  const head = dropped(m, "item", r.item, r.itemName);
  if (!name) return `${head}${r.msg.on ? grid([["Message", `${tog("msg.on", r.msg.on, "Post to chat")} ${seg("msg.to", r.msg.to, [["owners", "Owners and GM"], ["all", "Everyone"]])}`], ["", text("msg.text", r.msg.text, "What the message says", "wide")]]) : ""}`;
  const isA = r.itemType === "action";
  if (!isA) {
    if (r.valued || info?.valued) rows.push(["Value", `${step("val", r.val, 1, 20)}${r.when === "lasts" ? ` ${sel("valMode", r.valMode, [["set", "The highest counts"], ["increase", "Raise the value"], ["halfLevel", "Half its level"]], "If it has it already")}` : ""}`]);
    if (info?.src || r.src) rows.push([`${esc(name)} ${esc(info?.src || r.src)}`, originChip(m, "origin", r.origin)]);
  }
  rows.push(["When", seg("when", r.when, isA ? WHEN_A : WHEN_FX, "g")]);
  if (isA) {
    if (r.when === "lasts") rows.push(["Gives", seg("amode", r.amode, [["has", "The Action"], ["uses", "Uses of it"], ["offers", "Offers it"]], "w")]);
    if (r.amode === "uses" || r.when !== "lasts") {
      rows.push(["Uses", `${step("uses", r.uses, 1, 9)} <span class="fr-m">uses for</span> ${step("ap", r.ap, 0, 4)} <span class="fr-m">AP</span>`]);
      if (r.when === "lasts") {
        rows.push(["Roll", `${step("bbn", r.bbn, 0, 5, r.bbk === "boons" ? "boon" : "bane")} ${seg("bbk", r.bbk, [["boons", "Boons"], ["banes", "Banes"]])}`]);
        rows.push(["Against", seg("distinct", String(r.distinct), [["false", "any creature"], ["true", "a different one each time"]], "w")]);
        rows.push(["HUD", tog("wait", r.wait, "Waits on HUD (can cancel)")]);
      }
    }
  } else if (r.when === "damage") {
    rows.push(["Damage", seg("pool", r.pool, [["any", "any"], ["B", "[V]"], ["M", "[R]"]], "w")]);
    rows.push(["Type", sel("sub", r.sub, SUBS().map(([k, v]) => [k, k ? v : "any type"]), "Damage type")]);
    // v0.0.368 (Lucas: "the Tag is simple text instead of a drop down"): the world's Tags as a list (the trigger matches a Tag by its name or its key: triggers.mjs);
    // a Tag written by hand before that is no longer in the list stays as its own option.
    { let tags = {}; try { tags = tagChoices() ?? {}; } catch (e) { tags = Object.fromEntries(TWOD12.defaultTags.map(t => [t.toLowerCase(), t])); }
      const names = Object.values(tags), cur = String(r.tag ?? "").trim(), known = !cur || names.some(n => n.toLowerCase() === cur.toLowerCase()) || Object.keys(tags).includes(cur.toLowerCase());
      const val = names.find(n => n.toLowerCase() === cur.toLowerCase()) ?? tags[cur.toLowerCase()] ?? cur;
      rows.push(["Tag", sel("tag", val, [["", "any creature"], ...names.map(n => [n, n]), ...(known ? [] : [[cur, `${cur} (not in the world's Tags)`]])], "The target's Tag")]); }
  }
  let riders = "";
  if (isA && r.amode === "uses" && r.when === "lasts") {
    riders = `<div class="fr-addsh">On its tiers</div><div class="fr-riders">${r.riders.map((rd, i) => `<div class="fr-dent">${grid([
      ["On", [1, 2, 3].map(t => `<span class="fr-tog${rd.tiers.includes(t) ? " on" : ""}" data-fr="tier" data-f="riders.${i}.tiers" data-v="${t}" role="switch" aria-checked="${rd.tiers.includes(t)}" tabindex="0"><span class="box"></span>T${t}</span>`).join("") + tog(`riders.${i}.crit`, rd.crit, "Critical")],
      ["Then", `${seg(`riders.${i}.does`, rd.does, [["half", "Next damage halved"], ["text", "A text"]])}${rd.does === "text" ? text(`riders.${i}.text`, rd.text, "What happens", "wide") : ""}<button type="button" class="fr-rm" data-fr="splice" data-f="riders" data-i="${i}">Remove</button>`]
    ])}</div>`).join("")}${r.riders.length < 2 ? `<button type="button" class="fr-addd" data-fr="push" data-f="riders">+ On a tier</button>` : ""}</div>`;
  }
  let msg = "";
  if (r.when !== "lasts") msg = grid([["Message", `${tog("msg.on", r.msg.on, "Post to chat")}${r.msg.on ? ` ${seg("msg.to", r.msg.to, [["owners", "Owners and GM"], ["all", "Everyone"]])}` : ""}`], r.msg.on ? ["", text("msg.text", r.msg.text, isA ? "What the message says (the Action comes as a button)" : "What the message says", "wide")] : null]);
  const note = isA ? (r.amode === "offers" ? "The Situational tab shows the Action's buttons while this effect lasts (an Action the creature already has; it is off if the creature lacks it)." : r.amode === "has" && r.when === "lasts" ? "The creature has the Action (the sheet's Granted section) while this effect lasts." : "Granted uses don't count toward the Action's Frequency or the 3 Strikes; 0 AP is free.")
    : r.when === "lasts" ? "This creature has it; it ends with this effect." : r.when === "damage" ? "The damaged creature gains it, with its own duration." : "This creature gains it each time, with its own duration.";
  return head + grid(rows) + riders + msg + help(note);
}

const PROPS = () => Object.entries(TWOD12.removableProps ?? {});
const ALL_WPROPS = () => Object.entries({ ...(TWOD12.removableProps ?? {}), ...(TWOD12.weaponTraits ?? {}) });
function modactPane(r) {
  const rows = [["Modifies", seg("mode", r.mode, [["basicLine", "Basic Action line"], ["apCost", "AP cost"], ["evadeMore", "Evade distance"], ["weaponProp", "Weapon property"], ["mastery", "Starting Mastery"], ["actionText", "Action text"]], "g")]];
  if (r.mode === "basicLine") {
    rows.push(["Basic Action", sel("targetBasic", r.targetBasic, BASIC_OPTS.slice(1), "Basic Action")]);
    // v0.0.614 (Lucas: "Yes, move State to the gate"): which line of the card it writes into is the gate's Target state (When it works)
    rows.push(["Card line", `<span class="fr-m">${esc(R.TARGET_STATES[R.lineState(r)] ?? "None")}: set in When it works, Target state</span>`]);
    rows.push(["Line text", text("lineText", r.lineText, "Shown on the Basic Action card", "wide")]);
    rows.push(["Second use", text("againOf", r.againOf, "A Feature's name: its once-a-round extra damage again, on another target", "wide")]);   // v0.0.678 (E8)
    rows.push(["Extra [D]", `${step("extraD", r.extraD, 0, 4)} <span class="fr-m">extra dice on Tier</span> ${step("extraDTier", r.extraDTier, 1, 3)}`]);
    rows.push(["Spend AP", `${step("spendAp", r.spendAp, 0, 4)} <span class="fr-m">AP per</span> ${seg("spendPer", r.spendPer, [["encounter", "Encounter"], ["round", "Round"]])}`]);
    if (r.spendAp > 0) {
      rows.push(["Spend bonus", text("spendDice", r.spendDice, "e.g. 2dE or 1d6", "dice")]);
      rows.push(["Spend tiers", [1, 2, 3].map(t => `<span class="fr-tog${r.spendTiers.includes(t) ? " on" : ""}" data-fr="tier" data-f="spendTiers" data-v="${t}" role="switch" aria-checked="${r.spendTiers.includes(t)}" tabindex="0"><span class="box"></span>T${t}</span>`).join("")]);
    }
  } else if (r.mode === "apCost") {
    rows.push(["Action / Spec", text("spec", r.spec, "Action name or basic key", "wide")]);
    rows.push(["Mark kind", text("markKind", r.markKind, "Optional (e.g. mark)", "wide")]);
    rows.push(["AP cost", `${step("fromAp", r.fromAp, 0, 4)} <span class="fr-m">AP →</span> ${step("toAp", r.toAp, 0, 4)} <span class="fr-m">AP</span>`]);
  } else if (r.mode === "evadeMore") {
    rows.push(["Distance", `+${step("squares", r.squares, 1, 6)} <span class="fr-m">extra square(s) on Evade</span>`]);
  } else if (r.mode === "weaponProp") {
    rows.push(["Weapon", sel("weapon", r.weapon, [["fists", "Fists"], ["all", "All its weapons"]], "Weapon")]);
    rows.push(["Property", `${seg("gl", r.gl, [["loses", "Loses"], ["gains", "Gains"]])} ${sel("prop", r.prop, ALL_WPROPS(), "Property")}`]);
  } else if (r.mode === "mastery") {
    rows.push(["Weapon", `<span class="fr-m">the player chooses one with</span> ${sel("mprop", r.mprop, Object.entries(TWOD12.weaponTraits ?? {}), "Property")}`]);
    rows.push(["Starts at", `${step("mval", r.mval, 0, 15)} <span class="fr-m">Mastery</span>`]);
  } else {
    rows.push(["Action / Spec", text("spec", r.spec, "Action name, trait:strike, or category:attack", "wide")]);
    rows.push(["When used", seg("whenUse", r.whenUse, [["always", "Always"], ["outOfTurn", "Out of turn only"]], "w")]);
    rows.push(["Critical", text("critical", r.critical, "Extra Critical text (optional)", "wide")]);
    rows.push(["Effects", `<textarea class="fr-ta" data-fr-in="effects" placeholder="Extra text appended to the Action" aria-label="Effects text">${esc(r.effects)}</textarea>`]);
  }
  return grid(rows) + help("Modifies a Basic Action, Action card, AP cost, Evade distance, or Weapon properties/Mastery.");
}

function limitPane(r, m) {
  const traitOpts = R.filterGroups().flatMap(g => g.traits.map(k => [k, R.traitLabel(k)]));
  const rows = [
    // v0.0.686 (the audit, C1; Chapter 8, Staggered (X)): the type is chosen when the condition is applied (the condition window); then the
    // Reactions and the blocked Frequency or trait below are filled in for that one (fxrules.mjs chosenBlock)
    ["Chosen", tog("chosen", r.chosen, "Chosen when applied: Reactions, a Frequency or a trait (the condition window asks; each is its own condition)")],
    r.chosen ? null : ["Reactions", seg("noReactions", r.noReactions, [["", "Allowed"], ["all", "No Reactions"], ["vsOrigin", "None triggered by origin"]], "w")],
    ["Movement", tog("blockDrag", r.blockDrag, "Can't willingly move") + tog("allTerrainDifficult", r.allTerrainDifficult, "All terrain is Difficult Terrain") + tog("ignoreDifficultTerrain", r.ignoreDifficultTerrain, "Ignores Difficult Terrain")],
    // v0.0.734 (the Effects audit): v0.0.703's two options had no control (Light Step, Never the Same Way Twice)
    ["Triggers", tog("noMoveReactions", r.noMoveReactions, "Its movement triggers no enemy Reactions") + tog("noActionReactions", r.noActionReactions, "Its Actions trigger no enemy Reactions")],
    ["Creatures", tog("passCreatures", r.passCreatures, "Pass through creatures without Collision") + tog("noCreatureDt", r.noCreatureDt, "Creatures aren't Difficult Terrain")],
    ["Direction", seg("moveDir", r.moveDir, [["", "None"], ["closer", "Closer to origin"], ["away", "Away from origin"]], "w")],
    r.moveDir ? ["Rule", seg("moveHow", r.moveHow, [["difficult", "Is Difficult Terrain"], ["cant", "Not allowed"]], "w")] : null,
    (r.moveDir || r.noReactions === "vsOrigin" || r.sees) ? ["Origin", originChip(m, "origin", r.origin)] : null,
    ["Items", tog("noConsumables", r.noConsumables, "Can't use consumables")]
  ];
  const blockPart = part("blockActions", r.blockActions.on, "Blocks Actions", r.blockActions.on ? (r.blockActions.traits.length || r.blockActions.basic.length || r.blockActions.freqs?.length ? "active" : "all") : "off", grid([
    ["Frequencies", chipRow("blockActions.freqs", r.blockActions.freqs, Object.entries(R.BLOCK_FREQS), "+ Frequency")],
    ["Traits", chipRow("blockActions.traits", r.blockActions.traits, traitOpts, "+ trait")],
    ["Basic Actions", chipRow("blockActions.basic", r.blockActions.basic, BASIC_OPTS.slice(1), "+ Basic Action")],
    ["Except", chipRow("blockActions.exceptBasic", r.blockActions.exceptBasic, BASIC_OPTS.slice(1), "+ exception")]
  ]));
  return grid(rows) + blockPart + help("Restricts Reactions, Actions, Movement, directional movement toward/away from an origin, or consumables.");
}

const SWL = [["Torch", "#ff9b3d"], ["Holy", "#ffd27a"], ["Moon", "#b8c8ff"], ["Fire", "#ff5a1f"], ["Arcane", "#b07cff"], ["Fey", "#7dffb0"]];
function sensePane(r, m) {
  const anims = m.lightAnims ?? [["", "None"]];
  const rows = [
    ["Sight", seg("sight", r.sight, [["", "Normal"], ["obscured", "Sees all as Obscured"], ["none", "Can't see (Blinded)"]], "w")],
    ["Perceived as", seg("perceiveShift", r.perceiveShift, [[-1, "1 step harder"], [0, "Normal"], [1, "1 step easier"]], "w")],
    r.perceiveShift ? ["By", seg("shiftWho", r.shiftWho, WHO_OPTS, "w")] : null,
    r.perceiveShift ? ["Origin", tog("shiftExcludeOrigin", r.shiftExcludeOrigin, "Exclude the origin")] : null
  ];
  const lt = r.light;
  const lightPart = part("light", lt.on, "Token Light", lt.on ? `Bright ${lt.bright} / Dim ${lt.dim}` : "off", grid([
    ["Bright", `${step("light.bright", lt.bright, 0, 12)} <span class="fr-m">squares</span>`],
    ["Dim", `${step("light.dim", lt.dim, 0, 12)} <span class="fr-m">squares beyond the Bright light</span>`],
    ["Color", colorRow("light.color", lt.color, SWL)],
    ["Intensity", `<input type="range" min="0" max="1" step="0.05" data-fr-in="light.alpha" value="${lt.alpha}" aria-label="Intensity"> <span class="fr-m">${lt.alpha}</span>`],
    ["Animation", `${sel("light.anim", lt.anim, anims, "Animation")}${lt.anim ? ` <span class="fr-m">speed</span>${step("light.aspeed", lt.aspeed, 1, 10)}<span class="fr-m">strength</span>${step("light.aint", lt.aint, 1, 10)}` : ""}`]
  ]) + help("The Bright and Dim light follow the book's Light rules (Obscured, the Hide penalty); color and animation are only the look."));
  return grid(rows) + lightPart + help("Controls sight penalties, perception step shifts, and token illumination.");
}

function corePane(r) {
  const opts = Object.entries(R.CORE_BEHAVIORS).map(([k, v]) => [k, v.label]);
  const info = R.CORE_BEHAVIORS[r.behavior];
  return grid([["Behavior", sel("behavior", r.behavior, opts, "Core engine behavior")]]) + help(info?.help ?? "Attaches a built-in spatial or subsystem behavior to this Effect or item.");
}

function weapPane(r) {
  const rows = [["Changes", seg("mode", r.mode, [["prop", "A property"], ["mastery", "Starting Mastery"]], "w")]];
  if (r.mode === "prop") rows.push(["Weapon", sel("weapon", r.weapon, [["fists", "Fists"], ["all", "All its weapons"]], "Weapon")], ["Property", `<span class="fr-m">Loses</span> ${sel("prop", r.prop, PROPS(), "Property")}`]);
  else rows.push(["Weapon", `<span class="fr-m">the player chooses one with</span> ${sel("mprop", r.mprop, Object.entries(TWOD12.weaponTraits ?? {}), "Property")}`], ["Starts at", `${step("mval", r.mval, 0, 15)} <span class="fr-m">Mastery</span>`]);
  return grid(rows) + help(r.mode === "prop" ? "Only the properties listed can be taken away for now (Non-threatening)." : "Asked once, on the Mastery tab; the choice is kept.");
}
function escPane(r) {
  const opts = Object.entries(TWOD12.escHookWhen ?? {});
  return grid([["When", sel("trig", r.trig, opts, "Trigger")], (TWOD12.escHookWhen?.[r.trig] ?? "").includes(" N ") ? ["Within", `${step("n", r.n, 0, 12)} <span class="fr-m">squares</span>`] : null]) + help("Once an encounter, +1 Escalation (the class hook in Chapter 2).");
}
const usesPane = r => grid([["Gives", seg("which", r.which, [["round", "Own Round Actions twice"], ["encounter", "Own Encounter Actions again"]], "w")]]) + help("The Elite ladder (Bestiary, Elite Escalation). Its own Actions: not the Basic Actions.");
const ASW = [["Gold", "#e8a33a"], ["Holy", "#ffd27a"], ["Ally", "#4a8fd8"], ["Enemy", "#c0392b"], ["Arcane", "#9b6bd8"], ["Nature", "#4caf6a"]];
const colorRow = (f, v, sw) => `<span class="fr-colors"><input type="color" data-fr-in="${f}" value="${esc(/^#[0-9a-f]{6}$/i.test(v) ? v : "#e8a33a")}" aria-label="Color">${sw.map(([n, c]) => `<button type="button" class="fr-sw${v === c ? " on" : ""}" style="--c:${c}" data-fr="set" data-f="${f}" data-v="${c}">${n}</button>`).join("")}</span>`;
/* v0.0.327 (PACK ZONE): what an area does inside, the Aura's and the Zone's one block: five part rows (Carries[], Heals, Guard, Hazard [HT], Difficult Terrain),
   each with its own Who (Allies / Enemies / Everyone) and "And the origin" / "And this creature itself". p: the path of the block ("inside", "zone.inside"). */
const WHO_OPTS = [["allies", "Allies"], ["enemies", "Enemies"], ["all", "Everyone"]];
function insideHtml(p, inIn, m, selfLabel, head = true) {
  const x = R.normInside(inIn), names = m.names ?? {}, sm = k => R.insideSummary(x, k, { names });
  const whoAt = (base, row) => [["Who", seg(`${base}.who`, row.who, WHO_OPTS, "w")], ["", tog(`${base}.self`, row.self, selfLabel)]];
  const who = k => whoAt(`${p}.${k}`, x[k]);
  const ht = x.ht;
  const carryRows = [
    `<div class="fr-dent">${grid(whoAt(`${p}.carry`, x.carry))}${dropped(m, `${p}.carry.fx`, x.carry.fx, x.carry.fxName, "Drop the Effect they have while inside", "from the Effects and Conditions compendiums")}</div>`
  ];
  if (x.carry2.on || x.carry2.fx || x.carries.length > 1) {
    carryRows.push(`<div class="fr-dent">${grid(whoAt(`${p}.carry2`, x.carry2))}${dropped(m, `${p}.carry2.fx`, x.carry2.fx, x.carry2.fxName, "Drop another Effect they have while inside", "from the Effects and Conditions compendiums")}<button type="button" class="fr-rm" data-fr="rmCarry" data-f="${p}" data-i="1">Remove</button></div>`);
  }
  for (let i = 2; i < x.carries.length; i++) {
    const c = x.carries[i];
    carryRows.push(`<div class="fr-dent">${grid(whoAt(`${p}.carries.${i}`, c))}${dropped(m, `${p}.carries.${i}.fx`, c.fx, c.fxName, "Drop another Effect they have while inside", "from the Effects and Conditions compendiums")}<button type="button" class="fr-rm" data-fr="rmCarry" data-f="${p}" data-i="${i}">Remove</button></div>`);
  }
  const carryOn = x.carry.on || x.carry2.on || x.carries.some(c => c.on);
  const rows = [
    part(`${p}.carry`, carryOn, "Carries an Effect", sm("carries"), carryRows.join("") + `<button type="button" class="fr-addd" data-fr="addCarry" data-f="${p}">+ Another carried effect</button>`
      + help("Gained on entering, lost on leaving or when the area ends. While carried, its own Ends are not used: to give something that lasts after leaving, use Hazard → Gives an Effect.")),
    part(`${p}.heal`, x.heal.on, "Heals", sm("heal"), grid([...who("heal"), ["Heal", `${text(`${p}.heal.formula`, x.heal.formula, "1d4", "dice")}${fhelp()} <span class="fr-m">at the start of each of their turns inside</span>`]])
      + help("A heal, as Heal in Chapter 4 (they choose which damage), rolled for each creature at the start of its own turn. Formulas work: 1d4 + @origin.pow.")),
    part(`${p}.guard`, x.guard.on, "Guard", sm("guard"), grid([...who("guard"), ["Guard", `${text(`${p}.guard.formula`, x.guard.formula, "@origin.pow", "dice")}${fhelp()} <span class="fr-m">at the start of each of their turns inside</span>`]])
      + help("Grants Guard at the start of each affected creature's turn inside the area (keeps the higher Guard). Formulas work: @origin.pow.")),
    part(`${p}.ht`, ht.on, "Hazard [HT]", sm("ht"), grid([...who("ht"), ["Triggers", ["entering", "turn", "movement"].map(k => tog(`${p}.ht.${k}`, ht[k], k[0].toUpperCase() + k.slice(1))).join("")],
      ...ht.list.map((d, i) => [i ? "" : "Damage", `${text(`${p}.ht.list.${i}.dice`, d.dice, "1d6", "dice")}${seg(`${p}.ht.list.${i}.pool`, d.pool, [["B", "[V]"], ["M", "[R]"]])}${sel(`${p}.ht.list.${i}.sub`, d.sub, SUBS(), "Subtype")}${ht.list.length > 1 ? `<button type="button" class="fr-rm" data-fr="splice" data-f="${p}.ht.list" data-i="${i}">Remove</button>` : ""}`]),
      ["", `<button type="button" class="fr-addd" data-fr="push" data-f="${p}.ht.list">+ Another damage</button>`], ["Also", tog(`${p}.ht.gives.on`, ht.gives.on, "Gives an Effect")]])
      + (ht.gives.on ? dropped(m, `${p}.ht.gives.fx`, ht.gives.fx, ht.gives.fxName, "Drop the Effect a creature it affects gains (with its own Ends)", "from the Effects and Conditions compendiums") : "")
      + help("Entering: enters the area (a creature inside when it appears counts). Turn: ends its turn there. Entering and Turn share one hit per turn-cycle; Movement hits once per Movement. None ticked: Entering and Turn (Chapter 3).")),
    part(`${p}.diff`, x.diff.on, "Difficult Terrain", sm("diff"), grid(who("diff")) + help("Its squares count double for movement, for the creatures it affects (a persistent effect can hinder one side only). Forced Movement ignores it."))
  ];
  return `${head ? `<div class="fr-addsh">What it does inside</div>` : `<div class="fr-addsh first"></div>`}${rows.join("")}`;
}
/** The "Shown on the map" row (the Aura's and the Zone's). p: "" (a rule) or "zone.". */
const mapRow = (p, o, n) => part(`${p}show`, o.show, "Shown on the map", "outline and squares", grid([["Outline", colorRow(`${p}outline`, o.outline, ASW)], ["Squares", colorRow(`${p}fill`, o.fill, ASW)]])
  + `<div class="fr-aurapv" style="--o:${esc(o.outline || "#e8a33a")};--f:${esc(o.fill || "#e8a33a")};--n:${Math.min(4, Math.max(1, Number(n) || 2))}"><span class="tok">Y</span></div>`
  + help("Off: the area still works, it isn't drawn."), `${p}show`);
function auraPane(r, m) {
  return grid([["Size", `<span class="fr-m">Aura</span> ${text("size", r.size, "2 or @origin.pow", "dice")} <span class="fr-m">squares</span>${fhelp()}`]])
    + help("Counted from every square it occupies (Chapter 3, Aura). Allies and enemies are judged from this creature's side; a neutral creature counts as an enemy.")
    + insideHtml("inside", r.inside, m, "And this creature itself")
    + `<div class="fr-addsh">On the map</div>${mapRow("", r, r.size)}`;
}
function lightPane(r, m) {
  const anims = m.lightAnims ?? [["", "None"]];
  return grid([["Bright", `${step("bright", r.bright, 0, 12)} <span class="fr-m">squares</span>`], ["Dim", `${step("dim", r.dim, 0, 12)} <span class="fr-m">squares beyond the Bright light</span>`], ["Color", colorRow("color", r.color, SWL)],
    ["Intensity", `<input type="range" min="0" max="1" step="0.05" data-fr-in="alpha" value="${r.alpha}" aria-label="Intensity"> <span class="fr-m">${r.alpha}</span>`],
    ["Animation", `${sel("anim", r.anim, anims, "Animation")}${r.anim ? ` <span class="fr-m">speed</span>${step("aspeed", r.aspeed, 1, 10)}<span class="fr-m">strength</span>${step("aint", r.aint, 1, 10)}` : ""}`]])
    + help("The Bright and Dim light follow the book's Light rules (Obscured, the Hide penalty); color and animation are only the look.");   // v0.0.324: no preview (Lucas)
}
// v0.0.345 (Lucas, playtest 4: Frightened's "moving closer is Difficult Terrain"): the limit is either a refusal or Difficult Terrain
const movePane = (r, m) => grid([["Moving", seg("dirm", r.dirm, [["closer", "closer to"], ["away", "away from"]], "w")], ["the origin", seg("how", r.how, [["difficult", "is Difficult Terrain"], ["cant", "is not allowed"]], "w")], ["Only", tog("sees", r.sees, "While they see the origin")], ["Origin", originChip(m, "origin", r.origin)]])
  + help(r.how === "difficult" ? "Each square that brings them closer to (or farther from) the origin costs double (Difficult Terrain: no Evade there); Forced Movement ignores it (Frightened, Chapter 8)." : "It blocks a willing Move that ends nearer to (or farther from) the origin than it started; Forced Movement is not willing.");
function legacyPane(r, m) {
  if (r.kind === "zone") {
    const z = r.setting ?? {};
    return grid([["Affects", sel("setting.zoneWho", z.zoneWho || "allies", [["allies", "Allies"], ["enemies", "Enemies"], ["all", "Everyone"]], "Who")], ["Heals", text("setting.zoneHeal", z.zoneHeal ?? "", "at the start of their turns (optional)", "wide")],
      ["Carry", dropped(m, "setting.fxUuid", z.fxUuid, "", "Drop the Effect they carry while inside (optional)", "from the Effects and Conditions compendiums")]]) + help("The Zone keeps its old layout until its own design pass: the Action's Area, kept on the map, holds it.");
  }
  if (r.kind === "bleed") {
    const b = r.setting ?? {};
    return grid([["Damage", `${text("setting.dmg", b.dmg ?? "1", "1d6", "dice")}${sel("setting.dmgPool", b.dmgPool ?? "", [["", "by the Attributes"], ["B", "[V]"], ["M", "[R]"]], "Pool")}${sel("setting.dmgSub", b.dmgSub ?? "", SUBS(), "Subtype")}`], ["DC", step("setting.bleedDc", b.bleedDc ?? 13, 5, 30)]])
      + help("Lingering (Chapter 8; the key bleed) keeps its own setting: a damage card at the end of each of the creature's turns; Shake Off and a Save end it. A card's chip can set its own values.");
  }
  if (r.kind === "builtin") return help(r.which === "noReactions" ? "An old built-in rule: the creature can't use Reactions (Staggered's is now a Limit rule, its type chosen when applied)." : "Dazed's own rule: its value in AP is lost now, the rest from its next turn's AP; then it ends.") + `<p class="fr-m">This condition's own rule.</p>`;
  return `<p class="fr-m">An older setting (${esc(r.setting?.type ?? "?")}) kept as it was; it still works. Edit it in the JSON tab, or remove it.</p>`;
}
const PANES = {
  act: actPane, value: valuePane, ap: apPane, moment: momentPane, grant: grantPane, modact: modactPane, limit: limitPane, sense: sensePane, aura: auraPane, core: corePane,
  weap: weapPane, esc: escPane, uses: usesPane, light: lightPane, move: movePane, zone: legacyPane, bleed: legacyPane, builtin: legacyPane, raw: legacyPane
};

/* ------------------------------------------------------------------ Ends */
/** v0.0.602 (playtest 22, Lucas: "make the effect item works as a picked duration"): the Fading row's help (Chapter 2, Fading). */
const fadingHelp = valued => (valued ? "Fading (Chapter 2): its value is the rounds left; it counts down like Rounds, the value −1 at each count, and ends at 0." : "Fading (Chapter 2) needs a value to fade: without one (Advanced: It has a value), it lasts 1 round.");
const ATTR_OPTS = [["body", "Body"], ["mind", "Mind"], ["appeal", "Appeal"], ["instinct", "Instinct"], ["bodyinstinct", "Better of Body / Instinct"], ["mindappeal", "Better of Mind / Appeal"]];
function endsHtml(e, m) {
  if (m.zoneMode) return zoneEndsHtml(e, m);
  const sm = R.endsSummaries(e, m), p = (k, on, title, body, sum = sm[k] ?? "off") => `<div class="fr-part${on ? "" : " off"}"><header>${tog(`ends.${k}.on`, on, title)}<span class="fr-psum">${esc(sum)}</span></header><div class="fr-pb">${body}</div></div>`;
  const states = e.originState?.states ?? ["down"];
  const osTogs = [["down", "Goes Down"], ["bloodied", "Becomes Bloodied"], ["strained", "Becomes Strained"]].map(([k, l]) => `<span class="fr-tog${states.includes(k) ? " on" : ""}" data-fr="ostate" data-v="${k}" role="switch" aria-checked="${states.includes(k)}" tabindex="0"><span class="box"></span>${l}</span>`).join("");
  return `<div class="fr-endlist">
    ${p("time", e.time.on, "Time", grid([["Lasts", seg("ends.time.mode", e.time.mode, [["eot", "EoT"], ["rounds", "Rounds"], ["fading", "Fading"], ["encounter", "EoE"]], "w")], e.time.mode === "rounds" ? ["Rounds", step("ends.time.rounds", e.time.rounds, 1, 20)] : null]) + help(e.time.mode === "fading" ? fadingHelp(m.adv?.valued) : "Rounds count down at the end of the origin's turn. EoT ends at the end of the affected creature's turn."))}
    ${p("save", e.save.on, "A Save / Shake Off", grid([["Save", sel("ends.save.attr", e.save.attr, ATTR_OPTS, "Save")], ["DC", `${seg("ends.save.dc", e.save.dc, [["13", "13"], ["origin", "The origin's"], ["set", "Set"]], "w")}${e.save.dc === "set" ? step("ends.save.dcValue", e.save.dcValue, 5, 30) : ""}`],
      ["Rolled", seg("ends.save.when", e.save.when, [["eot", "End of their turn"], ["interact", "Interact (1 AP)"], ["shakeOff", "Shake Off (1 AP)"]], "w")], ["Tier 2", seg("ends.save.t2", e.save.t2, [["none", "Nothing"], ["eot", "Ends at EoT"], ["ends", "Ends"], ["halfEnd", "Halved & ends"]], "w")]]) + help("Tier 1: nothing. Tier 3: it ends."))}
    ${p("down", e.originState.on, "Origin state", grid([["Origin", originChip(m, "@origin")], ["Ends when", osTogs]]) + help("Unconscious or leaving the scene count as Down."))}
    ${p("action", e.action.on, "They use an Action", filterBox(m, "ends.action.filter", e.action.filter))}
    ${p("leave", e.leave.on, "They leave their square", help("Ends as soon as the affected creature leaves its current square."), sm.leave ?? "off")}
    ${p("unthreatened", e.unthreatened.on, "Origin stops threatening", grid([["Origin", originChip(m, "@origin")]]) + help("Ends when the origin no longer threatens this creature."), sm.unthreatened ?? "off")}
    ${p("higherGuard", e.higherGuard.on, "They gain a higher Guard", help("Ends if the creature gains a Guard strictly higher than this Effect's remaining Guard (including unspent-AP Guard)."), sm.higherGuard ?? "off")}
    <div class="fr-part${e.keepAfterCombat ? "" : " off"}"><header>${tog("ends.keepAfterCombat", e.keepAfterCombat, "Doesn't end at the end of the encounter")}<span class="fr-psum">${e.keepAfterCombat ? "stays" : "default"}</span></header><div class="fr-pb">${help("By default, effects measured in turns or rounds (EoT, rounds, Fading, EoE), Guard, and Lingering end when an encounter ends. Tick this for effects that last beyond a fight (minutes, hours, until a Rest).")}</div></div>
  </div>`;
}

/** v0.0.327 (PACK ZONE): a Zone's Ends: Time (Rounds or This encounter: no EoT), A Save and They use an Action greyed (no bearer), Origin goes Down,
 *  Someone uses an Action (the origin, or anyone within Reach of it; an Interact for its AP). */
function zoneEndsHtml(e, m) {
  const o = m.originName || "the origin", p = (k, on, title, sum, body) => `<div class="fr-part${on ? "" : " off"}"><header>${tog(`ends.${k}.on`, on, title)}<span class="fr-psum">${on ? esc(sum) : "off"}</span></header><div class="fr-pb">${body}</div></div>`;
  const dis = (title, why) => `<div class="fr-part off dis"><header><span class="fr-tog" aria-disabled="true"><span class="box"></span>${title}</span><span class="fr-psum">${why}</span></header></div>`;
  const tm = e.time.mode === "eot" || e.time.mode === "fading" ? "rounds" : e.time.mode;   // v0.0.602: nor Fading (a Zone has no value)
  return `<div class="fr-endlist">
    ${p("time", e.time.on, "Time", tm === "encounter" ? "EoE" : `${e.time.rounds} round${e.time.rounds === 1 ? "" : "s"}`, grid([["Lasts", seg("ends.time.mode", tm, [["rounds", "Rounds"], ["encounter", "EoE"]], "w")], tm === "rounds" ? ["Rounds", step("ends.time.rounds", e.time.rounds, 1, 20)] : null]) + help("Counts down at the end of the slot in which it was placed (Chapter 2). No EoT: a placed area has no turn of its own. An Action that sets its own rounds (its Version) keeps them."))}
    ${dis("A Save", "not for a Zone")}
    ${p("down", e.originState.on, "Origin goes Down", o, grid([["Origin", originChip(m, "@origin")]]) + help("Unconscious or leaving the scene count too."))}
    ${dis("They use an Action", "not for a Zone")}
    ${p("someone", e.someone.on, "Someone uses an Action", `${e.someone.who === "origin" ? o : "anyone in Reach"} · ${e.someone.ap} AP`, grid([["Who", seg("ends.someone.who", e.someone.who, [["origin", "The origin"], ["reach", "Anyone within Reach of it"]], "w")], ["Cost", `${step("ends.someone.ap", e.someone.ap, 0, 3)} <span class="fr-m">AP, an Interact</span>`]]) + help("Dismissing it (the origin) or putting it out (stamping on embers, anyone in Reach): the Zone's card in the chat has the button."))}
    ${p("recast", e.recast.on, "Its origin places it again", o, help("When its origin places this Zone again, the earlier one ends (Burning Ground's Special): one of it at a time for each origin."))}
  </div>${help("A Save has no bearer to roll it: the rows stay greyed so the list keeps the same rows as on a creature.")}`;
}
/** v0.0.327 (PACK ZONE): the Zone layout (Where it is: On the map): The area, What it does inside, On the map. m.zoneAction: the Action that places it. */
function zoneHtml(zIn, m) {
  const z = R.normZone(zIn), a = m.zoneAction;
  let area = `<div class="fr-sub">Shape and size</div>${seg("zone.src", z.src, [["action", "From the Action"], ["here", "Set here"]], "w")}`;
  // v0.0.329 (Lucas: "effects can't be placed on the map"): Place on the map with either choice; no Action found: the shape set here is used
  const place = m.canPlace ? `<button type="button" class="fr-place" data-fr="placeZone"><i class="fa-solid fa-vector-square"></i> Place on the map</button>` : "";
  if (z.src === "action" && a) {
    area += `<div class="fr-dropped is-a"><span class="fr-dk">Action</span><b>${esc(a.name)}</b>${a.cost ? `<span class="fr-cost">${esc(a.cost)}</span>` : ""}${a.freq ? ` <span class="fr-m">· ${esc(a.freq)}</span>` : ""}<div class="fr-m2">Area: ${esc(a.area || "?")} · Distance: ${esc(String(a.dist || "?").replace(/\.$/, ""))}${a.more ? ` · and ${a.more} more Action${a.more === 1 ? "" : "s"}` : ""}. Its Place Area button keeps the area on the map.</div></div>` + place;
    area += help("The card's Area line is the only place the shape is written: change the card, and every Zone it places changes with it. Every area spreads from its Point of Origin (Chapter 3, Areas).");
  } else {
    const pv = R.previewCells(z.shape, z.size), N = pv.N;
    if (z.src === "action") area += `<p class="fr-m">No Action applies this effect yet, so its area is the one below. Put it in an Action's effects for the Action's own area.</p>`;
    area += grid([["Shape", seg("zone.shape", z.shape, [["emanation", "Emanation"], ["burst", "Burst"], ["line", "Line"], ["trail", "Trail"]], "w")], ["Size", `${text("zone.size", z.size, "2 or @origin.pow", "dice")} <span class="fr-m">${z.shape === "line" ? "squares long" : "squares"}</span>${fhelp()}`]])
      + `<div class="fr-zpv" style="--o:${esc(z.outline || "#e8a33a")};--f:${esc(z.fill || "#e8a33a")};grid-template-columns:repeat(${N},12px)">${Array.from({ length: N * N }, (_, i) => `<i class="${pv.cells.has(`${i % N},${Math.floor(i / N)}`) ? "in" : ""}${i === Math.floor(N * N / 2) ? " c" : ""}"></i>`).join("")}</div>`
      + place
      + help("Placed by hand (a GM's trap): press Place on the map, or drag the Effect onto the map, and draw it where you want. An Emanation stays where it is placed; for an area that follows a creature, use an Aura rule instead.");
  }
  return `<section class="fr-sec"><h3>The area</h3>${area}</section>
    <section class="fr-sec"><h3>What it does inside <small>shared with the Aura</small></h3>${insideHtml("zone.inside", z.inside, m, `And the origin${m.originName ? ` (${esc(m.originName)})` : ""}`, false)}</section>
    <section class="fr-sec"><h3>On the map</h3>${mapRow("zone.", z, z.size)}</section>`;
}

/* ------------------------------------------------------------------ the tab */
/**
 * m: { host ("effect" | "feature" | "talent" | "action" | "weapon" | "armor" | "gear" | "folk"), name, rules, ends, lifecycle, sel (a rule id),
 *   names { ref: name }, items { ref: { name, type, valued, src, cost, freq, line } }, originName, bearerName, applied (null, or { spent: [ids] }),
 *   hover (the "Write it yourself" text), own (its field open), help (the ? on), auto { rank, note, ranks: [[key, label]] },
 *   adv { isCondition, valued, selfApplied, originFromUser }, lightAnims, valuedHost, editable }
 */
export function fxTabHtml(m) {
  const host = m.host || "effect", rules = (m.rules ?? []).map(R.normRule), ends = R.normEnds(m.ends), lc = R.normLifecycle(m.lifecycle);
  const ctx = { originName: m.originName || (m.applied ? "" : "its origin"), names: { ...(m.names ?? {}), ...Object.fromEntries(Object.entries(m.items ?? {}).map(([k, v]) => [k, v.name])) }, host };
  const selR = rules.find(r => r.id === m.sel) ?? rules[0] ?? null, spent = new Set(m.applied?.spent ?? []);
  const onMap = host === "effect" && m.where === "map";   // v0.0.327 (PACK ZONE)
  const built = onMap ? `${R.plainText(R.zoneSentence(m.zone, { ...ctx, action: m.zoneAction }))} ${R.zoneEndsSentence(ends, ctx)}`
    : host === "effect" ? R.hoverCardText(rules, ends, ctx) : R.hoverCardText(rules, {}, ctx).replace(/\s*Lasts until removed\.$/, "");
  const own = String(m.hover ?? "").trim();
  const tip = `<div class="fr-tip" aria-live="polite"><b>${esc(m.name || "Effect")}</b> ${esc(own || built || "Does nothing yet.")}</div>
    <p class="fr-own">This is what players see on hover. <a data-fr="own" role="button" tabindex="0">${own ? "Your own text (empty it to go back)" : "Write it yourself"}</a>${m.own || own ? text("@hover", own, "Leave empty to keep the text built from the rules", "wide fr-ownin") : ""}</p>`;
  const list = rules.map(r => {
    const k = R.RULE_KINDS[r.kind];
    const gSum = R.hasGate(r.gate) ? R.gateSummary(r.gate, ctx) : "";
    return `<div class="fr-it${selR?.id === r.id ? " on" : ""}${spent.has(r.id) ? " spent" : ""}" data-fr="sel" data-rid="${esc(r.id)}" role="button" tabindex="0"><span class="fr-kind k-${k.cls}">${k.tile}</span><span class="fr-itxt">${esc(R.ruleLabel(r, ctx))}${spent.has(r.id) ? ' <em class="fr-spent">spent</em>' : ""}${gSum ? ` <em class="fr-m">(${esc(gSum)})</em>` : ""}</span><button type="button" class="fr-trash" data-fr="del" data-rid="${esc(r.id)}" aria-label="Remove this rule"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 4h10M6.5 4V2.5h3V4M4.5 4l.7 9.5h5.6l.7-9.5M7 6.5v5M9 6.5v5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`;
  }).join("");
  const add = `<select class="fr-sel fr-addsel" data-fr-add aria-label="Add a rule"><option value="">+ Add rule</option>${R.ADD_MENU.map(([g, ks]) => `<optgroup label="${esc(g)}">${ks.map(k => `<option value="${k}">${esc(R.RULE_KINDS[k].title)}</option>`).join("")}</optgroup>`).join("")}</select>`;
  let pane = `<p class="fr-m">Add a rule, or drop an Effect or an Action here.</p>`;
  if (selR) {
    const viewM = { ...m, names: ctx.names, originName: ctx.originName };
    const works = gateHtml(selR, viewM, host);
    pane = `<h4>${esc(R.RULE_KINDS[selR.kind].title)}</h4><div class="fr-says">${R.sentenceHtml(R.sentence(selR, ctx))}</div>${works}<div class="fr-pane-body" data-rid="${esc(selR.id)}">${PANES[selR.kind](selR, viewM)}</div>`;
  }
  const hostNote = HOST_HINTS[host] ? ` · ${HOST_HINTS[host]}` : "";
  const what = `<section class="fr-sec"><h3>What it does <small>${rules.length} rule${rules.length === 1 ? "" : "s"}${hostNote}</small></h3><div class="fr-md"><div class="fr-lst">${list}<div class="fr-adds">${add}</div></div><div class="fr-pane">${pane}</div></div></section>`;
  if (host !== "effect") return `<div class="fr-tab${m.help ? " fr-helpon" : ""}" data-host="${host}">${host === "action" ? "" : tip}${what}</div>`;   // v0.0.355: an Action's card is its preview
  const endsSec = `<section class="fr-sec"><h3>Ends <small>at the first of these; none ticked: until removed</small></h3><div data-scope="ends">${endsHtml(ends, { ...m, names: ctx.names, originName: ctx.originName, zoneMode: onMap })}</div></section>`;
  const whereSec = `<section class="fr-sec"><h3>Where it is <small>an effect is worn or placed</small></h3>${seg("@where", onMap ? "map" : "creature", [["creature", "On a creature"], ["map", "On the map (a Zone)"]], "w")}
    ${help("On a creature: the rules below need a bearer. On the map: the effect has no bearer; it is the area, and what it does to creatures inside. Switching keeps both sides' settings.")}</section>`;
  const body = onMap ? zoneHtml(m.zone, { ...m, names: ctx.names, originName: m.originName }) : what;
  const lcOpen = lc.stacking !== "default" || !!lc.exclusiveGroup || lc.sustainAp > 0;
  const lcSec = `<details class="fr-adv"${lcOpen ? " open" : ""}><summary>Stacking &amp; Exclusivity <span class="fr-psum">${esc(R.lifecycleSummary(lc))}</span></summary>${grid([
    ["Stacking", sel("lifecycle.stacking", lc.stacking, Object.entries(R.STACKING_MODES), "Stacking")],
    ["Exclusive group", text("lifecycle.exclusiveGroup", lc.exclusiveGroup, "e.g. grab, woven, summon (optional)", "wide")],
    lc.exclusiveGroup ? ["Max active", `${step("lifecycle.exclusiveMax", lc.exclusiveMax, 1, 10)} <span class="fr-m">per origin</span>`] : null,
    lc.sustainAp > 0 ? ["Sustain", `${step("lifecycle.sustainAp", lc.sustainAp, 0, 4)} <span class="fr-m">AP each turn</span>`] : null
  ])}${help("Controls how multiple copies of this effect stack and whether applying it replaces older effects in the same exclusivity group.")}</details>`;
  const a = m.auto ?? {}, dia = a.note ? "half" : "full";
  const autoSec = `<details class="fr-auto"><summary><span class="fr-dia ${dia}" aria-hidden="true"></span>${a.note ? "Partly automated" : "Automated"}</summary>
    ${grid([["Rank", sel("@automation", a.rank ?? "", a.ranks ?? [["", "(not set)"]], "Automation rank")], ["Players do", `<textarea class="fr-ta" data-fr-in="@automationNote" placeholder="What the players do themselves" aria-label="Players do">${esc(a.note ?? "")}</textarea>`]])}
    ${help("The rank is the diamond chip the cards show (Bronze to Gold). Automated when nothing is left to the players; Players do: what Foundry doesn't do yet (the diamond's tooltip).")}</details>`;
  const d = m.adv ?? {};
  const advSec = `<details class="fr-adv"><summary>Advanced</summary>${grid([["Kind", tog("@isCondition", d.isCondition, "A condition (a named state of the book)")], d.isCondition ? ["", tog("@valued", d.valued, "It has a value (like Vulnerable 2)")] : null,
    d.valued ? ["At most", `${step("@valueMax", d.valueMax ?? 0, 0, 20)} <span class="fr-m">(0 = no cap)</span>`] : null,   // v0.0.616: its value's cap
    ["Placed on", seg("@selfApplied", String(!!d.selfApplied), [["false", "the target"], ["true", "the creature that used the Action"]], "w")]])}
    ${help("These are the effect's own fields, as before. The JSON tab shows everything.")}</details>`;
  // v0.0.324 (Lucas): no "Origin: the creature that used the Action" switch: with an Action behind it, the origin is always its user; without one, it asks
  return `<div class="fr-tab${m.help ? " fr-helpon" : ""}" data-host="effect">${tip}${whereSec}${body}${endsSec}${lcSec}${autoSec}${advSec}</div>`;
}

/* ------------------------------------------------------------------ the events */
/** What the item's own fields a control may change ("@field"). */
const ITEM_FIELDS = { where: "s", hover: "s", automation: "s", automationNote: "s", isCondition: "b", valued: "b", valueMax: "n", selfApplied: "b", originFromUser: "b" };
/** The update of one save: canonical rules, Ends, Lifecycle, Zone, and hover text built from them. Pure. */
export function saveUpdate(rules, ends, host = "effect", names = {}, zone = null, where = "creature", action = null, lifecycle = null) {
  const clean = rules.map(R.normRule), normE = R.normEnds(ends);
  const upd = {
    "system.rules": clean,
    "system.rulesOn": true,
    "system.autoHover": host === "effect"
      ? R.hoverCardText(clean, normE, { originName: "{origin}", names, host })
      : R.hoverCardText(clean, {}, { originName: "its origin", names, host }).replace(/\s*Lasts until removed\.$/, "")
  };
  if (host === "effect" && zone) {
    upd["system.zone"] = R.normZone(zone);
    if (where === "map") upd["system.autoHover"] = `${R.plainText(R.zoneSentence(zone, { originName: "{origin}", names, action }))} ${R.zoneEndsSentence(normE, { originName: "{origin}" })}`;
  }
  if (host === "effect") {
    const t = normE.time;
    upd["system.ends"] = normE;
    upd["system.duration"] = t.on ? { type: t.mode === "encounter" ? "" : t.mode, rounds: t.mode === "rounds" ? t.rounds : 1 } : { type: "", rounds: 1 };
    if (lifecycle) upd["system.lifecycle"] = R.normLifecycle(lifecycle);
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
    const usesOrigin = rs.some(r => r.gate?.sees || r.vs === "origin" || r.vs === "notorigin" || r.moveDir || (r.kind === "core" && r.behavior === "heldInReach") || (r.kind === "limit" && r.noReactions === "vsOrigin")) || en.originState.on || en.down.on;
    const src = s.isCondition && usesOrigin ? "by"   /* v0.0.686 (the audit): one word, no condition name in code */ : "";
    return { name: doc.name, type: "effect", valued: !!s.valued, src };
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
  const work = () => ({
    rules: foundry.utils.deepClone((sys().rules ?? []).map(r => (typeof r?.toObject === "function" ? r.toObject() : r))).map(R.normRule),
    ends: R.normEnds(foundry.utils.deepClone(sys().ends ?? {})),
    zone: R.normZone(foundry.utils.deepClone(sys().zone ?? {})),
    lifecycle: R.normLifecycle(foundry.utils.deepClone(sys().lifecycle ?? {}))
  });
  const save = async (w, extra = {}) => {
    const upd = { ...saveUpdate(w.rules, w.ends, host, st.names, host === "effect" ? w.zone : null, sys().where, st.zoneAction ?? null, host === "effect" ? w.lifecycle : null), ...extra };
    try { await sheet.item.update(upd); } catch (e) { console.warn("twod12 | rules", e); ui.notifications.warn("This effect can't be changed here."); }
  };
  const selected = w => w.rules.find(r => r.id === (st.sel || w.rules[0]?.id));
  const insideOf = (w, p) => (p === "zone.inside" ? w.zone.inside : selected(w)?.inside);
  /** Change one path: "ends.…" in Ends, "lifecycle.…" in Lifecycle, "zone.…" in Zone, "@field" on the item, anything else in the selected rule. */
  const change = async (path, fn) => {
    if (path.startsWith("@")) { const k = path.slice(1); if (k === "origin") return pickOrigin(null); const v = fn(get(sys(), k)); return sheet.item.update({ [`system.${k}`]: ITEM_FIELDS[k] === "b" ? (v === true || v === "true") : ITEM_FIELDS[k] === "n" ? Math.max(0, Math.trunc(Number(v)) || 0) : v }); }
    const w = work();
    if (path.startsWith("lifecycle.")) { const p = path.slice(10); put(w.lifecycle, p, fn(get(w.lifecycle, p))); return save(w); }
    if (path.startsWith("ends.")) {
      const p = path.slice(5);
      if (p === "down.on") {
        const next = fn(w.ends.originState.on);
        w.ends.originState.on = !!next;
        w.ends.down.on = !!next && w.ends.originState.states.includes("down");
      } else put(w.ends, p, fn(get(w.ends, p)));
      return save(w);
    }
    if (path.startsWith("zone.")) {
      const p = path.slice(5);
      if (p === "inside.carry.on") {
        const next = fn(w.zone.inside.carry.on || w.zone.inside.carry2.on || w.zone.inside.carries.some(c => c.on));
        w.zone.inside.carry.on = !!next;
        if (!next) { w.zone.inside.carry2.on = false; for (const c of w.zone.inside.carries) c.on = false; }
      } else put(w.zone, p, fn(get(w.zone, p)));
      return save(w);
    }
    const r = selected(w);
    if (!r) return;
    if (path === "inside.carry.on" && r.inside) {
      const next = fn(r.inside.carry.on || r.inside.carry2.on || r.inside.carries.some(c => c.on));
      r.inside.carry.on = !!next;
      if (!next) { r.inside.carry2.on = false; for (const c of r.inside.carries) c.on = false; }
    } else put(r, path, fn(get(r, path)));
    if (path === "gate.sees") r.sees = r.gate.sees;
    if (path === "sees") r.gate.sees = r.sees;
    if (path === "gate.minEsc") r.minEsc = r.gate.minEsc;
    if (path === "minEsc") r.gate.minEsc = r.minEsc;
    if (path === "gate.origin") r.origin = r.gate.origin;
    if (path === "origin") r.gate.origin = r.origin;
    if (path === "dir" && r.dir === "against") r.ign.on = false;
    if (path === "emp.on" && r.emp.on && !r.emp.emp) r.emp.emp = 1;
    return save(w);
  };
  const asType = (cur, v) => (typeof cur === "number" ? (Number(v) || 0) : typeof cur === "boolean" ? v === "true" : v);
  const pickOrigin = async path => {
    const { pickBar } = await import("./pickbar.mjs");
    const toks = (canvas?.tokens?.placeables ?? []).filter(t => t.actor);
    if (!toks.length) return ui.notifications.warn("No token on the map.");
    const id = await pickBar({ icon: "fa-crosshairs", text: "The origin?", options: toks.map(t => ({ id: t.id, label: t.name, token: t })) });
    const t = toks.find(x => x.id === id);
    if (!t) return;
    if (!path) return sheet.changeOrigin?.(t);
    st.names[t.actor.uuid] = t.name;
    const w = work(), r = selected(w);
    if (r) {
      put(r, path, t.actor.uuid);
      if (path === "gate.origin") r.origin = t.actor.uuid;
      if (path === "origin") r.gate.origin = t.actor.uuid;
      await save(w);
    }
  };
  tab.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-fr]");
    if (!b || !tab.contains(b)) return;
    const a = b.dataset.fr, f = b.dataset.f;
    if (a === "sel") { if (ev.target.closest("[data-fr='del']")) return; st.sel = b.dataset.rid; return sheet.render(); }
    ev.preventDefault();
    if (a === "del") { ev.stopPropagation(); const w = work(); w.rules = w.rules.filter(r => r.id !== b.dataset.rid); if (st.sel === b.dataset.rid) st.sel = ""; return save(w); }
    if (a === "own") { st.own = !st.own; if (!st.own && String(sys().hover ?? "").trim()) return sheet.item.update({ "system.hover": "" }); return sheet.render(); }
    if (a === "origin") return pickOrigin(f === "@origin" ? null : f);
    if (a === "ostate") {
      const w = work(), k = b.dataset.v, cur = w.ends.originState.states;
      const next = cur.includes(k) ? cur.filter(x => x !== k) : [...cur, k];
      w.ends.originState.states = next.length ? next : ["down"];
      w.ends.down.on = w.ends.originState.on && w.ends.originState.states.includes("down");
      return save(w);
    }
    if (a === "addCarry") {
      const w = work(), ins = insideOf(w, f);
      if (!ins) return;
      ins.carry.on = true;
      if (!ins.carry2.on && !ins.carry2.fx && ins.carries.length <= 1) ins.carry2 = { on: true, who: "enemies", self: false, fx: "", fxName: "" };
      else {
        const list = ins.carries.length >= 2 ? [...ins.carries] : [{ ...ins.carry }, { ...ins.carry2, on: true }];
        list.push({ on: true, who: "allies", self: false, fx: "", fxName: "" });
        ins.carries = list;
      }
      return save(w);
    }
    if (a === "rmCarry") {
      const w = work(), ins = insideOf(w, f), idx = Number(b.dataset.i);
      if (!ins || idx < 1) return;
      const list = (ins.carries.length >= 2 ? [...ins.carries] : [{ ...ins.carry }, { ...ins.carry2 }]).filter((_, i) => i !== idx);
      ins.carry = list[0] ? { ...list[0] } : { on: false, who: "allies", self: false, fx: "", fxName: "" };
      ins.carry2 = list[1] ? { ...list[1] } : { on: false, who: "enemies", self: false, fx: "", fxName: "" };
      ins.carries = list;
      return save(w);
    }
    if (a === "set") return change(f, cur => asType(cur, b.dataset.v));
    if (a === "tog") return change(f, cur => !cur);
    if (a === "step") return change(f, cur => {
      if (typeof cur === "string" && cur.trim() && !/^\s*[+-]?\d+\s*$/.test(cur)) return cur;   // a formula: − / + leave it as it is
      const v = Math.max(Number(b.dataset.min), Math.min(Number(b.dataset.max), (Number(cur) || 0) + Number(b.dataset.d)));
      return typeof cur === "string" ? String(v) : v;
    });
    if (a === "tier") return change(f, cur => { const t = Number(b.dataset.v), l = [...(cur ?? [])]; return (l.includes(t) ? l.filter(x => x !== t) : [...l, t]).sort(); });
    if (a === "untrait") return change(f, cur => (cur ?? []).filter(k => k !== b.dataset.v));
    if (a === "push") return change(f, cur => [...(cur ?? []), f.endsWith("riders") ? { tiers: [3], does: "text", text: "", crit: false } : f.endsWith("ht.list") ? { dice: "1d4", pool: "B", sub: "" } : { dice: "1d4", pool: "B", sub: "", tiers: [1, 2, 3], fx: "", text: "" }]);
    if (a === "splice") return change(f, cur => (cur ?? []).filter((x, i) => i !== Number(b.dataset.i)));
    if (a === "clr") return change(f, () => "");
    if (a === "placeZone") return sheet.placeZone?.();   // v0.0.327 (PACK ZONE): Set here, placed by hand
  });
  tab.addEventListener("keydown", ev => { if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches?.("[data-fr][tabindex]")) { ev.preventDefault(); ev.target.click(); } });
  tab.addEventListener("change", async ev => {
    const el = ev.target;
    if (el.matches("[data-fr-add]")) {
      const kind = el.value; el.value = "";
      if (!kind) return;
      const w = work(), r = R.defaultRule(kind);
      w.rules.push(r); st.sel = r.id;
      return save(w);
    }
    if (el.matches("[data-fr-trait]")) { const v = el.value; el.value = ""; if (!v) return; return change(el.dataset.frTrait, cur => [...new Set([...(cur ?? []), v])]); }
    if (el.matches("[data-fr-in]")) {
      const f = el.dataset.frIn, v = el.type === "range" ? Number(el.value) : el.value;
      return change(f, cur => (typeof cur === "number" && el.type !== "text" ? Number(v) || 0 : v));
    }
  });
  // Drops: on a drop zone, into that field; anywhere else on the tab, a new Grants rule holding it (unless a Grants rule is selected: into it).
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
    const w = work();
    if (zone?.startsWith("zone.")) {   // v0.0.327: a Zone's drop zones (Carries, Hazard's Gives)
      if (info.type !== "effect") return ui.notifications.warn("Drop an Effect here.");
      const sub = zone.slice(5);
      put(w.zone, sub, doc.uuid); put(w.zone, `${sub}Name`.replace(/\.fxName$/, ".fxName"), doc.name);
      return save(w);
    }
    let r = selected(w);
    const intoGrant = r?.kind === "grant" && (!zone || zone === "item");
    if (zone && zone !== "item" && r) {
      if (info.type !== "effect") return ui.notifications.warn("Drop an Effect here.");
      put(r, zone, doc.uuid);
      if (zone === "fx") r.fxName = doc.name;
      else if (zone.endsWith(".fx")) put(r, zone.replace(/\.fx$/, ".fxName"), doc.name);
      return save(w);
    }
    if (!intoGrant) { r = R.defaultRule("grant"); w.rules.push(r); st.sel = r.id; }
    Object.assign(r, { item: doc.uuid, itemName: doc.name, itemType: info.type, valued: !!info.valued, src: info.src || "" });
    if (info.type === "action" && r.when === "damage") r.when = "lasts";
    return save(w);
  });
}
