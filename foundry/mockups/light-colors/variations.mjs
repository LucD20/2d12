// The variations of the light PC sheet: each one's tokens (the values `.theme-light` takes in styles/tokens.css) and which of the shared rules it uses.
// build.mjs writes css/<key>.css from this, and the page's texts. Mockup only: nothing here is loaded by the system.
const P = ".twod12-type .twod12-actor .twod12.sheet.pcs.ps2";

/** The rules every variation shares (actor-sheets.css would take them). They read tokens only, so the theme decides. */
export const RULES = {
  page: `/* The page under the tabs takes the sheet's own page color (today it reads --ui-bg, which the HUD and the windows also use) */
${P} .ps-main { --ui-bg: var(--ui-sheet-bg); }`,
  head: `/* A heading's word is ink; its line, diamond and stamps keep their color */
${P} .ps2-band,
${P} .ps2-band > b,
${P} .ps2-name,
${P} .ps2-lists .ps2-hk { color: var(--ui-head); }`,
  wash: `/* A Frequency heading's wash: its own strength on the sheet, starting from the page's color and ending sooner */
${P} .ps2-band[class*="wh-"],
${P} .ps2-band.wh-encounter {
  --wa: var(--ui-wash-sheet);
  --wb: var(--ui-sheet-bg);
  background: linear-gradient(90deg, color-mix(in oklab, var(--wh) var(--wa), var(--wb)), var(--ui-bg) var(--ui-wash-sheet-end));
}`,
  boxes: `/* A Basic Action is a box in the boxes' tone (it was the top's cream, which is now the page); a row's hover is the hover tone */
${P} .ps2-bxbtn { background: var(--ui-panel-2); }
${P} .ps2-bxbtn:hover { background: var(--ui-band); }
${P} .ps2-bar:hover { background: var(--ui-hover); }`,
  off: `/* A cost that can't be paid: an empty outline. No dashes, no strike-through */
${P} .ps2-st.no { color: var(--ui-faint); border: 1px solid var(--ui-hairline); text-decoration: none; }
/* A used row: the faint ink in the place of 55% opacity (which fell under 4.5:1) */
${P} .ps2-oa.off .ps2-bar > :not(.ps2-sts):not(.autodia),
${P} .ps2-oa.off .ps2-bar .ps2-dv b { opacity: 1; color: var(--ui-faint); }
/* A Basic Action that can't be used: no box, a plain edge */
${P} .ps2-bx.off .ps2-bxbtn { border-left-style: solid; border-left-color: var(--ui-hairline); }`,
  pips: `/* An empty AP diamond keeps the AP's blue on its edge */
${P} .ps2-pips .pip { background: transparent; border-color: var(--ui-ap-ink); }`,
  scroll: `/* The window's scrollbar: slim and muted, as hud.css has it */
.twod12-type .twod12-actor > .window-content { scrollbar-width: thin; scrollbar-color: var(--ui-border) transparent; }`,
  plate: `/* The line under the name: full strength (at 85% opacity on the plate's fade it fell under 4.5:1) */
${P} .ps2-l1 { opacity: 1; }`,
  plateNeutral: `/* The name plate fades from the border's grey (it reads the stamp's color, which on this ground would tint the plate) */
${P} .ps2-plate { --wh: var(--ui-border); }`
};
const FIX = ["page", "head", "wash", "boxes", "off", "pips", "plate", "scroll"];
/** Today's light values of the tokens the page shows as swatches (styles/tokens.css, .theme-light). */
export const TODAY = { "--ui-bg": "#e8ddc6", "--ui-panel": "#f4ebd8", "--ui-panel-2": "#e7d9ba", "--ui-ink": "#24190f", "--ui-rule-gold": "#78571e", "--ui-btn-primary-bg": "#7d5b1f", "--ui-sheet-bg": "#e8ddc6" };

export const VARIATIONS = [
  { key: "today", letter: "0", name: "Today", idea: "The light sheet as built in v0.0.914.",
    changes: "Nothing. The page under the tabs is a darker tan than the top, the Frequency headings carry the washes of v0.0.911, and a cost you cannot pay is dashed and struck.",
    cost: "", tokens: null, rules: [] },
  { key: "a", letter: "A", name: "Cream page", idea: "Today's palette with one page color: cream from top to bottom, tan only where something is a box.",
    changes: "The page under the tabs is the top's cream. Frequency headings lose the wash and keep their colored line and diamond. Heading words and the name are ink; bronze stays on lines, stamps and numbers. A cost you cannot pay is an empty outline. Empty AP diamonds keep a blue edge. The scrollbar is slim.",
    cost: "The washes Lucas chose on 2026-12-22 are gone from the sheet in light (dark keeps them).",
    tokens: { "--ui-sheet-bg": "#f4ebd8", "--ui-head": "#24190f", "--ui-wash-sheet": "0%", "--ui-wash-sheet-end": "70%" }, rules: FIX },
  { key: "b", letter: "B", name: "Cream page, washes kept", idea: "A, with the washes rebuilt for light: each starts from the page's own cream, is deeper and ends before the middle of the row.",
    changes: "All of A. The washes stay: 30% of the Frequency's color mixed into the page's cream (today 20% into a brighter cream), gone at 45% of the width (today 70%). The words on them are ink.",
    cost: "Five colored bands on one page. Once per encounter reads as a brick band; it cannot be both red and pale.",
    tokens: { "--ui-sheet-bg": "#f4ebd8", "--ui-head": "#24190f", "--ui-wash-sheet": "30%", "--ui-wash-sheet-end": "45%" }, rules: FIX },
  { key: "c", letter: "C", name: "White paper, costs in blue", idea: "No accent color: the paper is near white, lines and titles are ink, and a cost stamp takes the AP's blue because AP is what it costs.",
    changes: "Near-white page, grey boxes, dark grey lines. Bronze is gone. An Action's stamp is AP blue (a Reaction's stays purple). Escalation marks and the accent numbers turn dark grey. No washes. The fixes of A.",
    cost: "Stamp blue is the hue of Once per round's diamond and line, and close to Resolve. Every primary button of the system turns blue in light. The dark theme keeps bronze, so the two themes no longer share an accent.",
    tokens: {
      "--ui-bg": "#efede8", "--ui-panel": "#fbfaf7", "--ui-panel-2": "#efede8", "--ui-band": "#e1ded7", "--ui-hover": "rgba(27, 26, 24, 0.06)",
      "--ui-border": "#9d9990", "--ui-hairline": "rgba(27, 26, 24, 0.24)", "--ui-rule-gold": "#4a4741", "--ui-rule-inner": "rgba(27, 26, 24, 0.2)",
      "--ui-ink": "#1b1a18", "--ui-mute": "#55524c", "--ui-faint": "#69665f", "--ui-gold": "#3a3833", "--ui-chev": "#1b1a18",
      "--ui-btn-primary-bg": "#2b5080", "--ui-btn-primary-hover": "#234269", "--ui-btn-primary-ink": "#f8f9fb",
      "--ui-btn-secondary-bg": "#efede8", "--ui-btn-secondary-hover": "#e1ded7", "--ui-btn-secondary-border": "#8c8880", "--ui-btn-ink-light": "#fbfaf7",
      "--ui-pip-empty-bg": "#efede8", "--ui-pip-empty-border": "#77736b",
      "--ui-sheet-bg": "#fbfaf7", "--ui-head": "#1b1a18", "--ui-wash-sheet": "0%", "--ui-wash-sheet-end": "70%" }, rules: [...FIX, "plateNeutral"] },
  { key: "d", letter: "D", name: "Cool stone, bronze kept", idea: "The accent stays and the ground changes: bronze on a cool grey stands out where bronze on tan disappears.",
    changes: "Cool grey page and boxes, near-black ink with a little green in it. Bronze stays on lines, stamps, numbers and Escalation, a little deeper. No washes. The fixes of A.",
    cost: "The warm parchment look is gone in light, and the book's page is still cream. Portraits and icons painted for a warm ground sit on a cool one.",
    tokens: {
      "--ui-bg": "#dee2df", "--ui-panel": "#eceeec", "--ui-panel-2": "#dce0dd", "--ui-band": "#cbd1cd", "--ui-hover": "rgba(28, 33, 32, 0.06)",
      "--ui-border": "#8e9692", "--ui-hairline": "rgba(28, 33, 32, 0.24)", "--ui-rule-gold": "#7a5518", "--ui-rule-inner": "rgba(122, 85, 24, 0.26)",
      "--ui-ink": "#1c2120", "--ui-mute": "#49524f", "--ui-faint": "#5b6562", "--ui-gold": "#6e4a0c", "--ui-chev": "#1c2120",
      "--ui-btn-primary-bg": "#7d5516", "--ui-btn-primary-hover": "#684611", "--ui-btn-primary-ink": "#fbf6ea",
      "--ui-btn-secondary-bg": "#dce0dd", "--ui-btn-secondary-hover": "#cbd1cd", "--ui-btn-secondary-border": "#7f8783", "--ui-btn-ink-light": "#f4f6f4",
      "--ui-pip-empty-bg": "#dce0dd", "--ui-pip-empty-border": "#6c7470",
      "--ui-sheet-bg": "#eceeec", "--ui-head": "#1c2120", "--ui-wash-sheet": "0%", "--ui-wash-sheet-end": "70%" }, rules: [...FIX, "plateNeutral"] },
  { key: "e", letter: "E", name: "Ivory and bottle green", idea: "A different accent: deep green for lines, stamps and numbers on a paler, less yellow paper.",
    changes: "Ivory page, linen boxes. Bottle green takes bronze's place on lines, stamps, numbers and Escalation. At will moves to a yellower olive so it is not the accent. No washes. The fixes of A.",
    cost: "The accent is the hue of Tier 2 and of success, and near At will even after the move. Every primary button of the system turns green in light. The dark theme keeps bronze.",
    tokens: {
      "--ui-bg": "#e9e4d7", "--ui-panel": "#f7f3ea", "--ui-panel-2": "#e9e3d5", "--ui-band": "#dbd4c2", "--ui-hover": "rgba(28, 33, 29, 0.06)",
      "--ui-border": "#a09985", "--ui-hairline": "rgba(28, 45, 38, 0.26)", "--ui-rule-gold": "#245a48", "--ui-rule-inner": "rgba(36, 90, 72, 0.26)",
      "--ui-ink": "#1c211d", "--ui-mute": "#4b5047", "--ui-faint": "#62665b", "--ui-gold": "#1d5340", "--ui-chev": "#1c211d",
      "--ui-btn-primary-bg": "#23594a", "--ui-btn-primary-hover": "#1b4739", "--ui-btn-primary-ink": "#f7f5ec",
      "--ui-btn-secondary-bg": "#e9e3d5", "--ui-btn-secondary-hover": "#dbd4c2", "--ui-btn-secondary-border": "#8a8472", "--ui-btn-ink-light": "#f7f3ea",
      "--ui-pip-empty-bg": "#e9e3d5", "--ui-pip-empty-border": "#77735f",
      "--ui-fq-atwill": "#5d6b10",
      "--ui-sheet-bg": "#f7f3ea", "--ui-head": "#1c211d", "--ui-wash-sheet": "0%", "--ui-wash-sheet-end": "70%" }, rules: FIX }
];

/** A variation's CSS file. */
export function cssOf(v) {
  const t = Object.entries(v.tokens).map(([k, x]) => `  ${k}: ${x};`).join("\n");
  return `/* Light PC sheet, variation ${v.letter}: ${v.name}. MOCKUP (foundry/mockups/light-colors), written by build.mjs from variations.mjs.
   ${v.idea}
   To build it: the values below go into \`.theme-light\` in styles/tokens.css; the rules go into styles/actor-sheets.css in the place of the
   ones they repeat. Four tokens are new: --ui-sheet-bg, --ui-head, --ui-wash-sheet, --ui-wash-sheet-end. For dark to stay as it is, give them
   today's values there: var(--ui-bg), var(--ui-gold), var(--ui-wash), 70%. The rules for a cost that can't be paid, the empty AP diamonds
   and the scrollbar read tokens both themes have, so they change dark too. */
.theme-light {
${t}
}

${v.rules.map(r => RULES[r]).join("\n\n")}
`;
}
