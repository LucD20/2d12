// Run with: node tools/tests/run.mjs (or node tools/tests/t219.mjs)
// v0.0.310, rewritten in v0.1.12 (the short list): the Initiative windows. The pure model (initmodel.mjs) and HTML (initview.mjs) with an encounter of
// 9 enemies: the sentence, the numbers, the GM's clicks, the players' window, the roll's pieces, Goes last's order,
// and the wiring (combat.mjs, the socket, the settings, the old window gone).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
const M = await import(ROOTURL + "module/initmodel.mjs"), V = await import(ROOTURL + "module/initview.mjs");
const src = n => fs.readFileSync(ROOT + n, "utf8");
const strip = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const call = { attr: "instinct" };
const fx0 = { boons: 0, banes: 0, fav: false, doom: false, favBy: [], doomBy: [], exh: 0, chips: [] };
const mk = o => ({ img: "", hidden: false, rolled: null, fx: { ...fx0 }, set: {}, pc: false, npc: true, disp: -1, ...o });
const gob = { body: 1, mind: 0, appeal: 0, instinct: 2 }, thug = { body: 2, mind: 0, appeal: 0, instinct: 1 };
const heroes = () => [
  mk({ id: "pal", name: "Paladin", pc: true, npc: false, owner: "Krysta", disp: 1, mods: { body: 1, mind: 2, appeal: 3, instinct: 0 }, set: { boons: 1 } }),
  mk({ id: "arc", name: "Archer", pc: true, npc: false, owner: "Dave", disp: 1, mods: { body: 0, mind: 1, appeal: 0, instinct: 3 }, set: { fav: true, who: "gm" } }),
  mk({ id: "grd", name: "Town Guard", ally: true, disp: 1, actorId: "G", mods: { body: 2, mind: 0, appeal: 1, instinct: 1 }, dying: "Dying", set: { last: true } })
];
const big = () => [...heroes(),
  mk({ id: "thg", name: "Bandit Thug", actorId: "T", mods: thug, fx: { ...fx0, exh: 1, chips: ["Exhausted 1: −1"] } }),
  ...[1, 2, 3, 4, 5, 6].map(i => mk({ id: `gob${i}`, name: `Goblin Minion ${i}`, base: "Goblin Minion", actorId: "GOB", mods: gob, fx: i === 4 ? { ...fx0, exh: 1, chips: ["Exhausted 1: −1"] } : { ...fx0 } })),
  mk({ id: "wsp", name: "Grave Wisp", actorId: "W", mods: { body: 0, mind: 3, appeal: 0, instinct: 2 }, set: { attr: "mind" } }),
  mk({ id: "ogr", name: "Ogre Chieftain", actorId: "O", mods: { body: 4, mind: 0, appeal: 1, instinct: 1 }, rolled: 15, rolledAttr: "instinct", rolledBy: "GM" }),
  mk({ id: "hid", name: "Lurking Shade", actorId: "H", disp: -2, hidden: true, mods: gob })
];

const sq = (c, id, o) => ({ ...c, set: { ...c.set, sqId: id, sqOrder: o } });
const named = xs => { const n = M.numbersOf(xs.map(c => ({ id: c.id, root: c.base ?? c.name, own: "" }))); return xs.map((c, i) => ({ ...c, base: c.base ?? c.name, root: c.base ?? c.name, num: n[c.id] ?? "", x: i, y: 0, size: 1 })); };
const minions = xs => xs.map(c => (c.actorId === "GOB" ? { ...c, minion: "GOB|Goblin Minion", role: "minion" } : c));

console.log("--- the GM's window: the sentence, the rows");
let list = named(minions(big()));
console.log(M.sayOf(list, call));
for (const u of M.unitsOf(list)) console.log(`  ${M.sideOf(u[0])}: ${M.nameText(u)} | ${M.marksOf(u, call).map(x => (typeof x === "string" ? x : x.t ?? x.text ?? JSON.stringify(x))).join(", ")}`);
console.log("once everyone has rolled:", M.sayOf(list.map(c => ({ ...c, rolled: 9, set: {} })), call), "| an empty encounter:", M.sayOf([], call));
console.log("a side: Secret is Hostile:", M.sideOf({ disp: -2 }), "| Neutral:", M.sideOf({ disp: 0 }), "| the Fourth side by the flag:", M.sideOf({ disp: -1, set: { side: "fourth" } }));

console.log("--- the numbers of creatures that share a name");
console.log(JSON.stringify(M.numbersOf([{ id: "a", root: "Goblin", own: "" }, { id: "b", root: "Goblin", own: "3" }, { id: "c", root: "Goblin", own: "3" }, { id: "d", root: "Ogre", own: "" }, { id: "e", root: "Goblin", own: "1" }])));

console.log("--- the GM's clicks (the combatant flags they write)");
const goblins = list.filter(c => c.actorId === "GOB");
console.log("Boons + on all six:", JSON.stringify(M.applyClick(goblins, call, "boons+")));
console.log("the Check back to the called one clears it:", JSON.stringify(M.applyClick([list[0]], call, "attr", "instinct")), "| another one is kept:", JSON.stringify(M.applyClick([list[0]], call, "attr", "body")));
console.log("Favored and Doomed toggle:", JSON.stringify(M.applyClick([list[0]], call, "fav")), JSON.stringify(M.applyClick([{ ...list[0], set: { fav: true } }], call, "fav")));
console.log("to a Fourth side:", JSON.stringify(M.applyClick([list[3]], call, "side", "fourth")), "| Goes last:", JSON.stringify(M.applyClick([list[3]], call, "last")));
console.log("Boons can't go under the GM's own (an effect's stay):", JSON.stringify(M.applyClick([{ ...list[0], set: {} }], call, "boons-")));

console.log("--- the roll's pieces (performCheck)");
console.log("Favored and Doomed:", JSON.stringify(M.rollOf({ ...list[0], set: { fav: true, doom: true } }, call)));
console.log("Exhausted 1 and an effect's Boon with the GM's:", JSON.stringify(M.rollOf({ ...list[3], fx: { ...fx0, exh: 1, boons: 1 }, set: { boons: 1 } }, call)));
console.log("the Wisp rolls Mind:", JSON.stringify(M.rollOf(list.find(c => c.id === "wsp"), call)));
console.log("the Check for everyone changes: a creature without its own follows it:", M.attrOf(list[0], { attr: "body" }), "| the Wisp keeps Mind:", M.attrOf(list.find(c => c.id === "wsp"), { attr: "body" }));

console.log("--- Goes last: no roll, after everyone, by the tie rule");
const lasts = [mk({ id: "a", mods: { instinct: 1 }, disp: -1 }), mk({ id: "b", mods: { instinct: 3 }, disp: -1 }), mk({ id: "c", mods: { instinct: 1 }, disp: 1 })];
console.log(M.lastOrder(lasts, call).map(x => x.id).join(" > "), "| not in the GM's roll:", !M.planOf(list, call).ids.includes("grd"));

console.log("--- the HTML (pure)");
const gh = V.gmHtml(list, call, {});
const acts = h => { const out = {}; for (const [, a] of h.matchAll(/data-act="([^"]+)"/g)) out[a] = (out[a] ?? 0) + 1; return JSON.stringify(out); };
console.log("closed:", acts(gh));
console.log("a creature open:", acts(V.gmHtml(list, call, { sel: "thg", scope: "one" })));
console.log("Instinct pressed:", /data-act="call"[^>]*data-v="instinct"[^>]*aria-pressed="true"|data-v="instinct" aria-pressed="true"/.test(gh), "| Roll is the only iw-go:", (gh.match(/iw-go/g) ?? []).length, "| no settings until a row is open:", !gh.includes("ix-set"));
const mine = named(minions(big())).map(c => ({ ...c, mine: c.id === "pal" }));
const ph = V.playerHtml(mine, call, {}, {}), open = V.playerHtml(mine, call, {}, { foes: true });
console.log("player:", strip(ph)); console.log("player, who is in sight:", strip(open).slice(strip(ph).length - 60));
console.log("the player's buttons:", acts(ph), "| never an enemy's number, that it rolled, or the hidden Shade:", !/\b15\b|Lurking/.test(open), !/Ogre Chieftain rolled/i.test(strip(open)));
console.log("NPCs hidden until combat starts:", strip(V.playerHtml(mine, call, { npcMode: "afterStart", started: false }, { foes: true })).includes("Ogre"), "| after:", strip(V.playerHtml(mine, call, { npcMode: "afterStart", started: true }, { foes: true })).includes("Ogre"));
console.log("the GM rolls this one:", !V.playerHtml(mine.map(c => (c.id === "pal" ? { ...c, set: { who: "gm" } } : c)), call, {}, {}).includes('data-act="proll"'));

console.log("--- on the map: the free area, the arrow's place");
globalThis.Hooks ??= { on() {}, once() {}, off() {} };
const IMAP = await import(ROOTURL + "module/initmap.mjs");
const win = { l: 120, t: 70, r: 520, b: 600 }, side = { l: 1200, t: 0, r: 1500, b: 900 }, f = IMAP.freeArea(1500, 900, [win, side]), rnd = o => JSON.stringify(o, (k, v) => (typeof v === "number" ? Math.round(v) : v));
console.log("beside the window and the sidebar:", rnd(f), "| off the screen, under the window, seen:", ["-5,40", "300,300", "800,400"].map(p => { const [x, y] = p.split(",").map(Number); return IMAP.hiddenAt({ x, y }, 1500, 900, [win, side]) || "seen"; }).join(", "));
console.log("the arrow stays inside the free area:", rnd(IMAP.edgeSpot({ x: 2400, y: 1500 }, f)), rnd(IMAP.edgeSpot({ x: 860, y: -300 }, f)), "| touching tokens have no line:", IMAP.between({ x: 0, y: 0, r: 35 }, { x: 70, y: 0, r: 35 }), "| the line:", rnd(IMAP.between({ x: 0, y: 0, r: 35 }, { x: 200, y: 0, r: 35 })));

console.log("--- wiring");
const cb = src("module/combat.mjs"), iw = src("module/initwindow.mjs"), sj = JSON.parse(src("system.json"));
console.log("the GM's roll opens the window, a player's rolls at once:", cb.includes("if (game.user.isGM && !options.direct) { await W.openInitiative(this); return this; }") && cb.includes("else await W.playerRoll(this, ids);"));
console.log("Goes last after the zipper, by the tie rule:", cb.includes("const ordered = [...zipper([...base]), ...lastIds.map(id => lastC.find(c => c.id === id))];"), "| the side flag and Secret as Hostile in the order:", cb.includes("if (own) return sideDisp(own);") && cb.includes("return d < -1 ? -1 : d;"));
console.log("the roll: performCheck with the effects and Exhausted:", iw.includes("adj: ro.adj, adjLabel: ro.adjLabel, sources: cr.fx.sources, noDoubles: true") && iw.includes("out.exh = Math.max(0, Number(actor.system?.exhausted) || 0);") && iw.includes('modifierList(actor, new Set([attr, "__check"]))'));
console.log("the socket and the settings:", sj.socket === true && iw.includes('type: "initOpen"') && iw.includes('"initPlayersOpen"') && iw.includes('"initNpcsForPlayers"') && src("module/twod12.mjs").includes("registerInitiativeSettings();") && src("module/twod12.mjs").includes("registerInitiativeSocket();"));
console.log("Dying or Shattered: Goes last on when the window opens (once):", iw.includes('(st("dying") || st("shattered")) && set.last === undefined'), "| live updates:", iw.includes('"updateCombatant", "createCombatant"'), "| Enter and Esc:", iw.includes('ev.key === "Enter"') && iw.includes('ev.key === "Escape"'));
console.log("no DialogV2 in the Initiative windows:", !/DialogV2/.test(iw) && !/DialogV2/.test(src("module/initview.mjs")), "| the old window's model gone:", !iw.includes("initiativeModel") && !cb.includes("askInitiative") && !cb.includes("initSkipped"));
console.log("Known limits: initiative no longer skips Exhausted:", !/initiative and other rolls that don't open the roll dialog skip the Exhausted penalty/.test(src("../foundry-backlog.md")));
