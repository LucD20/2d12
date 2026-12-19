// Run with: node tools/tests/run.mjs (or node tools/tests/t513.mjs)
// v0.0.756 (Lucas's checklist on v0.0.755, its seven FAILs): Pass answers one Reaction offer alone; Prone refuses a drag in combat whenever it is on
// (and never out of combat); a valued condition's number is not printed twice ("Vulnerable 2 2"); "+ Add an ending" opens its menu in a real
// sheet; a Save card's damage is rolled by its Damage button only; the sheet's Slowed square is the combat strip's.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), debounce: f => f, setProperty() {} } };
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG = { statusEffects: [] }; globalThis.Combat = class {};
globalThis.game = { settings: { get: () => false }, user: { id: "u", isGM: true, targets: new Set() }, users: [], combat: null, items: [], packs: new Map(), actors: [] };
globalThis.ui = { notifications: { warn() {}, info() {} } };
const bad = [];
const check = (label, ok) => { console.log(`${label}:`, ok); if (!ok) bad.push(label); };

console.log("--- folk-gold: Pass on Steel Rebound leaves Stone Blood waiting (moment.mjs answerGroup)");
const M = await import(ROOTURL + "module/moment.mjs");
const rows = () => [{ i: 0, actorUuid: "Actor.durgan", state: "wait" }, { i: 1, actorUuid: "Actor.durgan", state: "wait" }, { i: 2, actorUuid: "Actor.tobin", state: "wait" }];
let r = rows(); M.answerGroup(r, 1, "pass");
check("Pass: that offer alone", r.map(x => x.state).join(",") === "wait,pass,wait");
check("then Stone Blood can still be used", M.answerGroup(r, 0, "use") && r[0].state === "use");
r = rows(); M.answerGroup(r, 0, "use");
check("Use: his other offer is passed (once per triggering Action), Tobin's waits", r.map(x => x.state).join(",") === "use,pass,wait");
r = rows(); M.answerGroup(r, 0, "passAll");
check("the group header's Pass: both of his", r.map(x => x.state).join(",") === "pass,pass,wait");

console.log("--- fx5-behavior: Prone refuses a drag in combat, on its turn or not, and never out of combat (move.mjs dragBlockedBy)");
const MV = await import(ROOTURL + "module/move.mjs");
const prone = [{ rule: { ruleType: "limits", blocksActions: true, when: [{ or: ["action:trait:move", "action:name:evade"] }, { not: { or: ["action:name:crawl", "action:name:stand", "action:name:break-free"] } }] }, effect: { name: "Prone" } }];
const pinned = [{ rule: { ruleType: "limits", blocksActions: true, when: ["action:trait:move"] }, effect: { name: "Pinned" } }];
check("out of combat: never", MV.dragBlockedBy(prone, null, { inFight: false }) === "");
check("in combat, no squares (off its turn, or squares left from an Advance): Prone", MV.dragBlockedBy(prone, null, { inFight: true }) === "Prone");
check("a Crawl's squares: allowed", MV.dragBlockedBy(prone, null, { inFight: true, crawlLeft: true }) === "");
check("a rule that blocks the Crawl too: still refused", MV.dragBlockedBy(pinned, null, { inFight: true, crawlLeft: true }) === "Pinned");
check("no limit: free", MV.dragBlockedBy([], null, { inFight: true }) === "");
check("wired: preMoveToken reads it before its turn's combatant", /const blockedBy = dragBlockedBy\(facts\.limitRules\(\), facts\.actor, \{ inFight, crawlLeft \}\);[\s\S]{0,300}if \(!c\) return \{ ok: true, charge: false \};/.test(src("module/moveplan.mjs")));

console.log("--- fx-save-vulnerable: one number (calc.mjs nameLessCount; rolldlg theirSave; chatcards)");
const { nameLessCount } = await import(ROOTURL + "module/calc.mjs");
check("Vulnerable 2 counted 2 is Vulnerable", nameLessCount("Vulnerable 2", 2) === "Vulnerable");
check("Vulnerable 1 counted 1 is Vulnerable", nameLessCount("Vulnerable 1", 1) === "Vulnerable");
check("another number stays", nameLessCount("Vulnerable 2", 1) === "Vulnerable 2" && nameLessCount("Low cover", 1) === "Low cover");
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const inp = { save: { label: "Body Save", targets: { tob: { attr: "Body", mod: 1, mods: [{ id: "turn|v:0", name: "Vulnerable 2", boons: 0, banes: 2, match: true }] } } }, creatures: [{ uuid: "tob", name: "Tobin" }], chips: [] };
let line = null; try { line = RD.theirSave(inp, {}, "tob").lines.find(l => l.id.endsWith("turn|v:0")); } catch (e) { line = { name: `error: ${e.message}` }; }
check("Kaela's dialog, Their Saves: \"Vulnerable\" ▼2", line?.name === "Vulnerable" && line?.amount === "▼2");
const CC = await import(ROOTURL + "module/chatcards.mjs");
const sum = CC.rollSumModel({ d1: [5], d2: [6], mods: [{ v: 1, label: "Body" }], total: 10, tier: 1, dc: 13, sources: [{ name: "Vulnerable 2", boons: 0, banes: 2 }], boonFaces: [], baneFaces: [1, 1] });
check("the card's written sum: \"−2 Vulnerable\"", sum.entries.some(e => e.name === "Vulnerable" && e.n === 2));
check("the dialog's own line strips it too", RD.lineOf({ id: "x", kind: "bane", n: 2, label: "Vulnerable 2", start: "on" }, { on: {} }).name === "Vulnerable");

console.log("--- fx5-applied-edit: \"+ Add an ending\" opens its menu (item-sheet.mjs passes the menu's name, not true)");
check("the sheet passes add as it is", src("module/item-sheet.mjs").includes("add: this._fr.add || false,") && !src("module/item-sheet.mjs").includes("add: !!this._fr.add"));
const V = await import(ROOTURL + "module/fxsheet.mjs");
check("with add \"@ends\" the listing shows the endings to add", V.fxTabHtml({ host: "effect", name: "Vulnerable", rules: [], ends: {}, add: "@ends" }).includes('data-f="ends.'));
const css = src("styles/items-dialogs.css");
check("the editor's buttons keep their ink on focus and when pressed", css.includes(".twod12-type .application.twod12-styled .fr-tab :is(button.fl-b, button.fr-addd, .fr-seg button, .fr-step button, .fl-hsw button):is(:hover, :active) { background: var(--ui-hover); color: var(--ui-ink); }"));   // v0.0.757: one block for every state (t514)

console.log("--- dsn-effects-wait: the Save card's damage waits for its Damage button (inline.mjs)");
const I = await import(ROOTURL + "module/inline.mjs");
const un = I.unrolledComps([{ formula: "2d6", pool: "B", sub: "Fi" }], false);
check("a Tier's damage named, not rolled", un.length === 1 && un[0].total === null && un[0].formula === "2d6" && I.needsRoll(un));
check("a rolled one needs nothing", !I.needsRoll([{ total: 7 }]) && !I.needsRoll([]));
const il = src("module/inline.mjs");
check("the Action's Save card rolls nothing when posted", il.includes("tierDmg: await prerollTiers(cfg, rows, { roll: false })"));
check("the Save roll keeps it unrolled on that card", (il.match(/st\.cc \? \{ comps: unrolledComps\(parts\.damage, cfg\.nonlethal\), rolls: \[\] \}/g) ?? []).length === 2);
check("the Damage button rolls it, once a Tier, its dice on the card", il.includes("if (!needsRoll(g.comps)) continue;") && il.includes("save: true, rolls: dmgRolls, actLog: cfg.logId ?? \"\" });") && il.includes("...rolledNow, ...(st.tierDmg?.emp"));

console.log("--- formula-numbers: the sheet's Slowed square is the combat strip's");
const hbs = src("templates/actor-sheet-pc.hbs"), sheetCss = src("styles/actor-sheets.css"), strip = src("styles/chrome.css"), tok = src("styles/tokens.css");
check("one struck look, a token used by both", (tok.match(/--ui-ap-struck: linear-gradient/g) ?? []).length === 2 && strip.includes("background: var(--ui-ap-struck);") && sheetCss.includes("background: var(--ui-ap-struck);"));
check("the sheet's square has no × and is sized as the others", hbs.includes('<span class="pip slowed" role="img"') && !hbs.includes("&times;</span>") && sheetCss.includes(".ps2-pips .pip {"));

console.log(bad.length ? `FAILED: ${bad.join(" | ")}` : "all pass");
