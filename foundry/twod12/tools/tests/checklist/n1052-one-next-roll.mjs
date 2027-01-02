// foundry/tested-by-code.md, n1052-one-next-roll (v0.1.55): the four merges: a @Boon on one next roll against the target (Feint, Boss Punch, Needling Word), the
// held Action's Banes (Mirror Flicker's Tier 2, "Thrown Off (Banes)", shared with Eclipse), and a chip's when: once the damage landed.
import { bench, check, done, pause, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, E = await K.mod("effects"), IN = await K.mod("inline"), MO = await K.mod("moment"), RQ = await K.mod("rulequery");
globalThis.Roll.fromTerms ??= terms => ({ terms, total: 0 }); (foundry.dice ??= {}).terms ??= {}; foundry.dice.terms.OperatorTerm ??= class {};   // _kit.mjs has no joined Roll
const tob = K.actor("Tobin (level 1)"), ka = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak");
await T.fight([ka, 5, 4], [tob, 5, 5], [orc, 6, 5], [gob, 6, 6]);
const mine = async who => { while (game.combat.combatant?.actor !== who) await T.end(); };
const fresh = async () => { for (const a of [tob, ka, orc, gob]) { for (const e of [...a.effects]) await e.delete(); await a.unsetFlag(F, "usage"); if (a.type === "character") await a.update({ "system.surge": 6, "system.escalation": 4 }); } for (const c of game.combat.combatants) { await c.setFlag(F, "ap", 6); await c.unsetFlag(F, "usedHere"); } };
const boons = (a, t, traits) => E.resolveModifiers(a, E.modifierList(a, new Set(traits), [t]).filter(m => m.match).map(m => m.id)).sources.filter(s => /\((Boon|Bane)s?\)|on the next/.test(s.name ?? "")).reduce((n, s) => n + (s.boons || 0) - (s.banes || 0), 0);
const names = a => a.effects.map(e => e.name).sort().join("; ");
const own = async (a, name) => { if (!K.raw.actions.some(x => x.name === name)) return null; if (![...a.items].some(i => i.name === name)) await a.createEmbeddedDocuments("Item", [structuredClone(K.raw.actions.find(x => x.name === name))]); return K.own(a, name, "action"); };

console.log("--- 1. Feint");
await mine(tob); await fresh(); T.aim(tob, orc); await T.use(tob, "Feint", w => T.roll(w, 2)); await pause(80);
check("Tier 2: 1 Boon on Tobin, against the orc's side of the roll only", names(tob) === "Feint (Boon) 1" && !orc.effects.size && boons(tob, orc, ["strike", "melee"]) === 1 && boons(tob, gob, ["strike", "melee"]) === 0 && boons(tob, orc, ["spell"]) === 0, [names(tob), names(orc), boons(tob, orc, ["strike", "melee"]), boons(tob, gob, ["strike", "melee"])]);
for (const c of game.combat.combatants) await c.setFlag(F, "ap", 6); await tob.unsetFlag(F, "usage"); T.aim(tob, orc); await T.use(tob, "Feint", w => T.roll(w, 3)); await pause(80);
check("a second one on Tier 3: the higher counts, 2 and not 3", boons(tob, orc, ["strike", "melee"]) === 2, [names(tob), boons(tob, orc, ["strike", "melee"])]);
const strike = tob.itemTypes.action.find(a => [...a.system.traits].includes("strike") && [...a.system.traits].includes("melee"))?.name ?? "Basic Weapon Attack";
const hit = async at => { for (const c of game.combat.combatants) await c.setFlag(F, "ap", 6); await tob.unsetFlag(F, "usage"); T.aim(tob, at); let text = ""; const r = await T.use(tob, strike, async w => { await T.unfold(w); text = K.text(w.element.innerHTML); await T.roll(w, 2); }); await pause(120); return { text, wins: r.wins.length }; };
let h = await hit(gob); check(`${strike} against the goblin: it stays`, /Feint \(Boon\)/.test(names(tob)) && h.wins > 0, [names(tob), h]);
h = await hit(orc); check("against the orc: it is on the roll, and spent", /Feint \(Boon\)/.test(h.text) && !/Feint \(Boon\)/.test(names(tob)), [names(tob), h.text.slice(0, 600)]);
await fresh(); T.aim(tob, orc); await T.use(tob, "Feint", w => T.roll(w, 2)); await pause(60); const had = names(tob); await T.end(); check("unused, it ends with the turn", had === "Feint (Boon) 1" && !tob.effects.size, [had, names(tob)]);

console.log("--- 2. Needling Word");
const needle = async (tier, strained) => { await mine(tob); await fresh(); const d0 = structuredClone(orc.system.damage); await own(tob, "Needling Word"); if (strained) await orc.update({ "system.damage.mindLethal": Math.ceil((orc.system.resolve?.max ?? orc.system.pools?.mind?.max ?? 20) / 2) + 2 });
  T.aim(tob, orc); const r = await T.use(tob, "Needling Word", w => T.roll(w, tier)); await pause(100); for (const m of r.msgs) if (m.getFlag(F, "cc") && tier) await T.damage(m); await pause(150); const out = { fx: names(tob), n: boons(tob, orc, ["weapon", "strike"]), strained: orc.system.strained, txt: r.msgs.map(m => K.text(m.content ?? "")).join(" || ").slice(0, 900) }; await orc.update({ "system.damage": d0 }); return out; };
const nw = {}; for (const t of [1, 2]) nw[t] = await needle(t, false);
check("nothing on a Tier 1, 1 Boon on [Weapon] Actions on a Tier 2", nw[1].n === 0 && !/Needling/.test(nw[1].fx) && nw[2].n === 1 && /^Needling Word \(Boon\) 1$/.test(nw[2].fx), nw);

await mine(tob); await fresh(); await own(tob, "Boss Punch"); T.aim(tob, orc); const bp = {};
for (const t of [1, 3]) { await fresh(); T.aim(tob, orc); const r = await T.use(tob, "Boss Punch", w => T.roll(w, t)); await pause(80); for (const m of r.msgs) if (m.getFlag(F, "cc")) await T.damage(m); await pause(150); bp[t] = [boons(tob, orc, ["strike", "melee"]), boons(tob, gob, ["strike", "melee"]), names(tob)]; }
check("Boss Punch: 1 Boon on a Tier 1, 2 on a Tier 3, against the punched orc only", bp[1][0] === 1 && bp[3][0] === 2 && !bp[1][1] && !bp[3][1], bp);

console.log("--- 3. The button by hand, on the card's text");
await mine(tob); await fresh(); T.aim(tob, orc, gob); await IN.handleInline("Boon", IN.parseInline("Boon", "2|traits:strike|vs:target"), { actor: tob, item: K.own(tob, "Feint", "action") }); await pause(40);
check("two targets: one each on the user, 2 against either", tob.effects.size === 2 && boons(tob, orc, ["strike"]) === 2 && boons(tob, gob, ["strike"]) === 2, names(tob));

console.log("--- 4. Mirror Flicker");
await own(ka, "Mirror Flicker"); await ka.update({ "system.magic.paths": { veil: 5, fire: 5 }, "system.magic.schools": { abjuration: 5, evocation: 5 } });
const live = () => K.messages.map(m => m.getFlag?.(F, "rx")).filter(x => x && !x.done && x.hold), DICE = { 1: [1, 2], 2: [7, 9], 3: [12, 11] };
const sName = orc.itemTypes.action.find(a => [...a.system.traits].includes("strike"))?.name;
const flicker = async (tier, stretch = false) => {
  await mine(orc); await fresh(); T.aim(orc, tob); const old = new Set(live().map(x => x.id)), seen = new Set(K.messages), since = () => [...K.messages].filter(m => !seen.has(m)); const clicks = []; let win = "", end = false, on = false;
  const run = T.use(orc, sName, async w => {
    if (w.inp?.name === "Mirror Flicker") { if (stretch && !on) { on = true; await T.unfold(w); await T.press(w.element.querySelector('[data-act="overcast"][data-id="path:0"]')); if (w.closed || !w.element) return; } await T.roll(w); return; }
    if (/ Save: /.test(w.title)) return;   // T.save answers it
    await T.unfold(w); win = K.text(w.element.innerHTML); await T.roll(w, 2);
  }, {}, async () => {}).finally(() => { end = true; });
  const rx = await T.until(() => end ? { end } : live().find(x => !old.has(x.id)), 4000); let got = 0;
  if (rx && !rx.end) { const msg = K.messages.find(m => m.getFlag?.(F, "rx")?.id === rx.id); for (const r of rx.rows) if (r.state === "wait") clicks.push(MO.rxClick(msg, { dataset: { twod12: r.itemName === "Mirror Flicker" ? "rxUse" : "rxPass", row: String(rx.rows.indexOf(r)) } }));
    const sc = await T.until(() => end ? null : since().find(m => m.getFlag(F, "saveCard")), 4000); if (sc) { await T.save(sc, ...DICE[tier], "Orc Warrior"); got = await T.until(() => sc.getFlag(F, "saveCard")?.rows?.find(x => x.name === "Orc Warrior")?.result?.tier, 4000) ?? 0; } if (got && got < 3) await T.until(() => /Thrown Off/.test(names(orc)) || end, 3000); await pause(200);
    const st = live().find(x => x.id === rx.id); if (st && !end) await MO.rxClick(msg, { dataset: { twod12: "rxBegin", row: "-1" } }); }
  await run; await Promise.all(clicks); await T.until(() => !/Thrown Off/.test(names(orc)), 3000); await pause(150); const cc = since().map(m => m.getFlag(F, "cc")).filter(Boolean);
  return { offered: !!rx && !rx.end, got, win, fx: names(orc), text: since().map(m => K.text(m.content ?? "")).join(" || "), cc: cc.length };
};
const bane = r => /[−-](\d) Thrown Off \(Banes\) \(Pressure\)/.exec(r.text)?.[1] ?? "0";
const doomed = r => /Boons and Banes Doomed Doomed \(3d12/.test(r.text);   // v0.1.87: Tiers 1 and 2 make the Strike Doomed, Tier 3 gives the Bane
const m1 = await flicker(1), m2 = await flicker(2), m3 = await flicker(3), s3 = await flicker(3, true);
check("offered on the orc's Strike at an ally, and its Save rolled", [m2, m3, s3].every(x => x.offered) && m2.got === 2 && m3.got === 3 && s3.got === 3, [m2.offered, m2.got, m3.got, s3.got, sName]);
check("Tier 1: that Strike is Doomed by itself, with no Bane, and nothing left after it", m1.got === 1 && doomed(m1) && bane(m1) === "0" && !/Thrown Off/.test(m1.fx), [m1.got, bane(m1), m1.fx, m1.text.slice(0, 900)]);
check("Tier 2: Doomed; Tier 3: 1 Bane and not Doomed; its stretch: 2", doomed(m2) && bane(m2) === "0" && !doomed(m3) && bane(m3) === "1" && bane(s3) === "2", [m2, m3, s3].map(x => [bane(x), doomed(x), x.win.slice(0, 700), x.text.slice(0, 700)]));
check("gone once the Strike is over", !/Thrown/.test(m2.fx + m3.fx + s3.fx), [m2.fx, m3.fx, s3.fx]);

console.log("--- 5. Two Reactions on one Action");
await fresh(); const TO = K.item("Thrown Off (Banes)", "effects"), put = (n, by) => E.applyEffects([TO.uuid], [orc.uuid], { ...E.originInfo(by.uuid), cause: { actionName: n, tier: 1, answers: orc.uuid } }, { value: 1 });
const on = () => E.resolveModifiers(orc, E.modifierList(orc, new Set(["spell", "strike"]), [tob]).filter(m => m.match).map(m => m.id)).sources.filter(s => /Thrown/.test(s.name ?? "")).reduce((n, s) => n + (s.banes || 0), 0);
await put("Eclipse", ka); const one = on(); await put("Eclipse", tob); const same = on(); await put("Mirror Flicker", gob); const two = on();
check("the same card twice counts once; another card's adds up", one === 1 && same === 1 && two === 2, [one, same, two, names(orc)]);

console.log("--- 6. A chip's when: after the damage");
const after = async (when, down) => { await fresh(); await IN.runAfter(`@Condition[winded|value:1|rounds:1|when:${when}]`, { actor: tob, targets: [{ uuid: orc.uuid, down }] }); await pause(40); return /Winded/.test(names(orc)); };
check("target:becomes:down: only those that went Down; not: only the others", await after("target:becomes:down", true) && !(await after("target:becomes:down", false)) && await after("not target:becomes:down", false) && !(await after("not target:becomes:down", true)));
check("nothing broke on the way", !T.errors.length, T.errors);
console.log("--- 5. With the switch \"Conditions and Effects\" off, a Boon waits on the card");
const BH = await K.mod("byhand"), AL = await K.mod("autolevel"); for (const k of AL.SWITCH_KEYS) { (game.settings.settings ??= new Map()).set(`${F}.${k}`, { default: true }); if (k !== "enforceHands") K.setting(k, true); } K.setting("autoConditions", false); await mine(tob); await fresh(); T.aim(tob, orc);
const fr = await T.use(tob, "Feint", w => T.roll(w, 2)); await pause(120);
const card = [...K.messages].reverse().find(m => BH.jobsOf(m).length), job = card && BH.jobsOf(card)[0], before = names(tob);
if (job) { await BH.giveJob(card, job.id); await BH.giveJob(card, job.id); await pause(60); }
check("Feint's Boon waits under Tobin's name; a click gives it once, against the orc", !before && /Tobin/.test(job?.to ?? "") && job?.name === "1 Boon" && names(tob) === "Feint (Boon) 1" && boons(tob, orc, ["strike", "melee"]) === 1 && !boons(tob, gob, ["strike", "melee"]), [before, job, names(tob), fr?.msgs?.length]);
K.setting("autoConditions", true);
done();
