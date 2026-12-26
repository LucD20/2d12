// Run with: node tools/tests/run.mjs t751 (build the packs first)
// v0.1.3 (the Effects review): the homebrew recipes of foundry/effects-recipes.md, the seed of the guide Lucas wants later. Read from the file itself:
// each passes the check with no issue, its "Reads" line is what the sheet says today, and it does in play what its title promises (the real readers,
// on the compendium's creatures). A recipe that stops working stops the release.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim, actionOf } from "./checklist/_kit-chain.mjs";
import { fight, endTurn, pause, until } from "./checklist/_b-table.mjs";
import { recipes, saidOf } from "./_recipes.mjs";
const H = await homebrew(), { K, R, E } = H; await winKit();
(await K.mod("mapfacts")).registerMapFacts();
const [AU, AT, BO, CD, CR, D, HK, M, MV, RQ, SP, C, IN, SN] = await Promise.all(["aura", "automation", "bonus", "ccdamage", "condrules", "defense", "hooks", "moment", "move", "rulequery", "speedmods", "combat", "inline", "senses"].map(m => K.mod(m)));
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const LIST = recipes(), ran = new Set();

console.log("--- every recipe: no issue, and its sentence is the one in the file");
for (const r of LIST) {
  const issues = [r, ...r.also].flatMap(x => R.itemIssues(x.sys, { host: x.host })), said = [saidOf(R, r).join(" / "), ...r.also.map(a => `${a.name}: ${saidOf(R, a).join(" / ")}`)].join(" / ");
  check(`R${r.n} ${r.title}`, r.sys && !issues.length && said === r.reads, { issues, said });
}

/** The recipe's data with its placeholders ("Item.maul") as real items of the world. */
const world = {};
const real = v => (Array.isArray(v) ? v.map(real) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, real(x)])) : typeof v === "string" && world[v] ? world[v] : v);
const R_ = n => LIST.find(r => r.n === n), sysOf = n => { ran.add(n); return real(structuredClone(R_(n).sys)); };
const fx = (n, name, over = {}) => H.effect(name, [], { ...sysOf(n), ...over });
const names = a => a.effects.map(e => e.name).join(", ") || "none";
const boons = (a, traits, at = []) => E.modifierList(a, new Set([...traits, "__action"]), [at].flat()).filter(m => m.match && /^HB/.test(m.name)).map(m => `${(Number(m.boons) || 0) - (Number(m.banes) || 0)}${m.favored ? " Favored" : ""}${m.doomed ? " Doomed" : ""}`).join(", ") || "none";
const dice = (a, traits, tier, target, o = {}) => BO.collectBonuses(a, new Set(traits), tier, { target, mod: 3, ...o }).filter(x => /^HB/.test(x.effect)).map(x => [x.dmg, x.sub].filter(Boolean).join(" ") || x.effects?.map(e => e.name).join() || Object.keys(x).join()).join(" + ") || "none";
let hooks = false;
const scene = async (...list) => { const as = list.map(n => K.actor(n)); K.stage(...as.map((a, i) => [a, i, 0])); const c = await fight(K, as, { hooks }); for (const x of c.combatants) await x.setFlag("twod12", "ap", 9); return [...as, c]; };
const P = a => ({ actor: a, token: a.token.object ?? a.token, at: a.token.object ?? a.token });
/** Who goes off at this event: "Riposte on Orc Warrior". */
const goes = async ev => { const o = await M.collectTriggered(ev); return o.rows.map(r => `${r.item.name} on ${r.target.actor.name}`).join("; ") || "nothing"; };
const said = (from, re) => K.messages.slice(from).filter(m => re.test(m.content ?? "")).length;

console.log("--- what they do in play");
{ // R1, R26: Auras
  const [ot, , ] = await scene("Orc Warrior", "Goblin Sneak"), size = () => AU.sourcesOf([{ id: "w", actor: ot, document: ot.token }]).filter(s => s.token.id === "w").map(s => s.aura.size).join();
  world["Item.goaded"] = H.effect("HB Goaded", []).uuid;
  const f = H.own(ot, "feature", "HB Warlord", sysOf(1)), well = size(); await K.hurt(ot, "bloodied");
  check("R1 healthy: Aura 2; Bloodied: Aura 4", well === "2" && size() === "4", [well, size()]); ot.items.delete(f.id);
  H.own(ot, "feature", "HB Mire", sysOf(26)); const low = size(); await ot.update({ "system.level": 5 }); ot.prepare();
  check("R26 1 + its Stage: 1 at level 1, 2 at level 5", low === "1" && size() === "2", [low, size(), ot.system.stage]);
}
{ // R3, R24: a boss's shell; Fire Resistance with Guard
  const [orc] = await scene("Orc Warrior", "Kaela (level 1)"), mods = a => { const m = CD.dmgModsOf(a); return `immune ${m.immune.join() || "-"}, weak Co ${m.weak.Co ?? 0}`; }, ap = a => C.quickenedApOf?.(a);
  H.own(orc, "feature", "HB Shell", sysOf(3)); const well = mods(orc); await K.hurt(orc, "bloodied");
  check("R3 healthy: immune to Fire; Bloodied: Cold Weakness 5 instead", well === "immune Fi, weak Co 0" && mods(orc) === "immune -, weak Co 5", [well, mods(orc)]);
  const [, me] = await scene("Orc Warrior", "Kaela (level 1)"); H.own(me, "feature", "HB Ember Shell", sysOf(24)); const fire = () => CD.dmgModsOf(me).resist.Fi ?? 0, had = fire();
  await me.update({ "system.guard": 4 }); check("R24 no Guard: none; with Guard: 2 + Power", had === 0 && fire() === 2 + me.system.powerMod, [had, fire(), me.system.powerMod]);
}
{ // R4, R21: after an Action
  const [me, orc, c] = await scene("Kaela (level 1)", "Orc Warrior");
  H.own(me, "feature", "HB Blood Magic", sysOf(4)); const n = K.messages.length, act = (name, traits) => H.own(me, "action", name, { traits, versions: [{ ap: 1 }] });
  await AT.applyAfterActionDamage(me, act("HB Ember", ["spell"]), 1, { combat: c }); const spell = said(n, /1d4/), at = K.messages.length; await AT.applyAfterActionDamage(me, act("HB Cut", ["strike"]), 1, { combat: c });
  check("R4 a spell costs its caster 1d4; a Strike doesn't", spell === 1 && !said(at, /1d4/), [spell, said(at, /1d4/)]);
  const [th] = await scene("Thaugrim (level 1)", "Orc Warrior"), fury = H.effect("HB Fury", [], real(structuredClone(R_(21).also[0].sys))); world["Item.fury"] = fury.uuid;
  H.own(th, "feature", "HB Fury Engine", sysOf(21)); const slash = H.own(th, "action", "HB Slash", { traits: ["strike"], versions: [{ ap: 1 }] });
  for (let i = 0; i < 7; i++) await AT.applyAfterActionMoments(th, slash, 1, { combat: game.combat });
  check("R21 seven Strikes: Fury 5; 5 Boons on Reckless Blow, none on another Strike", th.effects.find(e => /^HB Fury/.test(e.name))?.flags.twod12.value === 5 && boons(th, ["strike", "__name:reckless-blow"]) === "5" && boons(th, ["strike", "__name:hb-slash"]) === "none", [names(th), boons(th, ["strike", "__name:reckless-blow"])]);
}
{ // R5: an AP cost
  const [th] = await scene("Thaugrim (level 1)", "Orc Warrior"), cleave = H.own(th, "action", "Cleave", { traits: ["strike"], versions: [{ ap: 2 }] }); H.own(th, "talent", "HB Cornered", sysOf(5));
  const v = cleave.system.versions[0], well = HK.effectiveAp(th, cleave, v); await K.hurt(th, "bloodied");
  check("R5 Cleave costs 2 AP; Bloodied: 1", well === 2 && HK.effectiveAp(th, cleave, v) === 1, [well, HK.effectiveAp(th, cleave, v)]);
}
{ // R6, R25: Defenses and Speed; one stance at a time, a toggle
  const [orc, me] = await scene("Orc Warrior", "Kaela (level 1)"); await H.put(orc, fx(6, "HB Unravel"), me, { value: 3 });
  check("R6 at 3: -3 to its Mind Defense", D.defenseBonus(orc, "mind", new Set()).total === -3, D.defenseBonus(orc, "mind", new Set()));
  const stance = fx(25, "HB Iron Stance"), other = fx(25, "HB Wind Stance"), sp = () => SP.applySpeedMods(me, 6);
  const armor = () => D.defenseBonus(me, "armor", new Set()).total, was = [armor(), sp()]; await H.put(me, stance, me);
  check("R25 +1 Armor, 1 less Speed", armor() === was[0] + 1 && sp() === was[1] - 1, [was, armor(), sp()]);
  await H.put(me, other, me); check("R25 the second stance ends the first", names(me).includes("HB Wind Stance") && !names(me).includes("HB Iron Stance"), names(me));
  await H.put(me, other, me); check("R25 used again: over", !/HB/.test(names(me)), names(me));
}
{ // R7, R8, R16, R17, R20: Reactions and Features that go off by themselves
  const [me, ally, orc] = await scene("Kaela (level 1)", "Durgan (level 1)", "Orc Warrior"); await orc.token.update?.({ disposition: -1 });
  const own = (n, name) => H.own(me, "action", name, { frequency: "atwill", ...sysOf(n) }), hit = (to, traits, o = {}) => ({ moment: "damage", user: P(orc), targets: [P(to)], source: { traits, direct: true }, ...o });
  world["Item.second-wind"] = H.effect("HB Second Wind", []).uuid; world["Item.avenge-me"] = H.effect("HB Avenge Me", []).uuid;
  let i = own(7, "HB Bodyguard"); check("R7 offered for an ally, not for yourself", await goes(hit(ally, ["strike"], { point: "interrupt" })) === "HB Bodyguard on Durgan (level 1)" && await goes(hit(me, ["strike"], { point: "interrupt" })) === "nothing", await goes(hit(ally, ["strike"], { point: "interrupt" }))); me.items.delete(i.id);
  const at = o => ({ point: "trigger", ...o });
  i = own(8, "HB Thorns"); check("R8 a Melee hit: on the attacker; a Ranged one: nothing", await goes(at(hit(me, ["melee", "strike"]))) === "HB Thorns on Orc Warrior" && await goes(at(hit(me, ["ranged", "strike"]))) === "nothing", await goes(at(hit(me, ["melee", "strike"])))); me.items.delete(i.id);
  i = own(16, "HB Grit"); const becomes = (w, who = me) => at({ moment: "stateChange", user: P(orc), targets: [{ ...P(who), becomes: new Set([w]) }] });
  check("R16 you become Bloodied: on you; Strained, or an ally: nothing", await goes(becomes("bloodied")) === "HB Grit on Kaela (level 1)" && await goes(becomes("strained")) === "nothing" && await goes(becomes("bloodied", ally)) === "nothing", await goes(becomes("bloodied"))); me.items.delete(i.id);
  i = own(17, "HB Avenge"); check("R17 you take damage: it goes off", /HB Avenge/.test(await goes(at(hit(me, ["strike"])))) && await goes(at(hit(ally, ["strike"]))) === "nothing", await goes(at(hit(me, ["strike"])))); me.items.delete(i.id);
  own(20, "HB Riposte"); const roll = t => at({ moment: "actionRoll", user: P(orc), targets: [{ ...P(me), tier: t }], action: { traits: ["melee", "strike"], tier: t } });
  check("R20 a Tier 1 Melee Strike: offered; Tier 2: not", await goes(roll(1)) === "HB Riposte on Orc Warrior" && await goes(roll(2)) === "nothing", [await goes(roll(1)), await goes(roll(2))]);
}
{ // R9: Bear Form
  const [me] = await scene("Thaugrim (level 1)", "Orc Warrior"); world["Item.maul"] = H.own(me, "action", "HB Maul Source", { traits: ["melee", "strike", "unarmed"], versions: [{ ap: 1 }] }).uuid;
  const body = me.system.attributes.body, bear = fx(9, "HB Bear Form"), why = t => !!CR.useBlockedWhy(me, { traits: new Set(t) }); await H.put(me, bear, me); me.prepare();
  check("R9 Body 1 higher, no spells or weapons, unarmed is free", me.system.attributes.body === body + 1 && why(["spell"]) && why(["weapon", "strike"]) && !why(["strike", "unarmed"]), [body, me.system.attributes.body, why(["spell"]), why(["strike", "unarmed"])]);
  await H.put(me, bear, me); me.prepare(); check("R9 used again: over", me.system.attributes.body === body && !why(["spell"]), names(me));
}
{ // R10, R22: Folks
  const [me] = await scene("Kaela (level 1)", "Orc Warrior"); H.own(me, "folk", "HB Fey", sysOf(10)); check("R10 Difficult Terrain costs nothing more", MV.ignoresDtAlways(me));
  H.own(me, "folk", "HB Mole", sysOf(22)); check("R22 Tremorsense 6", SN.actorOtherSenses(me).some(s => /Tremorsense/.test(s.name) && s.range === 6), SN.actorOtherSenses(me));
}
{ // R11, R12, R13: a ring, silence, a stun
  const [me, orc] = await scene("Kaela (level 1)", "Orc Warrior"); const ring = H.own(me, "gear", "HB Ring", { ...sysOf(11), inUse: true });
  check("R11 1 Boon on Strikes, 1 Bane on Saves", boons(me, ["strike"], orc) === "1" && boons(me, ["__save"], orc) === "-1", [boons(me, ["strike"], orc), boons(me, ["__save"], orc)]); me.items.delete(ring.id);
  await H.put(orc, fx(12, "HB Silence"), me); const why = t => !!CR.useBlockedWhy(orc, { traits: new Set(t) }), e = orc.effects.find(x => x.name === "HB Silence");
  check("R12 no spells, Strikes are free, a Mind Save at its turn's end", why(["spell"]) && !why(["strike"]) && e.flags.twod12.ends.save.attribute === "mind", e.flags.twod12.ends); await e.delete();
  await H.put(orc, fx(13, "HB Stun"), me); check("R13 no Action at all", why(["strike"]) && why(["basic"]) && why([]), [why(["strike"]), why([])]);
}
{ // R14, R15, R18: a taunt, a mark, the next Strike
  const [me, ally, orc] = await scene("Kaela (level 1)", "Durgan (level 1)", "Orc Warrior"); await H.put(orc, fx(14, "HB Taunt"), me);
  check("R14 2 Banes against another creature, none against the taunter", boons(orc, ["strike"], ally) === "-2" && boons(orc, ["strike"], me) === "none", [boons(orc, ["strike"], ally), boons(orc, ["strike"], me)]);
  await H.put(orc, fx(15, "HB Hex"), me); check("R15 1d6 Psychic from its owner alone, on Tier 2 or 3", dice(me, ["strike"], 2, orc) === "1d6 Ps" && dice(ally, ["strike"], 2, orc) === "none" && dice(me, ["strike"], 1, orc) === "none", [dice(me, ["strike"], 2, orc), dice(ally, ["strike"], 2, orc)]);
  await H.put(orc, fx(18, "HB Opening"), me); check("R18 Favored for a Strike, not for a spell", /Favored/.test(boons(ally, ["strike"], orc)) && !/Favored/.test(boons(ally, ["spell"], orc)), [boons(ally, ["strike"], orc), boons(ally, ["spell"], orc)]);
}
{ // R19, R29: more damage
  const [me, orc] = await scene("Durgan (level 1)", "Orc Warrior"); H.own(me, "talent", "HB Turning", sysOf(19)); const well = dice(me, ["divine"], 2, orc); await orc.update({ "system.tags": ["undead"] }); orc.prepare();
  check("R19 1d8 Holy more against the Undead", well === "none" && dice(me, ["divine"], 2, orc) === "1d8 Ho", [well, dice(me, ["divine"], 2, orc)]);
  const dirk = () => structuredClone(K.item("Dirk", "weapons").system), blade = H.own(me, "weapon", "HB Frost Blade", { ...dirk(), ...sysOf(29), wielded: true }), club = H.own(me, "weapon", "HB Club", { ...dirk(), wielded: true });
  const w = (it, tier, o = {}) => dice(me, ["strike", `__weapon:${it.id}`], tier, orc, o);
  check("R29 1d4 Cold with the blade, nothing with another weapon", w(blade, 2) === "1d4 Co" && w(club, 2) === "none", [w(blade, 2), w(club, 2)]);
}
{ // R23: a ward
  const [me, ally] = await scene("Kaela (level 1)", "Durgan (level 1)"); await H.put(ally, fx(23, "HB Bulwark"), me); await pause(20);
  const g = RQ.guardSourcesOf?.(ally) ?? ally.effects.filter(e => e.flags.twod12.guardLeft !== undefined).map(e => e.flags.twod12.guardLeft);
  check("R23 Guard 5 + its caster's Power", JSON.stringify(g).includes(String(5 + me.system.powerMod)) || ally.system.guard === 5 + me.system.powerMod, { g, guard: ally.system.guard, pow: me.system.powerMod, flags: ally.effects.map(e => e.flags.twod12) });
}
{ // R27, R28: areas
  const z = n => R.normZone(sysOf(n).zone), t = z(27), s = z(28), reach = (row, o) => !!R.rowReaches(row, { originDisposition: 1, ...o });
  check("R27 a Trail that burns others, not its user", t.shape === "trail" && reach(t.inside[0], { disposition: -1 }) && !reach(t.inside[0], { isOrigin: true }));
  check("R28 allies and its caster heal, enemies don't; enemies see it Obscured", reach(s.inside[0], { disposition: 1 }) && reach(s.inside[0], { isOrigin: true }) && !reach(s.inside[0], { disposition: -1 }) && reach(s.inside[1], { disposition: -1 }));
}
{ // R2: a bomb at the turn's end (with the fight's own hooks)
  hooks = true; (await K.mod("conditions")).registerConditionRules();
  const [me, orc, c] = await scene("Kaela (level 1)", "Orc Warrior"); await H.put(orc, fx(2, "HB Charge"), me);
  await endTurn(c); const n = K.messages.length; await endTurn(c); await until(() => said(n, /cc-dmg/));
  const card = K.messages.slice(n).find(m => /cc-dmg/.test(m.content ?? "")), comp = card?.flags.twod12.ccDmg.groups[0].comps[0];
  check("R2 at the end of the orc's turn, 4d6 Fire, once", said(n, /cc-dmg/) === 1 && comp.sub === "Fi" && /4d6/.test(comp.formula), comp ?? K.messages.slice(n).map(m => String(m.content).slice(0, 200)));
}
{ // the other half of a title (Reviewer B): R3's AP, R9's size and Maul, R14's way out, R15's one at a time and its owner's fall, R18's "next", R22's ground, R29's Critical
  const [orc, , c] = await scene("Orc Warrior", "Kaela (level 1)"), cb = c.combatants.find(x => x.actor === orc); H.own(orc, "feature", "HB Shell 2", sysOf(3)); const well = C.apMax(cb); await K.hurt(orc, "bloodied");
  check("R3 Bloodied: 1 more AP", C.apMax(cb) === well + 1, [well, C.apMax(cb)]);
  const [th, foe] = await scene("Thaugrim (level 1)", "Orc Warrior"), size = () => RQ.sizeRankAgainst(th, foe, ["strike"]), was = size(), bear = fx(9, "HB Bear Form 2"), maul = () => th.items.some(i => i.type === "action" && /Maul/.test(i.name)); await H.put(th, bear, th); th.prepare();
  const inForm = [size(), maul()]; await H.put(th, bear, th); await new Promise(r => setTimeout(r, 40)); th.prepare();
  check("R9 one Size Rank bigger, with the Maul; both leave with the form", inForm[0] === was + 1 && inForm[1] && size() === was && !maul(), [was, inForm, size(), maul()]);
  const [me, ally, o2, gob] = await scene("Kaela (level 1)", "Durgan (level 1)", "Orc Warrior", "Goblin Sneak"), hex = fx(15, "HB Hex 2"), has = a => /HB Hex 2/.test(names(a));
  await H.put(o2, fx(14, "HB Taunt 2"), me); const way = (await K.mod("fearline")).fearSources(o2.token.object ?? o2.token);
  check("R14 moving away from the taunter is Difficult Terrain", way.some(x => x.how === "difficult" && x.dir === "away"), way.map(x => [x.how, x.dir]));
  await H.put(o2, hex, me); await H.put(gob, hex, me); const one = [has(o2), has(gob)]; await H.put(o2, hex, ally);
  check("R15 its owner's second mark ends the first; another owner's stays beside it", !one[0] && one[1] && has(o2) && has(gob), [one, names(o2), names(gob)]);
  await (await K.mod("conditions")).endHeldBy(me, "down"); await pause(20);
  check("R15 its owner goes Down: its mark ends, the other owner's stays", !has(gob) && has(o2), [names(o2), names(gob)]);
  await H.put(gob, fx(18, "HB Opening 2"), me); const next = () => E.modifierList(ally, new Set(["strike", "__action"]), [gob]).filter(m => /^HB Opening 2/.test(m.name)), m = next()[0]; if (m?.spend) await AT.markSpent(gob, [m.spend]);
  check("R18 the next Strike only: once used, none", !!m?.spend && !next().length, [m, next()]);
  H.own(me, "folk", "HB Mole 2", sysOf(22)); check("R22 only on its own ground", SN.actorOtherSenses(me).find(x => /Tremorsense/.test(x.name))?.needs === "ground", SN.actorOtherSenses(me));
  const blade = H.own(ally, "weapon", "HB Frost Blade 2", { ...structuredClone(K.item("Dirk", "weapons").system), ...sysOf(29), wielded: true }), gives = crit => BO.collectBonuses(ally, new Set(["strike", `__weapon:${blade.id}`]), 3, { target: gob, mod: 3, crit }).filter(x => /^HB Frost Blade 2/.test(x.effect)).map(x => x.fxUuid || x.dmg).join();
  check("R29 a Critical Hinders; a Tier 3 that is none doesn't", /hindered/.test(gives(true)) && !/hindered/.test(gives(false)), [gives(true), gives(false)]);
}
{ // v0.1.8: what a rule gives while it holds, the targets of an Action, the distance
  const SD = await K.mod("standing"), AU = await K.mod("automation"), [me, a, b] = await scene("Kaela (level 1)", "Orc Warrior", "Orc Warrior"), knows = () => me.items.some(i => i.name === "HB Flame Lash" && i.getFlag("twod12", "inlineOf")), wait = () => new Promise(r => setTimeout(r, 40));
  const lash = new K.MiniItem({ _id: "hbflamelash00002", name: "HB Flame Lash", type: "action", img: "x.svg", system: { traits: ["spell"], versions: [{ ap: 1 }] }, flags: {} }); lash.prepare(); game.items.set(lash.id, lash); world["Item.flame-lash"] = lash.uuid;
  H.own(me, "feature", "HB Ember Blood", sysOf(30)); await SD.refreshKnown(me); const before = knows(); await K.hurt(me, "bloodied"); await SD.refreshKnown(me); check("R30 only while Bloodied", !before && knows(), [before, knows()]);
  const lamp = H.own(me, "gear", "HB Lantern", { ...sysOf(31), quantity: 1 }), lit = () => RQ.rulesOfType(me, "senses").some(x => x.rule.light); lamp.system.inUse = true; const on = lit(); lamp.system.inUse = false; check("R31 lit while held, dark when put away", on && !lit(), [on, lit()]);
  const fury = H.effect("HB Fury 2", [], { hasValue: true }); world["Item.fury"] = fury.uuid; H.own(me, "feature", "HB Wrath", sysOf(32)); await K.hurt(a, "bloodied"); await K.hurt(b, "bloodied"); await wait();
  const bolt = { name: "HB Bolt", system: { traits: new Set(["spell"]), versions: [{ ap: 1 }] }, getFlag: () => undefined }; await AU.applyAfterActionMoments(me, bolt, 1, { traits: ["spell"], on: [a, b].map(x => ({ actor: x, uuid: x.token.uuid, name: x.name, side: "enemy", distance: 1 })) });
  const n = me.effects.find(e => e.flags.twod12?.effectUuid === fury.uuid)?.flags.twod12.value; check("R32 two Bloodied targets: 2 Fury", n === 2, n);
  H.own(me, "feature", "HB Point Blank", sysOf(33)); (await K.mod("mapfacts")).registerMapFacts(); const boon = sq => { K.stage([me, 0, 0], [a, sq, 0]); return E.modifierList(me, new Set(["strike", "__action"]), [a]).some(m => /^HB Point Blank/.test(m.name)); }; check("R33 at 2 squares, not at 3", boon(2) && !boon(3), [boon(2), boon(3)]);
}
{ // v0.1.15: an Effect as a cost, through the real use (t755 plays its edges)
  const [me, a] = await scene("Kaela (level 1)", "Orc Warrior"), fury = H.effect("Fury", [], { hasValue: true }); world["Item.fury"] = fury.uuid; aim(me, a);
  const it = H.own(me, "action", "HB Rend", sysOf(34)), now = () => me.effects.find(e => /^Fury/.test(e.name))?.name ?? "none"; await H.put(me, fury, null, { value: 4 });
  const press = w => { const x = K.rollButtons(w)[0]; if (x) K.press(w, x); }; await K.useWin(me, it, press); await pause(10); const first = now(); await K.useWin(me, it, press); await pause(10); check("R34 Fury 4: 1 left; then refused", first === "Fury 1" && now() === "Fury 1", [first, now()]);
}
const left = LIST.filter(r => !ran.has(r.n)).map(r => `R${r.n}`);
check("every recipe was run", !left.length, left);
done();
