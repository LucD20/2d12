// Builds index.html: one self-contained page. node build.mjs
// "Today" is the system's own checkRollHtml (module/checkwindow.mjs) on each scenario's state; both windows are styled by the system's own
// stylesheets, in system.json's order, cut down to the rules that can match this page (so the page stays small and still opens anywhere);
// the proposal's arithmetic is the system's calc.mjs, inlined. Re-run it after a change to the system's CSS or to checkwindow.mjs.
import { readFileSync, writeFileSync } from "node:fs";
globalThis.foundry = { applications: {} };
globalThis.game = { settings: { get: () => true } };   // "Show the chances" on: today's window draws them only then
const HERE = new URL("./", import.meta.url), SYS = new URL("../../../twod12/", import.meta.url);
const { checkRollHtml, saveTierWords } = await import(new URL("module/checkwindow.mjs", SYS).href);
const { highlightText } = await import(new URL("module/config.mjs", SYS).href);
const { sentence, gateWhyNot, normRule } = await import(new URL("module/fxrules.mjs", SYS).href);
const { esc } = await import(new URL("module/util.mjs", SYS).href);

const IMG = (t, bg) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><rect width='64' height='64' fill='${bg}'/><circle cx='32' cy='25' r='12' fill='#d9c7a0'/><rect x='13' y='41' width='38' height='23' rx='9' fill='#d9c7a0'/><text x='32' y='30' font-family='sans-serif' font-size='13' font-weight='700' text-anchor='middle' fill='#2a2017'>${t}</text></svg>`)}`;
const WHO = { Sylwen: IMG("Sy", "#4d6a4f"), Aveline: IMG("Av", "#7a6234"), Durgan: IMG("Du", "#6b4a3a"), "Orc Warrior": IMG("Or", "#5a3c36"), "Goblin Sneak": IMG("Go", "#4f5a3a") };
const plain = s => String(s).replace(/<[^>]+>/g, "").replace(/⟦\w+:([^⟧]*)⟧/g, "$1");
// the Effects' own sentences (fxrules.mjs sentence on the rules tools/content.mjs gives these Conditions)
const R_SICK = { kind: "act", dir: "by", filter: { all: ["__save"], any: [], not: [] }, attrs: ["body", "instinct"], bb: { on: true, boons: 0, banes: 1, byValue: true } };
const R_DAUNT = { kind: "act", dir: "by", filter: { all: [], any: [], not: [] }, bb: { on: true, boons: 0, banes: 1 }, gate: { sees: true } };
const T_SICK = plain(sentence(normRule(R_SICK), { host: "effect", originName: "" }));
const T_DAUNT = plain(sentence(normRule(R_DAUNT), { host: "effect", originName: "Ogre Chieftain" }));
const W_DAUNT = gateWhyNot(R_DAUNT, { seesOrigin: false, originName: "Ogre Chieftain" });
const tierHtml = t => highlightText(esc(saveTierWords(t)));

// A scenario: `now` is the state actions.mjs askRoll hands checkwindow.mjs today; the rest is the proposal's data (the same roll).
const base = { adj: 0, adjLabel: "", adjDefault: 0, dcNote: "", boons: 0, banes: 0, favored: false, favoredLabel: "", doomed: false, doomedLabel: "", mods: [], notices: [], notes: [], tiers: null };
const S = [
  { id: "a", label: "a. Body Check (sheet)", actor: "Sylwen", attrKey: "body", attr: "Body", mod: -1, dc: 13, h1: "Body Check", winTitle: "Body Check",
    note: "<b>A plain Check, from the sheet's Attribute.</b> Sylwen, Body −1, DC 13 (the GM says the DC: the player changes it in the window). Nothing on her changes it. Today the window is nine blocks tall for this; the proposal is the name line, one folded heading and the result box.",
    now: { title: "Body Check" }, lines: [] },
  { id: "b", label: "b. Appeal Save (a Save card)", actor: "Orc Warrior", attrKey: "appeal", attr: "Appeal", mod: 1, dc: 13, h1: "Appeal Save", winTitle: "Appeal Save: Orc Warrior (Vulnerable 1, Low cover (1 Field Boon))",
    note: "<b>A target rolls its Save from an Action's Save card.</b> Aveline used Word of Radiance (a 2 Emanation around her, Appeal Save against her Power DC 13). She had 2 Banes left and switched the damage to Nonlethal; the Orc Warrior is Vulnerable 1 and has Low cover from the area's center. Today these are four chips with a name and a number; the proposal writes each as a line with what it is and why.",
    now: { title: "Appeal Save: Orc Warrior (Vulnerable 1, Low cover (1 Field Boon))",
      mods: [{ id: "syn:save:nl", name: "Nonlethal Save", boons: 1, banes: 0, match: true }, { id: "syn:save:ub", name: "Caster's Banes", boons: 2, banes: 0, match: true },
        { id: "syn:save:vul", name: "Vulnerable 1", boons: 0, banes: 1, match: true }, { id: "syn:save:cover", name: "Low cover", boons: 1, banes: 0, bb: "field", match: true }],
      tiers: { t1: '3d6[mind,holy], "Pushed 3."', t2: '2d6[mind,holy], "Pushed 2."', t3: '1d6[mind,holy], "Pushed 1."' } },
    lines: [
      { id: "syn:save:nl", kind: "boon", n: 1, name: "Nonlethal", where: "Aveline's choice", text: "Aveline switched the damage to Nonlethal: every creature gains 1 Boon on its Save.", start: "on" },
      { id: "syn:save:ub", kind: "boon", n: 2, name: "Aveline's Banes, turned around", where: "her side of the Action", text: "Each Bane the user of a Save Action has left gives every target 1 Boon on its Save.", start: "on" },
      { id: "syn:save:vul", kind: "bane", n: 1, name: "Vulnerable 1", where: "on you", lasts: "EoT", text: "Vulnerable gives you that many Banes on a Save.", start: "on" },
      { id: "syn:save:cover", kind: "boon", n: 1, bb: "field", name: "Low cover", where: "from the area's center", text: "Cover against an area is counted from its Point of Origin: Low cover is 1 Field Boon on your Save.", start: "on" }] },
  { id: "c", label: "c. Shake Off", actor: "Aveline", attrKey: "body", attr: "Body", mod: 1, dc: 13, h1: "Shake Off: Body Save", winTitle: "Shake Off: Body Save: Aveline",
    note: "<b>Shake Off, a Save against a Lingering</b> (its DC 13, the better of Aveline's Body and Instinct: Body +1). She is Sickened 1, which counts on Body and Instinct Saves. The three Tier texts are the ones <code>inline.mjs</code> passes today.",
    now: { title: "Shake Off: Body Save: Aveline", mods: [{ id: "e1:0", name: "Sickened 1", boons: 0, banes: 1, match: true }],
      tiers: { t1: "No effect (Lingering continues).", t2: "Half damage at end of turn, then ends.", t3: "Lingering ends immediately." } },
    lines: [{ id: "e1:0", kind: "bane", n: 1, name: "Sickened 1", where: "on you", lasts: "EoE", text: T_SICK, start: "on" }] },
  { id: "d", label: "d. Instinct Check vs the targets (Tumble)", actor: "Goblin Sneak", attrKey: "instinct", attr: "Instinct", mod: 2, dc: 13, h1: "Instinct Check", winTitle: "Instinct Check: Goblin Sneak vs Aveline, Durgan",
    cardLines: [["Against", "Aveline, Durgan: the highest Instinct DC (Durgan's, 11 + 2)"]],
    note: "<b>Tumble's Check, against the targeted creatures' DC.</b> A Goblin Sneak (Instinct +2) tumbles through Aveline (Instinct +1) and Durgan (Instinct +2): DC 13, the highest, and 1 Bane for the second creature. Today that Bane is put on the Banes button with no name, and the creatures are only in the window's title; the proposal writes both. The goblin also carries Smite's light, whose rule is a note (it changes no number): see the two options for notes.",
    now: { title: "Instinct Check: Goblin Sneak vs Aveline, Durgan", banes: 1, notes: [{ name: "Smite (Bright light 1)", title: "Smite", text: "1 Bane when it tries to Hide (by hand: Hide isn't written yet)." }] },
    lines: [{ id: "syn:targets", kind: "bane", n: 1, name: "A second creature", where: "Tumble", text: "The Check is against the highest DC of the creatures whose spaces your path crosses, with 1 Bane for each creature beyond the first.", start: "on" }],
    notes: [{ title: "Smite", where: "on you", lasts: "1 round", text: "1 Bane when it tries to Hide (by hand: Hide isn't written yet)." }] },
  { id: "e", label: "e. Unconscious, and an Effect that doesn't apply", actor: "Durgan", attrKey: "body", attr: "Body", mod: 3, dc: 13, h1: "Body Save", winTitle: "Body Save",
    note: `<b>A Save from the sheet (Shift-click) by an Unconscious creature.</b> Durgan, Body +3: Unconscious makes the roll Doomed, Sickened 1 counts, and he is Daunted of an Ogre Chieftain he doesn't see, so Daunted's Bane doesn't apply. Today Doomed is a pressed button named "Unconscious (Doomed)" and Daunted isn't drawn at all (its "When it works" fails, so <code>modifierList</code> drops it). The proposal gives each a line; the Daunted line has an empty box and can be counted by hand, as in the roll dialog since v0.0.652.`,
    now: { title: "Body Save", doomed: true, doomedLabel: "Unconscious (Doomed)", mods: [{ id: "e1:0", name: "Sickened 1", boons: 0, banes: 1, match: true }] },
    lines: [
      { id: "syn:doom", kind: "doom", n: 0, name: "Unconscious", where: "on you", text: "Unconscious: all your Rolls are Doomed.", start: "on" },
      { id: "e1:0", kind: "bane", n: 1, name: "Sickened 1", where: "on you", lasts: "EoE", text: T_SICK, start: "on" },
      { id: "e2:0", kind: "bane", n: 1, name: "Daunted", where: "on you, of Ogre Chieftain", lasts: "1 round", text: T_DAUNT, start: "na", why: W_DAUNT }] }
];
const scenarios = S.map(s => {
  const now = { ...base, actorName: s.actor, actorImg: WHO[s.actor], attrKey: s.attrKey, baseMod: s.mod, dc: s.dc, ...s.now };
  now.fxOn = new Set(now.mods.filter(m => !m.info && m.match).map(m => m.id));
  return { id: s.id, label: s.label, note: s.note, actor: s.actor, img: WHO[s.actor], attr: s.attr, mod: s.mod, dc: s.dc, h1: s.h1, winTitle: s.winTitle, cardLines: s.cardLines ?? [],
    tiers: now.tiers ? [1, 2, 3].map(n => tierHtml(now.tiers[`t${n}`])) : null, lines: s.lines, notes: s.notes ?? [], today: checkRollHtml(now) };
});

/* ---- the system's CSS, cut down to the rules that can match this page ---- */
const pageJs = readFileSync(new URL("page.js", HERE), "utf8"), pageCss = readFileSync(new URL("page.css", HERE), "utf8");
const words = new Set((pageJs + JSON.stringify(scenarios) + " application twod12 twod12-type classwin pickwin pw-compact ckwin rolldlg ckd themed theme-dark theme-light window-header window-title window-content header-control cw").match(/[A-Za-z_][\w-]*/g));
const canMatch = sel => sel.replace(/:not\([^()]*\)/g, "").split(",").some(part => { const cls = part.match(/\.[A-Za-z_][\w-]*/g) ?? [], ids = part.match(/#[A-Za-z_][\w-]*/g) ?? []; return !ids.length && cls.every(c => words.has(c.slice(1))); });
function prune(css) {
  let out = "", i = 0;
  while (i < css.length) {
    const open = css.indexOf("{", i);
    if (open < 0) break;
    const semi = css.indexOf(";", i);
    if (semi >= 0 && semi < open && /^\s*@/.test(css.slice(i, semi))) { i = semi + 1; continue; }   // @import, @charset
    let depth = 1, j = open + 1;
    while (j < css.length && depth) { if (css[j] === "{") depth++; else if (css[j] === "}") depth--; j++; }
    const head = css.slice(i, open).trim(), body = css.slice(open + 1, j - 1);
    if (/^@(media|scope|container|supports|layer)\b/.test(head)) { const inner = prune(body); if (inner.trim()) out += `${head} {\n${inner}}\n`; }
    else if (head.startsWith("@")) { /* @font-face, @keyframes: not needed here */ }
    else if (canMatch(head)) out += `${head} { ${body.trim()} }\n`;
    i = j;
  }
  return out;
}
const FILES = JSON.parse(readFileSync(new URL("system.json", SYS), "utf8")).styles;
const version = JSON.parse(readFileSync(new URL("system.json", SYS), "utf8")).version;
let kept = 0;
const sysCss = FILES.map(f => { const p = prune(readFileSync(new URL(f, SYS), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")); kept += p.length; return `/* ---- ${f} (the rules that can match this page) ---- */\n${p}`; }).join("\n");
const css = pageCss.replace("/*@@SYSTEM@@*/", `/* ==========================================================================================================
   2. THE SYSTEM'S OWN CSS (foundry/twod12/styles, v${version}, system.json's order), unchanged, cut down by build.mjs.
   ========================================================================================================== */\n${sysCss}`);
const calc = readFileSync(new URL("module/calc.mjs", SYS), "utf8").replace(/^export /gm, "");
const PROP_WIDTH = Number(process.env.W) || 520;

writeFileSync(new URL("index.html", HERE), `<!doctype html>
<html lang="en" class="twod12-type">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Check Window Mockup</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,400;0,600;0,700;0,800;1,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,600;0,8..60,700;1,8..60,400&display=swap" rel="stylesheet">
<style>
${css}
</style>
</head>
<body class="theme-dark">
<div class="pg">
  <div class="pg-top"><h1>The Check and Save window, in option D's design</h1><button type="button" class="pg-btn" id="reset">Reset this roll</button><button type="button" class="pg-btn" id="theme">Light</button></div>
  <p class="pg-lead">Left, today's window (v${version}), drawn by the system's own <code>checkRollHtml</code> and CSS. Right, the proposal: the roll dialog's pieces (the result box, the ledger, the Tier lines, the bottom bar) on the same roll. The proposal clicks: open "The roll", switch a line, add by hand, change the DC; every number is recomputed with the system's <code>calc.mjs</code>.</p>
  <div class="pg-pick"><span>Scenario</span><span id="scn" style="display:contents"></span></div>
  <div class="pg-pick"><span>Notes</span><span id="nopt" style="display:contents"></span></div>
  <div class="pg-note" id="scnnote"></div>
  <div class="pg-stage">
    <div class="pg-col"><h2>Today <small>· 460 px</small></h2><div id="today"></div></div>
    <div class="pg-col"><h2>Proposal <small>· ${PROP_WIDTH} px · "The roll" starts folded, as every group of the roll dialog</small></h2><div id="prop"></div></div>
  </div>
  <p class="pg-foot">The window frame, a bare button and a bare field stand for Foundry's own stylesheet (an approximation); everything inside is the system's CSS. The creatures' Modifiers are stand-ins; the sums, the Tiers' ranges and the chances are computed from them. The decisions and the questions: <code>notes.md</code>.</p>
</div>
<script>
// ---- foundry/twod12/module/calc.mjs, v${version}, as it is (its "export" words removed) ----
${calc}
</script>
<script>
window.SCENARIOS = ${JSON.stringify(scenarios).replace(/</g, "\\u003c")};
window.PROP_WIDTH = ${PROP_WIDTH};
</script>
<script>
${pageJs}
</script>
</body>
</html>
`);
console.log(`index.html written: ${scenarios.length} scenarios, system CSS kept ${Math.round(kept / 1024)} KB, proposal ${PROP_WIDTH} px`);
console.log({ T_SICK, T_DAUNT, W_DAUNT });
