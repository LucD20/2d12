// foundry/tested-by-code.md, fx10-cards (v0.1.FX, the Effects review): the cards whose behaviour the review changed. (Do / Expect: see foundry/tested-by-code.md.)
import { check, note, done } from "./_kit.mjs";
import { homebrew } from "../_homebrew.mjs";
import { winKit } from "./_d-window.mjs";
import { fight, endTurn, pause } from "./_b-table.mjs";
import { aim } from "./_kit-chain.mjs";
const H = await homebrew(), { K, E } = H; await winKit();
(await K.mod("mapfacts")).registerMapFacts();
const [TR, CD, RQ, A] = await Promise.all(["trail", "ccdamage", "rulequery", "actions"].map(m => K.mod(m)));
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const scene = async (...names) => { const as = names.map(n => K.actor(n)); K.stage(...as.map((a, i) => [a, i, 0])); return [...as, await fight(K, as)]; };
const cbOf = (c, a) => c.combatants.contents.find(x => x.actor === a), left = e => Number(e.getFlag("twod12", "remaining") ?? e.getFlag("twod12", "duration").rounds);

// ---- Cinder Stride's Trail
{
  const [ragde, , c] = await scene("Ragde (level 1)", "Orc Warrior"), cb = cbOf(c, ragde), trail = K.item("Cinder Stride (Trail)", "effects"), made = [];
  cb.token.object = ragde.token.object;
  K.scene.createEmbeddedDocuments = async (kind, list) => { made.push(...list.map(d => ({ kind, ...d }))); return list.map((d, i) => ({ id: `r${i}`, ...d, getFlag: (s, k) => d.flags?.[s]?.[k] })); };
  await cb.setFlag("twod12", "trail", { fx: trail.uuid, name: "Cinder Stride", tokenId: ragde.token.id, w: 1, h: 1, steps: [{ i: 0, j: 3 }, { i: 0, j: 4 }, { i: 0, j: 5 }] });
  await TR.finishTrail(cb);
  check("Cinder Stride leaves its Trail: one area, 2 rounds", made.length === 1 && made[0].kind === "Region" && made[0].flags.twod12.duration.rounds === 2, made.map(m => m.flags?.twod12));
}
// ---- an Effect in rounds, when who gave it leaves the fight
{
  const step = K.item("Crooked Step (2 rounds)", "effects"), ends = async gone => {
    const [tirza, orc, dur, c] = await scene("Tirza (level 1)", "Orc Warrior", "Durgan (level 1)"); await H.put(orc, step, tirza); const e = orc.effects.find(x => /Crooked Step/.test(x.name));
    if (!e) return "not given";
    await endTurn(c); if (gone) { cbOf(c, tirza).defeated = true; }
    const seen = []; for (let i = 0; i < 9 && orc.effects.has(e.id); i++) { await endTurn(c); seen.push(orc.effects.has(e.id) ? left(e) : "over"); } void dur; return seen.join(" ");
  };
  const lives = await ends(false), falls = await ends(true);
  check("Crooked Step (2 rounds) runs out, and as soon when Tirza is Defeated", /over$/.test(lives) && lives === falls, { lives, falls });
}
// ---- Cinder Mantle from two casters
{
  const [orc, weak, strong] = await scene("Durgan (level 1)", "Tirza (level 1)", "Kaela (level 1)"), mantle = K.item("Cinder Mantle", "effects"); weak.system.powerMod = 1; strong.system.powerMod = 4;
  for (const list of [[weak, strong], [strong, weak]]) { for (const o of list) await H.put(orc, mantle, o); const fire = CD.dmgModsOf(orc).resist.Fi; check(`Cinder Mantle from ${list.map(a => (a === weak ? "Power 1" : "Power 4")).join(", then ")}: Resist Fire 6`, fire === 6, fire); for (const e of [...orc.effects]) await e.delete(); }
}
// ---- Follow-Through's bonus, for the creature it is about, with two targets
{
  const [th, orc, two, c] = await scene("Thaugrim (level 1)", "Orc Warrior", "Orc Warrior"); for (const x of c.combatants) await x.setFlag("twod12", "ap", 9);
  K.place(two, 0, 1);
  await H.put(th, K.item("Follow-Through (Boon)", "effects"), th); const e = th.effects.find(x => /Follow-Through/.test(x.name)); await e.setFlag("twod12", "aimUuid", orc.uuid);
  const sweep = H.own(th, "action", "HB Sweep", { targets: "Up to 2 creatures", vs: "armor", distance: "Weapon", frequency: "atwill", traits: ["melee", "strike", "weapon"], versions: [{ ap: 1, t1: [], t2: [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice: "4", useAt: false, subtype: "Sl" }], t3: [] }] });
  aim(th, orc, two); const { msgs } = await K.useWin(th, sweep, w => { w.st.forceTier = 2; K.press(w, K.rollButtons(w)[0]); }); await pause(20);
  const msg = msgs.find(m => m.flags.twod12?.action); await A.rollDamage(msg); const cc = game.messages.get(msg.id).flags.twod12.ccDmg;
  const of = a => { const r = cc.rows.find(x => [a.token?.document?.uuid, a.token?.uuid].includes(x.uuid) || globalThis.fromUuidSync(x.uuid)?.actor === a); return cc.groups[r.g].comps.filter(x => !x.hidden).map(x => x.formula).join(" + "); };
  check("both on Tier 2: 1d4! more on the one Follow-Through is about, not on the other", /1d4/.test(of(orc)) && !/1d4/.test(of(two)), [of(orc), of(two)]);
}
note("Homebrew rules are tests t670 to t751.");
done();
