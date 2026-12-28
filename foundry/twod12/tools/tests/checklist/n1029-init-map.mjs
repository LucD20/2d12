// foundry/to-test.md, n1029-init-map (v0.1.12): "The short Initiative window and the map".
// Setup: Add four Goblin Sneak, one far off the screen. Start an encounter with every creature and open Initiative.
// Do: Move the mouse over a goblin's row, then over a squad's. Expect: Its token has a ring and its name, and the rest of the map is dimmed. A squad's two are joined and marked 1st and 2nd.
// Do: Move the mouse over the row of the goblin off the screen, then click it. Expect: An arrow at the edge points to it. The click moves the map there and opens its settings under the row.
// Do: Click a token on the map. Expect: Its settings open in the window.
// Do: Press Build Squad, click two goblins, then press Done. Expect: The window makes way for a bar at the bottom. The two are joined on the map, and one row in the window.
// Do: Press Build Squad, click a goblin, then press Esc. Expect: The window comes back and nothing changed.
// Do: Press Roll. Expect: The window closes and the map has no marks left.
// The real window (initwindow.mjs InitWindow) on _x-b.mjs's page, its real buttons; the marks are the calls it makes to PIXI.
import { check, needsEyes, done } from "./_kit.mjs";
import { world, drawn, words } from "./_x-b.mjs";
const B = await world(), { K, $, $$, text } = B;
const names = ["Aveline (level 1)", "Durgan (level 1)", "Sylwen (level 1)", "Kaela (level 1)", "Tobin (level 1)", "Ragde (level 1)", "Orc Warrior", "Ogre Chieftain"], cast = names.map(n => K.actor(n));
cast.forEach((a, i) => K.place(a, 1 + i, 1));
const gob = [0, 1, 2, 3].map(() => K.actor("Goblin Sneak")); [[6, 4], [8, 4], [6, 7], [25, 26]].forEach(([x, y], i) => K.place(gob[i], x, y));
B.rect("#twod12-initiative", { left: 120, top: 70, width: 400, height: 500 });
const c = await B.fight([...cast, ...gob].map(a => [a, null]), { begin: false, players: false, same: gob }), id = a => B.comb(c, a).id;
await c.rollInitiative([id(gob[0])]); await B.until(() => $("#twod12-initiative .ix-row"));
const win = () => $("#twod12-initiative"), row = a => $$(".ix-row", win()).find(r => r.dataset.ids.split(",").includes(id(a))), line = a => $(".ix-line", row(a)), wait = () => B.pause(90);
check("Init opens the Initiative window with a row for each creature or squad", !!win() && $$(".ix-row", win()).length === 10, win() && $$(".ix-row", win()).map(text));

const GOLD = [0xd2a75a, 0xf0d48a];
/** The rings of gold on the map (their centers in squares), the dimmed sheet with its holes, the gold lines between two tokens, the names and tags. */
function marks() {
  const rings = [], links = [], dim = { on: false, holes: [] }; let color = 0, from = null, hole = false, fill = null;
  for (const { op, args } of drawn()) {
    if (op === "lineStyle") color = args[1]; if (op === "beginFill") fill = args; if (op === "endFill") fill = null; if (op === "beginHole") hole = true; if (op === "endHole") hole = false;
    if (op === "drawRect" && fill?.[0] === 0x1f1c18 && fill[1] >= 0.4 && args[2] >= 3000 && args[3] >= 3000) dim.on = true;
    if (op === "drawCircle") { if (hole) dim.holes.push([args[0] / 100, args[1] / 100]); else if (GOLD.includes(color)) rings.push([args[0] / 100, args[1] / 100]); }
    if (op === "moveTo") from = args; if (op === "lineTo" && GOLD.includes(color)) links.push([from, args].map(p => [p[0] / 100, p[1] / 100]));
  }
  return { rings, links, dim, words: words().map(w => w.text) };
}
const mid = a => [a.token.col + a.token.width / 2, a.token.row + a.token.width / 2], near = (p, a, r = 0.05) => Math.hypot(p[0] - mid(a)[0], p[1] - mid(a)[1]) <= r;
const joined = (m, a, b) => m.links.some(([p, q]) => (near(p, a, 0.6) && near(q, b, 0.6)) || (near(p, b, 0.6) && near(q, a, 0.6)));
const tagAt = (t, a) => words().some(w => w.text === t && w.x > a.token.x - 10 && w.x < a.token.x + a.token.width * 100 && w.y > a.token.y - 20 && w.y < a.token.y + a.token.width * 100);
const num = a => /\d+/.exec(text($(`.ix-no[data-ids="${id(a)}"]`, win())))?.[0] ?? c.combatants.get(id(a)).getFlag("twod12", "init")?.num;

// ---- 1: over a row. (Two tokens side by side get no line: initmap.mjs between; the squad here stands a square apart.) The four goblins start in two squads (the nearest Minions paired), so one pair is ungrouped to have a goblin alone
await B.press(line(gob[3])); await wait(); await B.press($('[data-act="ungroup"]', row(gob[3]))); await wait();
for (const r of $$(".ix-row.open .ix-line", win())) { await B.press(r); await wait(); }
B.over(line(gob[2])); await wait();
{
  const m = marks(), nm = `Goblin Sneak ${num(gob[2])}`;
  check("over a goblin's row, its token alone has a gold ring", m.rings.length >= 1 && m.rings.every(p => near(p, gob[2])), m.rings);
  check("and its name", words().some(w => w.text === nm && Math.abs(w.x - gob[2].token.x - 50) < 160 && Math.abs(w.y - gob[2].token.y) < 200) && !m.words.some(w => /Aveline|Orc|Ogre/.test(w)), m.words);
  check("the rest of the map is dimmed, the token's place left clear", m.dim.on && m.dim.holes.length === 1 && near(m.dim.holes[0], gob[2]), m.dim);
}
B.over(line(gob[0])); await wait();
{
  const m = marks();
  check("over a squad's row, a line joins its two tokens", joined(m, gob[0], gob[1]), m.links);
  check("the two are marked 1st and 2nd, in the row's order", row(gob[0]) === row(gob[1]) && (([a, b]) => tagAt("1st", a) && tagAt("2nd", b))(row(gob[0]).dataset.ids.split(",").map(i => gob.find(g => id(g) === i))), words().filter(w => /1st|2nd/.test(w.text)));
}
B.out(win()); win().dispatchEvent(new B.Ev("pointerleave", { bubbles: false })); await wait();
check("the mouse gone, nothing is dimmed", !marks().dim.on);

// ---- 2: the goblin off the screen (the page is 1600 x 900, the map drawn 1:1, the goblin at 2550, 2650)
B.over(line(gob[3])); await wait();
{
  const e = $(".twod12-initedge .ed"), deg = Number(/rotate\((-?\d+)deg\)/.exec(e?.innerHTML ?? "")?.[1]), px = k => Number(/^(-?\d+)px$/.exec(e?.style[k] ?? "")?.[1]);
  const x = e ? (e.style.right ? 1600 - 20 - px("right") : px("left") + 20) : NaN, y = px("top") + 20, want = Math.atan2(2650 - y, 2550 - x) * 180 / Math.PI;
  check("an arrow at the screen's edge", !!e && (Math.min(1600 - x, 900 - y) <= 60) && x > 0 && x < 1600 && y > 0 && y < 900, { x, y });
  check("points to the goblin and names it", Math.abs(deg - want) < 2 && text(e).includes(`Goblin Sneak ${num(gob[3])}`) && /off the screen/.test(text(e)), { deg, want, t: text(e) });
  const n = canvas.pans.length; await B.press(line(gob[3])); await wait(); const p = canvas.pans.at(-1);
  check("the click moves the map: the goblin comes to the middle of what the window leaves free", canvas.pans.length === n + 1 && 2550 - p.x + 800 === (520 + 1600) / 2 && 2650 - p.y + 450 === 450, p);
  check("and its settings open under its row", $$(".ix-set", win()).length === 1 && $(".ix-set", row(gob[3]))?.dataset.set === id(gob[3]) && /Rolled by/.test(text($(".ix-set", row(gob[3])))), text(row(gob[3])));
}
// ---- 3: a token clicked on the map (Foundry selects it: the controlToken hook)
cast[6].token.object.control(); await wait();
check("a token selected on the map: its settings open in the window, the others' close", $$(".ix-set", win()).length === 1 && !!$(".ix-set", row(cast[6])), $$(".ix-row.open", win()).map(text));

// ---- 4: Build Squad, two goblins, Done
const squads = () => $$(".ix-row", win()).map(r => r.dataset.ids.split(",").map(i => c.combatants.get(i).name + (c.combatants.get(i).getFlag("twod12", "init")?.num ?? "")).join("+")).join(" "), bar = () => $(".twod12-linebar.ix-bar");
await B.press($('[data-act="build"]', win())); await wait();
check("Build Squad: the window is put away and the bar asks for the first creature", win().hidden && /Click the creature|Click a creature to start another squad/.test(text(bar())), { hidden: win().hidden, bar: text(bar()) });
await B.mapClick(gob[2]); check("a click on a goblin's token puts it 1st", /acts 1st\. Click the creature that acts 2nd/.test(text(bar())) && tagAt("1st", gob[2]), text(bar()));
await B.mapClick(gob[3]);
check("two goblins clicked: a line joins them on the map, 1st and 2nd", joined(marks(), gob[2], gob[3]) && tagAt("1st", gob[2]) && tagAt("2nd", gob[3]), marks().links);
await B.press($('[data-act="bDone"]', bar())); await wait();
check("Done: the window is back, the bar gone", !win().hidden && !bar());
check("the two are one row in the window, in the order clicked", !!row(gob[2]) && row(gob[2]).dataset.ids === [id(gob[2]), id(gob[3])].join(","), squads());

// ---- 5: Build Squad, one goblin, Esc
{
  const before = squads(), flags = JSON.stringify([...c.combatants].map(x => x.flags));
  await B.press($('[data-act="build"]', win())); await wait(); await B.mapClick(gob[0]); const mid = text(bar()), hid = win().hidden;
  B.key("Escape"); await wait();
  check("Esc while building: the window comes back", hid && !!win() && !win().hidden && !bar(), { hid, mid });
  check("and no squad changed", squads() === before && JSON.stringify([...c.combatants].map(x => x.flags)) === flags && mid !== "", squads());
}
// ---- 6: Roll
B.over(line(gob[0])); await wait(); const had = drawn().length;
const app = foundry.applications.instances.get("twod12-initiative"), after = app._onClose; let late = null; app._onClose = function (o) { late = drawn().length; return after.call(this, o); };   // Foundry calls it once the window has faded out, up to a second later
await B.press($('[data-act="roll"]', win())); await B.until(() => !win(), 1500);
check("Roll: every creature has its Initiative and the window closes", !win() && [...c.combatants].every(x => Number.isFinite(x.initiative)), [...c.combatants].map(x => x.initiative));
check("the map has no marks left", had > 0 && !drawn().length && !words().length && !$(".twod12-initedge"), { had, left: drawn().length });
check("they are gone as the closing begins, not after the window has faded out", late === 0, late);
needsEyes("The marks on the real map and its slide, the bar's place at the bottom, both looks.");
done();
