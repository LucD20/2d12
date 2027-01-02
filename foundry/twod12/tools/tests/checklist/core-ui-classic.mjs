// foundry/to-test.md, core-ui-classic (v0.1.69): "Foundry's interface in Classic".
// 1. The bars and windows: bronze and leather like the sheet's, the page easy to read.   2. The right-click menu: the same paint, the entry under the mouse stands out.
// 3. The players' box has a bronze edge, the writing tools a leather strap; nothing grey or purple.   4. The bronze line only beside a list (t804 checks its selector).
// Here: the colors of look-classic.css section 37 over core.css on a dark table, worked out from the real style sheets. What V14 draws: live-tests/recipes-i.mjs.
import { check, needsEyes, done } from "./_kit.mjs";
import { core, classic, world, pairs, pairsC, low, odd, hex, lum, under } from "./_core-ui.mjs";
const W = world("classic", "dark"), rule = bit => classic.find(r => r.sel.includes(bit) && r.sel.endsWith(bit.split("  ").at(-1))) ?? { set: {} }, bronze = c => c[0] - c[2] >= 55 && c[0] > c[1] && c[1] > c[2];

check("no color it gives is blue-black, purple or orange", classic.length >= 40 && ![...odd(W, core), ...odd(W, classic)].length, [...odd(W, core), ...odd(W, classic)]);
const C = pairsC(); check("every word and icon that Classic paints reads on its ground: 4.5 to 1, an icon 3 to 1", C.length >= 8 && !low(W, C).length, C.length < 8 ? C : low(W, C));
check("so do those it leaves as core.css has them", !low(W, pairs()).length, low(W, pairs()));
const on = classic.find(r => /^html\.look-classic\.twod12-core \.ui-control:is\(\[aria-pressed="true"\]/.test(r.sel)); check("a control that is on is lit bronze", bronze(under(W, on.set.background)[0]), on.set.background);
const win = classic.find(r => /\.application:has[^{]*> \.window-header$/.test(r.sel)), frame = classic.find(r => /\.application:has\(> \.window-header\):not\([^)]*\)$/.test(r.sel));
check("a window's head is the sheet's leather, its frame the bronze rim", /leather\.svg/.test(W.text(win.set.background) ?? "") && /rim-hud\.svg/.test(W.text(frame.set["border-image"]) ?? ""), [win.set.background, frame?.set["border-image"]]);
const m = core.find(r => r.sel === "#context-menu").set, a = W.colors(m["--background-color"])[0], b = W.colors(m["--hover-entry-background"])[0], menu = classic.find(r => /#context-menu/.test(r.sel)); check("the right-click menu has the rim too, and the entry under the mouse another ground and lighter words", /rim-hud\.svg/.test(W.text(menu.set["border-image"])) && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) >= 15 && lum(W.colors(m["--hover-text-color"])[0]) > lum(W.colors(m["--text-color"])[0]), [hex(a), hex(b)]);
const box = classic.find(r => /#players > /.test(r.sel)), edge = W.colors(box.set["box-shadow"]); check("the players' box has a bronze edge", edge.some(bronze), edge.map(hex));
const strap = classic.find(r => /\.editor-menu:not/.test(r.sel) && r.set.background), s = under(W, strap.set.background)[0], ch = s[0] - s[2]; check("the writing tools are a leather strap: brown, lit from above", ch >= 15 && s[0] > s[1] && s[1] > s[2] && /gradient/.test(W.text(strap.set.background)), hex(s));
needsEyes("what V14 draws with these colors: live-tests/recipes-i.mjs reads it, and asks one question");
done();
