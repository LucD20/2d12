// foundry/to-test.md, n926-look-classic (v0.0.960): "Classic's new tab pictures".
// Setup: Look on Classic. Open Aveline (level 1)'s sheet and an Orc Warrior's sheet, in Dark, then in Light.
// 1. Do: Open each tab of both sheets.   Expect: Each tab's painted picture shows the same thing as in Modern (Spells a book, Notes a quill in an inkwell).
// How: the real sheets on a small page (_x-a.mjs), the look put on by its own setting; the Classic stylesheet's rules are asked of the real tab buttons.
// What a picture shows is for eyes; which picture each button gets, and that it is there, is checked here.
import fs from "node:fs";
import path from "node:path";
import { check, needsEyes, done, src, ROOT } from "./_kit.mjs";
import { world, press, settle } from "./_x-a.mjs";
const W = await world(), { K } = W;
const av = await W.open(K.actor("Aveline (level 1)")), orc = await W.open(K.actor("Orc Warrior"));
const bare = s => s.replace(/\/\*[\s\S]*?\*\//g, ""), rules = [...bare(src("styles/look-classic.css")).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ sel: m[1].trim(), body: m[2] }));
const art = Object.fromEntries([...bare(src("styles/look-classic-tokens.css")).matchAll(/(--art-tab-[\w-]+):\s*url\("\.\.\/([^"]+)"\)/g)].map(m => [m[1], m[2]]));
/** The pictures the Classic stylesheet paints on this element now (its rules whose selector reaches it). */
const painted = el => rules.filter(r => /background-image:\s*var\(--art-tab-/.test(r.body) && el.matches(r.sel)).map(r => art[/var\((--art-tab-[\w-]+)\)/.exec(r.body)[1]] ?? "?");
const tabs = s => s.element.querySelectorAll(".ps-tabs .tabbtn"), spot = b => b.querySelector("i");
const all = [...tabs(av).map(b => [av, b]), ...tabs(orc).map(b => [orc, b])], key = b => b.dataset.tabTarget;

await game.settings.set("twod12", "look", "modern"); await settle();
check("Modern: every tab of both sheets has its own drawn symbol, and no painted picture", all.length === 16 && all.every(([, b]) => !!spot(b)?.querySelector(`svg.tab-sym.sym-${key(b)}`)?.children.length && !painted(spot(b)).length), all.map(([, b]) => [key(b), painted(spot(b))]));
await game.settings.set("twod12", "look", "classic"); await settle();
check("Classic: every tab of both sheets is painted with the picture named for it", all.every(([, b]) => painted(spot(b)).join() === `icons/classic/tab/${key(b)}.svg`), all.map(([, b]) => [key(b), painted(spot(b))]));
const file = b => { try { return fs.readFileSync(path.join(ROOT, painted(spot(b))[0] ?? "-"), "utf8"); } catch (e) { return ""; } };
check("each picture is there, a painting of its own", all.every(([, b]) => /<svg[\s\S]*<path/.test(file(b))) && new Set(all.map(([, b]) => file(b))).size === new Set(all.map(([, b]) => key(b))).size, all.map(([, b]) => [key(b), file(b).length]));
const open = [];
for (const [s, b] of all) { await press(b); const on = s.element.querySelectorAll(".tab.active").map(t => t.dataset.tab); open.push(on.join() === key(b)); }
check("a click opens each tab", open.every(Boolean), open);
needsEyes("that each painting shows the same thing as Modern's symbol, in Dark and in Light");
done();
