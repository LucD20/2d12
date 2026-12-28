// foundry/to-test.md, n939-sustained (v0.0.939): "Holding a [Sustained] spell".
// Setup: On Tirza (level 1), add the trait Sustained to Mind Needle, and to its Tiers a condition that lasts 1 round. If a player owns Tirza, have them connected.
// Do: In combat, cast it on an Orc Warrior and open the HUD's Situational tab.
// Expect: The tab lists the spell with Hold and End it, and Hold is off on the turn she cast it.
// Do: On her next turn, press "Hold · 1 AP".
// Expect: It takes 1 AP and the condition stays.
// Do: On the turn after, end the turn without paying.
// Expect: She regains her AP, then a bar asks (on her player's screen, if a player owns her).
// Do: Choose Hold it.
// Expect: It takes 1 AP and the condition stays.
// Do: The next time the bar asks, choose Let it end.
// Expect: The condition is removed.
// On the whole system started (_x-d.mjs): the spell cast and its damage applied from the card, the real HUD's Hold and End it, End Turn, the bar that asks.
// Tirza's sheet has no Mind Needle any more: it is given to her here (the setup needs that step too).
import { bench, check, stale, needsEyes, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, SP = "Mind Needle", CON = "Vulnerable 1";
const tirza = K.actor("Tirza (level 1)"), orc = K.actor("Orc Warrior"), needle = await K.learn(tirza, SP);
const versions = JSON.parse(JSON.stringify(needle.system.versions)); for (const v of versions) for (const n of [1, 2, 3]) v[`x${n}`] = "@Condition[vulnerable|value:1|rounds:1]{Vulnerable 1 (1 round)}";
await needle.update({ "system.traits": [...needle.system.traits, "sustained"], "system.versions": versions });
await T.fight([tirza, 2, 2], [orc, 5, 2]); T.aim(tirza, orc);
const r = await T.use(tirza, needle, w => T.roll(w, 2)); await T.damage(r.msgs.find(m => m.getFlag(F, "cc")));
{ const cb = game.combat.getCombatantByActor(tirza); for (const k of ["update", "setFlag"]) { const now = cb[k].bind(cb); cb[k] = async (...a) => { await T.pause(40); return now(...a); }; } }   // her AP is written late, as a server does: what must wait for it has to wait
const has = () => T.names(orc).includes(CON);
check("(cast on the orc: it has Vulnerable 1)", has(), T.names(orc));
const row = async () => { const h = await T.hud(tirza), b = [...h.querySelectorAll(`[data-hud="sustain"][data-name="${SP}"]`)]; return { sit: !!h.querySelector('[data-rtab="sit"][aria-selected="true"]'), text: K.text(b[0]?.parentElement?.parentElement?.innerHTML), hold: b.find(x => x.dataset.what === "hold") ?? null, end: b.find(x => x.dataset.what === "end") ?? null }; };
const a = await row();
stale("Wrong from the start (v0.0.939): Tirza (level 1) hasn't had Mind Needle since v0.0.937; it is given to her here.");
check("the Situational tab lists Mind Needle, with Hold and End it", a.sit && a.text.includes(SP) && /^Hold/.test(K.text(a.hold?.innerHTML)) && K.text(a.end?.innerHTML) === "End it", a.text);
check("Hold is off on the turn she cast it", a.hold?.disabled === true && a.end?.disabled === false, a.hold?.outerHTML);

await T.end(); await T.end();
const b = await row(), ap1 = T.ap(tirza);
check('(her next turn: "Hold · 1 AP" can be pressed)', K.text(b.hold?.innerHTML) === "Hold · 1 AP" && !b.hold.disabled, b.hold?.outerHTML);
await T.press(b.hold, undefined, 200);
check("Hold · 1 AP takes 1 AP", ap1 === 4 && T.ap(tirza) === 3, [ap1, T.ap(tirza)]);
await T.end();
check("and the condition stays after that turn, with no question", has() && !T.bar(), [T.names(orc), T.bar()?.textContent]);

/** Her turn, 3 of her AP spent on something else, ended with nothing paid: the bar that asks and her AP then; this answer pressed. */
const ask = async words => { await T.end(); await game.combat.getCombatantByActor(tirza).setFlag(F, "ap", 1); const going = T.end(); await T.until(() => T.bar(), 2500); const bar = T.bar(), got = { text: K.text(bar?.innerHTML), ap: T.ap(tirza), had: has() }; await T.press(T.button(words, bar), undefined, 250); await going; return got; };
const q1 = await ask(/^Hold it/);
check("her turn ended without paying: she has regained her AP (4), then the bar asks about Mind Needle", q1.ap === 4 && /Mind Needle.*\[Sustained\].*hold it 1 more round\?/.test(q1.text), q1);
check("Hold it: 1 AP, and the condition stays", T.ap(tirza) === 3 && has(), [T.ap(tirza), T.names(orc)]);
const q2 = await ask("Let it end");
check("asked again, Let it end: the condition is removed", /Mind Needle/.test(q2.text) && q2.had && !has() && T.ap(tirza) === 4, { q2, left: T.names(orc), ap: T.ap(tirza) });
needsEyes("With a player who owns Tirza: the bar is on their screen, not the GM's.");
done(); process.exit();
