// foundry/to-test.md, n1030-init-player (v0.1.12): "The players' Initiative window".
// Setup: A player connected with Aveline (level 1), and an encounter with her and two Goblin Sneak, one hidden.
// Do: The GM opens Initiative and the player looks at their window.
// Expect: It has one big Roll button and the party. "In sight" leaves out the hidden goblin and doesn't say who has rolled.
// Do: The player presses Roll.
// Expect: Their result replaces the button, and the GM's row for Aveline shows it.
// Two clients (_x-f.mjs), each running the whole system. Kaela, a second hero, is there so that the party has someone in it.
import { check, needsEyes, done } from "./_kit.mjs";
import { seats } from "./_x-f.mjs";
// v0.1.30 (Lucas): the player picks the Attribute of their roll; "Initiative sets the turn order" and "the GM rolls" are gone.
const T = await seats({
  users: [{ id: "gm", isGM: true }, { id: "ave", name: "Aveline's player" }, { id: "kae", name: "Kaela's player", active: false }],
  world: async (K, X) => {
    const ave = X.own(K.actor("Aveline (level 1)"), "ave"), kae = X.own(K.actor("Kaela (level 1)"), "kae"), seen = K.actor("Goblin Sneak"), hid = K.actor("Goblin Sneak");
    K.place(ave, 2, 2); K.place(kae, 3, 2); K.place(seen, 8, 8); K.place(hid, 12, 8); hid.token.hidden = true; for (const g of [seen, hid]) g.token.displayName = 50;
    const c = K.combat(ave, kae, seen, hid); for (const d of c.combatants) d.initiative = null; c.setupTurns();
  }
});
/** The player's window as it is drawn now. */
const look = (open = false) => T.ave(async (K, X, open) => {
  const w = await X.until(() => X.windows().find(a => a.options.classes?.includes("iwpl")), 2500);
  if (!w) return null;
  if (open && !w.ui.foes) { w.element.querySelector('[data-act="foes"]')?.click(); await X.until(() => w.ui.foes && w.element.querySelectorAll(".ix-party").length > 1, 1500); }
  const el = w.element, you = el.querySelectorAll(".ix-you"), rolls = el.querySelectorAll('button[data-act="proll"]'), sight = el.querySelector('[data-act="foes"]');
  const parties = el.querySelectorAll(".ix-party").map(p => p.children.map(x => X.words(x)));
  return { you: you.map(x => X.words(x)), rolls: rolls.length, big: rolls.map(b => b.classList.contains("iw-go")), sight: X.words(sight), party: parties[0] ?? [], foes: sight ? parties[1] ?? [] : [], result: X.words(el.querySelector(".ix-you .iw-res")) };
}, open);

const before = await T.ave((K, X) => X.windows().length);
await T.gm(async K => { await game.combat.rollInitiative([...game.combat.combatants].map(c => c.id)); });   // the tracker's Roll All
const w1 = await look();
check("when the GM opens Initiative, the player's window opens by itself", before === 0 && !!w1, w1);
check("the player's window has one Roll button, the big one, on Aveline's card", w1?.rolls === 1 && w1.big[0] === true && w1.you.length === 1 && /Aveline/.test(w1.you[0]), w1);
check("the player's window lists the party (Kaela)", w1?.party.length === 1 && /Kaela/.test(w1.party[0]), w1?.party);
const w2 = await look(true);
check("In sight counts and lists one goblin: the hidden one is left out", /In sight: 1 creature$/.test(w2?.sight ?? "") && w2.foes.length === 1 && /Goblin Sneak/.test(w2.foes[0]), w2);
// the GM rolls the goblins: the player's window must not tell
await T.gm(async (K, X) => { const w = await X.until(() => X.windows().find(a => a.id === "twod12-initiative")); w.element.querySelector('[data-act="roll"]').click(); await X.until(() => game.combat.combatants.filter(c => !c.actor.hasPlayerOwner && c.actor.type === "npc").every(c => c.initiative !== null)); });
await T.ave((K, X) => X.pause(150));
const w3 = await look();
const rolledNow = await T.ave(() => game.combat.combatants.filter(c => c.actor.type === "npc").map(c => c.initiative));
check("the goblins have rolled, and In sight still says the same words", rolledNow.every(n => Number.isFinite(n)) && w3?.sight === w2.sight && JSON.stringify(w3.foes) === JSON.stringify(w2.foes) && !/roll/i.test(w3.foes.join()), { rolledNow, w2: w2.foes, w3: w3?.foes });

check("neither the sentence on the order nor who the GM rolls for is written", !/turn order|the GM rolls/i.test([...w2.you, ...w2.party].join()), w2);
const pick = a => T.ave(async (K, X, a) => { const w = X.windows().find(x => x.options.classes?.includes("iwpl")), b = () => w.element.querySelector(`[data-act="pattr"][data-v$=":${a}"]`); b()?.click(); await X.until(() => b()?.getAttribute("aria-pressed") === "true", 2000); const on = w.element.querySelectorAll('[data-act="pattr"][aria-pressed="true"]').map(x => X.words(x)); return { n: w.element.querySelectorAll('[data-act="pattr"]').length, on, you: X.words(w.element.querySelector(".ix-you")), set: X.c("Aveline").getFlag("twod12", "init")?.attr ?? "" }; }, a);
const mods = await T.ave((K, X) => ({ ...X.c("Aveline").actor.system.attributes })), p1 = await pick("instinct"), p2 = await pick("appeal"), p3 = await pick("body");
check("the four Attributes, each with its Modifier; Instinct is on at first and stores nothing", p1.n === 4 && /^Instinct/.test(p1.on[0]) && p1.set === "", p1);
check("a pick turns that one on alone, and the Check reads it", p2.on.length === 1 && /^Appeal/.test(p2.on[0]) && /Appeal Check: 2d12/.test(p2.you) && p3.on.length === 1 && /Body Check: 2d12/.test(p3.you) && !/The GM asks/.test(p3.you), { p2, p3 });
const gmRow = await T.gm(async (K, X) => { const w = X.windows().find(a => a.id === "twod12-initiative"), id = X.c("Aveline").id; await X.until(() => /Body/.test(X.words(w.element.querySelector(`[data-unit][data-ids="${id}"]`))), 1500); return X.words(w.element.querySelector(`[data-unit][data-ids="${id}"]`)); });
check("the GM's row says Body", /Body/.test(gmRow), gmRow);
const ask = a => T.gm(async (K, X, a) => { await game.combat.updateEmbeddedDocuments("Combatant", [{ _id: X.c("Aveline").id, "flags.twod12.init.attr": a, "flags.twod12.init.attrBy": a ? "" : "player" }]); await X.pause(150); }, a);
await ask("mind"); await T.ave((K, X) => X.pause(200)); const held = await T.ave(async (K, X) => { const w = X.windows().find(x => x.options.classes?.includes("iwpl")); return { n: w.element.querySelectorAll('[data-act="pattr"]').length, you: X.words(w.element.querySelector(".ix-you")), took: await (await K.mod("initwindow")).playerAttr(game.combat, X.c("Aveline").id, "body") }; });
check("a Check the GM asked of her alone holds: no pick", held.n === 0 && /The GM asks you for a Mind Check/.test(held.you) && held.took === false, held);
await ask(""); await T.ave((K, X) => X.pause(200)); const p4 = await pick("body"); check("taken back, the pick is there again", p4.n === 4 && p4.set === "body", p4);
await T.ave(async (K, X) => { const w = X.windows().find(a => a.options.classes?.includes("iwpl")); w.element.querySelector('button[data-act="proll"]').click(); await X.until(() => X.c("Aveline").initiative !== null); await X.pause(200); });
const total = await T.gm((K, X) => X.c("Aveline").initiative), w4 = await look();
check("after Roll, the player's result stands where the button was", Number.isFinite(total) && w4?.rolls === 0 && w4.result === String(total), { total, w4 });
const row = await T.gm(async (K, X) => { const w = X.windows().find(a => a.id === "twod12-initiative"), id = X.c("Aveline").id; await X.until(() => w?.element?.querySelector(`[data-unit][data-ids="${id}"] .iw-res`), 1500); return w?.element ? { text: X.words(w.element.querySelector(`[data-unit][data-ids="${id}"]`)), res: X.words(w.element.querySelector(`[data-unit][data-ids="${id}"] .iw-res`)) } : null; });
check("the GM's row for Aveline shows the same result", row?.res === String(total) && /Aveline/.test(row.text), { row, total });
const how = await T.gm((K, X) => X.c("Aveline").getFlag("twod12", "init")?.rolledAttr);
check("the roll was a Body Check", how === "body", { how, mods });
needsEyes("The window's place and look on the player's screen, and the goblin really unseen there (walls, light).");
await T.stop(); done();
