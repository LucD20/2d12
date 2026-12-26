// foundry/tested-by-code.md, n1012-after-fight-2 (v0.1.6): Quick Shots' Hindered, Heckle's row, Crushing Grip's distance, the Demoralize sign, the Dwarf's feature (Lucas's notes, 2026-12-26).
import { mapKit, check, done } from "./_a-map.mjs";
const K = await mapKit();
const I = await K.mod("inline"), MO = await K.mod("moment"), D = await K.mod("distance"), DM = await K.mod("demoralmark"), G = await K.mod("grants"), FW = await K.mod("folkwindow"), SM = await K.mod("speedmods");
const item = (n, p) => K.item(n, p);
const qs = item("Quick Shots", "actions"), three = qs.system.versions.find(v => v.ap === 3);
check("Quick Shots at 3 AP: Hindered (EoT) is its Effect, once, on no Tier", I.tierConditionChips(three.effects).join() === "@Condition[hindered|eot]" && ![three.x1, three.x2, three.x3].some(x => /hindered/i.test(x ?? "")), [three.effects, three.x2]);
const react = n => item(n, "actions");
check("Heckle and Shield of Faith wait for no damage", !MO.mayDamage(react("Heckle")) && !MO.mayDamage(react("Shield of Faith")));
const npc = (who, n) => K.own(K.actor(who), n, "action");
check("a Reaction that hits still waits: Rebuke, Opportunity Attack, Backhand, Blood for Blood, Not One Step", [react("Rebuke"), react("Opportunity Attack"), npc("Ogre Chieftain", "Backhand"), npc("Orc Warrior", "Blood for Blood"), npc("Pyre Guard", "Not One Step")].every(MO.mayDamage));
check("Reach (2) is in at 2 and out at 3", D.distanceState(2, { text: "Reach (2)", reach: 1 }) === "in" && D.distanceState(3, { text: "Reach (2)", reach: 1 }) === "out");

const dur = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"); K.place(dur, 1, 1); const ot = K.place(orc, 2, 1);
const syl2 = K.actor("Sylwen (level 1)"); K.place(syl2, 2, 6);
const tok = ot.object, shows = on => DM.showsMark(dur, tok, new Set(on ? [tok] : []));
check("no Demoralize sign before the Action", !shows(true));
const U = await K.mod("usage");
const F = await import("./_b-table.mjs"); await F.table(); const c = await F.fight(K, [dur, orc, syl2]);
await U.markDemoralized(dur, [ot.uuid]);
check("after it: on the target while targeted, and only then", U.demoralizedTarget(dur, ot.uuid) && shows(true) && !shows(false), dur.flags?.twod12?.usage);
check("another creature sees none", !DM.showsMark(syl2, tok, new Set([tok])));


for (const n of ["Durgan (level 1)", "Durnik Hearthguard (level 1)", "Thaugrim (level 1)"]) {
  const a = K.actor(n), b = a.itemTypes.feature.filter(f => f.name === "Born to the Weight");
  check(`${n}: Born to the Weight once, beside the feature it chose`, b.length === 1 && a.itemTypes.feature.length > 1 && FW.folkFeatureOf(a)?.name !== "Born to the Weight", a.itemTypes.feature.map(f => f.name));
}
const thau = K.actor("Thaugrim (level 1)"), folk = thau.itemTypes.folk[0], sp = () => SM.applySpeedMods(thau, folk.system.speed), full = sp();
await G.grantFolkAlways(thau, K.item("Dwarf", "classes"));
check("the folk added again gives it once", thau.itemTypes.feature.filter(f => f.name === "Born to the Weight").length === 1);
check("its Speed stays whole in Heavy armor", sp() === full, [sp(), full]);
await G.grantFolkAlways(thau, K.item("Human", "classes"));
check("another folk takes it away, and Heavy armor lowers the Speed", !thau.itemTypes.feature.some(f => f.name === "Born to the Weight") && sp() === full - 1, sp());
done();
