// Run with: node tools/tests/run.mjs (or node tools/tests/t537.mjs)
// v0.0.784 ([Chain]'s Save kind; archive/foundry-plans/chain-plan.md 4.2 step 4 and section 6; Lucas, Q4: "Add that Save can be critical yes", Q12: the damage
// rolled per Tier as the book says, Q16: no shipped card uses it). A test-only [Chain, Save] Action (here only, never in the compendium) on four
// creatures: the fact roll:critical through its layers (registry, menu, picker, words, the check, chainLinkFacts); the card (only the row now has
// Roll; no Roll all); each creature's answerer asked in order (a player offline: the GM's window); the saver's Critical stops it; the Save card's
// rows keep their idx when the chain's order changes; saveRollAll and a stray saveRoll do nothing on a chain; the link runs the would-Save moment.
// v0.0.785 (Lucas, 2026-12-15: mockup B): the card is ONE list: one head (the Save, its DC, where the chain is), one row a creature in the chain's
// order (a rolled one carries its Tier, its Critical, its total and its damage's Apply on that row), no "Chain" head; an ended chain folds once its
// damage is applied, its chips the creatures that rolled.
import fs from "node:fs";
import * as K from "./t501-corpus.mjs";
K.stubs();
let rid = 0;
globalThis.foundry.utils.randomID = () => `r${++rid}`;
const ROOTURL = new URL("../../", import.meta.url).href;
const CR = await import(ROOTURL + "module/chainrun.mjs");
const CC = await import(ROOTURL + "module/chatcards.mjs");
const FX = await import(ROOTURL + "module/facts.mjs");
const FR = await import(ROOTURL + "module/fxrules.mjs");
const RQ = await import(ROOTURL + "module/rulequery.mjs");
const IN = await import(ROOTURL + "module/inline.mjs");
const { setOrder } = await import(ROOTURL + "module/orderstack.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };

console.log("--- roll:critical, its layers");
const fam = FX.REGISTRY.get("roll:critical");
console.log("family:", fam?.key, fam?.points?.join(","), fam?.slot, fam?.menu, fam?.picker, "| words:", FR.whenText(["roll:critical"]), "/", FR.whenText([{ not: "roll:critical" }]));
check("a flag of the roll, read at R2; its slot, menu words and picker", fam && fam.type === "flag" && fam.points.join() === "R2" && fam.slot === "roll" && fam.menu === "is a Critical" && fam.picker === "flag");
check("the check: fine at R2, refused where no roll is resolved", FX.termIssues("roll:critical", { point: "R2" }).length === 0 && FX.termIssues("roll:critical", { point: "U1" }).length > 0 && FX.termIssues("roll:critical:x", { point: "R2" }).length > 0);
// the test-only [Chain, Save] Action (Q16: Chain Lightning doesn't exist yet)
const testAct = { traits: ["chain", "save", "power"], chainStops: ["roll:critical"], versions: [{ ap: 2, t1: [{ formula: "2d6" }], t2: [{ formula: "1d6" }], t3: [] }] };
console.log("chainIssues:", JSON.stringify(FR.chainIssues(testAct)), "|", FR.chainSentence(testAct.chainStops));
check("a Save chain is accepted; its stop's sentence", FR.chainIssues(testAct).length === 0 && FR.chainSentence(testAct.chainStops) === "The chain stops on a Critical.");
check("a chained card roll is still refused (Q11)", FR.chainIssues({ ...testAct, traits: ["chain", "power"] }).some(x => /chip or a Save/.test(x)));

// ---- the world: the Ogre Chieftain, four PCs each with its player, the chat
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const docs = new Map();
const actor = (name, owner = "", extra = {}) => ({ id: name, name, uuid: `Actor.${name}`, type: owner ? "character" : "npc", effects: [], items: { get: () => null }, itemTypes: {}, statuses: new Set(), system: { escalation: 0, attributes: { body: 1, mind: 1, appeal: 1, instinct: 2 } }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [], isOwner: true, testUserPermission: u => u.id === owner, ...extra });
const item = { id: "zap", name: "Test Chain Save", type: "action", system: { ...testAct, traits: new Set(testAct.traits) } };
const ogre = actor("Ogre Chieftain", "", { items: { get: id => (id === item.id ? item : null) } });
docs.set(ogre.uuid, ogre);
const token = (name, owner, n) => { const a = actor(name, owner); const d = { documentName: "Token", uuid: `Scene.s.Token.${n}`, name, actor: a, texture: { src: `${name}.png` } }; docs.set(d.uuid, d); docs.set(a.uuid, a); return d; };
const pcs = [token("Aveline", "p1", 1), token("Durgan", "p2", 2), token("Sylwen", "p3", 3), token("Kaela", "p4", 4)];
globalThis.fromUuidSync = u => docs.get(u) ?? null;
let fromCalls = 0;
globalThis.fromUuid = async u => { fromCalls++; return docs.get(u) ?? null; };
const users = [{ id: "gm", active: true, isGM: true }, { id: "p1", active: true }, { id: "p2", active: true }, { id: "p3", active: true }, { id: "p4", active: false }];
game.users = { activeGM: users[0], filter: f => users.filter(f) };
game.user = { ...game.user, id: "gm", isGM: true };
const msgs = [];
let seq = 0;
const setPath = (o, path, v) => { const ks = path.split("."), last = ks.pop(); let x = o; for (const k of ks) x = x[k] ??= {}; x[last] = v; };
class Msg {
  constructor(data) { this.id = `m${++seq}`; this.content = data.content ?? ""; this.flags = JSON.parse(JSON.stringify(data.flags ?? {})); this.isOwner = true; this.isAuthor = true; }
  getFlag(s, k) { return this.flags?.[s]?.[k]; }
  async update(d) { for (const [k, v] of Object.entries(d)) { if (k === "content") this.content = v; else setPath(this, k, JSON.parse(JSON.stringify(v))); } return this; }
  toObject() { return { _id: this.id, content: this.content, flags: JSON.parse(JSON.stringify(this.flags)) }; }
  async delete() { const k = msgs.indexOf(this); if (k >= 0) msgs.splice(k, 1); }
}
globalThis.ChatMessage = class { static async create(data) { const m = new Msg(data); msgs.push(m); return m; } };
game.messages = { get contents() { return msgs; }, get: id => msgs.find(m => m.id === id) ?? null };

// the answerers: a link asked of a player goes by socket (crRun); the test answers it as that player's client would
const asked = [], answers = [];
game.socket = { on() {}, emit: (ch, d) => { if (d?.type !== "crRun") return; asked.push(`${d.userId}:${d.data.kind}`); const a = answers.shift(); setTimeout(() => CR.linkReply(d.reqId, a ?? null), 0); } };
const opened = [];   // the windows opened on this (the GM's) client: inline.mjs saveRoll stands in
const saveRollHere = res => async (msg, idx) => { opened.push(idx); const st = msg.getFlag("twod12", "saveCard"); st.rows[idx].result = res; return true; };

const targets = pcs.map(d => ({ uuid: d.uuid, name: d.name }));
const post = async () => {
  const ch = CR.chainAtUse({ actor: ogre, item, version: testAct.versions[0], traits: item.system.traits, targets });
  const st = { cfg: { attr: "body", dc: 14 }, cc: true, rows: targets.map(t => ({ uuid: t.uuid, name: t.name, result: null })) };
  const cc = { v: 1, kind: "save", name: item.name, cost: "2 AP", saveName: "Body Save", dc: 14, tiers: {}, creatures: st.rows.map(r => ({ uuid: r.uuid, name: r.name, result: null })), tline: { targets: "", names: [] } };
  return ChatMessage.create({ content: CC.cardContent({ ...cc, chain: ch }), flags: { twod12: { cc, chainRun: ch, saveCard: st } } });
};
const state = id => CR.chainMsg(id)?.getFlag("twod12", "chainRun");

console.log("--- the use: four creatures, a Save chain");
const m1 = await post();
let ch = m1.getFlag("twod12", "chainRun");
console.log("kind:", ch.kind, "| rows:", ch.rows.map(r => `${r.i}:${r.name}`).join(", "), "| chips:", ch.chips.length, "|", ch.rule);
check("the links are the Save card's creatures, in its order; no chip (one Begin)", ch.kind === "save" && ch.rows.map(r => r.name).join() === "Aveline,Durgan,Sylwen,Kaela" && ch.chips.length === 0 && ch.rows.every(r => r.actorUuid));

console.log("--- the card");
const cardOf = (c, view) => CC.saveCardHtml({ ...m1.getFlag("twod12", "cc"), chain: c }, view);
const b0 = cardOf(ch, CC.viewOf({ gm: true, owns: () => true }));
console.log("before Begin:", b0.match(/chn-count">[^<]*/)?.[0].slice(11), "| Begin:", (b0.match(/data-chn="begin"/g) ?? []).length);
check("before Begin: no Save Roll, no Roll all, no retarget of the Save card's own; one Begin", !b0.includes('data-twod12="saveRoll"') && !b0.includes("saveRollAll") && !b0.includes('data-twod12="retargetSave"') && (b0.match(/data-chn="begin"/g) ?? []).length === 1 && b0.includes("4 Saves, top first") && b0.includes("cc-save") && / chn[ "]/.test(b0));
// reorder before Begin: Sylwen first; the Save card's rows keep their idx
ch = setOrder(ch, [2, 0, 1, 3]);
ch = CR.beginChain(ch, 0, "gm");
await m1.update({ "flags.twod12.chainRun": ch });
const rolls = v => (v.match(/data-chn="roll"|data-twod12="saveRoll"/g) ?? []).length;
const p3 = cardOf(ch, CC.viewOf({ owns: u => u === pcs[2].uuid || u === pcs[2].actor.uuid })), p1 = cardOf(ch, CC.viewOf({ owns: u => u === pcs[0].uuid || u === pcs[0].actor.uuid })), gm = cardOf(ch, CC.viewOf({ gm: true, owns: () => true }));
console.log("Roll buttons: Sylwen's player", rolls(p3), "| Aveline's player", rolls(p1), "| the GM", rolls(gm), "|", gm.match(/chn-who">[\s\S]*?<\/span><\/div>/)?.[0].replace(/<[^>]+>/g, "").trim());
check("running: one Roll, on the row now (Sylwen's), for her player and the GM; Aveline's player waits", rolls(p3) === 1 && rolls(p1) === 0 && rolls(gm) === 1 && gm.includes("Sylwen</b> makes their Save."));

console.log("--- the walk: each creature's answerer, in the chain's order");
answers.push({ tier: 2, total: 15, dc: 14, crit: false, attr: "body" }, { tier: 3, total: 21, dc: 14, crit: false, attr: "body" }, { tier: 3, total: 26, dc: 14, crit: true, attr: "body" });
await CR.driveChain(ch.id);
ch = state(ch.id);
console.log("asked:", asked.join(", "), "| states:", ch.rows.map(r => `${r.name}:${r.state}${r.tier ? ` T${r.tier}${r.crit ? "!" : ""}` : ""}`).join(" "), "| cur", ch.cur);
check("Sylwen (p3), Aveline (p1), Durgan (p2) asked in turn; Tier 3 without a Critical goes on, Durgan's Critical Save stops it", asked.join() === "p3:save,p1:save,p2:save" && ch.cur === -2 && ch.rows[1].state === "stop" && ch.rows[1].crit && ch.rows[0].state === "done" && ch.rows[2].state === "done" && ch.rows[3].state === "left");
const over = CC.chainBlockHtml(ch, CC.viewOf({}));
console.log("over:", over.match(/chn-end[\s\S]*$/)?.[0].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/^chn-end stop">\s*/, "").trim(), "|", CR.chainOutcome(ch));
check("the end line names the saver and its Critical", over.includes("<b>The chain stops:</b> Durgan's Save is a Tier 3, a Critical.") && CR.chainOutcome(ch) === "3 of 4, stopped at Durgan");

console.log("--- a player offline: the GM's client gets the window; the Save card's row found by its token");
const m2 = await post();
let c2 = CR.beginChain(setOrder(m2.getFlag("twod12", "chainRun"), [3, 0, 1, 2]), 0, "gm");
await m2.update({ "flags.twod12.chainRun": c2 });
asked.length = 0; answers.push({ tier: 1, total: 8, dc: 14, crit: false }, { tier: 2, total: 14, dc: 14, crit: false }, { tier: 3, total: 20, dc: 14, crit: false });
await CR.driveChain(c2.id, { saveRoll: saveRollHere({ total: 17, tier: 2, crit: false, row: { dc: 14, crit: false } }) });
c2 = state(c2.id);
console.log("opened here (Save card row idx):", opened.join(","), "| asked:", asked.join(", "), "| states:", c2.rows.map(r => `${r.name}:${r.state}`).join(" "));
check("Kaela's player is offline: the window opens on the GM's client, on the Save card's row 3 (its idx kept)", opened.join() === "3" && c2.rows[3].tier === 2 && c2.rows[3].state === "done");
check("no Critical: the chain goes to the last creature", c2.cur === -2 && c2.rows.every(r => r.state === "done") && asked.length === 3);
check("the Save card's rows were never re-indexed", JSON.stringify(m2.getFlag("twod12", "saveCard")?.rows.map(r => r.name) ?? CR.chainMsg(c2.id).getFlag("twod12", "saveCard").rows.map(r => r.name)) === JSON.stringify(["Aveline", "Durgan", "Sylwen", "Kaela"]));

console.log("--- the stop's facts (rulequery chainLinkFacts): the saver's Critical");
const facts = crit => RQ.chainLinkFacts({ user: ogre, target: pcs[1].actor, tier: 3, action: { traits: testAct.traits, name: item.name }, roll: { kind: "save", attr: "body", crit } });
check("roll:critical holds on the saver's Critical only; a roll that names none never stops", RQ.chainStopHolds(["roll:critical"], facts(true)) && !RQ.chainStopHolds(["roll:critical"], facts(false)) && !RQ.chainStopHolds(["roll:critical"], RQ.chainLinkFacts({ user: ogre, target: pcs[1].actor, tier: 3 })));
check("roll:save holds on a Save link; on a Tier 3 too (action:tier is the saver's)", RQ.chainStopHolds(["roll:save", { atLeast: ["action:tier", 3] }], facts(false)));
check("a row's result read as a link's (saveLinkResult): the saver's crit", JSON.stringify(CR.saveLinkResult({ tier: 3, total: 33, crit: true, row: { dc: 13 } }, { attr: "mind", dc: 13 })) === JSON.stringify({ tier: 3, total: 33, dc: 13, crit: true, attr: "mind" }));
check("saveRowOf: by token, never by place", CR.saveRowOf({ rows: [{ uuid: "a" }, { uuid: "b" }] }, { uuid: "b" }) === 1 && CR.saveRowOf({ rows: [{ uuid: "a" }] }, { uuid: "z" }) === -1);

console.log("--- one list (v0.0.785, mockup B)");
const GMV = CC.viewOf({ gm: true, owns: () => true });
const cut = h => h.split(/<div class="(?:cc-adjrow|cc-break|chn-end)/)[0];
const txt = h => h.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const headOf = h => txt(h.match(/<div class="cc-savehead"><span class="cc-sh-l">([\s\S]*?)<\/span><span class="cc-sh-r">/)?.[1] ?? "");
const names = h => (h.match(/class="cc-cname">[^<]*/g) ?? []).map(x => x.slice(17));
const rowOf = (h, nm) => h.match(new RegExp(`<div class="cc-crow chn-it[^"]*" data-i="\\d"><span class="chn-num">\\d</span>(?:(?!<div class="cc-crow)[\\s\\S])*?${nm}(?:(?!<div class="cc-crow)[\\s\\S])*`))?.[0] ?? "";
const pc = (n, res) => ({ uuid: pcs[n].uuid, name: pcs[n].name, result: res ?? null, hasDamage: !!res && res.tier < 3, damageDone: !!res && res.tier < 3 });
const sres = (total, tier, crit = false) => ({ total, tier, crit, dc: 14, base: tier, d1: [6], d2: [6], boonFaces: [], baneFaces: [], sources: [], mods: [] });
const dmgOf = applied => ({ kind: "dmg", name: item.name, nl: false, groups: [{ tier: 2, comps: [{ pool: "B", sub: "", total: 4, formula: "1d6", dice: [{ faces: 6, results: [4] }] }], riders: [], rows: [0] }, { tier: 1, comps: [{ pool: "B", sub: "", total: 7, formula: "2d6", dice: [{ faces: 6, results: [3, 4] }] }], riders: [], rows: [1] }],
  rows: [{ uuid: pcs[0].uuid, name: "Aveline", tier: 2, mods: [], applied: applied.includes(0) ? { took: { B: 4 }, state: "", factor: 1, mods: [] } : null }, { uuid: pcs[1].uuid, name: "Durgan", tier: 1, mods: [], applied: applied.includes(1) ? { took: { B: 7 }, state: "", factor: 1, mods: [] } : null }] });
const cc0 = m1.getFlag("twod12", "cc"), c0 = CR.chainAtUse({ actor: ogre, item, version: testAct.versions[0], traits: item.system.traits, targets });
const live = (states, cur) => ({ ...c0, cur, rows: c0.rows.map(r => ({ ...r, ...(states[r.i] ?? {}) })) });
const one = (creatures, ch2, dmg = null) => CC.saveCardHtml({ ...cc0, creatures, ...(dmg ? { dmg } : {}), chain: ch2 }, GMV);
const B0 = one([0, 1, 2, 3].map(n => pc(n)), c0);
console.log("before:", headOf(B0), "| names:", names(B0).join(","));
check("before Begin: one head with the chain's count and its retarget; no Chain head; each creature once", headOf(B0) === "Body Save · DC 14 · Chain 4 creatures" && /cc-savehead[\s\S]*?data-chn="retarget"[\s\S]*?chn-rule/.test(B0) && !B0.includes("chn-head") && names(B0).join() === "Aveline,Durgan,Sylwen,Kaela" && (B0.match(/chn-grip/g) ?? []).length === 4);
const B1 = one([pc(0, sres(16, 2)), pc(1), pc(2), pc(3)], live({ 0: { state: "done", tier: 2, total: 16, dc: 14 }, 1: { state: "now" }, 2: { state: "wait" }, 3: { state: "wait" } }, 1), dmgOf([]));
const av1 = rowOf(B1, "Aveline");
console.log("running:", headOf(B1), "| names:", names(B1).join(","), "| Aveline's row:", txt(cut(av1)));
check("running: Chain 2 of 4; Aveline's own row has her Tier, total and Apply; Durgan's Roll and Skip; the rest Waiting; each creature once", headOf(B1) === "Body Save · DC 14 · Chain 2 of 4" && /cc-pill t2/.test(av1) && /cc-svtot">16/.test(av1) && /data-twod12="ccApply" data-row="0"/.test(av1) && /data-cc-more="0"/.test(av1) && /cc-adjrow/.test(av1) && /data-chn="roll"[\s\S]*data-chn="skip"/.test(rowOf(B1, "Durgan")) && (B1.match(/>Waiting</g) ?? []).length === 2 && names(B1).join() === "Aveline,Durgan,Sylwen,Kaela" && /Stop the chain/.test(B1) && !B1.includes("chn-head"));
const stopCh = live({ 0: { state: "done", tier: 2, total: 16, dc: 14 }, 1: { state: "done", tier: 1, total: 9, dc: 14 }, 2: { state: "stop", tier: 3, total: 34, dc: 14, crit: true }, 3: { state: "left" } }, -2);
const stopCs = [pc(0, sres(16, 2)), pc(1, sres(9, 1)), pc(2, sres(34, 3, true)), pc(3)];
const B2 = one(stopCs, stopCh, dmgOf([0])), sy = rowOf(B2, "Sylwen");
console.log("stopped:", headOf(B2), "| Sylwen's row:", txt(cut(sy)), "| Kaela:", txt(cut(rowOf(B2, "Kaela"))), "| end:", txt(B2.match(/<div class="chn-end[\s\S]*?<\/div>/)?.[0] ?? ""));
check("stopped: Chain stopped at 3; the Critical and Stops on Sylwen's one row; Kaela Not reached; the end line; Durgan's damage still to apply: not folded", headOf(B2) === "Body Save · DC 14 · Chain stopped at 3" && /cc-pill crit/.test(sy) && /Stops/.test(sy) && (B2.match(/cc-pill crit/g) ?? []).length === 1 && /Not reached/.test(rowOf(B2, "Kaela")) && B2.includes("<b>The chain stops:</b> Sylwen's Save is a Tier 3, a Critical.") && !B2.includes("settled") && /data-twod12="ccUndo" data-row="0"/.test(rowOf(B2, "Aveline")) && /data-twod12="ccApply" data-row="1"/.test(rowOf(B2, "Durgan")));
const B3 = one(stopCs, stopCh, dmgOf([0, 1])), chips = txt(B3.match(/<span class="cc-foldchips">[\s\S]*?<\/summary>/)?.[0] ?? "");
console.log("settled:", headOf(B3), "| chips:", chips, "| crit chip:", /cc-foldc"><span class="cc-pill crit/.test(B3));
check("ended and every damage applied: it folds as a settled Save card; its chips the three that rolled, Sylwen's a Critical; Kaela's none", / settled/.test(B3) && B3.includes("cc-fold") && chips.includes("Sylwen") && !chips.includes("Kaela") && /cc-foldc"><span class="cc-pill crit[^>]*>[^<]*<\/span> Sylwen/.test(B3));
const run1 = { ...live({ 0: { state: "done", tier: 2, total: 16, dc: 14 }, 1: { state: "now" }, 2: { state: "wait" }, 3: { state: "wait" } }, 1) };
check("running is never settled, even with no damage to apply", !/ settled/.test(one([pc(0, { ...sres(18, 3) }), pc(1), pc(2), pc(3)], run1)));

console.log("--- the Save card's own buttons on a chain");
const m3 = await post();
fromCalls = 0;
await IN.saveRollAll(m3);
check("saveRollAll does nothing on a chain (no creature read)", fromCalls === 0 && m3.getFlag("twod12", "saveCard").rows.every(r => !r.result));
const c3 = CR.beginChain(m3.getFlag("twod12", "chainRun"), 0, "gm"), rowsOf = m3.getFlag("twod12", "saveCard").rows;
check("a Save on a chain card: only the creature whose link is now (inline.mjs chainLetsSave)", IN.chainLetsSave(c3, rowsOf[0]) && !IN.chainLetsSave(c3, rowsOf[1]) && !IN.chainLetsSave(m3.getFlag("twod12", "chainRun"), rowsOf[0]) && IN.chainLetsSave(null, rowsOf[1]));
fromCalls = 0;
await IN.saveRoll(m3, 1);
check("a stray saveRoll on a row that isn't now does nothing", fromCalls === 0 && !m3.getFlag("twod12", "saveCard").rows[1].result);

console.log("--- the link is the creature's own Save: the would-Save moment first");
const crSrc = fs.readFileSync(new URL("module/chainrun.mjs", ROOTURL), "utf8"), inSrc = fs.readFileSync(new URL("module/inline.mjs", ROOTURL), "utf8");
const inner = inSrc.slice(inSrc.indexOf("async function saveRollInner"), inSrc.indexOf("/** @Boon"));
check("a Save link opens inline.mjs saveRoll, which runs saveInterrupts (saveMoment) before its window", /\(await import\("\.\/inline\.mjs"\)\)\.saveRoll/.test(crSrc) && inner.indexOf("saveInterrupts(") > 0 && inner.indexOf("saveInterrupts(") < inner.indexOf("askRoll("));
check("the test card lives only here: no shipped item names it", !fs.readdirSync(new URL("packs/_source/actions/", ROOTURL)).some(f => fs.readFileSync(new URL(`packs/_source/actions/${f}`, ROOTURL), "utf8").includes("Test Chain Save")));
console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
