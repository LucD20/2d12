// foundry/tested-by-code.md, n1040-takes-target (v0.1.34): the five settings of a Reaction: it takes the target's place (Interpose), a stretch's own damage
// cut (Stone Aegis 8, Death's Reprieve 12), what keeping a creature up gives (Winded 1), an Effect that ends with the Action it answered, solid ground.
import { check, done } from "./_kit.mjs";
import { table, fight, until, pause, use, aim } from "./_b-table.mjs";
const K = await table();
const MO = await K.mod("moment"), CD = await K.mod("ccdamage"), R = await K.mod("fxrules"), RX = await K.mod("fxreaction"), BO = await K.mod("bonus"), AS = await K.mod("actionsheet"), MG = await K.mod("magic");
const ave = K.actor("Aveline (level 1)"), dur = K.actor("Durgan (level 1)"), kae = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
K.place(orc, 10, 10); K.place(dur, 9, 9); K.place(ave, 8, 9); K.place(kae, 10, 7);
await fight(K, [orc, ave, dur, kae]);
Object.defineProperty(K.MiniMessage.prototype, "isAuthor", { configurable: true, get: () => true });   // the one client wrote each card
(await K.mod("escalation")).setGroundGate((await K.mod("areafx")).solidGroundOf);   // twod12.mjs sets it
const all = [ave, dur, kae], fresh = Object.fromEntries(game.combat.turns.map(c => [c.id, structuredClone(c.flags?.twod12 ?? {})]));
const move = (a, x, y) => { a.token.x = x * 100; a.token.y = y * 100; };
const reset = async () => { for (const a of all) { await a.update({ "system.damage.bodyLethal": 0, "system.damage.bodyNonlethal": 0, "system.guard": 0, "system.surge": 6 }); await a.unsetFlag("twod12", "usage"); } await orc.unsetFlag("twod12", "usage"); for (const c of game.combat.turns) { await c.unsetFlag("twod12", "usedHere"); await c.update({ "flags.twod12": structuredClone(fresh[c.id]) }); } };
const lost = a => a.system.damage.bodyLethal + a.system.damage.bodyNonlethal;
const live = () => K.messages.map(m => m.getFlag?.("twod12", "rx")).filter(s => s && !s.done && s.hold);
const click = (st, k, row, pick) => MO.rxClick(K.messages.find(m => m.getFlag?.("twod12", "rx")?.id === st.id), { dataset: { twod12: k, row: String(row), ...(pick === undefined ? {} : { pick: String(pick) }) }, tagName: "DIV" });
/** Runs `job`, answering each Reactions window: the names in `named` are used, the rest pass. Returns what was offered, and job's result. */
async function answering(job, named) {
  let over = false, res; const run = job().then(r => { over = true; res = r; }), offered = [], seen = new Set();
  while (!over) {
    const st = await until(() => over ? { over } : live().find(s => !seen.has(s.id)), 4000).catch(() => null);
    if (!st || st.over) break;
    seen.add(st.id); await pause(60);
    for (const r of st.rows) { if (r.state !== "wait") continue; offered.push(r.itemName); if (!named.includes(r.itemName)) await click(st, "rxPass", r.i); }
    for (const r of st.rows) if (r.state === "wait" && named.includes(r.itemName)) await click(st, "rxUse", r.i, r.opts ? 0 : undefined);
    await pause(60);
    if (live().find(s => s.id === st.id)?.ready) await click(st, "rxBegin", -1);
  }
  await run; return { offered, res };
}
/** The roll window of every Action: overcast: the ids of the stretches chosen. */
let stretches = [], force = 2, seenDc = [];
const door = () => { globalThis.__twod12RollDialog = (inp, RD, o) => { const x = RD.newState(inp, o.state); x.forceTier = force; const r = RD.result(inp, x); if (stretches.length && inp.spell) { const path = MG.overcastOfAction(K.own(kae, inp.name ?? inp.title, "action") ?? kae.items.find(i => i.name === aimedSpell)).path.filter(p => stretches.includes(p.id)); r.overcast = { school: [], path, extraSurge: path.length, carry: 0, echo: 0, safe: false }; } seenDc.push(r.dc); return { ...r, state: x }; }; };
let aimedSpell = ""; door();
const cardOf = name => [...K.messages].reverse().find(m => m.getFlag?.("twod12", "cc")?.name === name);
async function orcUses(name, targets, named) {
  aim(orc, ...targets); const n = K.messages.length ?? K.messages.size; seenDc = [];
  const { offered } = await answering(async () => (await K.mod("actions")).useAction(orc, K.own(orc, name, "action"), {}), named);
  const card = cardOf(name); return { offered, card, cc: card?.getFlag("twod12", "cc"), act: card?.getFlag("twod12", "action") };
}
async function hit(a, n, named, { msgId = "", tier = 2 } = {}) {
  const msg = await CD.postCcDamage({ actor: orc, title: "Heavy Blow", originUuid: orc.token.uuid, strike: true, traits: ["arms", "melee", "strike", "weapon"], ...(msgId ? { srcId: msgId } : {}), groups: [{ tier, comps: [{ pool: "B", sub: "Sl", total: n, formula: `${n}` }] }], targets: [{ uuid: a.token.uuid, name: a.name, tier, g: 0 }] });
  if (msgId) { const f = structuredClone(msg.getFlag("twod12", "ccDmg")); if (f.srcId !== msgId) await msg.setFlag("twod12", "ccDmg", { ...f, srcId: msgId }); }
  return answering(() => CD.ccDamageClick("ccApplyAll", { dataset: {} }, msg), named);
}

console.log("--- 1. The settings: words, editor, checks");
const base = { reaction: true, reactionKind: "interrupt", reactsTo: "target", trigger: { moment: "actionUse", when: ["target:ally"] } };
const said = (s, at) => R.itemIssueList({ ...base, ...s }, { host: "action" }).filter(x => x.at === at).map(x => x.text);
check("takes the target's place: at an Action's use, used on the target; elsewhere it is said", !said({ takesTarget: true }, "takesTarget").length && said({ takesTarget: true, reactsTo: "user" }, "takesTarget").length === 1 && said({ takesTarget: true, trigger: { moment: "damage", when: [] } }, "takesTarget").length === 1);
check("its damage cut goes with it", !said({ takesTarget: true, heldLess: 3 }, "heldLess").length && said({ heldLess: 3 }, "heldLess").length === 1);
check("a stretch's cut needs the card's own", said({ overcast: { school: [], stretches: [{ surge: 1, heldLess: 8 }] } }, "heldLess").length === 1);

const AF = await K.mod("aftersteps"), step = o => AF.stepSentence(AF.parseAfter(`@Condition[winded|value:1${o}]`)[0]);
check("a step's \"only\": Down, not Down, always", /if the target goes Down/.test(step("|when:target:becomes:down")) && /if the target isn't Down/.test(step("|when:not target:becomes:down")) && !/Down/.test(step("")), [step("|when:target:becomes:down"), step("|when:not target:becomes:down"), step("")]);
const NR = await K.mod("noroll");
check("a step runs by itself with nothing to choose", NR.runsItself(["@Condition[winded|when:not target:becomes:down]", "@Effect[x|who:targets]"]) && !NR.runsItself(["@Move[slid|distance:1]"]) && !NR.runsItself(["@Guard[rally]"]) && !NR.runsItself(["@Condition[winded|who:pick]"]) && !NR.runsItself([]));
const html = RX.reactionHtml({ ...base, takesTarget: true, heldLess: 3 });
check("the sheet's lines", /the Action targets you instead of them/.test(html) && /its damage to you is 3 less/.test(html), html.replace(/<[^>]+>/g, " ").slice(0, 900));
check("none when off", !/instead of them/.test(RX.reactionHtml({ ...base, takesTarget: false })));
check("added and removed", JSON.stringify([RX.reactionEdit(base, { fr: "addpart", part: "takesTarget" }, {}), RX.reactionEdit(base, { fr: "rmpart", part: "takesTarget" }, {})]) === '[{"system.takesTarget":true,"system.reactsTo":"target"},{"system.takesTarget":false}]', [RX.reactionEdit(base, { fr: "addpart", part: "takesTarget" }, {}), RX.reactionEdit(base, { fr: "rmpart", part: "takesTarget" }, {})]);
check("the ending in words", R.endsSentence({ answeredActionOver: true }) === "Lasts until the Action it answered is over." && R.ENDS_LIST.some(([k]) => k === "answeredActionOver"));

console.log("--- 2. Interpose: the Action targets its user");
await K.learn(ave, "Interpose"); await reset();
const strike = orc.itemTypes.action.find(a => a.system.traits.has("strike") && !a.system.area && !a.system.reaction)?.name;
let r = await orcUses(strike, [dur], []);
const T = c => (c.act?.targets ?? []).map(t => t.uuid).join(), D = a => a.system.defenses;
check("passed: Durgan stays the target", r.offered.includes("Interpose") && T(r) === dur.token.uuid && !r.act.heldLess, { strike, offered: r.offered, t: T(r) });
const dcDur = r.cc?.rows?.[0]?.dc ?? r.cc?.dc;
await ave.createEmbeddedDocuments("ActiveEffect", [{ name: "Test AD", flags: { twod12: { rules: [{ ruleType: "stats", stat: "defense", defense: "armor", amount: 4, countsAs: "increase" }] } } }]);
await reset(); r = await orcUses(strike, [dur], ["Interpose"]);
check("used: the card's one target is Aveline", T(r) === ave.token.uuid && r.cc?.rows?.length === 1 && r.cc.rows[0].uuid === ave.token.uuid, { t: T(r), rows: r.cc?.rows });
check("the roll is against her Defense", (r.cc?.rows?.[0]?.dc ?? r.cc?.dc) !== undefined && (r.cc?.rows?.[0]?.dc ?? r.cc?.dc) !== dcDur, { before: dcDur, after: r.cc?.rows?.[0]?.dc ?? r.cc?.dc });
const dcAve = r.cc?.rows?.[0]?.dc;
check("the user's targets follow", [...game.user.targets].map(t => t.actor.uuid).join() === ave.uuid);
check("the card keeps the 8 less, for her alone", JSON.stringify((r.act.heldLess ?? []).map(x => [x.actorUuid, x.n, x.name])) === JSON.stringify([[ave.uuid, 8, "Interpose"]]), r.act.heldLess);
const src = r.card.id;
await hit(ave, 15, [], { msgId: src }); check("its damage to her: 15 - 2 (Resistance) - 8 = 5", lost(ave) === 5, lost(ave));
await hit(ave, 15, []); check("another Action's damage: 13 more, no cut", lost(ave) === 18, lost(ave));
await hit(dur, 15, [], { msgId: src }); check("the same Action's damage to another creature isn't lowered", lost(dur) === 15, lost(dur));
await reset(); await K.own(orc, strike, "action").update({ "system.targets": "Up to two creatures" }); move(ave, 9, 10); r = await orcUses(strike, [dur, ave], ["Interpose"]);
check("not offered when she is a target too", !r.offered.includes("Interpose"), r.offered);
move(ave, 8, 9); move(kae, 11, 9); await reset(); r = await orcUses(strike, [dur, kae], ["Interpose"]);
check("two targets: she takes Durgan's place, Kaela keeps hers", r.cc?.rows?.length === 2 && r.cc.rows.map(x => x.uuid).sort().join() === [ave, kae].map(a => a.token.uuid).sort().join() && T(r).split(",").length === 2, { rows: r.cc?.rows?.map(x => [x.name, x.dc]), t: T(r) });
check("each at its own Defense", r.cc.rows.find(x => x.uuid === ave.token.uuid)?.dc === dcAve, r.cc.rows.map(x => [x.name, x.dc]));
for (const t of [...game.user.targets]) t.setTarget(false); move(kae, 10, 7);

console.log("--- 3. Stone Aegis: solid ground, +2 Steadiness for that Action, its stretch");
await kae.update({ "system.magic": { paths: { fire: 1, earth: 2, death: 2 }, schools: { evocation: 1, abjuration: 2 } } });
for (const n of ["Stone Aegis", "Death's Reprieve"]) await K.learn(kae, n);
await reset(); const st0 = dur.system.defenses?.steadiness?.value ?? dur.system.steadiness;
r = await hit(dur, 15, ["Stone Aegis"]); const fxOf = a => [...a.effects].find(e => e.name === "Stone Aegis");
check("5 less, and the Effect on Durgan", lost(dur) === 10 && !!fxOf(dur) && !fxOf(kae), { offered: r.offered, lost: lost(dur), fx: [...dur.effects].map(e => e.name) });
check("it knows whose Action it answered", fxOf(dur)?.flags?.twod12?.cause?.answers === orc.uuid, fxOf(dur)?.flags?.twod12?.cause);
await BO.endArmed(ave); check("another creature's new Action leaves it", !!fxOf(dur));
await BO.endArmed(orc); check("the orc's next Action ends it", !fxOf(dur));
await reset(); await hit(kae, 9, ["Stone Aegis"]); check("on herself: the cut, and the Effect on her", lost(kae) === 4 && !!fxOf(kae), { lost: lost(kae), fx: [...kae.effects].map(e => e.name) });
await BO.endAnswered(); check("a turn's end ends it", !fxOf(kae));
await reset(); dur.token.movementAction = "fly"; r = await hit(dur, 15, ["Stone Aegis"]); check("a flying ally: not offered", !r.offered.includes("Stone Aegis") && lost(dur) === 15, r.offered);
delete dur.token.movementAction; dur.token.movementAction = "walk";
await reset(); stretches = ["path:0"]; aimedSpell = "Stone Aegis"; await hit(dur, 15, ["Stone Aegis"]);
check("with its stretch: 8 less", lost(dur) === 7, lost(dur)); await BO.endAnswered();

console.log("--- 4. Death's Reprieve: Winded when it keeps them up, its stretch");
const pool = dur.system.pool ?? dur.system.health?.max, winded = () => [...dur.effects].some(e => /Winded/.test(e.name));
stretches = []; aimedSpell = "Death's Reprieve"; await reset(); await dur.update({ "system.damage.bodyLethal": pool - 5 });
await hit(dur, 10, ["Death's Reprieve"]); check("kept up: Winded 1", lost(dur) === pool - 3 && winded(), { lost: lost(dur), pool, fx: [...dur.effects].map(e => e.name) });
for (const e of [...dur.effects]) if (/Winded/.test(e.name)) await e.delete();
await reset(); await dur.update({ "system.damage.bodyLethal": pool - 5 });
await hit(dur, 15, ["Death's Reprieve"]); check("15 - 8 = 7 still takes him Down: no Winded", lost(dur) === pool + 2 && !winded(), { lost: lost(dur), fx: [...dur.effects].map(e => e.name) });
for (const e of [...dur.effects]) await e.delete();
check("its card's step is done in both", cardOf("Death's Reprieve")?.getFlag("twod12", "cc")?.afterWait === null && (cardOf("Death's Reprieve")?.getFlag("twod12", "cc")?.afterDone ?? []).join() === "0|", cardOf("Death's Reprieve")?.getFlag("twod12", "cc")?.afterDone);
await reset(); await dur.update({ "system.damage.bodyLethal": pool - 5 }); stretches = ["path:0"];
await hit(dur, 15, ["Death's Reprieve"]); check("with its stretch: 15 - 12 = 3, up and Winded", lost(dur) === pool - 2 && winded(), { lost: lost(dur), pool });
done();
