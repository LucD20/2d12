// foundry/to-test.md, chain-save (v0.0.785): "A Save chain: one list, one Save at a time, in order". (Do / Expect: see foundry/to-test.md.)
import { check, needsEyes, done, chainSetup } from "./_chain2.mjs";
const { CR, ch, card } = await chainSetup(undefined, { stops: ["roll:critical"] });
const c0 = card(ch);
check('before Begin: "4 creatures" in the head, each row once, and "4 Saves, top first" with one Begin (chatcards.mjs chainBlockHtml)', /4 creatures/.test(c0) && /4 Saves, top first/.test(c0) && ["Aveline", "Durgan", "Sylwen", "Kaela"].every(n => (c0.match(new RegExp(n, "g")) ?? []).length === 1), c0);
check('its stop line: "The chain stops on a Critical."', /The chain stops on a Critical\./.test(c0), c0);
const moved = CR.removeLink(CR.retargetChain(ch, ch.rows.map(r => ({ uuid: r.uuid, actorUuid: r.actorUuid, name: r.name }))), 99);
const b = CR.beginChain(ch, 0, "gm");
check("Begin: the first creature's Save is now, the order is locked", b.cur === 0 && b.rows[0].state === "now" && CR.beginChain(b, 0) === b);
const c1 = card(b);
check('while it runs the head says "1 of 4"', /1 of 4/.test(c1), c1.slice(0, 200));
const d = CR.linkDone(b, 0, { tier: 2, total: 15, dc: 14 });
check("a Save done: its row keeps its Tier and total, the next one is now", d.rows[0].state === "done" && d.rows[0].tier === 2 && d.cur === 1);
needsEyes("Each player's own Save window opening in the chosen order (the GM gets Kaela's), the waiting rows dimmed, each Tier's damage rolled once, and the look of the rows.");
done();
