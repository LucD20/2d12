// Run with: node tools/tests/run.mjs (or node tools/tests/t517.mjs)
// v0.0.764 (Lucas, 2026-12-14, the damage window; foundry/mockups/damage-window/notes.md and his answers): the window's model (module/dmgdlg.mjs):
// the lines, the result box's instances, what Roll damage spends and what the roll gets; never a toggle prevented (a warning on the line instead);
// "+ Extra damage" adds any number of typed lines; the card keeps only the target and Damage.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const SYS = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(SYS), src = f => fs.readFileSync(ROOT + f, "utf8");
globalThis.CONFIG = { time: {}, TextEditor: { enrichers: [] }, statusEffects: [] };
globalThis.Hooks = { on() {}, once() {} }; globalThis.ui = { notifications: { info() {}, warn() {} } };
globalThis.foundry = { applications: { api: { ApplicationV2: class {} } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)) } };
globalThis.game = { settings: { get: () => false }, user: { isGM: true } };
const D = await import(SYS + "module/dmgdlg.mjs");
console.log("sums:", D.sumDice(["1d4!+2", "+2", "1d6", "+ 1d6"]), "|", D.sumDice(["2d6!", "+2d8!", "1d6!"]), "|", D.sumDice(["1d8", "−1"]), "|", D.sumDice(["1d4! a Boon"]));
console.log("typed dice:", JSON.stringify(["d6", "2d4!", "1d8 + 2", "lamp", "", "3"].map(D.handDice)));
// Tobin's Basic Attack, Tier 3: the Dirk and the Modifier fixed, Open Season automatic, Dirty Fighting held (used this round), Steady-like paid extra
const inp = { name: "Basic Attack", by: { name: "Tobin", img: "" }, multi: false,
  targets: [{ uuid: "g", name: "Goblin Sneak", img: "", tier: 3, crit: true, head: [{ pool: "B", sub: "Pi", t: "1d4! + 4" }] }],
  parts: { g: [{ kind: "fixed", pool: "B", sub: "Pi", t: "1d4!+2", name: "Dirk", src: "1[W]" }, { kind: "fixed", pool: "B", sub: "Pi", t: "2", name: "Modifier", src: "" },
    { kind: "auto", effect: "Open Season", pool: "B", sub: "Pi", t: "1d6", name: "Open Season", src: "on Goblin Sneak", text: "" }] },
  notes: { g: [{ name: "Resistance Pierce 2", t: "−2", text: "Not rolled." }] },
  extras: [{ id: "crit", kind: "crit", name: "Critical", pool: "", sub: "", t: "1d10!", on: true, kinds: [{ pool: "B", sub: "Pi" }, { pool: "M", sub: "Ps" }] },
    { id: "x:fx1~b0", kind: "once", key: "fx1~b0", name: "Dirty Fighting", pool: "M", sub: "Ps", t: "2d4!", per: null, cost: "once a round", warn: "used this round already", text: "" },
    { id: "steady", kind: "steady", name: "Steady Draw", pool: "B", sub: "Pi", t: "2d6", per: { g: "2d6" }, ap: 1, cost: "once an encounter", warn: "no AP left", text: "" }],
  emp: { auto: false, free: true, kinds: [{ pool: "B", sub: "Pi" }], to: ["g"] }, subs: [["Fi", "Fire"], ["Pi", "Pierce"]] };
const st = D.newDmgState(inp);
console.log("first state: only the Critical ticked:", JSON.stringify(st.x), "| Empowered off:", st.emp.on);
const show = () => D.instances(inp, st).map(x => `${x.who}${x.pool}/${x.sub}: ${x.terms.map(t => `${t.big} (${t.small})`).join(" ")} = ${x.total}`).join(" | ");
console.log("result:", show());
console.log("spends:", JSON.stringify(D.spends(inp, st)), "|", D.goLabel(inp, st));
// never prevented: the used extra and the paid one with no AP tick, with their warnings; no AP left: nothing paid
D.dmgClick(inp, st, "x", { id: "x:fx1~b0" }); D.dmgClick(inp, st, "x", { id: "steady" });
const lines = D.dmgLedger(inp, st).find(g => g.id === "extras").lines;
console.log("ticked with warnings:", lines.map(l => `${l.name} ${l.state}${l.warn ? ` (${l.warn})` : ""}`).join(", "));
console.log("spends now:", JSON.stringify(D.spends(inp, st)), "|", D.goLabel(inp, st));
// Open Season left out; the Critical's type picked; Empowered by hand; two typed lines (any number), one not dice
D.dmgClick(inp, st, "auto", { id: "Open Season" }); D.dmgClick(inp, st, "pick", { k: "critKind", v: "1" }); D.dmgClick(inp, st, "emp");
D.dmgClick(inp, st, "addhand"); D.dmgField(st, "dice", 0, "d6"); D.dmgField(st, "name", 0, "Lamp oil");
D.dmgClick(inp, st, "addhand"); D.dmgField(st, "dice", 1, "lots"); D.dmgClick(inp, st, "addhand"); D.dmgField(st, "dice", 2, "1d4"); D.dmgClick(inp, st, "hpool", { i: 2, v: "M" }); D.dmgField(st, "sub", 2, "Fi");
console.log("result now:", show());
console.log("the roll gets:", JSON.stringify(D.dmgChoices(inp, st)));
D.dmgClick(inp, st, "rmhand", { i: 1 });
console.log("a typed line taken away:", st.hand.length);
const html = D.dmgHtml(inp, st);
console.log("html: groups", (html.match(/class="rd-grp/g) ?? []).length, "| the warning:", html.includes('<span class="dw-warn">Used this round already.</span>'), "| the cost in AP:", html.includes("<b>1 AP</b>"),
  "| a note line:", html.includes('class="rd-line note"'), "| no hover text:", !/data-tooltip|title=/.test(html), "| the cross has a label:", html.includes('aria-label="Remove"'), "| the button:", /<button type="button" class="rd-go" data-act="roll">Roll damage<\/button>/.test(html));
// several targets: one tick, each target its own amount; Empowered goes to the one picked
const two = { ...inp, multi: true, targets: [{ uuid: "o", name: "Orc", tier: 3, crit: false }, { uuid: "g", name: "Goblin", tier: 2, crit: false }],
  parts: { o: [{ kind: "fixed", pool: "B", sub: "Fi", t: "2d6!", name: "Fire Bolt" }], g: [{ kind: "fixed", pool: "B", sub: "Fi", t: "1d8!", name: "Fire Bolt" }] }, notes: {},
  extras: [{ id: "x:k", kind: "once", key: "k", name: "Dirty Fighting", pool: "M", sub: "Ps", t: "2d4!", per: { o: "2d4!", g: "1d4!" }, cost: "once a round", warn: "", text: "" }],
  emp: { auto: true, free: true, kinds: [{ pool: "B", sub: "Fi" }], to: ["o", "g"] } };
const s2 = D.newDmgState(two); D.dmgClick(two, s2, "x", { id: "x:k" }); D.dmgClick(two, s2, "pick", { k: "empTo", v: "g" });
console.log("two targets:", D.instances(two, s2).map(x => `${x.who} ${x.pool}/${x.sub} = ${x.total}`).join(" | "));
console.log("  each block names its amount:", D.dmgLedger(two, s2).find(g => g.id === "each").subs.map(s => `${s.name}: ${s.lines.map(l => `${l.amt.t} ${l.name}`).join(", ")}`).join(" / "));
console.log("  the roll gets:", JSON.stringify(D.dmgChoices(two, s2)));
// the card: no extra buttons; Damage opens the window (Shift: the other of Skip roll dialog); Steady Draw paid only with AP
const A = src("module/actions.mjs"), CCs = src("module/chatcards.mjs"), T = src("module/twod12.mjs");
console.log("card: no extra buttons:", !/rollDamageExtra|cc-xbtn|extraBtns/.test(CCs + T), "| no extras in the model:", !/extras: \[\.\.\.extraChoices/.test(A), "| Damage opens the window:", T.includes('await openDamage(msg, { shift: !!ev.shiftKey })'));
console.log("Shift inverts the setting:", /rollsAtOnce = shift => \{ try \{ return !!game\.settings\.get\("twod12", "hudSkipDialog"\) !== !!shift/.test(A) && /if \(rollsAtOnce\(shift\)\) return rollDamage\(message\)/.test(A), "| no AP: rolled, nothing paid:", /if \(cb && C\.getAP\(cb\) >= cost\) await C\.setAP/.test(A), "| the window is an ApplicationV2:", /class DamageWindow extends \(ApplicationV2/.test(src("module/dmgwindow.mjs")) && !/DialogV2\.(?:prompt|wait|confirm)|new Dialog/.test(src("module/dmgwindow.mjs")));
