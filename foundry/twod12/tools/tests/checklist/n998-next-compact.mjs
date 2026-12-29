// foundry/to-test.md, n998-next-compact (v0.0.998): "Next turn on top, and shorter Reactions".
// Setup: The same fight (Aveline, Durgan, an Orc Warrior, an Ogre Chieftain, two Goblin Sneaks), as the GM, Turn order "In the HUD". (Step 4 names Sylwen, who isn't in it: added here.)
// Do: Press Next on the turn order above the HUD, then at the top of the Order tab, then at the top of the Combat tab. Expect: Each one ends the turn, and the order moves at once. The acting creature's row has Swap only.
// Do: Look at the right side of the turn order above the HUD, and at the AP numbers on its pictures. Expect: Its edge meets the HUD's edge. The numbers are blue, as the AP pips.
// Do: Hover each button at the top of the Combat tab. Expect: Each says what it does, and its icon stands in the middle.
// Do: Aveline has Judged the Orc Warrior. Hit Durgan and Sylwen with Cleaving Arc. Expect: The Reactions window is one short block with Skip the rest and Cancel at its top. Aveline's Situational tab shows the Reaction with no sentence about its Trigger.
// Do: Drag the Reactions window by its title, then press one of its top buttons. Expect: The window moves with the drag, and the button works.
import { check, needsEyes, done } from "./_kit.mjs";
import { world, Ev } from "./_x-b.mjs";
const B = await world(), { K, $, $$, text } = B;
B.rect("#twod12-hud", { left: 0, top: 700, width: 1600, height: 200 }); B.rect("#twod12-stack", e => ({ left: e.style.left ? parseFloat(e.style.left) : 1200, top: e.style.top ? parseFloat(e.style.top) : 300, width: 340, height: 120 }));
const ave = K.actor("Aveline (level 1)"), dur = K.actor("Durgan (level 1)"), syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior"), ogre = K.actor("Ogre Chieftain"), gob = [0, 1].map(() => K.actor("Goblin Sneak"));
[[ave, 5, 6], [dur, 5, 5], [syl, 6, 6], [orc, 6, 5], [ogre, 12, 12], [gob[0], 14, 2], [gob[1], 15, 2]].forEach(([a, x, y]) => K.place(a, x, y));
const c = await B.fight([[ave, 20], [orc, 18], [dur, 15], [ogre, 12], [syl, 10], [gob[0], 8], [gob[1], 8]]), trk = B.tracker(), at = a => B.comb(c, a);
ave.token.object.control(); await B.hud(500);

// ---- 1
const press = async sel => { const was = c.combatant, moved = await B.atOnce(async () => { B.press($(sel)); return B.until(() => c.combatant !== was && text($(".gl-name")) === c.combatant.name && $("#twod12-hud .it-list")?.dataset.first === c.combatant.id, 1000); }); return { was: was.name, now: c.combatant.name, moved: !!moved }; };
const one = await press("#twod12-hud .gl-next"), rowOne = await swapOnly(); await B.hud(400); const two = await press('#twod12-hud .h3-p-init .it-head [data-tc="next"]'); await B.hud(400); const three = await press('#combat .twod12-ctw .it-head [data-tc="next"]'); await B.hud(400); const rowThree = await swapOnly();
async function swapOnly() { await B.hud(400); return [$$("#twod12-hud .h3-p-init .it-row.act button, #twod12-hud .h3-p-init .it-row .it-act2 button"), $$("#combat .it-big button")].map(l => [...new Set(l)].map(b => b.dataset.tc).join()); }
check("Next above the HUD ends the turn", one.was === "Aveline (level 1)" && one.now === "Orc Warrior", one);
check("Next at the top of the Order tab ends the turn", two.was === "Orc Warrior" && two.now === "Durgan (level 1)", two);
check("Next at the top of the Combat tab ends the turn", three.was === "Durgan (level 1)" && three.now === "Ogre Chieftain", three);
check("the order is drawn at once: without the 150 ms other changes wait", [one, two, three].every(x => x.moved), [one, two, three]);
check("the acting creature's row has Swap only, in the Order tab and in the Combat tab", rowOne.join("|") === "swap|swap" && rowThree.join("|") === "swap|swap", { rowOne, rowThree });

// ---- 3: what each button at the top says (Foundry shows data-tooltip under the mouse), and what it does when pressed
{
  const words = Object.fromEntries($$("#combat .twod12-ctw .it-head button").map(b => [b.dataset.tc, [b.getAttribute("data-tooltip"), b.getAttribute("aria-label")]]));
  const want = { prevround: "Previous round", prev: "Previous turn", next: "Next turn", nextround: "Next round", reset: "Reset this turn", end: "End the encounter" };
  check("each button at the top of the Combat tab says what it does", JSON.stringify(Object.keys(words)) === JSON.stringify(Object.keys(want)) && Object.entries(want).every(([k, w]) => words[k][0] === w && words[k][1] === w), words);
  check("each has its icon", $$("#combat .twod12-ctw .it-head button").every(b => !!$("i.fa-solid", b)));
}
// ---- 4: Aveline Judges the orc with her own Action, the orc hits the two
while (c.combatant.actor !== ave) await B.next(c);
orc.token.object.setTarget(true); await (await K.mod("actions")).useAction(ave, K.own(ave, "Judge", "action"), { skipDialog: true }); await B.pause(100);
await B.next(c); await B.dismiss(); const lost = a => a.system.totalDamage, h = await B.hit(orc, [dur, syl], 12, { title: "Cleaving Arc" }), stack = () => $("#twod12-stack");
await B.until(() => $(".st-row", stack())); await B.hud(400);
check("the orc is Judged by Aveline", ave.getFlag("twod12", "quarry")?.uuid === orc.token.uuid, ave.getFlag("twod12", "quarry"));
{
  const m = $$(".st-moment", stack()), head = $(".st-head", m[0]);
  check("the Reactions window is one block, for both creatures hit", m.length === 1 && B.live().length === 1 && [/Shield of Faith/, /Durgan/, /Sylwen/].every(x => x.test(text(m[0]))), text(stack()));
  check("Skip the rest and Cancel stand at its top", !!head && $$("button", head).map(text).join() === "Skip the rest,Cancel", head && $$("button", head).map(text));
  check("nothing under its rows: no footer, no sentence about a Trigger", [...m[0].children].at(-1).classList.contains("st-row") && !$(".st-foot", stack()) && !/would damage|Trigger|Interrupt:/.test(text(m[0])), text(m[0]));
  ave.token.object.control(); await B.hud(500); const urg = $("#twod12-hud .h3-sit-urg"), trig = K.own(ave, "Shield of Faith", "action").system.triggerText || K.own(ave, "Shield of Faith", "action").system.trigger?.text || "";
  check("Aveline's Situational tab shows the Reaction", $("#twod12-hud .h3-side").dataset.rtab === "sit" && /Shield of Faith/.test(text(urg)) && /Durgan/.test(text(urg)) && /Sylwen/.test(text(urg)), text(urg));
  const said = B.live()[0].rows.find(r => r.itemName === "Shield of Faith").trigger.replace(/<[^>]+>/g, "").trim();
  check("with no sentence about its Trigger", said.length > 10 && !text(urg).includes(said.slice(0, 25)) && !/would damage|damages/.test(text(urg)), { said, trig, urg: text(urg) });
}
// ---- 5: 200 left and 150 down, by its title
{
  const r0 = stack().getBoundingClientRect(), t = $(".st-ttl", stack());
  t.dispatchEvent(new Ev("pointerdown", { clientX: r0.left + 20, clientY: r0.top + 10 })); for (const k of [1, 2]) document.dispatchEvent(new Ev("pointermove", { clientX: r0.left + 20 - 100 * k, clientY: r0.top + 10 + 75 * k })); const mid = stack().getBoundingClientRect();
  document.dispatchEvent(new Ev("pointerup")); document.dispatchEvent(new Ev("pointermove", { clientX: 5, clientY: 5 })); await B.pause(30); const r1 = stack().getBoundingClientRect();
  check("the window moves with the drag, and stays where it was let go", mid.left === r0.left - 200 && mid.top === r0.top + 150 && r1.left === mid.left && r1.top === mid.top, { r0, mid, r1 });
  check("its box ends with its lines: the style sheet's bottom doesn't stretch it down over the map and the HUD", stack().style.bottom === "auto" && parseFloat(stack().style.maxHeight) > 100, stack().getAttribute("style"));
  (await K.mod("stackpanel")).renderStackPanel(); check("nor when it is drawn again in the place kept", stack().classList.contains("moved") && stack().style.bottom === "auto", stack().getAttribute("style"));
  const before = [lost(dur), lost(syl)]; await B.press($$(".st-head button", stack()).find(b => text(b) === "Cancel")); await Promise.race([h.over, B.pause(2000)]);
  check("its Cancel works after the drag: the hit lands as rolled", before.join() === "0,0" && lost(dur) === 12 && lost(syl) === 12 && !B.live().length, { before, after: [lost(dur), lost(syl)] });
}
needsEyes("The edges, the blue of the numbers, the icons' place, both looks.");
done();
