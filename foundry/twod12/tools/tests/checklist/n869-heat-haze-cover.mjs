// foundry/tested-by-code.md, n869-heat-haze-cover (v0.0.870, Rev 3): "Heat Haze's passive gives Medium cover" (v0.1.91: a passive, not a 0 AP toggle).
// Setup: In a started combat, stand Ragde (level 1) between the Orc Warrior and an ally, his Fire Gate on (Channel Elements).
// Do: Have the Orc Strike the ally.  Expect: The Orc's roll dialog shows Medium cover (2 Field Banes) from Ragde, not Low.
// Do: Have the ally Strike the Orc.  Expect: The same: whoever is behind him has it.
// Do: Switch to the Earth Gate and open the Strike again.  Expect: It is Low again.
// Do: Use Heat Haze.  Expect: It costs 1 AP and places its 2 Emanation.
// The Strike is the orc's Barbed Javelin (the ally is 2 squares away, past the Reach of its hands).
import { mapTable, pageOf, check, needsEyes, note, done, pause, until, aim } from "./_x-c.mjs";
const K = await mapTable();
const ragde = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior"), ally = K.actor("Durgan (level 1)"), r = K.place(ragde, 5, 5); const o = K.place(orc, 4, 5), al = K.place(ally, 6, 5);
await K.startFight([ragde, orc, ally]);
const gate = async m => { await K.co(ragde).update({ "flags.twod12.ap": 4 }); await K.own(ragde, "Channel Elements", "action").unsetFlag("twod12", "used"); await K.play(ragde, K.own(ragde, "Channel Elements", "action"), { opts: { mode: m } }); };
await gate("Fire Gate");
const haze = K.own(ragde, "Heat Haze", "action"), lit = () => ragde.effects.some(e => e.name === "Fire Gate");
check("Heat Haze has one Version, of 1 AP, and its card prints the passive", haze.system.versions.length === 1 && haze.system.versions[0].ap === 1 && /Medium Cover/.test(JSON.stringify(haze.system)), haze.system.versions.map(v => v.ap));

// ---- the orc's Strike on the ally behind him
let named = "";   // what the window counts the cover's Banes as (each kind of Bane has its limit): "field"
const strike = async () => {
  game.combat.turn = game.combat.turns.findIndex(c => c.actor === orc); aim(orc, ally); let row = "";
  await K.play(orc, K.own(orc, "Barbed Javelin", "action"), { roll: false, look: w => { K.foldsOpen(w); named = w.inp.chips?.find(x => x.id === "syn:cover")?.bb ?? ""; row = pageOf(K.winHtml(w)).querySelector('[data-id="syn:cover"]')?.closest(".rd-line")?.textContent.replace(/\s+/g, " ").trim() ?? "no cover"; } });
  game.combat.turn = game.combat.turns.findIndex(c => c.actor === ragde); return row;
};
const medium = await strike(), kind = named;
check("with the Fire Gate on, the orc's dialog has Medium cover, 2 Banes, and counts them as Field", /^▼2 ?Medium cover/.test(medium) && kind === "field", [medium, kind]);
K.put(r, 5, 7); const aside = await strike(); K.put(r, 5, 5); const between = await strike();
check("that cover is Ragde's: with him 2 squares aside, his Gate still on, there is none", aside === "no cover" && lit() && between === medium, [aside, between]);
{ const CV = await K.mod("cover"), back = CV.coverWhy(CV.coverBetween(al.object, o.object)), there = CV.coverWhy(CV.coverBetween(o.object, al.object)); check("the orc has it too, from the ally: every creature behind him", /Medium/i.test(JSON.stringify([CV.coverBetween(al.object, o.object)?.label ?? "", back])) || CV.coverBetween(al.object, o.object)?.level === CV.coverBetween(o.object, al.object)?.level, [back, there]); }
await gate("Earth Gate"); const off = await strike();
check("his Fire Gate off: Low, 1 Bane", !lit() && /^▼1 ?Low cover/.test(off), off);

// ---- the 1 AP Version
await gate("Fire Gate"); await haze.unsetFlag("twod12", "used"); let bar = null;
await K.play(ragde, haze, { ap: 1, confirm: b => { bar = K.text(b.el.innerHTML).replace(/\s+/g, " "); } });
const z = K.zones()[0];
check("1 AP: it shows its 2 Emanation around him, and places it", /2 Emanation/.test(bar ?? "") && !!z && z.cells.includes("3,5") && z.cells.includes("7,5") && !z.cells.includes("2,5"), [bar, z?.cells]);
check("the row says whose cover it is (Lucas, v0.1.25)", /Ragde \(level 1\) is in the way/.test(medium), medium);
{ // a player who may not see his token's name reads "a creature", here and over the map (loe.mjs)
  if (!lit()) await gate("Fire Gate");
  const CV = await K.mod("cover"), L = await K.mod("loe"), tok = x => x.object, words = () => { const cv = CV.coverBetween(tok(o), tok(al)); return [CV.coverWhy(cv), L.loeLabel(cv)].join(" | "); };
  const was = { gm: game.user.isGM, mode: r.displayName, own: r.isOwner }, seen = words();
  game.user.isGM = false; r.displayName = 0; Object.defineProperty(r, "isOwner", { value: false, configurable: true }); const hid = words(); game.user.isGM = was.gm; r.displayName = was.mode; delete r.isOwner;
  check("a hidden name stays hidden", /Ragde/.test(seen) && !/Ragde/.test(hid) && /A creature is in the way \| .*a creature on the center line/.test(hid), [seen, hid]);
}
done();
