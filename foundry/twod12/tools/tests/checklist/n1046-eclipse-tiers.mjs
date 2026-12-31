// foundry/tested-by-code.md, n1046-eclipse-tiers (v0.1.42): Eclipse on a spell about to be cast, each Tier's result (book, Eclipse) on a spell with a roll, with
// a Save and with neither, Overcast or not, and the reach: a spell 1 Circle higher is Doomed, and a Tier 3 counts as a Tier 2 (book, Chapter 10, Counter).
import { bench, check, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const MG = await K.mod("magic"), CO = await K.mod("counter"), MO = await K.mod("moment"), R = await K.mod("roll");
const tir = K.actor("Tirza (level 1)"), orc = K.actor("Kaela (level 1)");
await T.fight([tir, 5, 5], [orc, 8, 5]); orc.token.disposition = -1; if (orc.token.object) orc.token.object.document.disposition = -1;   // the caster, on the other side
const mine = async who => { while (game.combat.combatant?.actor !== who) await T.end(); };
await tir.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(a => a.name === "Eclipse"))]);
const SP = ["Fire Bolt", "Grave Toll", "Root Anchor", "Burning Ground"];
for (const n of SP) if (!orc.itemTypes.action.some(a => a.name === n)) await orc.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(a => a.name === n))]);
const ec = K.own(tir, "Eclipse", "action"), circle0 = Object.fromEntries(SP.map(n => [n, K.own(orc, n, "action").system.ranks]));
await orc.update({ "system.magic.paths": { fire: 5, death: 5, nature: 5 }, "system.magic.schools": { evocation: 5, abjuration: 5 } });
const live = () => K.messages.map(m => m.getFlag?.(F, "rx")).filter(x => x && !x.done && x.hold);
const effs = a => [...a.effects].map(e => e.name);
const go = async (spell, tier, { ranks = circle0[spell], over = [], at = [8, 5], place = null } = {}) => {
  await mine(orc); await orc.token.update({ x: at[0] * 100, y: at[1] * 100 });
  for (const a of [tir, orc]) { for (const e of [...a.effects]) await e.delete(); await a.unsetFlag(F, "usage"); await a.update({ "system.surge": 6, "system.escalation": 4 }); }
  for (const c of game.combat.combatants) { await c.setFlag(F, "ap", 6); await c.unsetFlag(F, "usedHere"); }
  for (const g of [...canvas.scene.regions]) await g.delete();
  const it = K.own(orc, spell, "action"); await it.update({ "system.ranks": ranks }); T.aim(orc, tir);
  const old = new Set(live().map(x => x.id)), n0 = K.messages.length, s0 = orc.system.surge, picked = new Set(); let win = null, mineWin = null, end = false;
  const run = T.use(orc, spell, async w => {
    if (w.inp?.name === "Eclipse") { await T.unfold(w); win = { text: K.text(w.element.innerHTML), odds: K.text(w.element.innerHTML).match(/Tier 1.*?Tier 3[^A-Z]*/)?.[0] ?? "", cap: w.inp.tierCap }; await T.roll(w, tier); return; }
    await T.unfold(w); for (const id of over) if (!picked.has(id)) { const b = w.element.querySelector(`[data-act="overcast"][data-id="${id}"]`); picked.add(id); if (!b) { console.log("NOTE no stretch", id); continue; } await T.press(b); if (id.startsWith("heighten")) return; await T.unfold(w); }   // Heighten opens the window anew
    mineWin = w; await T.roll(w, 2);
  }).finally(() => { end = true; });
  if (place) { await T.until(() => T.placing() || end, 3000); if (!end) await T.map(...place); }
  const rx = await T.until(() => end ? { end } : live().find(x => !old.has(x.id)), 4000);
  if (rx && !rx.end) { const msg = K.messages.find(m => m.getFlag?.(F, "rx")?.id === rx.id); for (const r of rx.rows) if (r.state === "wait") await MO.rxClick(msg, { dataset: { twod12: r.itemName === "Eclipse" ? "rxUse" : "rxPass", row: String(rx.rows.indexOf(r)) } }); }
  await run; const msgs = K.messages.slice(n0), cc = msgs.map(m => m.getFlag(F, "cc")).filter(Boolean);
  const save = msgs.find(m => m.getFlag(F, "saveCard"))?.getFlag(F, "saveCard")?.cfg, of = n => msgs.filter(m => m.getFlag(F, "cc")?.name === n || new RegExp(n).test(m.content ?? ""));
  return { offered: !!rx && !rx.end, win, msgs, cc, save, text: msgs.map(m => K.text(m.content ?? "")).join(" || "), mine: cc.find(c => c.name === spell || c.title === spell), his: cc.find(c => c.name === "Eclipse" || c.title === "Eclipse"), effs: effs(orc), surge: s0 - orc.system.surge, usage: orc.getFlag(F, "usage") ?? null, regions: canvas.scene.regions.map(g => ({ name: g.name, rounds: g.flags?.[F]?.duration?.rounds, echo: g.flags?.[F]?.zone?.echo })), ap: game.combat.combatants.find(c => c.actor === orc).getFlag(F, "ap"), of };
};
const rolled = r => r.text.split("Fire Bolt At-will").pop().match(/([−+]\d) Boons and Banes/)?.[1] ?? "0", gives = r => (r.save?.userGives ?? []).reduce((n, g) => n + (Number(g.boons) || 0) - (Number(g.banes) || 0), 0), stopped = r => / is disrupted /.test(r.text), show = r => [r.offered, r.effs, r.surge, r.ap, rolled(r), gives(r), r.save?.userGives, r.text.slice(0, 1500)];
let r;

console.log("--- 1. A spell with a roll");
r = await go("Fire Bolt", 1); check("Tier 1: 1 Bane on its roll", r.offered && rolled(r) === "−1" && /Thrown Off \(Banes\) \(Pressure\)/.test(r.text) && !r.effs.length, show(r));
check("the report doesn't call it a miss", /Fire Bolt goes on/.test(r.text) && !/missed|no hit/.test(r.text), show(r));
r = await go("Fire Bolt", 2); check("Tier 2, no stretches: 2 Banes, and nothing to cancel", rolled(r) === "−2" && !/stretches cancelled/i.test(r.text) && !r.effs.length, show(r));
r = await go("Fire Bolt", 2, { over: ["carry"] }); check("Tier 2, Overcast: 1 Bane, its stretches cancelled, their Surge spent, the card says so", rolled(r) === "−1" && r.surge === 1 && /cancelled \(Carry\)/.test(JSON.stringify(r.mine?.overcast ?? "")) && /goes on without its Overcast stretches/.test(r.text) && !stopped(r), show(r));
r = await go("Fire Bolt", 2, { over: ["carry"], at: [12, 5] }); check("without Carry it is a band farther: its Range Bane comes back", rolled(r) === "−2" && /−1 Far range/.test(r.text), show(r));
r = await go("Fire Bolt", 2, { over: ["carry"], at: [24, 5] }); check("too far for Eclipse: not offered", !r.offered, show(r));
r = await go("Fire Bolt", 3, { over: ["carry"] }); check("Tier 3: disrupted; its AP, Surge and use are spent; nothing rolled", stopped(r) && r.ap === 5 && r.surge === 1 && !r.mine && !r.effs.length, show(r));

console.log("--- 2. A spell with a Save");
r = await go("Grave Toll", 1); check("Tier 1: 1 Boon on the Saves against it", gives(r) === 1 && !r.effs.length, show(r));
r = await go("Grave Toll", 2); check("Tier 2, no stretches: 2 Boons", gives(r) === 2 && !r.effs.length, show(r));
r = await go("Grave Toll", 3); check("Tier 3: disrupted, no Save, its use for the round spent", stopped(r) && !r.save && !!r.usage?.roundAt?.[K.own(orc, "Grave Toll", "action").id], [r.usage, ...show(r)]);
r = await go("Grave Toll", 2, { over: ["carry"], at: [12, 5] }); check("cancelling Carry leaves the target out of its Distance: disrupted, and it says why", r.offered && stopped(r) && !r.save && /without Carry .* out of its Distance/.test(r.text), show(r));

console.log("--- 3. A spell with neither");
r = await go("Root Anchor", 1); check("Tier 1: Riled 1, no Banes", r.effs.join() === "Riled 1", show(r));
r = await go("Root Anchor", 2); check("Tier 2: Dazed 1 (1 AP less), no Banes, not Riled", r.ap === 3 && !r.effs.length && /Dazed 1/.test(r.text), show(r));

console.log("--- 4. An Area");
r = await go("Burning Ground", 1, { over: ["echo"], place: [7, 5] }); check("Tier 1: its Zone is there with its Echo", r.regions.length === 1, [r.regions, ...show(r)]); const echoed = r.regions[0];
r = await go("Burning Ground", 2, { over: ["echo"], place: [7, 5] }); check("Tier 2: the Zone lost its Echo", r.regions.length === 1 && r.regions[0].rounds === echoed?.rounds - 1 && !r.regions[0].echo, [echoed, r.regions, ...show(r)]);
r = await go("Burning Ground", 3, { place: [7, 5] }); check("Tier 3: no Zone", stopped(r) && r.regions.length === 0, [r.regions, ...show(r)]);

console.log("--- 5. Reaching up");
const own = MG.circleOf(ec.system.ranks), top = CO.counterReach(tir, ec).top, at = n => `Fire ${n} • Evocation 1`;
r = await go("Fire Bolt", 3, { ranks: at(top) }); check("at its reach: a Tier 3 is a Tier 3", stopped(r) && !r.win.cap && !/Circle above yours/.test(r.win.text), [own, top, r.win, ...show(r)]);
r = await go("Fire Bolt", 3, { ranks: at(top + 1) }); check("1 Circle above: Doomed, the window says why, and a Tier 3 counts as a Tier 2", r.offered && r.win.cap === 2 && /Circle above yours \(Doomed\)/.test(r.win.text) && !stopped(r) && rolled(r) === "−2" && /Tier 3 counts as (Tier )?2/.test(r.text), [r.win, ...show(r)]);
r = await go("Fire Bolt", 1, { ranks: at(top + 1) }); check("its Tier 1 still weakens the spell", rolled(r) === "−1", show(r));
r = await go("Fire Bolt", 3, { ranks: at(top + 2) }); check("2 above: not offered", !r.offered && !stopped(r), show(r));
const cp = R.capTier({ tier: 3, crit: true }, 2); check("capped: no Critical", cp.tier === 2 && !cp.crit && cp.capped === 3 && R.capTier({ tier: 1 }, 2).tier === 1, cp);
const p1 = tir.system.magic.paths.astral; await tir.update({ "system.magic.paths.astral": 5, "system.magic.schools.abjuration": 5 });
r = await go("Fire Bolt", 2, { over: ["heighten.fire"] }); check("a cancelled Heighten: named on the card, its Surge spent", r.surge === 1 && /cancelled \(Heighten/.test(JSON.stringify(r.mine?.overcast ?? "")), [r.mine?.overcast, ...show(r)]);
await tir.update({ "system.magic.paths.astral": p1 });
console.log("--- 6. What the review found");
const IN = await K.mod("inline"), FR = await K.mod("fxrules"), chip = w => IN.chipsNow([`@Condition[dazed|value:1|when:${w}]`], { traits: ["spell", "power"], ranks: "Fire 2 • Evocation 1", ap: 2, slug: "fire-bolt", reaction: false, overcast: true, rolls: true, circle: 2 }).length === 1;
check("a chip's when: reads the Action's Path, AP, name and the rest", chip("action:path:fire") && !chip("action:path:death") && chip("action:name:fire-bolt") && chip("not action:reaction") && chip("action:overcast,action:rolls") && !chip("not action:rolls") && !IN.chipsNow(["@Condition[dazed|when:action:rolls]"], null).length);
const bad = (x, o = {}) => FR.itemIssues({ ...ec.system, reaction: true, reactionKind: "interrupt", trigger: { moment: "actionUse" }, heldAction: {}, versions: [{ ap: 2, x1: x }], ...o }).join("; ");
check("a misspelled fact, a fact about someone, and a Reaction to no Action are issues", bad("@Condition[prone|when:acton:rolls]") && bad("@Condition[prone|when:user:bloodied]") && /answers none/.test(bad("@Condition[prone|when:action:rolls]", { trigger: { moment: "turnEnd" } })) && !bad("@Condition[prone|when:not action:rolls]"), [bad("@Condition[prone|when:acton:rolls]"), bad("@Condition[prone|when:not action:rolls]")]);
check("a result by Tier on a card with no roll is an issue", /has no roll/.test(bad("", { heldAction: { t2: "disrupt" }, versions: [{ ap: 2, noTiers: true }] })) && !/has no roll/.test(bad("", { heldAction: { t3: "disrupt" }, versions: [{ ap: 1, noTiers: true, effects: "@Use[Spear Thrust]" }] })));
await orc.update({ "system.damage.bodyLethal": orc.system.pool }); r = await go("Fire Bolt", 1); check("a Desperate caster at 0 still casts", orc.system.atZero && r.offered && !/went Down first/.test(r.text) && rolled(r) === "−1", show(r));
check("nothing broke on the way", !T.errors.length, T.errors);
done();
