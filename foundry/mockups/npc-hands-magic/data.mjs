// The mockup's creatures: the Orc Warrior and the Ash Priest as the compendium has them today (foundry/twod12/packs/_source: build the packs
// first, node twod12/tools/build-packs.mjs), written to actors.json.   node foundry/mockups/npc-hands-magic/data.mjs
import fs from "node:fs";
const src = f => JSON.parse(fs.readFileSync(new URL(`../../twod12/packs/_source/npcs/${f}.npc.json`, import.meta.url), "utf8"));
const pick = d => ({ name: d.name, type: d.type, img: d.img, system: d.system, flags: d.flags ?? {},
  items: d.items.map(i => ({ id: i._id, name: i.name, type: i.type, img: i.img, system: i.system, flags: i.flags ?? {} })) });
const out = { orc: pick(src("orc-warrior")), priest: pick(src("ash-priest")) };
fs.writeFileSync(new URL("./actors.json", import.meta.url), JSON.stringify(out));
console.log("actors.json:", Object.values(out).map(a => `${a.name} (${a.items.length} items)`).join(", "));
