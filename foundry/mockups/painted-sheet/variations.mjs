// The three painted variations of the PC sheet: each one's CSS, laid over the real stylesheets (build.mjs writes css/<key>.css). Mockup only.
// Second pass: the frames, slabs, plates, sockets and tubes are drawn SVG pieces (kit.mjs), the icons painted ones (icons.mjs); the light is from the top left.
// The only noise left is A's leather (as in the first pass) and the slow stains of C's vellum.
import fs from "node:fs";
import { svgOf, uri, ICONS, TABS, TAB_ORDER } from "./icons.mjs";
import * as K from "./kit.mjs";
const dmg = k => uri(fs.readFileSync(new URL(`../../twod12/icons/damage/${k}.svg`, import.meta.url), "utf8").replace(/\s+width="96" height="96"/, ""));
const APP = ".twod12-type .mk-win .application.twod12-actor", P = `${APP} .twod12.sheet.pcs.ps2`;
/** A tile of noise: rgb the speck color, a and off shape its alpha (alpha = a * noise + off), f the frequency ("x y" stretches it into grain). */
const noise = (rgb, a, off, f, size = 180, oct = 2, seed = 3) => uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="${oct}" seed="${seed}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${rgb[0] / 255}  0 0 0 0 ${rgb[1] / 255}  0 0 0 0 ${rgb[2] / 255}  ${a} 0 0 0 ${off}"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`);
const T = {
  stoneDark: `${noise([0, 0, 0], 1.6, -0.55, "0.8")}, ${noise([255, 240, 215], 0.55, -0.2, "0.6", 160, 2, 11)}, ${noise([0, 0, 0], 1.4, -0.5, "0.03", 260, 3, 8)}`,
  leather: `${noise([0, 0, 0], 2, -0.75, "1.1", 120)}, ${noise([255, 205, 150], 0.4, -0.19, "0.04", 220, 2, 5)}`,
  wood: `${noise([0, 0, 0], 2.2, -0.8, "0.01 0.5", 240, 3, 4)}, ${noise([255, 200, 140], 0.5, -0.25, "0.015 0.8", 240, 2, 9)}`,
  bronze: `${noise([0, 0, 0], 1.8, -0.7, "0.6", 120, 2, 6)}, ${noise([110, 170, 140], 0.9, -0.42, "0.05", 160, 2, 2)}`,
  iron: `${noise([0, 0, 0], 1.8, -0.7, "0.7", 120, 2, 7)}, ${noise([190, 110, 60], 0.9, -0.42, "0.06", 160, 2, 12)}`,
  vellum: `${noise([120, 84, 36], 0.55, -0.2, "0.012", 300, 3, 5)}, ${noise([90, 60, 20], 0.5, -0.24, "1.1", 140, 1, 9)}`,
  stoneQuiet: `${noise([0, 0, 0], 1.5, -0.55, "0.8")}, ${noise([255, 240, 215], 0.28, -0.11, "0.6", 160, 2, 11)}, ${noise([0, 0, 0], 1.4, -0.5, "0.03", 260, 3, 8)}`,
  vellumQuiet: `${noise([120, 84, 36], 0.3, -0.12, "0.012", 300, 3, 5)}`
};
// a raised edge and a sunk edge, lit from the top left
const raised = (hi, lo, out = "#0b0806") => `inset 1px 1px 0 ${hi}, inset -1px -1px 0 ${lo}, 0 0 0 1px ${out}`;
const sunk = (hi, lo) => `inset 1px 1px 2px ${lo}, inset 2px 2px 0 ${lo}, 0 1px 0 ${hi}, 1px 0 0 ${hi}`;
// four facets on a square turned 45 degrees: lightest toward the top left of the screen, near black toward the bottom right
const FACETS = "conic-gradient(from -45deg, rgba(255,255,255,.22) 0 25%, rgba(0,0,0,.72) 0 50%, rgba(0,0,0,.38) 0 75%, rgba(255,255,255,.58) 0)";
const gems = (edge) => `
/* AP and Frequency marks: cut gems (four facets over the mark's own color) */
${P} .ps2-pips .pip { width: 11px; height: 11px; border: 1px solid ${edge}; background-image: none; box-shadow: inset 1px 1px 1px rgba(0,0,0,.7); }
${P} .ps2-pips .pip.on { background-image: ${FACETS}; border-color: ${edge}; box-shadow: none; }
${P} .ps2-sq, ${P} .ps2-fq i { width: 8px; height: 8px; background-image: ${FACETS}; outline: 1px solid ${edge}; }
${P} .ps2-rpips i.on { background-image: radial-gradient(circle at 35% 30%, rgba(255,255,255,.6) 0 18%, transparent 20%), radial-gradient(circle at 40% 35%, transparent 0 45%, rgba(0,0,0,.55) 80%); border-color: ${edge}; }
${P} .ps2-strk i.on, ${P} .ps2-ticks a.on { background-image: linear-gradient(135deg, rgba(255,255,255,.4) 0 30%, transparent 30% 55%, rgba(0,0,0,.5) 55%); border-color: ${edge}; }`;
const pools = (well, edgeHi) => `
/* Pool bars: a sunk well, the fill a liquid with a lit surface and a dark belly */
${P} .ps2-track::before { top: 4.5px; height: 9px; background: ${well}; box-shadow: inset 1px 1px 0 #000, inset 0 2px 2px rgba(0,0,0,.6), 0 1px 0 ${edgeHi}, 1px 0 0 ${edgeHi}; border-radius: 1px; }
${P} .ps2-track i { height: 7px; }
${P} .ps2-track i.l { background-image: linear-gradient(180deg, rgba(255,255,255,.5) 0 1px, rgba(255,255,255,.12) 1px 3px, rgba(0,0,0,.45) 3px); }
${P} .ps2-track i.n { box-shadow: inset 0 -3px 0 rgba(0,0,0,.4); }`;
const HDR = "html.twod12-type body .mk-win .application.twod12-actor > header.window-header";
/** The window inside a drawn frame, and its title bar. The "important" is the mockup's only one: Foundry's own title bar rule wins otherwise. */
const win = (title, titleInk, more = "") => `
${APP} { border-radius: 0; border: 0; box-shadow: 0 0 0 1px #000; }
${HDR} { background: ${title} !important; color: ${titleInk}; border-bottom: 1px solid #000; ${more} }
${HDR} .window-title, ${HDR} .mk-x { color: ${titleInk}; }`;
const img9 = (i, mode = "round", fill = "") => `border-image: ${uri(i.svg)} ${i.slice}${fill} / ${i.slice}px ${mode};`;
/** The painted icons: seven on the tiles (32 px), ten on the tabs (22 px). */
const painted = (top = 6) => ["body", "mind", "appeal", "instinct", "weapon", "power", "signature"].map((k, i) => `${P} .ps2-tiles > .ps2-tile:nth-child(${i + 1}) { background-image: ${uri(svgOf(k))}; }`).join("\n") + `
${P} .ps2-tiles > .ps2-tile { background-repeat: no-repeat; background-position: 50% ${top}px; background-size: 32px 32px; padding-top: ${top + 33}px; }
${TAB_ORDER.map((k, i) => `${P} .ps-tabs .tabbtn:nth-child(${i + 1}) i.mk-ti { background-image: ${uri(svgOf(k, TABS))}; }`).join("\n")}
${P} .ps-tabs .tabbtn i.mk-ti { width: 22px; height: 22px; background-size: 100% 100%; } ${P} .ps-tabs .tabbtn i.mk-ti svg { display: none; }`;
const GEM = { ap: ["#3f6fd0", "#a9c8ff", "#1f3f96", "#0a163d"], gold: ["#d9a62c", "#ffe9a0", "#8a5d0c", "#2c1a02"] };
/** AP as cut gems in metal sockets (an empty socket when spent), Rally as struck coins, the Frequency marks as small set gems. */
const sockets = (metal, coinMetal = metal) => `
${P} .ps2-pips { gap: 2px; padding: 0; }
${P} .ps2-pips .pip:not(.slowed) { width: 22px; height: 22px; transform: none; border: 0; border-radius: 0; background: ${uri(K.socket(metal, null, 2))} 50% 50% / 100% 100% no-repeat; }
${P} .ps2-pips .pip.on { background-image: ${uri(K.socket(metal, GEM.ap, 1))}; }
${P} .ps2-pips .pip.on:nth-child(2n) { background-image: ${uri(K.socket(metal, GEM.ap, 4))}; }
${P} .ps2-pips .pip.rap.on { background-image: ${uri(K.socket(metal, GEM.gold, 6))}; }
${P} .ps2-rpips { gap: 1px; vertical-align: -2px; }
${P} .ps2-rpips i { width: 14px; height: 14px; border: 0; border-radius: 0; background: ${uri(K.coin(coinMetal, false, 3))} 50% 50% / 100% 100% no-repeat; }
${P} .ps2-rpips i.on { background-image: ${uri(K.coin(coinMetal, true, 2))}; }
${P} .ps2-rpips i.on:nth-child(3n) { background-image: ${uri(K.coin(coinMetal, true, 5))}; }
${P} .ps2-sq, ${P} .ps2-fq i { width: 9px; height: 9px; background-image: ${FACETS}; border: 2px solid; border-color: ${K.MAT[metal][0]} ${K.MAT[metal][3]} ${K.MAT[metal][2]} ${K.MAT[metal][1]}; outline: 1px solid #000; box-sizing: content-box; }
${P} .ps2-strk i.on, ${P} .ps2-ticks a.on { background-image: linear-gradient(135deg, rgba(255,255,255,.4) 0 30%, transparent 30% 55%, rgba(0,0,0,.5) 55%); border-color: #000; }`;
/** The pools as tubes in metal end caps, the painted heart and brain at their left end. */
const tubes = (metal, glass, liquid) => `
${P} .ps2-gauge.v { --c: #a3211c; } ${P} .ps2-gauge.r { --c: #2746b4; }
${P} .ps2-gauge .ps2-track { height: 22px; margin: -8px 0; padding: 0 10px 0 28px; }
${P} .ps2-gauge .ps2-track::before { left: 16px; right: 3px; top: 2.5px; height: 17px; ${glass} }
${P} .ps2-gauge .ps2-track i { height: 13px; border-radius: 0; }
${P} .ps2-gauge .ps2-track i.l { background-image: ${liquid}; box-shadow: 1px 0 0 rgba(255,220,200,.75); }
${P} .ps2-gauge.v .ps2-track i.n { background: ${liquid}, repeating-linear-gradient(-50deg, #f0a080 0 3px, #701512 3px 6px); }
${P} .ps2-gauge.r .ps2-track i.n { background: ${liquid}, repeating-linear-gradient(-50deg, #8fc0f4 0 3px, #1c2f8a 3px 6px); box-shadow: 1px 0 0 rgba(200,225,255,.75); }
${P} .ps2-gauge .ps2-track::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: var(--pool-icon) 0 50% / 22px 22px no-repeat, ${uri(K.cap(metal, 2))} 15px 50% / 12px 22px no-repeat, ${uri(K.cap(metal, 5, true))} 100% 50% / 12px 22px no-repeat; }
${P} .ps2-gauge.v .ps2-track { --pool-icon: ${dmg("v")}; } ${P} .ps2-gauge.r .ps2-track { --pool-icon: ${dmg("r")}; }`;
/** Cost buttons as struck plates with uneven edges. */
const plates = (mat, react, ink = "#fff3d6") => { const a = K.plateImage(mat, 3), b = K.plateImage(react, 8), c = K.plateImage(mat, 11);
  return `
${P} .ps2-st { background: none; border: 1px solid transparent; ${img9(a, "stretch", " fill")} box-shadow: none; border-radius: 0; color: ${ink}; text-shadow: 0 1px 0 rgba(0,0,0,.7); }
${P} .ar:nth-child(2n) .ps2-st { ${img9(c, "stretch", " fill")} }
${P} .ps2-sec:has(.fq-reaction) .ps2-st { ${img9(b, "stretch", " fill")} }`; };
export const VARIATIONS = [
  { key: "today", theme: "dark", name: "Today", text: "The sheet as it is in v0.0.924, dark theme: flat panels, thin gold rules, color only for a meaning.", css: "" },
  { key: "a", theme: "dark", name: "A. Restrained", text: "Today's layout and grounds. Material only on structure: a slim drawn bronze edge, a leather title bar and name plate, a raised tab, bevelled cost buttons, pool bars as sunk wells of liquid, cut gems for AP and the Frequencies. Every text ground is the flat one it has today.",
    css: `${K.frameCss("slim", 21)}
${win(`${T.leather}, #2a1b10`, "#efe6d5", "box-shadow: inset 0 1px 0 rgba(255,255,255,.16), inset 0 -2px 0 rgba(0,0,0,.45);")}
${P} .ps2-plate { background: ${T.leather}, #261a11; box-shadow: inset 0 1px 0 rgba(255,255,255,.1), inset 0 -2px 0 #120b06, inset 0 -3px 0 var(--ui-rule-inner); }
/* The open tab: a raised plate; the others stay words on the ground */
${P} .ps-tabs .tabbtn.active, ${P} .ps-tabs .tabbtn.active:first-child { background: var(--ui-bg); border-color: #c9a45a #7a5a22 transparent #c9a45a; box-shadow: inset 1px 0 0 rgba(255,255,255,.08), inset -2px 0 0 rgba(0,0,0,.5); }
/* Cost buttons: a bronze plate, lit edge top and left, dark edge bottom and right */
${P} .ps2-st { background-color: #7a5820; background-image: linear-gradient(180deg, rgba(255,255,255,.07), rgba(0,0,0,.22)); border: 0; box-shadow: ${raised("#c9a45a", "#33230a")}; border-radius: 1px; }
${P} .ps2-sec:has(.fq-reaction) .ps2-st { background-color: #523466; box-shadow: ${raised("#a080b8", "#22112e")}; }
${P} .ps2-st.no { background: transparent; box-shadow: none; border: 1px dashed var(--ui-border); }
${pools("#0c0806", "rgba(201,164,90,.45)")}
/* The plate's small line at full strength (at 85% it falls under 4.5:1 on a textured plate) */
${P} .ps2-plate * { opacity: 1; }
${gems("#0b0806")}
.twod12-type .mk-win .twod12-actor > .window-content { scrollbar-color: #7a5a22 #120d09; }` },
  { key: "b", theme: "dark", name: "B. Full Dominions", text: "The window as a made thing. A wide frame of bronze rails around a course of stone blocks, heavy corner plates. Every block of the sheet is its own stone slab with a dark panel cut into it for the text. The pools are glass tubes in bronze caps, AP are cut gems in sockets, the Attributes stand in arched niches under painted icons, the headings are cloth strips in the Frequency's color.",
    css: (() => { const slab = [K.slabImage("stone", 5), K.slabImage("stone", 12), K.slabImage("stoneLo", 23)], face = K.stoneFace("stone", 9), niche = K.nicheImage("stone", 4), nicheB = K.nicheImage("bronze", 6), rim = K.rimImage("bronze", 4), lintel = K.plateImage("basalt", 5, { w: 240, h: 34, o: { l: 1.2, d: 2.2, k: 1 } });
      const slabOn = (sel, i, more = "") => `${sel} { border: 11px solid transparent; ${img9(slab[i])} background-color: #1b1917; background-clip: border-box; ${more} }`;
      return `${APP}.theme-dark { --ui-bg: #1b1917; --ui-panel: #262422; --ui-panel-2: #2d2b28; --ui-band: #3a3632; --ui-sheet-bg: #1b1917; --ui-border: #5c5038; --ui-pip-empty-bg: #0d0c0b; --ui-faint: #ad9f85; --s-faint: #ad9f85; --ui-wash-base: #1b1917; --ui-wash-base-red: #1b1917; }
${K.frameCss("bound", 7)}
${win("none", "#f1e6cf", `border: 1px solid transparent; ${img9(lintel, "round", " fill")}`)}
${APP} > .window-content, ${P}, ${P} .ps-body, ${P} .ps-main { background: #0c0b0a; }
${P} { gap: 2px; padding-top: 2px; }
/* One slab a block: the stone is the rim, the text stands on the dark panel cut into it */
${slabOn(`${P} .ps2-plate`, 0, "background-color: #231a13; padding: 4px 6px; box-shadow: none;")}
${slabOn(`${P} .ps2-stats`, 1, "padding: 1px 4px 0;")}
${slabOn(`${P} .ps2-tiles`, 2, `background: ${uri(face.svg)} 0 0 / ${face.w}px ${face.h}px; background-clip: padding-box; padding: 6px 5px 7px;`)}
${slabOn(`${P} .ps2-combat`, 0, "")}
${slabOn(`${P} .ps-tabs`, 1, `background: ${uri(face.svg)} 40px 60px / ${face.w}px ${face.h}px; background-clip: padding-box; padding: 2px 2px 0; border-bottom-width: 11px; height: auto; margin-bottom: 2px;`)}
${slabOn(`${P} .ps2-sec`, 2, "margin-top: 3px;")} ${slabOn(`${P} .ps2-sec:nth-child(2n)`, 0)} ${slabOn(`${P} .ps2-basic`, 1, "margin-top: 3px; padding: 2px 4px 4px;")}
${P} .ps-scroll > .tab { padding: 0 0 8px; }
/* The portrait in a heavy bronze ring */
${P} .ps2-port { width: 56px; height: 56px; padding: 8px; box-sizing: border-box; border: 0; border-radius: 50%; background: ${uri(K.ring("bronze", 2))} 50% 50% / 100% 100% no-repeat; opacity: 1; }
/* Attributes and Modifiers: arched niches in the stone, a painted icon in each */
${P} .ps2-tile { background-color: #171513; border: 9px solid transparent; ${img9(niche, "stretch")} border-radius: 16px 16px 2px 2px; box-shadow: none; padding-left: 0; padding-right: 0; padding-bottom: 1px; }
${P} .ps2-tile.mod { ${img9(nicheB, "stretch")} }
${painted(0)}
/* Numbers stand in wells cut into the panel */
${P} .ps2-sb, ${P} .np-guardbtn { background-color: #100f0e; border: 1px solid #000; border-radius: 1px; box-shadow: ${sunk("rgba(255,244,220,.2)", "rgba(0,0,0,.8)")}; }
${P} .ps-dl.rw-chip { background-color: #100f0e; box-shadow: ${sunk("rgba(255,244,220,.16)", "rgba(0,0,0,.7)")}; border-color: #000; }
/* Tabs: the painted icons lie on the stone; the open one is a dark plate in a bronze rim */
${P} .ps-tabs .tabbtn, ${P} .ps-tabs .tabbtn:first-child { background: none; border: 5px solid transparent; margin: 0; height: 38px; box-sizing: border-box; flex: 1 1 auto; }
${P} .ps-tabs .tabbtn.active, ${P} .ps-tabs .tabbtn.active:first-child { background: #1b1917; background-clip: padding-box; ${img9(rim, "stretch")} margin: 0; height: 38px; padding: 0 8px; color: var(--ui-ink); flex: 0 0 auto; }
/* Headings: a cloth strip in the Frequency's color, hemmed, its end cut; the Frequency's mark a gem set in bronze */
${P} .ps2-band { border-bottom: 0; padding: 6px 8px 5px 9px; color: #f6ecd4; background: ${uri(K.cloth(3))} 0 0 / 100% 100% no-repeat, #2a2520; clip-path: polygon(0 0, 100% 0, calc(100% - 6px) 28%, calc(100% - 1px) 52%, calc(100% - 7px) 76%, 100% 100%, 0 100%); }
${P} .ps2-band[class*="wh-"] { background: ${uri(K.cloth(3))} 0 0 / 100% 100% no-repeat, color-mix(in oklab, var(--wh) 58%, #0d0b0a); }
${P} .ps2-sec:nth-child(2n) .ps2-band[class*="wh-"] { background: ${uri(K.cloth(17))} 0 0 / 100% 100% no-repeat, color-mix(in oklab, var(--wh) 58%, #0d0b0a); }
${P} .ps2-band b, ${P} .ps2-band > span { color: #f6ecd4; text-shadow: 0 1px 0 rgba(0,0,0,.6); }
${plates("plate", "violet")}
${P} .ps2-st.no { border-image: none; background: #100f0e; box-shadow: ${sunk("rgba(255,244,220,.12)", "rgba(0,0,0,.7)")}; border: 0; }
${P} .ps2-bxbtn { background-color: #2b2926; box-shadow: inset 0 1px 0 rgba(255,244,220,.16), inset -1px -1px 0 #000, 1px 2px 0 #000; border-radius: 0; }
${P} .ps2-bx.off .ps2-bxbtn { background-color: transparent; box-shadow: none; }
/* The open card: a plain dark panel, so its text has a flat ground */
${P} .ar.open .ar-card .acard { background: #211f1d; box-shadow: inset 1px 1px 0 #000, inset 2px 2px 3px rgba(0,0,0,.5); }
${tubes("bronze", "background: linear-gradient(180deg, #34302c 0, #151312 22%, #070606 100%); border: 1px solid #000; box-sizing: border-box; box-shadow: inset 0 0 0 1px rgba(170,200,210,.2), 0 1px 0 rgba(255,244,220,.22); border-radius: 2px;", "linear-gradient(180deg, rgba(255,235,225,.8) 0 1.5px, rgba(255,255,255,.1) 1.5px 5px, rgba(0,0,0,.42) 5px)")}
${sockets("bronze")}
/* The plate's small line at full strength */
${P} .ps2-plate * { opacity: 1; }
.twod12-type .mk-win .twod12-actor > .window-content { scrollbar-color: #8f6d2a #0c0b0a; }`; })() },
  { key: "c", theme: "light", name: "C. Parchment and iron", text: "The light one. A vellum page with worn, darker edges, held on a board by forged iron straps and corner brackets. Headings in ink over a red rule, boxes ruled in ink, pools as ink-drawn tubes, cost buttons as umber plates, AP as gems in iron. One red wax seal, around the portrait.",
    css: (() => { const rimI = K.rimImage("iron", 4), pl = K.plateImage("umber", 14, { w: 90, h: 28 });
      return `${APP}.theme-light { --ui-bg: #eadcb8; --ui-panel: #efe2c1; --ui-panel-2: #e4d4ab; --ui-band: #d6c494; --ui-sheet-bg: #eadcb8; --ui-border: #6f5a36; --ui-rule-gold: #5b4420; --ui-faint: #594631; --s-faint: #594631; --ui-wash-base: #eadcb8; --ui-wash-base-red: #e2cfa6; --ui-btn-primary-bg: #4c3524; --ui-btn-primary-hover: #3a2718; --ui-btn-primary-ink: #fbefd9; --ui-pip-empty-bg: #cdbb8e; }
${K.frameCss("straps", 31)}
${win(`linear-gradient(rgba(0,0,0,.28), rgba(0,0,0,.28)), ${uri(K.plank(3).svg)} 0 0 / 260px 100%`, "#fbf3e0")}
${APP} { box-shadow: none; }
${APP} > .window-content, ${P}, ${P} .ps-body, ${P} .ps-main { background: ${T.vellumQuiet}, #eadcb8; }
/* The page's edge: worn and darker at the rim */
${APP} > .window-content { box-shadow: inset 0 0 0 1px rgba(90,62,24,.5), inset 0 0 10px 2px rgba(122,86,38,.5), inset 0 0 34px rgba(150,112,56,.28); }
${P}, ${P} .ps-body, ${P} .ps-main { background: none; }
${P} .ps2-plate { --wh: #b89c62; background: linear-gradient(180deg, rgba(150,112,56,.3), rgba(150,112,56,.12)); border-bottom: 2px solid #2a1c10; box-shadow: none; }
${P} .ps2-stats, ${P} .ps2-tiles { background: none; }
${P} .ps2-combat { background: rgba(255,246,220,.35); border-top: 1px solid #2a1c10; border-bottom: 1px solid #2a1c10; }
/* The portrait pressed into a red wax seal: the one red ornament */
${P} .ps2-port { width: 56px; height: 56px; padding: 9px; box-sizing: border-box; border: 0; border-radius: 50%; background: ${uri(K.waxRing(4))} 50% 50% / 100% 100% no-repeat; opacity: 1; }
${P} .ps2-tile, ${P} .ps2-sb, ${P} .np-guardbtn { background-color: #f3e8cb; border: 1px solid #3a2a18; border-radius: 0; box-shadow: 1px 1px 0 rgba(58,42,24,.45); }
${P} .ps2-tile { border-radius: 2px 3px 2px 4px / 3px 2px 4px 2px; border-width: 1.5px 1px 1px 1.5px; }
${P} .ps2-tile.mod { border-color: #2a2d32; box-shadow: 2px 2px 0 #2a2d32; }
${painted(4)}
${P} .ps-tabs { border-bottom: 2px solid #2a1c10; }
${P} .ps-tabs .tabbtn.active, ${P} .ps-tabs .tabbtn.active:first-child { background: #f3e8cb; background-clip: padding-box; border: 5px solid transparent; border-bottom: 0; ${img9(rimI, "stretch")} margin-bottom: -2px; height: 38px; }
/* Headings in ink, one red rule under them */
${P} .ps2-band { color: #1d130a; border-bottom: 1px solid #862a22; }
${P} .ps2-band[class*="wh-"] { border-bottom-color: #862a22; }
${plates("umber", "violet", "#fbefd9")}
${P} .ps2-st.no { border-image: none; background: transparent; box-shadow: none; border: 1px dashed #6f5a36; }
${P} .ps2-bxbtn { background-color: #f3e8cb; box-shadow: 1px 1px 0 rgba(58,42,24,.4); border-radius: 0; }
${P} .ps2-bx.off .ps2-bxbtn { background-color: transparent; box-shadow: none; }
${P} .ar.open .ar-card .acard { background: #f3e8cb; box-shadow: inset 0 0 0 1px rgba(58,42,24,.5); }
/* The Modifier's diamond beside a name: a dark outline, so gold and white hold on the page */
${P} i.autodia svg { overflow: visible; } ${P} i.autodia svg path { stroke: #2a1c10; stroke-width: 70px; paint-order: stroke; stroke-linejoin: round; }
${tubes("iron", "background: #d9c79a; border: 1.5px solid #2a1c10; box-sizing: border-box; border-radius: 3px 5px 4px 6px / 6px 4px 5px 3px; box-shadow: 1px 1px 0 rgba(58,42,24,.4);", "repeating-linear-gradient(60deg, rgba(20,10,4,.34) 0 1px, transparent 1px 4px), linear-gradient(180deg, rgba(255,255,255,.4) 0 1.5px, transparent 1.5px)")}
${P} .ps2-gauge .ps2-track i { height: 12px; }
${sockets("iron", "bronze")}
/* The plate's small line at full strength */
${P} .ps2-plate * { opacity: 1; }
${P} .ps2-plate .ps2-who, ${P} .ps2-plate .ps2-who * { color: #3a2a18; }
.twod12-type .mk-win .twod12-actor > .window-content { scrollbar-color: #4b4f56 #d6c494; }`; })() }
];
