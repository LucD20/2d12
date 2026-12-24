// foundry/tested-by-code.md, n980-save-senses (v0.0.981): "Your Senses and Cover on a [Save] Action with a target".
// Setup: Tirza (level 1), an Orc Warrior 3 squares from her and a Goblin Sneak.
// Do: Use Hexing Stare on the orc: Clear, Obscured, Hidden and Unsensed to her; then with her Hidden to it, both Obscured, and her Blinded.
// Expect: Its Save, in the window and on the card: nothing; 1 Boon; Favored; a warning; nothing; 1 Boon; Favored.
// Do: Put a wall between them that blocks two corners.  Expect: Hexing Stare gives nothing, Anoint in Ash (an Ash Acolyte's, [Ranged]) 2 Boons.
// Do: Place Blood Bloom on an Obscured orc and a Hidden goblin.  Expect: Their Senses add nothing; with the caster Blinded, both Saves are Favored.
import { mapKit, aim, use, check, done } from "./_a-map.mjs";
const K = await mapKit();
const RD = await K.mod("rolldlg"), I = await K.mod("inline"), C = await K.mod("calc");
const ti = K.actor("Tirza (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"), stare = K.own(ti, "Hexing Stare", "action");
K.place(ti, 3, 5); K.place(orc, 6, 5); K.place(gob, 6, 8);
const put = async (a, x) => { await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.map(e => e.id)); if (x) await a.createEmbeddedDocuments("ActiveEffect", [{ name: x, statuses: [x] }]); };
const say = (n, fav) => `${n.boons}/${n.banes}${fav ? " Favored" : ""}`;
const cardOf = r => { const sc = r.msgs.map(m => m.getFlag("twod12", "saveCard")).find(Boolean);
  return Object.fromEntries((sc?.rows ?? []).map(x => { const l = I.saveExtraMods(sc.cfg, x); return [x.name, say(C.bbCount(l), l.some(m => m.favored))]; })); };
const read = shown => (st, inp) => { for (const c of inp.creatures) { const t = RD.theirSave(inp, st, c.uuid); shown[c.name] = say(t, t.favored); } };
const cast = async (...at) => { aim(ti, ...at); const shown = {}; const r = await use(K, ti, stare, { tier: 2, state: read(shown) }); return { shown, card: cardOf(r), warns: r.warns ?? [] }; };
const same = r => JSON.stringify(r.shown) === JSON.stringify(r.card);
for (const [label, its, hers, want] of [["Clear", "", "", "0/0"], ["Obscured to her", "obscured", "", "1/0"], ["Hidden to her", "hidden", "", "0/0 Favored"], ["she is Hidden to it", "", "hidden", "0/0"], ["both Obscured", "obscured", "obscured", "1/0"]]) {
  await put(orc, its); await put(ti, hers);
  const r = await cast(orc);
  check(`${label}: ${want}, in the window and on the card`, r.shown["Orc Warrior"] === want && same(r), r);
  const two = await cast(orc, gob);
  check(`${label}, with a second target: only the orc's Save changes`, two.shown["Orc Warrior"] === want && two.shown["Goblin Sneak"] === "0/0" && same(two), two);
}
await put(ti, ""); await put(orc, "unsensed");
const un = await cast(orc);
check("Unsensed: the window warns that it can't be targeted", un.warns.some(w => /can't be targeted/.test(w)), un);
await put(orc, ""); await K.give(ti, "Blinded");
const bl = await cast(orc);
check("she is Blinded: its Save is Favored", bl.shown["Orc Warrior"] === "0/0 Favored" && same(bl), bl);
await put(ti, ""); K.wall(5.5, 4.2, 5.5, 5.35);
const co = await cast(orc);
check("Medium cover, no area and no [Ranged]: nothing", co.shown["Orc Warrior"] === "0/0" && same(co), co);
const aco = K.actor("Ash Acolyte"), anoint = K.own(aco, "Anoint in Ash", "action"), foe = K.actor("Orc Warrior");
K.place(aco, 3, 15); K.place(foe, 6, 15); K.wall(5.5, 14.2, 5.5, 15.35);
aim(aco, foe); const an = { shown: {} }; an.card = cardOf(await use(K, aco, anoint, { tier: 2, state: read(an.shown) }));
check("the same wall, a [Ranged] one (Anoint in Ash): 2 Boons", an.shown["Orc Warrior"] === "2/0" && same(an), an);
// an [Area] ignores Senses, but not her own Blinded
const ka = K.actor("Kaela (level 1)"), bloom = K.own(ka, "Blood Bloom", "action"), o2 = K.actor("Orc Warrior"), g2 = K.actor("Goblin Sneak");
K.place(ka, 13, 5); K.place(g2, 18, 6); K.place(o2, 20, 6); await put(o2, "obscured"); await put(g2, "hidden");
const area = async () => { aim(ka); const shown = {}, p = use(K, ka, bloom, { tier: 2, state: read(shown) });
  if (!await K.waitPlacing()) throw new Error("Blood Bloom asked for no area.");
  K.mouse(19.02, 6.02); K.clickMap(19.02, 6.02); return { shown, card: cardOf(await p) }; };
const ar = await area();
check("[Area]: Obscured and Hidden add nothing", Object.values(ar.shown).join() === "0/0,0/0" && same(ar), ar);
await K.give(ka, "Blinded");
const ab = await area();
check("[Area], the caster Blinded: both Saves are Favored", Object.values(ab.shown).join() === "0/0 Favored,0/0 Favored" && same(ab), ab);
done();
