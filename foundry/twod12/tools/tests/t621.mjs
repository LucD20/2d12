// Run with: node tools/tests/run.mjs (or node tools/tests/t621.mjs)
// v0.0.930 (Lucas: "It needs to show, step by step, each reaction, who did it etc.", "Put it under the attack's card"): the report of a resolved
// Reaction moment (rxreport.mjs): who used what, when, on whom and what came of it; kept on the triggering card's message, drawn at render.
globalThis.HTMLElement ??= class {};
const sent = [], msgs = new Map();
const message = (id, isOwner) => { const m = { id, isOwner, flags: { twod12: {} }, getFlag: (f, k) => m.flags[f]?.[k], update: async d => { for (const [k, v] of Object.entries(d)) { const p = k.split("."), last = p.pop(); let o = m; for (const x of p) o = o[x] ??= {}; o[last] = v; } } }; msgs.set(id, m); return m; };
globalThis.game = { user: { id: "p1", isGM: false }, users: { activeGM: { id: "gm" } }, messages: { get: id => msgs.get(id) }, socket: { emit: (_c, d) => sent.push(d) } };
const R = await import(new URL("../../module/rxreport.mjs", import.meta.url));
const { readFileSync } = await import("node:fs"), src = p => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const txt = h => String(h ?? "").replace(/<[^>]+>/g, " ").replace(/&minus;/g, "−").replace(/&#9654;/g, "").replace(/&rarr;/g, "→").replace(/\s+/g, " ").trim();
const steps = h => [...h.matchAll(/<li class="rxr-st([^"]*)"[^>]*>([\s\S]*?)<\/li>/g)].map(m => `${m[1].trim() ? `(${m[1].trim()}) ` : ""}${txt(m[2])}`).join(" | "), line = h => txt(h.match(/<summary>([\s\S]*?)<\/summary>/)[1]);
const show = (name, st, o) => { const h = R.reportHtml(st, o); console.log(`${name}: [${line(h)}]\n   ${steps(h)}${/rxr-ft/.test(h) ? `\n   foot: ${txt(h.match(/<div class="rxr-ft">([\s\S]*?)<\/div>/)[1])}` : ""}`); return h; };
const row = (i, name, itemName, o = {}) => ({ i, name, itemName, actorUuid: name, ap: 1, kind: "interrupt", moment: "damage", role: "protect", targetName: "Aveline", state: "use", order: i + 1, result: "done", out: {}, ...o });
const smash = { kind: "strike", label: "Strike", action: "Overhead Smash", face: { name: "Ogre Chieftain" }, target: { name: "Aveline" }, held: 14, final: 4 };

console.log("--- 1. the steps");
show("two protections, each with its own number", { id: "a", done: true, hold: true, base: smash, rows: [row(0, "Durgan (Dwarf Paladin)", "Shield of Faith", { out: { blocked: 3 } }), row(1, "Kaela", "Bear the Blow", { out: { blocked: 7, how: "half" } }), row(2, "Sylwen", "Snap Shot", { state: "pass" })] });
show("a Guard took the rest", { id: "b", done: true, hold: true, base: { ...smash, final: 5 }, rows: [row(0, "Durgan", "Shield of Faith", { out: { blocked: 7 } })] });
show("three after an attack", { id: "c", done: true, base: { kind: "against", label: "Stab", face: { name: "Goblin Sneak" }, target: { name: "Sylwen" } }, rows: [row(0, "Aveline", "Rebuke", { kind: "trigger", moment: "actionRoll", role: "", targetName: "Goblin Sneak" }), row(1, "Kaela", "Snap Shot", { kind: "trigger", moment: "actionRoll", role: "attack", targetName: "Goblin Sneak", out: { tier: 3, crit: true, down: true }, kids: [{ name: "Goblin Shaman", itemName: "Hex Ward", result: "done", out: { blocked: 2 } }] }), row(2, "Sylwen", "Take the Opening", { kind: "trigger", moment: "actionRoll", role: "attack", result: "spent", targetName: "Goblin Sneak", out: { spent: true } })] });
const mv = show("a movement, its own line", { id: "d", done: true, base: { kind: "move", face: { name: "Orc Warrior" }, squares: 4, back: { name: "Orc Warrior", squares: 2, tokenUuid: "t" } }, rows: [row(0, "Kaela", "Opportunity Attack", { kind: "trigger", moment: "movement", role: "attack", targetName: "Orc Warrior", out: { tier: 1 } })] }, { own: true, map: true });
console.log("Move back on the closed line and in the foot:", (mv.match(/data-twod12="rxBack"/g) ?? []).length, "| it went back: none left:", !R.reportHtml({ id: "d", base: { kind: "move", face: { name: "Orc" }, back: { name: "Orc", used: true } }, rows: [] }, { own: true }).includes("rxBack"));
show("never lands", { id: "e", done: true, hold: true, base: { kind: "use", label: "Overhead Smash", face: { name: "Ogre Chieftain" }, never: true }, rows: [row(0, "Kaela", "Snap Shot", { moment: "actionUse", role: "attack", targetName: "Ogre Chieftain", out: { tier: 3, down: true } })] }, { own: true });
show("the GM cancelled", { id: "f", done: true, cancelled: true, closed: "Cancelled by the GM.", hold: true, base: { ...smash, final: undefined }, rows: [row(0, "Durgan", "Shield of Faith", { state: "use", was: "use", result: "" }), row(1, "Kaela", "Bear the Blow", { state: "skip" })] });
const bad = R.reportHtml({ id: "g", done: true, base: { kind: "against", label: "<b>x", face: { name: '"><img onerror=1>' } }, rows: [row(0, "<script>", "<i>y")] }, { own: true });
console.log("names are written as text:", !/<script|<i>y|<img onerror|<b>x/.test(bad));

console.log("--- 2. where it is kept");
const mine = message("m1", true), theirs = message("m2", false), st = { id: "s1", done: true, resolvedAt: 5, base: smash, rows: [] };
console.log("my card: written on it:", await R.putReport("m1", st), !!mine.flags.twod12.rxr.s1, "| a second moment beside it, in order:", await R.putReport("m1", { ...st, id: "s0", resolvedAt: 1 }), R.hostedOf(mine).map(s => s.id).join(", "));
console.log("another's card: the GM is asked:", await R.putReport("m2", st), sent.map(d => `${d.type} to ${d.userId} for ${d.msgId}`).join(), "| not written here:", !theirs.flags.twod12.rxr, "| no card:", await R.putReport("zz", st));
console.log("a click finds its moment:", R.reportState(mine, { closest: () => ({ dataset: { rxChain: "s0" } }) })?.id, "| else the message's own:", R.reportState({ getFlag: (f, k) => (k === "rx" ? { id: "own" } : undefined) }, { closest: () => null })?.id);

console.log("--- 3. an Action held before its roll: its card takes the report");
const M = await import(new URL("../../module/moment.mjs", import.meta.url));
const held = { done: true, resolvedAt: 1000, base: { kind: "use", itemId: "smash", face: { actorUuid: "Actor.ogre" } } }, act = { actorUuid: "Actor.ogre", itemId: "smash" };
console.log("its card:", M.answersCard(held, act, 2000), "| another Action's:", M.answersCard(held, { ...act, itemId: "x" }, 2000), "| another creature's:", M.answersCard(held, { ...act, actorUuid: "Actor.orc" }, 2000), "| it never happened:", M.answersCard({ ...held, base: { ...held.base, never: true } }, act, 2000), "| it has its card:", M.answersCard({ ...held, base: { ...held.base, msgId: "m" } }, act, 2000), "| too late:", M.answersCard(held, act, 1000 + 6 * 60000));

console.log("--- 4. wired");
const cc = src("module/ccdamage.mjs"), dm = src("module/damage.mjs"), ac = src("module/actions.mjs"), tw = src("module/twod12.mjs"), mo = src("module/moment.mjs");
console.log("each Apply names its card:", (cc.match(/await applyRow\(s, (i|k)/g) ?? []).length === (cc.match(/await applyRow\(s, (i|k)[^)]*msgId: msg\.id/g) ?? []).length, dm.includes("msgId: msg?.id"), "| the attack names its own:", ac.includes('msgId: cmsg?.id ?? ""'), "| drawn with every message:", tw.includes("renderReports(msg, html, canPan)"), "| the GM writes for others:", mo.includes('data.type === "rxReport"'));
console.log("each cut has its Reaction:", (dm.match(/cuts\.push\(/g) ?? []).length === 4, "| the old card is gone:", !/rx-done|rxFold|chainSummaryHtml|twod12-rx-chain/.test(mo + src("module/stackpanel.mjs") + src("module/theme.mjs") + src("styles/stack.css")));

console.log("--- 5. v0.0.932 (the audit)");
console.log("undone:", line(R.reportHtml({ id: "u", done: true, hold: true, base: { ...smash, undone: true }, rows: [row(0, "Durgan", "Shield of Faith", { out: { blocked: 7 } })] })), "| Undo and a new factor mark it:", /undoReports\(msg, actor\.uuid\)[\s\S]{0,140}if \(kind === "ccUndo"\)/.test(cc));
const card = message("m3", true); card.flags.twod12.rxr = { a: { id: "a", base: { kind: "strike", target: { actorUuid: "Actor.ave" } }, rows: [] }, b: { id: "b", base: { kind: "strike", target: { actorUuid: "Actor.syl" } }, rows: [] } };
globalThis.foundry = { utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
await M.undoReports(card, "Actor.ave");
console.log("only that creature's:", !!card.flags.twod12.rxr.a.base.undone, !!card.flags.twod12.rxr.b.base.undone);
console.log("its own line shows no chat header in it:", tw.includes('classList.contains("rxr-line")'), "| nobody used one: no report on the Action's card:", mo.includes("if (F2.msg && !F2.hostId && answersCard("), "| only the Guard a Reaction gave is its own:", dm.includes("Math.min(rxGained, Number(g.taken) || 0)"), "| Move back names its creature:", mo.includes("{ name: cleanName(doc.name"));
