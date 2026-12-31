// Run with: node tools/tests/run.mjs (or node tools/tests/t640.mjs)
// v0.0.952 (Lucas, 2026-12-23: "Build step 1 & Echo"): a spell's Overcast is data (system.overcast), never read out of a sentence; the card's line, the
// roll window and the sheet read it; and Echo's round reaches what a spell's Tiers, Saves and buttons give, not only its Zones.
import fs from "node:fs";
import { ash, check, done } from "./checklist/_ash.mjs";
const K = await ash(), A = K.ash;
const M = await K.mod("magic"), I = await K.mod("inline"), AX = await K.mod("actions"), CD = await K.mod("ccdamage"), FX = await K.mod("effects"), AS = await K.mod("actionsheet"), CM = await K.mod("cardmodel");
const Flat = globalThis.Roll; let turns = 0;
globalThis.Roll = class extends Flat { async evaluate() { A.face = 1 + (++turns % 2); return super.evaluate(); } };

console.log("--- the field");
const spells = K.raw.actions.filter(i => (i.system?.traits ?? []).includes("spell")), withOv = spells.filter(i => i.system.overcast?.school?.length || i.system.overcast?.stretches?.length);
check(`the spells with an Overcast hold it as data (${withOv.length} of ${spells.length})`, withOv.length >= 12 && !spells.some(i => i.system.linesAfter), withOv.length);
check("what a stretch gives is a button, one its own words show, on Tiers it names or on its area", withOv.every(i => i.system.overcast.stretches.every(s => !s.gives || ((s.tiers.length || i.system.areaCfg?.keep) && /^@\w+\[/.test(s.gives) && (s.text.includes(s.gives) || (s.gives.match(/@\w+\[(?:[^\[\]]|\[[^\]]*\])*\](?:\{[^}]*\})?/g) ?? []).every(c => /\|on:\d/.test(c) || s.text.includes(/\{([^}]*)\}$/.exec(c)?.[1] ?? "?")))))), withOv.map(i => i.system.overcast));
check("the card's line is written from it, a row each", CM.cardModel(K.item("Heartfire", "actions")).after.map(l => `${l.label}: ${l.rows.length}`).join() === "Overcast: 2");
check("rewording a stretch changes nothing it does", M.withStretches({ x1: "" }, [{ text: "any words", tiers: [1], gives: "@Condition[prone]{Prone}" }]).x1 === "@Condition[prone]{Prone}");
const cardFiles = fs.readdirSync(new URL("../../../../book/cards/stage0/", import.meta.url)).filter(f => f.endsWith(".json"));
check("no card of the book writes it as a line", !cardFiles.some(f => /"label": "Overcast"/.test(fs.readFileSync(new URL(`../../../../book/cards/stage0/${f}`, import.meta.url), "utf8"))));

console.log("--- the sheet edits it");
const sheetOf = sys => AS.actionTabHtml({ sys, v: 0 });
const plain = JSON.parse(JSON.stringify(K.raw.actions.find(i => i.name === "Blood Bloom").system)), html = sheetOf(plain);
check("a [Spell] has Carry, Echo, Safe, its stretch's Tiers and what it gives", ["@ovschool.carry", "@ovschool.echo", "@ovschool.safe", "@ov.0.surge", "@ov.0.text", "@ov.0.tier.1", "@ov.0.gives"].every(f => html.includes(`"${f}"`)) && html.includes('data-as="ovadd"'));
check("an Action that is no [Spell] hasn't", !sheetOf({ ...plain, traits: ["strike"] }).includes("@ovschool"));

console.log("--- Echo");
const roundsOf = a => a.effects.map(e => ({ name: e.name, until: e.flags?.twod12?.duration?.until ?? "", rounds: e.flags?.twod12?.remaining }));
const cast = async (action, echo) => {
  const w = K.actor("Tirza (level 1)"), t = K.actor("Ash Acolyte");
  await K.learn(w, action);
  await A.fight(w, t); A.turnOf(w);
  await w.update({ "system.surge": 6 }); w.system.surge = 6;
  A.target(t);
  const n = K.messages.length;
  await AX.useAction(w, K.own(w, action, "action"), { rdState: { overcast: { school: ["echo", "echo:2"].slice(0, echo), path: [] } } }); await A.settle();
  const m = A.since(n).find(x => x.flags?.twod12?.saveCard);
  if (m) {
    m.flags.twod12.saveCard.cfg.dc = 60;
    await I.saveRollAll(m); await A.settle();
    if (m.flags.twod12.saveCard.rows[0].result?.ccComps?.length) { await I.saveDamage(m); await A.settle(); }
    const dmg = A.since(n).filter(x => x.flags?.twod12?.ccDmg).at(-1);
    if (dmg && !dmg.flags.twod12.ccDmg.rows[0].applied) { await CD.ccDamageClick("ccApply", { dataset: { row: "0", factor: "1" } }, dmg); await A.settle(); }
  }
  return { fx: roundsOf(t), m };
};
for (const n of ["Crooked Step", "Frays of Sleep"]) {
  const r = []; for (const e of [0, 1, 2]) r.push((await cast(n, e)).fx.filter(x => x.until === "rounds").map(x => `${x.name} ${x.rounds}`).join(", "));
  console.log(`  ${n}, Echo 0 / 1 / 2 times: ${r.join(" | ")}`);
  const num = s => s.split(", ").map(x => Number(x.match(/(\d+)$/)?.[1]));
  check(`${n}: each Echo is one round more on everything it gives in rounds`, r[0] && num(r[1]).every((x, i) => x === num(r[0])[i] + 1) && num(r[2]).every((x, i) => x === num(r[0])[i] + 2), r);
}
const chip = async (ctx, text = "@Condition[hindered|rounds:2]{Hindered}") => { const t = K.actor("Ash Acolyte"); await I.applyConditionChip(text, { targets: [{ uuid: t.uuid, name: t.name }], ...ctx }); await A.settle(); return roundsOf(t)[0]; };
const card = echo => ({ getFlag: (_, k) => (k === "action" ? { echo } : null) });
check("a button clicked on the spell's card has it too", (await chip({ message: card(1) }))?.rounds === 3 && (await chip({ message: card(0) }))?.rounds === 2);
check("only a duration in rounds grows: an EoT one stays", (await chip({ echo: 1 }, "@Condition[hindered|eot]{Hindered}"))?.until === "endOfTurn");
check("no Echo adds nothing to the origin", Object.keys(FX.echoRounds(0)).length === 0 && FX.echoRounds(2).extraRounds === 2);
done();
