// The settings window redesign: a mockup. The names, hints, choices and defaults are the system's own (v0.0.799:
// module/settingsui.mjs SETTINGS_GROUPS and each key's game.settings.register). Nothing here is the system's code.
const B = "bool", N = "num", S = "sel", C = "color", T = "text", M = "menu";
const TAGS = "Aberration, Beast, Celestial, Construct, Dragon, Elemental, Fey, Fiend, Giant, Goblin, Holy, Humanoid, Ogre, Ooze, Plant, Profane, Undead, Unholy";
const COLOR_HINT = "This group's color on the Combat Strip and in the combat tracker. A token's group is its Disposition.";
const GROUPS = [
  { id: "rules", who: "table", label: "Rules", desc: "How much the system enforces, and the optional rules.", rows: [
    ["autoApplyDamage", B, "Apply damage automatically", "On: rolled damage goes onto the targets at once (a Vigor or Resolve choice still waits for its pick). Off: each target waits for a click on Apply.", false],
    ["enforceHands", B, "Require a free hand", "On: an Action that needs a free hand (Handle, Reload) can't be used with both hands full, and Release is offered. Off: only a warning.", true],
    ["momentum", N, "Party Momentum (0 to 4)", "PCs start each encounter at Escalation 1 + Momentum. Victories, Downs, Sleeps, Retreats and Rests move it by themselves; change it here to set it by hand.", 0, { min: 0, max: 4, step: 1, state: true }],
    ["restSwapAttributes", B, "Optional rule: swaps on a Rest", "On: on a Rest, a character may also change its class's Attribute choices and which Health value is Vigor (Chapter 5).", false]] },
  { id: "turns", who: "table", label: "Initiative and Reactions", desc: "How a fight starts and how long a Reaction waits.", rows: [
    ["initPlayersOpen", B, "Open the Initiative window for players", "On: when the GM starts Initiative, each player's Initiative window opens. Off: players roll from their portraits.", true],
    ["initNpcsForPlayers", S, "NPCs in the players' Initiative window", "When players see the NPCs there. Hidden tokens never show.", "visible", { choices: { visible: "Show visible NPCs", afterStart: "Hide NPCs until combat starts" } }],
    ["reactionTimerOn", B, "Skip unanswered Reactions", "On: a Reaction nobody answers within the time below is skipped. Off: it waits for an answer, or for the GM.", false],
    ["reactionTimer", N, "Time to answer a Reaction (minutes)", "Used while Skip unanswered Reactions is on. Anyone can pause the clock on the Reaction's card.", 1, { min: 1, max: 60, step: 1 }],
    ["rxNobodyLine", B, "Say when nobody could react", "A \"No Reactions\" line in the chat when a creature had a Reaction but couldn't use it (no AP, or the Reaction already spent).", true],
    ["rxNobodySeconds", N, "\"No Reactions\" line: seconds shown", "How long the line stays before it goes. 0 keeps it in the chat.", 5, { min: 0, step: 1 }]] },
  { id: "map", who: "table", label: "Movement, walls and light", desc: "How the map is read for movement, Cover and light.", rows: [
    ["moveOutsideCombat", B, "Show movement reach outside combat", "On: the movement buttons show the squares a token can reach outside combat too (nothing is tracked or paid).", false],
    ["ownMoveCorners", B, "No cutting wall corners", "On: a creature's own movement can't pass diagonally across a wall's corner. Forced Movement never can, whatever this says.", true],
    ["wallTolerance", N, "Wall tolerance for Cover (%)", "How far inside a square its corners are taken when Cover and Line of Effect are checked (4 to 20 % of a square). Raise it if a wall drawn slightly inside a square blocks a line it shouldn't.", 15, { min: 4, max: 20, step: 1 }],
    ["regionSnapCorners", B, "Snap drawn Regions to the grid", "On: a Region you draw takes whole squares: a circle becomes a 2d12 Emanation or Burst, a rectangle or polygon snaps its corners to the grid.", true],
    ["lightDimBelow", N, "Scene light: Dim below", "A scene's light is 1 − its Darkness. Under this level, its light counts as Dim (0.7: a Darkness of 0.3 or more).", 0.7, { min: 0, max: 1, step: 0.05 }],
    ["lightDarkBelow", N, "Scene light: Darkness below", "Under this level, the scene's light counts as Darkness (0.4: a Darkness of 0.6 or more).", 0.4, { min: 0, max: 1, step: 0.05 }]] },
  { id: "visibility", who: "table", label: "What players see", desc: "Numbers the GM can keep from the players.", rows: [
    ["hideEnemyDefenses", B, "Hide enemy Defenses from players", "On: players see a roll's Tier, but not the exact Defense or the Critical threshold. The GM always sees the numbers.", false],
    ["hideTargetDetails", B, "Hide targets' damage details from players", "On: players' damage cards show the targets and what happened to them, not Weak, Resist, Immune, Guard or the damage taken. Bloodied and Strained stay visible.", false],
    ["rollDialogStats", S, "Averages and Tier odds in the roll window", "Who sees the expected damage and each Tier's odds before rolling. While enemy Defenses are hidden, players see the averages only.", "all", { choices: { all: "Everyone", gm: "GM only", none: "Hidden" } }]] },
  { id: "world", who: "table", label: "World tools", desc: "Compendiums, sheets, Tags and the test checklist.", rows: [
    ["refreshMenu", M, "Update sheets from the compendium", "The cards on every sheet take the compendium's current version. Also offered after a system update.", null, { button: "Update Sheets" }],
    ["unlockPacks", B, "Keep the system's compendiums unlocked", "On: they can be edited in this world. A system update rebuilds them, so an edit made there is lost.", true],
    ["tagList", T, "Creature Tags", "The Tags a creature can have, separated by commas.", TAGS, { state: true }],
    ["testChecklist", B, "Test checklist (GM)", "The Pass / Fail / Skip bar for this version's tests. Shift+K shows or hides it.", true]] },
  { id: "hud", who: "me", label: "Action HUD and Combat Strip", desc: "The bar at the bottom and the turn order at the top.", rows: [
    ["hudShow", B, "Show the Action HUD", "The bar at the bottom of the screen with the selected token's Actions.", true],
    ["hudSkipDialog", B, "Roll without the roll and damage windows", "On: a Version clicked in the HUD rolls at once, and a card's Damage rolls without its window. Shift-click does the opposite of this setting.", false],
    ["hudParty", B, "Party strip when nothing is selected", "On: with no token selected, the HUD shows a card for each PC.", true],
    ["hudHotbar", B, "Macro hotbar inside the HUD", "On: Foundry's macro hotbar sits at the right end of the Action HUD. Off: it stays where Foundry puts it.", true, { reload: true }],
    ["carousel", B, "Show the Combat Strip", "The turn order across the top of the screen, with each creature's AP.", true],
    ["carouselHideDead", B, "Hide defeated creatures on the Combat Strip", "On: they leave the strip. Off: they stay, greyed.", false],
    ["group_friendly", C, "Turn order color: Friendly (PCs)", COLOR_HINT, "#4caf50"],
    ["group_hostile", C, "Turn order color: Hostile (NPCs)", COLOR_HINT, "#d9534f"],
    ["group_neutral", C, "Turn order color: Neutral (a third group)", COLOR_HINT, "#e0b030"],
    ["group_secret", C, "Turn order color: Secret (a fourth group)", COLOR_HINT, "#9b6bd6"],
    ["timeBar", B, "Time bar above the chat (GM)", "Buttons above the chat that move the clock back or forward a round, 10 minutes or an hour.", true, { gm: true }]] },
  { id: "alerts", who: "me", label: "Reaction alerts", desc: "How you learn that one of your creatures can react.", rows: [
    ["rxHud", B, "Reaction prompt in the HUD", "On: when one of your creatures can react, the HUD opens its Situational section with Use and Pass.", true],
    ["rxFloat", B, "Reaction name over the token", "While one of your creatures can react, the Reaction's name floats above its token until it is used or passed.", true],
    ["reactionOverlay", B, "Reaction marks on the map", "While a Reaction waits: an arrow or path for what triggered it and a ring on each creature that can react.", true],
    ["rxChime", B, "Chime when you can react", "A sound when one of your creatures can react.", true],
    ["triggerCallouts", B, "Trigger callouts", "When a Reaction, a Passive or Escalation triggers: a card at the left edge of the screen and a ping on its token.", true],
    ["mapMotion", B, "Pulse on tokens that wait", "On: slow ripples around the tokens that wait for you, and moving marks on the map. Off: still gold rings (also when your browser asks for reduced motion).", true]] },
  { id: "fx", who: "me", label: "Map, animations and sound", desc: "What is drawn on the map and what plays.", rows: [
    ["pathfinding", B, "Pathfinding", "On: while you drag a token, the ruler takes the cheapest route by 2d12's rules (around walls, enemies and Difficult Terrain). Off: a straight line.", true],
    ["conditionDiscs", B, "Conditions as discs around the token", "On: a token's conditions are round discs in a ring just outside it. Off: square plates down its left and right sides.", true, { reload: true }],
    ["auraOutlines", B, "Aura outlines in combat", "On: the edge of every active Aura stays drawn during combat. Off: an Aura shows while you hover its token.", true],
    ["areaFx", S, "Area animations", "How Zones, Auras and areas are drawn: Full (outlines and particles), Low (fewer particles), Outlines only, or Off.", "subtle", { choices: { normal: "Full", subtle: "Low", static: "Outlines only", off: "Off" } }],
    ["floatText", B, "Floating numbers over tokens", "Damage, healing and conditions rise over a token when they happen.", true],
    ["floatStyle", S, "Floating numbers: style", "With a slash: 2d12's, a short cut mark on a hit and one clean number. Foundry's: Foundry's own plain text.", "slash", { choices: { slash: "With a slash", plain: "Foundry's" } }],
    ["rollAnim", B, "Roll animation", "On: the dice fly to a bar at the bottom of the screen (a click or Space skips it). Off: the result shows at once.", false],
    ["combatSfx", B, "Hit and collision sounds", "A sound on each hit and each collision, at Foundry's Interface volume.", true]] },
  { id: "text", who: "me", label: "Cards and text", desc: "How cards and hover texts read.", rows: [
    ["highlightTraits", B, "Color game words in cards", "Attributes, Modifiers, Boons and Banes, traits and damage subtypes in color in the cards' text.", true],
    ["tooltipDelay", N, "Hover delay (ms)", "How long the pointer rests on something before its hover text opens. Foundry's default: 500.", 900, { min: 0, max: 3000, step: 100 }],
    ["designerMode", B, "Designer mode", "Adds the Tier odds, the Ruler's numbers and the damage averages to chat cards. For testing the game's balance.", false]] }
];
const TABS = {
  table: { label: "Table", who: "World settings: the GM sets them, and they are the same for everyone." },
  me: { label: "Me", who: "Client settings: each person sets their own, in this browser." }
};
const PRESETS = {
  table: [
    { id: "hide", label: "Hide numbers from players", set: { hideEnemyDefenses: true, hideTargetDetails: true, rollDialogStats: "gm" } },
    { id: "auto", label: "Full automation", set: { autoApplyDamage: true, enforceHands: true, reactionTimerOn: true } },
    { id: "def", label: "Defaults", defaults: true }],
  me: [
    { id: "fast", label: "Fast testing", set: { rollAnim: false, hudSkipDialog: true, areaFx: "static", floatText: false, combatSfx: false } },
    { id: "show", label: "Full show", set: { rollAnim: true, hudSkipDialog: false, areaFx: "normal", floatText: true, combatSfx: true, mapMotion: true } },
    { id: "def", label: "Defaults", defaults: true }]
};

// ---- the page's state: ?gm=0, ?tab=, ?group=, ?preset=, ?layout=one; PAGE (set in the html) gives the saved and the edited values
const P = Object.assign({ gm: true, tab: "table", group: "rules", preset: "", layout: "list", saved: {}, edits: {} }, window.PAGE || {});
const SET = {};
for (const g of GROUPS) for (const r of g.rows) { const [key, type, name, hint, def, x] = r; SET[key] = { key, type, name, hint, def, group: g, ...(x || {}) }; }
const saved = {}, cur = {};
for (const k in SET) { saved[k] = k in P.saved ? P.saved[k] : SET[k].def; cur[k] = k in P.edits ? P.edits[k] : saved[k]; }
let filter = "";
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shown = s => s.type !== M && (P.gm || (s.group.who === "me" && !s.gm));
const keysOf = g => g.rows.map(r => SET[r[0]]).filter(s => s.type === M ? P.gm : shown(s));
const groupsOf = tab => GROUPS.filter(g => g.who === tab);
const changed = s => s.type !== M && cur[s.key] !== s.def;
const unsaved = s => s.type !== M && cur[s.key] !== saved[s.key];
const say = (s, v) => s.type === B ? (v ? "On" : "Off") : s.type === S ? s.choices[v] : s.type === T ? "the starting list" : String(v);
const hit = s => !filter || (s.name + " " + s.hint).toLowerCase().includes(filter);
const hl = t => { const e = esc(t); if (!filter) return e; const i = t.toLowerCase().indexOf(filter); return i < 0 ? e : esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + filter.length)) + "</mark>" + esc(t.slice(i + filter.length)); };
// what a preset would set: the keys of this tab the person can see; Defaults leaves the table's state (Momentum, the Tags) alone
const presetSet = p => { if (!p.defaults) return p.set; const o = {}; for (const g of groupsOf(P.tab)) for (const s of keysOf(g)) if (s.type !== M && !s.state) o[s.key] = s.def; return o; };
const presetDiff = p => Object.entries(presetSet(p)).filter(([k, v]) => cur[k] !== v);

function control(s) {
  const v = cur[s.key], k = s.key;
  if (s.type === B) return `<label class="sw"><input type="checkbox" data-k="${k}"${v ? " checked" : ""}><i></i><span>${v ? "On" : "Off"}</span></label>`;
  if (s.type === N) return `<div class="num">${s.max != null ? `<span class="rng">${s.min}</span><input type="range" data-k="${k}" min="${s.min}" max="${s.max}" step="${s.step}" value="${v}"><span class="rng">${s.max}</span>` : ""}<input type="number" data-k="${k}" min="${s.min}"${s.max != null ? ` max="${s.max}"` : ""} step="${s.step}" value="${v}"></div>`;
  if (s.type === S) return `<select class="sel" data-k="${k}">${Object.entries(s.choices).map(([c, l]) => `<option value="${c}"${c === v ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  if (s.type === C) return `<div class="col"><code>${v}</code><input type="color" data-k="${k}" value="${v}"></div>`;
  if (s.type === T) return `<input class="txt" type="text" data-k="${k}" value="${esc(v)}">`;
  return `<button class="btn" type="button">${esc(s.button)}</button>`;
}
function row(s) {
  const mark = changed(s) ? `<div class="mark"><b>changed</b>${unsaved(s) ? ", not saved" : ""} (default ${esc(say(s, s.def))})<button class="link" data-reset="${s.key}">Reset</button></div>`
    : unsaved(s) ? `<div class="mark">not saved</div>` : "";
  return `<div class="row${s.type === T ? " wide" : ""}"><div><div class="nm">${hl(s.name)}</div><div class="hint">${hl(s.hint)}</div>${s.reload ? `<div class="note">Reloads the page when saved.</div>` : ""}</div><div class="ctl">${control(s)}${mark}</div></div>`;
}
function head(g, list) {
  const n = list.filter(changed).length;
  return `<div class="head" id="g-${g.id}"><h2>${esc(g.label)}</h2><p>${esc(g.desc)}</p><button class="link" data-resetgroup="${g.id}"${n ? "" : " disabled"}>Reset group</button></div>`;
}
function draw() {
  const tabs = P.gm ? ["table", "me"] : ["me"];
  if (!tabs.includes(P.tab)) P.tab = "me";
  const groups = groupsOf(P.tab);
  if (!groups.some(g => g.id === P.group)) P.group = groups[0].id;
  $(".tabs").innerHTML = tabs.map(t => `<button class="tab${t === P.tab ? " on" : ""}" data-tab="${t}">${TABS[t].label}</button>`).join("") + `<span class="who">${TABS[P.tab].who}</span>`;
  // quick setup
  const open = PRESETS[P.tab].find(p => p.id === P.preset);
  let q = `<div class="line"><span class="lbl">Quick setup</span>` + PRESETS[P.tab].map(p => { const n = presetDiff(p).length;
    return `<button class="preset${p === open ? " open" : ""}" data-preset="${p.id}">${p.label} <small class="${n ? "" : "ok"}">${n ? `changes ${n}` : "matches"}</small></button>`; }).join("") + `</div>`;
  if (open) { const diff = presetDiff(open), all = Object.entries(presetSet(open));
    const lines = (open.defaults ? diff : all).map(([k, v]) => { const s = SET[k], same = cur[k] === v;
      return `<tr class="${same ? "same" : ""}"><td>${esc(s.name)}</td><td class="g">${esc(s.group.label)}</td><td class="v">${same ? `already ${esc(say(s, v))}` : `${esc(say(s, cur[k]))} → <b>${esc(say(s, v))}</b>`}</td></tr>`; }).join("");
    q += `<div class="preview"><p>${diff.length ? `<b>${open.label}</b> would change ${diff.length} ${diff.length === 1 ? "setting" : "settings"}:` : `Your settings already match <b>${open.label}</b>.`}${open.defaults && P.tab === "table" ? " Party Momentum and the Creature Tags are left as they are." : ""}</p><table>${lines}</table>
      <div class="do">${diff.length ? `<button class="btn go" data-apply="${open.id}">Apply</button>` : ""}<button class="link" data-preset="${open.id}">Close</button>${diff.length ? `<span>Nothing is saved until you press Save.</span>` : ""}</div></div>`; }
  $(".quick").innerHTML = q;
  // the groups (the list at the left, or the jump line of layout C)
  const count = g => keysOf(g).filter(changed).length, hits = g => keysOf(g).filter(hit);
  if (P.layout === "one") $(".jump .links").innerHTML = groups.map(g => `<a href="#g-${g.id}">${esc(g.label)}${count(g) ? ` <small>${count(g)}</small>` : ""}</a>`).join("");
  else $(".groups").innerHTML = groups.map(g => { const n = count(g), h = hits(g).length;
    return `<button class="grp${!filter && g.id === P.group ? " on" : ""}${filter && !h ? " none" : ""}" data-group="${g.id}">${esc(g.label)}${filter ? `<small>${h ? `${h} found` : ""}</small>` : n ? `<small>${n} changed</small>` : ""}</button>`; }).join("");
  // the rows
  let html = "";
  const all = P.layout === "one" || filter;
  for (const g of all ? groups : groups.filter(g => g.id === P.group)) { const list = hits(g); if (!list.length) continue;
    html += head(g, keysOf(g)) + `<div class="rows">${list.map(row).join("")}</div>`; }
  if (filter) { const other = tabs.find(t => t !== P.tab), n = other ? groupsOf(other).reduce((a, g) => a + hits(g).length, 0) : 0;
    if (!html) html = `<div class="empty">No setting here matches “${esc(filter)}”.</div>`;
    if (n) html += `<div class="else">${n} more in <button class="link" data-tab="${other}">${TABS[other].label}</button></div>`; }
  $(".pane").innerHTML = html;
  const n = Object.values(SET).filter(s => shown(s) && unsaved(s)).length;
  $(".foot .count").innerHTML = n ? `<b>${n} ${n === 1 ? "change" : "changes"} not saved</b>` : "No changes to save";
  $(".foot .go").disabled = !n;
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-tab],[data-group],[data-preset],[data-apply],[data-reset],[data-resetgroup],[data-foot]"); if (!t) return;
  const d = t.dataset;
  if (d.tab) { P.tab = d.tab; P.preset = ""; }
  else if (d.group) { P.group = d.group; filter = ""; $(".filter").value = ""; }
  else if (d.preset) P.preset = P.preset === d.preset ? "" : d.preset;
  else if (d.apply) Object.assign(cur, presetSet(PRESETS[P.tab].find(p => p.id === d.apply)));
  else if (d.reset) cur[d.reset] = SET[d.reset].def;
  else if (d.resetgroup) for (const s of keysOf(GROUPS.find(g => g.id === d.resetgroup))) if (s.type !== M) cur[s.key] = s.def;
  else if (d.foot === "save") Object.assign(saved, cur);
  else if (d.foot === "cancel") Object.assign(cur, saved);
  draw();
});
document.addEventListener("change", e => { const k = e.target.dataset?.k; if (!k) return; const s = SET[k], el = e.target;
  cur[k] = s.type === B ? el.checked : s.type === N ? Number(el.value) : el.value; draw(); });
document.addEventListener("input", e => { const el = e.target;
  if (el.classList.contains("filter")) { filter = el.value.trim().toLowerCase(); draw(); }
  else if (el.type === "range") el.parentElement.querySelector("input[type=number]").value = el.value; });
draw();
