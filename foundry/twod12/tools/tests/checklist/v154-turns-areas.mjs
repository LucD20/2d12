// foundry/tested-by-code.md, v154-turns-areas (v0.1.54): "Boons, turns, Escalation and areas by hand" (the last four switches of the first sign in window).
// Setup: Aveline, Kaela and an Orc Warrior in a fight.
// Do: Switch the four off; open a roll window, end turns, start a round, walk into a Zone and an Aura.  Expect: Nothing happens by itself; each waits as a line, and a click does it once.
import { check, done, pause, mapTable, use, aim, endTurn } from "./_x-c.mjs";
import { actionOf } from "./_kit-chain.mjs";
const K = await mapTable(), F = "twod12";
const AL = await K.mod("autolevel"), BH = await K.mod("byhand"), RI = await K.mod("rollinput"), RW = await K.mod("rollwindow"), Z = await K.mod("zone"), AU = await K.mod("aura"), E = await K.mod("effects"), C = await K.mod("conditions"), ES = await K.mod("escalation");
AL.registerAutomationSettings();
for (const k of AL.SWITCH_KEYS) { (game.settings.settings ??= new Map()).set(`${F}.${k}`, { default: true }); if (!["enforceHands", "reactionTimerOn"].includes(k)) K.setting(k, true); }
const ave = K.actor("Aveline (level 1)"), kae = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
K.place(ave, 10, 10); K.place(kae, 20, 20); K.place(orc, 11, 10); await K.startFight([ave, kae, orc]);
const names = a => [...a.effects].map(e => e.name).join(), all = () => [...K.messages], since = n => all().slice(n), jobs = l => l.flatMap(m => BH.jobsOf(m).map(j => ({ m, j }))), words = l => jobs(l).map(({ j }) => `${j.to ? `${j.to}: ` : ""}${j.name}${j.done ? " (given)" : ""}`);
const click = async ({ m, j }) => { await BH.giveJob(m, j.id); await pause(30); };
// ---- Boons and Banes
const mods = [{ id: "syn:flank", name: "Flanking", boons: 1, match: true }, { id: "fx1", name: "Dazed", banes: 1, match: true }, { id: "fx2", name: "Closed", boons: 1, match: false }], starts = () => RI.modChips(mods).map(c => c.start).join();
const onB = starts(); K.setting("autoBoons", false); const offB = starts(); const inp = { chips: RI.modChips(mods) };
check("Boons on: the lines that apply are ticked; off: none is, and one that doesn't apply stays so", onB === "on,on,na" && offB === "off,off,na", [onB, offB]);
let r0 = null; aim(ave, orc); const r = await use(K, ave, actionOf(ave, "Thwart Cut"), { state: (st, i) => { r0 = i; } }).catch(e => ({ error: String(e) }));
check("the roll window of an attack starts with no Boon or Bane ticked", !r.error && !(r0?.chips ?? []).some(c => ["boon", "bane", "fav", "doom"].includes(c.kind) && c.start === "on"), [r.error, (r0?.chips ?? []).map(c => `${c.label}:${c.start}`)]);
check("a roll that skips its window opens it when a line waits for its tick", RW.linesToTick(inp) && !RW.linesToTick({ chips: [{ id: "syn:nl", kind: "bane", start: "off", special: "nl" }, { id: "syn:willing|x", kind: "fav", start: "off" }] }));
K.setting("autoBoons", true);
// ---- the end of a turn
const COND = n => K.item(n, "conditions"), put = async () => { await E.createEffect(ave, COND("Pressed"), E.originInfo(orc.uuid), { value: 2, duration: { until: "endOfTurn", rounds: 1 } }); await E.createEffect(ave, COND("Lingering"), E.originInfo(orc.uuid), { bleed: { dmg: "4", pool: "B", sub: "" } }); };
C.registerConditionRules();
const toAve = async () => { for (let k = 0; k < 4 && game.combat.combatant.actor !== ave; k++) { await endTurn(game.combat); await pause(420); } };
await toAve(); K.setting("autoTurns", false); K.setting("autoConditions", true); await put();
let n = all().length, hp = ave.system.totalDamage; await endTurn(game.combat); await pause(900);
let l = since(n); const w = words(l);
check("Turns off: Ave's turn ends, and Lingering and Pressed wait on one card", ave.system.totalDamage === hp && /Pressed/.test(names(ave)) && /Lingering/.test(names(ave)) && w.some(x => /Lingering$/.test(x)) && w.some(x => /Pressed 2 ends$/.test(x)) && new Set(jobs(l).map(x => x.m.id)).size === 1, [w, names(ave), ave.system.totalDamage]);
for (const x of jobs(l)) await click(x); await pause(200);
check("a click ends Pressed, and Lingering's damage gets its card", !/Pressed/.test(names(ave)) && since(n).some(m => m.getFlag?.(F, "ccDmg")), [names(ave), since(n).map(m => Object.keys(m.flags?.[F] ?? {}).join("+"))]);
await toAve(); K.setting("autoTurns", true); await put(); n = all().length; await endTurn(game.combat); await pause(900);
check("Turns on: Pressed is gone and the damage came, no line", !/Pressed/.test(names(ave)) && !jobs(since(n)).length && since(n).some(m => m.getFlag?.(F, "ccDmg")), [names(ave), words(since(n))]);
// ---- Escalation
const esc = a => a.system.escalation, cb = game.combat;
await ave.update({ "system.escalation": 1 }); await kae.update({ "system.escalation": 1 }); await cb.setFlag(F, "escRound", 0); cb.round = Math.max(2, cb.round);
K.setting("autoEscalation", false); n = all().length; await ES.gainForRound(cb); await ES.gainForRound(cb);
check("Escalation off: a new round asks once and raises nobody", esc(ave) === 1 && words(since(n)).join() === "Escalation +1", [esc(ave), words(since(n))]);
for (const x of jobs(since(n))) { await click(x); await click(x); }
check("the click raises everyone by 1, once", esc(ave) === 2 && esc(kae) === 2, [esc(ave), esc(kae)]);
K.setting("autoEscalation", true); await cb.setFlag(F, "escRound", 0); n = all().length; await ES.gainForRound(cb); check("on: it rises by itself", esc(ave) === 3 && !jobs(since(n)).length, esc(ave));
// ---- Zones
const fx = COND("Vulnerable") ?? COND("Pressed"), cells = []; for (let i = 19; i < 22; i++) for (let j = 9; j < 12; j++) cells.push([i, j]);
const T = await K.mod("template"), keyed = [...T.tokenCells({ x: 2000, y: 1000, width: 1, height: 1 })];
const zone = { name: "Hearthward", cells: keyed.map(c => (Array.isArray(c) ? c.join(",") : typeof c === "string" ? c : `${c.i},${c.j}`)), originDisposition: 1, originUuid: ave.uuid, inside: [{ row: "givesEffect", affects: "everyone", effect: { uuid: fx.uuid }, alsoOrigin: true }] };
const region = { id: "zr1", uuid: "Scene.x.Region.zr1", name: "Hearthward", flags: { twod12: { zone } }, getFlag: (s, k) => ({ zone })[k], levels: null, elevation: {} };
canvas.scene.regions = [region];
K.setting("autoZones", false); await Z.refreshZones(); n = all().length;
const goTo = async (a, x, y) => { a.token.x = x; a.token.y = y; await Z.refreshZones(); await pause(20); };
await goTo(kae, 2000, 1000); await goTo(kae, 2000, 1000);
check("Zones off: Kaela enters, nothing lands, and one line names her", !names(kae).includes(fx.name) && words(since(n)).length === 1 && words(since(n))[0].startsWith("Kaela") && /<b>Hearthward<\/b>:/.test(since(n)[0]?.content ?? ""), [words(since(n)), since(n)[0]?.content, names(kae)]);
for (const x of jobs(since(n))) await click(x); check("the click gives it", names(kae).includes(fx.name), names(kae));
await goTo(kae, 500, 500); check("she leaves and keeps it", names(kae).includes(fx.name), names(kae));
K.setting("autoZones", true); await Z.refreshZones(); check("on again: it goes, as she is outside", !names(kae).includes(fx.name), names(kae));
await goTo(kae, 2000, 1000); check("on: entering gives it by itself", names(kae).includes(fx.name) && words(since(n)).length === 1, names(kae));
// ---- a Dying creature's Check, and an area that heals at a turn's start
(await K.mod("down")).registerDownHooks?.(); K.setting("autoTurns", false); canvas.scene.regions = [];
await toAve(); await ave.createEmbeddedDocuments("ActiveEffect", [{ name: "Dying", statuses: ["dying"] }]); n = all().length; await endTurn(game.combat); await pause(900);
check("a Dying creature's Check waits too, and nothing was rolled", words(since(n)).some(x => /Body Check \(Dying\)$/.test(x)), words(since(n)));
const AF = await K.mod("areafx"), heal = { ...zone, name: "Consecrated Ground", inside: [{ row: "heals", affects: "everyone", alsoOrigin: true, amount: "3" }] };
canvas.scene.regions = [{ ...region, id: "zr2", flags: { twod12: { zone: heal } }, getFlag: (s, k) => ({ zone: heal })[k] }]; AF.forgetAreas(); kae.token.x = 2000; kae.token.y = 1000;
n = all().length; await BH.holdHeals({ token: kae.token, actor: kae, uuid: "x" });
check("an area's healing at a turn's start waits", words(since(n)).join() === "Kaela: Consecrated Ground", words(since(n)));
done();
