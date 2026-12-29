// foundry/to-test.md, n869-heat-haze-cover (v0.0.870, Rev 2): "Heat Haze's smoke gives Medium cover".
// Setup: In a started combat, give Ragde (level 1) his Fire Gate (Channel Elements) and stand him between the Orc Warrior and an ally.
// Do: Use Heat Haze's 0 AP Version from the roll dialog, and once from the Token HUD.
// Expect: No Area to place and no Area button in the dialog. Heat Haze (Smoke) is on Ragde.
// Do: Have the Orc Strike the ally.  Expect: The Orc's roll dialog shows Medium cover (2 Field Banes) from Ragde, not Low.
// Do: Remove the Effect (or switch the Fire Gate off) and open the Strike again.  Expect: It is Low again.
// Do: Use the 1 AP Version.  Expect: It still places its 2 Emanation.
// The Strike is the orc's Barbed Javelin (the ally is 2 squares away, past the Reach of its hands). A use that starts itself over without end would
// freeze this file as it does the browser: it is stopped after 200 starts, and its check fails.
import { mapTable, pageOf, check, needsEyes, note, done, pause, until, aim } from "./_x-c.mjs";
const K = await mapTable();
const ragde = K.actor("Ragde (level 1)"), orc = K.actor("Orc Warrior"), ally = K.actor("Durgan (level 1)"), r = K.place(ragde, 5, 5); const o = K.place(orc, 4, 5), al = K.place(ally, 6, 5);
await K.startFight([ragde, orc, ally]);
const gate = async m => { await K.co(ragde).update({ "flags.twod12.ap": 4 }); await K.own(ragde, "Channel Elements", "action").unsetFlag("twod12", "used"); await K.play(ragde, K.own(ragde, "Channel Elements", "action"), { opts: { mode: m } }); };
await gate("Fire Gate");
const haze = K.own(ragde, "Heat Haze", "action"), smoke = () => ragde.effects.find(e => e.name === "Heat Haze (Smoke)");
let starts = 0; const req = haze.system.requirements;
Object.defineProperty(haze.system, "requirements", { configurable: true, get() { if (++starts > 200) throw new Error("the use starts itself over without end"); return req; } });
/** The 0 AP Version used: what is left after it. */
const use = async fn => {
  starts = 0; let error = "", bar = false; const zones = K.scene.regions.length;
  try { await Promise.race([fn().then(() => until(smoke)), pause(3000)]); } catch (e) { error = e.message; }
  if (K.bar() || K.placing()) { bar = true; K.key("Escape"); }
  return { error, bar, zones: K.scene.regions.length - zones, smoke: !!smoke() };
};
const worked = u => !u.error && !u.bar && !u.zones && u.smoke;

// ---- the 0 AP Version
let one = "", none = "";
const areaOf = w => pageOf(K.winHtml(w)).querySelectorAll('[data-act="place"]').length;
const dlg = await use(() => K.play(ragde, haze, { tier: 0, look: (w, n) => {
  if (n > 1) return;
  const ver = ap => K.press(w, { dataset: { ...pageOf(K.winHtml(w)).querySelector(`[data-act="ver"][data-ap="${ap}"]`).dataset } });
  ver(1); one = areaOf(w); ver(0); none = areaOf(w);
} }));
check("the dialog: an Area button for 1 AP, none once 0 AP is chosen", one > 0 && none === 0, [one, none]);
check("0 AP from the roll dialog: no Area to place, and Heat Haze (Smoke) is on Ragde", worked(dlg), dlg);
await smoke()?.delete();
const btn = (await K.openHud(ragde)).querySelector(`[data-item-id="${haze.id}"] [data-hud="use"][data-ap="0"]`);
const hud = await use(() => K.answering(() => btn.click(), 0));
check("0 AP from the Token HUD: the same", worked(hud), hud);
await smoke()?.delete();

// ---- the orc's Strike on the ally behind him; the smoke is put on him from the compendium, whatever the use did
let named = "";   // what the window counts the cover's Banes as (each kind of Bane has its limit): "field"
const strike = async () => {
  game.combat.turn = game.combat.turns.findIndex(c => c.actor === orc); aim(orc, ally); let row = "";
  await K.play(orc, K.own(orc, "Barbed Javelin", "action"), { roll: false, look: w => { K.foldsOpen(w); named = w.inp.chips?.find(x => x.id === "syn:cover")?.bb ?? ""; row = pageOf(K.winHtml(w)).querySelector('[data-id="syn:cover"]')?.closest(".rd-line")?.textContent.replace(/\s+/g, " ").trim() ?? "no cover"; } });
  game.combat.turn = game.combat.turns.findIndex(c => c.actor === ragde); return row;
};
const drop = () => { aim(ragde); return K.dropOnToken(r, "Heat Haze (Smoke)"); };   // his token selected: the Effect is his own
await drop(); const medium = await strike(), kind = named;
check("with the smoke, the orc's dialog has Medium cover, 2 Banes, and counts them as Field", /^▼2 ?Medium cover/.test(medium) && kind === "field", [medium, kind]);
K.put(r, 5, 7); const aside = await strike(); K.put(r, 5, 5); const between = await strike();
check("that cover is Ragde's: with him 2 squares aside, his smoke still on, there is none", aside === "no cover" && !!smoke() && between === medium, [aside, between]);
await smoke().delete(); const low = await strike();
await drop(); const again = await strike(); await gate("Earth Gate"); const off = await strike();
check("the Effect removed: Low again, 1 Bane", /^▼1 ?Low cover/.test(low), low);
check("the Effect on him but his Fire Gate off: Low", /^▼2/.test(again) && !!smoke() && /^▼1 ?Low cover/.test(off), [again, off, !!smoke()]);

// ---- the 1 AP Version
await gate("Fire Gate"); await haze.unsetFlag("twod12", "used"); let bar = null; starts = 0;
await K.play(ragde, haze, { ap: 1, confirm: b => { bar = K.text(b.el.innerHTML).replace(/\s+/g, " "); } });
const z = K.zones()[0];
check("1 AP: it shows its 2 Emanation around him, and places it", /2 Emanation/.test(bar ?? "") && !!z && z.cells.includes("3,5") && z.cells.includes("7,5") && !z.cells.includes("2,5"), [bar, z?.cells]);
check("the row says whose cover it is (Lucas, v0.1.25)", /Ragde \(level 1\) is in the way/.test(medium), medium);
{ // a player who may not see his token's name reads "a creature", here and over the map (loe.mjs)
  await smoke()?.delete(); await gate("Fire Gate"); await drop();
  const CV = await K.mod("cover"), L = await K.mod("loe"), tok = x => x.object, words = () => { const cv = CV.coverBetween(tok(o), tok(al)); return [CV.coverWhy(cv), L.loeLabel(cv)].join(" | "); };
  const was = { gm: game.user.isGM, mode: r.displayName, own: r.isOwner }, seen = words();
  game.user.isGM = false; r.displayName = 0; Object.defineProperty(r, "isOwner", { value: false, configurable: true }); const hid = words(); game.user.isGM = was.gm; r.displayName = was.mode; delete r.isOwner;
  check("a hidden name stays hidden", /Ragde/.test(seen) && !/Ragde/.test(hid) && /A creature is in the way \| .*a creature on the center line/.test(hid), [seen, hid]);
}
needsEyes("In Foundry: the 0 AP Version from the dialog and from the HUD (the browser must not freeze).");
done();
