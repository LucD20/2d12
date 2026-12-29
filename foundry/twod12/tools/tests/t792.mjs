// Run with: node tools/tests/run.mjs t792
// v0.1.26, Lucas's second run in Foundry: the words over the tokens keep their places whichever overlay is redrawn last, near their own token; a condition's
// disc gets its picture again once Foundry has unloaded it; the popped-out Combat window has a corner to drag; a card that couldn't be changed says why.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOTURL = new URL("../../", import.meta.url).href, ROOT = fileURLToPath(ROOTURL);
let bad = 0; const say = (label, ok, got) => { if (!ok) bad++; console.log(`${ok ? "ok  " : "BAD "} ${label}${ok ? "" : `: ${JSON.stringify(got)}`}`); };
globalThis.Hooks = { on() {}, once() {}, callAll() {} };

console.log("--- the words over the tokens (Aveline at 400, Durgan at 300, one square each)");
const M = await import(ROOTURL + "module/mapmark.mjs");
const label = () => ({ destroyed: false, position: { x: 0, y: 0, set(x, y) { this.x = x; this.y = y; } } });
const scene = k => {   // k: how large the words are on the map at this step of the zoom
  const w = { judge: 107 * k, faith: 140 * k, held: 60 * k }, h = 48 * k, small = 28 * k, L = { judge: label(), a: label(), b: label(), h1: label(), h2: label() };
  const marks = () => { M.clearPlateSpots("marknudge"); M.claimPlateSpot("marknudge", 300, 400 - h / 2, w.judge, h, { label: L.judge, drop: h / 2 }); };
  const rx = () => { M.clearPlateSpots("rx"); for (const [f, d] of [["a", "h1"], ["b", "h2"]]) { M.claimPlateSpot("rx", 300, 510 + small / 2, w.held, small, { prefer: "down", label: L[d], drop: small / 2 }); M.claimPlateSpot("rx", 400, 400 - h / 2, w.faith, h, { label: L[f], drop: h / 2 }); } };
  return { marks, rx, L, h, w, places: () => Object.entries(L).map(([n, l]) => `${n} ${Math.round(l.position.x)},${Math.round(l.position.y)}`).join(" ") };
};
for (const k of [1, 1.25, 1.5625]) {
  const s = scene(k); s.marks(); s.rx(); const first = s.places(); s.marks(); const second = s.places(); s.rx(); const third = s.places();
  console.log(`size ${k}: ${first}`);
  say(`size ${k}: the same places whichever is redrawn last`, first === second && second === third, [first, second, third]);
  const box = (n, w, h) => ({ x: s.L[n].position.x, y: s.L[n].position.y - h / 2, w, h }), all = [box("judge", s.w.judge, s.h), box("a", s.w.faith, s.h), box("b", s.w.faith, s.h), box("h1", s.w.held, 28 * k), box("h2", s.w.held, 28 * k)];
  say(`size ${k}: no words over other words`, all.every((p, i) => all.slice(i + 1).every(q => Math.abs(p.x - q.x) >= (p.w + q.w) / 2 - 0.1 || Math.abs(p.y - q.y) >= (p.h + q.h) / 2 - 0.1)), all);
  say(`size ${k}: Judge right over Durgan; each Shield of Faith within half a square of Aveline's middle, two lines up at most`, s.L.judge.position.x === 300 && s.L.judge.position.y === 400 && ["a", "b"].every(n => Math.abs(s.L[n].position.x - 400) <= 50 && s.L[n].position.y >= 400 - 2 * (s.h + 4) - 0.1), s.places());
  { const was = s.places(), f = label(); M.claimPlateSpot("flank", 300, 400 - s.h / 2, 60, 20, { label: f }); say(`size ${k}: a flanking line that comes moves none of them`, s.places() === was, [was, s.places()]); M.clearPlateSpots("flank"); }
  M.clearPlateSpots("rx"); s.rx(); M.clearPlateSpots("marknudge"); say(`size ${k}: the other sign gone, it goes back over its token`, s.L.a.position.x === 400, s.places());
  for (const l of Object.values(s.L)) l.destroyed = true;
}
{ const a = label(), b = label(); M.claimPlateSpot("loe", 0, 0, 100, 20, { label: a }); M.claimPlateSpot("range", 0, 0, 100, 20, { label: b }); const beside = b.position.y; a.destroyed = true; M.claimPlateSpot("fear", 500, 500, 10, 10); say("words taken off the map give their place up", beside !== 0 && b.position.x === 0 && b.position.y === 0, [beside, b.position]); }
{ const n = label(), m = label(); M.clearPlateSpots("range"); M.claimPlateSpot("flank", 0, 0, 40, 14, { fixed: true, label: n }); const at = M.claimPlateSpot("flank", 0, 0, 40, 14, { label: m }); say("a name that stays where it is: the others go round it", n.position.x === 0 && n.position.y === 0 && at.y !== 0, [n.position, at]); }

console.log("--- a disc's picture that Foundry unloaded");
{
  const asked = [], pinned = [], tex = () => ({ destroyed: false, baseTexture: { destroyed: false, valid: true } }); let last = null;
  globalThis.foundry = { canvas: { loadTexture: async p => { asked.push(p); return (last = tex()); }, TextureLoader: { pinSource: p => pinned.push(p) } } };
  const H = await import(ROOTURL + "module/tokenhalo.mjs"), P = "systems/twod12/icons/conditions/painted/deafened.svg", wait = () => new Promise(r => setTimeout(r, 5));
  say("asked for once while it loads", H.loadLine(P) === null && H.loadLine(P) === null && asked.length === 1, asked); await wait(); const one = last; say("then it is there", H.loadLine(P) === one, null);
  say("Foundry is told to keep it", pinned.join() === P, pinned);
  one.baseTexture.destroyed = true; say("unloaded: not drawn, asked for again", H.loadLine(P) === null && asked.length === 2, asked); await wait(); say("and there again", H.loadLine(P) === last && last !== one, null);
  last.baseTexture = null; say("the same for one taken apart whole", H.loadLine(P) === null && asked.length === 3, asked); await wait();
  foundry.canvas.loadTexture = async () => { throw new Error("no file"); }; const Q = P.replace("deafened", "none"); H.loadLine(Q); await wait(); const n0 = asked.length, now = Date.now; foundry.canvas.loadTexture = async p => { asked.push(p); return (last = tex()); }; H.loadLine(Q); H.loadLine(Q); await wait(); say("a load that failed isn't tried at every redraw", asked.length === n0, asked); Date.now = () => now() + 11000; H.loadLine(Q); await wait(); say("but it is 10 seconds later", H.loadLine(Q) === last && asked.length === n0 + 1, asked); Date.now = now;
}

console.log("--- the Combat window's corner");
{
  for (const n of ["Combat", "Combatant", "Item", "Actor", "ChatMessage", "Roll"]) globalThis[n] ??= class {};
  globalThis.CONFIG ??= {}; const A = class {}; foundry.applications = { api: { DialogV2: A, ApplicationV2: A, HandlebarsApplicationMixin: x => x }, sheets: { ActorSheetV2: A, ItemSheetV2: A } }; foundry.utils = { mergeObject: (a, b) => ({ ...a, ...b }), deepClone: o => structuredClone(o) };
  const T = await import(ROOTURL + "module/tracker.mjs");
  class App { constructor(o = {}) { this.options = Object.freeze(this._initializeApplicationOptions(o)); } _initializeApplicationOptions(o) { return { id: o.id ?? "x", window: { frame: false, title: "Combat", ...o.window } }; } }
  class Tracker extends App { static DEFAULT_OPTIONS = { window: { title: "Combat" } }; } class Other extends App {}
  T.growable(Tracker); const pop = new Tracker({ id: "combat-popout", window: { frame: true, resizable: false } });   // what Foundry's pop-out asks for
  say("the window it is built with can grow, and keeps the rest", pop.options.window.resizable === true && pop.options.window.frame === true && pop.options.window.title === "Combat" && pop.options.id === "combat-popout", pop.options);
  say("no other window changes", new Other({ window: { resizable: false } }).options.window.resizable === false, null); T.growable(undefined);
}

console.log("--- a card that couldn't be changed");
{
  const said = [], log = []; globalThis.ui = { notifications: { warn: m => said.push(`warn: ${m}`), error: m => said.push(`error: ${m}`) } }; const real = console.error; console.error = (...a) => log.push(a.at(-1)?.message);
  const { notSaved } = await import(ROOTURL + "module/ccdamage.mjs"), msg = { id: "m1", isAuthor: false }; globalThis.game = { ...(globalThis.game ?? {}), messages: new Map([["m1", msg]]), user: { isGM: true } };
  notSaved(msg, new Error("the real reason")); game.user.isGM = false; notSaved(msg, new Error("refused")); game.messages.delete("m1"); notSaved(msg, new Error("gone")); console.error = real;
  say("the GM reads that it failed, the console has the reason; a player that it isn't theirs; a deleted card says nothing", said.length === 2 && /^error: This card could not be changed/.test(said[0]) && /^warn: Only the author/.test(said[1]) && log.join() === "the real reason", { said, log });
}

console.log("--- Foundry's own pictures the cards ask for");
{
  // not in Foundry 14 (the second live run asked for each one)
  const none = /icons\/svg\/(door-open|fog|hammer|dagger|hand|frost|cloud)\.svg/, files = ["tools/content.mjs", "tools/party1-playtest.mjs", "module/basic-data.mjs", "../../book/cards/bestiary.json", ...fs.readdirSync(`${ROOT}../../book/cards/stage0`).map(f => `../../book/cards/stage0/${f}`)].filter(f => fs.statSync(ROOT + f).isFile());
  const hit = files.filter(f => none.test(fs.readFileSync(ROOT + f, "utf8"))); say("none that isn't there", !hit.length, hit);
}
console.log(bad ? `${bad} BAD` : "all ok");
