// Run with: node tools/tests/run.mjs t743
// v0.1.8 (the Effects review, pack 2; Lucas's answers 2, 3 and 8): what a creature's rules give it for as long as they hold (module/standing.mjs: an
// Action it knows, a light), from an Effect, a Feature and an item worn or held; and how far a roll's target, or a damage's dealer, is.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { fight, pause } from "./checklist/_b-table.mjs";
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const H = await homebrew(), { K, R, E } = H, SD = await K.mod("standing"), Q = await K.mod("rulequery"); await winKit();
(await K.mod("mapfacts")).registerMapFacts(); E.registerEffectHooks(); (await K.mod("states")).registerStateHooks();
const say = r => R.plainText(R.sentence(R.normRule(r), { host: "feature" })), wait = () => pause(40);
const lash = K.MiniItem && new K.MiniItem({ _id: "hbflamelash00001", name: "HB Lash", type: "action", img: "x.svg", system: { traits: ["spell"], frequency: "encounter", versions: [{ ap: 1 }] }, flags: {} }); lash.prepare(); game.items.set(lash.id, lash);
const knows = (when, o = {}) => H.rule("grants", { action: { uuid: lash.uuid, name: "HB Lash" }, actionAs: "known", ...(when ? { when } : {}), ...o });
const has = a => a.items.filter(i => i.name === "HB Lash").length, copy = a => a.items.find(i => i.name === "HB Lash");
const world = async () => { const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); K.stage([me, 0, 0], [orc, 1, 0]); const c = await fight(K, [me, orc]); return { me, orc, c }; };

console.log("--- an Action known while something holds (3), from an Effect and from a Feature (2)");
{
  const r = knows(["self:bloodied"]);
  check(`"${say(r)}"`, say(r) === "They have the Action HB Lash, while they're Bloodied." && !R.ruleIssues(r, { host: "feature" }).length && !R.ruleIssues(r, { host: "effect" }).length, [say(r), R.ruleIssues(r, { host: "effect" })]);
  const always = R.plainText(R.sentence(R.normRule(knows()))); check(`on an Effect, always: "${always}"`, always === "They have the Action HB Lash while this effect lasts.", always);
  for (const host of ["an Effect", "a Feature"]) {
    const { me } = await world(), n = [];
    if (host === "an Effect") await H.put(me, H.effect("HB Rage", [r])); else H.own(me, "feature", "HB Rage", { rules: [r] });
    SD.touchStanding(me); await wait(); n.push(has(me)); const id = [];
    await K.hurt(me, "bloodied"); await wait(); n.push(has(me)); id.push(copy(me)?.id);
    await K.hurt(me, "healed").catch(() => {}); await me.update({ system: { damage: { bodyLethal: 0, bodyNonlethal: 0 } } }); await wait(); n.push(has(me));
    await K.hurt(me, "bloodied"); await wait(); n.push(has(me)); id.push(copy(me)?.id);
    check(`${host}: healthy, Bloodied, healed, Bloodied`, n.join() === "0,1,0,1", n);
    check(`${host}: the same Action comes back (its uses are kept by id)`, !!id[0] && id[0] === id[1], id);
    check(`${host}: a Granted ticket, from HB Rage`, copy(me)?.getFlag("twod12", "sourceName") === "HB Rage" && !!copy(me)?.getFlag("twod12", "inlineOf"), copy(me)?.flags);
  }
}
{
  const { me } = await world(), fx = await H.put(me, H.effect("HB Gift", [knows()])), first = has(me);   // createEffect waits for it
  await fx.delete(); await wait(); check("an Effect's Action: there as it comes, gone as it ends", first === 1 && has(me) === 0, [first, has(me)]);
}
{
  const { me } = await world(), feat = H.own(me, "feature", "HB Study", { rules: [knows()] }); SD.touchStanding(me); await wait(); const on = has(me);
  await SD.refreshKnown(me); await Promise.all([SD.refreshKnown(me), SD.refreshKnown(me)]); const twice = has(me);
  await me.deleteEmbeddedDocuments("Item", [feat.id]); await wait(); check("a Feature's: one copy however often it is read, gone with the Feature", on === 1 && twice === 1 && has(me) === 0, [on, twice, has(me)]);
}
{
  const { me } = await world(), g = H.own(me, "gear", "HB Wand", { rules: [knows()], use: "held", quantity: 1, inUse: false }); g.system.inUse = false; SD.touchStanding(me); await wait(); const off = has(me);
  g.system.inUse = true; SD.touchStanding(me); await wait(); const on = has(me); g.system.inUse = false; SD.touchStanding(me); await wait();
  check("a wand: put away, held, put away", [off, on, has(me)].join() === "0,1,0", [off, on, has(me)]);
}
{
  const { me } = await world(); H.own(me, "feature", "HB Lost", { rules: [knows(null, { action: { name: "HB Nothing" } })] }); const warns = []; const w0 = ui.notifications.warn; ui.notifications.warn = t => warns.push(t);
  await SD.refreshKnown(me); await SD.refreshKnown(me); ui.notifications.warn = w0; check("an Action nobody has: said once", warns.length === 1, warns);
}

console.log("--- a light from a Feature and from a held item (2)");
{
  const { me } = await world(), t = me.token; t.light = { bright: 0, dim: 1, color: null, alpha: 0.5, animation: { type: null, speed: 5, intensity: 5 } }; me.getActiveTokens = (l, docs) => [docs ? t : t.object];
  const now = () => [t.light.bright, t.light.dim].join("/"), lit = (bright, dim, when) => H.rule("senses", { light: { bright, dim }, ...(when ? { when } : {}) }), seen = [];
  const lamp = H.own(me, "gear", "HB Lamp", { rules: [lit(3, 3)], use: "held", quantity: 1 }); lamp.system.inUse = false; SD.touchStanding(me); await wait(); seen.push(now());
  lamp.system.inUse = true; SD.touchStanding(me); await wait(); seen.push(now());
  H.own(me, "feature", "HB Halo", { rules: [lit(5, 0, ["self:bloodied"])] }); await K.hurt(me, "bloodied"); await wait(); seen.push(now());
  lamp.system.inUse = false; SD.touchStanding(me); await wait(); seen.push(now());
  await me.update({ system: { damage: { bodyLethal: 0, bodyNonlethal: 0 } } }); await wait(); seen.push(now());
  check("its own 0/1; the lamp held 3/6; with the Halo 5/6; the lamp away 5/5; healed, its own", seen.join(" ") === "0/1 3/6 5/6 5/5 0/1", seen);
  check("no issue on a Feature or gear", !R.ruleIssues(lit(1, 1), { host: "feature" }).length && !R.ruleIssues(lit(1, 1), { host: "gear" }).length);
}

console.log("--- how far the target is (8)");
{
  const near = { atMost: ["target:distance", 2] }, boon = H.rule("rolls", { whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: [near] }), dice = H.rule("rolls", { whoseRolls: "theirs", extraDamage: [{ dice: "1d6", pool: "B", tiers: [1, 2, 3] }], when: [near] });
  for (const r of [boon, dice]) check(`"${say(r)}"`, !R.ruleIssues(r, { host: "feature" }).length, R.ruleIssues(r, { host: "feature" }));
  const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
  const at = (sq, r) => { K.stage([me, 0, 0], [orc, sq, 0]); return Q.ruleHolds(R.normRule(r), Q.forTarget(Q.rollFacts(me, ["__action", "strike"]), orc)); };
  check("1 and 2 squares away: yes; 3: no", [1, 2, 3].map(n => at(n, boon)).join() === "true,true,false", [1, 2, 3].map(n => at(n, boon)));
  K.stage([me, 0, 0], [orc, 2, 0]); orc.token.disposition = 0; check("a neutral creature too", Q.ruleHolds(R.normRule(boon), Q.forTarget(Q.rollFacts(me, ["__action"]), orc)) === true); orc.token.disposition = -1;
  const from = H.rule("rolls", { whoseRolls: "againstThem", boonsAndBanes: { banes: 1 }, when: [{ atLeast: ["user:distance", 3] }] }), far = sq => { K.stage([me, 0, 0], [orc, sq, 0]); return Q.ruleHolds(R.normRule(from), Q.againstFacts(me, orc, ["__action"])); };
  check(`"${say(from)}": at 2 no, at 4 yes`, !far(2) && far(4), [far(2), far(4)]);
  const tough = H.rule("stats", { stat: "resistance", subtype: "Fi", amount: 2, when: [{ atLeast: ["user:distance", 3] }] }), hit = sq => { K.stage([me, 0, 0], [orc, sq, 0]); return Q.ruleHolds(R.normRule(tough), Q.damageFacts(me, { originUuid: orc.uuid, pools: ["body"], subtypes: ["fire"] })); };
  check(`"${say(tough)}": at 2 no, at 4 yes`, !R.ruleIssues(tough, { host: "feature" }).length && !hit(2) && hit(4), [R.ruleIssues(tough, { host: "feature" }), hit(2), hit(4)]);
}
done(); process.exit();
