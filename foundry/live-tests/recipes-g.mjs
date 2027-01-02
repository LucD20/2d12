// Group G's recipes: the first sign in window and its switches by hand. How one is written: README.md, "Writing a recipe".
const F = "twod12", AVE = "Aveline (level 1)", DUR2 = "Durgan (level 2)", KAE = "Kaela (level 1)", TOB = "Tobin (level 1)", ORC = "Orc Warrior";
const onBench = () => /a stand-in/.test(game.version), dress = async () => { if (onBench()) await (await import("./_bench-g.mjs")).dress(); };
/** An element's words, a space between two pieces, as the eye reads them. */
const words = el => { const out = [], walk = n => { for (const c of n?.childNodes ?? []) c.nodeType === 3 ? out.push(c.data) : walk(c); }; walk(el); return out.join(" ").replace(/\s+([:,.;)])/g, "$1").replace(/\s+/g, " ").trim(); };
const flag = (d, k) => d?.getFlag?.(F, k), num = v => Number(v) || 0;

/* ---------------------------------------------------------------- the first sign in window */
const FIRST = "twod12-first", first = t => t.windowOf(FIRST);
/** Shuts it, saving nothing. One that he had open before the run would answer for the test's: it opens again when the world is loaded. */
async function shut(t) { t.onCleanup(async () => { await first(t)?.close({ animate: false }); }); if (first(t)) { t.note("the first sign in window was open: it was closed with nothing saved"); await t.closeWindow(FIRST); await t.sleep(200); } }
/**
 * What the system does when the world is ready, taken from its own registration (registerFirstSignIn: Hooks.once "ready"), to be run again here: a script can't load the page anew.
 * The two settings it registers are there already, so that half is left out.
 */
async function atReady(t) {
  const FS = await t.system("firstsignin"), S = game.settings, own = Object.hasOwn(S, "register"), once = Hooks.once, reg = S.register, got = [];
  try { S.register = () => {}; try { Hooks.once = (h, f) => { if (h === "ready") got.push(f); return 0; }; } catch (e) { /* locked: found in Foundry's own list below */ }
    const had = [...(Hooks.events?.ready ?? [])]; FS.registerFirstSignIn(); if (!got.length) for (const x of [...(Hooks.events?.ready ?? [])].filter(y => !had.includes(y))) { got.push(x.fn); Hooks.off("ready", x.id); }
  } finally { try { Hooks.once = once; } catch (e) { /* locked */ } if (own) S.register = reg; else delete S.register; }
  return t.need(got.length === 1 ? got[0] : null, "what the window does when the world is ready");
}
/** The window waits for every ".pickwin" on the page, and his Encounter Builder is one (encounterbuilder.mjs) with no end of its own: it stays open, without that class while the part runs. */
function aside(t) { const his = t.$$(".pickwin"); if (!his.length) return; t.note(`left open, and not counted as a question that waits: ${his.map(w => words(w.querySelector(".window-title")) || w.id).join(", ")}`); for (const w of his) w.classList.remove("pickwin"); t.onCleanup(() => { for (const w of his) w.classList.add("pickwin"); }); }
/** Nobody has signed in here yet; the window opened as at a first load, once it is drawn. at: ms from "ready" to the window. */
async function firstLoad(t, { table = false, me = false } = {}) {
  await dress(); await shut(t); aside(t); await t.setting("signedInTable", table); await t.setting("signedInMe", me);
  const go = await atReady(t), t0 = t.now(), seen = t.appears(`#${FIRST} .sw`); Promise.resolve(go()).catch(e => console.error("twod12 | first sign in", e));
  const app = await t.window(FIRST, { timeout: 8000, fail: true, what: "the window opens by itself" }); await t.until(() => t.$(".sw", app.element), { what: "the window drawn" }); await t.sleep(400); return { app, el: app.element, at: (seen.at ?? t.now()) - t0 };
}
/** The window opened by hand (game.twod12.firstSignIn), both steps. */
async function openIt(t) { await dress(); await shut(t); t.need(game.twod12?.firstSignIn, "game.twod12.firstSignIn")(); const app = await t.window(FIRST); await t.until(() => t.$(".sw", app.element), { what: "the window drawn" }); await t.sleep(300); return app; }
const box = (t, app, key) => t.need(t.$(`input[data-sw="${key}"]`, app.element), `the switch ${key}`);
/** Presses a switch where the mouse does: on its drawn slide (the box itself is 1 px, unseen). */
async function flip(t, app, key) {
  const slide = t.need(t.$(`.fs-row[data-row="${key}"] .sw-tog i`, app.element), `the slide of ${key}`), was = box(t, app, key).checked; slide.scrollIntoView({ block: "center" }); await t.frames(2);
  const over = t.covered(slide); t.check(`nothing covers the switch ${key}`, !over, over); await t.click(slide); await t.until(() => box(t, app, key).checked !== was, { what: `the switch ${key} turned` }); await t.sleep(250);
}
/** Its loops run: loaded, playing, and new frames come. Told apart by what stands wrong. */
async function plays(t, label, list) {
  await t.until(() => list.every(v => v.readyState >= 2 && !v.paused), { timeout: 8000, soft: true }); const at = list.map(v => ({ time: v.currentTime, frames: v.getVideoPlaybackQuality?.().totalVideoFrames ?? null })); await t.sleep(900);
  list.forEach((v, i) => {
    const file = String(v.getAttribute("src")).split("/").at(-1), frames = v.getVideoPlaybackQuality?.().totalVideoFrames ?? null, run = { file, readyState: v.readyState, width: v.videoWidth, paused: v.paused, time: [at[i].time, v.currentTime], frames: [at[i].frames, frames], error: v.error?.message ?? "" };
    t.check(`${label}: ${file} plays`, v.readyState >= 2 && v.videoWidth > 0 && !v.paused && !v.error && v.currentTime !== at[i].time && (frames === null || frames > at[i].frames) && v.loop, run); t.check(`${label}: ${file} is on the screen`, t.visible(v), () => t.box(v));
  });
}
/** A computer that asks for less motion gets the loops standing still, on purpose (firstsignin.mjs, playing): they are started by the window's own button. */
async function rolling(t, app) { const b = t.$('[data-act="pause"]', app.element); if (b && /^Play/.test(words(b))) { t.note("this computer asks for reduced motion, so the loops wait: \"Play examples\" was pressed"); await t.click(b); await t.sleep(300); } }
const next = async (t, app) => { await t.click(t.need(t.$('.sw-foot [data-act="next"]', app.element), "Next")); await t.until(() => t.$(".fs-stage", app.element), { what: "the Me step" }); await t.sleep(200); };
const lookBox = (t, app, v) => t.need(t.$(`.fs-look input[data-me-key="look"][value="${v}"]`, app.element), `the look ${v}`);
const pickLook = (t, app, v) => t.click(t.need(lookBox(t, app, v).closest("label"), `the picture of ${v}`));
/** How an area of the page is painted: the colors, borders and letters of what it holds, by piece (its tag and classes, and which of those it is). null: it isn't there. */
const LOOKS = ["color", "backgroundColor", "backgroundImage", "borderTopColor", "borderBottomColor", "borderTopWidth", "borderRadius", "boxShadow", "fontFamily"];
const paint = (t, sel) => {
  const root = t.$(sel), n = {}, out = new Map(); if (!root) return null;
  for (const e of [root, ...root.querySelectorAll("*")].filter(x => t.visible(x)).slice(0, onBench() ? 25 : 150)) { const k = `${e.localName}.${[...e.classList].join(".")}`, c = getComputedStyle(e); out.set(`${k}#${n[k] = (n[k] ?? 0) + 1}`, LOOKS.map(p => c[p]).join("|")); } return out;
};

/* its sounds */
const SOUND_ROWS = ["heroSounds", "enemySounds", "combatSfx", "rxChime"];
/** What the system's sound sends to the speakers, measured: loud() is the highest swing of the last 40 ms. SKIP when this browser lets no sound out. */
async function tap(t) {
  if (typeof AudioNode === "undefined") t.skip("this browser has no web audio");
  if (game.settings.settings.has("core.globalInterfaceVolume") && !(num(await t.setting("core.globalInterfaceVolume")) > 0)) { await t.setting("core.globalInterfaceVolume", 0.5); t.note("Foundry's Interface volume was at 0: at half while this part ran"); }
  const ctx = t.need((await t.system("rollaudio")).sharedAudioContext(), "the system's audio"); if (ctx.state !== "running") { try { ctx.resume?.()?.catch?.(() => {}); } catch (e) { /* asked below */ } await t.until(() => ctx.state === "running", { timeout: 1500, soft: true }); }
  if (ctx.state !== "running") t.skip(`the browser keeps the sound off (${ctx.state}): click anywhere on the page, then run this test again`);
  const an = ctx.createAnalyser(), P = AudioNode.prototype, real = P.connect, buf = new Float32Array(2048); an.fftSize = 2048;
  P.connect = function (to, ...a) { const r = real.call(this, to, ...a); if (to === ctx.destination) try { real.call(this, an); } catch (e) { /* only a measure */ } return r; }; t.onCleanup(() => { P.connect = real; });
  return { loud() { an.getFloatTimeDomainData(buf); let m = 0; for (const x of buf) m = Math.max(m, Math.abs(x)); return m; } };
}
/** Every Play button of the four sound settings, one after another: [{ play, key, top (the loudest), lit (the button shone), ms }]. on: () => false stops it. */
async function pressPlays(t, app, sound, on = () => true) {
  const out = [];
  for (const key of SOUND_ROWS) {
    if (!on()) return out; await t.click(t.need(t.$(`[data-me="${key}"]`, app.element), `the setting ${key} in the list`)); await t.until(() => t.$(`.fs-merow.on[data-me="${key}"]`, app.element) && t.$(".fs-stage [data-play]", app.element), { what: `the Play buttons of ${key}` });
    for (const play of t.$$(".fs-stage [data-play]", app.element).map(b => b.dataset.play)) {
      if (!on()) return out; const b = () => t.$(`.fs-stage [data-play="${play}"]`, app.element), t0 = t.now(), r = { play, key, top: 0, lit: false, ms: 0 }; await t.sleep(250); await t.click(t.need(b(), `the button ${play}`)); r.lit = !!b()?.classList.contains("playing");
      while (b()?.classList.contains("playing") && t.now() - t0 < 12000) { r.top = Math.max(r.top, sound?.loud() ?? 0); await t.frames(1); }
      r.ms = Math.round(t.now() - t0); out.push(r);
    }
  }
  return out;
}

/* ---------------------------------------------------------------- what waits for a click */
const chips = el => [...(el?.querySelectorAll('[data-twod12="byHand"]') ?? [])], CHECK = '.fa-check[aria-label="given"]';
/** The lines with something to click, or already given, as the chat shows them, in their order: [{ msg, el, line, words, chips, given }]. */
function waiting(t, since) {
  return t.messages(since).flatMap(msg => { const el = t.cardEl(msg); return el ? t.$$(".follow .fl-line, .sysline", el).filter(l => chips(l).length || l.querySelector(CHECK)).map(line => ({ msg, el, line, words: words(line), chips: chips(line), given: line.querySelectorAll(CHECK).length })) : []; });
}
const waits = (t, since, ask, what) => t.until(() => waiting(t, since).find(ask) ?? null, { what, fail: true, timeout: 8000 });
/** Two presses on a chip with nothing between them, as a double click gives them. */
async function twice(t, chip) { const a = t.click(chip), b = t.click(chip, { force: true, detail: 2 }); await Promise.all([a, b]); await t.sleep(900); }
/** A line that waits is easy to see and to press: on the screen, readable, whole. */
function plainToSee(t, label, w) { w.chips[0]?.scrollIntoView({ block: "center" }); for (const c of w.chips) { const over = t.covered(c); t.check(`${label}: nothing covers "${words(c)}"`, !over, over); } t.readable(label, w.line); if (w.chips[0]) t.readable(`${label}, its chip`, w.chips[0]); t.equal(`${label}: nothing is cut`, t.cutText(w.line), []); }
const fxOf = (h, name) => [...h.actor.effects].filter(e => e.name.startsWith(name)), fxNames = h => [...h.actor.effects].map(e => e.name), hurt = h => num(h.actor.system.totalDamage);
/** The HUD's word for the state of the creature that is selected ("Bloodied", "Down"), "" when it says none. */
const hudTag = async (t, who) => { await t.select(who); await t.until(t.hudEl, { what: "the HUD" }); await t.sleep(500); const e = t.$$("#twod12-hud .hb-tag").filter(x => !/Guard/.test(words(x)))[0]; return { el: e ?? null, says: e ? words(e) : "" }; };
/** The words the system writes on a token (its ribbon). */
const ribbon = (t, who) => t.tokenDraw(who).filter(d => d.text && d.visible).map(d => d.text);
/** The Token HUD of a creature with its status palette open: Foundry's own; the system groups its palette. */
async function palette(t, who) {
  const hud = t.need(canvas.hud?.token, "Foundry's Token HUD (canvas.hud.token)"); await hud.bind(t.who(who).token); const el = await t.until(() => hud.rendered && hud.element, { what: "the Token HUD" }); hud.togglePalette?.("effects", true); t.onCleanup(() => hud.close({ animate: false }));
  return t.until(() => el.querySelector("[data-status-row]") && el, { what: "the status palette in groups" });
}
/** A card's button in the chat, pressed once it is there. */
const press = async (t, msg, sel, what) => t.click(await t.until(() => { const c = t.cardEl(msg); return c && t.$$(sel, c)[0]; }, { what: `${what} on the card`, timeout: 6000 }));
/** The Damage button of a roll's card, its window's Roll; the message that holds the damage, once it has landed. */
async function rollDamage(t, msg) {
  const at = t.now(), got = () => t.messages(at).find(m => flag(m, "ccDmg")) ?? (flag(msg, "ccDmg") ? msg : null); await press(t, msg, '[data-twod12="rollDamage"]', "the Damage button"); await t.until(() => got() || t.windowOf("dmgwin"), { what: "the damage window or the damage", timeout: 6000 });
  if (!got()) await t.click(t.need(t.$("[data-act=roll]", t.windowOf("dmgwin").element), "the damage window's Roll button")); const m = await t.until(got, { what: "the damage rolled", timeout: 8000 });
  await t.until(() => (flag(m, "ccDmg")?.rows ?? []).length && flag(m, "ccDmg").rows.every(r => r.applied), { what: "the damage applied by itself", timeout: 8000 }); await t.sleep(400); return m;
}
const windows = t => [...(foundry.applications.instances?.values?.() ?? [])].filter(w => w.rendered !== false && w.element?.isConnected && /pw-down|pickwin/.test(w.element.className)).map(w => words(w.element.querySelector(".window-title")) || w.title).filter(x => !/encounter ends/i.test(x));   // that one is the staging before's

export default {
  "first-sign-in": {
    parts: [
      { claim: "first-sign-in#1", text: "at a first load the window opens by itself, about 2 seconds after the world is ready, with both steps for a GM", kind: "auto", async run(t) {
        const { app, el, at } = await firstLoad(t);
        t.check("between 1.4 and 3.5 seconds after", at >= 1400 && at <= 3500, `${Math.round(at)} ms`); t.equal("the steps", t.$$(".sw-tab", el).map(words), ["Table", "Me"]); t.check("it is whole on the screen", t.inView(el), () => t.box(el));
        const over = t.covered(t.$(".sw-foot .go", el)); t.check("nothing covers its Next button", !over, over); t.equal("nothing is cut", t.cutText(t.$(".sw-foot", el)), []);
        await t.closeWindow(app);
      } },
      { claim: "first-sign-in#1", text: "while a question of the system is up (as the one about updating the sheets) it waits, then it opens", kind: "auto", async run(t) {
        await dress(); await shut(t); aside(t); await t.setting("signedInTable", false); await t.setting("signedInMe", false); const P = await t.system("pickwindow"), go = await atReady(t), mine = () => t.$$(".pickwin").find(w => /Live test/.test(words(w))) ?? null;
        // a question of the test's own, in the window class that the one about the sheets has (both are pickwindow.mjs's): whatever is pressed on it, nothing is written
        P.pickConfirm({ title: "Live test: a question", text: "The test's own question. It closes by itself, and no answer changes anything.", confirm: "OK" }).catch(() => {});
        t.onCleanup(async () => { const w = mine(); if (!w) return; await t.click(w.querySelector("[data-cancel]")); await t.until(() => first(t), { timeout: 1500, soft: true }); await first(t)?.close({ animate: false }); });
        const ask = await t.until(mine, { what: "the test's question" }); Promise.resolve(go()).catch(() => {}); await t.sleep(3200); t.check("3 seconds later the question is still up, and no window over it", ask.isConnected && t.visible(ask) && !first(t));
        await t.click(t.need(t.$("[data-cancel]", ask), "the question's Cancel")); await t.window(FIRST, { timeout: 4000, fail: true, what: "the window opens once the question is answered" });
      } },
      { claim: "first-sign-in#1", text: "the three levels' loops play", kind: "auto", async run(t) {
        const app = await openIt(t); await rolling(t, app); const list = t.$$(".fs-level video", app.element); t.equal("there are three", list.length, 3); await plays(t, "the levels", list);
        t.equal("one for each level", list.map(v => /level-(\w+?)(?:-classic)?\.webm$/.exec(v.getAttribute("src"))?.[1]), ["full", "partial", "none"]);
      } },
      { claim: "first-sign-in#1", text: "the level picked is the one of the settings the world has", kind: "auto", timeout: 60000, async run(t) {
        const A = await t.system("autolevel"); await dress(); await shut(t);
        for (const id of ["partial", "none", "full"]) {
          for (const [k, v] of Object.entries(A.LEVELS.find(l => l.id === id).set)) await t.setting(k, v);
          const app = await openIt(t); t.equal(`the world on ${id}: the round button`, t.$$('input[name="fs-level"]', app.element).filter(x => x.checked).map(x => x.value), [id]);
          t.equal(`the world on ${id}: its switches`, t.$$("input[data-sw]", app.element).filter(x => x.checked).map(x => x.dataset.sw).sort(), Object.entries(A.LEVELS.find(l => l.id === id).set).filter(e => e[1]).map(e => e[0]).sort()); await t.closeWindow(app); await t.sleep(150);
        }
      } },
      { claim: "first-sign-in#2", text: "AP off, then Movement off: the example at the right is that switch's, on its Off side, and plays; \"2 changed\" stands above the list", kind: "auto", timeout: 45000, async run(t) {
        const app = await openIt(t), S = await t.system("firstsignin"), el = app.element; await rolling(t, app);
        for (const [key, name, n] of [["autoAp", "AP", 1], ["autoMovement", "Movement", 2]]) {
          await flip(t, app, key); const ex = t.need(t.$(".fs-ex", el), "the example"), s = S.SWITCHES.flatMap(g => g.list).find(x => x.key === key), v = t.need(t.$("video", ex), "its loop");
          t.equal(`${name}: the example's name`, words(t.$(".fs-h3", ex)), name); t.equal(`${name}: it shows its Off side`, t.$$(".fs-tab.on", ex).map(words), ["Off"]); t.equal(`${name}: its words`, words(t.$(".fs-cap", ex)), s.off); t.check(`${name}: its film`, new RegExp(`/${s.scene}-off(-classic)?\\.webm$`).test(v.getAttribute("src")), v.getAttribute("src"));
          await plays(t, name, [v]);
          const row = t.box(t.$(`.fs-row[data-row="${key}"]`, el)), e = t.box(v), pane = t.box(t.$(".fs-pane", el)); t.check(`${name}: the example is at the right of the switch, both in view`, e.left >= row.right - 1 && e.top >= pane.top - 1 && e.bottom <= pane.bottom + 1 && row.bottom <= pane.bottom + 1, { row, example: e, pane });
          t.equal(`${name}: the count`, words(t.$(".fs-status .sw-mark b", el)), `${n} changed`); t.equal(`${name}: only the switched rows say changed`, t.$$(".fs-row .sw-mark", el).map(m => m.closest(".fs-row").dataset.row), ["autoAp", "autoMovement"].slice(0, n));
        }
        const st = t.$(".fs-status", el), rows = t.$$(".fs-row", el); t.check("the count is above the list", t.box(st).bottom <= t.box(rows[0]).top + 1, { count: t.box(st), first: t.box(rows[0]) }); if (t.box(st).bottom < t.box(t.$(".fs-pane", el)).top) t.note("with Movement in view, the count is scrolled away above it: he has to scroll up to see \"2 changed\""); st.scrollIntoView({ block: "start" }); await t.frames(2); t.readable("the count", t.$(".sw-mark b", st));
      } },
      { claim: "first-sign-in#3", text: "Classic picked: the whole interface turns Classic at once, before anything is saved", kind: "auto", timeout: 60000, async run(t) {
        await t.spawn(AVE, { col: 8, row: 9, name: "Aveline" }); await t.select("Aveline"); await t.until(t.hudEl, { what: "the HUD" }); await t.openChat();
        const parts = { "this window": `#${FIRST}`, "the HUD": "#twod12-hud", "the scene controls": "#scene-controls", "the sidebar": "#sidebar", "the players": "#players", "the hotbar": "#hotbar" }, all = () => Object.fromEntries(Object.entries(parts).map(([k, sel]) => [k, paint(t, sel)]));
        // first the page as it is with Classic saved, with the same window at the same step: what the pick has to give
        await t.look("classic"); let app = await openIt(t); await next(t, app); await t.sleep(600); const want = all(); await t.closeWindow(app); await t.look("modern");
        app = await openIt(t); await next(t, app); t.check("the Me step starts on the look, Modern picked", lookBox(t, app, "modern").checked); await t.sleep(400); const was = all();
        const root = document.documentElement, t0 = t.now(); await pickLook(t, app, "classic"); await t.until(() => root.classList.contains("look-classic"), { what: "the page turns Classic", fail: true, timeout: 1000 }); t.check("within half a second", t.now() - t0 < 500, `${Math.round(t.now() - t0)} ms`);
        t.equal("nothing is saved yet", await t.setting("look"), "modern"); await t.sleep(600); const now = all();
        for (const k of Object.keys(parts)) {
          if (!was[k]?.size || !want[k]?.size) { t.note(`${k} (${parts[k]}) isn't on this screen`); continue; }
          const both = [...want[k].keys()].filter(x => was[k].has(x) && now[k]?.has(x)), turn = both.filter(x => was[k].get(x) !== want[k].get(x)), off = both.filter(x => now[k].get(x) !== want[k].get(x));   // off: a piece that isn't as Classic paints it
          t.check(`${k}: Classic paints it otherwise than Modern`, turn.length > 0, `${turn.length} of ${both.length} pieces`); t.check(`${k} is painted as with Classic saved`, both.length >= want[k].size * 0.8 && off.length <= both.length * 0.05, () => `${off.length} of ${both.length} pieces aren't (of ${want[k].size}): ${off.slice(0, 3).join(", ")}`);
        }
        t.check("the round button is on Classic", lookBox(t, app, "classic").checked);
      } },
      { claim: "first-sign-in#3", text: "each of the 12 Play buttons sends sound to the speakers", kind: "auto", timeout: 120000, async run(t) {
        const R = await t.system("riffs"), app = await openIt(t), sound = await tap(t), warned = t.warnings().length; await next(t, app); const got = await pressPlays(t, app, sound), sets = Object.keys(R.SOUND_SETS);
        t.equal("the buttons", got.map(x => x.play), [...sets.map(s => `${s}/heroes`), ...sets.map(s => `${s}/enemies`), "hit", "chime"]);
        for (const x of got) t.check(`${x.play}: the button lights up and sound goes out`, x.lit && x.top > 0.0005 && x.ms < 12000, x); t.equal("no recorded sound was missing", t.warnings().slice(warned).filter(w => /can't be played/.test(w.text)).map(w => w.text), []);
      } },
      { claim: "first-sign-in#3", text: "his ear hears each Play button", kind: "look", timeout: 60000, question: "Os botões Play estão tocando sozinhos. Dá para ouvir som em todos?", async run(t) {
        const app = await openIt(t); await tap(t); await next(t, app); let on = true; t.onCleanup(() => { on = false; }); (async () => { while (on) { await pressPlays(t, app, null, () => on && first(t) === app); if (first(t) !== app) return; await t.sleep(1500); } })().catch(() => {});
      } },
      { claim: "first-sign-in#4", text: "Finish saves what was picked and closes it; at the next load it doesn't open; 2d12 Settings shows the same", kind: "auto", timeout: 60000, async run(t) {
        const { app } = await firstLoad(t); await flip(t, app, "autoAp"); await flip(t, app, "autoMovement"); await next(t, app); await pickLook(t, app, "classic"); await t.sleep(200); const go = t.need(t.$(".sw-foot .go", app.element), "the last button"); t.equal("the last button", words(go), "Finish"); await t.click(go);
        await t.until(() => !first(t), { what: "the window closed", fail: true, timeout: 8000 }); const S = {}; for (const k of ["autoAp", "autoMovement", "autoTurns", "look", "signedInTable", "signedInMe"]) S[k] = await t.setting(k); t.equal("what is saved", S, { autoAp: false, autoMovement: false, autoTurns: true, look: "classic", signedInTable: true, signedInMe: true });
        t.check("the page stays Classic", document.documentElement.classList.contains("look-classic")); await (await atReady(t))(); await t.sleep(2600); t.check("ready again: no window", !first(t));
        (await t.system("settingswin")).openSettingsWindow(); const W = await t.window("twod12-settings"), el = W.element, shows = async (tab, key) => {
          await t.click(t.need(t.$(`.sw-tab[data-tab="${tab}"]`, el), `the tab ${tab}`)); await t.sleep(150);
          for (const g of t.$$(".sw-grp", el).map(b => b.dataset.group)) { await t.click(t.need(t.$(`.sw-grp[data-group="${g}"]`, el), `the group ${g}`)); await t.sleep(120); const c = t.$(`.sw-pane [data-k="${key}"]`, el); if (c) return c.type === "checkbox" ? words(c.closest(".sw-tog")) : c.value; } return "not there"; };
        t.equal("2d12 Settings: AP", await shows("world", "autoAp"), "Off"); t.equal("2d12 Settings: Movement", await shows("world", "autoMovement"), "Off"); t.equal("2d12 Settings: Turn start and end, untouched", await shows("world", "autoTurns"), "On"); t.equal("2d12 Settings: the look", await shows("client", "look"), "classic");
      } },
      { claim: "first-sign-in#5", text: "with AP and Movement off an Action takes no AP, and a drag goes through an enemy's space and spends nothing", kind: "auto", timeout: 90000, fresh: true, async run(t) {
        await t.setting("autoAp", false); await t.setting("autoMovement", false); await t.setting("offerReactions", false); await t.openChat(); const a = await t.spawn(AVE, { col: 8, row: 9, name: "Aveline" }), o = await t.spawn(ORC, { col: 9, row: 9, name: "Orc" }); await t.combat(null, { order: ["Aveline", "Orc"] }); await t.turnOf("Aveline");
        const ap = t.ap("Aveline"), kept = () => ({ ap: t.ap("Aveline"), left: num(flag(a.combatant, "moveLeft")), rap: num(flag(a.combatant, "rap")) }), was = kept(); t.check("she has AP to spend", ap >= 2, ap); await t.select("Aveline"); await t.target("Orc"); const { msg } = await t.use("Aveline", "Smite", { tier: 1 });
        t.check("Smite was used", /Smite/.test(flag(msg, "cc")?.name ?? ""), flag(msg, "cc")?.name); await t.sleep(600); t.equal("Smite took nothing", kept(), was); await t.untarget();
        const log = t.hooks(["moveToken"], ([d, m]) => ({ id: d.id, way: [m?.origin, ...(m?.passed?.waypoints ?? []), m?.destination].filter(Boolean).map(p => [Math.round(p.x / 100), Math.round(p.y / 100)]) })), r = await t.drag("Aveline", [4, 0]);
        t.check("the token went four squares, over the orc's", r.moved && a.col === 12 && a.row === 9 && o.col === 9, { at: [a.col, a.row], orc: [o.col, o.row] }); t.check("its way is the straight one, through the orc's square", log.filter(x => x.args.id === a.id).length > 0 && log.filter(x => x.args.id === a.id).every(x => x.args.way.every(p => p[1] === 9)), log.map(x => x.args.way)); t.equal("the drag spent nothing", kept(), was);
      } }
    ]
  },

  "conditions-by-hand": {
    async setup(t) {
      await dress(); await t.setting("autoConditions", false); await t.setting("autoStates", false); await t.setting("offerReactions", false); await t.openChat();   // no Reaction holds the damage: it isn't what this test asks
      await t.spawn(AVE, { col: 8, row: 9, name: "Aveline" }); await t.spawn(ORC, { col: 9, row: 9, name: "Orc Warrior" }); await t.combat(null, { order: ["Aveline", "Orc Warrior"] }); await t.turnOf("Aveline");
      await t.who("Aveline").actor.setFlag(F, "mastery", { longsword: { name: "Longsword", value: 10 } }); await t.sleep(200);   // her card has 0, and Thwart Cut is locked (and not listed) before 10
    },
    parts: [
      { claim: "conditions-by-hand#1", text: "Thwart Cut hits and its damage lands: the orc has no Pressed, and under the card stands \"Orc Warrior: Pressed 2\"", kind: "auto", timeout: 60000, async run(t) {
        const orc = t.who("Orc Warrior"), at = t.now(); await t.select("Aveline"); await t.target("Orc Warrior"); const { msg } = await t.use("Aveline", "Thwart Cut", { tier: 2 }), dmg = await rollDamage(t, t.need(msg, "Thwart Cut's card")); t.check("the damage landed", hurt(orc) > 0, hurt(orc)); t.equal("no Pressed on the orc", fxOf(orc, "Pressed").length, 0);
        const w = await waits(t, at, x => /Pressed/.test(x.words), "a line under the card with Pressed"), body = t.need(w.el.querySelector(".message-content"), "the card"); t.equal("the line", w.words, "Orc Warrior: Pressed 2"); t.equal("one such line in the chat", waiting(t, at).length, 1);
        t.check("it is on the damage's own card or the roll's, not a message of its own", [dmg.id, msg.id].includes(w.msg.id), w.msg.content?.slice(0, 80)); const card = t.need(body.querySelector(".cc-card, .twod12.chat:not(.follow)"), "the card's body"); t.check("it stands under the card", t.box(w.line).top >= t.box(card).bottom - 2, { line: t.box(w.line), card: t.box(card) });
        plainToSee(t, "the line", w); Object.assign(t.shared, { line: w.msg.id, at });
      } },
      { claim: "conditions-by-hand#2", needs: "conditions-by-hand#1", text: "clicked twice, \"Pressed 2\" is given once, and the line shows a check", kind: "auto", async run(t) {
        const orc = t.who("Orc Warrior"), w = t.need(waiting(t, t.shared.at).find(x => /Pressed/.test(x.words)), "the line"); await twice(t, t.need(w.chips[0], "its chip")); await t.until(() => fxOf(orc, "Pressed").length, { what: "Pressed on the orc", fail: true });
        t.equal("Pressed, once", fxOf(orc, "Pressed").map(e => flag(e, "value")), [2]); t.equal("its origin is Aveline", fxOf(orc, "Pressed").map(e => fromUuidSync(e.origin)?.name ?? e.origin), ["Aveline"]);
        const now = await waits(t, t.shared.at, x => x.given === 1, "the line with its check"); t.check("nothing is left to click", !now.chips.length && /^Orc Warrior: Pressed 2/.test(now.words), now.words); const i = now.line.querySelector(CHECK); t.check("the check is seen", t.visible(i), () => t.box(i)); await t.sleep(300); t.equal("and still once", fxOf(orc, "Pressed").length, 1);
      } },
      { claim: "conditions-by-hand#3", text: "damage past the orc's Vigor, then past its whole Health Pool, as much Lethal as Nonlethal (which asks the GM while the switch is on): no Bloodied, no skull, no window", kind: "auto", timeout: 60000, async run(t) {
        const orc = t.who("Orc Warrior"), s = () => orc.actor.system, quiet = async label => {
          await t.sleep(2500); t.equal(`${label}: no state on it`, [...orc.actor.statuses].filter(x => ["bloodied", "strained", "dead", "dying", "shattered", "unconscious", "prone"].includes(x)), []); t.equal(`${label}: nothing is written on its token`, ribbon(t, orc).filter(x => /bloodied|strained|dead|dying|shattered|unconscious|down/i.test(x)), []); t.equal(`${label}: the HUD says none`, (await hudTag(t, orc)).says, "");
          t.check(`${label}: no skull, and its turns go on`, !orc.combatant.isDefeated && !t.tokenDraw(orc).some(d => /skull|dead/i.test(d.src) && d.visible), t.tokenDraw(orc).filter(d => d.src).map(d => d.src)); t.equal(`${label}: no window asks`, windows(t), []); };
        await t.damage(orc, { vigor: Math.max(1, s().bdt + 1 - hurt(orc)), from: "Aveline" }); t.check("its Vigor is gone", s().vigorLeft === 0 && s().hpLeft > 0, [s().vigorLeft, s().hpLeft]); await quiet("past its Vigor");
        const half = Math.max(num(s().lethal), Math.ceil((s().pool + 2) / 2)); if (half > num(s().lethal)) await t.damage(orc, { vigor: half - num(s().lethal), from: "Aveline" }); await t.damage(orc, { vigor: half, nonlethal: true, from: "Aveline" });
        t.check("its Health Pool is gone, with as much Lethal as Nonlethal damage", s().hpLeft <= 0 && num(s().lethal) === num(s().nonlethal), [s().hpLeft, s().lethal, s().nonlethal]); await quiet("past its Health Pool"); t.check("no line offers a Breaking Point", !t.messages().some(m => /Breaking Point/.test(m.content)));
        await t.damage(orc, { vigor: 2, from: "Aveline" }); t.check("2 more Lethal, for the parts after this one: it isn't a tie any more", num(s().lethal) > num(s().nonlethal), [s().lethal, s().nonlethal]);
      } },
      { claim: "conditions-by-hand#4", needs: "conditions-by-hand#3", text: "Bloodied set from the token's palette: the token, the sheet and the HUD say it", kind: "auto", timeout: 60000, async run(t) {
        const orc = t.who("Orc Warrior"), pal = await palette(t, orc); await t.click(t.need(pal.querySelector('[data-status-row="bloodied"]'), "Bloodied in the palette")); await t.until(() => orc.actor.statuses.has("bloodied"), { what: "Bloodied on the orc" }); await canvas.hud.token.close({ animate: false }); await t.sleep(700);
        t.equal("the token's ribbon", ribbon(t, orc).filter(x => /bloodied|dead|dying/i.test(x)), ["Bloodied"]); const tag = await hudTag(t, orc); t.equal("the HUD", tag.says, "Bloodied"); t.check("the HUD's word is on the screen", tag.el && t.visible(tag.el)); if (tag.el) t.readable("the HUD's word", tag.el);
        const el = await t.sheet(orc, { tab: "effects" }), seen = t.$$('[data-action="openEffect"]', el).filter(e => words(e) === "Bloodied" && t.visible(e)); t.check("the sheet, under Conditions, once", seen.length === 1, () => t.$$('[data-action="openEffect"]', el).map(words)); if (seen[0]) t.readable("the sheet's word", seen[0]); await t.closeWindow(orc.actor.sheet);
      } },
      { claim: "conditions-by-hand#5", needs: "conditions-by-hand#4", text: "the switch on again: the orc's sheet and HUD say it is Down, from the damage it has", kind: "auto", timeout: 60000, async run(t) {
        const orc = t.who("Orc Warrior"); await t.setting("autoStates", true); await t.sleep(1200); t.check("it counts as Down", orc.actor.system.atZero === true, orc.actor.system.atZero); const el = await t.sheet(orc), down = t.$(".ps-downbox", el); t.check("the sheet has its Down box, with the word Dead (more Lethal damage)", !!down && /dead/i.test(words(down)), () => words(down ?? el).slice(0, 200)); if (down) t.check("the box is seen", t.visible(down)); await t.closeWindow(orc.actor.sheet);
        const tag = await hudTag(t, orc); t.check("the HUD marks it as Down, not only hurt", !!tag.el?.classList.contains("down"), tag.says || "no word"); t.shared.hud = tag.says;
      } },
      { claim: "conditions-by-hand#5", after: "conditions-by-hand#5", text: "the HUD says the sheet's word: an NPC at 0 is Dead, never Dying", kind: "auto", async run(t) { t.equal("the HUD", (await hudTag(t, t.who("Orc Warrior"))).says, "Dead"); } },
      { claim: "conditions-by-hand#5", after: "conditions-by-hand#5", text: "the token's ribbon says it too, and its turns are over", kind: "auto", async run(t) {
        const orc = t.who("Orc Warrior"); t.equal("the token's ribbon", ribbon(t, orc).filter(x => /bloodied|dead|dying|shattered|down/i.test(x)).map(x => x.toLowerCase()), ["dead"]); t.check("it has the state Dead, and its place in the turns is a dead one's", orc.actor.statuses.has("dead") && !!orc.combatant.isDefeated, fxNames(orc));
      } }
    ]
  },

  "turns-by-hand": {
    async setup(t) {
      await dress(); for (const k of ["autoBoons", "autoTurns", "autoEscalation", "autoZones", "offerReactions"]) await t.setting(k, false); await t.openChat();
      await t.spawn(KAE, { col: 6, row: 13, name: "Kaela" }); await t.spawn(TOB, { col: 10, row: 9, name: "Tobin" }); await t.spawn(DUR2, { col: 14, row: 12, name: "Durgan" }); await t.spawn(ORC, { col: 11, row: 9, name: "Orc Warrior" });
      await t.combat(null, { order: ["Kaela", "Tobin", "Durgan", "Orc Warrior"], exact: true });
    },
    parts: [
      { claim: "turns-by-hand#1", text: "Kaela's turn ends with Lingering and Pressed 2 on her: both wait on her End of Turn card, and each click does its part and shows a check", kind: "auto", timeout: 60000, async run(t) {
        const k = t.who("Kaela"); await t.turnOf("Kaela"); await t.put(k, "Pressed", { value: 2, origin: "Orc Warrior", until: "endOfTurn" }); await t.put(k, "Lingering", { origin: "Orc Warrior", over: { bleed: { dmg: "4", pool: "B", sub: "" } } }); const at = t.now(), was = hurt(k); await t.endTurn();
        const w = await waits(t, at, x => /Lingering/.test(x.words), "a line on the End of Turn card"); t.check("it is on the End of Turn card", /End of/.test(words(w.el)) && /Kaela/.test(words(w.el)), words(w.el).slice(0, 160)); t.equal("one line, hers", waiting(t, at).map(x => x.words), ["Kaela: Lingering Pressed 2 ends"]); t.equal("two things to click", w.chips.map(words), ["Lingering", "Pressed 2 ends"]);
        t.check("nothing has happened yet", hurt(k) === was && fxOf(k, "Pressed").length === 1 && fxOf(k, "Lingering").length === 1, [hurt(k) - was, fxNames(k)]); plainToSee(t, "the line", w);
        await twice(t, w.chips[1]); await t.until(() => !fxOf(k, "Pressed").length, { what: "Pressed ends", fail: true }); const two = await waits(t, at, x => x.given === 1, "a check beside Pressed 2 ends"); t.check("Lingering still waits", two.chips.map(words).join() === "Lingering" && hurt(k) === was, two.words);
        await twice(t, two.chips[0]); await t.until(() => hurt(k) > was, { what: "the Lingering damage lands", fail: true, timeout: 9000 }); await t.sleep(700); t.equal("4 Vigor damage, once", hurt(k) - was, 4); const done = await waits(t, at, x => x.given === 2, "both checks"); t.check("nothing is left to click", !done.chips.length, done.words); t.check("the checks are seen", [...done.line.querySelectorAll(CHECK)].every(i => t.visible(i)));
      } },
      { claim: "turns-by-hand#2", text: "round 2 begins: one line asks, and a click raises everyone's Escalation by 1", kind: "auto", timeout: 90000, async run(t) {
        const pcs = ["Kaela", "Tobin", "Durgan"].map(t.who), esc = () => pcs.map(h => num(h.actor.system.escalation)), at = t.now(), was = esc(); for (let i = 0; i < 6 && t.fight.round < 2; i++) await t.endTurn(); t.equal("it is round 2", t.fight.round, 2);
        const w = await waits(t, at, x => /Escalation/.test(x.words), "the line that asks"); t.equal("the line", w.words, "Round 2: Escalation +1"); t.equal("one line", waiting(t, at).filter(x => /Escalation/.test(x.words)).length, 1); t.equal("nobody was raised", esc(), was); plainToSee(t, "the line", w); await twice(t, w.chips[0]);
        await t.until(() => esc().every((v, i) => v === was[i] + 1), { what: "everyone raised by 1", fail: true }); await t.sleep(500); t.equal("by 1, for the two clicks", esc(), was.map(v => v + 1)); t.check("the line has its check", waiting(t, at).some(x => /Escalation/.test(x.words) && x.given === 1));
      } },
      { claim: "turns-by-hand#3", text: "Hearthward is placed, Kaela walks in and out: one line names her, a click gives her the Effect, and it stays when she leaves", kind: "auto", timeout: 90000, async run(t) {
        const d = t.who("Durgan"), k = t.who("Kaela"), zones = () => [...t.scene.regions].filter(r => flag(r, "zone")), has = h => fxOf(h, "Hearthward").length; await t.turnOf("Durgan"); await t.health(d, { surge: 3 }); await t.setAP(d, 4); const at = t.now(); await t.use("Durgan", "Hearthward", { roll: true });
        let bar = null; await t.until(() => { const b = t.$(".twod12-areabar .lb-main"); if (b && b !== bar && !b.disabled && t.visible(b)) { bar = b; t.click(b).catch(() => {}); } return zones().length === 1; }, { what: "Hearthward on the map (the bar that places it is pressed whenever it shows, after the dice)", timeout: 20000, every: 100 }); await t.sleep(900);
        const hers = () => waiting(t, at).filter(x => /Kaela/.test(x.words)); t.equal("no line names her while she is outside", hers().length, 0); await t.move(k, { col: 14, row: 13 }); await waits(t, at, x => /Kaela/.test(x.words), "a line that names Kaela"); await t.sleep(700); t.equal("one line names her", hers().map(x => x.words.replace(/^Hearthward: /, "")), ["Kaela: Hearthward (Boon)"]);
        t.equal("she has nothing yet", has(k), 0); plainToSee(t, "the line", hers()[0]); await twice(t, hers()[0].chips[0]); await t.until(() => has(k) === 1, { what: "Kaela has the Effect", fail: true }); await t.move(k, { col: 6, row: 13 }); await t.sleep(1500); t.equal("she is out, and keeps it, once", has(k), 1); t.equal("no new line for her", hers().length, 1);
      } },
      { claim: "turns-by-hand#4", text: "an attack with an ally at the other side of the orc: Flanking stands in the roll window, not ticked", kind: "auto", timeout: 60000, async run(t) {
        await t.move("Durgan", { col: 12, row: 9 }); await t.turnOf("Tobin"); await t.select("Tobin"); await t.target("Orc Warrior"); const { window: w } = await t.use("Tobin", "Basic Attack", { wait: 6000 }), el = t.need(w, "the roll window").element, line = () => t.$$(".rd-line", el).find(l => /^Flanking/.test(words(l.querySelector(".rd-lname"))));
        for (const g of t.$$('.rd-gh[aria-expanded="false"]', el)) if (!line()) { await t.click(g); await t.sleep(120); } const l = await t.until(line, { what: "Flanking in the window", fail: true }), b = t.need(l.querySelector(".rd-ltog"), "its box"); t.check("it is there to tick, and not ticked", l.classList.contains("off") && l.classList.contains("live") && b.getAttribute("aria-pressed") === "false", l.className); t.check("it is seen", t.visible(l));
        t.equal("no other Boon or Bane is ticked", t.$$(".rd-line.on", el).filter(x => /[\u25b2\u25bc]|Boon|Bane/.test(words(x.querySelector(".rd-amt")))).map(x => words(x.querySelector(".rd-lname"))), []); await t.click(b); await t.sleep(150); t.check("a click ticks it", line()?.classList.contains("on"), line()?.className); await t.closeWindow(w);
      } }
    ]
  }
};
