// Run with: node tools/tests/run.mjs (or node tools/tests/t536.mjs)
// v0.0.783 ([Chain], Lucas 2026-12-15; archive/foundry-plans/chain-plan.md section 6): the run, roll kind, with a stubbed roll (chainrun.mjs driveChain's
// `roll`). Three creatures: the links in order, a Tier 1 stopping it (the rows after it never reached), the card posted again at the bottom, the
// Encounter Log's line patched. A deleted token is skipped (gone), a closed window leaves the row current, Begin twice is one run, the order and
// the targets are locked after Begin, the GM's Stop and Skip. Who may change it (the card's view), one target makes no chain, the card's face.
import * as K from "./t501-corpus.mjs";
K.stubs();
const ROOTURL = new URL("../../", import.meta.url).href;
const CR = await import(ROOTURL + "module/chainrun.mjs");
const CC = await import(ROOTURL + "module/chatcards.mjs");
const SS = await import(ROOTURL + "module/startstack.mjs");
const { BASIC_ACTIONS } = await import(ROOTURL + "module/basic-data.mjs");

let fails = 0;
const check = (label, ok, extra) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && extra !== undefined ? ` ${JSON.stringify(extra).slice(0, 400)}` : ""}`); };
const tumble = BASIC_ACTIONS.tumble;

// ---- the world: Tobin, his Tumble, three creatures' tokens, the chat
const getFlag = function (s, k) { return this.flags?.[s]?.[k]; };
const actor = (name, extra = {}) => ({ id: name, name, uuid: `Actor.${name}`, type: "npc", effects: [], items: { get: () => null }, itemTypes: {}, statuses: new Set(), system: { escalation: 0, attributes: { appeal: 1, instinct: 2 } }, flags: { twod12: {} }, getFlag, getActiveTokens: () => [], isOwner: true, ...extra });
const item = { id: "tumble1", name: "Tumble", type: "action", system: { traits: new Set(tumble.traits), chainStops: tumble.chainStops, lines: tumble.lines, versions: tumble.versions } };
const tobin = actor("Tobin", { type: "character", items: { get: id => (id === item.id ? item : null) } });
const docs = new Map();
const token = (name, n) => { const a = actor(name); const d = { documentName: "Token", uuid: `Scene.s.Token.${n}`, actor: a, texture: { src: `${name}.png` } }; docs.set(d.uuid, d); docs.set(a.uuid, a); return { document: d, actor: a, name }; };
docs.set(tobin.uuid, tobin);
globalThis.fromUuidSync = u => docs.get(u) ?? null;
globalThis.fromUuid = async u => docs.get(u) ?? null;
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
game.messages = { get contents() { return msgs; } };
game.users = { activeGM: { id: "gm" }, filter: f => [{ id: "u", active: true, isGM: true }].filter(f) };
const patches = [];
game.combat = { id: "c1", started: true, getFlag: (s, k) => (k === "encl" ? { L1: { id: "L1", s: 1, k: "act", d: { name: "Tumble" } } } : null), update: async u => { patches.push(u); } };

const goblin = token("Goblin Sneak", 1), orc = token("Orc Warrior", 2), ogre = token("Ogre Chieftain", 3);
const post = async targets => {
  game.user.targets = new Set(targets);
  const ch = CR.chainAtUse({ actor: tobin, item, version: tumble.versions[0], traits: item.system.traits });
  if (!ch) return null;
  ch.logId = "L1";
  const cc = { v: 1, kind: "noroll", name: "Tumble", freq: "atwill", cost: "1 AP", tline: { targets: "You", names: [] }, card: { top: [], before: [], after: [] }, steps: [] };
  return ChatMessage.create({ content: CC.cardContent({ ...cc, chain: ch }), flags: { twod12: { cc, chainRun: ch } } });
};
const state = id => CR.chainMsg(id)?.getFlag("twod12", "chainRun");
const stubRoll = tiers => { const asked = []; return { asked, roll: async (ch, r) => { asked.push(r.name); const t = tiers.shift(); return t == null ? null : { tier: t, total: 10 + t * 4, dc: 12 }; } }; };

console.log("--- one target: no chain (the card is today's)");
check("one target, none: no chain", (await post([goblin])) === null && (await post([])) === null);
check("a card without the trait: no chain", CR.chainAtUse({ actor: tobin, item: { ...item, system: { ...item.system, traits: new Set(["appeal", "move"]) } }, version: tumble.versions[0] }) === null);

console.log("--- three creatures, Tiers 3 then 1");
const m1 = await post([goblin, orc, ogre]);
let ch = m1.getFlag("twod12", "chainRun");
console.log("rows:", ch.rows.map(r => r.name).join(", "), "| chips:", ch.chips.map(c => `${c.label} (${c.src})`).join(", "), "|", ch.rule);
check("the links in the order targeted; one Begin a chip; the stop's sentence", ch.order.join(",") === "0,1,2" && ch.chips.map(c => c.attr).join(",") === "appeal,instinct" && ch.rule === "The chain stops on a Tier 1." && ch.cur === -1);
ch = CR.beginChain(ch, 1, "u");
check("Begin: Instinct: the chip is chosen once, the first link is now", ch.attr === "instinct" && ch.cur === 0 && ch.rows[0].state === "now" && /^instinct\|/.test(ch.src));
check("Begin twice is one run; the order and the targets are locked", CR.beginChain(ch, 0, "gm") === ch && CR.retargetChain(ch, [CR.newChain().rows]) === ch && CR.removeLink(ch, 2) === ch);
await m1.update({ "flags.twod12.chainRun": ch });
ChatMessage.create({ content: "the roll's card", flags: {} });
const s1 = stubRoll([3, 1]);
await CR.driveChain(ch.id, s1);
ch = state(ch.id);
console.log("asked:", s1.asked.join(", "), "| states:", ch.rows.map(r => `${r.name}:${r.state}${r.tier ? ` T${r.tier}` : ""}`).join(" "), "| cur", ch.cur, "| messages:", msgs.length, "| the card last:", msgs.at(-1).getFlag("twod12", "chainRun")?.id === ch.id);
check("Tier 3 passes, Tier 1 stops: done, stop, left; over", ch.rows.map(r => r.state).join(",") === "done,stop,left" && ch.cur === -2 && s1.asked.join(",") === "Goblin Sneak,Orc Warrior");
check("the card is posted again at the bottom (the old one deleted)", msgs.at(-1).getFlag("twod12", "chainRun")?.id === ch.id && msgs.filter(m => m.getFlag("twod12", "chainRun")).length === 1);
console.log("the log's patch:", JSON.stringify(patches.at(-1)));
check("the use's line says how it ended", JSON.stringify(patches.at(-1) ?? {}).includes("2 of 3, stopped at Orc Warrior") && CR.chainOutcome(ch) === "2 of 3, stopped at Orc Warrior");

console.log("--- a deleted token is skipped (gone); a closed window leaves the row current");
const m2 = await post([goblin, orc, ogre]);
let c2 = CR.beginChain(m2.getFlag("twod12", "chainRun"), 0, "u");
await m2.update({ "flags.twod12.chainRun": c2 });
docs.delete(orc.document.uuid);
const s2 = stubRoll([2, null]);
await CR.driveChain(c2.id, s2);
c2 = state(c2.id);
console.log("asked:", s2.asked.join(", "), "| states:", c2.rows.map(r => `${r.name}:${r.state}`).join(" "), "| cur", c2.cur);
check("the Orc Warrior's token is gone: skipped, the chain goes on to the Ogre Chieftain", c2.rows[1].state === "gone" && s2.asked.join(",") === "Goblin Sneak,Ogre Chieftain");
check("the Ogre Chieftain's window was closed: its row stays now", c2.cur === 2 && c2.rows[2].state === "now");
const s3 = stubRoll([2]);
await CR.driveChain(c2.id, s3);
c2 = state(c2.id);
check("Roll again: the window opens again and the chain ends complete", c2.cur === -2 && c2.rows[2].state === "done" && CR.chainOutcome(c2) === "2 of 3; Orc Warrior skipped (gone)");
docs.set(orc.document.uuid, orc.document);

console.log("--- the GM: Skip, Stop");
let c3 = CR.beginChain(CR.newChain({ links: [goblin, orc, ogre].map(t => ({ uuid: t.document.uuid, name: t.name })) }), 0, "gm");
c3 = CR.skipLink(c3);
check("Skip: skipped, the next is now", c3.rows[0].state === "skip" && c3.cur === 1);
c3 = CR.stopChain(c3);
console.log("stopped:", c3.rows.map(r => r.state).join(","), "|", CR.chainOutcome(c3));
check("Stop: the link now and those after are not reached", c3.rows.map(r => r.state).join(",") === "skip,left,left" && c3.cur === -2 && c3.stoppedBy === "gm");

console.log("--- before Begin: reorder, remove, retarget");
let c4 = CR.newChain({ links: [goblin, orc, ogre].map(t => ({ uuid: t.document.uuid, name: t.name })) });
c4 = CR.removeLink(c4, 1);
c4 = CR.retargetChain(c4, [ogre, orc].map(t => ({ uuid: t.document.uuid, name: t.name })));
console.log("removed, then targeted again:", c4.order.map(i => c4.rows.find(r => r.i === i).name).join(", "));
check("a retarget keeps the kept ones' places, the new ones go last", c4.order.map(i => c4.rows.find(r => r.i === i).name).join(",") === "Ogre Chieftain,Orc Warrior");

console.log("--- the card for each viewer");
const before = CR.newChain({ actorUuid: tobin.uuid, userName: "Tobin", stops: tumble.chainStops, chips: [{ attr: "appeal", label: "Appeal" }, { attr: "instinct", label: "Instinct" }], links: [goblin, orc, ogre].map(t => ({ uuid: t.document.uuid, name: t.name })) });
const html = view => CC.chainBlockHtml(before, view);
const author = html(CC.viewOf({ author: true })), owner = html(CC.viewOf({ owns: u => u === tobin.uuid })), gm = html(CC.viewOf({ gm: true })), stranger = html(CC.viewOf({}));
const ctl = h => ["chn-grip", 'data-chn="up"', 'data-chn="down"', 'data-chn="rm"', 'data-chn="retarget"'].every(x => h.includes(x)), picks = h => (h.match(/data-chn="pick"/g) ?? []).length === 2 && h.includes("Appeal</button>") && h.includes("Instinct</button>"), offBegin = h => /data-chn="begin" disabled>/.test(h);
console.log("author / owner / GM controls:", ctl(author), ctl(owner), ctl(gm), "| a stranger:", ["chn-grip", "data-chn", "Begin"].some(x => stranger.includes(x)), "|", stranger.match(/chn-busy">[\s\S]*?<\/span>/)?.[0].replace(/<[^>]+>/g, "").trim());
check("the card's author, an owner and the GM set the order, the GM alone begins (v0.1.25); anyone else reads it", ctl(author) && ctl(owner) && ctl(gm) && [author, owner, gm].every(picks) && offBegin(gm) && ![author, owner].some(h => h.includes('data-chn="begin"')) && [author, owner].every(h => h.includes("Pick one: then the GM begins.")) && !["chn-grip", "data-chn", "Begin"].some(x => stranger.includes(x)));
check("icon buttons have an aria-label, no hover text", !/data-tooltip|title=/.test(gm) && (gm.match(/class="cc-icon[^"]*" data-chn="[a-z]+" aria-label="/g) ?? []).length === 10);
const chose = CR.pickChip(before, 1), gm2 = CC.chainBlockHtml(chose, CC.viewOf({ gm: true })), one = CC.chainBlockHtml({ ...before, chips: before.chips.slice(0, 1) }, CC.viewOf({ gm: true }));
check("an Attribute picked (v0.1.25): the GM's Begin is on and names it; one Attribute has no pick; none can be picked once begun", chose.pick === 1 && gm2.includes("Begin: Instinct</button>") && !offBegin(gm2) && !one.includes('data-chn="pick"') && one.includes("Begin: Appeal</button>") && !offBegin(one) && CR.pickChip(CR.beginChain(chose, 1, "gm"), 0).pick === 1 && CR.pickChip(before, 5) === before);
const run = CC.chainBlockHtml({ ...CR.beginChain(before, 0, "u") }, CC.viewOf({ gm: true }));
check("running: the row now names who rolls; Roll and Skip for the GM, Stop the chain", run.includes("<b>Tobin</b> rolls against the <b>Goblin Sneak</b>.") && run.includes('data-chn="roll"') && run.includes('data-chn="skip"') && run.includes('data-chn="stop"') && !run.includes("chn-grip"));
const runP = CC.chainBlockHtml({ ...CR.beginChain(before, 0, "u") }, CC.viewOf({}));
check("running, a stranger: Rolling…, no buttons", runP.includes("Rolling…") && !runP.includes("data-chn"));
const over = CC.chainBlockHtml(ch, CC.viewOf({}));
console.log("over:", over.match(/chn-end[\s\S]*$/)?.[0].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
check("over: Stops on its row, Not reached after, the end line", over.includes("chn-stopmark") && over.includes("Not reached") && over.includes("<b>The chain stops:</b> Tier 1 against the Orc Warrior.") && over.includes("stops in the last square before it"));
const chip = '<a class="twod12-inline" data-twod12-inline="Check" data-cfg="{&quot;dcTargets&quot;:true}"><i></i>Appeal roll</a>', plain = '<a class="twod12-inline" data-twod12-inline="Check" data-cfg="{}">Mind Check</a>';
const face = CC.unchainChips(`<p>choose ${chip} or not</p><div class="cc-chkrow">${chip}</div><p>${plain}</p>`);
console.log("the chips on a chain card:", face);
check("its dc:targets chips are words (Begin rolls them); another chip stays", face === `<p>choose Appeal roll or not</p><p>${plain}</p>`);
check("the start stack's button is Begin, no Resolve", SS.stackHtml(SS.newStack([{ actorUuid: "A", name: "Lana", source: "x" }])).includes("> Begin</button>") && !/Resolv/.test(SS.stackHtml(SS.newStack([{ actorUuid: "A", name: "Lana", source: "x" }]))));
console.log(fails ? `${fails} FAILED` : "all ok");
if (fails) process.exit(1);
