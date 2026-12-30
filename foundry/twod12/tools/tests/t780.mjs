// Run with: node tools/tests/run.mjs t780
// The audit of 2026-12-27, the damage (F1-002, F1-003, R3-003, X1-004): a Critical counts for the creature that got it, not for the others on the
// same Tier (book, Chapter 1, Several Targets); a Minion at 1 tick becomes Bloodied or Strained, and what waits for that moment hears of it; damage
// halved or split removes fewer ticks (book, Bestiary, Ticks); a split comes before each creature's own Resistance, for a Save's damage too.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim } from "./checklist/_kit-chain.mjs";
import { fight, pause } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K } = H, A = await K.mod("actions"), D = await K.mod("damage"), R = await K.mod("roundrules"), S = await K.mod("share"); await winKit();
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const actorOf = u => { const d = globalThis.fromUuidSync(u); return d?.actor ?? d; };

console.log("--- one Action, three creatures on Tier 3: two with a Critical");
{
  const me = K.actor("Kaela (level 1)"), orcs = [1, 2, 3].map(() => K.actor("Orc Warrior"));
  K.stage([me, 0, 0], [orcs[0], 1, 0], [orcs[1], 0, 1], [orcs[2], 1, 1]);
  const t = [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice: "4", useAt: false, subtype: "Fi" }];
  const fan = H.own(me, "action", "HB Fan", { targets: "Up to 3 creatures", vs: "armor", distance: "6", frequency: "atwill", traits: ["power", "ranged", "spell"], versions: [{ ap: 1, t1: [], t2: t, t3: t, critical: "[V] 1d8! Fi; @Condition[prone]{Prone}." }] });
  await fight(K, [me, ...orcs]); aim(me, ...orcs);
  const { msgs } = await K.useWin(me, fan, w => { w.st.forceTier = 4; K.press(w, K.rollButtons(w)[0]); }); await pause(20);
  const msg = game.messages.get(msgs.find(m => m.flags.twod12?.cc).id), f = msg.flags.twod12.action;
  f.results = f.results.map(r => ({ ...r, tier: 3, crit: actorOf(r.uuid) !== orcs[1] }));
  const inp = await A.damageInput(msg), P = globalThis.Roll.prototype, ev = P.evaluate, rolled = [];
  P.evaluate = function (...a) { rolled.push(this.formula ?? this._formula ?? ""); return ev.apply(this, a); };
  try { await A.rollDamage(msg, { win: { crit: { apply: true }, extras: [], off: [], hand: [] } }); } finally { P.evaluate = ev; }
  const cc = game.messages.get(msg.id).flags.twod12.ccDmg, of = a => { const r = cc.rows.find(x => actorOf(x.uuid) === a), g = cc.groups[r.g]; return { f: g.comps.filter(c => !c.hidden && c.kind !== "A").map(c => c.formula).join(" + "), prone: /prone/.test(JSON.stringify(g.conds ?? [])), crit: !!g.crit }; };
  const got = orcs.map(of);
  check("the first and the third take the Critical row, dice and Prone", [0, 2].every(i => got[i].f === "4 + 1d8!" && got[i].prone && got[i].crit), got);
  check("the second takes the Tier alone", got[1].f === "4" && !got[1].prone && !got[1].crit, got);
  check("its dice are rolled once", rolled.filter(x => x.startsWith("1d8")).length === 1, rolled);
  check("the damage window marks each one's own Critical", inp.targets?.length === 3 && inp.targets.map(t => !!t.crit).join() === "true,false,true", inp.targets?.map(t => t.crit));
}

console.log("--- a Minion at 1 tick");
const mk = () => { const m = K.actor("Goblin Sneak"); m.system.rank = "minion"; m._source && (m._source.system.rank = "minion"); m.prepare(); return m; };
const B = (l, n = 0) => ({ B: { l, n }, M: { l: 0, n: 0 } }), hit = async (m, a, o = {}) => { const landed = [], left = m.system.ticksLeft; await D.applyToActor(m, a, { announce: false, landed, ...o }); m.prepare?.(); return { lost: left - m.system.ticksLeft, now: landed[0]?.extra.state, was: landed[0]?.extra.before }; };
{
  const m = mk(); check("the test's Minion has 3 ticks", m.system.isMinion && m.system.ticksLeft === 3, { t: m.system.ticksLeft });
  const one = await hit(m, B(9), { tick: { tier: 2, action: "a1" } });
  check("a Tier 2 on 3 ticks: it was not Bloodied, now it is", one.lost === 2 && one.was?.bloodied === false && one.now?.bloodied === true && one.now.strained === false, one);
  const s = mk(), r = await hit(s, { B: { l: 0, n: 0 }, M: { l: 9, n: 0 } }, { tick: { tier: 2, action: "a2" } });
  check("by Resolve damage: Strained", r.now?.strained === true && r.now.bloodied === false && r.was.strained === false, r);
  const t1 = await hit(mk(), B(9), { tick: { tier: 1, action: "a3" } });
  check("a Tier 1 leaves 2 ticks: neither", t1.now?.bloodied === false && t1.now.strained === false, t1);
}

console.log("--- damage halved or split");
check("half of 3, 2, 1 ticks", [3, 2, 1].map(t => R.ticksRemoved({ dealt: 5, tier: t, cuts: ["half"] })).join() === "2,1,1");
check("the rest of 3, 2, 1", [3, 2, 1].map(t => R.ticksRemoved({ dealt: 5, tier: t, cuts: ["rest"] })).join() === "1,1,0");
check("a Save's Tier 1 halved: 2", R.ticksRemoved({ dealt: 5, tier: 1, save: true, cuts: ["half"] }) === 2);
check("halved on the card: a Tier 3 removes 2", (await hit(mk(), B(5), { tick: { tier: 3, action: "h1" }, factor: 0.5 })).lost === 2);
{
  const ally = mk(), user = mk(), comps = [{ pool: "B", sub: "Fi", total: 9, formula: "9" }], a = { ...B(9) }, was = [ally, user].map(x => x.system.ticksLeft);
  const cut = await S.applySplit(ally, a, { actorUuid: user.uuid, by: "HB Shield" }, { comps, tick: { tier: 3, action: "s1" } });
  user.prepare?.();
  const rest = await hit(ally, a, { tick: { tier: 3, action: "s1" }, tickCuts: ["rest"] });
  check("a Tier 3 split between two Minions: 2 ticks and 1", cut?.theirs === 4 && was[1] - user.system.ticksLeft === 2 && rest.lost === 1, { cut, user: was[1] - user.system.ticksLeft, rest });
}

console.log("--- a Save's damage split: the ally's Resistance after the split");
{
  const M = await K.mod("moment"), ally = K.actor("Orc Warrior"), user = K.actor("Orc Warrior");
  await H.put(ally, H.effect("HB Fireproof", [H.rule("stats", { stat: "resistance", subtype: "Fi", amount: 3 })], {}));
  const CD = await K.mod("ccdamage"), resist = CD.dmgModsOf(ally, {}).resist;
  const src = (await import("node:fs")).readFileSync(new URL("../../module/damage.mjs", import.meta.url), "utf8");
  check("dealDamageEx gives the damage's parts to applyToActor, as a card does", /applyToActor\(actor, a, \{ announce: false, comps: list/.test(src));
  const a = B(6), cut = await S.applySplit(ally, a, { actorUuid: user.uuid, by: "HB Shield" }, { comps: [{ pool: "B", sub: "Fi", total: 9, formula: "9" }] });
  check("Resistance 3 to Fire", resist.Fi === 3, resist);
  check("9 Fire on Resistance 3: 5 to the one who shares, 4 - 3 = 1 to the ally", cut.mine === 5 && cut.theirs === 1, cut);
  // v0.1.22 (the audit, X1-004): the sharer's own Resistance counts too, unless the card says it doesn't (shareHalfUnresisted)
  await H.put(user, H.effect("HB Fireproof", [H.rule("stats", { stat: "resistance", subtype: "Fi", amount: 2 })], {}));
  const mine = async unresisted => (await S.applySplit(ally, B(6), { actorUuid: user.uuid, by: "HB Shield", unresisted }, { comps: [{ pool: "B", sub: "Fi", total: 9, formula: "9" }] })).mine, got = [await mine(false), await mine(true)];
  check("the sharer's Resistance 2: 5 - 2 = 3 of it, or all 5 on a card that says so", got.join() === "3,5", got);
  const held = n => (K.rawItem(n, "actions") ?? K.actor("Ash Templar").items.find(i => i.name === n))?.system?.heldDamage;   // Shield the Faithful is on its NPC alone
  check("Shield the Faithful: with it; Bear the Blow: without", held("Shield the Faithful") === "shareHalf" && held("Bear the Blow") === "shareHalfUnresisted", [held("Shield the Faithful"), held("Bear the Blow")]);
}
done();
