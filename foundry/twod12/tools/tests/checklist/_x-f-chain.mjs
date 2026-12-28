// The [Chain] tests' table (chain-*.mjs): the four heroes of the Save chain, each with their player, and the test Save chain Action on the Ogre
// Chieftain, made as its text in to-test.md says. seats() and what stands in for Foundry: _x-f.mjs.
import { seats } from "./_x-f.mjs";
export const pause = ms => new Promise(r => setTimeout(r, ms));

/** heroes: those in the fight. off: whose player is logged out. The GM's client uses the test Action on them all. */
export async function saveChain({ heroes = ["Aveline", "Durgan", "Sylwen", "Kaela"], off = [] } = {}) {
  const T = await seats({
    users: [{ id: "gm", isGM: true }, ...heroes.map(n => ({ id: n.toLowerCase(), name: `${n}'s player`, active: !off.includes(n) }))],
    world: `async (K, X) => { const names = ${JSON.stringify(heroes)}, ogre = K.actor("Ogre Chieftain"); K.place(ogre, 8, 8); const l = names.map((n, i) => { const a = X.own(K.actor(n + " (level 1)"), n.toLowerCase()); K.place(a, 2 + i * 2, 2); return a; }); for (const t of K.scene.tokens) t.displayName = 50; K.combat(ogre, ...l); }`
  });
  await T.all(() => game.settings.set("twod12", "rollAnim", false));
  await T.gm(async (K, X, heroes) => {
    await game.combat.startCombat(); await X.pause(120);
    const ogre = X.actor("Ogre Chieftain");
    const [item] = await ogre.createEmbeddedDocuments("Item", [{ name: "Test Save Chain", type: "action", system: { traits: ["chain", "save", "power"], vs: "body", targets: "Up to 4 creatures", distance: "10 sq.", chainStops: ["roll:critical"], versions: [{ ap: 2, t1: [{ pool: "B", dice: "2d6" }], t2: [{ pool: "B", dice: "1d6" }], x3: "No effect." }] } }]);
    await X.use(ogre, item, heroes.map(n => X.actor(n).token));
  }, heroes);
  return T;
}
/** Which clients have a roll window open, and its title: { userId: title }. */
export const openWindows = async T => Object.fromEntries(Object.entries(await T.all((K, X) => X.windows().filter(a => a.element.classList.contains("rolldlg")).map(a => a.title))).filter(([, l]) => l.length));
/** Waits for a roll window on this client and presses its Roll, with these faces on its d12s; dc: typed in its DC first. Returns the window's title and words. */
export const rollThere = (T, id, faces, { dc = null, look = false } = {}) => T[id](async (K, X, faces, dc, look) => {
  const w = await X.win("rolldlg", 8000); if (!w) return null;
  if (dc !== null) { const f = w.element.querySelector('[data-field="noTargetDc"]'); f.value = String(dc); f.dispatchEvent(new Event("change")); await X.pause(20); }
  const seen = { title: w.title, words: X.words(w.element) }; if (look) return seen;
  X.faces.push(...faces); w.element.querySelector('[data-act="roll"]').click(); await X.until(() => !w.rendered); return seen;
}, faces, dc, look);
/** The card on this client, once `ask` (a function of the card, sent as text) holds on it. */
export const cardOn = (T, id, ask = c => !!c) => T[id](async (K, X, ask) => { const f = (0, eval)(`(${ask})`); await X.until(() => { const c = X.chain(); return c && f(c); }, 8000); return X.chain(); }, String(ask));

/** Tobin's Tumble against the Orc Warrior, the Goblin Sneak and the Ogre Chieftain, used by whoever answers for him. Kaela's player looks on. off: Tobin's
 *  player is logged out. by: "gm": the GM uses it for him, so the card is the GM's. bane: the Orc Warrior has the Effect of chain-begin's Setup ("rolls
 *  against them, 1 Bane, only Tumble"), made as its text says; "recipe": as the checklist's own "Set it up" makes it (module/checkstage.mjs). */
export async function tumbleChain({ off = false, bane = false, by = "" } = {}) {
  const T = await seats({
    users: [{ id: "gm", isGM: true }, { id: "tobin", name: "Tobin's player", active: !off }, { id: "kaela", name: "Kaela's player" }],
    world: `async (K, X) => { const tob = X.own(K.actor("Tobin (level 1)"), "tobin"), kae = X.own(K.actor("Kaela (level 1)"), "kaela"), l = ["Orc Warrior", "Goblin Sneak", "Ogre Chieftain"].map(n => K.actor(n));
      K.place(tob, 2, 4); K.place(kae, 2, 9); K.place(l[0], 4, 4); K.place(l[1], 6, 4); K.place(l[2], 8, 3); for (const t of K.scene.tokens) t.displayName = 50; K.combat(tob, kae, ...l); }`
  });
  await T.all(() => game.settings.set("twod12", "rollAnim", false));
  await T.gm(async (K, X, bane) => {
    await game.combat.startCombat(); await X.pause(120);
    if (!bane) return;
    if (bane === "recipe") {   // the recipe itself runs; the creatures are on the map and the fight has begun already
      const { stageRecipes } = await K.mod("checkstage"), none = async () => {};
      return void await stageRecipes()["chain-begin"].stage({ spawn: async n => ({ actor: X.actor(n) }), createWorldEffect: async (name, rules) => new K.MiniItem({ _id: "recipeBaneFx", name, type: "effect", system: { rules } }), startCombat: none, select: none, target: none });
    }
    const { createEffect, originInfo } = await K.mod("effects"), fx = new K.MiniItem({ _id: "tumbleBaneFx", name: "Off Balance (Test)", type: "effect", system: { rules: [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes: 1 }, when: ["action:name:tumble"] }] } });
    await createEffect(X.actor("Orc Warrior"), fx, originInfo(X.actor("Tobin").uuid));
  }, bane);
  T.user = by || (off ? "gm" : "tobin");
  await T[T.user](async (K, X) => { const t = X.actor("Tobin"); await X.use(t, K.own(t, "Tumble", "action"), ["Orc Warrior", "Goblin Sneak", "Ogre Chieftain"].map(n => X.actor(n).token)); });
  return T;
}
