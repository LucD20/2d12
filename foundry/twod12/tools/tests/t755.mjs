// Run with: node tools/tests/run.mjs t755 (build the packs first)
// v0.1.15 (the Effects review, question 27): an Effect as a cost ("2 AP · 3 Fury"): a Version's `spends` (price.mjs). Played through the real use of an
// Action (actions.mjs useAction, the real roll window): what is paid, when it is refused, and what each face says before.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim } from "./checklist/_kit-chain.mjs";
import { fight, pause } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R, E } = H; await winKit();
const [P, C, M, CM, CV, SM, ES, CG] = await Promise.all(["price", "combat", "moment", "cardmodel", "cardview", "sheetmodel", "escalation", "aftersteps"].map(m => K.mod(m)));
const F = "twod12", tier = d => [{ pool: "B", dice: d, subtype: "Fi" }];
const fury = H.effect("Fury", [], { hasValue: true }), focus = H.effect("Clear Mind", [], {}), rage = H.effect("Rage", [H.rule("rolls", { whoseRolls: "theirs", boonsAndBanes: { boons: 1 } })], { hasValue: true });
const price = (fx, amount) => ({ uuid: fx?.uuid ?? "", name: fx?.name ?? "", amount });
const act = (versions, o = {}) => ({ traits: ["power"], targets: "One enemy", distance: "20", vs: "ad", frequency: "atwill", versions: versions.map(v => ({ ap: 1, t1: tier("1d4"), t2: tier("1d6"), t3: tier("1d8"), ...v })), ...o });
const scene = async () => { const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); K.stage([me, 0, 0], [orc, 2, 0]); const c = await fight(K, [me, orc]); for (const x of c.combatants) await x.setFlag(F, "ap", 4); aim(me, orc); return { me, orc, cb: C.combatantOf(me), c }; };
const give = (a, fx, value) => H.put(a, fx, null, value ? { value } : null);
const has = (a, n) => a.effects.filter(e => new RegExp(`^${n}`).test(e.name)).map(e => e.name).join() || "none";
const roll = (w, words = /^(Roll|Use)/) => { const b = K.rollButtons(w).find(x => words.test(x.words)); if (b) K.press(w, b); };
const warned = []; for (const k of ["warn"]) { const old = ui.notifications[k]; ui.notifications[k] = (m, ...x) => { warned.push(String(m)); return old?.call(ui.notifications, m, ...x); }; }

console.log("--- the words of a price");
{
  const v = { ap: 2, surge: 1, spends: price(fury, 3) };
  check("\"3 Fury\"; after the AP; with its Surge", P.spendWords(v) === "3 Fury" && P.priceTail(v) === " · 3 Fury" && P.priceTail(v, { surge: true }) === " · 1 Surge · 3 Fury");
  check("no price: nothing", P.spendWords({ ap: 1 }) === "" && P.priceTail({ ap: 1, spends: { uuid: "", name: "", amount: 0 } }) === "" && P.spendLine({ versions: [{ ap: 1 }] }) === "");
  check("Versions that differ: which one", P.spendLine({ versions: [{ ap: 1 }, { ap: 2, spends: price(fury, 3) }] }) === "2 AP: 3 Fury" && P.spendLine({ versions: [{ ap: 1, mode: "Furious", spends: price(fury, 3) }, { ap: 1, mode: "Calm" }] }) === "Furious: 3 Fury");
}

console.log("--- used: paid with the AP");
{
  const { me, cb } = await scene(), hit = H.own(me, "action", "HB Rend", act([{ ap: 2, spends: price(fury, 3) }]));
  await give(me, fury, 5); const w = await K.useWin(me, hit, x => roll(x)); await pause(10);
  check("5 Fury, 3 spent: 2 left, 2 AP paid", has(me, "Fury") === "Fury 2" && C.getAP(cb) === 2, [has(me, "Fury"), C.getAP(cb)]);
  check("the window and the chat card say the price", /2 AP · 3 Fury/.test(w.windows[0].html) && w.msgs.some(m => /2 AP · 3 Fury/.test(m.content ?? "")));
  const n = warned.length, again = await K.useWin(me, hit, x => roll(x)); await pause(10);
  check("2 left, 3 needed: refused, nothing is paid", has(me, "Fury") === "Fury 2" && C.getAP(cb) === 2 && !again.msgs.length && /Not enough Fury: needs 3, has 2/.test(warned.slice(n).join()), [has(me, "Fury"), C.getAP(cb), again.msgs.length, warned.slice(n)]);
  await E.setValued(me.effects.find(e => /^Fury/.test(e.name)), 3); await K.useWin(me, hit, x => roll(x)); await pause(10);
  check("the last 3: the Effect ends", has(me, "Fury") === "none" && C.getAP(cb) === 0, [has(me, "Fury"), C.getAP(cb)]);
}
{
  const { me, cb } = await scene(), hit = H.own(me, "action", "HB Rend", act([{ ap: 1, spends: price(fury, 1) }])); await give(me, fury, 2);
  await K.useWin(me, hit, null); await pause(10); check("the window closed: nothing is paid", has(me, "Fury") === "Fury 2" && C.getAP(cb) === 4);
  const calm = H.own(me, "action", "HB Calm", act([{ ap: 0, spends: price(focus, 1), noTiers: true, effects: "You breathe." }], { targets: "You" })); await give(me, focus);
  await K.useWin(me, calm, x => roll(x)); await pause(10); check("an Effect with no value counts as 1: it ends, and a 0 AP Action pays it", has(me, "Clear Mind") === "none", has(me, "Clear Mind"));
  await K.useWin(me, hit, x => roll(x), { free: true, ap: 0 }); await pause(10); check("a use that costs no AP still pays it", has(me, "Fury") === "Fury 1" && C.getAP(cb) === 4, [has(me, "Fury"), C.getAP(cb)]);
}

console.log("--- which Effect, how much");
{
  const { me, orc } = await scene(); await H.put(me, fury, orc, { value: 4 }); await H.put(me, fury, me, { value: 3 });
  const n = me.effects.filter(e => /^Fury/.test(e.name)).length, s = { spends: price(fury, 2) };
  check("the highest of its instances counts", P.heldOf(me, P.spendOf(s)) === 4, [n, has(me, "Fury")]);
  await P.paySpend(me, s); check("paid: what is left is 2, on each instance", P.heldOf(me, P.spendOf(s)) === 2 && me.effects.filter(e => /^Fury/.test(e.name)).every(e => /2$/.test(e.name)), has(me, "Fury"));
  check("by its name alone (a card's price)", P.heldOf(me, P.spendOf({ spends: { uuid: "", name: "Fury", amount: 1 } })) === 2 && P.heldOf(me, P.spendOf({ spends: { uuid: "Item.gone", name: "Fury", amount: 1 } })) === 2);
  check("another creature's isn't yours", P.spendCant(orc, s) === "Not enough Fury: needs 2, has 0", P.spendCant(orc, s));
}

console.log("--- what it gives by itself: paid before the roll");
{
  const { me } = await scene(), hit = H.own(me, "action", "HB Vent", act([{ ap: 1, spends: price(rage, 2) }])); await give(me, rage, 2);
  let t = ""; const w = await K.useWin(me, hit, x => { t = K.ledger(x).flatMap(g => g.lines ?? []).map(l => `${l.name} ${l.state}`).join("; "); roll(x); }); await pause(10);
  check("the window says it is spent first", /2 Rage spent first/.test(t), t); check("spent: gone", has(me, "Rage") === "none");
  const plain = H.own(me, "action", "HB Rend", act([{ ap: 1, spends: price(fury, 1) }])); await give(me, fury, 1); check("an Effect with no rule of its own: nothing to say", !P.spendMatters(me, plain.system.versions[0])); void w;
}

console.log("--- the faces before the use");
{
  const { me } = await scene(), it = H.own(me, "action", "HB Two", act([{ ap: 1 }, { ap: 2, spends: price(fury, 3) }]));
  check("the card's costs", CM.cardModel(it, { actor: me }).cost === "1 AP or 2 AP · 3 Fury" && CM.cardModel(it, { actor: me }).versions[1].heading === "2 AP · 3 Fury", CM.cardModel(it, { actor: me }).cost);
  const vs = it.system.versions, cant = vs.map(v => P.spendCant(me, v)), b = CV.versionButtons([1, 2], { cant, tail: vs.map(v => P.priceTail(v)) });
  check("the Use buttons: the second is off, with why", !b[0].off && b[1].off && b[1].why === "Not enough Fury: needs 3, has 0" && b[1].label === "Use · 2 AP · 3 Fury", b);
  const bar = SM.actionBar({ aps: [1, 2], cant }); check("the row's: the same, outside a fight too, with no \"use it anyway\"", !bar.stamps[0].off && bar.stamps[1].off && bar.stamps[1].hard === true && !SM.actionBar({ aps: [1, 1], cant: ["", "x"] }).stamps[0].off, bar);
  check("the order of events: Pay 2 AP, 3 Fury", CG.versionEvents({ traits: [] }, vs[1]).find(e => e.tile === "2")?.sub === "3 Fury");
}
{
  const AC = await K.mod("actioncard"), one = H.own(K.actor("Kaela (level 1)"), "action", "HB Rend", act([{ ap: 2, surge: 1, spends: price(fury, 3) }]));
  const html = await AC.buildSoloCard(one); check("a card with one Version says it in its title bar", /2 AP · 1 Surge · 3 Fury/.test(html), html.slice(0, 500));
}
{
  const { me } = await scene(), rx = H.own(me, "action", "HB Spite", act([{ ap: 1, spends: price(fury, 1) }], { reaction: true, reactionKind: "trigger" }));
  check("a Reaction it can't pay isn't offered", (await M.blockedWhy(me, rx)) === "not enough Fury: needs 1, has 0", await M.blockedWhy(me, rx)); await give(me, fury, 1); check("with 1 Fury it is", (await M.blockedWhy(me, rx)) === "", await M.blockedWhy(me, rx));
}

console.log("--- the check of an Action's data");
for (const [l, vs, re] of [["fine", [{ ap: 1 }, { ap: 2, spends: price(fury, 3) }], null], ["no Effect", [{ ap: 1, spends: { amount: 2 } }], /no Effect/], ["no amount", [{ ap: 1, spends: { name: "Fury", amount: 0 } }], /no amount/],
  ["two of one AP", [{ ap: 1 }, { ap: 1, spends: price(fury, 3) }], /Version 2: two Versions cost 1 AP/], ["two of one AP, each a Mode", [{ ap: 1, mode: "Calm" }, { ap: 1, mode: "Furious", spends: price(fury, 3) }], null]]) {
  const got = H.issues({ versions: vs }, "action"); check(l, re ? got.length === 1 && re.test(got[0]) : !got.length, got);
}
console.log("--- the sheet's row: a drop, the steps, the x");
{
  const AS = await K.mod("actionsheet"), it = H.own(K.actor("Kaela (level 1)"), "action", "HB Rend", act([{ ap: 2 }])), on = {};
  const tab = { dataset: {}, contains: () => true, querySelector: () => null, querySelectorAll: () => [], addEventListener: (k, fn) => { (on[k] ??= []).push(fn); } };
  AS.wireActionTab({ item: it, render: () => {} }, { querySelector: () => tab });
  const go = async (k, sel, dataset, extra = {}) => { const el = { dataset, matches: () => false, closest: x => (x === sel ? el : null) }; for (const fn of on[k] ?? []) await fn({ target: el, preventDefault() {}, stopPropagation() {}, ...extra }); return it.system.versions[0]; };
  const drop = uuid => go("drop", "[data-as-drop]", { asDrop: "spends" }, { dataTransfer: { getData: () => JSON.stringify({ uuid }) } }), step = (f, d) => go("click", "[data-as]", { as: "step", f, d: String(d), min: "0", max: "20" });
  const said = v => P.priceTail(v, { surge: true }), old = globalThis.fromUuid; globalThis.fromUuid = async u => (u === fury.uuid ? fury : old(u));
  const a = said(await drop(fury.uuid)); await step("v.@spend", 1); const b = said(await step("v.@spend", 1)), c = said(await step("v.surge", 1)), d = said(await go("click", "[data-as]", { as: "spenddel" })); globalThis.fromUuid = old;
  check("dropped: 1 Fury; + + : 3; 1 Surge; x: the Effect gone", [a, b, c, d].join(" | ") === " · 1 Fury |  · 3 Fury |  · 1 Surge · 3 Fury |  · 1 Surge", [a, b, c, d]);
}

console.log("--- a Version's Mode (v0.1.16): its name on the sheet, its price on the card, the issue where it is missing");
{
  const AS = await K.mod("actionsheet"), me = K.actor("Kaela (level 1)"), html = vs => AS.actionTabHtml({ sys: { ...act(vs), type: "action" }, v: 0 }), field = vs => html(vs).includes("Its name on the card");
  const two = [{ ap: 1 }, { ap: 1, spends: price(fury, 3) }], named = [{ ap: 1, mode: "Calm" }, { ap: 1, mode: "Furious", spends: price(fury, 3) }];
  check("two Versions of one AP, or a named one: the field; 1 and 2 AP, or Split: none", field(two) && field(named) && !field([{ ap: 1 }, { ap: 2 }]) && !field([{ ap: 2, mode: "weapon" }, { ap: 2, mode: "power" }]));
  check("two of one AP: the sheet says it, under the Version", /two Versions cost 1 AP/.test(html([...two].reverse()) + AS.actionTabHtml({ sys: { ...act(two), type: "action" }, v: 1 })));
  const one = H.issues({ versions: [{ ap: 1, mode: "Calm" }, { ap: 2 }] }, "action"); check("a Mode and a Version without one: it can't be chosen", one.length === 1 && /can't be chosen/.test(one[0]), one);
  const c = (await K.mod("cardmodel")).cardModel(H.own(me, "action", "HB Two Modes", act(named)), { actor: me }).versions.map(v => v.heading).join("; "); check("the card's headings say what a Mode spends", c === "Calm; Furious · 3 Fury", c);
}

console.log("--- a card's price (tools/cardgen.mjs)");
{
  const G = await import("../cardgen.mjs"), of = c => G.cardSystem({ name: "HB", traits: ["power"], targets: "You", frequency: "at-will", ...c }).versions.map(v => `${v.ap} AP${P.priceTail(v, { surge: true })}`).join("; ");
  const got = [of({ cost: "2 AP · 3 Fury", effects: "X." }), of({ cost: "2 AP · 1 Surge · 3 Fury", effects: "X." }), of({ cost: "1 AP", effects: "X." }), of({ versions: [{ ap: 1, effects: "X." }, { ap: 2, cost: "2 AP · 3 Fury", effects: "Y." }] })];
  check("the card's cost, with a Surge, without one, and one Version's own", got.join(" | ") === "2 AP · 3 Fury | 2 AP · 1 Surge · 3 Fury | 1 AP | 1 AP; 2 AP · 3 Fury", got);
}
void ES;
done();
