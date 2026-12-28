// foundry/to-test.md, dsn-effects-wait (v0.0.756, Rev 2): "Blood Bloom with Dice So Nice (was also fx-save-vulnerable)".
// Setup: Dice So Nice on (it starts off: its settings, "Enable 3D dice"). A Vulnerable target if there is one.
// Do: When Kaela (level 1) uses Blood Bloom.   Expect: No dice roll on use. A Vulnerable target's "Their Saves" reads "Vulnerable ▼N" once.
// Do: Roll the target's Save.                  Expect: Only the Save's dice roll, and its Effects appear after they land. The Save card's sum reads
//   "Vulnerable ▼N" once.
// Do: Press the card's Damage button.          Expect: Only now do the damage dice roll.
// Two clients (_x-f.mjs): Kaela's player and the GM, who rolls the orc's Save. Dice So Nice is a stand-in that writes down each throw and when it
// lands (250 ms later): what the system throws and what it waits for are the system's. Blood Bloom gives no Effect without its +2 Surge stretch, so the
// wait of a Save's Effects is seen on Tirza's Hexing Stare (Riled on a Tier 1), whose Save runs through the same code.
import { check, needsEyes, note, stale, done } from "./_kit.mjs";
import { seats } from "./_x-f.mjs";
const T = await seats({
  users: [{ id: "gm", isGM: true }, { id: "kae", name: "Kaela's player" }],
  world: async (K, X) => { const k = X.own(K.actor("Kaela (level 1)"), "kae"), t = X.own(K.actor("Tirza (level 1)"), "kae"), o = K.actor("Orc Warrior"); K.place(k, 2, 2); K.place(t, 3, 5); K.place(o, 6, 6); for (const x of K.scene.tokens) x.displayName = 50; K.combat(k, t, o); }
});
await T.all((K, X) => { X.dsn(250); return game.settings.set("twod12", "rollAnim", false); });
await T.gm(async (K, X) => { await game.combat.startCombat(); await X.pause(120); const E = await K.mod("effects"); await E.createEffect(X.actor("Orc Warrior"), K.item("Vulnerable", "conditions"), E.originInfo(X.actor("Kaela").uuid), { value: 2 }); });

// Kaela's player: Blood Bloom's window, its area placed on the orc, the window again with the orc in it, then Use
const used = await T.kae(async (K, X) => {
  const k = X.actor("Kaela"), A = await K.mod("actions"), n = K.messages.length; k.token.object.control(); X.log.length = 0;
  const p = A.useAction(k, K.own(k, "Blood Bloom", "action"), {}), w0 = await X.win("rolldlg"); w0.element.querySelector('[data-act="place"]').click();
  const placed = await X.clickMap(6, 6), w = await X.until(() => X.windows().find(a => a !== w0 && a.element.classList.contains("rolldlg")));
  const fold = w.element.querySelectorAll('[data-act="grp"]').find(b => /Their Saves/.test(X.words(b))); if (fold.getAttribute("aria-expanded") === "false") { fold.click(); await X.pause(40); }
  const words = X.words(w.element), at = words.indexOf("Their Saves"); w.element.querySelector('[data-act="roll"]').click(); await p; await X.pause(350);
  return { placed, theirs: words.slice(at, words.indexOf("The damage", at)), throws: X.log.filter(l => l.what === "throw"), card: K.messages.slice(n).map(m => X.words(X.el(m))) };
});
check("Blood Bloom's card is posted with the orc's Save still to roll", used.placed && used.card.some(c => /Instinct Save · DC 13/.test(c) && /Orc Warrior/.test(c)), used.card);
check("no dice roll on use", used.throws.length === 0, used.throws);
check("in the window, Their Saves reads Vulnerable ▼2 once", (used.theirs.match(/▼2 Vulnerable/g) ?? []).length === 1 && (used.theirs.match(/Vulnerable/g) ?? []).length === 1, used.theirs);

/** The GM rolls the Save on the last card with these faces: what was thrown, when it landed, when the card had its result. */
const save = faces => T.gm(async (K, X, faces) => {
  const m = K.messages.findLast(x => x.getFlag("twod12", "saveCard")); X.log.length = 0;
  const id = Hooks.on("updateChatMessage", x => { if (x === m && x.getFlag("twod12", "saveCard").rows[0].result && !X.log.some(l => l.what === "result")) X.log.push({ at: X.at(), what: "result" }); }), fx = Hooks.on("createActiveEffect", e => X.log.push({ at: X.at(), what: `fx ${e.name}` }));
  X.el(m).querySelector('[data-twod12="saveRoll"]').click(); const w = await X.win("rolldlg"), words = X.words(w.element); X.faces.push(...faces); w.element.querySelector('[data-act="roll"]').click();
  await X.until(() => X.log.some(l => l.what === "result")); await X.pause(300); Hooks.off("updateChatMessage", id); Hooks.off("createActiveEffect", fx);
  return { log: X.log, words, card: X.words(X.el(m)), total: m.getFlag("twod12", "saveCard").rows[0].result.total, inst: X.actor("Orc Warrior").system.attributes.instinct };
}, faces);
const s = await save([2, 5]), at = (l, w) => l.find(x => x.what === w)?.at ?? NaN;
check("on the Save only its two d12s are thrown", s.log.filter(l => l.what === "throw").length === 1 && s.log.find(l => l.what === "throw").dice.join() === "12,12", s.log);
check("the Save's result shows only once the dice have landed", at(s.log, "result") >= at(s.log, "landed"), s.log);
check("the Save's window takes Vulnerable's 2 Banes off the roll", /▼2 Vulnerable/.test(s.words) && /− 2 Vulnerable/.test(s.words), s.words);
check("the Save card's sum reads Vulnerable ▼2, once", (s.card.match(/Vulnerable/g) ?? []).length === 1 && /(▼|−)\s?2 Vulnerable/.test(s.card), s.card);
check("the Save's total has the 2 Banes: 2 + 5 + Instinct − 2", s.total === 2 + 5 + s.inst - 2, { total: s.total, instinct: s.inst });

const d = await T.kae(async (K, X) => {
  const m = K.messages.findLast(x => x.getFlag("twod12", "saveCard")), before = X.log.filter(l => l.what === "throw").length, o = X.actor("Orc Warrior"); X.log.length = 0;
  const id = Hooks.on("updateActor", a => { if (a === o && !X.log.some(l => l.what === "hurt")) X.log.push({ at: X.at(), what: "hurt" }); });
  X.el(m).querySelector('[data-twod12="ccSaveDamage"]').click(); await X.until(() => X.log.some(l => l.what === "hurt")); await X.pause(100); Hooks.off("updateActor", id);
  return { before, log: X.log };
});
check("no damage die is thrown before Damage is pressed, on either client", d.before === 0 && used.throws.length === 0 && s.log.filter(l => l.what === "throw").flatMap(l => l.dice).every(f => f === 12), { kaela: d.before, gm: s.log });
check("Damage throws the Tier's damage dice (2d4!), and only them", d.log.filter(l => l.what === "throw").flatMap(l => l.dice).join() === "4", d.log);
check("the damage lands on the orc after its dice", at(d.log, "hurt") >= at(d.log, "landed"), d.log);

stale("\"Its Effects appear after they land\", for Blood Bloom: wrong from the start. Used as the Do says it gives no Effect (only its +2 Surge stretch does: Lingering on a Tier 1). To see it, use Tirza's Hexing Stare.");
// a Save that gives an Effect and no damage: Tirza's Hexing Stare, the orc's Save a Tier 1
await T.gm(async (K, X) => { for (let i = 0; i < 3 && game.combat.combatant !== X.c("Tirza"); i++) { await game.combat.nextTurn(); await X.pause(150); } });
await T.kae(async (K, X) => { const t = X.actor("Tirza"); await X.use(t, K.own(t, "Hexing Stare", "action"), [X.actor("Orc Warrior").token]); });
const h = await save([2, 3]);
check("a Save's Effects come only once its dice have landed", h.log.some(l => /^fx Riled/.test(l.what)) && h.log.find(l => /^fx Riled/.test(l.what)).at >= at(h.log, "landed"), h.log);
note("The two red checks here are one bug, in effects.mjs resolveModifiers (bugs-F.md, 1): the window counts Vulnerable as 2 Banes, the roll as 2 Boons.");
needsEyes("The real module's dice on the table, and their timing on a slow machine.");
await T.stop(); done();
