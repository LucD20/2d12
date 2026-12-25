// foundry/tested-by-code.md, n994-hidden-names (v0.0.994): a hidden name stays hidden in the turn order (sitnames.mjs orderName).
import { check, done, src } from "./_kit.mjs";
import { table } from "./_b-table.mjs";
const K = await table(), C = await K.mod("carousel"), V = await K.mod("hudview");
const du = K.actor("Durgan (level 1)"), orc = K.actor("Orc Warrior"), ogre = K.actor("Ogre Chieftain");
K.place(du, 0, 0); K.place(orc, 1, 0); K.place(ogre, 4, 0); K.combat(du, orc, ogre);
const doc = a => a.token.document ?? a.token, set = (a, mode, owner) => { Object.defineProperty(doc(a), "displayName", { value: mode, configurable: true }); Object.defineProperty(doc(a), "isOwner", { value: owner, configurable: true }); };
set(du, 0, true); set(orc, 0, false); set(ogre, 30, false);
const names = o => o.rows.map(r => r.name).join(", ");
game.user.isGM = true; const gm = C.orderModel();
check("the GM reads every name", [orc, ogre].every(a => names(gm).includes(a.name)) && !names(gm).includes("Creature"), names(gm));
game.user.isGM = false; set(du, 50, true); const pl = C.orderModel(), every = C.orderModel({ every: true });
check("a player: the orc whose token hides its name is Creature, the others keep theirs", pl.rows.map(r => r.name === "Creature").join() === "false,true,false", names(pl));
check("the Combat tab's rows too", names(every) === names(pl), names(every));
const tab = V.orderPaneHtml(pl), gl = V.glanceHtml(pl, { self: du.uuid });
check("neither the Order tab nor the glance writes it, not even for a screen reader", gl.length > 0 && ![tab, gl].some(h => h.includes(orc.name)) && gl.includes("Creature,"), [tab, gl]);
check("the strip reads the same name", (src("module/carousel.mjs").match(/esc\(orderName\(c\)\)/g) ?? []).length === 2 && !/esc\(c\.name\)/.test(src("module/carousel.mjs")));
done();
