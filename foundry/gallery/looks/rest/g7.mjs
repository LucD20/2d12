// Group 7: both Initiative windows (initview.mjs) with Build Squad's bar and the Initiative chat card (initcard.mjs).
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
list.forEach((c, i) => { const n = /^(.*) (\d+)$/.exec(c.name); Object.assign(c, { root: n?.[1] ?? c.name, num: n?.[2] ?? "", x: i % 5, y: Math.floor(i / 5), size: 1 }); });
Object.assign(list.find(c => c.id === "gob2").set, { sqId: "s1", sqOrder: 0 }); Object.assign(list.find(c => c.id === "gob5").set, { sqId: "s1", sqOrder: 1 });   // a squad in its order
for (const id of ["gob4", "gob6"]) list.find(c => c.id === id).set.sqId = "solo";
const app = (title, cls, html, w) => win(title, `twod12 iwin iwx ${cls}`, html, { w });
await draw("iw-gm", "Initiative, the GM's window: what Roll will do, the Check for everyone, a row per creature or squad", () => app("Initiative", "", V.gmHtml(list, call, {}), 400));
await draw("iw-set", "A squad's settings open under its row", () => app("Initiative", "", V.gmHtml(list, call, { sel: "gob2", scope: "one" }), 400));
await draw("iw-one", "A creature that rolled, and one that goes last: their settings", () => app("Initiative", "", V.gmHtml(list, call, { sel: "ogr", scope: "one", shut: { friendly: true } }), 400) + app("Initiative", "", V.gmHtml(list, call, { sel: "grd", scope: "one", shut: { hostile: true } }), 400));
await draw("iw-pl", "Initiative, a player's window: their creature with its Roll button, the party, who is in sight", () => app("Initiative", "iwpl", V.playerHtml(list.map(c => ({ ...c, mine: c.id === "ave", nameHidden: c.id === "wsp" })), call, {}, { foes: true }), 330));
{ const b = M.startBuild(list); M.clickBuild(b, list, "orc"); M.clickBuild(b, list, "gob4");
  await draw("iw-bar", "Build Squad's bar: a squad with a creature that isn't a Minion", () => `<div class="twod12-linebar ix-bar" style="position:static;transform:none">${V.barHtml(b, list)}</div>`); }
const li = html => `<li class="chat-message message flexcol"><div class="message-content">${html}</div></li>`;
const rows = [["dur", "Durgan", 17, 1], ["ave", "Aveline", 16, 1], ["ogr", "Ogre Chieftain", 15, -1], ["kae", "Kaela", 12, 1], ["orc", "Orc Warrior", 9, -1]].map(([id, name, total, side], i) => ({ id, name, side, attr: "instinct", mod: 1, r: { total, d1: [total - 8 > 12 ? 12 : Math.max(1, total - 8)], d2: [7], state: i === 3 ? "favored" : "", dropped: i === 3 ? [2] : null } }));
await draw("iw-card", "Initiative chat card (initcard.mjs): the order by band", () => `<ol id="chat-log" class="mk-chat">${li(IC.initCardHtml(IC.initCardData(rows, rows.map(r => r.id))))}</ol>`);
await ready();
