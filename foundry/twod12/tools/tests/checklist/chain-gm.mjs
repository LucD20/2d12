// foundry/to-test.md, chain-gm (v0.0.783): "The player logged out: the GM rolls".
// Setup: The test chain-begin again, with Tobin's player logged out.
// Do: As the GM, pick Instinct, then click Begin.
// Expect: The GM gets every window, each against that creature's Instinct DC.
// The Effect of chain-begin's Setup is made by hand here; the one "Set it up" makes is chain-begin's red check (bugs-F.md, 4).
// Three clients (_x-f.mjs): Tobin's player uses Tumble, then logs out; Kaela's stays and must get nothing.
import { check, done } from "./_kit.mjs";
import { tumbleChain, rollThere, openWindows, cardOn } from "./_x-f-chain.mjs";
const T = await tumbleChain({ bane: true }), NAMES = ["Orc Warrior", "Goblin Sneak", "Ogre Chieftain"];
await T.leave("tobin");
const dcs = await T.gm((K, X, l) => l.map(n => 11 + X.actor(n).system.attributes.instinct), NAMES);
const words = await T.gm(async (K, X) => { X.press("pick", null, 1); await X.until(() => X.chain().foot && X.chainEl().querySelector('.chn-begin:not([disabled])')); const b = X.chainEl().querySelector('[data-chn="begin"]'), w = X.words(b); b.click(); return w; });
check("the GM picks for Tobin: Begin says Instinct", words === "Begin: Instinct", words);
const faces = [[7, 8], [6, 9], [9, 10]], seen = [];
for (const [k, name] of NAMES.entries()) {
  const w = await rollThere(T, "gm", [], { look: true });
  seen.push({ ...w, open: await openWindows(T), dc: await T.gm((K, X) => X.windows().find(a => a.element.classList.contains("rolldlg"))?.rst?.noTargetDc) });
  await rollThere(T, "gm", faces[k]); await cardOn(T, "gm", `c => /\\bT\\d\\b/.test(c.rows[${k}].words)`);
}
check("the GM gets every window, one at a time, and nobody else any", seen.length === 3 && seen.every((s, k) => Object.keys(s.open).join() === "gm" && s.open.gm.length === 1 && s.title.endsWith(`(link ${k + 1} of 3)`)), seen.map(s => s.open));
check("each window is an Instinct roll against that creature's own Instinct DC", seen.every((s, k) => s.title.startsWith("Instinct roll") && s.dc === dcs[k] && s.words.includes(`Against ${NAMES[k]}: Instinct DC`)), { dcs, got: seen.map(s => [s.title, s.dc]) });
const rows = (await cardOn(T, "kaela", c => /T\d/.test(c.rows[2].words))).rows.map(r => r.words);
check("the three rolls are on the card's rows, on the other player's screen too", rows.length === 3 && rows.every(w => /\bT[123]\b/.test(w)), rows);
await T.stop(); done();
