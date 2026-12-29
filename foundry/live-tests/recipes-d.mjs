// Group D's recipes: a PC's rolls, spells and Conditions. How one is written: README.md, "Writing a recipe"; examples: recipes-demo.mjs.
// What the bench can't show, what is a known bug and what is assumed about Foundry 14: recipes-d.notes.md.
const F = "twod12", KAELA = "Kaela (level 1)", TIRZA = "Tirza (level 1)", RAGDE = "Ragde (level 1)", THAUGRIM = "Thaugrim (level 1)", TOBIN = "Tobin (level 1)", AVELINE = "Aveline (level 1)", DURGAN = "Durgan (level 1)", SYLWEN = "Sylwen (level 1)";
const ORC = "Orc Warrior", ACO = "Ash Acolyte", WOLF = "Wolf", GOBLIN = "Goblin Sneak";

/** Only on the bench (smoke.mjs), never in Foundry: what these recipes need there and _bench.mjs hasn't got (_bench-d.mjs, not in dist). */
const onBench = () => /the bench/.test(game.version), dress = async () => { if (onBench()) await (await import("./_bench-d.mjs")).dress(); };

/* ================================================================ small helpers (t is the part's own) */
const flag = (m, k) => m?.getFlag?.(F, k) ?? null, effectsOf = a => [...(a.effects ?? [])], names = c => effectsOf(c.actor).map(e => e.name), lethal = c => Number(c.actor.system.damage.bodyLethal) || 0, hurt = c => Object.values(c.actor.system.damage).reduce((n, x) => n + (Number(x) || 0), 0);
const has = (c, re) => names(c).some(n => re.test(n)), fx = (c, id) => effectsOf(c.actor).find(e => e.statuses?.has?.(id)) ?? null, up = s => s[0].toUpperCase() + s.slice(1);
/** An element's words as they are written (innerText would give what a style makes of them, such as capitals); tight: with no spaces at all, to compare across elements. */
const say = el => String(el?.textContent ?? "").replace(/\s+/g, " ").trim(), tight = el => String(el?.textContent ?? el ?? "").replace(/\s+/g, "");
/** The open roll window, the newest. One that was just answered stays on the page while Foundry folds it, its buttons dead: windowOf leaves it out (the first real run pressed such a window's Roll, and the Save's own window waited for ever). */
const rolldlg = t => t.windowOf("rolldlg")?.element ?? null, act = (t, q) => t.$(`[data-act=${q}`, rolldlg(t) ?? document.createElement("i"));
/** The button (or link) of these words under an element; a RegExp or the exact words. */
const button = (t, words, root) => [...(root?.querySelectorAll("button, a") ?? [])].find(b => !b.disabled && (words instanceof RegExp ? words.test(say(b)) : say(b) === words)) ?? null;
/** The roll window of this Action, opened by its button in the HUD. */
const open = async (t, who, action, o = {}) => { const r = await t.use(who, action, { wait: 5000, ...o }); return t.need(r.window, `the roll window of ${action}`); };
/** Every folded group of the roll window opened, by its own heading. */
const unfold = async t => { for (let i = 0; i < 9; i++) { const b = t.$('button[data-act="grp"][aria-expanded="false"]', rolldlg(t)); if (!b) return; await t.click(b); await t.frames(1); } };
/** A line of the open roll window: { on, amount, text }, or null. */
const line = (t, name) => { const l = t.$$(".rd-line", rolldlg(t)).find(x => say(t.$(".rd-lname", x)) === name); return l ? { on: l.classList.contains("on") || l.classList.contains("fixed"), amount: say(t.$(".rd-amt", l)), text: say(l) } : null; };
const shut = async t => { await t.closeWindow("rolldlg"); await t.until(() => !rolldlg(t), { what: "the roll window closed" }); };
/** The window's own Roll (or Use), for an Action that asks something on the map next. */
const go = async t => t.click(t.need(t.$("button.rd-go[data-act=roll]", t.need(rolldlg(t), "the roll window")), "the window's Use button"));
/** Presses a button of a card in the chat, once it is there: words, or a selector that begins with "[". */
const press = async (t, msg, what, label = String(what)) => t.click(await t.until(() => { const c = t.cardEl(msg); return c && (typeof what === "string" && what[0] === "[" ? t.$$(what, c).find(b => !b.disabled) : button(t, what, c)); }, { what: `${label} on the card` }));
const cardOf = (t, since, key) => t.messages(since).find(m => flag(m, key)) ?? null, rowOf = (msg, name) => (flag(msg, "saveCard")?.rows ?? []).find(r => r.name === name) ?? null;
/** A spell with a Save used on its target (or placed on the map at `at`, a point): its card. */
async function cast(t, who, action, { at = null, you = false, ap } = {}) {
  const since = t.now(); await open(t, who, action, { ap }); await go(t);
  if (at) { await t.until(() => t.$(".twod12-areabar"), { what: `the bar that places ${action}` }); await t.mapClick(at); }
  if (you) { await t.click(await t.until(() => t.$(".twod12-areabar .lb-you:not(.lb-air)"), { what: "You too on the area's bar" })); await t.click(t.need(t.$(".twod12-areabar .lb-main"), "the bar's Apply")); }
  return t.until(() => cardOf(t, since, "saveCard"), { what: `${action}'s Save card`, timeout: 8000 });
}
/** One creature's Save rolled from the card: its Roll, then the window's Roll with dice for this Tier (a Save's window has no "force"). Answers the Tier that the card has. */
async function save(t, msg, name, tier) {
  const i = (flag(msg, "saveCard")?.rows ?? []).findIndex(r => r.name === name); t.need(i >= 0, `${name}'s row on the Save card`);
  await press(t, msg, `[data-twod12="saveRoll"][data-idx="${i}"]`, `${name}'s Roll`); await t.until(() => rolldlg(t), { what: `${name}'s Save window` });
  const cfg = flag(msg, "saveCard").cfg, mod = Number(t.who(name).actor.system.attributes?.[cfg.attr]) || 0; await t.dice(tier === 1 ? [1, 2] : tier === 3 ? [11, 10] : { tier, need: Number(cfg.dc) - mod }); await go(t);
  await t.until(() => rowOf(msg, name)?.result, { what: `${name}'s Save rolled`, timeout: 6000 }); await t.dice(null); await t.sleep(300); return rowOf(msg, name).result.tier;
}
/** The card's Damage: its window's Roll when one opens, every die on `die`; what it deals is on the creatures (or held by a Reaction) after it. */
async function damage(t, msg, { die = 1, wait = true } = {}) {
  await t.dice(die); await press(t, msg, "Damage"); const w = await t.until(() => t.windowOf(/^Damage /), { timeout: 900, soft: true });
  if (w) await t.click(t.need(t.$("button.rd-go[data-act=roll]", w.element), "the damage window's Roll"));
  if (wait) { await t.until(() => flag(msg, "ccDmg"), { what: "the damage rolled", timeout: 6000 }); await t.sleep(700); }
  await t.dice(null);
}
/** An attack: the window, this Tier forced, its card. */
const attack = async (t, who, action, tier, o = {}) => t.need((await t.use(who, action, { tier, ...o })).msg, `${action}'s card`);
/** An Action with Modes, used from the HUD: the Mode's own button on the card that opens. */
async function mode(t, who, action, name) {
  const since = t.now(); await t.use(who, action, { wait: 150 }); await t.click(await t.until(() => t.$(`.twod12-artcard [data-mode="${name}"]`), { what: `the Mode ${name}` }));
  if (await t.until(() => rolldlg(t), { timeout: 900, soft: true })) await go(t);
  await t.until(() => t.messages(since).length, { what: `${action}'s card` }); await t.sleep(500);
}
/** The HUD of this creature on its Situational tab. */
async function situational(t, who) { await t.select(who); const b = await t.until(() => t.$('#twod12-hud [data-rtab="sit"][data-hud="rtab"]'), { what: "the HUD's Situational tab" }); if (b.getAttribute("aria-selected") !== "true") await t.click(b); await t.sleep(300); return t.need(t.hudEl(), "the HUD"); }
/** Its AP full for one more use, targets set, itself selected. */
const ready = async (t, who, ...targets) => { await t.setAP(who, 4); await t.select(who); await t.target(...targets); };

/* ---------------- the map */
const num = v => typeof v === "number" && Number.isFinite(v);
/** A Graphics' shapes, { points, circle, stroke }: PIXI 7 keeps them in geometry.graphicsData; the bench's recorder keeps the calls (ops). */
function shapes(g) {
  const kept = g.geometry?.graphicsData; if (Array.isArray(kept)) return kept.map(d => ({ points: d.shape?.points?.length ? d.shape.points.length / 2 : 0, circle: d.shape?.radius ?? 0, stroke: d.lineStyle?.width ? d.lineStyle.color : null }));
  if (!Array.isArray(g.ops)) throw new Error("PIXI's Graphics has no geometry.graphicsData: its shapes can't be read"); let col = null; const out = []; for (const { op, args } of g.ops) { if (op === "lineStyle") col = args[0] ? args[1] : null; if (op === "drawPolygon") out.push({ points: args.flat(2).length / 2, circle: 0, stroke: col }); if (op === "drawCircle") out.push({ points: 0, circle: args[2], stroke: col }); } return out;
}
/** Where a texture came from, whatever PIXI kept of it. */
const srcOf = o => { const x = o?.texture, b = x?.baseTexture, r = b?.resource; return [r?.src, r?.url, typeof r?.svg === "string" ? r.svg.slice(0, 200) : "", b?.cacheId, x?.textureCacheIds?.[0], o?.src].filter(v => typeof v === "string" && v).map(v => decodeURIComponent(v)).join(" "); };
const loaded = o => o?.texture?.valid === true && o.texture.width > 1, file = p => String(p ?? "").split("/").at(-1);
/** What a drawn object is (the bench's recorder says it itself). */
const kindOf = d => (typeof d.obj.kind === "string" ? d.obj.kind : d.kind);
/** The seals drawn on a creature's token (mark.mjs): { kind, points, stroke, pic, sprite, x, y, visible, alpha }. */
const seals = (t, who) => t.tokenDraw(who, { deep: 1 }).filter(d => d.name === "twod12-quarry").map(d => { const kids = t.drawn(d.obj, { deep: 1 }), back = kids.find(k => kindOf(k) === "Graphics"), sprite = kids.find(k => kindOf(k) === "Sprite" && !kids.some(o => o.obj.mask === k.obj)), s = back ? shapes(back.obj)[0] : null; return { points: s?.points, stroke: s?.stroke, sprite, pic: srcOf(sprite?.obj), x: d.obj.x, y: d.obj.y, visible: d.visible, alpha: num(d.alpha) ? d.alpha : 1 }; });
/** The checks of a seal that is really on the map. */
function sealOn(t, who, s, { points, color, name }) {
  t.check(`one seal, ${name}`, s.length === 1 && s[0].points === points && s[0].stroke === color, s.map(x => ({ points: x.points, stroke: x.stroke?.toString?.(16) })));
  t.check("it is visible, on the token's right edge", s[0]?.visible && s[0].alpha > 0.95 && s[0].x > 70 && s[0].x <= 105 && s[0].y > 0 && s[0].y < 60, { visible: s[0]?.visible, alpha: s[0]?.alpha, x: s[0]?.x, y: s[0]?.y });
}
/** The condition discs around a token (tokenhalo.mjs): the sprites a quarter of a square wide on the ring around it. */
const discs = (t, who) => { const h = t.who(who), c = h.center; return [...(canvas.primary?.children ?? [])].filter(o => o.visible !== false && !o.object && !o.document && num(o.width) && Math.abs(o.width - 25) < 1.5 && Math.abs(Math.hypot(o.x - c.x, o.y - c.y) - 63) < 4); };
/** The Token HUD of a creature with its status palette open (Foundry's own HUD; the system groups its palette). */
async function palette(t, who) {
  if (onBench()) { const el = (await import("./_bench-d.mjs")).palette(t.who(who)); t.onCleanup(() => el.remove()); return el; }
  const hud = t.need(canvas.hud?.token, "Foundry's Token HUD (canvas.hud.token)");
  await hud.bind(t.who(who).token); const el = await t.until(() => hud.rendered && hud.element, { what: "the Token HUD" }); hud.togglePalette?.("effects", true); t.onCleanup(() => hud.close({ animate: false }));
  return t.until(() => el.querySelector("[data-status-row]") && el, { what: "the status palette in groups" });
}
const SHEET_FX = "effects", picOk = img => !!img?.complete && img.naturalWidth > 0;

/* ================================================================ the tests */
/** Makes a creature Dying, still fighting: by a blow, and the Down window's own button. */
async function dying(t, c) {
  await t.damage(c, { vigor: 60, from: "Orc" }); const w = await t.window("pw-down", { timeout: 6000 }); await t.click(t.need(button(t, /^Keep fighting/, w.element), "Keep fighting")); await t.until(() => c.actor.statuses.has("dying") && !t.windowOf("pw-down"), { what: "Dying" }); await t.sleep(400);
}
/** The icons of the hand-made Aura's Effect in the dock of the creature selected (effects.mjs, #twod12-effects). */
const dock = t => t.$$("#twod12-effects .fx-icon").filter(i => i.getAttribute("aria-label") === "Steady Ranks");
/** The Armor Defense that the HUD shows for the creature selected. */
const armorNow = async t => { const b = await t.until(() => t.$('#twod12-hud [data-hud="statpop"][data-stat="ad"]'), { what: "the HUD's Armor Defense" }); return Number(/Armor Defense (\d+)/.exec(b.getAttribute("aria-label") ?? "")?.[1]) || 0; };
const GATED = ["Elemental Blast (Earth)", "Elemental Blast (Fire)", "Living Stone", "Heat Haze"];
/** Which of the four Gate Actions Ragde's HUD lists, on its Actions and Reactions. */
const gated = async t => { await t.select("Ragde"); const seen = []; for (const k of ["rx", "act"]) { await t.click(await t.until(() => t.$(`#twod12-hud [data-hud="tab"][data-tab="${k}"]`), { what: `the HUD's tab ${k}` })); await t.sleep(400); seen.push(...t.$$("#twod12-hud .hb-ln b").map(say)); } return GATED.filter(n => seen.includes(n)); };
/** Heat Haze's 0 AP freezes the tab while the installed code has bug 1 of bugs-D.md: then the part is skipped, and nothing presses it. */
async function zeroApWorks(t) {
  const src = onBench() ? await (await import("./_bench-d.mjs")).source("actions") : await (await fetch(foundry.utils.getRoute("systems/twod12/module/actions.mjs"), { cache: "no-store" })).text();
  t.need(src.includes("noAreaAp"), "the code of actions.mjs (its noAreaAp)"); if (src.includes("!item.noAreaAp")) t.skip("known bug: Heat Haze 0 AP never ends");
}
const two = async (t, who, foe, o = {}) => {   // a PC and a foe, the PC's turn, the foe targeted
  await dress();
  await t.spawn(who, { col: 9, row: 8, name: who.split(" ")[0] }); await t.spawn(foe, { col: o.col ?? 12, row: 8, name: o.name });
  const me = who.split(" ")[0], it = o.name ?? foe; await t.combat([me, it], { order: [me, it] }); await t.turnOf(me); await t.openChat(); await t.select(me); await t.target(it);
};

export default {
  "n945-overcast-tier": {
    async setup(t) {
      await dress();
      await t.spawn(KAELA, { col: 8, row: 8, name: "Kaela" }); for (const [n, c, r] of [["Orc one", 12, 8], ["Orc two", 13, 8], ["Orc three", 13, 9]]) await t.spawn(ORC, { col: c, row: r, name: n });
      const k = t.who("Kaela"); await k.actor.update({ "system.magic": { paths: { fire: 2 }, schools: { evocation: 1 } } });
      await t.combat(null, { order: ["Kaela", "Orc one", "Orc two", "Orc three"] }); await t.turnOf("Kaela");
      await k.actor.update({ "system.escalation": 3, "system.surge": 4 }); await t.openChat(); await t.select("Kaela"); await t.target("Orc one", "Orc two", "Orc three");   // Escalation 3: at most 2 on stretches in a fight
    },
    parts: [
      { claim: "n945-overcast-tier#2", text: "the mouse over the stretch's Lingering button, and a click on it, don't choose the stretch; nothing covers the button", async run(t) {
        await open(t, "Kaela", "Blood Bloom"); const head = t.need(t.$('button[data-key="g:overcast"]', rolldlg(t)), "the Overcast group"); if (head.getAttribute("aria-expanded") !== "true") await t.click(head);
        const row = () => t.need(t.$('[data-act="overcast"][data-kind="path"]', rolldlg(t))?.closest(".rd-line"), "the +2 Surge stretch"), on = () => t.need(t.$("button.rd-ltog", row()), "the stretch's button").getAttribute("aria-pressed"), chip = () => t.need(t.$("a.twod12-inline", row()), "the Lingering button in the stretch");
        t.equal("the stretch is off at first", on(), "false"); t.check("the button says Lingering", /^Lingering/.test(say(chip())), say(chip()));
        chip().scrollIntoView?.({ block: "center" }); await t.frames(2); const over = t.covered(chip()); t.check("a real mouse reaches the button", !over, over);
        await t.hover(chip()); t.equal("hovered, the stretch is still off", on(), "false"); await t.unhover();
        await t.click(chip()); await t.sleep(200); t.equal("clicked, the stretch is still off", on(), "false");
      } },
      { claim: "n945-overcast-tier#flow", fresh: true, text: "+2 Surge chosen: Tier 1 also gives Lingering; cast, 2 Surge go; only the orc with a Tier 1 gets Lingering, with its damage", async run(t) {
        const since = t.now(); await open(t, "Kaela", "Blood Bloom"); const head = t.need(t.$('button[data-key="g:overcast"]', rolldlg(t)), "the Overcast group"); if (head.getAttribute("aria-expanded") !== "true") await t.click(head);
        t.check('no "@Condition[" in the window', !rolldlg(t).textContent.includes("@Condition["));
        await t.click(t.need(t.$('[data-act="overcast"][data-kind="path"]', rolldlg(t))?.closest(".rd-line")?.querySelector("button.rd-ltog"), "the stretch's button"));
        const tier = n => t.$$(".rdc-l", rolldlg(t)).find(e => say(e).startsWith(`Tier ${n}`)), chips = n => t.$$("a.twod12-inline", tier(n)).filter(a => /^Lingering/.test(say(a))).length;
        t.equal("Lingering's buttons on the lines of Tiers 1, 2 and 3", [1, 2, 3].map(chips), [1, 0, 0]); t.check('still no "@Condition["', !rolldlg(t).textContent.includes("@Condition["));
        await go(t); await t.until(() => t.$(".twod12-areabar"), { what: "the bar that places the area" }); await t.mapClick({ x: 1300, y: 900 });
        const msg = await t.until(() => cardOf(t, since, "saveCard"), { what: "the Save card", timeout: 8000 });
        t.equal("Kaela's Surge, 4 before", t.who("Kaela").actor.system.surge, 2);
        for (const [n, k] of [["Orc one", 1], ["Orc two", 2], ["Orc three", 3]]) t.equal(`${n}'s Save`, await save(t, msg, n, k), k);
        await damage(t, msg); const orcs = ["Orc one", "Orc two", "Orc three"].map(t.who);
        await t.until(() => lethal(orcs[0]) > 0, { what: "the damage on Orc one", soft: true });
        t.equal("the damage: 2d4! + 2, 1d4! + 2, 2 (every die a 1)", orcs.map(lethal), [4, 3, 2]); t.equal("who has Lingering", orcs.map(o => !!fx(o, "lingering")), [true, false, false]);
      } }
    ]
  },

  "n1021-how-demoralize": {
    async setup(t) {
      await dress();
      await t.spawn(TOBIN, { col: 8, row: 8, name: "Tobin" }); await t.spawn(ORC, { col: 11, row: 8, name: "Orc" }); await t.spawn(ORC, { col: 11, row: 10, name: "Deaf orc" });
      await t.combat(null, { order: ["Tobin", "Orc", "Deaf orc"] }); await t.turnOf("Tobin"); await t.select("Tobin"); await t.target("Orc");
    },
    parts: [
      { claim: "n1021-how-demoralize#1", text: "the window that asks how is small, on the screen, before the roll window, which then shows the trait picked", async run(t) {
        await t.use("Tobin", "Demoralize"); const ask = await t.window(/^Demoralize/), small = t.box(ask.element);
        t.check("the question comes first, with no roll window", /How do you do it\?/.test(say(ask.element)) && !rolldlg(t), say(ask.element)); t.equal("its answers", t.$$(".pa-t", ask.element).map(say), ["Look or gesture", "Voice or noise"]);
        t.check("it is on the screen", t.inView(ask.element), small); t.equal("no word of it is cut", t.cutText(ask.element), []);
        await t.click(t.need(t.$('[data-k="auditory"]', ask.element), "Voice or noise")); const roll = await t.window("rolldlg", { timeout: 5000 }), big = t.box(roll.element);
        t.check("it is smaller than the roll window", small.width * small.height < big.width * big.height, `${small.width} x ${small.height}, the roll window ${big.width} x ${big.height}`);
        const traits = say(t.$(".rdc-traits", roll.element)); t.check("the roll window shows Auditory, not Visual", /Auditory/.test(traits) && !/Visual/.test(traits), traits); await shut(t);
      } },
      { claim: "n1021-how-demoralize#flow", text: "against a Deafened orc there is no question, and the roll window says Visual; the roll goes to its card", async run(t) {
        await t.put("Deaf orc", "Deafened"); await t.select("Tobin"); await t.target("Deaf orc"); await t.use("Tobin", "Demoralize", { wait: 5000 });
        t.check("the roll window at once, no question", !!rolldlg(t) && !t.windowOf(/^Demoralize/)); const traits = say(t.$(".rdc-traits", t.need(rolldlg(t), "the roll window")));
        t.check("it shows Visual, not Auditory", /Visual/.test(traits) && !/Auditory/.test(traits), traits);
        const msg = t.need(await t.roll({ tier: 3 }), "Demoralize's card"); t.check("the card is about the Deafened orc", flag(msg, "cc")?.rows?.some(r => r.name === "Deaf orc"), flag(msg, "cc")?.rows);
      } }
    ]
  },

  "n971-follow-through": {
    setup: t => two(t, THAUGRIM, ORC, { col: 10, name: "Orc" }),
    parts: [{ claim: "n971-follow-through#flow", text: "Trip with a Tier 2 gives Follow-Through by itself, the card says it, and the next Basic Attack counts its Boon", async run(t) {
      const msg = await attack(t, "Thaugrim", "Trip", 2), th = t.who("Thaugrim"); await t.until(() => has(th, /^Follow-Through/), { what: "Thaugrim has Follow-Through, with no button pressed", fail: true });
      const foot = () => t.$(".cc-ftgt", t.cardEl(msg)); await t.until(() => t.$(".cc-fapp", foot() ?? document.createElement("i")), { what: "the word on Trip's card", soft: true });   // the card is drawn again after the Effect came: two more writes
      const row = t.need(foot(), "the orc's row on Trip's card"); t.check("the card says Follow-Through beside the orc's name", say(t.$(".cc-tname", row)) === "Orc" && say(t.$(".cc-fapp", row)) === "Follow-Through", say(row));
      await t.select("Thaugrim"); await t.target("Orc"); await open(t, "Thaugrim", "Basic Attack"); await unfold(t); const l = line(t, "Follow-Through (Boon)");
      t.check("the Basic Attack's window counts 1 Boon from it", l?.on && l.amount === "\u25b21", l ?? "no such line");
    } }]
  },

  "n974-woven-seal": {
    setup: t => two(t, TIRZA, ACO),
    parts: [
      { claim: "n974-woven-seal#1", text: "Borrowed Pace held: a teal diamond seal is drawn on Tirza's token, with the spell's own picture loaded", async run(t) {
        const ti = t.who("Tirza"), aco = t.who(ACO); t.equal("no seal before", seals(t, ti).length, 0);
        const msg = await cast(t, "Tirza", "Borrowed Pace"); t.equal("the Acolyte's Save", await save(t, msg, ACO, 1), 1); await t.until(() => has(aco, /^Borrowed Pace/), { what: "Borrowed Pace on the Acolyte" });
        await t.until(() => seals(t, ti).length, { what: "a seal on Tirza's token", soft: true }); await t.until(() => loaded(seals(t, ti)[0]?.sprite?.obj), { timeout: 3000, soft: true });
        const s = seals(t, ti), own = effectsOf(aco.actor).find(e => /^Borrowed Pace/.test(e.name)); sealOn(t, "Tirza", s, { points: 4, color: 0x3fb8a8, name: "a teal diamond" });
        const pic = ti.item("Borrowed Pace").img; t.check("its picture is the spell's own", !!pic && s[0]?.pic.includes(file(pic)), { seal: s[0]?.pic, spell: pic, effect: own?.img }); t.check("and it is loaded", loaded(s[0]?.sprite?.obj));
      } },
      { claim: "n974-woven-seal#flow", after: "n974-woven-seal#1", text: "the Situational tab: Held on Ash Acolyte, the rounds left, End it on her turn only; pressed, the seal, the row and the Effect go", async run(t) {
        const row = async () => { const h = await situational(t, "Tirza"); return { held: /Held on Ash Acolyte/.test(h.textContent), left: /\d+ rounds? left/.exec(h.textContent)?.[0] ?? "", end: t.$('button[data-hud="woven"][data-name="Borrowed Pace"]', h) }; };
        const a = await row(); t.check("on her turn: the row, the rounds left, End it", a.held && a.left && say(a.end) === "End it", { ...a, end: !!a.end });
        await t.endTurn(); const b = await row(); t.check("on the Acolyte's turn: the row, no End it", b.held && !b.end, { ...b, end: !!b.end });
        await t.turnOf("Tirza"); const c = await row(); await t.click(t.need(c.end, "End it on her next turn")); await t.until(() => !has(t.who(ACO), /^Borrowed Pace/), { what: "the Acolyte's Effect gone", fail: true }); await t.sleep(400);
        t.equal("no seal left", seals(t, "Tirza").length, 0); t.check("no row left", !(await row()).held);
      } }
    ]
  },

  "n976-quick-study": {
    setup: t => two(t, TIRZA, ACO, { col: 10 }),
    parts: [{ claim: "n976-quick-study#flow", text: "Quick Study opens Assess at once for no AP; after a Tier 2 the Basic Attack goes against the lowest Defense and names it", async run(t) {
      const ap = t.ap("Tirza"); await t.use("Tirza", "Quick Study", { wait: 5000 }); const w = t.need(t.windowOf("rolldlg"), "the Assess window"); t.check("it is Assess's", /Assess/.test(say(t.$(".window-title", w.element)) || w.title), w.title);
      await t.roll({ tier: 2, wait: 300 }); const g = await t.window(".as-tier", { timeout: 15000 }); await t.click(t.need(t.$('[data-row="group"][data-k="guard"]', g.element), "Guard in the Assess window")); await t.click(t.need(t.$("[data-confirm]", g.element), "Learn")); await t.sleep(500);
      t.equal("no AP is spent", t.ap("Tirza"), ap);
      const s = t.who(ACO).actor.system, all = [["AD", s.armorDC], ["WD", s.wardDC], ...["Body", "Mind", "Appeal", "Instinct"].map(a => [a.slice(0, 2), 11 + s.attributes[a.toLowerCase()]])], low = Math.min(...all.map(x => x[1])), which = all.filter(x => x[1] === low).map(x => x[0]);
      await t.select("Tirza"); await t.target(ACO); await open(t, "Tirza", "Basic Attack"); const vs = say(t.$(".rd-term.vs", rolldlg(t))), grp = say(t.$('[data-key="g:def"]', rolldlg(t)));
      t.check(`it rolls against the lowest Defense, ${which.join(" or ")} ${low}, and names it`, low < s.armorDC && which.some(n => vs === `vs ${low} ${n}` && new RegExp(`${n} ?${low}`).test(grp)), { vs, grp, all });
    } }]
  },

  "n977-assess": {
    setup: t => two(t, TIRZA, ACO, { col: 11 }),
    parts: [
      { claim: "n977-assess#1", text: "with Dice So Nice on, the Assess window opens only after its 3D dice stop", async run(t) {
        const d3 = game.dice3d; if (!d3 || (typeof d3.isEnabled === "function" && !d3.isEnabled())) t.skip("Dice So Nice isn't on in this world");
        const log = t.hooks("diceSoNiceRollComplete", a => a[0]), since = t.now(); await t.use("Tirza", "Assess", { wait: 5000 }); await t.roll({ tier: 2, wait: 10 });
        const up = await t.until(() => t.$(".application.pickwin .as-tier") && { at: t.now() }, { what: "the Assess window", timeout: 20000, every: 10 }); const id = cardOf(t, since, "cc")?.id, end = log.find(x => x.args === id)?.at; t.need(end || log.length, "Dice So Nice's end of the roll");
        t.check("the window is later than the dice's stop", end !== undefined && up.at >= end, { dice: Math.round(end ?? -1), window: Math.round(up.at) }); await t.closeWindow(".as-tier");
      } },
      { claim: "n977-assess#1", fresh: true, text: "with the system's own roll animation, the Assess window opens only once it has left the screen", async run(t) {
        if (globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) t.skip("the browser asks for less motion: there is no roll animation");
        await t.setting("rollAnim", true); await t.use("Tirza", "Assess", { wait: 5000 }); let from = null, last = null;
        await t.roll({ tier: 2, wait: 10 }); const up = await t.until(() => { const now = t.now(), on = !!t.$(".ra-anchor"); if (on) { from ??= now; last = now; } return t.$(".application.pickwin .as-tier") && { at: now, on }; }, { what: "the Assess window", timeout: 20000, every: 10 });
        t.check("the animation ran", from !== null); t.check("the window came once it had left the screen", from !== null && !up.on && up.at >= last, { animation: [from, last].map(Math.round), window: Math.round(up.at), stillThere: up.on }); t.equal("it says Tier 2", say(t.$(".application.pickwin .as-tier")), "Tier 2");
      } },
      { claim: "n977-assess#flow", fresh: true, timeout: 60000, text: "the window's picture, Tier and six groups; Other's question on the roll's card, answered there; Guard is Known the third time", async run(t) {
        const again = async () => { await ready(t, "Tirza", ACO); const at = t.now(); await t.use("Tirza", "Assess", { wait: 5000 }); await t.roll({ tier: 2, wait: 300 }); const w = await t.window(".as-tier", { timeout: 15000 }); return { w, msg: cardOf(t, at, "cc") }; };
        const groups = w => t.$$('[data-row="group"]', w.element), pick = async (w, k) => t.click(t.need(t.$(`[data-row="group"][data-k="${k}"]`, w.element), `the group ${k}`)), learn = async w => { await t.click(t.need(t.$("[data-confirm]", w.element), "Learn")); await t.until(() => !w.rendered || !w.element?.isConnected, { what: "the Assess window closed" }); await t.sleep(300); };
        const a = await again(), img = t.$("img", a.w.element); t.equal("the Tier", say(t.$(".as-tier", a.w.element)), "Tier 2"); t.equal("six groups", groups(a.w).length, 6); t.check("the Acolyte's picture", !!img && (img.getAttribute("src") ?? "").includes(file(t.who(ACO).actor.img)), img?.getAttribute("src"));
        await pick(a.w, "other"); await t.type(t.need(t.$(".as-q", a.w.element), "the question's field"), "Does it fear water?"); await learn(a.w);
        const card = () => t.$(".cc-assess", t.cardEl(a.msg)); await t.until(() => /Does it fear water\?/.test(say(card())), { what: "the question on the roll's own card", fail: true });
        await t.type(t.need(t.$(".as-gm input.as-q", card()), "the field for the answer"), "Yes, very much", { enter: true });
        await t.until(() => /Yes, very much/.test(say(card())), { what: "the answer on the card", fail: true }); t.check("the field is gone", !t.$(".as-gm", card()));
        const b = await again(); await pick(b.w, "guard"); await learn(b.w);
        const c = await again(), g = groups(c.w).find(x => x.dataset.k === "guard"), s = t.who(ACO).actor.system; t.equal("the third time Guard is", say(t.$(".pw-otag", g)), "Known"); t.equal("with its numbers", say(t.$(".pw-osub", g)), `AD ${s.armorDC}, WD ${s.wardDC}`); await t.closeWindow(c.w);
      } }
    ]
  },

  "n1026-stoke-pick": {
    async setup(t) {
      await dress(); await t.spawn(KAELA, { col: 8, row: 8, name: "Kaela" }); for (const [n, c, r] of [["Orc one", 12, 8], ["Orc two", 13, 8], ["Orc three", 13, 9]]) await t.spawn(ORC, { col: c, row: r, name: n });
      await t.combat(null, { order: ["Kaela", "Orc one", "Orc two", "Orc three"] }); await t.turnOf("Kaela"); await t.openChat(); await t.select("Kaela");
    },
    parts: [{ claim: "n1026-stoke-pick#1", text: "Stoke, then Blood Bloom on three orcs: before any Save each orc is ringed and numbered on the map, a click on one chooses it, and only its damage has the dice", async run(t) {
      const orcs = ["Orc one", "Orc two", "Orc three"].map(t.who), since = t.now(), bar = () => t.$$(".twod12-linebar").find(b => /which creature/i.test(say(b))) ?? null;
      await open(t, "Kaela", "Stoke"); await go(t); await t.until(() => has(t.who("Kaela"), /^Stoked/), { what: "Kaela Stoked" }); await t.sleep(400); await t.select("Kaela");
      await open(t, "Kaela", "Blood Bloom"); await go(t); await t.until(() => t.$(".twod12-areabar"), { what: "the bar that places the area" }); await t.mapClick({ x: 1300, y: 900 });
      await t.until(bar, { what: "the question which creature takes the dice", timeout: 8000, fail: true }); await t.frames(3);
      t.check("no Save is rolled yet", !(flag(cardOf(t, since, "saveCard"), "saveCard")?.rows ?? []).some(r => r.result)); t.equal("the creatures to choose", t.$$("button.lb-opt", bar()).map(b => b.getAttribute("aria-label")), orcs.map(o => o.name));
      const seen = t.drawn(canvas.interface, { deep: 5 }), rings = seen.filter(d => kindOf(d) === "Graphics" && d.visible).flatMap(d => shapes(d.obj).filter(s => s.circle).map(s => ({ ...s, obj: d.obj }))), nums = seen.filter(d => /^\d+$/.test(String(d.obj.text ?? "")) && d.visible && d.obj.parent);
      // a ring's circle is drawn at the orc's middle, in the map's own pixels; its number hangs on the ring
      const mid = r => r.obj.geometry?.graphicsData?.[0]?.shape ?? (o => ({ x: o?.args[0], y: o?.args[1] }))(r.obj.ops?.find(o => o.op === "drawCircle")), near = (p, o, d) => !!p && Math.hypot(p.x - o.center.x, p.y - o.center.y) <= d;
      t.equal("orcs with a ring around them", orcs.map(o => rings.some(r => near(mid(r), o, 2) && r.circle > 45)), [true, true, true]); t.equal("orcs with a number on the ring", orcs.map(o => nums.some(d => near({ x: d.obj.parent.x - 46, y: d.obj.parent.y + 46 }, o, 12))), [true, true, true]);
      await t.mapClick("Orc two"); await t.until(() => !bar(), { what: "the click on Orc two answers it", fail: true });
      const msg = await t.until(() => cardOf(t, since, "saveCard"), { what: "the Save card", timeout: 8000 }); for (const o of orcs) await save(t, msg, o.name, 1);
      await damage(t, msg); const d = flag(msg, "ccDmg"), dice = o => (d.groups[d.rows.find(r => r.uuid === o.doc.uuid)?.g]?.comps ?? []).map(c => c.formula).filter(f => /d8/.test(f ?? "")).join();
      t.equal("the d8s in each orc's damage", orcs.map(dice), ["", "1d8!", ""]); t.equal("the damage each took: 2d4! + 2, and the 1 of the d8 for the one chosen", orcs.map(lethal), [4, 5, 4]);
    } }]
  },

  "n1004-deafened-look": {
    setup: t => two(t, KAELA, ORC),
    parts: [
      { claim: "n1004-deafened-look#1", text: "Deafened given in the condition window: its ear is drawn on her token and her sheet, and it isn't Blinded's picture", async run(t) {
        const k = t.who("Kaela"), before = discs(t, k).length; await t.click(t.need((await palette(t, k)).querySelector('[data-status-row="deafened"]'), "Deafened in the condition window"));
        const e = await t.until(() => fx(k, "deafened"), { what: "Deafened on Kaela" }), own = () => [...(k.token.effects?.children ?? [])].find(o => srcOf(o).includes("deafened.svg")) ?? null;
        await t.until(() => loaded(own()) && discs(t, k).length > before, { timeout: 5000, soft: true });
        t.check("the token has the ear's picture, loaded", loaded(own()), srcOf(own())); t.equal("and one more disc is drawn beside it", discs(t, k).length, before + 1);
        const el = await t.sheet(k, { tab: SHEET_FX }), row = () => el.querySelector(`.ps-erow[data-effect-id="${e.id}"] .ps-eic img`), img = await t.until(() => picOk(row()) && row(), { timeout: 3000, soft: true }) ?? row();
        t.check("the sheet has it, loaded, and not Blinded's", picOk(img) && /\/deafened\.svg/.test(img.src), img?.src ?? "no picture"); await k.actor.sheet.close({ animate: false });
      } },
      { claim: "n1004-deafened-look#flow", text: "Fire Bolt's window has one line for Deafened, 1 Bane; a Basic Attack's has none", async run(t) {
        if (!fx(t.who("Kaela"), "deafened")) await t.put("Kaela", "Deafened"); await t.select("Kaela"); await t.target(ORC);
        await open(t, "Kaela", "Fire Bolt"); await unfold(t); const l = line(t, "Deafened"), n = t.$$(".rd-lname", rolldlg(t)).filter(x => /Deafened/.test(say(x))).length; t.check("Fire Bolt: one line, 1 Bane, and it counts", n === 1 && l?.on && l.amount === "\u25bc1", { n, l }); await shut(t);
        await open(t, "Kaela", "Basic Attack"); await unfold(t); t.check("Basic Attack: no Bane from it", !line(t, "Deafened")?.on, line(t, "Deafened"));
      } },
      { claim: "n1004-deafened-look#1", kind: "look", text: "the ear and Blinded's eye told apart at the token's size", question: "Olhe os dois \u00edcones redondos em volta do token da Kaela no mapa: d\u00e1 para distinguir de relance a orelha cortada (Deafened) do olho cortado (Blinded)?", async run(t) {
        await t.turnOf(ORC); await t.release(); await t.untarget();   // the orc acts: Foundry's turn marker lies round it, not over her icons (Lucas, the first real run)
        await t.put("Kaela", "Deafened"); await t.put("Kaela", "Blinded"); await t.release(); t.check("it isn't her turn", t.fight.combatant?.tokenId !== t.who("Kaela").id); const c = t.who("Kaela").center; canvas.pan({ x: c.x, y: c.y + 60, scale: 1 }); await t.sleep(900);
        // the second real run: the discs were empty frames, some 30 minutes after their pictures were loaded. Foundry unloads what it wasn't asked for in a while: that is brought
        // on now for these pictures alone, the map is drawn anew, and the colors inside each disc are read from what is drawn
        const TL = foundry.canvas?.TextureLoader, art = /icons\/conditions\/painted\//;
        if (TL?.loader?.expireCache && canvas.draw) {
          const H = await t.system("tokenhalo"), src = "systems/twod12/icons/conditions/painted/deafened.svg", held = H.loadLine(src), life = TL.CACHE_TTL;
          try { for (const n of ["deafened", "blinded"]) TL.unpinSource?.(src.replace("deafened", n)); TL.CACHE_TTL = -1; await TL.loader.expireCache({ exclude: { has: s => !art.test(String(s)) } }); } catch (e) { t.note(`Foundry's pictures couldn't be aged: ${e.message}`); } finally { TL.CACHE_TTL = life; }
          t.note(`the picture this map held is ${held && (held.destroyed || !held.baseTexture || held.baseTexture.destroyed) ? "unloaded" : "still loaded"}`);
          await canvas.draw(); await t.until(() => canvas.ready && t.who("Kaela").token, { what: "the map drawn anew", timeout: 15000 }); await t.sleep(1500); canvas.pan({ x: c.x, y: c.y + 60, scale: 1 }); await t.sleep(300);
        }
        const px = canvas.app?.renderer?.extract?.pixels?.bind(canvas.app.renderer.extract); if (!px) return t.note("the discs' colors can't be read here");
        const inks = discs(t, "Kaela").map(d => { const a = px(d.texture), n = Math.round(Math.sqrt(a.length / 4)), seen = new Set(); for (let y = Math.round(n * 0.3); y < n * 0.7; y += 2) for (let x = Math.round(n * 0.3); x < n * 0.7; x += 2) { const i = (y * n + x) * 4; seen.add(`${a[i] >> 4},${a[i + 1] >> 4},${a[i + 2] >> 4}`); } return seen.size; });
        t.check("every disc has its picture inside, not only the frame", inks.length >= 2 && inks.every(k => k > 3), inks);
      } }
    ]
  },

  "n938-stoke-resolves": {
    async setup(t) { await two(t, KAELA, ORC); const E = await t.system("effects"); const one = await t.until(() => effectsOf(t.who("Kaela").actor).find(e => e.name === "Fireblood 1"), { what: "Fireblood 1 on Kaela" }); await E.bumpValued(one, 1); },
    parts: [{ claim: "n938-stoke-resolves#1", text: "Stoked goes when Fire Bolt is used, Fireblood 2 only after its card; each icon leaves her token; the damage has 2d8! more and she gains no stack", timeout: 45000, async run(t) {
      const k = t.who("Kaela"); await open(t, "Kaela", "Stoke"); await go(t); await t.until(() => has(k, /^Stoked/), { what: "Kaela Stoked" }); await t.sleep(700); t.check("she has 2 stacks and is Stoked", has(k, /^Fireblood 2/) && has(k, /^Stoked/), names(k));
      if (!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) await t.setting("rollAnim", true);
      await t.select("Kaela"); await t.target(ORC); const icons = discs(t, k).length, log = t.hooks(["deleteActiveEffect", "createChatMessage", "createActiveEffect", "updateActiveEffect"], a => a[0]), seen = [];
      await open(t, "Kaela", "Fire Bolt"); const watch = t.sample(() => { const n = discs(t, k).length; if (n !== seen.at(-1)?.n) seen.push({ n, at: Math.round(t.now()) }); return n; }, 9000), at = t.now(); await t.roll({ tier: 2, wait: 300 });
      const msg = await t.until(() => cardOf(t, at, "cc"), { what: "Fire Bolt's card", timeout: 12000 }), gone = re => log.find(x => x.hook === "deleteActiveEffect" && x.args.parent === k.actor && re.test(x.args.name))?.at ?? null;
      await t.until(() => gone(/^Fireblood/), { what: "Fireblood 2 gone after the card", timeout: 14000, fail: true }); const card = log.find(x => x.hook === "createChatMessage" && x.args.id === msg.id)?.at;
      t.check("Stoked goes before the card", gone(/^Stoked/) !== null && gone(/^Stoked/) < card, { stoked: gone(/^Stoked/), card }); t.check("Fireblood 2 after it", gone(/^Fireblood/) > card, { fireblood: gone(/^Fireblood/), card });
      await watch; const first = n => seen.find(x => x.n === n)?.at ?? NaN; t.check("each icon leaves the token, one after the other", icons >= 2 && first(icons - 1) < first(icons - 2) && seen.at(-1).n === icons - 2, { icons, seen });
      await t.setting("rollAnim", false); await damage(t, msg); const comps = (flag(msg, "ccDmg")?.groups ?? []).flatMap(g => g.comps ?? []).map(c => c.formula); t.equal("the damage's d8s", comps.filter(f => /d8/.test(f ?? "")).sort(), ["1d8!", "2d8!"]);
      t.check("Kaela gains no stack", !names(k).some(n => /^(Fireblood|Stoked)/.test(n)) && !log.some(x => x.hook === "createActiveEffect" && x.args.parent === k.actor && /^Fireblood/.test(x.args.name)), names(k));
    } }]
  },

  "fx10-own-fire": {
    async setup(t) { await dress(); await t.spawn(KAELA, { col: 9, row: 8, name: "Kaela" }); await t.spawn(ORC, { col: 20, row: 8, name: "Orc" }); await t.combat(null, { order: ["Kaela", "Orc"] }); await t.turnOf("Kaela"); await t.openChat(); await t.select("Kaela"); },
    parts: [
      { claim: "fx10-own-fire#flow", text: "Kaela alone in her own Blood Bloom: her row says Immunity to the Fire, and Apply deals her nothing", async run(t) {
        const k = t.who("Kaela"), msg = await cast(t, "Kaela", "Blood Bloom", { at: { x: 1000, y: 900 } }); t.equal("her Save", await save(t, msg, "Kaela", 1), 1); await damage(t, msg);
        const words = () => tight(t.cardEl(msg)); await t.until(() => /Takes0/.test(words()), { timeout: 3000, soft: true }); t.check("the card: Immunity Fire \u22124, Takes 0", /ImmunityFire\u22124Takes0/.test(words()), words().slice(-300));
        const undo = t.$('[data-twod12="ccUndo"]', t.cardEl(msg)); if (undo) { await t.click(undo); await t.sleep(400); } await press(t, msg, '[data-twod12="ccApply"]', "Apply"); await t.sleep(500); t.equal("the damage she took", hurt(k), 0);
      } },
      { claim: "fx10-own-fire#1", fresh: true, text: "with an orc in it too, each of the two has a row on the card", async run(t) {
        await t.who("Orc").doc.update({ x: 1100, y: 800 }, { animate: false }); await t.sleep(300); await t.select("Kaela");
        const msg = await cast(t, "Kaela", "Blood Bloom", { at: { x: 1000, y: 900 } });
        t.equal("the rows of the card", flag(msg, "saveCard").rows.map(r => r.name).sort(), ["Kaela", "Orc"]);
      } }
    ]
  },

  "n936-fundamentals": {
    async setup(t) { await two(t, THAUGRIM, ORC, { col: 10, name: "Orc" }); for (const n of ["Press the Advantage", "Second Wind"]) await t.give("Thaugrim", n, "features"); await t.select("Thaugrim"); await t.target("Orc"); },
    parts: [
      { claim: "n936-fundamentals#2", text: "a Tier 3: Push 2 from the card; then Follow opens the straight-line bar on the map, and he goes along the line, no farther than the orc went", timeout: 45000, async run(t) {
        const th = t.who("Thaugrim"), orc = t.who("Orc"), msg = await attack(t, "Thaugrim", "Basic Attack", 3), row = await t.until(() => t.$$(".cc-line", t.cardEl(msg)).find(x => /^Press the Advantage/.test(say(t.$("b", x)))), { what: "the line Press the Advantage on the card" });
        t.check("the card offers Push 2 on a Tier 3", /On Tier 3, you can Push them 2/.test(say(row)), say(row)); await t.click(t.need(t.$$('[data-twod12-inline="Move"]', row)[1], "the Tier 3's Push"));
        await t.until(() => /Pushedupto2squares/.test(tight(t.$(".twod12-forcedbar"))), { what: "the bar that pushes the orc up to 2 squares" }); await t.mapClick(12, 8); await t.until(() => orc.col === 12, { what: "the orc pushed 2 squares", timeout: 6000 }); await t.sleep(400);
        const follow = await t.until(() => t.$$('[data-twod12-inline="Move"]', t.cardEl(msg)).find(b => /^Follow/.test(say(b))), { what: "Follow on the card" }); t.equal("the offer", say(follow), "Follow (Advance 2)"); await t.click(follow);
        const bar = await t.until(() => t.$(".twod12-chargebar"), { what: "the straight-line bar" }); t.check("it says a straight line toward the target", /in a straight line toward the target/.test(say(bar)), say(bar)); t.check("it is on the screen, and nothing covers it", t.inView(bar) && !t.covered(bar), () => ({ box: t.box(bar), over: t.covered(bar)?.className }));
        await t.mapClick(11, 8); await t.sleep(300); if (bar.isConnected) { const b = t.$(".lb-main", bar); if (b && !b.disabled) await t.click(b); }
        await t.until(() => th.col !== 9 || th.row !== 8, { what: "Thaugrim goes", timeout: 6000, fail: true }); await Promise.race([Promise.resolve(th.token.movementAnimationPromise), t.sleep(3000)]); await t.sleep(300);
        t.check("he stands on the line, 2 squares on at most", th.row === 8 && th.col > 9 && th.col <= 11, [th.col, th.row]);
      } },
      { claim: "n936-fundamentals#flow", fresh: true, text: "a Tier 2 offers Push 1; Steel Yourself's card has Second Wind with 3 Guard and 4 Guard, and 3 Guard gives 3 Guard", async run(t) {
        const th = t.who("Thaugrim"), msg = await attack(t, "Thaugrim", "Basic Attack", 2), row = await t.until(() => t.$$(".cc-line", t.cardEl(msg)).find(x => /^Press the Advantage/.test(say(t.$("b", x)))), { what: "the line Press the Advantage on the card" });
        await t.click(t.need(t.$$('[data-twod12-inline="Move"]', row)[0], "the Tier 2's Push")); const bar = await t.until(() => t.$(".twod12-forcedbar"), { what: "the bar that pushes" }); t.check("Push 1", /Pushedupto1squareAway/.test(tight(bar)), say(bar)); await t.key("Escape"); await t.sleep(300);
        await ready(t, "Thaugrim"); const at = t.now(); await open(t, "Thaugrim", "Steel Yourself", { ap: 1 }); await go(t); const card = await t.until(() => cardOf(t, at, "cc"), { what: "Steel Yourself's card" });
        const chips = await t.until(() => { const l = t.$$(".cc-line", t.cardEl(card)).find(x => /^Second Wind/.test(say(t.$("b", x)))); return l && t.$$('[data-twod12-inline="Guard"]', l); }, { what: "the line Second Wind on the card" });
        t.equal("its buttons", chips.map(say), ["3 Guard", "4 Guard"]); const was = Number(th.actor.system.guard) || 0; await t.click(chips[0]); await t.until(() => Number(th.actor.system.guard) !== was, { timeout: 3000, soft: true }); t.equal("his Guard", [was, Number(th.actor.system.guard)], [0, 3]);
      } }
    ]
  },

  "w949-thaugrim-looks": {
    setup: t => two(t, THAUGRIM, ORC, { col: 10, name: "Orc" }),
    parts: [
      { claim: "w949-thaugrim-looks#1", text: "Shove's and Trip's Body and Signature buttons: none cut, none outside the window, none over another, easy to read, in both looks and themes", timeout: 45000, async run(t) {
        const held = t.who("Thaugrim").actor.items.filter(i => i.type === "weapon" && i.system.wielded); t.check("both his hands are on the Mattock", held.length === 1 && Number(held[0].system.hands) === 2, held.map(w => w.name));
        for (const [look, theme] of [["modern", "dark"], ["modern", "light"], ["classic", "dark"], ["classic", "light"]]) {
          await t.look(look); await t.theme(theme);
          for (const n of ["Shove", "Trip"]) {
            const at = `${n}, ${look} ${theme}`; await t.select("Thaugrim"); await t.target("Orc"); await open(t, "Thaugrim", n); const el = rolldlg(t), all = t.$$('.rd-bar button[data-act="roll"]', el), main = ["Roll \u00b7 Body +2", "Roll \u00b7 Signature vs. Body +2"].map(w => all.find(b => say(b) === w && !b.disabled));
            t.check(`${at}: a Body and a Signature button`, main.every(Boolean), all.map(say));
            t.equal(`${at}: buttons cut or outside the window`, all.filter(b => !t.inside(b, t.$(".window-content", el)) || t.cutText(b).length).map(say), []);
            const r = all.map(b => t.box(b)); t.check(`${at}: none over another`, all.every((b, i) => all.every((c, j) => j <= i || r[i].right <= r[j].left + 1 || r[j].right <= r[i].left + 1 || r[i].bottom <= r[j].top + 1 || r[j].bottom <= r[i].top + 1)), r);
            for (const b of main.filter(Boolean)) { t.readable(`${at}: ${say(b)}`, b); const px = parseFloat(t.css(b, "fontSize")); t.check(`${at}: letters of 12 px or more`, px >= 12, px); }
            await shut(t);
          }
        }
      } },
      { claim: "w949-thaugrim-looks#2", fresh: true, text: "Dying, 3 damage to both pools: the window asks which Check, the question above its buttons, and Body Check goes on to the roll", async run(t) {
        const th = t.who("Thaugrim"); await dying(t, th); const hit = await t.damage(th, { vigor: 3, resolve: 3, from: "Orc" }), w = await t.window("pw-down", { timeout: 6000 }), q = t.need(t.$(".kf-q", w.element), "the question"), foot = t.need(t.$(".kf-foot", w.element), "the buttons");
        t.check("it asks", /3 Vigor and 3 Resolve damage\. Which Check do you make\?/.test(say(q)), say(q)); t.equal("its buttons", t.$$("button[data-k]", w.element).map(say), ["Body Check", "Mind Check"]);
        const a = t.box(q), b = t.box(foot); t.check("the question is above its buttons, both in the window", a.height > 0 && a.bottom <= b.top + 1 && t.inside(q, w.element) && t.inside(foot, w.element), { question: a, buttons: b }); t.check("the window is on the screen", t.inView(w.element), t.box(w.element));
        await t.click(button(t, "Body Check", w.element)); t.check("Body Check opens its roll", !!(await t.until(() => rolldlg(t) || !w.rendered, { timeout: 4000, soft: true })), hit.landed);
      } },
      { claim: "w949-thaugrim-looks#2", kind: "player", text: "the Down window is on his player's screen, not on the GM's", question: "Na tela do JOGADOR, apareceu a janela do Thaugrim que pergunta qual Check fazer (\u201cWhich Check do you make?\u201d)?", async run(t) {
        const th = t.who("Thaugrim"); await dying(t, th); await t.own(th); await t.sleep(500); await t.damage(th, { vigor: 3, resolve: 3, from: "Orc" }); await t.sleep(1500); t.check("no Down window on the GM's screen", !t.windowOf("pw-down"));
      } }
    ]
  },

  "n898-hex": {
    setup: t => two(t, TIRZA, ACO, { col: 11 }),
    parts: [
      { claim: "n898-hex#1", text: "Lay a Hex costs 1 AP, and no seal is drawn on Tirza's own token", async run(t) {
        const ap = t.ap("Tirza"); await open(t, "Tirza", "Lay a Hex"); await go(t); await t.until(() => has(t.who("Tirza"), /^Lay a Hex/), { what: "Lay a Hex on Tirza" }); await t.sleep(500);
        t.equal("the AP it takes", ap - t.ap("Tirza"), 1); t.equal("seals on her token", seals(t, "Tirza").length, 0);
      } },
      { claim: "n898-hex#2", text: "Crooked Step, its Save failed: a violet seal with Tirza's picture is drawn on the Acolyte's token, and it goes with the curse", timeout: 60000, async run(t) {
        const aco = t.who(ACO), ti = t.who("Tirza"); await t.select("Tirza"); await t.target(ACO); await open(t, "Tirza", "Crooked Step");
        const t3 = say(t.$$(".rdc-l", rolldlg(t)).find(e => /^Tier 3/.test(say(e)))); t.check("its Tier 3's words", /Thetarget'snext\[?Move\]?Actioncosts1extrasquaretostart\(EoT\)/.test(tight(t3)), t3); await shut(t);
        const msg = await cast(t, "Tirza", "Crooked Step"); t.equal("the Acolyte's Save", await save(t, msg, ACO, 1), 1); await t.until(() => seals(t, aco).length, { timeout: 4000, soft: true }); await t.until(() => loaded(seals(t, aco)[0]?.sprite?.obj), { timeout: 3000, soft: true });
        const s = seals(t, aco), pic = file(ti.doc.texture?.src); sealOn(t, ACO, s, { points: 6, color: 0x9a6ad6, name: "a violet hexagon" }); t.check("it has Tirza's picture", pic && s[0]?.pic.includes(decodeURIComponent(pic)), { seal: s[0]?.pic, token: pic }); t.check("and it is loaded", loaded(s[0]?.sprite?.obj)); t.equal("none on Tirza", seals(t, ti).length, 0);
        let n = 0, held = true; for (; n < 8 && has(aco, /Crooked Step/); n++) { held &&= seals(t, aco).length === 1; await t.endTurn(); } await t.sleep(400);
        t.check("it stays as long as the curse", held && n > 0 && n < 8, { turns: n, left: names(aco) }); t.equal("and is gone after it", seals(t, aco).length, 0);
      } },
      { claim: "n898-hex#4", fresh: true, text: "an Ash Acolyte Down by Kindling: the mouse over its burning square shows Hazardous Terrain [HT: Entering], beside the pointer and on the screen", async run(t) {
        const aco = t.who(ACO), n0 = t.scene.regions.size; await t.health(aco, { vigor: aco.actor.system.pool - 1 }); await t.damage(aco, { vigor: 5, from: "Tirza" }); const w = await t.window(/Kindling/, { timeout: 5000, soft: true }); if (w) { await t.click(t.need(t.$("button.rd-go", w.element), "Kindling's Use")); }
        await t.until(() => t.scene.regions.size > n0, { what: "the burning square", timeout: 5000 }); await t.sleep(400); await t.untarget(); const p = await t.mapMove(aco); await t.sleep(250);
        const tip = t.need(t.$(".twod12-zonetip"), "the area's tooltip"), m = t.toScreen(p), b = t.box(tip); t.check("it is shown, with its words", t.css(tip, "display") !== "none" && tight(tip).includes("HazardousTerrain[HT:Entering]"), say(tip));
        t.check("beside the pointer, on the screen", t.inView(tip) && b.left - m.x < 60 && m.x - b.right < 60 && b.top - m.y < 60 && m.y - b.bottom < 60, { tip: b, mouse: m }); await t.mapMove(4, 4); await t.sleep(250); t.equal("the mouse elsewhere: hidden", t.css(tip, "display"), "none");
      } }
    ]
  },

  "n939-sustained": {
    async setup(t) {
      await dress(); await t.spawn(TIRZA, { col: 9, row: 8, name: "Tirza" }); await t.spawn(ORC, { col: 12, row: 8, name: "Orc" }); const i = await t.give("Tirza", "Mind Needle", "actions");   // she doesn't have it: added, with the trait and a Condition of 1 round
      const versions = foundry.utils.deepClone(i.toObject().system.versions); for (const v of versions) for (const n of [1, 2, 3]) v[`x${n}`] = "@Condition[vulnerable|value:1|rounds:1]{Vulnerable 1 (1 round)}"; await i.update({ "system.traits": [...i.system.traits, "sustained"], "system.versions": versions });
      await t.combat(null, { order: ["Tirza", "Orc"] }); await t.turnOf("Tirza"); await t.openChat(); await t.select("Tirza"); await t.target("Orc");
    },
    parts: [
      { claim: "n939-sustained#flow", timeout: 60000, text: "the Situational tab holds Mind Needle with Hold (off on the turn it was cast) and End it; Hold takes 1 AP; unpaid, a bar asks after the turn: Hold it, then Let it end", async run(t) {
        const orc = t.who("Orc"), on = () => !!fx(orc, "vulnerable"), rows = async () => { const h = await situational(t, "Tirza"); return Object.fromEntries(t.$$('[data-hud="sustain"][data-name="Mind Needle"]', h).map(b => [b.dataset.what, b])); };
        const msg = await attack(t, "Tirza", "Mind Needle", 2); await damage(t, msg); await t.until(on, { what: "Vulnerable on the orc" }); const a = await rows(); t.check("cast this turn: Hold is there and off, End it is on", a.hold?.disabled === true && a.end?.disabled === false && say(a.end) === "End it", { hold: a.hold?.outerHTML, end: a.end?.outerHTML });
        await t.endTurn(); await t.turnOf("Tirza"); const b = await rows(), ap = t.ap("Tirza"); t.equal("on her next turn", say(b.hold), "Hold \u00b7 1 AP"); await t.click(b.hold); await t.sleep(500); t.equal("it takes", ap - t.ap("Tirza"), 1);
        const bar = () => t.$$(".twod12-linebar").find(x => /Mind Needle/.test(say(x)) && /hold it/.test(say(x))) ?? null, C = await t.system("combat");
        await t.endTurn(); t.check("the Condition stays, with no question", on() && !bar());
        const ask = async words => { await t.turnOf("Tirza"); await t.setAP("Tirza", 1); const p = Promise.resolve(C.endTurnFor(t.fight)); p.catch(() => {}); await t.until(bar, { what: "the bar that asks", timeout: 6000, fail: true }); const now = t.ap("Tirza"); await t.click(t.need(button(t, words, bar()), `${words} on the bar`)); await t.until(() => !bar(), { what: "the bar answered" }); await t.sleep(900); return now; };
        const full = await ask(/^Hold it/); t.equal("her AP when it asks, regained", full, 4); t.equal("Hold it takes 1 AP", t.ap("Tirza"), 3); t.check("the Condition stays", on());
        await ask(/^Let it end/); t.check("Let it end: the Condition is gone", !on(), names(orc));
      } },
      { claim: "n939-sustained#3", kind: "player", text: "the bar that asks is on her player's screen, not on the GM's", question: "Na tela do JOGADOR, apareceu a barra que pergunta se a Tirza segura o Mind Needle por mais 1 rodada (\u201chold it\u201d)?", async run(t) {
        await t.own("Tirza"); await t.sleep(500); const msg = await attack(t, "Tirza", "Mind Needle", 2); await damage(t, msg); await t.until(() => fx(t.who("Orc"), "vulnerable"), { what: "Vulnerable on the orc" }); await t.endTurn(); await t.turnOf("Tirza");
        const C = await t.system("combat"); Promise.resolve(C.endTurnFor(t.fight)).catch(() => {}); await t.sleep(2500); t.check("no such bar on the GM's screen", !t.$$(".twod12-linebar").some(x => /Mind Needle/.test(say(x))));
      } }
    ]
  },

  "w949-tirza-looks": {
    async setup(t) { await dress(); await t.openChat(); },
    parts: [
      { claim: "w949-tirza-looks#1", timeout: 60000, text: "Hold the Hex on a creature under two of her Actions: one window lists both, the second is picked and gains a round, and the card names it", async run(t) {
        await two(t, TIRZA, ACO, { col: 11 }); const aco = t.who(ACO), left = n => effectsOf(aco.actor).find(e => flag(e, "cause")?.actionName === n)?.getFlag(F, "remaining");
        await open(t, "Tirza", "Lay a Hex"); await go(t); await t.sleep(600); await t.select("Tirza"); await t.target(ACO); t.equal("Crooked Step's Save", await save(t, await cast(t, "Tirza", "Crooked Step"), ACO, 1), 1);
        await t.endTurn(); await t.turnOf("Tirza"); await t.select("Tirza"); await t.target(ACO); t.equal("Hexing Stare's Save", await save(t, await cast(t, "Tirza", "Hexing Stare"), ACO, 1), 1); await t.until(() => left("Hexing Stare") !== undefined, { what: "Hexing Stare's Effect" });
        const was = [left("Crooked Step"), left("Hexing Stare")], since = t.now(); await t.select("Tirza"); await t.target(ACO); await t.use("Tirza", "Hold the Hex", { wait: 100 }); const w = await t.until(() => { const x = t.windowOf(/^Extend/); if (x) return x; if (rolldlg(t)) return go(t).then(() => null); return null; }, { what: "the window that asks which Action", timeout: 8000, every: 200 });
        t.check("it asks which Action", /which Action/i.test(say(t.$(".pa-q", w.element))), say(w.element)); t.equal("it lists both", t.$$(".pa-t", w.element).map(say), ["Crooked Step", "Hexing Stare"]);
        await t.click(t.need(t.$$(".pa-opt", w.element)[1], "the second Action")); if (await t.until(() => rolldlg(t), { timeout: 700, soft: true })) await go(t); await t.until(() => left("Hexing Stare") !== was[1], { timeout: 4000, soft: true }); await t.sleep(400); t.equal("the rounds left, Crooked Step's and Hexing Stare's", [left("Crooked Step"), left("Hexing Stare")], [was[0], was[1] + 1]);
        const its = effectsOf(aco.actor).find(e => flag(e, "cause")?.actionName === "Hexing Stare").name, cards = tight(t.messages(since).map(m => t.cardEl(m)?.textContent ?? "").join(" ")); t.check("the card names what it extended", cards.includes(tight(`${its} +1 round`)), { its, card: cards.slice(-240) });
      } },
      { claim: "w949-tirza-looks#2", fresh: true, timeout: 60000, text: "Borrowed Pace on a wolf: dragged, her movement area reaches 1 square more than before, and the wolf's reaches as far as hers", async run(t) {
        await t.spawn(TIRZA, { col: 14, row: 9, name: "Tirza" }); await t.spawn(WOLF, { col: 17, row: 11, name: "Wolf" }); await t.combat(null, { order: ["Tirza", "Wolf"] }); await t.turnOf("Tirza"); await t.openChat();
        const M = await t.system("move"), squares = who => M.dragRangeSquares(t.who(who).combatant, t.fight).squares, map = canvas.interface;
        // the drag held over a square: how far the area drawn round the token goes to each side, in squares (its bounds less the space itself), and the ruler's words
        const reach = async (who, by) => {
          const old = new Set(map.children), c = { ...t.who(who).center }, h = await t.drag(who, by, { drop: false }); t.need(!h.fallback, `a real drag of ${who} (Foundry took none from the pointer's events)`); await t.sleep(200);
          const areas = [...map.children].filter(g => !old.has(g) && Array.isArray(g.geometry?.graphicsData)).map(g => ({ n: g.geometry.graphicsData.length, b: g.getLocalBounds() })).filter(x => x.b.width >= 300 && Math.abs(x.b.x + x.b.width / 2 - c.x) < 60).sort((x, y) => y.n - x.n);
          t.note(`${who}'s ruler: ${h.labels().join(" | ") || "no label"}`); await h.cancel(); await t.sleep(300); return areas.length ? Math.round((areas[0].b.width / 100 - 1) / 2) : null;
        };
        const s0 = squares("Tirza"), r0 = await reach("Tirza", [2, 0]); await t.select("Tirza"); await t.target("Wolf"); const wolf0 = t.who("Wolf").actor.system.moveSpeed ?? t.who("Wolf").actor.system.speed; t.check("the wolf is faster than her", wolf0 > s0, [wolf0, s0]);
        const T = await save(t, await cast(t, "Tirza", "Borrowed Pace"), "Wolf", 1); t.equal("the wolf's Save", T, 1); await t.until(() => has(t.who("Wolf"), /^Borrowed Pace/), { what: "Borrowed Pace on the wolf" }); await t.sleep(300);
        const s1 = squares("Tirza"), r1 = await reach("Tirza", [2, 0]); t.equal("the squares a drag of hers has", s1, s0 + 1); t.equal("the area drawn for her, before and after", [r0, r1], [s0, s0 + 1]);
        await t.endTurn(); const w1 = squares("Wolf"), rw = await reach("Wolf", [2, 0]); t.equal("the wolf's squares are hers", w1, s1); t.equal("and the area drawn for it", rw, s1);
      } },
      { claim: "w949-tirza-looks#flow", fresh: true, timeout: 60000, text: "Mind Needle's Strained line on an orc behind a goblin: Ragde's window then shows its Cover one level lower", async run(t) {
        await t.spawn(RAGDE, { col: 8, row: 9, name: "Ragde" }); await t.spawn(TIRZA, { col: 8, row: 6, name: "Tirza" }); await t.spawn(GOBLIN, { col: 10, row: 9, name: "Goblin" }); await t.spawn(ORC, { col: 13, row: 9, name: "Orc" }); await t.give("Tirza", "Mind Needle", "actions"); const orc = t.who("Orc");
        await t.combat(null, { order: ["Ragde", "Tirza", "Goblin", "Orc"] }); await t.turnOf("Ragde"); await t.openChat(); await t.select("Ragde"); await mode(t, "Ragde", "Channel Elements", "Fire Gate"); await t.turnOf("Tirza");
        const cover = async () => { await t.select("Ragde"); await t.target("Orc"); await t.use("Ragde", "Elemental Blast (Fire)", { wait: 600 }); if (!rolldlg(t)) await t.click(await t.until(() => { for (const w of t.$$(".application")) { const b = button(t, "Use it anyway", w); if (b) return b; } return null; }, { what: "Use it anyway (it is Tirza's turn)" })); await t.until(() => rolldlg(t), { what: "Ragde's roll window" }); await unfold(t); const l = t.$$(".rd-line", rolldlg(t)).filter(x => /cover/i.test(say(t.$(".rd-lname", x)))).map(x => say(x)).join(" / "); await shut(t); return l; };
        const before = await cover(); t.check("before: Low cover, 1 Bane", /\u25bc1/.test(before) && /Low cover/.test(before), before); await t.health(orc, { strained: true }); await t.sleep(300);
        await t.select("Tirza"); await t.target("Orc"); await damage(t, await attack(t, "Tirza", "Mind Needle", 3)); await t.until(() => has(orc, /^Mind Needle/), { what: "Mind Needle's Effect on the orc" });
        const after = await cover(); t.check("after: Low cover \u2192 No cover, and no Bane", /Low cover \u2192 No cover/.test(after) && !/\u25bc1/.test(after), { before, after });
      } }
    ]
  },

  "w949-ragde-looks": {
    async setup(t) { await dress(); await t.spawn(RAGDE, { col: 9, row: 8, name: "Ragde" }); await t.spawn(ORC, { col: 20, row: 8, name: "Orc" }); await t.combat(null, { order: ["Ragde", "Orc"] }); await t.turnOf("Ragde"); await t.openChat(); await t.select("Ragde"); await mode(t, "Ragde", "Channel Elements", "Fire Gate"); await ready(t, "Ragde"); },
    parts: [
      { claim: "w949-ragde-looks#2", timeout: 45000, text: "Heat Haze's 1 AP, no Frequency warned of at its first use; You too on: Ragde's own row asks his Save, he rolls it; its second use has the warning", async run(t) {
        const warns = () => say(t.$(".rd-warns", rolldlg(t))); await open(t, "Ragde", "Heat Haze", { ap: 1 }); t.check("the first use warns of no Frequency", !/\bUsed\b/.test(warns()), warns()); await shut(t);
        const msg = await cast(t, "Ragde", "Heat Haze", { ap: 1, you: true }), b = await t.until(() => t.$('[data-twod12="saveRoll"]', t.cardEl(msg)), { what: "his Save's Roll on the card" }); t.equal("whose Saves the card asks", flag(msg, "saveCard").rows.map(r => r.name), ["Ragde"]); b.scrollIntoView?.({ block: "center" }); await t.sleep(200); t.check("his Roll is in sight", b.getBoundingClientRect().width > 0 && !t.covered(b), t.box(b));
        t.equal("and he can roll it", await save(t, msg, "Ragde", 1), 1); await t.endTurn(); await t.turnOf("Ragde"); await t.select("Ragde"); await open(t, "Ragde", "Heat Haze", { ap: 1 }); t.check('the second use warns "Used this encounter"', /Used this encounter/.test(warns()), warns()); await shut(t);
      } },
      { claim: "w949-ragde-looks#2", fresh: true, text: "You too on and an orc in the area: he still gets his own Save", async run(t) {
        await t.who("Orc").doc.update({ x: 1000, y: 800 }, { animate: false }); await t.sleep(300); await ready(t, "Ragde"); const msg = await cast(t, "Ragde", "Heat Haze", { ap: 1, you: true });
        t.equal("whose Saves the card asks", flag(msg, "saveCard").rows.map(r => r.name).sort(), ["Orc", "Ragde"]);
      } },
      { claim: "w949-ragde-looks#1", fresh: true, text: 'the 0 AP first puts the smoke on him, and the 1 AP after it has no "Used this encounter" warning', async run(t) {
        await zeroApWorks(t); await ready(t, "Ragde"); await open(t, "Ragde", "Heat Haze", { ap: 0 }); await go(t); await t.until(() => has(t.who("Ragde"), /^Heat Haze \(Smoke\)/), { what: "the smoke on Ragde", fail: true });
        await t.select("Ragde"); await open(t, "Ragde", "Heat Haze", { ap: 1 }); const w = say(t.$(".rd-warns", rolldlg(t))); t.check("no such warning, nor Used this turn", !/Used this (encounter|turn)/.test(w), w);
      } },
      { claim: "w949-ragde-looks#3", fresh: true, text: 'on another creature\'s turn the 0 AP switches the smoke off, with no "not your turn" question', async run(t) {
        await zeroApWorks(t); const r = t.who("Ragde"); await t.put(r, "Heat Haze (Smoke)", { origin: r }); await t.turnOf("Orc"); await t.select(r); await t.use(r, "Heat Haze", { ap: 0, wait: 1500 });
        t.check("no question", !t.$$(".application").some(w => /not your turn/i.test(say(w)))); if (rolldlg(t)) await go(t); await t.until(() => !has(r, /^Heat Haze \(Smoke\)/), { what: "the smoke gone", fail: true });
      } },
      { claim: "w949-ragde-looks#2", kind: "player", text: "his Save is asked on his player's screen", question: "Na tela do JOGADOR, o cart\u00e3o do Heat Haze no chat mostra o bot\u00e3o Roll para o Ragde fazer o pr\u00f3prio Save?", async run(t) {
        await t.own("Ragde"); await t.sleep(500); await ready(t, "Ragde"); const msg = await cast(t, "Ragde", "Heat Haze", { ap: 1, you: true }); t.equal("whose Saves the card asks", flag(msg, "saveCard").rows.map(r => r.name), ["Ragde"]);
      } }
    ]
  },

  "n948-half-line": {
    async setup(t) {
      await dress(); await t.spawn(AVELINE, { col: 9, row: 8, name: "Aveline" }); await t.spawn(SYLWEN, { col: 11, row: 8, name: "Sylwen" }); await t.spawn(ORC, { col: 11, row: 9, name: "Orc" });
      await t.combat(null, { order: ["Aveline", "Orc", "Sylwen"] }); await t.turnOf("Aveline"); await t.openChat(); await t.select("Aveline"); await t.target("Orc");
    },
    parts: [{ claim: "n948-half-line#flow", timeout: 75000, text: "the orc she Judged hits Sylwen, Aveline answers with Shield of Faith: the damage is halved, the Reactions report says it, and no line of its own does", async run(t) {
      const syl = t.who("Sylwen"); await open(t, "Aveline", "Judge"); await go(t); await t.until(() => t.who("Aveline").actor.getFlag(F, "quarry"), { what: "the orc Judged" }); await t.sleep(300); await t.turnOf("Orc"); await t.select("Orc"); await t.target("Sylwen");
      const since = t.now(), msg = await attack(t, "Orc", "Basic Attack", 2); await damage(t, msg, { die: 3, wait: false }); const rx = await t.until(() => t.messages(since).find(m => t.$('[data-twod12="rxUse"]', t.cardEl(m))), { what: "the Reactions' message, with Use", timeout: 8000 });
      const full = Number(/(\d+)held/.exec(tight(t.cardEl(rx)))?.[1]) || 0; await press(t, rx, '[data-twod12="rxUse"]', "Shield of Faith's Use"); const w = await t.until(() => rolldlg(t), { timeout: 5000, soft: true }); if (w) { t.check("it is Shield of Faith's window", /Shield of Faith/.test(say(w))); await go(t); }
      await t.afterReactions(() => lethal(syl) > 0, { what: "the damage on Sylwen", fail: true }); await t.sleep(600); const took = lethal(syl); t.check("the damage is halved, rounded up", full > 1 && took === Math.ceil(full / 2), { full, took });
      const card = tight(t.cardEl(msg)); t.check("the report on the hit's card says it", card.includes(`Sylwentakes${took},not${full}`) && /ShieldofFaith/.test(card), card.slice(-300)); t.equal('lines that say "takes half of the damage"', t.messages(since).map(m => say(t.cardEl(m))).filter(x => /takes half of the damage/i.test(x)), []);
    } }]
  },

  "stack-two-auras": {
    async setup(t) {   // the two hand-made Effects: "+1 Defense, Support", and an Aura of 2 squares that gives it to allies
      await dress(); const make = (name, rules) => Item.create({ name, type: "effect", img: "icons/svg/aura.svg", system: { rules } }), gift = t.need(await make("Steady Ranks", [{ ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus", named: "support" }]), "the Effect"), aura = t.need(await make("Steady Ranks Aura", [{ ruleType: "aura", size: "2", inside: [{ row: "givesEffect", affects: "allies", effect: { uuid: gift.uuid, name: gift.name } }] }]), "the Aura");
      await t.spawn(SYLWEN, { col: 12, row: 8, name: "Sylwen" }); await t.spawn(AVELINE, { col: 11, row: 8, name: "Aveline" }); await t.spawn(DURGAN, { col: 13, row: 8, name: "Durgan" }); await t.spawn(ORC, { col: 24, row: 8, name: "Orc" });
      await t.combat(null, { order: ["Sylwen", "Aveline", "Durgan", "Orc"] }); await t.turnOf("Sylwen"); await t.select("Sylwen"); t.shared.ad0 = await armorNow(t); const E = await t.system("effects"); for (const n of ["Aveline", "Durgan"]) { const a = t.who(n).actor; await E.createEffect(a, aura, E.originInfo(a.uuid)); }
      await t.until(() => dock(t).length === 2, { what: "the two instances in Sylwen's dock", timeout: 6000 }); await t.sleep(500);
    },
    parts: [
      { claim: "stack-two-auras#1", text: "one of the two icons in her dock is really fainter than the other, and her Armor Defense is 1 higher, not 2", async run(t) {
        const l = dock(t).map(i => ({ off: i.classList.contains("fx-off"), opacity: parseFloat(t.css(i, "opacity")) })), off = l.find(x => x.off), on = l.find(x => !x.off); t.check("one is marked as not counting", l.length === 2 && !!off && !!on, l);
        t.check("and drawn fainter, but not gone", off?.opacity < 0.75 * on?.opacity && off?.opacity > 0.25, l); t.check("both are in sight", dock(t).every(i => t.inView(i)), dock(t).map(i => t.box(i))); t.check("she had an Armor Defense before", t.shared.ad0 > 0, t.shared.ad0); t.equal("her Armor Defense", await armorNow(t), t.shared.ad0 + 1);
      } },
      { claim: "stack-two-auras#2", timeout: 45000, text: "Aveline walks away: frame by frame the dock goes from two icons to one and is never without one that counts; nothing is put back, and the +1 stays", async run(t) {
        const syl = t.who("Sylwen"), log = t.hooks(["createActiveEffect", "deleteActiveEffect"], a => a[0]), SB = await t.system("statbreak"), watch = t.sample(() => ({ icons: dock(t).map(i => (i.classList.contains("fx-off") ? "off" : "on")).join("+"), dim: dock(t).some(i => !i.classList.contains("fx-off") && parseFloat(getComputedStyle(i).opacity) < 0.95), ad: SB.statBreakdowns(syl.actor).ad.total }), 6000);
        const E = t.who("Aveline"); await E.doc.move([{ x: 1000, y: 800 }]); await t.sleep(500); await E.doc.move([{ x: 900, y: 1300 }, { x: 800, y: 1500 }]); await t.until(() => dock(t).length === 1, { what: "one icon left", timeout: 4000, fail: true }); const seen = await watch, steps = seen.map(x => x.value.icons).filter((x, i, l) => x !== l[i - 1]);
        t.check("the dock's icons: two, then one that counts", /^(on\+off|off\+on)$/.test(steps[0]) && steps.at(-1) === "on" && steps.length <= 3 && steps.every(x => x.split("+").includes("on")), steps); t.check("the one that stays never fades in anew", !seen.some(x => x.value.dim), seen.filter(x => x.value.dim).length);
        t.equal("her Armor Defense at every frame", [...new Set(seen.map(x => x.value.ad))], [t.shared.ad0 + 1]); t.equal("what came and went on her", log.filter(x => x.args.parent === syl.actor).map(x => `${x.hook === "createActiveEffect" ? "put on" : "taken off"} ${x.args.name}`), ["taken off Steady Ranks"]);
      } },
      { claim: "stack-two-auras#1", kind: "look", text: "the instance that doesn't count is faint enough to notice and clear enough to read", question: "No canto superior direito da tela, nos \u00edcones de efeitos da Sylwen (os dois iguais, de aura), um est\u00e1 mais apagado: d\u00e1 para notar a diferen\u00e7a e ainda ver o desenho dele?", async run(t) { await t.select("Sylwen"); await t.sleep(500); } }
    ]
  },

  "n945-lingering": {
    async setup(t) { await dress(); await t.spawn(ORC, { col: 12, row: 8, name: "Orc" }); await t.spawn(KAELA, { col: 9, row: 8, name: "Kaela" }); await t.combat(null, { order: ["Orc", "Kaela"] }); await t.turnOf("Orc"); await t.openChat(); await t.select("Orc"); },
    parts: [
      { claim: "n945-lingering#1", text: "Lingering in the condition window, on the orc's token and on its sheet: the name, and the drop's picture really loaded in the three", async run(t) {
        const orc = t.who("Orc"), pal = await palette(t, orc), row = t.need(pal.querySelector('[data-status-row="lingering"]'), "Lingering in the condition window"), img = row.querySelector("img"); t.equal("its name there", say(row.querySelector(".twod12-sname")), "Lingering"); await t.until(() => picOk(img), { timeout: 3000, soft: true }); t.check("its picture there", picOk(img) && /\/lingering\.svg/.test(img.src), img?.src); t.check("nothing says Bleed", !/bleed/i.test(say(pal)));
        await t.click(row); const w = await t.window(/^Lingering/, { timeout: 5000 }); await t.click(t.need(button(t, "Apply", w.element), "Apply")); const e = await t.until(() => fx(orc, "lingering"), { what: "Lingering on the orc" }), own = () => [...(orc.token.effects?.children ?? [])].find(o => srcOf(o).includes("lingering.svg")) ?? null; await t.until(() => loaded(own()), { timeout: 4000, soft: true });
        t.check("the Effect's name", /^Lingering\b/.test(e.name), e.name); t.check("the token has the drop's picture, loaded", loaded(own()), srcOf(own())); const el = await t.sheet(orc, { tab: SHEET_FX }), its = () => el.querySelector(`.ps-erow[data-effect-id="${e.id}"]`), pic = await t.until(() => picOk(t.$(".ps-eic img", its())) && t.$(".ps-eic img", its()), { timeout: 3000, soft: true });
        t.check("the sheet: the name and the picture", /^Lingering\b/.test(say(t.$("b a", its()))) && picOk(pic) && /\/lingering\.svg/.test(pic.src), its()?.outerHTML?.slice(0, 300)); await orc.actor.sheet.close({ animate: false });
      } },
      { claim: "n945-lingering#flow", after: "n945-lingering#1", timeout: 45000, text: "its damage comes at the end of the orc's turn, Shake Off's Tier 3 ends it, and a card's button gives the same name and picture", async run(t) {
        const orc = t.who("Orc"), was = lethal(orc); await t.dice(1); await t.endTurn(); await t.dice(null); await t.until(() => lethal(orc) > was, { what: "Lingering's damage at the end of the orc's turn", fail: true }); await t.turnOf("Orc"); await t.select("Orc"); await t.target("Orc"); await open(t, "Orc", "Shake Off"); t.check("Shake Off is a Body Save", /Body Save/.test(say(rolldlg(t))), say(rolldlg(t)).slice(0, 160));
        await t.dice([11, 10]); await go(t); await t.until(() => !fx(orc, "lingering"), { what: "a Tier 3 ends it", timeout: 8000, fail: true }); await t.dice(null);
        await ready(t, "Orc", "Kaela"); await t.use("Orc", "Barbed Javelin", { wait: 1200 }); if (!rolldlg(t)) await t.click(t.need(t.$(".pickwin [data-confirm], .pickwin .pa-opt"), "the question before the Barbed Javelin")); const msg = t.need(await t.roll({ tier: 3 }), "its card");
        const chip = await t.until(() => t.$$('[data-twod12-inline="Condition"]', t.cardEl(msg)).find(x => /lingering/.test(x.dataset.cfg ?? "")), { what: "Lingering's button on the card" }); t.check("the button says Lingering", /^Lingering/.test(say(chip)), say(chip)); await t.untarget(); await t.select("Kaela"); await t.click(chip);
        const e = await t.until(() => fx(t.who("Kaela"), "lingering"), { what: "Lingering on Kaela" }); t.check("the same name and picture", /^Lingering\b/.test(e.name) && /\/lingering\.svg$/.test(e.img), [e.name, e.img]);
      } }
    ]
  },

  "n880-warn-mark": {
    setup: t => two(t, THAUGRIM, ORC, { col: 10, name: "Orc" }),
    parts: [
      { claim: "n880-warn-mark#1", text: "Raven's Beak on an orc that isn't Prone: a \u26a0 right after the card's name, small, a vivid red that can be read, in both looks and themes; the reason under the mouse", timeout: 45000, async run(t) {
        await t.select("Thaugrim"); await open(t, "Thaugrim", "Raven's Beak"); const why = t.$$(".rd-warn", rolldlg(t)).map(say).find(x => /isn't Prone \(its Requirement\)/.test(x)); t.check("the window warns first", !!why); const msg = t.need(await t.roll({ tier: 2 }), "Raven's Beak's card"), mark = () => t.need(t.$(".cc-warn", t.cardEl(msg)), "the \u26a0 on the card"), name = () => t.$(".cc-head .cc-name", t.cardEl(msg));
        t.check("right after the name, once", name()?.nextElementSibling === mark() && t.$$(".cc-warn", t.cardEl(msg)).length === 1); mark().scrollIntoView?.({ block: "center" }); await t.sleep(300);
        for (const [look, theme] of [["modern", "dark"], ["modern", "light"], ["classic", "dark"], ["classic", "light"]]) { await t.look(look); await t.theme(theme); await t.sleep(300); const at = `${look} ${theme}`, [r, g, b] = t.rgba(t.css(mark(), "color")); t.check(`${at}: a vivid red`, r - Math.max(g, b) >= 140, [r, g, b]); t.check(`${at}: no bigger than the name`, parseFloat(t.css(mark(), "fontSize")) <= parseFloat(t.css(name(), "fontSize")) && t.box(mark()).height > 5, [t.css(mark(), "fontSize"), t.css(name(), "fontSize")]); t.readable(`${at}: the \u26a0`, mark(), 3); }
        await t.hover(mark()); await t.until(() => game.tooltip?.element === mark(), { timeout: 2500, soft: true }); t.equal("the mouse over it shows the reason", say(game.tooltip?.tooltip), why); await t.unhover();
      } },
      { claim: "n880-warn-mark#2", text: "against a Prone orc: no \u26a0, and no warning in the window", async run(t) {
        await t.put("Orc", "Prone"); await ready(t, "Thaugrim", "Orc"); await open(t, "Thaugrim", "Raven's Beak"); t.equal("the window's warnings about Prone", t.$$(".rd-warn", rolldlg(t)).map(say).filter(x => /Prone/.test(x)), []); const msg = t.need(await t.roll({ tier: 2 }), "its card"); t.check("the card is there", !!t.$(".cc-head .cc-name", await t.until(() => t.cardEl(msg), { what: "the card in the chat" }))); t.equal("the \u26a0s on it", t.$$(".cc-warn", t.cardEl(msg)).length, 0);
      } },
      { claim: "n880-warn-mark#1", kind: "look", text: "the vivid red \u26a0 is easy to see beside the card's name", question: "No \u00faltimo cart\u00e3o do chat (Raven's Beak), voc\u00ea nota o \u26a0 vermelho ao lado do nome sem precisar procurar?", async run(t) {
        await t.select("Thaugrim"); await attack(t, "Thaugrim", "Raven's Beak", 2); await t.openChat(); await t.sleep(500);
      } }
    ]
  },

  "n946-gates": {
    async setup(t) { await dress(); await t.spawn(RAGDE, { col: 9, row: 8, name: "Ragde" }); await t.spawn(ORC, { col: 10, row: 8, name: "Orc" }); await t.combat(null, { order: ["Ragde", "Orc"] }); await t.turnOf("Ragde"); await t.openChat(); await t.select("Ragde"); },
    parts: [
      { claim: "n946-gates#2", text: "Ragde's sheet open on Actions, the Earth Gate used from the HUD: the sheet and the HUD show its two Actions by themselves", async run(t) {
        const el = await t.sheet("Ragde", { tab: "actions" }), tab = () => t.$('.tab[data-tab="actions"]', el), four = root => GATED.filter(n => say(root).includes(n)); t.equal("no Gate: of the four, the sheet shows", four(tab()), []); t.check("and Channel Elements", say(tab()).includes("Channel Elements")); t.equal("the Build tab lists", four(t.$('.tab[data-tab="build"]', el)), GATED);
        await mode(t, "Ragde", "Channel Elements", "Earth Gate"); await t.until(() => four(tab()).length, { what: "the open sheet changes by itself", timeout: 5000, fail: true }); t.equal("the Earth Gate: the sheet shows", four(tab()), ["Elemental Blast (Earth)", "Living Stone"]); t.equal("the HUD shows", await gated(t), ["Elemental Blast (Earth)", "Living Stone"]); await t.who("Ragde").actor.sheet.close({ animate: false });
      } },
      { claim: "n946-gates#flow", after: "n946-gates#2", timeout: 45000, text: "the Fire Gate on his next turn: its two instead; its Effect deleted: none; the Earth Gate again: an orc's Strike offers Living Stone", async run(t) {
        await t.endTurn(); await t.turnOf("Ragde"); await t.select("Ragde"); await mode(t, "Ragde", "Channel Elements", "Fire Gate"); t.equal("the Fire Gate: the HUD shows", await gated(t), ["Elemental Blast (Fire)", "Heat Haze"]);
        await t.need(effectsOf(t.who("Ragde").actor).find(e => /Fire Gate/.test(e.name)), "the Fire Gate's Effect").delete(); await t.sleep(500); t.equal("the Gate's Effect deleted: the HUD shows", await gated(t), []);
        await ready(t, "Ragde"); await mode(t, "Ragde", "Channel Elements", "Earth Gate"); await t.turnOf("Orc"); await t.select("Orc"); await t.target("Ragde"); const since = t.now(), msg = await attack(t, "Orc", "Basic Attack", 2); await damage(t, msg, { die: 3, wait: false });
        const rx = await t.until(() => t.messages(since).find(m => t.$('[data-twod12="rxUse"]', t.cardEl(m))), { what: "the Reactions' message", timeout: 8000 }); t.check("the Strike offers Living Stone", /Living Stone/.test(say(t.cardEl(rx))), say(t.cardEl(rx)).slice(0, 300)); await press(t, rx, '[data-twod12="rxPass"]', "Pass"); await t.sleep(400);
      } }
    ]
  },
};
