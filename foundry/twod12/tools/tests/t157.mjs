// Run with: node tools/tests/run.mjs (or node tools/tests/t157.mjs)
// v0.0.194 (Lucas, mockup granted-C2-ladder): the Escalation block's data (rungs, passive tags, Actives greyed or usable) and the Granted
// tickets' badges, from the compendium's real cards.
// v0.0.415 (pack CL): templates/actor-sheet.hbs (unused since v0.0.291) is retired to foundry/deprecated/; this test's template checks read actor-sheet-pc.hbs, and a check that prints false was a piece of the old sheet's markup that the redesigned sheet (v0.0.289, v0.0.291) does its own way.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
const { allDocs: docs0, uuidOf , MADE_UP_MORE } = await import(ROOTURL + "tools/tests/_made-up.mjs");
const docs = [...docs0, ...MADE_UP_MORE];   // v0.0.411 (pack F3): pack R's class cards (MADE_UP_MORE) after the compendium's
globalThis.game = { settings: { get: () => true }, user: { id: "u" }, combat: null, socket: { emit() {} } };
const X = await import(ROOTURL + "module/escblock.mjs");
const F = "twod12";
const doc = (name, type) => docs.find(d => d.name === name && d.type === type);
let nid = 0;
const item = (name, type) => { const d = doc(name, type), flags = { sourceUuid: uuidOf(type === "action" ? "actions" : "features", name) }; return { id: `i${++nid}`, name, type, system: { ...d.system, settings: (d.system.settings ?? []).map(x => ({ all: [], any: [], none: [], from: [], tiers: ["t1", "t2", "t3"], ...x })), traits: new Set(d.system.traits ?? []) }, getFlag: (s, k) => flags[k] }; };
function archer(esc) {
  const flags = {}, feats = ["Test Card 64", "Test Card 124", "Test Card 50"].map(n => item(n, "feature")), acts = ["Test Card 88", "Test Card 123", "Test Card 31", "Test Card 02"].map(n => item(n, "action"));   // pack R-classes (v0.0.235): Test Card 124 is a Passive, Elusive is gone, the Apex needs Escalation 3
  return { name: "Lana", uuid: "Actor.Lana", type: "character", isOwner: true, statuses: new Set(), effects: [], items: [...feats, ...acts],
    itemTypes: { feature: feats, action: acts, talent: [], class: [] }, system: { escalation: esc },
    getFlag: (s, k) => flags[k], setFlag: async (s, k, v) => { flags[k] = JSON.parse(JSON.stringify(v)); } };
}
const show = m => m.rungs.map(r => `${r.n}${r.lit ? "*" : ""}: ${[...r.passives.map(p => `${p.name}[${p.tag || "grey"}]`), ...r.actives.map(a => `${a.name}{${a.useOff ? "off" : "use"} ${a.freqText}}`)].join(", ")}`).join(" | ");
const row = i => ({ id: i.id, name: i.name, freq: i.system.frequency, freqText: { round: "Round", turn: "Turn" }[i.system.frequency] ?? "" });
const opts = (used = []) => ({ actionRow: row, isFaded: (a, i) => (used.includes(i.name) ? { faded: true, why: "Used: available again at the start of your next turn" } : { faded: false, why: "" }) });
console.log("thresholds:", ["Test Card 64", "Test Card 124", "Test Card 50", "Test Card 03", "Test Card 121"].map(n => `${n} ${X.passiveThreshold(item(n, "feature"))}`).join(", "));
console.log("out of combat, Escalation 0 (collapsed):", show(X.escalationModel(archer(0), opts())), "| open:", X.escalationModel(archer(0), opts()).open, "| shown:", X.escalationModel(archer(0), opts()).show);
const a3 = archer(3);
game.combat = { id: "C", started: true, round: 3, turn: 1, turns: [{ actor: {} }, { actor: a3 }] };
console.log("Escalation 3, its turn, nothing given yet:", show(X.escalationModel(a3, opts())));
a3.effects = [{ disabled: false, getFlag: (s, k) => (k === "effectUuid" ? uuidOf("effects", "Test Card 64") : undefined) }];
await a3.setFlag(F, "tsGiven", { [uuidOf("effects", "Test Card 64").replace(/\./g, "_")]: [3, 1] });
console.log("Test Card 64 given (Ready):", show(X.escalationModel(a3, opts())));
a3.effects = [];
console.log("then used, Test Card 88 used this round:", show(X.escalationModel(a3, opts(["Test Card 88"]))));
a3.system.escalation = 1;
console.log("Escalation spent to 1:", show(X.escalationModel(a3, opts())));
const elu = a3.items.find(i => i.name === "Test Card 124"), key = `passive-${elu.id}-1~m0`;
await a3.setFlag(F, "once", { [key]: { at: "C:3:1" } });
console.log("Test Card 124 used this round:", X.passiveState(a3, elu, 1), "| next round after its turn:", (game.combat.round = 4, game.combat.turn = 1, X.passiveState(a3, elu, 1)));
game.combat = null;
console.log("--- Granted ticket badges");
const fx = name => { const d = doc(name, "effect"); const fl = { rules: d.system.rules ?? [] }; return { flags: { twod12: fl }, getFlag: (s, k) => fl[k] }; };
for (const [n, g] of [["Test Card 88", { distinct: false, boons: 0 }], ["Test Card 39 (2 Attacks)", { distinct: true, boons: 0 }], ["Test Card 123", { distinct: false, boons: 0 }]]) { const b = X.grantBadges(g, fx(n)); console.log(`${n}: ${JSON.stringify(b.short)} | ${JSON.stringify(b.long)}`); }
const src = f => fs.readFileSync(ROOT + f, "utf8"), tpl = src("templates/actor-sheet-pc.hbs"), sh = src("module/actor-sheets.mjs");
console.log("on both tabs:", (tpl.match(/\{\{> escblock\}\}/g) ?? []).length, "| Escalation Actions out of the list and the Favorites:", sh.includes('!i.getFlag("twod12", "basic") && !isEscAct(i)') && sh.includes('!(Number(i.system?.escalation) > 0)).map(actRow), esc,'), "| collapse remembered per sheet:", sh.includes('game.user.setFlag("twod12", "escOpen", all)'), "| narrow sheet rules:", src("styles/system.css").includes("@container (max-width: 440px)"));
