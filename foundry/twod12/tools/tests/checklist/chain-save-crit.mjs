// foundry/to-test.md, chain-save-crit (v0.0.785): "A Critical Save stops it, then the card folds".
// Do: When the Ogre Chieftain uses the test Save chain from the test chain-save on Aveline, Durgan and Sylwen, set the DC to 1 in Durgan's Save window
//   (a total 20 over it is a Critical).
// Expect: The head says "Chain stopped at 2". Durgan's row has the gold Critical pill and "Stops", Sylwen's is dimmed "Not reached". The last line reads
//   "The chain stops: Durgan's Save is a Tier 3, a Critical."
// Do: Damage and Apply every row.   Expect: The card folds to its head and the chips of those who rolled (Durgan's a Critical), as a finished Save card.
// Do: Open the Encounter Log.       Expect: It says "stopped at Durgan".
// Four clients (_x-f.mjs): the GM and the three heroes' players; each Save is rolled in its player's own window.
import { check, needsEyes, stale, done } from "./_kit.mjs";
import { saveChain, rollThere, cardOn } from "./_x-f-chain.mjs";
const T = await saveChain({ heroes: ["Aveline", "Durgan", "Sylwen"] });
await T.gm((K, X) => X.press("begin"));
await rollThere(T, "aveline", [2, 5]);
const w = await rollThere(T, "durgan", [10, 11], { dc: 1 });
const c = await cardOn(T, "gm", x => /stopped/.test(x.head)), row = n => c.rows.find(r => r.name === n);
check("the head says \"Chain stopped at 2\"", / · Chain stopped at 2( Damage)?$/.test(c.head), c.head);
const pill = await T.gm((K, X) => X.chainEl().querySelectorAll(".chn-it")[1].querySelectorAll(".cc-pill").map(p => ({ cls: p.className, words: X.words(p) })));
check("Durgan's row has the Critical pill and \"Stops\"", /\bcrit\b/.test(pill[0]?.cls ?? "") && /Stops/.test(row("Durgan").words) && /\bstop\b/.test(row("Durgan").cls), { pill, row: row("Durgan"), w: w?.title });
check("Aveline's row, no Critical, has neither", !/Stops/.test(row("Aveline").words) && /\bdone\b/.test(row("Aveline").cls), row("Aveline"));
check("Sylwen's row reads \"Not reached\", marked off (the class the look dims)", /Not reached$/.test(row("Sylwen").words) && /\boff\b/.test(row("Sylwen").cls) && !row("Sylwen").roll, row("Sylwen"));
check("the last line: \"The chain stops: Durgan's Save is a Tier 3, a Critical.\"", c.foot === "The chain stops: Durgan (level 1)'s Save is a Tier 3, a Critical.", c.foot);
const syl = await T.sylwen(async (K, X) => { await X.pause(150); return { windows: X.windows().map(a => a.title), card: X.chain().head }; });
check("Sylwen's player never gets a window, and sees the chain stopped", !syl.windows.some(t => /Save/.test(t)) && /stopped at 2/.test(syl.card), syl);

const before = await T.gm((K, X) => X.chain().settled);
await T.gm(async (K, X) => { X.chainEl().querySelector('[data-twod12="ccSaveDamage"]').click(); await X.until(() => X.chain().settled && !X.chainEl().querySelector('[data-twod12="ccSaveDamage"]'), 20000); await X.pause(60); });
const f = await T.gm((K, X) => ({ ...X.chain(), body: !!X.chainEl().querySelector("details.cc-fold .cc-foldbody .chn-rows"), open: X.chainEl().querySelector("details.cc-fold")?.hasAttribute("open"), chips: X.chainEl().querySelectorAll(".cc-foldc").map(e => ({ words: X.words(e), crit: !!e.querySelector(".cc-pill.crit") })), dmg: X.actor("Aveline").system.totalDamage }));
stale("Damage applies itself by default since v0.0.881 (the setting Apply damage automatically): there is no Apply to press.");
check("the damage lands as Damage is pressed (Aveline's Tier 1)", f.dmg > 0, f.dmg);
check("once every damage is in, the card folds: its head, the rows inside the fold, closed", before === false && f.settled && f.body && !f.open && /stopped at 2$/.test(f.head), { before, head: f.head, body: f.body, open: f.open });
check("the fold's chips are those who rolled, Durgan's a Critical; nobody not reached", f.chips.length === 2 && f.chips.some(x => /Durgan/.test(x.words) && x.crit) && f.chips.some(x => /Aveline/.test(x.words) && !x.crit), f.chips);

const log = await T.gm(async (K, X) => {
  (await K.mod("enclog")).toggleEncounterLog(); const w = await X.until(() => X.windows().find(x => x.id === "twod12-encounter-log")), at = () => X.words(w.element.querySelector(".window-content"));
  w.element.querySelector('[data-tab="log"]')?.click(); await X.until(() => /Test Save Chain/.test(at())); return at();
});
check("the Encounter Log says \"stopped at Durgan\"", /Test Save Chain[^.]*\(chain: 2 of 3, stopped at Durgan/.test(log), log.slice(0, 900));
needsEyes("The gold of the Critical pill and Sylwen's row dimmed, on the real card.");
await T.stop(); done();
