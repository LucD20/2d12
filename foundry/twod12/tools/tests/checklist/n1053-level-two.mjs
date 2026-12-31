// foundry/tested-by-code.md, n1053-level-two (v0.1.56): level 2's Talent slots offer the Talents of their category, and each level 2 PC is what the level-up
// window makes of the level 1 one with the same choices; then its new Action is used.
import { bench, check, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, CW = await K.mod("classwindow"), CL = await K.mod("classlevels"), M = await K.mod("magic");
for (const p of game.packs) p.metadata.packageName = F;   // as Foundry has it
const nameOf = u => fromUuidSync(u)?.name ?? u, talents = K.raw.features.filter(x => x.type === "talent"), of = (g, L) => talents.filter(t => t.system.group === g && (t.system.level ?? 1) <= L).map(t => t.name).sort().join();
const src = i => i.flags?.[F]?.sourceUuid ?? "";

console.log("--- 1. What each class's slots offer");
for (const c of K.raw.classes.filter(x => x.type === "class" && x.system.levels?.[1]?.sections?.length)) {
  const got = {};
  for (const L of [1, 2]) { const cls = K.item(c.name, "classes").system, d = await CW.gather(cls, L); for (const x of CL.levelModel(cls, L, { info: d.info, talents: d.talents }).sections.filter(x => x.s.kind === "talent")) got[`${L}:${x.s.category}`] = x.list.map(nameOf).sort().join(); }
  check(`${c.name}: Skill Talents in a Skill slot, Combat Talents in level 2's`, got["1:skill"] === of("skill", 1) && got["2:combat"] === of("combat", 2) && (got["2:skill"] ?? of("skill", 2)) === of("skill", 2) && of("combat", 2).split(",").length > 15, got);
}
check("an Action a Domain gives is not offered beside it", !talents.some(t => ["Tempest Strike", "Hearthward", "Rime Strike"].includes(t.name)));

console.log("--- 2. The level-up window, with the same choices");
const PCS = K.raw.pcs.filter(p => p.system.level === 2).map(p => p.name), list = a => [...a.items].map(i => `${i.type}:${i.name}:${i.getFlag(F, "slot") ?? ""}:${i.getFlag(F, "classSection") ?? ""}`).sort();
check("nine level 2 PCs, every class", PCS.length === 9 && new Set(PCS.map(n => K.rawActor(n).items.find(i => i.type === "class").name)).size === K.raw.classes.filter(x => x.type === "class").length, PCS);
for (const n of PCS) {
  const two = K.actor(n), one = K.actor(n.replace("level 2", "level 1")), cls = one.itemTypes.class[0], want = two.itemTypes.class[0].flags[F].classPicks[2];
  const asked = CW.chooseLevel({ name: cls.name, img: cls.img, cls: cls.system, level: 2, owned: one.items.map(src).filter(Boolean), actor: one });
  const w = await T.until(() => T.windows().find(x => x instanceof CW.ClassWindow && x.o.actor === one)); let tiles = 0;
  for (const [sec, us] of Object.entries(want)) for (const u of us) { const b = w.element.querySelector(`.cw-tiles [data-pick="${sec}"][data-uuid="${u}"]`); if (b) { tiles++; await T.press(b, T.page, 15); } }
  const conf = w.element.querySelector("[data-confirm]"); if (conf && !conf.disabled) await T.press(conf); else { await w.close(); }
  const res = await asked; if (res) { await one.update({ "system.level": 2 }, { twod12NoLevels: true }); await CW.applyLevel(one, 2, res); }
  const a = list(one), b = list(two), miss = b.filter(x => !a.includes(x)), more = a.filter(x => !b.includes(x));
  check(`${n}: ${Object.values(want).flat().map(nameOf).join(", ")}`, res && tiles === Object.values(want).flat().length && !miss.length && !more.length, { tiles, res: !!res, miss, more });
  const slots = CW.classTalentSlots(two).map(s => s.key).filter(k => k.startsWith("class:2:")), filled = two.itemTypes.talent.map(t => t.getFlag(F, "slot"));
  check("  its level 2 slots are filled on the sheet", slots.length && slots.every(k => filled.includes(k)), [slots, filled]);
  const ooc = two.itemTypes.feature.find(f => /Out-of-Combat/.test(f.system.category ?? "")); if (ooc) {
    const aff = K.text(ooc.system.description).match(/Affinity:\s*([A-Z]\w+) (\d)/), m = two.system.magic, have = { ...m.paths, ...m.schools }[aff?.[1].toLowerCase()] ?? 0;
    check(`  it meets ${ooc.name}'s Affinity (${aff?.[1]} ${aff?.[2]})`, aff && have >= Number(aff[2]), [aff, m]); }
}

console.log("--- 3. Each new Action on the sheet, and two of them used");
const orc = K.actor("Orc Warrior"), USE = { Aveline: "Tempest Strike", Durgan: "Hearthward", Sylwen: "Ricochet", Kaela: "Reach Spell", Tobin: "Footwork Lure", Thaugrim: "Cleave Through", Tirza: "Veiled Cast", Ragde: "Weapon Infusion", "Durnik Hearthguard": "Interpose" };
for (const [who, act] of Object.entries(USE)) {
  const a = K.actor(`${who} (level 2)`), it = K.own(a, act, "action"); const er = T.errors.length;
  const { el } = (await T.fight([a, 5, 5], [orc, 6, 5]), await T.sheet(a));
  check(`${who}: ${act} is on the sheet`, it && K.text(el.innerHTML).includes(act) && a.system.level === 2 && T.errors.length === er, T.errors.slice(er));
}
for (const [who, act, tier] of [["Tobin", "Footwork Lure", 2], ["Kaela", "Reach Spell", 0]]) {
  const a = K.actor(`${who} (level 2)`); await T.fight([a, 5, 5], [orc, 6, 5]); T.aim(a, orc); const ap = T.ap(a), r = await T.use(a, act, w => T.roll(w, tier));
  check(`${who} uses ${act}: its card is posted and its 1 AP paid`, r.msgs.length > 0 && ap - T.ap(a) === 1, [ap, T.ap(a), r.msgs.length]);
}
check("nothing broke on the way", !T.errors.length, T.errors.slice(0, 3));
done();
