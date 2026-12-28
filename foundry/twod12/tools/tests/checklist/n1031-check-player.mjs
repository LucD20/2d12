// foundry/to-test.md, n1031-check-player (v0.1.21): "A player's Dying Check and the end of the turn".
// Setup: A player connected with Aveline (level 1), Dying, in a fight with an Orc Warrior. Dice So Nice on, if you use it.
// Do: End Aveline's turn, and the player rolls the Check.
// Expect: The orc's turn begins at once. When the Check is over, Aveline's EoT effects end and her AP come back, once.
// Do: Aveline is Down and Unconscious, not Dying. Let 1 hour pass.
// Expect: The player is asked which damage goes, Vigor or Resolve, and Aveline gets up with 1 Health left.
// Two clients (_x-f.mjs), each running the whole system. The dice of a stand-in Dice So Nice take 400 ms to land, so what waits for them shows.
import { check, needsEyes, done } from "./_kit.mjs";
import { seats } from "./_x-f.mjs";
const T = await seats({
  users: [{ id: "gm", isGM: true }, { id: "ave", name: "Aveline's player" }],
  world: async (K, X) => { const ave = X.own(K.actor("Aveline (level 1)"), "ave"), orc = K.actor("Orc Warrior"); K.place(ave, 2, 2); K.place(orc, 8, 8); K.combat(ave, orc); }
});
await T.all((K, X) => { X.dsn(400); return game.settings.set("twod12", "rollAnim", false); });
await T.gm(async (K, X) => { await game.combat.startCombat(); await X.until(() => X.flag(X.c("Aveline"), "ap") === 4); });

// she goes down for real: a hit of Vigor damage up to her Health Pool; her player chooses to keep fighting
await T.gm(async (K, X) => { const a = X.actor("Aveline"); await a.update({ "system.damage.bodyLethal": a.system.pool }); });
const down = await T.ave(async (K, X) => {
  const w = await X.until(() => X.windows().find(a => a.element.querySelector(".kf-foot")), 6000); if (!w) return { warn: X.warnings.slice(-4) };
  w.element.querySelector('[data-k="fight"]').click(); await X.until(() => X.flag(X.actor("Aveline"), "downChoice") === "fighting"); await X.pause(100);
  return { statuses: [...X.actor("Aveline").statuses] };
});
check("Aveline is Dying and fights on (the test's setup, made by the system)", down.statuses?.includes("dying") && !down.statuses.includes("unconscious"), down);

// an EoT Effect on her, 2 AP spent, and a diary on the GM's client of what happens
await T.gm(async (K, X) => {
  const a = X.actor("Aveline"), c = X.c("Aveline"), E = await K.mod("effects");
  await E.createEffect(a, K.item("Hindered", "conditions"), E.originInfo(X.actor("Orc Warrior").uuid), { value: 1, duration: { until: "endOfTurn", rounds: 1 } });
  const C = await K.mod("combat"); await C.setAP(c, 1, "test");
  X.log.length = 0; const w = what => X.log.push({ at: X.at(), what });
  Hooks.on("combatTurnChange", cb => w(`turn ${cb.combatant.actor.name}`)); Hooks.on("deleteActiveEffect", e => { if (e.name.startsWith("Hindered")) w("eot"); });
  Hooks.on("updateCombatant", (d, ch) => { if (d === c && ch.flags?.twod12?.apRegained) w(`ap ${ch.flags.twod12.ap}`); }); Hooks.on("createChatMessage", m => { if (/Body Check/.test(m.content)) w(`check by ${m.author.id}`); });
});
const before = await T.gm((K, X) => ({ fx: X.actor("Aveline").effects.map(e => e.name), ap: X.flag(X.c("Aveline"), "ap") }));
await T.ave(async (K, X) => X.key("quickEndTurn"));   // the player's End turn (Shift+Q)
const diary = await T.gm(async (K, X) => { await X.until(() => X.log.some(l => /^ap /.test(l.what)), 6000); await X.pause(700); return X.log; });
const t = re => diary.find(l => re.test(l.what))?.at ?? NaN, n = re => diary.filter(l => re.test(l.what)).length;
const landed = (await T.ave((K, X) => X.log.filter(l => l.what === "landed").map(l => l.at))).find(x => x > t(/^turn/)) ?? NaN;   // on the client that rolls it: the clock is one for both
check("she has her EoT Effect and 1 AP as her turn ends", before.fx.some(f => /^Hindered/.test(f)) && before.ap === 1, before);
check("the orc's turn begins at once: before the Check is over", t(/^turn Orc/) < landed && n(/^turn/) === 1, { landed, diary });
check("the Check is rolled by the player's client", n(/^check by ave/) === 1 && n(/^check by gm/) === 0, diary);
check("her EoT Effect ends only when the Check's dice have landed", n(/^eot/) === 1 && t(/^eot/) >= landed, { landed, diary });
check("her AP come back after the Check and the EoT Effects, once", n(/^ap /) === 1 && t(/^ap /) >= t(/^eot/), diary);
const both = await T.all((K, X) => ({ ap: X.flag(X.c("Aveline"), "ap"), slow: X.actor("Aveline").effects.map(e => e.name) }));
check("both clients read the same AP: 4 less her Slowed", both.gm.ap === both.ave.ap && both.gm.ap === 3, both);

// ---- Down and Unconscious, neither Dying nor Shattered, with damage of both kinds; an hour goes by
await T.ave(async (K, X) => { const w = await X.until(() => X.windows().find(a => a.element.querySelector(".kf-foot")), 1500); w?.element.querySelector('[data-k="fight"]').click(); await X.pause(100); });
await T.gm(async (K, X) => {
  const a = X.actor("Aveline"), p = a.system.pool;
  await a.update({ "system.damage": { bodyLethal: p - 8, bodyNonlethal: 0, mindLethal: 8, mindNonlethal: 0 } }); await X.pause(100);   // the same total: no new damage
  await a.toggleStatusEffect("unconscious", { active: true }); await X.pause(150); await game.time.advance(600); await X.pause(100);   // ten minutes Unconscious and still Dying: they don't count
  await a.toggleStatusEffect("dying", { active: false }); await X.pause(150);
});
const cold = await T.gm(async (K, X) => { const a = X.actor("Aveline"); return { st: [...a.statuses], over: a.system.totalDamage - a.system.pool, since: X.flag(a, "unconsciousAt"), clock: Number(game.time.worldTime) }; });
check("the hour is counted from when she stops Dying, not from when she fell Unconscious", cold.clock >= 600 && cold.since === cold.clock, cold);
check("she is Down and Unconscious, not Dying (the test's setup)", cold.st.includes("unconscious") && !cold.st.includes("dying") && !cold.st.includes("shattered") && cold.over === 0, cold);
await T.gm(async (K, X) => { await game.time.advance(3000); await X.pause(150); });
const early = await T.all((K, X) => X.actor("Aveline").statuses.has("unconscious") && !document.body.querySelectorAll("button").some(b => !b.closest("#chat-log") && /^Vigor damage$/.test(X.words(b))));
await T.gm(async () => { await game.time.advance(600); });
const ask = await T.ave(async (K, X) => { const b = await X.until(() => { const l = document.body.querySelectorAll("button").filter(b => !b.closest("#chat-log") && /^(Vigor|Resolve) damage$/.test(X.words(b))); return l.length === 2 ? l : null; }, 2500); return b ? { labels: b.map(x => X.words(x)), text: X.words(b[0].parentNode.parentNode) } : { page: X.words(document.body).slice(0, 400), warn: X.warnings.slice(-3) }; });
check("nothing happens before the hour is over: she lies there and nobody is asked", early.gm && early.ave, early);
check("after 1 hour the player is asked which damage goes: Vigor or Resolve", ask.labels?.join() === "Vigor damage,Resolve damage", ask);
check("the GM is not asked", !(await T.gm((K, X) => document.body.querySelectorAll("button").some(b => !b.closest("#chat-log") && /^Vigor damage$/.test(X.words(b))))));
await T.ave(async (K, X) => { document.body.querySelectorAll("button").find(b => !b.closest("#chat-log") && /^Resolve damage$/.test(X.words(b))).click(); await X.until(() => !X.actor("Aveline").statuses.has("unconscious")); await X.pause(100); });
const up = await T.all((K, X) => { const a = X.actor("Aveline"), s = a.system; return { out: a.statuses.has("unconscious"), left: s.pool - s.totalDamage, mind: s.damage.mindLethal, body: s.pool - s.damage.bodyLethal }; });
check("Aveline gets up with 1 Health left, the damage taken off the Resolve the player chose, on both clients", ["gm", "ave"].every(k => !up[k].out && up[k].left === 1 && up[k].mind === 7 && up[k].body === 8), up);
needsEyes("The dice on the table, and the question's place on the player's screen.");
await T.stop(); done();
