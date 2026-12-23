// Group 7: both Initiative windows (initview.mjs gmHtml / playerHtml on initmodel.mjs's models) and the Initiative chat card (initcard.mjs).
// The creatures are made up, in the shape initwindow.mjs creatureOf gives.
import { draw, ready, win, IMG } from "./lib2.mjs";
const M = await import("../../../twod12/module/initmodel.mjs"), V = await import("../../../twod12/module/initview.mjs"), IC = await import("../../../twod12/module/initcard.mjs");
const call = { attr: "instinct" }, fx0 = { boons: 0, banes: 0, fav: false, doom: false, favBy: [], doomBy: [], exh: 0, chips: [], sources: [] };
const mk = o => ({ img: "", hidden: false, rolled: null, fx: { ...fx0 }, set: {}, pc: false, npc: true, disp: -1, base: o.name, ...o });
const gob = { body: 1, mind: 0, appeal: 0, instinct: 2 };
const list = [
  mk({ id: "ave", name: "Aveline", img: IMG.aveline, pc: true, npc: false, owner: "Krysta", disp: 1, mods: { body: 1, mind: 2, appeal: 3, instinct: 0 }, set: { boons: 1 } }),
  mk({ id: "kae", name: "Kaela", img: IMG.kaela, pc: true, npc: false, owner: "Dave", disp: 1, mods: { body: 0, mind: 1, appeal: 0, instinct: 3 }, set: { fav: true, who: "gm" } }),
  mk({ id: "dur", name: "Durgan", img: IMG.durgan, pc: true, npc: false, owner: "Tobin", disp: 1, mods: { body: 3, mind: 0, appeal: 1, instinct: 1 }, rolled: 17, rolledAttr: "instinct", rolledBy: "Tobin" }),
  mk({ id: "grd", name: "Town Guard", ally: true, disp: 1, actorId: "G", mods: { body: 2, mind: 0, appeal: 1, instinct: 1 }, dying: "Dying", set: { last: true } }),
  mk({ id: "orc", name: "Orc Warrior", img: IMG.orc, actorId: "T", mods: { body: 2, mind: 0, appeal: 0, instinct: 1 }, fx: { ...fx0, exh: 1, chips: ["Exhausted 1: −1"] } }),
  ...[1, 2, 3, 4, 5, 6].map(i => mk({ id: `gob${i}`, name: `Goblin Sneak ${i}`, base: "Goblin Sneak", img: IMG.goblin, actorId: "GOB", role: "minion", minion: "GOB|Goblin Sneak", mods: gob })),
  mk({ id: "wsp", name: "Grave Wisp", actorId: "W", mods: { body: 0, mind: 3, appeal: 0, instinct: 2 }, set: { attr: "mind", banes: 1 } }),
  mk({ id: "ogr", name: "Ogre Chieftain", img: IMG.ogre, actorId: "O", role: "elite", mods: { body: 4, mind: 0, appeal: 1, instinct: 1 }, rolled: 15, rolledAttr: "instinct", rolledBy: "GM" }),
  mk({ id: "hid", name: "Lurking Shade", actorId: "H", disp: -2, hidden: true, mods: gob })
];
await draw("iw-gm", "Initiative, the GM's window: the sides, who rolls, each row's Check, Favored / Doomed, Boons / Banes, a stack of identical NPCs open, one rolled, Roll", () => win("Initiative", "twod12 iwin", V.gmHtml(M.gmModel(list, call, { open: { "hostile|GOB": true }, closed: {}, moving: {}, sqOpen: {}, sel: { gob2: true }, pop: "" }, { playersOpen: true })), { w: 980 }));
await draw("iw-pl", "Initiative, a player's window: their creature with its Roll button, the other Heroes, the other sides by name", () => win("Initiative", "twod12 iwin iwpl", V.playerHtml(M.playerModel(list.map(c => ({ ...c, mine: c.id === "ave" })), call, "Krysta", { npcMode: "visible", started: false })), { w: 540 }));
const li = html => `<li class="chat-message message flexcol"><div class="message-content">${html}</div></li>`;
const rows = [["dur", "Durgan", 17, 1], ["ave", "Aveline", 16, 1], ["ogr", "Ogre Chieftain", 15, -1], ["kae", "Kaela", 12, 1], ["orc", "Orc Warrior", 9, -1]].map(([id, name, total, side], i) => ({ id, name, side, attr: "instinct", mod: 1, r: { total, d1: [total - 8 > 12 ? 12 : Math.max(1, total - 8)], d2: [7], state: i === 3 ? "favored" : "", dropped: i === 3 ? [2] : null } }));
await draw("iw-card", "Initiative chat card (initcard.mjs): the order by band", () => `<ol id="chat-log" class="mk-chat">${li(IC.initCardHtml(IC.initCardData(rows, rows.map(r => r.id))))}</ol>`);
await ready();
