// foundry/tested-by-code.md, n991-second-fight (v0.0.991): Lucas's notes after the Kaela fight.
import { check, needsEyes, done, src } from "./_kit.mjs";
import { table } from "./_b-table.mjs";
const K = await table();
const HUD = await K.mod("hud"), M = await K.mod("moment"), P = await K.mod("pcsheet"), FU = await K.mod("freeuse"), RQ = await K.mod("inline");
// the HUD is drawn again once the slide is over
let end, n = 0; const slide = new Promise(r => { end = r; });
const p = HUD.redrawAfterSlide({ movementAnimationPromise: slide }, () => { n++; });
await Promise.resolve(); const before = n; end(); await p;
check("the HUD waits for the token to arrive, then draws once", before === 0 && n === 1, { before, n });
n = 0; await HUD.redrawAfterSlide({ movementAnimationPromise: Promise.reject(new Error("cut")) }, () => { n++; });
check("a slide cut short draws too", n === 1, n);
n = 0; await HUD.redrawAfterSlide({ movementAnimationPromise: null }, () => { n++; });
check("nothing slides: no second drawing", n === 0, n);
check("it is wired to the token's move", /redrawAfterSlide\(doc\.object\)/.test(src("module/hud.mjs")));
// a later card is not Rebuke's result
const dur = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), rebuke = K.item("Rebuke", "actions"), blood = orc.itemTypes.action.find(i => i.name === "Blood for Blood");
check("Rebuke rolls nothing; Blood for Blood gives an attack", M.neverRolls(rebuke) && !M.neverRolls(blood), [M.neverRolls(rebuke), M.neverRolls(blood)]);
for (const x of ["Opportunity Attack", "Snap Shot", "Slip Away", "Backhand"]) { const it = K.item(x, "actions"); if (it) check(`${x} still waits for its roll`, !M.neverRolls(it), it.system.versions); }
const st = noRoll => ({ done: true, resolvedAt: 1000, rows: [{ i: 0, state: "use", role: "attack", noRoll, actorUuid: dur.uuid, targetUuid: orc.uuid, out: { tier: 0 } }] });
const trip = { flags: { twod12: { action: { actorUuid: dur.uuid, tier: 1 } } } };
check("Durgan's Trip after Rebuke moves no Reactions message", M.lateTier(st(true), trip, 2000).length === 0 && M.lateTier(st(false), trip, 2000).length === 1);
// the weapon's menu
const w = dur.itemTypes.weapon.find(x => !x.system.traits.has("barehanded")); await w.update({ "system.wielded": true, "system.hands": 2, "system.hand": "" });
const m = P.handMenuModel(dur.itemTypes.weapon, "both");
check("the menu says Both hands and names the weapon's properties", m.sub === "Both hands" && m.props.length > 0 && m.props.every(x => x.word && x.ref), { sub: m.sub, props: m.props });
// Blood for Blood
const tag = FU.firstUseTag(blood.system.versions[0].effects), cfg = RQ.parseInline("Use", tag), axe = orc.itemTypes.action.find(i => i.name === cfg.target);
check("Blood for Blood's button is the orc's [Melee] Basic attack, with 1 Bane", !!axe?.system.basicAttack && axe.system.traits.has("melee") && cfg.bane === 1, cfg);
needsEyes("The properties' line in the weapon's menu, in both looks.");
done();
