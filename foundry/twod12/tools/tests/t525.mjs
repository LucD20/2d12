// Run with: node tools/tests/run.mjs (or node tools/tests/t525.mjs)
// v0.0.775 (Lucas, 2026-12-14; the book, Chapter 7, Last Gasp; Chapter 2, Your own fall): a Reaction to its user's own fall is a Trigger after the
// damage ("Trigger: You go Down"), used while Down, with no need to perceive who took it Down: the Last Gasp trait. Dying Flare is one; a Down
// creature's other Reactions are still not offered; Assess's groups gain Last Gasp.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = {};
let ids = 0;
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), randomID: () => `id${++ids}`, escapeHTML: s => s } };
const users = [{ id: "gm", isGM: true, active: true }];
globalThis.Hooks = { on() {} };
globalThis.game = { settings: { get: () => true }, user: users[0], users: Object.assign([...users], { get: id => users.find(u => u.id === id) }), socket: { emit() {} }, combat: null, messages: { contents: [] } };
const src = f => fs.readFileSync(ROOT + f, "utf8");
const M = await import(ROOTURL + "module/moment.mjs");
const { TWOD12 } = await import(ROOTURL + "module/config.mjs");
const AS = await import(ROOTURL + "module/assess.mjs");

console.log("--- the trait");
console.log("Last Gasp:", TWOD12.actionTraits.lastgasp, "| a Keyword:", TWOD12.traitGroups.find(g => g.key === "keywords").traits.includes("lastgasp"), "| its text:", TWOD12.traits ? !!TWOD12.traits.lastgasp : "?");

console.log("--- the Grave Wisp's Dying Flare (the compendium)");
const wisp = JSON.parse(src("packs/_source/npcs/grave-wisp.npc.json")), flare = wisp.items.find(i => i.name === "Dying Flare");
console.log("traits:", flare.system.traits.join(", "), "| kind:", flare.system.reactionKind, "| trigger:", JSON.stringify(flare.system.trigger), "| card:", flare.system.triggerText,
  "| holds no damage:", !flare.system.heldDamage, "| no Special:", !/lands even if/.test(JSON.stringify(flare.system)));

console.log("--- offered at the goes-Down moment, after the damage");
globalThis.canvas = { ready: true, grid: { size: 100, isSquare: true }, tokens: { placeables: [] } };
const mkItem = (id, name, sys) => ({ id, name, type: "action", getFlag: () => undefined, system: { reaction: true, reactionKind: "trigger", reactsTo: "self", distance: "", frequency: "encounter", traits: new Set(), versions: [{ ap: 0 }], ...sys } });
const mkTok = (id, name, x, disp, items, actor = {}) => { const t = { id, name, document: { id, uuid: `Scene.s.Token.${id}`, x: x * 100, y: 0, width: 1, height: 1, disposition: disp, hidden: false }, setTarget() {} }; t.actor = { documentName: "Actor", uuid: `Actor.${id}`, name, type: "npc", system: {}, statuses: new Set(), itemTypes: { action: items }, items: { get: i => items.find(x => x.id === i) }, getFlag: () => undefined, getActiveTokens: () => [t], testUserPermission: () => true, ...actor }; return t; };
const fall = { moment: "stateChange", when: ["target:is:self", "target:becomes:down"] };
const flareIt = mkItem("df", "Dying Flare", { trigger: fall, traits: new Set(["power", "save", "area", "lastgasp"]) });
const spite = mkItem("sp", "Spite", { trigger: fall });   // the same trigger, no Last Gasp
// the wisp is Down (dead) and Blinded; Lonny strikes from 12 squares (out of hearing): Unsensed to it
const w = mkTok("wsp", "Grave Wisp", 0, -1, [flareIt, spite], { system: { atZero: true }, statuses: new Set(["dead", "blind"]) });
const lonny = mkTok("lon", "Lonny", 12, 1, []);
canvas.tokens.placeables = [w, lonny];
game.combat = { started: true, get combatants() { return canvas.tokens.placeables.map(t => ({ tokenId: t.id })); } };
const P = t => ({ actor: t.actor, token: t, at: t });
const SN = await import(ROOTURL + "module/senses.mjs");
console.log("Lonny is Unsensed to the wisp:", SN.perceive(w, lonny).level);
let out = await M.collectTriggered({ moment: "stateChange", point: "trigger", user: P(lonny), targets: [{ ...P(w), becomes: new Set(["down"]) }], source: { traits: ["strike"], direct: true } });
console.log("offered:", out.rows.map(r => `${r.item.name} on ${r.target.token.name}`).join(", ") || "none", "| blocked:", out.blocked.map(b => `${b.item.name} (${b.why})`).join(", ") || "none");
console.log("its row is a fall (never spent by a drop):", out.rows.every(r => r.fall));
out = await M.collectTriggered({ moment: "damage", point: "interrupt", user: P(lonny), targets: [P(w)], source: { traits: ["strike"], direct: true } });
console.log("nothing before the damage (an Interrupt):", out.rows.length + out.blocked.length);
console.log("blockedWhy, Down: Last Gasp", JSON.stringify(await M.blockedWhy(w.actor, flareIt)), "| another Reaction", JSON.stringify(await M.blockedWhy(w.actor, spite)));
console.log("isLastGasp:", M.isLastGasp(flareIt), M.isLastGasp(spite), M.isLastGasp({ system: { traits: ["lastgasp"] } }));

console.log("--- the damage lands first (damage.mjs): written, then the Triggers of the goes-Down moment");
const dmg = src("module/damage.mjs");
console.log("the write before the landed moment:", dmg.indexOf("if (Object.keys(upd).length) await writeDamage(actor, upd);") < dmg.indexOf("M?.landedMoments([x])"),
  "| the Down's stack (down:<actor>):", src("module/moment.mjs").includes("...(downs.length ? { key: downs.map(h => `down:${h.actor.uuid}`).join("));

console.log("--- Assess: the Last Gasp group");
console.log("groups:", AS.GROUPS.map(g => g.l).join(", "));
console.log(AS.lastGaspText([{ name: "Dying Flare", uuid: "Actor.w.Item.df", lastGasp: true }, { name: "Pass Through", lastGasp: false }]));
console.log(AS.lastGaspText([{ name: "Hamstringing Axe" }]));
console.log("still open once Danger is known:", AS.openGroups({ groups: ["hurts", "guard", "weak"] }, false).map(g => g.k).join(", "));
