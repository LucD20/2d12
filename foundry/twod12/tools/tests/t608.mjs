// Run with: node tools/tests/run.mjs (or node tools/tests/t608.mjs)
// v0.0.907 (Lucas, 2026-12-22, on the icon sheets: "Add all icons"): every painted icon is written as drawn, every card of a class, a spell, a folk
// feature and a Talent of the packs has one, the conditions' painted set covers the line set; a token and the HUD's pills keep the line icons.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL), src = f => fs.readFileSync(ROOT + f, "utf8");
const { ART, COND_ART, MATS, iconSvg, slug, iconOf } = await import(ROOTURL + "tools/icon-art.mjs"), U = await import(ROOTURL + "module/util.mjs");
const svgs = d => fs.readdirSync(ROOT + d).filter(f => f.endsWith(".svg")).sort();
for (const [dir, art] of [["icons/cards", ART], ["icons/conditions/painted", COND_ART]]) {
  const names = Object.keys(art).map(n => `${slug(n)}.svg`).sort();
  console.log(`${dir}: ${names.length} | the files are the art's:`, JSON.stringify(names) === JSON.stringify(svgs(dir)) && Object.entries(art).every(([n, a]) => src(`${dir}/${slug(n)}.svg`) === iconSvg(a)),
    "| every material is known:", Object.values(art).every(a => [...a[2].matchAll(/url\(#m-(\w+)\)/g)].every(m => m[1] in MATS)));
}
console.log("the painted conditions cover the line set:", JSON.stringify(svgs("icons/conditions")) === JSON.stringify(svgs("icons/conditions/painted")));
const P = "systems/twod12/icons/conditions/";
console.log("a sheet's condition:", U.condPic(P + "token/prone.svg"), "|", U.condPic(P + "prone.svg"), "| twice:", U.condPic(U.condPic(P + "token/prone.svg")) === P + "painted/prone.svg", "| another picture:", U.condPic("icons/svg/aura.svg"), "| none:", JSON.stringify(U.condPic()));
console.log("a pill keeps the line:", U.condGlyphHtml(P + "token/prone.svg").includes(P + "prone.svg"), "| the token set untouched:", (await import(ROOTURL + "module/tokenhalo.mjs").catch(() => null))?.lineIconOf?.(P + "token/prone.svg") ?? "not loaded");
console.log("a card's icon:", iconOf("Fault Line"), "| not drawn:", JSON.stringify(iconOf("No Such Card")));
// v0.1.83, v0.1.84 (Lucas: "Make the icons for things that don't have yet, like fire blood", "apply it"): no card, effect, weapon, armor, class or folk of the packs,
// the NPCs or the pregens keeps a stock Foundry picture (a new one fails here until it is drawn), nor a Basic Action or the Fists the code makes
const { docs, actors, pcs } = await import(ROOTURL + "tools/content.mjs"), { pictureOf } = await import(ROOTURL + "tools/icon-art.mjs");
const all = [...docs, ...[...actors, ...pcs].flatMap(a => a.items ?? [])].filter(d => ["action", "feature", "talent", "effect", "weapon", "armor", "class", "folk"].includes(d.type));
const there = i => /^systems\/twod12\/icons\//.test(i ?? "") && fs.existsSync(ROOT + i.slice("systems/twod12/".length));
console.log("Fireblood's effect:", docs.find(d => d.type === "effect" && d.name === "Fireblood")?.img, "| a part of a card:", pictureOf("Quick Study (Lowest Defense)"), "| another name:", pictureOf("Feinted (Critical)"));
console.log("not painted:", JSON.stringify([...new Set(all.filter(d => !there(d.img)).map(d => `${d.type} ${d.name}`))]));
const basic = Object.values(Object.values(await import(ROOTURL + "module/basic-data.mjs")).find(v => v?.advance) ?? {});
console.log("the Basic Actions the code makes:", basic.length > 0 && basic.every(b => there(b.img)), "| Fists:", there(src("module/fists.mjs").match(/name: "Fists"[^}]*?img: "([^"]+)"/)?.[1]));
