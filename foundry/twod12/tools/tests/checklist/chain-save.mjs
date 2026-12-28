// foundry/to-test.md, chain-save (v0.0.785): "A Save chain: one list, one Save at a time, in order".
// Setup: A fight with Aveline, Durgan, Sylwen and Kaela in it (Kaela's player logged out). On the Ogre Chieftain make a test Action (Traits Chain, Save,
// Power; a Body Save; Tier 1 2d6, Tier 2 1d6; the Chain field ["roll:critical"]).
// Do: Target the four and use it.   Expect: One head "Body Save · DC 14 · Chain 4 creatures", the Tier lines, "The chain stops on a Critical.", then one row a
//   creature (no second "Chain" head, nobody twice), with one line between blocks. "4 Saves, top first" and one Begin, no Roll all.
// Do: Reorder them on its card and click Begin.   Expect: The head says "Chain 2 of 4" while it runs. Each player gets its own Save window in the chosen
//   order; the GM gets Kaela's.
// Do: Look at the rows while it runs.   Expect: Only the row now has Roll ("X makes its Save."), and the waiting rows are dimmed.
// Do: Roll each Save.   Expect: A rolled row shows its Tier, total, = and Apply. Each Tier's damage is rolled once.
// Four clients (_x-f.mjs): the GM, Aveline's, Durgan's and Sylwen's players; Kaela's is logged out.
import { check, needsEyes, stale, done } from "./_kit.mjs";
import { saveChain, openWindows, rollThere, cardOn, pause } from "./_x-f-chain.mjs";
const T = await saveChain({ off: ["Kaela"] });

const c0 = await cardOn(T, "gm"), dcOf = await T.gm((K, X) => 11 + X.actor("Ogre Chieftain").system.powerMod);
check("one head: the Save, its DC (11 + the ogre's Power Modifier) and \"Chain 4 creatures\"", c0?.head.replace(/ Damage$/, "") === `Body Save · DC ${dcOf} · Chain 4 creatures` && (c0.words.match(/Body Save/g) ?? []).length === 1, { head: c0?.head, dcOf });
stale(`The head's DC is ${dcOf}, not 14: 11 + the Power Modifier, and the ogre's is typed 2.`);
check("no second Chain head", (await T.gm((K, X) => X.chainEl().querySelectorAll(".cc-savehead").length)) === 1);
check("the Tier lines: Tier 1 2d6, Tier 2 1d6", /T1 Vigor 2d6 T2 Vigor 1d6/.test(c0.words), c0.words);
check("the line \"The chain stops on a Critical.\", between the Tiers and the rows", c0.rule === "The chain stops on a Critical." && c0.words.indexOf("T2") < c0.words.indexOf(c0.rule) && c0.words.indexOf(c0.rule) < c0.words.indexOf("Aveline"), c0.words);
check("one row a creature, nobody twice", c0.rows.map(r => r.name).join() === "Aveline,Durgan,Sylwen,Kaela" && ["Aveline", "Durgan", "Sylwen", "Kaela"].every(n => c0.words.split(n).length === 2), c0.rows.map(r => r.words));
check("\"4 Saves, top first\" and one Begin", c0.foot === "4 Saves, top first Begin" && c0.btns.filter(b => b === "begin").length === 1, c0.foot);
check("no Roll all, for the GM either", !/Roll all/i.test(c0.words) && !(await T.gm((K, X) => !!X.chainEl().querySelector('[data-twod12="saveRollAll"]'))));

// the order chosen on the card with its arrows: Sylwen, Aveline, Kaela, Durgan
await T.gm(async (K, X) => { for (const [n, d] of [["Sylwen", "up"], ["Sylwen", "up"], ["Kaela", "up"]]) { const v = K.messages.at(-1).getFlag("twod12", "chainRun").rev; X.press(d, n); await X.until(() => K.messages.at(-1).getFlag("twod12", "chainRun").rev > v); await X.pause(20); } });
const c1 = await cardOn(T, "aveline", c => c.rows[0]?.name === "Sylwen" && c.rows[2]?.name === "Kaela");
check("reordered on the GM's card, the players' cards have the new order", c1?.rows.map(r => r.name).join() === "Sylwen,Aveline,Kaela,Durgan", c1?.rows.map(r => r.name));

await T.gm((K, X) => X.press("begin"));
const order = [["sylwen", "Sylwen", [7, 8]], ["aveline", "Aveline", [2, 5]], ["gm", "Kaela", [3, 4]], ["durgan", "Durgan", [2, 3]]], seen = [], cards = [];
for (const [id, name, faces] of order) {
  const w = await rollThere(T, id, [], { look: true }); await pause(80);
  seen.push({ id, name, title: w?.title, open: Object.keys(await openWindows(T)) });
  cards.push({ gm: await cardOn(T, "gm", c => c.rows.some(r => r.roll)), other: await cardOn(T, id === "durgan" ? "aveline" : "durgan") });
  await rollThere(T, id, faces);
}
check("each player gets the Save window of their own creature, in the chosen order", ["sylwen", "aveline", "durgan"].every(id => { const s = seen.find(x => x.id === id); return new RegExp(`Body Save: ${s.name}`).test(s.title ?? ""); }), seen);
check("the GM gets Kaela's, whose player is logged out", /Body Save: Kaela/.test(seen[2].title ?? ""), seen[2]);
check("one window at a time in the whole table", seen.every(s => s.open.join() === s.id), seen);
check("while it runs the head counts: Chain 1 of 4, 2 of 4, 3 of 4, 4 of 4", cards.map(c => /Chain \d of 4/.exec(c.gm.head)?.[0]).join() === "Chain 1 of 4,Chain 2 of 4,Chain 3 of 4,Chain 4 of 4", cards.map(c => c.gm.head));
const run = cards[1].gm;
check("only the row now has Roll", cards.every(({ gm }, k) => gm.rows.filter(r => r.roll).length === 1 && gm.rows[k].roll), cards.map(c => c.gm.rows.map(r => r.roll)));
check("the row now says whose Save it is: \"Aveline makes their Save.\"", /Aveline \(level 1\) makes their Save\./.test(run.rows[1].words) && run.rows.every((r, k) => k === 1 || !/makes/.test(r.words)), run.rows[1].words);
stale('"X makes its Save." reads "makes their Save." since v0.1.14.');
check("the waiting rows are marked waiting (the class the look dims), the one now isn't", run.rows.slice(2).every(r => /\bwait\b/.test(r.cls) && /Waiting$/.test(r.words)) && !/\bwait\b/.test(run.rows[1].cls), run.rows.map(r => r.cls));
check("a player whose Save it isn't has no Roll", cards.every(c => c.other.rows.every(r => !r.roll)), cards.map(c => c.other.rows.map(r => r.words)));

const end = await cardOn(T, "gm", c => /4 of 4$/.test(c.head.replace(/ Damage$/, "")) && !c.rows.some(r => r.roll));
check("a rolled row shows its Tier and its total", end.rows.map(r => /T(\d)/.exec(r.words)?.[1]).join() === "2,1,1,1" && end.rows.every(r => / \d+$/.test(r.words)), end.rows.map(r => r.words));
stale("Apply shows only while the world setting Apply damage automatically is off; it is on by default since v0.0.881 (then the row shows its tick, = and Undo: chain-save-crit).");
const auto = await T.gm(async () => { const was = game.settings.get("twod12", "autoApplyDamage"); await game.settings.set("twod12", "autoApplyDamage", false); return was; });
check("damage is applied by itself in a new world (the setting's default)", auto === true);
const dmg = await T.gm(async (K, X) => {
  X.log.length = 0; X.dsn(5); X.faces.push(6, 5, 2);   // the d6s in the order they are thrown
  const b = X.chainEl().querySelector('[data-twod12="ccSaveDamage"]'); b?.click(); await X.until(() => X.chainEl().querySelectorAll('[data-twod12="ccApply"]').length === 4); await X.pause(80);
  const st = K.messages.at(-1).getFlag("twod12", "saveCard").tierDmg;
  return { dice: X.log.filter(l => l.what === "throw").map(l => l.dice), left: X.faces.length, comps: Object.keys(st), rows: X.chain().rows.map(r => r.words), btn: X.chainEl().querySelectorAll(".chn-it").map(r => [!!r.querySelector("[data-cc-more]"), !!r.querySelector('[data-twod12="ccApply"]')]) };
});
check("after Damage, with Apply damage automatically off, each rolled row has its = and its Apply", dmg.btn.length === 4 && dmg.btn.every(b => b[0] && b[1]), dmg);
check("each Tier's damage is rolled once: 2d6 for the three on Tier 1, 1d6 for the one on Tier 2", dmg.dice.flat(2).join() === "6,6" && dmg.left === 0, dmg);
// (a card that still writes the last Apply takes no click: pressed again until it lands)
const took = await T.gm(async (K, X) => { for (const n of ["Sylwen", "Aveline", "Kaela", "Durgan"]) { const t0 = Date.now(); while (!(X.actor(n).system.totalDamage > 0) && Date.now() - t0 < 6000) { X.press('[data-twod12="ccApply"]', n); await X.pause(120); } } return ["Aveline", "Kaela", "Durgan", "Sylwen"].map(n => { const l = X.actor(n); return l.system.totalDamage; }); });
check("Apply gives each creature its Tier's roll: 11 on Tier 1, 2 on Tier 2", took.join() === "11,11,11,2", took);
needsEyes("The rows dimmed and the one line between blocks, on the real card.");
await T.stop(); done();
