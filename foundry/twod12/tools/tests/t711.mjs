// Run with: node tools/tests/run.mjs t711
// v0.1.FX (the Effects review, R3, C7, M2, H1): "when it deals damage, that creature gains..." and "when it takes damage, it gains..." read the whole
// `when`. Before, only a damage type, a pool and a Tag were read: "only from a [Strike]", "against a Bloodied creature", an "or" or a "not" gave the
// Effect whatever happened. The Effect also comes with its value and with the Action that dealt the damage. Played as an Action's card deals it.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { pause } from "./checklist/_b-table.mjs";
const H = await homebrew(), { K, R, E } = H; await winKit();
const CD = await K.mod("ccdamage"), X = await K.mod("fxsheet");
(await K.mod("mapfacts")).registerMapFacts();
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const ember = H.effect("HB Ember", []), rage = H.effect("HB Rage", [], { hasValue: true }), ref = it => ({ uuid: it.uuid, name: it.name });
const has = (a, it) => a.effects.filter(e => e.flags.twod12.effectUuid === it.uuid);
const STRIKE = { strike: true, traits: ["melee", "strike", "weapon"] }, SPELL = { strike: false, traits: ["fire", "power", "spell", "__path:Fire"] };
/** A dealer with one rule at the damage moment (or a taker's: `on`), an orc hit for this damage: did the orc gain the Effect? */
const played = async (when, comps, how = STRIKE, o = {}) => {
  const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
  K.stage([me, 0, 0], [orc, o.far ?? 1, 0]); K.combat(me, orc); game.combat.started = true;
  const fx = o.fx ?? ember, rule = H.rule(o.type ?? "atMoment", { moment: "damage", ...(o.type ? {} : { does: "givesEffect" }), effect: ref(fx), when, ...(o.keys ?? {}) });
  const bad = R.ruleIssues(rule, { host: "feature" }); if (bad.length) check(`the check accepts ${JSON.stringify(when)}`, false, bad);
  H.own(o.on === "orc" ? orc : me, "feature", "HB Rule", { rules: [rule] });
  if (o.bloodied) await K.hurt(orc, "bloodied");
  if (o.tag) await orc.update({ "system.tags": [o.tag] });
  const msg = await CD.postCcDamage({ actor: me, title: "HB Hit", groups: [{ tier: o.tier ?? 2, comps: comps.map(([sub, total, pool = "B"]) => ({ pool, sub, total })), fx: [], riders: [] }], targets: [{ uuid: orc.token.uuid, name: orc.name, tier: o.tier ?? 2, g: 0 }], originUuid: me.uuid, ap: 2, ...how });
  await CD.ccDamageClick("ccApply", { dataset: { row: 0, factor: 1 } }, msg); await pause(5);
  return { got: has(orc, fx), me, orc, msg };
};
const ME = "user:is:self", says = async (label, want, ...a) => { const { got } = await played(...a); check(label, !!got.length === want, got.length); };
const SL = [["Sl", 5]], FI = [["Fi", 5]];

console.log("--- each term counts");
await says("only from a [Strike]: a Strike, yes", true, [ME, "source:trait:strike"], SL);
await says("... a spell, no", false, [ME, "source:trait:strike"], SL, SPELL);
await says("not from a [Strike]: a Strike, no", false, [ME, { not: "source:trait:strike" }], SL);
await says("from a Fire spell, by its Path: yes", true, [ME, "source:path:fire"], FI, SPELL);
await says("... a Strike, no", false, [ME, "source:path:fire"], SL);
await says("to a Bloodied creature: it is, yes", true, [ME, "target:bloodied"], SL, STRIKE, { bloodied: true });
await says("... it isn't, no", false, [ME, "target:bloodied"], [["Sl", 1]]);
await says("Fire or Cold: Fire, yes", true, [ME, { or: ["damage:subtype:fire", "damage:subtype:cold"] }], FI);
await says("... Slashing, no", false, [ME, { or: ["damage:subtype:fire", "damage:subtype:cold"] }], SL);
await says("anything but Fire: Fire, no", false, [ME, { not: "damage:subtype:fire" }], FI);
await says("to a creature that isn't undead: an undead, no", false, [ME, { not: "target:tag:undead" }], SL, STRIKE, { tag: "undead" });
await says("... the orc, yes", true, [ME, { not: "target:tag:undead" }], SL);
await says("on a Tier 3: a Tier 3, yes", true, [ME, { equals: ["source:tier", 3] }], SL, STRIKE, { tier: 3 });
await says("... a Tier 2, no", false, [ME, { equals: ["source:tier", 3] }], SL);
await says("Resolve damage: Vigor, no", false, [ME, "damage:pool:resolve"], SL);
await says("... Resolve, yes", true, [ME, "damage:pool:resolve"], [["Ps", 5, "M"]]);
await says("an enemy: yes", true, [ME, "target:enemy"], SL);
await says("an ally: no", false, [ME, "target:ally"], SL);
await says("adjacent: yes", true, [ME, { atMost: ["target:distance", 1] }], SL);
await says("... 4 squares away, no", false, [ME, { atMost: ["target:distance", 1] }], SL, STRIKE, { far: 4 });

console.log("--- the damage it takes");
await says("its own rule, from a [Strike]: yes", true, ["target:is:self", "source:trait:strike"], SL, STRIKE, { on: "orc" });
await says("... a spell, no", false, ["target:is:self", "source:trait:strike"], SL, SPELL, { on: "orc" });
await says("while it is Bloodied: it isn't, no", false, ["target:is:self", "self:bloodied"], [["Sl", 1]], STRIKE, { on: "orc" });
await says("a rule about the damage it deals doesn't answer the damage it takes", false, [ME], SL, STRIKE, { on: "orc" });
await says("nor the other way around", false, ["target:is:self"], SL);

console.log("--- the value and the cause");
{
  const three = { how: "raiseTo", amount: 3 };
  const { got, me } = await played([ME], SL, STRIKE, { fx: rage, keys: { effectValue: three }, tier: 3 }), c = got[0]?.flags.twod12;
  check("a value of 3 arrives as 3", c?.value === 3, c?.value);
  check("with the Action, its Tier, AP and traits", c?.cause?.actionName === "HB Hit" && c.cause.tier === 3 && c.cause.ap === 2 && c.cause.traits.includes("strike"), c?.cause);
  check("from who dealt it", got[0]?.origin === me.uuid, got[0]?.origin);
  check("the chat says the value", K.messages.some(m => /gains <b>HB Rage 3</.test(m.content)));
  const g = await played(["damage:subtype:holy"], [["Ho", 5]], STRIKE, { type: "grants", fx: rage, keys: { effectValue: three } });
  check("a grant of it too", g.got[0]?.flags.twod12.value === 3, g.got[0]?.flags.twod12.value);
  const none = await played([ME], SL, STRIKE, { fx: rage });
  check("no value said: 1, as before", none.got[0]?.flags.twod12.value === 1, none.got[0]?.flags.twod12.value);
}

console.log("--- before the roll: what may happen (triggers.mjs triggerNotices, as actions.mjs asks it for a Fire Bolt)");
{
  const T = await K.mod("triggers"), me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); K.stage([me, 0, 0], [orc, 5, 0]);
  const f = H.own(me, "feature", "HB Rule", { rules: [] });
  const chip = when => { f.system.rules = [H.rule("atMoment", { moment: "damage", does: "givesEffect", effect: ref(ember), when })]; return T.triggerNotices(me, [orc], new Set(["Fi"]), new Set(["power", "ranged", "spell", "strike", "__action"])).map(n => n.text).join() === "HB Rule"; };
  check("Fire damage: said", chip([ME, "damage:subtype:fire"]));
  check("Cold damage: not", !chip([ME, "damage:subtype:cold"]));
  check("on a Tier 3, not rolled yet: said", chip([ME, { equals: ["source:tier", 3] }]));
  check("only from a [Melee] Action: not", !chip([ME, "source:trait:melee"]));
  check("Resolve damage, not known yet: said", chip([ME, "damage:pool:resolve"]));
}

console.log("--- the editor's save");
{
  /** The rule after "only from the Action itself" is added to it in the editor (fxsheet.mjs wireFxTab: its "+ Add", which saves). */
  const saved = async when => {
    const rule = H.rule("atMoment", { moment: "damage", does: "givesEffect", effect: ref(ember), when }), on = {}; let upd = null;
    const tab = { dataset: { host: "effect" }, addEventListener: (n, f) => { on[n] ??= f; }, contains: () => true, querySelector: () => null, querySelectorAll: () => [] };
    const sheet = { _fr: { sel: rule.id, own: false, names: {} }, item: { system: { rules: [rule], ends: {} }, update: async u => { upd = u; } }, render() {} };
    X.wireFxTab(sheet, { querySelector: () => tab });
    const b = { dataset: { fr: "addfam", fam: "source:direct" }, closest: () => b };
    await on.click({ target: b, preventDefault() {} });
    return upd?.["system.rules"]?.[0]?.when ?? [];
  };
  const taken = await saved(["target:is:self", "damage:subtype:fire"]), dealt = await saved(["damage:subtype:fire"]);
  check("a rule about the damage it takes stays so (Anointed in Ash)", taken.includes("source:direct") && taken.includes("target:is:self") && !taken.includes("user:is:self"), taken);
  check("one that doesn't say whose is its own", dealt.includes("source:direct") && dealt.includes("user:is:self"), dealt);
}
done();
