// foundry/tested-by-code.md, n1054-cleave-through (v0.1.58): Cleave Through is offered by itself when your own [Melee, Strike] Action puts an enemy Down on your turn.
import { check, done } from "./_kit.mjs";
import { table, fight, until, pause } from "./_b-table.mjs";
const K = await table();
const MO = await K.mod("moment"), CD = await K.mod("ccdamage");
const tha = K.actor("Thaugrim (level 2)"), dur = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), two = K.actor("Goblin Sneak");
K.place(tha, 10, 10); K.place(dur, 9, 9); K.place(orc, 10, 11); K.place(two, 11, 11);
await fight(K, [tha, dur, orc, two]);
globalThis.__twod12RollDialog = (inp, RD, o) => { const x = RD.newState(inp, o.state); return { ...RD.result(inp, x), state: x }; };
const turnOf = async a => game.combat.update({ turn: game.combat.turns.findIndex(c => c.actor?.uuid === a.uuid) });
const live = () => K.messages.map(m => m.getFlag?.("twod12", "rx")).filter(s => s && !s.done);
const click = (st, k, row) => MO.rxClick(K.messages.find(m => m.getFlag?.("twod12", "rx")?.id === st.id), { dataset: { twod12: k, row: String(row) }, tagName: "DIV" });
const seen = new Set();
/** by hits target for n; returns the Reactions offered. use: Cleave Through is used. */
async function hit(by, target, n, { traits = ["arms", "melee", "strike", "weapon"], use = false } = {}) {
  await target.update({ "system.damage.bodyLethal": 0, "system.damage.bodyNonlethal": 0, "system.damage.mindLethal": 0, "system.damage.mindNonlethal": 0 });
  for (const e of [...target.effects]) await e.delete();
  await tha.update({ "system.surge": 3 }); await tha.unsetFlag("twod12", "usage"); for (const c of game.combat.turns) await c.unsetFlag("twod12", "usedHere");
  const msg = await CD.postCcDamage({ actor: by, title: "Blow", originUuid: by.token.uuid, strike: traits.includes("strike"), traits, groups: [{ tier: 2, comps: [{ pool: "B", sub: "Sl", total: n, formula: `${n}` }] }], targets: [{ uuid: target.token.uuid, name: target.name, tier: 2 }] });
  const run = CD.ccDamageClick("ccApplyAll", { dataset: {} }, msg), offered = [];
  for (let i = 0; i < 40; i++) {
    const st = live().find(s => !seen.has(s.id) && s.rows.some(r => r.state === "wait")); if (!st) { await pause(15); continue; }
    seen.add(st.id); i = 25;
    for (const r of st.rows.filter(r => r.state === "wait")) { offered.push(`${r.actorName ?? r.name ?? ""}:${r.itemName}`); await click(st, use && r.itemName === "Cleave Through" ? "rxUse" : "rxPass", r.i); await pause(20); }
  }
  await run; return offered;
}
const has = l => l.some(x => x.endsWith("Cleave Through"));
await turnOf(tha);
let o = await hit(tha, orc, 400); check("Thaugrim's own [Melee, Strike] puts the orc Down on his turn: offered", has(o), o);
o = await hit(tha, orc, 3); check("the orc isn't Down: not offered", !has(o), o);
o = await hit(tha, orc, 400, { traits: ["arms", "ranged", "strike", "weapon"] }); check("a [Ranged] Strike: not offered", !has(o), o);
o = await hit(dur, orc, 400); check("Durgan puts them Down: not offered", !has(o), o);
await turnOf(orc);
o = await hit(tha, orc, 400); check("not Thaugrim's turn: not offered", !has(o), o);
await turnOf(tha);
const before = K.messages.length; o = await hit(tha, orc, 400, { use: true }); await until(() => tha.system.surge === 2, 1500).catch(() => null);
const card = K.messages.slice(before).map(m => String(m.content)).join(" ");
check("used: its 1 Surge is paid", has(o) && tha.system.surge === 2, { o, surge: tha.system.surge });
check("its card has the Advance and the Basic Attack buttons", /Advance/.test(card) && /Basic Attack/.test(card), card.slice(-900));
done();
