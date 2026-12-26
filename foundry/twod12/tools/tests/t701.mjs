// Run with: node tools/tests/run.mjs t701 (build the packs first)
// v0.1.FX (Effects review R28): "End it (1 AP)" on a Zone: the Zone goes first, the AP after. A player who may not delete a Region asks the GM's client
// (the socket message deleteRegion). Before, the AP was spent first, and a refused delete left the player with neither. Whether Foundry lets a player
// delete a Region can't be tried here: both answers are.
import { lab } from "./fxlab.mjs";
const { K, say, done, fight, pause } = await lab();
const F = "twod12", bus = [], sent = [];
game.socket = { on: (ch, fn) => bus.push(fn), emit: (ch, m) => { sent.push(m.type); if (gmIsThere) setTimeout(() => asGm(() => bus.forEach(fn => fn(m))), 5); } };
let gmIsThere = true;
const player = { id: "p1", name: "Player", isGM: false, isActiveGM: false, targets: new Set() }, gm = { id: "gm", name: "GM", isGM: true, isActiveGM: true, targets: new Set() };
/** What the GM's client does with a message: this file plays both clients, one at a time. */
const asGm = async f => { const was = game.user; game.user = gm; try { f(); await pause(0); } finally { setTimeout(() => { game.user = was; }, 20); } };
const [AF, C, D] = await Promise.all(["areafx", "combat", "damage"].map(m => K.mod(m)));
D.registerSocket(); await pause(20);
const warns = []; ui.notifications.warn = m => warns.push(m); ui.notifications.info = m => warns.push(m);

const du = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"); K.place(du, 0, 0); K.place(orc, 3, 0);
const c = await fight([du, orc]), me = c.combatants.contents[0]; Object.defineProperty(canvas.tokens, "controlled", { get: () => [du.token.object], configurable: true });
let nr = 0, order = [];
{ const upd = me.update; me.update = async ch => { if (`flags.${F}.ap` in ch || ch.flags?.[F]?.ap !== undefined) order.push("AP"); return upd.call(me, ch); };
  const set = me.setFlag; me.setFlag = async (s, k, v) => { if (k === "ap") order.push("AP"); return set.call(me, s, k, v); }; }
/** A Zone Durgan can end for 1 AP; may: what Foundry answers when a player deletes it. */
function zone({ may, ends = { someoneEndsIt: { who: "origin", ap: 1 } } }) {
  const id = `z${++nr}`, uuid = `Scene.kitScene.Region.${id}`;
  const r = { id, uuid, documentName: "Region", name: "Lab Fog", flags: { [F]: { zone: { name: "Lab Fog", inside: [], cells: ["0,0"], originUuid: du.uuid, ends } } }, getFlag(s, k) { return this.flags[s]?.[k]; },
    canUserModify: u => u.isGM || may, async delete() { if (!game.user.isGM && may !== true) throw new Error("User Player lacks permission to delete Region"); order.push("gone"); K.scene.regions.delete(id); K.world.byUuid.delete(uuid); Hooks.callAll("deleteRegion", r, {}, game.user.id); } };
  K.scene.regions.set(id, r); K.world.byUuid.set(uuid, r); return r;
}
const click = async (r, user) => { await C.setAP(me, 3, "lab"); order = []; sent.length = warns.length = 0; game.user = user; const p = AF.zoneEndClick({ dataset: { region: r.uuid } }); await p; await pause(40); return { left: C.getAP(me), there: K.scene.regions.has(r.id), order: [...new Set(order)], asked: [...sent].filter(t => t === "deleteRegion") }; };

console.log("--- 1. the Zone goes, then the AP");
say("the GM, with the creature selected", await click(zone({ may: false }), gm), { left: 2, there: false, order: ["gone", "AP"], asked: [] });
say("a player Foundry lets delete it", await click(zone({ may: true }), player), { left: 2, there: false, order: ["gone", "AP"], asked: [] });
say("a player it doesn't: the GM's client is asked", await click(zone({ may: false }), player), { left: 2, there: false, order: ["gone", "AP"], asked: ["deleteRegion"] });

console.log("--- 2. it can't go: no AP is spent");
game.users = { activeGM: null }; gmIsThere = false;
say("no GM is connected", await click(zone({ may: false }), player), { left: 3, there: true, order: [], asked: [] });
say("the player is told", warns.at(-1), "Lab Fog is still there: only the GM can remove it (ask the GM). No AP spent.");
{ const real = globalThis.setTimeout; game.users = { activeGM: gm }; globalThis.setTimeout = (f, ms, ...a) => real(f, ms === 5000 ? 30 : ms, ...a);   // the wait, shortened
  say("a GM is, and doesn't answer in 5 seconds", await click(zone({ may: false }), player), { left: 3, there: true, order: [], asked: ["deleteRegion"] }); globalThis.setTimeout = real; }
gmIsThere = true;
{ const r = zone({ may: false }); await C.setAP(me, 0, "lab"); order = []; game.user = player; await AF.zoneEndClick({ dataset: { region: r.uuid } }); say("0 AP left: it stays", [C.getAP(me), K.scene.regions.has(r.id), warns.at(-1)], [0, true, `${me.name} has 0 AP: ending it costs 1.`]); }

console.log("--- 3. the GM's client answers only for a Zone that says somebody can end it");
{ const other = zone({ may: false, ends: {} }); game.user = player; game.socket.emit("system.twod12", { type: "deleteRegion", regionUuid: other.uuid }); await pause(60); say("a Zone with no 'End it'", K.scene.regions.has(other.id), true); }
// Reviewer A: the flag alone isn't enough, a player can write it on anything they own
{ const fake = zone({ may: false }); fake.documentName = "Item"; game.user = player; game.socket.emit("system.twod12", { type: "deleteRegion", regionUuid: fake.uuid }); await pause(60); say("a document with the flag that is no Region", K.scene.regions.has(fake.id), true); }
done();
