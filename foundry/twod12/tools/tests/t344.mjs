// Run with: node tools/tests/run.mjs (or node tools/tests/t344.mjs)
// v0.0.591 (the Situational tab's build, steps 1 and 2: foundry/mockups/sit-review, build-plan.md, decisions.md R1-R12): the frame every question
// shares (askHtml's fixed bands: the title, the sentence and the status keeping their line, the button row last), the words (the trims, a capital
// first letter, a free movement's sentence, the Forced Movement's status line and its one-line rule), the way out never an empty button, and the
// stylesheet's rules for them (the title shown, the reserved lines, one 22 px button, the off look, the pulse, the tab's word in the serif).
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
const src = f => fs.readFileSync(ROOT + f, "utf8");
/** The source without its comments (a how-to quoted in a comment is history, not text shown). */
const code = t => t.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map(l => l.replace(/(^|[^:"'`\\])\/\/.*$/, "$1")).join("\n");
const SF = await import(ROOTURL + "module/sitframe.mjs");
const PB = await import(ROOTURL + "module/pickbar.mjs");
const bands = h => [...h.matchAll(/<(?:span|i) class="(lb-[a-z0-9]+|fa-solid [^"]*)/g)].map(m => m[1].startsWith("fa-") ? "icon" : m[1]).filter(c => ["icon", "lb-head", "lb-text", "lb-note", "lb-stat", "lb-side", "lb-keys", "lb-acts"].includes(c));

console.log("--- (1) askHtml's fixed bands (step 1, R1 / R5)");
const all = SF.askHtml({ icon: "fa-wind", head: "Tumble", tag: "Tier 3", text: "Advance up to 3 squares.", note: "You can move through enemies' spaces.", stat: "", statCls: "cnt", opts: "<button>x</button>", keys: "<kbd>Esc</kbd>", left: "<button>Undo</button>", give: "<button>End move</button>" });
console.log("every band, in order:", bands(all).join(" > "));
console.log("the title line, its tag inside:", all.includes('<span class="lb-head"><b>Tumble</b> <span class="lb-tag">Tier 3</span></span>'));
console.log("the button row is the last band:", all.endsWith('<span class="lb-acts"><button>Undo</button><span class="lb-sp"></span><button>End move</button></span>'));
const bare = SF.askHtml({ text: "", stat: "" });
console.log("an empty sentence and an empty status keep their band (their line is reserved in the tab):", bands(bare).join(" > "), "| no note band when there is none:", !bare.includes("lb-note"));
const noStat = SF.askHtml({ text: "Which creature?" });
console.log("a question with no status has no status band:", bands(noStat).join(" > "));
console.log("acts: false (Move back's grid) leaves no button row:", bands(SF.askHtml({ text: "Back to where a Reaction could come:", opts: "<button>a</button>", acts: false })).join(" > "));

console.log("--- (2) a capital first letter (R6 / P7)");
for (const t of ["<b>Judge</b>: which creature?", "<b>Kaela</b>: the [C] damage goes to", '<b>Goblin Sneak</b> <span class="lb-tag">4 of the squad left</span><span class="lb-q">which one goes now?</span>', "who gains <b>Guard</b>?", "<b>Charge</b>: Which Melee weapon?"]) console.log(JSON.stringify(SF.splitLead(t)));

console.log("--- (3) a free movement's sentence (G1, Lucas's batch 3)");
console.log([SF.freeMoveText({ kind: "evade", n: 3 }), SF.freeMoveText({ kind: "walk", n: 6 }), SF.freeMoveText({ kind: "walk", n: 1, crawl: true }), SF.freeMoveText({ kind: "walk", n: 3, crawl: true }),
  SF.freeMoveText({ kind: "evade", n: 1, noFarther: { name: "Orc Warrior", dist: 3 } }), SF.freeMoveText({ kind: "walk", n: 4, free: true }), SF.freeMoveText({ kind: "walk", n: 5, free: true, lineTo: "Durgan" })].join(" | "));
const mv = code((src("module/move.mjs") + src("module/forcedmove.mjs")));
console.log("no rule clause, no \"Drag your token\", no \"triggers reactions\" in move.mjs:", !/no reactions; not into|Drag your token|triggers reactions\)/.test(mv));
console.log("the title is the Action's name:", mv.includes("freeMoveBar(c, kind, what, { title: actName || c.name })") && mv.includes("freeMoveBar(c, kind, what, { title: name, note, drag,"));
const B = await import(ROOTURL + "module/basic-data.mjs").catch(() => null);
const bd = B ? Object.values(B).find(v => v && typeof v === "object" && v.crawl) : null;
console.log("a card's Special, the muted second line (P24 B):", bd ? ["crawl", "tumble", "sneak", "advance", "safeMovement"].map(k => `${k}: ${JSON.stringify(SF.specialNote(bd[k]).slice(0, 48))}`).join(" | ") : "basic-data not read");
console.log("its inline tags read as words:", SF.specialNote({ lines: [{ label: "Special", text: "Make an @Check[appeal|dc:targets]{Appeal Check} or <b>an</b> @Check[instinct|dc:targets]{Instinct Check}." }] }));

console.log("--- (4) the Forced Movement's status line (G3 / P10 A) and its one-line rule (batch 3)");
console.log(["push", "pull", "slid", "reposition"].map(m => `${m}: ${SF.forcedStat(m, 3)} / ${SF.forcedStat(m, 1)} / "${SF.forcedStat(m, 0)}"`).join(" | "));
console.log(["push", "pull", "slid", "reposition"].map(m => SF.forcedDir(m, "Ogre Chieftain")).join(" | "));
for (const [m, nm, N] of [["push", "Ogre Chieftain", 2], ["pull", "Durgan", 2], ["slid", "", 1], ["reposition", "", 5], ["push", "the Ogre Chieftain of the Broken Teeth", 5]]) {
  const L = SF.forcedLine(m, SF.forcedDir(m, nm), N);
  console.log(`${m} ${N}: one line ${L.one} | text "${L.text}" | before a square "${L.stat(0)}" | on a square "${L.stat(N > 1 ? N - 1 : 1)}"`);
}
const fb = mv.slice(mv.indexOf("function forcedBar("), mv.indexOf("export function pushNodeForCell"));
console.log("forcedBar: no small print, no how-to, no result text:", !fb.includes("<small>") && !/click/i.test(fb.replace(/addEventListener\("click"/g, "")) && !fb.includes("lb-res"), "| Back a step:", fb.includes("Back a step</button>"));
console.log("the Collision's damage never in the HUD's status:", !/Vigor (damage|to each)/.test(mv), "| set(n) and warn():", fb.includes("set: n =>") && fb.includes("warn: t =>"));

console.log("--- (5) the way out (R11 / P7 C, G5)");
const stow = PB.pickBarHtml({ text: "<b>Darting Blade</b>: Stow Dagger (drawn with Setup)?", options: [{ id: "stow", label: "Stow Dagger" }, { id: "keep", label: "Keep in hand" }], cancel: "" });
console.log('cancel "" draws no button:', !stow.includes("__cancel") && !/<button[^>]*>\s*<\/button>/.test(stow), "| cancel false neither:", !PB.pickBarHtml({ options: [{ id: "a", label: "A" }], cancel: false }).includes("__cancel"), "| default Cancel:", PB.pickBarHtml({ options: [{ id: "a", label: "A" }] }).includes(">Cancel</button>"));
const callers = fs.readdirSync(ROOT + "module").filter(f => f.endsWith(".mjs")).filter(f => /pickBar\(\{[^\n]*cancel: ""/.test(src("module/" + f)));
console.log('no pickBar call passes cancel: "" any more:', callers.length ? callers.join(", ") : "none");
console.log("Judge's way out is Cancel (not Later):", src("module/actions.mjs").includes('text: `<b>${cardLink(item.name, item.uuid)}</b>: Which creature?`, options: optsMark, cancel: "Cancel" })'));
const mb = PB.pickBarHtml({ grid: true, text: '<b>Orc Warrior</b> <span class="lb-tag">Move back</span>Back to where a Reaction could come:', options: [{ id: "i3", label: "Rebuke · 3 sq." }, { id: "i1", label: "Snap Shot · 1 sq." }, { id: "start", label: "Where it started" }] });
console.log("Move back, a 2 x 2 grid:", bands(mb).join(" > "), "| its cells:", [...mb.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map(m => m[1]).join(" / "), "| the title and tag:", mb.includes('<b>Orc Warrior</b> <span class="lb-tag">Move back</span>'));
const M = await import(ROOTURL + "module/moment.mjs").catch(e => ({ err: e }));
if (M.backChoices) {
  console.log("its labels name the Reaction:", M.backChoices({ total: 4, start: { x: 0, y: 0 }, squaresAt: [{ idx: 1, x: 1, y: 0, by: "Rebuke" }, { idx: 3, x: 3, y: 0, by: "" }] }).map(c => c.label).join(" / "));
  const line = [0, 1, 2, 3, 4].map(x => ({ x })), by = M.backSquareBy(line, [{ moment: "movement", name: "Rebuke", holds: sq => Math.abs(sq.x - 0) <= 1 }, { moment: "entering", name: "Snap Shot", holds: sq => Math.abs(sq.x - 4) <= 1 }]);   // v0.0.771: a row says where its trigger holds
  console.log("backSquareBy (names by square):", JSON.stringify([...by.entries()]), "| backSquareIndices unchanged:", JSON.stringify(M.backSquareIndices(line, [{ moment: "movement", holds: sq => Math.abs(sq.x - 0) <= 1 }, { moment: "entering", holds: sq => Math.abs(sq.x - 4) <= 1 }])));
} else console.log("moment.mjs not read in the tests:", String(M.err?.message ?? "").slice(0, 60));

console.log("--- (6) the other trims (R6)");
const mod = fs.readdirSync(ROOT + "module").filter(f => f.endsWith(".mjs")).map(f => [f, code(src("module/" + f))]);
for (const s of ["Drag your token", "Click its token", "click here or the token", "here or its token", "Move your token, then Continue.", "Click the last square again", "Another enemy: click it", "click its new square", "click the square where it ends", "on the map, or pick it here", "its token or its picture", "Click to place.", "Click on the map to place."]) {
  const hit = mod.filter(([, t]) => t.includes(s)).map(([f]) => f);
  console.log(`"${s}":`, hit.length ? hit.join(", ") : "gone");
}

console.log("--- (7) the stylesheet (step 1)");
const css = src("styles/hud.css");
const has = s => css.includes(s);
console.log("the title shown (only the icon and the keys hidden):", !/\.lb-head,\s*\n[^{]*\.lb-keys \{ display: none/.test(css) && has(".twod12-linebar .lb-keys { display: none !important; }") && has(".twod12-linebar .lb-head {\n  display: flex;"));
console.log("the sentence and the status keep their line:", /\.lb-text \{[^}]*min-height: 15px;/.test(css), /\.lb-stat \{[^}]*min-height: 15px;[^}]*max-height: 15px;/.test(css));
console.log("one button, 22 px, 12 px semibold:", /\.twod12-linebar button \{[^}]*height: 22px;[^}]*padding: 0 7px;[^}]*font: 600 12px\/20px/.test(css), /\.h3-sit \.hb-btn \{[^}]*height: 22px;[^}]*font: 600 12px\/20px/.test(css));
console.log("off = outline, faint ink, no fill:", /\.twod12-linebar button:disabled,[^{]*\{[^}]*background: transparent;[^}]*color: var\(--ui-faint\)/.test(css), /\.h3-sit \.hb-btn:disabled,[^{]*\{[^}]*opacity: 1;[^}]*background: transparent;/.test(css));
console.log("22 x 22 hit areas (the remove mark, the use's stamp):", /\.h3-hd-x \{[^}]*width: 22px;[^}]*height: 22px;/.test(css), /\.hb-gr \.hb-st \{[^}]*height: 22px;/.test(css));
console.log("tags at the right in normal case:", /\.h3-si \.tg \{[^}]*text-transform: none;/.test(css), /\.lb-head \.lb-tag \{[^}]*margin-left: auto;[^}]*text-transform: none;/.test(css));
console.log("the pulse back (the Charge's 1A, Granted) and still under reduced motion:", has("animation: twod12-sit-pulse") && has(".twod12-hud .hb-gr.glow { animation: twod12-sit-pulse") && /@media \(prefers-reduced-motion: reduce\) \{\s*\.twod12-hud \.h3-si\.pulse,\s*\.twod12-hud \.hb-gr\.glow \{ animation: none; \}/.test(css));
console.log("the tab's word in Source Serif 4:", has(".twod12-hud .h3-rtabs .h3-rt { font-family: var(--ui-font-display); }"));
console.log("Granted's blocks glow:", src("module/hudview.mjs").includes('`<div class="hb-gr glow${'));
console.log("colors from tokens (the green You, the dark badge, the result's own color):", has(".lb-opt.you { background: var(--ui-btn-secondary-bg)") && has(".lb-opt.sq .lb-num { background: var(--ui-panel)") && has(".lb-stat .lb-res { color: inherit; }"));
