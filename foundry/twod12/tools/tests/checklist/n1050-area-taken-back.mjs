// foundry/tested-by-code.md, n1050-area-taken-back (v0.1.49): a placed Area whose use is dropped, read again or disrupted leaves the map and gives the earlier Zone back
// (actions.mjs takeAreaBack), and a target taken out in the window isn't asked about when a stretch is cancelled.
import { bench, check, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const MO = await K.mod("moment");
const tir = K.actor("Tirza (level 1)"), orc = K.actor("Kaela (level 1)"), dur = K.actor("Durgan (level 1)");
await T.fight([tir, 5, 5], [orc, 8, 5], [dur, 5, 7]); orc.token.disposition = -1; if (orc.token.object) orc.token.object.document.disposition = -1;   // the caster, on the other side
const mine = async who => { while (game.combat.combatant?.actor !== who) await T.end(); };
await tir.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(a => a.name === "Eclipse"))]);
const SP = ["Burning Ground", "Stonebind Grit", "Fire Bolt"];
for (const n of SP) if (!orc.itemTypes.action.some(a => a.name === n)) await orc.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(a => a.name === n))]);
const circle0 = Object.fromEntries(SP.map(n => [n, K.own(orc, n, "action").system.ranks]));
await orc.update({ "system.magic.paths": { fire: 5, earth: 5, water: 5 }, "system.magic.schools": { evocation: 5, abjuration: 5, conjuration: 5, alteration: 5 } });
const live = () => K.messages.map(m => m.getFlag?.(F, "rx")).filter(x => x && !x.done && x.hold);
const go = async (spell, tier, { ranks = circle0[spell], over = [], at = [8, 5], place = null, keep = false, two = false, out = "", first = false, close = false, less = "" } = {}) => { let placedOnce = false, asks = 0;
  await mine(orc); await orc.token.update({ x: at[0] * 100, y: at[1] * 100 });
  for (const a of [tir, orc]) { if (!keep) for (const e of [...a.effects]) await e.delete(); await a.unsetFlag(F, "usage"); await a.update({ "system.surge": 6, "system.escalation": 4 }); }
  for (const c of game.combat.combatants) { await c.setFlag(F, "ap", 6); await c.unsetFlag(F, "usedHere"); }
  if (!keep) for (const g of [...canvas.scene.regions]) await g.delete();
  const it = K.own(orc, spell, "action"); await it.update({ "system.ranks": ranks }); T.aim(orc, tir, ...(two ? [dur] : []));
  const old = new Set(live().map(x => x.id)), n0 = K.messages.length, s0 = orc.system.surge, picked = new Set(); let win = null, end = false, asked = "";
  const run = T.use(orc, spell, async w => {
    if (w.inp?.name === "Eclipse") { await T.unfold(w); win = true; await T.roll(w, tier); return; }
    if (first && !placedOnce) { placedOnce = true; const pb = w.element.querySelector("[data-act=place]"); await T.press(pb); return; } await T.unfold(w); if (less) { await T.press(w.element.querySelector(less)); await T.unfold(w); } if (close) { await w.close(); return; } for (const id of over) if (!picked.has(id)) { const b = w.element.querySelector(`[data-act="overcast"][data-id="${id}"]`); picked.add(id); if (!b) { console.log("NOTE no stretch", id); continue; } await T.press(b); if (id.startsWith("heighten")) return; await T.unfold(w); }   // Heighten opens the window anew
    await T.roll(w, 2);
  }).finally(() => { end = true; });
  if (place) { (async () => { while (!end) { if (T.placing()) { asks++; await T.map(...place); await new Promise(r=>setTimeout(r,60)); } await new Promise(r=>setTimeout(r,10)); } })(); }
  const rx = await T.until(() => end ? { end } : live().find(x => !old.has(x.id)), 4000);
  if (rx && !rx.end) { const msg = K.messages.find(m => m.getFlag?.(F, "rx")?.id === rx.id); for (const r of rx.rows) if (r.state === "wait") await MO.rxClick(msg, { dataset: { twod12: r.itemName === "Eclipse" ? "rxUse" : "rxPass", row: String(rx.rows.indexOf(r)) } }); }
  if (two) { const q = await T.until(() => end || /no longer a target/.test(K.text(T.bar()?.innerHTML ?? "")) && T.bar(), 3000); if (q && q !== true) { asked = K.text(q.innerHTML); await T.press(T.button(out, q)); } }
  await run; const msgs = K.messages.slice(n0);
  const save = msgs.find(m => m.getFlag(F, "saveCard"))?.getFlag(F, "saveCard")?.cfg;
  return { asks, offered: !!rx && !rx.end, win, asked, msgs, save, card: msgs.find(m => m.getFlag(F, "action")?.targets && m.getFlag(F, "cc")?.name !== "Eclipse"), saveMsg: msgs.find(m => m.getFlag(F, "saveCard")), text: msgs.map(m => K.text(m.content ?? "")).join(" || "), surge: s0 - orc.system.surge, usage: orc.getFlag(F, "usage") ?? null, regions: canvas.scene.regions.map(g => ({ id: g.id, name: g.name, at: JSON.stringify(g.shapes) })), ap: game.combat.combatants.find(c => c.actor === orc).getFlag(F, "ap") };
};
const stopped = r => / is disrupted /.test(r.text); let r;
const reg = r => r.regions.map(x => [x.id, x.at, x.name]);
await tir.update({ "system.magic.paths.astral": 5, "system.magic.schools.abjuration": 5 });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
r = await go("Burning Ground", 1, { place: [7, 5] }); const one = reg(r);
check("Burning Ground stands", one.length === 1, one);
r = await go("Burning Ground", 3, { place: [10, 9], keep: true, first: true, over: ["heighten.fire"] });
check("cast again (Place, then Heighten, placed anew), disrupted: only the earlier Zone stands, as it was", stopped(r) && r.asks === 2 && same(reg(r), one), { asks: r.asks, stopped: stopped(r), at: reg(r) });
r = await go("Burning Ground", 1, { place: [10, 9], keep: true, first: true, close: true });
check("placed, then the window closed: the earlier Zone is back and nothing is paid", same(reg(r), one) && r.surge === 0 && r.ap === 6, { at: reg(r), surge: r.surge, ap: r.ap });
r = await go("Burning Ground", 1, { place: [10, 9], keep: true, first: true });
check("cast to the end: the new Zone alone stands", reg(r).length === 1 && !same(reg(r), one), reg(r));
await K.own(orc, "Fire Bolt", "action").update({ "system.overcast": structuredClone(K.own(orc, "Stonebind Grit", "action").system.toObject?.().overcast ?? K.own(orc, "Stonebind Grit", "action").system.overcast) });
r = await go("Fire Bolt", 2, { over: ["path:0"], two: true, less: `[data-act="untarget"][data-uuid="${dur.uuid}"]` });
check("a target taken out with × isn't asked about, and the other is still attacked", r.offered && !r.asked && /Tirza/.test(r.text) && !T.errors.length, { asked: r.asked, text: r.text.slice(-300), errors: T.errors });
console.log("--- Borrowed Pace, one Effect for both Tiers, cast again on the same target");
const pace = () => [...dur.effects].filter(e => e.name.startsWith("Borrowed Pace")).map(e => e.getFlag(F, "cause")?.tier).join();
const weave = async tier => { await mine(tir); await tir.unsetFlag(F, "usage"); for (const c of game.combat.combatants) await c.setFlag(F, "ap", 6); T.aim(tir, dur); const seen = new Set(K.messages);
  await T.use(tir, "Borrowed Pace", w => T.roll(w)); await T.save([...K.messages].find(m => !seen.has(m) && m.getFlag(F, "saveCard")), ...(tier === 1 ? [1, 2] : [7, 9]), dur.name); await new Promise(z => setTimeout(z, 200)); };
await weave(1); const p1 = pace(); await T.end(); await weave(2); const p2 = pace();
check("a Tier 1, then a Tier 2 a round later: the new one stands", p1 === "1" && p2 === "2", [p1, p2]);
done();
