// Run with: node tools/tests/run.mjs (or node tools/tests/t659.mjs; build the packs first)
// v0.0.993 (Lucas, 2026-12-25: "I want players to be able to toggle when a reaction should be offered"; "dont close the window after selecting the
// option"; design C of foundry/mockups/reaction-offer): when a Reaction is offered (offer.mjs), read by moment.mjs collectTriggered. Real cards, a real move.
import { table, hudHtml, hudLine, check, done } from "./checklist/_b-table.mjs";
const K = await table(), [M, O] = await Promise.all(["moment", "offer"].map(K.mod));
const du = K.actor("Durgan (level 1)"), av = K.actor("Aveline (level 1)"), orc = K.actor("Orc Warrior"), two = K.actor("Orc Warrior", { name: "Orc Two" });
K.place(du, 0, 0); K.place(av, 0, 1); K.place(orc, 1, 0); K.place(two, 1, 1);
for (const [a, d] of [[du, 1], [av, 1], [orc, -1], [two, -1]]) { const t = a.token.document ?? a.token; t.disposition = d; }
const combat = K.combat(du, av, orc, two), tok = a => a.token.object ?? a.token, P = (a, x = {}) => ({ actor: a, token: tok(a), at: tok(a), ...x });
const rebuke = du.itemTypes.action.find(i => i.name === "Rebuke"), sof = av.itemTypes.action.find(i => i.name === "Shield of Faith"), blood = orc.itemTypes.action.find(i => i.name === "Blood for Blood");
const set = (item, offer) => item.update({ "flags.twod12.offer": { ranks: [], tokens: [], combat: combat.id, ...offer } });
const seen = async (ev, name) => { const r = await M.collectTriggered({ point: "any", ...ev }); return r.rows.some(x => x.item.name === name) || r.blocked.some(x => x.item.name === name) ? "offered" : r.misses.find(x => x.item.name === name)?.why ?? "not there"; };
const move = a => seen({ moment: "movement", user: P(a) }, "Rebuke");
check("no choice: Always, Rebuke is offered when the orc moves", O.offerWord(O.offerOf(rebuke)) === "Always" && await move(orc) === "offered", await move(orc));
await set(rebuke, { mode: "never" }); check("Never: left out, with the reason in the console line", await move(orc) === "offer: Never", await move(orc));
await set(rebuke, { mode: "only", ranks: ["elite"] }); check("only Elite: a Standard's move is left out", await move(orc) === "offer: not against it", await move(orc));
await two.update({ "system.role": "elite" }); check("and an Elite's is offered", await move(two) === "offered", await move(two));
await set(rebuke, { mode: "only", tokens: [tok(orc).id] }); check("only one creature: it, and not the Elite", await move(orc) === "offered" && await move(two) === "offer: not against it");
await set(rebuke, { mode: "only", ranks: ["elite"], tokens: [tok(orc).id] }); check("a rank and a creature: either one", await move(orc) === "offered" && await move(two) === "offered");
await set(rebuke, { mode: "only", tokens: ["x"], combat: "the last fight" }); check("a creature picked in another fight: Always again", O.offerWord(O.offerOf(rebuke)) === "Always" && await move(orc) === "offered");
await set(rebuke, { mode: "only", ranks: ["elite"], tokens: ["x"], combat: "the last fight" }); check("its ranks stay", O.offerWord(O.offerOf(rebuke)) === "Only Elite");
await set(rebuke, { mode: "only" }); check("Only against with nothing chosen: not offered, and the word says so", O.offerWord(O.offerOf(rebuke)) === "Never" && await move(orc) === "offer: not against it");
// against whom: the enemy that sets it off, not the ally it protects; a creature hurt by nobody's Action
const V = r => O.offerVs(r);
check("a player character has no rank", V(P(du)).rank === "" && V(P(orc)).rank === "standard" && V(null) === null, [V(P(du)), V(P(orc))]);
check("no enemy sets it off: only Never stops it", !O.offerWhy({ mode: "only", ranks: ["elite"], tokens: [] }, null) && !!O.offerWhy({ mode: "never", ranks: [], tokens: [] }, null));
const hit = (by, on) => seen({ moment: "damage", user: P(by), targets: [P(on)], source: { traits: ["strike", "melee", "attack"], direct: true }, damage: { pools: ["vigor"] } }, "Blood for Blood");
const D = await K.mod("damage"); await D.applyToActor(orc, { B: { l: Number(orc.system.bdt) || 1, n: 0 }, M: { l: 0, n: 0 } }, { announce: false });
const base = await hit(du, orc);
await set(blood, { mode: "only", tokens: [tok(av).id] }); check("the GM's Reactions too: the orc's, only against Aveline", await hit(du, orc) === "offer: not against it" && await hit(av, orc) === "offered" && base === "offered", [base, await hit(du, orc), await hit(av, orc)]);
// which Actions have the word
const asked = a => a.itemTypes.action.filter(i => O.offerAsked(i.system)).map(i => i.name).sort().join(", ");
console.log("the word:", [du, av, orc].map(a => `${a.name}: ${asked(a)}`).join(" | "));
const all = K.raw.actions.map(j => K.item(j.name, "actions")).filter(Boolean), off = all.filter(i => i.system.trigger?.moment && !O.offerAsked(i.system));
check("every Reaction with a trigger has it, but those that go off by themselves", off.every(i => M.isAutoFeature(i) || M.isLastGasp(i)) && !all.some(i => O.offerAsked(i.system) && (M.isAutoFeature(i) || M.isLastGasp(i))), off.map(i => i.name));
const judge = du.itemTypes.action.find(i => i.name === "Judge"); await set(judge, { mode: "never" });
const ln = hudLine(K, await hudHtml(K, du), judge.id)?.html ?? "", smite = hudLine(K, await hudHtml(K, du), du.itemTypes.action.find(i => i.name === "Smite").id)?.html ?? "";
check("its line in the HUD: the word is a button of its own, no hover text; an Action has none", /data-hud="offer"[^>]*>Never</.test(ln) && !/title=|data-tooltip/.test(ln) && smite && !/data-hud="offer"/.test(smite), [ln, smite]);
// the panel
const cs = [{ id: "a", name: "Orc", img: "o.png", num: 1, rank: "standard" }, { id: "b", name: "Hexer", img: "h.png", num: 2, rank: "elite", hideName: true }];
let o = O.offerAfter(O.offerAfter({ mode: "always", ranks: [], tokens: [] }, "mode", "only"), "rank", "elite"), h = O.offerHtml({ name: "Rebuke", offer: o, ranks: true, fight: true, creatures: cs });
check("a hidden name: never written, and turning Elite on doesn't show it is one", !h.includes("Hexer") && /data-v="b" aria-pressed="false" aria-label="Creature 2"/.test(h), h);
o = O.offerAfter(o, "origin", "b", cs); check("picked, it is creature 2 in the sentence", O.offerWords(o, cs) === "Offered against any Elite and creature 2.", O.offerWords(o, cs));
o = O.offerAfter(o, "rank", "standard"); check("a creature its rank covers stays covered", O.offerAfter(o, "origin", "a", cs) === o && O.offerWord(o) === "Limited");
check("out of a fight: ranks, and why no creature", /Creatures are picked during a fight/.test(O.offerHtml({ name: "R", offer: o, ranks: true, fight: false, creatures: [] })));
check("an NPC's against the party: no ranks", !/data-f="rank"/.test(O.offerHtml({ name: "R", offer: o, ranks: false, fight: true, creatures: cs })));
done();
