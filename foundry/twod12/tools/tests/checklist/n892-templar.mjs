// foundry/to-test.md, n892-templar (v0.0.892): "The Ash Templar: Fire, Daunted, the shield and the burning ring".
// Do: In combat, have an Ash Templar hit Thaugrim (level 1) with Searing Cut.
// Expect: The damage is Fire.
// Do: Hit him with Brand of Dread until a Tier 3.
// Expect: Thaugrim is also Daunted of the templar (EoT).
// Do: Have Tirza (level 1) Strike an Ash Acolyte within 2 squares of the Templar.
// Expect: The Reactions message opens with Shield the Faithful.
// Do: Use Shield the Faithful.
// Expect: The Templar takes the rounded-up half and the Acolyte the rest.   (since v0.1.22 the templar's own Resistance then lowers its half: Fire only)
// Do: Have the Templar use Pyre Burst with Thaugrim and the Acolyte next to it.
// Expect: Its Tier 1 is [V] 13 + 2d12 Fi. Its 1 Emanation then becomes a fire Zone (2 rounds) that hits nobody on the spot.
// Do: End Thaugrim's next turn in the ring, then the Acolyte's.
// Expect: Thaugrim takes [V] 2 Fi, the Ashbound 0 (Resistance Fire 2).
import { npcKit, check, pause, until, done } from "./_x-e.mjs";
const K = await npcKit(), CD = await K.mod("ccdamage"), IN = await K.mod("inline");
const tem = K.actor("Ash Templar"), th = K.actor("Thaugrim (level 1)"), aco = K.actor("Ash Acolyte"), tz = K.actor("Tirza (level 1)");
await K.start([tem, 5, 5], [th, 4, 5], [aco, 6, 5], [tz, 7, 5]);
const lost = a => a.system.totalDamage ?? 0;

// ---- 1: Searing Cut
K.ash.face = 7;
const cut = async (name, tier) => { K.ash.turnOf(tem); await K.fresh(tem); const v = K.vigorLost(th), r = K.resolveLost(th), [m] = await K.act(tem, name, [th], tier), d = await K.rollDamage(m); await K.applyAll(d); await K.passAll(); return { subs: [...new Set(K.dmgOf(d).groups[0].comps.map(c => c.sub))].join(), v: K.vigorLost(th) - v, r: K.resolveLost(th) - r }; };
const two = await cut("Searing Cut", 2), three = await cut("Searing Cut", 3);
check("Searing Cut's damage is Fire on a Tier 2 and a Tier 3, and lands whole on Vigor (7 + 1, 7 + 7)", two.subs === "Fi" && three.subs === "Fi" && two.v === 8 && three.v === 14, { two, three });

// ---- 2: Brand of Dread
await cut("Brand of Dread", 2);
check("Brand of Dread's Tier 2 daunts nobody", !K.fx(th, "Daunted"));
await cut("Brand of Dread", 3);
const fx = K.fx(th, "Daunted");
check("its Tier 3 makes Thaugrim Daunted of the templar (EoT)", !!fx && fx.origin === tem.uuid && fx.flags.twod12.duration.until === "endOfTurn", fx && { origin: fx.origin, d: fx.flags.twod12.duration });
K.ash.turnOf(th); await K.endTurn();
check("and it ends with his turn", !K.fx(th, "Daunted"));

// ---- 3: Tirza's Strike (her Fists: she holds no weapon)
K.ash.turnOf(tz); await K.fresh(tz, tem);
const [fist] = await K.act(tz, "Basic Attack", [aco], 3), hit = await K.rollDamage(fist), over = K.applyAll(hit);
let st = await until(() => K.live()[0]), row = st?.rows.find(r => r.itemName === "Shield the Faithful");
check("the Reactions message opens with Shield the Faithful, before any damage lands", row?.actorUuid === tem.uuid && row.state === "wait" && st.base.held === 7 && lost(aco) === 0 && lost(tem) === 0, { rows: st?.rows.map(r => r.itemName), held: st?.base.held, rx: K.ash.rxLines.slice(-1) });
// ---- 4: used
if (row) await K.rxClick(st, "rxUse", row.i);
await Promise.race([over, pause(3000)]);
check("7 Blunt: the templar takes 4, the rounded-up half", lost(tem) === 4, { tem: tem.system.damage });
check("and the Acolyte the other 3", K.messages.some(m => /Ash Templar takes 4 of the damage \(half, rounded up\), Ash Acolyte the other 3/.test(K.text(m.content))) && K.dmgOf(hit).rows[0].applied?.landed && aco.system.ticksLeft === 2, { said: K.messages.slice(-2).map(m => K.text(m.content)), left: aco.system.ticksLeft });   // a Tier 3's 3 ticks split too: 2 and 1
{
  // v0.1.22: a Fire Strike (hand-made hit): the templar's Resistance Fire 2 comes off its half
  await K.fresh(tem); const t0 = lost(tem), b = await CD.postCcDamage({ actor: tz, title: "A burning Strike", originUuid: tz.token.uuid, strike: true, traits: ["arms", "melee", "strike"], groups: [{ tier: 2, comps: [{ pool: "B", sub: "Fi", total: 9, formula: "9" }] }], targets: [{ uuid: aco.token.uuid, name: aco.name, tier: 2, g: 0 }] });
  const end = K.applyAll(b); st = await until(() => K.live()[0]); row = st?.rows.find(r => r.itemName === "Shield the Faithful"); if (row) await K.rxClick(st, "rxUse", row.i);
  await Promise.race([end, pause(3000)]);
  check("a Fire Strike of 9: its half is 5, less its own Resistance Fire 2 (v0.1.22; a hit made by hand)", lost(tem) - t0 === 3, { took: lost(tem) - t0 });
}
await tz.token.update({ x: 2000, y: 2000 }, { twod12Move: "undo" });

// ---- 5: Pyre Burst
K.ash.face = 1; await aco.update({ "system.damage.bodyLethal": 0 }); await th.update({ "system.damage": { bodyLethal: 0, bodyNonlethal: 0, mindLethal: 0, mindNonlethal: 0 } });
K.ash.turnOf(tem); await K.fresh(tem);
const [burst] = await K.act(tem, "Pyre Burst", [], 1);
check("before its damage the ring isn't there", !K.scene.regions.size);
await K.save(burst, th, 1); await K.save(burst, aco, 3);
await IN.saveDamage(burst); await pause(50);
const g = K.dmgOf(burst)?.groups?.find(x => x.tier === 1);
check("a Tier 1 is [V] 13 + 2d12 Fire: 15 with two ones", g?.comps.length === 1 && g.comps[0].formula.replace(/\s/g, "") === "2d12+13" && g.comps[0].pool === "B" && g.comps[0].sub === "Fi" && g.comps[0].total === 15, g?.comps);
const n = K.messages.length; await K.applyAll(burst); await until(() => K.scene.regions.size, 1500); await pause(200);
const ring = K.scene.regions.contents[0]?.flags.twod12;
check("its damage lands on Thaugrim, then the 1 Emanation becomes a fire Zone around the templar, for 2 rounds", K.vigorLost(th) === 15 && K.scene.regions.size === 1 && ring.zone.cells.length === 9 && ["4,4", "5,5", "6,6"].every(c => ring.zone.cells.includes(c)) && ring.duration.type === "rounds" && ring.duration.rounds === 2 && ring.zone.inside[0].row === "hazardousTerrain", { lost: K.vigorLost(th), ring });
check("the Zone hits nobody as it appears", K.vigorLost(th) === 15 && lost(aco) === 0 && !K.messages.slice(n).some(m => K.dmgOf(m)), K.messages.slice(n).map(m => K.text(m.content)));

// ---- 6: the turns' ends inside it
/** The ring's damage card for this creature after it ends its turn, applied. */
const ends = async a => { K.ash.turnOf(a); const k = K.messages.length, before = lost(a); await K.endTurn(); const m = await until(() => K.messages.slice(k).find(x => K.dmgOf(x)?.rows.some(r => r.name === a.token.name)), 1500); if (m) await K.applyAll(m); return { card: K.text(m?.content), took: lost(a) - before }; };
const t = await ends(th), a = await ends(aco), s = await ends(tem);
check("Thaugrim ends his turn in the ring: its card deals him [V] 2 Fire", /Pyre Burst \[HT: Turn\]/.test(t.card) && t.took === 2 && K.vigorLost(th) === 17, t);
check("the Acolyte's takes 0: Resistance Fire 2", /Pyre Burst \[HT: Turn\]/.test(a.card) && /Resistance Fire/.test(a.card) && a.took === 0 && aco.system.ticksLeft === 3, a);
check("and so does the templar's own", /Resistance Fire/.test(s.card) && s.took === 0, s);
done();
