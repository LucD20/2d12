// foundry/to-test.md, fx10-players (v0.1.3): "What a player's screen asks the GM's to do".
// Setup: Drop Swing and a Miss (Features compendium) on an Orc Warrior and switch its Escalation on in its sheet. Drop Cinder Stride on Kaela (level 1).
//   One player has Thaugrim (level 1), another has Kaela.
// Do: Attack the orc with Thaugrim, from the player's screen, until a Tier 1.   Expect: The orc's Escalation goes up by 1, once in the fight.
// Do: Use Cinder Stride from the other player's screen.                         Expect: The Trail is on the map for everyone.
// Three clients (_x-f.mjs). A player may not write on the orc: _x-f.mjs refuses it as Foundry's server does, so only the GM's client can raise it.
import { check, needsEyes, done } from "./_kit.mjs";
import { seats } from "./_x-f.mjs";
const T = await seats({
  users: [{ id: "gm", isGM: true }, { id: "tha", name: "Thaugrim's player" }, { id: "kae", name: "Kaela's player" }],
  world: async (K, X) => { const t = X.own(K.actor("Thaugrim (level 1)"), "tha"), k = X.own(K.actor("Kaela (level 1)"), "kae"), o = K.actor("Orc Warrior"); K.place(t, 5, 5); K.place(k, 2, 12); K.place(o, 6, 5); for (const x of K.scene.tokens) x.displayName = 50; K.combat(t, k, o); }
});
await T.all(() => game.settings.set("twod12", "rollAnim", false));
await T.gm(async (K, X) => {
  await X.actor("Orc Warrior").update({ "system.useEscalation": true });
  await X.actor("Orc Warrior").createEmbeddedDocuments("Item", [K.rawItem("Swing and a Miss", "features")]);
  await X.actor("Kaela").createEmbeddedDocuments("Item", [K.rawItem("Cinder Stride", "actions")]);
  await game.combat.startCombat(); await X.pause(120);
});
const esc = () => T.all((K, X) => X.actor("Orc Warrior").system.escalation), all = (o, n) => ["gm", "tha", "kae"].every(k => o[k] === n);
const hit = faces => T.tha(async (K, X, faces) => { const t = X.actor("Thaugrim"), n = K.messages.length; await X.use(t, K.own(t, "Basic Attack", "action"), [X.actor("Orc Warrior").token], faces); await X.pause(350); return { tier: Number(/Tier (\d)/.exec(X.words(X.el(K.messages[n])))?.[1]), denied: X.denied ?? 0 }; }, faces);
const e0 = await esc(), h2 = await hit([6, 7]), e1 = await esc();
check("an attack that isn't a Tier 1 raises nothing", h2.tier === 2 && all(e0, e0.gm) && all(e1, e0.gm), { h2, e0, e1 });
const h1 = await hit([1, 2]), e2 = await esc();
check("a Tier 1 from the player's screen raises the orc's Escalation by 1, on every client", h1.tier === 1 && all(e2, e0.gm + 1), { h1, e2 });
const asked = T.wire.filter(w => w.data.data.type === "raiseEscalation").map(w => w.from);
check("the player's client asked the GM's to do it, and never wrote on the orc itself", asked.join() === "tha" && h1.denied === 0, { asked, h1 });
const h3 = await hit([2, 1]), e3 = await esc();
check("a second Tier 1 in the same fight raises nothing more", h3.tier === 1 && all(e3, e0.gm + 1), { h3, e3 });

await T.gm(async (K, X) => { for (let i = 0; i < 3 && game.combat.combatant !== X.c("Kaela"); i++) { await game.combat.nextTurn(); await X.pause(150); } });
const run = await T.kae(async (K, X) => {
  const k = X.actor("Kaela"); k.token.object.control(); const p = (await K.mod("actions")).useAction(k, K.own(k, "Cinder Stride", "action"), {}), w = await X.win("rolldlg"); w.element.querySelector('[data-act="roll"]').click(); await p;
  const free = await X.until(() => X.flag(X.c("Kaela"), "trail") && X.flag(X.c("Kaela"), "freeMove")); await X.drag(k.token, 5, 12); await X.until(() => X.flag(X.c("Kaela"), "freeMove") < free); await X.until(() => X.flag(X.c("Kaela"), "trail")?.steps.length > 3); await X.pause(300);
  const before = K.scene.regions.size, end = document.querySelectorAll("button").find(b => /^End move$/i.test(X.words(b))); end?.click(); await X.until(() => K.scene.regions.size, 6000);
  return { free, before, end: !!end, at: [k.token.col, k.token.row] };
});
const map = await T.all(async (K, X) => { await X.until(() => K.scene.regions.size, 4000); return K.scene.regions.map(r => ({ name: r.name, shapes: JSON.stringify(r.shapes.map(s => s.points)), vis: r.visibility, ht: X.flag(r, "zone")?.name })); });
check("Kaela moves 3 squares by Cinder Stride and ends the movement: only then is the Trail placed", run.before === 0 && run.end && run.at.join() === "5,12", run);
check("the Trail is on every client's map: the 3 squares she left, not the one she ends in", ["gm", "tha", "kae"].every(id => map[id].length === 1 && /^Cinder Stride/.test(map[id][0].name) && map[id][0].shapes === "[[200,1200,500,1200,500,1300,200,1300]]"), map);
check("its Region is shown to everyone (Foundry's visibility ALWAYS)", ["gm", "tha", "kae"].every(id => map[id][0]?.vis === 2), map);
needsEyes("The Trail drawn on each real screen.");
await T.stop(); done();
