// foundry/tested-by-code.md, grit-bars (v0.1.75): the bars on the map, the HUD and the sheet. What a screen shows of it: live-tests/recipes-h.mjs.
// Do: Look at the tokens, the HUD and the sheet in both looks. Expect: red, bronze, blue over green, no symbols on the token; numbers and no names, heart and anvil left, brain right.
// Do: Deal the orc 10 Vigor damage from its Token HUD (type -10 in the red box). Expect: the red part shrinks from right to left with a pale trail; the Turn order and the HUD follow.
// Do: Deal it 15 more. Expect: the red side empty, a bronze line before the blue; in the HUD the bar cracks, the heart breaks, Grit turns brighter and goes down; the ribbon says Bloodied.
// Do: Shift + right-click the red box on the orc's sheet. Expect: violet stripes grow over Grit's line from the right; what is left of Grit still shows.
// Do: click a bar, right-click it. Expect: heals 1, deals 1; nothing on a right-click on Grit.
import { check, note, needsEyes, done } from "./_kit.mjs";
import { world } from "./_x-b.mjs";
const B = await world(), { K, $, $$, text } = B;
const S = await K.mod("healthshape"), H = await K.mod("healthbar"), HB = await K.mod("healthboxes"), AS = await K.mod("actor-sheets");
await K.mod("states");
const orc = K.actor("Orc Warrior"), dur = K.actor("Durgan (level 1)");
K.place(orc, 6, 5); K.place(dur, 12, 5); await B.fight([[dur, 20], [orc, 10]]);
const left = a => [a.system.vigorLeft, a.system.gritLeft, a.system.resolveLeft];

/* ---- reading a drawing: its rectangles, each with its color's name, from left to right */
const attr = (s, k) => new RegExp(`(?:^|\\s)${k}="([^"]*)"`).exec(s)?.[1], num = (s, k) => Number(attr(s, k));
const rects = inner => [...inner.replace(/<defs>.*?<\/defs>/g, "").matchAll(/<rect ([^>]*)\/>/g)].map(m => ({ cls: attr(m[1], "class") ?? "", x: num(m[1], "x"), y: num(m[1], "y"), w: num(m[1], "width"), h: num(m[1], "height"), fill: attr(m[1], "fill") ?? "", pool: attr(m[1], "data-pool"), act: attr(m[1], "data-action") }));
const one = (list, re) => list.find(r => re.test(r.cls));
const hue = ([r, g, b]) => (r > 1.6 * g && r > 1.6 * b ? "red" : b > 1.3 * g && b > 1.5 * r ? "blue" : g > 1.3 * r && g > 1.3 * b ? "green" : r > g && g > b && r - b > 90 ? "bronze" : "other");
const css = (svg, cls) => { const m = new RegExp(`\\.${cls.replace(/ /g, ".")}\\{[^}]*#([\\da-f]{6})`).exec(svg); return m ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)) : [0, 0, 0]; };
const map = (a, classic) => S.mapSvg("t100", 104, S.healthOfSys(a.system), { classic, scale: 3 }).svg;

/* ---- the token's bars */
for (const classic of [false, true]) {
  const svg = map(orc, classic), r = rects(svg), v = one(r, /f-v/), sep = one(r, /hs-sep/), m = one(r, /f-r/), g = one(r, /f-g/), L = classic ? "Classic" : "Modern";
  check(`${L}, on the token: from left to right red, a bronze line, blue, all three over a green one`, v.x < sep.x && sep.x < m.x && [v.y, m.y].every(y => y + v.h <= g.y) && g.w >= m.x + m.w - v.x - 1 && ["f-v", "hs-sep", "f-r", "f-g"].map(c => hue(css(svg, c))).join() === "red,bronze,blue,green", ["f-v", "hs-sep", "f-r", "f-g"].map(c => css(svg, c)));
  check(`${L}, on the token: no symbol and no number`, !/<image|<text/.test(svg));
}
check("the token's picture is another one in Classic", map(orc, false).replace(/hs\d+/g, "") !== map(orc, true).replace(/hs\d+/g, ""));
/* the colors on the empty track. A drawing asks 3 to 1 of what one needs to read it (WCAG 1.4.11): that is where a bar ends, and a pale line marks it. The colors themselves are told apart by
   their hue too, and no standard asks for more: 2 is a floor of ours, under the lowest of today (Classic's blue in its lower half), so that a darker paint shows. */
const light = c => { const [r, g, b] = c.map(v => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, ratio = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
for (const classic of [false, true]) {
  const svg = map(orc, classic), L = classic ? "Classic" : "Modern", track = css(svg, "hs-track"), shine = [...svg.matchAll(/<stop offset="[^"]*" stop-color="(white|black|rgb\(([^)]*)\))" stop-opacity="([^"]*)"/g)].map(m => [m[2] ? m[2].split(",").map(Number) : m[1] === "white" ? [255, 255, 255] : [0, 0, 0], Number(m[3])]);
  const on = Object.fromEntries(["f-v", "f-r", "f-g", "f-g up"].map(k => [k, Math.min(...[[[0, 0, 0], 0], ...shine].map(([c, o]) => ratio(css(svg, k).map((x, i) => x * (1 - o) + c[i] * o), track)))]));
  check(`${L}, on the token: red, blue and both greens on the empty track, 2 or more, Classic's shine counted`, Object.values(on).every(v => v >= 2) && (!classic || shine.length >= 4), on);
  check(`${L}, on the token: the pale line where a bar ends, 3 or more on the empty track`, ratio(css(svg, "hs-edge"), track) >= 3, ratio(css(svg, "hs-edge"), track));
  note(`${L}: ${Object.entries(on).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(", ")} on the empty track`);
}
const at = H.barPlace(100, 1, 100); check("inside the token's lower edge: they end on it (half a pixel of 100) and take under a third of its height", Math.abs(H.barTop(100, at) + at.H * at.scale - 100) <= 1 && at.H * at.scale < 33, [H.barTop(100, at), at]);

/* ---- the HUD and the sheet */
const inner = (size, a, o = {}) => S.shapeSvg(size, size === "sheet" ? 300 : 170, S.healthOfSys(a.system), { art: S.HEALTH_ART[o.classic ? "classic" : "modern"], ...o }).inner;
for (const size of ["hud", "sheet"]) for (const classic of [false, true]) {
  const i = inner(size, dur, { classic }), words = [...i.matchAll(/<text[^>]*>([^<]*)</g)].map(m => m[1]), l = S.shapeSlots(size, size === "sheet" ? 300 : 170, S.healthOfSys(dur.system));
  const pics = [...i.matchAll(/<image ([^>]*)\/>/g)].map(m => ({ is: /health\/(\w+)-/.exec(attr(m[1], "href"))[1], mid: num(m[1], "x") + num(m[1], "width") / 2, y: num(m[1], "y") + num(m[1], "height") / 2 }));
  const side = k => new Set(pics.filter(p => p.is === k).map(p => (p.mid < l.v.x ? "left" : p.mid > l.xe ? "right" : "on a bar"))), level = (k, b) => pics.filter(p => p.is === k).every(p => Math.abs(p.y - l[b].y - l[b].h / 2) < 1);
  check(`${size}, ${classic ? "Classic" : "Modern"}: the three numbers and no names`, words.join(" ") === "22/22 12/12 16/16", words);
  check(`${size}, ${classic ? "Classic" : "Modern"}: heart and anvil left, brain right, each level with its bar`, [...side("vigor")].join() === "left" && [...side("grit")].join() === "left" && [...side("resolve")].join() === "right" && level("vigor", "v") && level("grit", "g") && level("resolve", "r"), pics);
}
check("the HUD's and the sheet's drawing is another one in Classic", ["hud", "sheet"].every(z => inner(z, dur).replace(/hs\d+/g, "") !== inner(z, dur, { classic: true }).replace(/hs\d+/g, "")));

/* ---- -10 in the red box of the Token HUD */
const hud = document.createElement("div"); hud.id = "token-hud"; hud.innerHTML = '<div class="col middle"><div class="attribute bar1"><input name="bar1.value"></div></div>'; document.body.append(hud);
Hooks.callAll("renderTokenHUD", { document: orc.getActiveTokens()[0].document, element: hud }, hud);
const type = async (cls, v) => { const el = $(`.twod12-hpbox.${cls}`, hud); el.value = v; el.dispatchEvent(new B.Ev("change")); await B.pause(120); };
const was = S.healthOfSys(orc.system), before = rects(map(orc)), fv = one(before, /f-v/);
await type("v", "-10");
const now = S.healthOfSys(orc.system), after = rects(map(orc)), fw = one(after, /f-v/);
check("-10 in the red box: 10 Vigor damage, Grit and Resolve as they were", left(orc).join() === "11,16,13", left(orc));
check("the red part ends more to the left, and still begins where it did", fw.x === fv.x && fw.w < fv.w * 0.6, [fv, fw]);
const shares = [0, 100, 200, 350, 500, 650, 700].map(ms => S.ghostShare(ms)), pale = s => one(rects(S.mapSvg("t100", 104, now, { ghost: { v: now.v + (was.v - now.v) * s, g: now.g, r: now.r } }).svg), /hs-ghost/);
check("the pale trail stands from the red part's new end to its old one, then shrinks onto the new one until it is gone", shares[0] === 1 && shares.at(-1) === 0 && shares[3] < 0.9 && shares[3] > 0.1 && shares.every((s, i) => !i || s <= shares[i - 1]) && Math.abs(pale(1)?.x - fw.x - fw.w) < 0.02 && Math.abs(pale(1)?.x + pale(1)?.w - fv.x - fv.w) < 0.05 && pale(0.4)?.x === pale(1)?.x && pale(0.4)?.w < pale(1)?.w && !pale(0), [shares, pale(1), pale(0.4)]);
const R = await K.mod("trackerview"), hudEl = await K.mod("hudview"), box = document.createElement("div"); box.innerHTML = R.poolsHtml(now); const words = text(box);
check("the Turn order's text and bar, and the HUD's, are made from the same numbers", words.replace(/\s+/g, " ") === "Vigor 11/21Grit 16/16Resolve 13/13" && hudEl.barHtml({ shape: now, key: "x" }).includes('data-h="11 21 16 16 13 13 0 0 0"'), [words, hudEl.barHtml({ shape: now, key: "x" })]);

/* ---- 15 more */
await type("v", "-15");
const low = map(orc), lr = rects(low), h0 = inner("hud", orc);
check("15 more: Vigor 0, 4 of it off Grit", left(orc).join() === "0,12,13", left(orc));
check("on the token the red side is empty, the bronze line stands before the blue, and nothing is cracked", !one(lr, /f-v/) && one(lr, /hs-track/).x < one(lr, /hs-sep/).x && one(lr, /hs-sep/).x + one(lr, /hs-sep/).w <= one(lr, /f-r/).x && !/class="hs-shard"|<mask/.test(low));
check("in the HUD the red bar is cracked, the blue isn't, and only the heart is in two halves", (h0.match(/class="hs-shard"/g) ?? []).length === 1 && /id="hs\d+nv"/.test(h0) && /id="hs\d+bva"/.test(h0) && !/id="hs\d+b[rg]a"/.test(h0), h0.slice(0, 300));
const lum = c => { const [r, g, b] = c.map(v => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
check("Grit is brighter: on the token its whole bar, in the HUD its two edges; it wasn't before", /class="hs-fill f-g up"/.test(low) && lum(css(low, "f-g up")) > 2 * lum(css(low, "f-g")) && /class="hs-up"/.test(h0) && !before.some(r => /up/.test(r.cls)), [css(low, "f-g"), css(low, "f-g up")]);
check("Grit's part is shorter than before", one(lr, /f-g/).w < one(before, /f-g/).w, [one(before, /f-g/), one(lr, /f-g/)]);
check("the ribbon says Bloodied", H.planHealthBar(orc.system, orc.statuses, 100).overlay?.label === "Bloodied", H.planHealthBar(orc.system, orc.statuses, 100));

/* ---- the sheet's own clicks (actor-sheets.mjs _bindHealth), on the drawing it makes */
const sheetOf = a => { const root = document.createElement("div"); root.innerHTML = `<div class="ps2-l hp"><twod12-health><svg>${inner("sheet", a, { edit: true })}</svg></twod12-health></div>`; document.body.append(root); AS.CharacterSheet.prototype._bindHealth.call({ element: root, actor: a, isEditable: true }); return root; };
const poke = async (a, pool, kind, o = {}) => { const root = sheetOf(a), el = $$(`.hs-hit[data-pool="${pool}"]`, root).find(e => !e.dataset.action); el.dispatchEvent(new B.Ev(kind, { button: kind === "click" ? 0 : 2, ...o })); await B.pause(60); root.remove(); };
const lanes = svg => rects(svg).filter(r => /^url/.test(r.fill) && !r.cls).sort((a, b) => a.x - b.x), ends = [];
for (let i = 0; i < 3; i++) { await poke(orc, "body", "contextmenu", { shiftKey: true }); const l = lanes(map(orc)), g = S.shapeSlots("t100", 104, S.healthOfSys(orc.system)).g; ends.push([l[0]?.x, Math.abs(l.at(-1)?.x + l.at(-1)?.w - g.x - g.w) < 0.1, orc.system.nonlethal]); }
check("Shift + right-click on the red box: 1 Nonlethal damage each", ends.map(e => e[2]).join() === "1,2,3" && left(orc)[1] === 9, [ends, left(orc)]);
check("violet stripes lie over Grit's line from its right end and grow to the left, on the token too", ends.every(e => e[1]) && ends[2][0] < ends[1][0] && ends[1][0] < ends[0][0] && lanes(inner("sheet", orc)).length > 0 && (([r, g, b]) => b > r && r > g)(css(map(orc), "hs-nl")), ends);
check("they stand clear of what is left of Grit here (each took 1 of it)", ends[2][0] > one(rects(map(orc)), /f-g/).x + one(rects(map(orc)), /f-g/).w, ends);
await dur.update({ "system.damage.bodyLethal": 20, "system.damage.bodyNonlethal": 8 });   // 8 Nonlethal taken while he had Vigor: the stripes reach over the Grit he has left
const over = map(dur), G = one(rects(over), /f-g/), end = G.x + G.w, sheetNow = inner("sheet", dur), stripe = i => { const p = /<pattern id="hs\d+ha" width="([\d.]+)"[^>]*>(.*?)<\/pattern>/.exec(i); return [...p[2].matchAll(/ width="([\d.]+)"/g)].reduce((n, m) => n + Number(m[1]), 0) / Number(p[1]); };
check("where the stripes lie over what is left of Grit, its color shows between them, its end keeps a line, and the sheet keeps the number", left(dur)[1] === 10 && lanes(over)[0].x < end - 5 && stripe(over) < 0.8 && stripe(sheetNow) < 0.8 && rects(over).some(r => /hs-edge/.test(r.cls) && Math.abs(r.x - end) < 0.1) && sheetNow.includes(">10/16<"), [left(dur), lanes(over)[0], end, stripe(over), stripe(sheetNow)]);

await dur.update({ "system.damage.bodyLethal": 5, "system.damage.bodyNonlethal": 0 });
await poke(dur, "body", "click"); const up = left(dur).join(); await poke(dur, "body", "contextmenu"); const down = left(dur).join(); await poke(dur, "grit", "contextmenu"); const still = left(dur).join();
check("Durgan's sheet: a click on the red bar heals 1, a right-click deals 1", up === "18,16,12" && down === "17,16,12", [up, down]);
check("a right-click on Grit does nothing", still === down, still);
check("the number in a bar's middle opens the edit instead", rects(inner("sheet", dur, { edit: true })).filter(r => r.act === "hpEdit").map(r => r.pool).sort().join() === "body,mind");
needsEyes("How well the bars read on a real map; the trail's movement; the discs; the sheet in a window of its own.");
done();
