// Run with: node tools/tests/run.mjs (or node tools/tests/t629.mjs; build the packs first)
// v0.0.939 (Lucas, 2026-12-23, "Build the extensions"): a roll against another Defense, starting Mastery with any weapon and a count, X:negative-effect,
// a card line that reads the weapon, [Sustained] (ends.originSustains), the Overcast rank and a second use of one named Action.
import { rag, check, done, src } from "./checklist/_rag.mjs";
const K = await rag();
const [FR, RQ, H, DF, MA, MG, US, SU, FX, C, RD, CD, CL, FS, A] = await Promise.all(["fxrules", "rulequery", "hooks", "defense", "mastery", "magic", "usage", "sustain", "effects", "combat", "rolldlg", "conditions", "classlevels", "fxsheet", "areafx"].map(m => K.mod(m)));
const feat = async (a, ...names) => a.createEmbeddedDocuments("Item", names.map(n => K.item(n, "features").toObject()));
const O = a => FX.originInfo(a.uuid);

console.log("--- 1. rollChoice with a Defense");
const n = r => FR.normRule({ id: "r", ...r }), CH = n({ ruleType: "changesAction", what: "rollChoice", defense: "instinct", modifier: "signature", always: true });
check("a Defense leaves the Modifier out; an unknown one is the Signature choice", CH.defense === "instinct" && !("modifier" in CH) && !("always" in CH) && n({ ruleType: "changesAction", what: "rollChoice", defense: "luck" }).modifier === "signature", CH);
const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak"), ba = K.own(th, "Basic Attack", "action");
for (const [x, i] of [[th, 0], [orc, 1], [gob, 2]]) K.place(x, i, 0);
if (!th.items.find(i => i.name === "Weaponmaster's Basic Attack")) await feat(th, "Weaponmaster's Basic Attack");
orc.system.bloodied = false; gob.system.bloodied = false;
check("no creature, or one that isn't Bloodied: no choice", !H.rollAgainstFor(th, ba, []).length && !H.rollAgainstFor(th, ba, [orc]).length);
orc.system.bloodied = true;
check("a Bloodied one: the Instinct DC; with one that isn't: no", H.rollAgainstFor(th, ba, [orc]).join() === "instinct" && !H.rollAgainstFor(th, ba, [orc, gob]).length);
const own = H.rollSourceFor(th, ba, "", [orc]), alt = H.rollSourceFor(th, ba, "defense:instinct", [orc]);
check("chosen: the same Modifier, against the Instinct DC", alt.against === "instinct" && alt.kind === own.kind && alt.mod === own.mod && !own.against && DF.defenseOf(ba, alt).key === "instinct" && DF.defenseOf(ba, own).type === "armor", [own, alt]);
check("its DC is 11 + the Orc's Instinct", DF.computeDC(ba, orc, "", alt).dc >= 11 + orc.system.attributes.instinct && DF.computeDC(ba, orc, "", alt).vs === "instinct", DF.computeDC(ba, orc, "", alt));
check("the choice is dropped once the target isn't Bloodied", !H.rollSourceFor(th, ba, "defense:instinct", [gob]).against);
check("it is no Signature choice", !H.rollChoicesFor(th, ba).length);
const RW = src("module/rollwindow.mjs"), RL = src("module/rolldlg.mjs");
check("the dialog's Roll buttons and the window's click", RL.includes('data-against="${esc(x.key)}"') && RW.includes("_roll(b.dataset.weapon, b.dataset.attr, b.dataset.against)") && RW.includes('attrKey: against === "own" ? "" : against'));

const inp0 = { name: "Basic Attack", versions: [{ ap: 1, cost: "1 AP", tiers: {} }], creatures: [], chips: [], against: { current: "", list: [{ key: "defense:instinct", label: "Instinct DC" }] } };
let bar = ""; try { bar = RD.dialogHtml(inp0, RD.initialState?.(inp0) ?? { ap: 1, toggled: {} }); } catch (e) { bar = String(e); }
const btns = [...bar.matchAll(/data-against="([^"]+)"[^>]*>([^<]+)</g)].map(x => `${x[1]}: ${x[2]}`);
check("the bar: Roll, and Roll vs. Instinct DC", btns.join(" | ") === "own: Roll | defense:instinct: Roll \u00b7 vs. Instinct DC", btns.length ? btns : bar.slice(0, 200));

console.log("--- 2. startingMastery");
const m = n({ ruleType: "changesAction", what: "startingMastery", masteryProperty: "any", masteryAlso: "melee", masteryCount: 2, masteryValue: 5 });
check("any: no second property; the count stays; 1 is left out", !("masteryAlso" in m) && m.masteryCount === 2 && !("masteryCount" in n({ ruleType: "changesAction", what: "startingMastery", masteryProperty: "light", masteryCount: 1 })), m);
const aveline = K.actor("Aveline (level 1)"), ask = [];
await feat(aveline, "Jack of Trades", "Dirty Fighting");
const jt = aveline.items.find(i => i.name === "Jack of Trades"), df = aveline.items.find(i => i.name === "Dirty Fighting"), sm = id => MA.startMasteryOf(aveline).find(x => x.itemId === id);
check("what the sheet asks", sm(jt.id).what === "2 weapons or shields" && sm(df.id).what === "Light Melee weapon or shield", [sm(jt.id), sm(df.id)]);
const P = await K.mod("pickwindow");
check("the picker is asked once for each weapon, never one twice, and Unarmed is left out", /while \(list\.length < sm\.count\)/.test(src("module/mastery.mjs")) && src("module/mastery.mjs").includes("!list.includes(n)") && src("module/mastery.mjs").includes("^(fists?|unarmed)$") && typeof P.pickOne === "function");
aveline.flags.twod12.startMastery = { [jt.id]: ["Dirk"] };
check("one of two chosen: still asked", !sm(jt.id).chosen && sm(jt.id).list.join() === "Dirk");
aveline.flags.twod12.startMastery = { [jt.id]: ["Dirk", "Buckler"] };
check("both: said", sm(jt.id).chosen === "Dirk and Buckler");

console.log("--- 3. negative-effect");
const neg = a => RQ.creatureView(a).negativeEffect("any"), put = (a, name, pack, over = {}) => FX.createEffect(a, K.item(name, pack), O(th), over);
check("nothing on it: no", !neg(gob));
await put(gob, "Empowered", "conditions"); await put(gob, "Quickened", "conditions", { value: 1 });
check("Empowered and Quickened: no", !neg(gob), [...gob.effects].map(e => e.name));
await put(gob, "Crooked Step", "effects");
check("Crooked Step's curse (marked): yes", neg(gob), [...gob.effects].map(e => [e.name, e.flags.twod12.source?.negative]));
// v0.1.40: whose it is, in an area's row about its origin: the row is on through the same reader the Zones and Auras use (insideFor)
{ const own = K.actor("Tirza (level 1)"), row = w => [{ row: "difficultTerrain", when: [`origin:negative-effect:${w}`] }], on = w => FR.insideFor(row(w), null, own.uuid).length;
  await FX.createEffect(own, K.item("Crooked Step", "effects"), { ...FX.originInfo(own.uuid), cause: { actionName: "Crooked Step", tier: 1, ap: 2, traits: ["spell", "witch"] } }, {});
  check("an area's row about its origin: any and [Witch] hold, [Paladin] doesn't", on("any") === 1 && on("witch") === 1 && on("paladin") === 0, [on("any"), on("witch"), on("paladin")]); }
const kc = K.actor("Kaela (level 1)"); K.place(kc, 6, 0);
await put(kc, "Vulnerable", "conditions", { value: 2 });
check("Vulnerable 2: yes", neg(kc));
const FS2 = await import("node:fs"), dir = new URL("../../packs/_source/effects/", import.meta.url);
const walk = d => FS2.readdirSync(d, { withFileTypes: true }).flatMap(x => (x.isDirectory() ? walk(new URL(`${encodeURIComponent(x.name)}/`, d)) : x.name.endsWith(".json") ? [JSON.parse(FS2.readFileSync(new URL(encodeURIComponent(x.name), d), "utf8"))] : []));
const bad = walk(dir).filter(d => d.type === "effect" && !d.system.isCondition && !d.system.negative && RQ.itemRules(d.system, "effect").some(r => (FR.TYPES[r.ruleType]?.polarity?.(r)?.debuff ?? 0) > 0)).map(d => d.name);
check("every shipped Effect whose rules hurt its bearer is marked", !bad.length, bad);

console.log("--- 4. a card line and the weapon");
const syl = K.actor("Sylwen (level 1)"), sb = K.own(syl, "Basic Attack", "action"), w = (...t) => ({ id: "w", type: "weapon", system: { traits: new Set(t) } });
const sd = x => H.actionLineRules(syl, sb, x).some(h => h.rule.spendForDice);
check("Steady Draw: a bow yes, a Dirk (thrown) no, no weapon no, the card with no weapon known yes", sd(w("projectile", "strung", "ranged")) && !sd(w("light", "melee", "thrown")) && !sd(null) && sd(undefined));

console.log("--- 5. [Sustained]");
const ends = FR.normEnds({ duration: { until: "rounds", rounds: 1 }, originSustains: {} });
check("the end keeps 1 AP, and its words", ends.originSustains.ap === 1 && FR.plainText(FR.endsSentence(ends, { originName: "Nari" })) === "Lasts 1 round. On each of their turns, Nari can pay 1 AP to make it last 1 more round.", FR.endsSentence(ends, { originName: "Nari" }));
const ka = K.actor("Aveline (level 1)"), tgt = K.actor("Orc Warrior"); K.place(ka, 8, 0); K.place(tgt, 9, 0);
const fight = K.combat(ka, tgt), cb = [...fight.combatants].find(c => c.actor === ka);
fight.turn = [...fight.turns ?? fight.combatants].indexOf(cb);
const hold = (name, traits, extra = {}) => ({ id: name, uuid: `U.${name}`, name, origin: ka.uuid, parent: null, flags: { twod12: { duration: { until: "rounds", rounds: 1 }, remaining: 1, appliedRound: 1, appliedTurn: 0, cause: { originUuid: ka.uuid, actionName: "Tether", traits }, ...extra } }, getFlag(s, k) { return this.flags[s]?.[k]; } });
const a1 = hold("Tethered", ["spell", "sustained"]), b1 = hold("Other", ["spell"]), c1 = hold("By its Ends", ["spell"], { ends: { originSustains: { ap: 1 }, duration: { until: "rounds", rounds: 1 } }, cause: { originUuid: ka.uuid, actionName: "Leash", traits: ["spell"] } });
const turn = r => ({ round: r, turn: 0, key: SU.sustainKey(r, cb.id) }), G = (docs, r) => SU.heldGroups(docs, ka.uuid, turn(r));
check("held: by the Action's [Sustained] trait or by the Effect's Ends; another spell's isn't", G([a1, b1, c1], 2).map(g => g.name).join() === "Tether,Leash", G([a1, b1, c1], 2).map(g => g.name));
check("another caster's isn't", !SU.heldGroups([a1], tgt.uuid, turn(2)).length);
check("the turn it was cast in: not yet; the next: yes; once paid: not twice", G([a1], 1)[0].cast && !G([a1], 2)[0].cast && !G([a1], 2)[0].paid && G([hold("x", ["sustained"], { sustained: turn(2).key })], 2)[0].paid);
// a real one, through the turn's end
const mk = async () => { for (const e of [...tgt.effects]) await e.delete(); await FX.createEffect(tgt, K.item("Hindered", "conditions"), { ...O(ka), round: 1, turn: fight.turn, combatantId: cb.id, slot: cb.initiative, cause: { actionName: "Tether", traits: ["spell", "sustained"] } }, { duration: { until: "rounds", rounds: 1 } }); return [...tgt.effects][0]; };
const e1 = await mk();
Object.assign(e1.flags.twod12, { appliedRound: 1, appliedTurn: fight.turn, originCombatantId: cb.id, anchorCombatantId: cb.id, anchorSlot: null, originSlot: null });
const prior = { round: 2, turn: fight.turn, combatantId: cb.id }, due = SU.dueAtTurnEnd(fight, cb, prior), steps = FX.pendingSteps(fight, cb, prior);
check("at the end of the caster's next turn it is asked, and its count waits", due.length === 1 && due[0].name === "Tether" && steps.some(x => x.doc === e1 && x.step === "end"), [due.map(g => g.name), steps.map(x => [x.name, x.step])]);
cb.flags.twod12 = { ...(cb.flags.twod12 ?? {}), ap: 0 };
let applied = 0;
await SU.askSustain(cb, due, steps, prior, async () => { applied++; });
check("with no AP nothing is asked: the count goes on as it would", applied === 1);
e1.flags.twod12.remaining = 2; e1.flags.twod12.sustained = SU.sustainKey(2, cb.id);
check("paid during the turn: the count takes the round paid for, and nothing is asked", !SU.dueAtTurnEnd(fight, cb, prior).length && FX.pendingSteps(fight, cb, prior).some(x => x.doc === e1 && x.step === "tick" && x.rem === 1));
check("the cast's own turn asks nothing", !SU.dueAtTurnEnd(fight, cb, { ...prior, round: 1 }).length);
const ef = src("module/effects.mjs");
check("the durations hook: the held ones wait for the regain", ef.includes("steps = all.filter(x => !waits.has(x.doc))") && /if \(due\.length\) try \{ await \(await import\("\.\/combat\.mjs"\)\)\.turnEndSettled\(combat\); await \(await import\("\.\/sustain\.mjs"\)\)\.askSustain/.test(ef));
await CD.endHeldBy(ka, "bloodied");
check("its caster becomes Bloodied: it ends", ![...tgt.effects].some(e => e.name.startsWith("Hindered")));

console.log("--- 6. Single Gate");
const rg = K.actor("Ragde (level 1)");
await feat(rg, "Single Gate (Fire)");
const spell = { name: "S", system: { traits: new Set(["spell", "fire"]), ranks: "Fire 1" }, getFlag() {} }, R = (f, e) => ({ paths: { fire: f, earth: e }, schools: {} });
const ov = (f, e) => { rg.system.magic = { ...rg.system.magic, paths: { fire: f, earth: e } }; return RQ.overcastRanks(rg, spell, R(f, e)).paths; };   // v0.1.63: "once it is 2 or higher" is a self:affinity term, read on the creature
check("rank 1: nothing; rank 2: counts as 3; Earth isn't raised", ov(1, 1).fire === 1 && ov(2, 2).fire === 3 && ov(2, 2).earth === 2, [ov(1, 1), ov(2, 2)]);
const parsed = MG.parseSpellRanksFull("Fire 1"), el = (f, more) => MG.spellEligibility(R(f, 0), parsed, more ? { stretchRanks: { paths: { ...R(f, 0).paths, fire: f + 1 }, schools: {} } } : {});
const e2 = el(2), e3 = el(2, true), F3 = MG.parseSpellRanksFull("Fire 3");
check("one stretch more, and never a spell above the rank", JSON.stringify(e2) !== JSON.stringify(e3) && MG.spellEligibility(R(2, 0), F3, { stretchRanks: { paths: { fire: 3 }, schools: {} } }).ok === false, [e2, e3]);
const hh = K.own(rg, "Heat Haze", "action"), more = i => US.freqMoreOf(rg, i).has("encounter");
check("Heat Haze twice an encounter, no other Encounter Action", more(hh) && !more({ id: "o", name: "Fire Bolt", system: { traits: new Set(), frequency: "encounter" }, getFlag() {} }) && !US.freqMoreOf(rg).size);
done();
