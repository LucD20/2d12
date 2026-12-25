// foundry/tested-by-code.md, n999-help-an-ally (v0.0.999): Break Free on an ally within Reach; Interact helps a Prone ally up; Rouse's two Versions.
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

// ---- Interact
const helps = a => MV.helpedAlly(tok(kae), game.user.targets, x => has(x, PRONE));
await cond(dur, "prone"); target(dur);
check("Interact finds the Prone ally", helps()?.actor === dur);
let asked = 0; globalThis.__twod12Pick = () => { asked++; return true; };
r = await go(null, act); check("used, it asks once and he is no longer Prone", asked === 1 && !has(dur, PRONE), r.error ?? asked);
await cond(orc, "prone"); target(orc); check("a Prone enemy isn't offered", helps() === null);
await go(null, act); check("and nothing is asked for her", asked === 1 && has(orc, PRONE), asked); delete globalThis.__twod12Pick;

// ---- Rouse
check("no creature has Aid any more", !K.own(kae, "Aid", "action") && !!rouse);
const v = rouse?.system.versions ?? [];
check("Rouse: 1 AP and 2 AP, both give Quickened 1; the 2 AP one has the rolls against Vulnerable", v.map(x => x.ap).join() === "1,2" && v.every(x => /quickened\|value:1/.test(x.effects)) && /Vulnerable/.test(v[1].effects) && /@Check\[appeal\|roll:action\]/.test(v[1].effects) && !/Vulnerable/.test(v[0].effects), v.map(x => x.effects));
done();
