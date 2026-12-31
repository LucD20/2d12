// Run with: node tools/tests/run.mjs t807
// The fixes after the level 2 review: a Split Action's named Defense and its Power mode's Distance (Tempest Strike, Rime Strike); a Reaction whose Surge
// can't be paid isn't offered, and no Setup is made for it (Cleave Through); an NPC that goes Down dies whatever ran out first; a Setup's movement that
// can't be made (setup.mjs asks by itself); an Effect written after a movement in a Tier, and an Effect's name on what a Save gave.
import { bench, check, done, pause, F } from "./checklist/_x-d.mjs";
const T = await bench(), K = T.K, CF = await K.mod("config"), MO = await K.mod("moment"), S = await K.mod("setup"), IN = await K.mod("inline"), FL = await K.mod("flanking"), EN = await K.mod("engaged"), ME = await K.mod("mark"), PR = await K.mod("price");
const ave = K.actor("Aveline (level 2)"), tha = K.actor("Thaugrim (level 2)"), durnik = K.actor("Durnik Hearthguard (level 2)"), orc = K.actor("Orc Warrior"), two = K.actor("Orc Warrior", { name: "Orc Two" }), priest = K.actor("Ash Priest");
await T.fight([ave, 5, 5], [tha, 5, 9], [durnik, 9, 9], [orc, 6, 5], [two, 6, 9], [priest, 9, 5]);
const mine = async who => { for (let i = 0; i < 12 && game.combat.combatant?.actor !== who; i++) await T.end(); };
const fresh = async a => { for (const c of game.combat.combatants) await c.setFlag(F, "ap", 6); await a.unsetFlag(F, "usage"); await a.update({ "system.surge": 6 }); };
const own = async (a, name) => { if (![...a.items].some(i => i.name === name)) await a.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(x => x.name === name))]); return K.own(a, name, "action"); };

console.log("--- 1 and 2. A Split Action's Defense and Distance");
await mine(ave);
const roll = async (name, mode) => { await fresh(ave); T.aim(ave, orc); let win = ""; const r = await T.use(ave, name, async w => { await T.unfold(w); win = K.text(w.element.innerHTML); await T.roll(w, 2); }, {}, async q => T.press(T.button(new RegExp(`${mode} mode`, "i"), q.element))); return { win, card: r.msgs.map(m => K.text(m.content)).join(" || "), vs: r.msgs.map(m => m.getFlag(F, "cc")).filter(Boolean).map(c => [c.vsLabel ?? c.vs ?? c.defense, c.rows?.[0]?.dc ?? c.dc]) }; };
await own(ave, "Tempest Strike"); await own(ave, "Rime Strike");
const words = n => CF.vsText(K.own(ave, n, "action").system);
check("the HUD's and the sheet's words", words("Tempest Strike") === "AD" && words("Rime Strike") === "AD (Weapon mode) or WD (Power mode)", [words("Tempest Strike"), words("Rime Strike")]);
await orc.update({ "system.ward.value": 4 });
for (const [name, mode, vs, dist] of [["Tempest Strike", "weapon", "Armor", "Weapon"], ["Tempest Strike", "power", "Armor", "Reach"], ["Rime Strike", "weapon", "Armor", "Weapon"], ["Rime Strike", "power", "Ward", "Reach"]]) {
  const r = await roll(name, mode);
  check(`${name}, ${mode}: against ${vs}, Distance ${dist}, in the window; the roll too`, r.win.includes(`vs. ${vs} Defense`) && r.win.includes(`Distance: ${dist}`) && new RegExp(`vs ${vs[0]}D \\d`).test(r.card) && !/out of range/.test(r.win), r);
}
const away = async (x, y) => orc.token.update({ x: x * 100, y: y * 100 }, { twod12Move: "undo" });
await away(9, 5); let far = await roll("Tempest Strike", "power"); check("four squares away, Power mode: the window says it is out of range", /out of range/.test(far.win) && /your Reach is 1/.test(far.win), far.win); await away(6, 5);

console.log("--- 3. A Reaction whose Surge can't be paid");
const why = async (a, name, surge) => { await fresh(a); await a.update({ "system.surge": surge }); return MO.blockedWhy(a, await own(a, name)); };
for (const [a, name] of [[tha, "Cleave Through"], [durnik, "Interpose"], [ave, "Defy"]]) if (K.raw.actions.some(x => x.name === name)) { const w = [await why(a, name, 0), await why(a, name, 3)]; check(`${name}: with 0 Surge, then 3`, w[0] === "needs 1 Surge" && w[1] === "", w); } else console.log(`(no ${name})`);
await fresh(tha); await tha.update({ "system.surge": 0 });
const fake = (...vs) => ({ name: "Test", system: { traits: new Set(["strike"]), versions: vs } });
const short = (...vs) => vs.map(v => PR.surgeShort(tha, fake(v), { ap: 0, surge: 0, ...v }));
check("no Surge asked: 0; X counts at its least; an NPC with no Surge pays none", JSON.stringify([short({}, { surge: 2 }, { surge: 1, chooseX: true }), PR.surgeShort(orc, fake({ surge: 2 }), { ap: 0, surge: 2 })]) === "[[0,2,1],0]", short({}, { surge: 2 }, { surge: 1, chooseX: true }));
const two2 = structuredClone(K.raw.actions.find(x => x.name === "Cleave Through")); two2.name = "Two Prices"; two2.system.versions = [two2.system.versions[0], { ...structuredClone(two2.system.versions[0]), surge: 0 }];
await tha.createEmbeddedDocuments("Item", [two2]); check("one Version is free: it can be used", (await MO.blockedWhy(tha, K.own(tha, "Two Prices", "action"))) === "", await MO.blockedWhy(tha, K.own(tha, "Two Prices", "action")));
const warned = []; const W = ui.notifications.warn; ui.notifications.warn = m => { warned.push(String(m)); };
await mine(tha); await fresh(tha); await tha.update({ "system.surge": 0 }); T.aim(tha, two);
let bar = false; const run = T.use(tha, "Cleave Through", w => T.roll(w), {}).catch(() => {}); for (let i = 0; i < 40 && !bar; i++) { await pause(10); bar = !!T.bar(); } if (bar) await T.press(T.button(/Cancel/, T.bar())); await run;
const cb = game.combat.combatants.find(c => c.actor === tha);
check("used all the same: refused before its Advance is given", !bar && !(Number(cb.getFlag(F, "freeMove")) > 0) && warned.some(w => /needs 1 Surge \(has 0\)/.test(w)), { bar, warned });
ui.notifications.warn = W;

console.log("--- 4. An NPC that goes Down");
const st = a => ["dead", "unconscious"].filter(k => a.statuses.has(k)).join("+");
const reset = async a => { for (const k of ["dead", "unconscious"]) if (a.statuses.has(k)) await a.toggleStatusEffect(k, { active: false }); await a.update({ "system.damage": { bodyLethal: 0, bodyNonlethal: 0, mindLethal: 0, mindNonlethal: 0 } }); await pause(30); };
const DM = await K.mod("damage"), pool = priest.system.pool; await reset(priest);
await ME.setQuarry?.(ave, priest.token); if (!ME.quarryOf(ave)) await ave.setFlag(F, "quarry", { uuid: priest.token.uuid, name: priest.name, kind: "quarry" });
const could = [FL.threatProfile(priest).max > 0, EN.canBeEngaged(priest.token)];
await DM.applyToActor(priest, { B: { l: 0, n: 0 }, M: { l: priest.system.resolve, n: 0 } }, {}); await pause(40); const first = [priest.system.strained, st(priest)];
await DM.applyToActor(priest, { B: { l: 0, n: 0 }, M: { l: pool, n: 0 } }, {}); await pause(120);
check("Resolve ran out first, more Lethal: Dead", first[0] && !first[1] && priest.system.dominant === "Mind" && st(priest) === "dead", [first, priest.system.dominant, st(priest)]);
check("it threatens nobody, can't be Engaged, and the mark on it ended", could.every(Boolean) && FL.threatProfile(priest).max === 0 && !EN.canBeEngaged(priest.token) && !ME.quarryOf(ave), [could, FL.threatProfile(priest), ME.quarryOf(ave)]);
check("no flag and no line that says it breaks", priest.getFlag(F, "broke") === undefined && !K.messages.some(m => /breaks: the GM/.test(K.text(m.content))), priest.flags?.[F]);
await reset(priest); await priest.update({ "system.damage.mindNonlethal": pool + 1 }); await pause(60); const slept = st(priest);
await priest.update({ "system.damage.mindLethal": pool + 5 }); await pause(60);
check("more Nonlethal: Unconscious; then more Lethal while Down: decided again, Dead", slept === "unconscious" && /dead/.test(st(priest)), [slept, st(priest)]);
await reset(priest); let asks = 0; const answer = async k => { const w = await T.until(() => T.windows().find(x => /: Down$/.test(x.title)), 600); if (!w) return; asks++; await T.press(T.button(k, w.element), undefined, 80); };
let u = priest.update({ "system.damage": { mindLethal: pool, mindNonlethal: pool } }); await answer(/It falls Unconscious/); await u; await pause(80); const tie = st(priest), n1 = asks;
await priest.update({ name: priest.name }); await answer(/It dies/); const n2 = asks;
u = priest.update({ "system.damage": { mindLethal: pool + 2, mindNonlethal: pool + 2 } }); await answer(/It dies/); await u; await pause(80);
check("a tie: the GM's choice; asked again only when it takes damage", tie === "unconscious" && n1 === 1 && n2 === 1 && asks === 2 && /dead/.test(st(priest)), [tie, n1, n2, asks, st(priest)]);

console.log("--- 7. A Setup's movement you must make, and can't");
const setup = { name: "Shot", system: { setup: "You must @Move[advance|distance:2|must:yes]{Advance 2}." } };
for (const [how, cond] of [["Immobilized", true], ["free to move", false]]) {
  if (cond) await tha.toggleStatusEffect("immobilized", { active: true });
  let err = "", r = null; try { r = await S.runSetup(tha, setup, tha.token.object, { handleMove: async () => false, finish: async () => {}, dialog: async () => "go", setLog: () => {}, stops: () => 0 }); } catch (e) { err = String(e); }
  check(`${how}, no movement made: the Action is ${cond ? "" : "not "}disrupted`, !err && !!r.disrupted === cond, err || r);
  if (cond) await tha.toggleStatusEffect("immobilized", { active: false });
}

console.log("--- 8 and 9. An Effect after a movement; its name");
const item = [...(K.raw.effects ?? [])].find(e => e.name === "Thrown Off (Banes)"), uuid = `Compendium.twod12.effects.Item.${item?._id}`;
const chip = `@Effect[${uuid}|who:targets|value:2]`, nn = a => [...a.effects].filter(e => /Thrown Off/.test(e.name)).length;
const clean = async () => { for (const e of [...two.effects]) await e.delete(); };
check("read once, on an attack's Tier and on a Save's", IN.tierMoveThen(`@Move[pushed|distance:1], then ${chip}`).conds.join() === chip && !IN.tierEffectChips(`@Move[pushed|distance:1], then ${chip}`).length && IN.saveTierChips(`@Move[pushed|distance:1], then ${chip}`).join() === chip);
await clean(); await two.token.update({ x: 600, y: 600 }, { twod12Move: "undo" }); const moved = IN.runTierMove(`@Move[pushed|distance:1], then ${chip}{2 Banes}.`, { targets: [{ uuid: two.token.uuid, name: two.name }], actor: ave }); await pause(200); await T.map(7.5, 7.5); await Promise.race([moved, pause(3000)]);
check("an attack's Tier: the target has it, once; its user doesn't", nn(two) === 1 && !nn(ave), [nn(two), nn(ave)]);
await clean(); const gave = await IN.giveSaveTier({ tiers: { t1: `The target must @Move[evade|distance:1]; otherwise ${chip}.` }, actorUuid: ave.uuid, source: "Test" }, 1, two); await pause(60);
check("a Save's Tier: the same, and its name is the item's", nn(two) === 1 && !nn(ave) && gave.chips.join() === "Thrown Off (Banes) 2", [nn(two), nn(ave), gave]);
check("no error on the way", !T.errors.length, T.errors);
done();
