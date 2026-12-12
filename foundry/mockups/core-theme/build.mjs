// The core theme mockup (Lucas, 2026-12-12: "test the waters" on restyling Foundry's own interface). Mockup only; nothing in the system changes.
//   node foundry/mockups/core-theme/build.mjs   ->   index.html   (then: node shots.cjs for the three screenshots)
// Our surfaces (the chat card, the one-line message, the combat strip) are drawn by the system's own functions with its real stylesheets.
// Foundry's own parts are drawn by hand (approximate: V14's layout and its dark look), then reskinned by after.css (only --ui-* tokens).
import { writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { ICONS } from "../npc-hud-icons.mjs";
import { SIGNIKA } from "../npc-hud-signika.mjs";

const here = f => fileURLToPath(new URL(f, import.meta.url));
const ic = n => { const [vb, d] = ICONS[n] ?? ICONS["circle-info"]; return `<svg class="ic" viewBox="${vb}" aria-hidden="true"><path d="${d}"/></svg>`; };
const FA = html => html.replace(/<i class="fa-solid fa-([a-z0-9-]+)([^"]*)"([^>]*)><\/i>/g, (m, n, rest, attrs) => (ICONS[n] ? `<i class="${rest.trim()}" data-ic="${n}"${attrs}>${ic(n)}</i>` : m));
const art = f => `data:image/webp;base64,${execFileSync("python3", ["-c", "import sys,io,base64;from PIL import Image;im=Image.open(sys.argv[1]).convert('RGB');im.thumbnail((96,96));b=io.BytesIO();im.save(b,'WEBP',quality=80);sys.stdout.write(base64.b64encode(b.getvalue()).decode())", here(`../../twod12/art/${f}`)], { encoding: "utf8" })}`;
const css = f => readFileSync(here(`../../twod12/styles/${f}`), "utf8").replace(/url\("\.\.\/fonts\/[^"]+"\)[^;,]*/g, "local(none)");
const font = (fam, file, weight, style = "normal") => `@font-face { font-family: "${fam}"; font-weight: ${weight}; font-style: ${style}; src: url(data:font/woff2;base64,${readFileSync(here(`../../twod12/fonts/${file}`)).toString("base64")}) format("woff2"); }`;
const FONTS = [
  ...Object.entries(SIGNIKA).map(([w, d]) => `@font-face { font-family: "Signika"; font-weight: ${w}; font-style: normal; src: url(data:font/woff2;base64,${d}) format("woff2"); }`),
  font("Source Sans 3", "source-sans-3.woff2", "200 900"), font("Source Serif 4", "source-serif-4.woff2", "200 900")
].join("\n");
const SYSTEM_CSS = ["system.css", "theme.css", "tokens.css", "primitives.css", "cards-chat.css", "chrome.css"].map(css).join("\n");

/* ------------------------------------------------------------------ our surfaces (the system's functions) */
const CC = await import("../../twod12/module/chatcards.mjs"), RL = await import("../../twod12/module/roll.mjs"), HV = await import("../../twod12/module/hudview.mjs");
const D = f => ({ faces: f, total: CC.dieValue(f), first: f[0] });
const row = (d1, d2, total, dc) => ({ name: "Orc Warrior", uuid: "t1", total, dc, dcLabel: "AD", d1, d2, boonFaces: [], baneFaces: [], sources: [], mods: [{ v: 2, label: "Weapon" }], ...(() => { const x = RL.keepDice([D(d1), D(d2)], "", total - CC.dieValue(d1) - CC.dieValue(d2), dc); return { tier: x.tier, base: x.base, crit: x.crit, doubles: x.doubles }; })() });
const IMG = { aveline: art("pcs/aveline.png"), durgan: art("pcs/durgan.png"), kaela: art("pcs/kaela.webp"), sylwen: art("pcs/sylwen.webp"), orc: art("npcs/orc-warrior.png"), ogre: art("npcs/ogre-chieftain.png"), goblin: art("npcs/goblin-sneak.png") };
const trash = `<a class="message-delete" aria-label="Delete">${ic("trash")}</a>`;
const meta = ago => `<span class="message-metadata"><time>${ago}</time>${trash}</span>`;
// the system's message: Foundry's box hidden (.tw-framed), the token's image, the name, the time and the trash in the card's top line (module/chatframe.mjs)
const attackHtml = FA(CC.attackCardHtml({ kind: "attack", name: "Smite", freq: "round", cost: "2 AP", traitsHtml: "", tline: { targets: "One creature", dist: "Weapon", names: ["Orc Warrior"] }, hasDamage: true, rows: [row([4], [9], 15, 13)] }))
  .replace(/(<div class="cc-card[^>]*>)/, `$1<div class="tw-top"><span class="tw-who"><img src="${IMG.aveline}" alt=""><b>Aveline</b></span>${meta("2m ago")}</div>`);
const ourCard = `<li class="chat-message message tw-framed"><div class="message-content"><div class="twod12 chat cc">${attackHtml}</div></div></li>`;
const ourLine = `<li class="chat-message message tw-framed twod12-bare"><div class="message-content"><div class="twod12 chat sysline apguard"><i data-ic="shield-heart">${ic("shield-heart")}</i><span><b>Aveline</b> gains <b>Guard 5</b> <small>(1d8 + 2 = 5)</small>.</span></div></div></li>`;

// the combat strip (module/carousel.mjs's markup, v0.0.718: the Round and the GM's buttons in the bookend)
const marks = (ap, strikes = 0) => HV.marksHtml({ ap, max: 3, slowed: 0, rap: 1, rapMax: 1, strikes, showStrikes: true });
const plate = (c, i) => `<div class="tp ${i === 0 ? "act" : ""} d${c.d < 0 ? "m1" : "1"}" style="--tcc:transparent"><div class="tp-band">${i === 0 ? "Acting" : c.d < 0 ? "Foe" : "Ally"}</div><div class="tp-por"><img src="${c.img}" alt=""><span class="tp-seal">${c.init}</span></div><div class="tp-name">${c.name}</div><div class="tp-marks ${i === 0 ? "turn" : "react"}">${marks(c.ap, c.sk ?? 0)}</div>${i === 0 ? `<div class="tp-move"><span>Move</span> <b>6</b> sq</div><div class="tp-act-btns"><button type="button" class="tp-swap">${ic("right-left")} Swap</button><button type="button" class="tp-next">Next ${ic("forward-step")}</button></div>` : ""}</div>`;
const tcBtn = (k, icon, label = "", cls = "") => `<button type="button" class="tc-btn${cls ? ` ${cls}` : ""}" data-tc="${k}">${ic(icon)}${label ? ` ${label}` : ""}</button>`;
const COMBAT = [
  { name: "Aveline", img: IMG.aveline, init: 19, d: 1, ap: 1, sk: 1 }, { name: "Orc Warrior", img: IMG.orc, init: 17, d: -1, ap: 3 }, { name: "Durgan", img: IMG.durgan, init: 15, d: 1, ap: 3 },
  { name: "Ogre Chieftain", img: IMG.ogre, init: 14, d: -1, ap: 3 }, { name: "Kaela", img: IMG.kaela, init: 12, d: 1, ap: 3 }
];
const strip = `<div id="twod12-carousel"><div class="tp-wrap"><div class="tc-list tp-list"><div class="tp-bookend"><div class="tp-bk-rnd"><small>Round</small><b>2</b></div><div class="tp-bk-btns">${tcBtn("prev", "caret-left")}${tcBtn("reset", "rotate-left")}${tcBtn("end", "ban", "End", "wide")}</div></div>${COMBAT.map(plate).join("")}</div></div></div>`;

/* ------------------------------------------------------------------ Foundry's own parts (by hand, approximate: V14's layout) */
const ctl = (icon, on = false) => `<li><button type="button" class="control ui-control${on ? " active" : ""}"${on ? ' aria-pressed="true"' : ""}>${ic(icon)}</button></li>`;
const sceneControls = `<aside class="scene-controls"><menu class="scene-controls-layers">${[["user", 1], ["ruler-combined"], ["map"], ["pencil"], ["bullseye"], ["lightbulb"], ["volume-high"], ["note-sticky"]].map(([i, on]) => ctl(i, !!on)).join("")}</menu><menu class="scene-controls-tools">${[["arrow-pointer", 1], ["crosshairs"], ["ruler-combined"], ["eye-slash"], ["shield-halved"]].map(([i, on]) => ctl(i, !!on)).join("")}</menu></aside>`;
const sceneNav = `<nav class="scene-navigation"><button type="button" class="ui-control nav-toggle">${ic("caret-left")}</button><menu class="scene-navigation-menu"><li class="scene ui-control active"><span class="scene-name">Ruined Chapel</span><ul class="scene-players"><li style="--pc:#cc6633">A</li><li style="--pc:#3d9970">D</li><li style="--pc:#4a7fd1">K</li></ul></li><li class="scene ui-control"><span class="scene-name">Forest Road</span></li></menu></nav>`;
const players = `<aside class="players"><h3 class="players-title">${ic("users")} Players</h3><ol class="players-list">${[["Lucas [GM]", "#c9a227"], ["Ana [Aveline]", "#cc6633"], ["Davi [Durgan]", "#3d9970"], ["Kim [Kaela]", "#4a7fd1"]].map(([n, c]) => `<li class="player"><span class="player-active" style="--pc:${c}"></span><span class="player-name">${n}</span></li>`).join("")}</ol></aside>`;
const slot = (n, icon) => `<li class="slot${icon ? " full" : ""}"><span class="key">${n % 10}</span>${icon ? ic(icon) : ""}</li>`;
const hotbar = `<aside class="hotbar"><div class="hotbar-controls"><button type="button" class="ui-control">${ic("volume-high")}</button><button type="button" class="ui-control">${ic("lock-open")}</button></div><menu class="action-bar">${["dice-d20", "campground", "heart-pulse", "hourglass-half", null, null, null, null, null, null].map((i, k) => slot(k + 1, i)).join("")}</menu><div class="hotbar-controls page"><button type="button" class="ui-control">${ic("chevron-up")}</button><span class="page-number">1</span><button type="button" class="ui-control">${ic("chevron-down")}</button></div></aside>`;

const coreMsg = (who, ago, body, cls = "") => `<li class="chat-message message ${cls}"><header class="message-header"><h4 class="message-sender">${who}</h4>${meta(ago)}</header><div class="message-content">${body}</div></li>`;
const diceRoll = `<div class="dice-roll"><div class="dice-result"><div class="dice-formula">2d12 + 3</div><h4 class="dice-total">17</h4></div></div>`;
const chatForm = `<form class="chat-form"><div class="chat-controls"><div class="roll-privacy">${["users", "user", "eye-slash", "lock"].map((i, k) => `<button type="button" class="ui-control${k === 0 ? " active" : ""}"${k === 0 ? ' aria-pressed="true"' : ""}>${ic(i)}</button>`).join("")}</div><div class="control-buttons"><button type="button" class="ui-control">${ic("scroll")}</button><button type="button" class="ui-control">${ic("trash")}</button></div></div><div class="chat-message-input" role="textbox"><span class="ph">Enter message</span></div></form>`;
const tabs = [["comments", 1], ["hand-fist"], ["map"], ["users"], ["suitcase"], ["book-open"], ["table-list"], ["layer-group"], ["music"], ["book-atlas"], ["gear"]];
const sidebar = `<div class="sidebar"><nav class="sidebar-tabs"><menu>${tabs.map(([i, on]) => `<li><button type="button" class="ui-control${on ? " active" : ""}"${on ? ' aria-pressed="true"' : ""}>${ic(i)}</button></li>`).join("")}<li class="collapse"><button type="button" class="ui-control">${ic("caret-right")}</button></li></menu></nav><div class="sidebar-content"><section class="chat-sidebar"><ol class="chat-log">${coreMsg("Lucas", "4m ago", "The chapel door gives way. Three shapes turn toward the light.")}${coreMsg("Kim", "3m ago", diceRoll, "roll")}${ourCard}${ourLine}${coreMsg("Davi", "Now", "I'll hold the doorway so Kaela can get behind the ogre.")}</ol>${chatForm}</section></div></div>`;

const cbt = (c, i) => `<li class="combatant${i === 0 ? " active" : ""}"><img class="token-image" src="${c.img}" alt=""><div class="token-name"><strong class="name">${c.name}</strong><div class="combatant-controls">${ic("eye-slash")}${ic("skull")}${i === 1 ? `<span class="on">${ic("crosshairs")}</span>` : ic("crosshairs")}</div></div><div class="token-initiative"><span>${c.init}</span></div></li>`;
const win = (cls, icon, title, body, style) => `<div class="application ${cls}" style="${style}"><header class="window-header"><i class="window-icon">${ic(icon)}</i><h1 class="window-title">${title}</h1><button type="button" class="header-control">${ic("ellipsis-vertical")}</button><button type="button" class="header-control">${ic("xmark")}</button></header><section class="window-content">${body}</section></div>`;
const tracker = win("sidebar-popout combat-sidebar", "hand-fist", "Combat Tracker", `<header class="combat-tracker-header"><div class="encounter-controls"><button type="button" class="inline-control">${ic("dice-d20")}</button><button type="button" class="inline-control">${ic("arrows-rotate")}</button><strong class="encounter-title">Round 2</strong><button type="button" class="inline-control">${ic("users")}</button><button type="button" class="inline-control">${ic("gear")}</button></div></header><ol class="combat-tracker">${COMBAT.map(cbt).join("")}</ol><nav class="combat-controls"><button type="button" class="inline-control">${ic("caret-left")}</button><button type="button" class="combat-control-lg">${ic("xmark")} End Combat</button><button type="button" class="inline-control">${ic("caret-right")}</button></nav>`, "left:872px;top:176px;width:300px;height:384px");

const check = on => `<span class="checkbox${on ? " checked" : ""}" role="checkbox"></span>`;
const group = (label, field, hint) => `<div class="form-group"><label>${label}</label><div class="form-fields">${field}</div><p class="hint">${hint}</p></div>`;
const select = v => `<span class="select" role="combobox">${v}${ic("chevron-down")}</span>`;
const range = (pct, v) => `<span class="range"><span class="track"><span class="fill" style="width:${pct}%"></span><span class="thumb" style="left:${pct}%"></span></span><span class="range-value">${v}</span></span>`;
const settings = win("settings-config", "gear", "Configure Settings", `<aside class="sidebar-nav"><div class="search"><span class="input">${ic("eye")}<span class="ph">Search settings</span></span></div><nav class="tabs"><button type="button" class="active">${ic("gear")} Core <span class="count">[24]</span></button><button type="button">${ic("dice-d20")} 2d12 <span class="count">[11]</span></button><button type="button">${ic("book-atlas")} Modules <span class="count">[6]</span></button></nav><button type="button" class="reset-all">${ic("rotate-left")} Reset Defaults</button></aside><div class="settings-body"><h2 class="settings-heading">Core Settings</h2><div class="scrollable">${[
  group("Language Preference", select("English"), "The language of the interface. A change needs a reload."),
  group("Color Scheme: Interface", select("Dark"), "The sidebar, the controls, the hotbar and the chat. The 2d12 theme follows it."),
  group("Font Size", range(44, "5"), "The base size of the interface's text."),
  group("Enable Chat Bubbles", check(true), "Show what a token says in a bubble above it."),
  group("Pan to Token Speaker", check(false), "Move the view to the token that speaks in a bubble."),
  group("Maximum Framerate", `<span class="input num">60</span>`, "The canvas draws at most this many frames each second.")
].join("")}</div><footer class="form-footer"><button type="button">${ic("rotate-left")} Reset Defaults</button><button type="button" class="default">${ic("check")} Save Changes</button></footer></div>`, "left:138px;top:176px;width:700px;height:520px");

const tok = (img, x, y, foe) => `<span class="tok${foe ? " foe" : ""}" style="left:${x}px;top:${y}px"><img src="${img}" alt=""></span>`;
const board = `<div class="board"><span class="room" style="left:150px;top:100px;width:900px;height:600px"></span><span class="room in" style="left:200px;top:150px;width:800px;height:500px"></span>${tok(IMG.durgan, 850, 700)}${tok(IMG.kaela, 950, 750)}${tok(IMG.sylwen, 1050, 700)}${tok(IMG.aveline, 1150, 650)}${tok(IMG.orc, 1150, 750, 1)}${tok(IMG.goblin, 100, 600, 1)}</div>`;

const screen = (id, cls) => `<div class="fv ${cls}" id="${id}">${board}${sceneControls}${sceneNav}${strip}${settings}${tracker}${players}${hotbar}${sidebar}</div>`;

const page = `<!DOCTYPE html>
<html lang="en" class="twod12-type">
<head>
<meta charset="utf-8">
<title>2d12: Foundry's own interface, restyled (mockup)</title>
<meta name="viewport" content="width=1640">
<style>${FONTS}</style>
<style>/* the system's real stylesheets (our surfaces) */
${SYSTEM_CSS}</style>
<style>/* the page, Foundry's layout (never changed) and Foundry's own dark look (approximate) */
${readFileSync(here("core.css"), "utf8")}</style>
<style id="core-theme">/* THE PROPOSAL: the reskin, only --ui-* tokens */
${readFileSync(here("after.css"), "utf8")}</style>
</head>
<body>
<main class="pg">
<h1>Foundry's own interface, restyled</h1>
<p class="lead">A mockup, nothing is built. Today the system styles its sheets, chat cards, combat strip, dock, token HUD and windows; everything else on screen is plain Foundry. Below: the same screen as it is today, then with Foundry's own parts in the system's colors and type, dark and light. Only colors, fonts, borders and corners change: every part keeps Foundry's place and size. Foundry's parts are drawn by hand here, so "today" is an approximation of V14.</p>
<nav class="jump"><a href="#s-before">Today</a><a href="#s-dark">Restyled, dark</a><a href="#s-light">Restyled, light</a></nav>

<section id="s-before"><h2>Today <span>plain Foundry around our surfaces</span></h2>
<p>Ours: the combat strip at the top, Aveline's Smite card and the Guard line in the chat. Foundry's: the scene controls and scenes (top left), the players and the hotbar (bottom), the sidebar's tabs, the chat's other messages and its input, the Combat Tracker (popped out of the sidebar) and Configure Settings. Two palettes and two typefaces share the screen.</p>
${screen("before", "theme-dark core")}</section>

<section id="s-dark"><h2>Restyled, dark <span>the same screen, the system's tokens</span></h2>
<p>Foundry's blue-black panels become the system's warm dark surfaces, Signika becomes Source Sans 3, the orange highlight becomes the bronze accent, corners go from 6 px to the system's 3 px. A window's head takes the band and bronze rule the system's own windows have.</p>
${screen("after-dark", "theme-dark core after")}</section>

<section id="s-light"><h2>Restyled, light <span>when Foundry's color scheme is Light</span></h2>
<p>The same rules with the light tokens. There is no setting: it follows Foundry's Interface color scheme, as the chat cards already do.</p>
${screen("after-light", "theme-light core after")}</section>
</main>
</body>
</html>
`;
writeFileSync(here("index.html"), page);
console.log("index.html", Math.round(page.length / 1024), "KB; after.css", readFileSync(here("after.css"), "utf8").split("\n").length, "lines");
