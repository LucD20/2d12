// foundry/tested-by-code.md, n999-help-an-ally (v0.0.999, v0.1.0): Break Free and Stand on an ally within Reach; Rouse's rolls by themselves.
import { check, done } from "./_kit.mjs";
import { table, fight } from "./_b-table.mjs";
import { use } from "./_kit-chain.mjs";
const K = await table();
const MV = { ...(await K.mod("move")), ...(await K.mod("helpally")) }, RQ = await K.mod("rulequery"), FX = await K.mod("effects");
const dur = K.actor("Durgan (level 1)"), kae = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
K.place(dur, 10, 10); K.place(kae, 11, 10); K.place(orc, 10, 9);
await fight(K, [kae, dur, orc]);
const has = (a, b) => RQ.hasCore(a, b), HELD = "forcedMoveLock", PRONE = "lowPosture";
const tok = a => a.token.object, target = (...l) => { for (const t of [...game.user.targets]) t.setTarget(false); for (const a of l) tok(a).setTarget(true); };
const cond = (a, id, mod) => FX.applyCondition(id, [a], { until: "endOfEncounter", rounds: 1 }, { actorUuid: orc.uuid, ...(mod === undefined ? {} : { mod }) });
const rouse = K.own(kae, "Rouse", "action"), bf = K.own(kae, "Break Free", "action"), act = K.own(kae, "Interact", "action");
const clean = async () => { for (const a of [dur, kae, orc]) { await MV.endCore(a, HELD); await MV.endCore(a, PRONE); } };
const go = async (tier, item = bf) => { try { return await use(K, kae, item, { tier }); } catch (e) { return { error: String(e?.stack ?? e).slice(0, 400), windows: 0 }; } };

// ---- Break Free on an ally
await cond(dur, "immobilized", 5);
check("Durgan is held; the Action DC is 16", has(dur, HELD) && MV.heldDc(dur) === 16, MV.heldDc(dur));
target(dur);
check("the sheet and the HUD light Kaela's Break Free for him", MV.allyToHelp(kae, a => has(a, HELD)));
let r = await go(1);
check("it rolls against the DC of what holds Durgan", r.windows === 1 && (r.inp?.creatures?.[0]?.dc ?? r.inp?.dc) === 16, r.error ?? { w: r.windows, c: r.inp?.creatures, dc: r.inp?.dc });
check("Tier 1: he stays Immobilized", has(dur, HELD));
r = await go(2);
check("Tier 2: he is free", !has(dur, HELD), r.error);

// ---- never for an enemy or out of Reach; the user's own as before
await cond(orc, "immobilized", 5); target(orc);
check("a held enemy isn't an ally to help", MV.helpedAlly(tok(kae), game.user.targets, a => has(a, HELD)) === null);
await cond(kae, "immobilized", 2); r = await go(2);
check("with the orc targeted, the roll takes no target and no Defense of the orc", r.inp?.self === true && r.inp?.creatures?.[0]?.dc === 13, { self: r.inp?.self, c: r.inp?.creatures });
check("with the orc targeted, Kaela frees herself, not the orc", !has(kae, HELD) && has(orc, HELD), r.error);
await clean(); await cond(dur, "immobilized", 5); K.place(kae, 14, 10); target(dur);
r = await go(2);
check("Durgan out of Reach: refused, he stays held", r.windows === 0 && !r.error && has(dur, HELD), r.error ?? r.windows);
K.place(kae, 11, 10); await clean();

// ---- both held: the targeted ally goes first; no target, the user
await cond(dur, "immobilized", 5); await cond(kae, "immobilized", 2); target();
await go(2); check("no target: her own", !has(kae, HELD) && has(dur, HELD));
await clean();

// ---- Stand on an ally (v0.1.0; it was Interact)
const stand = K.own(kae, "Stand", "action");
await cond(dur, "prone"); target(dur);
let asked = 0; globalThis.__twod12Pick = () => { asked++; return true; };
await go(2, act); check("Interact no longer helps up: nothing is asked", asked === 0 && has(dur, PRONE), asked);
r = await go(2, stand); check("Stand with him targeted: no longer Prone", !has(dur, PRONE), r.error);
await cond(orc, "prone"); await cond(kae, "prone"); target(orc);
r = await go(2, stand); check("with the orc targeted, only Kaela stands", !has(kae, PRONE) && has(orc, PRONE), r.error);
await clean(); await cond(dur, "prone"); K.place(kae, 14, 10); target(dur); await go(2, stand); check("out of Reach: he stays Prone", has(dur, PRONE)); K.place(kae, 11, 10); await clean();
delete globalThis.__twod12Pick;

// ---- Rouse
check("no creature has Aid any more", !K.own(kae, "Aid", "action") && !!rouse);
const vs = a => [...a.effects].filter(e => e.getFlag("twod12", "slug") === "vulnerable"), val = a => vs(a).map(e => Number(e.getFlag("twod12", "value"))), daunted = a => [...a.effects].some(e => e.getFlag("twod12", "slug") === "daunted");
const give = (a, id, mod, value = null, dur = { until: "endOfEncounter", rounds: 1 }) => FX.applyCondition(id, [a], dur, { actorUuid: orc.uuid, mod }, value);
check("easedTo: Tier 1 nothing; Tier 2 one lower, or ended with no value; Tier 3 ended", MV.easedTo(2, 1) === null && MV.easedTo(2, 2) === 1 && MV.easedTo(1, 2) === 0 && MV.easedTo(3, 3) === 0 && MV.easedTo(undefined, 2) === 0);
const rousing = async (ap, tier) => { target(dur); K.messages.length; try { return await use(K, kae, rouse, { tier, opts: { free: false }, state: st => { if ("ap" in st) st.ap = ap; const n = rouse.system.versions.findIndex(x => x.ap === ap); if ("version" in st) st.version = n; if ("vi" in st) st.vi = n; } }); } catch (e) { return { error: String(e?.stack ?? e).slice(0, 400) }; } };
await give(dur, "vulnerable", 4, 2);
check("the Vulnerable keeps its Action DC (11 + 4)", MV.easeDc(MV.easable(dur, "vulnerable")) === 15);
await MV.easeAll(dur, "vulnerable", 1); check("Tier 1: still 2", val(dur).join() === "2", val(dur));
await MV.easeAll(dur, "vulnerable", 2); check("Tier 2: 1", val(dur).join() === "1" && /1$/.test(vs(dur)[0].name), [val(dur), vs(dur)[0]?.name]);
await MV.easeAll(dur, "vulnerable", 2); check("Tier 2 again: ended", !vs(dur).length);
await give(dur, "daunted", 3); check("Daunted keeps its Action DC (14)", MV.easeDc(MV.easable(dur, "daunted")) === 14);
await MV.easeAll(dur, "daunted", 2); check("Tier 2 ends Daunted", !daunted(dur));
await FX.applyCondition("grabbed", [dur], { until: "endOfEncounter", rounds: 1 }, { actorUuid: orc.uuid, mod: 2 });
check("a Grabbed's Vulnerable can't be eased", vs(dur).length === 1 && MV.easable(dur, "vulnerable").length === 0, vs(dur).length);
await clean(); const wipe = () => dur.deleteEmbeddedDocuments("ActiveEffect", [...dur.effects].map(e => e.id)); await wipe();
await give(dur, "vulnerable", 4, 2); await give(dur, "daunted", 3); target(dur);
Roll.fromTerms ??= () => ({ total: 0 });   // the kit has no joined roll for the chat
// The roll windows open by themselves: read, then answered with a Modifier that gives a Tier 3 (add 60) or closed (no)
const CW = await K.mod("checkwindow"), asked2 = []; let say = 60; const oldRender = CW.CheckRollWindow.prototype.render;
CW.CheckRollWindow.prototype.render = function () { asked2.push({ dc: this.st.dc, title: this.st.title, attr: this.st.attrKey }); this.resolve(say === null ? null : { dc: this.st.dc, boons: 0, banes: 0, mod: say, fx: [] }); return this; };
await rousing(1, 2);
const best = (Number(kae.system.attributes.mind) || 0) > (Number(kae.system.attributes.appeal) || 0) ? "mind" : "appeal";
check("Rouse, 1 AP: one roll opens by itself, Daunted's, her higher Attribute, DC 14", asked2.length === 1 && asked2[0].dc === 14 && asked2[0].attr === best && /Daunted/.test(asked2[0].title), asked2);
check("it ends Daunted; Vulnerable stays 2; he is Quickened", !daunted(dur) && val(dur).join() === "2" && [...dur.effects].some(e => /^Quickened 1/.test(e.name)), [...dur.effects].map(e => e.name));
await give(dur, "daunted", 3); asked2.length = 0; await rousing(2, 2);
check("2 AP: both rolls, DC 14 and 15; both end", asked2.map(x => x.dc).sort().join() === "14,15" && !daunted(dur) && !vs(dur).length, [asked2, [...dur.effects].map(e => e.name)]);
await give(dur, "vulnerable", 4, 2); asked2.length = 0; say = null; await rousing(2, 2); check("the window closed: nothing changes", asked2.length === 1 && val(dur).join() === "2", asked2);
await wipe(); asked2.length = 0; await rousing(2, 2); check("neither condition: no roll", !asked2.length, asked2);
CW.CheckRollWindow.prototype.render = oldRender;
const v = rouse?.system.versions ?? [];
check("Rouse: 1 AP and 2 AP, both Quickened 1; Appeal or Mind; the rolls ease Daunted, and Vulnerable at 2 AP only", v.map(x => x.ap).join() === "1,2" && v.every(x => /quickened\|value:1/.test(x.effects)) && /@Check\[mind\|roll:action\|eases:vulnerable\]/.test(v[1].effects) && !/eases/.test(v[0].effects) && /@Check\[appeal\|roll:action\|eases:daunted\]/.test(rouse.system.special) && !rouse.system.traits.has?.("instinct"), v.map(x => x.effects));
done();
