// foundry/tested-by-code.md, n1026-stoke-save (v0.1.11): Stoke's dice on Blood Bloom: one creature, chosen before the Saves, on its own Tier's damage.
import { check, done } from "./_kit.mjs";
import { table, fight, pause } from "./_b-table.mjs";
const K = await table(), I = await K.mod("inline"), { rollSourceFor } = await K.mod("hooks");
const kae = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior"), g = K.actor("Goblin Sneak"), g2 = K.actor("Goblin Sneak");
K.place(kae, 2, 2); K.place(orc, 6, 6); K.place(g, 6, 7); K.place(g2, 7, 7);
await fight(K, [kae, orc, g, g2]);
const bb = K.own(kae, "Blood Bloom"), v = bb.system.versions[0], tg = [orc, g, g2].map(a => ({ uuid: a.token.uuid, name: a.name }));
const card = async (release, targets = tg) => {
  const cfg = I.saveActionCfg(kae, bb, v, rollSourceFor(kae, bb)); if (release) cfg.release = release;
  const msg = await ChatMessage.create({ content: "Blood Bloom", flags: { twod12: { action: { actorUuid: kae.uuid, itemId: bb.id, targets } } } });
  const page = globalThis.document; globalThis.document = undefined;   // no page: the map bar takes its first creature
  await I.ccSaveOnCard(msg, cfg, targets, { model: { name: "Blood Bloom", tline: {}, card: [] } });
  globalThis.document = page;
  return msg;
};
const saves = async (msg, tiers) => {
  const st = JSON.parse(JSON.stringify(msg.getFlag("twod12", "saveCard")));
  tiers.forEach((t, k) => { if (t) st.rows[k].result = { tier: t, total: 10, row: {}, ccComps: [{ pool: "B", sub: "Fi", kind: "D", formula: "1d4", total: null, dice: [] }] }; });
  await msg.update({ "flags.twod12.saveCard": st }); await I.saveDamage(msg); await pause(30);
  return msg.getFlag("twod12", "ccDmg") ?? K.messages.map(m => m.getFlag?.("twod12", "ccDmg")).filter(Boolean).at(-1);
};
const rowOf = (d, k) => d.rows.find(r => r.uuid === tg[k].uuid) ?? {};
const dice = (d, k) => (d.groups[rowOf(d, k).g]?.comps ?? []).filter(c => /d8/.test(c.formula ?? "")).map(c => c.formula);
{
  const msg = await card({ n: 2, source: "Stoke" }), st = msg.getFlag("twod12", "saveCard");
  check("the creature is chosen before the Saves", st.release?.for === tg[0].uuid && st.release.n === 2, st.release);
  check("the chat says which", K.messages.some(m => /Stoke.*Orc.*2d8! more/.test(m.content ?? "")), K.messages.map(m => m.content?.slice?.(0, 200)));
  const d = await saves(msg, [2, 2, 1]);
  check("the orc's damage has the 2d8!", dice(d, 0).join() === "2d8!", d?.groups);
  check("the goblin on the same Tier doesn't, nor the other", !dice(d, 1).length && !dice(d, 2).length, d?.groups);
  check("they are Fire", d.groups[rowOf(d, 0).g].comps.every(c => /^fi/i.test(c.sub)), d.groups[rowOf(d, 0).g].comps);
  check("once", msg.getFlag("twod12", "saveCard").releaseDone === true);
}
{
  const msg = await card({ n: 1, source: "Stoke" }), st0 = msg.getFlag("twod12", "saveCard");
  await msg.update({ "flags.twod12.saveCard": { ...st0, release: { ...st0.release, for: tg[2].uuid } } });
  const d = await saves(msg, [1, 1, 3]);
  check("another creature chosen: it takes them, on its own Tier", dice(d, 2).join() === "1d8!" && !dice(d, 0).length && !dice(d, 1).length, d?.groups);
}
{
  const msg = await card({ n: 1, source: "Stoke" });
  const d = await saves(msg, [0, 3, 0]);
  check("a goblin that saves first doesn't take them", !dice(d, 0).length, d?.groups);
  check("they wait for the orc", !msg.getFlag("twod12", "saveCard").releaseDone);
}
{
  const d = await saves(await card(null), [1, 1, 1]);
  check("with no release, no d8", [0, 1, 2].every(k => !dice(d, k).length));
}
check("useAction hands the release to the Save card", (await import("node:fs")).readFileSync(new URL("../../../module/actions.mjs", import.meta.url), "utf8").includes("cfg.release = { n: Number(blood.release), source: blood.source }"));
done();
