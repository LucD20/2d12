// Group E: NPC cards and hit effects (foundry/test-reset/ledger-E.json). README.md says how a recipe is written; recipes-e.notes.md what the bench can't show.
const SYL = "Sylwen (level 1)", DUR = "Durgan (level 1)", AVE = "Aveline (level 1)", THA = "Thaugrim (level 1)", TIR = "Tirza (level 1)", DNK = "Durnik Hearthguard (level 1)", TOB = "Tobin (level 1)";
const ACO = "Ash Acolyte", PRI = "Ash Priest", TEM = "Ash Templar", PYR = "Pyre Guard", ORC = "Orc Warrior", GOB = "Goblin Sneak";
const flag = (m, k) => m?.getFlag?.("twod12", k) ?? null, cc = m => flag(m, "cc"), dmg = m => flag(m, "ccDmg");
const plain = m => String(m?.content ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ").trim();
const fx = (h, name) => [...h.actor.effects].find(e => e.name.startsWith(name)) ?? null, fxNames = h => [...h.actor.effects].map(e => e.name);
const vigor = h => (h.actor.system.damage?.bodyLethal ?? 0) + (h.actor.system.damage?.bodyNonlethal ?? 0), resolve = h => (h.actor.system.damage?.mindLethal ?? 0) + (h.actor.system.damage?.mindNonlethal ?? 0);
const cf = (h, k) => h.combatant?.getFlag("twod12", k) ?? null, moving = h => Number(cf(h, "evadeMove")) || 0;

/** "The encounter ends", which the system asks when the fight of the staging before was deleted, closed unanswered. */
async function quiet(t) { for (let i = 0; i < 6; i++) { if (t.windowOf(/encounter ends/i)) await t.closeWindow(/encounter ends/i); await t.sleep(100); } }
/** The creatures ([name, col, row, called, options]) on the map, in a begun fight in that order; damage waits for Apply, as in the tests' own steps; the chat open. */
async function stage(t, list, { fight = true } = {}) {
  await t.setting("autoApplyDamage", false); await t.openChat(); await quiet(t);
  for (const [name, col, row, called, o] of list) await t.spawn(name, { col, row, name: called ?? name, ...o });
  if (fight) await t.combat(null, { order: list.map(l => l[3] ?? l[0]) });
}
/** A card's own button in the chat, pressed. */
async function press(t, msg, sel, what, find = () => true) {
  const el = await t.until(() => { const c = t.cardEl(msg); return c && t.$$(sel, c).filter(find)[0]; }, { what: `${what} on the card`, timeout: 5000 });
  return t.click(el);
}
/** Its turn's 4 AP, its Reaction, its Strikes and Frequencies again, so that one staging can show several uses. */
async function fresh(t, ...who) { for (const x of who) { const h = t.who(x); if (h.actor.getFlag("twod12", "usage")) await h.actor.unsetFlag("twod12", "usage"); await h.combatant.update({ "flags.twod12.ap": 4, "flags.twod12.rap": 1, "flags.twod12.usedHere": null, "flags.twod12.turnLog": [] }); } await t.sleep(100); }
/** Uses an Action with its own button against these targets, the Tier forced in its roll window; answers its card's message. */
async function act(t, who, name, targets = [], tier = 2, o = {}) {
  await t.select(who); if (targets.length) await t.target(...targets); else await t.untarget();
  const at = t.now(); await t.use(who, name, { ...(tier ? { tier } : { roll: true }), ...o });   // no Tier: a use with no roll, its window's Use button
  return t.until(() => t.messages(at).find(m => cc(m)?.name === name), { what: `${name}'s card`, timeout: 8000 });
}
/** The card's Damage button, its window's Roll; answers the message that holds the damage. */
async function rollDamage(t, msg) {
  const at = t.now(); await press(t, msg, '[data-twod12="rollDamage"], [data-twod12="ccSaveDamage"]', "the Damage button");
  const got = () => t.messages(at).find(m => dmg(m)) ?? (dmg(msg) ? msg : null);
  await t.until(() => got() || t.windowOf("dmgwin"), { what: "the damage window or the damage", timeout: 5000 });
  if (!got()) await t.click(t.need(t.$("[data-act=roll]", t.windowOf("dmgwin").element), "the damage window's Roll button"));
  return t.until(got, { what: "the damage rolled", timeout: 8000 });
}
const landed = m => (dmg(m)?.rows ?? []).length > 0 && dmg(m).rows.every(r => r.applied);
/** Presses Apply on the damage card. wait: until every row has landed. */
async function apply(t, msg, { wait = true } = {}) {
  if (!landed(msg)) await press(t, msg, '[data-twod12="ccApplyAll"], [data-twod12="ccApply"]', "the Apply button");
  if (wait) await t.until(() => landed(msg), { what: "the damage applied", timeout: 8000 });
}
/** Who a card asks for a Save. The card comes first and its Saves are written on it a moment later: another write to the server. */
async function savers(t, msg) { await t.until(() => flag(msg, "saveCard")?.rows, { what: "the Saves on the card", timeout: 6000, soft: true }); await t.sleep(100); return flag(msg, "saveCard")?.rows ?? []; }
/** The Action, its damage rolled and applied by the card's buttons. */
async function strike(t, who, name, targets, tier, o = {}) { const card = await act(t, who, name, targets, tier, o), d = await rollDamage(t, card); await apply(t, d, o); await t.sleep(300); return { card, dmg: d }; }
/** The bar that shows whom an Emanation around its user takes: its main button. */
async function around(t) { const b = await t.until(() => t.$(".twod12-areabar .lb-main"), { timeout: 2500, soft: true }); if (b) await t.click(b); return !!b; }
/** The window a use with no roll opens ("Use \u00b7 Kindling"): its Use button. False when none came. */
async function sayUse(t, name, timeout = 4000) {
  const w = await t.until(() => t.windowOf(new RegExp(`Use.*${name}`)), { timeout, soft: true }); if (!w) return false;
  await t.click(t.need(t.$("[data-act=roll]", w.element), `the Use button of ${name}'s window`)); return true;
}
/** Uses an Action with an Area: its window's Use button, then a click on the map at this point (null: an Emanation around its user, nothing to place). Its card's message. */
async function area(t, who, name, point) {
  await t.select(who); await t.untarget(); const at = t.now(); await t.use(who, name);
  const w = await t.window("rolldlg", { timeout: 5000 }); await t.click(t.need(t.$("[data-act=roll]", w.element), "the window's Use button"));
  if (point) { await t.until(() => t.$(".twod12-areabar"), { what: "the question where the area goes", timeout: 5000 }); await t.mapClick(point); } else await around(t);
  return t.until(() => t.messages(at).find(m => cc(m)?.name === name), { what: `${name}'s card`, timeout: 8000 });
}
/** This creature's roll window for that Action against the target: its line whose name begins so, or null. Then the window is closed with nothing rolled. */
async function lineIn(t, who, action, target, name) {
  await t.turnOf(who); await fresh(t, who); await t.select(who); await t.target(target); await t.use(who, action);
  const w = await t.window("rolldlg", { timeout: 5000 }), l = (await ledger(t, w)).find(x => x.name.startsWith(name)) ?? null, out = l && { name: l.name, amount: l.amount };
  await t.closeWindow(w); await t.sleep(200); return out;
}
/** The Reactions window's row of this Reaction, or null. */
const rxRow = (t, name) => t.$$("#twod12-stack .st-row").find(r => t.text(r).includes(name)) ?? null;
/** The GM's Cancel on the Reactions windows that this step isn't about. */
async function noReactions(t) { for (let i = 0; i < 6; i++) { const b = t.$("#twod12-stack [data-st-act=cancel], #twod12-stack [data-st-act=skipAll]"); if (!b) return; if (!b.disabled) await t.click(b); await t.sleep(400); } }
/** A Save card's Roll button of this creature, its window's Roll, on dice that give this Tier (no Doubles). */
async function save(t, msg, who, tier) {
  await savers(t, msg); const h = t.who(who), rows = () => t.need(flag(msg, "saveCard"), "the Saves on the card").rows, i = rows().findIndex(r => r.uuid === h.doc.uuid || r.uuid === h.actor.uuid || r.name === h.name), st = flag(msg, "saveCard");
  t.need(i >= 0, `${h.name}'s row on the Save card`);
  const need = st.cfg.dc - (h.actor.system.attributes[st.cfg.attr] ?? 0);
  await t.dice(tier === 1 ? { d12: [1, 2, 3], d3: [1, 1, 1] } : tier === 3 ? { d12: [11, 10, 9], d3: [1, 1, 1] } : { d12: [Math.ceil((need + 3) / 2) + 1, need + 3 - Math.ceil((need + 3) / 2) - 1, 1], d3: [1, 1, 1] });
  await press(t, msg, `[data-twod12="saveRoll"][data-idx="${i}"], [data-twod12="saveRoll"]`, `${h.name}'s Roll button`, b => Number(b.dataset.idx) === i);
  const w = await t.window("ckd", { timeout: 5000 }), lines = await ledger(t, w);
  await t.click(t.need(t.$("[data-act=roll]", w.element), "the Save window's Roll button"));
  const r = await t.until(() => rows()[i]?.result, { what: `${h.name}'s Save rolled`, timeout: 8000 }); await t.dice(null); await t.sleep(300);
  return { lines, tier: r.tier, result: r };
}
/** Put back on this square, as an undone movement: nothing is paid and no Reaction asked. */
async function back(t, who, col, row) { const h = t.who(who); await h.doc.update({ x: col * 100, y: row * 100 }, { twod12Move: "undo", animate: false }); await t.sleep(300); }

/* ---- the map's drawing (n934-classic-hit) */
/** The parts about motion don't hold on a computer that asks for less of it. */
async function motion(t) { if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) t.skip("this computer asks for reduced motion: the system draws no jolt"); await t.system("mapmark"); }
const sprites = t => t.drawn(canvas.interface).filter(x => x.kind === "Sprite").map(x => x.obj);
/** Aveline's Smite on the orc: a Tier 2, or a Critical (Doubles on a Tier 3: the window's own "force a Tier" stops at 3). Answers the function that rolls its damage, which lands by itself. */
async function smite(t, crit = false) {
  await fresh(t, "Aveline"); await t.health("Orc", { vigor: 0 }); await t.sleep(1500); let card = await act(t, "Aveline", "Smite", ["Orc"], 2);
  if (crit) { const r = cc(card).rows[0]; await t.dice({ tier: 4, need: r.dc - r.mods.reduce((a, m) => a + (Number(m.v) || 0), 0) }); await fresh(t, "Aveline"); card = await act(t, "Aveline", "Smite", ["Orc"], 0); await t.dice(null); t.need(cc(card).rows[0].crit, "a Critical on the dice"); }
  return () => rollDamage(t, card);
}
/** What is drawn over this creature while do_() runs, frame by frame: the cut's pictures, its mesh's place, the number (what it is painted with). do_ may answer the function that lands the blow. */
async function filmHit(t, who, do_) {
  const h = t.who(who), C = await t.system("classicfx"); C.preloadNumberIcons();   // as the system does when the map opens in Classic
  const body = new Map(["body", "mind", "crit"].flatMap(k => C.strikeTextures(k, 1).map((x, i) => [x, i]))), land = who === "Orc" ? await do_() : do_; await t.reveal(h.center); await t.sleep(200);
  const old = new Set(t.drawn(canvas.interface).map(x => x.obj)), at = () => [h.token.mesh.x, h.token.mesh.y], home = at(), out = { cut: [], home, moved: 0, number: null, text: null, last: {} }, pics = new Set(), first = {};   // first: the first cut and the first number (a blow of two kinds of damage has two)
  const look = () => {
    const [x, y] = at(); out.moved = Math.max(out.moved, Math.abs(x - home[0]), Math.abs(y - home[1])); const all = t.drawn(canvas.interface).filter(o => !old.has(o.obj)), cut = all.find(o => o.kind === "Sprite" && body.has(o.obj.texture) && (first.cut ?? o.obj) === o.obj), num = all.find(o => o.kind === "Sprite" && !body.has(o.obj.texture) && o.obj.texture?.width > 1 && (first.num ?? o.obj) === o.obj), words = all.find(o => o.kind === "Text" && /^\u2212\d/.test(o.text));
    if (cut) first.cut ??= cut.obj; if (num) first.num ??= num.obj;
    if (cut) out.cut.push({ i: body.get(cut.obj.texture), x: cut.obj.position.x, y: cut.obj.position.y });
    if (num) { pics.add(num.obj.texture); if (!out.number) out.number = paint(t, num.obj); out.number.pics = pics.size; }
    if (words && !out.text) out.text = { fill: fillOf(t, words.obj.style?.fill ?? ""), size: Number(words.obj.style?.fontSize) || 0 };
    out.last = { cut: !!cut, number: !!num };
  };
  const film = t.sample(look, 4000); await land(); await film; await t.sleep(300); out.end = at(); return out;
}
/** What a painted number is made of: how many of its points are painted, how many where its icon stands (the first 26 of its 100 px-grid pixels, drawn twice as large), and in which ink. */
function paint(t, sprite) {
  const p = t.pixels(sprite), k = p.width / (sprite.texture.width || p.width), out = { painted: p.painted, high: sprite.texture.height, icon: 0, gold: 0, red: 0, blue: 0 }, near = (q, c) => Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) + Math.abs(q[2] - c[2]) < 40;
  for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) { const q = p.at(x, y); if (q[3] < 128) continue; if (x > 12 * k && x < 60 * k) { out.icon++; continue; } if (near(q, [240, 188, 54])) out.gold++; else if (near(q, [255, 138, 110])) out.red++; else if (near(q, [143, 180, 255])) out.blue++; }
  return out;
}
/** While Lucas looks: these texts float over the creature again and again. */
async function again(t, who, texts, every) { const F = await t.system("floattext"), a = t.who(who).actor, show = () => F.floatOver(a, texts.map(x => ({ ...x }))), clock = setInterval(show, every); t.onCleanup(() => clearInterval(clock)); show(); }

/* ---- the tally on the screen (n934-classic-tally) */
const isRed = (t, c) => { const [r, g, b] = t.rgba(c); return r > 110 && r > 1.8 * g && r > 1.8 * b; };
const isBronze = (t, c) => { const [r, g, b] = t.rgba(c); return r > g && g > b && r - b > 50; };
/** Durgan's Favored Basic Attack on the orc (9, 4 and 7), filmed: its bar, its dice, the dropped one's line. */
async function tally(t) {
  await t.select("Durgan"); await t.target("Orc"); await t.use("Durgan", "Basic Attack"); const w = await t.window("rolldlg", { timeout: 5000 });
  await ledger(t, w); await t.click(t.need(t.$('[data-act=qtog][data-k="fav"]', w.element), "the Favored button of the roll window")); await t.dice([9, 4, 7]);
  const f = { shell: null, timing: [], alpha: new Set(), dice: 0, dropped: 0, droppedText: "", line: null }, at = t.now(), film = t.sample(() => {
    const s = t.$("#twod12-rollanim-layer .ra-shell"), a = t.$("#twod12-rollanim-layer .ra-anchor"); if (!s || !a || a.classList.contains("fade-out")) return;
    const c = getComputedStyle(s); f.shell = f.shell ?? { top: c.borderTopColor, bottom: c.borderBottomColor, ground: c.backgroundImage, color: c.backgroundColor, hi: c.getPropertyValue("--cl-e-hi").trim(), lo: c.getPropertyValue("--cl-e-lo").trim() }; f.alpha.add(Number(c.opacity) * Number(getComputedStyle(a).opacity));
    const dice = t.$$(".ra-num:not(.total)", s), out = dice.filter(d => d.classList.contains("rejected")); f.dice = Math.max(f.dice, dice.length); f.dropped = Math.max(f.dropped, out.length); for (const e of [s, ...dice]) { const g = getComputedStyle(e); if (g.animationName && g.animationName !== "none") f.timing.push(g.animationTimingFunction); }
    if (out[0]) { f.droppedText = t.text(out[0]); const l = getComputedStyle(out[0], "::after"), m = /matrix\(([-\d.]+), ([-\d.]+)/.exec(l.transform); f.line = { color: l.backgroundColor, width: parseFloat(l.width), die: out[0].offsetWidth, shown: !!m && Math.hypot(+m[1], +m[2]) > 0.9 }; }
  }, 6500); await t.click(t.need(t.$("[data-act=roll]", w.element), "the roll window's Roll button")); await film; await t.dice(null); f.timing = [...new Set(f.timing)];
  f.card = await t.until(() => t.messages(at).find(m => cc(m)?.name === "Basic Attack"), { what: "the attack's card" }); return f;
}
/** The least contrast of this text on its plate, whose ground is a gradient (t.contrast reads plain colors only): against each of its colors, over black and over white. */
function onGradient(t, el, plate) {
  const c = getComputedStyle(plate), stops = [...`${c.backgroundImage} ${c.backgroundColor}`.matchAll(/(?:rgba?|color|oklab|oklch|lab)\([^()]*\)|#[\da-f]{3,8}\b/gi)].map(m => t.rgba(m[0])).filter(x => x[3] > 0.5), ink = t.luminance(t.rgba(t.css(el, "color")));
  const all = stops.flatMap(x => [0, 255].map(u => t.luminance([0, 1, 2].map(i => x[i] * x[3] + u * (1 - x[3]))))).map(b => (Math.max(b, ink) + 0.05) / (Math.min(b, ink) + 0.05)); return { ratio: all.length ? Math.round(Math.min(...all) * 100) / 100 : 0, stops: stops.length, ink: t.css(el, "color"), ground: c.backgroundImage.slice(0, 120) };
}
/** A text's fill as [r, g, b], as PIXI 7 (a word) or a later one (a number) keeps it. */
const fillOf = (t, f) => (typeof f === "number" ? [f >> 16, (f >> 8) & 255, f & 255] : t.rgba(Array.isArray(f) ? f[0] : f).slice(0, 3));
/** The card's damage rolled: its plate on the screen, measured while it is up. */
async function tile(t, card) {
  let got = null; const film = t.sample(() => { const e = t.$("#twod12-rollanim-layer .ra-dmg-tile"), n = e && t.$(".ra-dmg-num", e); if (n) got = { bottom: t.css(e, "borderBottomColor"), ink: t.css(n, "color"), words: t.text(e), contrast: onGradient(t, n, e) }; }, 5000);
  const d = await rollDamage(t, card); await film; await apply(t, d, { wait: false }); await t.sleep(300); await noReactions(t); return got;
}

/* ---- the Pyre Guard (n899-not-one-step) */
const GUARD = [[TIR, 7, 9, "Tirza"], [PYR, 7, 11, "Guard"]], POT = [[PYR, 7, 9, "Guard"], [ACO, 9, 11, "Acolyte"], [THA, 9, 9, "Thaugrim"]];
/** Tirza walks 4 squares along the row, out of the Guard's 2 squares, and Not One Step is used with a Spear Thrust of that Tier, its damage applied. */
async function pastGuard(t, tier) {
  await t.turnOf("Tirza"); await t.select("Tirza"); const h = t.who("Tirza"), at = t.now(); await t.move("Tirza", { col: 11, row: 9 }); t.need(h.col === 11, "Tirza moved 4 squares");
  const row = await t.until(() => rxRow(t, "Not One Step"), { what: "Not One Step in the Reactions window", timeout: 6000, fail: true }), before = { left: Number(cf(h, "moveLeft")) || 0, ap: t.ap("Tirza") };
  await t.click(t.need(t.$("[data-st-act=use]", row), "its Use button")); await sayUse(t, "Not One Step"); await t.until(() => t.windowOf(/Spear Thrust/), { what: "Spear Thrust's roll window", timeout: 6000 }); await t.roll({ tier });
  const spear = await t.until(() => t.messages(at).find(m => cc(m)?.name === "Spear Thrust"), { what: "Spear Thrust's card" }); t.check("the Guard's Spear Thrust is rolled against Tirza", cc(spear).rows?.[0]?.name === "Tirza" && cc(spear).rows[0].tier === tier, cc(spear).rows?.[0]);
  if (cc(spear).hasDamage) await apply(t, await rollDamage(t, spear)); await t.sleep(1200); return { h, before, line: t.messages(at).map(m => /\S+ ?'s movement is disrupted by Not One Step[^.]*\.?/.exec(plain(m))?.[0]).find(Boolean) ?? "" };
}
/** The burning cards that the end of this creature's turn posts. */
async function burns(t, who) { await t.turnOf(who); const at = t.now(); await t.endTurn(); await t.sleep(900); return t.messages(at).filter(m => dmg(m)?.rows.some(r => r.name === who)); }
const chips = (t, msg) => t.$$("a[data-twod12-inline]", t.cardEl(msg) ?? document.createElement("i")).map(e => ({ el: e, kind: e.dataset.twod12Inline, cfg: JSON.parse(e.dataset.cfg ?? "{}"), label: t.text(e) }));
/** The lines of the roll that count in the open roll window: [{ name, amount, el }]. Its part "The roll" is opened first when it is folded. */
async function ledger(t, w) {
  const head = () => t.need(t.$('[data-act=grp][data-key="g:roll"], [data-act=grp][data-key="ck:roll"]', w.element), "the roll window's part of the roll");
  if (head().getAttribute("aria-expanded") !== "true") { await t.click(head()); await t.until(() => head().getAttribute("aria-expanded") === "true", { what: "the roll's lines open" }); }
  return t.$$(".rd-line.on", head().closest(".rd-grp")).map(e => ({ name: t.text(t.$(".rd-lname", e)), amount: t.text(t.$(".rd-amt", e)), el: e }));
}

export default {
  "n984-orc-charge": {
    async setup(t) {
      await stage(t, [[ORC, 6, 9, "Orc"], [SYL, 11, 9, "Sylwen"], [DUR, 11, 12, "Durgan"]]);
    },
    parts: [
      { claim: "n984-orc-charge#1", text: "the Charge's own Basic Attack button opens a roll window for Hamstringing Axe, on the screen, with the Charge's 1 Boon and no other", async run(t) {
        await t.turnOf("Orc"); await t.select("Orc"); await t.target("Sylwen");
        const orc = t.who("Orc"); await t.use("Orc", "Charge", { roll: true });
        const go = await t.until(() => { const b = t.$(".twod12-chargebar .lb-w-go"); return b && !b.disabled && b; }, { what: "the Charge bar's button", timeout: 6000 });
        await t.click(go); await t.until(() => orc.col === 10, { what: "the orc next to Sylwen", timeout: 6000 });
        const card = await t.until(() => t.messages().find(m => cc(m)?.name === "Charge" && chips(t, m).some(c => c.kind === "Use")), { what: "the Charge's card with its button" });
        await t.sleep(500); await noReactions(t); await t.select("Orc"); await t.target("Sylwen");
        await t.click(chips(t, card).find(c => c.kind === "Use").el);
        const w = await t.window("rolldlg", { timeout: 5000 }), whole = t.inView(w.element), was = t.box(w.element), on = await ledger(t, w);
        t.check("it is a window for Hamstringing Axe", /Hamstringing Axe/.test(t.text(t.$(".rd-name", w.element))), t.text(t.$(".rd-name", w.element)));
        t.check("one line counts: the Charge, 1 Boon", on.length === 1 && on[0].name === "Charge" && on[0].amount === "\u25b21", on.map(l => [l.name, l.amount]));
        t.check("the window is whole on the screen as it opens", whole, was);
        t.equal("one roll window is open", t.$$(".application.rolldlg").length, 1);
      } },
      { claim: "n984-orc-charge#2", fresh: true, timeout: 60000, text: "one Lingering card a round, at the end of Sylwen's own turn, through two rounds and a real swap", async run(t) {
        const syl = t.who("Sylwen"), log = [], burns = () => t.messages().filter(m => /^Lingering/.test(dmg(m)?.name ?? "") && dmg(m).rows.some(r => r.name === "Sylwen")).length;
        await t.put("Sylwen", "Lingering", { origin: "Orc" });
        const seen = t.hooks("combatTurnChange", ([c, prior]) => `${c.combatants.get(prior?.combatantId)?.name ?? "none"}/${prior?.turn}>${c.combatant?.name}`);
        const end = async () => { const who = t.fight.combatant.name, n = burns(), r = t.fight.round; await t.endTurn(); await t.sleep(500); await noReactions(t); log.push(`${r}: ${who}${burns() > n ? ` burns x${burns() - n}` : ""}`); };
        t.equal("the orc acts first", t.fight.combatant.name, "Orc"); const r0 = t.fight.round;
        for (let i = 0; i < 3; i++) await end();
        t.equal("round 1: one card, as Sylwen's turn ends", log, [`${r0}: Orc`, `${r0}: Sylwen burns x1`, `${r0}: Durgan`]);
        log.length = 0; await end();
        t.need(t.fight.combatant.name === "Sylwen", "Sylwen's second turn"); const n = burns(); await t.select("Sylwen");
        await t.click(await t.until(() => t.$$(".tp.act [data-tc=swap]").find(b => !b.disabled), { what: "the Swap button of the turn order" }));
        // an ally with the swap badge is clicked in the order; when the order has an empty place too, a window lists both
        const id = t.who("Durgan").combatant.id; await t.click(await t.until(() => t.$(`[data-combatant-id="${id}"].swapok`) ?? t.$(`.pickwin [data-k="${id}"]`), { what: "Durgan as the ally to swap with" }));
        const yes = t.$(".pickwin [data-confirm]"); if (yes && !yes.disabled) await t.click(yes);
        await t.until(() => t.fight.combatant.name === "Durgan", { what: "Durgan's turn after the swap" }); await t.sleep(900);
        t.equal("the swap ends no turn of hers: no card", burns(), n);
        await end(); await end();
        t.equal("round 2: one card, as her turn ends, now after his", log, [`${r0 + 1}: Orc`, `${r0 + 1}: Durgan`, `${r0 + 1}: Sylwen burns x1`]);
        t.check("she still has it", fx(syl, "Lingering"), fxNames(syl));
        t.note(`combatTurnChange, prior combatant/turn > now: ${seen.map(x => x.args).join("; ")}`);
      } }
    ]
  },

  "ash-acolyte": {
    parts: [
      { claim: "ash-acolyte#1", fresh: true, timeout: 45000, text: "six Ash Acolytes of one creature: 3 ticks each, rolled in squads of 2, each squad one place of the order on the screen", async run(t) {
        await t.openChat(); await quiet(t); await t.spawn(DNK, { col: 13, row: 9, name: "Durnik" }); await t.spawn(ACO, { col: 7, row: 7 });
        for (let i = 1; i < 6; i++) await t.spawn(ACO, { of: ACO, col: 7 + (i % 2), row: 7 + Math.floor(i / 2) });
        const c = await t.combat(null, { begin: false }), acos = t.creatures.filter(h => h.name.startsWith(ACO)), ids = acos.map(h => h.combatant.id);
        t.equal("the six tokens are one creature's", new Set(acos.map(h => h.combatant.actorId)).size, 1);
        await c.updateEmbeddedDocuments("Combatant", ids.map(_id => ({ _id, initiative: null }))); await t.sleep(200);
        await t.dice([3, 4, 9, 6, 2, 1]); await (await t.system("initwindow")).rollCreatures(c, ids); await t.dice(null); await t.sleep(300);
        // the question which one of a squad goes now is answered with the first
        let begun = false; const go = c.startCombat().then(() => { begun = true; }); go.catch(() => {});
        await t.until(async () => { const b = t.$(".squadpick button[data-id]:not([data-id=__cancel])"); if (b) await t.click(b); return begun; }, { what: "the fight begun", timeout: 10000 });
        await t.until(() => t.$$("#twod12-carousel .tp").length >= 7, { what: "the order on the screen" }); await t.sleep(400);
        const plates = t.$$("#twod12-carousel .tp").filter(p => ids.includes(p.dataset.combatantId)), pos = plates.map(p => ["sq-start", "sq-mid", "sq-end"].find(k => p.classList.contains(k)) ?? "alone"), init = plates.map(p => t.text(t.$(".tp-seal", p)));
        if (!t.equal("the order shows three pairs", pos, ["sq-start", "sq-end", "sq-start", "sq-end", "sq-start", "sq-end"])) t.note(`each one's squad, Initiative, actor's name: ${acos.map(h => `${String(h.combatant.getFlag("twod12", "init")?.squad ?? "none").slice(0, 4) || "leads"} ${h.combatant.initiative} ${h.actor.name}`).join("; ")}`);
        t.check("the two of a pair have one Initiative", [0, 2, 4].every(i => init[i] === init[i + 1]) && init.every(Boolean), init);
        const h = acos.find(x => x.combatant.id === c.combatant.id) ?? acos[0]; await t.select(h);
        const bar = await t.until(() => t.$$("#twod12-hud .hb-bval").map(t.text).find(x => /tick/.test(x)), { what: "the HUD's bar of ticks" });
        t.equal("the HUD's bar says 3 ticks", bar, "3/3 ticks");
      } },
      { claim: "ash-acolyte#2", fresh: true, text: "an Acolyte hit on a Tier 1 loses 1 tick, and \"\u22121 Tick\" is drawn over its token and rises", async run(t) {
        await stage(t, [[SYL, 7, 9, "Sylwen"], [ACO, 8, 9, "Acolyte"]]); await t.turnOf("Sylwen");
        const aco = t.who("Acolyte"), d = await rollDamage(t, await act(t, "Sylwen", "Darting Blade", ["Acolyte"], 1)); await t.reveal(aco.center);
        const film = t.sample(() => t.drawn(canvas.interface).filter(x => /^[\u2212+]\d/.test(x.text)).map(x => ({ text: x.text, x: x.box.x, y: x.box.y })), 2500); await apply(t, d);
        const seen = (await film).flatMap(f => f.value ?? []), b = t.tokenBox(aco);
        t.equal("one tick of its 3 is lost", aco.actor.system.ticksLeft, 2);
        t.equal("what floats says so, and no other number", [...new Set(seen.map(x => x.text))], ["\u22121 Tick"]);
        t.check("it stands over that token", seen.length && seen.every(x => x.x > b.left && x.x < b.right) && seen[0].y > b.top - 5 && seen[0].y < b.bottom, { first: seen[0], token: b });
        t.check("and rises", seen.length > 3 && seen.at(-1).y < seen[0].y - 5, [seen[0]?.y, seen.at(-1)?.y]);
      } },
      { claim: "ash-acolyte#3", fresh: true, text: "Ember Toss, applied: Durnik loses Resolve and no Vigor", async run(t) {
        await stage(t, [[ACO, 7, 9, "Acolyte"], [DNK, 10, 9, "Durnik"]]); await t.turnOf("Acolyte"); const dnk = t.who("Durnik");
        await strike(t, "Acolyte", "Ember Toss", ["Durnik"], 2);
        t.check("he loses Resolve", resolve(dnk) > 0, dnk.actor.system.damage); t.equal("and no Vigor", vigor(dnk), 0);
      } },
      { claim: "ash-acolyte#4", fresh: true, timeout: 45000, text: "a Wolf's Bite that lands starts its Evade 1 by itself once applied (no button on the card); a Tier 3 makes the target Prone, a Tier 2 doesn't", async run(t) {
        await stage(t, [["Wolf", 8, 9, "Wolf"], [DNK, 9, 9, "Durnik"]]); await t.turnOf("Wolf"); const wolf = t.who("Wolf"), dnk = t.who("Durnik");
        const two = await act(t, "Wolf", "Bite", ["Durnik"], 2), d2 = await rollDamage(t, two); await t.sleep(900);
        t.check("the card has no Evade button (the test's text says one; the Evade comes by itself)", !chips(t, two).some(c => c.cfg.kind === "evade"), chips(t, two).map(c => c.label));
        t.equal("rolled and not applied: no Evade yet", moving(wolf), 0);
        await apply(t, d2); await t.until(() => moving(wolf), { what: "the Evade 1 after the damage", timeout: 4000, fail: true });
        t.equal("applied: Evade 1", moving(wolf), 1); t.check("a Tier 2 doesn't make him Prone", !dnk.actor.statuses.has("prone"));
        await wolf.combatant.update({ "flags.twod12.evadeMove": 0 }); await fresh(t, "Wolf");
        const three = await act(t, "Wolf", "Bite", ["Durnik"], 3); t.check("a Tier 3's card says Prone", chips(t, three).some(c => c.cfg.cond === "prone"), chips(t, three).map(c => c.label));
        await apply(t, await rollDamage(t, three)); await t.sleep(400); t.check("and its damage makes him Prone", dnk.actor.statuses.has("prone"), fxNames(dnk));
      } },
      { claim: "ash-acolyte#4", fresh: true, text: "a Bite that misses gives the Evade 1 too (Hit and Run: after the wolf uses Bite)", async run(t) {
        await stage(t, [["Wolf", 8, 9, "Wolf"], [DNK, 9, 9, "Durnik"]]); await t.turnOf("Wolf");
        const miss = await act(t, "Wolf", "Bite", ["Durnik"], 1); await t.sleep(1500);
       
        t.check("a Bite that misses gives the Evade 1, by a button or by itself", moving(t.who("Wolf")) === 1 || chips(t, miss).some(c => c.cfg.kind === "evade"), { evade: moving(t.who("Wolf")), buttons: chips(t, miss).map(c => c.label) });
      } },
      { claim: "ash-acolyte#5", fresh: true, text: "Pounce's Advance takes the Wolf round a corner: it stops there, its squares paid by that Advance and no AP", async run(t) {
        await stage(t, [["Wolf", 6, 7, "Wolf"], [DNK, 11, 9, "Durnik"]]); await t.turnOf("Wolf"); const wolf = t.who("Wolf");
        await t.select("Wolf"); await t.target("Durnik"); await t.use("Wolf", "Pounce", { wait: 600 });
        if (t.windowOf("rolldlg")) await t.roll({ tier: 2, wait: 300 });
        const bar = await t.until(() => t.$(".twod12-setupbar .lb-go"), { what: "the Setup's bar with Continue" });
        t.equal("the Setup gives an Advance of its Speed", Number(cf(wolf, "freeMove")), wolf.actor.system.moveSpeed ?? wolf.actor.system.speed); const ap = t.ap("Wolf"), free = Number(cf(wolf, "freeMove"));
        await t.move("Wolf", [{ col: 6, row: 9 }, { col: 9, row: 9 }]);
        t.equal("it stands at the end of the path, past the corner", [wolf.col, wolf.row], [9, 9]);
        t.equal("5 of its squares are gone", Number(cf(wolf, "freeMove")), free - 5); t.equal("and no AP", t.ap("Wolf"), ap);
        await t.click(bar); if (await t.until(() => t.windowOf("rolldlg"), { timeout: 1200, soft: true })) await t.roll({ tier: 2 });
        const card = await t.until(() => t.messages().find(m => cc(m)?.name === "Pounce" && cc(m).rows?.length), { what: "Pounce's card", timeout: 8000 });
        t.check("then the attack is rolled against Durnik", cc(card).rows.some(r => r.name === "Durnik"), cc(card).rows.map(r => r.name));
      } },
      { claim: "ash-acolyte#6", fresh: true, timeout: 45000, text: "an Acolyte Pushed by Shove into the ravine of The Sunken Road (its own Region, copied here): it stands there and nothing else happens", async run(t) {
        const pack = t.need([...game.packs].find(p => p.documentName === "Scene" && String(p.collection).startsWith("twod12.")), "the compendium of scenes"), road = t.need([...await pack.getIndex()].find(e => /Sunken Road/.test(e.name)), "The Sunken Road");
        const src = (await pack.getDocument(road._id)).toObject(), hole = t.need((src.regions ?? []).find(r => /ravine/i.test(r.name)), "its ravine");
        await stage(t, [[DNK, 7, 9, "Durnik"], [ACO, 8, 9, "Acolyte"]]); await t.turnOf("Durnik"); const aco = t.who("Acolyte");
        const pit = await t.region({ col: 9, row: 7, w: 3, h: 5 }, { name: hole.name, behaviors: hole.behaviors, flags: hole.flags ?? {}, color: hole.color });
        const card = await act(t, "Durnik", "Shove", ["Acolyte"], 2, { ap: 1 }); await t.sleep(600);
        if (!t.$(".twod12-forcedbar")) { const c = t.need(chips(t, card).find(x => x.cfg.kind === "pushed"), "the Pushed button on Shove's card"); await t.click(c.el); }
        await t.until(() => t.$(".twod12-forcedbar"), { what: "the question where the Acolyte goes" });
        const said = t.messages().length, ticks = aco.actor.system.ticksLeft, had = fxNames(aco);
        await t.mapClick(9, 9); await t.until(() => aco.col === 9, { what: "the Acolyte Pushed 1 square" }); await t.sleep(1200);
        if (pit.tokens) t.check("Foundry counts it inside the Region", pit.tokens.has(aco.doc), [...pit.tokens].map(x => x.name)); else t.note("this Region has no list of its tokens: only the square was read"); t.equal("in the square chosen", [aco.col, aco.row], [9, 9]);
        t.equal("it has lost no tick", aco.actor.system.ticksLeft, ticks); t.equal("no Effect came", fxNames(aco), had);
        t.equal("no damage card came", t.messages().slice(said).filter(m => dmg(m)).length, 0); t.check("it isn't Down", !aco.actor.system.atZero);
      } }
    ]
  },

  "ash-priest": {
    parts: [
      { claim: "ash-priest#flow", fresh: true, text: "Word of Ash on a Tier 3, applied: Durnik loses Resolve to Psychic damage and is Half-Blinded until his turn ends", async run(t) {
        await stage(t, [[PRI, 6, 9, "Priest"], [DNK, 10, 9, "Durnik"]]); await t.turnOf("Priest"); const dnk = t.who("Durnik");
        const { dmg: d } = await strike(t, "Priest", "Word of Ash", ["Durnik"], 3);
        t.check("the damage is Psychic, to Resolve", dmg(d).groups[0].comps.every(c => c.sub === "Ps" && c.pool === "M"), dmg(d).groups[0].comps.map(c => [c.pool, c.sub]));
        t.check("he loses Resolve and no Vigor", resolve(dnk) > 0 && vigor(dnk) === 0, dnk.actor.system.damage); t.check("he is Half-Blinded", fx(dnk, "Half-Blinded"), fxNames(dnk));
        await t.turnOf("Durnik"); t.check("still, while his turn runs", fx(dnk, "Half-Blinded"), fxNames(dnk)); await t.endTurn(); t.check("not after it", !fx(dnk, "Half-Blinded"), fxNames(dnk));
      } },
      { claim: "ash-priest#2", fresh: true, timeout: 45000, text: "Sermon of Ash follows the tokens: an ally moved within 2 squares gains it and its Save window counts 1 Boon; moved away it loses it; an enemy never has it", async run(t) {
        await stage(t, [[PRI, 7, 9, "Priest"], [ACO, 10, 9, "Ally"], [ACO, 10, 11, "Helper"], [TIR, 5, 9, "Tirza"]]); const ally = t.who("Ally"), has = h => fx(h, "Sermon of Ash");
        await t.sleep(600); t.check("at 3 squares the ally has none", !has(ally), fxNames(ally));
        await t.move("Ally", { col: 9, row: 9 }, { method: "api" }); await t.until(() => has(ally), { what: "Sermon of Ash on the ally at 2 squares", timeout: 4000, fail: true }); t.check("at 2 squares it has it", has(ally));
        t.check("Tirza, an enemy at 2 squares, has none", !has(t.who("Tirza")), fxNames(t.who("Tirza")));
        await t.turnOf("Helper"); const s = await save(t, await act(t, "Helper", "Anoint in Ash", ["Ally"], 0), "Ally", 2);
        t.check("its Save window counts 1 Boon from it", s.lines.some(l => l.name.startsWith("Sermon of Ash") && l.amount === "\u25b21"), s.lines.map(l => [l.name, l.amount]));
        await t.move("Ally", { col: 11, row: 9 }, { method: "api" }); await t.until(() => !has(ally), { what: "Sermon of Ash gone from the ally at 4 squares", timeout: 4000, fail: true }); t.check("away again it has none", !has(ally));
      } }
    ]
  },

  "n890-priest": {
    // a 1 Burst on the corner (8, 9) covers columns 7 and 8 of rows 8 and 9: Thaugrim, Tirza and the Acolyte stand in it, Durnik just below
    async setup(t) { await stage(t, [[PRI, 4, 9, "Priest"], [THA, 8, 9, "Thaugrim"], [TIR, 8, 8, "Tirza"], [ACO, 7, 9, "Acolyte"], [DNK, 7, 10, "Durnik"]]); },
    parts: [
      { claim: "n890-priest#1", timeout: 60000, text: "Censer Smoke's Burst, placed with a click on the map: only Thaugrim and Tirza are asked a Body Save, DC 14, with no attack roll; no Region stays; a Tier 1 is Dazed 1 and Half-Blinded, a Tier 2 Half-Blinded", async run(t) {
        await t.turnOf("Priest"); const before = t.scene.regions.size, tha = t.who("Thaugrim"), tir = t.who("Tirza"), all = () => t.creatures.map(h => h.actor.system.totalDamage ?? 0), was = all();
        const card = await area(t, "Priest", "Censer Smoke", { x: 800, y: 900 }), rows = await savers(t, card);
        t.equal("who is asked for the Save", rows.map(r => r.name).sort(), ["Thaugrim", "Tirza"]);
        t.equal("which Save", [cc(card).saveName, cc(card).dc], ["Body Save", 14]); t.check("no attack roll", cc(card).kind === "save" && !(cc(card).rows ?? []).length);
        const ap = t.ap("Thaugrim"), one = await save(t, card, "Thaugrim", 1), two = await save(t, card, "Tirza", 2);
        t.equal("the Tiers rolled", [one.tier, two.tier], [1, 2]);
        t.equal("a Tier 1 takes 1 AP at once", t.ap("Thaugrim"), ap - 1); t.check("and gives Half-Blinded", fx(tha, "Half-Blinded"), fxNames(tha));
        t.check("a Tier 2 gives Half-Blinded alone", fx(tir, "Half-Blinded") && !fx(tir, "Dazed") && t.ap("Tirza") === 4, { fx: fxNames(tir), ap: t.ap("Tirza") });
        t.equal("nobody takes damage", all(), was); t.equal("no Region of the Area is left", t.scene.regions.size, before);
      } },
      { claim: "n890-priest#3", timeout: 75000, text: "the open Action's sheet, Details, its Area line: \"Only a creature that has no Fire Resistance or Immunity\", inside the window", async run(t) {
        const item = t.who("Priest").item("Censer Smoke", "action"), el = await t.sheet(item, { tab: "details" });
        const line = await t.until(() => t.$$(".fr-m", el).find(e => /Only a creature/.test(t.text(e))), { what: "the Area's line of who it takes" });
        t.check("the words", /Only a creature that has no Fire Resistance or Immunity/.test(t.text(line)), t.text(line));
        line.scrollIntoView?.({ block: "center" }); await t.sleep(200); t.check("it is seen, inside the window", t.visible(line) && t.inside(line, el), { line: t.box(line), sheet: t.box(el) }); t.equal("no word of it is cut", t.cutText(line), []);
        // the pictures of Foundry's own that the compendia ask for: the first real run found that one of them (Censer Smoke's cloud) isn't in Foundry
        const pics = new Set(); for (const p of [...game.packs].filter(x => typeof x.getDocuments === "function" && ["Actor", "Item"].includes(x.documentName) && String(x.collection).startsWith("twod12."))) for (const d of await p.getDocuments()) for (const x of [d, ...(d.items ?? []), ...(d.effects ?? [])]) if (/^icons\//.test(x.img ?? "")) pics.add(x.img);
        if (!pics.size) return t.note("no picture of the compendia was read"); const gone = (await Promise.all([...pics].map(src => new Promise(ok => { const i = new Image(); i.onload = () => ok(""); i.onerror = () => ok(src); setTimeout(() => ok(""), 5000); i.src = foundry.utils.getRoute(src); })))).filter(Boolean); t.equal(`Foundry's own pictures that aren't there (of ${pics.size})`, gone, []);
      } },
      { claim: "n890-priest#5", fresh: true, timeout: 75000, text: "Durnik takes the Acolyte Down: Feed the Pyre is offered and Daunts him with no roll; his rolls take 1 Bane while he sees the priest, not with a wall between them, and on his next turn too", async run(t) {
        const dnk = t.who("Durnik"), aco = t.who("Acolyte"); await t.turnOf("Durnik"); await aco.actor.update({ "system.damage.bodyLethal": aco.actor.system.ticksMax - 1 });
        const d = await rollDamage(t, await act(t, "Durnik", "Basic Attack", ["Acolyte"], 3)); await apply(t, d, { wait: false });
        await sayUse(t, "Kindling");   // the Acolyte's own Last Gasp, first
        const row = await t.until(() => rxRow(t, "Feed the Pyre"), { what: "Feed the Pyre in the Reactions window", timeout: 6000, fail: true });
        t.check("it is the priest's, against Durnik", /Priest/.test(t.text(row)) && /Durnik/.test(t.text(row)), t.text(row));
        await t.click(t.need(t.$("[data-st-act=use]", row), "its Use button")); await sayUse(t, "Feed the Pyre");
        const it = await t.until(() => fx(dnk, "Daunted"), { what: "Durnik Daunted", timeout: 8000, fail: true }); await t.sleep(500); await noReactions(t);
        t.equal("of the priest, for 1 round", [it.origin, it.flags.twod12.duration.until, Number(it.flags.twod12.duration.rounds)], [t.who("Priest").actor.uuid, "rounds", 1]);
        const own = t.messages().filter(m => cc(m)?.name === "Feed the Pyre"); t.check("with no roll", own.length > 0 && own.every(m => !(cc(m).rows ?? []).length && cc(m).kind !== "save"), own.map(m => cc(m).kind));
        const line = () => lineIn(t, "Durnik", "Shove", "Priest", "Daunted");
        t.equal("his roll takes 1 Bane from it", (await line())?.amount, "\u25bc1");
        const w = await t.wall([5, 0, 5, 20]); await t.sleep(2300);   // conditions.mjs keeps what a creature sees for 2 seconds
        t.equal("a wall between them: no line", await line(), null); await w.delete(); await t.sleep(2300);
        t.equal("the wall gone: the Bane again", (await line())?.amount, "\u25bc1");
        await t.endTurn(); t.check("his turn over, he is still Daunted", fx(dnk, "Daunted"), fxNames(dnk)); await t.turnOf("Durnik");
        t.equal("on his next turn the Bane counts", (await line())?.amount, "\u25bc1"); await t.endTurn(); t.check("and it ends with that turn", !fx(dnk, "Daunted"), fxNames(dnk));
      } }
    ]
  },

  "ash-templar": {
    parts: [
      { claim: "ash-templar#flow", fresh: true, timeout: 60000, text: "Brand of Dread rolls Arms against Armor Defense for [R] Slash; Call of the Pyre's Pulled button pulls; Pyre Burst asks each creature beside it, no other, an Instinct Save", async run(t) {
        await stage(t, [[TEM, 7, 9, "Templar"], [DNK, 6, 9, "Durnik"], [THA, 8, 10, "Thaugrim"], [ACO, 7, 8, "Acolyte"], [SYL, 11, 9, "Sylwen"]]); await t.turnOf("Templar"); const dnk = t.who("Durnik"), syl = t.who("Sylwen");
        const { card, dmg: d } = await strike(t, "Templar", "Brand of Dread", ["Durnik"], 2), r = cc(card).rows[0];
        t.check("it rolls Arms", r.mods.some(m => m.label === "Arms") && !r.mods.some(m => m.label === "Power"), r.mods); t.equal("against his Armor Defense", [r.dcLabel, r.dc], ["AD", dnk.actor.system.armorDC]);
        t.check("[R] Slash", dmg(d).groups[0].comps.every(c => c.pool === "M" && c.sub === "Sl") && resolve(dnk) > 0 && vigor(dnk) === 0, { comps: dmg(d).groups[0].comps.map(c => [c.pool, c.sub]), lost: dnk.actor.system.damage });
        await noReactions(t); await fresh(t, "Templar"); const call = await act(t, "Templar", "Call of the Pyre", ["Sylwen"], 2); await t.sleep(600);
        t.check("a Tier 2's card has Pulled 2", chips(t, call).some(c => c.cfg.kind === "pulled" && /Pulled 2/.test(c.label)), chips(t, call).map(c => c.label));
        if (!t.$(".twod12-forcedbar")) await t.click(t.need(chips(t, call).find(c => c.cfg.kind === "pulled"), "the Pulled button").el);
        await t.until(() => t.$(".twod12-forcedbar"), { what: "the question where Sylwen goes" }); await t.mapClick(9, 9); await t.until(() => syl.col === 9, { what: "Sylwen Pulled 2 squares" }); await t.sleep(500);
        await noReactions(t); await fresh(t, "Templar"); const burst = await area(t, "Templar", "Pyre Burst", null), rows = await savers(t, burst);
        t.equal("Pyre Burst asks the three beside it (Sylwen is 2 squares away)", rows.map(x => x.name).sort(), ["Acolyte", "Durnik", "Thaugrim"]); t.equal("an Instinct Save", cc(burst).saveName, "Instinct Save");
        const s = await save(t, burst, "Thaugrim", 1); t.equal("his Roll button rolls his Save against the templar's DC", [s.tier, s.result.row.dc], [1, t.who("Templar").actor.system.saveDC.power]);
      } }
    ]
  },

  "n892-templar": {
    async setup(t) { await stage(t, [[TEM, 8, 9, "Templar"], [THA, 7, 9, "Thaugrim"], [ACO, 9, 9, "Acolyte"], [TIR, 10, 9, "Tirza"]]); },
    parts: [
      { claim: "n892-templar#flow", timeout: 45000, text: "Searing Cut's damage is Fire; Brand of Dread on a Tier 3 makes Thaugrim Daunted of the templar until his turn ends", async run(t) {
        const tha = t.who("Thaugrim"); await t.turnOf("Templar"); const { dmg: d } = await strike(t, "Templar", "Searing Cut", ["Thaugrim"], 2);
        t.check("Fire", dmg(d).groups[0].comps.every(c => c.sub === "Fi") && vigor(tha) > 0, { comps: dmg(d).groups[0].comps.map(c => c.sub), lost: vigor(tha) });
        await noReactions(t); await fresh(t, "Templar"); await strike(t, "Templar", "Brand of Dread", ["Thaugrim"], 3); await noReactions(t); const it = fx(tha, "Daunted");
        t.check("Daunted of the templar", it?.origin === t.who("Templar").actor.uuid, fxNames(tha)); await t.turnOf("Thaugrim"); await t.endTurn(); t.check("and it ends with his turn", !fx(tha, "Daunted"), fxNames(tha));
        await t.health("Thaugrim", { vigor: 0, resolve: 0 });
      } },
      { claim: "n892-templar#3", timeout: 75000, text: "Tirza hits the Acolyte: Shield the Faithful comes up in the chat and in its window, whole on the screen, before a tick is lost; used, the templar takes the rounded-up half and the Acolyte the rest", async run(t) {
        await t.turnOf("Tirza"); await fresh(t, "Tirza", "Templar"); const aco = t.who("Acolyte"), tem = t.who("Templar"), ticks = aco.actor.system.ticksLeft, had = vigor(tem);
        const card = await act(t, "Tirza", "Basic Attack", ["Acolyte"], 3); await t.dice(7); const at0 = t.now(), log = t.hooks(["diceSoNiceRollStart", "diceSoNiceRollComplete", "updateChatMessage"], a => a), d = await rollDamage(t, card);
        if (game.dice3d) {   // the damage is on its card only after its own dice, though the attack's were still on the table at the press
          const written = log.find(x => x.hook === "updateChatMessage" && x.args[0]?.id === d.id && foundry.utils.hasProperty(x.args[1] ?? {}, "flags.twod12.ccDmg"))?.at, n = k => log.filter(x => x.hook === k && x.args[0] === d.id && x.at <= written).length;
          t.note(`Dice So Nice: the damage on its card ${Math.round(t.now() - at0)} ms after the press`); if (written && n("diceSoNiceRollStart")) t.check("the damage is on its card only after its dice have landed", n("diceSoNiceRollComplete") >= n("diceSoNiceRollStart"), log.filter(x => /^dice/.test(x.hook)).map(x => [x.hook, Math.round(x.at - at0)]).concat([["written", Math.round(written - at0)]]));
        } await t.dice(null); await apply(t, d, { wait: false });
        const row = await t.until(() => rxRow(t, "Shield the Faithful"), { what: "Shield the Faithful in the Reactions window", timeout: 6000, fail: true }), panel = t.$("#twod12-stack");
        t.check("its window is whole on the screen", t.inView(panel), t.box(panel)); t.check("and the message is in the chat", t.messages().some(m => flag(m, "rx") && !flag(m, "rx").done && /Shield the Faithful/.test(t.text(t.cardEl(m)))));
        t.equal("no tick is lost yet, and no Vigor of the templar's", [aco.actor.system.ticksLeft, vigor(tem) - had], [ticks, 0]);
        await t.click(t.need(t.$("[data-st-act=use]", row), "its Use button")); t.check("a Use pressed the moment it is on the screen is taken", !!(await t.until(() => !t.$("#twod12-stack [data-st-act=use]"), { timeout: 3000, soft: true })));
        const again = rxRow(t, "Shield the Faithful"), b2 = again && t.$("[data-st-act=use]:not([disabled])", again); if (b2) await t.click(b2); await sayUse(t, "Shield the Faithful"); await t.afterReactions(() => landed(d), { what: "the damage landed" }); await t.sleep(400);
        const n = dmg(d).groups[0].comps.reduce((a, c) => a + c.total, 0), half = Math.ceil(n / 2);
        t.equal(`the templar takes ${half} of the ${n}`, vigor(tem) - had, half); t.check("the chat says who takes what", t.messages().some(m => new RegExp(`takes ${half} of the damage \\(half, rounded up\\), Acolyte the other ${n - half}`).test(plain(m))), t.messages().slice(-3).map(plain)); t.check("the Acolyte loses ticks for the rest", aco.actor.system.ticksLeft < ticks, aco.actor.system.ticksLeft);
      } },
      { claim: "n892-templar#5", fresh: true, timeout: 60000, text: "Pyre Burst: a Tier 1 is [V] 13 + 2d12 Fire; applied, a Region of the templar's square and the eight around it is on the map, seen, for 2 rounds, and hits nobody as it comes", async run(t) {
        await t.turnOf("Templar"); const tha = t.who("Thaugrim"), burst = await area(t, "Templar", "Pyre Burst", null); t.equal("no ring before the damage", t.scene.regions.size, 0);
        await save(t, burst, "Thaugrim", 1); await save(t, burst, "Acolyte", 3); await t.dice(1); const d = await rollDamage(t, burst); await t.dice(null);
        const g = dmg(d).groups.find(x => x.tier === 1); t.equal("a Tier 1's damage", [g.comps[0].formula.replace(/\s/g, ""), g.comps[0].pool, g.comps[0].sub], ["2d12+13", "B", "Fi"]);
        await apply(t, d); const lost = vigor(tha); await around(t); const region = await t.until(() => [...t.scene.regions][0], { what: "the ring's Region", timeout: 6000, fail: true }); await t.sleep(700);
        const z = region.flags.twod12, b = region.shapes.map(s => (typeof s.toObject === "function" ? s.toObject() : s)), cells = [...z.zone.cells].sort();
        t.equal("its nine squares", cells, [8, 9, 10].flatMap(i => [7, 8, 9].map(j => `${i},${j}`)).sort()); t.equal("for 2 rounds", [z.duration.type, z.duration.rounds], ["rounds", 2]);
        const draw = canvas.regions?.placeables?.find(p => p.document === region) ?? null; if (draw) { const r = draw.bounds ?? draw.getBounds?.(); t.check("drawn over them", r && Math.abs(r.x - 700) < 3 && Math.abs(r.y - 800) < 3 && Math.abs(r.width - 300) < 6 && Math.abs(r.height - 300) < 6, r); } else t.note("the Region's own drawing on the map wasn't found: its place wasn't read");
        t.check("it is seen without the Regions tool", [1, 2, 3].includes(region.visibility), region.visibility);   t.check("with a color of its own", !!region.color, region.color); t.check("its shapes are there", b.length > 0);   // V14: 0 and 4 show on that layer only
        t.equal("it hits nobody as it comes", [vigor(tha), t.who("Acolyte").actor.system.ticksLeft], [lost, 3]);
      } },
      { claim: "n892-templar#6", after: "n892-templar#5", timeout: 60000, text: "in that ring, the end of Thaugrim's turn posts one card, [V] 2 Fire for him; the Acolyte's one card, 0 (Resistance Fire 2)", async run(t) {
        await t.health("Thaugrim", { vigor: 0 }); const cards = (from, name) => t.messages(from).filter(m => /Pyre Burst \[HT/.test(dmg(m)?.name ?? plain(m)) && dmg(m)?.rows.some(r => r.name === name));
        const ends = async name => { await t.turnOf(name); const h = t.who(name), at = t.now(), was = h.actor.system.totalDamage ?? 0; await t.endTurn(); await t.until(() => cards(at, name)[0], { what: `the ring's card for ${name}`, timeout: 5000, fail: true }); await t.sleep(700); const l = cards(at, name); for (const m of l) await apply(t, m); await t.sleep(300); return { n: l.length, took: (h.actor.system.totalDamage ?? 0) - was }; };
        t.equal("Thaugrim: one card, 2 Vigor", await ends("Thaugrim"), { n: 1, took: 2 }); t.equal("the Acolyte: one card, nothing", await ends("Acolyte"), { n: 1, took: 0 });
      } }
    ]
  },

  "n902-howl": {
    parts: [
      { claim: "n902-howl#3", fresh: true, timeout: 75000, text: "Howl: a Tier 2 only deals its damage; a Tier 3's Daunted button Daunts Durnik; his roll takes 1 Bane while he sees the Wolf, none with a wall between them; it ends with his turn", async run(t) {
        await stage(t, [["Wolf", 7, 9, "Wolf"], [DNK, 10, 9, "Durnik"]]); await t.turnOf("Wolf"); const dnk = t.who("Durnik");
        const { card } = await strike(t, "Wolf", "Howl", ["Durnik"], 2); t.check("a Tier 2's card has no button, and its damage lands on Resolve", !chips(t, card).length && resolve(dnk) > 0 && !fx(dnk, "Daunted"), { chips: chips(t, card).map(c => c.label), fx: fxNames(dnk) });
        await fresh(t, "Wolf"); const three = await act(t, "Wolf", "Howl", ["Durnik"], 3), c = await t.until(() => chips(t, three).find(x => x.cfg.cond === "daunted"), { what: "the Daunted button on a Tier 3's card", fail: true }); t.equal("its words", c.label, "Daunted");
        await t.release(); await t.click(c.el); await t.until(() => fx(dnk, "Daunted"), { what: "Durnik Daunted by the click", fail: true }); t.equal("of the Wolf", fx(dnk, "Daunted").origin, t.who("Wolf").actor.uuid);
        const line = () => lineIn(t, "Durnik", "Shove", "Wolf", "Daunted"); t.equal("his roll takes 1 Bane", (await line())?.amount, "\u25bc1");
        const w = await t.wall([9, 0, 9, 20]); await t.sleep(2300); t.equal("behind a wall: no line", await line(), null); await w.delete(); await t.sleep(2300); t.equal("the wall gone: the Bane again", (await line())?.amount, "\u25bc1");
        t.check("it lasts his turn", fx(dnk, "Daunted")); await t.endTurn(); t.check("and ends with it", !fx(dnk, "Daunted"), fxNames(dnk));
      } }
    ]
  },

  "n934-classic-hit": {
    async setup(t) { await stage(t, [[AVE, 8, 9, "Aveline"], [ORC, 9, 9, "Orc"]]); await t.setting("autoApplyDamage", true); await t.look("classic"); await t.turnOf("Aveline"); },
    parts: [
      { claim: "n934-classic-hit#1", timeout: 45000, text: "Classic, Smite on the orc: the cut's pictures are painted and stand on it, the token jolts and ends on the pixel where it was, the number has its heart and breaks up", async run(t) {
        await motion(t); await t.look("classic"); const C = await t.system("classicfx"), pics = C.strikeTextures("body", 1);
        t.equal("the cut has 7 pictures", pics.length, 7);
        const made = pics.map(tx => t.pixels(new PIXI.Sprite(tx))), inks = p => { const l = new Set(); for (let y = 1; y < p.height; y += Math.max(1, Math.floor(p.height / 24))) for (let x = 1; x < p.width; x += Math.max(1, Math.floor(p.width / 24))) { const q = p.at(x, y); if (q[3] > 200) l.add(q.slice(0, 3).join()); } return l.size; };
        t.check("each is painted, not empty", made.every(p => p.painted > 0), made.map(p => p.painted)); t.check("with more than one color", Math.max(...made.map(inks)) > 1, made.map(inks));
        const got = await fetch(foundry.utils.getRoute(C.iconSrc({ kind: "damage" }))).catch(() => null); t.check("the heart's picture can be loaded", got?.ok, got?.status ?? "no answer");
        const f = await filmHit(t, "Orc", () => smite(t)), seen = f.cut.map(x => x.i);
        t.check("the cut plays its pictures in order, then is gone", new Set(seen).size >= 4 && seen.every((x, i) => !i || x >= seen[i - 1]) && !f.last.cut, seen);
        t.check("on the orc's middle", f.cut.length && f.cut.every(x => Math.abs(x.x - 950) < 1 && Math.abs(x.y - 950) < 1), f.cut[0]);
        t.check("the token jolts", f.moved > 0.5, `${f.moved} px`); t.equal("and ends exactly where it was", f.end, f.home);
        t.check("the number is drawn, with its icon at the left", f.number?.painted > 0 && f.number.icon > 0, f.number && { painted: f.number.painted, icon: f.number.icon }); t.check("it breaks up in held pictures and is gone", f.number?.pics >= 2 && !f.last.number, f.number?.pics);
      } },
      { claim: "n934-classic-hit#2", timeout: 45000, text: "Classic, a Critical: the number is gold and larger than a plain hit's, and the token is back in its place", async run(t) {
        await motion(t); await t.look("classic"); const a = await filmHit(t, "Orc", () => smite(t)), b = await filmHit(t, "Orc", () => smite(t, true)); t.need(a.number && b.number, "the two numbers over the orc");
        t.check("larger", b.number.high > a.number.high, [a.number.high, b.number.high]); t.check("gold, where a hit's is red", b.number.gold > b.number.red && a.number.red > a.number.gold, { hit: [a.number.gold, a.number.red], crit: [b.number.gold, b.number.red] });
        t.equal("the token is back", b.end, b.home);
      } },
      { claim: "n934-classic-hit#3", text: "Classic, damage to Aveline's Resolve: the number is drawn with its icon, and the icon is the brain's picture, which loads", async run(t) {
        await motion(t); await t.look("classic"); const C = await t.system("classicfx"), src = C.iconSrc({ kind: "damage", pool: "mind" }), got = await fetch(foundry.utils.getRoute(src)).catch(() => null);
        t.check("the brain's picture loads", /damage\/r\.svg$/.test(src) && got?.ok, { src, status: got?.status ?? "no answer" }); const was = resolve(t.who("Aveline"));
        const f = await filmHit(t, "Aveline", () => t.hit("Orc", "Aveline", 6, { pool: "M", sub: "Ps", strike: false, title: "A blow to Resolve" }));
        t.check("she loses Resolve", resolve(t.who("Aveline")) > was, t.who("Aveline").actor.system.damage); t.check("the number is drawn with an icon at its left", f.number?.painted > 0 && f.number.icon > 0, f.number); t.check("in Resolve's blue", f.number && f.number.blue > f.number.red, f.number && { blue: f.number.blue, red: f.number.red });
      } },
      { claim: "n934-classic-hit#4", text: "Classic, Hindered on the orc: its text ends above the token's top edge and stays 2.8 seconds", async run(t) {
        await motion(t); await t.look("classic"); await t.sleep(300); const h = t.who("Orc"); await t.reveal(h.center); const old = new Set(sprites(t)), top = t.tokenBox(h).top;
        const film = t.sample(() => { const o = t.drawn(canvas.interface).find(x => x.kind === "Sprite" && !old.has(x.obj) && x.box?.width > 0); return o ? { top: o.box.top, bottom: o.box.bottom } : null; }, 4200); await t.put("Orc", "Hindered", { origin: "Aveline" });
        const seen = (await film).filter(x => x.value), first = seen[0], last = seen.at(-1); t.need(first, "Hindered's text over the orc");
        t.check("it rises", last.value.bottom < first.value.bottom, [first.value, last.value]); t.check("and ends clear above the token", last.value.bottom < top, { bottom: last.value.bottom, token: top }); t.near("it stays 2800 ms", last.at - first.at, 2800, 250);
        await fx(h, "Hindered")?.delete(); await t.sleep(300);
      } },
      { claim: "n934-classic-hit#5", timeout: 45000, text: "Modern, a hit and a Critical: the Critical's number is gold and larger, and the token ends on the pixel where it was both times", async run(t) {
        await motion(t); await t.look("modern"); const a = await filmHit(t, "Orc", () => smite(t)), b = await filmHit(t, "Orc", () => smite(t, true)); await t.look("classic"); t.need(a.text && b.text, "the two numbers over the orc");
        t.check("gold, and a hit's isn't", b.text.fill.join() === "240,212,138" && a.text.fill.join() !== b.text.fill.join(), [a.text, b.text]); t.check("larger", b.text.size > a.text.size, [a.text.size, b.text.size]);
        t.check("the token jolts both times", a.moved > 0.5 && b.moved > 0.5, [a.moved, b.moved]); t.equal("and is back, after the hit", a.end, a.home); t.equal("and after the Critical", b.end, b.home);
      } },
      { claim: "n934-classic-hit#1", kind: "look", text: "in Classic the cut on a hit looks painted", question: "Olhe o orc no mapa (o golpe se repete): o corte parece pintado, no estilo do Classic?", async run(t) { await motion(t); await t.look("classic"); await t.reveal(t.who("Orc").center); await again(t, "Orc", [{ text: "\u22129", kind: "damage", pool: "body", color: "#f0a099" }], 2600); } },
      { claim: "n934-classic-hit#4", kind: "look", text: "in Classic there is time to read Hindered's text", question: "Olhe o orc no mapa (o texto se repete): dá tempo de ler \u201c+ Hindered\u201d antes de sumir?", async run(t) { await motion(t); await t.look("classic"); await t.reveal(t.who("Orc").center); const U = await t.system("util"); await again(t, "Orc", [{ text: "+ Hindered", kind: "fx", color: "#efe6d5", img: U.condPic("systems/twod12/icons/conditions/hindered.svg") }], 4600); } }
    ]
  },

  "n934-classic-tally": {
    async setup(t) { await stage(t, [[DUR, 8, 9, "Durgan"], [ORC, 9, 9, "Orc"], [PYR, 8, 12, "Guard"]]); await t.setting("rollAnim", true); await t.turnOf("Durgan"); },
    parts: [
      { claim: "n934-classic-tally#1", timeout: 90000, text: "Classic, Dark and Light, a Favored attack and its damage: bronze edges, held steps, no fade while it is up, a red line across the dropped die alone", async run(t) {
        await motion(t); await t.look("classic"); t.shared.plate = {};
        for (const mode of ["dark", "light"]) {
          await t.theme(mode); await t.turnOf("Durgan"); await fresh(t, "Durgan"); const f = await tally(t), bronze = f.shell?.hi, low = f.shell?.lo, same = (a, b) => !!a && !!b && t.rgba(a).slice(0, 3).join() === t.rgba(b).slice(0, 3).join();
          t.need(f.shell, `the tally's bar, in ${mode}`); t.shared.plate[mode] = f.shell;
          t.check(`${mode}: its edges are Classic's bronze`, same(f.shell.top, bronze) && same(f.shell.bottom, low) && isBronze(t, f.shell.top) && isBronze(t, f.shell.bottom), { got: [f.shell.top, f.shell.bottom], bronze: [bronze, low] });
          t.check(`${mode}: it moves in steps`, f.timing.length > 0 && f.timing.every(x => /step/.test(x)), f.timing); t.equal(`${mode}: no fade while it is up`, [...f.alpha], [1]);
          t.equal(`${mode}: three dice, one dropped`, [f.dice, f.dropped], [3, 1]); t.equal(`${mode}: the lowest one`, f.droppedText, "4");
          t.check(`${mode}: a red line crosses it`, f.line && isRed(t, f.line.color) && f.line.width >= f.line.die * 0.9 && f.line.shown, f.line);
          const d = await tile(t, f.card); t.check(`${mode}: its damage has a plate of the same bronze`, d && same(d.bottom, low) && isBronze(t, d.bottom), d);
        }
      } },
      { claim: "n934-classic-tally#2", after: "n934-classic-tally#1", timeout: 60000, text: "Not One Step's callout has the tally's plate: the same edges and the same ground, in Dark and in Light", async run(t) {
        await t.look("classic");
        for (const mode of ["dark", "light"]) {
          await t.theme(mode); await t.turnOf("Durgan"); await fresh(t, "Durgan", "Guard"); await back(t, "Durgan", 8, 10); // it is up for two seconds: read as it comes, while Durgan walks
          const read = () => { const e = t.$(".tf-card.rx"); return e && { words: t.text(e), top: t.css(e, "borderTopColor"), bottom: t.css(e, "borderBottomColor"), ground: t.css(e, "backgroundImage"), color: t.css(e, "backgroundColor") }; };
          const [c] = await Promise.all([t.until(read, { what: `the callout, in ${mode}`, timeout: 7000 }), t.move("Durgan", { col: 11, row: 10 })]), p = t.shared.plate[mode];
          t.check(`${mode}: it names the Reaction and its creature`, /Not One Step/.test(c.words) && /Guard/.test(c.words), c.words);
          t.equal(`${mode}: the same edges`, [c.top, c.bottom], [p.top, p.bottom]); t.check(`${mode}: the same ground`, !!p.ground && c.ground.endsWith(p.ground) && c.color === p.color, { callout: c.ground, plate: p.ground }); await noReactions(t);
        }
      } },
      { claim: "n934-classic-tally#3", timeout: 45000, text: "Modern, Light: the Slash number is a dark grey, 4.5 to 1 or more against its plate", async run(t) {
        await t.look("modern"); await t.theme("light"); await back(t, "Durgan", 8, 9); await t.turnOf("Orc"); await fresh(t, "Orc"); await noReactions(t);
        const d = await tile(t, await act(t, "Orc", "Hamstringing Axe", ["Durgan"], 2)); t.need(d, "the damage's plate"); t.check("it is Slash", /Slash/.test(d.words), d.words);
        const [r, g, b] = t.rgba(d.ink); t.check("a dark grey", Math.max(r, g, b) < 110 && Math.max(r, g, b) - Math.min(r, g, b) <= 24, d.ink); t.check("4.5 to 1 or more on its plate", d.contrast.stops > 0 && d.contrast.ratio >= 4.5, d.contrast);
      } },
      { claim: "n934-classic-tally#1", kind: "look", timeout: 60000, text: "in Classic the tally's plates read as bronze, in Dark and in Light", question: "Veja a contagem dos dados acima da HUD (ela se repete, no escuro e no claro): as placas parecem de bronze?", async run(t) {
        await t.look("classic"); const card = await act(t, "Durgan", "Basic Attack", ["Orc"], 2), anim = t.need(flag(card, "rollAnim"), "the roll's animation on its card"), R = await t.system("rollanim"); let on = true, light = false, busy = Promise.resolve(); t.onCleanup(async () => { on = false; clearInterval(clock); await busy; });
        const show = () => { if (!on) return; busy = (async () => { light = !light; await t.theme(light ? "light" : "dark"); if (on) R.emitRollAnim(anim); })().catch(() => {}); }; const clock = setInterval(show, 5500); show();
      } }
    ]
  },

  "w949-gm-looks": {
    // a wall along column 11 to row 9: behind it from the goblin are Aveline and goblin 2; Tobin sees one corner of the goblin (High Cover); Durgan and goblin 3 see it
    async setup(t) { await t.wall([11, 0, 11, 9]); await stage(t, [[GOB, 12, 6, "Goblin 1"], [AVE, 9, 6, "Aveline"], [DUR, 12, 11, "Durgan"], [GOB, 9, 7, "Goblin 2"], [GOB, 9, 11, "Goblin 3"], [TOB, 8, 12, "Tobin"]]); },
    parts: [
      { claim: "w949-gm-looks#1", timeout: 45000, text: "Goblin 1 Hides: selected, \"Unsensed\" is drawn under Aveline and Goblin 2, \"Hidden\" under Tobin, and nothing under who sees it", async run(t) {
        await t.turnOf("Goblin 1"); await act(t, "Goblin 1", "Hide", [], 2); await t.sleep(500); await t.release(); await t.select("Goblin 1");
        const words = () => t.drawn(canvas.interface).filter(x => x.kind === "Text" && x.visible && /^(Unsensed|Hidden)$/.test(x.text)); await t.until(() => words().length, { what: "the marks on the map", fail: true });
        const under = x => t.creatures.find(h => { const b = t.tokenBox(h); return x.box.x > b.left && x.box.x < b.right && x.box.y > b.bottom - 2 && x.box.y < b.bottom + b.height * 0.6; })?.name ?? "nobody";
        t.equal("the marks, and under whom", words().map(x => `${x.text} under ${under(x)}`).sort(), ["Hidden under Tobin", "Unsensed under Aveline", "Unsensed under Goblin 2"]);
        await t.select("Goblin 3"); t.equal("another goblin selected: no mark", words().length, 0);
      } },
      { claim: "w949-gm-looks#flow", timeout: 45000, text: "Aveline takes Goblin 2 Down: Goblin Shriek is offered to Goblin 3, who has Line of Effect to her, and not to Goblin 1 behind the wall", async run(t) {
        await t.turnOf("Aveline"); await fresh(t, "Aveline", "Goblin 1", "Goblin 3"); const g = t.who("Goblin 2"); await g.actor.update({ "system.damage.bodyLethal": g.actor.system.ticksMax - 1 });
        const d = await rollDamage(t, await act(t, "Aveline", "Basic Attack", ["Goblin 2"], 3)); await apply(t, d, { wait: false }); await t.until(() => rxRow(t, "Goblin Shriek"), { what: "Goblin Shriek in the Reactions window", timeout: 6000, fail: true });
        const rows = t.$$("#twod12-stack .st-row").map(t.text).filter(x => /Goblin Shriek/.test(x)); t.check("one goblin is offered it, Goblin 3", rows.length === 1 && /Goblin 3/.test(rows[0]), rows); await noReactions(t);
      } },
      { claim: "w949-gm-looks#2", timeout: 45000, text: "the fight over, the Encounter Log's JSON shows it and Copy copies it: one whole JSON with the map in it, and no error", async run(t) {
        const clip = game.clipboard, had = Object.hasOwn(clip, "copyPlainText"), real = clip.copyPlainText, copied = []; clip.copyPlainText = async x => { copied.push(x); }; t.onCleanup(() => { if (had) clip.copyPlainText = real; else delete clip.copyPlainText; });
        if (!t.messages().length) { await t.turnOf("Durgan"); await act(t, "Durgan", "Basic Attack", ["Goblin 1"], 1); }
        await t.fight.delete(); await t.sleep(1200); await quiet(t); (await t.system("enclog")).toggleEncounterLog(); const w = await t.window("twod12-encounter-log"), press = async q => t.click(await t.until(() => t.$(q, w.element), { what: `${q} in the Encounter Log` }));
        await press('[data-tab="export"]'); await press('[data-fmt="json"]'); await t.until(() => t.$('[data-fmt="json"].primary', w.element), { what: "JSON chosen" }); t.check("JSON shows the text in the window", /^\s*\{/.test(t.$(".el-pre", w.element)?.textContent ?? "")); t.equal("and copies nothing yet", copied.length, 0);
        await press('[data-el="copy-current"]'); await t.until(() => copied.length, { what: "the text copied", fail: true }); let out = null; try { out = JSON.parse(copied.at(-1)); } catch (e) { out = null; }
        t.check("one whole JSON of this fight", copied.length === 1 && out?.log?.length > 0 && JSON.stringify(out.creatures).includes("Goblin"), Object.keys(out ?? {}));
        t.check("with the map: its rows and the wall", out?.map?.grid?.length > 0 && out.map.walls?.length === 1, out?.map && { cols: out.map.cols, rows: out.map.rows, walls: out.map.walls?.length });
      } }
    ]
  },

  "last-gasp": {
    parts: [
      { claim: "last-gasp#1", fresh: true, timeout: 60000, text: "a Darting Blade takes the wisp Down: its damage lands, Dying Flare goes off by itself and asks Sylwen's Save, and her Evade 2 comes after that Save", async run(t) {
        await stage(t, [[SYL, 8, 9, "Sylwen"], ["Grave Wisp", 9, 9, "Wisp"], [ORC, 12, 9, "Orc"]]); await t.turnOf("Sylwen"); const syl = t.who("Sylwen"), wisp = t.who("Wisp"), log = [], t0 = t.now(), add = x => { if (log.at(-1)?.x !== x) log.push({ x, at: Math.round(t.now() - t0) }); };
        await t.health("Wisp", { vigor: wisp.actor.system.pool - 1 }); await t.sleep(500);
        for (const [h, f] of [["createChatMessage", m => { if (cc(m)?.name) add(`card ${cc(m).name}`); }], ["updateActor", (a, ch) => { if (a === wisp.actor && ch.system?.damage) add(a.system.totalDamage >= a.system.pool ? "wisp Down" : "wisp hurt"); }], ["updateCombatant", (c, ch) => { if (c.id === syl.combatant.id && Number(ch.flags?.twod12?.evadeMove) > 0) add("Evade"); }]]) t.hooks(h, a => f(...a));
        const seen = () => log.map(e => e.x), card = await act(t, "Sylwen", "Darting Blade", ["Wisp"], 2), d = await rollDamage(t, card); await t.sleep(900); t.equal("rolled, not applied: neither Flare nor Evade", seen(), ["card Darting Blade"]);
        await apply(t, d, { wait: false }); const flare = () => t.messages().find(m => cc(m)?.name === "Dying Flare");
        const asked = await t.until(() => flare() || t.windowOf(/Use.*Dying Flare/), { what: "Dying Flare", timeout: 5000 });
        if (!flare()) { await t.sleep(1500); }
        t.check("it goes off by itself, with no window to press", asked && !t.windowOf(/Use.*Dying Flare/), seen()); t.check("no Evade before its card", !seen().includes("Evade"), log);
        if (!flare()) { await sayUse(t, "Dying Flare"); await around(t); }
        const f = await t.until(flare, { what: "Dying Flare's card", timeout: 6000 }), rows = await savers(t, f); t.equal("it asks Sylwen alone, an Instinct Save", [rows.map(r => r.name), cc(f).saveName], [["Sylwen"], "Instinct Save"]);
        await t.sleep(3000); t.check("3 seconds on, the Save not rolled: her Evade still waits", !moving(syl), log);
        await save(t, f, "Sylwen", 2); await t.until(() => moving(syl), { what: "her Evade after the Save", timeout: 5000, fail: true }); t.equal("it is an Evade 2, once", [moving(syl), seen().filter(x => x === "Evade").length], [2, 1]); t.note(`in order: ${log.map(e => `${e.x} ${e.at}`).join("; ")}`);
      } },
      { claim: "last-gasp#2", fresh: true, text: "a Darting Blade that the wisp's Guard takes whole: the Evade starts, with no Reaction before it", async run(t) {
        await stage(t, [[SYL, 8, 9, "Sylwen"], ["Grave Wisp", 9, 9, "Wisp", { system: { guard: 40 } }]]); await t.turnOf("Sylwen"); const syl = t.who("Sylwen"), w = t.who("Wisp"); if (w.actor.system.guard !== 40) await w.actor.update({ "system.guard": 40 });
        await strike(t, "Sylwen", "Darting Blade", ["Wisp"], 1); await t.until(() => moving(syl), { what: "the Evade", timeout: 4000, fail: true });
        t.check("the Guard took it all", w.actor.system.guard < 40 && !w.actor.system.totalDamage, { guard: w.actor.system.guard, lost: w.actor.system.totalDamage }); t.equal("Evade 2", moving(syl), 2); t.check("no Dying Flare", !t.messages().some(m => cc(m)?.name === "Dying Flare"));
      } },
      { claim: "last-gasp#3", fresh: true, text: "Tobin Assesses a wisp on a Tier 2: he picks one group, Last Gasp among them; picked, the card lists it and names Dying Flare", async run(t) {
        await stage(t, [[TOB, 7, 9, "Tobin"], ["Grave Wisp", 10, 9, "Wisp"]]); await t.turnOf("Tobin"); await t.select("Tobin"); await t.target("Wisp"); const at = t.now(); await t.use("Tobin", "Assess"); await t.until(() => t.windowOf("rolldlg") || t.windowOf("pickwin"), { what: "Assess's window" });
        if (t.windowOf("rolldlg")) await t.roll({ tier: 2, wait: 1200 });
        const groups = () => [...foundry.applications.instances.values()].filter(x => x.element?.isConnected && x.element.classList.contains("pickwin")).flatMap(x => t.$$("[data-k]", x.element).map(b => ({ x, b, say: t.text(b) })));
        const { x: w, b: row } = await t.until(() => groups().find(g => /Last Gasp/.test(g.say)), { what: () => `Last Gasp among the groups to learn (there: ${groups().map(g => g.say.slice(0, 40)).join(" | ") || "no window with groups"})`, timeout: 9000 }); await t.click(row); const yes = t.$("[data-confirm]", w.element); if (yes?.isConnected && !yes.disabled) await t.click(yes);
        const card = await t.until(() => t.messages(at).find(m => cc(m)?.name === "Assess" && cc(m).assess?.items?.length), { what: "Assess's card with what he learned", timeout: 6000 }); await t.sleep(300);
        t.equal("it lists Last Gasp alone", cc(card).assess.items.map(i => i.l), ["Last Gasp"]); t.check("which names Dying Flare", /Last Gasp[\s\S]*Dying Flare/.test(t.text(t.cardEl(card))), t.text(t.cardEl(card)));
      } }
    ]
  },

  "n899-not-one-step": {
    parts: [
      { claim: "n899-not-one-step#1", fresh: true, timeout: 45000, text: "Tirza Advances 4 squares past the Pyre Guard; Not One Step with a Spear Thrust of Tier 1: she keeps her square, the movement she has left and her AP", async run(t) {
        await stage(t, GUARD); const { h, before, line } = await pastGuard(t, 1); t.equal("she keeps her square", [h.col, h.row], [11, 9]); t.equal("her movement and her AP", [Number(cf(h, "moveLeft")) || 0, t.ap("Tirza")], [before.left, before.ap]); t.check("she has movement left to keep", before.left > 0, before.left); t.equal("no line says otherwise", line, "");
      } },
      { claim: "n899-not-one-step#2", fresh: true, timeout: 45000, text: "the same with a Tier 3: she is taken back to the last square she left within 2 of the Guard and stays there; the chat says it; moving again costs 1 AP", async run(t) {
        await stage(t, GUARD); const { h, before, line } = await pastGuard(t, 3); await t.until(() => h.col === 8, { what: "Tirza taken back", timeout: 5000, soft: true }); await t.sleep(900);
        t.equal("the square", [h.col, h.row], [8, 9]); t.near("her picture stands there too", h.token.x, 800, 1); t.check("the chat's words", /^Tirza ?'s movement is disrupted by Not One Step: it ends here\.?$/.test(line), line);
        t.equal("no movement is left", [Number(cf(h, "moveLeft")) || 0, Number(cf(h, "freeMove")) || 0], [0, 0]); await noReactions(t); await t.move("Tirza", { col: 9, row: 9 }); await t.sleep(300); t.equal("the next square is a new Advance, 1 AP", [h.col, t.ap("Tirza")], [9, before.ap - 1]); await noReactions(t);
      } },
      { claim: "n899-not-one-step#3", fresh: true, timeout: 60000, text: "Pitch Pot on a Tier 3 puts Lingering [V] 1d4 Fi (Bo/In) on Thaugrim, a Tier 2 doesn't; it burns him once as his turn ends", async run(t) {
        await stage(t, POT); const h = t.who("Thaugrim"); await t.turnOf("Guard"); await strike(t, "Guard", "Pitch Pot", ["Thaugrim"], 2); await noReactions(t); t.check("a Tier 2 puts none", !fx(h, "Lingering"), fxNames(h));
        await fresh(t, "Guard"); await strike(t, "Guard", "Pitch Pot", ["Thaugrim"], 3); await noReactions(t); t.equal("a Tier 3 does", fxNames(h).filter(n => /^Lingering/.test(n)), ["Lingering [V] 1d4 Fi (Bo/In)"]);
        const l = await burns(t, "Thaugrim"); t.equal("one card burns him as his turn ends", l.map(m => dmg(m).groups[0].comps.map(c => `${c.pool} ${c.sub}`).join()), ["B Fi"]);
      } },
      { claim: "n899-not-one-step#4", fresh: true, timeout: 60000, text: "with Ash Catches already on him, the two Fire Lingerings don't both burn", async run(t) {
        await stage(t, POT); const h = t.who("Thaugrim"); await t.turnOf("Acolyte"); await save(t, await act(t, "Acolyte", "Anoint in Ash", ["Thaugrim"], 0), "Thaugrim", 1); await t.turnOf("Guard"); await strike(t, "Guard", "Pitch Pot", ["Thaugrim"], 2); await noReactions(t);
        t.need(fx(h, "Ash Catches"), `Ash Catches on Thaugrim (he has: ${fxNames(h).join(", ")})`); await fresh(t, "Guard"); await strike(t, "Guard", "Pitch Pot", ["Thaugrim"], 3); await noReactions(t); const l = await burns(t, "Thaugrim");
        t.equal("one card burns him, the higher one", l.length, 1);
      } }
    ]
  }
};
