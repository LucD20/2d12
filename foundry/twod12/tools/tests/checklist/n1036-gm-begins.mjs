// foundry/tested-by-code.md, n1036-gm-begins (v0.1.25; Lucas, 2026-12-28: "Begin only the GM can click", the use buttons of the Start of the Encounter
// card too, "which only open for a player once the GM clicks Begin"). When the GM and the player began a chain at once, the player had two windows
// (test-reset/bugs-F.md, 5).
// Three clients (_x-f.mjs): the GM, Tobin's player, Kaela's. The start card is made by hand, with a row for Tobin and one for an orc.
import { check, done } from "./_kit.mjs";
import { tumbleChain, openWindows, pause } from "./_x-f-chain.mjs";
const T = await tumbleChain();
const old = await T.tobin(async (K, X) => {   // a card drawn by an older version, or a click made by hand: the player's client refuses it too
  const e = X.chainEl(), b = e.querySelectorAll('[data-chn="up"]')[0], has = !!e.querySelector('[data-chn="begin"]'); b.dataset.chn = "begin"; b.disabled = false; b.click(); await X.pause(400);
  return { has, cur: K.messages.findLast(m => m.getFlag("twod12", "chainRun")).getFlag("twod12", "chainRun").cur };
});
check("the player's card has no Begin, and a Begin sent from it begins nothing", !old.has && old.cur === -1, old);
await Promise.all([T.gm((K, X) => X.press("begin")), T.tobin((K, X) => X.press("begin"))]); await pause(900);
const open = await openWindows(T);
check("Begin pressed by the GM and by the player at once opens one window, on the player's screen", Object.keys(open).join() === "tobin" && open.tobin.length === 1, open);

// ---- the Start of the Encounter card
const look = id => T[id](async (K, X) => {
  const S = await K.mod("startstack"), msg = K.messages.findLast(m => m.getFlag("twod12", "startStack")), e = document.createElement("div");
  e.innerHTML = msg.content; S.bindStartStack(msg, e);
  return { cur: msg.getFlag("twod12", "startStack").cur, use: [...e.querySelectorAll('[data-ss="use"]')].map(b => ({ off: !!b.disabled, tip: b.dataset.tooltip ?? "" })), card: [...e.querySelectorAll('[data-ss="card"]')].map(b => !!b.disabled), begin: !!e.querySelector('[data-ss="begin"]') };
});
await T.gm(async (K, X) => {
  const S = await K.mod("startstack"), rows = ["Tobin", "Orc Warrior"].map(n => { const a = X.actor(n); return { actorUuid: a.uuid, name: n, img: a.img, disp: 1, source: "Test", action: "Test", ap: 0, itemId: [...a.items].find(i => i.type === "action").id, text: "", desc: "" }; });
  const st = { ...S.newStack(rows), first: "Tobin" };
  await ChatMessage.create({ content: S.stackHtml(st), flags: { twod12: { startStack: st } } }); await X.pause(150);
});
const before = { gm: await look("gm"), tobin: await look("tobin"), kaela: await look("kaela") };
check("before Begin a player's use buttons are off and say why; See the card still works", ["tobin", "kaela"].every(k => before[k].use.length === 2 && before[k].use.every(b => b.off && b.tip === "The GM begins first.") && before[k].card.every(x => !x) && !before[k].begin), before);
check("the GM's are on, with Begin", before.gm.begin && before.gm.use.length === 2 && before.gm.use.every(b => !b.off), before.gm);
await T.gm(async (K, X) => { const S = await K.mod("startstack"), msg = K.messages.findLast(m => m.getFlag("twod12", "startStack")), st = S.startResolve(msg.getFlag("twod12", "startStack")); await msg.update({ content: S.stackHtml(st), "flags.twod12.startStack": st }); await X.pause(150); });
const after = await look("tobin");
check("once the GM has begun, the player's use buttons are on", after.cur !== -1 && after.use.length === 2 && after.use.every(b => !b.off), after);
await T.stop(); done();
