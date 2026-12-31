// foundry/tested-by-code.md, grit-heal (v0.1.76; the plus on Classic's light sheet: v0.1.78): healing. The coins' pictures: also t809; the sums: t803.
// Do: Open Aveline's sheet in both looks. Expect: Her Rally Points are green coins with a plus, a spent one is an empty place.
// Do: With Durgan Bloodied and missing Grit and Resolve, use a Rally Point. Expect: The window shows Grit filling first, then Vigor and Resolve with "Change the split". The coin about
//     to be spent has a bronze edge. The chat says how much went to each.
import { check, needsEyes, done, src } from "./_kit.mjs";
import { world } from "./_x-b.mjs";
const B = await world(), { K, $, $$, text } = B;
const RL = await K.mod("rally");
const dur = K.actor("Durgan (level 1)"); K.place(dur, 6, 5);

/* ---- the coins' pictures, as the style sheets name them for each look and theme */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const green = h => { const [r, g, b] = rgb(h); return g > 1.3 * r && g > 1.3 * b; }, bronze = h => { const [r, g, b] = rgb(h); return r > g && g > b && r - b > 40; };
const colors = (svg, k) => [...svg.matchAll(new RegExp(`${k}="(#[\\da-f]{6})"`, "g"))].map(m => m[1]), plus = svg => /M[78] [45]V1[01]M[45] [78]H1[01]/.test(svg);
const T = src("styles/tokens.css"), C = src("styles/look-classic-tokens.css"), after = (s, mark, n = 0) => s.slice(s.indexOf(mark) + n);
const SETS = { "Modern, dark": T, "Modern, light": after(T, "--art-coin-seat", 20), "Classic, dark": after(C, 'html.look-classic .theme-dark { --art-coin:'), "Classic, light": after(C, 'html.look-classic .theme-light { --art-coin:') };
for (const [where, rule] of Object.entries(SETS)) {
  const files = ["--art-coin", "--art-coin-go", "--art-coin-seat"].map(n => new RegExp(`${n}: url\\("\\.\\./([^"]+)"\\)`).exec(rule)[1]), [on, go, seat] = files.map(f => src(f));
  check(`${where}: a coin left is green with a plus`, colors(on, "fill").some(green) && plus(on), [files[0], colors(on, "fill")]);
  check(`${where}: a spent one is an empty place`, !colors(seat, "fill").some(green) && !plus(seat), files[2]);
  check(`${where}: one about to be spent has a bronze edge, the plus alone and no green coin`, colors(go, "stroke").some(bronze) && plus(go) && !colors(go, "fill").some(green), [files[1], colors(go, "stroke")]);
}
needsEyes("Her sheet's own row of coins (the live runner reads it).");

/* ---- the real Rally window: Durgan with no Vigor, 4 Grit and 11 Resolve gone */
const V = dur.system.bdt, win = () => $(".twod12-healwin"), bars = () => $$(".hw2-bar", win()).map(e => text(e).replace(/\s+/g, " ").trim()), ups = () => bars().map(s => { const m = /(\d+) → (\d+)/.exec(s); return m[2] - m[1]; });
const button = q => $(`button[data-hw=${q}`, win());
const hurt = (v, r) => dur.update({ "system.damage": { bodyLethal: v, bodyNonlethal: 0, mindLethal: r, mindNonlethal: 0 }, "system.rallyUsed": 0 });
await hurt(V + 4, 11);
const heal = dur.system.rallyHeal, n = K.messages.length;
check("he is Bloodied, and lacks Grit and Resolve", dur.system.bloodied && dur.system.gritLeft === 12 && dur.system.resolveLeft === 1, [dur.system.vigorLeft, dur.system.gritLeft, dur.system.resolveLeft]);
let use = RL.useRally(dur, 1); await B.until(win);
const b0 = bars(), up = ups();
check("the window: Grit first and filled whole, then Vigor, then Resolve", b0.length === 3 && /^Grit ?12 → 16 ?\/ 16$/.test(b0[0]) && /^Vigor/.test(b0[1]) && /^Resolve/.test(b0[2]) && /Grit fills first\./.test(text(win())), b0);
check("the three add up to the heal", up.reduce((a, b) => a + b, 0) === heal && up[1] > 0 && up[2] > 0, [up, heal]);
check("the coins: the last one is about to be spent, the others are left", $$(".hw2-pips i", win()).map(e => e.className).join() === [...Array(dur.system.rallyMax - 1).fill("on"), "go"].join(), $$(".hw2-pips i", win()).map(e => e.className));
check("Change the split is there", text(button('"split"]')) === "Change the split", text(win()));
await B.press(button('"split"]')); await B.pause(50);
await B.press(button('"step"][data-k="r"][data-d="-1"]')); await B.pause(50);
const up1 = ups();
check("a step takes 1 from Resolve and gives it to Vigor; Grit stays full", up1[0] === 4 && up1[1] === up[1] + 1 && up1[2] === up[2] - 1, [up, up1]);
await B.press(button('"go"]')); await use; await B.pause(80);
check("he got what the window said, for one Rally Point", [dur.system.gritLeft, dur.system.vigorLeft, dur.system.resolveLeft, dur.system.rallyUsed].join() === [16, up1[1], 1 + up1[2], 1].join(), [dur.system.gritLeft, dur.system.vigorLeft, dur.system.resolveLeft]);
const d = document.createElement("div"); d.innerHTML = K.messages.slice(n).map(m => m.content).join("");
const said = text(d).replace(/\s+/g, " ");
check("the chat says how much went to each", said.includes(`Durgan heals ${heal}`) && said.includes(`4 Grit, ${up1[1]} Vigor, ${up1[2]} Resolve`), said);

/* ---- his Resolve whole: nothing to split (the list's first text left that out) */
await hurt(V + 4, 0); use = RL.useRally(dur, 1); await B.until(win);
check("with his Resolve whole: Grit, then Vigor, and nothing to split", bars().map(b => b.slice(0, 4)).join() === "Grit,Vigo" && !button('"split"]'), bars());
await B.press(button('"cancel"]')); await use;
check("cancelled: no Rally Point spent", dur.system.rallyUsed === 0, dur.system.rallyUsed);
needsEyes("The coins on the real sheet and window, and the line's height.");
done();
