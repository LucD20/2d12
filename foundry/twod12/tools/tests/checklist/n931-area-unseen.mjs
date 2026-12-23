// foundry/to-test.md, n931-area-unseen (v0.0.931): "No hint of an unseen creature".
// Setup: On a player's client, Kaela (level 1), a Goblin Sneak the player can't see and an Orc Warrior they can.
// Do: Aim Blood Bloom at squares holding both.
// Expect: The bar and the side view count only the orc, and the mouse doesn't snap to the goblin.
// Do: Place it.  Expect: Both are affected.
// The real placement runs (actions.mjs useAction > template.mjs), its mouse moved and clicked by the test. The goblin is unseen as Foundry says it
// to a player's client: its token isn't visible.
import { mapKit, aim, use, asPlayer, check, needsEyes, done } from "./_a-map.mjs";
const K = await mapKit();
const T = await K.mod("template");
const ka = K.actor("Kaela (level 1)"), gob = K.actor("Goblin Sneak"), orc = K.actor("Orc Warrior"), bloom = K.own(ka, "Blood Bloom", "action");
K.place(ka, 3, 5); const gt = asPlayer(K.place(gob, 8, 5), { seen: false }), ot = asPlayer(K.place(orc, 9, 6));
game.user.isGM = false;
const start = async () => { aim(ka); const run = use(K, ka, bloom, { tier: null }); if (!await K.waitPlacing()) throw new Error("Blood Bloom asked for no area."); return run; };

const at = { x: 900, y: 600 }, both = T.compute("burst", 2, at, { user: ka.token.object });
const inIt = t => T.tokenCells(t).some(c => both.cells.some(d => d.i === c.i && d.j === c.j));
check("the 2 Burst aimed at holds the goblin's square and the orc's", inIt(gt.object) && inIt(ot.object), both.cells);
aim(ka);
const p = use(K, ka, bloom, { tier: null });
await K.waitPlacing();
K.mouse(9.05, 6.05);
check('the bar counts only the orc ("1 enemy")', K.bar().text === "1 enemy", K.bar().text);
check("the only ring on the map is on the orc's square", JSON.stringify(K.rings()) === "[[9.5,6.5]]", K.rings());
K.key("e");   // a height other than the ground opens the side view
const sv = K.side();
check("the side view (opened with E) lists only the orc", /1 Orc Warrior ground Hit/.test(sv) && !/Goblin|\?/.test(sv), sv);
check("the bar raised still counts only the orc", K.bar().text === "1 enemy", K.bar().text);
K.key("q");
const same = (a, b) => a.point.x === b.point.x && a.point.y === b.point.y && a.origin === b.origin;
const spots = [[8.1, 5.1], [8.5, 5.4], [8.9, 5.9]].map(([x, y]) => ({ x: x * 100, y: y * 100 }));
const withG = spots.map(s => T.compute("burst", 2, s));
K.scene.tokens.delete(gt.id); const without = spots.map(s => T.compute("burst", 2, s)); K.scene.tokens.set(gt.id, gt);
check("the mouse over the goblin: the Burst's Point of Origin is where it would be with no goblin there", withG.every((a, i) => same(a, without[i])), withG.map(a => a.point));
const em = T.compute("emanation", 1, { x: 850, y: 550 }), emOrc = T.compute("emanation", 1, { x: 950, y: 650 });
check("an Emanation, which snaps to a creature: it snaps to the orc and not to the goblin", em.origin === null && emOrc.origin === ot.object, { goblin: em.origin?.name, orc: emOrc.origin?.name });
K.clickMap(9.05, 6.05);
const r = await p;
check("placed: both are its targets", !K.placing() && K.targets().join() === "Goblin Sneak,Orc Warrior", K.targets());
check("and both are in the roll that follows", r.windows === 1 && ["Goblin Sneak", "Orc Warrior"].every(n => JSON.stringify(r.inp).includes(n)), Object.keys(r.inp ?? {}));
// seen, it is counted: the count above was the goblin's being unseen, not its place
Object.assign(gt.object, { visible: true, isVisible: true });
const q = start(); await K.waitPlacing(); K.mouse(9.05, 6.05);
check("the same place with the goblin in sight counts both", K.bar().text === "2 enemies", K.bar().text);
K.key("Escape"); await q;
needsEyes("On a real player's client: that Foundry hides the goblin's token there, and the bar, the side view and the orc's ring as they look.");
done();
