// The Classic look: one stylesheet laid over the real ones (build.mjs writes css/classic.css). Mockup only.
// Third pass: the bronze edge is a flat forged bar, the leather drawn creases (no noise left), one line under each block; in light only the title bar is leather.
// Classic = painted-sheet's A (today's layout and flat grounds, a slim drawn bronze edge, a leather title bar and name plate, bevelled cost buttons,
// cut Frequency gems) plus, from its B: the pools as glass tubes with the heart and the brain, AP as gems in bronze sockets, Rally as coins,
// painted icons on the Attribute and Modifier tiles and on the tabs. One sheet of rules serves dark and light; the chat card and the HUD follow.
import fs from "node:fs";
import { svgOf, uri, TABS, TAB_ORDER } from "./icons.mjs";
import * as K from "./kit.mjs";
const APP = ".twod12-type .mk-win .application.twod12-actor", P = `${APP} .twod12.sheet.pcs.ps2`, L = "body.theme-light", LP = `html.twod12-type body.theme-light .mk-win .application.twod12-actor.theme-light .twod12.sheet.pcs.ps2`;
const dmg = k => uri(fs.readFileSync(new URL(`../../twod12/icons/damage/${k}.svg`, import.meta.url), "utf8").replace(/\s+width="96" height="96"/, ""));
const LH = K.leather(4), LEATHER = `${uri(LH.svg)} 0 0 / ${LH.w}px ${LH.h}px`;
const raised = (hi, lo, out = "#0b0806") => `inset 1px 1px 0 ${hi}, inset -1px -1px 0 ${lo}, 0 0 0 1px ${out}`;
const FACETS = "conic-gradient(from -45deg, rgba(255,255,255,.22) 0 25%, rgba(0,0,0,.72) 0 50%, rgba(0,0,0,.38) 0 75%, rgba(255,255,255,.58) 0)";
const HDR = "html.twod12-type body .mk-win .application.twod12-actor > header.window-header";
const GEM = { ap: ["#3f6fd0", "#a9c8ff", "#1f3f96", "#0a163d"], gold: ["#d9a62c", "#ffe9a0", "#8a5d0c", "#2c1a02"] };
const INK = "#efe6d5";
// the liquid: a lit surface line, one short hard highlight at its left end, a dark belly. Nothing is drawn past the liquid.
const LIQ = "linear-gradient(rgba(255,255,255,.7), rgba(255,255,255,.7)) 4px 3px / min(55%, 22px) 2px no-repeat, linear-gradient(180deg, rgba(255,235,225,.75) 0 1.5px, rgba(255,255,255,.08) 1.5px 6px, rgba(0,0,0,.4) 6px)";
const cap = { l: uri(K.cap("bronze", 2)), r: uri(K.cap("bronze", 5, true)) };

export const SHEET = `/* Mockup only: the Classic look on the PC sheet. Written by build.mjs from classic.mjs. */
${K.frameCss("slim", 21)}
${APP} { border-radius: 0; border: 0; box-shadow: 0 0 0 1px #000; }
/* The title bar and the name plate: dark leather in both themes, light ink on it. The "important" is the mockup's only one (Foundry's own title bar rule wins otherwise). */
${HDR} { background: ${LEATHER}, #2a1b10 !important; color: ${INK}; border-bottom: 1px solid #000; box-shadow: inset 0 1px 0 rgba(255,255,255,.1), inset 0 -6px 6px -5px rgba(0,0,0,.6); }
${HDR} .window-title, ${HDR} .mk-x { color: ${INK}; }
/* The name plate: leather in dark (one line under it: the plate's own); in light it stays today's cream plate, so only the title bar is leather */
body.theme-dark ${P} .ps2-plate { background: ${LEATHER}, #261a11; box-shadow: inset 0 1px 0 rgba(255,255,255,.08), inset 0 -8px 8px -6px rgba(0,0,0,.55); }
${LP} .ps2-plate { box-shadow: none; }
${P} .ps2-plate * { opacity: 1; }
/* The open tab: a raised plate; the others stay on the ground. Painted icons on all ten. */
${P} .ps-tabs .tabbtn.active, ${P} .ps-tabs .tabbtn.active:first-child { border-color: #c9a45a #7a5a22 transparent #c9a45a; box-shadow: inset 1px 0 0 rgba(255,255,255,.08), inset -2px 0 0 rgba(0,0,0,.35); }
${TAB_ORDER.map((k, i) => `${P} .ps-tabs .tabbtn:nth-child(${i + 1}) i.mk-ti { background-image: ${uri(svgOf(k, TABS))}; }`).join("\n")}
${P} .ps-tabs .tabbtn i.mk-ti { width: 22px; height: 22px; background-size: 100% 100%; } ${P} .ps-tabs .tabbtn i.mk-ti svg { display: none; }
/* Attribute and Modifier tiles: a painted icon (28 px) above the label */
${["body", "mind", "appeal", "instinct", "weapon", "power", "signature"].map((k, i) => `${P} .ps2-tiles > .ps2-tile:nth-child(${i + 1}) { background-image: ${uri(svgOf(k))}; }`).join("\n")}
${P} .ps2-tiles > .ps2-tile { background-repeat: no-repeat; background-position: 50% 3px; background-size: 28px 28px; padding-top: 31px; padding-bottom: 2px; }
${P} .ps2-tiles { padding-top: 4px; padding-bottom: 5px; }
/* Cost buttons: a bronze plate, lit edge top and left, dark edge bottom and right */
${P} .ps2-st { background-color: #7a5820; background-image: linear-gradient(180deg, rgba(255,255,255,.07), rgba(0,0,0,.22)); border: 0; box-shadow: ${raised("#c9a45a", "#33230a")}; border-radius: 1px; color: #fff6e0; }
${P} .ps2-sec:has(.fq-reaction) .ps2-st { background-color: #523466; box-shadow: ${raised("#a080b8", "#22112e")}; }
${P} .ps2-st.no { background: transparent; box-shadow: none; border: 1px dashed var(--ui-border); color: inherit; }
/* The Frequency's mark: a cut gem */
${P} .ps2-sq, ${P} .ps2-fq i { width: 8px; height: 8px; background-image: ${FACETS}; outline: 1px solid #0b0806; }
${P} .ps2-strk i.on, ${P} .ps2-ticks a.on { background-image: linear-gradient(135deg, rgba(255,255,255,.4) 0 30%, transparent 30% 55%, rgba(0,0,0,.5) 55%); border-color: #0b0806; }
/* The pools: glass tubes in bronze caps, the painted heart and brain at the left end. The empty part is flat and dark, with no light on it. */
${P} .ps2-gauge.v { --c: #a3211c; } ${P} .ps2-gauge.r { --c: #2746b4; }
${P} .ps2-gauge .ps2-track { height: 22px; margin: -8px 0; padding: 0 10px 0 28px; }
${P} .ps2-gauge .ps2-track::before { left: 16px; right: 3px; top: 2.5px; height: 17px; background: #0b0a09; border: 1px solid #000; box-sizing: border-box; box-shadow: 0 1px 0 rgba(255,244,220,.2); border-radius: 2px; }
${LP} .ps2-gauge .ps2-track::before { background: #d8ccb0; border-color: #3a2a18; box-shadow: inset 1px 1px 0 rgba(58,42,24,.3); }
/* Light only: the Modifier's diamond beside a name gets a dark outline (gold and white nearly vanish on cream today) */
${LP} i.autodia svg { overflow: visible; } ${LP} i.autodia svg path { stroke: #2a1c10; stroke-width: 70px; paint-order: stroke; stroke-linejoin: round; }
${P} .ps2-gauge .ps2-track i { height: 13px; border-radius: 0; }
${P} .ps2-gauge .ps2-track i.l { background-image: ${LIQ}; box-shadow: 1px 0 0 rgba(255,220,200,.75); }
${P} .ps2-gauge.v .ps2-track i.n { background: ${LIQ}, repeating-linear-gradient(-50deg, #f0a080 0 3px, #701512 3px 6px); }
${P} .ps2-gauge.r .ps2-track i.n { background: ${LIQ}, repeating-linear-gradient(-50deg, #8fc0f4 0 3px, #1c2f8a 3px 6px); box-shadow: 1px 0 0 rgba(200,225,255,.75); }
${P} .ps2-gauge .ps2-track i[style*="width:0%"] { box-shadow: none; }
${P} .ps2-gauge .ps2-track::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: var(--pool-icon) 0 50% / 22px 22px no-repeat, ${cap.l} 15px 50% / 12px 22px no-repeat, ${cap.r} 100% 50% / 12px 22px no-repeat; }
${P} .ps2-gauge.v .ps2-track { --pool-icon: ${dmg("v")}; } ${P} .ps2-gauge.r .ps2-track { --pool-icon: ${dmg("r")}; }
/* AP: cut gems in bronze sockets, an empty socket when spent. Rally: struck coins. */
${P} .ps2-pips { gap: 2px; padding: 0; }
${P} .ps2-pips .pip:not(.slowed) { width: 22px; height: 22px; transform: none; border: 0; border-radius: 0; background: ${uri(K.socket("bronze", null, 2))} 50% 50% / 100% 100% no-repeat; }
${P} .ps2-pips .pip.on { background-image: ${uri(K.socket("bronze", GEM.ap, 1))}; }
${P} .ps2-pips .pip.on:nth-child(2n) { background-image: ${uri(K.socket("bronze", GEM.ap, 4))}; }
${P} .ps2-pips .pip.rap.on { background-image: ${uri(K.socket("bronze", GEM.gold, 6))}; }
${P} .ps2-rpips { gap: 1px; vertical-align: -2px; }
${P} .ps2-rpips i { width: 14px; height: 14px; border: 0; border-radius: 0; background: ${uri(K.coin("bronze", false, 3))} 50% 50% / 100% 100% no-repeat; }
${P} .ps2-rpips i.on { background-image: ${uri(K.coin("bronze", true, 2))}; }
${P} .ps2-rpips i.on:nth-child(3n) { background-image: ${uri(K.coin("bronze", true, 5))}; }
.twod12-type .mk-win .twod12-actor > .window-content { scrollbar-color: #7a5a22 transparent; }
`;

// The chat card (cards-chat.css's markup): a thin bronze rim, a leather head, the Frequency's mark a cut gem, the filled button a bronze plate.
const rim = K.rimImage("bronze", 4, { S: 60, t: 2.6, flat: true });
export const CHAT = `/* Mockup only: the Classic look on a chat card. The rim goes on the card's wrapper, so the card keeps its own left edge in the Tier's color. */
.twod12-type.twod12-type #chat-log .twod12.chat.cc { border: 4px solid transparent; border-image: ${uri(rim.svg)} ${rim.slice} / ${rim.slice}px stretch; }
.twod12-type.twod12-type #chat-log .twod12.chat.cc .cc-card { border-radius: 0; box-shadow: none; }
.twod12-type.twod12-type #chat-log .twod12.chat.cc .cc-card .cc-head, .twod12-type.twod12-type #chat-log .twod12.chat.cc .cc-card .cc-head[class*="wh-"] { background: ${LEATHER}, #261a11; margin: -7px -9px 6px; padding: 6px 9px 5px; box-shadow: inset 0 -6px 6px -5px rgba(0,0,0,.6); border-bottom: 1px solid #8a6826; }
.twod12-type.twod12-type #chat-log .twod12.chat.cc .cc-card .cc-head[class*="wh-"]::before { display: none; }
.twod12-type.twod12-type #chat-log .twod12.chat.cc .cc-card button.cc-name, .twod12-type.twod12-type #chat-log .twod12.chat.cc .cc-card .cc-name { color: #e3c074; } .twod12-type.twod12-type #chat-log .twod12.chat.cc .cc-card .cc-head .cc-cost, .twod12-type.twod12-type #chat-log .twod12.chat.cc .cc-card .cc-head .cc-cost.f-encounter { color: #e2d6bf; }
.twod12-type.twod12-type #chat-log .twod12.chat.cc .cc-card .cc-fq { background-image: ${FACETS}; outline: 1px solid #0b0806; }
.twod12-type.twod12-type #chat-log .twod12.chat.cc .cc-card .cc-btn.primary { background-color: #7a5820; background-image: linear-gradient(180deg, rgba(255,255,255,.07), rgba(0,0,0,.22)); border: 0; box-shadow: ${raised("#c9a45a", "#33230a")}; border-radius: 1px; color: #fff6e0; }
`;

// The HUD (hud.css's markup, as far as hud3's page draws it): a bronze rail along its top, the name on leather, the pools as liquid with the heart and the brain.
const rail = K.frameCss("slim", 21).match(/url\("[^"]+"\) 0 0 \/ (\d+)px 9px repeat-x/);
export const HUD = `/* Mockup only: the Classic look on the HUD bar. */
.twod12-hud .hud-main { border-top: 0; box-shadow: none; background-image: ${rail[0].replace(/ 0 0 \/.*/, "")}; background-size: ${rail[1]}px 9px; background-repeat: repeat-x; padding-top: 8px; border-radius: 0; }
.twod12-hud .h3-top { background: ${LEATHER}, #261a11; box-shadow: inset 0 -6px 6px -5px rgba(0,0,0,.6); border-bottom: 1px solid #8a6826; margin: -4px -6px 6px; padding: 4px 6px 6px; }
.twod12-hud .h3-top .nm b { color: #e3c074; } .twod12-hud .h3-top .nm small { color: #e2d6bf; }
.twod12-hud .hb-bar { border-radius: 2px; border-color: #000; }
.twod12-hud .hb-bar.v > i { background-color: #a3211c; background-image: ${LIQ}; box-shadow: 1px 0 0 rgba(255,220,200,.75); }
.twod12-hud .hb-bar.r > i { background-color: #2746b4; background-image: ${LIQ}; box-shadow: 1px 0 0 rgba(200,225,255,.75); }
.twod12-hud .hb-bar .hb-blbl::before { content: ""; display: inline-block; width: 15px; height: 15px; margin: -3px 4px -3px -2px; vertical-align: middle; background: var(--pool-icon) 50% 50% / 100% 100% no-repeat; }
.twod12-hud .hb-bar.v { --pool-icon: ${dmg("v")}; } .twod12-hud .hb-bar.r { --pool-icon: ${dmg("r")}; }
.twod12-hud .hb-tab[aria-selected="true"] { border-bottom-color: #c9a45a; }
`;
