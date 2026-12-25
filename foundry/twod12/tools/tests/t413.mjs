// Run with: node tools/tests/run.mjs (or node tools/tests/t413.mjs)
// v0.0.638 (Lucas, 2026-12-03: "A. All defaults"): the trigger stack as an order list: the turn order, one stack per event, numbered from the
// first to resolve, an Interrupt under the Reaction it answers, Resolve with two or more, the timer only skipping, "dropped" only on an Action still made.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = {};
let ids = 0;
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), randomID: () => `id${++ids}`, escapeHTML: s => s } };
const emitted = [], created = [];   // eslint-disable-line no-unused-vars
const users = [{ id: "gm", isGM: true, active: true }, { id: "p1", isGM: false, active: true }, { id: "p2", isGM: false, active: true }];
globalThis.Hooks = { on() {} };
globalThis.game = { settings: { get: (ns, k) => ({ reactionTimerOn: true, reactionTimer: 1 }[k] ?? true) }, user: users[0], users: Object.assign([...users], { get: id => users.find(u => u.id === id) }), socket: { emit: (ch, d) => emitted.push(d) }, combat: null, messages: { get contents() { return created; } } };
globalThis.ChatMessage = { create: async d => { const m = { ...d, id: `m${created.length}`, flags: d.flags, update: async u => { if (u.content) m.content = u.content; }, delete: async () => { const k = created.indexOf(m); if (k >= 0) created.splice(k, 1); m.deleted = true; }, getFlag: (ns, k) => m.flags?.[ns]?.[k] }; created.push(m); return m; } };
const src = f => fs.readFileSync(ROOT + f, "utf8");
const M = await import(ROOTURL + "module/moment.mjs");
const SO = await import(ROOTURL + "module/stackorder.mjs");
const SP = await import(ROOTURL + "module/stackpanel.mjs");
const txt = h => String(h ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

console.log("--- 1. the order (Lucas, 2026-12-03, idea A, default 3): the turn order, Interrupts first, then the GM's drag");
const rows = [
  { i: 0, kind: "trigger", state: "use", turn: 3, order: 0, itemName: "Judge" },
  { i: 1, kind: "trigger", state: "use", turn: 1, order: 0, itemName: "Dying Flare" },
  { i: 2, kind: "interrupt", state: "use", turn: 5, order: 0, itemName: "Shield of Faith" },
  { i: 3, kind: "trigger", state: "pass", turn: 0, order: 0, itemName: "Backhand" }
];
console.log("the turn order, the Interrupt first:", SO.stackOrder(rows).map(r => r.itemName).join(", "), "| numbers:", JSON.stringify([...SO.stackNumbers(rows)]));
console.log("a Trigger before the Interrupt refused:", M.setStackOrder(rows, [0, 2, 1]) === false, "| the GM's drag:", M.setStackOrder(rows, [2, 0, 1]), SO.stackOrder(rows).map(r => r.itemName).join(", "));
console.log("a Use no longer takes a place (it keeps the turn order):", (() => { const r2 = [{ i: 0, state: "wait", turn: 2 }, { i: 1, state: "wait", turn: 0 }]; M.answerRow(r2, 0, "use"); M.answerRow(r2, 1, "use"); return SO.stackOrder(r2).map(r => r.i).join(","); })());
console.log("the turn index:", M.turnIndex([{ token: { uuid: "T.a" } }, { actor: { uuid: "A.b" } }], "T.x", "A.b"), M.turnIndex([{ token: { uuid: "T.a" } }], "T.a", ""), M.turnIndex(null, "T.a", "A.a"));

console.log("--- 2. \"the triggering creature dropped\" (default 10)");
const strike = { base: { kind: "strike", face: { uuid: "T.orc", actorUuid: "A.orc" } } };
const at = (o) => ({ moment: "strikeDamage", targetActorUuid: "A.orc", ...o });
console.log("aimed at the attacker, it dropped:", M.spentByDrop(strike, at(), true), "| standing:", M.spentByDrop(strike, at(), false),
  "| aimed at an ally:", M.spentByDrop(strike, at({ targetActorUuid: "A.syl" }), true),
  "| the damage never lands:", M.spentByDrop({ base: { ...strike.base, never: true } }, at(), false));
// v0.0.771 (stage 7b): a row's fall: its trigger names a creature going Down (target:becomes:down; a stateChange)
console.log("never for a Down: its own fall", M.spentByDrop(strike, at({ moment: "damage", fall: true }), true), "| the mark fell", M.spentByDrop(strike, at({ moment: "stateChange", fall: true }), true),
  "| a landed damage", M.spentByDrop({ base: { kind: "landed", face: strike.base.face } }, at({ moment: "stateChange", fall: true }), true),
  "| keepDown", M.spentByDrop({ base: { ...strike.base, keepDown: true } }, at(), true));

console.log("--- 3. the panel: one line per Reaction, numbered from the first to resolve");
const R = (i, name, itemName, o = {}) => ({ i, name, itemName, kind: "trigger", ap: 0, answerer: "p1", actorUuid: `A.${i}`, targetName: name, state: "wait", order: 0, result: "", turn: i, ...o });
const down = { v: 2, id: "s1", host: "gm", key: "down:A.w", base: { kind: "landed", label: "Down", face: { name: "Sylwen" }, target: { name: "Grave Wisp" } }, rows: [R(0, "Grave Wisp", "Dying Flare", { answerer: "gm" }), R(1, "Aveline", "Judge")] };
let h = SP.stackPanelHtml([{ st: down, msgId: "m" }], { userId: "gm", isGM: true });
console.log("the event:", txt(h.match(/class="st-ev">(.*?)<\/span>/)?.[1]), "| rows:", (h.match(/class="st-row/g) ?? []).length, "| Use and Pass on each:", (h.match(/data-st-act="use"/g) ?? []).length,
  "| no numbers yet:", !/st-num">\d/.test(h), "| the title bar:", txt((h.match(/class="st-head[\s\S]*?<\/div>/)?.[0] ?? "").replace(/^[\s\S]*?class="st-ev">[\s\S]*?<\/span>/, "")));
h = SP.stackPanelHtml([{ st: down, msgId: "m" }], { userId: "p1", isGM: false });
console.log("a player: the wisp deciding, Aveline's buttons, no GM buttons:", h.includes("deciding"), (h.match(/data-st-act="use"/g) ?? []).length, !h.includes('data-st-act="skipAll"'));
down.rows[0].state = "use"; down.rows[1].state = "use"; down.ready = true;
h = SP.stackPanelHtml([{ st: down, msgId: "m" }], { userId: "gm", isGM: true });
console.log("both used: numbers", [...h.matchAll(/st-num">(\d)/g)].map(m => m[1]).join(","), "| grips (GM):", (h.match(/class="st-grip"/g) ?? []).length, "| Resolve:", h.includes('data-st-act="resolve"'), "| the title bar:", txt((h.match(/class="st-head[\s\S]*?<\/div>/)?.[0] ?? "").replace(/^[\s\S]*?class="st-ev">[\s\S]*?<\/span>/, "")));
console.log("a player sees no grips and no Resolve:", !SP.stackPanelHtml([{ st: down, msgId: "m" }], { userId: "p1" }).includes("st-grip"), !SP.stackPanelHtml([{ st: down, msgId: "m" }], { userId: "p1" }).includes('data-st-act="resolve"'));
const pass = { ...down, id: "s2", ready: false, rows: [R(0, "Grave Wisp", "Dying Flare", { state: "use" }), R(1, "Orc", "Backhand", { state: "pass" })] };
h = SP.stackPanelHtml([{ st: pass, msgId: "m" }], { userId: "gm", isGM: true });
console.log("a passed row: dimmed, last, no number:", /class="st-row passed"[^>]*data-st-row="1"/.test(h), [...h.matchAll(/st-num">(\d?)/g)].map(m => m[1] || "-").join(","), "| one used: no Resolve:", !h.includes('data-st-act="resolve"'));

console.log("--- 4. resolving: an Interrupt under the row it answers (\"then the stack goes on\")");
down.resolving = true; down.ready = false; down.rows[0].result = "run";
const kid = { v: 2, id: "k1", host: "p1", hold: true, parent: { id: "s1", row: 0, host: "gm" }, base: { kind: "damage", face: { name: "Grave Wisp" }, target: { name: "Sylwen" }, held: 8 }, rows: [R(0, "Aveline", "Shield of Faith", { kind: "interrupt", ap: 1 })] };
h = SP.stackPanelHtml([{ st: down, msgId: "m" }, { st: kid, msgId: "k" }], { userId: "gm", isGM: true });
console.log("one block:", (h.match(/class="st-moment"/g) ?? []).length, "| order of lines:", [...h.matchAll(/class="(st-row[^"]*|st-held)"/g)].map(m => m[1]).join(" / "));
console.log("the held line:", txt(h.match(/class="st-held">([\s\S]*?)<\/div>/)?.[1]), "| the Flare resolving, Judge next:", h.includes("st-now\">Resolving"), h.includes("st-faint\">Next"), "| the title bar:", txt((h.match(/class="st-head[\s\S]*?<\/div>/)?.[0] ?? "").replace(/^[\s\S]*?class="st-ev">[\s\S]*?<\/span>/, "")));
console.log("the GM's Skip passes the row being resolved:", h.includes('data-st-act="skipRun" data-st-id="s1"'));

console.log("--- 5. the record under the triggering card");
const done = { id: "s1", rows: [R(0, "Grave Wisp", "Dying Flare", { state: "use", result: "done", out: { tier: 2 }, kids: [{ name: "Aveline", itemName: "Shield of Faith", kind: "interrupt", result: "done", out: {} }] }), R(1, "Aveline", "Judge", { state: "use", result: "done", out: {} }), R(2, "Orc", "Backhand", { state: "pass" })] };
const RP = await import(new URL("../../module/rxreport.mjs", import.meta.url));
const rec = RP.reportHtml({ ...done, done: true, base: { kind: "landed", label: "Down", face: { name: "Orc" }, target: { name: "Grave Wisp" } } });
console.log("lines:", [...rec.matchAll(/<li class="rxr-st( kid)?"[^>]*>([\s\S]*?)<\/li>/g)].map(m => (m[1] ? "  " : "") + txt(m[2])).join(" | "));

console.log("--- 6. the wiring");
const mo = src("module/moment.mjs");
console.log("one stack per event (a key, the later ones join):", mo.includes("if (into) return joinMoment(into, ev, rows);") && mo.includes("key: `down:${subject.actor?.uuid ?? \"\"}`") && (mo.match(/key: `down:/g) ?? []).length === 2);
console.log("the Down's moments open together (one landed stack: damage and stateChange):", mo.includes('const events = [...(dealt > 0 ? [{ moment: "damage", damage: { pools } }] : []), ...(becomes.size ? [{ moment: "stateChange", damage: { pools } }] : [])];'));
console.log("the timer never resolves two or more:", mo.includes('if (stackOrder(st.rows).length > 1 && !st.ready && choice !== "resolve") {'));
console.log("a row waits for its Interrupts:", mo.includes("if (!res.skipped) res = { ...res, ...(await waitKids(L, r, skipped)) };"), "| the socket:", mo.includes('if (data.type === "rxKid")') && mo.includes('if (data.type === "rxMarkDown")'));
console.log("every reader uses one order:", ["module/moment.mjs", "module/stackpanel.mjs", "module/rxoverlay.mjs"].every(f => src(f).includes('from "./stackorder.mjs"')), "| no LIFO sort left:", !["module/moment.mjs", "module/stackpanel.mjs", "module/rxoverlay.mjs"].some(f => src(f).includes("(y.order - x.order)") || src(f).includes("(b.order || 0) - (a.order || 0)")));

console.log("--- 7. an attack whose damage is still to come keeps its row (so an Interrupt on it goes under it), until it lands or the GM's Continue");
down.rows[0].waitLand = true; down.rows[0].role = "attack";
h = SP.stackPanelHtml([{ st: down, msgId: "m" }], { userId: "gm", isGM: true });
console.log("the row says nothing of it:", !h.includes("Its damage next"), "| the title bar:", txt((h.match(/class="st-head[\s\S]*?<\/div>/)?.[0] ?? "").replace(/^[\s\S]*?class="st-ev">[\s\S]*?<\/span>/, "")));
console.log("the wiring:", mo.includes('if (!res.skipped && r.role === "attack" && res.ok && Number(res.tier) !== 1 && !r.landed) { r.waitLand = true;') && mo.includes("sourceLanded(s.actor.uuid)") && mo.includes('if (kid.op === "landed") { r.landed = true;'));

console.log("--- 8. v0.0.639: the last Reaction waits too; a failed attack (Tier 1) lets it go on; Dying Flare (v0.0.775: a Trigger)");
console.log("missedOn:", M.missedOn({ results: [{ uuid: "T.a", tier: 1 }] }, "T.a"), M.missedOn({ results: [{ uuid: "T.a", tier: 2 }] }, "T.a"), M.missedOn({ tier: 1 }, "T.x"), M.missedOn({ results: [{ uuid: "T.b", tier: 1 }] }, "T.a"));
console.log("a reaction to its own fall is never spent by a drop:", M.spentByDrop({ base: { kind: "down", face: { actorUuid: "A.orc" } } }, { moment: "damage", fall: true, targetActorUuid: "A.orc" }, true));
const wisp = JSON.parse(src("packs/_source/npcs/grave-wisp.npc.json")), flare = (wisp.items ?? []).find(i => i.name === "Dying Flare");
console.log("Dying Flare:", flare?.system?.reactionKind, JSON.stringify(flare?.system?.trigger));

console.log("--- 9. v0.0.775 (Lucas, 2026-12-14): Dying Flare is a Last Gasp Trigger after the damage: v0.0.640's \"lands\" setting left with its Interrupt");
console.log("landsAnyway left:", !("landsAnyway" in M), "| the wisp's card: heldDamage", flare?.system?.heldDamage ?? "none", "| Last Gasp:", (flare?.system?.traits ?? []).includes("lastgasp"),
  "| its Special left:", !/lands even if the Flare/.test(JSON.stringify(flare?.system ?? {})));
console.log("the wiring:", mo.includes("sourceDown(st)) st.base.never = true;") && mo.includes("if (st.hold) st.base.never = true;") && !mo.includes('heldDamage === "lands"'),
  "| the sheet:", src("module/fxreaction.mjs").includes('sel("heldDamage"') && !src("module/fxrules.mjs").includes('lands: "It lands even if its creature goes Down"'));
