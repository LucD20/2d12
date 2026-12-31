// foundry/tested-by-code.md, n1044-heighten (v0.1.39): Heighten chosen in the roll window (book, Chapter 10, Overcast): its Surge, the casting's Circle for
// every rule that reads it (Veiled Cast's X, a Counter), the Heighten a Counter needs chosen as it opens, and Veiled Cast's Bane on the casting's Saves alone.
import { bench, check, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const MG = await K.mod("magic"), CO = await K.mod("counter"), MO = await K.mod("moment"), E = await K.mod("effects");
const tir = K.actor("Tirza (level 1)"), orc = K.actor("Orc Warrior");
await T.fight([tir, 5, 5], [orc, 8, 5]);
const mine = async who => { while (game.combat.combatant?.actor !== who) await T.end(); };
const teach = (who, name) => who.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(a => a.name === name))]);
for (const n of ["Veiled Cast", "Eclipse", "Grave Toll"]) await teach(tir, n);
await K.learn(orc, "Grave Toll");
const fresh = async who => {
  await mine(who); for (const e of [...tir.effects]) if (/^Veiled Cast/.test(e.name)) await e.delete();
  await tir.update({ "system.surge": 6, "system.escalation": 4 }); for (const a of [tir, orc]) await a.unsetFlag(F, "usage");
  for (const c of game.combat.combatants) { await c.setFlag(F, "ap", 6); await c.unsetFlag(F, "usedHere"); }
};
const toll = K.own(tir, "Grave Toll", "action"), OV = '[data-act="overcast"]', ov = w => [...w.element.querySelectorAll(OV)].map(b => [b.dataset.id, K.text(b.outerHTML)]);
const lastWin = () => T.windows().filter(w => w.inp).at(-1);

console.log("--- 1. The stretch by itself");
const elig = (have, ranks = "Fire 1 • Evocation 1", o = {}) => MG.spellEligibility({ paths: { fire: have[0] }, schools: { evocation: have[1] } }, ranks, o);
const rows = (have, picked = [], o = {}) => MG.overcastState({ school: [], path: [] }, elig(have), { pickedSchool: picked, surgeHave: 9, ...o });
check("no Affinity to spare: no line", rows([1, 1]).rows.length === 0);
check("a line for each number with Affinity to spare", rows([2, 2]).rows.map(r => r.id).join() === "heighten.fire,heighten.evocation" && rows([3, 1]).rows.length === 1, rows([2, 2]).rows);
const one = rows([5, 1], ["heighten.fire"]);
check("bought: 1 Surge, and again while the Affinity allows", one.extraSurge === 1 && one.rows.map(r => `${r.id}${r.on ? "+" : ""}`).join() === "heighten.fire+,heighten.fire:2", one.rows);
check("not again when the number is at the Affinity", rows([3, 1], ["heighten.fire"]).rows.length === 1);
check("the Surge held is its limit (v0.1.67: no other)", rows([5, 1], ["heighten.fire"], { surgeHave: 1 }).rows.length === 1 && rows([3, 1], [], { surgeHave: 0 }).rows[0].disabled);
const up = (have, picked) => MG.heightenedRanks("Fire 1 • Evocation 1", { paths: { fire: have }, schools: { evocation: 1 } }, picked);
check("up to 2 higher each, never above the Affinity", MG.circleOf(up(2, ["heighten.fire"])) === 2 && MG.circleOf(up(5, ["heighten.fire"])) === 3 && MG.circleOf(up(5, ["heighten.fire", "heighten.fire:2"])) === 5, up(5, ["heighten.fire"]));
check("it takes the same spare Affinity as a Path's own stretch", MG.overcastState({ school: [], path: [{ id: "path:0", surge: 1, text: "x" }] }, elig([2, 1]), { pickedSchool: ["heighten.fire"], surgeHave: 9 }).rows.find(r => r.id === "path:0").disabled);

console.log("--- 2. In the window: Veiled Cast's X covers the Circle after Heighten");
await tir.update({ "system.magic.paths.death": 3, "system.magic.schools.evocation": 1 }); await toll.update({ "system.ranks": "Death 1 • Evocation 1" });
const X = n => async w => { const b = [...w.element.querySelectorAll("button, [data-k]")].find(e => new RegExp(`^${n} Surge`).test(K.text(e.outerHTML))); await T.press(b); };
const cast = async (x, high) => {
  await fresh(tir); await T.use(tir, "Veiled Cast", w => T.roll(w), {}, X(x)); T.aim(tir, orc);
  const s0 = tir.system.surge; let seen = [], said = "", opened = 0;
  const r = await T.use(tir, "Grave Toll", async w => {
    opened++; await T.unfold(w); const b = w.element.querySelector(`${OV}[data-id="heighten.death"]`); seen = ov(w);
    if (high && opened === 1) { await T.press(b); return; }
    said = K.text(w.element.innerHTML); await T.roll(w);
  });
  const card = r.msgs.find(m => m.getFlag(F, "saveCard"));
  return { raw: JSON.stringify(card?.flags ?? {}), opened, seen, said, paid: s0 - tir.system.surge, cfg: card?.getFlag(F, "saveCard")?.cfg, cc: r.msgs.map(m => m.getFlag(F, "cc")).find(Boolean), msgs: r.msgs };
};
let c = await cast(1, false); check("Circle 1, X 1: [Subtle]", /"subtle"/.test(c.raw)); check("Circle 1, X 1: the Bane", c.cfg?.userGives?.length === 1 && c.paid === 0, [c.paid, c.cfg?.userGives, c.seen]);
c = await cast(1, true);
check("Heightened to Circle 3, X 1: no Bane, 1 Surge more", !c.cfg?.userGives?.length && c.paid === 1 && c.opened === 2, [c.opened, c.paid, c.cfg?.userGives, c.said.slice(0, 600)]);
check("and it isn't [Subtle]", !/"subtle"/.test(c.raw)); check("the card says it", /Heighten \(Death 3\)/.test(JSON.stringify(c.cc?.overcast ?? "")), c.cc?.overcast);
c = await cast(3, true); check("X 3: [Subtle]", /"subtle"/.test(c.raw)); check("X 3: the Bane", c.cfg?.userGives?.length === 1 && c.paid === 1, [c.paid, c.cfg?.userGives]);
check("the spell on the sheet keeps its numbers", toll.system.ranks === "Death 1 • Evocation 1");

console.log("--- 3. The Bane is the casting's alone");
check("the Save card's Bane is marked as for one use", c.cfg?.userGives?.[0]?.once === true, c.cfg?.userGives);
await fresh(tir); const st = await tir.createEmbeddedDocuments("ActiveEffect", [{ name: "A standing rule", flags: { [F]: { rules: [{ id: "a", ruleType: "rolls", whoseRolls: "savesAgainstThem", boonsAndBanes: { banes: 1 } }] } } }]);
const g = E.savesAgainst(tir, new Set(["spell", "__circle:1"])); check("a rule that isn't for one use isn't", g.length === 1 && !g[0].once, g); await st[0].delete();
const mv = await tir.createEmbeddedDocuments("ActiveEffect", [{ name: "Until they move", flags: { [F]: { ends: { theyUseAction: { when: ["action:trait:move"] } }, rules: [{ id: "a", ruleType: "rolls", whoseRolls: "savesAgainstThem", boonsAndBanes: { banes: 1 } }] } } }]);
const g2 = E.savesAgainst(tir, new Set(["spell", "__circle:1"])); check("nor one that ends on another kind of Action", g2.length === 1 && !g2[0].once, g2); await mv[0].delete();

console.log("--- 4. A Counter opens with the Heighten it needs, and the caster's own counts");
const hex = K.own(orc, "Grave Toll", "action"), ec = K.own(tir, "Eclipse", "action"), r0 = ec.system.ranks, p0 = MG.parseSpellRanksFull(r0).paths[0].key;
await tir.update({ [`system.magic.paths.${p0}`]: 3 });
const live = () => K.messages.map(m => m.getFlag?.(F, "rx")).filter(x => x && !x.done && x.hold);
const counter = async circle => {
  await fresh(orc); await hex.update({ "system.ranks": `Death ${circle} • Evocation 1` }); T.aim(orc, tir);
  const old = new Set(live().map(x => x.id)); let win = null, over = false; const s0 = tir.system.surge;
  const run = T.use(orc, "Grave Toll", async w => { if (w.inp?.name === "Eclipse") { await T.unfold(w); win = { on: [...(w.st.overcast?.school ?? [])], text: K.text(w.element.innerHTML) }; } await T.roll(w, 1); }).finally(() => { over = true; });
  const rx = await T.until(() => over ? { over } : live().find(x => !old.has(x.id)), 3000);
  if (rx && !rx.over) { const msg = K.messages.find(m => m.getFlag?.(F, "rx")?.id === rx.id); for (const r of rx.rows) if (r.state === "wait") await MO.rxClick(msg, { dataset: { twod12: r.itemName === "Eclipse" ? "rxUse" : "rxPass", row: String(rx.rows.indexOf(r)) } }); }
  await run; return { win, paid: s0 - tir.system.surge, offered: !!rx && !rx.over };
};
const own = Math.max(1, MG.circleOf(r0));
let e = await counter(own); const base = e.paid; check("nothing to Heighten at its own Circle", e.win?.on.length === 0, [r0, e]);
const top = CO.counterReach(tir, ec).top; check("their Affinity lets it reach higher", top > own, [own, top]);
{ const had = [tir.system.surge, tir.system.escalation], reach = async (surge, escalation) => { await tir.update({ "system.surge": surge, "system.escalation": escalation }); return CO.counterReach(tir, ec).top; };   // v0.1.67: the Surge held is the limit, not the Escalation
  const none = await reach(0, 6), low = await reach(had[0], 1); check("a Counter reaches as far as the Surge held: none with 0, the same at Escalation 1", none === own && low === top, [own, none, low, top]); await reach(...had); }
e = await counter(top); check("a higher Circle: Heighten is already chosen and paid", e.win?.on.length >= 1 && e.paid === base + e.win.on.length && !/Heighten Eclipse to Counter/.test(e.win.text), [base, e]);
check("nothing broke on the way", !T.errors.length, T.errors);
done();
