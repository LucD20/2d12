// Run with: node tools/tests/run.mjs t710
// v0.1.3 (the Effects review, batch 3): every shipped rule at a moment, played through the path a use of it takes (its hook, the roll window, the
// damage card's Apply), so the moments' readers can change and these answers can't.
import { check, done } from "./checklist/_kit.mjs";
import { homebrew } from "./_homebrew.mjs";
import { winKit } from "./checklist/_d-window.mjs";
import { fight, endTurn, pause, until } from "./checklist/_b-table.mjs";
import { aim, actionOf } from "./checklist/_kit-chain.mjs";
const { K } = await homebrew(); await winKit();
const E = await K.mod("effects"), CD = await K.mod("ccdamage"), AU = await K.mod("automation");
(await K.mod("mapfacts")).registerMapFacts(); (await K.mod("mark")).registerMarkHooks();
const err = console.error, warn = console.warn;   // no canvas here: a Shove's movement can't draw
for (const k of ["error", "warn"]) console[k] = (...a) => (/a Tier's movement/.test(String(a[0])) ? undefined : (k === "error" ? err : warn)(...a));
const log = console.log; console.log = (...a) => (/^\[twod12 Reactions\]/.test(String(a[0])) ? undefined : log(...a));
const PW = (await K.mod("pickwindow")).PickWindow;
PW.prototype.render = function () { queueMicrotask(() => { this.done = true; this.o.resolve(this.o.options?.[0]?.k ?? null); }); return this; };   // the Assess's "which group": its first
const esc = a => Number(a.system.escalation) || 0, named = (a, n) => a.effects.filter(e => e.name.replace(/ \d+$/, "") === n), value = (a, n) => named(a, n)[0]?.flags.twod12.value ?? null;
const lost = a => ["bodyLethal", "bodyNonlethal", "mindLethal", "mindNonlethal"].reduce((n, k) => n + (Number(a.system.damage?.[k]) || 0), 0);
const scene = async (...names) => {
  const list = names.map(n => K.actor(n));
  K.stage(...list.map((a, i) => [a, i, 0]));
  const c = await fight(K, list); for (const x of c.combatants) await x.setFlag("twod12", "ap", 8);
  return [...list, c];
};
const use = async (a, item, at, tier) => { if (at) aim(a, at); else aim(a); const r = await K.useWin(a, item, w => { if (tier) w.st.forceTier = tier; K.press(w, K.rollButtons(w)[0]); }); await pause(20); return r; };
/** Damage as an Action's card deals it: the card, then its row's Apply. */
const hit = async (from, to, comps, o = {}) => {
  const msg = await CD.postCcDamage({ actor: from, title: "Hit", groups: [{ tier: 2, comps: comps.map(c => ({ pool: "B", ...c })), fx: [], riders: [] }], targets: [{ uuid: to.token.uuid, name: to.name, tier: 2, g: 0 }], originUuid: from.uuid, strike: true, traits: ["strike", "weapon", "melee"], ...o });
  await CD.ccDamageClick("ccApply", { dataset: { row: 0, factor: 1 } }, msg); await pause(20);
  return msg;
};

console.log("--- damage: Anointed in Ash");
{
  const [tem, th] = await scene("Ash Templar", "Thaugrim (level 1)");
  await E.createEffect(th, K.item("Anointed in Ash", "effects"), { ...E.originInfo(tem.uuid), cause: { tier: 1 } });
  await hit(tem, th, [{ sub: "Sl", total: 8 }]);
  check("a Slash hit gives no Ash Catches", !named(th, "Ash Catches").length);
  await hit(tem, th, [{ sub: "Fi", total: 8 }]);
  const got = named(th, "Ash Catches");
  check("a Fire hit gives Ash Catches, from the Templar", got.length === 1 && got[0].origin === tem.uuid, got.map(e => e.origin));
  check("and the chat says so", /triggers/.test(K.messages.map(m => m.content).join()) && /gains <b>Ash Catches/.test(K.messages.map(m => m.content).join()));
}
console.log("--- a state change: Kindled Wrath, Thrill of the Kill");
{
  const [av, th, orc] = await scene("Aveline (level 1)", "Thaugrim (level 1)", "Orc Warrior");
  await K.learn(av, "Kindled Wrath", "feature");
  const was = esc(av);
  // (the kit's update has no expanded changes for the state hook to read: what it calls is called)
  const ST = await K.mod("states"), becomes = async (a, ...w) => { await ST.onStateChange(a, w); await pause(20); };
  await becomes(orc, "Bloodied");
  check("an enemy Bloodied: nothing", esc(av) === was, [was, esc(av)]);
  await becomes(th, "Strained");
  check("an ally Strained: nothing", esc(av) === was, [was, esc(av)]);
  await becomes(th, "Bloodied");
  check("an ally Bloodied: its Escalation rises by 1", esc(av) === was + 1, [was, esc(av)]);
}
{
  const [av, orc, gob] = await scene("Aveline (level 1)", "Orc Warrior", "Goblin Sneak");
  await K.learn(av, "Thrill of the Kill", "feature");
  const was = esc(av), down = a => a.createEmbeddedDocuments("ActiveEffect", [{ name: "Dead", statuses: ["dead"] }]);
  await down(gob); await pause(30);
  check("an enemy it never damaged goes Down: nothing", esc(av) === was, [was, esc(av)]);
  await hit(av, orc, [{ sub: "Sl", total: 6 }]);
  await down(orc); await pause(30);
  check("an enemy it damaged goes Down: its Escalation rises by 1", esc(av) === was + 1, [was, esc(av)]);
}
console.log("--- a roll: Quick Study, Follow-Through, Swing and a Miss");
{
  const [t, orc] = await scene("Tobin (level 1)", "Orc Warrior"), LOW = "Quick Study (Lowest Defense)";
  await use(t, actionOf(t, "Quick Study"), orc, 1);
  check("an Assess's Tier 1 gives nothing", !named(t, LOW).length);
  await use(t, actionOf(t, "Quick Study"), orc, 2);
  check("its Tier 2 gives it against the orc", named(t, LOW)[0]?.flags.twod12.aimUuid === orc.uuid, t.effects.map(e => e.name));
}
{
  const [th, orc, gob] = await scene("Thaugrim (level 1)", "Orc Warrior", "Goblin Sneak"), FT = "Follow-Through (Boon)";
  await use(th, actionOf(th, "Trip"), orc, 1);
  check("a Trip's Tier 1 gives nothing", !named(th, FT).length);
  await use(th, actionOf(th, "Trip"), orc, 2);
  check("its Tier 2 gives it against the orc", named(th, FT)[0]?.flags.twod12.aimUuid === orc.uuid);
  await use(th, actionOf(th, "Shove"), gob, 3);
  check("once a turn", named(th, FT).length === 1 && named(th, FT)[0].flags.twod12.aimUuid === orc.uuid, named(th, FT).map(e => e.flags.twod12.aimUuid));
}
{
  const [orc, th] = await scene("Orc Warrior", "Thaugrim (level 1)");
  await K.learn(th, "Swing and a Miss", "feature");
  const was = esc(th), ba = actionOf(orc, "Hamstringing Axe");
  await use(orc, ba, th, 2);
  check("an enemy's Strike on Tier 2: nothing", esc(th) === was, [was, esc(th)]);
  await use(orc, ba, th, 1);
  check("on Tier 1: its Escalation rises by 1", esc(th) === was + 1, [was, esc(th)]);
  await use(orc, ba, th, 1);
  check("once an encounter", esc(th) === was + 1, [was, esc(th)]);
}
console.log("--- after an Action and at an encounter's start: Fireblood, Shimmering Heat");
{
  const [ka, orc, c] = await scene("Kaela (level 1)", "Orc Warrior"), FB = "Fireblood";
  check("(before the encounter starts, none)", value(ka, FB) === null, value(ka, FB));
  Hooks.callAll("combatStart", c, {}); await until(() => named(ka, FB).length); await pause(30);
  check("an encounter's start gives Fireblood 1", value(ka, FB) === 1, value(ka, FB));
  await use(ka, actionOf(ka, "Fire Bolt"), orc, 2);
  check("Fire Bolt (1 AP) gives no more", value(ka, FB) === 1, value(ka, FB));
  const big = [...ka.itemTypes.action].find(i => i.system.traits.has("spell") && /Fire \d/.test(i.system.ranks) && i.system.versions[0]?.ap === 2 && i.system.versions.length === 1);
  const fire = o => AU.applyAfterActionMoments(ka, big, 2, { traits: big.system.traits, ...o });
  const g1 = await fire(); check("a Fire spell of 2 AP: 2", value(ka, FB) === 2 && g1.length === 1, [value(ka, FB), g1]);
  const g2 = await fire(); check("once a turn", value(ka, FB) === 2 && !g2.length, [value(ka, FB), g2]);
  await endTurn(c); await endTurn(c);
  await fire({ released: true }); check("a use a release went into: no", value(ka, FB) === 2, value(ka, FB));
  await fire(); check("the next turn: 3", value(ka, FB) === 3, value(ka, FB));
  await endTurn(c); await endTurn(c);
  await fire(); check("never more than 3", value(ka, FB) === 3 && named(ka, FB).length === 1, value(ka, FB));
}
{
  const [ka, orc, c] = await scene("Kaela (level 1)", "Orc Warrior");
  await endTurn(c);   // v0.1.31: on their own turn
  await E.createEffect(orc, K.item("Shimmering Heat", "effects"), { ...E.originInfo(ka.uuid), cause: { actionName: "Heat Shimmer", tier: 2, ap: 1, traits: ["fire", "spell"] } });
  const ba = [...orc.itemTypes.action].find(i => i.system.traits.has("strike")), n0 = K.messages.length;
  const n = await AU.applyAfterActionDamage(orc, ba, 1, { traits: ba.system.traits, moved: false }), card = K.messages.slice(n0).find(m => m.flags.twod12?.ccDmg);
  check("an Action that didn't move it: 2 Fire, from Kaela", n === 1 && card?.flags.twod12.ccDmg.groups[0].comps[0].formula === "2" && card.flags.twod12.ccDmg.groups[0].comps[0].sub === "Fi" && card.flags.twod12.ccDmg.originUuid === ka.uuid, card?.flags.twod12.ccDmg?.groups);
  check("one that moved it: none", await AU.applyAfterActionDamage(orc, ba, 1, { traits: ba.system.traits, moved: true }) === 0);
}
done();
