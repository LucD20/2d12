// foundry/tested-by-code.md, n998-next-and-compact (v0.0.998): Next turn in the head lines and on the turn order; Reactions without a footer or a sentence.
import { check, done } from "./_kit.mjs";
import { table } from "./_b-table.mjs";
const K = await table();
const HV = await K.mod("hudview"), TV = await K.mod("trackerview"), SP = await K.mod("stackpanel"), HUD = await K.mod("hud");
const row = (id, name, x = {}) => ({ id, name, img: "", init: 10, side: 1, acting: false, ap: 4, apMax: 4, marks: "", squadPos: "", ...x });
const order = o => ({ started: true, round: 2, gm: false, canAct: false, swapping: false, swapWhy: "", unrolled: 0, hasSnap: true, rows: [row("a", "Aveline", { acting: true, ap: 3 }), row("o", "Orc Warrior", { side: -1, ap: 0 })], ...o });
const NEXT = /data-tc="next"/g, count = h => (h.match(NEXT) ?? []).length;
const three = o => [HV.glanceHtml(o), HV.orderPaneHtml(o), TV.trackerHtml({ gm: o.gm, order: o, enc: { at: 1, of: 1 } })];

for (const [who, o, n] of [["the GM", order({ gm: true, canAct: true }), 1], ["a player on their turn", order({ canAct: true }), 1], ["a player on another's turn", order({}), 0]])
  check(`${who}: ${n} Next in the turn order, the Order tab and the Combat tab`, three(o).every(h => count(h) === n), three(o).map(count));
const gm = order({ gm: true, canAct: true });
for (const [name, h] of [["Order", HV.orderPaneHtml(gm)], ["Combat", three(gm)[2]]]) {
  check(`${name} tab: Next stands right after Previous turn, in the head line`, /data-tc="prev"[^>]*>(?:(?!<button).)*<\/button><button[^>]*data-tc="next"/.test(h));
  check(`${name} tab: the acting row keeps Swap only`, /<div class="tp-act-btns"><button[^>]*data-tc="swap"(?:(?!<button).)*<\/button><\/div>/.test(h));
  check(`${name} tab: every head button has its tooltip`, (h.match(/<button type="button" class="tc-btn[^>]*>/g) ?? []).every(b => /data-tooltip="[^"]+"/.test(b)));
}
check("an AP number of 0 is marked empty", /class="gl-ap none">0</.test(HV.glanceHtml(gm)));

// ---- the Situational tab
const base = { i: 0, state: "wait", answerer: "p", ap: 1, itemName: "Shield of Faith", name: "Aveline", trigger: "The creature you Judged would damage the target" };
const wait = x => HUD.waitingFor({ rows: [{ ...base, ...x }] }, "p").map(r => ({ ...r, msg: "m" }));
const block = rows => HV.rxGroups(rows).map(HV.rxGroupHtml).join("");
const one = block(wait({ targetName: "Durgan" }));
check("no trigger sentence", !/would damage/.test(one) && !/Reaction/.test(one), one);
check("one ally: the row says who", />Durgan</.test(one) && /Use · 1R/.test(one), one);
check("on its own user: no name", !/rxc/.test(block(wait({ targetName: "Aveline" }))));
check("two Reactions of one moment: one block", HV.rxGroups([...wait({}), ...wait({ i: 1, trigger: "An enemy hits" })]).length === 1);

// ---- the Reactions window
const st = { id: "s1", v: 2, kind: "dmg", rows: [{ ...base, targetName: "Durgan" }], base: {}, deadline: 0 };
const win = (x, isGM) => SP.stackPanelHtml([{ st: { ...st, ...x }, msgId: "m" }], { userId: "p", isGM });
check("no footer, no \"Waiting for\"", [true, false].every(g => !/st-foot|Waiting for/.test(win({}, g))));
check("the GM's Skip the rest and Cancel in the title bar; none for a player", /st-head[\s\S]*st-hb[\s\S]*skipAll[\s\S]*cancel[\s\S]*st-row/.test(win({}, true)) && !/skipAll/.test(win({}, false)));
check("the cost stands beside the name", /<\/button> <span class="st-cost">1R<\/span> <span class="st-who">Aveline/.test(win({}, true)));

// ---- the wait before a redraw
check("a lone change waits 150 ms", HUD.redrawIn(1000, 1000) === 150);
check("many changes never hold it past 300 ms", HUD.redrawIn(1000, 1200) === 100 && HUD.redrawIn(1000, 1400) === 0);
done();
