// foundry/to-test.md, n934-classic-tally (v0.0.934): "The tally and the callouts in Classic".
// Setup: In 2d12 Settings turn on the roll animation. Look on Classic.
// Do: In Dark and then in Light, make a Favored attack with Durgan on an Orc Warrior and roll its damage.
// Expect: Bronze plates that move in steps, with no fade; the dropped die has a red line through it.
// Do: Let a Reaction trigger.
// Expect: Its callout matches the plates.
// Do: Look at a Slash damage roll in Modern, Light.
// Expect: The Slash number is dark grey and easy to read.
//
// The tally and the callout are built by the system on a page that keeps every element and every class it was given. What the stylesheets make of
// those classes (the bronze, the steps, the red line) is a browser's.
import { npcKit, check, needsEyes, pause, until, done } from "./_x-e.mjs";
const K = await npcKit();
const dur = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), guard = K.actor("Pyre Guard");
await K.start([dur, 4, 5], [orc, 5, 5], [guard, 4, 12]);
(await K.mod("rollanim")).registerRollAnim(); K.setting("rollAnim", true); K.setting("rollAudio", false); K.setting("triggerCallouts", true);

// ---- the page
const made = [], heard = {};
class Node {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.had = new Set(); this.now = new Set(); this.vars = {}; this.dataset = {}; this.text = ""; made.push(this); const el = this;
    this.style = { setProperty(k, v) { el.vars[k] = v; }, removeProperty() {} };
    this.classList = { add: (...c) => c.filter(Boolean).forEach(x => { el.now.add(x); el.had.add(x); }), remove: (...c) => c.forEach(x => el.now.delete(x)), toggle: (c, on) => ((on ?? !el.now.has(c)) ? el.classList.add(c) : el.classList.remove(c)), contains: c => el.now.has(c) }; }
  set className(v) { this.now = new Set(); this.classList.add(...String(v).split(/\s+/)); } get className() { return [...this.now].join(" "); }
  set textContent(v) { this.text = String(v); (this.said ??= []).push(this.text); } get textContent() { return this.text + this.children.map(c => c.textContent).join(""); }
  set innerHTML(v) { this.html = v; this.children = []; } get innerHTML() { return this.html ?? ""; }
  get firstElementChild() { return this.children[0] ?? null; } get offsetWidth() { return 1; }
  appendChild(c) { c.up = this; this.children.push(c); return c; } append(...c) { c.forEach(x => this.appendChild(typeof x === "string" ? Object.assign(new Node("i"), { text: x }) : x)); }
  remove() { if (this.up) this.up.children = this.up.children.filter(x => x !== this); this.up = null; } querySelector() { return new Node("i"); } querySelectorAll() { return []; } setAttribute(k, v) { if (k === "id") this.id = v; } getAttribute() { return null; } addEventListener() {} closest() { return null; } contains() { return false; }
  getBoundingClientRect() { return { left: 0, top: 0, right: 40, bottom: 40, width: 40, height: 40 }; } animate() { return { finished: Promise.resolve(), cancel() {} }; }
}
const body = new Node("body");
const page = { body, documentElement: Object.assign(new Node("html"), { className: "look-classic" }), activeElement: null, createElement: t => new Node(t), createElementNS: (n, t) => new Node(t), getElementById: id => made.find(n => n.id === id) ?? null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} };
globalThis.addEventListener = (n, f) => { (heard[n] ??= new Set()).add(f); }; globalThis.removeEventListener = (n, f) => heard[n]?.delete(f);
globalThis.innerWidth ??= 1600; globalThis.innerHeight ??= 900;
globalThis.document = page;
setInterval(() => { for (const f of heard.pointerdown ?? []) f({}); }, 40);   // a click on the map skips the waits; every class an element had stays noted
const chips = () => made.filter(n => n.had.has("ra-num"));

// ---- 1: the Favored attack
K.ash.stage = (st, RD) => RD.addManual(st, "shared", "fav");
K.dice = [9, 4, 7];
const act = K.act(dur, "Basic Attack", [orc], 0);
await until(() => chips().length >= 3, 3000);
const tag = made.find(n => n.had.has("ra-state-tag"))?.text;
await until(() => chips().some(c => c.had.has("rejected")), 4000);
const [attack] = await act; K.ash.stage = null; K.dice = [];
await until(() => made.some(n => n.had.has("total") && [...n.had].some(c => /^tier-/.test(c))), 4000);
const dice = chips().filter(c => !c.had.has("total")), out = dice.filter(c => c.had.has("rejected")), kept = dice.filter(c => c.had.has("locked-keep"));
const row = K.ccOf(attack).rows[0];
check("the attack is Favored: three dice, the 4 dropped", row.state === "favored" && row.dropped?.[0] === 4 && dice.length === 3, { state: row.state, dropped: row.dropped, dice: dice.map(d => d.text) });
check("the tally marks the dropped die alone as rejected (the class the red line is drawn on), the other two as kept", out.length === 1 && out[0].text === "4" && kept.map(c => c.text).sort().join() === "7,9", dice.map(d => [d.text, [...d.had].join(" ")]));
check("its plate says why, and ends on the roll's total", /Favored/.test(tag ?? "") && chips().find(c => c.had.has("total"))?.text === String(row.total), { tag, total: chips().find(c => c.had.has("total"))?.said });
const tiles0 = made.length, dmg = await K.rollDamage(attack);
await until(() => made.slice(tiles0).some(n => n.had.has("ra-dmg-tile")), 3000);
const tile = made.slice(tiles0).find(n => n.had.has("ra-dmg-tile")), num = tile?.children.find(n => n.had.has("ra-dmg-num"));
const total = K.dmgOf(dmg)?.groups[0].comps.reduce((s, c) => s + c.total, 0);
await until(() => num?.text === String(total), 3000);
check("its damage gets a plate of its own, which ends on the damage rolled", !!tile && num.text === String(total), { num: num?.said, total });

// ---- 2: a Reaction's callout
await dur.token.update({ x: 400, y: 1000 }, { twod12Move: "undo" });
const n0 = made.length; await K.drag(dur, [[4, 10], [6, 10]]);
const card = await until(() => made.slice(n0).find(n => n.had.has("tf-card")), 2000);
check("Not One Step triggers: its callout comes up, of the Reactions' kind, naming the card and the Pyre Guard", !!card && card.had.has("rx") && /Not One Step/.test(card.textContent) && /Pyre Guard/.test(card.textContent), card?.textContent);
await K.passAll();

// ---- 3: Slash, Modern, Light: the ink its tile is given
page.documentElement.className = ""; const slasher = K.actor("Orc Warrior", { name: "Slasher" }); K.place(slasher, 5, 6); slasher.token.disposition = -1; game.combat.add(slasher); await K.fresh(slasher); K.ash.turnOf(slasher); await dur.token.update({ x: 400, y: 500 }, { twod12Move: "undo" });
const n1 = made.length, [axe] = await K.act(slasher, "Hamstringing Axe", [dur], 2); await K.rollDamage(axe);
const slash = await until(() => made.slice(n1).find(n => n.had.has("ra-dmg-tile")), 3000), ink = slash?.vars["--dc-l"] ?? "";
const rgb = [1, 3, 5].map(i => parseInt(ink.slice(i, i + 2), 16)), lin = rgb.map(v => v / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)), lum = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
check("the Slash number's ink for the light theme is a dark grey, 7 to 1 or more on white", slash?.children[0].innerHTML.includes("Slash") && Math.max(...rgb) - Math.min(...rgb) <= 24 && Math.max(...rgb) < 110 && 1.05 / (lum + 0.05) >= 7, { ink, contrast: 1.05 / (lum + 0.05) });
needsEyes("Whether the plates read as bronze, in Dark and in Light. (Their colors, steps and red line: a script in Foundry.)");
done();
