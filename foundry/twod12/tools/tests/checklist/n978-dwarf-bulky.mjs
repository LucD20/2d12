// foundry/tested-by-code.md, n978-dwarf-bulky (v0.0.978): Bulky doesn't apply to a Dwarf (Lucas, 2026-12-24: "Only Bulky"). Every Heavy armor: t656.
import { mapKit, check, done } from "./_a-map.mjs";
const K = await mapKit();
const SM = await K.mod("speedmods"), P = await K.mod("passives");
const speed = a => SM.applySpeedMods(a, a.itemTypes.folk[0].system.speed);
for (const name of ["Durnik Hearthguard (level 1)", "Thaugrim (level 1)"]) {
  const a = K.actor(name), heavy = a.itemTypes.armor.find(i => i.system.worn)?.system.category;
  check(`${name}: a Dwarf in Heavy armor, Speed 4`, a.itemTypes.folk[0].name === "Dwarf" && heavy === "heavy" && speed(a) === 4, [heavy, speed(a)]);
  check(`${name}: its sheet's Speed is 4 too`, a.system.speed === undefined || Number(a.system.speed?.value ?? a.system.speed) === 4, a.system.speed);
  check(`${name}: the armor still gives its four drawbacks as sources`, P.categorySources(a).filter(e => e.drawback).length === 4);
}
const ave = K.actor("Aveline (level 1)");
check("Aveline, a Human in Heavy armor: 1 less", speed(ave) === ave.itemTypes.folk[0].system.speed - 1, speed(ave));
done();
