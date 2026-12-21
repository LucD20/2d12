// foundry/to-test.md, ash-acolyte (v0.0.881, Rev 1): "Ash Acolyte and Wolf" (a playtest item).
// Do: When an Ash Acolyte or a Wolf acts, when an Acolyte loses a tick, and when one is Pushed into the ravine of The Sunken Road.
// Expect: The Acolyte has 3 ticks and acts in squads of 2; a lost tick floats "−1 Tick"; its Ember Toss deals Resolve damage. The Wolf's Bite has the
// Evade 1 button and Prone on a Tier 3; Pounce's "Advances" button moves it on any path. The ravine is the GM's: a Minor enemy pushed in dies.
import { ash, check, needsEyes, done } from "./_ash.mjs";
const K = await ash();
const RR = await K.mod("roundrules"), FT = await K.mod("floattext"), AC = await K.mod("actioncard");
const a = K.actor("Ash Acolyte");
check("the Acolyte is a Minion with 3 ticks (its Health is its ticks)", a.system.isMinion && a.system.ticksMax === 3 && a.system.bdt === 3, { minion: a.system.isMinion, ticksMax: a.system.ticksMax, bdt: a.system.bdt });
const list = [1, 2, 3, 4].map(i => ({ id: `a${i}`, kind: "acolyte" }));
const sq = RR.minionSquads ? RR.minionSquads(list) : null;
check("four Acolytes go in squads of 2 (roundrules.mjs: one squad for every 2 Minions)", (g => g.length === 2 && g.every(x => x.length === 2))(Array.isArray(sq) ? sq : Object.values(sq ?? {})), sq ?? Object.keys(RR).filter(k => /squad/i.test(k)));
const fl = FT.tickTexts([{ text: "\u22121" }, { text: "\u22122" }]).map(t => t.text);
check('a lost tick floats "−1 Tick" (two: "−2 Ticks")', fl[0] === "\u22121 Tick" && fl[1] === "\u22122 Ticks", fl);
const et = K.own(a, "Ember Toss", "action").system.versions[0];
check("Ember Toss deals Resolve damage", [...et.t2, ...et.t3].every(p => p.pool === "M"), { t2: et.t2, t3: et.t3 });
const w = K.actor("Wolf"), bite = K.own(w, "Bite", "action").system.versions[0];
check("the Wolf's Bite: an Evade 1 button after it, Prone on Tier 3", /@Move\[evade\|distance:1\]/.test(bite.after ?? "") && /@Condition\[prone\]/.test(bite.x3), { after: bite.after, x3: bite.x3 });
const pounce = K.own(w, "Pounce", "action"), pc = K.text(await AC.buildSoloCard(pounce, { actor: w }));
check("Pounce is a [Move] Strike whose card offers the Advance", pounce.system.traits.has("move") && /Advance/.test(pc), pc.slice(0, 400));
const scene = K.raw.scenes.find(s => /Sunken Road/i.test(s.name));
const ravine = (scene?.regions ?? []).find(r => /ravine/i.test(r.name));
check("The Sunken Road has the ravine as a region the GM handles (no behavior kills by itself)", !!ravine && !(ravine.behaviors ?? []).some(b => /kill|dead|defeat/i.test(JSON.stringify(b))), ravine && { name: ravine.name, behaviors: ravine.behaviors });
needsEyes("The \"−1 Tick\" float on the token, the Advance moving the Wolf on any path, and pushing a Minor enemy into the ravine (the GM's call).");
done();
