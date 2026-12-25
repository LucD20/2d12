// Run with: node tools/tests/run.mjs (or node tools/tests/t613.mjs)
// v0.0.916 (Lucas, 2026-12-22, on the mockup foundry/mockups/typed-chat-cards: "Build C and 1"): in the roll window of two weapons, a Boon or Bane
// that counts with one of them sits under that weapon; a typed chat message with chips is a card that says who each chip went to.
import { chainKit, aim, use, actionOf, arm } from "./checklist/_kit-chain.mjs";
const bad = [];
const check = (label, ok, why = "") => { console.log(`${label}:`, !!ok, ok || !why ? "" : JSON.stringify(why)); if (!ok) bad.push(label); };
const K = await chainKit();
const RD = await K.mod("rolldlg"), E = await K.mod("effects");
const strip = h => String(h ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const tob = K.actor("Tobin (level 1)"), orc = K.actor("Orc Warrior");
K.place(tob, 0, 0); K.place(orc, 1, 0); K.combat(tob, orc);
const dirk = tob.itemTypes.weapon.find(w => w.name === "Dirk"), { weapon: buck } = await arm(K, tob, "Buckler", "off");
await dirk.update({ "system.wielded": true, "system.hand": "" });
const rule = (id, bb, when) => ({ id, ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: bb, when });
await dirk.update({ "system.rules": [rule("work", { boons: 1 }, ["weapon:is:host"])] });
aim(tob, orc);
const basic = actionOf(tob, "Basic Attack");
const open = (weaponId, state = null) => use(K, tob, basic, { tier: null, opts: { weaponId, dual: [dirk.id, buck.id] }, state });
const col = (r, n) => { const w = r.inp.dual.weapons.find(x => x.name === n), i = r.inp.dual.weapons.indexOf(w); return { roll: strip(RD.dualHtml(r.inp, r.st, r.inp.versions[0]).match(/rdd-roll">([\s\S]*?<\/div>)/)[1].split("<span><span")[i + 1]).replace(/^[^>]*>/, ""), mods: (w.mods ?? []).map(c => `${c.kind} ${c.n} ${c.label}`) }; };

console.log("--- a Boon with the Dirk only, whichever weapon the window opened on");
for (const w of [dirk, buck]) {
  const r = await open(w.id), d = col(r, "Dirk"), b = col(r, "Buckler");
  check(`on the ${w.name}: under the Dirk, counted there alone`, d.mods.length === 1 && !b.mods.length && /▲1 ▼0/.test(d.roll) && /▲0 ▼1/.test(b.roll), { d, b });
  check("  the ledger has no line of it, and its sum is for both", !r.lines.some(l => r.inp.dual.apart.includes(l.id)) && !/Boon/.test(r.groups.find(g => g.id === "roll").foldText), r.lines.map(l => l.name));
  check("  drawn as the Boon's button", /class="rdd-bane rdd-boon" data-act="dualbane"[^>]*>▲1 /.test(r.html));
}
const r0 = await open(dirk.id), id = r0.inp.dual.apart[0];
const off = await open(dirk.id, st => { st.toggled[id] = false; });
check("off by a click: struck, out of its column, and out of what is rolled", /rdd-boon off/.test(off.html) && /▲0 ▼0/.test(col(off, "Dirk").roll) && !RD.result(off.inp, off.st).fx.includes(id) && RD.result(r0.inp, r0.st).fx.includes(id));

console.log("--- what counts for both stays in the ledger");
await E.applyCondition("pressed", [tob], null, null, 1);
const p = await open(dirk.id);
const pl = p.lines.find(l => /Pressed/.test(l.name));
check("Pressed: a line, counted in both columns", !!pl && /▲1 ▼1/.test(col(p, "Dirk").roll) && /▲0 ▼2/.test(col(p, "Buckler").roll), [p.lines.map(l => l.name), col(p, "Dirk"), col(p, "Buckler")]);

console.log("--- the Dirk's column thrown (its toggle, v0.0.986): Flanking and the range go to their own column");
const al = K.actor("Aveline (level 1)"); K.place(al, 2, 0);
aim(tob, orc);
const t = await use(K, tob, basic, { tier: null, opts: { weaponId: dirk.id, dual: [dirk.id, buck.id], rdState: { thr: { [dirk.id]: true } } } });
const cols = t.inp.dual?.weapons.map(w => [w.thrown ? "thrown" : "in hand", (w.mods ?? []).map(c => c.label)]);
check("two columns", cols?.length === 2 && cols[0][0] === "thrown", cols); console.log(JSON.stringify(cols));
check("a Doomed of one use: named", /Doomed: You are Engaged</.test(t.html));
check("Flanking with the Buckler; Engaged thrown", /Flanking/.test(JSON.stringify(cols?.[1])) && /Engaged/.test(JSON.stringify(cols?.[0])) && !/Flanking/.test(JSON.stringify(cols?.[0])), cols);

console.log("--- one target's and several targets' chips compared (pure)");
const c = (id, kind, n, start = "on") => ({ id, kind, n, start });
const s = RD.splitMods([[c("a", "boon", 1), c("b", "bane", 1), c("syn:onehand", "bane", 3)], [c("a", "boon", 1, "na"), c("b", "bane", 2)]]);
check("not on, or not as many: apart; the hand's Banes have their own place", s.apart.join() === "a,b" && s.own[0].length === 2 && s.own[1].length === 1 && s.own[1][0].n === 2, s);
console.log("--- a typed message's chips: who each went to");
const TM = await K.mod("typedmsg"), I = await K.mod("inline");
const text = k => ({ Condition: "pressed|value:1|to:targets", Damage: "2d6 Bl|to:targets", Boon: "1", Move: "slid|distance:1" })[k];
const click = async (kind, targets, body = text(kind)) => {
  for (const x of [...game.user.targets]) x.setTarget(false);
  for (const x of targets) x.token.object.setTarget(true);
  canvas.tokens.releaseAll(); tob.token.object.control();
  const ctx = { message: null, ...TM.typedCtx({ dataset: { typed: "0" } }) };
  await I.handleInline(kind, I.parseInline(kind, body), ctx);
  return ctx.went;
};
for (const k of ["Condition", "Damage"]) {
  const a = await click(k, [orc, al]), b = await click(k, []);
  check(`${k}: the two targeted; nobody targeted, no target`, a.names.length === 2 && /Orc/.test(a.names[0]) && !a.none && !b.names.length && b.none, [a, b]);
}
const slid = await click("Move", [], "slid|distance:1");
check("a movement with nobody targeted: no target", slid.none && !slid.names.length, slid);
check("a chip outside a typed message is not followed", !("went" in TM.typedCtx({ dataset: {} })));

console.log("--- the record and its foot (pure)");
let u = TM.noteUse({}, "1", { label: "Pressed 1", none: true });
check("no target, until it is used", /class="tm-row none"><span class="k">Pressed 1<\/span><span class="v">no target/.test(TM.footHtml(u)));
u = TM.noteUse(TM.noteUse(u, "1", { label: "Pressed 1", names: ["Orc Warrior"] }), "0", { label: "Body Save DC 14", names: ["Tobin"] });
u = TM.noteUse(TM.noteUse(u, "1", { label: "Pressed 1", names: ["Tobin", "Orc Warrior"] }), "1", { label: "Pressed 1", none: true });
check("a second use adds its names, each once; the rows in the chips' order", strip(TM.footHtml(u)) === "Body Save DC 14 Tobin Pressed 1 Orc Warrior , Tobin", strip(TM.footHtml(u)));
check("nothing told, nothing written; nothing used, no foot", TM.noteUse(u, "2", { label: "x" }) === u && TM.footHtml({}) === "");
check("a name is text, never HTML", !TM.footHtml(TM.noteUse({}, "0", { label: "<b>x</b>", names: ["<img>"] })).includes("<img>"));
check("a title line: short, no chip, not a sentence", TM.isTitleLine("Collapsing ceiling") && !TM.isTitleLine("The rope snaps.") && !TM.isTitleLine("Everyone rolls:") && !TM.isTitleLine("Pressed 1", true) && !TM.isTitleLine("a".repeat(60)) && !TM.isTitleLine(""));

console.log("--- the use written on the message");
const flags = {}, sent = [], emit = game.socket?.emit;
const msg = { id: "m1", canUserModify: () => true, getFlag: (s, k) => flags[k], setFlag: async (s, k, v) => { flags[k] = v; } };
await Promise.all([TM.saveUse(msg, "0", { label: "Save", names: ["Orc Warrior"] }), TM.saveUse(msg, "0", { label: "Save", names: ["Tobin (level 1)"] })]);
check("two uses at once: both kept, without what is in parentheses", flags.typedUsed?.["0"]?.names.join() === "Orc Warrior,Tobin" && TM.plainName("Orc Warrior (2)") === "Orc Warrior (2)", flags.typedUsed);
const oldU = game.users, oldS = game.socket; game.users = { activeGM: { id: "gm" } }; game.socket = { emit: (c, d) => sent.push(d) };
await TM.saveUse({ id: "m2", canUserModify: () => false }, "0", { label: "Save", names: ["Tobin"] });
game.users = oldU; game.socket = oldS;
check("a player on another's message asks the GM", sent.length === 1 && sent[0].type === "typedUse" && sent[0].messageId === "m2");
console.log("--- v0.0.917: framed as the system's other cards");
const FR = await K.mod("chatframe"), cls = (...c) => ({ list: new Set(c), contains: x => c.includes(x) }), put = [];
const root = { classList: cls("twod12", "chat", "action", "sysmsg", "typedmsg"), querySelector: () => null, prepend: x => put.push(x) }, framed = [];
const li = { classList: { contains: () => false, add: x => framed.push(x) }, querySelector: q => (q === ".message-content" ? { firstElementChild: root } : { querySelectorAll: () => [], querySelector: () => null }) };
const oldDoc = globalThis.document, oldEl = globalThis.HTMLElement; globalThis.HTMLElement = Object; globalThis.document = { createElement: () => ({ querySelector: () => ({ append() {} }), append() {}, after() {} }) };
FR.frameMessage({ alias: "Gamemaster", speaker: {} }, li); globalThis.document = oldDoc; globalThis.HTMLElement = oldEl;
check("no Foundry box; the name's line is in the card", framed.includes("tw-framed") && put.length === 1 && put[0].className === "tw-top" && put[0].innerHTML.includes("Gamemaster"), [framed, put]);
console.log("--- v0.0.918: the card Create Button sends");
const node = (over = {}) => ({ added: [], dataset: {}, classList: { add: x => node.log.push(x), contains: () => false }, closest: () => null, querySelector: () => null, ...over }); node.log = [];
const chip = node(), lead = { className: "sm-lead bb-sent", insertAdjacentHTML: (w, h) => { lead.foot = h; } };
const sentC = node({ querySelector: q => (q === ".sm-lead" ? lead : q.startsWith("a[") ? chip : null), querySelectorAll: () => [chip] });
const box = { querySelector: q => (q.includes("btnmsg") ? sentC : null), ownerDocument: {} };
const drew = TM.drawTyped({ getFlag: () => ({ 0: { label: "Body Check DC 13", names: ["Tobin"] } }) }, { querySelector: () => box });
check("drawn as a typed card: its button followed, used, and named in the foot", drew && node.log.includes("typedmsg") && node.log.includes("used") && chip.dataset.typed === "0" && lead.className === "tm-text" && strip(lead.foot) === "Body Check DC 13 Tobin", [node.log, lead]);
check("the builder's card is the one looked for", /class="twod12 chat action sysmsg btnmsg"[\s\S]*class="sm-lead bb-sent"/.test((await K.mod("builder")).buttonCard("@Check[body|dc:13]")));
console.log("--- v0.0.920: one look for the button in a text, on every surface");
const { readFileSync } = await import("node:fs"), sheet = f => readFileSync(new URL(`../../styles/${f}.css`, import.meta.url), "utf8");
const prim = sheet("primitives"), chatCss = sheet("cards-chat"), CH = ".twod12-type a.twod12-inline.twod12-inline.twod12-inline";
check("its rules are in primitives.css, for any surface; the label sets the line", prim.includes(`${CH} {`) && prim.includes(`${CH} .ti-name { align-self: baseline;`));
check("a calculated number keeps its color", prim.includes(`${CH}:not(.calc) { color: var(--ui-ink); }`));
check("cards-chat.css has only the typed message's states", (chatCss.match(/a\.twod12-inline[^{,]*/g) ?? []).every(x => /\.(used|none)/.test(x)));
if (bad.length) { console.log("FAILED:", bad.join(", ")); process.exitCode = 1; }
