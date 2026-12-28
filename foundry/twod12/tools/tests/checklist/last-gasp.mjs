// foundry/to-test.md, last-gasp (v0.0.889, Rev 5): "Last Gasp: Dying Flare before the Evade".
// Setup: In combat, Sylwen (level 1) stands next to a Grave Wisp.
// Do: Hit it with Darting Blade so it goes Down.
// Expect: In this order: the damage card lands and the wisp is Down; Dying Flare goes off by itself (no Reactions window, no click), its card
// posts and its 1 Emanation hits Sylwen (her Save); only then does her Evade start.
// Do: Use a Darting Blade that deals no damage.
// Expect: The Evade starts at once.
// Do: Have Tobin (level 1) Assess a second wisp and get a Tier 2.
// Expect: It lists Last Gasp, which names Dying Flare.
import { npcKit, check, stale, pause, until, done } from "./_x-e.mjs";
const K = await npcKit();
const syl = K.actor("Sylwen (level 1)"), wisp = K.actor("Grave Wisp"), tob = K.actor("Tobin (level 1)"), far = K.actor("Orc Warrior");
await K.start([syl, 6, 5], [wisp, 7, 5], [tob, 2, 2], [far, 9, 5]);
// what happens, in its order
const log = [], evading = () => (Number(K.flag(syl, "evadeMove")) || 0) > 0;
Hooks.on("createChatMessage", m => { const cc = K.ccOf(m); if (m.getFlag("twod12", "rx")) log.push("Reactions window"); else if (cc) log.push(`card ${cc.name}`); });
Hooks.on("updateActor", (a, ch) => { if (a === wisp && ch.system?.damage) log.push(a.system.totalDamage >= a.system.pool ? "wisp Down" : "wisp hurt"); });
Hooks.on("updateCombatant", (c, ch) => { if (c.actor === syl && Number(ch.flags?.twod12?.evadeMove) > 0) log.push("Evade"); });

// ---- 1: the hit that takes it Down
await K.wound(wisp, 1); log.length = 0;
const [blade] = await K.act(syl, "Darting Blade", [wisp], 2), hit = await K.rollDamage(blade);
await pause(800);
check("the damage rolled but not applied yet: the Evade waits, and so does Dying Flare", !evading() && log.join() === "card Darting Blade", log);
await K.applyAll(hit);
await until(() => log.includes("card Dying Flare"), 1500);
const flare = K.messages.find(m => K.ccOf(m)?.name === "Dying Flare"), rows = flare?.getFlag("twod12", "saveCard")?.rows ?? [];
check("applied: the wisp is Down, and Dying Flare's card posts by itself, with no Reactions window", log.join() === "card Darting Blade,wisp Down,card Dying Flare" && !K.live().length, log);
check("its 1 Emanation asks an Instinct Save of Sylwen, next to it, and of nobody else (the orc is 2 squares away)", rows.length === 1 && rows[0].name === syl.name && K.ccOf(flare)?.saveName === "Instinct Save", rows.map(r => r.name));
await pause(250);
check("a quarter of a second after that card, her Evade hasn't started", !!flare && !evading(), log);
await pause(650);
check("her Evade still waits while her Save isn't rolled (the book, Chapter 2: the Flare happens whole, she makes the Save, only then does she Evade)", !evading(), log);
await K.save(flare, syl, 2);
await until(evading, 1500);
check("her Evade 2 starts by itself, once, after Dying Flare's card", log.at(-1) === "Evade" && K.flag(syl, "evadeMove") === 2 && log.indexOf("Evade") > log.indexOf("card Dying Flare") && log.filter(x => x === "Evade").length === 1, log);

stale("wrong from the start: no Tier of Darting Blade deals no damage (its Tier 1 deals [Mod]); \"no damage\" is a hit that Guard or a Resistance takes whole");
// ---- 2: no damage. Her Tier 1 deals her [Mod], so it is a hit that lands as 0: all of it goes to Guard
const guarded = K.actor("Grave Wisp"); K.place(guarded, 6, 6); guarded.token.disposition = -1; await guarded.update({ "system.guard": 40 });
const again = async () => { await game.combat.combatants.find(c => c.actor === syl).update({ "flags.twod12.evadeMove": 0 }); await K.fresh(syl); log.length = 0; };
await again();
const [nick] = await K.act(syl, "Darting Blade", [guarded], 1), zero = await K.rollDamage(nick); await K.applyAll(zero);
await until(evading, 1500);
check("a Darting Blade that lands as 0 (all of it goes to Guard): the Evade starts, with no Reaction before it", guarded.system.totalDamage === 0 && guarded.system.guard < 40 && K.flag(syl, "evadeMove") === 2 && log.join() === "card Darting Blade,Evade", { log, lost: guarded.system.totalDamage, guard: guarded.system.guard });
await again();
const db = K.own(syl, "Darting Blade", "action"), v = db.system.toObject().versions; v[0].t1 = [];
await db.update({ "system.versions": v });
const [none] = await K.act(syl, "Darting Blade", [guarded], 1);
await until(evading, 1500);
check("with no damage at all on its Tier, it starts right after the card: nothing to apply (hand-made data: its Tier 1 emptied)", K.ccOf(none).hasDamage === false && K.flag(syl, "evadeMove") === 2 && log.join() === "card Darting Blade,Evade", { log, has: K.ccOf(none).hasDamage });

stale("wrong from the start: a Tier 2 of Assess learns one group, which the player picks; it lists Last Gasp only when Last Gasp is picked");
// ---- 3: Assess, through its real use; the window answered with the "Last Gasp" row
const wisp2 = K.actor("Grave Wisp"); K.place(wisp2, 3, 3); wisp2.token.disposition = -1;
let asked = null;
globalThis.__twod12Pick = o => { const pw = o.model(); asked = `${pw.sections[0].title}: ${K.text(pw.sections[0].html)}`; const row = pw.sections[0].html.split("<button").find(b => /Last Gasp/.test(b)), k = /data-k="(\w+)"/.exec(row ?? "")?.[1]; if (k) o.pick("group", k); return o.result(); };
K.ash.turnOf(tob);
const [as] = await K.act(tob, "Assess", [wisp2], 2);
delete globalThis.__twod12Pick;
const items = K.ccOf(as)?.assess?.items ?? [], said = K.text(as?.content);
check("Tier 2: the window lets Tobin learn one group, Last Gasp among them", /^Learn one:.*Last Gasp/s.test(asked ?? ""), asked);
check("picked: the card lists Last Gasp, which names Dying Flare", items.length === 1 && items[0].l === "Last Gasp" && /Dying Flare/.test(items[0].html) && /Last Gasp[\s\S]*Dying Flare/.test(said), { items, said: said.slice(-200) });
done();
