// Run with: node tools/tests/run.mjs (or node tools/tests/t549.mjs)
// P1b (archive/foundry-plans/p1b-plan.md, step 1; Lucas 2026-12-15, "All recommended"): the freeze of today's chip Check before the split. The Check window's
// input, answer and HTML for a Check with no creature, a dc:targets Check against two (one DC, the "second creature" Bane, both creatures' rule lines
// on the one roll) and a vs: Check against one; chipRollTargets for those three. P1b changes only a vs: Check against two or more: these stay equal.
import * as K from "./t501-corpus.mjs";
K.stubs();
globalThis.game.settings ??= { get: () => false };
const ROOTURL = new URL("../../", import.meta.url).href;
const CW = await import(ROOTURL + "module/checkwindow.mjs");
const RD = await import(ROOTURL + "module/rolldlg.mjs");
const { chipRollTargets } = await import(ROOTURL + "module/inline.mjs");

const modes = [["publicroll", "Public Roll"], ["gmroll", "Private GM Roll"]];
const orc = { uuid: "Actor.orc", name: "Orc Warrior" }, gob = { uuid: "Actor.gob", name: "Goblin Sneak" };
const STATES = {
  "no creature (Kaela's Appeal Check from her sheet)": {
    cfg: { attr: "appeal" }, list: [],
    st: { title: "Appeal Check: Kaela", heading: "Appeal Check", actorName: "Kaela", attrKey: "appeal", baseMod: 2, dc: 13, rollModes: modes, rollMode: "publicroll", notices: [], notes: [], allowRoutine: true,
      mods: [{ id: "Actor.kaela|fx1:0", name: "Exhausted 1", banes: 1, boons: 0, match: true, where: "on you", lasts: "EoE", text: "1 Bane." }] }
  },
  "dc:targets against two (Sylwen's Tumble chip)": {
    cfg: { attr: "appeal", dcTargets: true }, list: [orc, gob],
    st: { title: "Appeal roll: Sylwen vs Orc Warrior, Goblin Sneak", heading: "Appeal roll", actorName: "Sylwen", attrKey: "appeal", baseMod: 3, dc: 14, canTarget: true, rollModes: [], notices: [], notes: [],
      vs: { names: "Orc Warrior, Goblin Sneak", dc: 14, banes: 1, count: 2 },
      mods: [{ id: "Actor.orc|fxA:0", name: "Coat of Plates", banes: 2, boons: 0, match: true, where: "Orc Warrior" }, { id: "Actor.gob|fxB:0", name: "Vulnerable 1", boons: 1, banes: 0, match: true, where: "Goblin Sneak" },
        { id: "syn:vs", name: "A second creature", banes: 1, boons: 0, match: true }] }
  },
  "vs: against one (Tobin's vs:mind chip on the Orc Warrior)": {
    cfg: { attr: "appeal", dcTargets: true, vsAttr: "mind" }, list: [orc],
    st: { title: "Appeal Check: Tobin vs Orc Warrior", heading: "Appeal Check", actorName: "Tobin", attrKey: "appeal", baseMod: 3, dc: 12, canTarget: true, rollModes: modes, rollMode: "publicroll", notices: [], notes: [],
      vs: { names: "Orc Warrior", dc: 12, banes: 0, count: 1, attr: "mind", each: [{ name: "Orc Warrior", uuid: "Actor.orc", dc: 12 }] },
      mods: [{ id: "Actor.orc|fxA:0", name: "Rolls against them: 2 Banes", banes: 2, boons: 0, match: true, where: "Orc Warrior" }] }
  }
};
for (const [name, { cfg, list, st }] of Object.entries(STATES)) {
  console.log(`--- ${name}`);
  console.log("chipRollTargets:", JSON.stringify(chipRollTargets(cfg, list).map(a => a.name)));
  const rst = CW.checkState(st);
  console.log("input:", JSON.stringify(CW.checkInput(st)));
  console.log("result:", JSON.stringify(CW.checkResult(st, rst)));
  console.log("html:", CW.checkRollHtml(st, rst));
  RD.addManual(rst, "shared", "bane"); RD.addManual(rst, "shared", "plus");
  console.log("a Bane and +1 by hand:", JSON.stringify(CW.checkResult(st, rst)));
}
console.log("all ok");
