// foundry/to-test.md, core-ui-modern (v0.1.74): "Foundry's interface in Modern".
// 1. The bars: warm dark panels, what is on in solid bronze with a light icon; nothing blue-black, orange.   2. The chat's plain messages: dark cards, easy to read.
// 3. Foundry's windows: a bronze line, fields and tabs easy to read, only the chosen row and Save filled.   4. Aveline's sheet and 2d12 Settings as before.
// Here: the colors that core.css gives Foundry on a dark table, worked out from the real style sheets. Whether V14 draws them so: live-tests/recipes-i.mjs.
import { check, needsEyes, done } from "./_kit.mjs";
import { core, world, pairs, low, odd, lum, hex, under, ratio, boxFaults } from "./_core-ui.mjs";
const W = world("modern", "dark"), P = pairs(), get = n => P.find(p => p[0] === n), ground = n => under(W, get(n)[2])[0], g = n => hex(ground(n));

check("no color it gives is blue-black, purple or orange", !odd(W, core).length, odd(W, core));
const grounds = P.filter(p => !["a control's icon, on", "Save"].includes(p[0])).map(p => [p[0], ground(p[0])]), notDark = grounds.filter(([, c]) => !c || lum(c) > 0.06 || !(c[0] > c[1] && c[1] > c[2])).map(([n, c]) => `${n} ${c && hex(c)}`);
check("every panel is dark and warm (red over green over blue)", grounds.length >= 20 && !notDark.length, notDark);
check("every word and icon reads on its ground: 4.5 to 1, an icon 3 to 1", P.length >= 25 && !low(W, P).length, low(W, P));
const on = ground("a control's icon, on"), offs = ground("a control's icon"); check("the control that is on is bronze, its icon light", on[0] - on[2] >= 55 && on[0] > on[1] && lum(W.colors(get("a control's icon, on")[1])[0]) >= 0.6, g("a control's icon, on"));
const mix = (c, a) => c.map((v, i) => (i < 3 ? v * a + 128 * (1 - a) : 1)); check("and is told from one that is off when the bars are faded by half over a grey map: 1.5 to 1", ratio(mix(on, 0.5), mix(offs, 0.5)) >= 1.5, ratio(mix(on, 0.5), mix(offs, 0.5)).toFixed(2));
check("a message's card has the panel of the system's own cards, a whisper the one under it", g("a message's words") === hex(W.colors("var(--ui-panel)")[0]) && g("a whisper's words") === hex(W.colors("var(--ui-panel-2)")[0]), [g("a message's words"), g("a whisper's words")]);
const head = core.find(r => r.sel === ".application > .window-header").set["border-bottom-color"], l = W.colors(head)[0]; check("a window's head has the bronze line", l[0] - l[2] >= 55, hex(l));
const bronze = core.filter(r => ["--button-background-color", "background", "background-color"].some(p => /btn-primary-bg/.test(r.set[p] ?? ""))).map(r => r.sel); check("of a window's buttons only a submit in the foot, a dialog's first answer or one that Foundry marks as bright is filled with bronze", bronze.length === 1 && /^:is\(button, a\.button\)\.bright, \.application:not\(\.dialog\) \.form-footer button\[type="submit"\], \.dialog \.form-footer button\[autofocus\]$/.test(bronze[0]), bronze);
const box = boxFaults(W); check("a tick box on a window's panel: an empty one is seen at 3 to 1, a ticked one is bronze, a disabled one fainter than an empty one; Classic keeps its own", !box.length, box);
needsEyes("what V14 draws with these colors: live-tests/recipes-i.mjs reads it, and asks one question");
done();
