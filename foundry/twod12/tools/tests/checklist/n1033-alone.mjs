// foundry/tested-by-code.md, n1033-alone (v0.1.24): a Last Gasp goes off by itself, with no window and no bar.
// On the whole system started (_x-d.mjs), where the roll window and the area's bar really open: the creature taken Down by a real damage.
import { bench, check, done, F } from "./_x-d.mjs";
const T = await bench(), K = T.K;
for (const [npc, action] of [["Grave Wisp", "Dying Flare"], ["Ash Acolyte", "Kindling"]]) {
  const th = K.actor("Thaugrim (level 1)"), foe = K.actor(npc);
  await T.fight([th, 5, 5], [foe, 6, 5]); T.aim(th, foe);
  const seen = new Set(), n0 = K.messages.length, areas = K.scene.regions.size, look = () => { for (const w of T.windows()) if (w.title.includes(action)) seen.add(w.title); const b = T.bar(); if (b) seen.add(`a bar: ${b.textContent}`); };
  const poll = setInterval(look, 5);
  await foe.update({ "system.damage.bodyLethal": foe.system.pool - 1 });
  const hit = await T.use(th, "Basic Attack", w => T.roll(w, 3)); await T.damage(hit.msgs.find(m => m.getFlag(F, "cc")));
  const card = await T.until(() => K.messages.slice(n0).find(m => m.getFlag(F, "cc")?.name === action), 3000); clearInterval(poll);
  check(`${action}: its card posts by itself as the ${npc} goes Down`, !!card, [...seen]);
  check(`${action}: no window and no bar was opened`, !seen.size, [...seen]);
  if (npc === "Grave Wisp") check("its 1 Emanation asks a Save of Thaugrim, beside it, and not of the wisp", (card?.getFlag(F, "saveCard")?.rows ?? []).map(r => r.name).join() === th.name, card?.getFlag(F, "saveCard")?.rows);
  else check("its square burns", await T.until(() => K.scene.regions.size > areas, 2000), K.scene.regions.size);
}
done(); process.exit();
