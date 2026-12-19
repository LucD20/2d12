// Run with: node tools/tests/run.mjs (or node tools/tests/t210.mjs)
// v0.0.275 (pack RX-2, Lucas's design 2026-11-07): the Reactions message redesigned: the stack card (faces, a "pick one" group per creature with
// several Reactions to the same Action: one Use only, Pass removes the row), the GM's drag order and the map pins that follow it, the resolved
// message edited in place (one line that unfolds: the snapshot and the frozen stack), the result chips (blocked, tier, final damage, "never
// lands", "1R spent", "N hits"), the movement base slab with Move back, the map overlay's setting.
import { fileURLToPath as rootPath } from "node:url"; const ROOTURL = new URL("../../", import.meta.url).href, ROOT = rootPath(ROOTURL);
import fs from "node:fs";
globalThis.Combat = class {}; globalThis.CONFIG = {};
let ids = 0;
globalThis.foundry = { applications: { api: { DialogV2: {}, ApplicationV2: class {} }, ux: { TextEditor: { implementation: {} } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), randomID: () => `id${++ids}`, escapeHTML: s => s } };
const emitted = [], created = [], settings = [];
const users = [{ id: "gm", isGM: true, active: true }, { id: "p1", isGM: false, active: true }, { id: "p2", isGM: false, active: true }];
globalThis.Hooks = { on() {} };
globalThis.game = { settings: { get: (ns, k) => ({ reactionTimerOn: true, reactionTimer: 1 }[k] ?? true), register: (ns, k, d) => settings.push([k, d]) }, user: users[0], users: Object.assign([...users], { get: id => users.find(u => u.id === id) }), socket: { emit: (ch, d) => emitted.push(d) }, combat: null, messages: { get contents() { return created; } } };
let updates = 0;
globalThis.ChatMessage = { create: async d => { const m = { ...d, id: `m${created.length}`, flags: d.flags, update: async u => { updates++; if (u.content) m.content = u.content; for (const k of Object.keys(u)) { const x = k.match(/^flags\.twod12\.(?:-=)?(\w+)$/); if (x && (u[k] === null || typeof u[k] === "object")) delete m.flags?.twod12?.[x[1]]; } }, delete: async () => { const k = created.indexOf(m); if (k >= 0) created.splice(k, 1); m.deleted = true; }, getFlag: (ns, k) => m.flags?.[ns]?.[k] }; created.push(m); return m; } };
const src = f => fs.readFileSync(ROOT + f, "utf8");
const M = await import(ROOTURL + "module/moment.mjs");
const O = await import(ROOTURL + "module/rxoverlay.mjs");
const tick = () => new Promise(r => setTimeout(r, 20));
const txt = h => String(h ?? "").replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

console.log("--- pure pieces");
console.log("initials:", M.initials("Bandit Thug"), M.initials("Nari"), M.initials(""), "| colors in the order used:", [0, 1, 2, 3, 4].map(M.colorFor).join(" "));
// v0.0.771 (stage 7b): the role is the Reaction's traits and the side of the creature it is used on
console.log("roles from the Reaction's own data: a Strike", M.roleOf({ system: { traits: new Set(["strike"]) } }, "ally"), "| used on the attacker", M.roleOf({ system: { traits: new Set() } }, "enemy"), "| on an ally", M.roleOf({ system: { traits: new Set() } }, "ally"), "| no side", M.roleOf({ system: {} }, null));
const pts = M.pathSquares([{ x: 0, y: 0 }, { x: 300, y: 0 }, { x: 300, y: 200 }], 100);
console.log("the path's squares:", pts.map(p => `${p.x / 100},${p.y / 100}`).join(" "), "| a big token's squares are its size:", M.pathSquares([{ x: 0, y: 0 }], 100, 2, 2)[0].w);

console.log("--- one Reaction per creature for the same Action (the book, Chapter 2): the \"pick one\" group");
const mk = () => [
  { i: 0, actorUuid: "A.pal", answerer: "p1", state: "wait", order: 0, kind: "interrupt" },
  { i: 1, actorUuid: "A.pal", answerer: "p1", state: "wait", order: 0, kind: "interrupt" },
  { i: 2, actorUuid: "A.arc", answerer: "p2", state: "wait", order: 0, kind: "interrupt" }];
let rows = mk();
console.log("groups:", M.waitingGroups(rows).map(g => g.map(r => r.i).join("+")).join(" | "));
M.answerGroup(rows, 1, "use");
console.log("Use one option: its group is answered:", rows.map(r => `${r.i}:${r.state}`).join(" "), "| the other option can't be used now:", M.answerGroup(rows, 0, "use") === false, "| its color:", rows[1].color);
rows = mk(); M.answerGroup(rows, 0, "pass");
// v0.0.756 (Lucas: passing Steel Rebound passed Stone Blood too): Pass answers that option alone; the group header's Pass is "passAll"
console.log("Pass on one option passes it alone:", rows.map(r => r.state).join(","), "| groups left:", M.waitingGroups(rows).length);
rows = mk(); M.answerGroup(rows, 0, "passAll");
console.log("Pass on the group passes both:", rows.map(r => r.state).join(","), "| groups left:", M.waitingGroups(rows).length);

console.log("--- the live card");
const face = (name, disp) => ({ name, ini: M.initials(name), img: "", disp, uuid: `Scene.s.Token.${name}`, actorUuid: `Actor.${name}` });
const live = (rws, extra = {}) => ({ v: 2, id: "L", hold: true, deadline: 59000, now: 0, done: false, ready: false, base: { kind: "strike", label: "Strike", face: face("Bandit Thug", -1), target: face("Character", 1), held: 9 }, rows: rws, ...extra });
const R = (i, a, name, item, extra = {}) => ({ i, actorUuid: `Actor.${a}`, name, ini: M.initials(name), img: "", disp: 1, tokenUuid: `Scene.s.Token.${a}`, itemId: item, itemName: item, kind: "interrupt", role: "protect", ap: 1, targetUuid: "Scene.s.Token.Character", targetName: "Character", answerer: a === "pal" ? "p1" : "p2", state: "wait", order: 0, result: "", color: "", ...extra });
const r3 = [R(0, "arc", "Archer 1", "Covering Shot", { role: "attack", targetName: "Bandit Thug", targetUuid: "Scene.s.Token.Bandit Thug" }), R(1, "pal", "Paladin 1", "Shield of Faith"), R(2, "pal", "Paladin 1", "Bulwark of Faith")];
let h = M.rxCardHtml(live(r3));
console.log("header: Reactions, the clock, Skip all others:", h.includes('<span class="rx-ttl">Reactions</span>'), h.match(/rx-left">([^<]*)/)?.[1], h.includes('data-twod12="rxSkip"'));
console.log("one kind tag on the section:", h.includes('Can react <span class="rx-tag">Interrupt</span>'), "| none on the rows:", (h.match(/rx-tag/g) ?? []).length === 1);
console.log("the Archer's row:", txt(h.match(/<div class="rx-dl"[\s\S]*?<\/div>/)?.[0]), "| no build in parentheses:", !/\(\w+\)/.test(txt(h)));
console.log("the Paladin's group:", txt(h.match(/<div class="rx-grp"[\s\S]*?<\/div><\/div>/)?.[0]), "| options:", (h.match(/class="rx-ch"/g) ?? []).length, "| a single Pass for it:", (h.match(/rx-grp[\s\S]*?data-twod12="rxPassAll"/g) ?? []).length === 1);
console.log("the stack: only the base slab:", (h.match(/class="rx-it[ "]/g) ?? []).length, "|", txt(h.match(/<div class="rx-it rx-base"[\s\S]*?<\/div>/)?.[0]));
r3[0].state = "use"; r3[0].order = 1; r3[0].color = M.colorFor(0);
h = M.rxCardHtml(live(r3));
console.log("Archer used: its row left Can react:", !/class="rx-dl"/.test(h), "| a slab on top, its color:", h.match(/rx-it top"[\s\S]*?rx-sw" style="background:([^"]*)"/)?.[1], "|", txt(h.match(/<div class="rx-it top"[\s\S]*?<\/div>/)?.[0]));
r3[1].state = "pass"; r3[2].state = "pass";
h = M.rxCardHtml(live(r3));
console.log("Paladin passed: gone from the card (no \"Passed\" line):", !/rx-grp|Passed/.test(h), "| no Can react section left:", !h.includes("Can react"), "| Skip all others gone once all answered:", !h.includes("rxSkip"));
const mixed = [R(0, "arc", "Archer 1", "Shot", { kind: "trigger" }), R(1, "pal", "Paladin 1", "Shield")];
console.log("mixed kinds: a tag on each row:", (M.rxCardHtml(live(mixed)).match(/rx-tag/g) ?? []).length);
console.log("who sees Use / Pass: the owner", M.answersHere({}, { answerer: "p1" }, users[1]), "| another player", M.answersHere({}, { answerer: "p1" }, users[2]), "| the GM, for a player's creature (v0.0.277: the GM picks too)", M.answersHere({}, { answerer: "p1" }, users[0]), "| the GM's own", M.answersHere({}, { answerer: "gm" }, users[0]));

console.log("--- all answered: the GM's drag and the map's pins");
const two = [R(0, "arc", "Archer 1", "Covering Shot", { state: "use", order: 1, color: "#f0b54a", role: "attack" }), R(1, "pal", "Paladin 1", "Shield of Faith", { state: "use", order: 2, color: "#5fc4c0" })];
const rs = live(two, { ready: true });
h = M.rxCardHtml(rs);
console.log("no subtitle:", !h.includes("top resolves first"), "| grips:", (h.match(/class="rx-grip"/g) ?? []).length, "| numbers:", [...h.matchAll(/rx-num">(\d)/g)].map(m => m[1]).join(","), "| Begin (GM only; was Resolve, v0.0.783):", h.includes('class="rx-ft rx-gmonly"><button type="button" class="rx-btn rx-pri" data-twod12="rxBegin"'));
console.log("the pins: ", [...O.pinNumbers(rs)].map(([i, n]) => `row ${i}: ${n}`).join(", "), "| while the GM drags the Paladin on top:", [...O.pinNumbers(rs, [1, 0])].map(([i, n]) => `row ${i}: ${n}`).join(", "), "| a wrong list is ignored:", [...O.pinNumbers(rs, [0, 7])].map(([i, n]) => `${i}:${n}`).join(","));
console.log("the drop: the order set", M.setStackOrder(two, [0, 1]), M.stackOrder(two).map(r => r.itemName).join(" then "), "| a wrong list refused:", M.setStackOrder(two, [0, 0]), M.setStackOrder(two, [0]));
M.registerReactionSettings();
console.log("the overlay's setting:", JSON.stringify(settings.find(s => s[0] === "reactionOverlay")), "(registered with the Reactions settings:", src("module/moment.mjs").includes("O.registerOverlaySetting()"), ")");

console.log("--- the movement moment's base slab");
const mv = { v: 2, id: "mv", deadline: 0, done: false, rows: [R(0, "pal", "Paladin 1", "Opportunity Attack", { role: "attack", kind: "interrupt" })], base: { kind: "move", face: face("Bandit Thug", -1), squares: 4, back: { name: "Bandit Thug", squares: 4, used: false, tokenUuid: "Scene.s.Token.b" } } };
h = M.rxCardHtml(mv);
console.log("the base:", txt(h.match(/<div class="rx-it rx-base"[\s\S]*?<\/div>/)?.[0]), "| Move back on it:", /rx-base"[^]*?data-twod12="rxBack"/.test(h), "| no footer button any more:", !h.includes("rx-back\""));

console.log("--- the flow on the map: answers, Resolve, the results, the message edited in place");
globalThis.canvas = { ready: true, grid: { size: 100, isSquare: true }, scene: { id: "s" }, tokens: { placeables: [] } };
const mkItem = (id, name, sys) => ({ id, name, type: "action", getFlag: () => undefined, system: { reaction: true, reactionKind: "interrupt", reactsTo: "target", distance: "", frequency: "atwill", traits: new Set(), versions: [{ ap: 1 }], ...sys } });
const docs = {};
const mkTok = (id, name, x, disp, items, owner = "gm") => { const t = { id, name, center: { x: x * 100 + 50, y: 50 }, document: { id, uuid: `Scene.s.Token.${id}`, x: x * 100, y: 0, width: 1, height: 1, disposition: disp, hidden: false, texture: { src: `t/${id}.webp` } }, setTarget() {} }; t.document.object = t; t.actor = { documentName: "Actor", uuid: `Actor.${id}`, name, type: "character", system: {}, statuses: new Set(), itemTypes: { action: items }, items: { get: i => items.find(x => x.id === i) }, getFlag: () => undefined, getActiveTokens: () => [t], testUserPermission: u => u.id === owner }; t.document.actor = t.actor; docs[t.document.uuid] = t.document; docs[t.actor.uuid] = t.actor; return t; };
const pal = mkTok("pal", "Nari", 2, 1, [mkItem("sof", "Shield of Faith", { trigger: { moment: "damage", when: ["source:trait:strike", "target:ally", { atMost: ["target:distance", 5] }] } }), mkItem("bof", "Bulwark of Faith", { trigger: { moment: "damage", when: ["source:trait:strike", "target:ally", { atMost: ["target:distance", 5] }] } })], "p1");
const arc = mkTok("arc", "Lana", 6, 1, [mkItem("cs", "Covering Shot", { trigger: { moment: "damage", when: ["source:trait:strike", "target:ally", { atMost: ["target:distance", 10] }] }, reactsTo: "user" })], "p2");
const kry = mkTok("kry", "Krysta", 0, 1, []), ban = mkTok("ban", "Bandit", 1, -1, []);
canvas.tokens.placeables = [pal, arc, kry, ban];
globalThis.game.combat ??= { started: true, get combatants() { return (globalThis.canvas?.tokens?.placeables ?? []).map(t => ({ tokenId: t.id ?? t.document?.id })); } };   // v0.0.588: Reactions only in a started combat, from its creatures
globalThis.fromUuid = async u => docs[u] ?? null; globalThis.fromUuidSync = u => docs[u] ?? null;
const wait = M.damageMoment(kry.actor, { B: { l: 9, n: 0 }, M: { l: 0, n: 0 } }, { uuid: "Actor.ban", strike: true }, true);
await tick();
const msg = created.at(-1), rx = msg.flags.twod12.rx, nMsgs = created.length;
console.log("the rows:", rx.rows.map(r => `${r.name}/${r.itemName}/${r.role}`).join(" ; "), "| faces with images:", rx.rows.every(r => r.img.startsWith("t/")), "| the base:", rx.base.face.name, "->", rx.base.target.name, rx.base.held, "held");
await M.hostAnswer(rx.id, 1, "use", "p1");   // Bulwark (row 1) for Nari
console.log("Nari used Bulwark: Shield of Faith passed with it:", rx.rows.map(r => `${r.itemName}:${r.state}`).join(", "), "| a second Use refused:", (await M.hostAnswer(rx.id, 0, "use", "p1"), rx.rows[0].state));
await M.hostAnswer(rx.id, 2, "use", "p2");
console.log("all answered, two on the stack: waits for the GM:", rx.ready, "| the drag (a player's refused):", (await M.hostAnswer(rx.id, -1, "order", "p2", { ids: [2, 1] }), M.stackOrder(rx.rows).map(r => r.i).join(",")), "| the GM's:", (await M.hostAnswer(rx.id, -1, "order", "gm", { ids: [2, 1] }), M.stackOrder(rx.rows).map(r => r.i).join(",")));
emitted.length = 0;
M.hostAnswer(rx.id, -1, "resolve", "gm");
await tick();
let run = emitted.find(e => e.type === "rxRun");
console.log("first to resolve:", run.data.itemId, "on", run.data.targetName);
M.onSocket({ type: "rxRunDone", reqId: run.reqId, ok: true, tier: 2 });
await tick();
console.log("v0.0.638: its damage still to come: the stack waits:", emitted.filter(e => e.type === "rxRun").length === 1, "| its damage lands (the Bandit's source):"); M.sourceLanded(run.data.actorUuid);
await tick();
run = emitted.filter(e => e.type === "rxRun")[1];
console.log("then:", run.data.itemId, "on", run.data.targetName);
M.onSocket({ type: "rxRunDone", reqId: run.reqId, ok: true, tier: 3, half: null });
const res = await wait;
console.log("the moment's answer:", JSON.stringify({ ...res, id: !!res.id }));
console.log("edited in place, no new message:", created.length === nMsgs, msg.content.startsWith('<div class="twod12 chat rx2 rx-done"'), "| no overlay for it any more (done):", rx.done);
await M.noteLanded(res.id, { final: 4, blocked: 5 });
const line = msg.content.match(/<div class="rx-line"[\s\S]*?<\/button><\/div>/)?.[0] ?? "";
console.log("the collapsed line:", txt(line), "| faces in resolve order:", [...line.matchAll(/class="rx-av[^"]*" style="[^"]*" aria-label="([^"]*)"/g)].map(m => m[1]).join(", "), "| icons (Font Awesome, v0.0.276):", [...line.matchAll(/class="rx-i (fa-\w+ fa-[\w-]+)/g)].map(m => m[1].split(" ")[1]).join(" "), "| no <svg> in the content:", !msg.content.includes("<svg"));
console.log("the result chip: struck held, final:", line.match(/rx-out dmg">(.*?)<\/span>/)?.[1]);
const full = msg.content.match(/<div class="rx-full">[\s\S]*$/)?.[0] ?? "";
console.log("unfolded: header", txt(full.match(/<div class="rx-hd">[\s\S]*?<\/div>/)?.[0]), "| the map button (v0.0.281, replaces the snapshot):", full.includes('class="rx-hb rx-replay" data-twod12="rxPan"'), "| its labels (drawn on each client, v0.0.276):", [...M.snapshotSvg(rx).matchAll(/font-weight="700" fill="[^"]*">([^<]*)<\/text><\/g>/g)].map(m => m[1]).filter(s => s.includes("·") || s.includes("→")).join(" ; "));
console.log("the frozen stack:", [...full.matchAll(/<div class="rx-it[^"]*"[\s\S]*?<\/div>/g)].map(m => txt(m[0])).join(" | "), "| no grips:", !full.includes("rx-grip"));

console.log("--- the edge case: the attacker drops before the rest resolve");
const wait2 = M.damageMoment(kry.actor, { B: { l: 9, n: 0 }, M: { l: 0, n: 0 } }, { uuid: "Actor.ban", strike: true }, true);
await tick();
const msg2 = created.at(-1), rx2 = msg2.flags.twod12.rx;
await M.hostAnswer(rx2.id, 0, "use", "p1"); await M.hostAnswer(rx2.id, 2, "use", "p2");
await M.hostAnswer(rx2.id, -1, "order", "gm", { ids: [2, 0] });   // v0.0.638: the turn order put Shield of Faith first; the GM drags Covering Shot on top
emitted.length = 0;
M.hostAnswer(rx2.id, -1, "resolve", "gm");
await tick();
run = emitted.find(e => e.type === "rxRun");
console.log("Covering Shot resolves first:", run.data.itemId);
ban.actor.system.atZero = true;   // its shot took the Bandit Down
await ChatMessage.create({ content: "the shot's roll card", flags: {} });   // a card lands under the live message (v0.0.278)
M.onSocket({ type: "rxRunDone", reqId: run.reqId, ok: true, tier: 3 });
await tick();
M.hostAnswer(rx2.id, -1, "skipRun", "gm");   // v0.0.638: the GM's Continue (the shot's damage is still to come)
await tick();
run = emitted.filter(e => e.type === "rxRun")[1];
console.log("v0.0.638 (default 10): Shield of Faith, aimed at Krysta, still resolves:", run.data.spend !== true, run.data.itemId);
M.onSocket({ type: "rxRunDone", reqId: run.reqId, ok: true });
const res2 = await wait2;
const moved = created.find(m => m.flags?.twod12?.rx?.id === rx2.id);
console.log("v0.0.278: resolved under the card: a new message at the bottom", moved !== msg2 && created.at(-1) === moved, "| v0.0.347: the live one left a short line:", !msg2.deleted && /class="twod12 chat rx2 rxused"/.test(msg2.content) ? msg2.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "no", "| one message for the moment:", created.filter(m => m.flags?.twod12?.rx?.id === rx2.id).length);
msg2.content = moved.content;
console.log("the damage never lands:", res2.never, "| the chips:", [...msg2.content.matchAll(/rx-out (\w+)">([^<]*(?:<s>[^<]*<\/s>[^<]*)?)/g)].map(m => `${m[1]}:${txt(m[2])}`).join(" ; "), "| struck through:", (msg2.content.match(/<s>/g) ?? []).length >= 2);
const dm = src("module/damage.mjs");
console.log("damage.mjs: never lands empties the damage:", dm.includes("if (r.never) { for (const p of [\"B\", \"M\"]) for (const k of [\"l\", \"n\"]) a[p][k] = 0; await M.noteLanded(rxIds, { never: true, final: 0 }); return 0; }"), "| the final damage and the protection written back:", dm.includes("await M.noteLanded(rxIds[0], { final, blocked: Math.min(rxGained, (Number(a.reduced) || 0) + (Number(g.taken) || 0)) });"));
ban.actor.system.atZero = false;

console.log("--- result chips");
const C = (role, out, extra = {}) => M.outChip({ role, ap: 1, out, result: "done", ...extra });
console.log("blocked:", JSON.stringify(C("protect", { blocked: 5 })), "| tier:", C("attack", { tier: 2 }).text, C("attack", { tier: 1 }).text, "| Down:", C("attack", { tier: 3, down: true }).text, "| spent:", C("protect", { spent: true }).text, "| failed:", C("attack", {}, { result: "failed" }).text, "| nothing read: no chip:", C("protect", {}), C("attack", {}));
const B = (st) => JSON.stringify(M.baseChip({ rows: [], hold: false, done: true, ...st }));
console.log("base: held", B({ hold: true, base: { held: 9 } }), "| final", B({ hold: true, base: { held: 9, final: 4 } }), "| same", B({ hold: true, base: { held: 9, final: 9 } }), "| never", B({ hold: true, base: { held: 9, never: true } }));
const hits = [{ state: "use", role: "attack", out: { tier: 2 } }, { state: "use", role: "attack", out: { down: true } }, { state: "use", role: "attack", out: { tier: 1 } }, { state: "use", role: "protect", out: {} }];
console.log("movement: N hits", B({ base: { kind: "move" }, rows: hits }), "| one", B({ base: { kind: "move" }, rows: hits.slice(0, 1) }), "| a Trigger's dealt damage", B({ base: { kind: "landed", dealt: 6 } }));

console.log("--- wired");
const tw = src("module/twod12.mjs"), mo = src("module/moment.mjs"), css = src("styles/system.css");
console.log("the overlay's hooks with the moment's:", mo.includes("O.registerOverlayHooks()"), "| the message syncs it:", mo.includes("O.syncOverlay(st)"), "| the old messages keep their look:", mo.includes("if (st.v !== 2) return oldRender(st, el);"), "| the chat hooks:", tw.includes('Hooks.on("renderChatMessageHTML", rxRender)'));
console.log("no second post:", !mo.includes("again: true"), "| no Foundry window:", !/DialogV2|Dialog\./.test(mo + src("module/rxoverlay.mjs")), "| the CSS block:", css.includes("/* v0.0.275 (pack RX-2, Lucas's design 2026-11-07"), "| no explanation paragraph or \"Every row is answered\":", !mo.includes("Every row is answered") && !mo.includes("nothing waits (Foundry moves the token first"));

console.log("--- v0.0.276 (Lucas tested v0.0.275)");
console.log("names without the build:", M.cleanName("Archer 1 (Double Shot, Marksman)"), "|", M.cleanName("Bandit Thug"), "|", M.cleanName("(odd)"));
console.log("no <svg> in any card:", ![M.rxCardHtml(live(r3)), M.rxCardHtml(rs), M.rxCardHtml(mv), msg.content, msg2.content].some(h => h.includes("<svg")), "| no snapshot box any more (v0.0.281):", !msg.content.includes("rx-mini"));
const oa = { v: 2, done: true, resolvedAt: 1000, hold: false, base: { kind: "move" }, rows: [{ i: 0, state: "use", role: "attack", actorUuid: "Actor.pal", targetUuid: "Scene.s.Token.ban", result: "done", out: { tier: 0 } }, { i: 1, state: "use", role: "attack", actorUuid: "Actor.arc", targetUuid: "Scene.s.Token.ban", result: "done", out: { tier: 0 } }] };
console.log("Opportunity Attack before its Weapon Attack: no chip (not \"0 hits\"):", M.baseChip(oa), "| no slab chip:", M.outChip(oa.rows[0]));
const card = (actorUuid, tier) => ({ flags: { twod12: { action: { actorUuid, tier, results: undefined } } } });
console.log("its Weapon Attack card later: answers", M.lateTier(oa, card("Actor.pal", 2), 2000).map(h => `row ${h.r.i} T${h.tier}`).join(), "| another's card:", M.lateTier(oa, card("Actor.kry", 3), 2000).length, "| a card with no tier:", M.lateTier(oa, card("Actor.pal", 0), 2000).length, "| too late (5 min):", M.lateTier(oa, card("Actor.pal", 2), 1000 + 5 * 60000 + 1).length);
oa.rows[0].out.tier = 2; oa.rows[1].out.tier = 1;
console.log("both known: the chip", JSON.stringify(M.baseChip(oa)), "| wired:", src("module/moment.mjs").includes("registerLateResults();"));

console.log("--- v0.0.277 (Lucas tested v0.0.276)");
console.log("the GM picks on every row (no \"deciding...\"):", M.answersHere({}, { answerer: "p1" }, users[0]), "| a player still only on his own:", M.answersHere({}, { answerer: "p1" }, users[2]));
// a movement that walks past the Paladin and away: start and end far from it, one square of the path next to it
const opp = mkTok("opp", "Watcher", 5, 1, [mkItem("oa", "Opportunity Attack", { trigger: { moment: "movement", when: ["user:enemy", { atMost: ["user:distance", 1] }] }, reactsTo: "user" })], "p1");
const walker = mkTok("wlk", "Walker", 2, -1, []);
opp.document.y = 0; walker.document.y = 100;
canvas.tokens.placeables = [opp, walker];
const path = M.movePlaces([{ x: 200, y: 100 }, { x: 900, y: 100 }], 100, { width: 1, height: 1 });
console.log("the path's squares:", path.length, "| left:", path.slice(0, -1).map(p => p.x / 100).join(","));
const evMove = (left) => ({ moment: "movement", point: "any", user: { actor: walker.actor, token: walker, at: left } });
console.log("measured only where it started: offered", (await M.collectTriggered(evMove([{ x: 200, y: 100, width: 1, height: 1 }]))).rows.length, "| on every square it left:", (await M.collectTriggered(evMove(path.slice(0, -1)))).rows.map(r => `${r.actor.name}'s ${r.item.name} (${r.dist} sq)`).join(", "));
const mm = src("module/moment.mjs");
console.log("the movement moment uses the path:", mm.includes('{ moment: "movement", user: { actor, token: tok, at: left } }, { moment: "entering", user: { actor, token: tok, at: entered } }')   /* v0.0.771: the two moments, each on its squares */, "| a square holds by the trigger:", mm.includes("const holdsAt = r => sq => squareHolds(RQ, r, actor, tok, sq);"), "| a split movement keeps listening:", mm.includes("if (!movement?.pending?.waypoints?.length) moving.delete(doc.id);"));
const U = await import(ROOTURL + "module/util.mjs");
console.log("removing a key: the old syntax without Foundry:", JSON.stringify(U.unset("flags.twod12.ignoreTerrain")));
globalThis.foundry.data = { operators: { ForcedDeletion: class FD {} } };
const un = U.unset("flags.twod12.ignoreTerrain");
console.log("with V14's ForcedDeletion:", Object.keys(un).join(), un["flags.twod12.ignoreTerrain"]?.constructor?.name, "| no \"-=\" left in module/:", !fs.readdirSync(ROOT + "module").filter(f => f !== "util.mjs" && f !== "mark.mjs").some(f => /-=[a-zA-Z]/.test(src("module/" + f))));
delete globalThis.foundry.data;
const T = await import(ROOTURL + "module/ticker.mjs");
game.combats = { has: id => id === "live" };
console.log("a Turn Log line for a deleted combat is skipped:", await T.logEvent({ parent: { id: "gone" }, getFlag: () => [] }, { k: "move" }), "| ticker.mjs checks it:", src("module/ticker.mjs").includes("if (combatGone(c)) return null;") && src("module/ticker.mjs").includes("!c.parent.combatants.has(c.id)"));

console.log("--- v0.0.278 (Lucas tested v0.0.277)");
console.log("the snapshot's positions are a list (a uuid key would be split by Foundry's flags):", Array.isArray(rx.snap.pos), rx.snap.pos.map(p => p.u.split(".").at(-1)).join(","), "| drawn from it:", (M.snapshotSvg(rx).match(/<circle /g) ?? []).length, "circles");
const mo3 = src("module/moment.mjs"), ov = src("module/rxoverlay.mjs");
console.log("resolved: posted again at the bottom (the live copy deleted):", mo3.includes("L.msg = await toBottom(L.msg, st);") && mo3.includes("await msg.delete();"), "| again under a late roll card:", mo3.includes("F2.msg = await toBottom(F2.msg, F2.st);"), "| the overlay above the tokens:", ov.includes("addOnTop(layer, Z.ACTIVE);"));   // v0.0.613 (B2): through the shared helper

console.log("--- v0.0.279 (Lucas tested v0.0.278)");
const svg279 = M.snapshotSvg(rx);
console.log("the snapshot: no labels on the lines, a numbered pin on each reactor:", [...svg279.matchAll(/<title>(\d\.[^<]*)<\/title>/g)].map(m => m[1]).join(" ; "), "| the damage stays over the target:", /9 → 4/.test(svg279));
console.log("closer in: a token's radius", M.snapshotLayout({ snap: { gs: 70, pos: [{ u: "a", x: 0, y: 0 }, { u: "b", x: 70, y: 70 }] } }).r, "(was 11 at most)");
console.log("the frozen stack shows the target's face:", /rx-vs">vs<\/span><span class="rx-av rx-av-m"[^>]*aria-label="Krysta"/.test(msg.content));
// Move back to the last possible square: a path of 6 squares along a row, a watcher next to square 3 (range 1), another far
const P6 = [0, 1, 2, 3, 4, 5].map(x => ({ x: x * 100, y: 0 }));
const d = (at, sq) => Math.max(Math.abs(at.x - sq.x), Math.abs(at.y - sq.y)) / 100;
// v0.0.771 (stage 7b): a row says where its trigger holds (squareHolds in moment.mjs: the mover on that square)
const W = (moment, range, at, more = () => true) => ({ moment, name: "", holds: sq => d(at, sq) <= range && more(sq) });
console.log("Opportunity Attack (would leave a square): the last square left within 1:", M.backSquareIndex(P6, [W("movement", 1, { x: 300, y: 100 })]), "| two watchers, the later wins:", M.backSquareIndex(P6, [W("movement", 1, { x: 100, y: 100 }), W("movement", 1, { x: 400, y: 100 })]), "| the last square is never left:", M.backSquareIndex(P6, [W("movement", 1, { x: 600, y: 100 })]));
console.log("entering (Overwatch's kind): the square before the first one entered where it holds:", M.backSquareIndex(P6, [W("entering", 10, { x: 0, y: 500 }, sq => sq.x >= 300)]), "| none: back to the start", M.backSquareIndex(P6, [W("entering", 1, { x: 0, y: 900 })]));
console.log("the refund for part of the way (2 of 5 squares back):", JSON.stringify(M.partialRefund({ moveLeft: 5, freeMove: 0 }, { moveLeft: 0, freeMove: 0 }, 2 / 5)), "| all the way:", JSON.stringify(M.partialRefund({ moveLeft: 5 }, { moveLeft: 0 }, 1)));
const mo4 = src("module/moment.mjs");
console.log("a Pass offers it again on the next square (only a Use blocks the Move Action):", mo4.includes("if (usedOn.has(k) || pendingOn.has(k)) return false; pendingOn.add(k);") && mo4.includes("if (u.ok || u.spent) usedOn.add("), "| Shift+click goes back to the start:", mo4.includes("moveBack(msg, st, !!(ev ?? globalThis.event)?.shiftKey)"), "| the square marked on the map:", src("module/rxoverlay.mjs").includes("if (b.backAt)"));

console.log("--- v0.0.280 (Lucas: pick the square in the bottom bar)");
console.log("every square where a Reaction could come, the last first:", M.backSquareIndices(P6, [W("movement", 1, { x: 100, y: 100 }), W("movement", 1, { x: 400, y: 100 })]).join(","), "| the default is still the last:", M.backSquareIndex(P6, [W("movement", 1, { x: 100, y: 100 })]));
const ch = M.backChoices({ total: 5, start: { x: 0, y: 0 }, squaresAt: [{ idx: 4, x: 400, y: 0 }, { idx: 2, x: 200, y: 0 }, { idx: 0, x: 0, y: 0 }] });
console.log("the bar's choices:", ch.map(c => `${c.id}: ${c.label} (${c.steps} refunded)`).join(" ; "), "| the start square is not listed twice:", ch.filter(c => c.idx === 0).length);
const pb = src("module/pickbar.mjs"), mo5 = src("module/moment.mjs");
console.log("the bottom bar takes squares as well as tokens (clicked on the map too):", pb.includes("const toks = o.free ? [] : (o.options ?? []).filter(x => (x.token || x.cells?.length) && !x.off);")   /* v0.0.529: not an option shown off */ && pb.includes("const cellsOf = x => x.cells ?? T.tokenCells(x.token);"), "| Move back opens it when there is a choice:", mo5.includes("if (!toStart && b.start && choices.length > 2)") && mo5.includes('const { pickBar } = await import("./pickbar.mjs");'), "| no Foundry window:", !/DialogV2|Dialog\./.test(mo5));

console.log("--- v0.0.281 (Lucas: \"Ally T1/2/3/not used vs Target\", drop the chat's grid, the overlay's labels overlapped)");
const rows281 = [...msg.content.matchAll(/<div class="rx-it rx-res[^"]*"[^>]*data-twod12="rxOpen" aria-label="([^"]*)">([\s\S]*?)<\/div>/g)];
console.log("the resolved rows:", rows281.map(m => txt(m[2])).join(" | "), "| a click opens the Action:", rows281.map(m => m[1]).join(" ; "));
console.log("a result not read yet: an ellipsis pill:", M.rxCardHtml({ v: 2, id: "q", done: true, base: { kind: "move" }, rows: [{ i: 0, state: "use", order: 1, role: "attack", itemName: "OA", targetName: "X", targetImg: "", ap: 1, result: "done", out: {} }] }).includes('rx-out none">\u2026'));
const ov281 = src("module/rxoverlay.mjs"), mo281 = src("module/moment.mjs");
console.log("the overlay: no name on the lines, a pin on the reactor, the name on hover:", !ov281.includes("const lb = tag(r.itemName, r.color, NAVY, Math.round(fs * 0.85));\n    const shift") && ov281.includes("const lb = tag(r.itemName"), "| the map button replays the moment where everyone stood:", mo281.includes("if (O.replayOverlay(st, { label: baseChip(st)?.short ?? \"\" }))"));
console.log("the frozen positions read back:", [...O.frozenPos(rx)].map(([u]) => u.split(".").at(-1)).join(","), "| an old object form too:", [...O.frozenPos({ snap: { pos: { a: { x: 1, y: 2 } } } })].length);
console.log("a Reaction that posted its card counts as used:", mo281.includes("if (!ok && fresh.some(m => (m.getFlag?.(F, \"action\") ?? m.flags?.[F]?.action)?.actorUuid === actor.uuid)) ok = true;"));

console.log("--- v0.0.282 (Lucas: no timer by default; a Cancel for the whole thing; deleting the message cancels it)");
console.log("the timer is off by default:", JSON.stringify(settings.find(s => s[0] === "reactionTimerOn")?.[1]?.default));
canvas.tokens.placeables = [pal, arc, kry, ban];
const w3 = M.damageMoment(kry.actor, { B: { l: 9, n: 0 }, M: { l: 0, n: 0 } }, { uuid: "Actor.ban", strike: true }, true);
await tick();
const m3 = created.at(-1), rx3b = m3.flags.twod12.rx;
console.log("the GM's Cancel in the header:", m3.content.includes('data-twod12="rxCancel"'), "| a player can't cancel:", (await M.hostAnswer(rx3b.id, -1, "cancel", "p1"), rx3b.done));
await M.hostAnswer(rx3b.id, 0, "use", "p1"); await M.hostAnswer(rx3b.id, 2, "use", "p2");
console.log("confirmed, before Resolve:", rx3b.ready, "| the Cancel still there:", m3.content.includes('data-twod12="rxCancel"'));
emitted.length = 0;
await M.hostAnswer(rx3b.id, -1, "cancel", "gm");
const r3c = await w3;
console.log("the GM cancels: nothing resolved:", emitted.filter(e => e.type === "rxRun").length, "| the damage goes on as if nobody reacted:", JSON.stringify(r3c), "| the message:", txt(m3.content.match(/<div class="rx-line"[\s\S]*?<\/button><\/div>/)?.[0]));
console.log("a click after it does nothing:", (await M.hostAnswer(rx3b.id, -1, "resolve", "gm"), emitted.filter(e => e.type === "rxRun").length));
const w4 = M.damageMoment(kry.actor, { B: { l: 9, n: 0 }, M: { l: 0, n: 0 } }, { uuid: "Actor.ban", strike: true }, true);
await tick();
const rx4 = created.at(-1).flags.twod12.rx;
await M.hostAnswer(rx4.id, -1, "deleted", "gm");
console.log("its message deleted: the moment is cancelled, no timer left to resolve it:", JSON.stringify(await w4), "| wired to the delete hook:", src("module/moment.mjs").includes('Hooks.on("deleteChatMessage", msg => {') && src("module/moment.mjs").includes("!L.st.done) hostAnswer(st.id, -1, \"deleted\", game.user.id);"));
