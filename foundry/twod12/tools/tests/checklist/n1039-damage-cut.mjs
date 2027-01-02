// foundry/tested-by-code.md, n1039-damage-cut (v0.1.32): a Reaction that lowers the damage it holds (heldLess): Stone Aegis, Death's Reprieve, Bear the
// Blow, and the 0R Reaction that Hearthward gives (Hearth's Warmth), each used from the Reactions window.
import { check, done } from "./_kit.mjs";
import { table, fight, until, pause } from "./_b-table.mjs";
const K = await table();
const MO = await K.mod("moment"), CD = await K.mod("ccdamage"), R = await K.mod("fxrules"), RX = await K.mod("fxreaction"), RP = await K.mod("rxreport"), E = await K.mod("effects"), ST = await K.mod("standing");
const ave = K.actor("Aveline (level 1)"), dur = K.actor("Durgan (level 1)"), kae = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
K.place(orc, 10, 10); K.place(dur, 9, 9); K.place(kae, 10, 9); K.place(ave, 8, 10);
await fight(K, [orc, ave, dur, kae]);
globalThis.__twod12RollDialog = (inp, RD, o) => { const x = RD.newState(inp, o.state); return { ...RD.result(inp, x), state: x }; };
(await K.mod("escalation")).setGroundGate((await K.mod("areafx")).solidGroundOf);   // twod12.mjs sets it (registerAreaHooks): Stone Aegis asks for solid ground
const fresh = Object.fromEntries(game.combat.turns.map(c => [c.id, structuredClone(c.flags?.twod12 ?? {})]));
const live = () => K.messages.map(m => m.getFlag?.("twod12", "rx")).filter(s => s && !s.done && s.hold);
const lost = a => a.system.damage.bodyLethal + a.system.damage.bodyNonlethal;
const click = (st, k, row, pick) => MO.rxClick(K.messages.find(m => m.getFlag?.("twod12", "rx")?.id === st.id), { dataset: { twod12: k, row: String(row), ...(pick === undefined ? {} : { pick: String(pick) }) }, tagName: "DIV" });
const all = [ave, dur, kae];
const reset = async () => { for (const a of all) { await a.update({ "system.damage.bodyLethal": 0, "system.damage.bodyNonlethal": 0, "system.guard": 0, "system.surge": 5 }); await a.unsetFlag("twod12", "usage"); } for (const c of game.combat.turns) { await c.unsetFlag("twod12", "usedHere"); await c.update({ "flags.twod12": structuredClone(fresh[c.id]) }); } };
/** The orc hits these for n Vigor. use: the names of the Reactions used, in each window that opens; the rest pass. Returns what was offered, each row's result, and the report. */
async function hit(targets, n, use = [], { strike = true, before = null } = {}) {
  const msg = await CD.postCcDamage({ actor: orc, title: "Heavy Blow", originUuid: orc.token.uuid, strike, save: !strike, traits: strike ? ["arms", "melee", "strike", "weapon"] : ["power"], groups: [{ tier: 2, comps: [{ pool: "B", sub: "Sl", total: n, formula: `${n}` }] }], targets: targets.map(a => ({ uuid: a.token.uuid, name: a.name, tier: 2, g: 0 })) });
  let over = false; const run = CD.ccDamageClick("ccApplyAll", { dataset: {} }, msg).then(() => { over = true; });
  const offered = [], opts = [], seen = new Set();
  while (!over) {
    const st = await until(() => over ? { over } : live().find(s => !seen.has(s.id)), 4000).catch(() => null);
    if (!st || st.over) break;
    seen.add(st.id); await pause(60);
    for (const r of st.rows) { if (r.state !== "wait") continue; offered.push(r.itemName); if (r.opts) opts.push(...r.opts); if (!use.includes(r.itemName)) await click(st, "rxPass", r.i); }
    for (const r of st.rows) if (r.state === "wait" && use.includes(r.itemName)) await click(st, "rxUse", r.i, r.opts ? 0 : undefined);
    await pause(60);
    if (live().find(s => s.id === st.id)?.ready) await click(st, "rxBegin", -1);   // two on the stack: the GM begins
  }
  await run;
  const card = K.messages.find(m => m.id === msg.id) ?? msg;
  return { offered, opts, html: RP.hostedOf(card).map(s => RP.reportHtml(s, { open: true })).join(" "), card };
}

console.log("--- 1. The setting: its words, its editor, its check");
const base = { reaction: true, reactionKind: "interrupt", reactsTo: "target", trigger: { moment: "damage", when: ["target:ally"] } };
check("in words", R.heldLessW({ heldLess: 5 }) === "The damage is 5 less (minimum 0)" && R.heldLessW({ heldLess: 3, heldDamage: "shareHalfUnresisted" }) === "Your part is 3 less (minimum 0)");
const issues = s => R.itemIssueList({ ...base, ...s }, { host: "action" }).filter(x => x.at === "heldLess").map(x => x.text);
check("an Interrupt at the damage may have it; a Trigger, another moment or a wrong number is said", !issues({ heldLess: 5 }).length && issues({ heldLess: 5, reactionKind: "trigger" }).length === 1 && issues({ heldLess: 5, trigger: { moment: "actionUse" } }).length === 1 && issues({ heldLess: -2 }).length === 1);
const html = RX.reactionHtml({ ...base, heldLess: 5 }), none = RX.reactionHtml({ ...base, heldLess: 0 });
check("the sheet has its line, and none at 0", /the damage is 5 less/.test(html) && !/less \(minimum/.test(none));
check("added, set and removed", JSON.stringify([RX.reactionEdit(base, { fr: "addpart", part: "heldLess" }, {}), RX.reactionEdit(base, { fr: "set", f: "heldLess", v: "8" }, {}), RX.reactionEdit(base, { fr: "rmpart", part: "heldLess" }, {})]) === '[{"system.heldLess":"3"},{"system.heldLess":"8"},{"system.heldLess":""}]');
const B = (l, m = 0) => ({ B: { l, n: 0 }, M: { l: m, n: 0 } }), low = (a, l, f) => { const off = MO.lowerHeld(a, l, f).map(x => x.v); return [a.B.l, a.M.l, ...off].join(); };
check("two add up; never below 0; the pool chosen goes first", low(B(20), [{ n: 5 }, { n: 8 }]) === "7,0,5,8" && low(B(3), [{ n: 5 }]) === "0,0,3" && low(B(4, 4), [{ n: 5 }], "M") === "3,0,5");

console.log("--- 2. Stone Aegis");
await kae.update({ "system.magic": { paths: { fire: 1, earth: 1, death: 1 }, schools: { evocation: 1, abjuration: 1 } } });
await K.learn(kae, "Stone Aegis"); await reset();
let r = await hit([dur], 15, ["Stone Aegis"]);
check("offered when the orc's Strike would damage Durgan; 15 is 10", r.offered.includes("Stone Aegis") && lost(dur) === 10, { offered: r.offered, dur: lost(dur) });
check("the report says 5 off", /takes <span class="dmg">10<\/span>, not 15/.test(r.html) && /&minus;5|−5/.test(r.html), r.html.slice(0, 600));
await reset(); r = await hit([dur], 15, []); check("passed: all 15", lost(dur) === 15, lost(dur));
await reset(); await dur.update({ "system.guard": 6 }); r = await hit([dur], 15, ["Stone Aegis"]);
check("before the Guard: 15 - 5 - 6 = 4, the Guard gone", lost(dur) === 4 && !dur.system.guard, { dur: lost(dur), guard: dur.system.guard });
await reset(); r = await hit([dur], 3, ["Stone Aegis"]); check("3 damage: 0", lost(dur) === 0, lost(dur));
await reset(); r = await hit([dur], 15, ["Stone Aegis"], { strike: false }); check("no [Strike]: not offered", !r.offered.includes("Stone Aegis") && lost(dur) === 15, r.offered);
await reset(); await ave.setFlag("twod12", "quarry", { uuid: orc.token.uuid, name: orc.name, kind: "judge" });
r = await hit([dur], 15, ["Stone Aegis", "Shield of Faith"]);
check("with Shield of Faith: 4 and 5 less: 6", r.offered.includes("Shield of Faith") && lost(dur) === 6, { offered: r.offered, dur: lost(dur) });
await reset(); r = await hit([dur, ave], 15, ["Stone Aegis"]);
check("two creatures hit: its user picks one, and sees 15 become 10 (Aveline: her Resistance Slash 2)", r.opts.some(o => o.held === 15 && o.after === 10) && [lost(dur), lost(ave)].sort((x, y) => x - y).join() === "10,13", { opts: r.opts, dur: lost(dur), ave: lost(ave) });

console.log("--- 3. Death's Reprieve");
await K.learn(kae, "Death's Reprieve"); await reset();
const pool = dur.system.pool ?? dur.system.health?.max;
r = await hit([dur], 10, ["Death's Reprieve"]); check("not offered while Durgan would stay up", !r.offered.includes("Death's Reprieve") && lost(dur) === 10, r.offered);
await reset(); await dur.update({ "system.damage.bodyLethal": pool - 5 });
r = await hit([dur], 10, ["Death's Reprieve"]);
check("offered when 10 would take Durgan Down; 2 land and Durgan stays up", r.offered.includes("Death's Reprieve") && lost(dur) === pool - 3, { offered: r.offered, dur: lost(dur), pool });

await reset(); await dur.update({ "system.damage.bodyLethal": pool - 5, "system.guard": 4 });
r = await hit([dur], 12, ["Death's Reprieve"]);
check("before the Guard: 12 - 8 = 4, all of it on the Guard 4", r.offered.includes("Death's Reprieve") && lost(dur) === pool - 5 && !dur.system.guard, { dur: lost(dur), pool, guard: dur.system.guard });
await reset(); await dur.update({ "system.damage.bodyLethal": pool - 2, "system.guard": 6 });
r = await hit([dur], 10, ["Death's Reprieve"]);
check("10 - 8 = 2: the Guard keeps 4", lost(dur) === pool - 2 && dur.system.guard === 4, { dur: lost(dur), guard: dur.system.guard });
await reset(); await dur.update({ "system.damage.bodyLethal": pool - 2, "system.guard": 6 });
r = await hit([dur], 10, []);
check("passed: the Guard takes 6, 4 land and Durgan is Down", lost(dur) === pool + 2 && !dur.system.guard, { dur: lost(dur), pool, guard: dur.system.guard });
check("Interpose's swap is a button", /@Swap\[\]\{swap squares\}/.test(K.rawItem("Interpose", "actions").system.versions[0].effects));

const cutOf = (heldLess, powerMod) => MO.heldLessOf({ system: { heldLess }, actor: { type: "character", system: { powerMod } } });
check("v0.1.87: a formula reads its user's Power (Shield of Faith): 2, 4, 6; a number as before; unset 0", cutOf("2 + @self.pow", 0) === 2 && cutOf("2 + @self.pow", 2) === 4 && cutOf("2 + @self.pow", 4) === 6 && cutOf("5", 4) === 5 && cutOf("", 4) === 0, [0, 2, 4].map(n => cutOf("2 + @self.pow", n)));
check("in words, and a formula that can't be read is said", /2 \+ .*Power Modifier.* less/.test(R.heldLessW({ heldLess: "2 + @self.pow" })) && !issues({ heldLess: "2 + @self.pow" }).length && issues({ heldLess: "2 + @self.nope" }).length === 1, [R.heldLessW({ heldLess: "2 + @self.pow" }), issues({ heldLess: "2 + @self.nope" })]);

console.log("--- 4. Hearthward");
await reset(); for (const a of [dur, ave]) { await E.applyEffects([K.item("Hearthward (Boon)", "effects").uuid], [a.uuid], E.originInfo(ave.uuid)); await ST.refreshKnown(a); }
check("each creature in it has Hearth's Warmth", [dur, ave].every(a => K.own(a, "Hearth's Warmth", "action")));
r = await hit([dur], 15, ["Hearth's Warmth"]); check("15 is 10", r.offered.includes("Hearth's Warmth") && lost(dur) === 10, { offered: r.offered, dur: lost(dur) });
r = await hit([dur], 15, ["Hearth's Warmth"]); check("once: the second hit is whole", lost(dur) === 25, { offered: r.offered, dur: lost(dur) });
r = await hit([ave], 15, ["Hearth's Warmth"]); check("each has its own (Aveline: 15 - 2 - 5)", lost(ave) === 8, lost(ave));
for (const a of [dur, ave]) { for (const e of [...a.effects]) if (/Hearthward/.test(e.name)) await e.delete(); await ST.refreshKnown(a); }
check("out of it, the card is gone", !K.own(dur, "Hearth's Warmth", "action"));
done();
