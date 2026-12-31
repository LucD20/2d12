// Run with: node tools/tests/run.mjs (or node tools/tests/t599.mjs; build the packs first)
// v0.0.881 (Lucas's notes of 2026-12-19 on v0.0.880 and the Ash Cult report; archive/foundry-plans/fix-plan-880-notes.md): the fixes that can be checked without
// Foundry. Fault Line's Line keeps its Distance; Reach Spell doubles the Distance (times) and ends when the spell is rolled; Mind Needle's "On
// Tier 3" line counts only on a Tier 3; a Minion shows its lost ticks; Exhausted is a Condition on every creature; Save damage names its Action;
// Move back takes its move's log line back; the HUD has a Features tab; short chip labels.
import * as K from "./t501-corpus.mjs";
K.stubs();
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url).href;
const FR = await import(ROOTURL + "module/fxrules.mjs");
const SP = await import(ROOTURL + "module/split.mjs");
const CF = await import(ROOTURL + "module/config.mjs");
const SL = await import(ROOTURL + "module/statelines.mjs");
const FT = await import(ROOTURL + "module/floattext.mjs");
const DM = await import(ROOTURL + "module/data.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const HV = await import(ROOTURL + "module/hudview.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 500)}` : ""}`); };
const src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
const J = f => JSON.parse(src(`packs/_source/${f}`));

console.log("--- 1. Fault Line: a Line with a Distance is placed within it");
const fl = { areaCfg: { size: 4, shape: "line", within: 4, targets: "all" } };
check("areaConfigOf keeps the Line's Distance", CF.areaConfigOf(fl)?.within === 4, CF.areaConfigOf(fl));
check("a Line with no Distance still starts from you", CF.areaConfigOf({ areaCfg: { size: 3, shape: "line", within: 0 } })?.within === 0);
check("the Place Area chip carries it", /\|within:4\|/.test(CF.areaButton(fl)), CF.areaButton(fl));
check("the chip's within is read", src("module/inline.mjs").includes('else if (key === "within") cfg.within'));

console.log("--- 2. Reach Spell doubles the Distance");
const times = FR.normRule({ ruleType: "changesAction", what: "distance", times: 2, when: ["action:trait:spell"] });
check("times kept, no default plus", times.times === 2 && times.plus === undefined, times);
check("times clamped to 4, 1 dropped", FR.normRule({ ruleType: "changesAction", what: "distance", times: 9 }).times === 4 && FR.normRule({ ruleType: "changesAction", what: "distance", times: 1 }).times === undefined);
check("its sentence", FR.sentence(times) === "Their [Spell] Actions have double the Distance (with range bands, only the first band).", FR.sentence(times));
check("6 becomes 12, 8 sq. becomes 16", SP.changedDistance("6", [times]) === "12" && SP.changedDistance("8 sq.", [times]) === "16");
check("bands: the first doubles, the next never shorter", SP.changedDistance("4 / 8 / 12", [times]) === "8/8/12" && SP.changedDistance("2/8/12", [times]) === "4/8/12");
const v = SP.changedView({ id: "x", name: "Fault Line", system: { distance: "4", areaCfg: { within: 4, size: 4 } } }, { distance: [times], traits: [] });
check("an Area's placement range doubles too", v?.system.distance === "8" && v.system.areaCfg.within === 8, v?.system);
const reach = J("effects/reach-spell.effect.json");
check("Reach Spell ends when the spell is rolled (not through it)", !!reach.system.ends.theyUseAction && !reach.system.ends.theyUseAction.lastsThroughIt);
check("the changed spell's card says so", reach.system.rules.some(r => r.what === "actionLine" && r.line === "Reach Spell: its Distance is doubled."));
check("the HUD's Distance reads the change", /dist: hudActionDistance\(actor, i, changedSys\(i\)\)/.test(src("module/hud.mjs")) && src("module/hud.mjs").includes("changedView(i, actionChangesFor(actor, i, { newAction: true }))"));

console.log("--- 3. A card's state line by its Tier");
const L = { strained: "On Tier 3, the target's Cover is reduced." };
check("\"On Tier 3\" only on a Tier 3", SL.stateLinesFor(L, {}, { s: true }, 2).length === 0 && SL.stateLinesFor(L, {}, { s: true }, 3).length === 1);
check("\"On a Tier 2 or 3\" still", SL.stateLinesFor({ strained: "On a Tier 2 or 3, x." }, {}, { s: true }, 1).length === 0 && SL.stateLinesFor({ strained: "On Tier 2 or 3, x." }, {}, { s: true }, 2).length === 1);

console.log("--- 4. A Minion's ticks");
const tt = FT.tickTexts([{ text: "\u22121", color: "r" }, { text: "\u22122 NL" }, { text: "+1" }]);
check("\u22121 Tick, \u22122 Ticks NL, +1 Tick", tt.map(x => x.text).join("|") === "\u22121 Tick|\u22122 Ticks NL|+1 Tick" && tt[0].color === "r", tt);
check("used for Minions", src("module/floattext.mjs").includes("actor.system?.isMinion ? tickTexts(d) : d"));

console.log("--- 5. Exhausted for every creature");
const exh = J(`conditions/${fs.readdirSync(new URL("packs/_source/conditions/", ROOTURL)).find(f => /^exhausted/.test(f))}`);
check("a valued Condition with its hover text", exh.system.hasValue && /Speed lowered by the value/.test(exh.system.hoverText ?? "") && exh.system.rules.some(r => r.behavior === "exhaustedSleep"));
const fx = (value, extra = {}) => ({ disabled: false, statuses: new Set(["exhausted"]), flags: { twod12: { value, rules: [{ ruleType: "coreBehavior", behavior: "exhaustedSleep" }], ...extra } } });
check("the highest of the counter and the cards", RQ.exhaustedNowOf({ effects: [fx(1), fx(2)] }, 0) === 2 && RQ.exhaustedNowOf({ effects: [fx(1)] }, 3) === 3 && RQ.exhaustedNowOf({ effects: [] }, 0) === 0);
check("the counter's own effect isn't counted twice", RQ.exhaustedNowOf({ effects: [fx(4, { counter: "exhausted" })] }, 1) === 1);
check("a PC's and an NPC's full Grit and Speed read it", (src("module/data.mjs").match(/this\.grit = gritWith\(this\.gritFull, this\.exhaustedNow\)/g) ?? []).length === 2 && src("module/data.mjs").split("class NpcData")[1].includes("deriveSpeed(this);") && src("module/data.mjs").includes("m.speedMinus = (m.exhaustedNow ?? 0) + (m.strained ? 1 : 0)"));
check("a card's Exhausted ends with the encounter, the counter doesn't", RQ.endsWithEncounter({ flags: { twod12: { counter: "exhausted" } } }) === false);
check("an NPC's HUD click applies the Condition", src("module/effects.mjs").includes('(statusId === "exhausted" && this.type === "character")'));

console.log("--- 6. The report and Move back");
check("a Save Action's damage names its log line", src("module/actions.mjs").includes("cfg.logId = logId;") && src("module/inline.mjs").includes('actLog: cfg.logId ?? ""'));
check("Move back takes its move's log line back", /patchLine\(logId, \{ off: true, why: "Moved back" \}\)/.test(src("module/moment.mjs")));

console.log("--- 7. The HUD");
check("a Features tab for PCs and NPCs", HV.HUD_TABS_PC.some(t => t[0] === "feat") && HV.HUD_TABS_NPC.some(t => t[0] === "feat"));
const ln = HV.lineHtml({ id: "f1", name: "Aegis", pass: true, feat: true, state: "", stamps: [] });
check("a Feature's line opens its card", /data-hud="feat"/.test(ln) && !/data-hud="line"/.test(ln), ln);
check("the AP stamps stay only for keyboard focus", src("styles/hud.css").includes(".hb-ln:not(.pass):is(:hover, :has(:focus-visible)) > .hb-sts") && !src("styles/hud.css").includes(":is(:hover, :focus-within) > .hb-sts"));
check("apply damage automatically: on by default", /default: true {3}\/\/ v0\.0\.881/.test(src("module/settingsui.mjs")));

console.log("--- 8. Short chip labels (at most 3 words, numbers not counted)");
const labels = [];
for (const f of ["tools/content.mjs", "tools/party1-playtest.mjs"]) for (const m of src(f).matchAll(/@\w+\[[^\]]*\]\{([^}]*)\}/g)) labels.push([f, m[1]]);
for (const f of fs.readdirSync(new URL("../book/cards/stage0/", new URL("../", ROOTURL))).filter(f => f.endsWith(".json"))) for (const m of fs.readFileSync(new URL(`../book/cards/stage0/${f}`, new URL("../", ROOTURL)), "utf8").matchAll(/@\w+\[[^\]]*\]\{([^}]*)\}/g)) labels.push([f, m[1]]);
const words = t => String(t).replace(/<[^>]+>/g, "").split(/\s+/).filter(w => w && !/^[\d+\u2212−-]+$/.test(w)).length;
const long = labels.filter(([, t]) => words(t) > 3 && !/^\{\{/.test(t));
check(`no chip over 3 words (${labels.length} read)`, !long.length, long.slice(0, 10));

console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
