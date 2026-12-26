// foundry/tested-by-code.md, n1004-deafened (v0.1.4): "Deafened, [Auditory] and [Visual]".
import { mapKit, aim, use, check, needsEyes, done } from "./_a-map.mjs";
const K = await mapKit();
const RD = await K.mod("rolldlg"), RQ = await K.mod("rulequery"), FR = await K.mod("fxrules"), CF = await K.mod("config"), SN = await K.mod("senses"), SP = await K.mod("statuspal");
const ka = K.actor("Kaela (level 1)"), ti = K.actor("Tirza (level 1)"), orc = K.actor("Orc Warrior");
K.place(ka, 3, 5); K.place(ti, 3, 7); K.place(orc, 6, 6);
const own = (a, n) => K.own(a, n, "action"), bolt = own(ka, "Fire Bolt"), basic = own(ka, "Basic Attack"), word = own(ka, "Demoralize"), stare = own(ti, "Hexing Stare");
const lines = r => r.lines.filter(l => /Deafened/.test(JSON.stringify(l)));
const counts = r => RD.creatureCalc(r.inp, r.st, r.inp.creatures?.[0]?.uuid);
const go = async (a, item) => { aim(a, orc); return use(K, a, item, { tier: 1 }); };

globalThis.__twod12Pick = o => { o.pick("one", "visual"); return o.result(); };   // v0.1.7: Demoralize asks how; a look

// ---- the Bane
const net = r => { const t = counts(r); return (t.banes ?? 0) - (t.boons ?? 0); };
const was = { bolt: await go(ka, bolt), basic: await go(ka, basic), word: await go(ka, word) };
await K.give(ka, "Deafened"); await K.give(ti, "Deafened");
const now = { bolt: await go(ka, bolt), basic: await go(ka, basic), word: await go(ka, word) };
check("a spell: 1 Bane more, on its own line", net(now.bolt) - net(was.bolt) === 1 && lines(now.bolt).length === 1, { was: counts(was.bolt), now: counts(now.bolt), l: lines(now.bolt) });
check("the Basic Attack and Demoralize: no Bane", net(now.basic) === net(was.basic) && net(now.word) === net(was.word), [counts(was.basic), counts(now.basic)]);
await bolt.update({ "system.traits": [...bolt.system.traits, "subtlei"] });
const quiet = await go(ka, bolt);
check("the same spell with Subtle (I): no Bane", net(quiet) === net(was.bolt), counts(quiet));
aim(ti, orc); let theirs = null;
await use(K, ti, stare, { tier: 3, state: (st, inp) => { theirs = RD.theirSave(inp, st, inp.creatures[0].uuid); } });
check("a [Save] spell of a Deafened caster: 1 Boon on the target's Save", theirs?.boons === 1 && theirs?.banes === 0, theirs);
const rule = RQ.effectRules([...ka.effects].find(e => /Deafened/.test(e.name)))[0], noFx = { id: "e", name: "Deafened", origin: "", flags: { twod12: {} }, getFlag() { return undefined; } };
const holds = t => RQ.testRule(FR.normRule(rule), RQ.rollFacts(ka, CF.effectiveActionTraits(t)), noFx, ["roll"]).answer === "holds";
check("her own Saves and Checks: no Bane", holds(["spell"]) && !holds(["mind", "__save"]) && !holds(["mind", "__check"]));

// ---- the condition's place and pictures
check("Apply a condition lists it with the Senses", SP.STATUS_GROUPS.find(g => g.key === "senses").ids.includes("deafened") && CONFIG.statusEffects.some(s => s.id === "deafened" && /token\/deafened\.svg$/.test(s.img)));

// ---- the cards' traits
const AUD = [["Needling Word", "actions"], ["Heckle", "actions"], ["Rouse", "actions"]];
for (const [n, p] of AUD) check(`${n} is [Auditory], and its Target no longer says "can hear you"`, [...K.item(n, p).system.traits].includes("auditory") && !/hear you/.test(K.item(n, p).system.targets), K.item(n, p).system.targets);
for (const [who, n] of [["Goblin Sneak", "Jeer"], ["Wolf", "Howl"], ["Ogre Chieftain", "Roar"], ["Ash Priest", "Word of Ash"]]) check(`${who}'s ${n} is [Auditory]`, [...K.own(K.actor(who), n, "action").system.traits].includes("auditory"));
const tr = n => [...K.item(n, "actions").system.traits];
check("Feint is [Visual]; Hexing Stare isn't", tr("Feint").includes("visual") && !tr("Hexing Stare").includes("visual"));
check("Demoralize and Point Out carry neither: their card says how each is gained", ["Demoralize", "Point Out"].every(n => !tr(n).includes("visual") && !tr(n).includes("auditory") && /Visual/.test(K.item(n, "actions").system.special) && /Auditory/.test(K.item(n, "actions").system.special)), K.item("Point Out", "actions").system.special);

// ---- what a sheet's Deaf does today (hears), so Heckle isn't offered against it
await K.combat(ti, orc);
const T = a => a.token.object;
check("an orc 3 squares away hears Tirza; with Hearing 0 (Deaf) on its sheet it doesn't", SN.hears(T(orc), T(ti)) === true && (await orc.update({ "system.senses.hearing": 0 }), SN.hears(T(orc), T(ti)) === false));
needsEyes("the ear on the token and in the condition window, in Classic and in Modern");
done();
