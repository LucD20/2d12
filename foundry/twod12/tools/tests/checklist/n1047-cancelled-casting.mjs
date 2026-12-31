// foundry/tested-by-code.md, n1047-cancelled-casting (v0.1.44): a [Sustained] spell cast again and disrupted keeps its earlier Zone; a second target that came
// from a cancelled stretch is let go; what a user's rules give Saves counts for a Save its text asks for (no [Save] trait).
import { bench, check, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const MG = await K.mod("magic"), MO = await K.mod("moment"), IN = await K.mod("inline");
const tir = K.actor("Tirza (level 1)"), orc = K.actor("Kaela (level 1)"), dur = K.actor("Durgan (level 1)");
await T.fight([tir, 5, 5], [orc, 8, 5], [dur, 5, 7]); orc.token.disposition = -1; if (orc.token.object) orc.token.object.document.disposition = -1;   // the caster, on the other side
const mine = async who => { while (game.combat.combatant?.actor !== who) await T.end(); };
await tir.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(a => a.name === "Eclipse"))]);
const SP = ["Burning Ground", "Stonebind Grit", "Flash Flood"];
for (const n of SP) if (!orc.itemTypes.action.some(a => a.name === n)) await orc.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(a => a.name === n))]);
const circle0 = Object.fromEntries(SP.map(n => [n, K.own(orc, n, "action").system.ranks]));
await orc.update({ "system.magic.paths": { fire: 5, earth: 5, water: 5 }, "system.magic.schools": { evocation: 5, abjuration: 5, conjuration: 5, alteration: 5 } });
const live = () => K.messages.map(m => m.getFlag?.(F, "rx")).filter(x => x && !x.done && x.hold);
const effs = a => [...a.effects].map(e => e.name);
const go = async (spell, tier, { ranks = circle0[spell], over = [], at = [8, 5], place = null, keep = false, two = false, out = "" } = {}) => {
  await mine(orc); await orc.token.update({ x: at[0] * 100, y: at[1] * 100 });
  for (const a of [tir, orc]) { if (!keep) for (const e of [...a.effects]) await e.delete(); await a.unsetFlag(F, "usage"); await a.update({ "system.surge": 6, "system.escalation": 4 }); }
  for (const c of game.combat.combatants) { await c.setFlag(F, "ap", 6); await c.unsetFlag(F, "usedHere"); }
  if (!keep) for (const g of [...canvas.scene.regions]) await g.delete();
  const it = K.own(orc, spell, "action"); await it.update({ "system.ranks": ranks }); T.aim(orc, tir, ...(two ? [dur] : []));
  const old = new Set(live().map(x => x.id)), n0 = K.messages.length, s0 = orc.system.surge, picked = new Set(); let win = null, end = false, asked = "";
  const run = T.use(orc, spell, async w => {
    if (w.inp?.name === "Eclipse") { await T.unfold(w); win = true; await T.roll(w, tier); return; }
    await T.unfold(w); for (const id of over) if (!picked.has(id)) { const b = w.element.querySelector(`[data-act="overcast"][data-id="${id}"]`); picked.add(id); if (!b) { console.log("NOTE no stretch", id); continue; } await T.press(b); if (id.startsWith("heighten")) return; await T.unfold(w); }   // Heighten opens the window anew
    await T.roll(w, 2);
  }).finally(() => { end = true; });
  if (place) { await T.until(() => T.placing() || end, 3000); if (!end) await T.map(...place); }
  const rx = await T.until(() => end ? { end } : live().find(x => !old.has(x.id)), 4000);
  if (rx && !rx.end) { const msg = K.messages.find(m => m.getFlag?.(F, "rx")?.id === rx.id); for (const r of rx.rows) if (r.state === "wait") await MO.rxClick(msg, { dataset: { twod12: r.itemName === "Eclipse" ? "rxUse" : "rxPass", row: String(rx.rows.indexOf(r)) } }); }
  if (two) { const q = await T.until(() => end || /no longer a target/.test(K.text(T.bar()?.innerHTML ?? "")) && T.bar(), 3000); if (q && q !== true) { asked = K.text(q.innerHTML); await T.press(T.button(out, q)); } }
  await run; const msgs = K.messages.slice(n0);
  const save = msgs.find(m => m.getFlag(F, "saveCard"))?.getFlag(F, "saveCard")?.cfg;
  return { offered: !!rx && !rx.end, win, asked, msgs, save, card: msgs.find(m => m.getFlag(F, "action")?.targets && m.getFlag(F, "cc")?.name !== "Eclipse"), saveMsg: msgs.find(m => m.getFlag(F, "saveCard")), text: msgs.map(m => K.text(m.content ?? "")).join(" || "), effs: effs(orc), surge: s0 - orc.system.surge, usage: orc.getFlag(F, "usage") ?? null, regions: canvas.scene.regions.map(g => ({ id: g.id, name: g.name, at: JSON.stringify(g.shapes) })), ap: game.combat.combatants.find(c => c.actor === orc).getFlag(F, "ap") };
};
const stopped = r => / is disrupted /.test(r.text), show = r => [r.offered, r.effs, r.surge, r.asked, r.regions, r.text.slice(0, 1200)];
let r;

console.log("--- 1. A Zone cast again");
r = await go("Burning Ground", 1, { place: [7, 5] }); const first = r.regions[0]; check("cast: one Zone", r.regions.length === 1, show(r));
r = await go("Burning Ground", 3, { place: [10, 9], keep: true }); check("cast again and disrupted: the earlier Zone is there, the same one, where it was", stopped(r) && r.regions.length === 1 && r.regions[0].id === first?.id && r.regions[0].at === first?.at, [first, ...show(r)]);
check("it isn't announced again", !r.msgs.some(m => /zone/i.test(JSON.stringify(m.flags?.[F] ?? {})) && !m.getFlag(F, "rx")), r.msgs.map(m => Object.keys(m.flags?.[F] ?? {})));
r = await go("Burning Ground", 1, { place: [10, 9], keep: true }); check("cast again and not stopped: only the new Zone", !stopped(r) && r.regions.length === 1 && r.regions[0].id !== first?.id, show(r));

console.log("--- 2. A second target from a cancelled stretch");
const names = m => (m?.getFlag(F, "saveCard")?.rows ?? []).map(x => x.name).join();
r = await go("Stonebind Grit", 2, { over: ["path:0"], two: true, out: /Durgan/ }); check("Tier 2: its user is asked who is left out, and that creature gets no Save", /Who is no longer a target/.test(r.asked) && /Tirza/.test(names(r.saveMsg)) && !/Durgan/.test(names(r.saveMsg)) && r.surge === 1, [names(r.saveMsg), ...show(r)]);
r = await go("Stonebind Grit", 2, { over: ["path:0"], two: true, out: /Keep them all/ }); check("or they all stay (something else let it have them)", /Tirza/.test(names(r.saveMsg)) && /Durgan/.test(names(r.saveMsg)), [names(r.saveMsg), ...show(r)]);
r = await go("Stonebind Grit", 1, { over: ["path:0"], two: true, out: /Durgan/ }); check("Tier 1 cancels nothing: nobody is asked", !r.asked && /Durgan/.test(names(r.saveMsg)), [names(r.saveMsg), ...show(r)]);
r = await go("Stonebind Grit", 2, { over: ["path:0"] }); check("one target: nobody is asked", !r.asked && /Tirza/.test(names(r.saveMsg)), [names(r.saveMsg), ...show(r)]);
const TN = MG.targetsNamed, want = { "One creature": 1, "One creature or object": 1, "You or one ally": 1, "Up to two creatures": 2, "Three creatures": 3, "You": 0, "All creatures in the Area": 0, "You and each ally within your Reach": 0, "The triggering creature": 1, "One or two creatures": 0 };
check("how many creatures a Target line names", Object.entries(want).every(([k, n]) => TN(k) === n), Object.keys(want).map(k => [k, TN(k)]));

console.log("--- 3. A Save its text asks for");
r = await go("Flash Flood", 1, { place: [6, 6] }); check("Tier 1: its card keeps Eclipse's Boon for its Saves", IN.castGives(r.card).reduce((n, g) => n + g.boons, 0) === 1, [r.card?.getFlag(F, "action")?.saveGives, ...show(r)]);
const n0 = K.messages.length; T.aim(orc, tir); await IN.postSaveCard({ attr: "instinct", dc: 13, adj: 0, boon: 0, bane: 0, traits: [], tiers: { t1: "Prone", t2: "", t3: "" } }, { message: r.card });
const sc = K.messages.slice(n0).find(m => m.getFlag(F, "saveCard")), li = sc && await T.post(sc); await T.press(li?.querySelector('button[data-twod12="saveRoll"]'), undefined, 60);
const sw = await T.until(() => T.windows().find(x => / Save: /.test(x.title)), 1500); if (sw) await T.unfold(sw); check("the target's Save window has it by name", !!sw && /Eclipse/.test(K.text(sw.element.innerHTML)), sw && K.text(sw.element.innerHTML).slice(0, 600)); if (sw) await sw.close();
const once = { ...r.card, getFlag: () => ({ saveGives: { list: [{ boons: 0, banes: 1, once: true }, { boons: 1, banes: 0 }], at: r.card.getFlag(F, "action").saveGives?.at } }) };
check("what is for the casting alone counts now", IN.castGives(once).length === 2, IN.castGives(once)); await T.end(); check("and not on a later turn", IN.castGives(once).length === 1, IN.castGives(once));
check("nothing broke on the way", !T.errors.length, T.errors);
done();
