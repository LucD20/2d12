// foundry/to-test.md, core-ui-switch (v0.1.60): "Light, and the switch".
// 1. Both schemes on Light, both looks: light panels with dark words everywhere, the chat's messages too.
// 2. "Style Foundry's interface" off: Foundry's own look is back at once, the messages in parchment too; the 2d12 sheets and cards keep theirs.
// Here: the colors on Light, and the real function that the setting calls (theme.mjs coreUiChanged) on a small page (hand-made data): this page, a window popped out, the
// messages drawn before. t804 has the setting itself and one message's classes. What V14 draws: live-tests/recipes-i.mjs.
import { check, needsEyes, done } from "./_kit.mjs";
import { core, classic, world, pairs, pairsC, low, odd, lum, hex, under, boxFaults } from "./_core-ui.mjs";
import * as TH from "../../../module/theme.mjs";
for (const look of ["modern", "classic"]) {
  const W = world(look, "light"), P = pairs(), notLight = P.filter(p => !["a control's icon, on", "Save"].includes(p[0])).map(p => [p[0], under(W, p[2])[0], W.colors(p[1])[0]]).filter(([, g, i]) => !(g && i && lum(g) >= 0.35 && lum(i) <= 0.2)).map(([n, g, i]) => `${n}: ${i && hex(i)} on ${g && hex(g)}`);
  check(`${look}: every panel is light with dark words`, P.length >= 25 && !notLight.length, notLight); const l = [...low(W, P), ...(look === "classic" ? low(W, pairsC()) : [])]; check(`${look}: every word and icon reads on its ground: 4.5 to 1, an icon 3 to 1`, !l.length, l);
  if (look === "modern") { const b = boxFaults(W); check("modern: a tick box on a window's panel: an empty one is seen at 3 to 1, a ticked one is bronze, a disabled one fainter", !b.length, b); }
  const o = [...odd(W, core), ...(look === "classic" ? odd(W, classic) : [])]; check(`${look}: no color it gives is blue, purple or orange`, !o.length, o);
}
const el = (cls, ours = false) => { const set = new Set(cls.split(" ")); return { set, ours, say: () => [...set].sort().join(" "), classList: { contains: c => set.has(c), add: (...c) => c.forEach(x => set.add(x)), remove: (...c) => c.forEach(x => set.delete(x)), toggle: (c, on) => (on ? set.add(c) : set.delete(c)) }, matches: s => s === ".chat-message" && set.has("chat-message"), closest: () => null }; };
const doc = list => { const d = { documentElement: el("twod12-type twod12-core"), body: el("theme-dark"), querySelectorAll: q => (q === ".chat-message" ? list : []) }; return d; };
const plain = el("chat-message themed theme-light"), whisper = el("chat-message whisper themed theme-light"), main = doc([plain, whisper]), popped = doc([]), was = globalThis.document; globalThis.document = main;
globalThis.game = { settings: { get: (n, k) => (k === "uiConfig" ? { colorScheme: { interface: "dark" } } : true) } }; globalThis.foundry ??= {}; foundry.applications = { instances: new Map([["a", { element: { ownerDocument: popped } }], ["b", { element: { ownerDocument: main } }]]) };
TH.themeCoreMessages(main); const styled = [plain.say(), whisper.say()]; check("drawn on a dark table, a plain message and a whisper take the dark scheme (hand-made data)", styled.every(s => /theme-dark/.test(s) && !/theme-light/.test(s)), styled);
TH.coreUiChanged(false); check("the switch off: this page and a window popped out lose the class at once (hand-made data)", ![main, popped].some(d => d.documentElement.set.has("twod12-core")) && main.documentElement.set.has("twod12-type"), [main.documentElement.say(), popped.documentElement.say()]);
check("the messages drawn before have Foundry's own scheme again (hand-made data)", plain.say() === "chat-message theme-light themed" && whisper.say() === "chat-message theme-light themed whisper", [plain.say(), whisper.say()]);
TH.coreUiChanged(true); check("on again: the class and the dark messages are back (hand-made data)", [main, popped].every(d => d.documentElement.set.has("twod12-core")) && [plain.say(), whisper.say()].join() === styled.join(), [plain.say(), whisper.say()]);
if (was === undefined) delete globalThis.document; else globalThis.document = was;
needsEyes("what V14 draws on Light and with the switch off: live-tests/recipes-i.mjs reads it, and asks one question");
done();
