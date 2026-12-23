// Run with: node tools/tests/run.mjs (or node tools/tests/t628.mjs; build the packs first)
// v0.0.938 (the class pages' sync, 3 of 3: the rules of 2026-12-23): climbing makes Actions Doomed; Raise Shield's bonus is an Item one, outside the 4;
// a Fading condition that comes twice keeps both countdowns; a hit on both pools while Dying; a turn started with 0 AP; Reload rolls Signature; Stoke's
// stacks go once the spell resolves.
import { rag, check, done, src } from "./checklist/_rag.mjs";
const K = await rag();
const FR = await K.mod("fxrules"), FX = await K.mod("effects"), MV = await K.mod("move"), DF = await K.mod("defense"), MO = await K.mod("moment"), C = await K.mod("combat"), RS = await K.mod("rollsource"), DN = await K.mod("down"), BL = await K.mod("blood");
const bt = (...l) => FR.bonusTotal(l.map(([name, n]) => ({ name, n }))).total;

// 1. Item bonuses
check("the book's example: +2, +2 (Support), +1 make 4, the shield's +1 (Item) makes 5", bt(["", 2], ["support", 2], ["", 1]) === 4 && bt(["", 2], ["support", 2], ["", 1], ["item", 1]) === 5);
check("three Item bonuses: 2; penalties past 4 don't eat the Item bonus", bt(["item", 1], ["item", 1], ["item", 1]) === 2 && bt(["", -6], ["item", 1]) === -3);
const au = K.actor("Aveline (level 1)");
await K.give(au, "Raised Shield", { value: 1, origin: au });
const d = DF.defenseBonus(au, "armor", new Set());
check("Raise Shield gives +1 Armor Defense (Item)", d.parts.some(p => p.name === "Raised Shield 1" && p.bonus === 1 && p.bb === "item"), d);

// 2. Climbing
const native = [{ mode: "climb", is: "native" }];
check("climbing Dooms, walking and the Climb Feature don't", MV.climbDooms("climb") && !MV.climbDooms("walk") && !MV.climbDooms("climb", native) && MV.climbDooms("climb", [{ mode: "climb", is: "clumsy" }]));
const syl = K.actor("Sylwen (level 1)"), tok = K.place(syl, 0, 0);
(tok.document ?? tok).movementAction = "climb";
check("Sylwen climbing: Doomed", MV.climbDoom(syl) === true);
await syl.createEmbeddedDocuments("Item", [K.item("Climb", "features").toObject()]);
check("with the Climb Feature: not", MV.climbDoom(syl) === false);
const A = src("module/actions.mjs");
check("useAction asks it of every Action but Climb", A.includes('if (basicKey !== "climb" && climbDoom(actor)) extraMods.push({ id: "syn:climbing"'));

// 3. Fading twice
const f = v => ({ value: v, until: "fading", rounds: v }), r = (v, n) => ({ value: v, until: "rounds", rounds: n });
check("Fading 3 covers Fading 2, and 2 for 2 rounds, not 2 for 3 rounds", FX.covers(f(3), f(2)) && FX.covers(f(3), r(2, 2)) && !FX.covers(f(3), r(2, 3)));
check("1 for 3 rounds doesn't cover Fading 2, 2 for 2 rounds does", !FX.covers(r(1, 3), f(2)) && FX.covers(r(2, 2), f(2)));
const orc = K.actor("Orc Warrior"), ka = K.actor("Kaela (level 1)"); K.place(orc, 3, 0); K.place(ka, 5, 0); const fight = K.combat(ka, orc);
const vul = K.item("Vulnerable", "conditions"), now = () => [...orc.effects].filter(e => /^Vulnerable/.test(e.name)).map(e => `${e.flags.twod12.value}/${e.flags.twod12.duration.until}/${e.flags.twod12.remaining}`).sort().join(" ");
const put = (value, until, rounds) => FX.createEffect(orc, vul, FX.originInfo(ka.uuid), { value, duration: { until, rounds } });
await put(2, "fading", 2); await put(1, "rounds", 3);
check("Vulnerable 2 (Fading), then 1 for 3 rounds: both stay", now() === "1/rounds/3 2/fading/2", now());
await put(1, "rounds", 1);
check("1 for 1 round more: covered, nothing made", now() === "1/rounds/3 2/fading/2", now());
await put(3, "fading", 3);
check("Fading 3 replaces both (it is at least as high in every round)", now() === "3/fading/3", now());

// 4. a hit on both pools while Dying
const dn = src("module/down.mjs");
check("the pools before the hit are both kept, and a tie asks", dn.includes("mind: s.mindDamage ?? 0 }") && /bodyDelta !== mindDelta \? bodyDelta > mindDelta : \(await ask\(/.test(dn));

// 5. a turn started with 0 AP
const cb = [...fight.combatants].find(x => x.actor === ka), flag = o => { cb.flags.twod12 = { ...(cb.flags.twod12 ?? {}), ...o }; };
fight.turn = [...fight.combatants].indexOf(cb);
const act = (traits, ap, frequency = "encounter") => ({ id: "x", name: "Test", type: "action", system: { reaction: true, frequency, traits: new Set(traits), versions: [{ ap }] }, getFlag: () => undefined, flags: {} });
flag({ ap: 0, startedAtZeroAp: true });
check("the combatant's own turn, started with 0 AP", fight.combatant === cb && C.zeroApTurn(cb, fight) === true, fight.combatant?.id);
check("a 0R Reaction is refused, a 0R Last Gasp isn't, a 1R Last Gasp is", await MO.blockedWhy(ka, act([], 0)) === "its turn started with 0 AP" && await MO.blockedWhy(ka, act(["lastgasp"], 0)) === "" && await MO.blockedWhy(ka, act(["lastgasp"], 1)) !== "",
  [await MO.blockedWhy(ka, act([], 0)), await MO.blockedWhy(ka, act(["lastgasp"], 0)), await MO.blockedWhy(ka, act(["lastgasp"], 1))]);
flag({ startedAtZeroAp: false });
check("another turn: the 0R Reaction is fine", await MO.blockedWhy(ka, act([], 0)) === "");

// 6. Reload rolls the Signature Modifier
const rl = K.own(syl, "Reload", "action"), s = { attributes: { body: 0, mind: 0, appeal: 0, instinct: 0 }, modSource: "class", weaponMod: 1, powerMod: 3, signatureMod: 3, signatureFrom: "power" };
const so = RS.rollSource(s, rl.system);
check("Reload has the trait, and a caster rolls Power +3 with it, not Arms +1", rl.system.traits.has("signature") && so.kind === "signature" && so.mod === 3, so);

// 7. Stoke
const st = K.own(ka, "Stoke", "action"), fb = K.own(ka, "Fire Bolt", "action"), O = FX.originInfo(ka.uuid);
await FX.createEffect(ka, K.byUuid(BL.stackRule(ka).rule.effect.uuid), O, { value: 2 });
for (const x of K.fxOf(st.system.versions[0])) await FX.createEffect(ka, x, O);
const b = await BL.bloodOnUse(ka, fb, 1, fight);
check("Fire Bolt takes 2 stacks: Stoked is gone, the stacks are still there while it resolves", b?.release === 2 && BL.bloodStacks(ka) === 2 && !BL.stokedEffect(ka), [b, BL.bloodStacks(ka)]);
await BL.bloodSpend(ka, b);
check("once it has resolved: none", BL.bloodStacks(ka) === 0);
done();
