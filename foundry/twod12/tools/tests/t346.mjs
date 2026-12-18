// Run with: node tools/tests/run.mjs (or node tools/tests/t346.mjs)
// v0.0.593 (the Situational tab's build, steps 6 to 10: foundry/mockups/sit-review, build-plan.md, decisions.md G4, G1, G3, G9 to G14; Lucas,
// 2026-12-01: "You too" only on an Emanation around a creature, a Burst keeps the book's rule): the area bar's model (a Line, a Burst, an Emanation,
// the confirm of an Emanation around its user, the toggle), the Evade's swap rule, the Push's path flip, the urgent band's order and its one
// sentence a moment, "Next: ...", Granted's "Use", Prone's buttons, Marks' word, Hiding's widths.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
const Base = class {};
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: Base, HandlebarsApplicationMixin: B => class extends B {} }, sheets: { ActorSheetV2: Base, ItemSheetV2: Base }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.Combat = class {}; globalThis.CONFIG = { TextEditor: { enrichers: [] }, statusEffects: [] }; globalThis.Hooks = { on() {}, once() {} };
globalThis.game = { settings: { get: () => true }, user: { getFlag: () => undefined }, combat: null };
const SF = await import(ROOTURL + "module/sitframe.mjs");
const HV = await import(ROOTURL + "module/hudview.mjs");
const MV = await import(ROOTURL + "module/move.mjs");
const MK = await import(ROOTURL + "module/marks.mjs");
const strip = h => String(h).replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");
const show = m => JSON.stringify({ head: m.head, tag: m.tag, text: m.text, warn: m.warn, note: m.note, tie: m.tie.show ? `${m.tie.on ? "on" : "off"} ${m.tie.side}` : "-", you: m.you.show ? `${m.you.label} ${m.you.off ? "off" : m.you.on ? "on" : "unticked"}` : "-", main: `${m.main.label}${m.main.off ? " (off)" : ""}` });

console.log("--- (1) G4: the area bar's model");
console.log("tags:", SF.areaTag("line", 3), "|", SF.areaTag("burst", 3, 15), "|", SF.areaTag("emanation", 2), "|", SF.areaTag("emanation", 1, 5));
console.log("a Line, nothing aimed:", show(SF.areaBarModel({ shape: "line", n: 3, act: "Crack the Ground" })));
console.log("a Line with a tie:", show(SF.areaBarModel({ shape: "line", n: 3, act: "Crack the Ground", placed: true, count: "2 enemies", tie: true, side: "right" })));
console.log("a Burst too far:", show(SF.areaBarModel({ shape: "burst", n: 3, within: 15, act: "Volley", placed: true, far: true, dist: 17 })));
console.log("a Burst placed, cut:", show(SF.areaBarModel({ shape: "burst", n: 3, within: 15, act: "Volley", placed: true, count: "2 enemies, 1 ally", cut: true, you: true })));
console.log("no Action: the shape is the title:", show(SF.areaBarModel({ shape: "burst", n: 2 })));
console.log("an Emanation placed on a square:", show(SF.areaBarModel({ shape: "emanation", n: 2, act: "Ward", placed: true, count: "4 squares" })));
console.log("an Emanation placed on another creature:", show(SF.areaBarModel({ shape: "emanation", n: 2, act: "Ward", placed: true, count: "1 ally", around: true, self: false })));
console.log("War Howl, around its user, off:", show(SF.areaBarModel({ shape: "emanation", n: 2, act: "War Howl", confirm: true, around: true, self: true, you: false, targets: "Kaela, Durgan, Lana", noLoE: "Tomas" })));
console.log("War Howl, You too on:", show(SF.areaBarModel({ shape: "emanation", n: 2, act: "War Howl", confirm: true, around: true, self: true, you: true, targets: "Kaela, Durgan, Lana, Orc Warrior" })));
console.log("a ring (the user not in it): no toggle:", show(SF.areaBarModel({ shape: "emanation", n: 1, act: "Dying Flare", confirm: true, around: false, targets: "" })));
const html = SF.areaBarHtml(SF.areaBarModel({ shape: "emanation", n: 2, act: "War Howl", confirm: true, around: true, self: true, you: true, targets: "Kaela" }));
console.log("its bands:", strip(html), "| the toggle pressed:", html.includes('class="lb-you on" aria-pressed="true"'), "| Apply filled:", html.includes('class="lb-main fill">Apply'), "| Cancel last:", /lb-sp"><\/span><button type="button" class="lb-give">Cancel<\/button><\/span>$/.test(html));
console.log("a Line's tie button, no toggle:", (() => { const h = SF.areaBarHtml(SF.areaBarModel({ shape: "line", n: 3, placed: true, count: "x", tie: false })); return h.includes('class="lb-tie" data-side="left" disabled>Tie: Left') && !h.includes("lb-you"); })());
console.log("a Burst: no toggle (the book's rule):", !SF.areaBarHtml(SF.areaBarModel({ shape: "burst", n: 3, placed: true, count: "x" })).includes("lb-you"));
console.log("Too far a warning:", SF.areaBarHtml(SF.areaBarModel({ shape: "burst", n: 3, within: 15, placed: true, far: true, dist: 17 })).includes('<span class="lb-warn">Too far: 17 sq. (max 15).</span>'));
console.log("the toggle off in its place:", SF.youTooHtml(false, "You too", true));

console.log("--- (2) G1: the Evade's swap");
for (const p of [{ mode: "evade", left: 3, total: 3 }, { mode: "evade", left: 2, total: 3 }, { mode: "advance", left: 3, total: 3 }, { mode: "advance", left: 1, total: 3 }, { mode: "evade", left: 0, total: 0 }]) console.log(JSON.stringify(p), "->", JSON.stringify(SF.swapState(p)));

console.log("--- (3) G3: the Push's path (straight / diagonal: the tie side of the straight line)");
const L = l => l.map(s => `${s.di},${s.dj}`).join(" ");
for (const [di, dj] of [[2, 1], [1, 2], [-2, 1], [4, 2], [3, 1], [2, 2], [3, 0]]) {
  const a = MV.pathLines(di, dj, "straight"), b = MV.pathLines(di, dj, "diagonal");
  console.log(`${di},${dj}: tie ${a.tie} | straight first: ${L(a.lines[0])} | diagonal first: ${L(b.lines[0])}`);
}
const map = new Map([["0,0", { di: 0, dj: 0, steps: 0, parent: null }], ["1,0", { di: 1, dj: 0, steps: 1, parent: "0,0" }], ["1,1", { di: 1, dj: 1, steps: 1, parent: "0,0" }], ["2,1", { di: 2, dj: 1, steps: 2, parent: "1,0" }]]);
console.log("both lines valid: a choice:", JSON.stringify(MV.pathChoice(map, "2,1", "straight").tie), L(MV.pathChoice(map, "2,1", "straight").path), "|", L(MV.pathChoice(map, "2,1", "diagonal").path));
map.delete("1,1");
console.log("one line valid: no choice:", JSON.stringify(MV.pathChoice(map, "2,1", "diagonal").tie), L(MV.pathChoice(map, "2,1", "diagonal").path), "| pathTo the same:", L(MV.pathTo(map, "2,1", "diagonal")));
console.log("the button:", SF.pathFlipHtml(true, "diagonal"), "|", SF.pathFlipHtml(false));
const fb = (src("module/move.mjs") + src("module/forcedmove.mjs"));
console.log("on the Push and the Pull, Tab flips it:", fb.includes('(mode === "push" || mode === "pull" ? pathFlipHtml(false) : "")') && fb.includes('if (ev.key === "Tab" && !repo) { ev.preventDefault(); ev.stopImmediatePropagation(); flipPath(); }'));

console.log("--- (4) G9: the urgent band, one sentence a moment, one question at a time");
const rx = (name, row, lead = "Orc Warrior's Strike would damage Lana", msg = "m1") => ({ name, itemUuid: `A.Item.${row}`, lead, srcName: "Orc Warrior", src: "Scene.s.Token.o", cost: "1R", msg, row });
const groups = HV.rxGroups([rx("Shield of Faith", 0), rx("Bulwark of Faith", 1), rx("Rebuke", 2, "Orc Warrior moves", "m2")]);
console.log("groups:", groups.map(g => `${g.lead}: ${g.rows.map(r => r.name).join(", ")}`).join(" | "));
const r = HV.rightHtml({ rxs: [rx("Shield of Faith", 0), rx("Bulwark of Faith", 1)], otherRx: [{ who: "Lana", actorUuid: "L", name: "Bear the Blow", itemUuid: "L.Item.b", cost: "0R" }], hiding: { rows: [], add: null } });
console.log("the sentence once:", (r.match(/would damage/g) ?? []).length === 1, "| Reactions:", /<span class="tg">Reactions<\/span>/.test(r), "| a line each:", (r.match(/class="rxl"/g) ?? []).length);
console.log("the order: urgent, then the question, then the rest:", /<div class="h3-sit on urg"><div class="h3-sit-urg"><div class="h3-si rxg">[\s\S]*<\/div><div class="h3-sit-scr"><div class="hb-ask"><\/div><div class="h3-sit-avail">/.test(r));
console.log("the moment's creature pings, the Reactions open their cards:", r.includes('data-ping="Scene.s.Token.o"') && r.includes('data-card="A.Item.0"') && r.includes('data-card="A.Item.1"'));
console.log(strip(HV.rxGroupHtml(groups[0])));
console.log("shown:", SF.shownAsk([]), SF.shownAsk([{ free: false }, { free: false }]), SF.shownAsk([{ free: true }, { free: false }]), SF.shownAsk([{ free: true }]));
console.log(SF.nextLineHtml('<button type="button" class="lk" data-card="j">Judge</button>', "Which creature?"));
console.log(SF.nextLineHtml("Strafe", "You Advance.", 1), "|", SF.nextLineHtml("Evade", ""));
const css = src("styles/hud.css");
console.log("the CSS: one shown, the rest wait; the urgent band out of the scroll:", css.includes("> .twod12-linebar.ask-wait { display: none !important; }") && css.includes(".twod12-hud .h3-sit-scr { flex: 1 1 0; min-height: 0; overflow-y: auto;") && src("module/hud.mjs").includes("for (const sl of root.querySelectorAll(\".hb-ask, .hud-ask\")) syncNext(sl);"));

console.log("--- (5) G11 to G14");
const gl = HV.grantLineHtml({ id: "i", name: "Interact", stamps: [{ ap: 0, label: "0 AP" }], grant: { effect: "e", index: 0 } });
console.log("Granted:", strip(gl), "| reads Use:", />Use<\/button>/.test(gl), "| its aria-label keeps the cost:", gl.includes('aria-label="Use Interact, 0 AP"'));
console.log("two Versions keep their stamps:", strip(HV.grantLineHtml({ id: "i", name: "Shot", stamps: [{ ap: 1, label: "1 AP" }, { ap: 2, label: "2 AP" }], grant: { effect: "e", index: 0 } })));
const pr = HV.sitItemHtml({ lead: "Prone", tag: "Move", btns: [{ label: "Stand · 1 AP" }, { label: "Crawl 1 · 1 AP", ol: true }, { label: "Crawl 3 · 2 AP", ol: true }, { label: "Break Free · 1 AP" }] });
console.log("Prone:", [...pr.matchAll(/class="hb-btn( q)?"[^>]*>([^<]*)</g)].map(m => `${m[2]}${m[1] ? " (outlined)" : " (filled)"}`).join(", "), "| in order, no spacer:", !pr.includes("h3-sp"));
console.log("the Crawls outlined in hud.mjs:", src("module/hud.mjs").includes('ol: k === "crawl" }); });'));
const mk = MK.placedHtml({ rows: [{ key: "m:judge", kind: "mark", what: "Judged", name: "Orc Warrior" }], folded: false, dir: "by" });
console.log("Marks:", strip(mk), "| the word plain text:", mk.includes('<span class="h3-mk-what">Judged</span>') && !/hb-btn[^"]*h3-mk-what/.test(mk));
console.log("Hiding: 22 px rows, the state 72 px, Add's two 84 px:", css.includes(".twod12-hud .h3-hd-r { min-height: 22px; font-size: 12px; padding: 0; }") && css.includes(".twod12-hud .h3-hd-r .h3-hd-st { width: 72px; padding: 0 4px; }") && css.includes(".twod12-hud .h3-hd-add .bs .hb-btn { width: 84px; gap: 3px; }"));
console.log("the Evade's bar: End move filled, the swap and Undo outlined:", fb.includes('give: \'<button type="button" class="lb-give lb-end fill">End move</button>\'') && fb.includes('\'<button type="button" class="lb-adv">') && fb.includes("const sw = swapState({ mode: bar.dataset.mode || \"evade\", left, total }); b.disabled = !sw.on;"));
const tp = src("module/template.mjs");
console.log("the apply window gone:", !tp.includes("label: centerTok ? `Apply, not") && !tp.includes('import("./pickbar.mjs")') && tp.includes("function confirmArea(o)"));
