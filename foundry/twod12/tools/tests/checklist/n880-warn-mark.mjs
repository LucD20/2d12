// foundry/to-test.md, n880-warn-mark (v0.0.915): "A card used against its Requirement shows a red ⚠".
// Setup: Look in dark and in light.
// Do: When Aveline (level 1) uses Raven's Beak (the Mattock) against an Orc Warrior that isn't Prone.
// Expect: The chat card has a small bright red ⚠ after its name, easy to see, with the reason on hover.
// Do: Use it against a Prone orc.
// Expect: No ⚠.
// The Mattock is Thaugrim's, not Aveline's: he uses Raven's Beak here. On the whole system started (_x-d.mjs): the real window and card.
import fs from "node:fs";
import { bench, check, note, needsEyes, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K, RB = "Raven's Beak";
const owners = K.actorNames().map(n => K.actor(n)).filter(a => K.own(a, RB, "action")).map(a => a.name);
note("Wrong from the start (v0.0.880): Aveline (level 1) holds a Longsword; the Mattock and its Raven's Beak are Thaugrim (level 1)'s.");
check("(who has Raven's Beak today: Thaugrim)", owners.join() === "Thaugrim (level 1),Thaugrim (level 2)", owners);
const beak = async prone => {
  const th = K.actor("Thaugrim (level 1)"), orc = K.actor("Orc Warrior"); await T.fight([th, 2, 2], [orc, 3, 2]); if (prone) await K.give(orc, "Prone"); T.aim(th, orc);
  let warns = []; const r = await T.use(th, RB, async w => { warns = [...w.element.querySelectorAll(".rd-warn")].map(x => x.textContent.trim()); await T.roll(w, 2); });
  const msg = r.msgs.find(m => m.getFlag(F, "cc")) ?? null, li = msg ? await T.post(msg) : null, name = li?.querySelector(".cc-head .cc-name"), marks = [...(li?.querySelectorAll(".cc-warn") ?? [])];
  return { warns, li, marks, name, next: name?.nextElementSibling ?? null };
};
const up = await beak(false), why = up.warns.find(w => /isn't Prone \(its Requirement\)/.test(w)) ?? "";
check("(the window warns: the orc isn't Prone)", !!why, up.warns);
check("the card has one ⚠, right after its name", up.marks.length === 1 && up.next === up.marks[0] && up.marks[0].classList.contains("fa-triangle-exclamation"), up.li?.querySelector(".cc-head")?.outerHTML);
check("with the reason as its hover text", up.marks[0]?.getAttribute("data-tooltip") === why && !!why, [up.marks[0]?.getAttribute("data-tooltip"), why]);
const down = await beak(true);
check("against a Prone orc: no ⚠, and no warning in the window", !!down.li && down.marks.length === 0 && !down.warns.length, { warns: down.warns, head: down.li?.querySelector(".cc-head")?.outerHTML });
// v0.1.25 (Lucas's first live report: "precisa ficar um pouco mais chamativo, talvez um vermelho mais vibrante"; Classic in light measured 2.19): the ⚠'s red, worked
// out from the style sheets, against every ground it can have: Modern's panel, the wash of each Frequency at its full strength, Classic's leather and its lightest spot.
const css = f => fs.readFileSync(new URL(`../../../styles/${f}.css`, import.meta.url), "utf8"), tok = css("tokens"), cls = css("look-classic-tokens"), cut = tok.indexOf("\n.theme-light {");
const val = (part, k) => { const v = new RegExp(`${k}: ([^;]+);`).exec(part)?.[1] ?? ""; return v.startsWith("var(") ? val(part, v.slice(4, -1)) : v; }, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = c => c.map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0), ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round((x + 0.05) / (y + 0.05) * 100) / 100; };
const vivid = c => c[0] - Math.max(c[1], c[2]) >= 140, rule = (f, re) => re.exec(css(f))?.[1] ?? "", of = (f, re) => rule(f, re).replace(/^var\(|\)$/g, "");
const mark = of("cards-chat", /\.cc-head \.cc-warn \{ color: ([^;]+);/), mark2 = of("look-classic", /\.cc-head \.cc-warn \{ color: ([^;]+);/);
for (const [theme, part] of [["dark", tok.slice(0, cut)], ["light", tok.slice(cut)]]) {
  const red = rgb(val(part, mark)), share = parseFloat(val(part, "--ui-wash")) / 100, wash = q => { const a = rgb(val(part, `--ui-fq-${q}`)), b = rgb(val(part, q === "encounter" ? "--ui-wash-base-red-card" : "--ui-wash-base-card")); return a.map((v, i) => v * share + b[i] * (1 - share)); };
  const got = { panel: ratio(red, rgb(val(part, "--ui-panel"))), ...Object.fromEntries(["atwill", "round", "turn", "encounter", "daily"].map(q => [q, ratio(red, wash(q))])) };
  check(`Modern ${theme}: a vivid red, 3 to 1 or more on the card and on each Frequency's wash`, vivid(red) && Object.values(got).every(x => x >= 3), { red, got }); note(`Modern ${theme}: ${JSON.stringify(got)}`);
}
const leather = fs.readFileSync(new URL("../../../icons/classic/part/leather.svg", import.meta.url), "utf8"), spots = [...leather.matchAll(/fill="(#[\da-f]{6})/gi)].map(m => rgb(m[1])).sort((a, b) => lum(b) - lum(a)), red2 = rgb(val(cls, mark2 || "none") || val(tok.slice(cut), mark));
const got2 = { hide: ratio(red2, rgb(val(cls, "--cl-hide"))), lightestSpot: ratio(red2, spots[0]) };
check("Classic, the same leather in dark and light: a vivid red, 3 to 1 or more", vivid(red2) && Object.values(got2).every(x => x >= 3), { red2, got2 }); note(`Classic: ${JSON.stringify(got2)}`);
needsEyes("The ⚠ small, a vivid red and easy to see beside the name, in dark and in light, and its reason shown on hover.");
done(); process.exit();
