// Run with: node tools/tests/run.mjs (or node tools/tests/t551.mjs)
// v0.0.797 (the Ch. 1-2 readability pass's Foundry items; book, Chapter 1, Halving and splitting damage; Lucas: "Per subtype"): every path that
// halves damage halves each pool's subtype on its own, after Resistance and Weakness, rounded up (share.mjs scaleUp): the Half button
// (chatcards.mjs afterResist), the breakdown (ledgerModel), a split (share.mjs splitComps), a held "takes half" (moment.mjs halveHeld) and Shake Off
// on a Lingering (conditions.mjs halveComps). The book's example: 7 Slash and 3 Fire halve to 4 Slash and 2 Fire (6, not 5).
// v0.0.798 (Lucas: "yes, keep resistance per subtype, odd point to the pool with more"): a subtype in both pools is halved once, as one amount.
import * as K from "./t501-corpus.mjs";
K.stubs();
const S = await import("../../module/share.mjs");
const CC = await import("../../module/chatcards.mjs");
const M = await import("../../module/moment.mjs");
const CO = await import("../../module/conditions.mjs");
let fails = 0;
const check = (name, ok, got = "") => { console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `  (got ${got})`}`); if (!ok) fails++; };
const book = [{ pool: "B", sub: "Sl", total: 7 }, { pool: "B", sub: "Fi", total: 3 }];
const none = { resist: {}, weak: {}, immune: [] };

check("scaleUp: 7 half 4, 1 half 1, 0 half 0, 3 double 6", [S.scaleUp(7, 0.5), S.scaleUp(1, 0.5), S.scaleUp(0, 0.5), S.scaleUp(3, 2)].join() === "4,1,0,6");
const half = CC.afterResist(book, none, { factor: 0.5 });
check("Half button: 7 Sl + 3 Fi -> 6 (4 Sl + 2 Fi)", half.B === 6 && half.subs.B.Sl === 4 && half.subs.B.Fi === 2, JSON.stringify(half));
const two = CC.afterResist([{ pool: "B", sub: "Sl", total: 3 }, { pool: "B", sub: "Sl", total: 4 }, { pool: "B", sub: "Fi", total: 3 }], none, { factor: 0.5 });
check("one subtype from two lines is halved once: 3 + 4 Sl -> 4", two.subs.B.Sl === 4 && two.B === 6, JSON.stringify(two));
const res = CC.afterResist(book, { resist: { Fi: 2 }, weak: {}, immune: [] }, { factor: 0.5 });
check("Resistance first, then each subtype halved: 7 Sl + (3 - 2) Fi -> 4 + 1", res.B === 5, JSON.stringify(res));
const dbl = CC.afterResist(book, none, { factor: 2 });
check("Double: 20", dbl.B === 20, JSON.stringify(dbl));

const sp = S.splitComps(book);
const sum = l => l.map(g => `${g.total} ${g.sub}`).join(" + ");
check("split: 4 Sl + 2 Fi first, 3 Sl + 1 Fi the rest", sum(sp.first) === "4 Sl + 2 Fi" && sum(sp.rest) === "3 Sl + 1 Fi", `${sum(sp.first)} | ${sum(sp.rest)}`);
check("Ricochet's half (groupComps) of 3 + 4 Sl: 4, not 2 + 2", S.groupComps([{ pool: "B", sub: "Sl", total: 3 }, { pool: "B", sub: "Sl", total: 4 }], 0.5)[0].total === 4);

const held = { B: { l: 10, n: 0 }, M: { l: 0, n: 0 }, subs: { B: { Sl: 7, Fi: 3 }, M: {} } };
const off = M.halveHeld(held);
check("held \"takes half\": 10 (7 Sl + 3 Fi) -> 6, 4 taken off", held.B.l === 6 && off === 4, JSON.stringify(held));
const bare = { B: { l: 5, n: 0 }, M: { l: 0, n: 0 } };
check("held with no types: each bucket rounded up (5 -> 3)", M.halveHeld(bare) === 2 && bare.B.l === 3);
const nl = { B: { l: 6, n: 4 }, M: { l: 0, n: 0 }, subs: { B: { Sl: 7, Fi: 3 }, M: {} } };
M.halveHeld(nl);
check("held keeps its Nonlethal share: 6 l + 4 n -> 4 l + 2 n", nl.B.l === 4 && nl.B.n === 2, JSON.stringify(nl.B));

const ling = [{ pool: "B", sub: "Sl", total: 5 }, { pool: "B", sub: "Fi", total: 1 }];
CO.halveComps(ling);
check("Shake Off on a Lingering: 5 Sl + 1 Fi -> 3 + 1 (no subtype to 0)", ling[0].total === 3 && ling[1].total === 1, JSON.stringify(ling.map(c => c.total)));

const led = CC.ledgerModel([{ pool: "B", sub: "Sl", total: 7, kind: "D", formula: "7", dice: [] }, { pool: "B", sub: "Fi", total: 3, kind: "D", formula: "3", dice: [] }], [], { factor: 0.5 });
const lines = led[0]?.lines ?? [];
check("the breakdown: full lines, then a Half line, takes 6", lines.some(l => l.label === "Half" && l.v === "−4") && led[0].takes === 6, JSON.stringify(lines.map(l => [l.label, l.v])) + ` takes ${led[0]?.takes}`);

console.log("--- v0.0.798: a subtype in both pools, halved once (the odd point to the pool with more, Vigor on a tie)");
const both = [{ pool: "B", sub: "Sl", total: 3 }, { pool: "M", sub: "Sl", total: 3 }];
const hb = CC.afterResist(both, none, { factor: 0.5 });
check("3 Sl Vigor + 3 Sl Resolve -> 3: 2 Vigor, 1 Resolve (not 2 + 2)", hb.B === 2 && hb.M === 1, JSON.stringify(hb));
const more = CC.afterResist([{ pool: "B", sub: "Fi", total: 2 }, { pool: "M", sub: "Fi", total: 5 }], none, { factor: 0.5 });
check("2 Fi Vigor + 5 Fi Resolve -> 4: 1 Vigor, 3 Resolve (the odd point in Resolve, which had more)", more.B === 1 && more.M === 3, JSON.stringify(more));
check("halveBuckets: 3 V + 1 R -> 2 + 0 (2 in all)", S.halveBuckets([{ pool: "B", total: 3 }, { pool: "M", total: 1 }]).join() === "2,0");
check("Double scales each pool: 3 + 3 -> 6 + 6", S.halveBuckets([{ pool: "B", total: 3 }, { pool: "M", total: 3 }], 2).join() === "6,6");
const sb = S.splitComps(both);
check("split: the first creature 2 V + 1 R, the other 1 V + 2 R (nothing made or lost)", sum(sb.first) === "2 Sl + 1 Sl" && sb.first.map(g => g.pool).join() === "B,M" && sb.rest.map(g => g.total).join() === "1,2", `${JSON.stringify(sb.first)} | ${JSON.stringify(sb.rest)}`);
const hh = { B: { l: 3, n: 0 }, M: { l: 3, n: 0 }, subs: { B: { Sl: 3 }, M: { Sl: 3 } } };
check("held \"takes half\": 3 V + 3 R Slash -> 2 + 1, 3 taken off", M.halveHeld(hh) === 3 && hh.B.l === 2 && hh.M.l === 1, JSON.stringify(hh));
const hv = { B: { l: 3, n: 0 }, M: { l: 3, n: 0 }, subs: { B: { Sl: 3 }, M: { Sl: 3 } } };
M.halveHeld(hv, ["B"]);
check("held, Vigor only: 3 -> 2, Resolve untouched", hv.B.l === 2 && hv.M.l === 3, JSON.stringify(hv));
const lb = [{ pool: "B", sub: "Sl", total: 3 }, { pool: "M", sub: "Sl", total: 3 }];
CO.halveComps(lb);
check("Shake Off: 3 V + 3 R Slash -> 2 + 1", lb[0].total === 2 && lb[1].total === 1, JSON.stringify(lb.map(c => c.total)));
const lg = CC.ledgerModel(both.map(c => ({ ...c, kind: "D", formula: "3", dice: [] })), [], { factor: 0.5 });
check("the breakdown: Vigor Half −1 (takes 2), Resolve Half −2 (takes 1)", lg.map(b => b.takes).join() === "2,1", JSON.stringify(lg.map(b => [b.pool, b.takes])));

console.log(fails ? `${fails} failed` : "all ok");
