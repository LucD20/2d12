// Run with: node tools/tests/run.mjs t720
// v0.1.FX (the Effects review; Builder 1 found it): a Boon, a Bane, Empowered or extra damage "with Actions of 2 AP or more" (action:ap in a roll's
// rule). The roll window never knew the AP, so the check accepted the rule and it never counted. Now each Version has its own lines, and choosing
// another Version shows that one's. Homebrew Actions with a 1 AP and a 2 AP Version, used in the real window.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit, buttonsOf } from "./checklist/_d-window.mjs";
import { aim } from "./checklist/_kit-chain.mjs";
import { fight, pause } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R } = H, A = await K.mod("actions"), RD = await K.mod("rolldlg"), AC = await K.mod("actioncard"); await winKit();
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const base = { targets: "One creature", vs: "armor", distance: "6", frequency: "atwill" }, dmg = (dice, subtype) => [{ pool: "B", useW: false, wCount: 1, useD: false, dCount: 1, dice, useAt: false, subtype }], V = (ap, d) => ({ ap, t1: [], t2: d, t3: d });
const until = { ends: R.normEnds({ duration: { until: "endOfEncounter" } }) }, two = { atLeast: ["action:ap", 2] };
const bb = (when, o = {}) => H.rule("rolls", { whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when, ...o });
const scene = async (rules, { them = false } = {}) => {
  const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), other = K.actor("Orc Warrior");
  K.stage([me, 0, 0], [orc, 1, 0], [other, 0, 1]);
  for (const r of rules) { const bad = R.ruleIssues(r, { host: "effect" }); if (bad.length) check(`the check accepts ${JSON.stringify(r)}`, false, bad); }
  if (rules.length) await H.put(them ? orc : me, H.effect("HB Rule", rules, until), them ? me : orc);
  for (const w of me.itemTypes.weapon) w.system.wielded = false;
  const ember = H.own(me, "action", "HB Ember", { ...base, traits: ["power", "ranged", "spell"], versions: [V(1, dmg("4", "Fi")), V(2, dmg("6", "Fi"))] });
  const dirk = H.own(me, "weapon", "HB Dirk", { ...structuredClone(K.item("Dirk", "weapons").system), wielded: true }), axe = H.own(me, "weapon", "HB Dirk 2", { ...structuredClone(K.item("Dirk", "weapons").system), wielded: true });
  const cut = H.own(me, "action", "HB Cut", { ...base, traits: ["melee", "strike", "weapon"], distance: "Weapon", versions: [V(1, dmg("4", "Pi")), V(2, dmg("6", "Pi"))] });
  await fight(K, [me, orc, other]);
  return { me, orc, other, ember, cut, dirk, axe };
};
const ver = (w, ap) => K.press(w, buttonsOf(K.winHtml(w)).find(b => b.dataset.act === "ver" && Number(b.dataset.ap) === ap));
const lines = w => (w.inp.chips ?? []).filter(c => c.label.startsWith("HB Rule") || String(c.srcName ?? "").startsWith("HB Rule")), said = w => lines(w).map(c => (RD.chipOn(c, w.st) ? "on" : "off")).join() || "-";
const use = async (s, item, at, during, opts = {}) => {
  await game.combat.combatants.contents[0].setFlag("twod12", "ap", 9); aim(s.me, ...[at].flat());
  const r = await K.useWin(s.me, item, w => { w.st.forceTier = 2; during(w); K.press(w, K.rollButtons(w)[0]); }, opts); await pause(20);
  return r.msgs.find(m => m.flags.twod12?.action);
};
/** The Boons HB Rule gave this roll, from the card: "shared", or the creatures it counted against. */
const boons = m => { const rd = m.flags.twod12.rd, has = l => l.some(b => b.name.startsWith("HB Rule")); return [...(has(rd.shared.boons) ? ["shared"] : []), ...rd.creatures.filter(c => has(c.boons)).map(c => c.uuid)].join() || "-"; };

console.log("--- the lines of each Version");
for (const [label, when, want] of [["2 AP or more", [two], "off on"], ["not 2 AP or more", [{ not: two }], "on off"], ["1 AP", [{ equals: ["action:ap", 1] }], "on off"]]) {
  const s = await scene([bb(when)]), seen = [];
  const m2 = await use(s, s.ember, s.orc, w => { seen.push(said(w)); ver(w, 2); seen.push(said(w)); }), m1 = await use(s, s.ember, s.orc, w => { ver(w, 2); ver(w, 1); });
  check(`1 Boon with Actions of ${label}: at 1 AP, at 2 AP`, seen.join(" ") === want, seen);
  check("... and the rolls count it so", [m1, m2].map(m => (boons(m) === "shared" ? "on" : "off")).join(" ") === want, [m1, m2].map(boons));
}
{
  const s = await scene([bb([two])]); let why = "", hand = "";
  const m = await use(s, s.ember, s.orc, w => { why = lines(w)[0].why; K.press(w, { dataset: { act: "chip", id: lines(w)[0].id } }); hand = said(w); ver(w, 2); hand += ` ${said(w)}`; ver(w, 1); hand += ` ${said(w)}`; });
  check("the line that doesn't count says why, and one switched on by hand stays on", why === "only their Rolls of 2 AP or more" && hand === "on on on" && boons(m) === "shared", [why, hand]);
  const q = await use(s, s.ember, s.orc, () => {}, { rdState: { ap: 2 } }), k = (await K.useWin(s.me, s.ember, null, { rdState: { ap: 2 }, skipDialog: true })).msgs.find(x => x.flags.twod12?.action);
  check("opened on its 2 AP Version (the HUD's button): it counts; with no window too", boons(q) === "shared" && boons(k) === "shared", [boons(q), boons(k)]);
}

console.log("--- the target's rule, several targets");
{
  const s = await scene([bb([two], { whoseRolls: "againstThem" })], { them: true });
  check("Rolls against them, Actions of 2 AP or more: at 2 AP", boons(await use(s, s.ember, s.orc, w => ver(w, 2))) === s.orc.uuid);
  check("... at 1 AP: none", boons(await use(s, s.ember, s.orc, () => {})) === "-");
  check("... two targets: against that one", boons(await use(s, s.ember, [s.orc, s.other], w => ver(w, 2))) === s.orc.uuid);
}

console.log("--- Empowered and the extra damage");
{
  const s = await scene([H.rule("rolls", { whoseRolls: "theirs", empowered: { amount: 1 }, when: [two] })]);
  const a = await use(s, s.ember, s.orc, w => ver(w, 2)), b = await use(s, s.ember, s.orc, () => {});
  check("Empowered: at 2 AP, not at 1", !!a.flags.twod12.action.empowered && !b.flags.twod12.action.empowered);
  const x = await scene([H.rule("rolls", { whoseRolls: "theirs", extraDamage: [{ dice: "1d6", pool: "B", tiers: [1, 2, 3] }], when: [two] })]), dealt = m => (m.flags.twod12.action.bonuses ?? []).map(z => z.dmg).join() || "-";
  let seen = [];
  const c = await use(x, x.ember, x.orc, w => { seen.push(said(w)); ver(w, 2); seen.push(said(w)); }), d = await use(x, x.ember, x.orc, w => { ver(w, 2); K.press(w, { dataset: { act: "chip", id: lines(w)[0].id } }); });
  check("an extra 1d6: off, then on at 2 AP, dealt; unticked there, left out", seen.join(" ") === "off on" && dealt(c) === "1d6" && dealt(d) === "-", [seen, dealt(c), dealt(d)]);
}

console.log("--- two weapons held, the card, another target");
{
  const cols = [], l = await scene([bb([two, "weapon:property:light"])]); l.axe.system.traits = new Set([...l.axe.system.traits].filter(k => k !== "light"));
  const read = w => w.inp.dual.weapons.map(x => (x.mods ?? []).filter(c => c.label.startsWith("HB Rule")).length).join("/");
  await use(l, l.cut, l.orc, w => { cols.push(read(w)); ver(w, 2); cols.push(read(w)); ver(w, 1); cols.push(read(w)); }, { dual: [l.dirk.id, l.axe.id] });
  check("two weapons, with a Light one of 2 AP or more: under the Light one's column, at 2 AP alone", cols.join(" ") === "0/0 1/0 0/0", cols);
}
{
  const s = await scene([bb([two])]), one = H.own(s.me, "action", "HB Hex", { ...base, traits: ["power", "ranged", "spell"], versions: [V(2, dmg("4", "Fi"))] });
  const strip = it => AC.rollStripSources(s.me, it).chips.filter(c => /HB Rule/.test(c.label)).map(c => c.applies).join() || "-";
  check("the card's Your roll line: a card with one Version, 2 AP: it counts", strip(one) === "true", strip(one));
}
{
  const s = await scene([bb([two], { whoseRolls: "againstThem" })], { them: true }), had = async ap => {
    const m = await use(s, s.ember, s.other, w => ver(w, ap)); aim(s.me, s.orc); await A.retargetAction(m); await pause(20);
    return JSON.stringify(game.messages.get(m.id).flags.twod12.cc).includes("HB Rule");
  };
  check("the card's Retarget onto it: a 2 AP roll counts its rule, a 1 AP roll doesn't", (await had(2)) && !(await had(1)));
}
done();
