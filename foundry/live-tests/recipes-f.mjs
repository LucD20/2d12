// Group F's recipes: chains, what needs a player's window, Dice So Nice, sound. How one is written: README.md, "Writing a recipe".
// The "player" parts want one player's window beside the GM's (an incognito window, both in view). The script runs on the GM's page only: a question says the
// one thing to do or look at over there, and what the GM's page can read (documents, chat, flags) is checked from here.
const F = "twod12", AVE = "Aveline (level 1)", DUR = "Durgan (level 1)", SYL = "Sylwen (level 1)", KAE = "Kaela (level 1)", TOB = "Tobin (level 1)", THA = "Thaugrim (level 1)", TIR = "Tirza (level 1)";
const ORC = "Orc Warrior", GOB = "Goblin Sneak", OGRE = "Ogre Chieftain";
const PJ = "JANELA DO JOGADOR: ";
/** An element's words, a space between two pieces ("▼2 Vulnerable"), as the eye reads them. */
const words = el => { const out = [], walk = n => { for (const c of n?.childNodes ?? []) c.nodeType === 3 ? out.push(c.data) : walk(c); }; walk(el); return out.join(" ").replace(/\s+/g, " ").trim(); };
const flag = (d, k) => d?.getFlag?.(F, k);
const allMessages = () => [...(game.messages?.contents ?? game.messages ?? [])];
const lastWith = k => allMessages().filter(m => flag(m, k)).at(-1) ?? null;
const statuses = h => [...h.actor.statuses];
const kill = (t, h) => t.health(h, { vigor: h.actor.system.pool });

/* ---------------------------------------------------------------- chains */
/** The newest chain card: its message, its state and what the chat shows of it. */
function card(t) {
  const msg = lastWith("chainRun"), el = msg ? t.cardEl(msg) : null, box = el?.querySelector(".cc-card.chn"); if (!box) return null;
  const st = flag(msg, "chainRun"), rows = [...box.querySelectorAll(".chn-it")].map(e => ({ el: e, name: words(e.querySelector(".cc-cname")), num: words(e.querySelector(".chn-num")), words: words(e), wait: e.classList.contains("wait"), off: e.classList.contains("off"), roll: !!e.querySelector('[data-chn="roll"]') }));
  return { msg, st, el: box, rows, names: rows.map(r => r.name), head: words(box.querySelector(".chn-head, .cc-savehead .cc-sh-l")), rule: words(box.querySelector(".chn-rule")), foot: words(box.querySelector(".chn-ft, .chn-end")), chn: [...box.querySelectorAll("[data-chn]")].map(b => b.dataset.chn) };
}
/** The card once ask(card) holds: its state is written, then drawn. */
const cardWhen = (t, ask, what, timeout = 6000) => t.until(() => { const c = card(t); return c && ask(c) ? c : null; }, { what: `the chain's card: ${what}`, timeout });
/** A button of the chain's card, a creature's row's when it is named. */
const button = (t, act, name = null) => { const c = t.need(card(t), "the chain's card"), at = name ? t.need(c.rows.find(r => r.name.startsWith(name)), `${name}'s row on the card`).el : c.el; return t.need(at.querySelector(act.startsWith("[") ? act : `[data-chn="${act}"]`), `the card's button ${act}${name ? ` of ${name}` : ""}`); };
const PICK = k => `[data-chn="pick"][data-k="${k}"]`;   // v0.1.25: the Attribute is picked before Begin
async function press(t, act, name = null) { const rev = Number(card(t)?.st.rev) || 0; await t.click(button(t, act, name)); await cardWhen(t, c => (Number(c.st.rev) || 0) > rev, `written after ${act}`); await t.sleep(80); return card(t); }
/** Uses a [Chain] Action against these creatures; the card it posts. */
async function startChain(t, who, action, targets) {
  await t.openChat(); await t.select(who); await t.target(...targets);
  const { window } = await t.use(who, action, { wait: 5000 }); await t.click(t.need(t.$('[data-act="roll"]', t.need(window, `the window of ${action}`).element), "the window's Use button"));
  const c = await cardWhen(t, x => x.st.cur === -1, "posted"); await t.sleep(150); return card(t) ?? c;
}
const rollWindows = () => [...(foundry.applications.instances?.values?.() ?? [])].filter(w => w.rendered !== false && w.element?.classList?.contains("rolldlg"));
const titleOf = w => words(w?.element?.querySelector(".window-title")) || w?.title || "";
const dcIn = w => { const f = w.element.querySelector('[data-field="noTargetDc"]'); return f ? Number(f.value) : null; };
/** Presses Roll in this window with these faces on its d12s (dc: typed first) and waits until it is gone. */
async function rollIn(t, w, faces, { dc = null } = {}) {
  if (dc !== null) { await t.type(t.need(w.element.querySelector('[data-field="noTargetDc"]'), "the window's DC field"), String(dc)); await t.sleep(80); }
  const log = await t.dice(faces); await t.click(t.need(w.element.querySelector('[data-act="roll"]'), "the window's Roll button")); await t.until(() => !w.rendered || !w.element?.isConnected, { what: "the roll window closed" }); return log;
}
/** The window is whole on the screen and nothing lies over its Roll button. */
function wellPlaced(t, label, w) { t.check(`${label} is whole on the screen`, t.inView(w.element), () => t.box(w.element)); const go = t.need(w.element.querySelector('[data-act="roll"]'), "its Roll button"), over = t.covered(go); t.check(`${label}: nothing covers its Roll button`, !over, over); }
/** An Effect on a creature: "rolls against them, N Banes" (when: only these). */
async function banesAgainst(t, who, banes, when = []) {
  const E = await t.system("effects"), I = Item.implementation ?? Item, h = t.who(who);
  return E.createEffect(h.actor, new I({ _id: "liveBanesAgainst", name: "Off Balance (Test)", type: "effect", img: "icons/svg/aura.svg", system: { rules: [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes }, when }] } }), E.originInfo(h.actor.uuid));
}
/** The chain tests' Setup: "rolls against them, 1 Bane, only Tumble", made as its text says. */
const tumbleBane = (t, who) => banesAgainst(t, who, 1, ["action:name:tumble"]);
const LINKS = ["Orc", "Goblin", "Ogre"];
/** Tobin beside an orc, a goblin and an ogre, the fight begun, his turn. */
async function tumbleSetup(t) {
  await t.spawn(TOB, { col: 6, row: 9, name: "Tobin" }); await t.spawn(ORC, { col: 8, row: 9, name: "Orc" }); await t.spawn(GOB, { col: 10, row: 9, name: "Goblin" }); await t.spawn(OGRE, { col: 12, row: 8, name: "Ogre" });
  await t.combat(null, { order: ["Tobin", "Orc", "Goblin", "Ogre"] }); await t.turnOf("Tobin");
}
/** The four heroes and the ogre, who gets the Action the test's text describes. */
async function saveSetup(t, heroes) {
  await t.spawn(OGRE, { col: 10, row: 10, name: "Ogre" });
  for (const [i, n] of heroes.entries()) await t.spawn(`${n} (level 1)`, { col: 7 + i * 2, row: 7, name: n });
  await t.who("Ogre").actor.createEmbeddedDocuments("Item", [{ name: "Test Save Chain", type: "action", system: { traits: ["chain", "save", "power"], vs: "body", targets: "Up to 4 creatures", distance: "10 sq.", chainStops: ["roll:critical"], versions: [{ ap: 2, t1: [{ pool: "B", dice: "2d6" }], t2: [{ pool: "B", dice: "1d6" }], x3: "No effect." }] } }]);
  await t.combat(null, { order: ["Ogre", ...heroes] }); await t.turnOf("Ogre");
}
/** Every line drawn across the card at an element's top or bottom edge: [{ y, el }]. */
function edgeLines(t, els) {
  const out = [];
  for (const el of els) { const b = t.box(el); for (const side of ["Top", "Bottom"]) { const w = parseFloat(t.css(el, `border${side}Width`)) || 0, a = t.rgba(t.css(el, `border${side}Color`))[3]; if (w > 0 && a > 0 && t.css(el, `border${side}Style`) !== "none") out.push({ y: side === "Top" ? b.top : b.bottom, el }); } }
  return out;
}

/* ---------------------------------------------------------------- a player's window */
/** The connected player, once their window shows the tests' scene; own: the creatures they get. */
async function seat(t, ...own) {
  const p = t.player(); for (const n of own) await t.own(n);
  await t.until(() => p.viewedScene === t.scene.id, { what: `the window of ${p.name} on the tests' scene (is it in view, beside this one?)`, timeout: 15000 }); await t.sleep(600); return p;
}
/** Who wrote a message: the user's id. */
const authorId = m => m?.author?.id ?? m?.author ?? null;

/* ---------------------------------------------------------------- the keyboard, by Foundry's own way in */
/** A key as Foundry's KeyboardManager takes it (emulateKeypress, V14's API). Where there is none, the page's own event; false when no manager was found. */
async function foundryKey(t, code, { ctrl = false, shift = false } = {}) {
  document.activeElement?.blur?.();
  const K = game.keyboard?.constructor, go = K?.emulateKeypress ?? foundry.helpers?.interaction?.KeyboardManager?.emulateKeypress;
  if (typeof go !== "function") { await t.key(code.replace(/^Key/, "").toLowerCase(), { ctrl, shift, code }); return false; }
  const C = K?.emulateKeypress ? K : foundry.helpers.interaction.KeyboardManager; C.emulateKeypress(false, code, { ctrlKey: ctrl, shiftKey: shift }); C.emulateKeypress(true, code, { ctrlKey: ctrl, shiftKey: shift }); await t.frames(1); return true;
}
/** Ctrl+Z. */
async function ctrlZ(t) { if (await foundryKey(t, "KeyZ", { ctrl: true })) return; t.note("no KeyboardManager here: the keybinding's own function was called"); (await t.system("move")).undoMoveShortcut(); }
const step = h => ({ at: [h.col, h.row].join(), ap: flag(h.combatant, "ap"), left: flag(h.combatant, "moveLeft") ?? 0, undo: (flag(h.combatant, "moveUndo") ?? []).length, history: (h.doc.movementHistory ?? []).length });
/** The bar of a movement with squares left goes as the part ends, by its own End move. */
const endBar = t => t.onCleanup(() => { document.querySelector(".twod12-freebar .lb-end")?.click(); });
const paid = (t, h, n) => t.until(() => step(h).undo === n, { what: `${n} movement${n === 1 ? "" : "s"} of ${h.name} on her undo list` });

/* ---------------------------------------------------------------- Dice So Nice */
/** The module, or SKIP. */
function dsn(t) { const d = game.dice3d; if (!d || (typeof d.isEnabled === "function" && !d.isEnabled())) t.skip("Dice So Nice is off (Manage Modules, then its settings, Enable 3D dice): turn it on and run this test again"); return d; }
/** Its throws as they start and land, beside these hooks: [{ hook, at, args }]. */
const dsnLog = (t, more = []) => t.hooks(["diceSoNiceRollStart", "diceSoNiceRollComplete", ...more], a => a);
/** When each throw a system asks for by itself (showForRoll, with no message) has stopped: [{ at, shown }]. Its diceSoNiceRollComplete comes for a message's throw alone (its ThrowPipeline.js), so a Save's has none. */
function dsnThrows(t) {
  const d = game.dice3d, ends = [], real = d?.showForRoll, own = !!d && Object.hasOwn(d, "showForRoll"); if (typeof real !== "function") return ends;
  d.showForRoll = function (...a) { const p = real.apply(this, a); Promise.resolve(p).then(shown => { ends.push({ at: t.now(), shown: shown !== false }); }, () => {}); return p; };
  t.onCleanup(() => { if (own) d.showForRoll = real; else delete d.showForRoll; }); return ends;
}
/** Does its wait for a message with no throw on answer at all? Told in the report: the system waits for it with no limit of its own (inline.mjs, ccdamage.mjs). */
async function dsnWaitAnswers(t, d) {
  const m = await ChatMessage.create({ content: "no dice" }), at = t.now(), r = await Promise.race([Promise.resolve(d.waitFor3DAnimationByMessageID(m.id)).then(() => "answered"), t.sleep(10000).then(() => "")]);
  return { ok: r === "answered", ms: Math.round(t.now() - at) };
}

/* ---------------------------------------------------------------- sound */
const SETS = ["guitar/heroes", "guitar/enemies"], NAMES = ["step1", "step2", "step3", "step4", "step5", "step6", "bane", "explode", "tier1", "tier2", "tier3", "crit", "crit2", "damage"];
/** The 28 files, fetched and decoded here as the system does it: [{ name, buffer, ring (ms) }]; the ones that failed: { name, error }. */
async function guitarFiles(t) {
  if (typeof OfflineAudioContext === "undefined") t.skip("this browser has no web audio");
  const R = await t.system("riffs"), dec = new OfflineAudioContext(2, 1, 44100);
  return t.shared.files ??= await Promise.all(SETS.flatMap(s => NAMES.map(async n => {
    try { const res = await fetch(foundry.utils.getRoute(`systems/twod12/sounds/riffs/${s}/${n}.ogg`)); if (!res.ok) throw new Error(`HTTP ${res.status}`); const buffer = await dec.decodeAudioData(await res.arrayBuffer()); return { name: `${s}/${n}`, buffer, ring: Math.round(R.rungOut(buffer.getChannelData(0), buffer.sampleRate) * 1000) }; }
    catch (e) { return { name: `${s}/${n}`, error: e.message }; }
  })));
}
/** Which of the files a buffer played is: the same length and the same samples; "" for a cue made in code. */
function fileOf(files, b) {
  const some = x => { const d = x.getChannelData(0), out = []; for (let i = 1; i < 12; i++) out.push(d[Math.floor((d.length * i) / 12)]); return out.join(); };
  return b ? files.find(f => f.buffer && f.buffer.length === b.length && some(f.buffer) === some(b))?.name ?? "" : "";
}
/** The guitar on, its files loaded, and everything the page plays written down: [{ at, what: "file" (the guitar) | "cue" (the
 *  system's own) | "other" (not the system's audio: Foundry's or a module's) | "down", name }]; others(): what "other" and the cues were, for the report.
 *  The 3D dice's own rattle (Dice So Nice's sound files) is no sound of the system's nor of Foundry's: it is left out. */
async function listen(t, { sounds = "guitar", anim = true } = {}) {
  const files = await guitarFiles(t);
  if (anim && globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) t.skip("this computer asks for reduced motion, so the system shows no roll animation");
  await t.setting("combatSfx", true); await t.setting("heroSounds", sounds); await t.setting("enemySounds", sounds); await t.setting("rollAnim", anim); if (sounds === "guitar") await (await t.system("riffs")).loadRiffs();
  if (game.settings.settings.has("core.globalInterfaceVolume") && !(Number(await t.setting("core.globalInterfaceVolume")) > 0)) { await t.setting("core.globalInterfaceVolume", 0.5); t.note("Foundry's Interface volume was at 0: at half while this part ran"); }
  const ctx = t.need((await t.system("rollaudio")).sharedAudioContext(), "the system's audio"); if (ctx.state !== "running") { try { ctx.resume?.()?.catch?.(() => {}); } catch (e) { /* asked below */ } await t.until(() => ctx.state === "running", { timeout: 1500, soft: true }); }
  if (ctx.state !== "running") t.skip(`the browser keeps the sound off (${ctx.state}): click anywhere on the page, then run this test again`);
  const log = [], asked = [], play = game.audio?.play, own = Object.hasOwn(game.audio ?? {}, "play");   // Foundry's AudioHelper#play: the sounds it was asked for, by name
  if (typeof play === "function") { try { game.audio.play = function (src, ...a) { asked.push(String(src?.src ?? src)); return play.call(this, src, ...a); }; } catch (e) { t.note("AudioHelper#play can't be listened to"); } t.onCleanup(() => { if (own) game.audio.play = play; else delete game.audio.play; }); }
  const spy = (C, k, f) => { const P = globalThis[C]?.prototype; if (!P?.[k]) return; const own = Object.hasOwn(P, k), real = P[k]; P[k] = function (...a) { try { f(this, a); } catch (e) { /* only a diary */ } return real.apply(this, a); }; t.onCleanup(() => { if (own) P[k] = real; else delete P[k]; }); };
  const rattles = [], DSN = /modules\/dice-so-nice\//, SP = globalThis.foundry?.audio?.Sound?.prototype, sndPlay = SP?.play;   // what a Dice So Nice sound plays: its buffer, or its length
  if (typeof sndPlay === "function") { SP.play = function (...a) { try { if (DSN.test(String(this.src))) rattles.push({ buffer: this.buffer ?? null, long: this.duration }); } catch (e) { /* only a diary */ } return sndPlay.apply(this, a); }; t.onCleanup(() => { SP.play = sndPlay; }); }
  const rattle = x => !!x.buffer && rattles.some(r => r.buffer === x.buffer || (r.long > 0 && Math.abs(r.long - x.long) < 0.002));
  spy("AudioBufferSourceNode", "start", n => { const name = fileOf(files, n.buffer); log.push({ at: t.now(), what: n.context !== ctx ? "other" : name ? "file" : "cue", name, long: n.buffer?.duration, buffer: n.buffer }); });
  spy("OscillatorNode", "start", n => log.push({ at: t.now(), what: n.context !== ctx ? "other" : "cue", name: "" })); spy("AudioParam", "setTargetAtTime", (n, a) => { if (a[0] === 0) log.push({ at: t.now(), what: "down", name: "" }); });
  return { log, files, others: () => [...log.filter(x => x.what === "cue" || (x.what === "other" && !rattle(x))).map(x => `${x.what === "cue" ? "a cue of the system" : "not the system's"}${x.long ? `, ${x.long.toFixed(2)} s` : ""}`), ...asked.map(s => `Foundry was asked for ${s}`)], names: () => log.filter(x => x.what === "file").map(x => x.name), ringOf: n => files.find(f => f.name === n)?.ring ?? 0 };
}
/** One attack with the Basic Attack, with these d12s; nothing is clicked while the tally runs (a click skips it). Answers { fade, gone, msg }: the times its bar began to fade and left. */
async function attack(t, by, on, faces, { tally = true } = {}) {
  await t.until(() => !t.$(".ra-anchor"), { what: "the tally before this one gone", timeout: 15000 }); await t.turnOf(by); await t.target(on); const { window } = await t.use(by, "Basic Attack", { wait: 5000 }); t.need(window, "the attack's window");
  await t.dice(faces); const fade = t.appears(".ra-anchor.fade-out"), msg = await t.roll();
  if (tally) { await t.until(() => t.$(".ra-anchor") || fade.at, { what: "the tally's bar", timeout: 6000 }); await t.until(() => fade.at, { what: "the tally's bar fading", timeout: 14000 }); await t.sleep(400); } else await t.sleep(2500);
  return { fade: fade.at, msg };
}

/* ================================================================================================================================ the tests */
export default {
  "n1030-init-player": {
    async setup(t) {
      await t.spawn(AVE, { col: 8, row: 9, name: "Aveline" }); await t.spawn(KAE, { col: 8, row: 11, name: "Kaela" });
      await t.spawn(GOB, { col: 14, row: 7, name: "Seen Goblin" }); await t.spawn(GOB, { col: 14, row: 9, name: "Hidden Goblin", hidden: true }); await t.spawn(GOB, { col: 15, row: 12, name: "Walled Goblin" });
      await t.wall([14, 11, 14, 16]); await t.wall([14, 11, 18, 11]);
      const c = await t.combat(null, { begin: false }); await c.updateEmbeddedDocuments("Combatant", [...c.combatants].map(x => ({ _id: x.id, initiative: null })));
    },
    parts: [
      { claim: "n1030-init-player#1", text: "the player's window: one Roll, its biggest button; whole on the screen; the party; In sight without the hidden goblin or the one behind a wall, and no word of who rolled", async run(t) {
        const c = t.fight, ave = t.who("Aveline"), W = await t.system("initwindow"), V = await t.system("initview");
        await c.updateEmbeddedDocuments("Combatant", ["Aveline", "Kaela"].map(n => ({ _id: t.who(n).combatant.id, [`flags.${F}.init.who`]: "wait" })));   // the players' own rolls: the GM's Roll leaves them
        await c.rollInitiative([...c.combatants].map(x => x.id));   // the tracker's Roll All
        const gm = await t.window("twod12-initiative"); t.shared.gm = gm;
        // the player's own window, opened on this page: it reads whose creature it is and what is in sight as the page of Aveline's player would
        await t.select(ave);   // with her token selected a GM sees the map with her eyes
        const w = new W.PlayerInitWindow(c), mine = () => w.list.map(x => ({ ...x, mine: x.id === ave.combatant.id, pc: x.id === ave.combatant.id || x.pc, seen: !!canvas.tokens.get(x.tokenId)?.visible }));
        w._html = () => V.playerHtml(mine(), W.callOf(c), { npcMode: "visible", started: false }, w.ui);
        await w.render({ force: true }); await t.until(() => w.element?.querySelector(".ix-you"), { what: "the player's window" }); await t.sleep(200); t.shared.w = w;
        const go = t.$$('button[data-act="proll"]', w.element), size = b => { const r = t.box(b); return r.width * r.height; }, others = t.$$(".window-content button", w.element).filter(b => !go.includes(b));
        t.equal("one Roll button", go.length, 1);
        t.check("it is the biggest button of the window", others.length > 0 && others.every(b => size(b) < size(go[0])), () => `${size(go[0])} px², the others ${others.map(size).join(", ")}`);
        t.check("the window is whole on the screen", t.inView(w.element), t.box(w.element)); t.equal("no text is cut", t.cutText(w.element), []);
        t.check("the party is listed", t.$$(".ix-party .ix-pl", w.element).some(e => /Kaela/.test(words(e))), words(w.element));
        await t.click(t.need(t.$('[data-act="foes"]', w.element), "In sight")); await t.until(() => w.ui.foes && t.$$(".ix-party", w.element).length > 1, { what: "In sight unfolded" });
        const sight = () => `${words(t.$('[data-act="foes"]', w.element))}: ${t.$$(".ix-party", w.element).slice(1).flatMap(p => [...p.children]).map(words).join(", ")}`, first = sight();
        t.check("the hidden goblin isn't in sight", !/Hidden/.test(first), first); t.check("the goblin behind the wall isn't in sight", !/Walled/.test(first), first); t.check("the goblin in the open is", /Seen Goblin/.test(first), first);
        await t.click(t.need(t.$('[data-act="roll"]', gm.element), "the GM's Roll")); await t.until(() => ["Seen", "Hidden", "Walled"].every(n => Number.isFinite(t.who(`${n} Goblin`).combatant.initiative)), { what: "the goblins' rolls" }); await t.sleep(300);
        t.equal("the goblins have rolled: In sight reads the same", sight(), first);
      } },
      { claim: "n1030-init-player#2", after: "n1030-init-player#1", text: "Roll in that window: the result stands in the button's place, and the GM's row for Aveline shows it", async run(t) {
        const w = t.shared.w, id = t.who("Aveline").combatant.id;
        // in a world where no player owns a hero nobody is waited for, so the GM's window closed itself after his Roll: opened again, as the tracker's Roll does
        if (!t.windowOf("twod12-initiative")) { (await t.system("initwindow")).InitWindow.show(t.fight); await t.window("twod12-initiative"); await t.until(() => t.$(`[data-unit][data-ids="${id}"]`, t.windowOf("twod12-initiative").element), { what: "Aveline's row in the GM's window" }); }
        await t.click(t.need(t.$('button[data-act="proll"]', w.element), "the Roll button"));
        const n = await t.until(() => t.who("Aveline").combatant.initiative, { what: "Aveline's roll" }); await t.sleep(300);
        t.check("the button is gone", !t.$('button[data-act="proll"]', w.element)); t.equal("the result stands there", words(t.$(".ix-you .iw-res", w.element)), String(n));
        t.equal("the GM's row for her shows it", words(t.$(`[data-unit][data-ids="${id}"] .iw-res`, t.need(t.windowOf("twod12-initiative"), "the GM's window").element)), String(n));
      } },
      { claim: "n1030-init-player#1", kind: "player", fresh: true, text: "the window opens by itself on the player's screen, with one big Roll, the party and one creature in sight; their roll reaches the GM's row", async run(t) {
        const p = await seat(t, "Aveline"), c = t.fight, ave = t.who("Aveline"); await c.rollInitiative([...c.combatants].map(x => x.id)); const gm = await t.window("twod12-initiative"); await t.sleep(800);
        await t.ask(`${PJ}abriu sozinha a janela Initiative, inteira na tela, com um botão Roll grande? (Ainda não aperte Roll.)`);
        await t.ask(`${PJ}acima do Roll há 4 atributos. Aperte Body: a linha mudou para "Body Check"? Os botões estão bons de ler?`);
        await t.ask(`${PJ}nessa janela aparecem a Kaela e "In sight: 1 creature"?`);
        t.check("nobody has rolled Aveline's yet", ave.combatant.initiative === null, ave.combatant.initiative);
        await t.ask(`${PJ}aperte Roll. O resultado apareceu no lugar do botão?`);
        const n = await t.until(() => ave.combatant.initiative, { what: "the player's roll reaching the GM", timeout: 3000, fail: true }); await t.sleep(200);
        t.equal("it was the player's roll", flag(ave.combatant, "init")?.by, p.name); t.equal("a Body Check, as picked", flag(ave.combatant, "init")?.rolledAttr, "body"); t.equal("the GM's row for her shows it", words(t.$(`[data-unit][data-ids="${ave.combatant.id}"] .iw-res`, gm.element)), String(n));
      } }
    ]
  },

  "n1031-check-player": {
    async setup(t) {
      await t.spawn(AVE, { col: 8, row: 9, name: "Aveline" }); await t.spawn(ORC, { col: 14, row: 9, name: "Orc" }); await t.combat(null, { order: ["Aveline", "Orc"] }); await t.turnOf("Aveline");
      const a = t.who("Aveline"); await t.dice([2, 3]);   // a low roll on the Dying Table: nothing worse than Dying
      await kill(t, a); const w = await t.window("pw-down", { timeout: 6000 }); await t.click(t.need(t.$('.kf-foot [data-k="fight"]', w.element), "Keep fighting in the Down window"));
      const on = () => flag(a.actor, "downChoice") === "fighting" && a.actor.statuses.has("dying"); if (!(await t.until(on, { timeout: 3000, soft: true }))) { const again = t.windowOf("pw-down")?.element.querySelector('.kf-foot [data-k="fight"]'); if (again) { t.note("Keep fighting pressed once more: the window was still there"); await t.click(again); } }
      await t.until(on, { timeout: 8000, what: () => `Aveline Dying and fighting on (her choice: ${flag(a.actor, "downChoice") ?? "none"}; ${[...a.actor.statuses].join(", ") || "no condition"}; damage ${a.actor.system.totalDamage} of ${a.actor.system.pool}; window: ${t.windowOf("pw-down") ? t.text(t.windowOf("pw-down").element).slice(0, 160) : "closed"})` }); await t.sleep(200); await t.dice(null);
    },
    parts: [
      { claim: "n1031-check-player#1", text: "she ends her turn Dying: the orc's turn begins at once; after the Check her EoT Effect ends and her AP come back, once (with Dice So Nice on: after its dice land)", async run(t) {
        const d3 = game.dice3d && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()); if (!d3) t.note("Dice So Nice is off: the order was read without its dice");
        await dyingTurn(t, async (log, a) => {
          await t.dice([10, 8]); await t.endTurn(); await t.until(() => log().some(x => x.what === "ap"), { what: "her AP back", timeout: 12000 }); await t.sleep(700);
          const l = log(), at = w => l.find(x => x.what === w)?.at ?? NaN, n = w => l.filter(x => x.what === w).length;
          t.check("the orc's turn begins before the Check is over", at("turn") < at("check") && t.fight.combatant.tokenId === t.who("Orc").id, l);
          t.equal("one Check", n("check"), 1); t.check("her EoT Effect ends after the Check", n("eot") === 1 && at("eot") >= at("check"), l); t.check("her AP come back after that, once", n("ap") === 1 && at("ap") >= at("eot"), l);
          if (d3) { t.check("Dice So Nice threw the Check's dice", n("landed") > 0, l); t.check("the EoT Effect waits until they have landed", at("eot") >= at("landed") - 20, l); }
          t.check("she is still Dying, so the rest was the turn's end", a.actor.statuses.has("dying") || a.actor.statuses.has("dead"), statuses(a));
        });
      } },
      { claim: "n1031-check-player#dsn", text: "Dice So Nice: its wait for a message with no throw on answers (the system waits for it with no limit), and dice added to a message are thrown", timeout: 40000, async run(t) {
        const d = dsn(t), r = await dsnWaitAnswers(t, d); t.check("the wait answers within 10 s with nothing to wait for", r.ok, r); t.note(`answered after ${r.ms} ms`);
        const log = dsnLog(t), m = await ChatMessage.create({ content: "dice added later" }), one = await new Roll("2d6").evaluate(); await m.update({ rolls: [JSON.stringify(one.toJSON())] }); await t.until(() => log.some(x => x.hook === "diceSoNiceRollComplete"), { timeout: 9000, soft: true });
        t.check("a roll that an update adds to a message is thrown", log.some(x => x.args[0] === m.id), log.map(x => x.hook));
      } },
      { claim: "n1031-check-player#2", fresh: true, text: "Unconscious and no longer Dying: nothing before 1 hour; then the question which damage goes, whole on the screen and free; she gets up with 1 Health left", async run(t) {
        const a = t.who("Aveline"), pool = a.actor.system.pool, bar = () => t.$$("button").filter(b => /^(Vigor|Resolve) damage$/.test(words(b)) && !b.closest(".chat-log, #chat"));
        await unconscious(t, a); t.equal("the hour is counted from now, not from the ten minutes she lay there Dying", flag(a.actor, "unconsciousAt"), game.time.worldTime);
        await t.clock(3000); t.check("nothing before the hour is over", a.actor.statuses.has("unconscious") && !bar().length, statuses(a));
        await t.clock(600); const b = await t.until(() => (bar().length === 2 ? bar() : null), { what: "the question: Vigor damage or Resolve damage", fail: true }); await t.sleep(300);
        const box = b[0].closest(".twod12-pickbar, .twod12-linebar") ?? b[0].parentElement, hud = t.hudEl(); t.check("the question is whole on the screen", t.inView(box), t.box(box));
        for (const x of b) t.check(`nothing covers ${words(x)}`, !t.covered(x), () => t.covered(x));
        if (hud && !hud.contains(box)) t.check("it stands above the HUD", t.box(box).bottom <= t.box(hud).top + 1, () => [t.box(box).bottom, t.box(hud).top]); t.equal("no text is cut", t.cutText(box), []);
        await t.click(b.find(x => /^Resolve/.test(words(x)))); await t.until(() => !a.actor.statuses.has("unconscious"), { what: "Aveline awake", fail: true }); const s = a.actor.system;
        t.equal("she has 1 Health left", s.pool - s.totalDamage, 1); t.equal("the damage came off her Resolve", [s.damage.bodyLethal, s.damage.mindLethal], [pool - 8, 7]);
      } },
      { claim: "n1031-check-player#1", kind: "player", fresh: true, text: "the player ends her turn: their page rolls the Check, the orc's turn has begun, the EoT Effect ends and the AP come back once", async run(t) {
        const p = await seat(t, "Aveline");
        await dyingTurn(t, async (log, a) => {
          await t.ask(`${PJ}selecione a Aveline e termine o turno dela (botão Next, ou Shift+Q). O turno do Orc começou logo, e o Body Check dela foi rolado? (Se abrir lá uma janela com Keep fighting, aperte esse botão antes do OK aqui.)`);
          await t.until(() => log().some(x => x.what === "ap"), { what: "her AP back", timeout: 10000, fail: true }); await t.sleep(500); const l = log(), at = w => l.find(x => x.what === w)?.at ?? NaN, n = w => l.filter(x => x.what === w).length;
          t.equal("the Check is the player's roll, once", l.filter(x => x.what === "check").map(x => x.by), [p.id]); t.equal("it is the orc's turn", t.fight.combatant.tokenId, t.who("Orc").id);
          t.check("the EoT Effect ended once, after the Check", n("eot") === 1 && at("eot") >= at("check"), l); t.check("the AP came back once, after that", n("ap") === 1 && at("ap") >= at("eot"), l);
        });
      } },
      { claim: "n1031-check-player#2", kind: "player", fresh: true, text: "after 1 hour the player, not the GM, is asked which damage goes; she gets up with 1 Health left", async run(t) {
        const a = t.who("Aveline"), pool = a.actor.system.pool; await unconscious(t, a); await seat(t, "Aveline"); await t.clock(3600); await t.sleep(800);
        t.check("the GM is not asked", !t.$$("button").some(b => /^Vigor damage$/.test(words(b)) && !b.closest(".chat-log, #chat"))); t.check("she still lies there until the player answers", a.actor.statuses.has("unconscious"), statuses(a));
        await t.ask(`${PJ}apareceu a pergunta "Vigor damage" ou "Resolve damage", inteira na tela? Se sim, aperte Resolve damage lá, em até 2 minutos, e depois OK aqui.`);
        await t.until(() => !a.actor.statuses.has("unconscious"), { what: "Aveline awake", timeout: 4000, fail: true }); const s = a.actor.system; t.equal("she has 1 Health left, off her Resolve", [s.pool - s.totalDamage, s.damage.bodyLethal, s.damage.mindLethal], [1, pool - 8, 7]);
      } }
    ]
  },

  "n832-undo-shared": {
    async setup(t) { await t.spawn(SYL, { col: 6, row: 9, name: "Sylwen" }); await t.spawn(KAE, { col: 6, row: 12, name: "Kaela" }); await t.spawn(ORC, { col: 20, row: 9, name: "Orc" }); await t.combat(null, { order: ["Sylwen", "Kaela", "Orc"] }); await t.turnOf("Sylwen"); },
    parts: [
      { claim: "n832-undo-shared#1", text: "Ctrl+Z puts her back where the drag started, with its AP, squares and Foundry's own movement history; with another token selected the system takes no movement, and Foundry's own undo gives it back whole", async run(t) {
        endBar(t); const s = t.who("Sylwen"), was = step(s); await t.select(s); await t.drag(s, [3, 0]); await paid(t, s, 1); const gone = step(s);
        t.equal("she stands 3 squares on", gone.at, "9,9"); t.equal("it cost 1 AP", gone.ap, was.ap - 1); t.check("Foundry has the movement in its history", gone.history > was.history, [was.history, gone.history]);
        // Kaela hasn't moved: the system's shortcut takes nobody's movement and lets Foundry's own Ctrl+Z run (move.mjs undoMoveShortcut), which undoes this user's last change
        // on the map, whoever is selected: this GM's drag of Sylwen. Then her AP and squares must come back with her, never her place alone
        const M = await t.system("move"); t.equal("whose movement the shortcut takes with her selected", M.pickUndoTokenId(), s.id); await t.select("Kaela"); t.equal("with Kaela selected it takes nobody's", M.pickUndoTokenId(), "");
        await ctrlZ(t); await t.sleep(900); const k = step(s), whole = x => [x.at, x.ap, x.left, x.undo].join(" "); t.check("then Foundry's own undo takes her drag back whole, or leaves it whole", [whole(was), whole(gone)].includes(whole(k)), { before: whole(was), dragged: whole(gone), now: whole(k) }); t.note(`Ctrl+Z with Kaela selected: Foundry's own undo ${whole(k) === whole(gone) ? "left Sylwen's drag" : "took Sylwen's drag back"}`);
        if (step(s).undo === 0) { await t.select(s); await t.drag(s, [3, 0]); await paid(t, s, 1); }
        await t.select(s); await ctrlZ(t); await t.until(() => step(s).undo === 0, { what: "the drag off her undo list", fail: true }); await t.sleep(600); t.equal("her place, AP, squares, undo list and Foundry's history are as before the drag", step(s), was);
        const seen = t.need(s.token, "her token"); t.near("the token is drawn there again", seen.x, s.doc.x, 2);
      } },
      { claim: "n832-undo-shared#3", text: "Ctrl+Z while Foundry still moves the token undoes the drag just made, not the one before it", async run(t) {
        endBar(t); const s = t.who("Sylwen"), n = step(s).undo; await t.select(s); await t.move(s, [2, 0]); await paid(t, s, n + 1); const first = step(s);
        const going = t.move(s, [2, 0], { wait: false }); await t.until(() => step(s).at !== first.at, { what: "the second drag dropped", every: 5 }); await ctrlZ(t); await going; await t.sleep(1800);
        const now = step(s); t.equal("she is where the first drag ended, the second one given back", [now.at, now.ap, now.left, now.undo], [first.at, first.ap, first.left, first.undo]);
      } },
      { claim: "n832-undo-shared#2", fresh: true, text: "the undo needs nothing the page remembered: a copy of move.mjs just loaded, as after F5, puts her back (the real F5 is the player's part)", async run(t) {
        endBar(t); const s = t.who("Sylwen"), was = step(s), entry = [...document.querySelectorAll("script[src]")].map(x => x.src).find(x => /\/module\/twod12\.mjs/.test(x)), ground = entry ? entry.replace(/twod12\.mjs.*$/, "move.mjs") : new URL(foundry.utils.getRoute("systems/twod12/module/move.mjs"), document.baseURI).href; await t.select(s); await t.move(s, [3, 0]); await paid(t, s, 1);
        endBar(t); const M = await import(`${ground}?live-reload=${Date.now()}`); t.check("it is another copy, with an empty memory", M !== (await t.system("move")));
        t.equal("it answers that a movement was undone", await M.undoLastMove(s.id), true); await t.sleep(700); t.equal("her place, AP, squares and undo list are as before", step(s), was);
      } },
      { claim: "n832-undo-shared#1", kind: "player", fresh: true, text: "the player drags her, the GM presses Ctrl+Z: undone on both screens", async run(t) {
        await seat(t, "Sylwen"); const s = t.who("Sylwen"), was = step(s);
        await t.ask(`${PJ}arraste a Sylwen 3 quadrados. Ela andou nas duas telas?`); await paid(t, s, 1); t.check("she moved, for AP", step(s).at !== was.at && step(s).ap < was.ap, step(s));
        await t.select(s); await ctrlZ(t); await t.until(() => step(s).undo === 0, { what: "the drag undone by the GM", fail: true }); await t.sleep(600); const now = step(s); t.equal("she is back, with her AP and squares", [now.at, now.ap, now.left], [was.at, was.ap, was.left]);
        await t.ask("O GM desfez o movimento agora. A Sylwen voltou ao quadrado de onde saiu também na JANELA DO JOGADOR?");
      } },
      { claim: "n832-undo-shared#3", kind: "player", text: "the player's Ctrl+Z right after dropping undoes that drag", async run(t) {
        await seat(t, "Sylwen"); const s = t.who("Sylwen"), was = step(s), moves = t.hooks("moveToken", a => a[0]?.id);
        await t.ask(`${PJ}arraste a Sylwen 3 quadrados e aperte Ctrl+Z assim que soltar. Ela voltou?`); await t.sleep(800); const now = step(s);
        t.check("she did move", moves.some(x => x.args === s.id), "no movement of hers reached the GM"); t.equal("she is back, with her AP and squares, and nothing left to undo", [now.at, now.ap, now.left, now.undo], [was.at, was.ap, was.left, was.undo]);
      } },
      { claim: "n832-undo-shared#2", kind: "player", text: "after a real F5 the undo still works (on the player's page: the GM's F5 would end this script)", async run(t) {
        const p = await seat(t, "Sylwen"), s = t.who("Sylwen"), was = step(s), left = t.hooks("userConnected", a => [a[0]?.id, a[1]]);
        await t.ask(`${PJ}arraste a Sylwen 2 quadrados, aperte F5 e espere o mapa voltar. Depois aperte OK.`); t.check("the player's page was loaded again", left.some(x => x.args[0] === p.id && x.args[1] === false), "nobody left the game meanwhile"); t.check("her movement is still there to undo", step(s).undo === was.undo + 1, step(s));
        await seat(t); await t.ask(`${PJ}selecione a Sylwen e aperte Ctrl+Z. Ela voltou ao quadrado de onde saiu?`); await t.sleep(500); const now = step(s); t.equal("she is back, with her AP and squares", [now.at, now.ap, now.left, now.undo], [was.at, was.ap, was.left, was.undo]);
      } },
      { claim: "n832-undo-shared#4", kind: "player", fresh: true, text: "a player who doesn't own her can't undo her move", async run(t) {
        const p = await seat(t, "Kaela"), s = t.who("Sylwen"); if (s.actor.testUserPermission?.(p, "OWNER")) t.skip(`${p.name} owns every new creature here: log in a user with the role Player`);
        await t.move(s, [3, 0]); await paid(t, s, 1); const gone = step(s);
        await t.ask(`${PJ}este jogador não é dono da Sylwen. Clique nela, aperte Ctrl+Z e veja se há um botão Undo ou Move back para ela. Ela ficou parada e nada disso funcionou?`); await t.sleep(400); t.equal("she stands where she was, her movement paid", step(s), gone);
      } }
    ]
  },

  "chain-save": {
    async setup(t) { await saveSetup(t, ["Aveline", "Durgan", "Sylwen", "Kaela"]); },
    parts: [
      { claim: "chain-save#1", text: "the card: one head, the Tier lines, the stop's line, a row a creature, one Begin and no Roll all; exactly one line between two blocks", async run(t) {
        const c = await startChain(t, "Ogre", "Test Save Chain", ["Aveline", "Durgan", "Sylwen", "Kaela"]), dc = 11 + t.who("Ogre").actor.system.powerMod;
        t.equal("the head", c.head, `Body Save · DC ${dc} · Chain 4 creatures`); t.equal("one head", c.el.querySelectorAll(".cc-savehead").length, 1); t.check("the Tier lines", /T1 ?Vigor 2d6 ?T2 ?Vigor 1d6/.test(words(c.el)), words(c.el));
        t.equal("the stop's line", c.rule, "The chain stops on a Critical."); t.equal("one row a creature", c.names, ["Aveline", "Durgan", "Sylwen", "Kaela"]); t.equal("the foot", c.foot, "4 Saves, top first Begin"); t.equal("one Begin", c.chn.filter(x => x === "begin").length, 1); t.check("no Roll all", !c.el.querySelector('[data-twod12="saveRollAll"]'));
        const blocks = [".cc-savehead", ".cc-stiers", ".chn-rule", ".chn-rows", ".chn-ft"].map(q => t.need(c.el.querySelector(q), `the card's ${q}`)), rows = [...blocks[3].querySelectorAll(".chn-it")], lines = edgeLines(t, [...blocks, ...rows]);
        const between = (a, b) => { const lo = t.box(a).bottom - 3, hi = t.box(b).top + 3; return lines.filter(l => l.y >= lo && l.y <= hi && (l.el === a || l.el === b || a.contains(l.el) || b.contains(l.el))).length; };
        const what = ["the head", "the Tier lines", "the stop's line", "the rows", "the foot"]; for (let i = 1; i < blocks.length; i++) t.equal(`one line between ${what[i - 1]} and ${what[i]}`, between(blocks[i - 1], blocks[i]), 1);
        t.check("one line between two rows", rows.slice(1).every((r, i) => lines.filter(l => (l.el === r && Math.abs(l.y - t.box(r).top) < 2) || (l.el === rows[i] && Math.abs(l.y - t.box(rows[i]).bottom) < 2)).length === 1), () => lines.map(l => `${l.el.className} ${Math.round(l.y)}`));
        t.check("the card's columns hold: no name cut", !t.cutText(blocks[3]).length, t.cutText(blocks[3]));
      } },
      { claim: "chain-save#3", after: "chain-save#1", timeout: 60000, text: "reordered and begun: one Save window at a time in that order, only the row now has Roll, the waiting rows are dimmed; then Damage rolls each Tier once", async run(t) {
        await press(t, "up", "Sylwen"); await press(t, "up", "Sylwen"); const c0 = await press(t, "up", "Kaela"); t.equal("the new order, numbered", c0.rows.map(r => `${r.num} ${r.name}`), ["1 Sylwen", "2 Aveline", "3 Kaela", "4 Durgan"]);
        await press(t, "begin");
        for (const [k, [name, faces]] of [["Sylwen", [7, 8]], ["Aveline", [2, 5]], ["Kaela", [3, 4]], ["Durgan", [2, 3]]].entries()) {
          const w = await t.window(new RegExp(`Body Save.*${name}`)), c = await cardWhen(t, x => x.st.cur >= 0 && x.rows[k].roll, `${name}'s Save is now`);
          t.equal(`one window, ${name}'s`, rollWindows().map(x => new RegExp(name).test(titleOf(x))), [true]); t.check(`the head counts ${k + 1} of 4`, c.head.endsWith(`Chain ${k + 1} of 4`), c.head); t.equal("only the row now has Roll", c.rows.map(r => r.roll), [0, 1, 2, 3].map(i => i === k));
          if (k === 1) {
            t.check("the row now says whose Save it is", /Aveline makes their Save\./.test(c.rows[1].words), c.rows[1].words); t.check("the rows after it wait", c.rows.slice(2).every(r => r.wait && /Waiting$/.test(r.words)), c.rows.map(r => r.words));
            const ink = r => t.contrast(r.el.querySelector(".cc-cname")).ratio, lit = ink(c.rows[1]); t.check("the waiting rows are dimmed beside the row now", c.rows.slice(2).every(r => ink(r) < lit * 0.85), () => c.rows.slice(1).map(ink)); for (const r of c.rows.slice(2)) t.readable(`${r.name}, dimmed,`, r.el.querySelector(".cc-cname"), 3);
          }
          await rollIn(t, w, faces); await cardWhen(t, x => /T\d/.test(x.rows[k].words), `${name}'s result`);
        }
        const end = await cardWhen(t, x => x.st.cur === -2, "over"); t.check("the head says 4 of 4", end.head.endsWith("Chain 4 of 4"), end.head); t.equal("each row shows its Tier", end.rows.map(r => /T(\d)/.exec(r.words)?.[1]), ["2", "1", "1", "1"]); t.check("and its total", end.rows.every(r => /\d+/.test(words(r.el.querySelector(".cc-svtot")))), end.rows.map(r => r.words));
        const log = await t.dice({ d6: [6, 5, 2] }), hurt = n => t.who(n).actor.system.totalDamage; await t.click(button(t, '[data-twod12="ccSaveDamage"]')); await t.until(() => ["Sylwen", "Aveline", "Kaela", "Durgan"].every(n => hurt(n) > 0), { what: "everyone's damage", timeout: 9000, fail: true }); await t.sleep(400);
        t.equal("three d6 in all: 2d6 for Tier 1, 1d6 for Tier 2, each once", log.map(x => x.faces), [6, 6, 6]); t.check("the three on Tier 1 rolled the same damage", ["Aveline", "Kaela", "Durgan"].every(n => hurt(n) >= hurt("Sylwen")), () => ["Sylwen", "Aveline", "Kaela", "Durgan"].map(hurt));
      } },
      { claim: "chain-save#4", fresh: true, text: "a second press on Damage while the first still lands deals nothing more (bugs-F.md, 3)", async run(t) {
        await startChain(t, "Ogre", "Test Save Chain", ["Aveline", "Durgan"]); await press(t, "begin"); for (const n of ["Aveline", "Durgan"]) { await rollIn(t, await t.window(new RegExp(`Body Save.*${n}`)), [2, 3]); await cardWhen(t, x => /T\d/.test(x.rows[n === "Aveline" ? 0 : 1].words), `${n}'s result`); }
        await cardWhen(t, x => x.st.cur === -2, "over");
        const log = await t.dice({ d6: [1, 1, 1, 1] }), q = '[data-twod12="ccSaveDamage"]', a = t.who("Aveline"); const b0 = button(t, q); await t.click(b0); let again = 0;
        await t.until(() => { const b = card(t)?.el.querySelector(q); if (!b || b === b0 || b.disabled || !b.isConnected) return false; again++; b.click(); return true; }, { timeout: 2500, every: 5, soft: true }); await t.until(() => a.actor.system.totalDamage > 0, { what: "the damage landing", timeout: 8000 }); await t.sleep(2500); t.equal("the damage was rolled once: 2d6", log.map(x => x.faces), [6, 6]); if (!again) t.note("no new Damage button came while the damage landed");
      } },
      { claim: "chain-save#2", kind: "player", fresh: true, text: "the player gets the Save windows of their own creatures, one at a time and in order; the GM gets the others'", async run(t) {
        await seat(t, "Aveline", "Durgan"); await startChain(t, "Ogre", "Test Save Chain", ["Aveline", "Durgan", "Sylwen"]); await press(t, "begin"); await t.sleep(900); t.equal("no Save window opened on the GM's page", rollWindows().map(titleOf), []);
        await t.ask(`${PJ}abriu uma janela só, "Body Save: Aveline"? Aperte Roll nela; depois abre a do Durgan, aperte Roll também. Aí aperte OK aqui. (Se um Critical parar a corrente antes, aperte Pular.)`);
        const c = await cardWhen(t, x => x.st.rows.filter(r => r.state === "done" || r.state === "stop").length >= 2 || x.st.cur === -2, "the player's two Saves on it", 5000);
        t.check("their results are on the GM's card", c.rows.slice(0, 2).every(r => /T\d/.test(r.words)) || /stopped at 1/.test(c.head), c.rows.map(r => r.words)); if (c.st.cur !== -2) t.check("now the GM gets Sylwen's, whose player isn't there", /Sylwen/.test(titleOf(await t.window("rolldlg"))), rollWindows().map(titleOf)); else t.note("a Critical Save stopped the chain before Sylwen's");
      } }
    ]
  },

  "chain-save-crit": {
    async setup(t) { await saveSetup(t, ["Aveline", "Durgan", "Sylwen"]); },
    parts: [
      { claim: "chain-save-crit#1", text: "Durgan's Critical stops the chain: head, gold pill, Stops, Sylwen Not reached and dimmed, the last line; Sylwen is never asked", timeout: 45000, async run(t) {
        await startChain(t, "Ogre", "Test Save Chain", ["Aveline", "Durgan", "Sylwen"]); await press(t, "begin"); await rollIn(t, await t.window(/Body Save.*Aveline/), [2, 5]); await rollIn(t, await t.window(/Body Save.*Durgan/), [10, 11], { dc: 1 });
        const c = await cardWhen(t, x => x.st.cur === -2, "stopped"), [ave, dur, syl] = c.rows; await t.sleep(500);
        t.check("the head says Chain stopped at 2", c.head.endsWith("Chain stopped at 2"), c.head); t.check("Durgan's row says Stops", /Stops/.test(dur.words), dur.words); t.check("Aveline's has neither", !/Stops/.test(ave.words) && !ave.el.querySelector(".cc-pill.crit"), ave.words);
        const pill = t.need(dur.el.querySelector(".cc-pill.crit"), "the Critical pill on Durgan's row"), bg = t.rgba(t.css(pill, "backgroundColor")), gold = t.rgba(t.css(pill, "--ui-crit-bg")); t.near("the pill has the theme's gold", Math.max(...bg.slice(0, 3).map((v, i) => Math.abs(v - gold[i]))), 0, 3);
        t.check("a gold: more red than green, more green than blue", bg[3] > 0.9 && bg[0] > bg[1] + 15 && bg[1] > bg[2] + 30, bg); t.readable("the pill's words", pill);
        t.check("Sylwen's row reads Not reached", /Not reached$/.test(syl.words) && syl.off && !syl.roll, syl.words); const dim = r => parseFloat(t.css(r.el.querySelector(".cc-cname"), "opacity")) || 0; t.check("it is dimmed beside Aveline's", dim(syl) > 0 && dim(syl) <= 0.7 && dim(ave) === 1, [dim(syl), dim(ave)]);
        t.equal("the last line", c.foot, "The chain stops: Durgan's Save is a Tier 3, a Critical."); t.equal("nobody asked Sylwen", rollWindows().map(titleOf), []);
      } },
      { claim: "chain-save-crit#2", after: "chain-save-crit#1", text: "Damage deals every row's; the card folds to its head and the two who rolled; the Encounter Log says stopped at Durgan", async run(t) {
        await t.dice({ d6: [6, 5] }); await t.click(button(t, '[data-twod12="ccSaveDamage"]')); await t.until(() => t.who("Aveline").actor.system.totalDamage > 0, { what: "Aveline's damage", timeout: 8000, fail: true });
        const el = () => t.cardEl(lastWith("chainRun")), fold = await t.until(() => { const d = el()?.querySelector("details.cc-fold"); return d && !el().querySelector('[data-twod12="ccSaveDamage"]') ? d : null; }, { what: "the card folded", timeout: 6000, fail: true }); await t.sleep(200);
        t.check("the rows are inside the fold, closed", !!fold.querySelector(".chn-rows") && !fold.hasAttribute("open")); const chips = [...el().querySelectorAll(".cc-foldc")].map(e => ({ w: words(e), crit: !!e.querySelector(".cc-pill.crit") }));
        t.check("its chips are Aveline and Durgan, his a Critical", chips.length === 2 && chips.some(x => /Durgan/.test(x.w) && x.crit) && chips.some(x => /Aveline/.test(x.w) && !x.crit), chips);
        (await t.system("enclog")).toggleEncounterLog(); const w = await t.window("twod12-encounter-log"), tab = t.$('[data-tab="log"]', w.element); if (tab) await t.click(tab); await t.until(() => /Test Save Chain/.test(words(w.element)), { what: "the Action in the Encounter Log", fail: true }); t.check("the Encounter Log says stopped at Durgan", /chain: 2 of 3, stopped at Durgan/.test(words(w.element)), () => words(w.element).slice(0, 280));
      } }
    ]
  },

  "chain-order": {
    setup: tumbleSetup,
    parts: [
      { claim: "chain-order#1", text: "a row dragged by its handle with the mouse goes to the top; the arrow moves it down one; the cross takes a row out; the numbers follow", async run(t) {
        const c = await startChain(t, "Tobin", "Tumble", LINKS); t.equal("the first order", c.names, LINKS); const ogre = c.rows[2], grip = t.need(ogre.el.querySelector(".chn-grip"), "the ogre's handle"); grip.scrollIntoView?.({ block: "center" }); await t.sleep(150);
        // the browser's own drag can't be started by a script: its events, at the mouse's real places, on what lies under the mouse there
        const g = t.box(grip), first = t.box(c.rows[0].el), from = t.at(g.x, g.y), top = { x: first.x, y: first.top + first.height * 0.25 }, over = t.at(top.x, top.y); t.check("the handle is what the mouse finds there, in the ogre's row", from?.closest?.(".chn-it") === ogre.el, from); t.check("the row can be dragged", ogre.el.draggable === true); t.check("the mouse is over the first row", over?.closest?.(".chn-it") === c.rows[0].el, over);
        const data = typeof DataTransfer === "function" ? new DataTransfer() : { setData() {} }, fire = (el, type, x, y) => el.dispatchEvent(new (globalThis.DragEvent ?? PointerEvent)(type, { bubbles: true, cancelable: true, composed: true, dataTransfer: data, clientX: x, clientY: y }));
        const rev = Number(c.st.rev) || 0; fire(from?.closest?.(".chn-it") ?? ogre.el, "dragstart", g.x, g.y); await t.frames(1); fire(over?.closest?.(".chn-it") ? over : c.rows[0].el, "dragover", top.x, top.y); await t.frames(1);
        const mid = card(t); t.equal("the row follows the mouse before it is let go, renumbered", mid.rows.map(r => `${r.num} ${r.name}`), ["1 Ogre", "2 Orc", "3 Goblin"]); fire(ogre.el, "drop", top.x, top.y); fire(ogre.el, "dragend", top.x, top.y);
        await t.until(() => (Number(card(t)?.st.rev) || 0) > rev, { what: "the dragged order is written", timeout: 3000, fail: true }); await t.sleep(100); const a = card(t); t.equal("dropped: the order is written", [a.st.order.map(i => a.st.rows.find(r => r.i === i).name), card(t).rows.map(r => r.num)], [["Ogre", "Orc", "Goblin"], ["1", "2", "3"]]);
        const b = await press(t, "down", "Ogre"); t.equal("its arrow: down one", b.rows.map(r => `${r.num} ${r.name}`), ["1 Orc", "2 Ogre", "3 Goblin"]); const d = await press(t, "rm", "Orc"); t.equal("the cross: the orc's row is gone, the numbers close up", d.rows.map(r => `${r.num} ${r.name}`), ["1 Ogre", "2 Goblin"]);
      } },
      { claim: "chain-order#3", after: "chain-order#1", text: "with the orc targeted beside the others the crosshairs bring it back last; T alone lets the other targets go, Shift+T keeps them", async run(t) {
        await t.target("Ogre", "Goblin", "Orc"); const c = await press(t, "retarget"); t.equal("the orc comes back last", c.names, ["Ogre", "Goblin", "Orc"]);
        const orc = t.who("Orc"), now = () => [...game.user.targets].map(x => x.document?.name ?? x.name).sort(), over = async () => { canvas.tokens.activate?.(); await t.mapMove(orc); await t.until(() => canvas.tokens.hover === orc.token || orc.token.hover, { what: "the mouse over the orc's token (Foundry's hover)", timeout: 2000 }); };
        await t.target("Ogre", "Goblin"); await over(); await foundryKey(t, "KeyT", { shift: true }); await t.sleep(300); t.equal("Shift+T adds the orc to the targets", now(), ["Goblin", "Ogre", "Orc"]);
        await t.target("Ogre", "Goblin"); await over(); await foundryKey(t, "KeyT"); await t.sleep(300); t.equal("T alone targets the orc and lets go of the others", now(), ["Orc"]);
        const one = await press(t, "retarget"); t.equal("the crosshairs take the creatures targeted now, the orc alone", one.names, ["Orc"]);
      } },
      { claim: "chain-order#1", kind: "player", fresh: true, text: "on the player's screen: nothing to press while Tobin isn't theirs; once he is, their drag, arrow and cross change the order on the GM's card", async run(t) {
        const p = await seat(t); if (t.who("Tobin").actor.testUserPermission?.(p, "OWNER")) t.note(`${p.name} owns every new creature: the first question means nothing`);
        await startChain(t, "Tobin", "Tumble", LINKS); await t.sleep(500); await t.ask(`${PJ}no chat, o card Tumble mostra só "Tobin sets the order, then the GM begins.", sem setas, X, pegador nem Begin?`);
        await t.own("Tobin"); await t.sleep(400); await press(t, "down", "Orc"); const c0 = await press(t, "up", "Orc"); t.equal("the order at the start", c0.names, LINKS);
        await t.ask(`${PJ}agora o jogador é dono do Tobin. No card Tumble, arraste o Ogre pelo pegador (os pontinhos) até o topo. Ele ficou em 1?`); await t.sleep(300); t.equal("the GM's card has the player's order", card(t).rows.map(r => `${r.num} ${r.name}`), ["1 Ogre", "2 Orc", "3 Goblin"]);
        await t.ask(`${PJ}aperte a seta para baixo do Ogre uma vez, depois o X do Orc. Sobraram Ogre e Goblin?`); await t.sleep(300); t.equal("the GM's card: the ogre down one, then the orc gone", card(t).rows.map(r => `${r.num} ${r.name}`), ["1 Ogre", "2 Goblin"]);
      } }
    ]
  },

  "chain-begin": {
    async setup(t) { await tumbleSetup(t); await tumbleBane(t, "Orc"); },
    parts: [
      { claim: "chain-begin#1", timeout: 45000, text: "Begin waits for the Attribute; Appeal picked and Begin pressed twice: one window at a time, (link 1 of 3) to (link 3 of 3), on the screen and free, each against its creature's Appeal DC; the orc's alone has the Bane; each roll's card comes, the chain's card under it", async run(t) {
        await startChain(t, "Tobin", "Tumble", LINKS); t.check("Begin waits for the Attribute", button(t, "begin").disabled); await press(t, PICK(0)); const b = button(t, "begin"), dc = n => 11 + t.who(n).actor.system.attributes.appeal, mod = t.who("Tobin").actor.system.attributes.appeal; t.equal("picked, the button", words(b), "Begin: Appeal"); await t.click(b); if (b.isConnected && !b.disabled) await t.click(b);
        for (const [k, [name, faces]] of [["Orc", [7, 8]], ["Goblin", [5, 6]], ["Ogre", [9, 10]]].entries()) {
          const w = await t.window(new RegExp(`${name}.*\\(link`), { timeout: 6000 }); await t.sleep(250); t.check(`${name}: (link ${k + 1} of 3)`, titleOf(w).endsWith(`(link ${k + 1} of 3)`), titleOf(w)); t.equal(`${name}: one window`, rollWindows().map(titleOf).length, 1); wellPlaced(t, `the window (link ${k + 1} of 3)`, w); const said = words(w.element);
          t.check(`${name}: against its own Appeal DC`, dcIn(w) === dc(name) || new RegExp(`Against ${name}: Appeal DC ?${dc(name)}\\b`).test(said), `${dcIn(w)}, expected ${dc(name)}`); t.equal(`${name}: the Bane in its window`, /▼1 Off Balance/.test(said), name === "Orc");
          if (!k) { const c = await cardWhen(t, x => x.st.cur >= 0, "begun"); t.equal("Begin and the order's buttons are gone", c.chn.filter(x => ["begin", "up", "down", "rm", "retarget"].includes(x)), []); }
          const had = allMessages().length; await rollIn(t, w, faces); const c = await cardWhen(t, x => /T\d/.test(x.rows[k].words), `${name}'s result`), r = c.st.rows.find(x => x.name === name), total = faces[0] + faces[1] + mod - (name === "Orc" ? 1 : 0);
          t.equal(`${name}: the roll's total, the Bane counted for the orc only`, [r.total, r.dc], [total, dc(name)]); t.check(`${name}: the row says total vs DC`, c.rows[k].words.endsWith(`${r.total} vs DC ${r.dc}`) && c.rows[k].words.includes(`T${r.tier}`), c.rows[k].words); const said2 = allMessages().slice(-2).map(m => words(t.cardEl(m)));
          t.check(`${name}: the roll's own card came, the chain's card under it`, allMessages().length > had && new RegExp(`Appeal.*${name}`).test(said2[0]) && allMessages().at(-1).id === c.msg.id, () => said2.map(x => x.slice(0, 80)));
        }
        t.equal("one chain card in the chat", allMessages().filter(m => flag(m, "chainRun")).length, 1); t.equal("the chain is over", card(t).st.cur, -2);
      } },
      { claim: "chain-begin#2", fresh: true, text: "the Effect that Set it up makes gives the orc's window its Bane (bugs-F.md, 4)", async run(t) {
        const orc = t.who("Orc"), I = Item.implementation ?? Item, none = async () => {}; for (const e of [...orc.actor.effects].filter(x => /Off Balance/.test(x.name))) await e.delete();
        await (await t.system("checkstage")).stageRecipes()["chain-begin"].stage({ spawn: async n => ({ actor: n === ORC ? orc.actor : null }), createWorldEffect: async (name, rules) => new I({ _id: "liveRecipeBane00", name, type: "effect", img: "icons/svg/aura.svg", system: { rules } }), startCombat: none, select: none, target: none }); t.check("the recipe gave the orc its Effect", [...orc.actor.effects].some(e => /Tumble Bane/.test(e.name)), [...orc.actor.effects].map(e => e.name));
        await startChain(t, "Tobin", "Tumble", ["Orc", "Goblin"]); await press(t, PICK(0)); await t.click(button(t, "begin")); const w = await t.window(/link 1 of 2/); t.check("the orc's window has its 1 Bane", /▼1 Tumble Bane/.test(words(w.element)), () => words(w.element).slice(0, 280));
      } },
      { claim: "chain-begin#3", fresh: true, text: "a Tier 1 stops Tumble's chain, as its Basic Action says (bugs-F.md, 2)", async run(t) {
        const c = await startChain(t, "Tobin", "Tumble", LINKS); t.check("the card says that the chain can stop", !/goes to the last target/.test(c.rule), c.rule);
        await press(t, PICK(0)); await t.click(button(t, "begin")); await rollIn(t, await t.window(/link 1 of 3/), [1, 2]); const e = await cardWhen(t, x => /T\d/.test(x.rows[0].words), "the first roll"); t.equal("the first roll is a Tier 1", e.st.rows[0].tier, 1); t.equal("the chain has stopped there", e.st.cur, -2);
      } },
      { claim: "chain-begin#1", kind: "player", fresh: true, text: "the GM presses Begin: every window opens on Tobin's player's screen only, one after another, and their rolls reach the GM's card", async run(t) {
        const p = await seat(t, "Tobin"); await startChain(t, "Tobin", "Tumble", LINKS); await t.ask(`${PJ}no card Tumble, clique em Appeal. O botão ficou marcado, sem nenhum Begin no card do jogador?`); t.equal("the player's choice is on the GM's Begin", words(button(t, "begin")), "Begin: Appeal"); await press(t, "begin"); await t.sleep(900); const here = t.appears(".application.rolldlg"); t.equal("no roll window on the GM's page", rollWindows().map(titleOf), []);
        await t.ask(`${PJ}abriu uma janela só, inteira na tela, "Appeal roll vs Orc" com "(link 1 of 3)", e com 1 Bane (▼1 Off Balance)? Ainda não role.`);
        await t.ask(`${PJ}aperte Roll. Abriu em seguida a do Goblin, "(link 2 of 3)", sem Bane? Role essa e a próxima; depois aperte OK aqui. (Se a corrente parar num Tier 1, "The chain stops", aperte OK também: isso está certo.)`);
        const c = await cardWhen(t, x => x.st.cur === -2, "over", 5000), did = c.st.order.map(i => c.st.rows.find(r => r.i === i)).filter(r => ["done", "stop"].includes(r.state)); t.check("the rolls are on the GM's card", did.length === 3 || did.at(-1)?.state === "stop", c.rows.map(r => r.words)); t.check("each with its total against that creature's Appeal DC", did.every(r => Number.isFinite(r.total) && r.dc === 11 + t.who(r.name).actor.system.attributes.appeal), did.map(r => [r.name, r.total, r.dc]));
        t.check("the player rolled them", allMessages().filter(m => authorId(m) === p.id && /Appeal/.test(m.content)).length >= did.length, allMessages().map(authorId)); t.check("the GM never got a window", here.at === null, "a roll window opened on the GM's page");
      } }
    ]
  },

  "chain-gm": {
    async setup(t) { await tumbleSetup(t); await tumbleBane(t, "Orc"); },
    parts: [
      { claim: "chain-gm#flow", timeout: 45000, text: "with nobody for Tobin, Begin: Instinct gives the GM every window, one at a time, each against its creature's Instinct DC", async run(t) {
        await startChain(t, "Tobin", "Tumble", LINKS); await press(t, PICK(1)); const b = button(t, "begin"); t.equal("the button", words(b), "Begin: Instinct"); await t.click(b);
        for (const [k, [name, faces]] of [["Orc", [7, 8]], ["Goblin", [6, 9]], ["Ogre", [9, 10]]].entries()) {
          const w = await t.window(new RegExp(`${name}.*\\(link`), { timeout: 6000 }), dc = 11 + t.who(name).actor.system.attributes.instinct; await t.sleep(200); t.check(`${name}: (link ${k + 1} of 3)`, titleOf(w).endsWith(`(link ${k + 1} of 3)`), titleOf(w)); t.equal(`${name}: one window, an Instinct roll`, rollWindows().map(x => /^Instinct roll/.test(titleOf(x))), [true]); t.check(`${name}: against its Instinct DC`, dcIn(w) === dc || new RegExp(`Instinct DC ?${dc}\\b`).test(words(w.element)), `${dcIn(w)}, expected ${dc}`);
          await rollIn(t, w, faces); const c = await cardWhen(t, x => /T\d/.test(x.rows[k].words), `${name}'s result`); t.equal(`${name}: that DC is on its row`, c.st.rows.find(x => x.name === name).dc, dc);
        }
        t.equal("the chain is over", (await cardWhen(t, x => x.st.cur === -2, "over")).rows.length, 3);
      } }
    ]
  },

  "dsn-effects-wait": {
    async setup(t) {
      await t.spawn(KAE, { col: 7, row: 9, name: "Kaela" }); await t.spawn(TIR, { col: 7, row: 11, name: "Tirza" }); await t.spawn(ORC, { col: 11, row: 9, name: "Orc" }); await t.combat(null, { order: ["Kaela", "Tirza", "Orc"] }); await t.turnOf("Kaela");
      await t.put("Orc", "Vulnerable", { value: 2, origin: "Kaela" }); await t.openChat();
    },
    parts: [
      { claim: "dsn-effects-wait#1", text: "Blood Bloom used: its card with the orc's Save, no die rolled; Their Saves reads Vulnerable ▼2 once", async run(t) {
        const { window: w0 } = await t.use("Kaela", "Blood Bloom", { wait: 5000 }), old = new Set(rollWindows()), log = await t.dice({}); t.need(w0, "Blood Bloom's window"); await t.click(t.need(t.$('[data-act="place"]', w0.element), "the window's Place button")); await t.sleep(400); await t.mapClick("Orc");
        const w = await t.until(() => rollWindows().find(x => x.element.isConnected && !x.element.hidden && /Their Saves/.test(words(x.element)) && (!old.has(x) || !x.element.querySelector('[data-act="place"].rd-placebig'))), { what: "Blood Bloom's window with the area placed" });
        const fold = t.$$('[data-act="grp"]', w.element).find(b => /Their Saves/.test(words(b))); if (fold?.getAttribute("aria-expanded") === "false") { await t.click(fold); await t.sleep(80); }
        const said = words(w.element), i = said.indexOf("Their Saves"), j = said.indexOf("The damage", i), theirs = said.slice(i, j > i ? j : i + 200); t.equal("Their Saves names Vulnerable once", (theirs.match(/Vulnerable/g) ?? []).length, 1); t.check("as ▼2", /▼2 Vulnerable/.test(theirs), theirs);
        await t.click(t.need(t.$('[data-act="roll"]', w.element), "its Use button")); const m = await t.until(() => lastWith("saveCard"), { what: "the Save card" }); await t.sleep(400); t.equal("no die was rolled on use", log.map(x => x.faces), []); t.check("the card has the orc's Save still to roll", !!t.cardEl(m)?.querySelector('[data-twod12="saveRoll"]') && /Orc/.test(words(t.cardEl(m))), words(t.cardEl(m)));
      } },
      { claim: "dsn-effects-wait#2", after: "dsn-effects-wait#1", text: "the orc's Save rolls its two d12 only; the card reads Vulnerable ▼2 once and its total has those Banes (bugs-F.md, 1)", async run(t) {
        const m = t.need(lastWith("saveCard"), "Blood Bloom's card"); await t.click(t.need(t.cardEl(m).querySelector('[data-twod12="saveRoll"]'), "the Save's Roll")); const w = await t.window("rolldlg"), said = words(w.element); t.check("the window takes 2 Banes off", /▼2 Vulnerable/.test(said), said.slice(0, 280)); const log = await rollIn(t, w, [2, 5]);
        const r = await t.until(() => flag(lastWith("saveCard"), "saveCard")?.rows[0].result, { what: "the Save's result on the card", timeout: 12000 }); await t.sleep(300); t.equal("two d12 and nothing else", log.map(x => x.faces), [12, 12]); const c = words(t.cardEl(lastWith("saveCard"))); t.equal("the card names Vulnerable once", (c.match(/Vulnerable/g) ?? []).length, 1);
        t.check("the card's sum reads Vulnerable as Banes", /(▼|−) ?2 Vulnerable/.test(c), c.slice(0, 280)); t.equal("the total: 2 + 5 + Instinct − 2", r.total, 2 + 5 + t.who("Orc").actor.system.attributes.instinct - 2);
      } },
      { claim: "dsn-effects-wait#3", after: "dsn-effects-wait#2", text: "Damage pressed: only now the damage dice roll, the Tier's, and they land on the orc (with Dice So Nice on: thrown then, and landed first)", async run(t) {
        const o = t.who("Orc"), was = o.actor.system.totalDamage, m = t.need(lastWith("saveCard"), "the Save card"), on = !!game.dice3d && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()), log = await t.dice({ d4: [2, 2, 2] }), h = dsnLog(t, ["updateActor"]); await t.sleep(500); t.equal("nothing rolls before the press", [log.length, h.filter(x => x.hook === "diceSoNiceRollStart").length], [0, 0]);
        await t.click(t.need(t.cardEl(m).querySelector('[data-twod12="ccSaveDamage"]'), "the card's Damage button")); await t.until(() => o.actor.system.totalDamage > was, { what: "the damage on the orc", timeout: 12000, fail: true }); await t.sleep(300); t.check("only d4s, the Tier's damage", log.length > 0 && log.every(x => x.faces === 4), log.map(x => x.faces));
        if (!on) t.skip("Dice So Nice is off (Manage Modules, then its settings, Enable 3D dice): turn it on and run this test again"); const land = h.find(x => x.hook === "diceSoNiceRollComplete"), hurt = h.find(x => x.hook === "updateActor" && x.args[0]?.uuid === o.actor.uuid); t.equal("Dice So Nice: one throw", h.filter(x => x.hook === "diceSoNiceRollStart").length, 1); t.check("the damage lands after its dice", land && hurt && hurt.at >= land.at - 20, h.map(x => [x.hook, Math.round(x.at)]));
      } },
      { claim: "dsn-effects-wait#2", fresh: true, text: "Tirza's Hexing Stare: the Effect of a failed Save comes on the orc, with Dice So Nice on only after the Save's dice have landed", async run(t) {
        await t.turnOf("Tirza"); await t.select("Tirza"); await t.target("Orc"); const { window: u } = await t.use("Tirza", "Hexing Stare", { wait: 5000 }); if (u) await t.click(t.need(t.$('[data-act="roll"]', u.element), "its Use button")); const m = await t.until(() => lastWith("saveCard"), { what: "Hexing Stare's Save card" }); await t.sleep(300);
        const on = !!game.dice3d && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()), h = dsnLog(t, ["createActiveEffect"]), ends = dsnThrows(t); await t.click(t.need(t.cardEl(m).querySelector('[data-twod12="saveRoll"]'), "the Save's Roll")); await rollIn(t, await t.window("rolldlg"), [2, 3]);
        const riled = () => h.find(x => x.hook === "createActiveEffect" && /^Riled/.test(x.args[0]?.name ?? "")); await t.until(riled, { what: "Riled on the orc", timeout: 12000, fail: true }); t.check("the orc is Riled", [...t.who("Orc").actor.effects].some(e => /^Riled/.test(e.name)));
        if (!on) t.skip("Dice So Nice is off (Manage Modules, then its settings, Enable 3D dice): turn it on and run this test again"); if (ends.length && !ends.some(x => x.shown)) t.skip("Dice So Nice showed no dice for this Save (its settings hide them)"); t.check("Riled comes after the dice have landed", ends.length > 0 && riled().at >= ends[0].at - 20, { log: h.map(x => [x.hook, Math.round(x.at)]), landed: ends.map(x => Math.round(x.at)) });
      } }
    ]
  },

  "fx10-players": {
    async setup(t) {
      await t.spawn(THA, { col: 7, row: 8, name: "Thaugrim" }); await t.spawn(KAE, { col: 6, row: 12, name: "Kaela" }); await t.spawn(ORC, { col: 8, row: 8, name: "Orc" });
      await t.who("Orc").actor.update({ "system.useEscalation": true }); await t.give("Orc", "Swing and a Miss", "features"); await t.give("Kaela", "Cinder Stride"); await t.combat(null, { order: ["Thaugrim", "Kaela", "Orc"] }); await t.turnOf("Thaugrim");
    },
    parts: [
      { claim: "fx10-players#1", text: "a Tier 2 against the orc raises nothing; a Tier 1 raises its Escalation by 1; a second one in the fight raises nothing", async run(t) {
        const o = t.who("Orc"), esc = () => o.actor.system.escalation, e0 = esc(), hit = async tier => { await t.setAP("Thaugrim", 4); await t.target("Orc"); await t.use("Thaugrim", "Basic Attack", { tier }); await t.sleep(900); return esc(); };
        t.equal("after a Tier 2", await hit(2), e0); t.equal("after a Tier 1", await hit(1), e0 + 1); t.equal("after another Tier 1", await hit(1), e0 + 1);
      } },
      { claim: "fx10-players#2", timeout: 45000, text: "Kaela's Cinder Stride: its Trail is on the map as the movement ends, drawn, over the 3 squares she left", async run(t) {
        await t.turnOf("Kaela"); const k = t.who("Kaela"), from = { col: k.col, row: k.row }, { window: w } = await t.use("Kaela", "Cinder Stride", { wait: 5000 }); if (w) await t.click(t.need(t.$('[data-act="roll"]', w.element), "its Use button")); await t.until(() => flag(k.combatant, "trail") && flag(k.combatant, "freeMove"), { what: "Cinder Stride's movement", timeout: 6000 });
        await t.move(k, [3, 0]); await t.until(() => (flag(k.combatant, "trail")?.steps?.length ?? 0) > 3, { what: "her 3 squares written down" }); t.equal("no Trail while she still moves", [...t.scene.regions].length, 0); await endMove(t); const r = await t.until(() => [...t.scene.regions][0], { what: "the Trail on the scene", timeout: 6000, fail: true }); await t.sleep(400); trailDrawn(t, r, from);
      } },
      { claim: "fx10-players#1", kind: "player", fresh: true, text: "a Tier 1 from the player's screen raises the orc's Escalation by 1, by the GM's page; once in the fight", async run(t) {
        const p = await seat(t, "Thaugrim", "Kaela"), o = t.who("Orc"), e0 = o.actor.system.escalation, ups = t.hooks("updateActor", a => ({ id: a[0]?.uuid, esc: a[1]?.system?.escalation, by: a[3] })); await banesAgainst(t, o, 5);   // the player's dice can't be set from here: with 5 Banes a Tier 1 is more likely than not
        await t.setAP("Thaugrim", 4); await t.ask(`${PJ}selecione o Thaugrim, mire no Orc e use Basic Attack até sair um Tier 1. Saiu? (Se acabar o AP antes, aperte Pular.)`); await t.sleep(700); if (o.actor.system.escalation === e0 && !allMessages().some(m => authorId(m) === p.id && (flag(m, "cc")?.rows ?? []).some(r => r.tier === 1))) t.skip("no Tier 1 came from the player: run it again"); const mine = ups.filter(x => x.args.id === o.actor.uuid && x.args.esc !== undefined);
        t.equal("the orc's Escalation is 1 higher", o.actor.system.escalation, e0 + 1); t.equal("the GM's page wrote it, once", mine.map(x => x.args.by), [game.user.id]); t.check("the player made the attack", allMessages().some(m => authorId(m) === p.id), allMessages().map(authorId));
      } },
      { claim: "fx10-players#2", kind: "player", fresh: true, text: "Cinder Stride from the player's screen: the Trail is made and drawn on both screens", async run(t) {
        const p = await seat(t, "Thaugrim", "Kaela"); if (p.role > (CONST.USER_ROLES?.PLAYER ?? 1)) t.note(`${p.name} has more than the role Player: whether a plain Player may make the Trail isn't shown`); await t.turnOf("Kaela"); const k = t.who("Kaela"), from = { col: k.col, row: k.row };
        await t.ask(`${PJ}selecione a Kaela, use Cinder Stride, arraste-a 3 quadrados para a direita em linha reta e aperte End move. A trilha de fogo aparece no mapa das duas telas?`); const r = await t.until(() => [...t.scene.regions][0], { what: "the Trail on the scene", timeout: 3000, fail: true }); await t.sleep(300); t.equal("she went 3 squares to the right", [k.col, k.row], [from.col + 3, from.row]); trailDrawn(t, r, from);
      } }
    ]
  },

  "n935-guitar": {
    async setup(t) { await t.spawn(AVE, { col: 8, row: 9, name: "Aveline" }); await t.spawn(ORC, { col: 9, row: 9, name: "Orc" }); await t.combat(null, { order: ["Aveline", "Orc"] }); await t.turnOf("Aveline"); },
    parts: [
      { claim: "n935-guitar#1", timeout: 45000, text: "the 28 files load and decode; an attack plays a note for each number and a riff on the result, the heroes' set; the bar fades only after the riff's own length, and nothing turns the riff down; the damage has its riff", async run(t) {
        const e = await listen(t), bad = e.files.filter(f => f.error || !(f.buffer.duration > 0.05)); t.equal("the 28 files decode", [e.files.length, bad.map(f => `${f.name}: ${f.error ?? "empty"}`)], [28, []]); t.note(`ms to ring out: ${e.files.filter(f => f.buffer).map(f => `${f.name.replace("guitar/heroes/", "h/").replace("guitar/enemies/", "e/")} ${f.ring}`).join(", ")}`);
        const a = await attack(t, "Aveline", "Orc", [7, 9]), anim = flag(a.msg, "rollAnim"), l = e.names(), riff = e.log.filter(x => /\/tier\d$/.test(x.name)), ring = e.ringOf(riff[0]?.name); t.check("every file played is the heroes'", l.length > 0 && l.every(n => n.startsWith("guitar/heroes/")), l); t.equal("nothing else sounds, Foundry's own dice sound neither", e.others(), []);
        t.equal("a note for each die, their sum and each modifier", l.filter(n => /\/step/.test(n)).length, t.need(anim, "the roll's animation on its card").dice.length + 1 + anim.mods.length); t.equal("one riff, its Tier's, last", [riff.length, l.at(-1)], [1, `guitar/heroes/tier${anim.tier}`]);
        t.check("the bar begins to fade only when the riff has rung out", a.fade - riff[0]?.at >= Math.max(1250, ring) - 40, `faded after ${Math.round(a.fade - riff[0]?.at)} ms, the riff rings ${ring} ms`); t.equal("nothing turns the riff down meanwhile", e.log.filter(x => x.what === "down" && x.at > riff[0]?.at + 5 && x.at < riff[0]?.at + ring).length, 0);
        const from = e.log.length, b = t.need([...t.cardEl(a.msg).querySelectorAll('[data-twod12="damage"], [data-twod12="ccDamage"], button')].find(x => x.matches('[data-twod12="damage"], [data-twod12="ccDamage"]') || words(x) === "Damage"), "the card's Damage button"); await t.click(b); await t.sleep(300); const w = t.windowOf("rolldlg") ?? t.windowOf("dmgwin"); if (w) await t.click(t.need([...w.element.querySelectorAll("button")].filter(x => /^(Roll|Damage)/.test(words(x))).at(-1), "the damage window's button"));
        const d = await t.until(() => e.log.slice(from).find(x => /\/damage$/.test(x.name)), { what: "the damage's riff", timeout: 12000, fail: true }); t.equal("the damage's riff is the heroes'", d.name, "guitar/heroes/damage");
      } },
      { claim: "n935-guitar#2", timeout: 45000, text: "the orc's attack plays the enemies' set, note for note and its riff", async run(t) {
        const e = await listen(t); await attack(t, "Orc", "Aveline", [6, 9]); const l = e.names(); t.check("notes and a riff", l.length > 2 && /\/tier\d$/.test(l.at(-1)), l); t.check("all of them the enemies' set", l.length > 0 && l.every(n => n.startsWith("guitar/enemies/")), l); const same = NAMES.filter(n => { const [h, x] = SETS.map(s => e.files.find(f => f.name === `${s}/${n}`)?.buffer); return h && x && fileOf([{ name: "x", buffer: h }], x); }); t.equal("no file is the same in both sets", same, []);
      } },
      { claim: "n935-guitar#3", text: "the roll animation off: the result's riff alone, no notes and no bar; with Dice So Nice on, not before its dice stop", async run(t) {
        const e = await listen(t, { anim: false }), h = dsnLog(t), on = !!game.dice3d && (typeof game.dice3d.isEnabled !== "function" || game.dice3d.isEnabled()), bar = t.appears(".ra-anchor"); await attack(t, "Aveline", "Orc", [10, 11], { tally: false }); if (on) await t.until(() => e.names().length, { timeout: 15000, soft: true }); const l = e.names();
        t.check("one riff, the result's", l.length === 1 && /^heroes\/(tier\d|crit)$/.test(l[0]), l); t.equal("nothing else sounds", e.others(), []); t.check("no bar", bar.at === null); if (!on) t.skip("Dice So Nice is off (Manage Modules, then its settings, Enable 3D dice): turn it on and run this test again"); const land = h.find(x => x.hook === "diceSoNiceRollComplete"); t.check("it plays after the 3D dice stop", land && e.log.find(x => x.what === "file")?.at >= land.at - 20, h.map(x => [x.hook, Math.round(x.at)]));
      } },
      { claim: "n935-guitar#4", timeout: 45000, text: "on this page: Hit and collision sounds off, not a sound; Steel and leather, the old cues and no guitar", async run(t) {
        const e = await listen(t, { anim: false }); await t.setting("combatSfx", false); await attack(t, "Aveline", "Orc", [7, 9], { tally: false }); t.equal("with the sounds off nothing plays", [...e.names(), ...e.others()], []);
        await t.setting("combatSfx", true); await t.setting("heroSounds", "steel"); await t.setting("enemySounds", "steel"); await t.setting("rollAnim", true); await t.setAP("Aveline", 4); await attack(t, "Aveline", "Orc", [7, 9]); t.equal("Steel and leather: no guitar", e.names(), []); t.check("its own cues play", e.log.some(x => x.what === "cue"), "nothing was played");
      } },
      { claim: "n935-guitar#1", kind: "look", timeout: 45000, text: "the riff doesn't sound cut", question: "Você ouviu notas de guitarra e um riff no fim: o riff tocou até sumir, sem ser cortado?", async run(t) { await listen(t); await t.ask("Ligue o som do computador e aperte OK: vem um ataque com som de guitarra."); await attack(t, "Aveline", "Orc", [7, 9]); await t.sleep(600); } },
      { claim: "n935-guitar#2", kind: "look", timeout: 45000, text: "the enemies' set is darker", question: "Tocaram agora dois riffs: primeiro o dos heróis, depois o dos inimigos. O segundo soa mais sombrio?", async run(t) {
        const e = await listen(t), V = await t.system("riffs"), play = async (side, who) => { const v = V.rollVoice({ actorUuid: t.who(who).actor.uuid }); t.equal(`the ${side} set`, v.side, side); for (const c of ["land", "land", "merge"]) { v.cue(c); await t.sleep(350); } await t.sleep(Math.max(1500, v.result({ tier: 3 })) + 500); }; await play("heroes", "Aveline"); await play("enemies", "Orc"); t.check("both sets were played", ["guitar/heroes/tier3", "guitar/enemies/tier3"].every(n => e.names().includes(n)), e.names());
      } },
      { claim: "n935-guitar#4", kind: "player", timeout: 45000, text: "each window keeps its own choice of sounds: with this page silent, the player's plays the guitar, then nothing with its sounds off", async run(t) {
        await seat(t); await t.setting("combatSfx", false);
        await t.ask(`${PJ}abra 2d12 Settings, aba Me, Sound: escolha Guitar em Players' roll sounds, deixe Hit and collision sounds ligado, salve e clique uma vez no mapa. Pronto? (O próximo ataque sai sozinho, com o GM mudo.)`); await t.sleep(400); const a = await attack(t, "Aveline", "Orc", [7, 9], { tally: false }); t.check("the attack was made", !!flag(a.msg, "rollAnim") || !!a.msg, "no card came"); await t.sleep(game.dice3d ? 7000 : 2500); await t.ask("Você ouviu a guitarra? (Só a janela do jogador estava com som.)");
        await t.ask(`${PJ}agora desligue Hit and collision sounds e salve. Pronto? (Vem outro ataque.)`); await t.setAP("Aveline", 4); await t.sleep(400); await attack(t, "Aveline", "Orc", [7, 9], { tally: false }); await t.sleep(game.dice3d ? 7000 : 2500); await t.ask("Desta vez ficou sem guitarra e sem som de golpe? (O barulho dos dados 3D não conta.)"); await t.ask(`${PJ}volte Players' roll sounds e Hit and collision sounds como estavam e salve. Pronto?`);
      } }
    ]
  }
};

/* ---------------------------------------------------------------- steps of one test, long enough to stand apart */
/** n1031: she has an EoT Effect and 1 AP; go(log, her) ends her turn; log(): what happened since, [{ what, at, by }]. */
async function dyingTurn(t, go) {
  const a = t.who("Aveline"), c = a.combatant; await t.put(a, "Hindered", { value: 1, origin: "Orc", until: "endOfTurn", rounds: 1 }); await t.setAP(a, 1);
  t.check("she has her EoT Effect and 1 AP as her turn ends", [...a.actor.effects].some(e => /^Hindered/.test(e.name)) && t.ap(a) === 1, [[...a.actor.effects].map(e => e.name), t.ap(a)]);
  const seen = t.hooks(["combatTurnChange", "createChatMessage", "deleteActiveEffect", "updateCombatant", "diceSoNiceRollComplete"], x => x), log = () => seen.map(x => {
    const [d, ch] = x.args, w = x.hook === "combatTurnChange" ? "turn" : x.hook === "createChatMessage" ? (/Body Check/.test(d.content) ? "check" : "") : x.hook === "deleteActiveEffect" ? (/^Hindered/.test(d.name) && d.parent === a.actor ? "eot" : "") : x.hook === "updateCombatant" ? (d.id === c.id && ch?.flags?.[F]?.apRegained ? "ap" : "") : "landed";
    return w ? { what: w, at: Math.round(x.at), ...(w === "check" ? { by: authorId(d) } : {}) } : null; }).filter(Boolean);
  await go(log, a);
  // the question to go on fighting comes again after the Check: answered, so that it doesn't stand in the next staging
  { const w = await t.until(() => t.windowOf("pw-down"), { timeout: 2500, soft: true }), b = w && t.$('.kf-foot [data-k="fight"]', w.element); if (b) { await t.click(b); await t.sleep(300); } }
}
/** n1031: Down and Unconscious, no longer Dying, with damage of both kinds; ten minutes of it while still Dying, which don't count. */
async function unconscious(t, a) {
  const p = a.actor.system.pool; await a.actor.update({ "system.damage": { bodyLethal: p - 8, bodyNonlethal: 0, mindLethal: 8, mindNonlethal: 0 } }); await t.sleep(150);
  await a.actor.toggleStatusEffect("unconscious", { active: true }); await t.sleep(200); await t.clock(600); await a.actor.toggleStatusEffect("dying", { active: false }); await t.sleep(300);
  t.check("the staging: Unconscious, not Dying, at her Health Pool", a.actor.statuses.has("unconscious") && !a.actor.statuses.has("dying") && a.actor.system.totalDamage === p, [statuses(a), a.actor.system.totalDamage, p]);
}
/** The movement's End move button (the HUD's Situational tab, or the bar at the bottom). */
async function endMove(t) { const b = await t.until(() => t.$$("button.lb-end").find(x => /^End move/i.test(words(x))), { what: "the button End move" }); await t.click(b); }
/** fx10: the Trail's Region is shown to everyone, over the 3 squares she left, and drawn there. */
function trailDrawn(t, r, from) {
  t.check("it is Cinder Stride's", /^Cinder Stride/.test(r.name), r.name); t.equal("shown to everyone (Foundry's ALWAYS)", r.visibility, CONST.REGION_VISIBILITY?.ALWAYS ?? 2);
  const pts = [...r.shapes].flatMap(s => { const p = s.points ?? []; return p.length ? p.reduce((l, v, i) => (i % 2 ? (l.at(-1).push(v), l) : [...l, [v]]), []) : [[s.x, s.y], [s.x + s.width, s.y + s.height]]; }), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), want = [from.col * 100, from.row * 100, (from.col + 3) * 100, (from.row + 1) * 100];
  t.equal("over the 3 squares she left", [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], want);
  const o = t.need(canvas.regions?.get?.(r.id), "the Trail's object on the map"), b = o.bounds; t.check("it is visible on this map", (o.isVisible ?? o.visible) === true && o.visible !== false, [o.isVisible, o.visible]); t.check("drawn over those squares", b && Math.abs(b.x - want[0]) < 3 && Math.abs(b.y - want[1]) < 3 && Math.abs(b.width - 300) < 5 && Math.abs(b.height - 100) < 5, b && [b.x, b.y, b.width, b.height]);
}
