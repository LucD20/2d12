// foundry/to-test.md, w949-gm-looks (v0.0.949): "What code can't see: Hide, Goblin Shriek and the log's JSON".
// Do: When a Goblin Sneak Hides, or its ally goes Down.
// Expect: The Hidden marks are on the right creatures, and Goblin Shriek is offered only with Line of Effect.
// Do: After a fight, press JSON in the Encounter Log.
// Expect: It copies, with the map in it and no console error.
import { npcKit, recorder, check, stale, pause, until, done } from "./_x-e.mjs";
const K = await npcKit();
const EL = await K.mod("enclog"), HM = await K.mod("hidemark");
EL.registerEncounterLog(); HM.registerHideMarks();
const errors = []; console.error = (...a) => errors.push(a.map(String).join(" "));
Object.assign(canvas.dimensions, { sceneX: 0, sceneY: 0, sceneWidth: 1200, sceneHeight: 1000 });
// ---- a wall of the scene (squares): a sight line or a movement that crosses it is stopped, as Foundry's own test does
const WALL = [5, 0, 5, 4], side = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)), c0 = { x: 500, y: 0 }, c1 = { x: 500, y: 400 };
CONFIG.Canvas.polygonBackends = Object.fromEntries(["sight", "move"].map(k => [k, { testCollision: (a, b) => side(a, b, c0) * side(a, b, c1) < 0 && side(c0, c1, a) * side(c0, c1, b) < 0 }]));
Object.defineProperty(canvas.walls, "placeables", { configurable: true, value: [{ document: { c: WALL.map(v => v * 100), move: 20, sight: 20, door: 0 } }] });
const film = { t: 0, sprites: [], texts: [] }, { Thing, Sprite, Text, Graphics } = recorder(film);
globalThis.PIXI = { Sprite, Graphics, Container: Thing, Text }; foundry.canvas = { containers: { PreciseText: Text } }; canvas.interface = new Thing();

const gob = K.actor("Goblin Sneak"), pal = K.actor("Goblin Sneak"), far = K.actor("Goblin Sneak"), ave = K.actor("Aveline (level 1)"), dur = K.actor("Durgan (level 1)"), tob = K.actor("Tobin (level 1)");
await K.start([gob, 6, 1], [ave, 3, 1], [dur, 6, 6], [pal, 3, 2], [far, 3, 6], [tob, 2, 7]);
gob.token.name = "Goblin Sneak 1"; pal.token.name = "Goblin Sneak 2"; far.token.name = "Goblin Sneak 3";

// ---- 1: Hide, with nobody targeted: the system finds from whom it can (the wall is between it and Aveline and goblin 2: Unsensed; it hides three of the
// goblin's four corners from Tobin, who still sees it: High Cover, so Hidden)
await K.act(gob, "Hide", [], 2);
const map = gob.getFlag("twod12", "hide") ?? {}, from = Object.keys(map).map(id => canvas.tokens.get(id)?.document.actor).sort((a, b) => a.token.x - b.token.x || a.token.y - b.token.y);
const state = a => map[a.token.id] ?? "";
check("the goblin is Unsensed to the two the wall blocks (Aveline and goblin 2) and Hidden to Tobin (High Cover), and nothing to Durgan and goblin 3, who see it", from.length === 3 && state(ave) === "unsensed" && state(pal) === "unsensed" && state(tob) === "hidden", { map, card: K.text(K.lastCard()) });
/** The words drawn on the map when this token is selected, each with the creature it stands under. */
const marks = a => {
  film.texts.length = 0; Hooks.callAll("controlToken", a.token.object, true);
  return film.texts.map(t => { let o = t, x = t.width / 2, y = 0; while (o) { x += o.position.x; y += o.position.y; o = o.parent; } const who = [gob, ave, dur, pal, far, tob].find(z => Math.abs(z.token.x + 50 - x) < 50 && y >= z.token.y + 90 && y < z.token.y + 150); return `${t.text} under ${who?.token.name ?? `${x},${y}`}`; }).sort();
};
const drawn = marks(gob);
check("selected, its marks are drawn under those three, each with its word, and under nobody else", drawn.join() === "Hidden under Tobin (level 1),Unsensed under Aveline (level 1),Unsensed under Goblin Sneak 2", drawn);
check("another goblin selected draws no mark", !marks(far).length);

// ---- Goblin Shriek: goblin 1 (behind the wall from Aveline) and goblin 3 (in the open) as she takes goblin 2 Down
await pal.update({ "system.damage.bodyLethal": pal.system.ticksMax - 1 }); K.ash.turnOf(ave); await K.fresh(ave, gob, far);
const [cut] = await K.act(ave, "Basic Attack", [pal], 3), dmg = await K.rollDamage(cut); K.applyAll(dmg);
const st = await until(() => K.live().find(s => s.rows.some(r => r.itemName === "Goblin Shriek")), 2000), said = K.ash.rxLines.findLast(l => /Goblin Shriek/.test(l)) ?? "";
check("their ally goes Down: Goblin Shriek is offered to the goblin with Line of Effect to Aveline", !!st && st.rows.filter(r => r.itemName === "Goblin Shriek").map(r => r.actorUuid).join() === far.uuid && st.rows[0].targetActorUuid === ave.uuid, { rows: st?.rows.map(r => [r.itemName, r.name]), said });
check("and not to the one behind the wall: no Line of Effect", /blocked: Goblin Shriek \(Goblin Sneak: [^)]*Line of Effect/.test(said), said);
await K.passAll();

// ---- 2: the fight over, its log's window
const text0 = []; game.clipboard.copyPlainText = async t => { text0.push(t); };
const combat = game.combat; await EL.archiveCombat(combat); K.endCombat();
const win = new EL.EncounterLog(); let html = "";
const btns = () => [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)].map(m => { const d = Object.fromEntries([...m[1].matchAll(/data-([\w-]+)="([^"]*)"/g)].map(x => [x[1].replace(/-(\w)/g, (y, c) => c.toUpperCase()), x[2]])); return { dataset: d, words: K.text(m[2]).trim(), on: {}, addEventListener(n, f) { this.on[n] = f; }, closest: () => null }; });
let list = [];
win.render = async function () { globalThis.document = { createElement: () => ({ set innerHTML(v) { html = v; }, get innerHTML() { return html; } }) }; try { await this._renderHTML(); } finally { globalThis.document = undefined; } list = btns(); this.element = { querySelectorAll: q => list.filter(b => (/^\[data-([\w-]+)\]$/.exec(q)?.[1] ?? "?").replace(/-(\w)/g, (y, c) => c.toUpperCase()) in b.dataset), querySelector: () => null }; this._onRender(); return this; };
const press = async w => { const b = list.find(x => x.words === w); b?.on.click?.({ preventDefault() {} }); await pause(120); return !!b; };
await win.render();
const tabs = list.filter(b => "tab" in b.dataset).map(b => b.words), opened = await press(tabs.find(t => /Export/i.test(t)) ?? "Export"), json = await press("JSON"), copied = await press("Copy");
let out = null; try { out = JSON.parse(text0.at(-1) ?? ""); } catch (e) { out = null; }
check("after the fight, the log's window has JSON and its Copy button", opened && json && copied, tabs);
check("it copies one text, a whole JSON of the fight", text0.length === 1 && out?.log?.length > 0 && JSON.stringify(out.creatures).includes("Goblin Sneak") && K.notes.some(n => n.text === "Encounter JSON copied."), { copies: text0.length, keys: Object.keys(out ?? {}), notes: K.notes.slice(-2) });
check("with the fight's map in it: 12 by 10 squares and the wall", out?.map?.cols === 12 && out.map.rows === 10 && out.map.grid.length === 12 && out.map.grid.every(r => r.length === 14) && out.map.walls.length === 1, out?.map && { cols: out.map.cols, rows: out.map.rows, walls: out.map.walls });
check("and no error or warning on the console", !errors.length && !K.ash.warns.length, { errors, warns: K.ash.warns.map(w => w.slice(0, 200)) });
stale("wrong from the start: JSON only shows the text; the Copy button beside it copies (enclog.mjs, since v0.0.488)");
done();
