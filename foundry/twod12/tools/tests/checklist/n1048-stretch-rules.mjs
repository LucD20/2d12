// foundry/tested-by-code.md, n1048-stretch-rules (v0.1.47): a card's rule that asks for its own Overcast stretch (action:stretch): Eclipse's Boon, Mind Needle's Medium
// Cover and Veil Wall's Bane count while the stretch is chosen, and stop when Eclipse cancels the spell's stretches.
import { bench, check, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const MG = await K.mod("magic"), MO = await K.mod("moment"), IN = await K.mod("inline");
const tir = K.actor("Tirza (level 1)"), orc = K.actor("Kaela (level 1)"), dur = K.actor("Durgan (level 1)");
await T.fight([tir, 5, 5], [orc, 8, 5], [dur, 5, 7]); orc.token.disposition = -1; if (orc.token.object) orc.token.object.document.disposition = -1;   // the caster, on the other side
const mine = async who => { while (game.combat.combatant?.actor !== who) await T.end(); };
await tir.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(a => a.name === "Eclipse"))]);
const SP = ["Mind Needle", "Veil Wall", "Fire Bolt"];
for (const n of SP) if (!orc.itemTypes.action.some(a => a.name === n)) await orc.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(a => a.name === n))]);
const circle0 = Object.fromEntries(SP.map(n => [n, K.own(orc, n, "action").system.ranks]));
await orc.update({ "system.magic.paths": { fire: 5, astral: 5, veil: 5 }, "system.magic.schools": { evocation: 5, abjuration: 5, conjuration: 5, alteration: 5 } });
const live = () => K.messages.map(m => m.getFlag?.(F, "rx")).filter(x => x && !x.done && x.hold);
const effs = a => [...a.effects].map(e => e.name);
const go = async (spell, tier, { ranks = circle0[spell], over = [], at = [8, 5], own = false, willing = false } = {}) => {
  await mine(orc); await orc.token.update({ x: at[0] * 100, y: at[1] * 100 });
  for (const a of [tir, orc]) { for (const e of [...a.effects]) await e.delete(); await a.unsetFlag(F, "usage"); await a.update({ "system.surge": 6, "system.escalation": 4 }); }
  for (const c of game.combat.combatants) { await c.setFlag(F, "ap", 6); await c.unsetFlag(F, "usedHere"); }
  const it = K.own(orc, spell, "action"); await it.update({ "system.ranks": ranks }); T.aim(orc, dur);
  const old = new Set(live().map(x => x.id)), seen = new Set(K.messages), s0 = orc.system.surge, picked = new Set(); let win = null, mineWin = null, end = false; const pick = async (w, id) => { await T.unfold(w); const b = w.element.querySelector(`[data-act="overcast"][data-id="${id}"]`); if (!b) { console.log("NOTE no stretch", id); return false; } await T.press(b); return w.closed || !w.element; };
  const run = T.use(orc, spell, async w => {
    if (w.inp?.name === "Eclipse") { if (own && !w.st.overcast?.path?.length) { if (await pick(w, "path:0")) return; } await T.unfold(w); win = K.text(w.element.innerHTML); await T.roll(w, tier); return; }
    for (const id of over) if (!picked.has(id)) { picked.add(id); if (await pick(w, id)) return; }
    if (willing) { await T.unfold(w); const b = w.element.querySelector(`[data-id*="willing"]`); if (b && !w.st.on?.willing && !picked.has("w")) { picked.add("w"); await T.press(b); } } windows++; await T.unfold(w); mineWin = { text: K.text(w.element.innerHTML), chips: w.inp.chips.filter(c => c.id === "syn:cover").map(c => c.label ?? c.name) }; await T.roll(w, 2);
  }).finally(() => { end = true; });
  const rx = await T.until(() => end ? { end } : live().find(x => !old.has(x.id)), 4000);
  if (rx && !rx.end) { const msg = K.messages.find(m => m.getFlag?.(F, "rx")?.id === rx.id); for (const r of rx.rows) if (r.state === "wait") await MO.rxClick(msg, { dataset: { twod12: r.itemName === "Eclipse" && tier ? "rxUse" : "rxPass", row: String(rx.rows.indexOf(r)) } }); }
  await run; const msgs = [...K.messages].filter(m => !seen.has(m));
  const save = msgs.find(m => m.getFlag(F, "saveCard"))?.getFlag(F, "saveCard")?.cfg;
  return { offered: !!rx && !rx.end, win, mineWin, msgs, card: msgs.find(m => m.getFlag(F, "action") && new RegExp(spell).test(m.content)), text: msgs.map(m => K.text(m.content ?? "")).join(" || "), surge: s0 - orc.system.surge, ap: game.combat.combatants.find(c => c.actor === orc).getFlag(F, "ap") };
};
const show = r => [r.offered, r.win?.slice(0, 500), r.mineWin, r.surge, r.text.slice(0, 1500)];
const RQ = await K.mod("rulequery"), E = await K.mod("effects"), FR = await K.mod("fxrules"), CV = await K.mod("cover");
let r, windows = 0;
console.log("--- 1. Eclipse's own stretch");
await tir.update({ "system.magic.paths": { astral: 5 }, "system.magic.schools": { abjuration: 5 } });
const off = /Doesn't apply: without its Overcast stretch 1/;
r = await go("Fire Bolt", 1); check("not chosen: its Boon doesn't apply, and the window says why", off.test(r.win ?? ""), show(r));
r = await go("Fire Bolt", 1, { own: true }); check("chosen: its Boon is a line of the window", /▲1 ?Eclipse/.test(r.win ?? "") && !off.test(r.win), show(r));

console.log("--- 2. Mind Needle behind Medium Cover");
const at = r => (r.mineWin?.chips ?? []).join(), rolled = r => r.text.split(/Overcast: |At-will · /).pop(), banes = r => (rolled(r).match(/Medium cover[^·|]{0,20}|.{0,12}Medium cover/) ?? []).join();
{ // a short wall that leaves Medium cover between the two, found on the map
  let wall = null; const cross = (a, b, c, d) => { const s = (p, q, z) => Math.sign((q.x - p.x) * (z.y - p.y) - (q.y - p.y) * (z.x - p.x)); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
  CONFIG.Canvas ??= {}; CONFIG.Canvas.polygonBackends = Object.fromEntries(["move", "sight", "light", "sound"].map(k => [k, { testCollision: (a, b) => !!wall && cross(a, b, { x: wall[0], y: wall[1] }, { x: wall[2], y: wall[3] }) }]));
  await orc.token.update({ x: 800, y: 500 });
  look: for (let y = 600; y < 800; y += 10) for (let h = 10; h < 120; h += 10) { wall = [650, y, 650, y + h]; if (/Medium/.test(CV.coverBetween(orc.token.object, dur.token.object)?.label ?? "")) break look; wall = null; }
  check("the map has Medium cover", !!wall, wall);
}
r = await go("Mind Needle", 0); check("no stretch: 1 line of Medium cover", /Medium/.test(at(r)) && /Medium cover/.test(banes(r)), [at(r), banes(r), ...show(r)]);
r = await go("Mind Needle", 0, { over: ["path:0"] }); check("its stretch: Medium Cover is ignored, and the window says so", !at(r) && !banes(r) && /Medium cover ignored/i.test(r.mineWin?.text ?? "") && r.surge === 1, [at(r), banes(r), ...show(r)]);
r = await go("Mind Needle", 2, { over: ["path:0"] }); check("cancelled by Eclipse: the 2 Banes of Medium Cover are back", !at(r) && /Medium cover/.test(banes(r)) && r.surge === 1, [at(r), banes(r), ...show(r)]);
r = await go("Mind Needle", 1, { over: ["path:0"] }); check("Eclipse's Tier 1 cancels nothing: still ignored", !/cover/i.test(banes(r)), [banes(r), ...show(r)]);
CONFIG.Canvas.polygonBackends = {};

console.log("--- 3. Boons on the spell's own roll, cancelled");
const fb = K.own(orc, "Fire Bolt", "action"), was = fb.toObject().system.rules ?? [];
await fb.update({ "system.rules": [{ id: "x1", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 2 }, when: ["action:name:fire-bolt", "action:stretch:1"] }, { id: "x2", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:name:fire-bolt", { not: "action:stretch:1" }] }] });
const net = r => r.text.split("Fire Bolt At-will").pop().match(/([−+]\d) Boons and Banes/)?.[1] ?? "0", fav = r => /Favored/.test(r.text.split("Fire Bolt At-will").pop());
const N = [await go("Fire Bolt", 0), await go("Fire Bolt", 0, { over: ["path:0"] }), await go("Fire Bolt", 1, { over: ["path:0"] }), await go("Fire Bolt", 2, { over: ["path:0"] })];
check("its 2 Boons with the stretch, the other rule's 1 without it; Eclipse's Bane against 2 on a Tier 1, against 1 once cancelled", N.map(net).join() === "+1,+2,+1,+0", N.map(r => [net(r), r.text.slice(-130)]));
const FB = "action:name:fire-bolt", X = "action:stretch:1", R = (id, boonsAndBanes, when) => ({ id, ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes, when });
const favs = async (rules, o = {}) => { await fb.update({ "system.rules": rules }); const out = []; for (const [t, over] of [[0, []], [0, ["path:0"]], [2, ["path:0"]]]) out.push(await go("Fire Bolt", t, { over, ...o })); return [out.map(fav).join(), out.map(r => r.text.slice(-200))]; };
let v = await favs([R("x1", { favored: true }, [FB, X])]); check("a stretch that makes the roll Favored: not once it is cancelled", v[0] === "false,true,false", v);
v = await favs([R("x1", { favored: true }, [FB, X, "target:enemy"])]); check("the same, when the rule asks about the target too", v[0] === "false,true,false", v);
v = await favs([R("x1", { favored: true }, [FB, X]), R("x2", { boons: 1 }, [FB])]); check("the same, with another rule of that card still counting", v[0] === "false,true,false", v);
const side = d => { dur.token.disposition = d; if (dur.token.object) dur.token.object.document.disposition = d; }, sideWas = dur.token.disposition; side(-1);
v = await favs([R("x1", { favored: true }, [FB, X])], { willing: true }); side(sideWas); check("a willing target stays Favored after the cancel", v[0] === "true,true,true", v);
await fb.update({ "system.rules": was });
windows = 0; await go("Fire Bolt", 0, { over: ["path:0"] }); check("a spell whose own rules ask nothing: its window stays open when the stretch is chosen", windows === 1, windows);

console.log("--- 4. Veil Wall's Saves");
const given = r => (r.msgs.map(m => m.getFlag(F, "action")).find(a => a && a.saveGives)?.saveGives?.list ?? []).filter(x => x.banes).map(x => `${x.banes} ${x.bb}`).join();
const W = [await go("Veil Wall", 0), await go("Veil Wall", 0, { over: ["path:0"] }), await go("Veil Wall", 2, { over: ["path:0"] })];
check("Veil Wall used: its card gives its Saves 1 Bane (Pressure) with the stretch, none without it or once cancelled", W.map(given).join("|") === "|1 pressure|", W.map(given));
const vw = K.own(orc, "Veil Wall", "action"), set = n => new Set(["spell", "power", ...RQ.itemIdMarks(vw), "__name:veil-wall", ...(n ? [`__stretch:${n}`] : [])]), g = n => E.savesAgainst(orc, set(n));
check("with its stretch, 1 Bane (Pressure), for later Saves too; without it, none", g(1).length === 1 && g(1)[0].banes === 1 && g(1)[0].bb === "pressure" && !g(1)[0].once && !g(0).length && !g(2).length, [g(1), g(0), g(2)]);

console.log("--- 5. What the check says");
const iss = (w, x = {}) => FR.itemIssues({ overcast: { stretches: [{ surge: 1, text: "x" }] }, rules: [{ id: "r1", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: w, ...x }] }, { host: "action", self: "eclipse" }).join("; ");
check("right as written", !iss(["action:name:eclipse", "action:stretch:1"]), iss(["action:name:eclipse", "action:stretch:1"]));
check("a stretch the card doesn't have; no card named; something a cancel can't take back", /no Overcast stretch 2/.test(iss(["action:name:eclipse", "action:stretch:2"])) && /says which/.test(iss(["action:stretch:1"])) && /doesn't take back "engagedBane"/.test(iss(["action:name:eclipse", "action:stretch:1"], { ignores: { engagedBane: true } })), [iss(["action:name:eclipse", "action:stretch:2"]), iss(["action:stretch:1"]), iss(["action:name:eclipse", "action:stretch:1"], { ignores: { engagedBane: true } })]);
check("no Overcast at all; a rule of the target; a [Save] Action's Cover", !!FR.itemIssues({ rules: [R("r1", { boons: 1 }, ["action:name:eclipse", X])] }, { host: "action", self: "eclipse" }).length && /who uses the card/.test(FR.itemIssues({ rules: [{ ...R("r1", { boons: 1 }, ["action:name:eclipse", X]), whoseRolls: "againstThem" }] }, { host: "effect" }).join()) && /isn't read with its stretches/.test(FR.itemIssues({ traits: ["save"], overcast: { stretches: [{ surge: 1, text: "x" }] }, rules: [{ id: "r1", ruleType: "rolls", whoseRolls: "theirs", ignores: { lowCover: true }, when: ["action:name:eclipse", X] }] }, { host: "action", self: "eclipse" }).join()));
check("a damage part can't ask it", /can't be read|split this rule/.test(iss(["action:name:eclipse", "action:stretch:1"], { boonsAndBanes: undefined, extraDamage: [{ dice: "1d4", pool: "B", tiers: [1] }] })), iss(["action:name:eclipse", "action:stretch:1"], { boonsAndBanes: undefined, extraDamage: [{ dice: "1d4", pool: "B", tiers: [1] }] }));
check("nothing broke on the way", !T.errors.length, T.errors);
done();
