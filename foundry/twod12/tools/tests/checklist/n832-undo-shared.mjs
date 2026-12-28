// foundry/to-test.md, n832-undo-shared (v0.0.832): "Undo is shared: the GM and the owner undo a creature's last move".
// Setup: A player logged in as Sylwen (level 1) (or a second browser), on her turn. Every undo must put her back where that drag started and give back
// its squares and AP, on both screens (her bar may take a moment on the player's screen).
// Do: Have the player drag her 3 squares. As the GM, select her token and press Ctrl+Z.      Expect: The drag is undone on both screens.
// Do: Have the player drag her again, reload the GM's page (F5), then press Ctrl+Z as the GM. Expect: The undo after the reload still works.
// Do: Have the player drag and press Ctrl+Z right after dropping.                             Expect: It undoes the drag just made.
// Do: Have a player who doesn't own her try to undo her move.                                 Expect: They can't.
// Three clients (_x-f.mjs), each running the whole system: the GM, Sylwen's player and a player who owns only Kaela.
import { check, needsEyes, done } from "./_kit.mjs";
import { seats } from "./_x-f.mjs";
const T = await seats({
  users: [{ id: "gm", isGM: true }, { id: "syl", name: "Sylwen's player" }, { id: "kae", name: "Kaela's player" }],
  world: async (K, X) => {
    const syl = X.own(K.actor("Sylwen (level 1)"), "syl"), kae = X.own(K.actor("Kaela (level 1)"), "kae");
    K.place(syl, 5, 5); K.place(kae, 20, 20); K.combat(syl, kae);
  }
});
await T.gm(async (K, X) => { await game.combat.startCombat(); await X.until(() => X.flag(X.c("Sylwen"), "ap") === 4); await X.pause(60); });
const see = () => T.all((K, X) => { const c = X.c("Sylwen"), t = c.token; return { at: [t.col, t.row].join(), ap: X.flag(c, "ap"), left: X.flag(c, "moveLeft") ?? 0, free: X.flag(c, "freeMove") ?? 0, undo: (X.flag(c, "moveUndo") ?? []).length }; });
const same = (s, want, who = ["gm", "syl", "kae"]) => who.every(id => Object.entries(want).every(([k, v]) => s[id]?.[k] === v));
const drag = (col, row) => T.syl(async (K, X, col, row) => { const c = X.c("Sylwen"), n = (X.flag(c, "moveUndo") ?? []).length, ok = await X.drag(c.token, col, row); await X.until(() => (X.flag(c, "moveUndo") ?? []).length > n && X.flag(c, "ap") < 4); await X.pause(30); return ok; }, col, row);
const gmUndo = () => T.gm(async (K, X) => { const c = X.c("Sylwen"), n = (X.flag(c, "moveUndo") ?? []).length; c.token.object.control(); const took = X.key("undoMovement"); await X.until(() => (X.flag(c, "moveUndo") ?? []).length < n, 1500); await X.pause(60); return took; });

const start = await see(), s0 = start.gm;
check("the player's drag of 3 squares goes through and costs 1 AP on every client", (await drag(8, 5)) && same(await see(), { at: "8,5", ap: 3, undo: 1 }), await see());
const paid = await see();
check("the squares it left of her Speed are the same on every client", paid.gm.left > 0 && same(paid, { left: paid.gm.left }), paid);
// the selected token is the one undone, never the acting one instead: with Kaela selected, who hasn't moved, Ctrl+Z leaves Sylwen where she is
const wrong = await T.gm(async (K, X) => { X.c("Kaela").token.object.control(); const took = X.key("undoMovement"); await X.pause(250); return took; }), u0 = await see();
check("the GM's Ctrl+Z with another token selected undoes nothing of hers", same(u0, { at: "8,5", ap: 3, undo: 1 }), { wrong, u0 });
const took1 = await gmUndo(), u1 = await see();
check("the GM's Ctrl+Z puts her back where the drag started, on every client", took1 && same(u1, { at: "5,5" }), u1);
check("the GM's Ctrl+Z gives back the drag's AP and squares, on every client", same(u1, { ap: s0.ap, left: s0.left, free: s0.free, undo: 0 }), { start, u1 });

await drag(8, 6); await T.reload("gm");
const back = await see();
check("after the GM's page loads again it still reads her move", back.gm.at === "8,6" && back.gm.undo === 1, back);
const took2 = await gmUndo(), u2 = await see();
check("the GM's Ctrl+Z after the reload puts her back and gives the AP and squares back, on every client", took2 && same(u2, { at: "5,5", ap: s0.ap, left: s0.left, undo: 0 }), u2);

// dropped and undone at once: Ctrl+Z is pressed while the drag's payment is still on its way
await drag(6, 5);
const quick = await T.syl(async (K, X) => { const c = X.c("Sylwen"); c.token.object.control(); const drop = X.drag(c.token, 8, 5), waiting = (X.flag(c, "moveUndo") ?? []).length, took = X.key("undoMovement"); await drop; await X.pause(300); return { waiting, took }; }), u3 = await see();
check("the player's Ctrl+Z right after dropping undoes the drag just made, not the one before it", quick.took && same(u3, { at: "6,5", undo: 1, ap: 3 }), { quick, u3 });
check("Ctrl+Z was pressed before that drag's payment was written", quick.waiting === 1, quick);

const other = await T.kae(async (K, X) => { const c = X.c("Sylwen"); const sel = c.token.object.control(), took = X.key("undoMovement"); const M = await K.mod("move"), forced = await M.undoLastMove(c.tokenId).catch(e => `the system tried, and the server refused: ${e.message}`); await X.pause(80); return { sel, took, forced, denied: X.denied ?? 0 }; }), u4 = await see();
check("a player who doesn't own her: Ctrl+Z is not taken and nothing is undone, on any client", other.took === false && other.forced === false && same(u4, { at: "6,5", undo: 1, ap: 3 }), { other, u4 });
needsEyes("Her token gliding back and her movement bar counting again, on the real screens.");
await T.stop(); done();
