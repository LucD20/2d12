// Run with: node tools/tests/run.mjs t786
// The audit of 2026-12-27: R2-016 (book, Chapter 2, Against a creature; Chapter 3, Senses): an Action is against every creature it targets but you, or
// whose Defense it rolls against (Provoked, Vulnerable, Hidden count); a willing ally who can't perceive you never makes it Favored. C2-011 (Chapter 3):
// Leaning doesn't lower the Cover that keeps you hidden. R1-009 (Chapter 2): a Last Gasp happens even after another Reaction to the same Action.
import { magicKit, check, done, aim, use } from "./checklist/_c-magic.mjs";
const K = await magicKit(); (await K.mod("mapfacts")).registerMapFacts();
const E = await K.mod("effects"), SM = await K.mod("sensemods"), HP = await K.mod("helpally"), H = await K.mod("hide"), MO = await K.mod("moment"), C = await K.mod("combat");
const kaela = K.actor("Kaela (level 1)"), durgan = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), goblin = K.actor("Goblin Sneak"), wisp = K.actor("Grave Wisp");
K.place(kaela, 5, 5); K.place(durgan, 6, 5); K.place(orc, 5, 8); K.place(goblin, 4, 5); K.place(wisp, 5, 6);
for (const a of [kaela, durgan, orc, goblin, wisp]) { a.token.isOwner = true; a.token.disposition = [kaela, durgan].includes(a) ? 1 : -1; }
await K.fight(kaela, durgan, orc, goblin, wisp);
const cond = (slug, on, value, by = orc) => E.applyCondition(slug, [on], value ? { value } : {}, E.originInfo(by.uuid));
await cond("provoked", kaela, 2); await cond("vulnerable", durgan, 1); await cond("vulnerable", goblin, 1);
const on = r => (r.inp?.chips ?? []).filter(c => c.start === "on").map(c => c.label).sort();
const win = async (name, t) => { aim(kaela, t); return on(await use(K, kaela, K.own(kaela, name, "action"), { tier: null })); };
console.log("--- against every creature it targets, an ally included");
let l = await win("Tend", durgan); check("Tend on an ally: Provoked and Vulnerable count", l.some(x => /Provoked/.test(x)) && l.some(x => /Vulnerable/.test(x)), l);
l = await win("Break Free", durgan); check("Break Free on nobody Immobilized: refused", l.length === 0, l);
await cond("immobilized", durgan, 0);
l = await win("Break Free", durgan); check("Break Free that frees an ally: against that ally", l.some(x => /Provoked/.test(x)) && l.some(x => /Vulnerable/.test(x)), l);
await HP.endCore(durgan, "forcedMoveLock"); await cond("immobilized", kaela, 0); game.user.targets.clear();
l = on(await use(K, kaela, K.own(kaela, "Break Free", "action"), { tier: null })); check("on yourself: against no one", !l.some(x => /Provoked|Vulnerable/.test(x)), l);
await HP.endCore(kaela, "forcedMoveLock");

console.log("--- how each perceives the other");
const names = (a, b) => SM.senseModsVs(a, b).map(m => `${m.name}${m.favored ? " fav" : m.doomed ? " doom" : m.boons ? " +1" : " -1"}`);
check("both Clear: nothing", names(kaela, goblin).length === 0 && names(kaela, durgan).length === 0, [names(kaela, goblin), names(kaela, durgan)]);
const out = async a => { await a.createEmbeddedDocuments("ActiveEffect", [{ name: "Unconscious", statuses: ["unconscious"] }]); a.prepare(); };
await out(durgan);
check("an Unconscious ally: nothing", names(kaela, durgan).length === 0, names(kaela, durgan));
aim(kaela, durgan); const t1 = await use(K, kaela, K.own(kaela, "Tend", "action"), { tier: null }); check("Tend on them isn't Favored by it", !on(t1).some(x => /Unsensed|Hidden/.test(x)), on(t1));
await out(goblin);
check("an Unconscious enemy: Favored", names(kaela, goblin).some(x => / fav$/.test(x)), names(kaela, goblin));
const CW = await K.mod("checkwindow"), IN = await K.mod("inline"), render = CW.CheckRollWindow.prototype.render; let asked = [];
CW.CheckRollWindow.prototype.render = function () { asked.push((this.st.mods ?? []).filter(m => m.match).map(m => m.name)); this.resolve(null); return this; };
const has = (re, k = 0) => (asked[k] ?? []).some(n => re.test(n));
const tumble = v => IN.doCheck("Check", IN.parseInline("Check", "instinct|roll:action|dc:targets"), { roller: kaela, vsCreature: v });
await tumble(goblin); check("a Tumble's roll: Provoked, their Vulnerable, and Unsensed to them", has(/Provoked/) && has(/Vulnerable/) && has(/Unsensed to it/), asked);
asked = []; await tumble(orc); check("against the one who provoked you: no Provoked", asked.length === 1 && !has(/Provoked/), asked);
for (const a of [durgan, goblin]) { await a.deleteEmbeddedDocuments("ActiveEffect", a.effects.filter(e => e.name === "Unconscious").map(e => e.id)); a.prepare(); }

asked = []; aim(kaela, durgan);
await HP.handleEase(IN.parseInline("Check", "appeal|roll:action|eases:vulnerable"), { actor: kaela, targets: [{ uuid: durgan.uuid, name: durgan.name }] });
check("Rouse's roll is against the ally", has(/Provoked/) && has(/Vulnerable/), asked);
CW.CheckRollWindow.prototype.render = render;

console.log("--- Leaning and Hide");
let walls = 0; const poly = CONFIG.Canvas.polygonBackends, was = poly?.sight, me = goblin.token.object, eye = kaela.token.object;
const wall = n => { let k = 0; walls = n; (CONFIG.Canvas.polygonBackends ??= {}).sight = { testCollision: () => (k++ % 4) < walls }; };
const lean = async v => { if (v) await cond("leaning", goblin, 0); else await goblin.deleteEmbeddedDocuments("ActiveEffect", goblin.effects.filter(e => e.name === "Leaning").map(e => e.id)); goblin.prepare(); };
const high = async n => { wall(n); return H.highCoverAgainst(eye, me); };
await lean(true); const cv = await K.mod("cover"); wall(3); const c3 = cv.coverBetween(eye, me);
check("Leaning lowers the Cover against an attack", c3.level === 2 && c3.exposed, c3.label);
check("but not the Cover that keeps you hidden", await high(3) === true);
check("Medium Cover isn't enough, Leaning or not", await high(2) === false);
await lean(false); check("the same without Leaning", await high(3) === true && await high(2) === false);
if (poly) poly.sight = was;

console.log("--- a Last Gasp after another Reaction to the same Action");
const flare = K.own(wisp, "Dying Flare", "action"), root = await ChatMessage.create({ content: "Strike" });
const P = a => ({ actor: a, token: a.token.object, at: a.token.object });
const fall = () => MO.collectTriggered({ moment: "stateChange", point: "trigger", user: P(kaela), targets: [{ ...P(wisp), becomes: new Set(["down"]) }], base: { msgId: root.id }, filter: new Set([`${wisp.uuid}|${flare.id}`]) });
await wisp.update({ "system.damage.bodyLethal": 999 }); wisp.prepare();
let f = await fall(); check("it goes off by itself", f.rows.length === 1 && f.rows[0].auto, f.blocked.map(b => b.why));
const cb = game.combat; await root.update({ "flags.twod12.rxr.one": { id: "one", done: true, turn: `${cb.id}:${cb.round}:${cb.turn}`, base: { msgId: root.id }, rows: [{ actorUuid: wisp.uuid, state: "use", result: "done" }] } });
check("the wisp already reacted to this Action", MO.reactedTo(root.id, wisp.uuid));
f = await fall(); check("its Last Gasp still goes off", f.rows.length === 1, f.blocked.map(b => b.why));
await cond("staggered", wisp, 0, kaela); f = await fall(); check("Staggered stops it", f.rows.length === 0 && /Staggered/.test(f.blocked[0]?.why ?? ""), f.blocked.map(b => b.why));
done();
