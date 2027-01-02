// foundry/tested-by-code.md, n995-one-window (v0.0.995): one Action's damage on several creatures opens one Reactions window; its user picks the creature.
import { check, needsEyes, note, done, src } from "./_kit.mjs";
import { table, fight, until, pause, hudHtml, aim } from "./_b-table.mjs";
const K = await table();
const MO = await K.mod("moment"), CD = await K.mod("ccdamage"), HV = await K.mod("hudview"), HUD = await K.mod("hud"), T = await K.mod("together"), SP = await K.mod("stackpanel"), RP = await K.mod("rxreport");
const ave = K.actor("Aveline (level 1)"), dur = K.actor("Durgan (level 1)"), kae = K.actor("Kaela (level 1)"), syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior");
K.place(orc, 10, 10); K.place(dur, 9, 9); K.place(kae, 10, 9); K.place(syl, 11, 9); K.place(ave, 8, 10);
await fight(K, [orc, ave, dur, kae, syl]);
await ave.setFlag("twod12", "quarry", { uuid: orc.token.uuid, name: orc.name, kind: "judge" });
globalThis.__twod12RollDialog = (inp, RD, o) => { const x = RD.newState(inp, o.state); return { ...RD.result(inp, x), state: x }; };   // the Reaction's own window: Use
const fresh = Object.fromEntries(game.combat.turns.map(c => [c.id, structuredClone(c.flags?.twod12 ?? {})]));   // each creature's points as the fight starts
const sof = K.own(ave, "Shield of Faith", "action"), kaeHeld = Math.max(1, kae.system.bdt - 1);
// Stone Blood (after the damage) is another question: not looked at here
const live = () => K.messages.map(m => m.getFlag?.("twod12", "rx")).filter(s => s && !s.done && s.hold);
const lost = a => a.system.damage.bodyLethal + a.system.damage.bodyNonlethal;
const click = (st, k, row, pick) => MO.rxClick(K.messages.find(m => m.getFlag?.("twod12", "rx")?.id === st.id), { dataset: { twod12: k, row: String(row), ...(pick === undefined ? {} : { pick: String(pick) }) }, tagName: "DIV" });
/** The orc's Cleaving Arc: n Vigor on each of these; Apply all. Resolves once the card is done with. */
async function arc(targets, n, { strike = true, save = false } = {}) {
  const msg = await CD.postCcDamage({ actor: orc, title: "Cleaving Arc", originUuid: orc.token.uuid, strike, save, traits: strike ? ["arms", "melee", "strike", "weapon"] : ["power"], groups: [{ tier: 2, comps: [{ pool: "B", sub: "Sl", total: n, formula: `${n}` }] }], targets: targets.map(a => ({ uuid: a.token.uuid, name: a.name, tier: 2, g: 0 })) });
  return { msg, over: CD.ccDamageClick("ccApplyAll", { dataset: {} }, msg) };
}
const reset = async () => { for (const a of [ave, dur, kae, syl]) await a.update({ "system.damage.bodyLethal": 0, "system.damage.bodyNonlethal": 0, "system.guard": 0 }); for (const a of [ave, dur, kae, syl]) { await a.unsetFlag("twod12", "usage"); await a.combatant?.unsetFlag?.("twod12", "usedHere"); } for (const c of game.combat.turns) if (fresh[c.id]) c.flags.twod12 = structuredClone(fresh[c.id]); for (const m of [...K.messages]) await m.delete?.(); };
const waiting = async () => { const st = await until(() => live()[0]); await pause(60); return st; };
const only = st => st.rows.filter(r => r.itemName === "Shield of Faith");
const others = async st => { for (const r of st.rows) if (r.state === "wait" && r.itemName !== "Shield of Faith") await click(st, "rxPass", r.i); };

// ---- two creatures, one window
{
  const { msg, over } = await arc([dur, kae], 15);
  const st = await waiting(), r = only(st)[0];
  check("one window for both, before any damage lands", live().length === 1 && lost(dur) === 0 && lost(kae) === 0, { windows: live().length, dur: lost(dur), kae: lost(kae) });
  check("Shield of Faith is offered once, for either of them", only(st).length === 1 && r?.opts?.length === 2 && r.opts.map(o => o.targetName).join() === "Durgan,Kaela", r?.opts);
  check("it shows what is left: 15 → 11 (v0.1.87: 4 less, no half)", r?.opts?.every(o => o.held === 15 && o.after === 11), r?.opts);
  check("the base lists what waits on each", st.base.targets.map(t => `${t.name} ${t.held}`).join() === "Durgan 15,Kaela 15" && /rx-multi/.test(MO.rxCardHtml(st)), st.base.targets);
  // the three places that ask
  const w = HUD.waitingFor(st, game.user.id, true).map(x => ({ ...x, msg: "m" })).find(x => x.opts), h = HV.rxGroupHtml(HV.rxGroups([w])[0]);
  check("the HUD's rows: a button a creature, with its place", (h.match(/data-k="rxUse"/g) ?? []).length === 2 && /data-pick="1"/.test(h) && /Who takes 4 less\?/.test(h) && !/Use · 1R/.test(h), h);
  check("the Stack window's row: a button a creature", (SP.stackPanelHtml([{ st, msgId: "m" }], { userId: game.user.id, isGM: true }).match(/data-st-pick=/g) ?? []).length === 2);
  check("a use with no creature picked does nothing", (await click(st, "rxUse", r.i), live()[0].rows[r.i].state === "wait"));
  await others(st); await click(st, "rxUse", r.i, 1); await over;
  check("Kaela takes 11 and Durgan 15", lost(kae) === 11 && lost(dur) === 15, { kae: lost(kae), dur: lost(dur) });
  check("Shield of Faith is not asked a second time", !live().some(x => only(x).length));
  const rep = RP.hostedOf(K.messages.find(m => m.id === msg.id) ?? msg).find(s => s.base.targets), html = rep ? RP.reportHtml(rep, { open: true }) : "";
  check("one report, a line a creature", /Durgan takes <span class="dmg">15<\/span>/.test(html) && /Kaela takes <span class="dmg">11<\/span>, not 15/.test(html) && /on Durgan and Kaela/.test(html) && /15 each/.test(html), html);
  check("its closed line says who was spared", /rxr-end">Kaela takes <span class="dmg">11<\/span>, not 15</.test(html), html.slice(0, 500));
  const card = K.messages.find(m => m.id === msg.id) ?? msg;
  await CD.ccDamageClick("ccUndo", { dataset: { row: "0" } }, card);
  check("Undo gives each creature back its own", lost(dur) === 0 && lost(kae) === 11, { dur: lost(dur), kae: lost(kae) });
  const after = RP.hostedOf(card).find(s => s.base.targets);
  check("the report marks only that creature undone", after?.base.targets[0].undone === true && !after.base.undone, after?.base);
}
await reset();
// ---- pass: all of it lands
{
  const { over } = await arc([dur, kae], 15), st = await waiting();
  if (st) { await others(st); await click(st, "rxPass", only(st)[0].i); }
  await over;
  check("Pass: both take 15", !!st && lost(dur) === 15 && lost(kae) === 15, { offered: !!st, dur: lost(dur), kae: lost(kae) });
}
await reset();
// ---- the state after the cut, only when it would still be so
{
  const at = kae.system.bdt + 4, { over } = await arc([dur, kae], at), st = await waiting(), o = only(st)[0].opts[1];
  check("Bloodied is said when what is left still makes her so", o.after === kae.system.bdt && /Bloodied/.test(o.state), o);
  check("and not when the cut saves her from it", MO.stateWord(kae, { B: { l: kaeHeld, n: 0 }, M: { l: 0, n: 0 } }) === "", kaeHeld);
  await others(st); await click(st, "rxPass", only(st)[0].i); await over;
}
await reset();
// ---- one out of reach, one valid only, a hit stopped by Guard
{
  await kae.token.update({ x: 2500, y: 2500 });
  const { over } = await arc([dur, kae], 15), st = await waiting(), r = only(st)[0];
  check("an ally out of reach is struck with why, and can't be picked", r.opts?.[1]?.why === "Too far" && (await click(st, "rxUse", r.i, 1), live()[0].rows[r.i].state === "wait"), r.opts);
  await others(st); await click(st, "rxUse", r.i, 0); await over;
  check("Durgan takes 11, Kaela all of it", lost(dur) === 11 && lost(kae) === 15, { dur: lost(dur), kae: lost(kae) });
  await kae.token.update({ x: 1000, y: 900 });
}
await reset();
{
  await kae.update({ "system.guard": 40 });
  const { over } = await arc([dur, kae], 15), st = await waiting(), r = only(st)[0];
  check("a hit her Guard stops is not asked about: today's window for Durgan", !r.opts && r.targetName === "Durgan" && !st.base.targets && st.base.held === 15 && kae.system.guard === 40, { opts: r.opts, base: st.base, guard: kae.system.guard });
  await others(st); await click(st, "rxUse", r.i); await over;
  check("Durgan takes 11; her Guard took hers", lost(dur) === 11 && lost(kae) === 0 && kae.system.guard === 25, { dur: lost(dur), kae: lost(kae), guard: kae.system.guard });
}
await reset();
// ---- a second hit on the same creature waits for the first
{
  check("a creature hit twice is in two groups", JSON.stringify(T.groupsOnce([0, 1, 2], k => ["d", "d", "k"][k])) === "[[0,2],[1]]");
  const log = [], job = (n, held) => async gate => { if (held && gate) { log.push(`wait ${n}`); await gate({ n }); } log.push(`land ${n}`); return n; };
  const out = await T.landTogether([job(1, true), job(2, false), job(3, true)], async l => { log.push(`ask ${l.map(x => x.n)}`); return l.map(() => ({ used: [] })); });
  check("they land in their order, after the question", log.join("; ") === "wait 1; land 2; wait 3; ask 1,3; land 1; land 3" && out.join() === "1,2,3", log);
  let err = ""; try { await T.landTogether([async () => { throw new Error("x"); }, job(2, true)], async l => l.map(() => ({ used: [] }))); } catch (e) { err = e.message; }
  check("one that fails doesn't leave the others waiting", err === "x" && log.at(-1) === "land 2");
}
// ---- the attacker's fall and the GM's Cancel
{
  const { over } = await arc([dur, kae], 15), st = await waiting();
  await MO.hostAnswer(st.id, -1, "cancel", game.user.id); await over;
  check("Cancel: all of it lands as rolled", lost(dur) === 15 && lost(kae) === 15);
}
await reset();
// ---- Bear the Blow (shares half), its user hit by the same Area
{
  await K.learn(ave, "Bear the Blow"); await ave.update({ "flags.twod12.marks": { bound: { uuid: dur.token.uuid, name: dur.name, kind: "bound" } } });
  const { msg, over } = await arc([dur, ave], 15, { strike: false }), st = await until(() => live()[0], 1500).catch(() => null);
  const r = st?.rows.find(x => x.itemName === "Bear the Blow");
  note(`Bear the Blow offered: ${!!r}; ${JSON.stringify(st?.base?.targets?.map(t => t.name))}`);
  if (r) {
    for (const x of st.rows) if (x !== r && x.state === "wait") await click(st, "rxPass", x.i);
    await click(st, "rxUse", r.i, r.opts ? r.opts.findIndex(o => o.targetName === "Durgan" && !o.why) : undefined); await over;
    const all = lost(ave), card = K.messages.find(m => m.id === msg.id) ?? msg;
    check("she takes hers and half of Durgan's, 4 less (v0.1.32: her part alone)", lost(dur) === 7 && all === 4 + card.getFlag("twod12", "ccDmg").rows[1].applied.took.B, { dur: lost(dur), ave: all });
    await CD.ccDamageClick("ccUndo", { dataset: { row: "1" } }, card);
    check("undoing her own row leaves the part she took for him", lost(ave) === 4, lost(ave));
  } else await over;
}
check("the map's ring takes the click of its token only", /hitArea = new PIXI\.Rectangle/.test(src("module/rxpick.mjs")) && !/holdTokenClicks/.test(src("module/rxpick.mjs")));
needsEyes("The rows, the Stack window's buttons and the rings with their numbers on the map; a click on a ringed token.");
done();
