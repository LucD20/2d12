// Group I's recipes: Foundry's own interface in the system's look (styles/core.css, look-classic.css section 37, coreui.mjs). How one is written: README.md, "Writing a recipe".
// The ids and classes are the ones those files aim at. A part of Foundry's that isn't there under that name is BROKE with the name, never a pass.
// What a color may be is said once, in kind() and the tests under it. Behind what lets the map through stands a mid grey, or the worse of black and white for a word.
const AVE = "Aveline (level 1)", ON = ':is([aria-pressed="true"], .active, .view)', MAP = { under: "#808080" };
const onBench = () => /a stand-in/.test(game.version), dress = async () => { if (onBench()) await (await import("./_bench-i.mjs")).dress(); };
/** Where Foundry's part ends: the edge core.css has (its @scope). */
const OURS = '.twod12, .twod12-actor, .twod12-styled, .placeable-hud, [id^="twod12-"], [class*="twod12-"]:not(html, body, .application, .window-content, .chat-message, button, a, i)';
/** Is it the system's own, inside this part? The players' box is Foundry's though the HUD carries it (hud.mjs placePlayers), as core.css section 8 has it. */
const mine = (e, root) => { const o = e.closest(OURS), box = e.closest("#players"); return !!o && o !== root && root.contains(o) && !(box && o.contains(box)); };
const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
const all = (t, sel, root) => t.$$(sel, root).filter(e => t.visible(e) && !mine(e, root ?? document.documentElement));
/** Foundry's part by name: on the page and on the screen, else BROKE with its name and its selector. */
const part = (t, name, sel, root) => t.need(all(t, sel, root)[0], `Foundry's ${name} on the screen (${sel}${t.$(sel, root) ? "; it is on the page, but hidden" : ""})`);
/** The element that holds the words, or the icon. */
const word = (t, e) => [e, ...t.$$("*", e)].find(x => own(x) && t.visible(x)) ?? e;
const icon = e => e.querySelector("i, svg") ?? e;

/* ---------------------------------------------------------------- colors */
const COLOR = /rgba?\([^)]*\)|color\([^)]*\)|#[\da-f]{3,8}\b/gi;
const colorsIn = (t, s) => [...String(s ?? "").matchAll(COLOR)].map(m => t.rgba(m[0]));
const chroma = c => Math.max(...c.slice(0, 3)) - Math.min(...c.slice(0, 3));
const hue = c => { const [r, g, b] = c, hi = Math.max(r, g, b), d = chroma(c); if (!d) return 0; return ((hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360; };
const hex = c => `#${c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
const far = (a, b) => Math.hypot(...[0, 1, 2].map(i => a[i] - b[i]));
/**
 * What the texts call blue-black, purple, orange, grey. Every color of ours has red over green over blue, and at most 119 between its strongest and its weakest channel. Foundry's
 * own, read in the public notes: #0b0a13 (blue-black), #302831, #584a75, #5d142b (purple, wine), #ee9b3a, #c9593f (orange).
 * blue: blue at least 4 over red and not under green. purple: green at least 5 under both. orange: 125 or more between the channels, hue 0 to 45. grey: 3 or less between them, neither near black nor near white.
 */
function kind(c) {
  const [r, g, b] = c, ch = chroma(c), h = hue(c); if (b - r >= 4 && b >= g) return "blue"; if (r - g >= 5 && b - g >= 5) return "purple"; if (ch >= 125 && (h <= 45 || h >= 350)) return "orange";
  return ch <= 3 && Math.max(r, g, b) > 24 && Math.max(r, g, b) < 232 ? "grey" : "";
}
const warm = c => c[0] >= c[1] && c[1] >= c[2] && c[0] - c[2] >= 4;
/** Bronze: hue 33 to 47 and 55 or more between the channels (#7d5b1f, #7a5820 lit from above, #8a6826, #c9a45a). A panel has at most 42 in the dark. */
const bronze = c => hue(c) >= 33 && hue(c) <= 47 && chroma(c) >= 55;
/** What the eye finds behind the element's words: its fill and all that shows through it. */
const ground = (t, e, o = MAP) => t.rgba(t.contrast(e, o).background);
const filled = (t, e) => t.rgba(t.css(e, "backgroundColor"))[3] > 0.05 || t.css(e, "backgroundImage") !== "none";
const solidBronze = (t, e) => { const c = ground(t, e); return filled(t, e) && bronze(c) && t.luminance(c) < 0.25; };
const line = (t, e, s) => { const w = parseFloat(t.css(e, `border${s}Width`)) || 0, c = t.rgba(t.css(e, `border${s}Color`)); return { w: t.css(e, `border${s}Style`) === "none" || c[3] < 0.15 ? 0 : w, c }; };
/** The colors of Foundry's part that are of these kinds: its fills, gradients, lines, shadows, words and icons. A player's own color, a color given by hand and what is ours are left out. */
function odd(t, root, kinds = ["blue", "purple", "orange"]) {
  const out = new Set(), named = e => `${e.localName}${e.id ? `#${e.id}` : ""}${[...e.classList].filter(c => !/^(fa-|lt-)/.test(c)).slice(0, 3).map(c => `.${c}`).join("")}`;
  for (const e of [root, ...t.$$("*", root)]) {
    if ((e !== root && mine(e, root)) || e.closest(".scene-player, .player-active, .player-name, .player-status, .notification, svg, img, video, canvas") || /color|background/.test(e.getAttribute("style") ?? "") || !t.visible(e)) continue;
    const say = (what, c) => { if (c[3] >= 0.15 && kinds.includes(kind(c))) out.add(`${kind(c)} ${hex(c)} ${what} of ${named(e)}`); }, bg = t.css(e, "backgroundImage"), sh = t.css(e, "boxShadow");
    say("fill", t.rgba(t.css(e, "backgroundColor"))); for (const c of colorsIn(t, /gradient\(/.test(bg) ? bg : "")) say("gradient", c); for (const c of colorsIn(t, sh === "none" ? "" : sh)) say("shadow", c);
    for (const s of ["Top", "Right", "Bottom", "Left"]) { const l = line(t, e, s); if (l.w) say("line", l.c); }
    if (own(e) || /(^| )fa-/.test(e.className)) say("words", t.rgba(t.css(e, "color")));
  }
  return [...out].slice(0, 6);
}
/** The words on their worst ground: over a black map and over a white one. */
const reads = (t, label, e, min = 4.5) => { const x = word(t, e), a = t.contrast(x, { under: "#000" }), b = t.contrast(x, { under: "#fff" }); return t.readable(label, x, min, { under: a.ratio < b.ratio ? "#000" : "#fff" }); };
const dark = (t, label, e) => { const c = ground(t, e); return t.check(`${label}: warm and dark`, warm(c) && t.luminance(c) <= 0.06, hex(c)); };
const light = (t, label, e) => { const c = ground(t, e), x = word(t, e), i = t.rgba(t.contrast(x, MAP).color); return t.check(`${label}: a light panel with dark words`, t.luminance(c) >= 0.35 && t.luminance(i) <= 0.2 && !["blue", "purple", "grey"].includes(kind(c)), `${hex(i)} on ${hex(c)}`); };
const thin = (t, label, e) => { const w = ["Top", "Right", "Bottom", "Left"].map(s => parseFloat(t.css(e, `border${s}Width`)) || 0); return t.check(`${label}: a line of 2 px at most`, Math.max(...w) <= 2, w); };
/** No color of the page on its way to another: what is read right after a change is where it ends. */
async function still(t) { const s = document.createElement("style"); s.textContent = "*, *::before, *::after { transition: none !important; }"; document.head.append(s); t.onCleanup(() => s.remove()); await t.frames(2); }

/* ---------------------------------------------------------------- Foundry's parts */
const CONTROL = "#scene-controls .ui-control", TAB = '#sidebar .ui-control[data-action="tab"]', SCENE = "#scene-navigation .scene", BOX = '#players > :is([id^="players-"]:not(button), :has(li))', SLOT = "#hotbar .slot", TOOLS = "#sidebar .editor-menu";
const off = q => `${q}:not(${ON}, :disabled)`;
/** Foundry's hotbar is hidden while the HUD holds the macros (hud.mjs placeHotbar): shown for this part, as with the setting off. */
const hotbar = async t => { const b = document.body, was = b.classList.contains("twod12-hot-docked"); b.classList.remove("twod12-hot-docked"); t.onCleanup(() => b.classList.toggle("twod12-hot-docked", was)); await t.frames(2); return part(t, "hotbar slot", SLOT); };
/** A line as it is typed in the chat's box. */
async function say(t, words) {
  t.need(typeof ui.chat?.processMessage === "function", "Foundry's reading of a typed line (ui.chat.processMessage)"); const since = t.now(); await ui.chat.processMessage(words);
  const m = await t.until(() => t.messages(since).at(-1), { what: `the message of "${words}"` }); return t.until(() => { const e = t.cardEl(m); return e && t.visible(e) ? e : null; }, { what: `"${words}" drawn in the chat`, timeout: 8000 });
}
/** The three kinds of plain message, and one of the system's own. */
async function talk(t) {
  await t.openChat(); const plain = await say(t, "I hold the door. Nobody gets past me."), whisper = await say(t, "/w gm Is the altar still glowing?"), roll = await say(t, "/r 2d12"), S = await t.system("sysmsg"), since = t.now();
  await ChatMessage.create({ content: S.sysLine("fa-shield-heart", "<b>Aveline</b> gains <b>Guard 5</b>.") }); const m = await t.until(() => t.messages(since).at(-1), { what: "the system's line" }), card = await t.until(() => t.$(".twod12.chat", t.cardEl(m)), { what: "the system's line in the chat" });
  await t.until(() => t.$(".dice-total", roll) && t.visible(t.$(".dice-total", roll)), { what: "the roll's total (.dice-total)", timeout: 8000 }); await t.sleep(200); return { plain, whisper, roll, card };
}
const PIECES = [["plain", "the name", ".message-header .message-sender"], ["plain", "the time", ".message-header :is(time, .message-timestamp)"], ["plain", "the line", ".message-content"], ["whisper", "a whisper's name", ".message-header .message-sender"], ["whisper", "a whisper's words", ".message-content"], ["roll", "the result", ".dice-total"], ["roll", "the formula", ".dice-formula"], ["whisper", "whom it is for", ".whisper-to"]];
const readChat = (t, at, talked) => { for (const [k, what, q] of PIECES) reads(t, `${at}${what}`, part(t, `message part: ${what}`, q, talked[k])); };
const shut = app => app?.close?.({ animate: false }), shutIt = (t, el) => shut(t.windowOf(el.id));
/** A window of Foundry's, open and drawn, and closed at the part's end. */
async function open(t, app, sel, what) { await app.render({ force: true }); const el = await t.until(() => { const e = app.element; return e?.isConnected && t.$(sel, e) ? e : null; }, { what: `${what} (${sel})`, timeout: 8000 }); t.onCleanup(() => shut(app)); await t.sleep(400); return el; }
const settings = async t => { const app = t.need(game.settings?.sheet, "Foundry's Configure Settings (game.settings.sheet)"), el = await open(t, app, "nav.tabs [data-tab]", "Configure Settings' list"); const core = t.$('nav.tabs [data-tab="core"]', el); if (core && !core.classList.contains("active")) { await t.click(core); await t.sleep(200); } return el; };
const sceneConfig = t => open(t, t.need(t.scene.sheet, "Configure Scene (the scene's sheet)"), "nav.tabs [data-tab]", "Configure Scene's tabs");
const PAGE = "<p>Two rows of broken pews lead to an altar of black stone.</p><h2>What the altar does</h2><ul><li>The candles wake first.</li></ul><table><thead><tr><th>Bell</th></tr></thead><tbody><tr><td>The Chieftain</td></tr></tbody></table>";
async function journal(t) {
  const e = await JournalEntry.create({ name: "The Ruined Chapel (test)", pages: [{ name: "The nave", type: "text", text: { content: PAGE, format: 1 } }] }); t.need(e, "a journal entry");
  const el = await open(t, e.sheet, "p", "the journal's page"); await t.until(() => pageIn(t, el), { what: "the page's own words in the journal's window", timeout: 8000 }); return el;
}
/** The page's text: what holds the paragraph written above, whatever Foundry calls it. */
const pageIn = (t, el) => t.$$("p", el).find(e => /Two rows of broken pews/.test(e.textContent) && t.visible(e))?.parentElement ?? null;
const JOURNAL = [["a paragraph", "p"], ["a heading", "h2"], ["a list", "li"], ["a table's head", "th"], ["a table's row", "td"]];
const readPage = (t, at, el) => { for (const [what, q] of JOURNAL) { const e = part(t, `journal page: ${what}`, q, pageIn(t, el)), c = t.contrast(e, MAP); reads(t, `${at}the journal, ${what}`, e); t.check(`${at}the journal, ${what}: no picture behind it`, !c.picture, t.css(e, "backgroundImage")); } };

/** Only the chosen tab or row is filled; the others have no fill, no line, no glow. The one under the mouse differs. */
async function tabs(t, name, el, horizontal = false) {
  const l = all(t, "nav.tabs [data-tab]", el); t.need(l.length > 1, `${name}: two tabs or more on the screen (nav.tabs [data-tab])`); const chosen = l.filter(e => e.classList.contains("active")), rest = l.filter(e => !chosen.includes(e));
  t.check(`${name}: the chosen tab is filled`, chosen.length >= 1 && chosen.every(e => filled(t, e)), chosen.map(e => `${t.text(e)} ${t.css(e, "backgroundColor")}`));
  t.equal(`${name}: no other tab has a fill, a line or a glow`, rest.filter(e => filled(t, e) || ["Top", "Right", "Bottom", "Left"].some(s => line(t, e, s).w) || t.css(e, "boxShadow") !== "none" || t.css(e, "textShadow") !== "none").map(e => `${t.text(e)}: ${t.css(e, "backgroundColor")}, ${t.css(e, "boxShadow")}`), []);
  for (const e of [chosen[0], ...rest.slice(0, 3)].filter(Boolean)) reads(t, `${name}, the tab ${t.text(e)}`, e);
  if (!horizontal && rest[0]) { const was = ground(t, rest[0]), ink = t.rgba(t.css(rest[0], "color")); await t.hover(rest[0]); const f = far(ground(t, rest[0]), was) + far(t.rgba(t.css(rest[0], "color")), ink); await t.unhover(rest[0]); t.check(`${name}: the tab under the mouse differs`, f >= 12, Math.round(f)); }
}
const saveOnly = (t, name, el) => {
  const save = part(t, `Save button in ${name}`, '.form-footer button[type="submit"]', el), l = all(t, "button, a.button", el).filter(b => !b.matches(".header-control, [data-tab], .ui-control") && !b.closest(".window-header"));
  t.equal(`${name}: only Save is filled with bronze`, l.filter(b => solidBronze(t, b)).map(b => t.text(b)), [t.text(save)]); reads(t, `${name}, Save`, save);
};
const FIELD = 'input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="image"], [type="file"], [type="hidden"]), select, textarea';
/** The best contrast of a tick box's marks (Foundry draws them as letters before or after the box; a plain box: its accent). */
const mark = (t, e) => { const l = ["::before", "::after"].filter(p => !["none", "normal", ""].includes(t.css(e, "content", p))).map(pseudo => t.contrast(e, { ...MAP, pseudo }).ratio); return l.length ? Math.max(...l) : t.contrast(e, { ...MAP, color: t.css(e, "accentColor") }).ratio; };
/** What a slider is painted with: Foundry's own variables where it has them, else the accent. */
const slider = (t, e) => { const l = ["--range-fill-color", "--range-thumb-background-color", "--range-track-color"].map(k => [k, t.css(e, k)]).filter(x => x[1]); return l.length ? l : [["accent-color", t.css(e, "accentColor")]]; };
function fields(t, name, el, seen) {
  for (const e of all(t, FIELD, el).slice(0, 6)) { seen.fields++; reads(t, `${name}, the field ${e.name || e.type || e.localName}`, e); }
  for (const e of [...all(t, ".form-group > label", el).slice(0, 6), ...all(t, ".form-group .hint", el).slice(0, 4)]) if (t.text(e)) reads(t, `${name}, "${t.text(e).slice(0, 30)}"`, e);
  for (const e of all(t, 'input[type="checkbox"]', el).filter(x => !x.disabled)) { const k = e.checked ? "ticked" : "empty"; if (seen[k]) continue; seen[k]++; const r = mark(t, e); if (e.checked) t.check(`${name}: a tick is seen, 3 to 1 or more`, r >= 3, r); else t.note(`${name}: an empty tick box, ${r} to 1`); }
  for (const e of all(t, 'input[type="range"]', el).slice(0, 1)) { seen.sliders++; for (const [k, v] of slider(t, e)) { const c = t.rgba(v); t.check(`${name}: the slider's ${k} is warm`, c[3] < 0.15 || !["blue", "purple", "orange"].includes(kind(c)), v); if (!/track/.test(k)) t.check(`${name}: the slider's ${k} is seen, 3 to 1 or more`, t.contrast(e, { ...MAP, color: v }).ratio >= 3, v); } }
}
/** Configure Scene keeps its sliders behind a tab: the first tab that shows one is opened. */
async function sliderTab(t, el, name, seen) { for (const b of all(t, "nav.tabs [data-tab]", el)) { if (seen.sliders) return; await t.click(b); await t.sleep(150); fields(t, name, el, seen); } t.need(seen.sliders, `a slider (input[type="range"]) in ${name}`); }
const head = (t, el, name) => part(t, `window head of ${name}`, ".window-header", el);
const report = async t => { const I = (await t.system("coreui")).coreUiInfo(); t.note(`names this Foundry lacks: ${I.namesNotInThisFoundry.join(", ") || "none"}; parts not on the page: ${I.partsNotOnThePage.join(", ") || "none"}`); return I; };

/* ---------------------------------------------------------------- the system's own windows with core.css on and off */
const PROPS = ["color", "backgroundColor", "backgroundImage", "borderTopColor", "borderTopWidth", "borderRadius", "boxShadow", "fontFamily", "fontSize", "width", "height", "accentColor", "outlineColor", "opacity"];
const snap = (t, root) => [root, ...t.$$("*", root)].filter(e => !e.closest("svg")).map(e => { const c = getComputedStyle(e); return { e, v: PROPS.map(p => c[p]) }; });
/**
 * What differs between two readings of the same elements. Left out and counted: a word that had Foundry's own ink or font (one the window never set) and now takes ours,
 * a line in its own word's color, and the size of a word whose font changed. The gallery's shoot-core.mjs leaves out the same.
 */
function changed(t, root, a, b) {
  const F = PROPS.indexOf("fontFamily"), C = PROPS.indexOf("color"), inks = ["--ui-ink", "--ui-gold", "--ui-mute", "--ui-faint", "--ui-rule-gold"].map(k => t.css(root, k)).filter(Boolean).map(v => hex(t.rgba(v))), out = []; let took = 0;
  t.equal("the same elements in both readings", b.map(x => x.e).length === a.length && b.every((x, i) => x.e === a[i].e), true);
  b.forEach((x, i) => PROPS.forEach((p, j) => {
    const was = a[i]?.v[j], now = x.v[j]; if (was === now || (/color/i.test(p) && t.rgba(was).join() === t.rgba(now).join())) return;
    const fine = (p === "fontFamily" && /^"?Source S/.test(now)) || (/color/i.test(p) && p !== "backgroundColor" && (inks.includes(hex(t.rgba(now))) || now === x.v[C])) || (["width", "height"].includes(p) && a[i].v[F] !== x.v[F]); if (fine) { took++; return; }
    out.push(`${x.e.localName}.${[...x.e.classList].slice(0, 3).join(".")} ${p}: ${String(was).slice(0, 40)} -> ${String(now).slice(0, 40)}`);
  })); return { out: [...new Set(out)].slice(0, 6), took };
}

/* ---------------------------------------------------------------- the menu, the sidebar */
async function menu(t) {
  ui.sidebar.changeTab("actors", "primary"); ui.sidebar.toggleExpanded(true); await t.sleep(400); const a = t.who("Aveline").world, row = await t.until(() => t.$(`#sidebar [data-entry-id="${a.id}"]`), { what: "Aveline in the list of actors (#sidebar [data-entry-id])" }); row.scrollIntoView?.({ block: "center" }); await t.frames(2);
  await t.rightClick(row); t.onCleanup(() => ui.context?.close?.({ animate: false })); const el = await t.until(() => { const m = t.$("#context-menu"); return m && t.visible(m) ? m : null; }, { what: "the menu on a right click (#context-menu)" }); await t.sleep(300);
  const l = [".context-item", "li"].map(q => all(t, q, el)).find(x => x.length > 1); t.need(l, "two entries or more in the menu (#context-menu .context-item)"); return { el, l };
}
/** Bronze lines at an element's left: its border, or its shadow. */
const seam = (t, e) => { const l = line(t, e, "Left"), s = t.css(e, "boxShadow"); return [...(l.w && bronze(l.c) ? [`a border ${hex(l.c)}`] : []), ...(s === "none" ? [] : colorsIn(t, s).filter(c => c[3] > 0.15 && bronze(c)).map(c => `a shadow ${hex(c)}`))]; };
const EDGE = ["#sidebar", "#sidebar-content"];

/* ---------------------------------------------------------------- everything on Light */
async function lightBars(t, look) {
  await still(t); await t.look(look); await t.theme("light"); const said = await talk(t);
  for (const k of ["plain", "whisper", "roll"]) light(t, `the ${k} message`, part(t, `${k} message's words`, ".message-content", said[k])); readChat(t, "the chat, ", said);
  for (const [name, q] of [["a scene control", off(CONTROL)], ["a tab of the sidebar", off(TAB)]]) { const e = part(t, name, q), c = ground(t, e); t.check(`${name}: a light panel`, t.luminance(c) >= 0.35, hex(c)); reads(t, `${name}, its icon`, icon(e), 3); }
  for (const [name, q] of [["a scene control that is on", CONTROL + ON], ["the sidebar's tab that is on", TAB + ON]]) { const e = part(t, name, q); t.check(`${name}: solid bronze`, solidBronze(t, e), hex(ground(t, e))); reads(t, `${name}, its icon`, icon(e), 3); }
  const scene = part(t, "scene shown", SCENE + ON); reads(t, "the scene's name", scene); if (look === "modern") light(t, "the scene shown", scene);
  light(t, "the players' box", part(t, "players' box", BOX)); light(t, "the writing tools", part(t, "writing tools (the menu over the message box)", TOOLS));
  const slot = await hotbar(t), sc = ground(t, slot); t.check("a hotbar slot: a light panel", t.luminance(sc) >= 0.3, hex(sc)); reads(t, "a hotbar slot's number", part(t, "hotbar slot's number", ".key", slot));
}
async function lightWindows(t, look) {
  await still(t); await t.look(look); await t.theme("light");
  const m = await menu(t); light(t, "the menu on a right click", m.l[0]); reads(t, "the menu's entry", m.l[0]); await ui.context?.close?.({ animate: false });
  const page = await journal(t); light(t, "the journal's page", part(t, "journal page: a paragraph", "p", pageIn(t, page))); readPage(t, "", page); await shutIt(t, page);
  for (const [name, get] of [["Configure Settings", settings], ["Configure Scene", sceneConfig]]) { const el = await get(t), seen = { fields: 0, ticked: 0, empty: 0, sliders: 0 }; reads(t, `${name}, its title`, part(t, "window title", ".window-title", el)); light(t, `${name}, a label`, part(t, `label in ${name}`, ".form-group > label", el)); for (const e of all(t, FIELD, el).slice(0, 3)) light(t, `${name}, a field`, e); fields(t, name, el, seen); t.need(seen.fields, `a field in ${name}`); await tabs(t, name, el); saveOnly(t, name, el); await shutIt(t, el); }
}
/** What the switch gives back: these parts' paint, as one text each. */
const paintOf = (t, els) => Object.fromEntries(Object.entries(els).map(([k, e]) => { const c = getComputedStyle(e); return [k, ["color", "backgroundColor", "backgroundImage", "borderTopColor", "borderBottomColor", "borderRadius", "boxShadow", "fontFamily"].map(p => c[p]).join(" | ")]; }));

export default {
  "core-ui-modern": {
    async setup(t) { await dress(); await t.spawn(AVE, { col: 8, row: 8, name: "Aveline" }); },
    parts: [
      { claim: "core-ui-modern#1", timeout: 45000, text: "the scene controls and the sidebar's tabs in Modern, dark: warm dark panels, thin lines, the one that is on in solid bronze with a light icon, told apart when faded", async run(t) {
        await t.openChat(); const his = parseFloat(t.css(t.$("#interface") ?? document.documentElement, "--ui-fade-opacity")), fades = [...new Set([0.5, ...(his > 0 && his < 1 ? [his] : [])])]; t.note(`Foundry's fade: ${his || "not said"}; read at ${fades.join(" and ")}`); await report(t);
        for (const [name, q, bar] of [["the scene controls", CONTROL, "#scene-controls"], ["the sidebar's tabs", TAB, null]]) {
          const on = part(t, `${name}: one that is on`, q + ON), no = part(t, `${name}: one that is off`, off(q)), c = ground(t, on), d = ground(t, no), ink = t.rgba(t.css(icon(on), "color"));
          t.check(`${name}: the one that is on is solid bronze`, solidBronze(t, on), hex(c)); t.check(`${name}: its icon is light`, t.luminance(ink) >= 0.6, hex(ink)); reads(t, `${name}, on`, icon(on), 3);
          dark(t, `${name}, off`, no); t.check(`${name}: the one that is off isn't bronze`, !solidBronze(t, no), hex(d)); reads(t, `${name}, off`, icon(no), 3); for (const e of [on, no]) thin(t, name, e);
          for (const f of fades) t.check(`${name}: on and off are told apart at an opacity of ${f}, 25 or more between the fills`, far(c, d) * f >= 25, Math.round(far(c, d) * f));
          t.equal(`${name}: nothing blue-black, purple or orange`, odd(t, bar ? t.$(bar) : on.closest("nav, menu") ?? on), []);
        }
      } },
      { claim: "core-ui-modern#1", text: "the scenes in Modern, dark: warm and dark, the one shown with a bronze line and unlike the others", async run(t) {
        const scene = part(t, "scene shown", SCENE + ON), others = all(t, off(SCENE)), l = line(t, scene, "Bottom"); dark(t, "the scene shown", scene); reads(t, "the scene's name", scene); thin(t, "the scene shown", scene); t.check("the scene shown has a bronze line", l.w > 0 && bronze(l.c), `${l.w} px ${hex(l.c)}`);
        if (others[0]) { dark(t, "another scene", others[0]); reads(t, "another scene's name", others[0]); t.check("the scene shown differs from another", far(ground(t, scene), ground(t, others[0])) + far(l.c, line(t, others[0], "Bottom").c) >= 40, `${hex(ground(t, scene))}, ${hex(ground(t, others[0]))}`); } else t.note("only one scene is in the list: no other to compare");
        t.equal("the scenes: nothing blue-black, purple or orange", odd(t, t.$("#scene-navigation")), []);
      } },
      { claim: "core-ui-modern#1", text: "the players and Foundry's hotbar in Modern, dark: warm dark panels, thin lines, words that read well", async run(t) {
        const box = part(t, "players' box", BOX); dark(t, "the players' box", box); thin(t, "the players' box", box); reads(t, "a player's name", part(t, "player in the box", "li", box)); t.equal("the players: nothing blue-black, purple or orange", odd(t, box), []);
        const slot = await hotbar(t); dark(t, "a hotbar slot", slot); thin(t, "a hotbar slot", slot); reads(t, "a hotbar slot's number", part(t, "hotbar slot's number", ".key", slot)); t.equal("the hotbar: nothing blue-black, purple or orange", odd(t, t.$("#hotbar")), []);
      } },
      { claim: "core-ui-modern#2", timeout: 45000, text: "the chat in Modern, dark: a line, a whisper and a roll are dark cards like the system's own, and read well", async run(t) {
        const s = await talk(t), ref = ground(t, s.card);
        for (const k of ["plain", "whisper", "roll"]) { const e = s[k], c = t.contrast(e, MAP), g = t.rgba(c.background); dark(t, `the ${k} message`, e); t.check(`the ${k} message: no parchment, no picture behind`, !c.picture && t.css(e, "backgroundImage") === "none", t.css(e, "backgroundImage")); t.check(`the ${k} message: the ground of the system's own card, 20 apart at most`, far(g, ref) <= 20, `${hex(g)}, the system's ${hex(ref)}`); t.equal(`the ${k} message: nothing blue-black, purple or orange`, odd(t, e), []); }
        readChat(t, "", s); for (const [k, q, px] of [["plain", ".message-content", 12], ["roll", ".dice-total", 14]]) { const n = parseFloat(t.css(word(t, part(t, `the ${k} message's words`, q, s[k])), "fontSize")); t.check(`the ${k} message: letters of ${px} px or more`, n >= px, n); }
      } },
      ...[["Configure Settings", settings], ["the journal", journal], ["Configure Scene", sceneConfig]].map(([name, get]) => ({ claim: "core-ui-modern#3", timeout: 45000, text: `${name} in Modern, dark: the head's bronze line, ${name === "the journal" ? "a page that reads well" : "fields, tick boxes, sliders and tabs that read well, only the chosen tab and Save filled"}`, async run(t) {
        await still(t); const el = await get(t), h = head(t, el, name), l = line(t, h, "Bottom"), seen = { fields: 0, ticked: 0, empty: 0, sliders: 0 };
        t.check(`${name}: the head has a bronze line`, l.w > 0 && bronze(l.c), `${l.w} px ${hex(l.c)}`); dark(t, `${name}: the head`, h); reads(t, `${name}: the title`, part(t, "window title", ".window-title", el));
        if (name === "the journal") { readPage(t, "", el); dark(t, "the journal's page", part(t, "journal page: a paragraph", "p", pageIn(t, el))); }
        else { fields(t, name, el, seen); await tabs(t, name, el); saveOnly(t, name, el); dark(t, `${name}: the window`, part(t, `label in ${name}`, ".form-group > label", el)); }
        t.equal(`${name}: nothing blue-black, purple or orange`, odd(t, el), []);
        if (name === "Configure Settings") for (const [k, what] of [["fields", "a field"], ["ticked", "a tick box that is on"]]) t.need(seen[k], `${what} in Configure Settings, Core`); if (name === "Configure Scene") await sliderTab(t, el, name, seen);
      } })),
      { claim: "core-ui-modern#4", timeout: 90000, text: "Aveline's sheet and 2d12 Settings are the same with Foundry's interface styled and not, in both looks: core.css changes nothing in them", async run(t) {
        await still(t); const T = await t.system("theme"), W = await t.system("settingswin"); t.onCleanup(() => T.applyCoreUi());
        for (const look of ["modern", "classic"]) {
          await t.look(look); const sheet = await t.sheet("Aveline"); await W.openSettingsWindow(); const win = (await t.window("twod12-settings")).element; await t.sleep(400);
          for (const [name, el] of [["Aveline's sheet", sheet], ["2d12 Settings", win]]) {
            T.applyCoreUi(true); await t.frames(2); const probe = part(t, "scene control", CONTROL), lit = t.css(probe, "backgroundColor") + t.css(probe, "backgroundImage") + t.css(probe, "borderTopColor"), b = snap(t, el); T.applyCoreUi(false); await t.frames(2);
            t.check(`${look}: the switch does change Foundry's own part`, t.css(probe, "backgroundColor") + t.css(probe, "backgroundImage") + t.css(probe, "borderTopColor") !== lit, lit); const a = snap(t, el); T.applyCoreUi(true); await t.frames(2);
            t.check(`${look}, ${name}: 40 elements or more were read`, a.length >= 40, a.length); const r = changed(t, el, a, b); t.equal(`${look}, ${name}: the same with it on and off`, r.out, []); if (r.took) t.note(`${look}, ${name}: ${r.took} words with no ink or font of their own take ours from Foundry's`);
          }
          await t.closeWindow("twod12-settings"); await t.closeWindow(t.who("Aveline").actor.sheet);
        }
      } },
      { claim: "core-ui-modern#look", kind: "look", timeout: 45000, text: "Modern, dark, at a glance: the bars, the chat and Configure Settings", question: "Olhe as barras, o chat e a janela de configurações do Foundry. Está tudo escuro e em tons quentes, sem nada azulado, laranja ou fora do lugar, e fácil de ler (até as caixinhas de marcar vazias)?",
        async run(t) { await t.look("modern"); await t.theme("dark"); await talk(t); const el = await settings(t); t.windowOf(el.id)?.setPosition?.({ left: 480, top: 70 }); await t.sleep(300); t.check("the window is on the screen", t.visible(el)); } }
    ]
  },

  "core-ui-classic": {
    async setup(t) { await dress(); await t.spawn(AVE, { col: 8, row: 8, name: "Aveline" }); await t.look("classic"); },
    parts: [
      { claim: "core-ui-classic#1", timeout: 45000, text: "the bars in Classic, dark: bronze edges, dark leather-brown plates, the one that is on in lit bronze", async run(t) {
        await still(t); await t.look("classic"); await t.openChat();
        for (const [name, q, words, bar] of [["the scene controls", CONTROL, 0, "#scene-controls"], ["the sidebar's tabs", TAB, 0, null], ["the scenes", SCENE, 1, "#scene-navigation"]]) {
          const on = part(t, `${name}: one that is on`, q + ON), no = words ? all(t, off(q))[0] : part(t, `${name}: one that is off`, off(q)), what = e => (words ? e : icon(e)), min = words ? 4.5 : 3;
          t.check(`${name}: the one that is on is bronze`, solidBronze(t, on), hex(ground(t, on))); reads(t, `${name}, on`, what(on), min); t.check(`${name}: lit from above, as the sheet's buttons`, /gradient\(/.test(t.css(on, "backgroundImage")), t.css(on, "backgroundImage"));
          if (no) { const l = line(t, no, "Top"); dark(t, `${name}, off`, no); t.check(`${name}, off: a bronze edge`, l.w > 0 && bronze(l.c), `${l.w} px ${hex(l.c)}`); reads(t, `${name}, off`, what(no), min); } else t.note("only one scene is in the list");
          t.equal(`${name}: nothing blue-black, purple or orange`, odd(t, bar ? t.$(bar) : on.closest("nav, menu") ?? on), []);
        }
        const slot = await hotbar(t), l = line(t, slot, "Top"); dark(t, "a hotbar slot", slot); t.check("a hotbar slot: a bronze edge", l.w > 0 && bronze(l.c), `${l.w} px ${hex(l.c)}`); reads(t, "a hotbar slot's number", part(t, "hotbar slot's number", ".key", slot)); t.equal("the hotbar: nothing blue-black, purple or orange", odd(t, t.$("#hotbar")), []);
      } },
      ...[["Configure Settings", settings], ["the journal", journal]].map(([name, get]) => ({ claim: "core-ui-classic#1", timeout: 45000, text: `${name} in Classic, dark: the sheet's leather and bronze rim, and ${name === "the journal" ? "a page that reads well" : "fields and tabs that read well"}`, async run(t) {
        await still(t); await t.look("classic"); const sheet = await t.sheet("Aveline"), leather = x => /url\([^)]*leather/.test(x), rim = e => t.css(e, "borderImageSource") || t.css(e, "borderImage"), ours = part(t, "sheet's head (the system's own)", ".window-header", sheet), el = await get(t), h = head(t, el, name);
        t.check("the sheet's own head is leather", leather(t.css(ours, "backgroundImage")), t.css(ours, "backgroundImage")); t.check(`${name}: the head is the sheet's leather`, leather(t.css(h, "backgroundImage")) && far(t.rgba(t.css(h, "backgroundColor")), t.rgba(t.css(ours, "backgroundColor"))) <= 6, `${t.css(h, "backgroundImage").slice(0, 90)} on ${t.css(h, "backgroundColor")}`);
        t.check(`${name}: the frame is the bronze rim`, /url\([^)]*rim/.test(rim(el)), rim(el)); reads(t, `${name}: the title`, part(t, "window title", ".window-title", el));
        if (name === "the journal") { readPage(t, "", el); dark(t, "the journal's page", part(t, "journal page: a paragraph", "p", pageIn(t, el))); } else { fields(t, name, el, { fields: 0, ticked: 0, empty: 0, sliders: 0 }); await tabs(t, name, el); saveOnly(t, name, el); }
        t.equal(`${name}: nothing blue-black, purple or orange`, odd(t, el), []);
      } })),
      { claim: "core-ui-classic#2", timeout: 45000, text: "the menu on a right click in Classic: the same paint, and the entry under the mouse stands out", async run(t) {
        await still(t); await t.look("classic"); const { el, l } = await menu(t); dark(t, "the menu", el); t.check("the menu has the windows' bronze rim", /url\([^)]*rim/.test(t.css(el, "borderImageSource") || t.css(el, "borderImage")), t.css(el, "borderImageSource") || t.css(el, "borderImage"));
        for (const e of l.slice(0, 3)) {
          const name = t.text(e), was = ground(t, e), ink = t.rgba(t.css(word(t, e), "color")); reads(t, `"${name}"`, e); await t.hover(e); const now = ground(t, e), lit = t.rgba(t.css(word(t, e), "color"));
          t.check(`"${name}" under the mouse: another fill, 15 apart or more`, far(now, was) >= 15, `${hex(was)}, then ${hex(now)}`); t.check(`"${name}" under the mouse: lighter words`, t.luminance(lit) > t.luminance(ink), `${hex(ink)}, then ${hex(lit)}`); reads(t, `"${name}" under the mouse`, e); dark(t, `"${name}" under the mouse`, e); await t.unhover(e); await t.sleep(50);
          t.check(`"${name}" once the mouse has left: as it was`, far(ground(t, e), was) < 2, hex(ground(t, e)));
        }
        t.equal("the menu: nothing grey, blue-black, purple or orange", odd(t, el, ["blue", "purple", "orange", "grey"]), []);
      } },
      { claim: "core-ui-classic#3", timeout: 45000, text: "Classic: the players' box over the HUD has a bronze edge, the writing tools are a leather strap, and nothing in them is grey or purple", async run(t) {
        await still(t); await t.look("classic"); await talk(t); const box = part(t, "players' box", BOX), sh = t.css(box, "boxShadow"), rim = colorsIn(t, sh === "none" ? "" : sh).filter(c => c[3] > 0.5 && bronze(c)), l = line(t, box, "Top");
        const good = [t.check("the players' box has a bronze edge", rim.length > 0 || (l.w > 0 && bronze(l.c)), `shadow ${sh}; border ${l.w} px ${hex(l.c)}`), dark(t, "the players' box", box), t.equal("the players' box: nothing grey, blue-black, purple or orange", odd(t, box, ["blue", "purple", "orange", "grey"]), [])]; reads(t, "a player's name", part(t, "player in the box", "li", box));
        if (good.includes(false)) t.note(`coreUi() says: ${(await t.system("coreui")).coreUiInfo().players.join("; ")}`); const hud = t.$("#twod12-hud"); if (!hud?.contains(box)) t.note("the players' box isn't inside the HUD now");
        const tools = part(t, "writing tools (the menu over the message box)", TOOLS), c = ground(t, tools); t.check("the writing tools are a strap: brown, lit from above", warm(c) && chroma(c) >= 15 && t.luminance(c) <= 0.06 && /gradient\(/.test(t.css(tools, "backgroundImage")), `${hex(c)}, ${t.css(tools, "backgroundImage").slice(0, 80)}`);
        const btns = all(t, "button", tools); t.need(btns.length, "a button in the writing tools (.editor-menu button)"); for (const b of btns.slice(0, 5)) reads(t, `the writing tool ${t.text(b) || "with an icon"}`, t.text(b) ? b : icon(b), t.text(b) ? 4.5 : 3);
        t.equal("the writing tools: nothing grey, blue-black, purple or orange", odd(t, tools, ["blue", "purple", "orange", "grey"]), []);
        const host = part(t, "message box", "#chat-message"), hc = t.rgba(t.css(host, "backgroundColor")); t.check("no black strip under the tools", hc[3] < 0.5 || t.luminance(hc) >= 0.008, t.css(host, "backgroundColor"));
      } },
      { claim: "core-ui-classic#4", text: "Classic: no bronze line at the screen's edge with the sidebar closed, nor beside the chat; one beside the list of actors", async run(t) {
        await still(t); await t.look("classic"); const lines = () => EDGE.flatMap(q => seam(t, t.need(t.$(q), `Foundry's sidebar (${q})`)).map(x => `${q}: ${x}`)), closed = () => !t.need(t.$("#sidebar-content"), "Foundry's sidebar (#sidebar-content)").classList.contains("expanded");
        ui.sidebar.changeTab("actors", "primary"); ui.sidebar.toggleExpanded(true); await t.until(() => !closed(), { what: 'the open sidebar (#sidebar-content with the class "expanded")' }); await t.sleep(300); const open1 = lines(); t.check("the Actors tab: a bronze line beside the list", open1.length > 0, `${t.css("#sidebar-content", "boxShadow")}; the element's classes: ${t.$("#sidebar-content").className}`);
        ui.sidebar.toggleExpanded(false); await t.until(closed, { what: 'the closed sidebar (#sidebar-content without the class "expanded")' }); await t.sleep(500); t.equal("the closed sidebar: no bronze line", lines(), []);
        ui.sidebar.toggleExpanded(true); await t.until(() => !closed(), { what: "the sidebar open again" }); await t.sleep(300); t.equal("the Actors tab opened again: the same line", lines(), open1);
        ui.sidebar.changeTab("chat", "primary"); await t.sleep(300); t.equal("the chat: no bronze line", lines(), []);
      } },
      { claim: "core-ui-classic#look", kind: "look", timeout: 45000, text: "Classic, dark, at a glance: the bars and a journal page beside Aveline's sheet", question: "Compare as barras do Foundry e a janela do diário com a ficha da Aveline, ao lado. Têm o mesmo bronze e o mesmo couro, e a página do diário está fácil de ler?",
        async run(t) { await t.look("classic"); await t.theme("dark"); await t.openChat(); const el = await journal(t); t.windowOf(el.id)?.setPosition?.({ left: 470, top: 70, width: 480, height: 560 }); await t.sheet("Aveline"); t.who("Aveline").actor.sheet.setPosition?.({ left: 960, top: 70 }); await t.sleep(400); t.check("both windows are on the screen", t.visible(el) && t.visible(t.who("Aveline").actor.sheet.element)); } }
    ]
  },

  "core-ui-switch": {
    async setup(t) { await dress(); await t.spawn(AVE, { col: 8, row: 8, name: "Aveline" }); },
    parts: [
      ...["Modern", "Classic"].flatMap(look => [
        { claim: "core-ui-switch#1", timeout: 60000, text: `both of Foundry's schemes on Light, in ${look}: the chat's messages, the bars and the writing tools are light panels with dark words`, async run(t) { await lightBars(t, look.toLowerCase()); } },
        { claim: "core-ui-switch#1", timeout: 60000, text: `both of Foundry's schemes on Light, in ${look}: the menu, a journal page, Configure Settings and Configure Scene are light panels with dark words`, async run(t) { await lightWindows(t, look.toLowerCase()); } }]),
      { claim: "core-ui-switch#2", timeout: 90000, text: "Style Foundry's interface off: Foundry's own look at once, the messages in parchment too; the 2d12 sheet and card keep theirs; on again, all returns", async run(t) {
        await still(t); await t.look("modern"); await t.theme("dark"); const s = await talk(t), win = await settings(t), sheet = await t.sheet("Aveline"); await hotbar(t).catch(() => null); await t.sleep(300);
        // found anew at each reading (a window may be drawn again when a setting changes); what this Foundry doesn't have is named at the end
        const where = { "a scene control that is on": [CONTROL + ON], "a scene control": [off(CONTROL)], "the sidebar's tab that is on": [TAB + ON], "the scene shown": [SCENE + ON], "the players' box": [BOX], "a hotbar slot": [SLOT], "the writing tools": [TOOLS], "a message": [".message-content", s.plain, 1], "a whisper": [".message-content", s.whisper, 1], "a roll's total": [".dice-total", s.roll], "a window's head": [".window-header", win], "the Save button": ['.form-footer button[type="submit"]', win] };
        const found = () => Object.fromEntries(Object.entries(where).map(([k, [q, root, whole]]) => [k, all(t, q, root)[0] && (whole ? root : all(t, q, root)[0])]).filter(e => e[1])), missing = Object.keys(where).filter(k => !found()[k]), read = () => paintOf(t, found());
        const on = read(), a = snap(t, sheet), c = snap(t, s.card), scheme = e => ["themed", "theme-dark", "theme-light"].filter(k => e.classList.contains(k)).join(" "), styled = scheme(s.plain), t0 = t.now();
        const done = t.setting("styleFoundry", false); await t.until(() => !document.documentElement.classList.contains("twod12-core"), { what: "the switch off on the page (html without twod12-core)" }); t.check("it is off within 3 seconds, with no reload", t.now() - t0 < 3000, Math.round(t.now() - t0)); await done; await t.frames(3);
        const no = read(); t.equal("every part is painted otherwise than with it on", Object.keys(on).filter(k => no[k] === on[k]), []);
        const kept = (what, root, was) => t.equal(`${what} keeps its look`, changed(t, root, snap(t, root), was).out, []); kept("Aveline's sheet", sheet, a); kept("the system's card", s.card, c);
        const fresh = await say(t, "Drawn with the switch off."), g = t.contrast(fresh, MAP); t.check("Foundry's message is light, its parchment", t.luminance(t.rgba(g.background)) >= 0.35 || g.picture, `${g.background}${g.picture ? ", a picture" : ""}`);
        t.equal("a message drawn before has the scheme that Foundry gives one drawn now", scheme(s.plain), scheme(fresh)); t.equal("and its paint", paintOf(t, { m: s.plain }).m, paintOf(t, { m: fresh }).m); t.check("that scheme isn't the one it had styled", scheme(s.plain) !== styled, styled);
        await t.setting("styleFoundry", true); await t.frames(3); const back = read(); t.equal("on again: every part as before", Object.keys(on).filter(k => back[k] !== on[k]).map(k => `${k}: ${on[k]} -> ${back[k]}`), []);
        t.need(!missing.length, `these parts of Foundry's on the screen: ${missing.map(k => `${k} (${where[k][0]})`).join(", ")}`);
      } },
      { claim: "core-ui-switch#look", kind: "look", timeout: 45000, text: "Light, in Classic, at a glance: the bars, the chat and Configure Settings", question: "Agora no claro. As barras, o chat e a janela de configurações do Foundry estão claros, com letras escuras fáceis de ler? (A faixa do título da janela é de couro escuro mesmo.)",
        async run(t) { await t.look("classic"); await t.theme("light"); await talk(t); const el = await settings(t); t.windowOf(el.id)?.setPosition?.({ left: 480, top: 70 }); await t.sleep(300); t.check("the window is on the screen", t.visible(el)); } }
    ]
  }
};
