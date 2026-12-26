// Run with: node tools/tests/run.mjs t739 (build the packs first)
// v0.1.FX (Effects review H10): what a use is reaches every reader that asks it. An Effect that lasts "until they use an Action of 2 AP or more" never
// ended (the ending wasn't told the AP), a Defense "against Actions of 2 AP or more" never counted, "[V] 1d6 less damage" with @value took nothing off.
// Each case beside its neighbour that says no.
import { homebrew } from "./_homebrew.mjs";
import { check, done } from "./checklist/_kit.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { aim } from "./checklist/_kit-chain.mjs";
import { fight, pause } from "./checklist/_b-table.mjs";

const H = await homebrew(), { K, R, rule } = H; await winKit();
const [B, D, Q, E, A, HK] = await Promise.all(["bonus", "defense", "rulequery", "effects", "actions", "hooks"].map(m => K.mod(m)));
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const me = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"); K.stage([me, 0, 0], [orc, 1, 0]);
const c = await fight(K, [me, orc]);
const V = (ap, o = {}) => [{ ap, t1: [], t2: [], t3: [], ...o }], base = { targets: "One creature", vs: "armor", distance: "6", traits: ["power", "ranged", "spell"], frequency: "atwill" };
const one = H.own(me, "action", "HB Spark", { ...base, versions: V(1) }), two = H.own(me, "action", "HB Blaze", { ...base, versions: V(2) });
const parry = H.own(me, "action", "HB Parry", { ...base, reaction: true, versions: V(1) });
const until = R.normEnds({ duration: { until: "endOfEncounter" } });
const lasting = async ends => { const [e] = await me.createEmbeddedDocuments("ActiveEffect", [{ name: "HB Focus", img: "x.svg", flags: { twod12: { ends: { ...until, ...R.normEnds(ends) }, rules: [] } } }]); return e; };
const use = async (item, tier = 2, opts = {}) => { aim(me, orc); await c.combatants.contents[0].setFlag("twod12", "ap", 9); await K.useWin(me, item, w => { w.st.forceTier = tier; K.press(w, K.rollButtons(w)[0]); }, opts); await pause(10); };
const there = e => me.effects.has(e.id), off = async e => { if (there(e)) await me.deleteEmbeddedDocuments("ActiveEffect", [e.id]); };

log("--- an ending that asks which Action");
for (const [words, ends, no, yes] of [
  ["until they use an Action of 2 AP or more", { theyUseAction: { when: [{ atLeast: ["action:ap", 2] }] } }, [one], [two]],
  ["until they use a Reaction", { theyUseAction: { when: ["action:reaction"] } }, [one], [parry, 2, { asReaction: true }]],
  ["until they roll a Critical", { theyRoll: { when: ["roll:critical"] } }, [one, 2], [one, 4]]
]) {
  check(`the check takes it: ${words}`, !H.issues({ rules: [], ends }).length, H.issues({ rules: [], ends }));
  const e = await lasting(ends); await use(...no); const kept = there(e); await use(...yes); check(`${words}: it stays after another one, and ends then`, kept && !there(e), { kept, there: there(e) }); await off(e);
}
{
  const s = async (from, traits = ["body", "__save"]) => { const e = await lasting({ theyRoll: { when: ["roll:save", "source:trait:spell"] } }); await B.expireOnUse(me, new Set(traits), new Set(), { rolled: true, from: new Set(from) }); const is = there(e); await off(e); return !is; };
  check("until they make a Save against a Spell: a Spell's Save ends it, a Strike's doesn't", (await s(["spell"])) && !(await s(["strike"])));
}

{
  // the Check of a card's chip carries its Action's name and traits (rollsource.mjs chipTraits) for "their next roll"; it is no second use of that Action
  const chip = (await K.mod("rollsource")).chipTraits("Check", { action: "hb-spark", actionOf: ["power", "ranged", "spell"] }, "mind");
  const stays = async ends => { const e = await lasting(ends); await B.expireOnUse(me, chip, new Set(), { rolled: true, rollOnly: true, tier: 2, crit: false }); const is = there(e); await off(e); return is; };
  check("the Check of a card's chip: \"until they use a [Spell] Action\" stays, \"until their next roll with that Action\" ends", (await stays({ theyUseAction: { when: ["action:trait:spell"] } })) && !(await stays({ theyRoll: { when: ["action:name:hb-spark"] } })));
  const calls = (await import("fs")).readFileSync(new URL("../../module/inline.mjs", import.meta.url), "utf8").match(/expireOnUse\(actor, [^\n]*?\{ rolled: true, rollOnly: true, /g) ?? [];
  check("every Save and Check says so (inline.mjs, its four rolls)", calls.length === 4, calls.length);
}

log("--- the target's numbers: against which Action");
const feature = H.own(orc, "feature", "HB Hide", { rules: [] }), holds = (r, ask) => { feature.system.rules = [r]; try { return ask(); } finally { feature.system.rules = []; } };
const big = [{ atLeast: ["action:ap", 2] }];
const dc = it => D.computeDC(it, orc, "", { kind: "weapon", mod: 1 }, me).effects.some(x => /HB Hide/.test(typeof x === "string" ? x : JSON.stringify(x)));
check("+1 Defense against Actions of 2 AP or more", holds(rule("stats", { stat: "defense", defense: "armor", amount: 1, countsAs: "increase", when: big }), () => dc(two) && !dc(one)));
const size = it => Q.sizeRankAgainst(orc, me, [...it.system.traits], { item: it }) - Number(orc.system.size ?? 3);
check("a Size Rank against Actions of 2 AP or more", holds(rule("stats", { stat: "sizeRank", amount: 1, when: big }), () => size(two) === 1 && size(one) === 0));
const mine = H.own(me, "feature", "HB Way", { rules: [] }), own = (r, ask) => { mine.system.rules = [r]; try { return ask(); } finally { mine.system.rules = []; } };
check("an Action of 2 AP or more may roll against another Defense", own(rule("changesAction", { what: "rollChoice", defense: "instinct", when: big }), () => HK.rollAgainstFor(me, two, [orc]).length === 1 && !HK.rollAgainstFor(me, one, [orc]).length));
check("an Action of 2 AP or more has more text", own(rule("changesAction", { what: "actionText", effectsText: "x", when: big }), () => A.talentModsFor(me, two).length === 1 && !A.talentModsFor(me, one).length));

log("--- the names in dice");
const fx = async (rules, value) => { const it = H.effect("HB Rage", rules, { hasValue: true }); return H.put(me, it, me, { value }); };
{
  const e = await fx([rule("rolls", { whoseRolls: "theirs", lessDamage: { dice: "(@value)d4" } })], 3);
  check('less damage "(@value)d4" with the value 3: 3d4', B.collectLessDamage(me, new Set(["spell"])).map(x => x.dice).join() === "3d4", B.collectLessDamage(me, new Set(["spell"]))); await off(e);
  const rolls = [], Old = globalThis.Roll; globalThis.Roll = class extends Old { constructor(f, d) { super(f, d); rolls.push(this.formula); } };   // the kit's dice total 0: what the roller is given
  const g = await fx([rule("stats", { stat: "guard", amount: "1d4 + @value" })], 4); globalThis.Roll = Old;
  check('a rolled Guard "1d4 + @value" with the value 4 rolls 1d4 + 4', rolls.join() === "1d4 + 4", rolls); await off(g);
}
const area = (amount, row = { row: "heals", affects: "allies" }) => H.issues({ zone: { size: 2, inside: [{ ...row, amount }] } });
check("an area's row reads who made it and who is inside", !area("1d6 + @origin.pow").length && !area("@target.body").length, area("1d6 + @origin.pow"));
for (const bad of ["(@value)d4", "1d6 + @cause.tier", "@self.pow", "1d6 + body"]) { const is = area(bad); check(`an area's row can't read ${bad}: said`, is.length === 1); log("  ", is[0] ?? "nothing said"); }
done();
