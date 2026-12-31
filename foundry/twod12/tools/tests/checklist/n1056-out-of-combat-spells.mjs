// foundry/tested-by-code.md, n1056-out-of-combat-spells (v0.1.59): the 14 Out-of-Combat Spells are cast from the sheet outside an encounter.
import { bench, check, done, pause, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, SL = await K.mod("sleep"), FX = await K.mod("effects"), RQ = await K.mod("rulequery"), FR = await K.mod("fxrules"), AR = await K.mod("actionrows"), IN = await K.mod("inline"), CM = await K.mod("cardmodel");
const spells = K.raw.actions.filter(a => a.system?.castingTime), kae = K.actor("Kaela (level 2)"), tir = K.actor("Tirza (level 2)"), rag = K.actor("Ragde (level 2)"), orc = K.actor("Orc Warrior");
const mine = a => T.names(a), cast = async (a, name, mode, extra = {}) => { const n = K.notes.length, r = await T.use(a, name, w => T.roll(w), { mode, ...extra }); return { ...r, said: K.notes.slice(n).filter(x => x.kind !== "info").map(x => x.text) }; };

console.log("--- 1. The cards");
check("fourteen, each a [Spell] with a casting time, two Modes or more and a Feature that gives it", spells.length === 14 && spells.every(s => s.system.traits.includes("spell") && s.system.versions.length >= 2 && K.raw.features.some(f => f.name === s.name && f.system.actions?.length === 1)), spells.map(s => s.name));
check("the first Mode costs no Surge, the others 1 (Mind-Slate's Keep it: none)", spells.every(s => s.system.versions.every((v, i) => v.surge === (i && v.mode !== "Keep it" ? 1 : 0))));
const inst = spells.filter(s => !s.system.versions[0].fx.all.length).map(s => s.name); check("only Searing-Etch leaves nothing", inst.join() === "Searing-Etch", inst);
check("their cost reads as their casting time", AR.costText(K.item("Camp Alarm")) === "1 h" && AR.costText(K.item("Ember Hearth")) === "10 min" && AR.costGroup(K.item("Ember Hearth")) === "Outside an encounter", AR.costText(K.item("Camp Alarm")));
check("lengths in words", [1, 2, 59, 60, 354, 360, 366, 8640].map(FR.roundsSaid).join() === "1 round,2 rounds,59 rounds,10 minutes,59 minutes,1 hour,1 hour 1 minute,24 hours", [1, 2, 59, 60, 354, 360, 366, 8640].map(FR.roundsSaid));
check("a chip can last until a Sleep", IN.chipDuration(IN.chipLength("sleep"))?.until === "sleep");
for (const a of [kae, tir, rag]) { const { tab } = await T.sheet(a, "spells"), n = a.items.find(i => i.system.castingTime)?.name, t = K.text(tab.innerHTML).replace(/\s+/g, " ");
  check(`${a.name}: ${n} is on the Spells tab, in its own section, for 10 min`, !!n && new RegExp(`Outside an Encounter.*(10 min.*${n}|${n}.*10 min)`).test(t), t.slice(-400)); }

console.log("--- 2. Cast outside an encounter");
const alone = () => { for (const t of [...K.scene.tokens]) { if (t.actor) t.actor.token = null; K.scene.tokens.delete(t.id); } game.combats.length = 0; K.place(kae, 5, 5); };
alone();
await kae.update({ "system.surge": 2 });
let r = await cast(kae, "Ember Hearth", "As written"); const eff = n => [...kae.effects].find(e => e.name === n);
check("as written: no Surge, the spell is on Kaela, nothing warned", kae.system.surge === 2 && !!eff("Ember Hearth") && !r.said.length, [kae.system.surge, mine(kae), r.said]);
check("its card says 10 minutes and its text", r.msgs.some(m => /10 minutes/.test(m.content) && /smokeless/.test(m.content)), r.msgs.map(m => K.text(m.content)));
r = await cast(kae, "Ember Hearth", "Forge heat"); check("Forge heat: 1 Surge, still one Ember Hearth", kae.system.surge === 1 && mine(kae).filter(n => n === "Ember Hearth").length === 1, [kae.system.surge, mine(kae)]);
const learn = async (a, n) => a.createEmbeddedDocuments("Item", [foundry.utils.deepClone(spells.find(s => s.name === n))]);
await learn(kae, "Tide's Breath"); await learn(kae, "Searing-Etch"); r = await cast(kae, "Tide's Breath", "As written");
check("a second lasting one ends the first", !!eff("Tide's Breath") && !eff("Ember Hearth"), mine(kae));
await cast(kae, "Searing-Etch", "As written"); check("an Instant one ends nothing", !!eff("Tide's Breath"), mine(kae));
check("it doesn't end with an encounter", !RQ.endsWithEncounter(eff("Tide's Breath")));

{ K.notes.length = 0; await kae.update({ "system.surge": 2 }); const m = await T.mode(kae, "Ember Hearth", "Forge heat"); check("from the sheet: the card opens, and Forge heat's button casts it", m.length > 0 && kae.system.surge === 1 && !!eff("Ember Hearth"), [m.length, kae.system.surge, mine(kae)]); }
await cast(kae, "Tide's Breath", "As written");

console.log("--- 3. When they end");
const t0 = game.time.worldTime ?? 0; game.time.worldTime = t0 + 1800; await FX.clockRounds(t0 + 1800, 1800);
check("after 30 minutes it has 30 minutes left", eff("Tide's Breath")?.getFlag(F, "remaining") === 180, eff("Tide's Breath")?.flags?.[F]?.remaining);
game.time.worldTime = t0 + 3600; await FX.clockRounds(t0 + 3600, 1800); check("after its hour it is over", !eff("Tide's Breath"), mine(kae));
await kae.update({ "system.surge": 1 }); await cast(kae, "Tide's Breath", "Until a Sleep"); check("Until a Sleep: the same Effect, with that length", eff("Tide's Breath")?.getFlag(F, "duration")?.until === "sleep", eff("Tide's Breath")?.flags?.[F]?.duration); game.time.worldTime = t0 + 90000; await FX.clockRounds(t0 + 90000, 86400);
check("until a Sleep: a day on the clock leaves it", !!eff("Tide's Breath") && kae.system.surge === 0, [mine(kae), kae.system.surge]);
await SL.sleepEffects(tir); check("another creature's Sleep leaves it", !!eff("Tide's Breath"));
await SL.sleepEffects(kae); check("Kaela's Sleep ends it", !eff("Tide's Breath"), mine(kae));

console.log("--- 4. At the wrong time: a warning, and it goes on");
r = await cast(kae, "Fire Bolt"); const all = r => [...r.said, ...r.wins.map(w => w.text)].join(" | ");
check("Fire Bolt outside an encounter warns", /can't be cast outside an encounter/.test(all(r)), [Object.keys(r), all(r)]);
await T.fight([kae, 5, 5], [orc, 6, 5]); T.aim(kae, orc); await kae.update({ "system.surge": 3 });
r = await cast(kae, "Ember Hearth", "As written"); check("Ember Hearth in one warns, and is cast", /can't be used during an encounter/.test(all(r)) && !!eff("Ember Hearth"), [Object.keys(r), all(r), mine(kae)]);
check("nothing broke on the way", !T.errors.length, T.errors.slice(0, 3));
done();
