// Run with: node tools/tests/run.mjs t715
// v0.1.3 (the Effects review, R17, H3, H10, R16): what a rule at a roll gives and knows. "It gains Rage 3" gave 1; "on a Critical", "with a Light
// weapon" passed the check and never held; "its Escalation rises" ran for a [Strike]'s Tier 1 against it only. Homebrew Actions used in the roll window.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim } from "./checklist/_kit-chain.mjs";
import { fight, pause, until as waitFor, endTurn } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R } = H, A = await K.mod("actions"); await winKit();
(await K.mod("mapfacts")).registerMapFacts();
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const until = { ends: R.normEnds({ duration: { until: "endOfEncounter" } }) };
const rage = H.effect("HB Rage", [], { hasValue: true, ...until }), mark = H.effect("HB Mark", [], until), ref = x => ({ uuid: x.uuid, name: x.name });
const of = (a, x) => a.effects.filter(e => e.flags.twod12.effectUuid === x.uuid), val = (a, x) => of(a, x).map(e => e.flags.twod12.value ?? "none").join() || "-";
const base = { targets: "One creature", vs: "armor", distance: "6" }, dmg = (dice, subtype) => [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice, useAt: false, subtype }], V = (ap, ...d) => [{ ap, t1: [], t2: d, t3: d }];
/** The user, two orcs, its Ember (a [Fire, Spell] Strike), its Cut (a Light weapon's Strike), and one rule of its own (or an orc's). */
const scene = async (rules, o = {}) => {
  const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), two = K.actor("Orc Warrior");
  K.stage([me, 0, 0], [orc, 1, 0], [two, 0, 1]);
  for (const r of rules) { const bad = R.ruleIssues(r, { host: "feature" }); if (bad.length) check(`the check accepts ${JSON.stringify(r)}`, false, bad); }
  H.own(o.on === "orc" ? orc : me, "feature", "HB Rule", { rules });
  const ember = H.own(me, "action", "HB Ember", { ...base, traits: ["power", "ranged", "spell", "strike"], ranks: "Fire 1 • Evocation 1", frequency: "atwill", versions: V(2, ...dmg("4", "Fi")), ...(o.area ? { targets: "Each creature" } : {}) });
  const hex = H.own(me, "action", "HB Hex", { ...base, traits: ["power", "ranged", "spell"], ranks: "Fire 1 • Evocation 1", frequency: "atwill", versions: V(1, ...dmg("4", "Fi")) });
  for (const w of me.itemTypes.weapon) w.system.wielded = false;
  H.own(me, "weapon", "HB Dirk", { ...structuredClone(K.item("Dirk", "weapons").system), wielded: true });
  const cut = H.own(me, "action", "HB Cut", { ...base, traits: ["melee", "strike", "weapon"], distance: "Weapon", frequency: "atwill", versions: V(1, ...dmg("4", "Pi")) });
  const c = await fight(K, [me, orc, two]); await c.combatants.contents[0].setFlag("twod12", "ap", 9);
  return { me, orc, two, c, ember, hex, cut };
};
const roll = async (me, item, at, tier, o = {}) => { await game.combat.combatants.contents[0].setFlag("twod12", "ap", 9); aim(me, ...[at].flat()); const r = await K.useWin(me, item, w => { w.st.forceTier = o.crit ? 4 : tier; K.press(w, K.rollButtons(w)[0]); }); await pause(20); return r.msgs.find(m => m.flags.twod12?.cc) ?? null; };
const give = (o, when = [], type = "atMoment") => H.rule(type, { moment: "actionRoll", does: "givesEffect", effect: ref(rage), when: ["user:is:self", ...when], ...o });
const three = { effectValue: { how: "raiseTo", amount: 3 } }, up = { effectValue: { how: "raiseBy", amount: 1, max: 3 } };

console.log("--- its value");
{
  const { me, orc, ember, two } = await scene([give(three)]), msg = await roll(me, ember, orc, 2);
  check("a value of 3 arrives as 3, with its cause and its Path", val(me, rage) === "3" && of(me, rage)[0].flags.twod12.cause?.tier === 2 && of(me, rage)[0].flags.twod12.cause.traits.includes("__path:fire"), [val(me, rage), of(me, rage)[0]?.flags.twod12.cause]);
  check("the card says it", msg.flags.twod12.cc.tline.applied?.["Orc Warrior"] === "HB Rage 3", msg.flags.twod12.cc.tline.applied);
  const t = await scene([give({ ...three, givesTo: "target" })]); await roll(t.me, t.ember, t.orc, 2);
  check("to the target: 3 too", val(t.orc, rage) === "3" && val(t.me, rage) === "-", [val(t.orc, rage), val(t.me, rage)]);
  const p = await scene([give({})]); await roll(p.me, p.ember, p.orc, 2);
  check("no value said: 1, as before", val(p.me, rage) === "1", val(p.me, rage));
}
{
  const { me, orc, two, ember, c } = await scene([give(up, [{ atLeast: ["action:tier", 2] }])]), got = [], cards = [];
  for (let i = 0; i < 4; i++) { if (i === 3) c.round += 1; cards.push(await roll(me, ember, orc, 2)); got.push(val(me, rage)); }
  check("raised by 1, at most 3, four rolls: 1, 2, 3, 3", got.join(" ") === "1 2 3 3", got);
  const last = cards[2], me0 = of(me, rage)[0];
  check("the third only raised the one it had", me0.flags.twod12.fromRoll === cards[0].id && me0.flags.twod12.raisedAtRoll?.msg === last.id, me0.flags.twod12);
  const AU = await K.mod("automation"), row = { actor: two, uuid: two.uuid, name: "the other orc", side: "enemy" };
  await AU.applyRollMoments(me, ember, [{ ...row, tier: 1 }], { traits: ["strike"], msg: last, again: true });
  check("its card retargeted, a Tier 1 there: back to 2", val(me, rage) === "2" && !of(me, rage)[0].flags.twod12.raisedAtRoll, val(me, rage));
  await AU.applyRollMoments(me, ember, [{ ...row, tier: 3 }], { traits: ["strike"], msg: last, again: true });
  check("... then a Tier 3: 3 again", val(me, rage) === "3", val(me, rage));
}

console.log("--- what it knows");
const holds = async (when, name, at = 2, o = {}) => { const s = await scene([give({ effect: ref(mark) }, when)]); if (o.blood) await K.hurt(s.orc, "bloodied"); await roll(s.me, s[name], s.orc, at, o); return of(s.me, mark).length > 0; };
for (const [label, when, yes, no] of [
  ["on a Critical", ["roll:critical"], ["ember", 3, { crit: true }], ["ember", 3]],
  ["not on a Critical", [{ not: "roll:critical" }], ["ember", 3], ["ember", 3, { crit: true }]],
  ["with a Light weapon", ["weapon:property:light"], ["cut"], ["ember"]],
  ["of 2 AP or more", [{ atLeast: ["action:ap", 2] }], ["ember"], ["cut"]],
  ["not of 2 AP or more", [{ not: { atLeast: ["action:ap", 2] } }], ["cut"], ["ember"]],
  ["with a Fire spell", ["action:path:fire"], ["ember"], ["cut"]],
  ["against a Bloodied creature", ["target:bloodied"], ["cut", 2, { blood: true }], ["cut"]],
  ["against an adjacent creature", [{ atMost: ["target:distance", 1] }], ["cut"], null]
]) check(`${label}: yes${no ? "; else no" : ""}`, await holds(when, ...yes) && (!no || !await holds(when, ...no)), [await holds(when, ...yes), no && await holds(when, ...no)]);
{
  const { me, orc, two, cut } = await scene([give({ effect: ref(mark), against: "target" }, ["weapon:property:light", { not: "roll:critical" }, { atMost: ["action:ap", 1] }])]), msg = await roll(me, cut, orc, 2);
  const before = of(me, mark).map(e => e.flags.twod12.fromRoll === msg.id).join(); aim(me, two); await A.retargetAction(game.messages.get(msg.id) ?? msg); await pause(20);
  const row = game.messages.get(msg.id).flags.twod12.cc.rows[0], now = of(me, mark);
  check("the card's own retarget button knows the same of the roll", before === "true" && now.length === (row.tier ? 1 : 0) && row.tier > 0, [before, now.length, row.tier]);
}

console.log("--- its Escalation, at a roll against it");
const esc = a => Number(a.system.escalation) || 0;
/** Thaugrim's own rule, an orc's roll against him: did his Escalation rise? */
const rise = async (when, item, tier, o = {}) => {
  const me = K.actor("Orc Warrior"), th = K.actor("Thaugrim (level 1)"), rule = H.rule("atMoment", { moment: "actionRoll", does: "raisesEscalation", oncePer: "encounter", when });
  const bad = R.ruleIssues(rule, { host: "feature" }); if (bad.length) check("the check accepts it", false, bad);
  K.stage([me, 0, 0], [th, 1, 0]); for (const i of th.itemTypes.feature) await i.update({ "system.rules": [] }); H.own(th, "feature", "HB Rule", { rules: [rule] });
  const act = H.own(me, "action", "HB Blow", { ...base, versions: V(1, ...dmg("4", "Bl")), frequency: "atwill", ranks: "", ...item }), c = await fight(K, [me, th]); await c.combatants.contents[0].setFlag("twod12", "ap", 9);
  const e0 = esc(th); if (o.guest) Object.defineProperty(th, "isOwner", { value: false, configurable: true });
  await roll(me, act, th, tier, o); const one = esc(th) - e0; if (o.guest) return one;
  await roll(me, act, th, tier, o); return [one, esc(th) - e0 - one].join();
};
const HIM = ["user:enemy", "target:is:self"], STRIKE = { traits: ["body", "melee", "strike"] }, SPELL = { traits: ["power", "ranged", "spell"], ranks: "Fire 1 • Evocation 1" }, T = n => ({ equals: ["action:tier", n] });
for (const [label, when, item, tier, want] of [
  ["a [Strike]'s Tier 1 (Swing and a Miss)", ["action:trait:strike", T(1), ...HIM], STRIKE, 1, "1,0"], ["... its Tier 2: no", ["action:trait:strike", T(1), ...HIM], STRIKE, 2, "0,0"],
  ["a [Strike]'s Tier 3", ["action:trait:strike", T(3), ...HIM], STRIKE, 3, "1,0"], ["a spell's Tier 1, no [Strike]", ["action:trait:spell", T(1), ...HIM], SPELL, 1, "1,0"],
  ["... of an ally: no", ["action:trait:spell", T(1), "user:ally", "target:is:self"], SPELL, 1, "0,0"]
]) { const got = await rise(when, item, tier); check(`${label}: ${want}`, got === want, got); }
{
  const sent = [], emit = game.socket.emit; game.socket.emit = (ch, d) => { sent.push(d); };
  const n = await rise(["action:trait:strike", T(1), ...HIM], STRIKE, 1, { guest: true }); game.socket.emit = emit;
  check("rolled by a player who doesn't own it: the GM is asked to write it", n === 0 && sent.filter(d => d.type === "answerRoll" && d.label && !d.keys.length).length === 1, [n, sent.map(d => d.type)]);
}
{
  // the GM's side of that message: only a roll's own (once an encounter). A typed one can't raise a creature's Escalation and Surge at will
  const D = await K.mod("damage"), th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior"); K.stage([th, 0, 0], [orc, 1, 0]); await fight(K, [th, orc]);
  let handler = null; const on = game.socket.on; game.socket.on = (ch, f) => { handler = f; }; D.registerSocket(); await waitFor(() => handler); game.socket.on = on; game.user.isActiveGM = true;
  const ask = async (...list) => { const was = esc(th); for (const d of list) { await handler({ actorUuid: th.uuid, userUuid: orc.uuid, ...d }); await pause(10); } return esc(th) - was; };
  const typed = await ask({ type: "raiseEscalation", why: "gm" }, { type: "answerRoll", keys: ["x"] }, { type: "answerRoll" }), rolled = await ask(...Array(3).fill({ type: "answerRoll", label: "typed" }));   // v0.1.70: one message for the raise and the damage
  check("the GM's client: a roll's own raises it once an encounter, anything else does nothing", typed === 0 && rolled === 1, [typed, rolled]);
}
done();
