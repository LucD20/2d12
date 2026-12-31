// Run with: node tools/tests/run.mjs (or node tools/tests/t603.mjs)
// v0.0.900 (Lucas's checklist on v0.0.897): what a no-damage Save gives by itself, through the real use and the real Save; an Action's own terrain
// rule through the HUD's use; an Aura's outline that follows its token; a sheet's own theme as V14 reads it; Strained in the Speed's breakdown.
import { ash, check, src, done } from "./checklist/_ash.mjs";
const K = await ash(), A = K.ash;
const I = await K.mod("inline"), AX = await K.mod("actions"), M = await K.mod("move");

// the kit's dice all show one face, so every 2d12 was doubles (a Tier higher): here two dice differ
const Flat = globalThis.Roll; let turns = 0, low = 1;
globalThis.Roll = class extends Flat { async evaluate() { A.face = low + (++turns % 2); return super.evaluate(); } };

console.log("--- a Save's Tier gives its Effects and its text's");
const run = async (caster, action, target, dc, gate = "") => {
  const c = K.actor(caster), t = K.actor(target);
  if (gate) await K.give(c, gate, { origin: c });   // v0.0.936: a Gate's spells ask for that Gate active (Gate Spells)
  await K.learn(c, action);   // v0.0.937: Ragde knows two spells, not Stonebind
  await A.fight(c, t); A.turnOf(c); A.target(t);
  const n = K.messages.length;
  await AX.useAction(c, K.own(c, action, "action"), {}); await A.settle();
  const m = A.since(n).find(x => x.flags?.twod12?.saveCard);
  m.flags.twod12.saveCard.cfg.dc = dc;
  await I.saveRollAll(m); await A.settle();
  return { tier: m.flags.twod12.saveCard.rows[0].result?.tier, fx: t.effects.map(e => e.name), rounds: t.effects.map(e => e.flags?.twod12?.duration?.rounds ?? null) };
};
const a1 = await run("Ash Acolyte", "Anoint in Ash", "Thaugrim (level 1)", 60);
check("Anoint in Ash, a Tier 1: Anointed in Ash", a1.tier === 1 && a1.fx.join() === "Anointed in Ash", a1);
const s1 = await run("Ragde (level 1)", "Stonebind", "Ash Templar", 60, "Living Stone (Earth Gate)");
check("Stonebind, a Tier 1: Hindered and its Steadiness −2, 2 rounds each", s1.tier === 1 && s1.fx.length === 2 && s1.fx[0] === "Hindered" && /^Stonebind( |$)/.test(s1.fx[1]) && s1.rounds.every(r => r === 2), s1);
low = 9;
const s3 = await run("Ragde (level 1)", "Stonebind", "Ash Templar", 1, "Living Stone (Earth Gate)");
low = 1;
check("a Tier 3: nothing", s3.tier === 3 && s3.fx.length === 0, s3);
check("a Save Tier's Effects are given after a movement too (its button moves only)", I.saveTierChips("@Condition[prone]{Prone} and @Effect[X]{Y}. @Move[slid 1] then @Effect[Z]{W}").join() === "@Condition[prone],@Effect[X],@Effect[Z]");
const inl = src("module/inline.mjs");
check("one creature's Save, everyone's and the Resolve button share it", (inl.match(/await giveSaveTier\(/g) ?? []).length === 4 && /conds: saveTierChips\(/.test(inl));

console.log("--- Cuir Bouilli: the Evade used from the HUD knows its Action");
const evade = async armor => {
  const s = K.actor("Sylwen (level 1)");
  if (armor) { const [it] = await s.createEmbeddedDocuments("Item", [K.item(armor).toObject()]); await it.update({ "system.worn": true }); }
  const fight = await A.fight(s, K.actor("Orc Warrior")); A.turnOf(s);
  try { await AX.useAction(s, K.own(s, "Evade", "action"), {}); } catch (e) { if (!/append|addChild/.test(e.message)) throw e; }   // the kit has no page for the bar
  return fight.combatant.flags.twod12;
};
const worn = await evade("Cuir Bouilli"), bare = await evade("");
check("in it, the Evade's first square of Difficult Terrain is free (dt1)", worn.evadeMove > 0 && worn.ignoreTerrain === "dt1", worn);
check("without it, no terrain flag", bare.evadeMove > 0 && !["dt", "dt1", true].includes(bare.ignoreTerrain), bare);
check("the movement's Action is the item it came with", M.actionNameOf({ item: { name: "Evade" } }) === "Evade" && M.actionNameOf({}) === "");

console.log("--- an Aura's outline follows its token");
const au = src("module/aura.mjs");
check("on each frame, and a full redraw when it stops", /Hooks\.on\("refreshToken", followToken\)/.test(au) && /scheduleAuraDraw\(\);\s*\n\s*return true;/.test(au));
const AU = await K.mod("aura");
check("a token with no outline: nothing", AU.followToken({ id: "none", document: { x: 0, y: 0 } }) === false && AU.followToken(null) === false);

console.log("--- a sheet's own theme, Speed's breakdown");
const TH = await K.mod("theme"), app = { options: {}, document: { uuid: "Actor.x", getFlag: () => undefined } };
const had = foundry.applications.apps;
foundry.applications.apps = { DocumentSheetConfig: { getSheetThemeForDocument: d => (d.uuid === "Actor.x" ? "light" : "") } };
check("Foundry's own reader is asked first", TH.ownSheetTheme(app) === "light" && TH.sheetSchemeOf({ docTheme: TH.ownSheetTheme(app), applications: "dark" }) === "light");
check("no choice there: \"\"", TH.ownSheetTheme({ options: {}, document: { uuid: "Actor.y", getFlag: () => undefined } }) === "");
foundry.applications.apps = had;
check("Bloodied is −1 in the breakdown, as in the Speed", /name: "Bloodied", delta: -1/.test(src("module/speedmods.mjs")) && /bloodied: !!s.bloodied/.test(src("module/statbreak.mjs")));

console.log("--- a Mode's stamp opens the roll window (v0.0.903)");
const get = game.settings.get, skipOn = on => { game.settings.get = (s, k) => (k === "hudSkipDialog" ? on : get.call(game.settings, s, k)); };
skipOn(false); check("a click opens it, Shift rolls at once", !AX.rollsAtOnce(false) && AX.rollsAtOnce(true));
skipOn(true); check("with the setting on, the other way round", AX.rollsAtOnce(false) && !AX.rollsAtOnce(true));
game.settings.get = get;
check("the Art's card says only whether Shift was held", /skipDialog: rollsAtOnce\(o\.shift\)/.test(src("module/actions.mjs")) && /\{ shift: !!ev\.shiftKey \}/.test(src("module/artcard.mjs")));
done();
process.exit(process.exitCode ?? 0);
