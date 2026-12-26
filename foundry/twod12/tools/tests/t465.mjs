// Run with: node tools/tests/run.mjs (or node tools/tests/t465.mjs)
// Lucas, 2026-12-07 (playtest 28, "After the roll, proceed"; book, Dirty Fighting, record S14): a once-a-round extra damage is chosen after the
// roll, before its damage: the roll holds it apart (splitOnce), the damage window offers a line per one (extraChoices), the damage adds the
// ones picked (withChosen). Pure, in bonus.mjs. v0.1.FX (C21): extraChoices is what the window calls; it made the card's buttons, gone since v0.0.764.
const ROOTURL = new URL("../../", import.meta.url).href;
const deep = () => new Proxy(class {}, { get: (t, k) => (k in t ? t[k] : k === "then" ? undefined : deep()) });
globalThis.foundry = deep(); globalThis.foundry.utils = { deepClone: o => JSON.parse(JSON.stringify(o ?? null)) };
globalThis.Hooks = { on() {}, once() {} }; globalThis.CONFIG = { Canvas: {}, statusEffects: [], time: {}, TextEditor: { enrichers: [] } }; globalThis.game = { settings: { get: () => false }, user: {}, combat: null }; globalThis.ui = { notifications: { warn() {}, info() {} } };
for (const n of ["Combat", "Roll", "ChatMessage", "Actor", "Item", "TextEditor", "Application", "Token", "TokenDocument", "Region", "RegionDocument"]) globalThis[n] ??= class {};
globalThis.fromUuid = async () => null; globalThis.CONST ??= {};
const B = await import(ROOTURL + "module/bonus.mjs");
const df = { effect: "Dirty Fighting", dmg: "2d4!", sub: "Ps", pool: "M", once: "fx1~b0", perBoon: true };
const zeal = { effect: "Radiant Zeal", dmg: "1d6", sub: "Ho", pool: "B" };
const s = B.splitOnce([zeal, df]);
console.log("split: now", s.now.map(b => b.effect).join(","), "| held", s.held.map(b => b.effect).join(","));
const row = (uuid, ...held) => ({ uuid, held }), show = l => JSON.stringify(l.map(x => ({ once: x.once, effect: x.bonus.effect, per: x.per, ...(x.bonus.used ? { used: true } : {}) })));
console.log("no held bonus: lines", show(B.extraChoices([row("orc")])));
console.log("one target, unspent:", show(B.extraChoices([row("orc", df)])));
console.log("spent this round: it stays, marked (the window warns, v0.0.764):", show(B.extraChoices([row("orc", { ...df, used: true })])));
const lowBlow = { ...df, once: "fx1~b0#2" };
console.log("Low Blow's second use (its own key) while the first is spent:", show(B.extraChoices([row("orc", { ...df, used: true }, lowBlow)])));
console.log("two targets with the same extra, a third with none: one line, each its own amount:", show(B.extraChoices([row("orc", df), row("goblin", { ...df, dmg: "1d4!" }), row("ogre")])));
const other = { effect: "Never the Same Way Twice", dmg: "1d6", once: "fx9~b0" };
console.log("two extras:", B.extraChoices([row("orc", df, other)]).map(c => c.bonus.effect).join(" | "));
const r = { bonuses: [zeal], held: [df] };
console.log("damage, nothing chosen:", B.withChosen(r).map(b => b.effect).join(","), "| with it:", B.withChosen(r, ["fx1~b0"]).map(b => b.effect).join(","));
// v0.0.710: the damage rolled with the card's button gets the same bonuses the roll used to add when the chip was ticked (v0.0.679), only the order differs
const rolled = [zeal, df], sp = B.splitOnce(rolled), viaButton = B.withChosen({ bonuses: sp.now, held: sp.held }, sp.held.map(b => b.once));
const key = b => JSON.stringify(b);
console.log("the button's damage = the ticked chip's:", JSON.stringify(viaButton.map(key).sort()) === JSON.stringify(rolled.map(key).sort()));
console.log("plain Damage = the unticked chip's:", JSON.stringify(B.withChosen({ bonuses: sp.now, held: sp.held }).map(key)) === JSON.stringify([zeal].map(key)));
