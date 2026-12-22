// The Classic look: one stylesheet laid over the real ones (build.mjs writes css/classic.css). Mockup only.
// Third pass: the bronze edge is a flat forged bar, the leather drawn creases (no noise left), one line under each block; in light only the title bar is leather.
// Classic = painted-sheet's A (today's layout and flat grounds, a slim drawn bronze edge, a leather title bar and name plate, bevelled cost buttons,
// cut Frequency gems) plus, from its B: the pools as glass tubes with the heart and the brain, AP as gems in bronze sockets, Rally as coins,
// painted icons on the Attribute and Modifier tiles and on the tabs. One sheet of rules serves dark and light; the chat card and the HUD follow.
import fs from "node:fs";
import { svgOf, uri, TABS, TAB_ORDER, BODY, STATS } from "./icons.mjs";
import * as K from "./kit.mjs";
const APP = ".twod12-type .mk-win .application.twod12-actor", P = `${APP} .twod12.sheet.pcs.ps2`, L = "body.theme-light", LP = `html.twod12-type body.theme-light .mk-win .application.twod12-actor.theme-light .twod12.sheet.pcs.ps2`;
const dmg = k => uri(fs.readFileSync(new URL(`../../twod12/icons/damage/${k}.svg`, import.meta.url), "utf8").replace(/\s+width="96" height="96"/, ""));
const LH = K.leather(4), LEATHER = `${uri(LH.svg)} 0 0 / ${LH.w}px ${LH.h}px`;
// The name plate's leather: worn patches a clear step lighter and darker than the hide, and a few creases (drawn, no noise)
const LP2 = K.leather(11, 300, 118, "#33210f", ["#4e351ccc", "#1c1109cc", "#5a3d20aa", "#23160bcc", "#46301acc"]), PLATE = `${uri(LP2.svg)} 0 0 / ${LP2.w}px ${LP2.h}px`;
const RING = uri(K.ring("bronze", 3, { hole: 23.4, lumpy: 0.35 }));
const BEVEL = "inset 1px 1px 0 #d0aa58, inset -1px -1px 0 #4a350f, inset 0 0 0 3px #8a6826, inset 3px 3px 0 1px #2a1a08, inset -3px -3px 0 1px #5a431a";
const RIVET = "radial-gradient(circle at 38% 34%, #f3dc98 0 1px, #b8934a 1.2px 2.2px, #3a2608 2.4px 3.2px, transparent 3.4px)";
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
/* The name plate: tooled leather in both themes, inside a bevelled bronze edge, a seam of stitches inside that, the portrait in a drawn bronze ring.
   In light the same dark hide (one piece with the title bar), so the name is light ink on it. */
${P} .ps2-plate, ${LP} .ps2-plate { position: relative; background: ${RIVET} 6px 6px / 7px 7px no-repeat, ${RIVET} calc(100% - 6px) 6px / 7px 7px no-repeat, ${RIVET} 6px calc(100% - 6px) / 7px 7px no-repeat, ${RIVET} calc(100% - 6px) calc(100% - 6px) / 7px 7px no-repeat, ${PLATE}, #33210f; border: 0; border-bottom: 1px solid #000; box-shadow: ${BEVEL}; color: #f3e6c8; }
${P} .ps2-plate::after { content: ""; position: absolute; inset: 8px 15px; border: 1px dashed #c9a86a; border-left: 0; border-right: 0; opacity: .8; pointer-events: none; }
${P} .ps2-plate * { opacity: 1; }
${P} .ps2-plate .ps2-name, ${LP} .ps2-plate .ps2-name { color: #f1cf80; text-shadow: 0 1px 0 #000, 0 -1px 0 rgba(0,0,0,.4); }
${P} .ps2-plate :is(.ps2-l1, .ps2-l1 *, .ps2-who, .ps2-who *, .ps2-tools, .ps2-tools *), ${LP} .ps2-plate :is(.ps2-l1, .ps2-l1 *, .ps2-who, .ps2-who *, .ps2-tools, .ps2-tools *) { color: #eadfc6; }
${P} .ps2-plate img.ps2-port, ${LP} .ps2-plate img.ps2-port { border: 0; border-radius: 50%; padding: 4px; background: ${RING} 50% 50% / 100% 100% no-repeat; box-sizing: border-box; width: 45px; height: 45px; }
/* The painted stat symbols: 16 px (today's line drawings are 14) */
${P} img.stat-sym { width: 16px; height: 16px; vertical-align: -3px; margin: -1px 3px -1px 0; }
${LP} .ps2-band a, ${LP} .ps2-band .ps-upd { color: #33200c; }
/* A section's heading: a strap with a lit top edge, the Frequency a short colored end and a cut gem in a bronze bezel, a rivet at the far end. No fade. */
${P} .ps2-band, ${P} .ps2-band[class*="wh-"], ${LP} .ps2-band, ${LP} .ps2-band[class*="wh-"] { background: ${RIVET} calc(100% - 5px) 50% / 7px 7px no-repeat, linear-gradient(180deg, rgba(255,240,200,.09), rgba(0,0,0,.16)), var(--cl-strap); border-bottom: 1px solid var(--cl-strap-line); border-left: 4px solid var(--wh, #8a6826); box-shadow: inset 0 1px 0 var(--cl-strap-hi); color: var(--cl-strap-ink); padding-left: 7px; padding-right: 17px; }
${P} .ps2-band .ps2-sq { width: 9px; height: 9px; margin-right: 6px; box-shadow: 0 0 0 2px #b8934a, 0 0 0 3px #1c1206; }
body.theme-dark { --cl-strap: #33261a; --cl-strap-hi: rgba(255,236,190,.16); --cl-strap-line: #000; --cl-strap-ink: #e9cd8c; }
body.theme-light { --cl-strap: #d3c39c; --cl-strap-hi: rgba(255,255,255,.75); --cl-strap-line: #5a431a; --cl-strap-ink: #33200c; }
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

// The HUD (hud.css's markup, drawn by the live hudview.mjs): the slim bronze edge all round, the name on tooled leather, the pools as tubes in caps,
// what is clicked a raised plate, what is only read a sunk well, the costs bronze plates, the AP cut gems. Sizes stay today's.
const H = "html.twod12-type body .twod12-hud", HL = "html.twod12-type body.theme-light .twod12-hud";
const hrim = K.rimImage("bronze", 9, { S: 60, t: 3.2, flat: true });
const RINGS = uri(K.ring("bronze", 5, { hole: 22.6, lumpy: 0.3, studs: false }));
const capS = { l: uri(K.cap("bronze", 3)), r: uri(K.cap("bronze", 7, true)) };
const ic = (k, set) => uri(svgOf(k, set));
const PLATE_ON = `background-color: var(--cl-plate); border-color: var(--cl-e-hi) var(--cl-e-lo) var(--cl-e-lo) var(--cl-e-hi); border-style: solid; box-shadow: inset 1px 1px 0 var(--cl-i-hi), inset -1px -1px 0 var(--cl-i-lo), 0 1px 0 var(--cl-drop); border-radius: 1px; color: var(--cl-plate-ink);`;
const GRAD = "linear-gradient(180deg, rgba(255,255,255,.07), rgba(0,0,0,.16))";
const WELL = `background: var(--cl-well); border-color: var(--cl-w-lo) var(--cl-w-hi) var(--cl-w-hi) var(--cl-w-lo); border-style: solid; box-shadow: inset 0 2px 2px var(--cl-w-sh); border-radius: 1px;`;
const BRONZE = `background-color: #7a5820; background-image: linear-gradient(180deg, rgba(255,255,255,.07), rgba(0,0,0,.22)); box-shadow: ${raised("#c9a45a", "#33230a")}; border-radius: 1px; color: #fff6e0;`;
export const HUD = `/* Mockup only: the Classic look on the token HUD, the party strip and the combat strip's marks. Written by build.mjs from classic.mjs. */
body.theme-dark { --cl-plate: #3d2c18; --cl-plate-ink: #f3e7cf; --cl-lab: #e9c877; --cl-e-hi: #c9a45a; --cl-e-lo: #6a4d1c; --cl-i-hi: rgba(255,240,200,.14); --cl-i-lo: rgba(0,0,0,.5); --cl-drop: rgba(0,0,0,.7);
  --cl-well: #0d0a08; --cl-w-lo: #000; --cl-w-hi: #5a4520; --cl-w-sh: rgba(0,0,0,.7); --cl-strap: #33261a; --cl-strap-hi: rgba(255,236,190,.16); --cl-strap-line: #000; --cl-strap-ink: #e9cd8c; }
body.theme-light { --cl-plate: #eadcb8; --cl-plate-ink: #2a1c10; --cl-lab: #5a3a08; --cl-e-hi: #b8934a; --cl-e-lo: #6e5020; --cl-i-hi: rgba(255,255,255,.8); --cl-i-lo: rgba(110,80,32,.35); --cl-drop: rgba(60,40,10,.45);
  --cl-well: #c6b792; --cl-w-lo: #6e5a36; --cl-w-hi: #fbf3dc; --cl-w-sh: rgba(60,40,10,.3); --cl-strap: #d3c39c; --cl-strap-hi: rgba(255,255,255,.75); --cl-strap-line: #5a431a; --cl-strap-ink: #33200c; }
/* The frame: the bronze edge all round the bar, drawn over its outer 5 px (nothing moves) */
${H} .hud-main { position: relative; }
${H}.is-bar .hud-main::after, ${H} .hb-pc::after, ${H} .hb-mom::after { content: ""; position: absolute; inset: 0; z-index: 70; pointer-events: none; border: 4px solid transparent; border-image: ${uri(hrim.svg)} ${hrim.slice} / 4px stretch; }
${H}.is-bar .hud-main::after { bottom: -4px; }
${H} .hb-bar-wrap { border-color: transparent; border-radius: 0; box-shadow: 0 0 0 1px #000; }
${H} :is(.h3-id, .h3-side, .h3-hot) { border-color: #8a6826; }
/* The name strip: the sheet's tooled leather, to the frame on three sides; the portrait in a bronze ring */
${H} .h3-top { position: relative; margin: -5px -10px 0; padding: 5px 10px 0 10px; background: ${PLATE}, #33210f; box-shadow: inset 0 -1px 0 #000, inset 0 -2px 0 #8a6826; }
${H} .h3-id .nm b { color: #f1cf80; text-shadow: 0 1px 0 #000; } ${H} .h3-id .nm small { color: #eadfc6; }
${H} .h3-id .hb-por, ${H} .hb-pc .av { border: 0; border-radius: 50%; background: ${RINGS} 50% 50% / 100% 100% no-repeat, #1a110a; padding: 3px; box-sizing: border-box; }
${H} .h3-id .hb-por { width: 38px; height: 38px; } ${H} .h3-id .hb-por img { border-radius: 50%; }
${H} .h3-surge { background-color: #3d2c18; background-image: ${GRAD}; border-radius: 1px; border-color: #c9a45a #6a4d1c #6a4d1c #c9a45a; box-shadow: inset 1px 1px 0 rgba(255,240,200,.14), inset -1px -1px 0 rgba(0,0,0,.5), 0 1px 0 rgba(0,0,0,.7); }
${H} .h3-surge .k { color: #e9c877; } ${H} .h3-surge b { color: #f3e7cf; }
/* The pools: the sheet's tubes at the HUD's 14 px: bronze caps, the heart and the brain, liquid with one hard highlight, a flat empty part */
${H} .hb-bar { border-radius: 1px; border-color: #000; background: #0b0a09; }
${HL} .hb-bar { background: #d8ccb0; border-color: #3a2a18; }
${H} .hb-bar > i { opacity: 1; background-image: ${LIQ.replace("4px 3px", "22px 2px").replace("0 1.5px", "0 1px").replace("1.5px 6px", "1px 5px").replace("6px)", "5px)")}; }
${H} .hb-bar.v > i { background-color: #a3211c; box-shadow: 1px 0 0 rgba(255,220,200,.75); } ${H} .hb-bar.r > i { background-color: #2746b4; box-shadow: 1px 0 0 rgba(200,225,255,.75); }
${H} .hb-bar::before { content: ""; position: absolute; inset: 0; z-index: 2; pointer-events: none; background: var(--pool-icon) 7px 50% / 13px 13px no-repeat, ${capS.l} 0 50% / 7px 14px no-repeat, ${capS.r} 100% 50% / 7px 14px no-repeat; }
${H} .hb-bar.v { --pool-icon: ${dmg("v")}; } ${H} .hb-bar.r { --pool-icon: ${dmg("r")}; }
${H} .hb-bar > .hb-bw { padding: 0 10px 0 23px; }
/* Under the pools. Clicked: a raised plate (AD, WD, the four Attributes with their painted icon, Speed, Steadiness, the hands, the conditions). Read only: a sunk well (Reach, Size). */
${H} :is(.h3-sc, button.h3-mc, .h3-hbtn, .h3-cmore) { ${PLATE_ON} background-image: ${GRAD}; }
${H} :is(.h3-sc, .h3-mc) .k, ${H} .h3-sc.at .k { color: var(--cl-lab); } ${H} :is(.h3-sc, .h3-mc) b { color: var(--cl-plate-ink); }
${["body", "mind", "appeal", "instinct"].map(k => `${H} .h3-sc.at[data-key="${k}"] { background-image: ${ic(k)}, ${GRAD}; }`).join("\n")}
${H} .h3-sc.at { background-repeat: no-repeat; background-size: 15px 15px, auto; background-position: 3px 50%, 0 0; padding-left: 19px; }
${H} div.h3-mc { ${WELL} }
${[["button.h3-mc[data-stat=\"speed\"]", "speed", 1], ["div.h3-mc[aria-label^=\"Reach\"]", "reach", 0], ["div.h3-mc[aria-label^=\"Size\"]", "size", 0], ["button.h3-mc[data-stat=\"steady\"]", "steady", 1]].map(([sel, k, pl]) => `${H} ${sel} { background-image: ${uri(svgOf(k, STATS))}${pl ? `, ${GRAD}` : ""}; background-repeat: no-repeat; background-size: 13px 13px${pl ? ", auto" : ""}; background-position: 2px 50%${pl ? ", 0 0" : ""}; padding-left: 17px; }`).join("\n")} ${H} div.h3-mc b { color: var(--ui-ink); }
${H} button.h3-hbtn.h3-hbtn { background-image: ${ic("weapon")}, ${GRAD}; background-repeat: no-repeat; background-size: 13px 13px, auto; background-position: 2px 50%, 0 0; padding-left: 17px; padding-right: 3px; }
${H} button.h3-hbtn.h3-hbtn.free { background-image: ${uri(svgOf("a", BODY))}, ${GRAD}; border-style: solid; color: var(--cl-plate-ink); }
${H} .h3-hbtn .h3-hgrip { color: var(--cl-lab); }
/* The tabs (the deck's and the right side's): the open one a raised plate */
${H} :is(.hb-tab, .h3-rt)[aria-selected="true"] { background-color: var(--cl-plate); background-image: ${GRAD}; border-radius: 1px; color: var(--cl-lab); box-shadow: inset 1px 1px 0 var(--cl-e-hi), inset -1px -1px 0 var(--cl-e-lo), 0 1px 0 var(--cl-drop); }
${H} :is(.hb-tab, .h3-rt)[aria-selected="true"]::after { display: none; }
${H} :is(.hb-tabs, .h3-rtabs) { border-bottom-color: #8a6826; }
/* A column's heading: the sheet's strap, small */
${H} .hb-ch, ${H} .hb-ch[class*="wh-"], ${H} .h3-bh { background: linear-gradient(180deg, rgba(255,240,200,.09), rgba(0,0,0,.16)), var(--cl-strap); border-bottom: 1px solid var(--cl-strap-line); border-left: 3px solid var(--fq, #8a6826); box-shadow: inset 0 1px 0 var(--cl-strap-hi); color: var(--cl-strap-ink); padding-left: 6px; }
${H} .hb-ch::before { width: 7px; height: 7px; border-radius: 0; transform: none; background-image: ${FACETS}; box-shadow: 0 0 0 1px #b8934a, 0 0 0 2px #1c1206; margin-right: 3px; }
/* Costs and filled buttons: bronze plates; the quiet ones and a question's options: raised plates */
${H} .hb-st:not(.no), ${H} .hb-btn:not(.q), ${H} .twod12-linebar .lb-go { ${BRONZE} border-color: transparent; }
${H} .hb-btn[data-k="rxUse"] { background-color: #523466; box-shadow: ${raised("#a080b8", "#22112e")}; }
${H} .hb-btn.q, ${H} .twod12-linebar :is(.lb-opt, .lb-give, .lb-tie, .lb-path, .lb-you), ${H} :is(.tg-next, .tg-clr), ${H} .twod12-hotbar .thb-page button { ${PLATE_ON} background-image: ${GRAD}; }
${H} .hb-btn.q:disabled, ${H} .twod12-linebar .lb-opt:disabled { box-shadow: none; border-style: dashed; background: transparent; color: var(--ui-mute); }
${H} .twod12-hotbar .slot { ${WELL} }
${H} .hb-ln .h3-dist, ${H} .hb-ln .h3-dist .h3-pool:not(.v):not(.r), ${H} .twod12-hotbar .page-number, ${H} .hb-thint { color: var(--cl-quiet); }
${H} .twod12-linebar .lb-opt:not(:disabled) :is(.n, .nm) { color: var(--cl-plate-ink); }
body.theme-dark { --cl-quiet: #cdbd9f; } body.theme-light { --cl-quiet: #4a3a26; }
/* AP: cut gems, blue; the Reaction's, gold; Escalation: gold bars with a lit face. An empty one is its dark seat. */
${H} .hm-ap i, #twod12-carousel .tp-marks .hm-ap i { border: 0; border-radius: 0; background: #080605; box-shadow: inset 0 0 0 1px #8a6826; }
${H} .hm-ap i.on, #twod12-carousel .tp-marks .hm-ap i.on { background: ${FACETS}, #4f82e6; box-shadow: 0 0 0 1px #0b0806; }
${H} .hm-r i, #twod12-carousel .tp-marks .hm-r i { border: 0; border-radius: 0; background: #080605; box-shadow: inset 0 0 0 1px #8a6826; }
${H} .hm-r i.on, #twod12-carousel .tp-marks .hm-r i.on { background: ${FACETS}, #e8b53a; box-shadow: 0 0 0 1px #0b0806; }
${H} .hm-esc i.on { background-image: linear-gradient(135deg, rgba(255,255,255,.45) 0 35%, transparent 35% 60%, rgba(0,0,0,.3) 60%); }
/* The party strip's cards: the same edge, the name on leather */
${H} :is(.hb-pc, .hb-mom) { position: relative; border-color: transparent; border-radius: 0; box-shadow: 0 0 0 1px #000; }
${H} .hb-pc .top { margin: -6px -8px 0; padding: 6px 8px 0 8px; background: ${PLATE}, #33210f; box-shadow: inset 0 -1px 0 #8a6826; }
${H} .hb-pc .nm { color: #f1cf80; text-shadow: 0 1px 0 #000; } ${H} .hb-pc .cl { color: #eadfc6; }
${H} .hb-pc .av { border-radius: 50%; width: 32px; height: 32px; } ${H} .hb-pc img.av { object-fit: cover; }
${H} .hb-mom b { color: var(--cl-lab); }
`;
