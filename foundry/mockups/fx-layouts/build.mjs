// Builds index.html and layout-A.png … layout-D.png: the four layouts of the Effect editor (fx-redesign/architecture.md, section 4), each drawn
// on the same three Effects with their real data (packs/_source) and real sentences (fxrules.mjs sentence / hoverCardText / zoneSentence).
// A mockup: nothing in foundry/twod12 is changed. The controls are the sheet's own classes (.fr-seg, .fr-step, .fr-tog, .fr-chip) under the
// system's CSS; what is new is in layouts.css. Run: NODE_PATH=$(npm root -g) node build.mjs (needs Playwright).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), SYS = path.resolve(HERE, "../../twod12") + "/";
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Hooks = { on() {}, once() {} };
const R = await import(SYS + "module/fxrules.mjs");
const sysJson = JSON.parse(fs.readFileSync(SYS + "system.json")), version = sysJson.version;
const links = sysJson.styles.map(f => `<link rel="stylesheet" href="../../twod12/${f}">`).join("\n");
const load = (d, f) => JSON.parse(fs.readFileSync(`${SYS}packs/_source/${d}/${f}.json`));
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ctx = { originName: "its origin", names: {}, host: "effect" };

/* ---------------------------------------------------------------- the sheet's own controls (static copies of fxsheet.mjs's markup) */
const seg = (opts, on, cls = "w") => `<span class="fr-seg ${cls}">${opts.map(o => `<button type="button" class="${o === on ? "on" : ""}" aria-pressed="${o === on}">${o}</button>`).join("")}</span>`;
const step = (v, cls = "") => `<span class="fr-step ${cls}"><button type="button" aria-label="Less">−</button><span class="v">${v}</span><button type="button" aria-label="More">+</button></span>`;
const tog = (label, on) => `<span class="fr-tog${on ? " on" : ""}" role="switch" aria-checked="${!!on}" tabindex="0"><span class="box"></span>${label}</span>`;
const chip = (label, g = "plain") => `<span class="fr-chip ${g}">${esc(label)}<button type="button" aria-label="Remove ${esc(label)}">×</button></span>`;
const addb = (label, open = null) => `<button type="button" class="fr-addd"${open === null ? "" : ` aria-expanded="${open}"`}>${label}</button>`;
const grid = rows => `<div class="fr-pgrid">${rows.filter(Boolean).map(([l, c]) => `<span class="fr-pl">${l}</span><div class="fr-pc">${c}</div>`).join("")}</div>`;
const TRASH = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 4h10M6.5 4V2.5h3V4M4.5 4l.7 9.5h5.6l.7-9.5M7 6.5v5M9 6.5v5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const trash = what => `<button type="button" class="fr-trash fxl-trash" aria-label="Remove ${esc(what)}">${TRASH}</button>`;
const kindTile = r => `<span class="fr-kind k-${R.RULE_KINDS[r.kind].cls}">${R.RULE_KINDS[r.kind].tile}</span>`;

/* ---------------------------------------------------------------- the new pieces */
/** A set part: a ruled block (title, its summary, ×) over its controls. A flag part has no body. */
const part = (title, sum, body = "", more = "") => `<div class="fxl-part"><header><b>${title}</b><span class="fr-psum">${sum}</span><button type="button" class="fxl-x" aria-label="Remove: ${esc(title)}">×</button></header>${body ? `<div class="fxl-pb">${body}${more ? `<div class="fxl-more">${more}</div>` : ""}</div>` : ""}</div>`;
/** The "+ Add" control, closed or opened (an in-sheet list, not a dialog). groups: [[heading, [names]]]. */
const addMenu = (label, groups, open = false) => `<div class="fxl-addrow">${addb(label, open)}${open ? `<div class="fxl-menu" role="menu" aria-label="${esc(label.replace(/^\+\s*/, ""))}">${groups.map(([h, names]) => `${h ? `<div class="fxl-mh">${h}</div>` : ""}${names.map(n => `<button type="button" role="menuitem">${n}</button>`).join("")}`).join("")}</div>` : ""}</div>`;
const jsonBtn = on => `<button type="button" class="fxl-jb${on ? " on" : ""}" aria-pressed="${!!on}" aria-label="Show what is stored (JSON)">{ }</button>`;
const jsonView = obj => { const { id, ...rest } = obj; return `<div class="fxl-json"><header><span>What is stored <em>read-only</em></span><button type="button" class="fr-addd">Copy</button></header><pre>${esc(JSON.stringify(rest, null, 1).replace(/\[\n\s+("[^"]*")\n\s+\]/g, "[$1]").replace(/\{\n\s+("[^"]*": [^\n{}\[\],]+)\n\s+\}/g, "{ $1 }"))}</pre></div>`; };
const badge = (words, level = "warn") => `<div class="fxl-badge ${level}"><span class="fxl-bm" aria-hidden="true">${level === "warn" ? "!" : "–"}</span><span>${words}</span></div>`;
const GATE = ["At Escalation N or more", "While they see its origin", "While they are Bloodied / Strained", "While a creature has / lacks a Condition"];

/* ---------------------------------------------------------------- one rule → what the editor draws (head controls, set parts, what can be added) */
const BB_NAMES = { field: "Field", pressure: "Pressure", support: "Support" };
const T = k => R.traitLabel(k), G = k => `g-${R.traitGroup(k) || "keywords"}`;
function filterBox(f, from) {
  const clauses = [["Has all of", f.all], ["Has one of", f.any], ["But not", f.not]], set = clauses.filter(([, l]) => l?.length), off = clauses.filter(([, l]) => !l?.length);
  return `<div class="fr-filter">${set.map(([n, l]) => `<div class="fr-clause"><span>${n}</span><div>${l.map(k => chip(T(k), G(k))).join("")}${addb("+ trait")}</div></div>`).join("")}<div class="fr-clause fxl-or"><span>Or add</span><div>${off.map(([n]) => addb(`+ ${n}`)).join("")}</div></div></div>`;
}
function model(r0) {
  const r = R.normRule(r0), k = R.RULE_KINDS[r.kind];
  const m = { r, id: r.id, kind: r.kind, title: k.title, label: R.ruleLabel(r, ctx), says: R.sentenceHtml(R.sentence(r, ctx)), sparse: R.sparseRule(r), head: [], parts: [], adds: [], group: "" };
  if (r.kind === "act") {
    const by = r.dir !== "against";
    m.group = by ? "Its own Rolls" : "Rolls against it";
    m.head = [["On Rolls", seg(["made by them", "made against them"], by ? "made by them" : "made against them")], ["With", filterBox(r.filter)]];
    if (r.from?.length) m.parts.push(part("Saves against", r.from.map(t => `[${T(t)}]`).join(", ") + " Actions", `<div class="fxl-chips">${r.from.map(t => chip(T(t), G(t))).join("")}${addb("+ trait")}</div>`));
    if (r.bb.on) {
      const rows = [["Boons", step(r.bb.boons, "boon")], ["Banes", step(r.bb.banes, "bane")]], more = [];
      if (r.bb.favored || r.bb.doomed) rows.push(["Always", tog("Favored", r.bb.favored) + tog("Doomed", r.bb.doomed)]); else more.push("+ Favored / Doomed");
      if (r.bb.name) rows.push(["Named", seg(["Field", "Pressure", "Support"], BB_NAMES[r.bb.name], "g")]); else more.push("+ Named");
      m.parts.push(part("Boons and Banes", R.partSummary(r, "bb"), grid(rows), more.map(x => addb(x)).join("")));
    }
    m.adds = [["", ["Against whom", "How often", ...(r.filter.all?.includes("__save") && !r.from?.length ? ["Saves against"] : []), ...(by ? ["Empowered"] : []), "Extra damage", ...(by ? ["Ignores"] : []), "Shows a note"]], ["Only when…", GATE]];
  } else if (r.kind === "limit") {
    m.group = "What it can't do";
    const b = r.blockActions, basic = k2 => (globalThis.TWOD12?.basicActions?.[k2]?.label) ?? k2.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase());
    if (b.on) m.parts.push(part("Blocks Actions", `${[...b.traits.map(t => `[${T(t)}]`), ...b.basic.map(basic)].join(", ")} · ${b.exceptBasic.length} exceptions`, grid([
      ["Traits", `${b.traits.map(t => chip(T(t), G(t))).join("")}${addb("+ trait")}`], ["Basic Actions", `${b.basic.map(x => chip(basic(x))).join("")}${addb("+ Basic Action")}`], ["Except", `${b.exceptBasic.map(x => chip(basic(x))).join("")}${addb("+ exception")}`]]), addb("+ Frequencies")));
    m.adds = [["", ["No Reactions", "Can't willingly move", "All terrain is Difficult Terrain", "Ignores Difficult Terrain", "Its movement triggers no enemy Reactions", "Its Actions trigger no enemy Reactions", "Pass through creatures without Collision", "Creatures aren't Difficult Terrain", "Moving closer / away", "Can't use consumables", "Chosen when applied"]], ["Only when…", GATE]];
  } else if (r.kind === "core") {
    m.group = "Engine";
    m.head = [["Behavior", `<select class="fr-sel" aria-label="Behavior"><option>${esc(R.CORE_BEHAVIORS[r.behavior].label)}</option></select>`]];
    m.adds = [["Only when…", GATE]];
  } else if (r.kind === "grant") {
    m.group = "What it gives";
    m.head = [["Action", `<div class="fr-dropped is-a fxl-dropped"><b>${esc(r.itemName)}</b> <span class="fr-m">from the Actions compendium</span></div>`], ["When", seg(["While this effect lasts", "Start of each of its turns", "Start of each encounter", "When its mark goes Down"], "While this effect lasts", "g")], ["Gives", seg(["The Action", "Uses of it", "Offers it"], { has: "The Action", uses: "Uses of it", offers: "Offers it" }[r.amode])]];
    m.adds = [["", ["Posts a message"]], ["Only when…", GATE]];
  }
  return m;
}
/** The opened body of one rule: head controls, set parts, "+ Add" (opened or not), and its JSON when asked. */
const ruleBody = (m, { menu = false, json = false } = {}) => `${json ? jsonView(m.sparse) : ""}${m.head.length ? grid(m.head) : ""}${m.parts.join("")}${addMenu("+ Add", m.adds, menu)}`;

/* ---------------------------------------------------------------- the Effect's other blocks */
const ENDS_ALL = ["After a time", "A Save / Shake Off", "Origin goes Down or dies", "They use an Action", "They leave their square", "Origin stops threatening", "They gain a higher Guard", "Someone uses an Action"];
function endsModel(it, zone) {
  const e = R.normEnds(it.system.ends), sum = R.endsSummaries(e, ctx), parts = [], lines = [];
  const sent = (zone ? R.zoneEndsSentence(e, ctx) : R.endsSentence(e, ctx)).replace(/\.$/, "");
  const bits = /until removed/.test(sent) ? [] : sent.replace(/^Lasts\s+/, "").split(/,? or (?=until)/);
  const push = (title, s, body, words) => { parts.push(part(title, s, body)); lines.push({ title, words, body, sum: s }); };
  if (e.time.on) push("After a time", sum.time, grid([["Lasts", seg(["EoT", "Rounds", "Fading", "EoE"], { eot: "EoT", rounds: "Rounds", fading: "Fading", encounter: "EoE" }[e.time.mode])], e.time.mode === "rounds" ? ["Rounds", `${step(e.time.rounds)} <span class="fr-m">counted at the end of its origin's turn</span>`] : null]), bits.shift());
  if (e.action.on) push("They use an Action", sum.action, grid([["With", filterBox(e.action.filter)]]), bits.shift());
  if (e.recast?.on) push("When its origin places it again", "", "", bits.shift());
  const names = [...ENDS_ALL.filter(n => !lines.some(l => l.title === n) && !(zone && /Save|They |Origin stops/.test(n))), ...(zone ? [] : ["When they leave their square"].filter(() => false))];
  const adds = [["", names], ["Not an end", ["Doesn't end at the end of the encounter"]]];
  return { parts, lines, adds, sentence: sent + ".", sparse: R.sparseEnds(e) };
}
function setupFacts(it) {
  const s = it.system, f = [];
  f.push(s.where === "map" ? "On the map (a Zone)" : "On a creature");
  if (s.isCondition) f.push("a Condition");
  if (s.valued) f.push("has a value");
  if (s.selfApplied) f.push("placed on the creature that used the Action");
  const adds = [...(s.isCondition ? [] : ["A Condition"]), ...(s.valued ? [] : ["Has a value"]), ...(s.selfApplied || s.where === "map" ? [] : ["Placed on the creature that used the Action"]), "Origin: whoever applies it"];
  return { f, adds };
}
const AUTO = { gold: "Gold", silver: "Silver", bronze: "Bronze" };
function zoneModel(it) {
  const z = R.normZone(it.system.zone), zc = { ...ctx, action: { name: it.name } }, sents = R.insideSentences(z.inside, zc).map(R.sentenceHtml), i = z.inside, rows = [];
  const who = (x, only) => [["Who", seg(["Allies", "Enemies", "Everyone"], R.WHO[x.who])], ["", tog("And its origin", x.self)], only];
  const onlyChip = `<span class="fr-chip plain fxl-term">Only from the 3 AP Version<button type="button" aria-label="Remove: Only from the 3 AP Version">×</button></span>`;
  if (i.ht.on) rows.push({ title: "Hazard [HT]", sum: R.insideSummary(i, "ht", zc), says: sents[rows.length], body: grid([...who(i.ht, null), ["Triggers", tog("Entering", i.ht.entering) + tog("Turn", i.ht.turn) + tog("Movement", i.ht.movement)],
    ...i.ht.list.map((d, n) => [n ? "" : "Damage", `<input type="text" class="fr-in dice" value="${esc(d.dice)}" aria-label="Damage"> ${seg(["[V]", "[R]"], d.pool === "M" ? "[R]" : "[V]", "")} <select class="fr-sel" aria-label="Subtype"><option>Fire</option></select>`])]), more: ["+ Another damage", "+ Gives an Effect", "+ Only from one Version"] });
  if (i.diff.on) rows.push({ title: "Difficult Terrain", sum: R.insideSummary(i, "diff", zc), says: sents[rows.length], body: grid([...who(i.diff, ["Only", onlyChip])]), more: [] });
  const area = `from its Action (1 / 2 Burst)`;
  const areaBody = grid([["Shape and size", seg(["From the Action", "Set here"], "From the Action")], ["Action", `<div class="fr-dropped is-a fxl-dropped"><b>${esc(it.name)}</b> <span class="fr-m">Area: 1 / 2 Burst. Its Place Area button keeps the area on the map.</span></div>`]]);
  const shown = { title: "Shown on the map", sum: "outline and squares", body: grid([["Outline", `<span class="fxl-sw" style="--c:${z.outline}"></span> ${esc(z.outline)}`], ["Squares", `<span class="fxl-sw" style="--c:${z.fill}"></span> ${esc(z.fill)}`]]) };
  return { rows, area, areaBody, shown, adds: [["", ["Carries an Effect", "Heals", "Guard"]]], sparse: { src: z.src, inside: { ht: { who: i.ht.who, self: i.ht.self, entering: true, turn: true, list: i.ht.list }, diff: { who: i.diff.who, self: i.diff.self, when: i.diff.when } } } };
}
const rowPart = (x, open = true) => part(x.title, x.sum, open ? x.body : "", open ? (x.more ?? []).map(n => addb(n)).join("") : "");

/* ---------------------------------------------------------------- the three Effects */
const um = load("effects", "unbound-mind.effect"), bg = load("effects", "burning-ground.effect");
const pr = load("conditions", fs.readdirSync(SYS + "packs/_source/conditions").find(f => /^prone\./.test(f)).replace(/\.json$/, ""));
// The badge example: Unbound Mind has no hand-written hover today; its card text (the description) stands in for one, so the badge has real words to differ from.
const OWN_UM = "Your next Save against a [Magical] Action is Favored. It ends when you make a Save, or at the end of your turn.";
const FX = [
  { key: "um", it: um, note: "one <code>act</code> rule with a Save filter, Favored; two ends", own: OWN_UM },
  { key: "bg", it: bg, note: "a Zone: Hazard, Difficult Terrain only from 3 AP; 2 rounds, or placed again" },
  { key: "pr", it: pr, note: "7 rules; no ends" }
].map(x => {
  const s = x.it.system, zone = s.where === "map";
  const built = zone ? s.autoHover : R.hoverCardText(s.rules, s.ends, ctx);   // the Zone's stored text holds its Action's real sizes ("1 / 2 Burst")
  return { ...x, name: x.it.name, zone, built, rules: (s.rules ?? []).map(model), ends: endsModel(x.it, zone), setup: setupFacts(x.it), z: zone ? zoneModel(x.it) : null, auto: AUTO[s.automation] ?? "not set", autoNote: s.automationNote ?? "" };
});

/* ---------------------------------------------------------------- shared blocks */
const hl = t => esc(t).replace(/\{origin\}/g, "its origin");
function tip(fx, { compact = false } = {}) {
  if (fx.own) return `<div class="fr-tip"><b>${esc(fx.name)}</b> ${hl(fx.own)}</div>${badge(`<b>Your own text.</b> The rules say: ${hl(fx.built)} <a role="button" tabindex="0">Use the rules' text</a>`)}`;
  return `<div class="fr-tip"><b>${esc(fx.name)}</b> ${hl(fx.built)}</div><p class="fr-own">This is what players see on hover. <a role="button" tabindex="0">Write it yourself</a></p>`;
}
const whereSec = fx => `<section class="fr-sec"><h3>Where it is</h3>${seg(["On a creature", "On the map (a Zone)"], fx.zone ? "On the map (a Zone)" : "On a creature")}</section>`;
const folds = fx => `<details class="fr-adv"><summary>Stacking &amp; Exclusivity <span class="fr-psum">Default</span></summary></details><details class="fr-auto"><summary><span class="fr-dia ${fx.autoNote ? "half" : "full"}" aria-hidden="true"></span>${fx.autoNote ? "Partly automated" : "Automated"}</summary></details><details class="fr-adv"><summary>Advanced</summary></details>`;
const endsSec = (fx, menu = false) => `<section class="fr-sec"><h3>Ends <small>at the first of these</small></h3><div class="fxl-parts">${fx.ends.parts.join("") || `<p class="fxl-none">Until removed.</p>`}${addMenu("+ Add an ending", fx.ends.adds, menu)}</div></section>`;
const zoneSecs = (fx, { menu = false } = {}) => `<section class="fr-sec"><h3>The area</h3>${fx.z.areaBody}</section>
  <section class="fr-sec"><h3>What it does inside</h3><div class="fxl-parts">${fx.z.rows.map(x => rowPart(x)).join("")}${addMenu("+ Add", fx.z.adds, menu)}</div></section>
  <section class="fr-sec"><h3>On the map</h3><div class="fxl-parts">${rowPart(fx.z.shown)}</div></section>`;
const frame = (inner, cls = "") => `<div class="application sheet twod12 item twod12-styled themed theme-dark fxl ${cls}"><section class="window-content"><div class="twod12 sheet item sk"><section class="tab active" data-tab="details"><div class="fr-tab" data-host="effect">${inner}</div></section></div></section></div>`;
/** Which rule each layout shows opened, and where the JSON view and the opened "+ Add" menu sit. */
const SHOW = { um: { sel: 0, json: true }, pr: { sel: 0, menu: true }, bg: { sel: 1 } };

/* ---------------------------------------------------------------- A. master-detail, tidied */
const mdList = (fx, sel) => `<div class="fr-lst">${fx.rules.map((m, i) => `<div class="fr-it${i === sel ? " on" : ""}" role="button" tabindex="0">${kindTile(m.r)}<span class="fr-itxt">${esc(m.label)}</span>${trash("this rule")}</div>`).join("")}<div class="fr-adds">${addb("+ Add rule")}</div></div>`;
const mdPane = (fx, o) => { const m = fx.rules[o.sel]; return `<div class="fr-pane"><h4>${esc(m.title)}${jsonBtn(o.json)}</h4><div class="fr-says">${m.says}</div>${ruleBody(m, o)}</div>`; };
const whatMd = (fx, o) => `<section class="fr-sec"><h3>What it does <small>${fx.rules.length} rule${fx.rules.length === 1 ? "" : "s"}</small></h3><div class="fr-md">${mdList(fx, o.sel)}${mdPane(fx, o)}</div></section>`;
function layoutA(fx) {
  const o = SHOW[fx.key];
  return [frame(`${tip(fx)}${whereSec(fx)}${fx.zone ? zoneSecs(fx) : whatMd(fx, o)}${endsSec(fx)}${folds(fx)}`, "fxl-A")];
}

/* ---------------------------------------------------------------- B. sub-tabs */
const TABS = ["What it does", "How long", "Setup"];
const tabs = on => `<nav class="fxl-tabs" role="tablist">${TABS.map(t => `<button type="button" role="tab" aria-selected="${t === on}" class="${t === on ? "on" : ""}">${t}</button>`).join("")}</nav>`;
function layoutB(fx) {
  const o = SHOW[fx.key];
  const what = fx.zone ? `<div class="fxl-parts fxl-first">${fx.z.rows.map(x => rowPart(x)).join("")}${addMenu("+ Add", fx.z.adds)}</div>` : `<div class="fr-md fxl-first">${mdList(fx, o.sel)}${mdPane(fx, o)}</div>`;
  const how = `<div class="fxl-parts fxl-first">${fx.ends.parts.join("") || `<p class="fxl-none">Until removed.</p>`}${addMenu("+ Add an ending", fx.ends.adds)}</div><div class="fxl-kv"><span>If it's applied twice</span><span>The default: the higher and the longer are kept ${addb("Change")}</span></div>`;
  const setup = `${grid([["Where it is", seg(["On a creature", "On the map (a Zone)"], fx.zone ? "On the map (a Zone)" : "On a creature")], ...(fx.zone ? [["Area", seg(["From the Action", "Set here"], "From the Action")], ["", `<div class="fr-dropped is-a fxl-dropped"><b>${esc(fx.name)}</b> <span class="fr-m">Area: 1 / 2 Burst</span></div>`], ["On the map", `outline and squares <span class="fxl-sw" style="--c:#e8582a"></span>`]] : [fx.it.system.isCondition ? ["Kind", "A Condition " + `<button type="button" class="fxl-x" aria-label="Remove: a Condition">×</button>`] : null, fx.it.system.selfApplied ? ["Placed on", seg(["the target", "the creature that used the Action"], "the creature that used the Action")] : null]), ["Automation", `<span class="fr-dia ${fx.autoNote ? "half" : "full"}" aria-hidden="true"></span> ${fx.autoNote ? `${fx.auto} · Players do: <span class="fr-m">${esc(fx.autoNote.slice(0, 74))}…</span>` : "Automated"}`]])}${addMenu("+ Add", [["", fx.setup.adds]])}`;
  return [
    frame(`${tip(fx)}${tabs("What it does")}${what}`, "fxl-B"),
    frame(`${tabs("How long")}${how}`, "fxl-B fxl-cut"),
    frame(`${tabs("Setup")}${setup}`, "fxl-B fxl-cut")
  ];
}

/* ---------------------------------------------------------------- C. all rules open, stacked */
const card = (m, o = {}) => `<article class="fxl-card"><header>${kindTile(m.r)}<b>${esc(m.title)}</b>${jsonBtn(o.json)}${trash("this rule")}</header><div class="fr-says">${m.says}</div>${ruleBody(m, o)}</article>`;
function layoutC(fx) {
  const o = SHOW[fx.key];
  const what = fx.zone ? zoneSecs(fx) : `<section class="fr-sec"><h3>What it does <small>${fx.rules.length} rule${fx.rules.length === 1 ? "" : "s"}</small></h3>${fx.rules.map((m, i) => card(m, i === o.sel ? o : {})).join("")}<div class="fxl-addrow fxl-addrule">${addb("+ Add a rule")}</div></section>`;
  return [frame(`${tip(fx)}${whereSec(fx)}${what}${endsSec(fx)}${folds(fx)}`, "fxl-C")];
}

/* ---------------------------------------------------------------- D. one reading list, one rule opened in place */
const line = (says, { tile = "", open = false, lead = "", issue = "" } = {}) => `<div class="fxl-line${open ? " open" : ""}" role="button" tabindex="0" aria-expanded="${open}">${tile}<span class="fxl-says">${lead ? `<span class="fxl-lead">${lead}</span> ` : ""}${says}</span><span class="fxl-car" aria-hidden="true">${open ? "▾" : "▸"}</span></div>${issue}`;
const opened = (title, body, { json = false, what = "this rule", tools = true } = {}) => `<div class="fxl-open"><header><b>${esc(title)}</b>${tools ? jsonBtn(json) + trash(what) : ""}</header>${body}</div>`;
const GROUPS = ["Its own Rolls", "Rolls against it", "Its numbers", "At a moment", "What it can't do", "What it gives", "Engine"];
function layoutD(fx) {
  const o = SHOW[fx.key];
  const setup = `<div class="fxl-setup"><span class="fxl-lead">Setup</span> ${fx.setup.f.map(x => `<a role="button" tabindex="0">${x}</a>`).join(" · ")}${fx.zone ? ` · <a role="button" tabindex="0">area: ${fx.z.area}</a> · <a role="button" tabindex="0">shown on the map <span class="fxl-sw" style="--c:#e8582a"></span></a>` : ""} <button type="button" class="fr-addd" aria-label="Add to the setup">+</button></div>`;
  let list = "";
  if (fx.zone) {
    list = fx.z.rows.map((x, i) => line(x.says, { open: i === o.sel }) + (i === o.sel ? opened(x.title, x.body + ((x.more ?? []).length ? `<div class="fxl-more">${x.more.map(n => addb(n)).join("")}</div>` : ""), { what: "this row" }) : "")).join("") + `<div class="fxl-addrow fxl-addrule">${addb("+ Add: Carries an Effect · Heals · Guard")}</div>`;
  } else {
    const grouped = fx.rules.length > 3, draw = (m) => { const i = fx.rules.indexOf(m), on = i === o.sel; return line(m.says, { tile: kindTile(m.r), open: on }) + (on ? opened(m.title, ruleBody(m, o), { json: o.json }) : ""); };
    list = grouped ? GROUPS.filter(g => fx.rules.some(m => m.group === g)).map(g => `<div class="fxl-group">${g}</div>${fx.rules.filter(m => m.group === g).map(draw).join("")}`).join("") : fx.rules.map(draw).join("");
    list += `<div class="fxl-addrow fxl-addrule">${addb("+ Add a rule")} <span class="fr-m">or drop an Effect or an Action here</span></div>`;
  }
  const ends = fx.ends.lines.map(l => line(esc(l.words).replace(/^./, c => c.toLowerCase()), { lead: "Ends" })).join("") || line(`until removed`, { lead: "Ends" }).replace('role="button" tabindex="0" aria-expanded="false"', "").replace(/<span class="fxl-car".*?<\/span>/, "");
  const last = `<div class="fxl-addrow fxl-addrule">${addb("+ Add an ending")}${addb("+ If applied twice")}</div>`;
  const tools = `<details class="fr-adv fxl-tools"><summary>Tools <span class="fr-psum"><span class="fr-dia ${fx.autoNote ? "half" : "full"}" aria-hidden="true"></span> ${fx.autoNote ? `${fx.auto}, partly automated` : "Automated"} · the Effect's JSON</span></summary></details>`;
  return [frame(`${tip(fx)}${setup}<section class="fr-sec fxl-list"><h3>What it does${fx.zone ? " inside" : ""}</h3>${list}</section><section class="fr-sec fxl-list fxl-ends"><h3>How long</h3>${ends}${last}</section>${tools}`, "fxl-D")];
}
/* D's extra states: what the lines look like when set or opened (not in these three Effects' data) */
const dStates = () => {
  const u = FX[0];
  const endOpen = frame(`<section class="fr-sec fxl-list fxl-ends"><h3>How long</h3>${line("until the end of their turn", { lead: "Ends" })}${line("until they use a [Save] Action", { lead: "Ends", open: true })}${opened("They use an Action", grid([["With", filterBox({ all: ["__save"] })]]), { what: "this ending" })}${addMenu("+ Add an ending", u.ends.adds, true)}</section>`, "fxl-D fxl-cut");
  const stack = frame(`<section class="fr-sec fxl-list fxl-ends"><h3>How long</h3>${line("until removed", { lead: "Ends" })}${line("one per damage subtype", { lead: "If applied twice", open: true })}${opened("If it's applied twice", grid([["Stacking", `<select class="fr-sel" aria-label="Stacking"><option>${esc(R.STACKING_MODES.perSubtype)}</option></select>`]]) + `<div class="fxl-more">${addb("+ Exclusive group")}${addb("+ Sustain")}</div>`, { what: "this setting" })}</section>`, "fxl-D fxl-cut");
  const dead = frame(`<section class="fr-sec fxl-list"><h3>What it does</h3>${line(`Their Rolls with Actions that are <span class="fr-chip g-requires">Melee</span>: <span class="fr-bn">1 Field Bane</span>.`, { tile: kindTile({ kind: "act" }), issue: badge("Kept, not read: <code>maxDelta</code>. Nothing in the system reads this option. <a role=\"button\" tabindex=\"0\">Remove it</a>") })}${line("Does nothing yet.", { tile: kindTile({ kind: "moment" }), issue: badge("Does nothing yet: add a part.", "off") })}</section>`, "fxl-D fxl-cut");
  return [["An ending opened in place, and the “+ Add an ending” list", endOpen], ["“If applied twice” when it is set (the Lingering shape); shown only when it isn't the default", stack], ["Badges on a rule's line (made-up rules, to show the two levels)", dead]];
};

/* ---------------------------------------------------------------- the page */
const LAYOUTS = [
  { id: "A", name: "Master-detail, tidied", fn: layoutA, what: "Today's sheet: the rule list on the left, the selected rule's pane on the right, Ends in their own section under it. The pane and Ends show only the parts that are set, then “+ Add”.",
    pro: ["One rule at a time, in a layout that never moves.", "The smallest change from today: the same sections in the same order."],
    con: ["The sheet is narrow: the list takes 190 px, so the pane's controls get 350 px and the trait filter wraps.", "The list shows the short label, so two of Prone's rules both read “1 Field Bane”; the sentence is seen one rule at a time.", "A click per rule (Prone: 7) to see what each one holds.", "Ends sit in another section, away from the rules they end."],
    saw: ["A Zone has no rule list, so on Burning Ground A is not master-detail at all: it is the stacked sections of C."] },
  { id: "B", name: "Sub-tabs: What it does / How long / Setup", fn: layoutB, what: "The hover text stays on top; under it three tabs. Each tab is short. All three tabs are drawn for each Effect (the second and third as cut-outs), since only one shows at a time.",
    pro: ["Each tab is short; nothing scrolls on these three Effects.", "Setup has a home that isn't a fold at the bottom."],
    con: ["Splits the rules from their Ends: the exact join needed to troubleshoot (“Favored on the next Save” is the rule plus the end “they use a [Save] Action”).", "Three places to look for “what is on”; the hover text is the only place that says all of it.", "Inside “What it does” it is still master-detail, with A's narrow pane and short labels."],
    saw: ["“How long” and “Setup” are nearly empty on most Effects (Prone: “Until removed” and one fact): two tabs for five lines.", "A Zone's area and its map colors land in Setup, away from the rows that use them."] },
  { id: "C", name: "All rules open, stacked", fn: layoutC, what: "Every rule is an open card (pf2e's Rules tab): its kind, its sentence, its head controls and its set parts. Ends under them, as in A.",
    pro: ["Everything at once: no click to see what a rule holds.", "The full sheet width for every control; nothing wraps."],
    con: ["Prone open is long again (7 cards, about 3 sheets tall): it is today's scroll, smaller.", "Seven “+ Add” buttons and seven sets of head controls on screen for one Condition; the three Field rules look alike until read."],
    saw: ["Fine at one rule (Unbound Mind reads well), so C is what D looks like when an Effect has a single rule and it is open.", "The two “Offers” cards are mostly their When / Gives controls: head controls that are almost never changed take the most room."] },
  { id: "D", name: "One reading list, one rule opened in place (recommended)", fn: layoutD, what: "One column: the hover text, the Setup line, the rules as full sentences (grouped when there are more than three), then the endings and “If applied twice” as lines of the same list. A click opens one line in place: its set parts, “+ Add” with “Only when…” last, the JSON button on its head. Tools is a fold at the bottom.",
    pro: ["The list is the summary: everything that is on is read without a click (Prone: 7 lines, 5 groups).", "Opening a rule shows only its set parts, at the full width.", "The endings sit right under the rules, in the same words as the hover text."],
    con: ["Needs care on re-render: every save redraws the sheet, so the opened line and the scroll must be kept.", "The list repeats the hover text almost word for word on a short Effect (Unbound Mind says the same sentence twice)."],
    saw: ["Prone's two “Offers … in the Situational tab while this effect lasts (an Action the creature has)” lines are the longest in the list and differ by one word: the grant sentence wants a short form for the list.", "The group headings help at 7 rules; at 4 they would be a heading per line. The threshold could be “more than three rules and at least one group with two”.", "“Favored” with Boons 0 and Banes 0 steppers reads oddly; the steppers could be drawn only when set, like Named.", "Setup as one line holds a Zone's area well, but the area's own controls (shape, size, preview) need the line to open in place like a rule."] }
];
const li = a => a.map(x => `<li>${x}</li>`).join("");
const sections = LAYOUTS.map(L => `
<section class="mk-layout" id="layout-${L.id}">
  <div class="mk-shot" data-shot="${L.id}">
    <h2><span class="mk-letter">${L.id}</span> ${L.name}</h2>
    <p class="mk-what">${L.what}</p>
    <div class="mk-cols">${FX.map(fx => `<figure><figcaption><b>${esc(fx.name)}</b> <span>${fx.note}</span></figcaption>${L.fn(fx).join("")}</figure>`).join("")}</div>
    ${L.id === "D" ? `<h3 class="mk-h3">D's other states</h3><div class="mk-cols">${dStates().map(([cap, h]) => `<figure><figcaption><span>${cap}</span></figcaption>${h}</figure>`).join("")}</div>` : ""}
  </div>
  <div class="mk-fa"><div><h3>For</h3><ul>${li(L.pro)}</ul></div><div><h3>Against</h3><ul>${li(L.con)}</ul></div><div><h3>Seen while drawing</h3><ul>${li(L.saw)}</ul></div></div>
</section>`).join("");

const html = `<!doctype html>
<html lang="en" class="twod12-type">
<head>
<meta charset="utf-8">
<title>Effect editor: the four layouts (mockup)</title>
${links}
<link rel="stylesheet" href="layouts.css">
</head>
<body class="mk">
<h1>The Effect editor: four layouts</h1>
<p class="mk-sub">A mockup on system v${version}. Nothing in the system is changed; the page is static (the buttons don't work). From <code>fx-redesign/architecture.md</code>, section 4.</p>
<div class="mk-intro">
  <p>Each layout is drawn on the same three Effects, with their data from the compendiums and the sentences the system builds today: <b>Unbound Mind</b> (one rule, two ends), <b>Burning Ground</b> (a Zone) and <b>Prone</b> (seven rules, no ends). The sheet is drawn 600 px wide.</p>
  <p>In all four, <b>only what is set is shown</b> (that part is decided by the research); what differs is where the rules, the endings and the Effect's own fields sit. Each layout shows the same three extras so they can be compared:</p>
  <ul>
    <li><b>The “+ Add” list, opened</b>: on Prone's first rule. It is a list in the sheet, with “Only when…” as its last group.</li>
    <li><b>A badge</b>: on Unbound Mind's hover text, as if it were hand-written. It has no own text today; its card's text stands in, to show the badge with real words. D's other states show two more.</li>
    <li><b>The stored JSON, read-only</b>: on Unbound Mind's rule (the “{ }” button, pressed).</li>
  </ul>
  <p class="mk-nav">${LAYOUTS.map(L => `<a href="#layout-${L.id}">${L.id}. ${L.name}</a>`).join("")}</p>
</div>
${sections}
<section class="mk-end">
  <h2>Not drawn</h2>
  <ul>
    <li>The “now” strip of an applied Effect (on / off and why, “View as: 2 AP · 3 AP” for Burning Ground): it is the same in every layout.</li>
    <li>The Zone's area preview and the color pickers: drawn as a line of text and a swatch.</li>
    <li>A granted Effect's own sentences, indented under its line: none of these three Effects grants an Effect (Prone's two grants are Actions).</li>
    <li>The light theme, and the other hosts (a Feature's Passive Rules, the Action sheet).</li>
  </ul>
</section>
</body></html>`;
fs.writeFileSync(path.join(HERE, "index.html"), html);

/* ---------------------------------------------------------------- the screenshots, and a check for overflow */
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1960, height: 1100 }, deviceScaleFactor: 2 });
await page.goto("file://" + path.join(HERE, "index.html"));
await page.evaluate(() => document.fonts.ready);
const bad = await page.evaluate(() => {
  const out = [];
  document.querySelectorAll(".fxl").forEach((f, n) => {
    const fr = f.getBoundingClientRect();
    f.querySelectorAll("*").forEach(e => {
      const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
      if (r.right > fr.right + 0.5 || r.left < fr.left - 0.5) out.push(`frame ${n} (${f.className.match(/fxl-[A-D]/)}): out of the frame: ${e.tagName}.${e.className} "${e.textContent.slice(0, 40)}"`);
      else if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible" && !e.matches("pre")) out.push(`frame ${n}: clipped: ${e.tagName}.${e.className} "${e.textContent.slice(0, 40)}"`);
    });
  });
  return out;
});
console.log(bad.length ? "OVERFLOW:\n" + [...new Set(bad)].slice(0, 40).join("\n") : "overflow check: none");
for (const L of LAYOUTS) {
  const el = page.locator(`[data-shot="${L.id}"]`);
  await el.screenshot({ path: path.join(HERE, `layout-${L.id}.png`) });
  const box = await el.boundingBox(); console.log(`layout-${L.id}.png ${Math.round(box.width)}×${Math.round(box.height)} css px`);
}
await browser.close();
