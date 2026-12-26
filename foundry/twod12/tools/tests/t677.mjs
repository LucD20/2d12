// Run with: node tools/tests/run.mjs t677 (build the packs first)
// v0.1.FX (the Effects review, C2): what a card keeps of its Action's traits (for its damage, the Effects it gives, the Save it asks) keeps the
// spell's Path and School too (rollsource.mjs spellMarks), so a rule about a Path reads them after the roll as it does at the roll. The shipped
// Unburnt ("You have Immunity to the Fire damage of your own [Fire, Spell] Actions, their Lingering and Hazardous Terrain included") worked in her
// own Burning Ground only. Real casts: Blood Bloom (a Save Action), Fire Bolt (a roll) and a homebrew spell that leaves a Lingering.
import { magicKit, aim, use, check, done, src } from "./checklist/_c-magic.mjs";
const K = await magicKit(), I = await K.mod("inline"), CO = await K.mod("conditions"), A = await K.mod("actions"), AC = await K.mod("actioncard"), X = await K.mod("facts"), Q = await K.mod("rulequery"), CCD = await K.mod("ccdamage"), R = await K.mod("fxrules");
const kaela = K.actor("Kaela (level 1)"), twin = K.actor("Kaela (level 1)", { name: "Another caster" }), orc = K.actor("Orc Warrior");
K.place(kaela, 5, 5); K.place(twin, 5, 8); K.place(orc, 7, 5);
const fightC = await K.fight(kaela, twin, orc); let round = 1;
const turnOf = async by => { await K.round(fightC, ++round); K.ash.turnOf(by); await (await K.mod("combat")).setAP(fightC.combatant, 4); };   // a new round each cast (3 Strikes a turn)
const own = (actor, name, type, system) => { const it = new K.MiniItem({ _id: `hb${name.replace(/\W/g, "")}`.padEnd(16, "0").slice(0, 15) + (actor === kaela ? "k" : "t"), name, type, img: "x.svg", system, flags: {} }, { parent: actor }); actor.items.set(it.id, it); actor.prepare(); return it; };
/** What a damage card says of this creature's Immunity: its state is what the creature's lines are read with (ccdamage.mjs applyRow). */
const immuneOn = (msg, who) => { const s = msg?.getFlag("twod12", "ccDmg"); return s ? CCD.dmgModsOf(who, { originUuid: s.originUuid ?? "", traits: s.traits ?? [] }).immune.join() || "no" : "no damage card"; };
/** Her row in that card, as it is drawn: the kinds of its marks (an Immunity). */
const rowOf = (msg, who) => { const s = msg.getFlag("twod12", "ccDmg"); return CCD.rowPreview(s.groups[0].comps, who, { originUuid: s.originUuid ?? "", traits: s.traits ?? [] }).mods.map(m => `${m.kind} ${m.v ?? ""}`.trim()).join(", ") || "none"; };
const msgs = [];

console.log("--- Blood Bloom, a Save Action");
for (const [by, want] of [[kaela, "Fi"], [twin, "no"]]) {
  await turnOf(by); aim(by, kaela, orc);
  const r = await K.clicks([[6, 5]], () => use(K, by, K.own(by, "Blood Bloom", "action"), { tier: 2 })), msg = r.msgs.find(m => m.getFlag("twod12", "saveCard"));
  await I.saveRollAll(msg); await I.saveDamage(msg); await K.ash.settle(); msgs.push(msg);
  check(`${by === kaela ? "her own" : "another caster's"}: Kaela is ${want === "no" ? "not immune" : "immune to its Fire damage"}`, immuneOn(msg, kaela) === want, { got: immuneOn(msg, kaela), row: rowOf(msg, kaela), traits: msg.getFlag("twod12", "ccDmg")?.traits });
  console.log(`  her row's marks: ${rowOf(msg, kaela).replace(/-?\d+/g, "N")}`);
}

console.log("--- Fire Bolt, a roll");
for (const [by, want] of [[kaela, "Fi"], [twin, "no"]]) {
  await turnOf(by); aim(by, kaela);
  const r = await use(K, by, K.own(by, "Fire Bolt", "action") ?? own(by, "Fire Bolt", "action", K.item("Fire Bolt", "actions").system), { tier: 2 }), msg = r.msgs.find(m => m.getFlag("twod12", "action"));
  await A.rollDamage(msg); await K.ash.settle(); msgs.push(msg);
  check(`${by === kaela ? "her own" : "another caster's"}: Kaela is ${want === "no" ? "not immune" : "immune to its Fire damage"}`, immuneOn(msg, kaela) === want, { got: immuneOn(msg, kaela), traits: msg.getFlag("twod12", "ccDmg")?.traits });
}

console.log("--- the Lingering a spell leaves, at the end of her turn; and a weapon's Fire");
const LINGER = "The target gains @Condition[lingering|dmg:1d4|pool:V|sub:Fi|attrs:bo/in]{Lingering} [V] 1d4 Fi (Bo/In).", spell = { targets: "One creature", vs: "armor", distance: "6 / 12 / 18 sq.", frequency: "atwill", versions: [{ ap: 1, x1: LINGER, x2: LINGER, x3: LINGER }] };
for (const [label, by, system, want] of [["her own Fire spell's", kaela, { ...spell, traits: ["power", "ranged", "spell", "strike"], ranks: "Fire 1 • Evocation 1" }, "Fi"], ["another caster's", twin, { ...spell, traits: ["power", "ranged", "spell", "strike"], ranks: "Fire 1 • Evocation 1" }, "no"],
  ["her own Fire Strike's, that is no spell", kaela, { ...spell, traits: ["power", "ranged", "strike"] }, "no"], ["her own Water spell's", kaela, { ...spell, traits: ["power", "ranged", "spell", "strike"], ranks: "Water 1 • Evocation 1" }, "no"]]) {
  await turnOf(by); aim(by, kaela);
  await use(K, by, own(by, `HB ${label.slice(0, 9)} ${want}${system.ranks?.slice(0, 1) ?? ""}`, "action", system), { tier: 2 }); await K.ash.settle();
  const fx = kaela.effects.filter(e => /Lingering/.test(e.name)), n = K.messages.length;
  await CO.bleedAtTurnEnd(kaela); await K.ash.settle();
  const msg = K.messages.slice(n).find(m => m.getFlag("twod12", "ccDmg"));
  check(`${label}: ${want === "no" ? "not immune" : "immune"}`, fx.length === 1 && immuneOn(msg, kaela) === want, { effects: fx.length, got: immuneOn(msg, kaela), cause: fx[0]?.flags?.twod12?.cause?.traits });
  if (want === "Fi") {   // the Effect it gave says so too: cause:path, cause:school
    const f = Q.hostFacts(Q.standingFacts(kaela), fx[0]);
    check("the Effect knows the Path and the School it came from", ["cause:path:fire", "cause:school:evocation"].every(t => X.testWhen([t], f).answer === "holds") && X.testWhen(["cause:path:water"], f).answer === "fails");
  }
  for (const e of fx) await e.delete();
}

console.log("--- rolls against a Save Action, by its Path");
{
  const fx = { id: "hbfx", name: "HB Oiled", origin: "", disabled: false, statuses: new Set(), flags: { twod12: { rules: [R.normRule({ id: "r1", ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { boons: 1 }, when: ["action:path:fire"] })], ends: {} } }, getFlag(s, k) { return this.flags[s]?.[k]; } };
  orc.effects.set?.(fx.id, fx); const cfg = by => I.saveActionCfg(by, K.own(by, "Blood Bloom", "action"), K.own(by, "Blood Bloom", "action").system.versions[0], { mod: 2 });
  const E = await K.mod("effects"), tr = E.saveTurnAround(orc, kaela, cfg(kaela).actionTraits);
  check("a Boon on Fire spells against them is a Bane on their Save against Blood Bloom", tr.length === 1 && tr[0].banes === 1, tr);
  check("and not against a Save Action of no Path", E.saveTurnAround(orc, kaela, ["save", "power"]).length === 0);
  orc.effects.delete?.(fx.id);
}

{
  const a = src("module/actions.mjs"), n = (a.match(/traits: keptTraits/g) ?? []).length;
  check("actions.mjs: the card, its Effects (with no Tier, by Tier) and its Critical row's damage keep them", n === 4 && a.includes("keptTraits = [...useTraits, ...spellMarks(it.ranks)]"), n);
}

console.log("--- nothing prints the marks");
check("the cards' HTML and the traits' words", msgs.every(m => !/__(path|school)/.test(String(m.content ?? "")) && !/__(path|school)/.test(JSON.stringify(m.getFlag("twod12", "cc") ?? {}))) && !/__/.test(String(AC.traitWords(new Set(["fire", "spell"])))));
done();
