// foundry/to-test.md, n990-order-glance (v0.0.990): "The turn order over the HUD".
// Setup: A fight with Aveline, Durgan, Sylwen, the Orc Warrior and the Ogre Chieftain, begun, Turn order "In the HUD". Aveline selected.
// Do: Look above the HUD's right pane and press Next a few times. Expect: Who acts and its AP, then the next turns as pictures. Each number is that creature's AP; a gold line marks the next Round.
// Do: Spend AP with Aveline, then with someone out of turn. Expect: Their numbers go down at once.
// Do: Hover a picture, then click it. Expect: It behaves as its row in the Order tab: the token lights up, then is selected.
// Do: Wait for a Reaction to be offered, with the Turn dock floating. Expect: Nothing covers the glance; what stood above the HUD there is higher.
// The real HUD, turns and Actions on _x-b.mjs's page. The screen's boxes are the test's (no browser): the places are the system's own sums from them.
import { check, needsEyes, done } from "./_kit.mjs";
import { world } from "./_x-b.mjs";
const B = await world(), { K, C, $, $$, text } = B;
B.rect("#twod12-hud", { left: 0, top: 700, width: 1600, height: 200 }); B.rect("#twod12-hud .h3-glance", { left: 1290, top: 640, width: 298, height: 56 });
B.rect("#twod12-dock", e => ({ left: parseFloat(e.style.left), width: parseFloat(e.style.width), height: 30, top: 900 - parseFloat(e.style.bottom) - 30 }));
B.rect("#twod12-stack", e => ({ left: 1600 - parseFloat(e.style.right) - 340, width: 340, height: 120, top: 900 - parseFloat(e.style.bottom) - 120 }));
const ave = K.actor("Aveline (level 1)"), dur = K.actor("Durgan (level 1)"), syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior"), ogre = K.actor("Ogre Chieftain");
[[ave, 4, 4], [dur, 5, 5], [syl, 2, 8], [orc, 6, 5], [ogre, 12, 12]].forEach(([a, x, y]) => K.place(a, x, y));
const c = await B.fight([[ave, 20], [orc, 18], [dur, 15], [ogre, 12], [syl, 10]]), { useAction } = await K.mod("actions"), at = a => B.comb(c, a);
globalThis.__twod12RollDialog = (inp, RD, o) => { const st = RD.newState(inp, o.state); st.forceTier = 2; return { ...RD.result(inp, st), state: st }; };
ave.token.object.control(); await B.hud(600);

const glance = () => $("#twod12-hud .h3-glance");
/** The glance as it reads: who acts, its AP (lit squares), the Round, then the pictures and the round's mark in their order. */
const read = () => ({ now: text($(".gl-name", glance())), ap: $$(".gl-now .hm-ap i.on", glance()).length, round: Number(text($(".gl-round b", glance()))),
  next: $$(".gl-r2 > .gl-p, .gl-r2 > .gl-rm", glance()).map(e => (e.classList.contains("gl-rm") ? `Round ${text($("b", e))}` : `${c.combatants.get(e.dataset.id).name} ${text($(".gl-ap", e))} ${$("img", e).getAttribute("src")}`)) });
/** What the fight itself says: the turns after this one, the next Round, the turns before it. */
const pic = x => x.token.texture?.src ?? x.actor.img;
const want = () => { const one = x => `${x.name} ${C.getAP(x)} ${pic(x)}`; return { now: c.combatant.name, ap: C.getAP(c.combatant), round: c.round, next: [...c.turns.slice(c.turn + 1).map(one), `Round ${c.round + 1}`, ...c.turns.slice(0, c.turn).map(one)] }; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---- 1
const seen = [[read(), want()]];
for (let i = 0; i < 6; i++) { await B.press($(".gl-next", glance())); await B.hud(480); seen.push([read(), want()]); if (i === 1) { await C.setAP(at(ogre), 2, "edited"); await B.hud(); seen.push([read(), want()]); } }
check("who acts, its AP and the Round, now and after each Next", seen.every(([r, w]) => r.now === w.now && r.ap === w.ap && r.round === w.round) && new Set(seen.map(([r]) => r.now)).size === 5, seen.map(([r, w]) => [r.now, r.ap, r.round, w.now, w.ap, w.round]));
check("then the next turns in their order, each a creature's picture", seen.every(([r, w]) => same(r.next.map(x => x.replace(/ \d+ /, " ")), w.next.map(x => x.replace(/ \d+ /, " ")))), seen.at(-1));
check("each number is that creature's AP", seen.every(([r, w]) => same(r.next, w.next)) && seen.some(([r]) => r.next.some(x => x.startsWith("Ogre Chieftain 2 "))), seen.map(([r]) => r.next));
check("the mark of the next Round stands before its first creature", seen.every(([r]) => r.next.includes(`Round ${r.round + 1}`) && (r.next[r.next.indexOf(`Round ${r.round + 1}`) + 1] ?? "Aveline (level 1)").startsWith(r.now === "Aveline (level 1)" ? "Aveline" : "Aveline (level 1)")), seen.map(([r]) => r.next));
check("six presses of Next: six turns, one after another", seen.at(-1)[0].round === 2 && c.round === 2 && c.turn === 1, [c.round, c.turn]);

// ---- 2: a Basic Attack (1 AP): Aveline in her turn, then Sylwen out of hers
while (c.combatant.actor !== ave) await B.next(c);
await B.hud(500); const before = read(), sylAp = C.getAP(at(syl)), numOf = a => Number(text($(`.gl-p[data-id="${at(a).id}"] .gl-ap`, glance())));
orc.token.object.setTarget(true); await useAction(ave, K.own(ave, "Basic Attack", "action"), {}); await B.hud();
check("Aveline spends 1 AP on her turn: her squares go from 4 to 3", before.ap === 4 && read().ap === 3 && C.getAP(at(ave)) === 3, [before.ap, read().ap]);
{
  const n0 = numOf(syl), p = useAction(syl, K.own(syl, "Basic Attack", "action"), {}); const w = await B.until(() => $(".application.pickwin"));   // "not your turn": Use it anyway
  await B.press($("[data-confirm]", w)); await p; await B.hud();
  check("Sylwen spends 1 AP out of turn: the number on her picture goes down", n0 === sylAp && numOf(syl) === sylAp - 1 && C.getAP(at(syl)) === sylAp - 1, [n0, numOf(syl), C.getAP(at(syl))]);
}
// ---- 3: a picture, as its row in the Order tab
{
  const tk = orc.token.object, does = async el => { const out = []; B.over(el); out.push(!!tk._hover); B.out(el); out.push(!!tk._hover); ave.token.object.control(); await B.press(el, { wait: 40 }); out.push(tk.controlled, ave.token.object.controlled); ave.token.object.control(); await B.hud(); return out; };
  const byPic = await does($(`.gl-p[data-id="${at(orc).id}"]`, glance())), byRow = await does($(`.h3-p-init .it-row[data-id="${at(orc).id}"]`));
  check("the mouse over a picture lights its token, and off it the light goes", byPic[0] === true && byPic[1] === false, byPic);
  check("a click on it selects the token alone", byPic[2] === true && byPic[3] === false, byPic);
  check("its row in the Order tab does the same", same(byPic, byRow), { byPic, byRow });
}
// ---- 4: a Reaction waits; the Turn dock floats at the right (there is no chat input on this page)
const box = e => e?.getBoundingClientRect(), dock = () => $("#twod12-dock"), stack = () => $("#twod12-stack");
await game.settings.set("twod12", "turnOrder", "strip"); await B.hud(500); (await K.mod("turndock")).renderDock(); const low = box(dock()), noGlance = !glance();
await game.settings.set("twod12", "turnOrder", "tab"); await B.hud(500); await B.pause(60);
while (c.combatant.actor !== orc) await B.next(c);
{
  const h = await B.hit(orc, [dur], 6);
  await B.until(() => stack() && !stack().hidden && $(".st-row", stack())); await B.hud(500); await B.pause(60);
  const g = box(glance()), d = box(dock()), s = box(stack());
  check("a Reaction waits: its window shows, with the Turn dock floating", !!s?.height && /Stone Blood/.test(text(stack())) && !!d?.height && dock().classList.contains("floating"), { stack: text(stack()), dock: d });
  check("the dock's place ends above the glance", d?.height > 0 && d.bottom <= g.top && d.left < g.right, { d, g });
  check("the Reactions window's place ends above both", s?.height > 0 && s.bottom <= d.top && s.bottom <= g.top, { s, d, g });
  check("without the glance the dock stood lower, right over the HUD", noGlance && low.bottom > d.bottom && low.bottom <= 700 && low.bottom > 640, { low, d });
  B.rect("#sidebar", { left: 1252, top: 0, width: 348, height: 900 }); Hooks.callAll("collapseSidebar", null, false); await B.pause(520);
  check("the sidebar opens while it waits: the window goes to its left", stack().style.right === "356px", stack().getAttribute("style"));
for (const st of B.live()) await (await K.mod("moment")).hostAnswer(st.id, -1, "cancel", game.user.id); await Promise.race([h.over, B.pause(500)]);
}
needsEyes("Its place over the right pane, the gold line, what stands over what on a real screen, both looks.");
done();
