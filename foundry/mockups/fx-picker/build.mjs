// Builds index.html and state-1.png … state-6.png (and state-3b.png, state-6c.png): the `when` picker of fx-redesign/final-spec.md 2.10, drawn in layout D's opened rule.
// A mockup: nothing in foundry/twod12 is changed. Run: NODE_PATH=$(npm root -g) node build.mjs (needs Playwright).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), SYS = path.resolve(HERE, "../../twod12") + "/";
const sysJson = JSON.parse(fs.readFileSync(SYS + "system.json"));
const links = sysJson.styles.map(f => `<link rel="stylesheet" href="../../twod12/${f}">`).join("\n");
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* the sheet's own controls (as fx-layouts/build.mjs) */
const seg = (opts, on, cls = "w") => `<span class="fr-seg ${cls}">${opts.map(o => `<button type="button" class="${o === on ? "on" : ""}" aria-pressed="${o === on}">${o}</button>`).join("")}</span>`;
const step = (v, cls = "") => `<span class="fr-step ${cls}"><button type="button" aria-label="Less">−</button><span class="v">${v}</span><button type="button" aria-label="More">+</button></span>`;
const chip = (label, g = "plain", extra = "") => `<span class="fr-chip ${g} ${extra}">${label}<button type="button" aria-label="Remove ${esc(label)}">×</button></span>`;
const addb = (label, open = null, cls = "") => `<button type="button" class="fr-addd ${cls}"${open === null ? "" : ` aria-expanded="${open}"`}>${label}</button>`;
const grid = (rows, cls = "") => `<div class="fr-pgrid ${cls}">${rows.filter(Boolean).map(([l, c]) => `<span class="fr-pl">${l}</span><div class="fr-pc">${c}</div>`).join("")}</div>`;
const TRASH = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 4h10M6.5 4V2.5h3V4M4.5 4l.7 9.5h5.6l.7-9.5M7 6.5v5M9 6.5v5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const part = (title, sum, body = "") => `<div class="fxl-part"><header><b>${title}</b><span class="fr-psum">${sum}</span><button type="button" class="fxl-x" aria-label="Remove: ${esc(title)}">×</button></header>${body ? `<div class="fxl-pb">${body}</div>` : ""}</div>`;
const line = (tile, cls, says, open) => `<div class="fxl-line${open ? " open" : ""}" role="button" tabindex="0" aria-expanded="${!!open}"><span class="fr-kind k-${cls}">${tile}</span><span class="fxl-says">${says}</span><span class="fxl-car" aria-hidden="true">${open ? "▾" : "▸"}</span></div>`;
const opened = (title, body) => `<div class="fxl-open"><header><b>${title}</b><button type="button" class="fxl-jb" aria-pressed="false" aria-label="Show what is stored (JSON)">{ }</button><button type="button" class="fr-trash fxl-trash" aria-label="Remove this rule">${TRASH}</button></header>${body}</div>`;
const sheet = (tip, body) => `<div class="application sheet twod12 item twod12-styled themed theme-dark fxl fxl-D"><section class="window-content"><div class="twod12 sheet item sk"><section class="tab active" data-tab="details"><div class="fr-tab" data-host="effect">${tip}<section class="fr-sec fxl-list"><h3>What it does</h3>${body}</section></div></section></div></section></div>`;
const T = (l, g = "keywords") => `<span class="fr-chip g-${g}">${l}</span>`;
const and = `<span class="fxp-j">and</span>`, or = `<span class="fxp-j">or</span>`;

/* the new piece: the "Only when" part. slots: [[slot name, chips html]]; after: what is open under it */
const when = (sentence, slots, after = "", addOpen = false) => `<div class="fxl-part fxp-when"><header><b>Only when</b><button type="button" class="fxl-x" aria-label="Remove: Only when">×</button></header><div class="fxl-pb"><p class="fxp-reads">${sentence}</p>${grid(slots, "fxp-slots")}${addOpen ? "" : after}<div class="fxp-add">${addb("+ Add condition", addOpen)}</div>${addOpen ? after : ""}</div></div>`;
/* a picker row: words, what a click does, the family's fact (the one place a raw name shows) */
const row = (words, next, fact, state = "") => `<button type="button" role="option" class="fxp-row ${state.split("|")[0]}"${state.startsWith("off") ? " disabled" : ""}><span class="w">${words}</span><span class="n">${state.split("|")[1] ?? next}</span><code>${fact}</code></button>`;
const gh = (slot, about) => `<div class="fxp-gh"><b>${slot}</b><span>${about}</span></div>`;
const search = (v, ph) => `<div class="fxp-search"><span aria-hidden="true">⌕</span><input type="text" class="fr-in wide" value="${esc(v)}" placeholder="${esc(ph)}" aria-label="Search"></div>`;

/* ---------------------------------------------------------------- Fireblood (the Feature), rule 2 */
const fbTip = `<div class="fr-tip"><b>Fireblood</b> You start an encounter with 1 Fireblood stack. Once a turn, when you use a [Fire, Spell] Action that costs 2 AP or more, you gain 1 stack after it resolves, unless a release went into it. You hold at most 3.</div>`;
const fbLine1 = line("T", "esc", `When an encounter starts: gives them <b>Fireblood</b>.`, false);
const fbSays = `After they use a ${T("Fire")} ${T("Spell")} Action that costs <b>2 AP</b> or more, unless a release went into it: their <b>Fireblood</b> rises by 1 (3 at most). Once per turn.`;
const fbHead = grid([["Moment", `<select class="fr-in fxp-sel"><option>after they use an Action</option></select>`], ["Does", `<select class="fr-in fxp-sel"><option>gives an Effect</option></select> <span class="fr-chip plain">Fireblood<button type="button" aria-label="Change">×</button></span>`]]);
const fbParts = part("Its value", "rises by 1, up to 3") + part("Once per", "turn");
const fbSentence = `a ${T("Fire")} ${T("Spell")} Action that costs 2 AP or more, unless a release went into it`;
const fbChips = sel => [["Which Action", [chip("Fire", "g-keywords"), and, chip("Spell", "g-keywords"), and, chip("costs 2 AP or more", "plain", sel ? "fxp-sel-chip" : ""), and, chip("unless a release went into it", "no")].join("")]];
const fbEnds = `<div class="fxl-addrow fxl-addrule">${addb("+ Add a rule")}</div>`;

const s1 = sheet(fbTip, fbLine1 + line("T", "esc", fbSays, true) + opened("At a moment", fbHead + when(fbSentence, fbChips(false)) + fbParts) + fbEnds);

/* ---------------------------------------------------------------- state 2: "+ Add condition" */
const pickFb = `<div class="fxp-pick" role="listbox" aria-label="Add a condition">${search("", "Search: a trait, AP, Bloodied, a Condition's name…")}
${gh("Which Action", "the Action they used")}
${row("has a trait…", "list ›", "action:trait:…", "has|Fire, Spell · add ›")}
${row("is a named Action…", "search ›", "action:name:…")}
${row("its printed AP is…", "number ›", "action:ap")}
${row("the AP it cost is…", "", "action:paid", "off|set: 2 or more")}
${row("has a Frequency…", "list ›", "action:frequency:…")}
${row("is a Reaction", "", "action:reaction")}
${row("a release went into it", "", "action:with-release", "off|set: unless")}
${row("its weapon has a property…", "list ›", "weapon:property:…")}
${gh("While they…", "the creature that has this Feature")}
${row("are Bloodied", "", "self:bloodied")}
${row("are Strained", "", "self:strained")}
${row("have a Condition…", "list ›", "self:condition:…")}
${row("have an Effect…", "list ›", "self:effect:…")}
${row("their Escalation is…", "number ›", "self:escalation")}
${row("it is their own turn", "", "self:own-turn")}
${row("have moved since their last Strike this turn", "", "self:moved-since-strike")}
${row("have left their square this turn", "", "self:left-square")}
<p class="fxp-foot"><b>Not offered on this rule.</b> Against whom, the roll, the damage: using an Action has no single target, no roll and no damage of its own. Its origin, what gave it: a Feature isn't an applied Effect.</p></div>`;
const s2 = sheet(fbTip, line("T", "esc", fbSays, true) + opened("At a moment", fbHead + when(fbSentence, fbChips(false), pickFb, true)));
const pickSearch = `<div class="fxp-pick" role="listbox" aria-label="Add a condition">${search("pro", "")}
${gh("Which Action", "the Action they used")}
${row(`has the trait ${T("Projectile", "requires")}`, "", "action:trait:projectile", "hover")}
${gh("While they…", "the creature that has this Feature")}
${row("are <b>Prone</b>", "", "self:condition:prone")}
${row("are <b>Provoked</b>", "", "self:condition:provoked")}
<p class="fxp-foot">A search also finds the values inside each list (a trait, a Condition, an Action's name), so one click adds the whole condition.</p></div>`;
const s2b = sheet("", line("T", "esc", fbSays, true) + opened("At a moment", when(fbSentence, fbChips(false), pickSearch, true)));

/* ---------------------------------------------------------------- state 3: Hide (Tier 3): an "or" group, the Action-name picker */
const hideTip = `<div class="fr-tip"><b>Hide (Tier 3)</b> Seek and Point Out against its origin take 1 Bane. Lasts 1 round.</div>`;
/* a search result: the name (the typed letters marked), where it comes from in grey, its stored name. state: hover | in */
const res = (name, src, slug, state = "") => `<button type="button" role="option" class="fxp-row fxp-res ${state}"${state === "in" ? " disabled" : ""} aria-selected="${state === "hover"}"><span class="w">${name}${state === "in" ? ` <i class="fxp-tick">✓ chosen</i>` : ""} <span class="src">${src}</span></span><code>action:name:${slug}</code></button>`;
const nudge = `<p class="fxp-nudge"><b>A trait is usually better than a name.</b> It also covers the Actions written later, and no name has to be kept in step. <a role="button" tabindex="0">Pick a trait instead</a></p>`;
const namePick = (typed, body, foot, lead = "Seek, or…") => `<div class="fxp-pick fxp-sub" role="combobox" aria-expanded="${!!typed}" aria-label="Or another Action"><div class="fxp-ph"><b>${lead}</b><span>another named Action</span><button type="button" class="fxl-x" aria-label="Close">×</button></div>${search(typed, "Type an Action's name…")}${nudge}${body}<p class="fxp-foot">${foot}</p></div>`;
const pickEmpty = namePick("", `<p class="fxp-hint">Type 2 letters or more. The Actions are never listed whole: the world and the compendiums hold too many.</p>`, `Only a result can be picked: a name can't be typed in, so a rule never holds a name that no Action has.`);
const m = (a, b, c = "") => `${a}<mark>${b}</mark>${c}`;
const pickPo = namePick("po", `<div class="fxp-rh"><span>8 of 23 that match “po”</span><span>↑ ↓ to move · Enter to pick · Esc to close</span></div><div role="listbox">
${res(m("", "Po", "int Out"), "Basic Action", "point-out", "hover")}
${res(m("", "Po", "ison the Blade"), "Scoundrel", "poison-the-blade")}
${res(m("", "Po", "learm Sweep"), "Weapon Technique", "polearm-sweep")}
${res(m("", "Po", "unce"), "Bestiary · this world", "pounce")}
${res(m("", "Po", "wer Draw"), "Archer", "power-draw")}
${res(m("Ash ", "Po", "rtal"), "Spell", "ash-portal")}
${res(m("Rally ", "Po", "int"), "this world", "rally-point")}
${res(m("Wea", "po", "n Bind"), "Weapon Technique", "weapon-bind")}
</div><p class="fxp-more">15 more: keep typing to narrow them.</p>`, `Only a result can be picked. Enter adds the marked one: <code>action:name:point-out</code>`);
const hideHead = grid([["On Rolls", seg(["made by them", "made against them"], "made by them")]]);
const hideBB = part("Boons and Banes", "1 Bane", grid([["Banes", step(1, "bane")]]));
const hideSaysA = `Their Rolls with <b>Seek</b> against its origin: <span class="fr-bn">1 Bane</span>.`;
const hideSaysB = `Their Rolls with <b>Seek</b> or <b>Point Out</b> against its origin: <span class="fr-bn">1 Bane</span>.`;
const s3 = sheet(hideTip, line("±", "bb", hideSaysA, true) + opened("On matching Rolls", hideHead + when(`Seek, against its origin`, [["Which Action", `<span class="fxp-grp">${chip("Seek")}${or}<span class="fxp-slot">choose an Action…</span></span>`], ["", pickEmpty], ["Against whom", chip("its origin")]]) + hideBB));
const s3po = sheet("", line("±", "bb", hideSaysA, true) + opened("On matching Rolls", when(`Seek, against its origin`, [["Which Action", `<span class="fxp-grp">${chip("Seek")}${or}<span class="fxp-slot">choose an Action…</span></span>`], ["", pickPo], ["Against whom", chip("its origin")]])));
const bar = `<div class="fxp-bar"><span class="fxp-lead">Seek or Point Out</span><button type="button" class="fr-addd">or…</button><button type="button" class="fr-addd">make it “except”</button><button type="button" class="fr-addd">remove the group</button><code>or: action:name:seek, action:name:point-out</code></div>`;
const pickSe = namePick("se", `<div class="fxp-rh"><span>6 that match “se”</span><span>↑ ↓ to move · Enter to pick · Esc to close</span></div><div role="listbox">
${res(m("", "Se", "ek"), "Basic Action", "seek", "in")}
${res(m("As", "se", "ss"), "Basic Action", "assess", "hover")}
${res(m("Rai", "se", " Shield"), "Basic Action", "raise-shield")}
${res(m("Relea", "se"), "Basic Action", "release")}
${res(m("", "Se", "izing Cut"), "Weapon Technique", "seizing-cut")}
${res(m("Con", "se", "crated Ground"), "Paladin", "consecrated-ground")}
</div>`, `Seek is in the group already: it shows, ticked, and can't be picked again. The mark starts on the first result that can.`, "Seek, Point Out, or…");
const s3se = sheet("", opened("On matching Rolls", when(`Seek or Point Out, against its origin`, [["Which Action", `<span class="fxp-grp">${chip("Seek")}${or}${chip("Point Out")}${or}<span class="fxp-slot">choose an Action…</span></span>`], ["", pickSe]])));
const s3grp = sheet("", line("±", "bb", hideSaysB, true) + opened("On matching Rolls", when(`Seek or Point Out, against its origin`, [["Which Action", `<span class="fxp-grp on">${chip("Seek")}${or}${chip("Point Out")}</span>`], ["", bar], ["Against whom", chip("its origin")]])));

/* ---------------------------------------------------------------- state 4: a number */
const numEdit = `<div class="fxp-edit"><div class="fxp-erow"><span class="fxp-lead">The AP this use cost is</span>${seg(["at least", "at most", "exactly"], "at least", "g")}${step(2)}<button type="button" class="fr-addd fxp-dash">a formula instead</button><button type="button" class="fxl-x" aria-label="Close">×</button></div>
<p class="fxp-means">Reads “that costs <b>2 AP</b> or more”. Counted after every cost change; a free use costs 0.</p><code>atLeast: action:paid, 2</code></div>`;
const s4 = sheet(fbTip, line("T", "esc", fbSays, true) + opened("At a moment", fbHead + when(fbSentence, [...fbChips(true), ["", numEdit]]) + fbParts));
const numForm = `<div class="fxp-edit"><div class="fxp-erow"><span class="fxp-lead">Their Escalation is</span>${seg(["at least", "at most", "exactly"], "at least", "g")}<input type="text" class="fr-in dice" value="@cause.ap" aria-label="Formula"><button type="button" class="fr-addd fxp-dash">a number instead</button><button type="button" class="fxl-x" aria-label="Close">×</button></div>
<p class="fxp-means">Reads “while their Escalation is the Action's AP or more”. A formula uses the same names as every other formula field.</p><code>atLeast: self:escalation, "@cause.ap"</code></div>`;
const s4b = sheet("", opened("…", when(`…, while their Escalation is the Action's AP or more`, [["While they…", chip("Escalation: the Action's AP or more", "plain", "fxp-sel-chip")], ["", numForm]])));

/* ---------------------------------------------------------------- state 5: the whole list for a `rolls` rule (Daunted, rule 1) */
const dTip = `<div class="fr-tip"><b>Daunted</b> While you see the source, all your Rolls take 1 Bane, and every square that brings you closer to it is Difficult Terrain for you.</div>`;
const dSays = `Their Rolls, while they see its origin: <span class="fr-bn">1 Bane</span>.`;
const dLine2 = line("L", "esc", `While they see its origin: squares that bring them closer to it are Difficult Terrain.`, false);
const pickRolls = `<div class="fxp-pick" role="listbox" aria-label="Add a condition">${search("", "Search: a trait, a skill, Bloodied, a Condition's name…")}
${gh("Which Action", "the Action they roll for")}
${row("has a trait…", "list ›", "action:trait:…")}
${row("is a named Action…", "search ›", "action:name:…")}
${row("its printed AP is…", "number ›", "action:ap")}
${gh("The roll", "what kind of roll it is")}
${row("is a Save", "", "roll:save")}
${row("is a Check", "", "roll:check")}
${row("is made with an Attribute…", "list ›", "roll:attribute:…")}
${row("is a Check with a skill…", "list ›", "roll:skill:…")}
${row("a Save against an Action with a trait…", "list ›", "source:trait:…")}
${gh("The weapon", "the one the Action is used with")}
${row("has a property…", "list ›", "weapon:property:…")}
${gh("Against whom", "the roll's target")}
${row("its origin", "", "target:is:origin")}
${row("the creature it is aimed at", "", "target:is:aim")}
${row("an Action whose targets include its origin", "", "action:targets:origin")}
${row("an Action whose targets include its aim", "", "action:targets:aim")}
${row("a Bloodied target", "", "target:bloodied")}
${row("a Strained target", "", "target:strained")}
${row("a target with a Condition…", "list ›", "target:condition:…")}
${row("a target with an Effect…", "list ›", "target:effect:…")}
${row("a target they marked…", "list ›", "target:mark:…")}
${row("a target with a Tag…", "list ›", "target:tag:…")}
${gh("While they…", "the creature that has Daunted")}
${row("see its origin", "", "self:sees:origin", "off|set")}
${row("are Bloodied", "", "self:bloodied")}
${row("are Strained", "", "self:strained")}
${row("have a Condition…", "list ›", "self:condition:…")}
${row("have an Effect…", "list ›", "self:effect:…")}
${row("their Escalation is…", "number ›", "self:escalation")}
${row("it is their own turn", "", "self:own-turn")}
${row("have moved since their last Strike this turn", "", "self:moved-since-strike")}
${row("have left their square this turn", "", "self:left-square")}
${gh("Its origin", "the creature that made them Daunted")}
${row("is Bloodied", "", "origin:bloodied")}
${row("is Strained", "", "origin:strained")}
${row("has a Condition…", "list ›", "origin:condition:…")}
${row("has an Effect…", "list ›", "origin:effect:…")}
${gh("What gave it", "the Action that applied Daunted")}
${row("had a trait…", "list ›", "cause:trait:…")}
${row("its Version's AP was…", "number ›", "cause:ap")}
${row("the Tier it got on them was…", "number ›", "cause:tier")}
<p class="fxp-foot"><b>Not offered on this rule.</b> The damage: a roll has none yet. The AP it cost, its Frequency, is a Reaction, a release went into it: known only once the Action is used, not while it is rolled. Made by…: only on Rolls “made against them”, where it takes Against whom's place. Distance, ally or enemy: no reader on a roll yet.</p></div>`;
const dHead = grid([["On Rolls", seg(["made by them", "made against them"], "made by them")]]);
const s5 = sheet(dTip, line("±", "bb", dSays, true) + opened("On matching Rolls", dHead + when(`while they see its origin`, [["While they…", chip("see its origin")]], pickRolls, true) + part("Boons and Banes", "1 Bane")) + dLine2);

/* ---------------------------------------------------------------- state 6: writing the code (2.10, "Code beside the menus") */
const whenC = (sentence, tag, body) => `<div class="fxl-part fxp-when"><header><b>Only when</b><span class="fxp-mode" role="group" aria-label="Edit with"><button type="button" aria-pressed="false">Menus</button><button type="button" class="on" aria-pressed="true">Code</button></span><button type="button" class="fxl-x" aria-label="Remove: Only when">×</button></header><div class="fxl-pb"><p class="fxp-reads">${sentence}${tag ? ` <span class="fxp-tag">${tag}</span>` : ""}</p>${body}</div></div>`;
/* the box: lines of [html, class?]; class err | warn marks the line's number */
const cbox = (lines, label, extra = "") => `<div class="fxp-code" role="textbox" aria-multiline="true" aria-label="${label}" tabindex="0" spellcheck="false">${lines.map(([t, c = ""], i) => `<div class="ln ${c}"><i>${i + 1}</i><span>${t}</span></div>`).join("")}${extra}</div>`;
const q = s => `"${s}"`, bad = (s, k = "err") => `<u class="${k}">${s}</u>`, CARET = `<span class="fxp-caret"></span>`;
const msg = (k, where, text, fix = "") => `<li class="${k}"><b>${k === "err" ? "Error" : "Warning"} · ${where}</b><span>${text}${fix ? ` <a role="button" tabindex="0">${fix}</a>` : ""}</span></li>`;
const cfoot = (status, cls, canSave, canRevert = true) => `<div class="fxp-cfoot"><span class="st ${cls}">${status}</span><button type="button" class="fr-addd"${canRevert ? "" : " disabled"}>Revert</button><button type="button" class="fr-addd fxp-save"${canSave ? "" : " disabled"}>Save</button></div>`;
const fbStored = `a ${T("Fire")} ${T("Spell")} Action that costs 2 AP or more, unless a release went into it`;
const s6a = sheet(fbTip, line("T", "esc", fbSays, true) + opened("At a moment", fbHead + whenC(fbStored, "", cbox([
  ["["], [`  ${q("action:trait:fire")},`], [`  ${q("action:trait:spell")},`], [`  { "atLeast": [${q("action:paid")}, 2] },`], [`  { "not": ${q("action:with-release")} }${CARET}`], ["]"],
], "The conditions, as code") + cfoot("No changes. The same four terms as the chips.", "", false, false)) + fbParts));
const s6b = sheet("", line("T", "esc", fbSays, true) + opened("At a moment", whenC(fbStored, "as stored", cbox([
  ["["], [`  ${bad(q("action:trait:fiire"))},`, "err"], [`  ${q("action:trait:spell")}${bad("&nbsp;")}`, "err"], [`  ${bad(q("action:name:fire-portal"), "warn")},`, "warn"], [`  { "atLeast": [${q("action:paid")}, 2] },`], [`  { "not": ${q("action:with-release")} }`], ["]"],
], "The conditions, as code") + `<ul class="fxp-msgs">
${msg("err", "line 2", `<code>action:trait:fiire</code>: no trait is “fiire”. Did you mean <code>fire</code>?`, "Fix")}
${msg("err", "line 3", `a comma is missing after <code>"action:trait:spell"</code>.`, "Fix")}
${msg("warn", "line 4", `<code>action:name:fire-portal</code>: no Action in the world or the compendiums answers to “fire-portal”. It saves as written and matches nothing until one does.`)}
</ul>` + cfoot("Not saved: 2 errors to fix. The rule keeps what it had.", "err", false))));
const s6c = sheet(hideTip, line("±", "bb", hideSaysB, true) + `<div class="fxl-open"><header><b>On matching Rolls</b><button type="button" class="fxl-jb on" aria-pressed="true" aria-label="Show what is stored (JSON)">{ }</button><button type="button" class="fr-trash fxl-trash" aria-label="Remove this rule">${TRASH}</button></header>` + cbox([
  ["{"], [`  "ruleType": "rolls",`], [`  "whoseRolls": "theirs",`], [`  ${bad(q("boonsAndBane"))}: { "banes": 1 },`, "err"], [`  "when": [`], [`    { "or": [${q("action:name:seek")}, ${q("action:name:point-out")}] },`], [`    ${q("target:is:origin")}`], ["  ]"], ["}"],
], "The rule, as code") + `<ul class="fxp-msgs">${msg("err", "line 4", `<code>boonsAndBane</code> isn't a key of a rolls rule. Did you mean <code>boonsAndBanes</code>?`, "Fix")}</ul>` + cfoot("Not saved: 1 error to fix. The rule keeps what it had.", "err", false) + `</div>`);
const comp = (fact, words, state = "") => `<button type="button" role="option" class="${state}" aria-selected="${state === "hover"}"><code>${fact}</code><span>${words}</span></button>`;
const s6d = sheet("", opened("At a moment", whenC(fbStored, "as stored", cbox([
  ["["], [`  ${q("action:trait:fire")},`], [`  ${q("action:trait:spell")},`], [`  "action:tr${CARET}`, "err"], [`  { "atLeast": [${q("action:paid")}, 2] },`], [`  { "not": ${q("action:with-release")} }`], ["]"],
], "The conditions, as code", `<div class="fxp-comp" role="listbox" aria-label="Facts that start with action:tr">${comp(`action:<mark>tr</mark>ait:`, "has a trait…", "hover")}<p>Tab or Enter completes it, then lists the traits. Esc closes. Only the facts this rule can read are offered.</p></div>`) + cfoot("Not saved: line 4 isn't finished.", "err", false))));
const s6e = sheet("", opened("At a moment", whenC(fbStored, "as stored", cbox([
  ["["], [`  ${q("action:trait:fire")},`], [`  ${q("action:trait:spell")},`], [`  "action:${CARET}`, "err"], [`  { "atLeast": [${q("action:paid")}, 2] },`], [`  { "not": ${q("action:with-release")} }`], ["]"],
], "The conditions, as code", `<div class="fxp-comp" role="listbox" aria-label="Facts that start with action:">${comp("action:trait:", "has a trait…", "hover")}${comp("action:name:", "is a named Action…")}${comp("action:ap", "its printed AP (a number)")}${comp("action:paid", "the AP it cost (a number) · set")}${comp("action:frequency:", "has a Frequency…")}${comp("action:reaction", "is a Reaction")}${comp("action:with-release", "a release went into it · set")}<p>The same families as “+ Add condition”, by their stored names.</p></div>`) + cfoot("Not saved: line 4 isn't finished.", "err", false))));

const fig = (cap, html) => `<figure><figcaption>${cap}</figcaption>${html}</figure>`;
const state = (n, title, what, figs, notes) => `<section class="mk-layout"><div class="mk-shot" data-shot="${n}"><h2><span class="mk-letter">${n}</span> ${title}</h2><p class="mk-what">${what}</p><div class="fxp-cols">${figs}${notes ? `<div class="fxp-notes"><ul>${notes.map(x => `<li>${x}</li>`).join("")}</ul></div>` : ""}</div></div></section>`;

const html = `<!doctype html>
<html lang="en" class="twod12-type">
<head>
<meta charset="utf-8">
<title>Effect editor: the "Only when" picker (mockup)</title>
${links}
<link rel="stylesheet" href="../fx-layouts/layouts.css">
<style>
body.mk { width: 1330px; }
.fxp-cols { display: grid; grid-template-columns: 600px 600px; gap: 24px; align-items: start; }
.fxp-stack { display: grid; gap: 22px; } .mk-letter { margin-right: 6px; }
.fxp-cols figure { margin: 0; display: grid; gap: 8px; } .fxp-cols figcaption { font-size: 13.5px; color: #b3a68e; }
.fxp-notes { color: #cfc3aa; font-size: 14px; padding-top: 26px; } .fxp-notes ul { margin: 0; padding-left: 18px; } .fxp-notes li { margin: 0 0 7px; }
.mk .application.fxl .fr-tab > .fr-sec:first-child > h3 { margin-top: 0; }

/* ---- what the editor would need (styles/items-dialogs.css), on the Effect tab's own --fr-* variables ---- */
.twod12-type .application.fxl .fr-tab .fxp-sel { width: auto; max-width: 100%; }
.twod12-type .application.fxl .fr-tab .fxp-when > header { align-items: center; } .twod12-type .application.fxl .fr-tab .fxp-when > header .fxl-x { margin-left: auto; }
.twod12-type .application.fxl .fr-tab .fxp-reads { margin: 0 0 7px; line-height: 1.5; color: var(--fr-ink); }
.twod12-type .application.fxl .fr-tab .fxp-slots { grid-template-columns: 92px minmax(0, 1fr); row-gap: 7px; align-items: baseline; margin-bottom: 0; }
.twod12-type .application.fxl .fr-tab .fxp-slots .fr-pc { gap: 5px 5px; }
.twod12-type .application.fxl .fr-tab .fxp-slots .fr-chip { margin: 0; font-size: 12.5px; }
.twod12-type .application.fxl .fr-tab .fxp-j { color: var(--fr-mut); font-size: 12.5px; }
.twod12-type .application.fxl .fr-tab .fxp-add { margin-top: 9px; }
/* an "or" group: its chips over one rule, no box */
.twod12-type .application.fxl .fr-tab .fxp-grp { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 5px; padding-bottom: 3px; border-bottom: 2px solid var(--fr-fline); }
.twod12-type .application.fxl .fr-tab .fxp-grp.on, .twod12-type .application.fxl .fr-tab .fxp-grp:has(.fxp-slot) { border-bottom-color: var(--fr-gold); }
.twod12-type .application.fxl .fr-tab .fxp-slot { border: 1px dashed var(--fr-gold); color: var(--fr-mut); font-size: 12.5px; line-height: 16px; padding: 0 7px; border-radius: 3px; }
.twod12-type .application.fxl .fr-tab .fr-chip.fxp-sel-chip { border-color: var(--fr-gold); box-shadow: 0 0 0 1px var(--fr-gold); }
/* the picker: a list in the sheet (it pushes what follows down; no dialog) */
.twod12-type .application.fxl .fr-tab .fxp-pick { flex: 1 1 100%; margin-top: 4px; border: 1px solid var(--fr-fline); background: var(--fr-field); }
.twod12-type .application.fxl .fr-tab .fxp-search { display: flex; align-items: center; gap: 6px; padding: 5px 8px; border-bottom: 1px solid var(--fr-line); color: var(--fr-mut); }
.twod12-type .application.fxl .fr-tab .fxp-search input { flex: 1; width: auto; height: 24px; }
.twod12-type .application.fxl .fr-tab .fxp-gh { display: flex; align-items: baseline; gap: 8px; padding: 6px 9px 2px; border-top: 1px solid var(--fr-line); font-size: 13px; }
.twod12-type .application.fxl .fr-tab .fxp-search + .fxp-gh { border-top: 0; }
.twod12-type .application.fxl .fr-tab .fxp-gh b { color: var(--fr-gold); font-weight: 600; } .twod12-type .application.fxl .fr-tab .fxp-gh span { color: var(--fr-mut); font-size: 12.5px; }
.twod12-type .application.fxl .fr-tab button.fxp-row { display: grid; grid-template-columns: minmax(0, 1fr) auto 168px; gap: 10px; align-items: baseline; width: 100%; border: 0; border-radius: 0; background: none; text-align: left; padding: 3px 9px 3px 18px; min-height: 0; height: auto; font-size: 13.5px; line-height: 1.3; color: var(--fr-ink); cursor: pointer; white-space: normal; }
.twod12-type .application.fxl .fr-tab button.fxp-row .n { color: var(--fr-mut); font-size: 12.5px; text-align: right; }
.twod12-type .application.fxl .fr-tab .fxp-pick code, .twod12-type .application.fxl .fr-tab .fxp-edit code, .twod12-type .application.fxl .fr-tab .fxp-bar code { font: 11px ui-monospace, Menlo, Consolas, monospace; color: var(--fr-mut); opacity: .75; }
.twod12-type .application.fxl .fr-tab button.fxp-row.off { cursor: default; } .twod12-type .application.fxl .fr-tab button.fxp-row.off .w { color: var(--fr-mut); }
.twod12-type .application.fxl .fr-tab button.fxp-row.hover { background: var(--fr-par2); box-shadow: inset 3px 0 0 var(--fr-gold); }
.twod12-type .application.fxl .fr-tab .fxp-foot { margin: 5px 0 0; padding: 6px 9px 7px; border-top: 1px solid var(--fr-line); font-size: 12.5px; line-height: 1.4; color: var(--fr-mut); }
.twod12-type .application.fxl .fr-tab .fxp-foot b { color: var(--fr-ink); font-weight: 600; }
/* the Action-name search */
.twod12-type .application.fxl .fr-tab .fxp-ph { display: flex; align-items: baseline; gap: 8px; padding: 5px 9px; border-bottom: 1px solid var(--fr-line); font-size: 13px; }
.twod12-type .application.fxl .fr-tab .fxp-ph span { color: var(--fr-mut); } .twod12-type .application.fxl .fr-tab .fxp-ph .fxl-x { margin-left: auto; }
.twod12-type .application.fxl .fr-tab .fxp-sub .fxp-search { border-bottom: 0; padding-bottom: 2px; }
.twod12-type .application.fxl .fr-tab .fxp-nudge { margin: 0; padding: 2px 9px 7px 30px; font-size: 12.5px; line-height: 1.4; color: var(--fr-mut); border-bottom: 1px solid var(--fr-line); }
.twod12-type .application.fxl .fr-tab .fxp-nudge b { color: var(--fr-ink); font-weight: 600; }
.twod12-type .application.fxl .fr-tab .fxp-nudge a { color: var(--fr-gold); text-decoration: underline dotted; text-underline-offset: 3px; cursor: pointer; white-space: nowrap; }
.twod12-type .application.fxl .fr-tab .fxp-hint { margin: 0; padding: 14px 9px 12px 30px; font-size: 13.5px; color: var(--fr-mut); }
.twod12-type .application.fxl .fr-tab .fxp-rh { display: flex; justify-content: space-between; gap: 8px; padding: 5px 9px 3px 18px; font-size: 12px; color: var(--fr-mut); }
.twod12-type .application.fxl .fr-tab button.fxp-res { grid-template-columns: minmax(0, 1fr) 218px; padding-top: 4px; padding-bottom: 4px; }
.twod12-type .application.fxl .fr-tab button.fxp-res .src { color: var(--fr-mut); font-size: 12.5px; margin-left: 7px; }
.twod12-type .application.fxl .fr-tab button.fxp-res mark { background: none; color: inherit; font-weight: 700; text-decoration: underline; text-decoration-color: var(--fr-gold); text-underline-offset: 3px; }
.twod12-type .application.fxl .fr-tab .fxp-tick { font-style: normal; color: var(--fr-mut); font-size: 12px; margin-left: 4px; }
.twod12-type .application.fxl .fr-tab button.fxp-res.in { cursor: default; } .twod12-type .application.fxl .fr-tab button.fxp-res.in .w { color: var(--fr-mut); }
.twod12-type .application.fxl .fr-tab .fxp-more { margin: 0; padding: 3px 9px 2px 18px; font-size: 12.5px; color: var(--fr-mut); }
/* a chip's own bar, and the number editor: under the chip's row, a gold rule at the left */
.twod12-type .application.fxl .fr-tab .fxp-slots .fr-pl:empty { display: none; } .twod12-type .application.fxl .fr-tab .fxp-slots .fr-pl:empty + .fr-pc { grid-column: 1 / -1; margin-top: -3px; }
.twod12-type .application.fxl .fr-tab .fxp-bar, .twod12-type .application.fxl .fr-tab .fxp-edit { flex: 1 1 100%; border-left: 3px solid var(--fr-gold); background: var(--fr-field); padding: 6px 9px 7px; }
.twod12-type .application.fxl .fr-tab .fxp-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 7px; } .twod12-type .application.fxl .fr-tab .fxp-bar code { flex-basis: 100%; }
.twod12-type .application.fxl .fr-tab .fxp-lead { font-weight: 600; margin-right: 3px; }
.twod12-type .application.fxl .fr-tab .fxp-erow { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; } .twod12-type .application.fxl .fr-tab .fxp-erow .fxl-x { margin-left: auto; }
.twod12-type .application.fxl .fr-tab .fxp-erow .fr-seg.g { flex: 0 0 auto; width: auto; flex-wrap: nowrap; } .twod12-type .application.fxl .fr-tab .fxp-erow .fr-seg.g button { flex: 0 0 auto; padding: 0 10px; }
.twod12-type .application.fxl .fr-tab .fxp-dash { border-style: dashed; color: var(--fr-mut); }
.twod12-type .application.fxl .fr-tab .fxp-means { margin: 6px 0 2px; font-size: 13px; color: var(--fr-mut); line-height: 1.4; } .twod12-type .application.fxl .fr-tab .fxp-means b { color: var(--fr-ink); }
/* ---- state 6: the code beside the menus ---- */
.twod12-type .application.fxl .fr-tab .fxp-when > header .fxp-mode { margin-left: auto; display: inline-flex; border: 1px solid var(--fr-fline); border-radius: 3px; overflow: hidden; }
.twod12-type .application.fxl .fr-tab .fxp-when > header .fxp-mode + .fxl-x { margin-left: 6px; }
.twod12-type .application.fxl.fxl .fr-tab .fxp-mode button { border: 0; border-radius: 0; background: none; color: var(--fr-mut); font-size: 12.5px; line-height: 20px; height: 20px; min-height: 0; padding: 0 9px; width: auto; cursor: pointer; }
.twod12-type .application.fxl.fxl .fr-tab .fxp-mode button.on.on { background: var(--fr-navy); color: #221d16 !important; font-weight: 600; }
.twod12-type .application.fxl .fr-tab .fxp-tag { color: var(--fr-mut); font-size: 12.5px; margin-left: 4px; white-space: nowrap; } .twod12-type .application.fxl .fr-tab .fxp-tag::before { content: "· "; }
.twod12-type .application.fxl .fr-tab .fxp-code { position: relative; border: 1px solid var(--fr-fline); background: var(--fr-field); padding: 5px 0; font: 12.5px/19px ui-monospace, Menlo, Consolas, monospace; color: var(--fr-ink); cursor: text; }
.twod12-type .application.fxl .fr-tab .fxl-open > .fxp-code { margin-top: 2px; }
.twod12-type .application.fxl .fr-tab .fxp-code .ln { display: grid; grid-template-columns: 30px minmax(0, 1fr); white-space: pre-wrap; overflow-wrap: anywhere; }
.twod12-type .application.fxl .fr-tab .fxp-code .ln > i { font-style: normal; text-align: right; padding-right: 8px; color: var(--fr-mut); opacity: .7; user-select: none; }
.twod12-type .application.fxl .fr-tab .fxp-code .ln.err { box-shadow: inset 3px 0 0 var(--fr-bane); } .twod12-type .application.fxl .fr-tab .fxp-code .ln.err > i { color: var(--fr-bane); opacity: 1; }
.twod12-type .application.fxl .fr-tab .fxp-code .ln.warn { box-shadow: inset 3px 0 0 var(--fr-gold); } .twod12-type .application.fxl .fr-tab .fxp-code .ln.warn > i { color: var(--fr-gold); opacity: 1; }
.twod12-type .application.fxl .fr-tab .fxp-code u { text-decoration: underline wavy var(--fr-bane); text-underline-offset: 3px; } .twod12-type .application.fxl .fr-tab .fxp-code u.warn { text-decoration-color: var(--fr-gold); }
.twod12-type .application.fxl .fr-tab .fxp-caret { display: inline-block; width: 1.5px; height: 15px; margin-left: 1px; vertical-align: -3px; background: var(--fr-ink); }
.twod12-type .application.fxl .fr-tab .fxp-msgs { list-style: none; margin: 6px 0 0; padding: 0; display: grid; gap: 4px; font-size: 13px; line-height: 1.4; }
.twod12-type .application.fxl .fr-tab .fxp-msgs li { display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 8px; padding-left: 8px; border-left: 3px solid var(--fr-bane); }
.twod12-type .application.fxl .fr-tab .fxp-msgs li.warn { border-left-color: var(--fr-gold); }
.twod12-type .application.fxl .fr-tab .fxp-msgs b { font-weight: 600; color: var(--fr-bane); } .twod12-type .application.fxl .fr-tab .fxp-msgs li.warn b { color: var(--fr-gold); }
.twod12-type .application.fxl .fr-tab .fxp-msgs code { font: 12px ui-monospace, Menlo, Consolas, monospace; color: var(--fr-ink); }
.twod12-type .application.fxl .fr-tab .fxp-msgs a { color: var(--fr-gold); text-decoration: underline dotted; text-underline-offset: 3px; cursor: pointer; margin-left: 4px; }
.twod12-type .application.fxl .fr-tab .fxp-cfoot { display: flex; align-items: center; gap: 7px; margin-top: 7px; font-size: 13px; color: var(--fr-mut); }
.twod12-type .application.fxl .fr-tab .fxp-cfoot .st { margin-right: auto; } .twod12-type .application.fxl .fr-tab .fxp-cfoot .st.err { color: var(--fr-bane); }
.twod12-type .application.fxl .fr-tab .fxp-cfoot button[disabled] { opacity: .45; cursor: default; }
.twod12-type .application.fxl .fr-tab .fxp-comp { position: absolute; left: 44px; top: 83px; width: 400px; border: 1px solid var(--fr-gold); background: var(--fr-par2); box-shadow: 0 4px 10px rgba(0,0,0,.45); z-index: 2; font-family: "Source Sans 3", sans-serif; }
.twod12-type .application.fxl.fxl .fr-tab .fxp-comp button { display: grid; grid-template-columns: 158px minmax(0, 1fr); gap: 8px; align-items: baseline; width: 100%; border: 0; border-radius: 0; background: none; text-align: left; padding: 2px 8px; height: auto; min-height: 0; line-height: 1.4; color: var(--fr-mut); font-size: 12.5px; cursor: pointer; }
.twod12-type .application.fxl.fxl .fr-tab .fxp-comp button.hover { background: var(--fr-field); box-shadow: inset 3px 0 0 var(--fr-gold); }
.twod12-type .application.fxl .fr-tab .fxp-comp code { font: 12.5px ui-monospace, Menlo, Consolas, monospace; color: var(--fr-ink); background: none; padding: 0; border: 0; }
.twod12-type .application.fxl .fr-tab .fxp-code:has(.fxp-comp) { padding-bottom: 36px; } .twod12-type .application.fxl .fr-tab .fxp-code:has(.fxp-comp button + button) { padding-bottom: 150px; } .twod12-type .application.fxl .fr-tab .fxp-comp mark { background: none; color: inherit; font-weight: 700; }
.twod12-type .application.fxl .fr-tab .fxp-comp p { margin: 2px 0 0; padding: 4px 8px 5px; border-top: 1px solid var(--fr-line); font-size: 12px; line-height: 1.35; color: var(--fr-mut); }
.fxp-cols figure + figure + .fxp-notes { grid-column: 1 / -1; padding-top: 0; }
</style>
</head>
<body class="mk">
<h1>The Effect editor: the “Only when” picker</h1>
<p class="mk-sub">A mockup on system v${sysJson.version}, in layout D's opened rule. Nothing in the system is changed; the page is static. From <code>fx-redesign/final-spec.md</code>, 2.10. The key names and the sentences are the spec's; the wording of each sentence is stage 4's.</p>
<div class="mk-intro"><p>A rule's conditions are one part of the opened rule, <b>Only when</b>: the sentence they make, then one row per slot of the sentence that holds something (Which Action · Against whom · The damage · While they… · Its origin · What gave it), each row its chips joined by “and”. One button adds. A chip's “×” removes its term; a click on a chip opens what it can change, under its row. The stored names show only as a small grey hint. Whoever prefers the code can write it: “Menus | Code” on the part, and the rule's <code>{ }</code> button, both editable (state 6).</p></div>
${state(1, "At rest: the sentence and its chips", "Fireblood's second rule (a Feature). Four terms, all about the Action, so one row. An empty slot has no row.",
  fig("<b>Fireblood</b> · the rule opened", s1),
  ["“Only when” is a part like the others: set, it shows; “×” on its head clears every condition.", "A trait keeps its trait chip. Anything else is a plain chip in the sentence's own words (“costs 2 AP or more”).", "A <code>not</code> is the red-outlined chip the sheet already uses for “but not”, and it carries its word (“unless…”, “except…”), so it isn't told by color alone.", "The chips stand in the sentence's order (2.3 rule 11); the editor orders them, the user doesn't.", "No “Has all of / one of / But not” rows (2.10)."])}
${state(2, "“+ Add condition”: the list, by slot", "The list opens in the sheet under the button. Its groups are the slots this rule can have, in the sentence's order; each line is one family of facts in plain words. “…” opens that family's own list; “number ›” opens the number editor (state 4); a line with neither is added at one click.",
  fig("<b>The whole list</b> for this rule: an Action was used, on a Feature", s2) + fig("<b>Typing in the search</b>: it also looks inside the lists", s2b))}
${state(3, "A named Action: search first", "Hide (Tier 3): 1 Bane on Seek or Point Out against its origin. “Seek” is set; a click on its chip, then “or…”, opens the Action search for the alternative. The same box opens from “is a named Action…” in the list. Nothing is listed until 2 letters are typed: there will be hundreds of Actions, if not thousands.",
  fig("<b>Opened, nothing typed</b>: a hint, no list", s3),
  ["No list of every Action, no folders to open: the box and one hint.", "Under the box, always: a trait is usually the better condition, with a link that swaps this box for the trait list.", "A name can't be typed in freely. Only a result can be picked, so a rule never holds a name no Action has.", "The index is built once from the world's Items and the compendiums' indexes (names only, nothing is loaded), and one name is one result however many places hold it."])}
${state("3b", "Typed “po”: at most 8 results, then the “or” group", "Each result: the name with the typed letters marked, where it comes from in grey, and its stored name. Basic Actions rank first, then names that start with the letters, then a word that starts with them, then letters inside a word. Only Point Out is a real card here; the other names are made up to show the sources.",
  fig("<b>Typed “po”</b>: Point Out is marked (arrow keys move the mark, Enter picks)", s3po) + `<div class="fxp-stack">${fig("<b>After the pick</b>, the group selected: what a chip or a group can do", s3grp)}${fig("<b>“or…” again, typed “se”</b>: every name here is a real card; Seek is ticked", s3se)}</div>`)}
${state(4, "A number", "A click on a number's chip opens it under its row: the comparison, then the number. Nothing else on the rule moves.",
  fig("<b>Fireblood</b> · “costs 2 AP or more” opened", s4) + fig("<b>The same editor with a formula</b> (a made-up rule, to show the field)", s4b))}
${state(5, "The whole list for a Rolls rule", "Daunted's first rule: 1 Bane on their Rolls while they see its origin. A Rolls rule on an applied Effect has every slot but the damage, so this is the longest the list gets. Same grammar as state 2: a group per slot in the sentence's order, a line per family, the stored name in grey.",
  fig("<b>Daunted</b> · rule 1 · “+ Add condition” open", s5),
  ["Seven groups: Which Action · The roll · The weapon · Against whom · While they… · Its origin · What gave it. The roll and the weapon are their own groups in the list; their chips still land on the “Which Action” row (one slot in 2.10).", "“is a named Action…” says “search ›”: it opens state 3's box, not a list.", "A family already set is grey with “set” (see its origin). It can't be added twice; its chip is where it changes.", "With “made against them” chosen, Against whom becomes “Made by…” (its origin, its aim, a marked or Tagged creature): the same rows on the creature that rolls.", "Its origin and What gave it show only on an applied Effect; a Feature's rule doesn't have them (state 2's footer).", "The list is long, so the search on top matters more here: “bl” leaves three lines (a Bloodied target, are Bloodied, its origin is Bloodied)."])}
${state(6, "Writing the code", "For whoever knows the names: “Menus | Code” on the part's head swaps the chips for a box holding the same <code>when</code> list. The sentence stays above it and follows the text as it is typed. Back on “Menus”, the chips show what the code says: both edit the same stored terms.",
  fig("<b>6a · Fireblood</b> · “Only when” switched to Code", s6a) + fig("<b>6b · With mistakes</b>: two errors stop the save, one warning doesn't", s6b),
  ["The text is checked as it is typed. <b>Save</b> writes it; it is off while an error stands, and the rule keeps what it had (the sentence then says “as stored”). <b>Revert</b> puts the stored text back.", "An error names its line and what is wrong, in words, and offers the fix when there is one close name. Refused: text that doesn't parse, an unknown fact or value, a fact this rule can't read, a broken grammar rule (2.3).", "A warning saves: a name slug no Action answers to yet (the card may be written later). The chip then shows the slug with the same warning.", "“Menus” is off while an error stands, so nothing typed is lost by switching.", "Nothing is colored but the marks: an error is red with the word “Error”, a warning gold with “Warning”, each with a rule at its line."])}
<section class="mk-layout"><div class="mk-shot" data-shot="6c"><h2><span class="mk-letter">6c</span> The whole rule as code, and completion</h2><p class="mk-what">The rule's <code>{ }</code> button was a read-only view; it is now the same kind of box for the whole rule, keys and all. Hide (Tier 3)'s rule, with one key misspelled. On the right, the optional help while typing a fact.</p><div class="fxp-cols">${fig("<b>6c · Hide (Tier 3)</b> · <code>{ }</code> on: the menus give way to the box", s6c)}<div class="fxp-stack">${fig("<b>Completion</b>: typed <code>action:tr</code>, one fact is left", s6d)}${fig("<b>Typed only <code>action:</code></b>: every family this rule can read", s6e)}</div><div class="fxp-notes" style="grid-column:1/-1;padding-top:0"><ul><li>An unknown key is refused, never dropped silently; so is a key of another rule type, a missing head (<code>whoseRolls</code>) and a value outside its list.</li><li>The rule's <code>id</code> isn't in the box: the editor keeps it. Changing <code>ruleType</code> is allowed when the other keys fit the new type.</li><li>The rule's line above keeps reading the stored rule until Save.</li><li>Completion offers only what this rule can read (state 2's list, by stored name), then the values of the family picked. An Action's name completes from the same search as state 3, after 2 letters.</li></ul></div></div></div></section>
</body>
</html>
`;
fs.writeFileSync(path.join(HERE, "index.html"), html);
const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1380, height: 1000 }, deviceScaleFactor: 2 });
await p.goto("file://" + path.join(HERE, "index.html")); await p.waitForTimeout(400);
for (const n of [1, 2, 3, "3b", 4, 5, 6, "6c"]) await p.locator(`[data-shot="${n}"]`).screenshot({ path: path.join(HERE, `state-${n}.png`) });
await b.close();
console.log("ok");
