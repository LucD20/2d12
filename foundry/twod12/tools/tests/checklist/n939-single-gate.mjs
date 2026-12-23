// foundry/to-test.md, n939-single-gate (v0.0.939, Rev 1): "Single Gate's Overcast rank and second use".
// Setup: Create a Kineticist with Single Gate and Fire. In combat with the Fire Gate active.
// Do: Use Heat Haze's 1 AP Version three times.
// Expect: The second use in the encounter works, the third doesn't.
// Do: As the GM, set Fire to rank 2 and open Heat Shimmer's roll window at Escalation 4.
// Expect: It lets you buy one stretch more with Fire than rank 2 alone gives.
import { magicKit, aim, use, check, note, done } from "./_c-magic.mjs";
const K = await magicKit();
const CW = await K.mod("createwin"), U = await K.mod("usage");
// ---- the creation window's own state, choices and Create (createwin.mjs)
Actor.create ??= async data => { const a = new K.MiniActor(data); game.actors.set(a.id, a); return a; };
const S = await CW.gatherCreate(), kin = S.classes.find(x => x.name === "Kineticist"), sec = kin.sys.levels[0].sections.find(s => s.kind === "groups");
const make = async (mode, groups) => {
  let st = CW.crState(S);
  for (const a of [["cls", kin.uuid], ["gmode", sec.id, mode], ...groups.map(g => ["ggroup", sec.id, g]), ["quick"]]) st = CW.crAct(S, st, ...a);
  st.name = `${mode} Gate`;
  return CW.createFromWindow(S, st);
};
const one = await make("single", ["fire"]), two = await make("dual", ["earth", "fire"]);
check("a Kineticist made with Single Gate and Fire has Single Gate (Fire), Heat Haze and Heat Shimmer, Fire 1 and no Earth", ["Single Gate (Fire)", "Heat Haze", "Heat Shimmer"].every(n => K.own(one, n)) && one.system.magic.paths.fire === 1 && !one.system.magic.paths.earth && !K.own(one, "Fault Line"), { items: one.items.filter(i => !i.flags?.twod12?.basic).map(i => i.name), paths: one.system.magic.paths });

const orc = K.actor("Orc Warrior");
const fight = async who => { K.clear(); K.place(who, 5, 5); K.place(orc, 6, 5); const c = await K.fight(who, orc); aim(who, orc); await K.clicks([], () => use(K, who, K.own(who, "Channel Elements", "action"), { opts: { mode: "Fire Gate", rdState: { ap: 1 } } })); return c; };
const c = await fight(one);
check("the Fire Gate is active", one.effects.some(e => e.name === "Fire Gate"), one.effects.map(e => e.name));
const hh = K.own(one, "Heat Haze", "action");
const haze = async () => { const before = U.isFaded(one, hh), r = await K.clicks(null, () => use(K, one, hh, { opts: { rdState: { ap: 1 } } })); return { faded: before.faded, why: before.why, warns: r.warns, posted: r.msgs.some(m => K.text(m.content).startsWith("Heat Haze")) }; };
const h1 = await haze(), h2 = await haze(), h3 = await haze();
check("the first use works", !h1.faded && !h1.warns.length && h1.posted, h1);
check("the second use in the encounter works: not spent, no warning in its roll window, its card is posted", !h2.faded && !h2.warns.length && h2.posted, h2);
check('the third doesn\'t: Heat Haze is spent ("Used twice this encounter": its row is greyed) and its roll window warns so', h3.faded && h3.why === "Used twice this encounter" && h3.warns.join() === "Used twice this encounter", h3);
note(`the third use: a spent Frequency only warns in this system (rolldlg.mjs warnings, v0.0.293), so Roll still uses it (its card posted here: ${h3.posted}).`);

// ---- the stretches: rank 2 in Fire, Escalation 4 (round 4)
/** How many stretches can be bought in Heat Shimmer's window, one after the other. */
const buy = async who => { const click = []; let w = await K.window(who, "Heat Shimmer", { area: [[9, 8]] }); while (click.length < 6) { const row = w.rows.find(r => r.state === "can"); if (!row) break; click.push(row.name); w = await K.window(who, "Heat Shimmer", { area: [[9, 8]], click }); if (w.missed.length) break; } return { bought: click, rows: w.rows.map(r => r.text) }; };
const to4 = async (who, cb) => { await who.update({ "system.magic.paths": { fire: 2 } }); for (const n of [2, 3, 4]) await K.round(cb, n); };
await to4(one, c);
const mine = await buy(one), escOne = one.system.escalation;
const c2 = await fight(two); await to4(two, c2);
const dual = await buy(two);
check("Fire 2, Escalation 4: rank 2 alone (Dual Gate) buys one stretch of Heat Shimmer", two.system.escalation === 4 && dual.bought.length === 1, dual);
check("with Single Gate, one more: two", escOne === 4 && mine.bought.length === 2, mine);
done();
