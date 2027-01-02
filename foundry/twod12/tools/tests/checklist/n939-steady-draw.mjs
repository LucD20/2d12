// foundry/to-test.md, n939-steady-draw (v0.0.939): "Steady Draw only with a bow". (Do / Expect: see foundry/to-test.md.)
// The real roll window (_d-window.mjs) and the real damage window's HTML (actions.mjs damageInput, dmgdlg.mjs).
import { check, note, done } from "./_kit.mjs";
import { winKit, buttonsOf } from "./_d-window.mjs";
import { aim, actionOf } from "./_kit-chain.mjs";
const K = await winKit();
const A = await K.mod("actions"), DD = await K.mod("dmgdlg"), C = await K.mod("combat");
/** A new Sylwen next to a Strained Orc Warrior uses Basic Attack with this weapon (thrown: that use, on the Weapon line), the Tier forced: the two windows' words. */
const attack = async (weapon, tier, thrown = false) => {
  const syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior");
  K.stage([syl, 0, 0], [orc, 1, 0]);
  const fight = K.combat(syl, orc); for (const c of fight.combatants) await c.setFlag("twod12", "ap", 3);
  aim(syl, orc);
  const strained = await K.hurt(orc, "strained");
  for (const w of syl.itemTypes.weapon) await w.update({ "system.wielded": w.name === weapon });
  let folded = "", text = "", button_ = "";
  const r = await K.useWin(syl, actionOf(syl, "Basic Attack"), (w, n) => {
    if (thrown && n === 1) return K.press(w, buttonsOf(K.winHtml(w)).find(b => b.words === "Dirk, thrown"));   // v0.0.986: the Weapon line
    folded = K.text(K.winHtml(w)); K.foldsOpen(w); text = K.text(K.winHtml(w)); w.st.forceTier = tier;
    const b = K.rollButtons(w)[0]; button_ = w.inp.uses?.list.find(u => u.key === w.inp.uses.current).label ?? ""; K.press(w, b);
  });
  const msg = r.msgs.find(m => m.flags.twod12?.cc), inp = await A.damageInput(msg), st = DD.newDmgState(inp);   // its groups start open
  return { strained, folded, text, button: button_, ap: C.getAP(fight.combatants.contents[0]), tier: msg.flags.twod12.action.tier, extras: inp.extras, dmg: K.text(DD.dmgHtml(inp, st)) };
};
const bow = {}; for (const t of [1, 2, 3]) bow[t] = await attack("Recurve Bow", t);
check("(the orc is Strained, Sylwen holds her Recurve Bow, the Tiers are as forced)", [1, 2, 3].every(t => bow[t].strained && bow[t].tier === t), bow);
check("the Recurve Bow: the roll window names Steady Draw (a line of \"The roll\", opened)", /Steady Draw/.test(bow[2].text), bow[2].text);
check("and has its two lines, Strained and Special", /On a Tier 3, this Action deals 1\[D\] more/.test(bow[2].folded) && /spend 1 AP to deal 3 \+ 2dE more/.test(bow[2].folded), bow[2].folded);
for (const t of [2, 3]) check(`a Tier ${t}: the damage window offers Steady Draw's 3 + 2dE (3 + 2d4 at Escalation 0) for 1 AP`, /2d4[^.]*Steady Draw/.test(bow[t].dmg) && bow[t].extras.some(x => x.kind === "steady" && x.t === "3 + 2d4" && x.ap === 1 && !x.warn), [bow[t].dmg, bow[t].extras]);
check("a Tier 1: it doesn't", !/Steady Draw/.test(bow[1].dmg) && !bow[1].extras.length, bow[1].dmg);
for (const [i, how] of [[false, "Dirk"], [true, "Dirk, thrown"]]) {
  const d = {}; for (const t of [2, 3]) d[t] = await attack("Dirk", t, i);
  check(`the Dirk (${how}): the roll window has nothing of Steady Draw`, d[2].button === how && !/Steady Draw|2dE|1\[D\] more/.test(d[2].text), d[2].text);
  check(`the Dirk (${how}): the damage window offers nothing of it on a Tier 2 or 3`, [2, 3].every(t => d[t].tier === t && !d[t].extras.length && !/Steady Draw|dE/.test(d[t].dmg)), [d[2].dmg, d[3].dmg]);
}
if (!/Steady Draw/.test(bow[2].folded)) note('The name "Steady Draw" is inside the group "The roll", which starts folded: until it is opened, the window shows only the Strained and Special lines, with no name.');
done();
