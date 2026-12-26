// foundry/tested-by-code.md, n1022-one-fall-window (v0.1.9): what one Action's damage did to several creatures opens one Reactions window, after all of it landed.
import { check, needsEyes, done } from "./_kit.mjs";
import { table, fight, until, pause } from "./_b-table.mjs";
const K = await table();
const MO = await K.mod("moment"), CD = await K.mod("ccdamage"), T = await K.mod("together"), SP = await K.mod("stackpanel"), RP = await K.mod("rxreport"), EA = await K.mod("evadeafter"), C = await K.mod("combat");
globalThis.__twod12RollDialog = (inp, RD, o) => { const x = RD.newState(inp, o.state); return { ...RD.result(inp, x), state: x }; };
const kae = K.actor("Kaela (level 1)"), dur = K.actor("Durgan (level 1)"), tob = K.actor("Tobin (level 1)"), syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior");
const gob = [1, 2, 3, 4].map(() => K.actor("Goblin Sneak"));
K.place(kae, 10, 10); K.place(dur, 10, 11); K.place(tob, 9, 10); K.place(syl, 9, 12); K.place(orc, 11, 11); gob.forEach((g, k) => K.place(g, 11 + (k % 2), 8 + (k > 1 ? 1 : 0)));
await fight(K, [kae, dur, tob, syl, orc, ...gob]);
const F = "twod12", rx = () => K.messages.map(m => m.getFlag?.(F, "rx")).filter(Boolean), live = () => rx().filter(s => !s.done);
const click = (st, k, row, pick) => MO.rxClick(K.messages.find(m => m.getFlag?.(F, "rx")?.id === st.id), { dataset: { twod12: k, row: String(row), ...(pick === undefined ? {} : { pick: String(pick) }) }, tagName: "DIV" });
const hit = async (actor, targets, n, { strike = false, tier = 2, title = "Blood Bloom" } = {}) => {
  const msg = await CD.postCcDamage({ actor, title, originUuid: actor.token.uuid, strike, save: false, traits: strike ? ["arms", "melee", "strike", "weapon"] : ["power"], groups: [{ tier, comps: [{ pool: "B", sub: "Sl", total: n, formula: `${n}` }] }], targets: targets.map(a => ({ uuid: a.token.uuid, name: a.name, tier, g: 0 })) });
  return { msg, over: CD.ccDamageClick("ccApplyAll", { dataset: {} }, msg) };
};
/** The GM's Skip on a row that waits for its damage, until the moment is over. */
const over = async p => { let end = false; p.then(() => { end = true; }); for (let k = 0; k < 60 && !end; k++) { await pause(50); for (const st of live()) if (st.resolving) MO.hostAnswer(st.id, -1, "skipRun", game.user.id); } };
const lost = a => a.system.totalDamage ?? 0;
const shrieks = st => st.rows.filter(r => r.itemName === "Goblin Shriek");
const nums = gob.map(g => MO.fightName({ actor: g, token: g.token.object }));
check("the goblins are numbered as the Encounter Report does", new Set(nums).size === 4 && nums.every(n => /^Goblin Sneak [1-4]$/.test(n)), nums);
check("a creature alone of its name has no number", MO.fightName({ actor: orc, token: orc.token.object }) === "Orc Warrior");

// ---- two goblins fall to one Area: one window, each goblin left asked once
{
  for (const g of gob.slice(0, 2)) await g.update({ "system.damage.bodyLethal": g.system.pool - 1 });
  await (await hit(kae, gob.slice(0, 2), 30, { tier: 3 })).over;
  await until(() => live()[0]); await pause(150);
  const st = live()[0], s = st ? shrieks(st) : [];
  check("one window for both falls", live().length === 1, live().map(x => x.lead));
  check("each of the two others is asked once", s.length === 2 && new Set(s.map(r => r.actorUuid)).size === 2 && s.every(r => !r.opts && r.targetActorUuid === kae.uuid), s.map(r => [r.name, r.targetName]));
  check("and by its number", s.map(r => r.name).sort().join() === nums.slice(2).sort().join(), s.map(r => r.name));
  check("the window says who fell", SP.eventText(st) === `${nums[0]} and ${nums[1]} go Down`, SP.eventText(st));
  check("Judge's 0R and the Evade that waits find it by either fall", gob.slice(0, 2).every(g => T.keyParts(st.key).includes(`down:${g.uuid}`)) && !EA.evadeMayStart({ hasDamage: true }, { rows: [{ applied: {} }] }, [st]), st.key);
  // the same Action's other moment, opened before this one was answered: its Reaction is refused
  for (const r of st.rows) if (r !== s[0] && r.state === "wait") await click(st, "rxPass", r.i);
  const run = click(st, "rxUse", s[0].i); await over(run);
  const card = st.base.msgId, rep = K.messages.map(m => RP.hostedOf(m)).flat().find(x => x.id === st.id) ?? rx().find(x => x.id === st.id);
  check("the first Shriek is used", rep?.rows[s[0].i].result === "done", rep?.rows[s[0].i]);
  check("that goblin reacted to this Action, the other didn't", MO.reactedTo(card, s[0].actorUuid) && !MO.reactedTo(card, s[1].actorUuid));
  check("the report names both falls", rep && RP.endingOf({ ...rep, rows: [] }).more?.length === 1, rep && RP.endingOf({ ...rep, rows: [] }));
}
// ---- two windows open at once for one Reaction (two moments of one Action, opened apart): the second use is refused, no AP is paid
{
  const g = gob[3], other = gob[2], it = K.own(g, "Goblin Shriek", "action");
  const before = live().length;
  const ev = (msgId) => ({ moment: "stateChange", point: "trigger", user: { actor: kae, token: kae.token.object, at: kae.token.object }, targets: [{ actor: other, token: other.token.object, at: other.token.object, becomes: new Set(["down"]) }], filter: new Set([`${g.uuid}|${it.id}`]), plain: "x", lead: "x", base: { kind: "landed", label: "Down", msgId, face: MO.faceOf({ actor: kae, token: kae.token.object }), target: MO.faceOf({ actor: other, token: other.token.object }), dealt: 3 } });
  const m = await ChatMessage.create({ content: "an Action" });
  const p1 = MO.openMoment(ev(m.id)), p2 = MO.openMoment(ev(m.id));
  await until(() => live().length === before + 2);
  const [a, b] = live();
  check("two windows can still open for two moments of one Action", !!a && !!b);
  if (a && b) {
    click(a, "rxUse", 0); await over(p1);
    const c = C.combatantOf(g, game.combat), ap = [C.getAP(c), C.getRAP(c)].join();
    await click(b, "rxUse", 0); const r2 = await p2;
    check("the second use is refused", r2.used.length === 1 && r2.used[0].ok === false, r2);
    check("no AP is paid for it", [C.getAP(c), C.getRAP(c)].join() === ap, ap);
    check("the chat says why", K.messages.some(x => /Goblin Shriek\]: (already reacted to this Action|.*spent|.*used)/i.test(x.content ?? "")), K.messages.slice(-3).map(x => x.content));
  }
}
// ---- a Reaction to one of the creatures: its user picks which; the damage and the fall of one creature are one choice
{
  const row = (at, o = {}) => ({ key: "k", at, choice: true, ...o });
  check("a creature is one choice", T.choicesOf([row(0), row(0), row(1)])[0].among.length === 2 && !T.choicesOf([row(0), row(0)])[0].among);
  check("the choice says what it took", T.waitText({ took: 8, state: "Bloodied" }) === "took 8, Bloodied" && T.waitText({ held: 15, after: 8 }) === "15 \u2192 8" && T.waitText({ took: 8, why: "Too far" }) === "Too far");
  check("the words: falls, damage, a count", T.landedWords([{ name: "A", down: true }, { name: "B", dealt: 5 }]) === "A goes Down, B takes <b>5</b> damage" && T.landedWords(Array.from({ length: 6 }, (_, k) => ({ name: `G${k}`, down: true }))) === "6 creatures go Down");
}
// ---- one creature: as before
{
  await orc.update({ "system.damage.bodyLethal": 0 });
  const n = rx().length, h = await hit(kae, [orc], orc.system.bdt, { strike: true, title: "Strike" }); await h.over;
  const st = await until(() => live()[0], 800);
  check("one creature: the window of before, about it alone", !st || (!st.base.targets && st.base.target.name === "Orc Warrior" && !/creatures/.test(SP.eventText(st))), st?.base);
  check("the damage landed", lost(orc) > 0, [lost(orc), n]);
  if (st) await MO.hostAnswer(st.id, -1, "cancel", game.user.id);
}
needsEyes("The one window on screen, and the arrows to each creature that fell.");
done();
