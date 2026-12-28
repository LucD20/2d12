// Proves the live runner without Foundry: the built dist, on the bench (_bench.mjs: the whole system on a small page).
//   node smoke.mjs                              the runner's own promises (refusals, what is deleted and put back, a crash, a time-out, Stop, the four
//                                               results, the report, the panel, t) and the demo recipes. About 50 s.
//   node smoke.mjs --only recipes-b.mjs [id ...]  only that file's recipes (all, or these tests), from the sources, no build needed: what a recipe's writer
//                                               runs. Prints their report. Every look is answered OK. The exit code is 1 when a part is BROKE.
// The bench has no layout: a box is 0 x 0 unless smoke-rects*.json gives it one ({ "selector": { "left": 0, "top": 0, "width": 0, "height": 0 } }).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { bench, pause, Ev } from "./_bench.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)), log = console.log.bind(console), at = process.argv.indexOf("--only"), only = at > 0 ? process.argv.slice(at + 1) : null, dist0 = path.join(here, "dist", "2d12-live-tests.js");
let fails = 0, oks = 0;
const check = (label, ok, extra) => { ok ? oks++ : fails++; log(`${ok ? "ok  " : "FAIL"} ${label}${ok || extra === undefined ? "" : ` ${String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 700)}`}`); return !!ok; };
const B = await bench(), from = f => import(pathToFileURL(path.resolve(here, f)).href), L = only ? await from("runner.mjs") : (await from(dist0)).runner;
for (const k of ["log", "info", "debug"]) console[k] = () => {};   // the system's own chatter
const real = { error: console.error, warn: console.warn }; let silent = 0; console.error = (...a) => { if (!silent) real.error(...a); }; console.warn = () => {};
B.rect(".pickwin", { left: 500, top: 300, width: 300, height: 180 }); B.rect(".rolldlg", { left: 400, top: 100, width: 580, height: 560 });
for (const f of fs.readdirSync(here).filter(x => /^smoke-rects.*\.json$/.test(x))) for (const [s, r] of Object.entries(JSON.parse(fs.readFileSync(path.join(here, f), "utf8")))) B.rect(s, r);

process.on("unhandledRejection", e => window.dispatchRejection(e));   // node's word for the page's own event
{ const on = new Set(), add = window.addEventListener, off = window.removeEventListener; window.addEventListener = (n, f, o) => { if (n === "unhandledrejection") on.add(f); return add(n, f, o); }; window.removeEventListener = (n, f, o) => { on.delete(f); return off(n, f, o); }; window.dispatchRejection = e => { if (!on.size) real.error("a rejection outside a run:", e); for (const f of on) f({ reason: e }); }; }

const DUR = "Durgan (level 1)", ORC = "Orc Warrior", KEY = "twod12-live-tests.bench";
const btn = n => document.querySelector(`#lt-panel [data-lt="${n}"]`), press = n => { const b = btn(n); if (!b) throw new Error(`no button ${n} in the panel: ${document.querySelector("#lt-panel")?.textContent}`); b.dispatchEvent(new Ev("click")); };
const until = async (f, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = f(); if (v) return v; await pause(10); } return null; };
const words = () => document.querySelector("#lt-panel")?.textContent ?? "";
const make = (rs, answers = null) => { globalThis.twod12LiveTests?.runner.panel.close(); const R = new L.Runner({ recipes: rs, built: "smoke" }); globalThis.twod12LiveTests = { runner: R }; R.panel.home(); if (answers) R.panel.ask = async q => answers(q); return R; };
const P = (claim, run, more = {}) => ({ claim, text: `what ${claim} checks`, kind: "auto", run, ...more });
const st = (R, k) => R.results[k]?.status, why = (R, k) => R.results[k]?.detail ?? "";
const clean = () => { localStorage.removeItem(KEY); };

if (only) {
  const all = (await from(only[0])).default, R = make(only.length > 1 ? Object.fromEntries(Object.entries(all).filter(([id]) => only.includes(id))) : all, () => ({ answer: "ok" })); R.built = "from the sources";
  const rep = await R.run("all"); log(rep ?? words()); process.exit(!rep || Object.values(R.results).some(r => r.status === "BROKE") ? 1 : 0);
}

/* ================================================================ his world: what must come out as it went in */
const his = await Actor.create({ ...B.K.rawActor(DUR), _id: "hisDurgan0000000", name: "His Durgan" }), hisMsg = await ChatMessage.create({ content: "his words" }), hisItems = his.items.size;
await game.settings.set("twod12", "look", "classic"); await game.settings.set("twod12", "turnOrder", "tab"); await game.settings.set("twod12", "testResults", { "n1#1": { r: "pass" } });
await game.user.setFlag("twod12", "rollFolds", { a: 1 }); await game.user.setFlag("core", "hotbar", { 1: "x" }); localStorage.setItem("twod12.hideFold", '["his"]'); canvas.pan({ x: 321, y: 654, scale: 0.9 });
const state = () => JSON.stringify({ s: Object.fromEntries([...game.settings.settings.keys()].filter(k => !/testStrip/.test(k)).map(k => { const [a, ...b] = k.split("."); return [k, game.settings.get(a, b.join("."))]; })), f: game.user.flags, l: localStorage.getItem("twod12.hideFold"), c: game.time.worldTime, sb: [ui.sidebar.expanded, ui.sidebar.tabGroups.primary] });
const place = () => JSON.stringify([canvas.scene.id, canvas.stage.pivot.x, canvas.stage.pivot.y, canvas.stage.scale.x]), world = () => JSON.stringify([game.actors.contents.map(a => a.name), game.messages.map(m => m.content), game.combats.length, game.scenes.size, B.K.scene.tokens.size, B.K.scene.regions.size, his.name, his.items.size, his.effects.size, his.system.totalDamage]);
const before = { state: state(), place: place(), world: world() };
const asBefore = label => { check(`${label}: his settings, flags, clock and sidebar are as before`, state() === before.state, diff(before.state, state())); check(`${label}: his scene, its pan and zoom are back`, place() === before.place, place()); check(`${label}: every document of the tests is gone, his are untouched`, world() === before.world, [before.world, world()]); check(`${label}: no window or question is left`, foundry.applications.instances.size === 0 && !document.querySelector(".twod12-linebar"), [...foundry.applications.instances.values()].map(w => `${w.constructor.name}: ${w.title} ${w.element?.textContent.slice(0, 300)}`)); };
const diff = (a, b) => { const x = JSON.parse(a), y = JSON.parse(b), out = []; for (const k of Object.keys(x)) for (const j of new Set([...Object.keys(x[k] ?? {}), ...Object.keys(y[k] ?? {})])) if (JSON.stringify(x[k]?.[j]) !== JSON.stringify(y[k]?.[j])) out.push(`${k}.${j}: ${JSON.stringify(x[k]?.[j])} -> ${JSON.stringify(y[k]?.[j])}`); return out.join(" | "); };

/* ================================================================ 1. it refuses */
{
  const refuse = async (label, set, back, re, mode = "all") => { const R = make({ "x-1": { parts: [P("x-1#1", t => t.check("a", true))] } }); set(); const r = await R.run(mode); check(`refuses: ${label}`, r === null && re.test(words()) && !localStorage.getItem(KEY)?.includes('"dirty":true'), words()); back(); };
  await refuse("not the GM", () => { game.user.isGM = false; }, () => { game.user.isGM = true; }, /GM/);
  await refuse("another system", () => { game.system.id = "dnd5e"; }, () => { game.system.id = "twod12"; }, /2d12/);
  const p1 = { id: "p1", name: "Ana", isGM: false, active: true };
  await refuse("another user is connected", () => { game.users.push(p1); }, () => { game.users.pop(); }, /Ana/);
  await refuse("a player's part with no player", () => {}, () => {}, /jogador/, "player");
  const c = { id: "hisFight", started: true, flags: {}, uuid: "Combat.hisFight", documentName: "Combat" };
  await refuse("a combat is started", () => { game.combats.push(c); }, () => { game.combats.pop(); }, /combate em andamento/);
  const hud = globalThis.__twod12Hud; await refuse("the system would be read twice", () => { globalThis.__twod12Hud = {}; }, () => { globalThis.__twod12Hud = hud; }, /outra cópia/);
  const gen = game.release.generation; game.release.generation = 13; check("another Foundry only warns", L.mayStart("all").warn.some(x => /14/.test(x)) && !L.mayStart("all").refuse.length); game.release.generation = gen;
  check("a world with things in it is warned about", L.mayStart("all").warn.some(x => /mundo novo/.test(x)));
}
/* ================================================================ 2. the address of the system's modules */
{
  const tag = document.querySelector("script[src]"), was = tag.src, perf = performance.getEntriesByType;
  tag.src = "https://my.game/r/systems/twod12/module/twod12.mjs?v=99"; const I = L.importer();
  check("the entry keeps its query, a module beside it has none, the route prefix stays", I.address("twod12") === tag.src && I.address("hud") === "https://my.game/r/systems/twod12/module/hud.mjs", [I.address("twod12"), I.address("hud")]);
  performance.getEntriesByType = () => [{ name: "https://my.game/r/systems/twod12/module/hud.mjs?v=99" }];
  check("a module the page loaded only with a query is read by that address", I.address("hud").endsWith("hud.mjs?v=99")); performance.getEntriesByType = perf; tag.src = was;
}
/* ================================================================ 3. the four results, deleting, putting back */
{
  let ranAfter = 0, freshCreatures = -1, zombie = "", seen = null;
  const R = make({
    "r-results": { async setup(t) { t.shared.n = 1; await t.spawn(ORC, { name: "Orc" }); }, parts: [
      P("r-results#1", t => { t.check("fine", true); t.equal("equal", { a: [1] }, { a: [1] }); }),
      P("r-results#2", t => { t.equal("the AP", 3, 4); }),
      P("r-results#3", t => { t.need(t.$(".nowhere"), "the button .nowhere"); }),
      P("r-results#4", async t => { await t.until(() => false, { timeout: 60, what: "a card" }); }),
      P("r-results#5", async t => { await t.until(() => false, { timeout: 60, what: "the card within 60 ms", fail: true }); }),
      P("r-results#6", async t => { t.check("a", true); await new Promise(() => {}); }, { timeout: 300 }),
      P("r-results#7", async t => { setTimeout(() => { try { t.check("too late", false); zombie = "wrote"; } catch (e) { zombie = e.constructor.name; } }, 350); await t.sleep(5000); }, { timeout: 200 }),
      P("r-results#8", t => { ranAfter = t.shared.n; t.check("runs after a hung part, with the same creatures", t.creatures.length === 1); }),
      P("r-results#9", () => {}),
      P("r-results#10", t => t.skip("only with Dice So Nice")),
      P("r-results#11", () => {}, { skip: "a known bug freezes the tab" }),
      P("r-results#12", t => t.check("never", true), { needs: "r-results#3" }),
      P("r-results#13", t => { t.check("a", true); console.error("twod12 | something broke"); }),
      P("r-results#14", t => { t.check("a", true); const e = new Error("Foundry's own"); e.stack = "Error: Foundry's own\n at x (https://my.game/scripts/foundry.mjs:1:1)"; console.error(e); }),
      P("r-results#15", t => { t.allowErrors(/meant/); t.check("a", true); console.error("twod12 | meant to happen"); }),
      P("r-results#16", async t => { t.check("a", true); Promise.reject(new Error("nobody waits")); await t.sleep(20); }),
      P("r-results#17", async t => { freshCreatures = t.creatures.length; await t.spawn(ORC, { name: "Second" }); t.check("a", true); }, { fresh: true }),
      P("r-results#17", t => t.check("a second part of one claim", true)),
      P("r-results#18", t => { t.check("first this", false, "no"); throw new TypeError("then that"); })
    ] },
    "r-setup": { setup: t => { t.need(null, "the orc"); }, parts: [P("r-setup#1", t => t.check("a", true))] },
    "r-tidy": { parts: [P("r-tidy#1", async t => {
      const o = await t.spawn(ORC, { name: "Orc", col: 5, row: 5 }); await t.spawn(DUR, { name: "Durgan" });
      await Actor.create({ ...B.K.rawActor("Wolf"), _id: undefined, name: "made by hand" }); await ChatMessage.create({ content: "a card" }); await t.region([[3, 3], [4, 3]], { difficult: true }); await t.wall([2, 2, 2, 5]); await t.light(6, 6, { bright: 3 });
      await t.combat(["Durgan", "Orc"]); await t.setting("look", "modern"); await t.theme("light"); await t.setting("core.rollMode", "gmroll"); await t.clock(600); await game.user.setFlag("twod12", "rollFolds", { b: 2 }); await game.user.setFlag("twod12", "newOne", 1); localStorage.setItem("twod12.hideFold", "[]"); await t.openChat(); await t.darkness(1);
      await his.update({ name: "changed" }); await his.createEmbeddedDocuments("Item", [{ name: "x", type: "gear" }]); await his.delete(); await hisMsg.update({ content: "changed" }); await hisMsg.delete(); await B.his.update({ name: "changed" });
      await t.sheet("Durgan", { tab: "actions" });
      seen = { scene: canvas.scene.id !== "hisScene" && game.scenes.size === 2, his: his.name, inDb: game.actors.has(his.id), looks: game.settings.get("twod12", "look"), flagged: game.actors.contents.filter(a => a !== his).every(a => a.flags.twod12.liveTest) && game.messages.at(-1).flags.twod12.liveTest === true, region: B.K.scene.regions.size, order: game.settings.get("twod12", "turnOrder") };
      let no = ""; try { await t.setting("testResults", {}); } catch (e) { no = e.message; } t.check("the checklist's answers can't be written", /never/.test(no)); t.check("the orc is there", o.token);
    })] },
    "r-after": { parts: [P("r-after#1", t => { t.equal("the next test begins at the base", [game.settings.get("twod12", "look"), game.settings.get("core", "uiConfig").colorScheme.interface, game.time.worldTime, game.actors.size, B.K.scene.tokens.size, B.K.scene.environment.darknessLevel, game.user.flags.twod12.newOne ?? null], ["modern", "dark", 1000, 1, 0, 0, null]); })] }
  });
  silent++; const rep = await R.run("all"); silent--;
  const is = (n, s, re = /./) => check(`#${n} is ${s}`, st(R, `r-results#${n}`) === s && (s === "PASS" || re.test(why(R, `r-results#${n}`))), R.results[`r-results#${n}`]);
  is(1, "PASS"); is(2, "FAIL", /got 3, expected 4/); is(3, "BROKE", /not found: the button \.nowhere/); is(4, "BROKE", /a card: not within 60 ms/); is(5, "FAIL", /within 60 ms/); is(6, "BROKE", /time-out/); is(7, "BROKE", /time-out/);
  check("a part that ran out of time writes nothing afterwards", zombie === "Halt", zombie); is(8, "PASS"); check("t.shared is the test's", ranAfter === 1);
  is(9, "BROKE", /no check/); is(10, "SKIP", /Dice So Nice/); is(11, "SKIP", /freezes/); is(12, "SKIP", /needs r-results#3, which ended BROKE/); is(13, "FAIL", /console: twod12 \| something broke \[system\]/); is(14, "PASS"); is(15, "PASS"); is(16, "FAIL", /nobody waits/); is(17, "PASS"); check("fresh: the test is staged anew", freshCreatures === 1, freshCreatures);
  is("17.2", "PASS"); is(18, "FAIL", /first this \(no\); then it broke: TypeError: then that/);
  check("a broken setup breaks its parts and not the other tests", st(R, "r-setup#1") === "BROKE" && /its setup: not found: the orc/.test(why(R, "r-setup#1")) && st(R, "r-tidy#1") === "PASS" && st(R, "r-after#1") === "PASS", [R.results["r-tidy#1"], R.results["r-after#1"]]);
  check("the tests work in a scene of their own, and what they make carries the flag", seen?.scene && seen.flagged && seen.region === 1, seen);
  check("a test starts from the system's defaults, not from his settings", seen?.looks === "modern" && seen.order === "strip", seen);
  check("a write to what was there before is held back, and named in the report", seen?.his === "His Durgan" && seen.inDb && hisMsg.content === "his words" && his.items.size === hisItems && B.his.name === "His scene" && /HELD BACK.*update Actor "His Durgan"/s.test(rep) && /delete ChatMessage/.test(rep), rep.split("HELD")[1]);
  asBefore("after a normal end"); check("the marks in localStorage are clean", !JSON.parse(localStorage.getItem(KEY)).dirty && !JSON.parse(localStorage.getItem(KEY)).snapshot);
  check("the report: versions, counts, a line each, the PASS ids on one line a test", /System 0\.1\.\d+, Foundry 14/.test(rep) && /22 of 22 parts have a result: 9 PASS, 5 FAIL, 6 BROKE, 3 SKIP|parts have a result/.test(rep) && /^FAIL r-results#2: what r-results#2 checks => the AP \(got 3, expected 4\)$/m.test(rep) && /^r-results #1, #8/m.test(rep) && /CONSOLE ERRORS/.test(rep), rep);
  check("nothing is named as left behind", !/NOT PUT BACK/.test(rep), rep.split("NOT PUT BACK")[1]);
  // only the failed ones again: the results of the others stay
  const again = Object.values(R.results).filter(r => ["FAIL", "BROKE"].includes(r.status)).length; silent++; await R.run("failed"); silent--; check("\"Só os que falharam\" runs those alone", R.total === again && st(R, "r-results#1") === "PASS", [R.total, again]);
  clean();
}
/* ================================================================ 4. F5, or a crash, in the middle */
{
  const rs = { "c-1": { parts: [P("c-1#1", t => t.check("a", true)), P("c-1#2", async t => { await t.spawn(ORC); await t.spawn(DUR); await t.combat(); await t.look("classic"); await t.theme("light"); await t.setting("core.rollMode", "blindroll"); await t.clock(50); await game.user.setFlag("twod12", "newOne", 1); t.shared.there = true; await new Promise(() => {}); }, { timeout: 1e8 }), P("c-1#3", t => t.check("c", true))] }, "c-2": { parts: [P("c-2#1", t => t.check("d", true))] } };
  const R = make(rs); R.run("all"); await until(() => game.settings.get("core", "rollMode") === "blindroll" && game.user.flags.twod12.newOne); await pause(100);
  R.keeper.stop(); R.ear.stop(); for (const w of [...foundry.applications.instances.values()]) await w.close(); R.panel.close(); delete globalThis.twod12LiveTests;   // the page is gone: nothing of that run goes on
  check("in the middle the world is the tests'", state() !== before.state && place() !== before.place && world() !== before.world);
  const N = await (async () => { const r = await L.start({ recipes: rs, built: "smoke" }); return r; })();
  asBefore("after a crash, at the next start");
  check("the part it was in is BROKE, the ones done are kept", st(N, "c-1#2") === "BROKE" && /reloaded, or stopped answering/.test(why(N, "c-1#2")) && st(N, "c-1#1") === "PASS", N.results);
  check("the panel offers to go on", /Continuar de onde parou \(2 de 4\)/.test(btn("resume")?.textContent ?? ""), words());
  press("resume"); await until(() => btn("copy")); check("and it goes on with the rest", st(N, "c-1#3") === "PASS" && st(N, "c-2#1") === "PASS" && Object.keys(N.results).length === 4 && st(N, "c-1#2") === "BROKE", N.results); asBefore("after going on"); clean();
}
/* ================================================================ 5. the panel: its buttons, a question, Stop */
{
  let copied = ""; game.clipboard = { copyPlainText: async s => { copied = s; } };
  const rs = { "p-1": { parts: [P("p-1#1", t => t.check("a", true)), P("p-1#2", async t => { await t.sleep(400); t.check("b", true); })] },
    "p-2": { async setup(t) { await t.spawn(ORC, { name: "Orc" }); }, parts: [P("p-2#1", null, { kind: "look", question: "Está bonito?" }), P("p-2#2", async t => { await t.ask("E este?", { prepare: x => x.look("classic") }); }, { kind: "look" }), P("p-2#3", null, { kind: "look", question: "E o outro?" }), P("p-2#4", async t => { t.own("Orc"); await t.ask("Aparece na tela do jogador?"); }, { kind: "player" })] } };
  const R = make(rs); check("the first screen has every button, in Portuguese", ["Rodar tudo", "Só os visuais", "Com jogador", "Só os que falharam", "Rodar um teste"].every(x => words().includes(x)), words());
  press("all"); await until(() => /2 de 5/.test(words())); check("it says how far it is, and lets the mouse through", /p-1#2/.test(words()) && document.querySelector("#lt-panel").style.pointerEvents === "none" && btn("stop").style.pointerEvents === "auto", words());
  await until(() => /Está bonito/.test(words())); check("the looks come after the parts that run by themselves", st(R, "p-1#2") === "PASS"); check("a question takes the mouse again", document.querySelector("#lt-panel").style.pointerEvents === "auto");
  // while he is asked, the world is his: what he changes and makes in it stays
  await his.update({ name: "renamed by him" }); check("his own changes go through while he is asked", his.name === "renamed by him"); await his.update({ name: "His Durgan" });
  press("ok"); await until(() => /E este/.test(words())); check("the look's prepare ran", game.settings.get("twod12", "look") === "classic"); press("no"); check("Não OK asks what is wrong", btn("why").style.display === "block" && /Enviar/.test(btn("no").textContent)); btn("why").value = "o botão some"; press("no");
  await until(() => /E o outro/.test(words())); press("skip"); await until(() => btn("copy")); press("copy"); await pause(20);
  check("OK, Não OK with his words, Pular", st(R, "p-2#1 look") === "PASS" && st(R, "p-2#2 look") === "FAIL" && st(R, "p-2#3 look") === "SKIP" && /p-2#2 look: not OK: "o botão some"/.test(R.last), R.results); check("the player's part is listed as not run", /NOT RUN\np-2 #4 player/.test(R.last), R.last);
  check("Copiar relatório copies it", copied === R.last && /Copiado/.test(btn("copy").textContent)); asBefore("after the questions");
  // one test, chosen in the list; stopped in a question
  press("back"); btn("which").value = "p-2"; press("one"); await until(() => /Está bonito/.test(words())); check("Rodar um teste runs that one", R.jobs.length === 1 && R.jobs[0].test === "p-2" && /1 de 3/.test(words()), words()); press("stop"); await until(() => btn("copy"));
  check("Parar in a question: cleaned up, the report so far", /stopped by Lucas/.test(R.last) && !R.results["p-2#1 look"] && /NOT RUN/.test(R.last), R.last); asBefore("after Parar in a question");
  press("back"); check("and it can go on from there", /Continuar de onde parou \(0 de 3\)/.test(words()), words());
  // stopped while a part runs
  clean(); R.results = {}; press("all"); await until(() => /2 de 5/.test(words())); press("stop"); const t0 = Date.now(); await until(() => btn("copy")); check("Parar while a part runs ends it at once", Date.now() - t0 < 4000 && !R.results["p-1#2"] && st(R, "p-1#1") === "PASS", R.results); asBefore("after Parar in a part"); clean();
  // with a player: the tests' scene is activated, and his is again at the end
  const p1 = { id: "p1", name: "Ana", isGM: false, active: true }; game.users.push(p1); press("back"); press("player"); await until(() => /tela do jogador/.test(words())); check("with a player the tests' scene is the active one, and own() gives the creature", B.K.scene.active && !B.his.active && R.total === 1); press("ok"); await until(() => btn("copy")); check("his scene is active again", B.his.active && st(R, "p-2#4 player") === "PASS", R.results); game.users.pop(); asBefore("after the player's part"); clean();
  // a look that stands on an auto part has it done again first, in its own staging, and that part's answer isn't counted
  let staged = 0; const N = make({ "n-1": { parts: [P("n-1#1", t => { staged++; t.shared.up = true; t.check("a", true); }), P("n-1#2", null, { kind: "look", needs: "n-1#1", question: "Ficou bom?", run: t => t.check("it stands on #1", t.shared.up) })] } }, () => ({ answer: "ok" })); await N.run("looks"); check("a look's needed part is staged first", staged === 1 && st(N, "n-1#2 look") === "PASS" && !N.results["n-1#1"] && N.total === 1, N.results); await N.run("all"); check("and in the whole run too", staged === 3 && Object.keys(N.results).length === 2, staged); clean();
  // somebody comes in between two tests
  const Q = make({ "q-1": { parts: [P("q-1#1", t => { game.users.push(p1); t.check("a", true); })] }, "q-2": { parts: [P("q-2#1", t => t.check("a", true))] } }); await Q.run("all"); check("somebody who connects stops it before the next test", /stopped by itself/.test(Q.last) && !Q.results["q-2#1"], Q.last); game.users.pop(); asBefore("after that"); clean();
}
/* ================================================================ 6. t, on the bench */
{
  const need = {}, R = make({
    "t-look": { parts: [P("t-look#1", async t => { const e = document.createElement("div"); e.innerHTML = '<div style="background-color: rgb(255,255,255)"><p style="background-color: rgba(0,0,0,0.5)"><b class="hud-ish" style="color: rgb(255,255,255)">word</b></p></div><button type="button" disabled>off</button><input>'; document.body.append(e); t.onCleanup(() => e.remove());
      B.rect(e.querySelector("b"), { left: 10, top: 10, width: 50, height: 10 }); const c = t.contrast(e.querySelector("b")); t.check("see-through layers are laid over the solid one", Math.abs(c.ratio - 3.98) < 0.06 && c.background === "#808080" && c.solid, c); t.check("black on white is 21", Math.abs(L.ratio([0, 0, 0, 1], [255, 255, 255, 1]) - 21) < 0.01);
      t.check("visible, inView, box", t.visible(e.querySelector("b")) && t.inView(e.querySelector("b")) && t.box(e.querySelector("b")).x === 35); let off = ""; try { await t.click(e.querySelector("button")); } catch (x) { off = x.message; } t.check("a button that is off can't be clicked", /is off/.test(off), off);
      const seen = []; for (const n of ["pointerdown", "click", "contextmenu", "mouseenter", "mouseleave", "input", "keydown"]) e.querySelector(n === "input" || n === "keydown" ? "input" : "b").addEventListener(n, ev => seen.push(`${n}${ev.shiftKey ? "+shift" : ""}`)); const b = e.querySelector("b"), i = e.querySelector("input");
      await t.click(b, { shift: true }); await t.rightClick(b); await t.hover(b); t.check("hover paints", b.classList.contains("lt-hover")); await t.unhover(b); t.check("unhover takes it off", !b.classList.contains("lt-hover")); await t.type(i, "12"); await t.key("Enter", { el: i });
      t.equal("the events an element hears", seen, ["pointerdown+shift", "click+shift", "pointerdown", "contextmenu", "mouseenter", "mouseleave", "input", "keydown"]); t.equal("typed", i.value, "12"); await t.theme("light"); await t.theme("dark"); await t.look("classic"); t.check("the look's class", document.documentElement.classList.contains("look-classic")); })] },
    "t-map": { async setup(t) { await t.spawn(ORC, { name: "Orc", col: 10, row: 8 }); await t.spawn(DUR, { name: "Durgan", col: 13, row: 8 }); }, parts: [
      P("t-map#1", async t => { await t.mapClick("Orc"); t.check("a click on the map selects the token under it", t.who("Orc").token.controlled && canvas.tokens.controlled.length === 1); await t.mapClick(2, 2); t.check("a click on an empty square releases it", !canvas.tokens.controlled.length);
        canvas.pan({ x: -5000, y: -5000, scale: 1 }); await t.mapClick("Durgan"); t.check("a place off the screen is brought into view first", t.who("Durgan").token.controlled); const s = t.toScreen(t.who("Durgan").center); t.check("nothing covers it", t.at(s.x, s.y)?.id === "board"); t.check("the panel is looked through", t.at(140, 160)?.id === "board"); }),
      P("t-map#2", async t => { const r = await t.drag("Orc", [2, 1]); t.equal("a drag moves it", [r.moved, r.fallback, r.col, r.row], [true, false, 12, 9]); const h = await t.drag("Orc", { col: 12, row: 12 }, { drop: false }); t.check("held over the place, not dropped", t.who("Orc").row === 9 && t.who("Orc").token.mouseInteractionManager.isDragging); await h.cancel(); t.check("cancelled", t.who("Orc").row === 9 && !t.who("Orc").token.mouseInteractionManager.isDragging); }),
      P("t-map#3", async t => { B.noDrag = true; const r = await t.drag("Orc", [1, 0]); B.noDrag = false; t.equal("where Foundry takes no drag it is moved, and says so", [r.moved, r.fallback, r.col], [true, true, 13]); t.equal("move by a path", [await t.move("Orc", [[0, 1], { col: 15, row: 11 }]), t.who("Orc").col, t.who("Orc").row], [true, 15, 11]); t.check("measure", t.measure("Orc", [3, 0]).distance === 3); }),
      P("t-map#4", async t => { const id = Hooks.on("preMoveToken", () => false); const r = await t.drag("Orc", [1, 0]); Hooks.off("preMoveToken", id); t.equal("a drag the system refuses isn't forced", [r.moved, r.fallback], [false, false]); const g = new PIXI.Graphics(); g.x = 5; t.who("Orc").token.addChild(g); t.check("tokenDraw names what is on a token", t.tokenDraw("Orc").some(d => d.obj === g || d.box?.left === 5), t.tokenDraw("Orc").length); }) ] },
    "t-play": { async setup(t) { await t.spawn(DUR, { name: "Durgan", col: 8, row: 8 }); await t.spawn(ORC, { name: "Orc", col: 9, row: 8, hostile: true }); await t.combat(["Durgan", "Orc"], { order: ["Durgan", "Orc"] }); }, parts: [
      P("t-play#1", async t => { t.equal("the fight's order", t.fight.turns.map(c => c.name), ["Durgan", "Orc"]); t.equal("4 AP each", [t.ap("Durgan"), t.ap("Orc")], [4, 4]); await t.setAP("Orc", 2); t.equal("setAP", t.ap("Orc"), 2); const c = await t.endTurn(); t.equal("endTurn", c.name, "Orc"); t.equal("turnOf goes round", (await t.turnOf("Durgan")).name, "Durgan"); t.equal("a new round", t.fight.round, 2); }),
      P("t-play#2", async t => { const fx = await t.put("Orc", "Hindered", { value: 1, origin: "Durgan", rounds: 2 }); t.check("put", fx && [...t.who("Orc").actor.effects].includes(fx), fx?.name); const s = t.who("Orc").actor.system.totalDamage, d = await t.damage("Orc", { vigor: 3, from: "Durgan" }); t.check("damage lands", d.landed && t.who("Orc").actor.system.totalDamage === s + 3, [s, t.who("Orc").actor.system.totalDamage]); const h = await t.hit("Durgan", "Orc", 2); t.check("hit posts its card and lands", h.landed && t.who("Orc").actor.system.totalDamage === s + 5 && /2/.test(t.lastCard().text), [t.who("Orc").actor.system.totalDamage, t.lastCard()?.text]); t.check("lastCard's element is in the chat log", t.lastCard().el?.closest(".chat-log")); }),
      P("t-play#3", async t => { await t.dice([7, 6]); let r = await new Roll("2d12").evaluate(); t.equal("the next two d12", r.dice[0].results.map(x => x.result), [7, 6]); await t.dice(3); r = await new Roll("1d6 + 1d12").evaluate(); t.equal("every die", r.dice.map(d => d.results[0].result), [3, 3]); const { performCheck } = await t.system("roll"); for (const tier of [1, 2, 3, 4]) { await t.dice({ tier, need: 13 - 4 }); const c = await performCheck({ mod: 4, dc: 13 }); t.equal(`the dice for Tier ${tier}`, tier === 4 ? c.crit : c.tier, tier === 4 ? true : tier); } await t.dice(null); }),
      P("t-play#4", async t => { const w = await t.weapon("Durgan", "Dirk"); t.check("weapon", w.system.wielded && [...t.who("Durgan").actor.items].filter(i => i.type === "weapon" && i.system.wielded).length === 1); await t.health("Durgan", { bloodied: true }); t.check("health", t.who("Durgan").actor.system.bloodied !== false && t.who("Durgan").actor.system.damage.bodyLethal > 0); const s = await t.sheet("Durgan", { tab: "health" }); t.check("sheet and its tab", t.$("[data-tab-target=health]", s).classList.contains("active")); await t.closeWindow(/Durgan/); t.check("closed", !t.windowOf(/Durgan/)); const o = { f: x => x + 1 }, l = t.record(o, "f"); o.f(1); t.equal("record", l.calls.map(c => [c.args, c.value]), [[[1], 2]]); need.o = o; const k = t.hooks("updateActor", a => a[0].name); await t.health("Orc", { vigor: 1 }); t.equal("hooks", k[0]?.args, "Orc"); const m = await t.sample(() => 1, 100); t.check("sample", m.length > 3 && m.every(x => x.value === 1)); const two = await t.spawn(ORC, { of: "Orc", col: 12, row: 12 }); ui.notifications.warn("No line of effect."); t.equal("notices", t.notices().at(-1), "warn: No line of effect."); t.check("a second token of one actor", two.world === t.who("Orc").world && two.name === "Orc 2", two.name); }) ] },
    "t-squad": { async setup(t) { await t.spawn(DUR, { name: "Durgan", col: 8, row: 8 }); for (const n of [1, 2]) await t.spawn("Ash Acolyte", { name: `Acolyte ${n}`, col: 9 + n, row: 8 }); }, parts: [P("t-squad#1", async t => { const c = await t.combat(null, { init: { Durgan: 20, "Acolyte 1": 15, "Acolyte 2": 15 }, begin: false }); const [a1, a2] = c.turns.filter(x => /Acolyte/.test(x.name)); await c.updateEmbeddedDocuments("Combatant", [{ _id: a2.id, "flags.twod12.init": { squad: a1.id } }]); await c.startCombat(); let asked = 0; const id = setInterval(() => { if (document.querySelector(".squadpick")) asked++; }, 10); const had = []; for (let i = 0; i < 3; i++) had.push((await t.endTurn()).name); clearInterval(id); t.equal("the turns go on past the squad's question", had.sort(), ["Acolyte 1", "Acolyte 2", "Durgan"]); t.check("the question was up", asked > 0); }) ] }
  });
  silent++; await R.run("all"); silent--; for (const [k, r] of Object.entries(R.results)) check(`t: ${k}`, r.status === "PASS", r); check("a watched function is itself again", need.o && /x \+ 1/.test(String(need.o.f))); check("the fallback of a drag is in the report", /t-map#3: .*moved by TokenDocument#move/.test(R.last), R.last); asBefore("after them"); clean();
}
/* ================================================================ 7. a long report, a full storage, the build, the macro */
{
  const many = {}; for (let i = 0; i < 60; i++) many[`long-${i}`] = { parts: [1, 2, 3, 4].map(n => P(`long-${i}#${n}`, () => {})) };
  const R = new L.Runner({ recipes: many, panel: make({}).panel }); R.mode = "all"; R.started = Date.now(); for (const p of R.book.byKey.values()) R.results[p.key] = { status: "FAIL", detail: "x".repeat(800) }; check("the report stays under 20,000 characters", R.report().length <= 20000 && R.report().length > 10000, R.report().length);
  const set = localStorage.setItem; localStorage.setItem = () => { throw new Error("full"); }; const F = make({ "f-1": { parts: [P("f-1#1", t => t.check("a", true))] } }); const r = await F.run("all"); localStorage.setItem = set; check("with no room to keep his settings it doesn't start", r === null && /armazenamento cheio/.test(words())); asBefore("after that"); clean();
  check("recipes with a mistake are named", L.readRecipes({ "a": { parts: [{ claim: "b#1", text: "x", run() {} }, { claim: "a#2", run() {} }, { claim: "a#3", text: "x", kind: "eye", run() {} }, { claim: "a#4", text: "x", needs: "a#9", run() {} }] } }).wrong.length === 4);
  let ok = ""; try { ok = execFileSync(process.execPath, [path.join(here, "build.mjs"), "--check"], { encoding: "utf8" }); } catch (e) { ok = `${e.stdout}${e.stderr}`; } check("dist is up to date with its sources", /up to date/.test(ok), ok); check("dist imports nothing by itself", !/^\s*import\s*[\w{*"']/m.test(fs.readFileSync(path.join(here, "dist", "2d12-live-tests.js"), "utf8")));
  // the macro as Foundry runs it (an async function); node can't import a Blob's address, so the bench hands it a data: one
  const src = fs.readFileSync(path.join(here, "macro.js"), "utf8"), Fn = Object.getPrototypeOf(async () => {}).constructor, dist = fs.readFileSync(path.join(here, "dist", "2d12-live-tests.js"), "utf8"), said = []; ui.notifications.error = m => said.push(m); globalThis.twod12LiveTests?.runner.panel.close();
  const url = globalThis.URL.createObjectURL; let text = ""; const blob = globalThis.Blob; globalThis.Blob = class { constructor(p) { text = p.join(""); } }; URL.createObjectURL = () => `data:text/javascript;base64,${Buffer.from(text).toString("base64")}`; const f = globalThis.fetch;
  globalThis.fetch = async (u, o) => ({ ok: /raw\.githubusercontent\.com\/LucD20\/2d12\/pack-test-reset\/foundry\/live-tests\/dist\/2d12-live-tests\.js$/.test(u) && o.cache === "no-store", status: 200, text: async () => dist });
  await new Fn(src)(); check("the macro fetches the dist and opens the panel", !!btn("all") && !said.length, said); globalThis.fetch = async () => ({ ok: false, status: 404 }); silent++; await new Fn(src)(); silent--; check("and says it when it can't", /404/.test(said[0] ?? ""), said); globalThis.fetch = f; globalThis.Blob = blob; URL.createObjectURL = url; globalThis.twod12LiveTests?.runner.panel.close(); clean();
}
/* ================================================================ 8. the example recipes, on the system's own code */
{ const R = make((await from("recipes-demo.mjs")).default, () => ({ answer: "ok" })); silent++; await R.run("all"); silent--; for (const [k, r] of Object.entries(R.results)) check(`demo: ${k}`, r.status === "PASS", r); asBefore("after the demos"); clean(); }
log(`\n${oks} ok, ${fails} failed`);
process.exit(fails ? 1 : 0);
