// foundry/tested-by-code.md, n1043-circle-counter (v0.1.37): a spell's Circle asked by a rule, X chosen on use (Veiled Cast), what a Save Action's user
// gives the Saves against it, and a Counter (Eclipse): offered by Circle, rolled against the held spell's own Action DC.
import { bench, check, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
const R = await K.mod("fxrules"), CO = await K.mod("counter"), PR = await K.mod("price"), I = await K.mod("inline"), MO = await K.mod("moment");
const tir = K.actor("Tirza (level 1)"), orc = K.actor("Orc Warrior"), foe = K.actor("Orc Warrior");
await T.fight([tir, 5, 5], [orc, 8, 5], [foe, 8, 6]);
const mine = async () => { while (game.combat.combatant?.actor !== tir) await T.end(); }, veil = () => tir.effects.find(e => /^Veiled Cast/.test(e.name));
const fresh = async () => { await mine(); for (const e of [...tir.effects]) if (/^Veiled Cast/.test(e.name)) await e.delete(); await tir.update({ "system.surge": 6 }); await tir.unsetFlag(F, "usage"); for (const c of game.combat.combatants) { await c.setFlag(F, "ap", 6); await c.unsetFlag(F, "usedHere"); } };
const teach = (who, name) => who.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(a => a.name === name))]);   // the Action, not the Effect of its name
for (const n of ["Veiled Cast", "Eclipse", "Grave Toll"]) await teach(tir, n);
const spellOf = (name, ranks) => K.own(tir, name, "action").update({ "system.ranks": ranks });
const X = n => async w => { const b = [...w.element.querySelectorAll("button, [data-k]")].find(e => new RegExp(`^${n} Surge`).test(K.text(e.outerHTML))); await T.press(b); };

console.log("--- 1. X on use");
await fresh();
let u = await T.use(tir, "Veiled Cast", w => T.roll(w), {}, X(2));
check("asked once, from the least up to the Surge they have", u.asks.length === 1 && /1 Surge/.test(u.asks[0].text) && /6 Surge/.test(u.asks[0].text) && !/0 Surge|7 Surge/.test(u.asks[0].text), u.asks.map(a => a.text));
check("2 Surge paid, and the Effect holds 2", tir.system.surge === 4 && veil()?.getFlag(F, "value") === 2, [tir.system.surge, T.names(tir), veil()?.flags?.[F]?.value]);
await fresh(); u = await T.use(tir, "Veiled Cast", w => T.roll(w));
check("closed: nothing is spent and nothing given", tir.system.surge === 6 && !veil(), [tir.system.surge, T.names(tir)]);
await fresh(); await tir.update({ "system.surge": 1 }); u = await T.use(tir, "Veiled Cast", w => T.roll(w));
check("with 1 Surge there is nothing to ask", u.asks.length === 0 && tir.system.surge === 0 && !!veil(), [u.asks.map(a => a.text), tir.system.surge, T.names(tir)]);
check("the price in words", /X Surge/.test(PR.priceTail(K.own(tir, "Veiled Cast", "action").system.versions[0], { surge: true })), PR.priceTail(K.own(tir, "Veiled Cast", "action").system.versions[0], { surge: true }));

console.log("--- 2. The next [Spell] Action, by its Circle: a Save Action");
const cast = async (circle, x) => {
  await fresh(); await spellOf("Grave Toll", `Death ${circle} • Evocation 1`); await T.use(tir, "Veiled Cast", w => T.roll(w), {}, X(x)); T.aim(tir, orc);
  let win = ""; const r = await T.use(tir, "Grave Toll", async w => { win = K.text(w.element.innerHTML); await T.roll(w); });
  const card = r.msgs.find(m => m.getFlag(F, "saveCard")), sc = card?.getFlag(F, "saveCard")?.cfg ?? card?.getFlag(F, "saveCard"), mods = sc ? I.saveRowMods(orc, { userGives: sc.userGives }) : [];
  return { win, card, sc, gives: sc?.userGives ?? [], ends: !veil(), act: card?.getFlag(F, "action") };
};
let c = await cast(1, 1);
check("Circle 1 with X 1: 1 Bane (Pressure) on the target's Save, kept by the card", c.gives.length === 1 && c.gives[0].banes === 1 && c.gives[0].bb === "pressure", c.gives);
check("the roll window said it before the use", /Orc Warrior: Body \+2, 0 Boons . 1 Bane/.test(c.win), c.win.slice(0, 900));
check("the Effect ends with that spell", c.ends, T.names(tir));
const li = await T.post(c.card); await T.press(li.querySelector('button[data-twod12="saveRoll"]'), T.page, 60); const sw = await T.until(() => T.windows().find(w => / Save: /.test(w.title)));
check("the target's Save window has the Bane", !!sw && /Veiled Cast/.test(K.text(sw.element.innerHTML)), sw && K.text(sw.element.innerHTML).slice(0, 700)); if (sw) await sw.close();
c = await cast(2, 1); check("Circle 2 with X 1: nothing, and it still ends", !c.gives.length && c.ends, [c.gives, T.names(tir)]);
c = await cast(2, 2); check("Circle 2 with X 2: the Bane", c.gives.length === 1, c.gives);
await fresh(); T.aim(tir, orc); let plain = await T.use(tir, "Grave Toll", w => T.roll(w)); check("no Veiled Cast: the Save card keeps nothing", !plain.msgs.some(m => m.getFlag(F, "saveCard")?.userGives));

console.log("--- 3. The next [Spell] Action: a roll");
const bolt = K.raw.actions.find(a => a.system?.traits?.includes("spell") && a.system.traits.includes("ranged") && !a.system.traits.includes("save") && !a.system.reaction && !a.system.area && ["armor", "ward"].includes(a.system.vs));
await K.learn(tir, bolt.name);
const shoot = async (circle, x) => { await fresh(); await spellOf(bolt.name, `Fire ${circle} • Evocation 1`); await T.use(tir, "Veiled Cast", w => T.roll(w), {}, X(x)); T.aim(tir, orc); let on = null; const r = await T.use(tir, bolt.name, async w => { await T.unfold(w); on = T.line(w, "Veiled Cast"); await T.roll(w, 2); }); return { on, act: r.msgs.find(m => m.getFlag(F, "action"))?.getFlag(F, "action") }; };
let s = await shoot(1, 1); check(`${bolt.name}, Circle 1 with X 1: 1 Boon, [Subtle]`, !!s.on?.on && /1/.test(s.on.amount) && (s.act?.igTraits ?? s.act?.traits ?? []).includes("subtle"), s);
s = await shoot(2, 1); check("Circle 2 with X 1: neither", !s.on?.on && !(s.act?.igTraits ?? s.act?.traits ?? []).includes("subtle"), s);

console.log("--- 4. How high a Counter reaches (book, Chapter 10)");
const have = { paths: { astral: 3 }, schools: { abjuration: 1 } }, reach = (n, h = have) => CO.circleReach("Astral 1 • Abjuration 1", h, n);
check("as written; 1 Heighten, up to +2; never above the Affinity", reach(0).top === 1 && reach(1).top === 3 && reach(3).top === 3 && reach(1, { paths: { astral: 1 }, schools: { abjuration: 1 } }).top === 1, [0, 1, 3].map(n => reach(n).top));
check("what a Circle needs", reach(2).need(1) === 0 && reach(2).need(3) === 1 && reach(2).need(4) === Infinity);

console.log("--- 5. Eclipse");
{
  const ec = K.own(tir, "Eclipse", "action"), hex = await K.own(orc, (await K.learn(orc, "Grave Toll"), "Grave Toll"), "action"), orcs = async () => { while (game.combat.combatant?.actor !== orc) await T.end(); };
  const live = () => K.messages.map(m => m.getFlag?.(F, "rx")).filter(x => x && !x.done && x.hold);
  const go = async (circle, surge) => {
    await fresh(); await orcs(); await orc.unsetFlag(F, "usage"); for (const cb of game.combat.combatants) { await cb.setFlag(F, "ap", 6); await cb.unsetFlag(F, "usedHere"); }
    await tir.update({ "system.surge": surge }); await hex.update({ "system.ranks": `Death ${circle} • Evocation 1` }); T.aim(orc, tir);
    let offered = false, dc = null, text = "", over = false; const old = new Set(live().map(x => x.id));
    const run = T.use(orc, "Grave Toll", async w => {
      if (w.title.includes("Eclipse") || w.inp?.name === "Eclipse") { dc = w.inp.dc ?? w.inp.targets?.[0]?.dc ?? null; text = K.text(w.element.innerHTML); }
      await T.roll(w, 1);
    }).finally(() => { over = true; });
    const st = await T.until(() => over ? { over } : live().find(x => !old.has(x.id)), 3000);
    if (st && !st.over) { offered = st.rows.some(r => r.itemName === "Eclipse"); const msg = K.messages.find(m => m.getFlag?.(F, "rx")?.id === st.id); for (const r of st.rows) if (r.state === "wait") await MO.rxClick(msg, { dataset: { twod12: r.itemName === "Eclipse" ? "rxUse" : "rxPass", row: String(r.i) }, tagName: "DIV" }); await T.pause(60); const now = live().find(x => x.id === st.id); if (now?.ready) await MO.rxClick(msg, { dataset: { twod12: "rxBegin", row: "-1" }, tagName: "DIV" }); }
    const r = await run; const card = [...K.messages].reverse().find(m => m.getFlag?.(F, "cc")?.name === "Eclipse");
    return { offered, dc, text, cc: card?.getFlag(F, "cc") };
  };
  const strong = orc.system.powerMod; await orc.update({ "system.power": (Number(orc.system._source?.power ?? orc.system.power) || 0) + 4 });
  let e = await go(1, 3); const dc = Number(e.cc?.rows?.[0]?.dc);
  check("offered on a Circle 1 spell", e.offered, e.offered);
  check("rolled against that spell's Action DC, 11 + the Modifier its caster used (not the 13 of an Action with none)", orc.system.powerMod > strong && dc === 11 + orc.system.powerMod && dc !== 13, [dc, strong, orc.system.powerMod]);
  const top = CO.counterReach(tir, ec).top; e = await go(top + 2, 3); check("not offered 2 or more above what they can Counter", !e.offered, [top, e.offered]);
}

console.log("--- 6. What the check says");
const iss = r => R.ruleIssues(r, { host: "effect" });
check("the third side takes Boons and Banes alone", iss({ id: "a", ruleType: "rolls", whoseRolls: "savesAgainstThem", boonsAndBanes: { banes: 1 } }).length === 0 && iss({ id: "a", ruleType: "rolls", whoseRolls: "savesAgainstThem", boonsAndBanes: { banes: 1 }, nextRollOnly: true }).length === 1);
check("@circle only in a trigger", iss({ id: "a", ruleType: "rolls", boonsAndBanes: { boons: 1 }, when: [{ atMost: ["action:circle", "@circle"] }] }).some(x => /only in a Reaction's trigger/.test(x)));
check("X needs a least, and an Effect that can take it", R.itemIssues({ traits: [], versions: [{ ap: 1, chooseX: true }] }, { host: "action" }).some(x => /nothing to choose/.test(x)));
const RQ = await K.mod("rulequery"), circleOfUse = traits => RQ.useFactsOf(tir, { name: "x", type: "action", system: { traits: new Set(traits), versions: [{ ap: 1 }] }, getFlag: () => undefined }).get("action").circle;
check("a spell with no numbers and magic that isn't a spell are Circle 1; a Strike has none", circleOfUse(["spell"]) === 1 && circleOfUse(["power", "magical"]) === 1 && circleOfUse(["arms", "strike"]) === null, [["spell"], ["power", "magical"], ["arms", "strike"]].map(circleOfUse));
const vsAct = moment => R.itemIssueList({ reaction: true, reactionKind: "interrupt", vs: "action", trigger: { moment, when: [] } }, { host: "action" }).some(x => /no Action DC/.test(x.text));
check("\"vs. Action DC\" is refused where the trigger answers no Action", vsAct("damage") && !vsAct("actionUse") && !vsAct("actionRoll"));
check("nothing broke on the way", !T.errors.length, T.errors);
done();
