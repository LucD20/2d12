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
console.log("a card's icon:", iconOf("Fault Line"), "| not drawn:", JSON.stringify(iconOf("Advance")));
// v0.1.83 (Lucas: "Make the icons for things that don't have yet, like fire blood"): an effect whose card is painted shows that picture, in the packs and on every actor
const { docs, actors, pcs } = await import(ROOTURL + "tools/content.mjs"), { effectIconOf } = await import(ROOTURL + "tools/icon-art.mjs");
const fx = [...docs, ...[...actors, ...pcs].flatMap(a => a.items ?? [])].filter(d => d.type === "effect" && !/\/conditions\//.test(d.img ?? "") && effectIconOf(d.name));
console.log("Fireblood's effect:", docs.find(d => d.type === "effect" && d.name === "Fireblood")?.img, "| a part of a card:", effectIconOf("Quick Study (Lowest Defense)"), "| every effect of a painted card shows it:", fx.length > 0 && fx.every(d => d.img === effectIconOf(d.name)));
