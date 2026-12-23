// foundry/to-test.md, n945-hud-card (v0.0.945): "A spell's card from the HUD".
// Do: Right-click Blood Bloom in Kaela (level 1)'s Token HUD, in Modern and in Classic.
// Expect: Under the Flavor, the card shows the Path and the School with their ranks ("Fire 1 · Evocation 1"). No Magical and no Ranged trait. Each
// "+N Surge" starts its own line.
// Do: Right-click a spell of Tirza (level 1).  Expect: Its Path and School show in the same place, and it has no Magical trait.
import { kit, check, needsEyes, src, done } from "./_kit.mjs";
const K = await kit();
const AC = await K.mod("actioncard"), TH = await K.mod("theme"), MG = await K.mod("magic");
check("the HUD's right-click draws this card, with the ranks asked for (source text)", /if \(ln && ln\.dataset\.itemId\) \{[^\n]*return showCard\(actor, item, ln\)/.test(src("module/hud.mjs")) && src("module/hud.mjs").includes("await buildActionCard(item, { actor, ranks: true })"));
/** The card as the HUD draws it, in its parts: the ranks line right after the Flavor, the trait words, the Overcast's lines. */
async function card(actor, name) {
  const html = await AC.buildActionCard(K.own(actor, name, "action"), { actor, ranks: true }), blocks = [...html.matchAll(/<div class="(st-flavor|st-ranks|st-traits|st-grid)"/g)].map(m => m[1]);
  const part = c => new RegExp(`<div class="${c}">(.*?)</div>`, "s").exec(html)?.[1] ?? "";
  return { html, blocks, ranks: K.text(part("st-ranks")), traits: [...part("st-traits").matchAll(/<span>([^<]*)<\/span>/g)].map(m => m[1]), over: [...html.matchAll(/<span class="st-ov">(.*?)<\/span>(?=<span class="st-ov">|<\/span><\/div>)/gs)].map(m => K.text(m[1])) };
}
const under = c => c.blocks[0] === "st-flavor" && c.blocks[1] === "st-ranks" && c.blocks[2] === "st-traits";
const kaela = K.actor("Kaela (level 1)"), tirza = K.actor("Tirza (level 1)");
const both = {};
for (const look of ["modern", "classic"]) { K.setting("look", look); both[look] = await card(kaela, "Blood Bloom"); check(`the player's look is ${look}`, TH.lookNow() === look, TH.lookNow()); }
const c = both.modern;
check('Blood Bloom: "Fire 1 · Evocation 1" on its own line right under the Flavor', c.ranks === "Fire 1 · Evocation 1" && under(c), { ranks: c.ranks, blocks: c.blocks });
check("no Magical and no Ranged among its traits", c.traits.length > 0 && !c.traits.some(t => /magical|ranged/i.test(t)), c.traits);
check("its Overcast: Carry, then the +2 Surge on a line of its own", c.over.length === 2 && c.over[0] === "Carry." && /^\+2 Surge: each creature with a Tier 1/.test(c.over[1]), c.over);
check("Classic draws the same card", both.classic.html === c.html);
const css = src("styles/items-dialogs.css").replace(/\/\*[\s\S]*?\*\//g, ""), classic = src("styles/look-classic.css").replace(/\/\*[\s\S]*?\*\//g, "");
check("a second Overcast line starts a new line in both looks (the stylesheet; Classic changes neither line)", /\.st-l \.st-ov \+ \.st-ov \{[^}]*display: block/.test(css) && !/st-ov|st-ranks/.test(classic));
// every spell of the compendium: what holds for Blood Bloom holds for each (a line a "+N Surge")
const bad = [], more = [];
for (const it of [...K.raw.actions].filter(i => (i.system?.traits ?? []).includes("spell"))) {
  const text = (it.system.linesAfter ?? []).find(l => /^overcast$/i.test(l.label))?.text ?? "", rows = MG.overcastRows(text), n = (text.match(/\+\s*\d+\s*Surge\s*:/gi) ?? []).length;
  if (n > 1) more.push(it.name);
  if (rows.some(r => (r.match(/\+\s*\d+\s*Surge\s*:/gi) ?? []).length > 1) || rows.filter(r => /^\+\s*\d+\s*Surge\s*:/i.test(r)).length !== n) bad.push(it.name);
}
check(`every spell in the compendium: each "+N Surge" starts its own line (${more.length} have several)`, !bad.length, bad);
const spells = tirza.itemTypes.action.filter(i => i.system.traits.has("spell")).map(i => i.name), wrong = [];
for (const n of spells) { const t = await card(tirza, n); if (!under(t) || !/^\S+ \d+ · \S+ \d+$/.test(t.ranks) || t.traits.some(x => /magical/i.test(x))) wrong.push({ n, ranks: t.ranks, blocks: t.blocks, traits: t.traits }); }
check(`Tirza's spells (${spells.join(", ")}): Path and School in the same place, no Magical`, spells.length >= 3 && !wrong.length, wrong);
needsEyes("The right-click opening the card over the HUD, and how it looks in Modern and in Classic.");
done();
