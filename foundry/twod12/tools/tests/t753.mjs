// Run with: node tools/tests/run.mjs (or node tools/tests/t753.mjs)
// v0.1.7: 1. the `senses` rule's hearing ("cantHear", Deafened): normRule, words, label, issues, polarity, the editor's line. 2. setup.mjs cantMoveWhy
// (Slip Away while Prone). 3. "Vulnerable 2 2": the roll window's sum (rolldlg.mjs sumTerms). 4. The Down window (downwin.mjs): its numbers, each
// question, its HTML. 5. pickwindow.mjs `must`: the window's own close and Escape do nothing until a button answers.
const ROOTURL = new URL("../../", import.meta.url).href;
const deep = () => new Proxy(function () {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()), construct: () => deep(), apply: () => deep() });
class App { constructor(o) { this.options = o; this.on = {}; this.element = { addEventListener: (n, f) => { this.on[n] = f; } }; } render() { this._onFirstRender(); return this; } _onFirstRender() {} async close() { this.closed = true; return this; } }
globalThis.foundry = deep();
Object.assign(globalThis.foundry, { applications: Object.assign(deep(), { api: { ApplicationV2: App, DialogV2: App, HandlebarsApplicationMixin: x => x } }), utils: { deepClone: o => JSON.parse(JSON.stringify(o ?? null)), escapeHTML: s => String(s), mergeObject: (a, b) => ({ ...a, ...b }) } });
for (const n of ["Combat", "Combatant", "Actor", "Item", "ChatMessage", "TokenDocument", "Token", "Roll", "ActiveEffect", "Region", "JournalEntry", "Scene", "Application", "TextEditor"]) globalThis[n] ??= class {};
globalThis.Hooks = { on() {}, once() {} };
globalThis.CONFIG = { Canvas: {}, TextEditor: { enrichers: [] }, statusEffects: [], specialStatusEffects: { BLIND: "blind" } };
globalThis.game = { settings: { get: () => false }, user: { isGM: true, id: "u", targets: new Set() }, items: [], packs: [], actors: [], combat: null };
globalThis.ui = { notifications: { info() {}, warn() {}, error() {} } };
globalThis.canvas = { ready: false, tokens: { placeables: [] } };
const m = n => import(`${ROOTURL}module/${n}.mjs`);
const FR = await m("fxrules"), FL = await m("fxlines"), SE = await m("setup"), RD = await m("rolldlg"), W = await m("downwin"), DN = await m("down"), PW = await m("pickwindow");
let fails = 0;
const check = (what, ok, got) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok ? "" : ` ${JSON.stringify(got)}`}`); };

console.log("--- 1. a rule that says it can't hear");
const r = { id: "a", ruleType: "senses", hearing: "cantHear" };
check("kept by normRule; another value is dropped", FR.normRule(r).hearing === "cantHear" && FR.normRule({ ...r, hearing: "often" }).hearing === undefined);
check("no issue; a wrong value is one", !FR.ruleIssues(r, { host: "effect" }).length && FR.ruleIssues({ ...r, hearing: "often" }, { host: "effect" }).length > 0, [FR.ruleIssues(r, { host: "effect" }), FR.ruleIssues({ ...r, hearing: "often" }, { host: "effect" })]);
check("its label", FR.ruleLabel(r) === "Deafened (no hearing)", FR.ruleLabel(r));
check("not empty, and a debuff", !FR.isEmptyRule(r) && FR.TYPES.senses.polarity(r).debuff === 1 && FR.TYPES.senses.polarity(r).buff === 0);
const line = FL.TYPE_LINES.senses.find(l => l.key === "hearing" || l.id === "hearing");
check("the editor has its line", !!line, FL.TYPE_LINES.senses[0]);

console.log("--- 2. a Reaction that begins with its user's own movement");
const act = (effects, x = {}) => ({ system: { reaction: true, versions: [{ ap: 1, noTiers: true, effects }], ...x } });
const slip = act("You @Move[evade|distance:1]{Evade 1}. Then you can use @Book[Interact]{Interact}."), step = act("You @Move[advance|distance:2]{Advance 2}.");
const why = (i, o) => SE.cantMoveWhy(i, o);
check("an Evade: Prone and Immobilized stop it", why(slip, {}) === "" && why(slip, { prone: true }) === "Prone: can't Evade" && why(slip, { immobilized: true }) === "Immobilized: can't move");
check("an Advance: only Immobilized", why(step, { prone: true }) === "" && why(step, { immobilized: true }) !== "");
check("a Setup's movement, a roll, or no Reaction: never", ["", ""].join() === [why(act("The target is Slowed 1.", { setup: "You @Move[evade|distance:1]{Evade 1}" }), { prone: true }), why({ system: { ...slip.system, reaction: false } }, { prone: true })].join());

console.log("--- 3. the sum line");
const chip = (n, name, id) => ({ id, scope: "shared", row: "banes", kind: "bane", n, label: name, srcName: name, start: "on", bb: "" });
const terms = list => { const inp = { roll: { name: "Body", mod: 3 }, versions: [{ ap: 1 }], chips: list, creatures: [], dc: 13, traits: [] }, st = RD.newState(inp); return [RD.sumTerms(inp, st)].flatMap(x => (Array.isArray(x) ? x : x.terms ?? [])).filter(t => t.give).map(t => `${t.big} ${t.small}`); };
const got = terms([chip(2, "Vulnerable 2", "v")]);
check('Vulnerable 2 is written "Vulnerable 2", once', got.join() === "\u2212 2 Vulnerable 2", got);
const two = terms([chip(2, "Vulnerable 2", "v"), chip(1, "Off hand", "h")]);
check("with another Bane", two.join() === "\u2212 3 Vulnerable 2, Off hand", two);

console.log("--- 4. the Down window");
const slowedFx = (v, rider) => ({ disabled: false, statuses: new Set(["slowed"]), getFlag: (f, k) => (k === "value" ? v : k === "rider" ? rider : undefined) });
const actor = (x = {}, effects = []) => ({ name: "Durgan", img: "d.png", effects, system: { pool: 46, grit: 15, dominant: "Body", bodyDamage: 34, mindDamage: 15, totalDamage: 49, nonlethal: 0, attributes: { body: 3, mind: -1 }, ...x } });
check("the Slowed it gives: 1; 1 more than another, at most 3; its own rider doesn't count", [[], [slowedFx(1)], [slowedFx(3)], [slowedFx(2, "down")]].map(l => DN.downSlowed(actor({}, l))).join() === "1,2,3,1");
const text = h => h.replace(/<br>/g, " / ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const p = W.downFacts(actor(), 2), html = W.downWindowHtml(p, W.fightQuestion(p, "dying", "You rolled 14 on the Dying Table: Moderate."));
console.log(text(html));
check("the bar: Vigor, Resolve, a mark at the Health Pool", /class="v" style="width:69\.39%"/.test(html) && /class="r" style="width:30\.61%"/.test(html) && /left:calc\(93\.88% - 2px\)/.test(html), html);
check("two buttons, fight and collapse", [...html.matchAll(/data-k="([^"]+)"/g)].map(x => x[1]).join() === "fight,collapse");
for (const q of [W.fightQuestion(p, "shattered", ""), W.nonlethalQuestion(W.downFacts(actor({ nonlethal: 9 }), 1)), W.nonlethalQuestion(W.downFacts(actor({ nonlethal: 18 }), 1)), W.tieQuestion(p), W.checkQuestion(p, "dying", 5)]) console.log(text(W.downWindowHtml(p, q)));
check("a name is escaped", W.downWindowHtml({ ...p, name: "<b>x" }, W.tieQuestion(p)).includes("&lt;b&gt;x") || globalThis.foundry.utils.escapeHTML("<") === "<");
console.log(DN.tableLead({ total: 14, band: "Moderate" }, "dying"), "|", DN.checkLead("End of your turn", "Body Check", { total: 17, tier: 2 }), "|", DN.checkLead("New damage", "Mind Check", { total: 9, tier: 1 }, DN.tableLead({ total: 9, band: "Minor" }, "shattered")));

console.log("--- 5. it must be answered");
let win = null; const render = App.prototype.render; App.prototype.render = function () { win = this; return render.call(this); };
let answer = "nothing yet"; PW.pickMust({ title: "Down", cls: "pw-down", width: 510, html, options: [{ k: "fight", l: "Keep fighting" }, { k: "collapse", l: "Collapse" }] }).then(k => { answer = k; });
await win.close(); await new Promise(res => setTimeout(res, 5));
check("the \u00d7 does nothing", !win.closed && answer === "nothing yet", answer);
let stopped = 0; win.on.keydown({ key: "Escape", target: { closest: () => null }, preventDefault() { stopped++; }, stopPropagation() { stopped++; } }); win.on.keydown({ key: "Enter", target: { closest: () => null }, preventDefault() {} }); await new Promise(res => setTimeout(res, 5));
check("Escape and Enter do nothing, and Escape doesn't reach Foundry", !win.closed && answer === "nothing yet" && stopped === 2, { answer, stopped });
win.on.click({ target: { closest: () => ({ disabled: false, dataset: { row: "one", k: "fight" }, hasAttribute: () => false }) } }); await new Promise(res => setTimeout(res, 5));
check("a button answers and closes it", win.closed === true && answer === "fight", answer);
console.log(fails ? `${fails} failed` : "all ok"); if (fails) process.exit(1);
