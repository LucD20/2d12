// foundry/tested-by-code.md, n962-save-cover (v0.0.962): "Cover on a Save Action is one creature's own".
// Setup: Kaela (level 1), an Orc Warrior and a Goblin Sneak 5 to 7 squares from her, with a low wall in front of the orc.
// Do: Place Blood Bloom so that both are in it and the wall is between its Point of Origin and the orc.
// Expect: "Their Saves": the orc has 2 Boons from Medium cover, the goblin none. "Your side" gives nothing.
// Do: Add 1 Bane under "Your side" and press Use.  Expect: The orc's Save has 3 Boons and the goblin's 1, in the window and on the card.
import { mapKit, aim, use, check, done } from "./_a-map.mjs";
const K = await mapKit();
const RD = await K.mod("rolldlg"), I = await K.mod("inline"), C = await K.mod("calc");
const ka = K.actor("Kaela (level 1)"), gob = K.actor("Goblin Sneak"), orc = K.actor("Orc Warrior"), bloom = K.own(ka, "Blood Bloom", "action");
K.place(ka, 3, 5); K.place(gob, 8, 6); K.place(orc, 10, 6);
K.wall(9.5, 5.9, 9.5, 6.1);   // two of the four lines from (9, 6) to the orc's corners cross it
const cast = async banes => {
  aim(ka); let shown = null, side = "";
  const p = use(K, ka, bloom, { tier: 2, state: (st, inp) => { for (let i = 0; i < banes; i++) RD.addManual(st, "shared", "bane");
    shown = Object.fromEntries(inp.creatures.map(c => { const t = RD.theirSave(inp, st, c.uuid); return [c.name, `${t.boons}/${t.banes}`]; })); side = RD.ledger(inp, st).find(g => g.id === "roll")?.foldText ?? ""; } });
  if (!await K.waitPlacing()) throw new Error("Blood Bloom asked for no area.");
  K.mouse(9.02, 6.02); K.clickMap(9.02, 6.02);
  const r = await p, sc = r.msgs.map(m => m.getFlag("twod12", "saveCard")).find(Boolean);
  const card = Object.fromEntries((sc?.rows ?? []).map(x => { const n = C.bbCount(I.saveExtraMods(sc.cfg, x)); return [x.name, `${n.boons}/${n.banes}`]; }));
  return { shown, side, card };
};
const a = await cast(0);
check("the window: 2 Boons for the orc behind Medium cover, none for the goblin", a.shown?.["Orc Warrior"] === "2/0" && a.shown?.["Goblin Sneak"] === "0/0", a);
check('"Your side" gives nothing', a.side === "", a.side);
check("the card's Saves start with the same", JSON.stringify(a.card) === JSON.stringify(a.shown), a);
const b = await cast(1);
check("1 Bane of yours: 3 Boons for the orc, 1 for the goblin", b.shown?.["Orc Warrior"] === "3/0" && b.shown?.["Goblin Sneak"] === "1/0", b);
check("and on the card", JSON.stringify(b.card) === JSON.stringify(b.shown), b);
done();
