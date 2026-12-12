// Run with: node tools/tests/run.mjs (or node tools/tests/t409.mjs)
// v0.0.633 (I4 slice 2, Lucas's steps 4, 5 and 6): a grant of an Action at a moment asks its question in the Situational tab at its Uses' cost
// (Use / Skip, or "Which creature?" for an Action that marks), one question at a time per creature; the start of the encounter's stack per the book
// (every Action a row, Resolve asks each in turn); the moment "the creature you marked goes Down" and an Action whose cheapest Version is its
// Reaction use (Judge's 0R).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.Hooks = { on() {}, once() {}, callAll() {} }; globalThis.CONFIG ??= {}; globalThis.Combat ??= class {};
globalThis.foundry = { applications: { api: { ApplicationV2: class {}, HandlebarsApplicationMixin: c => c, DialogV2: {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const ok = (c, m) => { if (!c) throw new Error(m); };
const ES = await import(ROOTURL + "module/encstart.mjs");
console.log("tags:", ES.askTag("start", 0), "|", ES.askTag("turn", 1), "|", ES.askTag("down", 0, true));
console.log("a question for an Action that marks no creature:", ES.usePickText("Mark Quarry", ES.askTag("start", 0)).replace(/<[^>]+>/g, ""));
ok(ES.askTag("down", 0, true) === "Mark fell · 0R" && ES.askTag("turn", 1) === "Start of your turn · 1 AP", "tags");
const es = src("module/encstart.mjs");
console.log("one question at a time per creature (a queue):", es.includes("const queue = new Map()") && es.includes("prev.catch(() => {}).then(() => askOne(actor, item, o))"));

const MO = await import(ROOTURL + "module/moment.mjs");
console.log("the moment:", JSON.stringify(MO.MOMENTS.markedDown), "| either side, never itself:", MO.sideOk("any", 1, -1, false), MO.sideOk("any", 1, 1, false), MO.sideOk("any", 1, 1, true));
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");
console.log("its label:", TWOD12.moments.markedDown, "| Used on:", Object.keys(TWOD12.momentTargets).join(", "));
const mo = src("module/moment.mjs");
console.log("a Reaction use is collected:", mo.includes("!(item.system.reaction || item.system.reactionUse)"), "| opened for the marker alone:", mo.includes('openMoment({ kinds: ["markedDown"], subjects: [subject], source: null, only: "trigger", filter: keys'));
console.log("mark.mjs opens it:", src("module/mark.mjs").includes("markedDownMoment(marker, a)"), "| the data model:", src("module/data.mjs").includes("reactionUse: bool()"));
console.log("a reaction use spends the Reaction Point:", src("module/actions.mjs").includes("reaction: !!(it.reaction || opts.asReaction)"));

const au = src("module/automation.mjs"), ss = src("module/startstack.mjs");
console.log("a grant of an Action at a moment asks:", au.includes('if (r.action?.name && r.actionAs !== "offer") { out.push({'), "| at the start of the turn too:", au.includes('if (when === "markDown" || when === "turn") {'));
console.log("the start stack per the book: every Action a row:", !ss.includes("askedAtStart"), "| Resolve asks in the tab:", ss.includes('askMarkAtStart(actor, item, { when: "start"'));

const pal = JSON.parse(fs.readFileSync(ROOT + "../../book/cards/stage0/paladin.json", "utf8")).cards.find(c => c.name === "Judge").foundry;
console.log("Judge:", JSON.stringify({ reactionUse: pal.reactionUse, moment: pal.moment, momentTarget: pal.momentTarget, rules: pal.rules.map(r => `${r.ruleType}:${r.moment ?? ""}:${r.action?.name ?? ""}:${r.apCost ?? 0}`) }));
ok(pal.reactionUse && pal.moment === "markedDown" && pal.rules.every(r => r.ruleType === "grants"), "Judge");
const sheet = src("module/actionsheet.mjs");
console.log("editor: the part:", sheet.includes('"Its cheapest Version as a Reaction"'), "| Used on, pick:", sheet.includes('["pick", "A creature you pick"]'));
