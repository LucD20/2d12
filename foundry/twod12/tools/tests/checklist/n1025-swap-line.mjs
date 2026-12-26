// foundry/tested-by-code.md, n1025-swap-line (v0.1.11): an initiative Swap is in the Encounter Log, at the head of the turn it gives, and costs 1 AP.
import { check, done } from "./_kit.mjs";
import { table, fight, pause } from "./_b-table.mjs";
const K = await table(), C = await K.mod("combat"), E = await K.mod("enclog");
const syl = K.actor("Sylwen (level 1)"), kae = K.actor("Kaela (level 1)"), orc = K.actor("Orc Warrior");
K.place(syl, 2, 2); K.place(kae, 3, 2); K.place(orc, 8, 8);
const c = await fight(K, [syl, orc, kae]);
const S = C.combatantOf(syl, c), Q = C.combatantOf(kae, c), ap = C.getAP(S);
// the kit's combat has no batch write and keeps the order of joining: Foundry's own, by initiative
Object.defineProperty(c, "turns", { configurable: true, get() { return [...this.combatants.contents].sort((x, y) => (y.initiative ?? 0) - (x.initiative ?? 0)); } });
c.updateEmbeddedDocuments = async (type, list) => { for (const { _id, ...u } of list) await c.combatants.get(_id).update(u); };
await S.update({ initiative: 20 }); await C.combatantOf(orc, c).update({ initiative: 15 }); await Q.update({ initiative: 10 });
await c.update({ turn: c.turns.indexOf(S) }); await pause(20);
await C.performSwap(c, S.id, Q.id); await pause(50);
const log = E.logOf ? E.logOf(c) : c.getFlag("twod12", "encLog") ?? [];
const line = [...log].find(e => e.k === "swap"), nm = r => r?.name ?? "?";
check("one swap line", !!line, log.map(e => e.k));
check("it says who, with whom, the AP and the new place", line && /^Sylwen.* swaps initiative with Kaela.* \(1A\), now number 3$/.test(E.lineText(line, nm)), line && E.lineText(line, nm));
check("it opens the turn of the one that acts now", line?.own?.id === kae.token.id, line);
check("the swap costs 1 AP", C.getAP(S) === ap - 1, [ap, C.getAP(S)]);
const act = { id: "x", r: line?.r, t: line?.t, own: line?.own, k: "move", who: line?.own, d: { mode: "Advance", n: 3, ap: 1 } };
check("the short text and the report have it once, with its name once", line && [E.exportText([line, act], { short: false })].flat().every(t => (String(t.text ?? t).match(/swaps initiative/g) ?? []).length === 1 && !/Sylwen[^;.]*Sylwen/.test(String(t.text ?? t))), E.exportText([line, act], { short: false }));
done();
