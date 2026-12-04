// Builds the NPC Builder mockups (builder.html, the remake of 2026-12-04; builder-A.html and builder-B.html, the earlier variations;
// index.html) and their self-contained copies (standalone/).
// Mockup only: nothing here is loaded by the system.
//   node foundry/mockups/npc-builder/build.mjs [--styles <a twod12 folder>]
// The linked pages read ../../twod12/styles; the standalone copies inline tokens.css, primitives.css, only the Action card's rules of
// items-dialogs.css (.acard.d2.st) and the three font faces the pages use, cut down to the Latin letters (fontTools).
// The rules: book/rules-src/14-bestiary.md. The sample: the Orc Warrior, its cards read from book/cards/stage0/bestiary.json.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const argS = process.argv.indexOf("--styles");
const SYS = argS > 0 ? path.resolve(process.argv[argS + 1]) : path.resolve(here, "../../twod12");

// ---------- the Orc Warrior's cards ----------
// refs: which of the rank's damage lines each dice expression of a line is (b2 / b3 / crit: the Basic attack's Tier 2, Tier 3, Critical;
// two2 / two3: the 2 AP Round Action to each of up to two; ling: a Lingering 1d10), so the rank and the damage rating rewrite it.
// margin: the rider's worth by Chapter 14's table (a rider on a Tier 3 lands about one time in five).
const NOTES = {
  "Hamstringing Axe": { kind: "basic", refs: { "Tier 2": ["b2"], "Tier 3": ["b3"], Critical: ["crit"] }, margin: "Hindered 0.3" },
  "Barbed Javelin": { kind: "basic", refs: { "Tier 2": ["b2"], "Tier 3": ["b2", "ling"], Critical: ["crit"] }, margin: "Lingering 1.8" },
  "Cleaving Arc": { kind: "action", refs: { "Tier 2": ["two2"], "Tier 3": ["two3"] }, margin: "Hindered 0.3 a target" },
  "Blood for Blood": { kind: "reaction" },
  Cornered: { kind: "feature" }
};
const all = JSON.parse(fs.readFileSync(path.join(root, "book/cards/stage0/bestiary.json"), "utf8")).cards.filter(c => c.npc === "Orc Warrior");
const items = all.map(c => {
  const n = NOTES[c.name]; if (!n) throw new Error("no notes for " + c.name);
  const body = c.body.map(l => {
    const refs = n.refs?.[l.label]; if (!refs) return { label: l.label, text: l.text };
    let i = 0; const text = l.text.replace(/(?:\d+ \+ )?\d+d\d+!?/g, () => `{${i++}}`);
    if (i !== refs.length) throw new Error(`${c.name}, ${l.label}: ${i} dice, ${refs.length} refs`);
    return { label: l.label, text, refs };
  });
  return { name: c.name, kind: n.kind, margin: n.margin, flavor: c.flavor, frequency: c.frequency, cost: c.cost, traits: c.traits, distance: c.distance, target: c.target, body };
});
// the system's damage types (module/config.mjs subtypes, subtypeColors, subtypeInk), set inline as the system does; its starting Tags; the skills (Chapter 18)
const subtypes = { Ac: ["Acid", "#8bc34a", "#3f7a12"], Bl: ["Blunt", "#b9a58c", "#5a4a36"], Co: ["Cold", "#4fc3e8", "#136f8f"], El: ["Electricity", "#e3cf3b", "#7d6a00"], Fi: ["Fire", "#ef6a3a", "#a63a17"], Fo: ["Force", "#a77ce8", "#6a35b8"], Ho: ["Holy", "#e0a83a", "#8a5a08"], Pi: ["Pierce", "#a9b8a4", "#44513f"], Ps: ["Psychic", "#e07a9e", "#a3335c"], Sl: ["Slash", "#c3c9d1", "#4a5058"], Th: ["Thunder", "#6f95c8", "#1f4f8a"], Un: ["Unholy", "#c06ac0", "#6e2a6e"] };
const tags = ["Aberration", "Beast", "Celestial", "Construct", "Dragon", "Elemental", "Fey", "Fiend", "Giant", "Goblin", "Holy", "Humanoid", "Ogre", "Ooze", "Plant", "Profane", "Undead", "Unholy"];
const skills = ["Athletics", "Survival", "Craft", "Medicine", "Intimidation", "Performance", "Perception", "Arcana", "Religion", "Persuasion", "Insight", "Stealth"];
const JS = fs.readFileSync(path.join(here, "builder.js"), "utf8");
const script = v => `window.NB = ${JSON.stringify({ variant: v, items, subtypes, tags, skills })};\n${JS}`;
// the remake (builder.html): its own script and styles; the damage types' icons are the system's (Font Awesome, config.mjs subtypeIcons),
// read from the book's copy of the same twelve paths (book/rules-assets/dtype-icons.json) so the page opens offline
const DT = JSON.parse(fs.readFileSync(path.join(root, "book/rules-assets/dtype-icons.json"), "utf8"));
const icons = Object.fromEntries(Object.entries(subtypes).map(([k, [name]]) => { const i = DT[name]; if (!i) throw new Error("no icon for " + name); return [k, [i.w, i.h, i.d]]; }));
const JS2 = fs.readFileSync(path.join(here, "remake.js"), "utf8");
const script2 = `window.NB = ${JSON.stringify({ items: items.map(({ margin, ...c }) => c), subtypes, icons, tags, skills })};\n${JS2}`;

// ---------- the pages ----------
const page = (title, note, body, { css, js, nav = `<a href="index.html">All</a>` }) => `<!doctype html>
<html lang="en" class="theme-dark twod12-type">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${css}
</head>
<body>
<div class="mk"><span><b>${title}</b> ${note}</span><nav>${nav}<button type="button" id="theme">Light</button></nav></div>
${body}
<script>${js}</script>
</body>
</html>
`;
const CSS = ["tokens", "primitives", "items-dialogs"];
const SYSL = CSS.map(c => `<link rel="stylesheet" href="../../twod12/styles/${c}.css">`).join("\n");
const LINKS = SYSL + `\n<link rel="stylesheet" href="builder.css">`, LINKS2 = SYSL + `\n<link rel="stylesheet" href="remake.css">`;
const THEME_ONLY = `const H = document.documentElement, T = document.getElementById("theme"); const setTheme = l => { H.classList.toggle("theme-light", l); H.classList.toggle("theme-dark", !l); T.textContent = l ? "Dark" : "Light"; }; setTheme(new URLSearchParams(location.search).get("theme") === "light"); T.onclick = () => setTheme(!H.classList.contains("theme-light"));`;
const APP = `<div id="app"></div>`;
const index = `<div class="idx">
<h1>NPC Builder</h1>
<p>The NPC Builder on Chapter 14's ranks and ratings. Sample: the Orc Warrior. A static mockup. The rule behind each element: <a href="brief.md">brief.md</a>.</p>
<h2>The remake (2026-12-04)</h2>
<ul><li><a href="builder.html">builder.html</a>: <a href="builder.html?health=56&ad=15&t2=2d6&t3=2d6%20%2B%205">values off the presets</a>, <a href="builder.html?rw=1&tags=Humanoid">Resistance, Weakness, Immunity and a Tag</a>, <a href="builder.html?cv=120">a CV typed over</a>, <a href="builder.html?rank=elite">as an Elite</a>, <a href="builder.html?rank=minion">as a Minion</a>, <a href="builder.html?pick=1">+ Add</a></li></ul>
<h2>Earlier variations</h2>
<ul><li><a href="builder-A.html">builder-A.html</a>: the stat block edits in place</li><li><a href="builder-B.html">builder-B.html</a>: the form beside the stat block</li></ul>
<p>Add <code>?theme=light</code> for the light theme.</p>
</div>`;
const VARS = [["builder-A.html", "NPC Builder A", "the stat block edits in place", "A"], ["builder-B.html", "NPC Builder B", "the form beside the stat block", "B"]];
for (const [f, t, n, v] of VARS) fs.writeFileSync(path.join(here, f), page(t, n, APP, { css: LINKS, js: script(v) }));
fs.writeFileSync(path.join(here, "builder.html"), page("NPC Builder", "the Orc Warrior", APP, { css: LINKS2, js: script2 }));
fs.writeFileSync(path.join(here, "index.html"), page("NPC Builder", "", index, { css: LINKS, js: THEME_ONLY, nav: "" }));

// ---------- the self-contained copies ----------
const FONTS = { "source-sans-3.woff2": null, "source-serif-4.woff2": null, "source-serif-4-italic.woff2": null };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nb-fonts-"));
for (const f of Object.keys(FONTS)) {
  const src = path.join(SYS, "fonts", f), out = path.join(tmp, f);
  try { execFileSync("python3", ["-m", "fontTools.subset", src, `--output-file=${out}`, "--flavor=woff2", "--unicodes=U+0020-007E,U+00A0-00FF,U+2010-2026,U+2212", "--layout-features=kern,liga,lnum,tnum,smcp,c2sc"], { stdio: "pipe" }); FONTS[f] = fs.readFileSync(out); }
  catch (e) { console.log("fontTools not used for", f, "(the whole face is inlined)"); FONTS[f] = fs.readFileSync(src); }
}
fs.rmSync(tmp, { recursive: true, force: true });
const ownCss = f => fs.readFileSync(path.join(here, f), "utf8").replace(/url\("\.\.\/\.\.\/twod12\/fonts\/([^"]+)"\)/g, (m, f) => `url(data:font/woff2;base64,${FONTS[f].toString("base64")})`);
const own = ownCss("builder.css"), own2 = ownCss("remake.css");
if (/url\("\.\.\//.test(own + own2)) throw new Error("a font face is not inlined");
const read = c => fs.readFileSync(path.join(SYS, "styles", `${c}.css`), "utf8");
// only the Action card's rules of items-dialogs.css: every top-level rule whose selector names .acard.d2.st
const acard = (read("items-dialogs").replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+\{[^{}]*\}/g) ?? []).filter(r => r.slice(0, r.indexOf("{")).includes(".acard.d2.st")).map(r => r.trim()).join("\n");
if (!acard.includes(".st-tier")) throw new Error("the Action card's rules were not found in items-dialogs.css");
const INLINE = `<style>${read("tokens")}\n${read("primitives")}\n${acard}\n${own}</style>`;
fs.mkdirSync(path.join(here, "standalone"), { recursive: true });
for (const [f, t, n, v] of VARS) {
  const html = page(t, n, APP, { css: INLINE, js: script(v), nav: `<a href="builder-${v === "A" ? "B" : "A"}.html">${v === "A" ? "B" : "A"}</a>` });
  fs.writeFileSync(path.join(here, "standalone", f), html);
  console.log("standalone/" + f, Math.round(html.length / 1024) + " KB");
}
{
  const html = page("NPC Builder", "the Orc Warrior", APP, { css: `<style>${read("tokens")}\n${read("primitives")}\n${acard}\n${own2}</style>`, js: script2, nav: "" });
  fs.writeFileSync(path.join(here, "standalone", "builder.html"), html);
  console.log("standalone/builder.html", Math.round(Buffer.byteLength(html) / 1024) + " KB");
}
console.log("built");
