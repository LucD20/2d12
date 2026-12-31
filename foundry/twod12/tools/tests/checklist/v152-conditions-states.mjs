// foundry/tested-by-code.md, v152-conditions-states (v0.1.52): "Conditions, Bloodied and Down by hand" (two more switches of the first sign in window).
// Setup: Aveline, Kaela and two Orc Warriors in a fight.
// Do: Switch Conditions and Effects off; hit, use a Reaction with no roll, roll a Save.  Expect: Nothing lands; each waits on the card, and a click gives it once.
// Do: Switch Bloodied, Strained and Down off; deal damage, then set Bloodied.  Expect: The damage changes no state; the one you set counts.
import { check, done } from "./_kit.mjs";
import { table, fight, until, pause, aim, use, actionOf } from "./_b-table.mjs";
const K = await table(), F = "twod12";
const AL = await K.mod("autolevel"), BH = await K.mod("byhand"), CD = await K.mod("ccdamage"), IN = await K.mod("inline"), HB = await K.mod("healthbar"), SM = await K.mod("sheetmodel"), ST = await K.mod("states"), E = await K.mod("effects");
AL.registerAutomationSettings();
for (const k of AL.SWITCH_KEYS) { (game.settings.settings ??= new Map()).set(`${F}.${k}`, { default: true }); if (k !== "enforceHands") K.setting(k, true); }
const ave = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior"), two = K.actor("Orc Warrior", { name: "Orc Two" });
K.place(ave, 10, 10); K.place(orc, 11, 10); K.place(two, 11, 11); await fight(K, [ave, orc, two]);
Object.defineProperty(K.MiniMessage.prototype, "isAuthor", { configurable: true, get: () => true });
const PRESSED = "@Condition[pressed|value:2|eot|threaten:yes|to:targets]{Pressed 2}";
const names = a => [...a.effects].map(e => e.name).join(), jobs = m => BH.jobsOf(m).map(j => `${j.to}: ${j.name}${j.done ? " (given)" : ""}`);
const shape = a => [...a.effects].map(e => { const f = structuredClone(e.flags?.[F] ?? {}); return JSON.stringify({ n: e.name, o: e.origin, v: f.value, d: f.duration, c: f.cause }); }).join();
const wipe = async () => { for (const a of [ave, orc, two]) { await a.deleteEmbeddedDocuments("ActiveEffect", [...a.effects].map(e => e.id)); await a.update({ "system.damage.bodyLethal": 0, "system.damage.mindLethal": 0 }); } };
const hit = async (n, to = [orc, two]) => {
  const msg = await CD.postCcDamage({ actor: ave, title: "Thwart Cut", originUuid: ave.token.uuid, originMod: 3, strike: true, save: false, traits: ["arms", "strike", "weapon"], groups: [{ tier: 2, comps: [{ pool: "B", sub: "Sl", total: n, formula: `${n}` }], conds: [PRESSED] }], targets: to.map(a => ({ uuid: a.token.uuid, name: a.name, tier: 2, g: 0 })) });
  await CD.ccDamageClick("ccApplyAll", { dataset: {} }, msg); await pause(40); return msg;
};
// ---- a hit's Condition
let m = await hit(2); const auto = shape(orc);
check("on: Pressed 2 lands with the hit on both, nothing waits", /Pressed/.test(names(orc)) && /Pressed/.test(names(two)) && !jobs(m).length, [names(orc), jobs(m)]);
await wipe(); K.setting("autoConditions", false); m = await hit(2);
check("off: the damage lands, Pressed waits for each on the card", orc.system.totalDamage > 0 && !names(orc) && !names(two) && jobs(m).join() === "Orc Warrior: Pressed 2,Orc Two: Pressed 2", [names(orc), jobs(m)]);
check("the line has the creature and a chip", /<b>Orc Warrior<\/b>: <a class="twod12-inline"[^>]*data-twod12="byHand"/.test(m.getFlag(F, "follow")?.[0]?.html ?? ""), m.getFlag(F, "follow"));
const id = BH.jobsOf(m)[0].id; await Promise.all([BH.giveJob(m, id), BH.giveJob(m, id)]); await BH.giveJob(m, id);
check("a click gives it as it would have landed, once, to that creature only", shape(orc) === auto && !names(two) && jobs(m)[0].endsWith("(given)") && !jobs(m)[1].endsWith("(given)"), [shape(orc), auto, jobs(m)]);
await BH.giveSame(m, "Condition", IN.parseInline("Condition", PRESSED.slice(11, -12).replace(/\]$/, "")));
check("the chip in the card's text gives what still waits", /Pressed/.test(names(two)) && jobs(m).every(j => j.endsWith("(given)")), [names(two), jobs(m)]);
// ---- a Save's Tier
await wipe();
m = await ChatMessage.create({ content: "Save" }); await IN.giveSaveTier({ tiers: { t1: "@Condition[slowed|value:1]{Slowed 1}" }, actorUuid: ave.uuid, name: "Rebuke" }, 1, orc, m);
check("a Save's Tier waits too", !names(orc) && jobs(m).join() === "Orc Warrior: Slowed 1", [names(orc), jobs(m)]);
await BH.dropHeld(m, [two.token.uuid, two.uuid]); check("a new target drops what waited for the old one", !jobs(m).length, jobs(m));
// ---- the chain: by itself it waits, from its Apply button it is given
m = await ChatMessage.create({ content: "Chain" }); const ctx = { actor: ave, targets: [{ uuid: orc.token.uuid, name: orc.name }], message: m };
await IN.runAfter(PRESSED, { ...ctx, byItself: true }); const held = !names(orc) && jobs(m).length === 1;
await IN.runAfter(PRESSED, ctx); check("a chain waits when the system runs it, and is given when its button is clicked", held && /Pressed/.test(names(orc)), [held, names(orc)]);
// ---- an Action with no roll whose Effect goes to its user, for each that exists
await wipe(); const seen = [];
for (const a of [ave, K.actor("Kaela (level 1)"), K.actor("Durgan (level 1)"), K.actor("Tobin (level 1)"), K.actor("Sylwen (level 1)")]) for (const it of a.itemTypes.action) {
  const v = it.system.versions.find(x => x.noTiers && x.fx?.all?.some(f => f.mode === "auto")); if (!v) continue;
  const fx = await fromUuid(v.fx.all.find(f => f.mode === "auto").uuid); if (fx?.system?.appliedToUser && !E.isMapEffect(fx)) seen.push([a, it, v, fx]);
}
const [ua, ui_, uv, ufx] = seen.find(x => x[0] === ave) ?? seen[0];
if (!ua.token) { K.place(ua, 9, 9); await game.combat.createEmbeddedDocuments?.("Combatant", [{ actorId: ua.id, tokenId: ua.token.id }]); }
aim(ua, orc); const r1 = await use(K, ua, ui_, { opts: { quickAp: uv.ap } }), card = r1.msgs.find(x => jobs(x).length);
check("an Action with no roll: its Effect waits, for its user", !names(ua).includes(ufx.name) && jobs(card).some(j => j.includes(ufx.name) && j.startsWith(ua.name.split(" ")[0])), [ui_.name, ufx.name, names(ua), r1.msgs.map(jobs)]);
if (card) await BH.giveJob(card, BH.jobsOf(card).find(j => j.name.includes(ufx.name)).id);
check("and a click gives it", names(ua).includes(ufx.name), names(ua));
// ---- a rule's Effect
m = await ChatMessage.create({ content: "Rule" }); await wipe();
await BH.holdRule({ ruleType: "gives", effectValue: null }, ufx, orc, E.originInfo(ave.uuid), { msg: m, why: "after Fire Bolt", e: { name: "Kindled" } });
check("a rule's line says what gives it", /<b>Kindled<\/b> \(after Fire Bolt\): <b>Orc Warrior<\/b>/.test(m.getFlag(F, "follow")[0].html), m.getFlag(F, "follow"));
await BH.giveJob(m, BH.jobsOf(m)[0].id); check("and gives it", names(orc).includes(ufx.name), names(orc));
K.setting("autoConditions", true);
// ---- Bloodied, Strained and Down
const re = a => { a.system.prepareDerivedData?.(); return a.system; }, deal = async (a, n) => { const msg = await CD.postCcDamage({ actor: ave, title: "Smite", originUuid: ave.token.uuid, groups: [{ tier: 2, comps: [{ pool: "B", sub: "Sl", total: n, formula: `${n}` }] }], targets: [{ uuid: a.token.uuid, name: a.name, tier: 2, g: 0 }] }); await CD.ccDamageClick("ccApplyAll", { dataset: {} }, msg); await pause(40); re(a); return msg; };
await wipe(); ST.registerStateHooks(); re(orc); await deal(orc, orc.system.bdt + 1);
check("on: the damage makes it Bloodied", orc.system.bloodied === true, orc.system.bloodied);
await wipe(); re(orc); K.setting("autoStates", false); m = await deal(orc, orc.system.bdt + 1);
check("off: the same damage lands and it isn't", orc.system.totalDamage > orc.system.bdt && !orc.system.bloodied && !SM.healthTags(orc.system).bloodied && !HB.barModel?.(orc.system)?.bloodied, orc.system.bloodied);
await deal(orc, orc.system.pool); check("nor Down, with its Health Pool filled", !orc.system.atZero && !SM.downState(orc.system, orc.statuses).down && !orc.statuses.has("dead"), [orc.system.atZero, names(orc)]);
await orc.createEmbeddedDocuments("ActiveEffect", [{ name: "Bloodied", statuses: ["bloodied"] }]); re(orc);
check("Bloodied set by hand counts", orc.system.bloodied && SM.healthTags(orc.system).bloodied, orc.system.bloodied);
await orc.createEmbeddedDocuments("ActiveEffect", [{ name: "Dead", statuses: ["dead"] }]); re(orc);
check("Dead set by hand is Down", orc.system.atZero && SM.downState(orc.system, orc.statuses).down, SM.downState(orc.system, orc.statuses));
const sleep = AL.handStates([{ id: "a", statuses: new Set(["unconscious"]) }]); check("Unconscious with health left is asleep, not Down", !sleep.down && AL.handStates([{ id: "a", statuses: new Set(["unconscious"]) }], { full: true }).down, sleep);
K.setting("autoStates", true); re(orc); check("on again: the damage decides", orc.system.bloodied && orc.system.atZero, [orc.system.bloodied, orc.system.atZero]);
done();
