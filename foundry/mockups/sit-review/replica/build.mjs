// The current Situational tab, rebuilt from the system's own pure functions (hudview.mjs, pickbar.mjs, sitframe.mjs, hide.mjs, marks.mjs)
// and its stylesheets in system.json's order: one HUD right column per entry. node build.mjs current-dark.html [light]; then open it in Chrome.
import { writeFileSync, readFileSync } from "node:fs";
const M = new URL("../../../twod12/module/", import.meta.url).href;
const ST = new URL("../../../twod12/styles/", import.meta.url).pathname;
const { rightHtml } = await import(M + "hudview.mjs");
const { pickBarHtml } = await import(M + "pickbar.mjs");
const { askHtml, tiesHtml } = await import(M + "sitframe.mjs");
const { hidingModel } = await import(M + "hide.mjs");
const { placedModel } = await import(M + "marks.mjs");
const light = process.argv[3] === "light";
const IMG = n => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><rect width='64' height='64' fill='#6b5a44'/><circle cx='32' cy='24' r='12' fill='#c9b48a'/><rect x='14' y='40' width='36' height='22' rx='8' fill='#c9b48a'/><text x='32' y='30' font-size='14' text-anchor='middle' fill='#2a2017'>${n}</text></svg>`)}`;

const bar = (cls, inner) => `<div class="twod12-linebar ${cls} in-hud in-side">${inner}</div>`;
const pick = o => bar(`twod12-pickbar${o.cls ? ` ${o.cls}` : ""}`, pickBarHtml(o));

// the free movement bar (move.mjs freeMoveBar 744-755), with the count filled as count() writes it
const free = (kind, name, text, left, undoOn = false) => bar("twod12-setupbar twod12-freebar", askHtml({ icon: kind === "evade" ? "fa-wind" : "fa-person-running", head: name, text, lines: 2, stat: `<b>${left}</b> square${left === 1 ? "" : "s"} left`, statCls: "cnt lb-count",
  keys: "<kbd>Ctrl+Z</kbd> Undo · <kbd>Esc</kbd> End movement",
  left: `${kind === "evade" ? '<button type="button" class="lb-go lb-adv"><i class="fa-solid fa-person-running"></i> Advance</button>' : ""}<button type="button" class="lb-go lb-undo"${undoOn ? "" : " disabled"}><i class="fa-solid fa-rotate-left"></i> Undo</button>`,
  give: '<button type="button" class="lb-give lb-end">End move</button>' }));
// setup.mjs setupBar 58-60
const setup = (title, txt, left, total, noRoll = false) => bar("twod12-setupbar", askHtml({ icon: "fa-person-running", head: title, text: `${txt ? `${txt} ` : ""}Move your token, then Continue.`, lines: 2,
  stat: `<span class="lb-left"><b>${left}</b> of ${total} square${total === 1 ? "" : "s"} left.</span>`, statCls: "cnt", keys: "<kbd>Enter</kbd> Continue · <kbd>Esc</kbd> Cancel the Action",
  left: `<button type="button" class="lb-go fill"><i class="fa-solid ${noRoll ? "fa-forward" : "fa-dice"}"></i> ${noRoll ? "Continue" : "Continue: the roll"}</button>`, give: '<button type="button" class="lb-give">Cancel the Action</button>' }));
// move.mjs forcedBar 1029-1051
const forced = (mode, target, origin, N, res = "", back = false) => {
  const label = mode === "reposition" ? "Repositioned" : { push: "Pushed", pull: "Pulled", slid: "Slid" }[mode];
  const how = { push: `Away from <b>${origin}</b>: click the square where it ends`, pull: `Toward <b>${origin}</b>: click the square where it ends (its own square: a Collision)`,
    slid: "In any direction: click the squares of its path one by one, then the last one again (Enter)", reposition: "Within the area: click its new square" }[mode];
  const steps = mode === "slid" || mode === "reposition";
  return bar("twod12-setupbar twod12-forcedbar", askHtml({ icon: "fa-hand", head: `${target} <span class="lb-pl">is ${label} up to ${N} square${N === 1 ? "" : "s"}</span>`,
    text: `${how}. <small>Forced Movement ignores Difficult Terrain and triggers no Reactions; a wall or a creature in the way stops it (a Collision).</small>`, lines: 2,
    stat: res ? `<b class="lb-res">${res}</b>` : "", statCls: "res lb-now",
    keys: `${steps ? "<kbd>Enter</kbd> Move · <kbd>Backspace</kbd> Take back · " : ""}<kbd>Esc</kbd> Don't move it`,
    left: '<button type="button" class="lb-go lb-book"><i class="fa-solid fa-book-open"></i> Rules</button>' + (steps ? `<button type="button" class="lb-go lb-back"${back ? "" : " disabled"}><i class="fa-solid fa-rotate-left"></i> Take back a step</button>` : ""),
    give: '<button type="button" class="lb-give lb-end">Don\'t move it</button>' }));
};
// template.mjs place 222 + showBar
const area = (shape, n, within, text, stat, statCls = "two", tie = false) => {
  const isLine = shape === "line", shapeName = isLine ? `Line ${n}` : `${n} ${shape === "burst" ? "Burst" : "Emanation"}`;
  return bar("twod12-areabar", askHtml({ icon: isLine ? "fa-arrow-right-long" : "fa-burst", head: `Place ${shapeName}`, tag: within ? `within ${within} sq.` : "", text, lines: 1, stat, statCls,
    keys: `${isLine ? "<kbd>Tab</kbd> Flip ties · " : ""}<kbd>Esc</kbd> Cancel`, left: isLine ? tiesHtml(tie) : "", give: '<button type="button" class="lb-give">Cancel</button>' }));
};
// move.mjs openChargePicker 2561 + draw() (the head and text from text(), split as draw() does)
const { splitLead } = await import(M + "sitframe.mjs");
const charge = (text, cands, picked, goOff, goLabel, tie, back = 2) => {
  const p = splitLead(text);
  const candHtml = cands.map((nm, k) => `<button type="button" class="lb-opt sq${picked === k ? " on" : ""}" data-cand="${k}" aria-label="${nm}"${picked === k ? ' aria-pressed="true"' : ""}><img src="${IMG(nm.slice(0, 2))}" alt=""><b class="lb-num">${k + 1}</b></button>`).join("");
  return bar("twod12-chargebar", askHtml({ icon: "fa-person-running-fast", head: p.head, tag: p.tag, text: p.text, lines: 3, opts: `<span class="lb-cands">${candHtml}</span><span class="lb-sp"></span>${tiesHtml(tie)}`, optsCls: "lb-chg", keys: "",
    left: `<button type="button" class="lb-go lb-w-go${!goOff && goLabel === "Charge" ? " fill" : ""}"${goOff ? " disabled" : ""}>${goLabel}</button>`, give: `<button type="button" class="lb-give${goOff || goLabel !== "Charge" ? " fill" : ""}">Give up${back ? ` \u00b7 ${back} AP back` : ""}</button>` }));
};

const sq = (n, i) => ({ id: String(i), label: n, token: {}, img: IMG(n.slice(0, 2)) });
// one state = { id, group, title, right (the rightHtml model), ask (html in .hb-ask) }
const R = (o = {}) => o;
const states = [
  // ---- questions asked on the map (.hb-ask)
  { id: "area-burst-0", g: "Area placement", t: "Volley: Place 3 Burst, before the mouse is on the map", ask: area("burst", 3, 15, "Click on the map to place.", "") },
  { id: "area-burst-1", g: "Area placement", t: "Volley: placed under the mouse", ask: area("burst", 3, 15, "Click to place.", "2 enemies, 1 ally · cut by wall") },
  { id: "area-burst-far", g: "Area placement", t: "Covering Fire: too far", ask: area("burst", 3, 15, "", "Too far (17 sq., max 15).", "two lb-warn") },
  { id: "area-line", g: "Area placement", t: "Crack the Ground: Line 3 with a tie", ask: area("line", 3, 0, "Click to place.", "2 enemies", "two", true) },
  { id: "area-apply", g: "Area apply (Emanation on you)", t: "War Howl: apply the area shown", ask: pick({ icon: "fa-vector-square", text: "<b>War Howl</b>: apply the area shown on the map? Targets: <b>Kaela, Durgan, Lana</b>. No Line of Effect: Tomas.", options: [{ id: "others", label: "Apply, not Orc Warrior" }, { id: "me", label: "Apply, Orc Warrior too" }] }) },
  { id: "evade-basic", g: "Free movement", t: "Evade (Basic, 2 AP), nothing moved yet", ask: free("evade", "Kaela", "Evade up to 3 squares: no reactions; not into or through Difficult Terrain. Drag your token.", 3) },
  { id: "advance-basic", g: "Free movement", t: "Advance (Basic) after a move", ask: free("walk", "Kaela", "Advance up to 6 squares. Drag your token.", 4, true) },
  { id: "evade-card", g: "Free movement", t: "Circling Shot Tier 3: Evade 1, no farther (card-granted)", ask: free("evade", "Kaela", "Evade up to 1 square: no reactions; not into or through Difficult Terrain; ending no farther from Orc Warrior (3 sq.). Drag your token.", 1) },
  { id: "setup-strafe", g: "A Setup's movement", t: "Strafe: You Advance", ask: setup("Strafe", "You Advance.", 6, 6) },
  { id: "setup-ricochet", g: "A Setup's movement", t: "Ricochet: the longest Setup text", ask: setup("Ricochet", "You must Advance 2. This Advance doesn't count as leaving your square for other cards.", 2, 2) },
  { id: "setup-loh", g: "A Setup's movement", t: "Lay On Hands (no roll)", ask: setup("Lay On Hands", "You Advance 5 squares in a straight line toward the target.", 5, 5, true) },
  { id: "forced-push", g: "Forced Movement", t: "Backhand: Pushed 2, result under the mouse", ask: forced("push", "Kaela", "Ogre Chieftain", 2, "Wall: 1 unused, 3 Vigor damage (1 of 2 squares aimed (maximum 2))") },
  { id: "forced-slide", g: "Forced Movement", t: "Bulwark of Faith: Slid 1 (steps)", ask: forced("slid", "Lana", "Durgan", 1) },
  { id: "forced-repo", g: "Forced Movement", t: "Relocate 3 AP Tier 3: Reposition 5, a step taken", ask: forced("reposition", "Goblin Sneak 2", "Durgan", 5, "Reposition 3 squares", true) },
  { id: "push-several", g: "Pick bar, pictures", t: "Word of Radiance: Pushed (pick:yes), one moved", ask: pick({ icon: "fa-hand", done: "Done: the rest stay", cancel: false, text: "<b>Pushed 3</b> away from <b>Durgan</b>: click a creature (here or its token) to move it. <small>1 of 3 moved: Goblin Sneak 1.</small>", options: [{ ...sq("Goblin Sneak 1", 0), off: true }, { ...sq("Goblin Sneak 2", 1), label: "Goblin Sneak 2 (Pushed 2)" }, sq("Orc Warrior", 2)] }) },
  { id: "squad", g: "Pick bar, pictures", t: "The squad's pick: Which one goes now?", ask: pick({ hold: false, icon: "fa-people-group", cls: "squadpick", text: `<b>Goblin Sneak</b> <span class="lb-tag">4 of the squad left</span><span class="lb-q">Which one goes now?</span>`, options: [1, 2, 3, 4].map(n => ({ id: `c${n}`, label: `Goblin Sneak ${n}`, token: {}, img: IMG(`G${n}`), num: String(n) })) }) },
  { id: "squad8", g: "Pick bar, pictures", t: "The squad's pick, 8 Minions", ask: pick({ hold: false, icon: "fa-people-group", cls: "squadpick", text: `<b>Minions</b> <span class="lb-tag">8 of the squad left</span><span class="lb-q">Which one goes now?</span>`, options: [1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ id: `c${n}`, label: `Goblin Sneak ${n}`, token: {}, img: IMG(`G${n}`), num: String(n) })) }) },
  { id: "empowered", g: "Pick bar, pictures", t: "Empowered: which one takes the 1d6!", ask: pick({ icon: "fa-burst", cancel: false, text: "<b>Empowered</b>: Volley damages several creatures. Which one takes the 1d6! (Chapter 8)? Click its token or its picture.", options: ["Goblin Sneak 1", "Goblin Sneak 2", "Orc Warrior"].map(sq) }) },
  { id: "charge-0", g: "Charge", t: "Charge: before a target", ask: charge(`<b>Target the enemy to Charge</b> (on the map, or pick it here). You run straight at it (at least 3, up to 7 squares), then make a Basic Attack (1A). <span class="lb-tag">Goblin Sneak 3: too close (needs 3) · Ogre Chieftain: too far (11)</span>`, ["Orc Warrior", "Goblin Sneak 1"], -1, true, "Charge", false) },
  { id: "charge-1", g: "Charge", t: "Charge: target picked, blocked, tie", ask: charge(`<b>Charge → Orc Warrior</b> <span class="lb-tag">blocked</span> <span class="lb-warn">An ally's space is Difficult Terrain.</span> You stop after 4 squares, out of Reach: the Charge is disrupted (its AP stay spent).`, ["Orc Warrior", "Goblin Sneak 1"], 0, false, "Charge anyway", true) },
  { id: "charge-weapon", g: "Pick bar, words", t: "Charge: which Melee weapon?", ask: pick({ icon: "fa-person-running-fast", text: "<b>Charge: which Melee weapon do you attack with?</b> The Charge stops where the target is within its Range, and its Basic Attack (1A) is made with it.", options: [{ id: "a", label: "Arming Sword (Range 1)" }, { id: "b", label: "Spear (Range 2)" }] }) },
  { id: "judge", g: "Pick bar, words", t: "Judge with no target: which creature?", ask: pick({ icon: "fa-crosshairs", text: "<b>Judge</b>: which creature? Click its token.", options: ["Orc Warrior", "Goblin Sneak 1", "Goblin Sneak 2", "Ogre Chieftain"].map((n, i) => ({ id: String(i), label: n, token: {} })), cancel: "Later" }) },
  { id: "stow", g: "Pick bar, words", t: "Darting Blade: stow the drawn weapon? (cancel \"\")", ask: pick({ icon: "fa-hand", text: "Stow <b>Dagger</b> (drawn with Setup)?", options: [{ id: "stow", label: "Stow Dagger" }, { id: "keep", label: "Keep in hand" }], cancel: "" }) },
  { id: "crit", g: "Pick bar, words", t: "A Critical row (cancel \"\")", ask: pick({ icon: "fa-star", text: "<b>Harrying Shot</b>: a Critical! Its 1d10!: choose the damage type, or don't apply it. (Kaela)", options: [{ id: "pi", label: "Pierce" }, { id: "sl", label: "Slash" }, { id: "no", label: "Don't apply" }], cancel: "" }) },
  { id: "slide-instead", g: "Pick bar, words", t: "Drawing Light Bloodied: Slide instead?", ask: pick({ icon: "fa-route", text: "<b>Orc Warrior</b> is Bloodied (<b>Drawing Light</b>): Slide 1 instead of pulling?", options: [{ id: "slid", label: "Slide 1" }, { id: "pulled", label: "Pull 1" }] }) },
  { id: "rally-who", g: "Pick bar, words", t: "Tend: who uses a Rally Point?", ask: pick({ icon: "fa-heart-pulse", text: "<b>Tend</b>: Who uses a Rally Point? (click here or the token)", options: [{ id: "0", label: "Durgan", token: {} }, { id: "1", label: "Lana", token: {} }, { id: "2", label: "You (Kaela)", cls: "you", token: {} }] }) },
  { id: "pointout", g: "Pick bar, words", t: "Point Out: which ally (cancel \"\")", ask: pick({ icon: "fa-eye", text: "<b>Point Out</b>: which ally perceives <b>Goblin Sneak 2</b> better? (click here or the token)", options: [{ id: "a", label: "Durgan", token: {} }, { id: "b", label: "Lana", token: {} }], cancel: "" }) },
  { id: "seek", g: "Pick bar, words", t: "Seek: how far?", ask: pick({ icon: "fa-eye", text: "<b>Seek</b>: how far?", options: [{ id: "1", label: "1 AP: 5 squares" }, { id: "2", label: "2 AP: 10 squares" }], cancel: "Cancel" }) },
  { id: "moveback", g: "Pick bar, words", t: "Move back: which square?", ask: pick({ icon: "fa-rotate-left", text: "<b>Orc Warrior</b>: back to which square? Where the Reaction could come (click it here or on the map).", options: [{ id: "a", label: "Before Rebuke (3 sq.)" }, { id: "b", label: "Before Snap Shot (1 sq.)" }, { id: "s", label: "Where it started" }] }) },
  { id: "icepillar", g: "Pick bar, words", t: "Rime Strike: the Ice Pillar's square (mapOnly)", ask: pick({ icon: "fa-cube", text: "<b>Ice Pillar</b>: click its square (next to Orc Warrior).", options: [{ id: "1,1", label: "Here", mapOnly: true }], cancel: "Cancel" }) },
  // ---- entries of the list
  { id: "rx", g: "A Reaction waiting", t: "Rebuke waiting (Use / Pass)", right: R({ rxs: [{ name: "Rebuke", lead: "Orc Warrior moves", cost: "1R", msg: "m", row: 0 }] }) },
  { id: "rx2", g: "A Reaction waiting", t: "Two Reactions waiting + another creature's", right: R({ rxs: [{ name: "Shield of Faith", lead: "Orc Warrior's Strike would damage Lana", cost: "1R", msg: "m", row: 0 }, { name: "Bulwark of Faith", lead: "Orc Warrior's Strike would damage Lana", cost: "1R", msg: "m", row: 1 }], otherRx: [{ who: "Lana", name: "Bear the Blow", cost: "0R", actorUuid: "x" }] }) },
  { id: "rxjump", g: "Another creature's Reaction", t: "Another creature's Reaction (Select)", right: R({ otherRx: [{ who: "Kaela", name: "Snap Shot", cost: "1R", actorUuid: "x" }] }) },
  { id: "chargeuse", g: "Charge's Basic Attack", t: "The Charge's Basic Attack (1A)", right: R({ charge: { pulse: true, lead: "Charge", tag: "Strike", text: "", btns: [{ label: "Basic Attack (1A)", hud: "chargeuse" }, { label: "Cancel", q: true, hud: "chargecancel" }] } }) },
  { id: "granted", g: "Granted", t: "Slip Away's Interact (waits) + Quick Shots' Basic Attack", right: R({ grants: [{ name: "Interact", stamps: [{ ap: 0, label: "0 AP" }], wait: true, grant: { effect: "e1", index: 0 }, sub: "from Slip Away" }, { name: "Basic Attack → Goblin Sneak 2", stamps: [{ ap: 0, label: "0 AP" }], grant: { effect: "e2", index: 0 }, sub: "from Quick Shots" }], cancels: [{ effect: "e1", source: "Slip Away" }, { effect: "e2", source: "Quick Shots" }] }) },
  { id: "prone", g: "Prone / Grabbed / Unloaded", t: "Prone and Grabbed: Stand, Crawl, Break Free", right: R({ prone: { lead: "Prone", tag: "Move", text: "", btns: [{ label: "Stand · 1 AP" }, { label: "Crawl 1 · 1 AP" }, { label: "Crawl 3 · 2 AP" }, { label: "Break Free · 1 AP" }] } }) },
  { id: "extras", g: "Prone / Grabbed / Unloaded", t: "Immobilized + Unloaded", right: R({ extras: [{ lead: "Immobilized", tag: "Move", text: "", btns: [{ label: "Break Free · 1 AP" }] }, { lead: "Unloaded · Hunting Bow, Recurve Bow", tag: "Weapon", text: "", btns: [{ label: "Reload · 1 AP" }, { label: "Reload · 2 AP", off: true, why: "too few AP" }] }] }) },
  { id: "hiding", g: "Hiding", t: "Hiding, a target to add", right: R({ hiding: hidingModel({ a: "unsensed", b: "hidden" }, { names: { a: "Goblin Sneak 1", b: "Orc Warrior", c: "Ogre Chieftain" }, targets: [{ id: "c", name: "Ogre Chieftain" }], pointed: {} }) }) },
  { id: "marks", g: "Marks", t: "Marks (by you) and Marked by", right: R({ placed: placedModel({ marks: [{ kind: "judge", uuid: "u", name: "Orc Warrior" }], conds: [{ effectId: "e", actorUuid: "a", targetName: "Goblin Sneak 2", name: "Taunted" }] }), carried: placedModel({ marks: [{ kind: "bound", uuid: "u", name: "x", markerUuid: "m", markerName: "Durgan" }], dir: "on" }) }) },
  { id: "crowded", g: "Stack", t: "Crowded: an Evade asked + a Reaction + Granted + Hiding + Prone", ask: free("evade", "Kaela", "Evade up to 1 square: no reactions; not into or through Difficult Terrain. Drag your token.", 1), right: R({ rxs: [{ name: "Snap Shot", lead: "Orc Warrior moves", cost: "1R", msg: "m", row: 0 }], grants: [{ name: "Interact", stamps: [{ ap: 0, label: "0 AP" }], wait: true, grant: { effect: "e1", index: 0 } }], cancels: [{ effect: "e1", source: "Slip Away" }], hiding: hidingModel({ a: "hidden" }, { names: { a: "Orc Warrior" } }), prone: { lead: "Prone", tag: "Move", text: "", btns: [{ label: "Stand · 1 AP" }, { label: "Crawl 1 · 1 AP" }] } }) },
  { id: "empty", g: "Empty", t: "Nothing (no target): the tab bar is hidden", right: R({}) }
];

const css = ["system.css", "theme.css", "tokens.css", "primitives.css", "cards-chat.css", "stack.css", "items-dialogs.css", "actor-sheets.css", "hud.css", "chrome.css", "overlays.css"].map(f => `<link rel="stylesheet" href="file://${ST}${f}">`).join("\n");
const body = states.map(s => {
  let right = rightHtml(s.right ?? {});
  // an asked question: the HUD's syncSide() marks the column as having urgent content (hud.mjs 870-905)
  if (s.ask) {
    right = right.replace('<div class="hb-ask"></div>', `<div class="hb-ask">${s.ask}</div>`)
      .replace(/^<div class="h3-side([^"]*)" data-rtab="[^"]*">/, (m, c) => `<div class="h3-side${c.includes("has-sit") ? c : `${c} has-sit has-any has-urg`}" data-rtab="sit">`)
      .replace('<div class="h3-sit">', '<div class="h3-sit on urg">').replace('<div class="h3-sit on">', '<div class="h3-sit on urg">')
      .replace(/(<span class="h3-rcnt">)(\d*)(<\/span><\/button><button type="button" class="h3-rt h3-rt-tgt")/, (m, a, n, b) => `${a}${(Number(n) || 0) + 1}${b}`)
      .replace(/aria-selected="false">(<i class="h3-udot)/, 'aria-selected="true">$1');
  }
  return `<section class="st" data-id="${s.id}" data-g="${s.g}"><h2>${s.g} — ${s.t} <code>${s.id}</code></h2>
<div id="twod12-hud" class="twod12-hud twod12-type floating is-bar with-hot hot-in-bar" style="position:relative;left:0;right:auto;bottom:auto;width:1000px"><div class="hud-main"><div class="hb-bar-wrap h3-wrap"><div class="h3-id"></div><div class="hb-mid"></div>${right}<div class="h3-hot"></div></div></div><div class="hud-ask"></div></div></section>`;
}).join("\n");
const measure = readFileSync(new URL("./measure.js", import.meta.url), "utf8");
writeFileSync(process.argv[2], `<!doctype html><html><head><meta charset="utf-8"><title>sit replica</title>
<style>@font-face { font-family: "Source Sans 3"; font-weight: 200 900; font-style: normal; src: url("${new URL("../../../../book/rules-assets/", import.meta.url).href}source-sans-3.woff2") format("woff2"); }
@font-face { font-family: "Source Serif 4"; font-weight: 200 900; font-style: normal; src: url("${new URL("../../../../book/rules-assets/", import.meta.url).href}source-serif-4.woff2") format("woff2"); }</style>
${css}
<style>/* harness only: Font Awesome is not available here; an icon is a 1em box */ .fa-solid { display: inline-block; width: 1em; height: 1em; background: currentColor; opacity: .35; vertical-align: -1px; }
body { margin: 0; padding: 8px 16px; background: ${light ? "#cbbd9c" : "#3b4a3a"}; font-family: sans-serif; } h2 { font: 600 13px/1.3 sans-serif; color: ${light ? "#222" : "#ddd"}; margin: 14px 0 4px; } section { width: 1000px; }</style>
</head><body class="${light ? "theme-light" : "theme-dark"}">${body}<pre id="out"></pre><script>${measure}</script></body></html>`);
console.log("states", states.length);
