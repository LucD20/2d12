// Run with: node tools/tests/run.mjs (or node tools/tests/t646.mjs)
// v0.0.961 (Lucas, 2026-12-23: "1 bane [...] all areas", "Empty air takes the bane", "You dont take the bane if the origin is inside or at the corner of a
// creature or point of reference"; book, Chapter 3, Over heads and under feet): the place of an Action's area (Level, Over heads, Under feet), its Point of
// Origin in empty air, the one Bane both cost, on the roll and on the targets' Saves. A whole Action, on t86's scene. The bar itself, with the mouse and
// the keys: gallery/looks/areamap.mjs (hud.html?s=area), in a browser.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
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
globalThis.CONFIG = { time: {}, Canvas: { polygonBackends: { sight: { testCollision: (a, b) => { if ((a.x - 300) * (b.x - 300) >= 0) return false; const y = a.y + ((300 - a.x) / (b.x - a.x)) * (b.y - a.y); return y >= 0 && y <= 60; } } } }, statusEffects: [] };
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
const mkToken = (name, col, disp, actor) => { const t = { id: "t" + name, name, actor, uuid: `Scene.s.Token.${name}`, document: { id: "t" + name, uuid: `Scene.s.Token.${name}`, x: col * 100, y: 0, width: 1, height: 1, disposition: disp, hidden: false, elevation: 0 }, center: { x: col * 100 + 50, y: 50 }, visible: true, setTarget() {} }; actor.getActiveTokens = () => [t]; sceneTokens.push(t); return t; };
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

const AP = await import(ROOTURL + "module/areaplace.mjs"), T = await import(ROOTURL + "module/template.mjs"), SF = await import(ROOTURL + "module/sitframe.mjs");
const I = await import(ROOTURL + "module/rollinput.mjs"), C = await import(ROOTURL + "module/calc.mjs");
console.log("--- what a Point of Origin touches (a Burst's corner at 5,5; an Emanation's square 5,5)");
const burst = cz => ({ shape: "burst", radius: 2, cx: 5, cy: 5, cz }), sq = cz => ({ shape: "emanation", radius: 2, cx: 5, cy: 5, cz, originSize: 1 });
const air = (st, o) => (AP.inEmptyAir(st, o) ? "empty air" : "free");
console.log("on the ground:", air(burst(0)), air(sq(0)), "| 1 up:", air(burst(1)), air(sq(1)), "| the ground of an upper level:", air(burst(4), { ground: 4 }), "| below the ground:", air(burst(-1)));
const orc = { x: 5, y: 5, z: 0, size: 1 }, ogre = { x: 3, y: 3, z: 0, size: 2 }, harpy = { x: 5, y: 4, z: 3, size: 1 };
console.log("a Medium creature's top corner:", air(burst(1), { creatures: [orc] }), "| 1 higher:", air(burst(2), { creatures: [orc] }), "| a Large one's top corner:", air(burst(2), { creatures: [ogre] }), "| 1 higher:", air(burst(3), { creatures: [ogre] }));
console.log("a flyer's corner, under it and over it:", air(burst(3), { creatures: [harpy] }), air(burst(4), { creatures: [harpy] }), "| a corner away:", air({ ...burst(3), cx: 7 }, { creatures: [harpy] }));
console.log("a square beside a flyer, on a corner of it, 2 away:", air(sq(3), { creatures: [harpy] }), air({ ...sq(3), cx: 6 }, { creatures: [harpy] }), air({ ...sq(3), cx: 7 }, { creatures: [harpy] }));
const w = (x1, y1, x2, y2) => AP.wallTouches(AP.originBox(burst(2)), { x1, y1, x2, y2 });
console.log("a wall through the corner, ending at it, a little off, half a square off, past its end:", w(5, 0, 5, 9), w(5, 5, 9, 9), w(5.15, 0, 5.15, 9), w(5.5, 0, 5.5, 9), w(6, 5, 9, 5));
console.log("the Bane's name:", [[1, false], [-1, false], [0, true], [1, true], [0, false]].map(a => AP.baneName(...a) || "none").join(" | "));

console.log("--- the walls and solid Tiles of the map");
const at = (x, y, z) => { const p = { point: { x: x * 100, y: y * 100 }, cells: [] }; return T.solidBy(T.heightState("burst", 2, p, { z })); };
const block = canvas.walls = { placeables: [{ document: { c: [700, 200, 700, 900] } }] }, solid = CONFIG.Canvas.polygonBackends.sight.testCollision;
CONFIG.Canvas.polygonBackends.sight.testCollision = (a, b) => (a.x < 700) !== (b.x < 700) && a.y >= 200 && a.y <= 900;
console.log("on a wall, at its end, beside it:", at(7, 5, 3), at(7, 2, 3), at(8, 5, 3), "| never what these eyes don't see:", T.solidBy(T.heightState("burst", 2, { point: { x: 700, y: 500 }, cells: [] }, { z: 3 }), () => false));
CONFIG.Canvas.polygonBackends.sight.testCollision = () => false; console.log("an open door there:", at(7, 5, 3));
CONFIG.Canvas.polygonBackends.sight.testCollision = solid; block.placeables = [];
console.log("nothing on the map:", at(7, 5, 3));

console.log("--- the bar's words");
const m = a => { const x = SF.areaBarModel({ shape: "burst", n: 3, within: 10, placed: true, count: "2 enemies", over: 0, air: { is: false, said: false }, pays: true, ...a }); return `${x.text}${x.main.off ? " (Place off)" : ""}`; };
console.log([m({}), m({ over: 1 }), m({ air: { is: true, said: false } }), m({ over: -1, air: { is: true, said: false } }), m({ air: { is: true, said: true } }), m({ over: undefined, pays: false, air: { is: true, said: false } })].join(" | "));
console.log("the key:", [0, 1, -1].map(v => AP.overName(SF.nextOver(v))).join(", "));

console.log("--- the Bane on the roll: Kai's Whirlwind; the Goblin flies 2 up");
goblinTok.document.elevation = 2;
for (const v of whirl.system.versions) v.t2 = v.t3;
const act = async (over, traits, extra = {}) => {
  globalThis.__twod12AreaOver = over; chat.length = 0; notes.length = 0; dialogContent = ""; script = [6, 7, 2, 1, 2]; whirl.system.traits = new Set(["area", "melee", "weapon", ...traits]); Object.assign(whirl.system.versions[0], { noTiers: false }, extra);
  const e = await A.useAction(kai, whirl).catch(err => ({ error: err }));
  if (e?.error) console.log("FAILED:", e.error.stack.split("\n").slice(0, 4).join(" | "));
  return chat.find(c => /Whirlwind/.test(c.content));
};
const chips = () => [...dialogContent.matchAll(/name="fx" value="(syn:areaplace)"([^>]*)>/g)].map(x => x[1] + (/checked/.test(x[2]) ? " on" : " off")).join(" ") || "no chip";
const banes = c => { const rs = c?.flags?.twod12?.action?.results ?? []; return rs.map(r => `${r.name} tier ${r.tier}`).join(", "); };
for (const over of [0, 1, -1]) { const c = await act(over, ["strike"]); console.log(`${AP.overName(over)}: targets ${[...game.user.targets].map(t => t.name).sort().join(", ") || "none"} | ${chips()} | the card names it: ${/Over heads|Under feet/.exec(c?.content ?? "")?.[0] ?? "no"}`); }
console.log("as a chip of the roll window:", JSON.stringify(I.modChips([{ id: "syn:areaplace", name: "Over heads", boons: 0, banes: 1, match: true, predicate: "" }], [{ uuid: "a", name: "A" }]).map(c => ({ scope: c.scope, kind: c.kind, n: c.n, bb: c.bb, label: c.label, start: c.start }))));
console.log("no name: it adds to Field Banes:", JSON.stringify((({ banes }) => ({ banes }))(C.bbCount([{ banes: 2, bb: "field" }, { banes: 1, bb: "" }]))));

console.log("--- a Save Action: your Bane left gives the targets a Boon; no roll and no Save: never offered");
CONFIG.Canvas.polygonBackends.sight.testCollision = () => false;   // no wall, so no Cover: only the user's side is asked here
for (const over of [0, 1, -1]) { saved = null; await act(over, ["save"]); console.log(`${AP.overName(over)}: ${[...new Set(JSON.stringify(saved ?? {}).match(/"userBanes":\d+|"boon":\d+/g) ?? ["no Save card"])].join(" ")}`); }
await act(1, [], { noTiers: true, effects: "They are Pushed 1." }); console.log("no roll:", chips(), "| targets:", [...game.user.targets].map(t => t.name).sort().join(", "));
delete globalThis.__twod12AreaOver;

console.log("--- an Action pays, a template by hand isn't asked; the Area height window says it too");
const src = f => fs.readFileSync(ROOT + "module/" + f, "utf8");
console.log(src("actions.mjs").includes("bane: versions.some(v =>"), src("template.mjs").includes("bane: ctx?.bane });"), src("areapics.mjs").includes('R.air ? "1 Bane: in empty air"'));
