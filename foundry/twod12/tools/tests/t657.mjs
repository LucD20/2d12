// Run with: node tools/tests/run.mjs (or node tools/tests/t657.mjs)
// v0.0.990 (Lucas, 2026-12-25: "A, but one more thing: There is no way to see how many actions each creature has at a glance, including yourself";
// design A of foundry/mockups/hud-order-area): the glance at the turn order over the HUD's right pane (hudview.mjs glanceHtml), each picture with that
// creature's AP; and hudtop.mjs topOver, what stands above the HUD moves up only where the glance is.
const ROOTURL = new URL("../../", import.meta.url);
globalThis.foundry = { utils: { deepClone: x => JSON.parse(JSON.stringify(x)) }, applications: { api: {} } };
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = {};
globalThis.game = { user: { isGM: true }, settings: { get: () => null }, i18n: { localize: s => s } };
const { glanceHtml } = await import(new URL("module/hudview.mjs", ROOTURL)), { topOver } = await import(new URL("module/hudtop.mjs", ROOTURL));
const r = (id, ap, x = {}) => ({ id, name: `N-${id}`, img: `${id}.png`, side: 1, ap, apMax: 4, slowed: 0, actorUuid: `Actor.${id}`, ...x });
const line2 = h => [...h.slice(h.indexOf("gl-r2")).matchAll(/data-id="(\w+)"|class="gl-ap[^"]*">(\d+)<|<small>Round<\/small><b>(\d+)|class="gl-more">(\+\d+)/g)].map(m => m[1] ?? (m[2] !== undefined ? `=${m[2]}` : m[3] ? `|R${m[3]}|` : m[4])).join(" ").replace(/ =/g, "=");
const rows = [r("a", 1), r("b", 3, { acting: true }), r("c", 0), r("d", 2, { side: -1, rxw: true })];
const o = { started: true, round: 2, rows }, h = glanceHtml(o, { w: 298, self: "Actor.a" });
console.log("the turns after the one acting, each with its AP, the round's end between:", line2(h));
console.log("who acts: its name and AP marks, no number:", h.includes('<span class="gl-name">N-b</span>'), (h.slice(0, h.indexOf("gl-r2")).match(/class="gl-ap/g) ?? []).length, "| the Round:", /gl-round"><small>Round<\/small> ?<b>2</.test(h));
console.log("0 AP is said as 0, marked:", h.includes('<b class="gl-ap none">0</b>'), "| a waiting Reaction:", (h.match(/gl-rx/g) ?? []).length, "| a click opens the Order tab:", /class="gl-now" data-hud="rtab" data-rtab="init"/.test(h));
console.log("no hover texts:", !/title=|data-tooltip/.test(h), "| the AP is in each picture's label:", (h.match(/aria-label="N-[acd], [^"]*\d AP/g) ?? []).length);
const many = [r("a", 4, { acting: true }), ..."bcdefghijklm".split("").map((k, i) => r(k, i % 5))];
console.log("thirteen creatures:", line2(glanceHtml({ ...o, rows: many }, { w: 298 })));
console.log("the same, the selected creature last: it keeps a place:", line2(glanceHtml({ ...o, rows: many }, { w: 298, self: "Actor.m" })));
console.log("a wider pane shows more:", line2(glanceHtml({ ...o, rows: many }, { w: 400 })));
const squad = [r("a", 4, { acting: true }), r("g1", 2, { squadPos: "sq-start" }), r("g2", 3, { squadPos: "sq-mid" }), r("g3", 1, { squadPos: "sq-end" })];
console.log("a squad: every member its own picture and AP:", line2(glanceHtml({ ...o, rows: squad })), "| joined:", (glanceHtml({ ...o, rows: squad }).match(/ sqj/g) ?? []).length);
console.log("the defeated one is left out:", line2(glanceHtml({ ...o, rows: rows.map(x => (x.id === "c" ? { ...x, defeated: true } : x)) })));
console.log("nothing before Begin, with no order, or with nobody acting:", JSON.stringify([glanceHtml({ ...o, started: false }), glanceHtml(null), glanceHtml({ ...o, rows: rows.map(x => ({ ...x, acting: false })) })]));
const hud = { top: 800 }, glance = { top: 740, left: 1100, right: 1400, height: 60 };
console.log("above the HUD: over the glance, beside it, no glance, no HUD:", topOver({ hud, glance, x0: 1300, x1: 1500 }), topOver({ hud, glance, x0: 0, x1: 1100 }), topOver({ hud, x0: 0, x1: 9999 }), topOver({ glance }));
