// foundry/to-test.md, n987-heckle-pick (v0.0.987): "Heckle's target, and the small windows".
// Setup: A fight: Tobin, Aveline and Durgan near the Ogre Chieftain.
// Do: Have the ogre use Great Sweep on two or more of them, and answer with Tobin's Heckle. Expect: The question is in the HUD's Situational tab, with a picture for each target and the same numbers on their tokens.
// Do: Click one of the numbered tokens. Expect: The question closes and only the roll against that creature is Doomed.
// Do: Use an Action of Durgan's that costs more AP than he has left. Expect: A small window: "Use it anyway" in red at the left, Cancel at the right.
// Do: End the encounter. Expect: The small window shows the Momentum and three rows. One click answers.
// The whole system runs on _x-b.mjs's page: useAction, the Reaction, the HUD's own buttons, the real pick windows. The ogre's roll window is answered by its test door.
import { check, needsEyes, note, done } from "./_kit.mjs";
import { world, words } from "./_x-b.mjs";
const B = await world(), { K, $, $$, text } = B;
B.rect("#twod12-hud", { left: 0, top: 700, width: 1600, height: 200 });
const tob = K.actor("Tobin (level 1)"), ave = K.actor("Aveline (level 1)"), dur = K.actor("Durgan (level 1)"), ogre = K.actor("Ogre Chieftain");
K.place(ogre, 5, 5); K.place(tob, 7, 5); K.place(ave, 7, 6); K.place(dur, 5, 7);
const c = await B.fight([[ogre, 20], [tob, 15], [ave, 10], [dur, 5]]), { useAction } = await K.mod("actions");
globalThis.__twod12RollDialog = (inp, RD, o) => { const st = RD.newState(inp, o.state); st.forceTier = 1; return { ...RD.result(inp, st), state: st }; };
const used = (actor, name) => useAction(actor, K.own(actor, name, "action"), {});

// ---- 1: Great Sweep on the three; Heckle from the HUD
tob.token.object.control(); for (const a of [tob, ave, dur]) a.token.object.setTarget(true, { releaseOthers: false }); await B.hud();
const sweep = used(ogre, "Great Sweep"), side = () => $("#twod12-hud .h3-side"), useBtn = () => $('[data-hud="rx"][data-k="rxUse"]', side());
await B.until(() => useBtn()); await B.hud();
check("Heckle is offered on the HUD against Great Sweep", /Heckle/.test(text($(".h3-sit-urg", side()))) && !!useBtn(), text(side()));
await B.press(useBtn());
const bar = () => $(".twod12-pickbar"); await B.until(bar); await B.hud();
const rows = () => $$("button.lb-opt", bar()).map(b => ({ name: text($(".nm", b)), n: text($(".n", b)), pic: $("img", b)?.getAttribute("src") ?? "" }));
check("the question is in the HUD's Situational tab, and that tab is the one shown", !!bar()?.closest("#twod12-hud .hb-ask") && !!bar().closest(".h3-side") && side().dataset.rtab === "sit" && /Great Sweep is Doomed against which target\?/.test(text(bar())), { tab: side()?.dataset.rtab, at: bar()?.parentElement?.className });
check("a row for each target, each with that creature's own picture", rows().length === 3 && [tob, ave, dur].every((a, i) => rows()[i].name === a.name.replace(" (level 1)", "") && rows()[i].pic === a.img), rows());
{
  const pin = a => words().filter(w => /^\d$/.test(w.text) && w.x >= a.token.x && w.x <= a.token.x + 130 && Math.abs(w.y - a.token.y) <= 40).map(w => w.text);
  check("the same numbers on their tokens", [tob, ave, dur].every((a, i) => pin(a).join() === rows()[i].n && rows()[i].n === String(i + 1)), { map: words(), rows: rows() });
}
// ---- 2: a click on Aveline's token
await B.mapClick(ave); check("the click on a numbered token closes the question", !bar());
await sweep; await B.pause(50);
{
  const card = K.messages.map(m => m.getFlag("twod12", "cc")).filter(x => x?.name === "Great Sweep").at(-1), odd = Object.fromEntries((card?.rows ?? []).map(r => [r.name.replace(" (level 1)", ""), r.state]));
  check("only the roll against her is Doomed", Object.keys(odd).length === 3 && /doom/i.test(odd.Aveline) && !odd.Tobin && !odd.Durgan, odd);
}
// ---- 3: with 0 AP. Since v0.0.293 an Action opens its own window, which goes ahead without a question (actions.mjs: spendAP with force); an Action used at once (Shake Off) asks
note("\"Use an Action that costs more AP\": wrong from the start; most open their own window and go ahead without a question since v0.0.293; Shake Off, used at once, still asks.");
await B.pause(850);   // the bar keeps the selection for a moment after a pick (pickbar.mjs guard)
delete globalThis.__twod12RollDialog;
for (let i = 0; i < 3; i++) await B.next(c);
await K.give(dur, "Lingering", { value: 1 }); await B.C.setAP(B.comb(c, dur), 0, "edited"); dur.token.object.control(); for (const t of [...game.user.targets]) t.setTarget(false); await B.hud(700);
const win = () => $(".application.pickwin");
await B.press($('[data-hud="tab"][data-tab="basic"]')); await B.hud(60);
B.press($(`#twod12-hud .hb-mid [data-item-id="${K.own(dur, "Shake Off", "action").id}"]`)); await B.until(win, 1500);
{
  const w = win(), foot = w ? $$(".pa-foot button", w) : [];
  check("0 AP left and an Action that costs 1: a small window says so", c.combatant.actor === dur && !!w && w.classList.contains("pw-ask") && /Shake Off: not enough AP/.test(text($(".window-title", w))) && /has 0 AP. Shake Off costs 1/.test(text(w)), text(w));
  check("\"Use it anyway\" stands at the left, Cancel at the right", foot.map(text).join() === "Use it anyway,Cancel" && foot[0].hasAttribute("data-confirm") && foot[1].hasAttribute("data-cancel"), foot.map(text));
  check("and the window is of the warning kind (red)", !!w?.classList.contains("pw-warn"), w?.className);
  await B.press(foot[1]); await B.pause(30);
  check("Cancel closes it and the Action isn't used", !!w && !win() && !B.comb(c, dur).getFlag("twod12", "acted"));
}
{ // an Action with a window of its own and one Version: the window says it (Lucas, v0.1.25), and still rolls; with AP it says nothing
  const says = async ap => { let html = ""; await B.C.setAP(B.comb(c, dur), ap, "edited"); globalThis.__twod12RollDialog = (inp, RD, o) => { html = RD.dialogHtml(inp, RD.newState(inp, o?.state ?? null)); return null; };
    ogre.token.object.setTarget(true, { releaseOthers: true }); await used(dur, "Basic Attack"); delete globalThis.__twod12RollDialog; return { warns: [...html.matchAll(/<div class="rd-warn">.*?<\/i>(.*?)<\/div>/g)].map(m => m[1]), roll: /data-act="roll"(?! disabled)/.test(html) }; };
  const none = await says(0), some = await says(2);
  check("0 AP and a Basic Attack (one Version): its window says so, and Roll still works", none.warns.some(w => /AP/.test(w)) && none.roll, none);
  check("with the AP for it, no such line", !some.warns.some(w => /AP/.test(w)) && some.roll, some);
}
// ---- 4: the end
await game.settings.set("twod12", "momentum", 1); await B.hud();
await B.press($('.h3-p-init [data-tc="end"]')); await B.until(win);
{
  const w = win(), opts = w ? $$(".pa-opt", w) : [];
  check("the encounter ends: the small window shows the party's Momentum", !!w && w.classList.contains("pw-ask") && /1 \/ 4/.test(text($(".pw-mombar", w))) && $$(".pw-mpip.on", w).length === 1, text(w));
  check("and three rows: Overcome, Retreat, Neither", opts.map(o => text($(".pa-t", o))).join() === "Overcome,Retreat,Neither", opts.map(text));
  await B.press(opts[0]); await B.until(() => !win()); await B.pause(50);
  check("one click answers: Overcome closes it and gives 1 Momentum", !win() && game.settings.get("twod12", "momentum") === 2, game.settings.get("twod12", "momentum"));
}
needsEyes("The bar in its place, the rings with their numbers on the map, the red of the button and the windows' look, in both looks.");
done();
