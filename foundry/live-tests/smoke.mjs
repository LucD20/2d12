// Proves the live runner without Foundry: on the bench (_bench.mjs: the whole system on a small page).
//   node smoke.mjs                              the runner's own promises (refusals, two tabs, what is deleted and put back, a crash, a time-out, Stop, the results, the
//                                               report, the panel, t) and the demo recipes, on a build of the sources made for this in the system's temporary folder. About 90 s.
//   node smoke.mjs --only recipes-b.mjs [id ...]  only that file's recipes (all, or these tests), from the sources, no build needed: what a recipe's writer
//                                               runs, four processes at once. Prints their report. Every look is answered OK. The exit code is 1 when a part is BROKE.
//   node smoke.mjs --all                        all the files' recipes, and a table: PASS, FAIL, BROKE, SKIP of each; the time against the runner's guess.
//   SHOW=1: a line for each part as it ends. JOBS=n: how many processes (4). ERR=1: the system's own console.
// The bench has no layout: a box is a small one in the corner unless smoke-rects-<group>.json gives it one ({ "selector": { "left": 0, "top": 0, "width": 0, "height": 0 } });
// a group's boxes are its own. smoke-rects.json, where there is one, is for every group.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)), log = console.log.bind(console), arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv.slice(i + 1) : null; }, from = f => import(pathToFileURL(path.resolve(here, f)).href);
const GROUPS = ["a", "b", "c", "d", "e", "f", "g", "h", "i"], groupOf = f => /recipes-(\w+)\.mjs$/.exec(f)?.[1] ?? "", tests = async f => Object.keys((await from(f)).default ?? {});

/* ================================================================ many tests: a process for each few of them */
/** Runs these jobs ([{ file, id }]) in JOBS processes, each with a page of its own; { id: { part: result } } and the console errors. */
async function many(jobs) {
  const queue = [...jobs], out = new Map(), errs = [];
  const one = () => new Promise(done => {
    const mine = queue.shift(), p = spawn(process.execPath, [fileURLToPath(import.meta.url), "--child", mine.file, mine.id], { stdio: ["ignore", "pipe", "pipe"], env: process.env }); let said = "", bad = "";
    const t0 = Date.now(), k = setTimeout(() => p.kill("SIGKILL"), 900000); p.stdout.on("data", d => { said += d; }); p.stderr.on("data", d => { bad += d; });
    p.on("close", code => { clearTimeout(k); const m = /^RESULT (.*)$/m.exec(said), r = m ? JSON.parse(m[1]) : null; if (!r) errs.push(`${mine.id}: its process ended with ${code ?? "a kill"} after ${Math.round((Date.now() - t0) / 1000)} s and no result: ${(bad || said).trim().split("\n").slice(-6).join(" | ").slice(0, 700)}`); if (process.env.SHOW) for (const l of said.split("\n")) if (/^(PASS|FAIL|BROKE|SKIP) /.test(l)) log(l); out.set(mine.id, r); done(); });
  });
  await Promise.all(Array.from({ length: Math.max(1, Number(process.env.JOBS) || 4) }, async () => { while (queue.length) await one(); })); return { out, errs };
}
if (arg("--all")) {
  const t0 = Date.now(), files = GROUPS.map(g => `recipes-${g}.mjs`), jobs = (await Promise.all(files.map(async file => (await tests(file)).map(id => ({ file, id }))))).flat(), { out, errs } = await many(jobs), L = await from("runner.mjs"), sum = [0, 0, 0, 0]; let took = 0, guessed = 0;
  log("group  PASS  FAIL BROKE  SKIP");
  for (const file of files) {
    const n = { PASS: 0, FAIL: 0, BROKE: 0, SKIP: 0 }, book = L.readRecipes((await from(file)).default), red = [];
    for (const j of jobs.filter(x => x.file === file)) { const r = out.get(j.id); if (r) took += r.ms; for (const p of book.tests.find(T => T.id === j.id).parts) { if (p.kind === "player") continue; const x = r?.results[p.key] ?? { status: "BROKE", detail: "its process gave no result" }; n[x.status]++; if (x.status !== "PASS") red.push(`${x.status} ${p.key}: ${x.detail}`); } }
    guessed += L.howLong(book, L.plan(book, "all")).ms; Object.values(n).forEach((v, i) => { sum[i] += v; });
    log(`${groupOf(file).padEnd(5)}${Object.values(n).map(v => String(v).padStart(6)).join("")}`); if (process.env.RED) for (const l of red) log(`   ${l.slice(0, Number(process.env.RED) || 200)}`);
  }
  log(`all  ${sum.map(v => String(v).padStart(6)).join("")}\nin ${Math.round((Date.now() - t0) / 1000)} s here; one after another ${(took / 60000).toFixed(1)} minutes, the panel's guess is ${(guessed / 60000).toFixed(1)}`); for (const e of errs) log(e);
  process.exit(errs.length || sum[2] ? 1 : 0);
}
const only = arg("--only"), child = arg("--child");
if (only) {
  const all = (await from(only[0])).default, ids = only.length > 1 ? Object.keys(all).filter(id => only.includes(id)) : Object.keys(all);
  if (!ids.length) { log(`no such test in ${only[0]}: ${Object.keys(all).join(", ")}`); process.exit(1); }
  const { out, errs } = await many(ids.map(id => ({ file: only[0], id }))), first = [...out.values()].find(Boolean);
  if (ids.length === 1 && first) log(first.report); else log(first ? await merged(only[0], ids, out) : "nothing ran");
  for (const e of errs) log(e); process.exit(errs.length || [...out.values()].some(r => !r || Object.values(r.results).some(x => x.status === "BROKE")) ? 1 : 0);
}
/** The reports of several processes as one: the runner's own, over all their results. */
async function merged(file, ids, out) {
  const { bench } = await from("_bench.mjs"); await bench(); for (const k of ["log", "info", "debug", "warn", "error"]) console[k] = () => {};
  const L = await from("runner.mjs"), all = (await from(file)).default, R = new L.Runner({ recipes: Object.fromEntries(ids.map(id => [id, all[id]])), panel: {}, built: "from the sources" }); R.mode = "all"; R.started = Date.now() - Math.max(...[...out.values()].map(r => r?.ms ?? 0));
  R.results = Object.assign({}, ...[...out.values()].map(r => r?.results ?? {})); R.ear = { log: [...out.values()].flatMap(r => r?.log ?? []) }; R.leftBehind = [...out.values()].flatMap(r => r?.left ?? []); R.keeper.blocked = [...out.values()].flatMap(r => r?.blocked ?? []); return R.report();
}

/* ================================================================ one page: a child's test, or the runner's own proofs */
const { bench, pause, Ev } = await from("_bench.mjs");
let fails = 0, oks = 0;
const check = (label, ok, extra) => { ok ? oks++ : fails++; log(`${ok ? "ok  " : "FAIL"} ${label}${ok || extra === undefined ? "" : ` ${String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 700)}`}`); return !!ok; };
const DIST = path.join(os.tmpdir(), `2d12-live-tests-${process.pid}.mjs`), dist0 = path.join(here, "dist", "2d12-live-tests.js"); if (!child) execFileSync(process.execPath, [path.join(here, "build.mjs"), "--out", DIST]);
const B = await bench(), L = child ? await from("runner.mjs") : (await import(pathToFileURL(DIST).href)).runner; if (!child) process.on("exit", () => { try { fs.unlinkSync(DIST); } catch (e) { /* gone */ } });
for (const k of ["log", "info", "debug"]) console[k] = () => {};   // the system's own chatter
const real = { error: console.error, warn: console.warn }; let silent = child && !process.env.ERR ? 1 : 0; console.error = (...a) => { if (!silent) real.error(...a); }; console.warn = (...a) => { if (process.env.ERR) real.warn(...a); };
B.rect(".pickwin", { left: 500, top: 300, width: 300, height: 180 });
for (const f of ["smoke-rects.json", ...(child ? [`smoke-rects-${groupOf(child[0])}.json`] : [])]) if (fs.existsSync(path.join(here, f))) for (const [s, r] of Object.entries(JSON.parse(fs.readFileSync(path.join(here, f), "utf8")))) B.rect(s, r);

// node's words for the page's own two events: what a timer throws, and a rejection nobody waited for
{ const on = { unhandledrejection: new Set(), error: new Set() }, add = window.addEventListener, off = window.removeEventListener; window.addEventListener = (n, f, o) => { on[n]?.add(f); return add(n, f, o); }; window.removeEventListener = (n, f, o) => { on[n]?.delete(f); return off(n, f, o); };
  const say = (n, ev, e) => { if (!on[n].size && !silent) real.error(`${n} outside a run:`, e); for (const f of [...on[n]]) f(ev); }; process.on("unhandledRejection", e => say("unhandledrejection", { reason: e }, e)); process.on("uncaughtException", e => say("error", { message: e?.message, error: e }, e)); }

const DUR = "Durgan (level 1)", ORC = "Orc Warrior", KEY = "twod12-live-tests.bench";
const btn = n => document.querySelector(`#lt-panel [data-lt="${n}"]`), press = n => { const b = btn(n); if (!b) throw new Error(`no button ${n} in the panel: ${document.querySelector("#lt-panel")?.textContent}`); b.dispatchEvent(new Ev("click")); };
const until = async (f, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = f(); if (v) return v; await pause(10); } return null; };
const words = () => document.querySelector("#lt-panel")?.textContent ?? "";
const make = (rs, answers = null, passed = null) => { globalThis.twod12LiveTests?.runner.panel.close(); const R = new L.Runner({ recipes: rs, built: "smoke", passed }); globalThis.twod12LiveTests = { runner: R }; R.panel.home(); if (answers) R.panel.ask = async q => answers(q); return R; };
const P = (claim, run, more = {}) => ({ claim, text: `what ${claim} checks`, kind: "auto", run, ...more });
const st = (R, k) => R.results[k]?.status, why = (R, k) => R.results[k]?.detail ?? "";
const clean = () => { for (const k of ["", ".lock", ".wrote"]) localStorage.removeItem(KEY + k); };

if (child) {
  const slow = Number(process.env.SLOW) || 4, all = (await from(child[0])).default, T = all[child[1]]; for (const p of T.parts) p.timeout = (p.timeout ?? 30000) * slow; T.setupTimeout = 30000 * slow;   // this page is slow, and shares the machine
  const R = make({ [child[1]]: T }, () => ({ answer: "ok" })); R.built = "from the sources"; const part = R.part.bind(R); R.part = async (...a) => { const r = await part(...a); if (!/#setup$/.test(a[1].key)) log(`${r.status} ${a[1].key} ${r.ms} ms, ${r.checks} checks${r.status === "PASS" ? "" : `: ${r.detail}`}`); return r; };
  const t0 = Date.now(), rep = await R.run("all"); process.stdout.write(`RESULT ${JSON.stringify({ report: rep ?? words(), results: R.results, ms: Date.now() - t0, log: R.ear?.log.slice(0, 200) ?? [], left: R.leftBehind, blocked: R.keeper.blocked })}\n`, () => process.exit(0)); await new Promise(() => {});
}

/* ================================================================ his world: what must come out as it went in */
const his = await Actor.create({ ...B.K.rawActor(DUR), _id: "hisDurgan0000000", name: "His Durgan" }), hisMsg = await ChatMessage.create({ content: "his words" }), hisItems = his.items.size;
await game.settings.set("twod12", "look", "classic"); await game.settings.set("twod12", "turnOrder", "tab"); await game.settings.set("twod12", "testResults", { "n1#1": { r: "pass" } });
await game.settings.set("core", "rollMode", "publicroll"); game.settings.register("aModule", "his", { scope: "world", type: String, default: "x" }); await game.settings.set("aModule", "his", "kept by him");
const hisFight = { id: "hisPrepared", name: "His next fight", active: true, started: false, flags: {}, uuid: "Combat.hisPrepared", documentName: "Combat", combatants: [], async activate() { for (const c of game.combats) c.active = false; this.active = true; return this; } }; game.combats.push(hisFight);
await game.user.setFlag("twod12", "rollFolds", { a: 1 }); await game.user.setFlag("core", "hotbar", { 1: "x" }); localStorage.setItem("twod12.hideFold", '["his"]'); canvas.pan({ x: 321, y: 654, scale: 0.9 });
const state = () => JSON.stringify({ s: Object.fromEntries([...game.settings.settings.keys()].filter(k => !/testStrip/.test(k)).map(k => { const [a, ...b] = k.split("."); return [k, game.settings.get(a, b.join("."))]; })), f: game.user.flags, l: localStorage.getItem("twod12.hideFold"), c: game.time.worldTime, sb: [ui.sidebar.expanded, ui.sidebar.tabGroups.primary] });
const place = () => JSON.stringify([canvas.scene.id, canvas.stage.pivot.x, canvas.stage.pivot.y, canvas.stage.scale.x]), world = () => JSON.stringify([game.actors.contents.map(a => a.name), game.messages.map(m => m.content), game.combats.length, hisFight.active, game.items.size, game.scenes.size, B.K.scene.tokens.size, B.K.scene.regions.size, his.name, his.items.size, his.effects.size, his.system.totalDamage]);
const before = { state: state(), place: place(), world: world() };
const asBefore = label => { check(`${label}: his settings, flags, clock and sidebar are as before`, state() === before.state, diff(before.state, state())); check(`${label}: his scene, its pan and zoom are back`, place() === before.place, place()); check(`${label}: every document of the tests is gone, his are untouched`, world() === before.world, [before.world, world()]); check(`${label}: no window or question is left`, foundry.applications.instances.size === 0 && !document.querySelector(".twod12-linebar") && !Object.hasOwn(game.settings, "set0"), [...foundry.applications.instances.values()].map(w => `${w.constructor.name}: ${w.title} ${w.element?.textContent.slice(0, 300)}`)); };
const diff = (a, b) => { const x = JSON.parse(a), y = JSON.parse(b), out = []; for (const k of Object.keys(x)) for (const j of new Set([...Object.keys(x[k] ?? {}), ...Object.keys(y[k] ?? {})])) if (JSON.stringify(x[k]?.[j]) !== JSON.stringify(y[k]?.[j])) out.push(`${k}.${j}: ${JSON.stringify(x[k]?.[j])} -> ${JSON.stringify(y[k]?.[j])}`); return out.join(" | "); };

/* ================================================================ 1. it refuses */
{
  const refuse = async (label, set, back, re, mode = "all") => { const R = make({ "x-1": { parts: [P("x-1#1", t => t.check("a", true))] } }); await set(); const r = await R.run(mode); check(`refuses: ${label}`, r === null && re.test(words()) && !localStorage.getItem(KEY)?.includes('"dirty":true'), words()); await back(); };
  await refuse("not the GM", () => { game.user.isGM = false; }, () => { game.user.isGM = true; }, /GM/);
  await refuse("another system", () => { game.system.id = "dnd5e"; }, () => { game.system.id = "twod12"; }, /2d12/);
  const p1 = { id: "p1", name: "Ana", isGM: false, active: true };
  await refuse("another user is connected", () => { game.users.push(p1); }, () => { game.users.pop(); }, /Ana/);
  await refuse("a player's part with no player", () => {}, () => {}, /jogador/, "player");
  const c = { id: "hisFight", started: true, flags: {}, uuid: "Combat.hisFight", documentName: "Combat" };
  await refuse("a combat is started", () => { game.combats.push(c); }, () => { game.combats.pop(); }, /combate em andamento/);
  const hud = globalThis.__twod12Hud; await refuse("the system would be read twice", () => { globalThis.__twod12Hud = {}; }, () => { globalThis.__twod12Hud = hud; }, /outra cópia/);
  const gen = game.release.generation; game.release.generation = 13; check("another Foundry only warns", L.mayStart("all").warn.some(x => /14/.test(x)) && !L.mayStart("all").refuse.length); game.release.generation = gen;
  // two tabs, two browsers
  const other = new L.Lock(); await other.take(); await refuse("another tab of this browser is running", () => {}, () => { other.release(); }, /outra aba deste navegador/);
  await refuse("another tab was running a moment ago", () => { localStorage.setItem(`${KEY}.lock`, JSON.stringify({ page: "p", tab: "t", at: Date.now() - 5000 })); }, () => { localStorage.removeItem(`${KEY}.lock`); }, /espere um minuto/);
  { localStorage.setItem(`${KEY}.lock`, JSON.stringify({ page: "p", tab: "t", at: Date.now() - 100000 })); const lk = new L.Lock(); check("a tab that died is not waited for for ever", (await lk.take()) === ""); lk.close(); }
  let odd = null; await refuse("another browser's run left its things here", async () => { odd = await Actor.create({ ...B.K.rawActor("Wolf"), _id: undefined, name: "a stranger's wolf", flags: { twod12: { liveTest: true } } }); }, async () => { check("nothing of it is deleted unasked", game.actors.has(odd.id)); await odd.delete(); }, /outra rodada.*wolf/s);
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
      P("r-results#19", t => t.check("never", true), { needs: "r-results#2" }),
      P("r-results#20", t => t.check("it stands on what #2 did, not on its answer", true), { after: "r-results#2" }),
      P("r-results#21", () => { throw null; }), P("r-results#22", () => { throw "a word"; }), P("r-results#23", t => { t.allowErrors("not a regexp"); t.check("a", false, () => { throw new Error("no detail"); }); }),
      P("r-results#24", async t => { t.check("a", true); setTimeout(() => { throw new Error("thrown by a timer"); }, 5); await t.sleep(60); }),
      P("r-results#25", async t => { t.check("a", true); t.check("the page's confirm holds nothing", window.confirm("sure?") === false); }),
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
  window.confirm = () => { throw new Error("the tab stands still"); };
  silent++; const rep = await R.run("all"); silent--; delete window.confirm;
  const is = (n, s, re = /./) => check(`#${n} is ${s}`, st(R, `r-results#${n}`) === s && (s === "PASS" || re.test(why(R, `r-results#${n}`))), R.results[`r-results#${n}`]);
  is(1, "PASS"); is(2, "FAIL", /got 3, expected 4/); is(3, "BROKE", /not found: the button \.nowhere/); is(4, "BROKE", /a card: not within 60 ms/); is(5, "FAIL", /within 60 ms/); is(6, "BROKE", /time-out/); is(7, "BROKE", /time-out/);
  check("a part that ran out of time writes nothing afterwards", zombie === "Halt", zombie); is(8, "PASS"); check("t.shared is the test's", ranAfter === 1);
  is(9, "BROKE", /no check/); is(10, "SKIP", /Dice So Nice/); is(11, "SKIP", /freezes/); is(12, "SKIP", /needs r-results#3, which broke/); is(19, "SKIP", /needs r-results#2, which failed/); is(20, "PASS"); is(21, "BROKE", /no Error: null/); is(22, "BROKE", /a word/); is(23, "FAIL", /its detail broke/); is(24, "FAIL", /thrown by a timer/); is(25, "PASS"); is(13, "FAIL", /console: twod12 \| something broke \[system\]/); is(14, "PASS"); is(15, "PASS"); is(16, "FAIL", /nobody waits/); is(17, "PASS"); check("fresh: the test is staged anew", freshCreatures === 1, freshCreatures);
  is("17.2", "PASS"); is(18, "FAIL", /first this \(no\); then it broke: TypeError: then that/);
  check("a broken setup breaks its parts and not the other tests", st(R, "r-setup#1") === "BROKE" && /its setup: not found: the orc/.test(why(R, "r-setup#1")) && st(R, "r-tidy#1") === "PASS" && st(R, "r-after#1") === "PASS", [R.results["r-tidy#1"], R.results["r-after#1"]]);
  check("the tests work in a scene of their own, and what they make carries the flag", seen?.scene && seen.flagged && seen.region === 1, seen);
  check("a test starts from the system's defaults, not from his settings", seen?.looks === "modern" && seen.order === "strip", seen);
  check("a write to what was there before is held back, and named in the report", seen?.his === "His Durgan" && seen.inDb && hisMsg.content === "his words" && his.items.size === hisItems && B.his.name === "His scene" && /HELD BACK.*update Actor "His Durgan"/s.test(rep) && /delete ChatMessage/.test(rep), rep.split("HELD")[1]);
  asBefore("after a normal end"); check("the marks in localStorage are clean", !JSON.parse(localStorage.getItem(KEY)).dirty && !JSON.parse(localStorage.getItem(KEY)).snapshot);
  check("the report: versions, counts, a line each, the PASS ids on one line a test", /System 0\.1\.\d+, Foundry 14/.test(rep) && /(\d+) of \1 parts have a result: 10 PASS, 7 FAIL, 8 BROKE, 4 SKIP/.test(rep) && /^FAIL r-results#2: what r-results#2 checks => the AP \(got 3, expected 4\)$/m.test(rep) && /^r-results #1, #8, #20, #25, #14, #15, #17, #17\.2$/m.test(rep) && /CONSOLE ERRORS/.test(rep), rep);
  check("nothing is named as left behind", !/NOT PUT BACK/.test(rep), rep.split("NOT PUT BACK")[1]);
  // only the failed ones again: the results of the others stay
  const again = Object.values(R.results).filter(r => ["FAIL", "BROKE"].includes(r.status)).length; silent++; await R.run("failed"); silent--; check("\"Só os que falharam\" runs those alone", R.total === again && st(R, "r-results#1") === "PASS", [R.total, again]);
  clean();
}
/* ================================================================ 4. F5, or a crash, in the middle */
/** The page is gone: nothing of that run goes on, and its marks stay as they are. */
const kill = async R => { R.keeper.stop(); R.ear.stop(); R.unwatch(); clearInterval(R.lock.beat); R.lock.held = false; for (const w of [...foundry.applications.instances.values()]) await w.close(); R.lock.lost = () => true; R.panel.draw = () => R.panel.root; R.panel.root?.remove(); R.panel.root = null; delete globalThis.twod12LiveTests; };
const long = { "c-1": { parts: [P("c-1#1", t => t.check("a", true)), P("c-1#2", async t => { await t.spawn(ORC); await t.setting("look", "classic"); await t.setting("aModule.his", "changed by a test"); await t.clock(50); t.shared.there = true; globalThis.__in = true; await new Promise(() => {}); }, { timeout: 1e8 })] } };
const upTo = async rs => { globalThis.__in = false; const R = make(rs); R.run("all"); await until(() => globalThis.__in); await pause(60); return R; };
{
  const rs = { "c-1": { parts: [P("c-1#1", t => t.check("a", true)), P("c-1#2", async t => { await t.spawn(ORC); await t.spawn(DUR); await t.combat(); await t.look("classic"); await t.theme("light"); await t.setting("core.rollMode", "blindroll"); await t.clock(50); await game.user.setFlag("twod12", "newOne", 1); t.shared.there = true; await new Promise(() => {}); }, { timeout: 1e8 }), P("c-1#3", t => t.check("c", true))] }, "c-2": { parts: [P("c-2#1", t => t.check("d", true))] } };
  const R = make(rs); R.run("all"); await until(() => game.settings.get("core", "rollMode") === "blindroll" && game.user.flags.twod12.newOne); await pause(100);
  await kill(R);
  check("in the middle the world is the tests'", state() !== before.state && place() !== before.place && world() !== before.world);
  const N = await (async () => { const r = await L.start({ recipes: rs, built: "smoke" }); return r; })();
  asBefore("after a crash, at the next start");
  check("the part it was in is BROKE, the ones done are kept", st(N, "c-1#2") === "BROKE" && /reloaded, or stopped answering/.test(why(N, "c-1#2")) && st(N, "c-1#1") === "PASS", N.results);
  check("the panel offers to go on", /Continuar de onde parou \(2 de 4\)/.test(btn("resume")?.textContent ?? ""), words());
  press("resume"); await until(() => btn("copy")); check("and it goes on with the rest", st(N, "c-1#3") === "PASS" && st(N, "c-2#1") === "PASS" && Object.keys(N.results).length === 4 && st(N, "c-1#2") === "BROKE", N.results); asBefore("after going on"); clean();
}
{
  // he played on after a crash, and presses the macro days later: what he changed since stays, and he is asked before anything is deleted
  await kill(await upTo(long)); const s = JSON.parse(localStorage.getItem(KEY)); localStorage.setItem(KEY, JSON.stringify({ ...s, at: Date.now() - 3 * 86400000 }));
  await game.settings.set("twod12", "look", "modern"); await game.settings.set("twod12", "turnOrder", "strip"); await game.time.set(90000); await game.settings.set("aModule", "his", "set by him later");
  const R = await L.start({ recipes: long, built: "smoke" }); check("a run cut short long ago: it asks first, and names what it would delete", /interrompida em.*Orc Warrior/s.test(words()) && game.actors.size === 2, words()); press("mend"); await until(() => btn("all"));
  check("what he changed since stays: the clock, a setting that a test had changed too", game.time.worldTime === 90000 && game.settings.get("aModule", "his") === "set by him later" && /Você mudou isto/.test(words()), [game.time.worldTime, game.settings.get("aModule", "his"), words()]); check("the tests' things are gone", game.actors.size === 1 && game.scenes.size === 1, R.leftBehind);
  await game.time.set(1000); await game.settings.set("aModule", "his", "kept by him"); await game.settings.set("twod12", "look", "classic"); await game.settings.set("twod12", "turnOrder", "tab"); asBefore("then"); clean();
}
{
  // the crash was another browser's: this one knows of it only by what is in the world
  { const R = await upTo(long); await pause(600); await kill(R); } const { look } = { look: game.settings.get("twod12", "look") }; clean(); await L.start({ recipes: long, built: "smoke" }); check("another browser's leftovers: said, not touched", /outra rodada/.test(words()) && game.actors.size === 2 && look === "classic", words());
  press("sweep"); await until(() => btn("all")); const scope = k => game.settings.settings.get(k)?.scope === "world"; check("on his word they go, and the world's own settings and clock come back", game.actors.size === 1 && game.scenes.size === 1 && game.time.worldTime === 1000 && scope("aModule.his") && /changed by a test|kept by him/.test(game.settings.get("aModule", "his")), [game.actors.size, game.scenes.size, game.time.worldTime, game.settings.get("aModule", "his")]);
  for (const [k, v] of Object.entries(JSON.parse(before.state).s)) { const [a, ...b] = k.split("."); if (JSON.stringify(game.settings.get(a, b.join("."))) !== JSON.stringify(v)) await game.settings.set(a, b.join("."), v); } canvas.pan(JSON.parse(before.place).length ? { x: 321, y: 654, scale: 0.9 } : {}); localStorage.setItem("twod12.hideFold", '["his"]'); asBefore("then"); clean();
}
{
  // a tab that slept while another one took over touches nothing more
  const R = await upTo({ ...long, "c-9": { parts: [P("c-9#1", t => t.check("never", true))] } }), n = game.actors.size; localStorage.setItem(`${KEY}.lock`, JSON.stringify({ page: "other", tab: "other", at: Date.now() })); R.halt = "test"; R.halt = ""; R.stop("x"); await until(() => !R.running, 30000);
  check("a tab that lost its place stops, deletes nothing and puts nothing back", game.actors.size === n && !R.results["c-9#1"] && JSON.parse(localStorage.getItem(KEY)).dirty && /Outra aba assumiu/.test(words()), [n, game.actors.size, words()]);
  localStorage.removeItem(`${KEY}.lock`); await kill(R); await L.start({ recipes: long, built: "smoke" }); await until(() => btn("all")); asBefore("after the other tab put things back"); clean();
}
{
  // a setting that will not go back is remembered until it does; the next run doesn't take the tests' value for his
  const R = make({ "s-1": { parts: [P("s-1#1", async t => { await t.setting("look", "modern"); t.check("a", true); })] } }), set = game.settings.set; let shut = false; game.settings.set = async function (a, k, v, ...o) { if (shut && k === "look" && v === "classic") throw new Error("the server said no"); return set.call(this, a, k, v, ...o); };
  shut = true; await R.run("all"); check("a setting that could not be put back is named, and its old value is kept", /NOT PUT BACK.*twod12\.look/s.test(R.last) && JSON.parse(localStorage.getItem(KEY)).snapshot?.settings["twod12.look"] === "classic", R.last); await R.run("all"); check("a second run still knows his value", JSON.parse(localStorage.getItem(KEY)).snapshot?.settings["twod12.look"] === "classic");
  shut = false; await L.start({ recipes: {}, built: "smoke" }); await until(() => btn("all")); asBefore("once the server takes it"); game.settings.set = set; clean();
}
{
  // whatever breaks between two tests, the next ones run
  let n = 0; const ok = id => ({ [id]: { parts: [P(`${id}#1`, t => { n++; t.check("a", true); })] } });
  const R = make({ ...ok("j-1"), "j-2": { parts: [P("j-2#1", async t => { t.check("a", true); await R.keeper.allow(() => canvas.scene.delete()); })] }, ...ok("j-3"), "j-4": { parts: [P("j-4#1", async t => { await t.spawn(ORC); R.home0 = R.home; R.home = async () => { R.home = R.home0; throw new Error("the map is gone"); }; t.check("a", true); })] }, ...ok("j-5"), ...ok("j-6"),
    "j-7": { parts: [P("j-7#1", async t => { t.check("a", true); const w = new foundry.applications.api.ApplicationV2({ id: "stuck", window: { title: "x" } }); await w.render({ force: true }); const real = w.close; w.close = () => new Promise(() => {}); setTimeout(() => { w.close = real; w.close(); }, 4000); })] }, ...ok("j-8"),
    "j-9": { parts: [P("j-9#1", async t => { t.check("a", true); setTimeout(() => { throw new Error("late"); }, 200); Promise.reject(null); await null; })] }, ...ok("j-10") }); silent++; await R.run("all"); silent--;
  check("the tests' scene deleted under it, the map lost, a window that never closes, errors out of nowhere: the run goes on", n === 5 && st(R, "j-5#1") === "BROKE" && /between the tests: the map is gone/.test(why(R, "j-5#1")) && ["j-1", "j-3", "j-6", "j-8", "j-10"].every(k => st(R, `${k}#1`) === "PASS"), R.results); asBefore("after all that"); clean();
}
{
  // one test never leaks into the next
  const open = []; const R = make({ "l-1": { async setup(t) { await t.spawn(DUR, { name: "Durgan" }); await t.spawn(ORC, { name: "Orc" }); await t.combat(["Durgan", "Orc"]); }, parts: [P("l-1#1", async t => { t.check("a fight with a PC", t.fight.started); const PB = await t.system("pickbar"); PB.pickBar({ icon: "x", text: "<b>Who?</b> pick", options: [{ id: "a", label: "A" }] }); await t.until(() => t.$(".twod12-linebar"), { what: "the bar" }); const w = new foundry.applications.api.ApplicationV2({ id: "left-open", window: { title: "left open" } }); await w.render({ force: true }); })] },
    "l-2": { parts: [P("l-2#1", async t => { for (let i = 0; i < 20; i++) { open.push(...[...foundry.applications.instances.values()].map(x => x.title)); if (document.querySelector(".twod12-linebar")) open.push("a bar"); await t.sleep(60); } t.equal("nothing of the test before is open, now or a moment later", open, []); })] } }); await R.run("all"); check("the question at the fight's end, a bar on the map and a window left open are gone before the next test", st(R, "l-2#1") === "PASS" && st(R, "l-1#1") === "PASS", R.results); asBefore("after them"); clean();
  // his own archive of fights, which the system writes at each fight's end
}
{
  // a setting that nobody foresaw, changed by the system or by a click; the checklist's answers; his User
  const R = make({ "w-1": { parts: [P("w-1#1", async t => { await game.settings.set("aModule", "his", "changed by a click"); await game.settings.set("twod12", "testResults", { gone: 1 }); t.check("the checklist's answers are not written", game.settings.get("twod12", "testResults")["n1#1"]); t.check("his other fight can't be changed", Hooks.call("preUpdateCombat", hisFight, { round: 3 }, {}, "gm") === false && Hooks.call("preUpdateUser", game.user, { character: "x" }, {}, "gm") === false && Hooks.call("preUpdateUser", game.user, { "flags.twod12.a": 1 }, {}, "gm") !== false); })] } }); await R.run("all"); check("a setting of a module that a test changed comes back too", st(R, "w-1#1") === "PASS" && game.settings.get("aModule", "his") === "kept by him" && /HELD BACK.*write the setting twod12\.testResults/s.test(R.last), [R.results, game.settings.get("aModule", "his")]); asBefore("after it"); clean();
}
{
  // the same world open in another window, where he goes on with his own game while the tests run here: what he makes and changes there is his
  const seen = {}, R = make({ "d-1": { parts: [P("d-1#1", async t => {
    await t.spawn(ORC); await t.setting("aModule.his", "changed by a test"); const a = new B.K.MiniActor({ ...B.K.rawActor("Wolf"), _id: "hisOtherWolf0000", name: "made in his other window" }); a.flags = {}; game.actors.set(a.id, a); Hooks.callAll("createActor", a, {}, game.user.id); seen.a = a;
    B.elsewhere("aModule", "his", "his new value"); game.time.worldTime += 30; Hooks.callAll("updateWorldTime", game.time.worldTime, 30, {}, game.user.id); await t.clock(600); t.check("a", true); })] }, "d-2": { parts: [P("d-2#1", t => t.check("a", true))] } }); await R.run("all");
  check("another window's new actor is not deleted, its setting and its clock are not turned back", game.actors.get("hisOtherWolf0000") === seen.a && game.settings.get("aModule", "his") === "his new value" && game.time.worldTime === 1030 && st(R, "d-2#1") === "PASS" && /LEFT AS THEY ARE[^]*aModule\.his/.test(R.last), [game.actors.size, game.settings.get("aModule", "his"), game.time.worldTime, R.last]);
  game.actors.delete("hisOtherWolf0000"); await game.settings.set("aModule", "his", "kept by him"); await game.time.set(1000); asBefore("then"); clean();
}
{
  // a crash in one GM's session, the next start in another's, in the same browser: the first one's flags are not written on the second
  await kill(await upTo(long)); const me = game.user.id, f = JSON.stringify(game.user.flags), s = JSON.parse(localStorage.getItem(KEY)); s.user = "anotherGM"; s.snapshot.flags = { twod12: { theirs: 1 } }; localStorage.setItem(KEY, JSON.stringify(s)); await L.start({ recipes: long, built: "smoke" }); await until(() => btn("all")); check("one GM's flags are never written on another's user", JSON.stringify(game.user.flags) === f && me === game.user.id, game.user.flags); asBefore("then"); clean();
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
  // the parts that passed in an earlier report of his (passed.json) are left out; what a part left in stands on is staged first; two buttons still reach them
  { let ran = []; const Pd = (c, o = {}) => P(c, t => { ran.push(c); t.check("a", true); }, o), rs2 = { "z-1": { parts: [Pd("z-1#1"), Pd("z-1#2", { after: "z-1#1" })] }, "z-2": { parts: [Pd("z-2#1"), Pd("z-2#1", { kind: "look", question: "Ficou bom?" })] } }, Z = make(rs2, () => ({ answer: "ok" }), { "z-1": ["#1"], "z-2": ["#1", "#1 look"] });
    check("the first screen counts what is left, and says how many are left out", /^.*1 partes rodam sozinhas, 0 pedem o seu olho/s.test(words()) && /As 3 que já passaram ficam de fora/.test(words()) && words().includes("Repetir até as que passaram"), words());
    await Z.run("all"); check("Rodar tudo runs only what hasn't passed; what it stands on is done again, uncounted", Object.keys(Z.results).join() === "z-1#2" && ran.join() === "z-1#1,z-1#2" && /LEFT OUT, PASSED IN AN EARLIER REPORT \(3\)/.test(Z.last) && !/NOT RUN/.test(Z.last), [Z.results, ran, Z.last]);
    ran = []; await Z.run("one", { test: "z-2" }); check("Rodar um teste runs a test that passed too", ran.join() === "z-2#1,z-2#1", ran); await Z.run("every"); check("and so does the button that repeats everything", Object.keys(Z.results).length === 4, Z.results);
    check("a key that is no part is named", make(rs2, null, { "z-9": ["#1"] }).book.wrong.some(x => /z-9#1 is no part/.test(x)), null); }
  // a wait's words can be read at its end; a Reaction left waiting in the window is skipped, and the notes say so
  { let n = 0; const W = make({ "y-1": { parts: [P("y-1#1", async t => { await t.until(() => { n++; return false; }, { timeout: 60, what: () => `words read after ${n > 0 ? "looking" : "nothing"}` }); })] },
      "y-2": { parts: [P("y-2#1", async t => { const s = document.createElement("div"), b = document.createElement("button"); s.id = "twod12-stack"; b.dataset.stAct = "skipAll"; b.textContent = "Skip the rest"; let gone = false; b.addEventListener("click", () => { gone = true; }); s.append(b); document.body.append(s); t.onCleanup(() => s.remove()); await t.afterReactions(() => gone, { what: "the damage", quiet: 80, timeout: 3000 }); t.check("it came", gone); })] } }); await W.run("all");
    check("until's words are read at the end", /words read after looking: not within 60 ms/.test(W.results["y-1#1"].detail), W.results["y-1#1"]); check("a Reaction left waiting is skipped, and noted", st(W, "y-2#1") === "PASS" && /pressed "Skip the rest"/.test((W.results["y-2#1"].notes ?? []).join()), W.results["y-2#1"]); }
  // the macro pressed in a second tab while this one runs
  { const R1 = await upTo(long), was = [state(), world()].join(), own = globalThis.twod12LiveTests; delete globalThis.twod12LiveTests; const R2 = await L.start({ recipes: long, built: "smoke" }); check("a second tab doesn't touch a run that goes on", R2.panel.root.textContent.includes("já estão rodando em outra aba") && [state(), world()].join() === was && JSON.parse(localStorage.getItem(KEY)).dirty && R1.running, R2.panel.root.textContent); R2.panel.close(); globalThis.twod12LiveTests = own; R1.stop(); await until(() => !R1.running, 30000); asBefore("and the first ends as ever"); clean(); }
  // a part that skips its rest keeps what it already found red
  { const S = make({ "s-1": { parts: [P("s-1#1", t => { t.check("a", false); t.skip("the rest needs more"); }), P("s-1#2", t => { t.check("a", true); t.skip("the rest needs more"); })] } }); await S.run("all"); check("a red check before a skip is a FAIL, a green one a SKIP", st(S, "s-1#1") === "FAIL" && st(S, "s-1#2") === "SKIP", S.results); clean(); }
  // somebody comes in between two tests
  const Q = make({ "q-1": { parts: [P("q-1#1", t => { game.users.push(p1); t.check("a", true); })] }, "q-2": { parts: [P("q-2#1", t => t.check("a", true))] } }); await Q.run("all"); check("somebody who connects stops it before the next test", /stopped by itself/.test(Q.last) && !Q.results["q-2#1"], Q.last); game.users.pop(); asBefore("after that"); clean();
}
/* ================================================================ 6. t, on the bench */
{
  const need = {}, R = make({
    "t-kept": { async setup(t) { t.shared.step = async n => { await t.sleep(5); t.check(`a helper of the setup, in part ${n}`, true); return t.claim; }; }, parts: [
      P("t-kept#1", async t => { t.shared.again = () => t.check("a helper of part 1", true); t.equal("the claim is the running part's", await t.shared.step(1), "t-kept#1"); }), P("t-kept#2", async t => { t.equal("still", await t.shared.step(2), "t-kept#2"); t.shared.again(); t.onCleanup(async () => { await t.sleep(5); need.cleaned = t.$("#board")?.id; t.check("a check in a cleanup counts for nothing", false); }); }) ] },
    "t-ink": { parts: [P("t-ink#1", async t => { const e = document.createElement("div"); e.innerHTML = '<p style="background-image: linear-gradient(to right, rgb(0, 0, 0) 0%, rgb(120, 120, 120) 100%)"><b style="color: rgb(255,255,255); text-transform: uppercase">Word</b></p><p style="background-color: rgb(255,255,255); background-image: linear-gradient(rgb(0,0,0), rgb(0,0,0)); background-size: 100% 1px; background-repeat: no-repeat"><i style="color: rgb(0,0,0)">line</i></p><p style="background-color: rgb(255,255,255); background-image: url(&quot;x.png&quot;)"><u style="color: rgb(0,0,0)">pic</u></p>'; document.body.append(e); t.onCleanup(() => e.remove());
      const c = t.contrast(e.querySelector("b")); t.check("a gradient counts with its worst color", c.solid && c.gradient && Math.abs(c.ratio - 4.42) < 0.05 && c.best === 21 && c.background === "#787878", c); t.equal("a thin line is no ground", t.contrast(e.querySelector("i")).ratio, 21); t.check("a picture is said", t.contrast(e.querySelector("u")).picture); t.readable("the word on a picture", e.querySelector("u")); t.equal("text() is the words as written", t.text(e.querySelector("b")), "Word"); })] },
    "t-roll": { async setup(t) { await t.spawn(DUR, { name: "Durgan", col: 8, row: 8 }); await t.spawn(ORC, { name: "Orc", col: 9, row: 8, hostile: true }); }, parts: [
      P("t-roll#1", async t => { const c = await t.combat(null, { begin: false, init: false }); t.equal("nobody has rolled", c.turns.map(x => x.initiative ?? null), [null, null]); }),
      P("t-roll#2", async t => { await t.combat(null, { order: ["Orc", "Durgan"], exact: true }); const C = await t.system("combat"), P1 = await t.system("places"); t.equal("exact: the order, and no empty places", [t.fight.turns.map(x => x.name), t.fight.turns.map(x => P1.placeOf(x)), C.swapEmpties(t.fight, t.who("Orc").combatant).length], [["Orc", "Durgan"], [2, 1], 0]); }, { fresh: true }),
      P("t-roll#3", async t => { await t.combat(null, { order: ["Durgan", "Orc"] }); await t.target("Orc"); const m = await t.use("Durgan", "Basic Attack", { tier: 4 }); t.check("a Critical, with or without its line on the card", m.msg?.getFlag("twod12", "cc")?.rows?.some(r => r.crit || r.tier === 4 || r.result?.crit), m.msg?.getFlag("twod12", "cc")?.rows); }, { fresh: true }) ] },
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
      P("t-play#4", async t => { const w = await t.weapon("Durgan", "Dirk"); t.check("weapon", w.system.wielded && [...t.who("Durgan").actor.items].filter(i => i.type === "weapon" && i.system.wielded).length === 1); await t.health("Durgan", { bloodied: true }); t.check("health", t.who("Durgan").actor.system.bloodied !== false && t.who("Durgan").actor.system.damage.bodyLethal > 0); const s = await t.sheet("Durgan", { tab: "effects" }); t.check("sheet and its tab", t.$("[data-tab-target=effects]", s).classList.contains("active")); await t.closeWindow(/Durgan/); t.check("closed", !t.windowOf(/Durgan/)); const o = { f: x => x + 1 }, l = t.record(o, "f"); o.f(1); t.equal("record", l.calls.map(c => [c.args, c.value]), [[[1], 2]]); need.o = o; const k = t.hooks("updateActor", a => a[0].name); await t.health("Orc", { vigor: 1 }); t.equal("hooks", k[0]?.args, "Orc"); const m = await t.sample(() => 1, 100); t.check("sample", m.length > 3 && m.every(x => x.value === 1)); const two = await t.spawn(ORC, { of: "Orc", col: 12, row: 12 }); ui.notifications.warn("No line of effect."); t.equal("notices", t.notices().at(-1), "warn: No line of effect."); t.check("a second token of one actor", two.world === t.who("Orc").world && two.name === "Orc 2", two.name); }) ] },
    "t-squad": { async setup(t) { await t.spawn(DUR, { name: "Durgan", col: 8, row: 8 }); for (const n of [1, 2]) await t.spawn("Ash Acolyte", { name: `Acolyte ${n}`, col: 9 + n, row: 8 }); }, parts: [P("t-squad#1", async t => { const c = await t.combat(null, { init: { Durgan: 20, "Acolyte 1": 15, "Acolyte 2": 15 }, begin: false }); const [a1, a2] = c.turns.filter(x => /Acolyte/.test(x.name)); await c.updateEmbeddedDocuments("Combatant", [{ _id: a2.id, "flags.twod12.init": { squad: a1.id } }]); await c.startCombat(); let asked = 0; const id = setInterval(() => { if (document.querySelector(".squadpick")) asked++; }, 10); const had = []; for (let i = 0; i < 3; i++) had.push((await t.endTurn()).name); clearInterval(id); t.equal("the turns go on past the squad's question", had.sort(), ["Acolyte 1", "Acolyte 2", "Durgan"]); t.check("the question was up", asked > 0); }) ] }
  });
  silent++; await R.run("all"); silent--; for (const [k, r] of Object.entries(R.results)) check(`t: ${k}`, r.status === "PASS", r); check("what a part asked to have undone may still use its t", need.cleaned === "board", need.cleaned); check("a picture behind the words is in the notes", /t-ink#1: .*a picture lies behind/.test(R.last), R.last); check("a watched function is itself again", need.o && /x \+ 1/.test(String(need.o.f))); check("the fallback of a drag is in the report", /t-map#3: .*moved by TokenDocument#move/.test(R.last), R.last); asBefore("after them"); clean();
}
/* ================================================================ 7. a long report, a full storage, the build, the macro */
{
  const many = {}; for (let i = 0; i < 60; i++) many[`long-${i}`] = { parts: [1, 2, 3, 4].map(n => P(`long-${i}#${n}`, () => {})) };
  const R = new L.Runner({ recipes: many, panel: make({}).panel }); R.mode = "all"; R.started = Date.now(); for (const p of R.book.byKey.values()) R.results[p.key] = { status: "FAIL", detail: `${p.key.replace(/\d/g, d => "abcdefghij"[d])} ${"x".repeat(800)}` };   // each its own reason: equal ones would be said once
   check("the report stays under 20,000 characters", R.report().length <= 20000 && R.report().length > 10000, R.report().length);
  for (const p of R.book.byKey.values()) { const n = Number(p.key.split("-")[1].split("#")[0]); R.results[p.key] = n % 3 ? { status: "FAIL", detail: "x", why: ["the HUD's row: not within 900 ms", `its own ${p.key.replace(/\d/g, d => "abcdefghij"[d])}`] } : { status: "BROKE", detail: `not found: the HUD after ${n} ms` }; }
  { const r = R.report(), all = [...R.book.byKey.keys()]; check("a reason that many parts share is said once, with their ids", /\[C1\] FAIL, in 160 parts: the HUD's row/.test(r) && /\[C2\] BROKE, in 80 parts: not found: the HUD after/.test(r) && r.match(/not found: the HUD/g).length === 1 && all.every(k => { const [id, n] = k.split("#"); return new RegExp(`${id} [^;\\n]*#${n}|${id}#${n}:`).test(r); }) && r.length <= 20000, r); }
  const G = L.guess(async t => { await t.sleep(1000); await t.spawn("x"); await helperOfMine(t); }); check("the guess of a part's time counts its sleeps and its steps", G > 1300 && G < 2500, G); check("the first screen says how long it takes", /levam cerca de \d+ minutos?/.test((make(many), words())), words());
  const set = localStorage.setItem; localStorage.setItem = () => { throw new Error("full"); }; const F = make({ "f-1": { parts: [P("f-1#1", t => t.check("a", true))] } }); const r = await F.run("all"); localStorage.setItem = set; L.store("lock").clear(); check("with no room to keep his settings it doesn't start", r === null && /armazenamento cheio/.test(words())); asBefore("after that"); clean();
  check("recipes with a mistake are named", L.readRecipes({ "a": { parts: [{ claim: "b#1", text: "x", run() {} }, { claim: "a#2", run() {} }, { claim: "a#3", text: "x", kind: "eye", run() {} }, { claim: "a#4", text: "x", needs: "a#9", run() {} }] } }).wrong.length === 4);
  { let ok = ""; try { ok = execFileSync(process.execPath, [path.join(here, "build.mjs"), "--check"], { encoding: "utf8" }); } catch (e) { ok = `${e.stdout}${e.stderr}`; } log(`NOTE ${ok.trim().slice(0, 160)}`); } check("the build imports nothing by itself", !/^\s*import\s*[\w{*"']/m.test(fs.readFileSync(DIST, "utf8")));
  // the macro as Foundry runs it (an async function); node can't import a Blob's address, so the bench hands it a data: one
  const src = fs.readFileSync(path.join(here, "macro.js"), "utf8"), Fn = Object.getPrototypeOf(async () => {}).constructor, dist = fs.readFileSync(DIST, "utf8"), said = [], asked = []; ui.notifications.error = m => said.push(m); globalThis.twod12LiveTests?.runner.panel.close();
  const url = globalThis.URL.createObjectURL; let text = ""; const blob = globalThis.Blob; globalThis.Blob = class { constructor(p) { text = p.join(""); } }; URL.createObjectURL = () => `data:text/javascript;base64,${Buffer.from(text).toString("base64")}`; const f = globalThis.fetch;
  globalThis.fetch = async (u, o) => ({ ok: /raw\.githubusercontent\.com\/LucD20\/2d12\/main\/foundry\/live-tests\/dist\/2d12-live-tests\.js$/.test(u) && o.cache === "no-store", status: 200, text: async () => dist });
  await new Fn(src)(); check("the macro fetches the dist and opens the panel", !!btn("all") && !said.length, said); globalThis.twod12LiveTests.runner.panel.close();
  // GitHub can't be reached: he gives the file himself
  let answers = []; const DV = foundry.applications.api.DialogV2; foundry.applications.api.DialogV2 = { wait: async o => { asked.push(o.content.textContent); const a = answers.shift(), b = o.buttons.find(x => x.action === a?.press); return b ? b.callback({}, { form: { elements: { file: { files: a.file ? [{ text: async () => a.file }] : [] }, text: { value: a.text ?? "" } } } }) : null; } };
  globalThis.fetch = async () => ({ ok: false, status: 404 }); silent++; answers = [null]; await new Fn(src)(); check("and says it when it can't, and how to go on", /404/.test(said[0] ?? "") && /Download raw file/.test(asked[0]) && !btn("all"), said); answers = [{ press: "go", text: "<html>" }, { press: "again" }, { press: "go", file: dist }]; said.length = 0; await new Fn(src)(); silent--; check("half a file, or another one, is refused; the whole one opens the panel", said.length === 3 && /não é o arquivo inteiro/.test(said[1]) && !!btn("all"), said); foundry.applications.api.DialogV2 = DV; check("no secret in the macro", !/ghp_|github_pat|token|Authorization/i.test(src)); globalThis.fetch = f; globalThis.Blob = blob; URL.createObjectURL = url; globalThis.twod12LiveTests?.runner.panel.close(); clean();
}
/* ================================================================ 8. the example recipes, on the system's own code */
{ const R = make((await from("recipes-demo.mjs")).default, () => ({ answer: "ok" })); silent++; await R.run("all"); silent--; for (const [k, r] of Object.entries(R.results)) check(`demo: ${k}`, r.status === "PASS", r); asBefore("after the demos"); clean(); }
log(`\n${oks} ok, ${fails} failed`);
process.exit(fails ? 1 : 0);
