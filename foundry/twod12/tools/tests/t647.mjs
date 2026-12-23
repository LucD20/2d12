// Run with: node tools/tests/run.mjs (or node tools/tests/t647.mjs)
// v0.0.962 (book, Chapter 1, Save Actions): on a Save Action a target's Cover and the effects on it change only its own Save. Before, one creature's
// Medium cover gave every target 2 Boons, and itself 2 more. Your own Boons and Banes count for all, and one of yours that counts against a single
// target counts for it alone. On t86's scene: a wall gives Lonny Cover. What the Save card starts with, and that the roll window says the same.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
let wallTo = -1;
let script = [], saved = null;
class FakeRoll {
  constructor(formula) { this.formula = String(formula); }
  async evaluate() {
    const m = /^(\d+)d(\d+)(?:-(\d+))?/.exec(this.formula);
    if (!m) { this.dice = []; this.terms = []; this.total = Number(this.formula.replace(/[^0-9.+-]/g, "")) || 0; return this; }
    const n = Number(m[1]);
    const results = Array.from({ length: n }, () => ({ result: script.shift() ?? 3 }));
    this.dice = [{ results }]; this.terms = []; this.total = results.reduce((a, r) => a + r.result, 0) - (m[3] ? Number(m[3]) : 0);
    return this;
  }
}
const chat = [], notes = [];
globalThis.Roll = FakeRoll; globalThis.Combat = class {};
globalThis.CONFIG = { time: {}, Canvas: { polygonBackends: { sight: { testCollision: (a, b) => { if ((a.x - 300) * (b.x - 300) >= 0) return false; const y = a.y + ((300 - a.x) / (b.x - a.x)) * (b.y - a.y); return y >= 0 && y <= wallTo; } } } }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} };
globalThis.ChatMessage = { create: async m => { chat.push(m); return { getFlag: (s, k) => m.flags?.[s]?.[k], setFlag: async () => {}, update: async d => { saved = d; } }; }, getSpeaker: () => ({}) };
globalThis.ui = { notifications: { info: m => notes.push("info: " + m), warn: m => notes.push("warn: " + m), error: m => notes.push("error: " + m) } };
let dialogContent = "";
const DialogV2 = { confirm: async () => true, prompt: async o => { if (!/name="fx"|name="ap"|name="dc"/.test(o.content ?? "")) return {}; return DialogV2.wait(o); }, wait: async o => { dialogContent = o.content; const fx = [...o.content.matchAll(/name="fx" value="([^"]+)"([^>]*)>/g)].filter(m => /checked/.test(m[2])).map(m => m[1]); return { ap: (/name="ap" value="(\d+)"/.exec(o.content) ?? [0, "2"])[1], dc: String(dcInDialog(o.content)), mod: "0", boons: "0", banes: "0", fx, ...dialogExtra }; } };
let dialogExtra = {};
const dcInDialog = html => (/name="dc"[^>]*value="(\d+)"/.exec(html) ?? /value="(\d+)"[^>]*name="dc"/.exec(html))?.[1] ?? 13;
globalThis.foundry = { applications: { api: { DialogV2, ApplicationV2: class {} }, ux: { TextEditor: { implementation: { enrichHTML: async h => h } } } }, dice: { terms: { OperatorTerm: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), hasProperty: () => false } };
globalThis.Roll.fromTerms = () => ({});
// tokens and creatures
const sceneTokens = [];
const mkActor = (name, attrs = {}) => ({ name, uuid: `Actor.${name}`, type: "character", isOwner: true, system: { attributes: { body: 0, mind: 0, appeal: 0, instinct: 0, ...attrs } }, effects: [], statuses: new Set(), flags: {}, getFlag() {}, items: [], itemTypes: {}, getActiveTokens() { return []; } });
const mkToken = (name, col, disp, actor) => { const t = { id: "t" + name, name, actor, uuid: `Scene.s.Token.t${name}`, document: { id: "t" + name, uuid: `Scene.s.Token.t${name}`, x: col * 100, y: 0, width: 1, height: 1, disposition: disp, hidden: false, elevation: 0 }, center: { x: col * 100 + 50, y: 50 }, visible: true, setTarget() {} }; actor.getActiveTokens = () => [t]; sceneTokens.push(t); return t; };
const kai = mkActor("Kai", { body: 2 });
const kaiTok = mkToken("Kai", 0, 1, kai); kai.token = { object: kaiTok };
const nari = mkActor("Nari"), lonny = mkActor("Lonny"), goblin = mkActor("Goblin");
const nariTok = mkToken("Nari", 2, -1, nari), lonnyTok = mkToken("Lonny", 5, -1, lonny), goblinTok = mkToken("Goblin", 0, -1, goblin);
goblinTok.document.y = 100; goblinTok.center = { x: 50, y: 150 };   // next to Kai, in the open
// a wall between Kai and Lonny that blocks two of his four corners: Medium cover
lonny.system.attributes.body = 1;
globalThis.canvas = { grid: { size: 100, isSquare: true, getOffset: ({ x, y }) => ({ i: Math.floor(y / 100), j: Math.floor(x / 100) }), getTopLeftPoint: ({ i, j }) => ({ x: j * 100, y: i * 100 }), getCenterPoint: ({ i, j }) => ({ x: j * 100 + 50, y: i * 100 + 50 }) }, tokens: { placeables: sceneTokens, controlled: [] }, scene: {}, ready: true };
globalThis.game = { settings: { get: () => true }, time: { worldTime: 0 }, user: { isGM: true, isActiveGM: true, id: "u1", targets: new Set(), character: kai }, combat: null, items: [], packs: new Map(), socket: { emit() {}, on() {} }, actors: [kai, nari, lonny, goblin] };
const allActors = [kai, nari, lonny, goblin];
const byUuid = u => allActors.find(a => a.uuid === u) ?? null;
globalThis.fromUuid = async u => byUuid(u); globalThis.fromUuidSync = u => byUuid(u);
// Kai's Greatsword and Whirlwind
const sword = { id: "gs", name: "Greatsword", type: "weapon", img: "", getFlag() {}, system: { traits: new Set(["melee", "twohanded"]), wielded: true, hands: 2, subtype: "Sl", damage: { t2: "1d8", t3: "2d8" }, range: "" } };
kai.itemTypes = { weapon: [sword], talent: [], action: [] };
kai.system = { ...kai.system, weaponAttribute: "body", weaponMod: 2, magicAttribute: "", magicMod: 0, ap: 5, exhausted: 0, size: 3 };
const inst = (o = {}) => ({ pool: "B", useW: true, wCount: 1, dice: "", useAt: false, subtype: "", ...o });
const whirl = { id: "wh", name: "Whirlwind", type: "action", img: "", getFlag() {}, system: {
  traits: new Set(["area", "melee", "strike", "weapon"]), area: "1 Emanation", areaCfg: { size: 1, shape: "emanation", within: 0, targets: "all", center: false, keep: false, rounds: 0 }, targets: "All creatures in the Area", frequency: "encounter",
  requirements: "", vs: "", category: "Talent", level: 1, reaction: false, trigger: "", flavor: "", description: "", setup: "", prerequisites: "", modifiers: [],
  versions: [{ ap: 2, noTiers: false, t1: [inst({ useW: false, useAt: true })], t2: [inst({ dice: "", wCount: 1 })], t3: [inst({ dice: "1d6" })], x1: "", x2: "", x3: "", effects: "", critical: "", fx: { all: [], t1: [], t2: [], t3: [] } }] } };
kai.items = { get: id => ({ wh: whirl, gs: sword })[id], find: f => [whirl, sword].find(f), filter: f => [whirl, sword].filter(f), [Symbol.iterator]: function* () { yield whirl; yield sword; } };
// the area: placing it targets everyone around
const gfx = () => new Proxy({}, { get: (t, k) => (k === "destroy" ? () => {} : () => gfx()) });
globalThis.PIXI = { Graphics: class { constructor() { return gfx(); } } };
canvas.interface = { addChild() {}, sortableChildren: false };
for (const t of sceneTokens) t.setTarget = on => { on ? game.user.targets.add(t) : game.user.targets.delete(t); };
whirl.system.areaCfg.size = 5; whirl.system.area = "5 Emanation";
const A = await import(ROOTURL + "module/actions.mjs");
const strip = h => String(h).replace(/data-tooltip="[^"]*"/g, "").replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim();

const I = await import(ROOTURL + "module/inline.mjs"), C = await import(ROOTURL + "module/calc.mjs"), E = await import(ROOTURL + "module/effects.mjs");
globalThis.__twod12AreaOver = 0; whirl.system.traits = new Set(["area", "melee", "weapon", "save"]);
for (const t of sceneTokens) Object.assign(t.document, { object: t, actor: t.actor, documentName: "Token" }); for (const x of allActors) x.documentName = "Actor";
const find = u => byUuid(u) ?? sceneTokens.find(t => t.document.uuid === u)?.document ?? null; globalThis.fromUuid = async u => find(u); globalThis.fromUuidSync = find;
const all = [nari, lonny, goblin], bad = [];
let inp = null, RDm = null, st = null;
const start = (mods) => { const n = C.bbCount(mods), r = C.bbResolve(n.boons, n.banes, mods.some(m => m.favored), mods.some(m => m.doomed)); return `${n.boons}/${n.banes}${r.state ? " " + r.state : ""}`; };
const use = async (label, tweak = null) => {
  for (const win of [true, false]) {
    saved = null; inp = null; chat.length = 0; notes.length = 0;
    if (win) globalThis.__twod12RollDialog = (i, RD) => { inp = i; RDm = RD; st = RD.newState(i); tweak?.(RD, st); return RD.result(i, st); }; else delete globalThis.__twod12RollDialog;
    if (!win && tweak) continue;
    const e = await A.useAction(kai, whirl).catch(err => ({ error: err })); if (e?.error) return console.log(label, "FAILED:", e.error.stack.split("\n").slice(0, 4).join(" | "));
    const sc = saved?.["flags.twod12.saveCard"]; if (!sc) return console.log(label, "no Save card", notes.join(" | "));
    const card = sc.rows.map(r => `${r.name} ${start(I.saveExtraMods(sc.cfg, r))}`).join(", ");
    if (win) {
      console.log(`${label}: ${card}`);
      const shown = sc.rows.map(r => { const t = RDm.theirSave(inp, st, `Actor.${r.name}`); return `${r.name} ${t.boons}/${t.banes}${t.state ? " " + t.state : ""}`; }).join(", ");
      if (shown !== card) { bad.push(label); console.log(`   the window says: ${shown}`); }
      first = card;
    } else if (card !== first) { bad.push(label); console.log(`   without the window: ${card}`); }
  }
};
let first = "";
const fx = (a, id, name, rule) => { a.effects = coll([...(a.effects ?? []), { id, name, statuses: new Set(), getFlag: (s, k) => (k === "rules" ? [rule] : undefined), flags: {} }]); };
const coll = arr => Object.assign(arr, { get: id => arr.find(e => e.id === id) });
console.log("--- three targets, Boons/Banes on each Save; Lonny behind the wall");
for (const [n, y] of [["no Cover", -1], ["Low", 25], ["Medium", 60], ["High", 75]]) { wallTo = y; await use(n); }
console.log("--- and your side");
wallTo = 60;
const bane = k => (RD, s) => { for (let i = 0; i < k; i++) RD.addManual(s, "shared", "bane"); };
await use("Medium, 1 Bane by hand", bane(1));
await use("Medium, Doomed by hand", (RD, s) => RD.addManual(s, "shared", "doom"));
await use("Medium, 1 Boon by hand (yours don't count)", (RD, s) => RD.addManual(s, "shared", "boon"));
fx(kai, "tired", "Weary", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 } });
await use("Medium, a Bane on you");
kai.effects = [];
console.log("--- effects on a target: turned around once, on its own Save");
fx(nari, "pr", "Prone", { ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { boons: 1, named: "field" }, when: ["action:trait:melee"] });
fx(goblin, "bl", "Blurred", { ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes: 1 } });
await use("Nari Prone, the Goblin harder to hit, Lonny in Medium cover");
console.log("--- one target");
for (const [a, t] of [[lonny, lonnyTok], [nari, nariTok], [goblin, goblinTok]]) {
  for (const x of sceneTokens) if (x !== t && x !== kaiTok) x.document.x = x.center.x = 9000;
  await use(a.name); await use(`${a.name}, 1 Bane by hand`, bane(1));
  nariTok.document.x = 200; nariTok.center.x = 250; lonnyTok.document.x = 500; lonnyTok.center.x = 550; goblinTok.document.x = 0; goblinTok.center.x = 50;
}
console.log("--- your own rule against one target alone (Heckle's: the target is its origin)");
nari.effects = []; goblin.effects = []; wallTo = 60;
fx(kai, "heck", "Heckled", { ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["target:is:origin"] }); kai.effects[0].origin = goblin.uuid;
const ids = E.modifierList(kai, new Set(["save", "melee"]), all).filter(m => m.match).map(m => m.id);
console.log("its line:", ids.join(" | "), "| the target's side:", ids.map(i => E.theirSideOfSave(kai, i)).join());
await use("against the Goblin");
console.log("whose side:", ["syn:cover", "syn:cover|Actor.Lonny", "syn:obscured|Actor.Lonny", "syn:areaplace", "syn:atwill", "syn:flanking|Actor.Lonny"].map(i => `${i.slice(4)} ${E.theirSideOfSave(kai, i) ? "theirs" : "yours"}`).join(", "));
console.log("another creature targeted later gets what counts for all:", start(I.saveExtraMods({ boon: 1, userBanes: 1, userBy: [{ uuid: "a", boons: 2, favored: true }] }, { uuid: "b" })), "| the one named:", start(I.saveExtraMods({ boon: 1, userBanes: 1, userBy: [{ uuid: "a", boons: 2, favored: true }] }, { uuid: "a" })), "| none left for it:", start(I.saveExtraMods({ boon: 1, userBanes: 1, userBy: [{ uuid: "a", boons: 0, favored: false }] }, { uuid: "a" })));
console.log("the window, the card and a quick use agree:", bad.length ? `NOT: ${bad.join("; ")}` : "in every case");
