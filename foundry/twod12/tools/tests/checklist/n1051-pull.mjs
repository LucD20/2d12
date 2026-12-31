// foundry/tested-by-code.md, n1051-pull (v0.1.52): moving a creature that others hold (book, Chapter 8, Pulling): free while they are willing; else a Body or
// Appeal roll against the highest of the unwilling holders' Action DCs, once a turn; an Action that rolls uses its own roll against that DC.
import { bench, check, done, pause, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, H = await K.mod("held"), FX = await K.mod("effects"), FM = await K.mod("forcedmove");
globalThis.Roll.fromTerms ??= terms => ({ terms, total: 0 }); (foundry.dice ??= {}).terms ??= {}; foundry.dice.terms.OperatorTerm ??= class {};   // _kit.mjs has no joined Roll
const dur = K.actor("Durgan (level 1)"), kae = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"), tho = K.actor("Tobin (level 1)");
await T.fight([dur, 5, 5], [tho, 6, 5], [orc, 7, 5], [gob, 6, 6], [kae, 6, 4]);
const grab = (by, mod) => FX.applyCondition("grabbed", [tho], { until: "endOfEncounter", rounds: 1 }, { actorUuid: by.uuid, mod });
const wipe = async () => { for (const e of [...tho.effects]) await e.delete(); await dur.unsetFlag(F, "usage"); };
const tok = tho.token.object, dcs = () => H.pullAgainst(dur, tho).map(x => x.dc).sort().join();
/** Asks for the movement, answers the bar with this button and the roll window with this Tier. */
const pull = async (words, tier, ask = () => H.pullFree(dur, tok)) => {
  let end = false, n0 = K.messages.length; const p = Promise.resolve(ask()).then(r => { end = true; return r; }), bar = await T.until(() => end || T.bar());
  const text = bar && bar !== true ? K.text(bar.outerHTML) : ""; let win = "";
  if (text) { await T.press(T.button(words, bar)); const w = await T.until(() => end ? null : T.windows().find(x => x.element?.classList.contains("rolldlg")), 1200); if (w) { win = K.text(w.element.innerHTML); if (tier) { T.dice(...{ 1: [1, 2], 2: [7, 9], 3: [12, 11] }[tier]); await T.roll(w); T.dice(1); } else await w.close(); } }
  return { res: await p, text, win, said: K.messages.slice(n0).map(m => K.text(m.content ?? "")).join(" || ") };
};

console.log("--- who has to be willing");
await grab(dur, 3); let r = await pull(/^Body/, 2);
check("the only holder: free, nothing asked", r.res === true && !r.text, r);
await grab(kae, 5); r = await pull(/^Body/, 2);
check("an ally holds them too: free", r.res === true && !r.text && dcs() === "", [r, dcs()]);
await grab(orc, 2); await grab(gob, 4);
check("two enemies hold them: their two DCs, not the ally's", dcs() === "13,15", dcs());

console.log("--- the roll");
r = await pull(/^Body/, 1);
check("the bar names the unwilling holders, the highest DC, Body and Appeal", /DC 15/.test(r.text) && /Orc/.test(r.text) && !/Kaela/.test(r.text) && /Body [+−]\d/.test(r.text) && /Appeal [+−]\d/.test(r.text), r.text);
check("a Tier 1: no, and the chat says so", r.res === false && /can't pull/.test(r.said), r);
const again = await pull(/^Body/, 3); check("not asked again this turn: still no", again.res === false && !again.text, again);
await T.end(); r = await pull(/^Body/, 2);
check("the next turn it can be rolled again: a Tier 2 pulls them", r.res === true && /pulls/.test(r.said), r);
r = await pull(/^Body/, 1); check("and the rest of that turn is free", r.res === true && !r.text, r);
await T.end(); r = await pull(/willing/, 0); check("\"They are willing\": free, no roll", r.res === true && !r.win, r);
r = await pull(/^Body/, 0); check("the window closed: nothing rolled, and it can still be asked", r.res === false && !/can't pull/.test(r.said) && !!(await pull(/^Body/, 2)).text, r);

console.log("--- a drag");
await wipe(); while (game.combat.combatant?.actor !== dur) await T.end();
await grab(dur, 3); await grab(orc, 2); const c = game.combat.combatant; await c.setFlag(F, "ap", 4);
r = await pull(/^Body/, 1, () => H.dragClick(dur, tho.token.id)); check("Drag asks for the pull first; failed, there is no drag", /DC 13/.test(r.text) && !H.draggedBy(c).length, [r, c.getFlag(F, "dragging")]);
await T.end(); while (game.combat.combatant?.actor !== dur) await T.end();
r = await pull(/^Body/, 3, () => H.dragClick(dur, tho.token.id)); check("won, the drag is on", H.draggedBy(c).length === 1, [r, c.getFlag(F, "dragging")]);

console.log("--- an Action's own roll");
const push = async total => { await wipe(); await grab(dur, 3); await grab(orc, 2); await grab(gob, 4); const f = total === null ? null : { total, results: [], traits: [] }, n0 = K.messages.length; let end = false, asked = "";
  const p = FM.checkImmobilizedPush(dur.token.object, tok, "push", f, { saveTotal: null }).then(x => { end = true; return x; }); const bar = await T.until(() => end || T.bar()); if (bar && bar !== true) { asked = K.text(bar.outerHTML); await T.press(T.button(/willing/, bar)); }
  return { res: await p, asked, said: K.messages.slice(n0).map(m => K.text(m.content ?? "")).join(" || ") }; };
r = await push(14); check("14 against the highest DC (15): not moved, no second roll", r.res === false && !r.asked, r);
r = await push(15); check("15: moved", r.res === true && !r.asked, r);
await T.end(); r = await push(null); check("a movement with no roll asks for the pull", r.res === true && /Pull/.test(r.asked), r);
done();
