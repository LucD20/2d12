// Run with: node tools/tests/run.mjs (or node tools/tests/t465.mjs)
// Lucas, 2026-12-07 (playtest 28, "After the roll, proceed"; book, Dirty Fighting, record S14): a once-a-round extra damage is chosen after the
// roll, before its damage: the roll holds it apart (splitOnce), the card offers a button per unspent one (extraChoices), the damage adds the
// ones picked (withChosen). Pure, in bonus.mjs.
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
console.log("no held bonus: buttons", JSON.stringify(B.extraChoices([{ held: [] }])));
console.log("one target, unspent:", JSON.stringify(B.extraChoices([{ held: [df] }])));
console.log("spent this round:", JSON.stringify(B.extraChoices([{ held: [df] }], k => k === "fx1~b0")));
const lowBlow = { ...df, once: "fx1~b0#2" };
console.log("Low Blow's second use (its own key) while the first is spent:", JSON.stringify(B.extraChoices([{ held: [lowBlow] }], k => k === "fx1~b0")));
console.log("two targets with the same extra: one button:", B.extraChoices([{ held: [df] }, { held: [{ ...df, dmg: "1d4!" }] }]).length);
const other = { effect: "Never the Same Way Twice", dmg: "1d6", once: "fx9~b0" };
console.log("two extras:", B.extraChoices([{ held: [df, other] }]).map(c => c.label).join(" | "));
const r = { bonuses: [zeal], held: [df] };
console.log("damage, nothing chosen:", B.withChosen(r).map(b => b.effect).join(","), "| with it:", B.withChosen(r, ["fx1~b0"]).map(b => b.effect).join(","));
// v0.0.710: the damage rolled with the card's button gets the same bonuses the roll used to add when the chip was ticked (v0.0.679), only the order differs
const rolled = [zeal, df], sp = B.splitOnce(rolled), viaButton = B.withChosen({ bonuses: sp.now, held: sp.held }, sp.held.map(b => b.once));
const key = b => JSON.stringify(b);
console.log("the button's damage = the ticked chip's:", JSON.stringify(viaButton.map(key).sort()) === JSON.stringify(rolled.map(key).sort()));
console.log("plain Damage = the unticked chip's:", JSON.stringify(B.withChosen({ bonuses: sp.now, held: sp.held }).map(key)) === JSON.stringify([zeal].map(key)));
