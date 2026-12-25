// Run with: node tools/tests/run.mjs (or node tools/tests/t648.mjs)
// v0.0.963 (Lucas, 2026-12-23: "make the encounter window look similar to the encounter window mode in the action hud"; "Build B"): the Combat tab
// (trackerview.mjs, pure; tracker.mjs mounts it): one list in the real order whose acting row opens, everything the old tab did, what a player
// doesn't get, the folded squad, Foundry's tracker kept underneath. The clicks, in a browser: gallery/looks/tracker.html.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url), src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
globalThis.foundry = { utils: { deepClone: x => JSON.parse(JSON.stringify(x)) }, applications: { api: {} } };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = {};
globalThis.game = { user: { isGM: true }, settings: { get: () => null }, i18n: { localize: s => s } };
const V = await import(new URL("module/trackerview.mjs", ROOTURL)), HV = await import(new URL("module/hudview.mjs", ROOTURL));
const sq = (ap, max = 4) => HV.marksHtml({ ap, max, slowed: 0, rap: 0, rapMax: 0, strikes: 0, showStrikes: false });
const P = (v, vm, r, rm) => ({ v, vm, r, rm }), fx = (...n) => n.map(x => ({ name: x, img: `systems/twod12/icons/conditions/token/${x.toLowerCase()}.svg` }));
const own = { canAp: true, canInit: true };
const rows = [
  { id: "k", name: "Kaela", img: "k.png", init: 20, side: 1, acted: true, marks: sq(1), pools: P(14, 20, 8, 16), ap: 1, ...own },
  { id: "a", name: "Aveline", img: "a.png", init: 19, side: 1, acting: true, marks: sq(4), marksKind: "turn", move: { n: 5, evade: false }, pools: P(17, 26, 12, 18), fx: fx("Empowered"), ap: 4, rap: 1, rapMax: 1, ...own },
  { id: "o", name: "Orc Warrior", img: "o.png", init: 17, side: -1, targeted: true, frozen: true, marks: sq(4), pools: P(22, 30, 14, 14), fx: fx("Riled", "Slowed", "Staggered", "Winded"), ap: 4, ...own },
  ...[1, 2, 3].map(n => ({ id: `g${n}`, name: `Goblin Sneak ${n}`, img: "g.png", init: 9, side: -1, squad: "g1", squadPos: ["sq-start", "sq-mid", "sq-end"][n - 1], hidden: n === 2, defeated: n === 3, marks: sq(3, 3), pools: P(6, 6, 4, 4), ap: 3, ...own }))
];
const order = { started: true, round: 2, gm: true, canAct: true, swapping: false, swapWhy: "", unrolled: 0, hasSnap: true, rows };
const m = { gm: true, enc: { at: 1, of: 2 }, momentum: 2, startsAt: 3, score: { score: 61, band: "Deadly", cls: "bad" }, order };
const ids = h => [...h.matchAll(/data-combatant-id="(\w+)"/g)].map(x => x[1]).join(" "), n = (h, re) => (h.match(re) ?? []).length;
const has = (h, ...k) => k.every(x => h.includes(x));
const block = (h, id) => { const i = h.indexOf(`data-combatant-id="${id}"`), j = h.indexOf("data-combatant-id=", i + 5); return h.slice(i, j < 0 ? undefined : j); };

const h = V.trackerHtml(m);
console.log("the real order, whoever acts:", ids(h), "| the acting row open in its place, with Move and Swap in words, Next in the head line (v0.0.998):", n(h, /class="it-big /g) === 1, has(block(h, "a"), "<span>Move</span> <b>5</b> sq", "</i> Swap</button>") && !block(h, "a").includes('data-tc="next"') && n(h, /data-tc="next"/g) === 1);
console.log("the GM's lines: encounters, the round's five buttons, the Score, the Builder:", has(h, "Encounter <b>1</b> of 2", 'data-ct="encprev" disabled', 'data-ct="encnext"', 'data-ct="encnew"'), ["prevround", "prev", "reset", "nextround", "end"].every(k => h.includes(`data-tc="${k}"`)), has(h, 'Encounter Score <b>61</b> · <span class="es-band is-bad">Deadly</span>', 'data-ct="builder"'), "| turn 2 of 6:", h.includes("turn 2 of 6"));
console.log("a row: both pools, two Effects then +2, Frozen, targeted:", has(block(h, "o"), "22/30", "14/14", "+2", "ct-frz", "tp-tgt"), n(block(h, "o"), /ct-fxi/g), "| the pools once in an opened row:", n(block(V.trackerHtml(m, { sel: "o" }), "o"), /22\/30/g));
const s = V.trackerHtml(m, { sel: "a" });
console.log("opened, the GM: Hide, Defeated, Ping, Target, the AP to type or step, its Reaction AP:", has(block(s, "a"), 'data-ct="hide"', 'data-ct="dead"', 'data-ct="ping"', 'data-ct="target"', 'data-ct="ap-"', 'type="number" min="0" data-ct="ap" value="4"', 'data-ct="ap+"', 'data-ct="rap"'), "| only that row:", n(s, /class="ct-tools"/g), "| no Fold outside a squad:", !block(s, "a").includes('data-ct="fold"'));
const pl = { ...m, gm: false, score: null, order: { ...order, gm: false, rows: rows.filter(r => !r.hidden).map(r => (r.side < 0 ? { ...r, hidden: false, pools: null, canAp: false, canInit: false } : r)) } };
const ph = V.trackerHtml(pl, { sel: "o" });
console.log("a player: no GM line, button or Score (Next on their own turn, v0.0.998):", !/ct-enc|data-tc="(?:prev|reset|end|begin|prevround|nextround)"|ct-foot|Encounter Score|data-ct="hide"|data-ct="dead"/.test(ph), "| a foe's tools: Ping and Target, no AP, no pools:", has(block(ph, "o"), 'data-ct="ping"', 'data-ct="target"') && !/ct-ap|ct-res/.test(block(ph, "o")), "| their own AP still theirs to type:", V.trackerHtml(pl, { sel: "a" }).includes('data-ct="ap"'));
const fold = new Set(["g1"]), f = V.trackerHtml(m, { fold });
console.log("a folded squad is one row:", ids(f), has(f, 'data-ct="unfold" data-squad="g1"', "Goblin Sneak <span class=\"ct-x\">×3</span>", "2 of 3 up"));
const act = id => ({ ...m, order: { ...order, rows: rows.map(r => ({ ...r, acting: r.id === id })) } });
console.log("it stays open while a member acts or can be picked for a swap:", !V.trackerHtml(act("g1"), { fold }).includes("ct-fold"), !V.trackerHtml({ ...m, order: { ...order, rows: rows.map(r => (r.id === "g1" ? { ...r, swapok: true } : r)) } }, { fold }).includes("ct-fold"));
const prep = { ...m, order: { ...order, started: false, unrolled: 1, rows: rows.map(r => ({ ...r, acting: false, init: r.id === "o" ? null : r.init })) } }, p = V.trackerHtml(prep);
console.log("before the fight: Init 1, Begin, End, Momentum 0 to 4 with 2 chosen, no large row, a die to roll:", has(p, "Init 1", 'data-tc="begin"', 'data-tc="end"', 'data-n="2" aria-pressed="true"', "PCs start at Escalation 3"), n(p, /data-ct="momentum"/g), !p.includes("it-big"), has(block(p, "o"), 'data-ct="roll"'));
const pr = (mine) => V.trackerHtml({ ...prep, gm: false, order: { ...prep.order, gm: false, rows: prep.order.rows.map(r => (r.id === "o" ? { ...r, canInit: mine } : r)) } });
console.log("a player rolls their own initiative, never a foe's:", has(pr(true), "Roll Initiative", 'data-ct="roll"'), !/data-tc="init"|data-ct="roll"/.test(pr(false)));
console.log("typing an initiative:", V.trackerHtml(m, { typing: "k" }).includes('class="tp-seal ct-type" type="number" step="any" data-ct="init" value="20"'));
const none = V.trackerHtml({ ...m, order: null, score: null, enc: { at: 0, of: 0 } }), nop = V.trackerHtml({ ...pl, order: null });
console.log("no encounter: New Encounter and the Builder; a player only the words:", has(none, "No encounter", "New Encounter", 'data-ct="builder"'), nop.includes("No encounter") && !nop.includes("<button"));
console.log("the gear's menu:", [...V.trackerHtml(m, { menu: true }).matchAll(/data-ct="set-\w+">([^<]+)/g)].map(x => x[1]).join(", "));
const q = V.trackerHtml({ ...m, order: { ...order, rows: [{ ...rows[0], name: '<b>"x"</b>', fx: [{ name: "a", img: `x');"y` }] }] } });
console.log("names and pictures are escaped:", !q.includes('<b>"x"</b>') && !q.includes(`');"y`), "| hover texts on the head line's buttons only, no id, no inline handler:", !/title=|data-tooltip|\sid=|\son\w+=/.test((h + s + p).replace(/<button type="button" class="tc-btn[^>]*>/g, "")));
console.log("Effects' pictures: a condition's and Foundry's own as a drawing in the text's color, another as it is:", JSON.stringify(["systems/twod12/icons/conditions/painted/prone.svg", "icons/svg/eye.svg", "icons/magic/x.webp"].map(V.fxPic)));

const t = src("module/tracker.mjs"), css = src("styles/chrome.css"), cb = src("module/combat.mjs");
console.log("Foundry's parts stay underneath and come back if ours fails:", css.includes(".twod12-trk > :not(.twod12-ctw) { display: none !important; }") && t.includes("m.host.classList.remove(HOST)"), "| the old fields are gone:", !cb.includes("renderCombatTracker") && !/twod12-ap\b|twod12-escore|twod12-reset|tc-group\b/.test(src("styles/system.css") + css.replace(/\.tc-groups/g, "")));
console.log("Classic only paints:", !/(^|[;{ ])(width|height|padding|margin|font|display|grid[\w-]*|gap)\s*:/m.test((src("styles/look-classic.css").split("/* 27. THE COMBAT TAB")[1] ?? "x{width:1}").split("*/").slice(1).join("")));
