// foundry/tested-by-code.md, n1049-stretches-by-tier (v0.1.49): what a stretch gives on its Tiers, with a length for each Tier (magic.mjs givesOn): Earth Uppercut's Push,
// Grave Toll's Winded 2, False Omen's Bane on the next Save and Frays of Sleep's "no Evade".
import { bench, check, done, pause, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, MG = await K.mod("magic"), CR = await K.mod("condrules"), E = await K.mod("effects");
const ka = K.actor("Kaela (level 1)"), du = K.actor("Orc Warrior");
await T.fight([ka, 5, 5], [du, 7, 5]);
const SP = ["Earth Uppercut", "Grave Toll", "False Omen", "Frays of Sleep"];
for (const n of SP) if (!ka.itemTypes.action.some(a => a.name === n)) await ka.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(a => a.name === n))]);
await ka.update({ "system.magic.paths": { earth: 5, death: 5, veil: 5, astral: 5 }, "system.magic.schools": { evocation: 5, thaumaturgy: 5 } });
const DICE = { 1: [1, 2], 2: [7, 9], 3: [12, 11] };
let win = "";
/** The spell cast with or without its stretch, and its target's Save brought to this Tier (an attack: the window's own force). */
const cast = async (name, tier, stretch) => {
  while (game.combat.combatant?.actor !== ka) await T.end();
  await ka.unsetFlag(F, "usage"); await ka.update({ "system.surge": 6, "system.escalation": 4 }); for (const e of [...du.effects]) await e.delete();
  for (const c of game.combat.combatants) { await c.setFlag(F, "ap", 6); await c.unsetFlag(F, "usedHere"); }
  T.aim(ka, du); const seen = new Set(K.messages); let on = false; win = "";
  await T.use(ka, name, async w => {
    if (stretch && !on) { on = true; await T.unfold(w); await T.press(w.element.querySelector('[data-act="overcast"][data-id="path:0"]')); if (w.closed || !w.element) return; }
    await T.unfold(w); win = K.text(w.element.innerHTML); await T.roll(w, K.own(ka, name, "action").system.traits.has?.("save") ? 0 : tier);
  });
  const msgs = [...K.messages].filter(m => !seen.has(m)), sc = msgs.find(m => m.getFlag(F, "saveCard")); let got = tier;
  if (sc) { got = await T.save(sc, ...DICE[tier], "Orc Warrior"); await pause(150); for (const b of [...(await T.post(sc)).querySelectorAll("button")].filter(b => /^(Damage|Apply)/.test(K.text(b.innerHTML)))) { await T.press(b); await pause(120); const w = T.windows().find(x => /^Damage /.test(x.title)); if (w) { await T.press(w.element.querySelector('button.rd-go[data-act="roll"]')); await pause(250); } } }
  return { got, msgs: [...K.messages].filter(m => !seen.has(m)), fx: du.effects.map(e => ({ name: e.name, value: e.getFlag(F, "value") ?? null, ends: JSON.stringify(e.getFlag(F, "ends")?.duration ?? e.duration ?? null) })) };
};
const R = {}; for (const n of SP) for (const t of [1, 2, 3]) for (const s of [0, 1]) R[`${n} ${t} ${s}`] = { ...await cast(n, t, s), win };
const at = (n, t, s) => R[`${n} ${t} ${s}`], fx = (n, t, s, name) => at(n, t, s).fx.filter(x => x.name.startsWith(name)).map(x => `${x.name} ${x.ends}`).join("; "), txt = r => K.text(r.msgs.map(m => m.content).join(" "));
check("each Save came to the Tier asked for", Object.entries(R).every(([k, r]) => r.got === Number(k.split(" ").at(-2))), Object.entries(R).map(([k, r]) => `${k}: ${r.got}`));
const EOT = '{"until":"endOfTurn"}', RD = n => `{"until":"rounds","rounds":${n}}`;

console.log("--- Earth Uppercut");
check("Pushed 1 on a Tier 2 and 3 with the stretch, never on a Tier 1 or without it", [1, 2, 3].map(t => [0, 1].map(s => /↳ Pushed 1/.test(txt(at("Earth Uppercut", t, s))) ? 1 : 0).join("")).join() === "00,01,01", [2, 3].map(t => txt(at("Earth Uppercut", t, 1)).slice(0, 400)));
console.log("--- Grave Toll");
const w = (t, s) => fx("Grave Toll", t, s, "Winded");
check("without it: Winded 1", w(1, 0) === `Winded 1 ${RD(1)}` && w(2, 0) === `Winded 1 ${EOT}` && !w(3, 0), [w(1, 0), w(2, 0), w(3, 0)]);
check("with it: Winded 2 alone, 1 round on a Tier 1, EoT on a Tier 2, none on a Tier 3", w(1, 1) === `Winded 2 ${RD(1)}` && w(2, 1) === `Winded 2 ${EOT}` && !w(3, 1), [w(1, 1), w(2, 1), w(3, 1)]);
check("the window shows each Tier its own length", /2 instead \(1 round\) avg/.test(at("Grave Toll", 1, 1).win) && /2 instead \(EoT\) avg/.test(at("Grave Toll", 1, 1).win), at("Grave Toll", 1, 1).win.slice(0, 900));
console.log("--- Frays of Sleep");
const f = (t, s) => fx("Frays of Sleep", t, s, "Frays of Sleep (No");
check("no Evade for 2 rounds, 1 round and EoT, by Tier; none without the stretch", f(1, 1).endsWith(RD(2)) && f(2, 1).endsWith(RD(1)) && f(3, 1).endsWith(EOT) && ![1, 2, 3].some(t => f(t, 0)), [1, 2, 3].map(t => [f(t, 0), f(t, 1)]));
const evade = du.itemTypes.action.find(i => i.getFlag(F, "basic") === "safeMovement") ?? K.item("Evade", "actions"), advance = K.item("Advance", "actions"), blocked = i => !!CR.useBlockedWhy(du, { item: i });   // the last cast left it on the target
await cast("Frays of Sleep", 2, 1); check("with it on, Evade can't be used; an Advance can", blocked(evade) && !blocked(advance), [blocked(evade), blocked(advance)]);
await cast("Frays of Sleep", 2, 0); check("without it, Evade can", !blocked(evade), T.names(du));
console.log("--- False Omen");
const o = (t, s) => fx("False Omen", t, s, "False Omen");
check("the Bane on a Tier 1 and 2 with the stretch only", [1, 2, 3].map(t => [0, 1].map(s => (o(t, s) ? 1 : 0)).join("")).join() === "01,01,00", [1, 2, 3].map(t => [o(t, 0), o(t, 1)]));
await cast("False Omen", 2, 1); const mods = k => E.modifierList(du, new Set(["mind", k]), [], null).filter(m => m.match && /False Omen/.test(m.name)).map(m => `${m.banes} ${m.bb}`).join();
check("1 Bane (Pressure) on a Save, none on a Check", mods("__save") === "1 pressure" && !mods("__check"), [mods("__save"), mods("__check")]);
{ const before = T.names(du).includes("False Omen (Bane) 1"); while (game.combat.combatant?.actor !== ka) await T.end(); await ka.unsetFlag(F, "usage"); for (const c of game.combat.combatants) await c.setFlag(F, "ap", 6); const seen = new Set(K.messages); T.aim(ka, du); await T.use(ka, "Grave Toll", w => T.roll(w)); await T.save([...K.messages].find(m => !seen.has(m) && m.getFlag(F, "saveCard")), 7, 9, "Orc Warrior"); await pause(100);
  check("it is gone once they roll that Save", before && !T.names(du).includes("False Omen (Bane) 1"), T.names(du)); }

console.log("--- The text of a Tier (givesOn)");
check("a chip for other Tiers is left off; one that names none is on each", MG.givesOn("@Condition[winded|value:2|rounds:1|on:1]{a} @Condition[winded|value:2|eot|on:2,3]{b}", 3) === "@Condition[winded|value:2|eot]{b}" && MG.givesOn("@Move[pushed|distance:1]", 2) === "@Move[pushed|distance:1]" && MG.withStretches({ x3: "" }, [{ tiers: [3], gives: "@Condition[prone|on:1]{Prone}" }]).x3 === "", MG.givesOn("@Condition[winded|value:2|rounds:1|on:1]{a} @Condition[winded|value:2|eot|on:2,3]{b}", 3));
check("nothing broke on the way", !T.errors.length, T.errors);
done();
