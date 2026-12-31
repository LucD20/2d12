// Run with: node tools/tests/run.mjs t742
// v0.1.8 (the Effects review, pack 2; Lucas's answers 1, 4, 6, 7, 9, 10 and 21): what a rule can do at a moment, each in a fight, with rules written
// for the test: a health state's Effect, message and offer (the creature's own change too), "once a turn" at damage, damage at a Feature's turn end, a
// Feature that answers its own creature, a Trigger at a turn's start, and a rule after an Action that asks each of its targets.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { fight, endTurn, pause } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R } = H, AU = await K.mod("automation"), ST = await K.mod("states"), TR = await K.mod("triggers"), MM = await K.mod("moment"); await winKit();
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const flow = H.effect("HB Flow", [], { hasValue: true }), ref = { uuid: flow.uuid, name: flow.name }, up = { how: "raiseBy", amount: 1 };
const value = a => a.effects.find(e => e.flags.twod12?.effectUuid === flow.uuid)?.flags.twod12.value ?? 0;
const at = (moment, does, when, o = {}) => H.rule("atMoment", { moment, does, ...(when.length ? { when } : {}), ...(does === "givesEffect" ? { effect: ref } : {}), ...o });
const say = r => R.plainText(R.sentence(r));
const fresh = async (rules, names = ["Kaela (level 1)", "Orc Warrior", "Goblin Sneak"]) => {
  const list = names.map(n => K.actor(n)); K.stage(...list.map((a, i) => [a, i, 0]));
  for (const r of rules) { const bad = R.ruleIssues(r, { host: "feature" }); if (bad.length) check(`the check accepts ${JSON.stringify(r)}`, false, bad); }
  if (rules.length) H.own(list[0], "feature", "HB Rule", { rules });
  const c = await fight(K, list); await pause(10); K.messages.length = 0;
  return { me: list[0], orc: list[1], gob: list[2], c };
};
const posted = () => K.messages.map(m => R.plainText(String(m.content).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ")).join(" | ");

console.log("--- a health state (4)");
{
  const own = at("stateChange", "givesEffect", ["target:is:self", "target:becomes:bloodied"]);
  check(`"${say(own)}"`, say(own) === "When they become Bloodied: they gain HB Flow.", say(own));
  const { me, orc } = await fresh([own]);
  await ST.onStateChange(orc, ["Bloodied"]); check("another creature Bloodied: nothing", !value(me));
  await ST.onStateChange(me, ["Strained"]); check("itself Strained: nothing", !value(me));
  await ST.onStateChange(me, ["Bloodied"]); check("itself Bloodied: it has it", value(me) === 1, value(me));
  globalThis.game.combat = null; const lone = await K.actor("Kaela (level 1)"); H.own(lone, "feature", "HB Rule", { rules: [own] });
  await ST.onStateChange(lone, ["Bloodied"]); check("outside an encounter too", value(lone) === 1, value(lone));
}
{
  const r = at("stateChange", "givesEffect", ["target:enemy", { atMost: ["target:distance", 5] }, "target:becomes:strained"], { givesTo: "target" });
  check(`"${say(r)}"`, say(r) === "When an enemy within 5 squares becomes Strained: that creature gains HB Flow.", say(r));
  const { me, orc } = await fresh([r]); await ST.onStateChange(orc, ["Strained"]); check("the enemy gains it, not its bearer", value(orc) === 1 && !value(me), [value(orc), value(me)]);
}
{
  const r = at("stateChange", "givesEffect", ["target:enemy", "target:becomes:bloodied"], { effectValue: up, oncePer: "turn" });
  check(`"${say(r)}"`, /, once a turn\.$/.test(say(r)), say(r));
  const { me, orc, gob, c } = await fresh([r]); await ST.onStateChange(orc, ["Bloodied"]); await ST.onStateChange(gob, ["Bloodied"]); const one = value(me); await endTurn(c); await ST.onStateChange(orc, ["Bloodied"]);
  check("two enemies in one turn: 1; the next turn, one more", one === 1 && value(me) === 2, [one, value(me)]);
}
{
  const { orc } = await fresh([at("stateChange", "postsMessage", ["target:enemy", "target:becomes:down"], { message: { to: "everyone", text: "{mark} falls!" } })]);
  await ST.onStateChange(orc, ["Down"]); check("a message, with the creature's name", /Orc Warrior falls!/.test(posted()), posted());
}
{
  const r = at("stateChange", "offersAction", ["target:is:self", "target:becomes:strained"], { action: { name: "Leap" }, apCost: 1, asReaction: true });
  check(`"${say(r)}"`, say(r) === "When they become Strained: they can use Leap for 1 AP, as a Reaction.", say(r));
  const { me } = await fresh([r]); await ST.onStateChange(me, ["Strained"]); check("an Action offered: its name, its cost and why", /Leap/.test(posted()) && /is Strained/.test(posted()), posted());
}

console.log("--- \"once a turn\" at damage (7)");
{
  const r = at("damage", "givesEffect", ["user:is:self", "damage:subtype:fire"], { oncePer: "turn" }), { me, orc, gob, c } = await fresh([r]);
  check(`"${say(r)}"`, say(r) === "When they deal Fire damage to a creature: that creature gains HB Flow, once a turn.", say(r));
  const burn = t => TR.runDamageTriggers(me, t, t.token.uuid, [{ pool: "B", sub: "Fi", total: 3 }]);
  await burn(orc); await burn(gob); const first = [value(orc), value(gob)]; await endTurn(c); await burn(gob);
  check("the first creature it burns that turn, then one the next", first.join() === "1,0" && value(gob) === 1, [first, value(gob)]);
}

console.log("--- damage at the end of a Feature's turn (6)");
{ const r = at("turnEnd", "damage", ["user:is:self"], { dice: "1d6", pool: "M", subtype: "Ps" }); check(`"${say(r)}"`, !R.ruleIssues(r, { host: "feature" }).length, say(r)); }   // played in t719

console.log("--- after an Action, its targets (21)");
{
  const act = { name: "HB Wave", system: { traits: new Set(["power"]), versions: [{ ap: 1 }] }, getFlag: () => undefined };
  const play = async (r, hurt) => { const s = await fresh([r], ["Kaela (level 1)", "Orc Warrior", "Ash Templar"]); for (const n of hurt) await K.hurt(s[n], "bloodied"); await pause(10); for (const n of ["me", "orc", "gob"]) for (const e of [...s[n].effects]) if (e.flags.twod12?.effectUuid === flow.uuid) await e.delete();
    const on = [s.orc, s.gob].map(a => ({ actor: a, uuid: a.token.uuid, name: a.name, side: "enemy", distance: 1 })); await AU.applyAfterActionMoments(s.me, act, 1, { traits: ["power"], on }); return s; };
  const each = at("actionUse", "givesEffect", ["user:is:self", "target:bloodied"], { effectValue: up }), one = { ...each, anyTarget: true }, gift = at("actionUse", "givesEffect", ["user:is:self", "target:bloodied"], { givesTo: "target" }), all = { ...gift, anyTarget: true }, plain = at("actionUse", "givesEffect", ["user:is:self"], { effectValue: up });
  const words = { each: "After they use an Action, for each target that is Bloodied: they gain HB Flow (raised by 1).", one: "After they use an Action, if one of the targets is Bloodied: they gain HB Flow (raised by 1).", gift: "After they use an Action: each target that is Bloodied gains HB Flow.", all: "After they use an Action, if one of the targets is Bloodied: each target gains HB Flow." };
  for (const [l, r] of Object.entries({ each, one, gift, all })) check(`"${words[l]}"`, say(r) === words[l], say(r));
  for (const t of ["target:mark:marked", "target:tag:undead", "target:enemy", { not: "target:enemy" }, { atMost: ["target:distance", 2] }, "target:effect:flow", { or: ["target:bloodied", "target:strained"] }]) console.log(`  ${say({ ...each, when: ["user:is:self", t] })}\n  ${say({ ...one, when: ["user:is:self", t] })}`);
  check("each Bloodied target: 0, 1, 2", value((await play(each, [])).me) === 0 && value((await play(each, ["orc"])).me) === 1 && value((await play(each, ["orc", "gob"])).me) === 2);
  check("one of them is enough: once, for two", value((await play(one, ["orc", "gob"])).me) === 1 && value((await play(one, [])).me) === 0);
  const g = await play(gift, ["gob"]); check("given to each that fits: the Bloodied one alone", value(g.gob) === 1 && !value(g.orc) && !value(g.me), [value(g.gob), value(g.orc)]);
  check("a rule that asks nothing of them: once", value((await play(plain, ["orc", "gob"])).me) === 1);
  check("\"one is enough\" on a rule that asks nothing of a target: the check says so", R.ruleIssues({ ...plain, anyTarget: true }, { host: "feature" }).some(x => /anyTarget/.test(x)));
}

console.log("--- a Feature that goes off by itself, a Trigger at a turn's start (9, 10)");
{
  const P = a => ({ actor: a, token: a.token.object ?? a.token, at: a.token.object ?? a.token }), names = f => [...f.rows, ...f.blocked].map(x => `${x.actor.name}: ${x.item.name}`).join(", ") || "nothing";
  const { me, orc } = await fresh([]), sys = (trigger, o = {}) => ({ traits: [], targets: "You", frequency: "atwill", reactsTo: "self", versions: [{ ap: 0, effects: "" }], trigger, ...o });
  const down = { moment: "stateChange", when: ["user:is:self", "target:enemy", "target:becomes:down"] };
  H.own(me, "action", "HB Exult", sys(down)); H.own(me, "action", "HB Answer", sys(down, { reaction: true })); H.own(me, "action", "HB Any Fall", sys({ moment: "stateChange", when: ["target:enemy", "target:becomes:down"] }));
  const fall = (user, base) => MM.collectTriggered({ moment: "stateChange", point: "trigger", user: P(user), targets: [{ ...P(orc), becomes: new Set(["down"]) }], source: { traits: [], direct: true }, damage: { pools: ["B"], subtypes: ["Fi"] }, base });
  check("\"when you down an enemy\": the Feature, and since v0.1.58 a Reaction that says \"you\"; not a Feature that doesn't", /HB Exult/.test(names(await fall(me))) && /HB Answer/.test(names(await fall(me))) && !/HB Any Fall/.test(names(await fall(me))), names(await fall(me)));
  check("not when the fall is the doing of such a Feature", names(await fall(me, { action: "HB Exult" })) === "nothing", names(await fall(me, { action: "HB Exult" })));
  check("the check: \"user:is:self\" on the Feature; on a Reaction only for what your Action did to a creature's health (v0.1.58)", !R.itemIssues(sys(down), { host: "action" }).length && !R.itemIssues(sys(down, { reaction: true, reactionKind: "trigger" }), { host: "action" }).length && R.itemIssues(sys({ moment: "turnStart", when: ["user:is:self"] }, { reaction: true, reactionKind: "trigger" }), { host: "action" }).length === 1, [R.itemIssues(sys(down), { host: "action" }), R.itemIssues(sys(down, { reaction: true, reactionKind: "trigger" }), { host: "action" })]);
  const near = { moment: "turnStart", when: ["user:enemy", { atMost: ["user:distance", 1] }] };
  H.own(me, "action", "HB Greet", sys(near, { reaction: true, reactionKind: "trigger" }));
  check(`"${R.triggerSentence(near)}"`, R.triggerSentence(near) === "An enemy adjacent to them starts their turn." || /^An enemy .* starts their turn\.$/.test(R.triggerSentence(near)), R.triggerSentence(near));
  const starts = a => MM.collectTriggered({ moment: "turnStart", point: "trigger", user: P(a), targets: [] });
  check("an enemy next to it starts their turn: offered; its own turn: not", /HB Greet/.test(names(await starts(orc))) && !/HB Greet/.test(names(await starts(me))), [names(await starts(orc)), names(await starts(me))]);
  const own = { moment: "damage", when: ["user:is:self"] }; console.log(`  ${R.triggerSentence(own)}`);
}
done();
