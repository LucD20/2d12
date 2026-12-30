// foundry/to-test.md, n865-witch-targets (v0.0.865): "The Witch's Targets and Crooked Step's Tier 2".
// Do: When Tirza (level 1) opens Hexing Stare, Crooked Step or Hold the Hex, read the card.
// Expect: Target reads "One enemy" (Hold the Hex: "One enemy suffering from…"), no "you perceive"; Crooked Step's Tier 2 reads "As Tier 1,
// but 1 round."
import { kit, check, needsEyes, done } from "./_kit.mjs";
const K = await kit();
const t = K.actor("Tirza (level 1)");
const AC = await K.mod("actioncard"), CM = await K.mod("cardmodel");
// the card the sheet opens (buildActionCard: the open card and the short one under the row) and the one with a title (buildSoloCard), on her own items
const faces = async it => ({ full: K.text(await AC.buildActionCard(it, { actor: t, use: true })), short: K.text(await AC.buildActionCard(it, { actor: t, short: true })), solo: K.text(await AC.buildSoloCard(it, { actor: t })) });
const targetOf = text => (text.match(/Target: ([^\n]*)/) ?? [])[1] ?? null;
for (const [name, want] of [["Hexing Stare", /^One enemy$/], ["Crooked Step", /^One enemy$/], ["Hold the Hex", /^One enemy suffering from /]]) {
  const it = K.own(t, name, "action"), m = CM.cardModel(it, { actor: t }), f = await faces(it);
  const shown = Object.values(f).map(targetOf);
  check(`${name}: Target reads "${name === "Hold the Hex" ? "One enemy suffering from…" : "One enemy"}" on every face of its card`, want.test(m.grid.target) && shown.every(x => x !== null && want.test(x)), { model: m.grid.target, shown });
  check(`${name}: no "you perceive" anywhere on the card or in the item`, !Object.values(f).some(x => /perceive/i.test(x)) && !/perceive/i.test(JSON.stringify(it.toObject().system)), Object.values(f).filter(x => /perceive/i.test(x)));
  if (name === "Hold the Hex") check('Hold the Hex: the whole Target is "One enemy suffering from a condition or ongoing effect from one of your [Witch] Actions"', m.grid.target === "One enemy suffering from a condition or ongoing effect from one of your [Witch] Actions", m.grid.target);
  if (name === "Crooked Step") {
    for (const x of Object.keys(f)) f[x] = f[x].replace(/@Effect\[[^\]]*\]\{([^}]*)\}/g, "$1");
    const tier2 = (f.full.match(/Tier 2 (.*?) Tier 3 /s) ?? [])[1];
    check('Crooked Step: Tier 2 reads "As Tier 1, for 1 round."', tier2 === "As Tier 1, for 1 round." && Object.values(f).every(x => /Tier 2 As Tier 1, for 1 round\. Tier 3 /.test(x)), { tier2 });
    check("Crooked Step: Tier 1 still says its 2 rounds, so Tier 2's \"1 round\" has something to shorten", /Tier 1 For 2 rounds.* Tier 2 /.test(f.full), f.full);
  }
}
// the same for the compendium's own Actions (what a new Witch gets)
check("the compendium's Hexing Stare, Crooked Step and Hold the Hex have the same Targets", ["Hexing Stare", "Crooked Step"].every(n => K.item(n, "actions").system.targets === "One enemy") && /^One enemy suffering from /.test(K.item("Hold the Hex", "actions").system.targets));
needsEyes("That the card opens from the sheet and its Target line is laid out right (its words are checked).");
done();
