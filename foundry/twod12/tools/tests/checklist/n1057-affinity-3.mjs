// foundry/tested-by-code.md, n1057-affinity-3 (v0.1.63): the Out-of-Combat Spells' Affinity 3 lines that change how long they last.
import { bench, check, done, pause, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, FR = await K.mod("fxrules"), RQ = await K.mod("rulequery"), SL = await K.mod("sleep");
const kae = K.actor("Kaela (level 2)"), spell = n => foundry.utils.deepClone(K.raw.actions.find(a => a.name === n && a.system.castingTime));
for (const t of [...K.scene.tokens]) { if (t.actor) t.actor.token = null; K.scene.tokens.delete(t.id); } game.combats.length = 0; K.place(kae, 5, 5);
await kae.createEmbeddedDocuments("Item", ["Lodestone Anchor", "Makeshift Gear", "Resin & Slick", "Briar-Weave", "Mind-Slate", "Tide's Breath"].map(spell));
const eff = n => [...kae.effects].filter(e => e.name === n), until = n => eff(n)[0]?.getFlag(F, "duration")?.until ?? "", names = () => T.names(kae);
const cast = async (n, mode = "As written") => { await kae.update({ "system.surge": 9 }); return T.use(kae, n, w => T.roll(w), { mode }); };
const rank = async o => kae.update({ system: { magic: { paths: { earth: o, nature: o }, schools: { conjuration: o, alteration: o, thaumaturgy: o } } } });

console.log("--- 1. Until a Sleep from Affinity 3 on");
for (const [n, m] of [["Lodestone Anchor", "Stronger pin"], ["Makeshift Gear", "A larger structure"], ["Resin & Slick", "A longer strip"]]) for (const mode of ["As written", m]) {
  await rank(2); await cast(n, mode); const low = until(n), one = eff(n).length;
  await rank(3); await cast(n, mode); check(`${n}, ${mode}: an hour at Affinity 2, until a Sleep at 3`, low === "rounds" && until(n) === "sleep" && one === 1 && eff(n).length === 1, [low, until(n), names()]);
}
await cast("Lodestone Anchor", "Pin in midair"); check("a pin in midair lasts 10 minutes at Earth 3 too", eff("Lodestone Anchor")[0]?.getFlag(F, "remaining") === 60, eff("Lodestone Anchor")[0]?.flags?.[F]);

console.log("--- 2. Kept for good, outside the one lasting spell");
await rank(2); await cast("Tide's Breath"); await cast("Briar-Weave"); check("Briar-Weave at Nature 2 is the lasting spell", eff("Briar-Weave").length === 1 && !eff("Tide's Breath").length, names());
await rank(3); await cast("Tide's Breath"); await cast("Briar-Weave"); check("at Nature 3 it leaves Tide's Breath, and puts nothing on its caster", eff("Tide's Breath").length === 1 && !eff("Briar-Weave").length, names());
await cast("Mind-Slate", "Keep it"); check("a kept snapshot leaves Tide's Breath", eff("Mind-Slate (kept)").length === 1 && eff("Tide's Breath").length === 1 && !eff("Mind-Slate").length, names());
await cast("Mind-Slate"); check("a snapshot not kept is the lasting spell; the kept one stays", eff("Mind-Slate").length === 1 && eff("Mind-Slate (kept)").length === 1 && !eff("Tide's Breath").length, names());
await cast("Mind-Slate", "Share and keep it"); check("keeping another replaces the kept one", eff("Mind-Slate (kept)").length === 1, names());
await SL.sleepEffects(kae); check("a Sleep ends the lasting one, never the kept one", eff("Mind-Slate (kept)").length === 1 && !eff("Mind-Slate").length && !RQ.endsWithEncounter(eff("Mind-Slate (kept)")[0]), names());
await rank(2); await cast("Mind-Slate", "Keep it"); check("below Thaumaturgy 3, Keep it is a usual snapshot", eff("Mind-Slate").length === 1, names());

check("its two choices say their Requirement", K.raw.actions.find(a => a.name === "Mind-Slate").system.versions.filter(v => /eep it/.test(v.mode)).every(v => v.requirements === "Thaumaturgy 3"));
console.log("--- 3. The check, the words, a held Effect");
const A = (fx, v = {}) => FR.itemIssues({ traits: [], versions: [{ ap: 1, noTiers: true, fx: { all: [{ uuid: "x", ...fx }] }, ...v }] }, { host: "action" }), A3 = { atLeast: ["self:affinity:earth", 3] };
check("right: no issue", !A({ when: [A3], duration: { until: "sleep" } }).length, A({ when: [A3], duration: { until: "sleep" } }));
check("a Path that isn't one, a target, a length that isn't one: said", [{ when: [{ atLeast: ["self:affinity:mud", 3] }] }, { when: ["target:bloodied"] }, { when: ["weapon:property:light"] }, { duration: { until: "slep" } }].every(x => A(x).length), [{ when: [{ atLeast: ["self:affinity:mud", 3] }] }, { when: ["target:bloodied"] }, { duration: { until: "slep" } }].map(x => A(x)));
check("its words", FR.fxEntryW({ when: [A3], duration: { until: "sleep" } }) === "while they have Earth Affinity 3 or higher; lasts: Sleep", FR.fxEntryW({ when: [A3], duration: { until: "sleep" } }));
const facts = RQ.useFactsOf(kae, null); check("a Feature's rule reads it too", (await K.mod("facts")).testTerm({ atMost: ["self:affinity:earth", 2] }, facts) === "holds");
await rank(3); (game.settings.settings ??= new Map()).set(`${F}.autoConditions`, { default: true }); K.setting("autoConditions", false); const nMsg = game.messages.size ?? 0;
await cast("Makeshift Gear"); const jobs = [...game.messages].flatMap(m => [...(m.flags?.[F]?.jobs ?? []), ...(m.flags?.[F]?.follow ?? []).flatMap(l => l.jobs ?? [])]).filter(j => j.name === "Makeshift Gear"); K.setting("autoConditions", true);
check("with Conditions and Effects by hand, the button waits with that length", jobs.length === 1 && jobs[0].over?.duration?.until === "sleep", [nMsg, jobs]);
const Z = await K.mod("zone"), zi = K.raw.effects.find(e => e.system?.where === "onMap" && e.system.ends?.duration?.until), V = d => [{ fx: { all: [{ uuid: "Compendium.twod12.effects.Item." + zi._id, ...d }] } }];
const z0 = await Z.zoneOf(V({})), z1 = await Z.zoneOf(V({ duration: { until: "rounds", rounds: 7 } }));
check("an Effect on the map takes the length too", z1?.zone.ends?.duration?.rounds === 7 && JSON.stringify(z0?.zone.ends) !== JSON.stringify(z1.zone.ends), [z0?.zone?.ends, z1?.zone?.ends]);
check("nothing broke on the way", !T.errors.length, T.errors.slice(0, 3));
done();
