// Run with: node tools/tests/run.mjs t766 (build the packs first)
// v0.1.21 (the rulebook audit, F1-011, F1-012): three texts say what the book and the card say.
import { readFileSync } from "node:fs";
import { lab } from "./fxlab.mjs";
const { K, say, done } = await lab(), book = readFileSync(new URL("../../../../book/rules-src/08-conditions.md", import.meta.url), "utf8");
const TABLES = /your rolls on the ([\w ]+?Tables?)\b/;
for (const n of ["Riled", "Winded"]) {
  const said = TABLES.exec(book.split(`\n### ${n}\n`)[1].split("\n### ")[0])[1];
  say(`${n}: the Table of Chapter 8`, TABLES.exec(K.text(K.item(n, "conditions").system.description))?.[1], said);
}
const gear = JSON.parse(readFileSync(new URL("../../../../book/cards/stage0/gear.json", import.meta.url), "utf8")), find = o => (Array.isArray(o) ? o : Object.values(o ?? {})).flatMap(x => (x?.name === "Boss Punch" && x.body ? [x] : x && typeof x === "object" ? find(x) : []));
const boons = find(gear)[0].body.filter(b => /^Tier/.test(b.label)).map(b => Number(/gains (\d) Boon/.exec(b.text)[1]));
say("Boss Punch's card: Boons by Tier", boons, [1, 2, 2]);
say("and its buttons", ["x1", "x2", "x3"].map(k => Number(/@Boon\[(\d)\|traits:strike\|vs:target\]/.exec(K.item("Boss Punch", "actions").system.versions[0][k])?.[1])), boons);
say("Ranged's help", Object.values(K.TWOD12).map(v => v?.ranged).find(v => typeof v === "string" && v.length > 30), "A [Ranged, Weapon] Action needs a Ranged weapon, or a Thrown weapon used thrown. The weapon defines the Distance.");
done();
