// foundry/to-test.md, chain-order (v0.0.783): "The order: drag, arrows, remove, target again".
// Setup: Tobin's chain card with several targets, with Tobin's player connected. Do every step as Tobin's player, then again as the GM. The numbers follow
//   each change, for everyone.
// Do: Drag the Ogre Chieftain to the top, then move it down one with its arrow.   Expect: The order changes for everyone each time.
// Do: Remove the Orc Warrior with its cross.                                       Expect: Its row is gone for everyone.
// Do: Target the Orc Warrior again and click the crosshairs.                       Expect: It comes back last.
// Do: Look at the card as a player who doesn't own Tobin.   Expect: No handles, arrows, crosses or Begin, only "Tobin sets the order, then the GM begins."
// Three clients (_x-f.mjs): the GM, Tobin's player and Kaela's. Every button and the drag are pressed on the card as that client's chat log drew it.
// The page has no layout (every place is 0): the drag's events prove what the card does with them, not where the mouse was.
import { check, needsEyes, note, done } from "./_kit.mjs";
import { tumbleChain, cardOn } from "./_x-f-chain.mjs";
const T = await tumbleChain(), ORC = "Orc Warrior", GOB = "Goblin Sneak", OGRE = "Ogre Chieftain";
/** The rows ("1 Orc Warrior") on every client, once this client's card has the wanted number of changes behind it. */
const rowsNow = async rev => { const out = {}; for (const id of ["gm", "tobin", "kaela"]) out[id] = await T[id](async (K, X, rev) => { await X.until(() => K.messages.find(m => m.id === X.chain()?.id)?.getFlag("twod12", "chainRun").rev >= rev, 2500); await X.pause(20); return X.chain().rows.map(r => `${r.num} ${r.name}`); }, rev); return out; };
const all = (o, ...names) => ["gm", "tobin", "kaela"].every(id => o[id].join("|") === names.map((n, i) => `${i + 1} ${n}`).join("|"));
let rev = 0;
for (const [id, who] of [["tobin", "Tobin's player"], ["gm", "the GM"]]) {
  if (id === "gm") {   // the same start again: the card's order as it was
    await T.gm(async (K, X) => { X.press("up", "Orc Warrior"); await X.pause(60); X.press("up", "Orc Warrior"); await X.pause(60); X.press("up", "Goblin Sneak"); await X.pause(60); }); rev += 3;
    const s = await rowsNow(rev); check("the GM's pass starts from the first order", all(s, ORC, GOB, OGRE), s);
  }
  await T[id](async (K, X, n) => {   // the browser's drag: picked up, over the first row's upper half, dropped
    const box = X.chainEl().querySelector(".chn-rows"), at = m => box.querySelectorAll(".chn-it").find(r => X.words(r.querySelector(".cc-cname")) === m), row = at(n);
    row.dispatchEvent(new Event("dragstart", { dataTransfer: { setData() {} } })); box.children[0].dispatchEvent(new Event("dragover", { clientY: 0 })); row.dispatchEvent(new Event("dragend"));
  }, OGRE);
  const a = await rowsNow(++rev);
  check(`${who} drags the Ogre Chieftain to the top: the new order and its numbers, for everyone`, all(a, OGRE, ORC, GOB), a);
  await T[id]((K, X, n) => X.press("down", n), OGRE);
  const b = await rowsNow(++rev);
  check(`${who} moves it down one with its arrow, for everyone`, all(b, ORC, OGRE, GOB), b);
  await T[id]((K, X, n) => X.press("rm", n), ORC);
  const c = await rowsNow(++rev);
  check(`${who} removes the Orc Warrior with its cross: its row is gone for everyone, the numbers close up`, all(c, OGRE, GOB), c);
  await T[id]((K, X, l) => { X.target(...l.map(n => X.actor(n).token)); X.press("retarget"); }, [OGRE, GOB, ORC]);
  const d = await rowsNow(++rev);
  check(`${who} targets the Orc Warrior too and clicks the crosshairs: it comes back last, for everyone`, all(d, OGRE, GOB, ORC), d);
}
const other = await cardOn(T, "kaela"), none = await T.kaela((K, X) => ({ grips: X.chainEl().querySelectorAll(".chn-grip").length, buttons: X.chainEl().querySelectorAll("[data-chn]").length }));
check("a player who doesn't own Tobin has no handles, arrows, crosses, crosshairs or Begin", none.grips === 0 && none.buttons === 0, none);
check("only \"Tobin sets the order, then the GM begins.\"", other.foot === "Tobin sets the order, then the GM begins.", other.foot);
// "Target the Orc Warrior again" with a plain target, which lets go of the others
await T.gm((K, X, n) => { X.actor(n).token.object.setTarget(true, { releaseOthers: true }); X.press("retarget"); }, ORC);
const lone = await rowsNow(++rev);
note("\"Target the Orc Warrior again\": wrong from the start. The crosshairs read every creature targeted now, so the others must stay targeted (Shift+T).");
note(`With the Orc Warrior alone targeted the chain is ${lone.gm.join(", ")} alone. As Lucas wants it (v0.1.25).`);
await T.stop();

// the card is the GM's (the GM used Tumble for Tobin): the player's order is asked of the GM's client, which writes it
const G = await tumbleChain({ by: "gm" });
await G.tobin((K, X, n) => X.press("down", n), ORC);
const asked = {}; for (const id of ["gm", "tobin", "kaela"]) asked[id] = await G[id](async (K, X) => { await X.until(() => K.messages.find(m => m.id === X.chain()?.id)?.getFlag("twod12", "chainRun").rev >= 1, 2500); await X.pause(20); return X.chain().rows.map(r => `${r.num} ${r.name}`); });
check("on a card the GM made, Tobin's player still sets the order, for everyone", all(asked, GOB, ORC, OGRE), asked);
needsEyes("The row following the mouse while it is dragged.");
await G.stop(); done();
