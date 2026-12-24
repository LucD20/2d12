// foundry/tested-by-code.md, n972-log-facts (v0.0.972): the Encounter Log keeps the fight's map, and how each creature stood when an Action was used.
// Setup: Sylwen (level 1) and an Orc Warrior 5 squares away behind a low wall, the combat not linked to a scene.
import { mapKit, aim, use, check, done } from "./_a-map.mjs";
import { fight, table, until } from "./_b-table.mjs";
const K = await mapKit(); await table();
const EL = await K.mod("enclog"), LF = await K.mod("logfacts"), X = await K.mod("mapexport"), I = await K.mod("inline");
EL.registerEncLogHooks();
const syl = K.actor("Sylwen (level 1)"), orc = K.actor("Orc Warrior"), gob = K.actor("Goblin Sneak");
K.place(syl, 3, 5); K.place(orc, 8, 5); K.place(gob, 4, 8);
K.wall(7.5, 5.7, 7.5, 5.95);
const c = await fight(K, [syl, orc, gob]);
const lines = k => EL.logOf(c).filter(e => e.k === k);
await orc.toggleStatusEffect("prone", { active: true });
await until(() => lines("cond").length);
aim(syl, orc);
const shot = syl.itemTypes.action.find(i => /recurve|basic attack|weapon attack|shot/i.test(i.name)) ?? syl.itemTypes.action[0];
await use(K, syl, shot, { tier: 2 });
await until(() => lines("act").length);
const act = lines("act")[0]?.d ?? {}, t = act.tg?.[0] ?? {}, cover = (await K.mod("cover")).coverBetween(syl.token.object, orc.token.object);
check("the user's square", act.at === "D6", act);
check("the target's square and distance", t.at === "I6" && t.dist === 5, t);
check("its Cover, as the roll counts it", cover.level > 0 && t.cover === cover.level, [t.cover, cover.level]);
check("the conditions on it: Prone", t.cond?.some(n => /^Prone/.test(n)), t);
check("what gave each Boon and Bane, by name; they add up to the roll's", act.roll?.src?.length > 0 && act.roll.src.every(s => s.by) && act.roll.src.filter(s => s.n < 0).reduce((a, s) => a - s.n, 0) >= act.roll.banes, act.roll);
await orc.toggleStatusEffect("prone", { active: false });
await until(() => lines("cond").some(e => e.d.end));
const end = lines("cond").find(e => e.d.end);
check("a line when a condition ends", /^Prone/.test(end?.d.name ?? "") && EL.lineText(end) === "Orc Warrior: Prone ends", end);
// two targets: each has its own DC and sources
check("each of several targets keeps its own roll", JSON.stringify(EL.tgEntry({ uuid: "Token.x", name: "Orc", tier: 2, roll: LF.rowRoll({ total: 14, dc: 13, bo: 0, ba: 1, state: "", sources: [{ name: "Low cover", boons: 0, banes: 1, bb: "field" }] }) }).roll) === '{"total":14,"dc":13,"boons":0,"banes":1,"state":"","src":[{"by":"Low cover","n":-1,"bb":"field"}]}');
check("Favored and Doomed by name", JSON.stringify(LF.sourcesOf({ sources: [{ name: "Hidden", fav: true }, { name: "High cover", doom: true }] })) === '[{"by":"Hidden","state":"favored"},{"by":"High cover","state":"doomed"}]');
// the map
const s1 = { id: "s1" }, s2 = { id: "s2" }, tok = p => ({ token: { parent: p } });
check("a combat with no scene of its own: the scene most of its tokens are on", EL.fightScene({ scene: null, combatants: [tok(s2), tok(s1), tok(s1)] }) === s1 && EL.fightScene({ scene: s2, combatants: [tok(s1)] }) === s2 && EL.fightScene({ combatants: [] }) === null);
check("a token that is gone: its Combatant's scene", EL.fightScene({ combatants: [{ token: null, sceneId: "s2" }] }, new Map([["s2", s2]])) === s2);
const m = X.mapText({ cols: 3, rows: 2, walls: [[0.5, 0, 0.5, 1, "s"], [1.5, 0, 1.5, 1, "ms"], [2.5, 0, 2.5, 1]] });
check("each wall says what it stops; one that only blocks sight fills no square", m.grid[1] === "#.###" && m.walls.map(w => w[4] ?? "").join() === "s,ms,", m);
check("a closed door blocks sight, an open one doesn't, a wall set to none doesn't", X.sightWall({ sight: 20, door: 1, ds: 0 }) && !X.sightWall({ sight: 20, door: 1, ds: 1 }) && !X.sightWall({ sight: 0 }));
// the start's map: kept on the combat, and the GM is told when it can't be read
const grid = { cols: 1, rows: 1, grid: ["###", "#.#", "###"], walls: [] }, scene = syl.token.parent ?? canvas.scene, said = () => K.notes.filter(n => /couldn't save this fight's map/.test(JSON.stringify(n))).length;
for (const t of [syl, orc, gob]) t.token.parent ??= scene;
const dims = canvas.dimensions, seen = canvas.scene;
canvas.scene = { id: "elsewhere" };
await EL.keepStartMap(c);
check("the GM looks at another scene: told so, once, and nothing kept", said() === 1 && !c.getFlag("twod12", "encMap"), [said(), c.getFlag("twod12", "encMap")]);
canvas.scene = seen; canvas.dimensions = { ...dims, size: 100, sceneX: 0, sceneY: 0, sceneWidth: 1200, sceneHeight: 1000 };
await EL.keepStartMap(c);
const kept = c.getFlag("twod12", "encMap");
check("on the fight's scene: its map is kept, with the wall and what it stops", kept?.cols === 12 && kept?.rows === 10 && kept.walls.length === 1 && kept.walls[0].join() === "7.5,5.7,7.5,5.95,ms" && said() === 1, kept);
K.wall(2, 2, 2, 4);   // a wall raised in the fight
await new Promise(r => setTimeout(r, 2100));   // mapexport.mjs keeps a map for 2 seconds
const arch = await EL.archiveCombat(c);
check("the archive: the map at the end, the one at the start, the version", arch?.map?.walls.length === 2 && arch?.mapStart?.walls.length === 1 && arch.version === game.system.version, arch && { map: arch.map?.walls, start: arch.mapStart?.walls, version: arch.version });
canvas.dimensions = dims;
const js = JSON.parse(EL.exportJson([], [], { map: grid, mapStart: { ...grid, cols: 2 }, version: "0.0.900" }));
check("the JSON has both maps and the version the fight was played on", js.map.cols === 1 && js.mapStart.cols === 2 && js.version === "0.0.900", js);
done();
