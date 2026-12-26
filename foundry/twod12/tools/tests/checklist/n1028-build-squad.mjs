// foundry/tested-by-code.md, n1028-build-squad (v0.1.12): what a click on the map does in Build Squad.
import { check, done } from "./_kit.mjs";
import { table } from "./_b-table.mjs";
const K = await table(), M = await K.mod("initmodel"), V = await K.mod("initview");
const cr = (id, o = {}) => ({ id, name: id, base: "Goblin", root: "Goblin", num: id.slice(1), actorId: "G", minion: "G|Goblin", role: "minion", disp: -1, npc: true, pc: false, rolled: null, set: { sqId: "solo" }, x: Number(id.slice(1)) || 0, y: 0, size: 1, mods: {}, fx: { boons: 0, banes: 0, favBy: [], doomBy: [], exh: 0, chips: [] }, ...o });
const list = [cr("g1"), cr("g2"), cr("g3"), cr("g4"), cr("orc", { name: "Orc", base: "Orc", root: "Orc", num: "", actorId: "O", minion: "", role: "standard" }), cr("pc", { name: "Aveline", base: "Aveline", root: "Aveline", num: "", minion: "", role: "", disp: 1, pc: true, npc: false }), cr("g9", { rolled: 12 })];
const b = M.startBuild(list), now = () => b.sqs.map(s => s.join("+")).join(" ");
M.clickBuild(b, list, "g1"); check("the first click waits for a partner", now() === "g1" && b.open === 0, b);
M.clickBuild(b, list, "g3"); check("the second makes the squad, the first acts first", now() === "g1+g3" && b.open < 0, b);
M.clickBuild(b, list, "pc"); check("a Hero is refused, with the reason", now() === "g1+g3" && b.bad === "pc" && /Heroes/.test(b.msg), b);
M.clickBuild(b, list, "g9"); check("a creature that rolled is refused", now() === "g1+g3" && b.bad === "g9" && !!b.msg, b);
M.clickBuild(b, list, "g3"); check("a click on a member takes it out; its partner waits", now() === "g1" && b.open === 0, b);
M.clickBuild(b, list, "orc"); check("another kind joins, with a warning in the bar", now() === "g1+orc" && /isn't a Minion/.test(V.barHtml(b, list)), V.barHtml(b, list));
M.undoBuild(b); check("Undo takes the last click back", now() === "g1", b);
M.clickBuild(b, list, "g3"); M.clickBuild(b, list, "g2", true); check("Shift adds a third", now() === "g1+g3+g2", b);
M.clearBuild(b); M.pairRest(b, list); check("Pair the Rest pairs the nearest Minions, never the orc", now() === "g1+g2 g3+g4", now());
M.pruneBuild(b, list.filter(c => c.id !== "g4")); check("a creature that leaves the encounter leaves its squad", now() === "g1+g2", now());
const up = M.squadUpdates(list, b.sqs); check("Done writes the squad and its order", up.g1.sqId === up.g2.sqId && up.g1.sqOrder === 0 && up.g2.sqOrder === 1, up);
done();
