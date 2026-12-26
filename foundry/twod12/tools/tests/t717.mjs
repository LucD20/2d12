// Run with: node tools/tests/run.mjs t717
// v0.1.FX (the Effects review, C13, C14, H5, R18): the damage a rule adds to a roll. Its own rules and "rolls against them" read the same things: the
// targets, the Tier, the AP, the Critical, the names in the dice, [D], once a round, the next one only. Homebrew Actions used in the roll window, and
// their damage rolled. Before: "against its origin" and "of 2 AP or more" never held, "(@value)d4" went to the roller as written, and every Roll got
// what "the next Roll against them" adds.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim } from "./checklist/_kit-chain.mjs";
import { fight, pause } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R } = H, A = await K.mod("actions"); await winKit();
(await K.mod("mapfacts")).registerMapFacts();
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const until = { ends: R.normEnds({ duration: { until: "endOfEncounter" } }) };
const base = { targets: "One creature", vs: "armor", distance: "6", frequency: "atwill" }, dmg = (dice, subtype) => [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice, useAt: false, subtype }], V = (ap, ...d) => [{ ap, t1: [], t2: d, t3: d }];
/** The user with an Effect the orc gave it (its rules), the orc and another orc; `them`: the rules are the orc's (an Effect the user gave it). */
const scene = async (rules, { them = false, value, passive = false, wrong = false } = {}) => {   // wrong: the check says what is wrong with it (C3)
  const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), two = K.actor("Orc Warrior");
  K.stage([me, 0, 0], [orc, 1, 0], [two, 0, 1]);
  for (const r of rules) { const bad = R.ruleIssues(r, { host: "effect" }); if (!!bad.length !== wrong) check(`the check ${wrong ? "refuses" : "accepts"} ${JSON.stringify(r)}`, false, bad); }
  if (passive) H.own(me, "feature", "HB Rule", { rules });
  else await H.put(them ? orc : me, H.effect("HB Rule", rules, { ...until, ...(value ? { hasValue: true } : {}) }), them ? me : orc, value ? { value } : null);
  const ember = H.own(me, "action", "HB Ember", { ...base, traits: ["power", "ranged", "spell", "strike"], versions: V(2, ...dmg("4", "Fi")) });
  const hex = H.own(me, "action", "HB Hex", { ...base, traits: ["power", "ranged", "spell"], versions: V(1, ...dmg("4", "Fi")) });
  for (const w of me.itemTypes.weapon) w.system.wielded = false;
  const dirk = H.own(me, "weapon", "HB Dirk", { ...structuredClone(K.item("Dirk", "weapons").system), wielded: true });
  const cut = H.own(me, "action", "HB Cut", { ...base, traits: ["melee", "strike", "weapon"], distance: "Weapon", versions: V(1, ...dmg("4", "Pi")) });
  const c = await fight(K, [me, orc, two]);
  return { me, orc, two, c, ember, hex, cut, dirk };
};
const roll = async (me, item, at, tier, o = {}) => { await game.combat.combatants.contents[0].setFlag("twod12", "ap", 9); aim(me, ...[at].flat()); let win = null; const r = await K.useWin(me, item, w => { win = w.inp; w.st.forceTier = o.crit ? 4 : tier; o.at?.(w); K.press(w, K.rollButtons(w)[0]); }); await pause(20); const m = r.msgs.find(x => x.flags.twod12?.cc); return Object.assign(m, { win }); };
const extra = m => (m.flags.twod12.action.bonuses ?? []).filter(b => b.effect.startsWith("HB Rule")).map(b => b.dmg).join() || "-";
const xd = (o = {}, when = []) => H.rule("rolls", { whoseRolls: "theirs", extraDamage: [{ dice: "1d6", pool: "B", tiers: [1, 2, 3] }], ...(when.length ? { when } : {}), ...o }), dice = d => ({ extraDamage: [{ dice: d, pool: "B", tiers: [1, 2, 3] }] }), them = { whoseRolls: "againstThem" };

console.log("--- what its rule knows of the roll (C13)");
for (const [label, when, yes, no] of [
  ["against its origin", ["action:targets:origin"], ["ember", "orc", 2], ["ember", "two", 2]],
  ["at least Tier 2", [{ atLeast: ["action:tier", 2] }], ["ember", "orc", 2], ["ember", "orc", 1]],
  ["of 2 AP or more", [{ atLeast: ["action:ap", 2] }], ["ember", "orc", 2], ["hex", "orc", 2]],
  ["of 1 AP", [{ atMost: ["action:ap", 1] }], ["hex", "orc", 2], ["ember", "orc", 2]],
  ["on a Critical", ["roll:critical"], ["ember", "orc", 3, { crit: true }], ["ember", "orc", 3]],
]) {
  const out = [];
  for (const [name, at, tier, o] of [yes, no]) { const s = await scene([xd({}, when)]); out.push(extra(await roll(s.me, s[name], s[at], tier, o))); }
  check(`${label}: an extra 1d6; else none`, out.join(" ") === "1d6 -", out);
}
{
  const s = await scene([xd({ extraDamage: undefined, empowered: { amount: 1 } }, ["action:targets:origin"])].map(r => { delete r.extraDamage; return r; }));
  const on = (await roll(s.me, s.ember, s.orc, 2)).flags.twod12.action.empowered, off = (await roll(s.me, s.hex, s.two, 2)).flags.twod12.action.empowered;
  check("Empowered against its origin", !!on && !off, [on, off]);
  const g = await scene([H.rule("rolls", { whoseRolls: "theirs", ignoresGuard: 3, when: [{ atLeast: ["action:ap", 2] }, "action:targets:origin"] })]);
  const ig = async (it, at) => { const m = await roll(g.me, g[it], g[at], 2); await A.rollDamage(m); return game.messages.get(m.id).flags.twod12.ccDmg.rows[0].ig ?? 0; };
  check("it ignores 3 Guard: against its origin, with 2 AP; else 0", [await ig("ember", "orc"), await ig("hex", "orc"), await ig("ember", "two")].join() === "3,0,0");
}

console.log("--- less damage (C13, R18)");
const less = (when, o = {}) => H.rule("rolls", { whoseRolls: "theirs", lessDamage: { dice: "3" }, ...(when.length ? { when } : {}), ...o });
const lowered = async m => { await A.rollDamage(m); return game.messages.get(m.id).flags.twod12.ccDmg.groups[0].riders.some(x => /HB Rule.*less damage/.test(x)); };
for (const [label, when, prep, o] of [["against a Bloodied target", ["target:bloodied"], s => K.hurt(s.orc, "bloodied"), {}], ["on a Critical", ["roll:critical"], (s, o) => { o.crit = true; }, {}], ["with 2 AP or more", [{ atLeast: ["action:ap", 2] }], (s, o) => { o.item = "ember"; }, { item: "hex" }]]) {
  const a = await scene([less(when)]), no = await lowered(await roll(a.me, a[o.item ?? "ember"], a.orc, 3, o)), b = await scene([less(when)]), o2 = { ...o }; await prep(b, o2);
  check(`${label}: 3 less; else not`, (await lowered(await roll(b.me, b[o2.item ?? "ember"], b.orc, 3, o2))) && !no, no);
}
{
  const s = await scene([less([], { oncePer: "round" })]), one = await roll(s.me, s.ember, s.orc, 2), a = await lowered(one), two = await roll(s.me, s.hex, s.orc, 2), b = await lowered(two);
  const fl = game.messages.get(one.id).flags.twod12; fl.action.lessOnce = fl["action.lessOnce"];   // the kit's message keeps a dotted flag as written; Foundry puts it in its place
  await A.rollDamage(game.messages.get(one.id), { again: true }); const again = game.messages.get(one.id).flags.twod12.ccDmg.groups[0].riders.some(x => /less damage/.test(x));
  await A.rollDamage(game.messages.get(one.id), { fresh: true });
  check("and so does a Retarget, which rolls it as new", game.messages.get(one.id).flags.twod12.ccDmg.groups[0].riders.some(x => /less damage/.test(x)));
  s.c.round = 2; const d = await lowered(await roll(s.me, s.ember, s.orc, 2));
  check("once a round: the first damage, not the second; the next round again", a && !b && d, [a, b, d]);
  check("the first damage rolled again keeps it", again);
}

console.log("--- the names in its dice (H5)");
for (const [d, want] of [["(@value)d4", "3d4"], ["1d4 + @self.pow", null], ["1d4 + [Mod]", null], ["1d6 + max(1, @value)", "1d6 + 3"], ["2", "2"], ["1d4 + @self.powr", "0"]]) {
  const s = await scene([xd(dice(d))], { value: 3, wrong: d.includes("powr") }), m = await roll(s.me, s.hex, s.orc, 2), n = d.includes("Mod") ? m.flags.twod12.action.attrVal : s.me.system.powerMod;
  check(`${d}: ${want ?? "1d4 + its number"}`, extra(m) === (want ?? `1d4 + ${n}`), extra(m));
}

console.log("--- Rolls against them (C14)");
const against = async (rule, uses, o = {}) => { const s = await scene([rule], { them: true, value: 3 }), out = []; for (const [it, tier, x] of uses) out.push(extra(await roll(s.me, s[it], s.orc, tier, x))); return { out: out.join(" "), s }; };
{
  const r = await against(xd({ ...them, oncePer: "round" }), [["ember", 2], ["hex", 2]]);
  check("once a round: two Actions, one extra 1d6", r.out === "1d6 -", r.out);
  r.s.c.round = 2; check("the next round: again", extra(await roll(r.s.me, r.s.ember, r.s.orc, 2)) === "1d6");
  const own = r.s.me.getFlag("twod12", "fxOnce") ?? {}; check("it is used up on the target, not on who rolls", !Object.keys(own).length && Object.keys(r.s.orc.getFlag("twod12", "fxOnce") ?? {}).length === 1, own);
}
{
  const r = await against(xd({ ...them, nextRollOnly: true }), [["ember", 2], ["hex", 2]]);
  check("the next Roll against them: one, and the Effect is over", r.out === "1d6 -" && !r.s.orc.effects.some(e => e.name.startsWith("HB Rule")), r.out);
  const off = await scene([xd({ ...them, nextRollOnly: true })], { them: true }), key = "HB Rule|1d6||";
  const m = await roll(off.me, off.ember, off.orc, 2, { at: w => { for (const ch of w.inp.chips ?? []) if (ch.bonusKey === key) w.st.on ? w.st.on[ch.id] = false : null; } });
  check("the window shows it", (m.win.chips ?? []).some(ch => ch.bonusKey === key && ch.start === "on"), (m.win.chips ?? []).filter(ch => ch.kind === "pass"));
}
{
  const s = await scene([xd({ ...them, nextRollOnly: true })], { them: true }); Object.defineProperty(s.orc, "isOwner", { value: false }); const sent = []; game.socket.emit = (ch, d) => sent.push(d); await roll(s.me, s.ember, s.orc, 2);
  check("rolled by a player who doesn't own them: the GM is asked to write it", sent.some(d => d.type === "markSpent" && d.actorUuid === s.orc.uuid && d.keys.length === 1), sent.map(d => d.type));
}
{
  const s = await scene([xd({ ...them, ...dice("1[D]") })], { them: true }), t = s.dirk.system.damage.t3;
  const w = extra(await roll(s.me, s.cut, s.orc, 3)), none = extra(await roll(s.me, s.hex, s.orc, 3));
  check("1[D]: the weapon's own die; with no weapon, nothing", w === `${t.count}${t.die}!` && none === "-", [w, none, t]);
  const c = await against(xd(them, ["roll:critical"]), [["ember", 3], ["hex", 3, { crit: true }]]); check("on a Critical", c.out === "- 1d6", c.out);
  const v = await against(xd({ ...them, ...dice("(@value)d4") }), [["hex", 2]]); check("(@value)d4: the value it has", v.out === "3d4", v.out);
  const p = await scene([xd({ ...them, extraDamage: [{ dice: "1d6", pool: "M", asAction: true, tiers: [1, 2, 3] }] })], { them: true }), b = (await roll(p.me, p.ember, p.orc, 2)).flags.twod12.action.bonuses[0];
  check("the Action's pool and subtype", b.pool === "B" && b.sub === "Fi", b);
}
done();
