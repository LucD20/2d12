// Run with: node tools/tests/run.mjs (or node tools/tests/t566.mjs)
// v0.0.842 (Lucas, checklist on v0.0.835: "Moving a creature with forced movement should ask the order"): a Forced Movement against 2 or more
// creatures asks their order first, in [Chain]'s order list (drag, arrows, remove) inside a pick window (orderpick.mjs), then moves them one
// at a time in that order (forcedmove.mjs pushFlow). The book doesn't say who orders them: whoever resolves the movement does.
import fs from "node:fs";
const ROOTURL = new URL("../../", import.meta.url), src = f => fs.readFileSync(new URL(f, ROOTURL), "utf8");
class F { constructor(o) { this.o = o; } }
globalThis.Combat = class {}; globalThis.CONFIG = {}; globalThis.Hooks = { on() {} }; globalThis.game = { settings: { get: () => true } };
globalThis.foundry = { abstract: { TypeDataModel: class { static migrateData(s) { return s; } } }, data: { fields: { SchemaField: F, NumberField: F, StringField: F, BooleanField: F, ArrayField: F, SetField: F, HTMLField: F } },
  applications: { api: { DialogV2: {}, ApplicationV2: class {}, HandlebarsApplicationMixin: c => c }, ux: { TextEditor: { implementation: { enrichHTML: async t => t } } } }, utils: { deepClone: o => JSON.parse(JSON.stringify(o)), debounce: f => f } };
const OP = await import(new URL("module/orderpick.mjs", ROOTURL)), FM = await import(new URL("module/forcedmove.mjs", ROOTURL));

const names = st => OP.orderedRows(st).map(r => r.name).join(", ");
console.log("--- the order's stack (orderstack.mjs, as a [Chain]'s before Begin)");
let st = OP.newOrder([{ name: "Goblin Sneak", img: "g.webp" }, { name: "Orc Warrior", note: "Pushed 1" }, { name: "Grave Wisp" }]);
console.log("as targeted:", names(st));
st = OP.orderAct(st, "down:0"); console.log("the Goblin Sneak later:", names(st));
st = OP.orderAct(st, "up:2"); console.log("the Grave Wisp earlier:", names(st));
console.log("the first can't go earlier, the last can't go later:", names(OP.orderAct(st, "up:1")) === names(st), names(OP.orderAct(st, "down:0")) === names(st));
const less = OP.orderAct(st, "rm:1"); console.log("the Orc Warrior is not moved:", names(less), "| answer:", JSON.stringify(less.order), "| an unknown button changes nothing:", OP.orderAct(st, "x:1") === st);

console.log("--- the list");
const html = OP.orderListHtml(st, { verb: "Don't move" });
const rows = [...html.matchAll(/<div class="pw-ord-it" data-i="(\d+)">/g)].map(m => m[1]);
console.log("rows, in order (data-i):", rows.join(), "| numbered 1 to 3:", [...html.matchAll(/pw-ord-num">(\d)/g)].map(m => m[1]).join());
console.log("each row: a grip, earlier, later, remove:", (html.match(/pw-ord-grip/g) ?? []).length, (html.match(/data-pwact="ord:up:/g) ?? []).length, (html.match(/data-pwact="ord:down:/g) ?? []).length, (html.match(/data-pwact="ord:rm:/g) ?? []).length);
console.log("the first row's earlier and the last row's later are off:", /ord:up:1"[^>]*disabled/.test(html), /ord:down:0"[^>]*disabled/.test(html), "| the others are on:", !/ord:up:2"[^>]*disabled/.test(html));
console.log("a creature's own distance is its note:", html.includes('<span class="pw-ord-note">Pushed 1</span>'), "| its picture:", html.includes('<img src="g.webp" alt="">'), "| the remove button's words:", html.includes('aria-label="Don&#39;t move Orc Warrior"') || html.includes("Don&#x27;t move Orc Warrior") || html.includes("Don't move Orc Warrior"));
console.log("names are escaped:", OP.orderListHtml(OP.newOrder([{ name: "<b>x</b>" }])).includes("&lt;b&gt;x&lt;/b&gt;"));

console.log("--- the window (a pick window: no Foundry dialog)");
let seen = null;
globalThis.__twod12Pick = o => {   // the user: the second creature first, then Begin
  const m0 = o.model(); seen = { title: o.title, name: m0.name, text: m0.sections[0].sub, confirm: m0.confirm, msg: m0.message, list: m0.sections[0].html.includes("pw-ord-it") };
  const redraw = o.action("ord:up:1"); seen.redraw = redraw; seen.other = o.action("del:1"); seen.after = (o.model().sections[0].html.match(/data-i="(\d+)"/g) ?? []).join();
  return o.result();
};
const ans = await OP.askOrder({ title: "Pushed: the order", name: "Shield Bash", text: "2 creatures.", rows: [{ name: "A" }, { name: "B" }], verb: "Don't move", count: n => `${n} to move, top first` });
console.log(JSON.stringify(seen));
console.log("the answer (the rows' indexes in the order chosen):", JSON.stringify(ans));
globalThis.__twod12Pick = o => { o.action("ord:rm:0"); o.action("ord:rm:1"); return { order: o.result(), msg: o.model().message }; };
console.log("every creature removed:", JSON.stringify(await OP.askOrder({ rows: [{ name: "A" }, { name: "B" }], count: n => (n ? `${n} to move, top first` : "None is moved") })));
globalThis.__twod12Pick = () => null;
console.log("Cancel:", await OP.askOrder({ rows: [{ name: "A" }, { name: "B" }] }));
delete globalThis.__twod12Pick;

console.log("--- Forced Movement: the creatures in the order chosen");
const T = ["Goblin Sneak", "Orc Warrior", "Grave Wisp"].map((name, k) => ({ id: "t" + k, name }));
const ord = idx => { const r = FM.inOrder(T, idx); return r ? r.map(t => t.name).join(", ") || "(none)" : "nothing is moved (cancelled)"; };
console.log("[2,0,1]:", ord([2, 0, 1]), "| one left out [1,0]:", ord([1, 0]), "| all left out []:", ord([]), "| Cancel:", ord(null));

console.log("--- wired");
const fm = src("module/forcedmove.mjs"), css = src("styles/items-dialogs.css"), op = src("module/orderpick.mjs");
console.log("pushFlow asks before its loop, and only for 2 or more:", fm.includes("targets = await orderForced(targets, { cfg, ctx, mode, origin, N });\n  if (!targets) return;\n  for (const t of targets) {") && fm.includes("if (targets.length < 2) return targets;"));
console.log("the pick:yes bar keeps its own way (the next creature is clicked each time):", fm.split("async function pushPicker")[1].split("\n/**")[0].includes("orderForced") === false);
console.log("the list reuses the chain's stack and drag:", op.includes('import { moveRow, setOrder, dragOrder } from "./orderstack.mjs";') && op.includes('dragOrder(box, { item: ".pw-ord-it", num: ".pw-ord-num"'), "| no Foundry dialog:", !/DialogV2|new Dialog\(/.test(op));
const used = [...new Set([...op.matchAll(/pw-ord[a-z-]*/g)].map(m => m[0]))].sort();
console.log("every class the list uses is styled (items-dialogs.css):", used.filter(c => !css.includes("." + c)).join() || "all", "|", used.join(" "));
