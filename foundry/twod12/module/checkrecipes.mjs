// v0.0.795 (Lucas, 2026-12-16: "Make the automation of the current checklist, the ones you dont need my input"): the auto recipes of the
// checklist's tests whose Expect is read whole from the world (stats, breakdowns, Effects, cards, compendium data), not from how it looks or
// feels. Each key is a test id of foundry/to-test.md; checkauto.mjs merges them into RECIPES. A recipe only reads and writes tagged temporary
// documents (the staged actors and tokens, and the hand-made Effect items below, all flagged autoTest), so Clean removes everything it made.
const F = "twod12";

/** v0.0.812: the shared helpers of the auto recipes (checkrecipes2.mjs uses them too); h: checkauto.mjs's { sleep, waitFor, findCompendiumDoc }. */
export function recipeHelpers({ sleep, waitFor, findCompendiumDoc }) {
  const PACK_WEAPONS = `${F}.weapons`;
  const SB = () => import("./statbreak.mjs");
  const FX = () => import("./effects.mjs");

  /** A hand-made Effect: a tagged world Effect item (removed at cleanup), so createEffect gives it its own effectUuid as the GM's would. */
  async function madeEffect(ctx, name, rules, system = {}) {
    const item = await Item.create({ name, type: "effect", img: "icons/svg/aura.svg", system: { rules, ...system }, flags: { [F]: { autoTest: true } } });
    ctx.onCleanup(async () => { try { await item?.delete(); } catch (e) { /* gone */ } });
    return item;
  }
  /** Puts an Effect item on `actor` the way the game does (createEffect), from `from` (an actor; the actor itself when none). */
  async function put(actor, item, from = actor, over = null) {
    const { createEffect, originInfo } = await FX();
    await createEffect(actor, item, originInfo(from.uuid), over);
    await sleep(120);
  }
  /** The live instances of one Effect item on `actor`. */
  const instancesOf = (actor, item) => [...(actor.effects ?? [])].filter(e => e.getFlag(F, "effectUuid") === item.uuid);
  /** Gives `actor` a compendium item (a copy) and returns the owned one. */
  async function give(actor, packIds, name, system = {}) {
    const src = await findCompendiumDoc(packIds, name);
    if (!src) return null;
    const data = src.toObject();
    delete data._id;
    data.system = { ...(data.system ?? {}), ...system };
    const [made] = await actor.createEmbeddedDocuments("Item", [data]);
    await sleep(120);
    return made ?? null;
  }
  const wornArmor = actor => (actor.itemTypes?.armor ?? []).find(a => a.system?.worn) ?? null;
  const breakdowns = async actor => (await SB()).statBreakdowns(actor);
  const rowNames = bd => bd.rows.map(r => String(r.label));
  const hasRow = (bd, re) => rowNames(bd).some(n => re.test(n));
  const speedOf = actor => Number(actor.system?.moveSpeed ?? actor.system?.speed ?? 0);
  /** Every text of a card model (its lines, Tiers and labels), to read it as a whole. */
  const modelText = m => JSON.stringify(m);
  /** Moves a staged token to a grid square (col, row from the staging origin) without charging movement. */
  async function moveTo(ctx, key, col, row) {
    const doc = ctx.tokens.get(key);
    if (!doc) return;
    const { gs, cx, cy } = ctx.gridOrigin();
    await doc.update({ x: cx + col * gs, y: cy + row * gs }, { twod12Move: "forced", animate: false });
    await sleep(450);
  }


  /* ---- P1b: the chip's window and card */
  async function p1bStage(ctx, roller = "Tobin (level 1)", { ward = true } = {}) {
    const { actor: me } = await ctx.spawn(roller, { col: 0, row: 0 });
    const { actor: orc } = await ctx.spawn("Orc Warrior", { col: 2, row: 0 });
    const { actor: gob } = await ctx.spawn("Goblin Sneak", { col: 2, row: 2 });
    if (ward && !orc.effects.some(e => e.name === "Auto Ward")) await put(orc, await madeEffect(ctx, "Auto Ward", [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes: 2 } }]));
    await ctx.clearSelection();
    await ctx.select(roller);
    await ctx.target("Orc Warrior");
    await ctx.target("Goblin Sneak", { releaseOthers: false });
    return { me, orc, gob };
  }
  async function p1bShared(ctx, got = null) {
    const { me, gob } = got ?? await p1bStage(ctx);
    if (!gob.effects.some(e => e.name === "Vulnerable")) await ctx.applyEffect(gob, "Vulnerable");
    if (!me.effects.some(e => e.name === "Auto Weariness")) await put(me, await madeEffect(ctx, "Auto Weariness", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 } }]));
    await sleep(200);
  }
  async function p1bDoomed(ctx) {
    await ctx.spawn("Tobin (level 1)", { col: 0, row: 0 });
    await ctx.spawn("Orc Warrior", { col: 2, row: 0 });
    const { actor: wisp } = await ctx.spawn("Grave Wisp", { col: 2, row: 2 });
    if (!wisp.effects.some(e => e.name === "Auto Doom")) await put(wisp, await madeEffect(ctx, "Auto Doom", [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { doomed: true } }]));
    await ctx.clearSelection();
    await ctx.select("Tobin (level 1)");
    await ctx.target("Grave Wisp");
    await ctx.target("Orc Warrior", { releaseOthers: false });
  }
  function liveCheckWindow() { return [...(foundry.applications?.instances?.values?.() ?? [])].find(x => x?.constructor?.name === "CheckRollWindow" && x.element && !x.done); }
  /** Clicks a Check chip as the selected token (inline.mjs handleInline), and waits for its window. */
  async function openChip(ctx, inner) {
    const IN = await import("./inline.mjs");
    const done = Promise.resolve(IN.handleInline("Check", IN.parseInline("Check", inner), {})).catch(e => console.warn("twod12 | auto chip", e));
    const app = await waitFor(liveCheckWindow, { timeout: 3000 });
    if (app) ctx.onCleanup(async () => { try { if (!app.done) await app.close(); } catch (e) { /* closed */ } });
    return { app, done };
  }
  /** Presses Roll in an open window and returns the new chat card's element (its message removed at cleanup). */
  async function rollFrom(ctx, app) {
    const before = new Set(game.messages.map(m => m.id));
    app.element.querySelector('[data-act="roll"]')?.click();
    const msg = await waitFor(() => game.messages.find(m => !before.has(m.id) && /cc-card/.test(m.content ?? "")), { timeout: 5000 });
    if (!msg) return null;
    ctx.onCleanup(async () => { try { await msg.delete(); } catch (e) { /* gone */ } });
    const div = document.createElement("div");
    div.innerHTML = msg.content;
    return div;
  }
  async function rollChip(ctx, a, inner) {
    const { app } = await openChip(ctx, inner);
    a.check("The Check window opens", Boolean(app?.element));
    if (!app?.element) return null;
    const card = await rollFrom(ctx, app);
    a.check("One chat card", Boolean(card));
    return card;
  }
  /** The split window's rows: name, DC, what counts on it alone, its sum. */
  function splitRows(el) { return [...(el?.querySelectorAll(".ckm-row") ?? [])].map(r => ({ name: r.querySelector(".ckm-h b")?.textContent?.trim() ?? "", dc: r.querySelector(".ckm-dc")?.textContent?.trim() ?? "", own: r.querySelector(".ckm-own")?.textContent ?? "", sum: r.querySelector(".ckm-sum b")?.textContent ?? "" })); }
  function sumOf(s) { const m = String(s).replace(/\s+/g, "").match(/^([+−-])(\d+)$/); return m ? (m[1] === "+" ? 1 : -1) * Number(m[2]) : NaN; }
  /** The card's rows: name, its Defense line, total, Tier, its breakdown's text, the dice it kept. */
  function cardRows(card) { return [...card.querySelectorAll(".cc-trow")].map(r => {
    const panel = r.querySelector(".cc-break") ?? card.querySelector(`[data-cc-panel="${r.querySelector("[data-cc-toggle]")?.dataset.ccToggle}"]`);
    return { name: r.querySelector(".cc-cname")?.textContent?.trim() ?? "", def: r.querySelector(".cc-cdef")?.textContent ?? "", total: Number(r.querySelector(".cc-svtot")?.textContent),
      tier: r.closest(".cc-tg2")?.querySelector(".cc-pill")?.textContent ?? "", panel: panel?.textContent ?? "",
      kept: [...(panel?.querySelectorAll(".cc-rb-dg:not(.off) .cc-sr") ?? [])].map(s => dieValue(s.textContent.split(","))) };   // v0.0.801: "12, 5" is one die
  }); }
  /** v0.0.801: a die's value from its faces (a 12 counts 11 and rolls again: Chapter 1, Exploding Dice). */
  function dieValue(faces) { return faces.map(f => Number(String(f).replace(/\D+/g, ""))).filter(Number.isFinite).reduce((s, f) => s + (f === 12 ? 11 : f), 0); }
  /** The DC of a one-creature Check window (its sum row's "vs DC N", or its DC field; v0.0.865: the bar no longer says it). */
  function RDcOf(app) { const f = app.element.querySelector(".rd-term.vs input"); return Number(f ? f.value : (app.element.querySelector(".rd-term.vs")?.textContent ?? "").match(/DC (\d+)/)?.[1]); }

  /* ---- v0.0.807 (Lucas: "Write the recipes"): a roll or Save window opened as the selected token, read, closed without rolling */
  function rollWindows() { return [...(foundry.applications?.instances?.values?.() ?? [])].filter(x => ["RollWindow", "CheckRollWindow"].includes(x?.constructor?.name)); }
  /**
   * Starts what opens a roll window (`start`: an Action's use, a chip, a sheet's button; not awaited: it waits on the window), waits for the new
   * window and reads it (readRoll). Returns null when no window opened. The window is closed at cleanup if the recipe didn't close it.
   */
  async function openRoll(ctx, a, what, start, { timeout = 4000 } = {}) {
    const before = new Set(rollWindows());
    const done = Promise.resolve().then(start).catch(e => console.warn("twod12 | auto roll window", e));
    const app = await waitFor(() => rollWindows().find(x => !before.has(x) && x.element && !x.done), { timeout });
    a.check(`${what}: its window opens`, Boolean(app));
    if (!app) return null;
    ctx.onCleanup(async () => { try { if (!app.done) await app.close(); } catch (e) { /* closed */ } });
    await sleep(150);
    return { app, done, ...(await readRoll(app)) };
  }
  /**
   * A roll window's rows from its own model, never its folded HTML: an Action's window (rollwindow.mjs RollWindow: rolldlg.mjs ledger(), every group
   * and every creature's lines) or a Check / Save window (checkwindow.mjs CheckRollWindow: its chips in every scope, lineOf as its HTML draws them).
   * A line: { name, amount, cls, state (on, off, choice, na, less, fixed), where, text, group, sub }. Also its title, warnings, roll, groups, text.
   */
  async function readRoll(app) {
    const RD = await import("./rolldlg.mjs"), title = String(app.options?.window?.title ?? app.title ?? ""), text = app.element?.textContent ?? "";
    if (app.constructor.name === "CheckRollWindow") {
      const CW = await import("./checkwindow.mjs"), inp = CW.checkInput(app.st), st = app.rst;
      const scopes = [["shared", ""], ...(inp.multi ? (inp.creatures ?? []).map(c => [c.uuid, c.name]) : [])];
      const seen = new Set(), chips = [];
      for (const [sc, nm] of scopes) for (const c of RD.chipsOf(inp, st, sc)) if (!c.manual && !seen.has(c.id)) { seen.add(c.id); chips.push([c, nm]); }
      const less = RD.lessOf(chips.map(x => x[0]), st);
      const lines = [...chips.map(([c, nm]) => ({ ...RD.lineOf(c, st, less), group: "roll", sub: nm })),
        ...(app.st.notices ?? []).map(n => ({ name: n.text ?? "", amount: "", cls: "", state: "fixed", where: "", text: n.why ?? "", group: "roll", sub: "" }))];
      const groups = [{ id: "roll", title: "The roll", foldText: RD.bbShort(RD.creatureCalc(inp, st, inp.multi ? (inp.creatures?.[0]?.uuid ?? "none") : "none")), lines }];
      return { kind: "check", title, text, roll: inp.roll, warns: [], groups, lines, fold: id => groups.find(g => g.id === id)?.foldText ?? "" };
    }
    const groups = RD.ledger(app.inp, app.st);
    const lines = groups.flatMap(g => [...(g.lines ?? []).map(l => ({ ...l, group: g.id, sub: "" })), ...(g.subs ?? []).flatMap(s => (s.lines ?? []).map(l => ({ ...l, group: g.id, sub: s.name })))]);
    return { kind: "action", title, text, roll: app.inp?.roll ?? null, warns: [...(app.inp?.blocked ?? [])].map(String), groups, lines, fold: id => groups.find(g => g.id === id)?.foldText ?? "" };
  }
  /** Closes a window read by openRoll without rolling (its answer: null, so nothing is used, rolled or posted) and lets its caller finish. */
  async function closeRoll(r) {
    if (!r?.app) return;
    try { if (!r.app.done) await r.app.close(); } catch (e) { /* closed */ }
    await Promise.race([r.done, sleep(1500)]);
    await sleep(150);
  }
  /** Presses the window's Use / Roll (an Action with no roll: Stand); the chat cards it posts are removed at cleanup. */
  async function useFrom(ctx, r) {
    const before = new Set(game.messages.map(m => m.id));
    ctx.onCleanup(async () => { for (const m of game.messages.filter(x => !before.has(x.id))) { try { await m.delete(); } catch (e) { /* gone */ } } });
    r.app.element?.querySelector('[data-act="roll"]:not([disabled])')?.click();
    await Promise.race([r.done, sleep(4000)]);
    await sleep(300);
  }
  /** A staged creature uses its Action `name` (useAction, as its sheet's button) against `targets` (staged keys), selected; its window read. */
  async function useWindow(ctx, a, key, name, targets = [], opts = {}) {
    const is = n => (name instanceof RegExp ? name.test(n) : n.toLowerCase() === String(name).toLowerCase());   // a card's name as a pattern (t164: no card name in code)
    const actor = ctx.actors.get(key), item = actor?.items.find(i => i.type === "action" && is(i.name));
    name = item?.name ?? String(name);
    a.check(`${key} has ${name}`, Boolean(item));
    if (!item) return null;
    await ctx.clearSelection();
    await ctx.select(key);
    for (const [i, t] of targets.entries()) await ctx.target(t, { releaseOthers: i === 0 });
    const { useAction } = await import("./actions.mjs");
    return openRoll(ctx, a, `${key}'s ${name}`, () => useAction(actor, item, { noHandle: true, ...opts }));   // noHandle: no Release question first
  }
  /** A chip's roll window (inline.mjs handleInline), stamped with the Action it sits on (its name for the rules), chipCtx as the card passes it. */
  async function chipWindow(ctx, a, kind, inner, item, chipCtx = {}) {
    const IN = await import("./inline.mjs");
    const cfg = item ? IN.stampChip(kind, IN.parseInline(kind, inner), item) : IN.parseInline(kind, inner);
    return openRoll(ctx, a, `${item?.name ?? kind} (${inner})`, () => IN.handleInline(kind, cfg, chipCtx));
  }
  /** A sheet button's roll (actor-sheets.mjs: rollAttr, rollSkill), called as its click does: `this` the sheet, the button's dataset. */
  async function sheetWindow(ctx, a, actor, act, dataset, event = {}) {
    const sheet = actor.sheet, fn = sheet?.constructor?.[act];
    a.check(`${actor.name}'s sheet has ${act}`, typeof fn === "function");
    if (typeof fn !== "function") return null;
    return openRoll(ctx, a, `${actor.name}'s sheet (${Object.values(dataset).join(" ")})`, () => fn.call(sheet, event, { dataset }));
  }
  /** Shake Off's Save chip (@ShakeOff[save], stamped with Shake Off) used by `roller` on `targetKey` (none: on itself). */
  async function shakeOffWindow(ctx, a, roller, targetKey) {
    const actor = ctx.actors.get(roller), item = actor?.items.find(i => i.type === "action" && /^shake off$/i.test(i.name));
    a.check(`${roller} has Shake Off`, Boolean(item));
    if (!item) return null;
    await ctx.clearSelection();
    await ctx.select(roller);
    if (targetKey) await ctx.target(targetKey);
    return chipWindow(ctx, a, "ShakeOff", "save", item, {});
  }
  /** Puts the Lingering condition on `actor` (one); true when Shake Off can see it (condrules.mjs bleedOf). */
  async function lingering(ctx, actor) {
    const ling = await findCompendiumDoc([`${F}.conditions`], "Lingering");
    if (!ling) return false;
    await put(actor, ling);
    const { bleedOf } = await import("./condrules.mjs");
    return [...actor.effects].some(e => !e.disabled && bleedOf(e));
  }
  /** Takes off every worn armor and puts on a compendium armor (a copy, worn). */
  async function wear(actor, name) {
    for (const ar of actor.itemTypes?.armor ?? []) if (ar.system?.worn) await ar.update({ "system.worn": false });
    return give(actor, [PACK_WEAPONS], name, { worn: true });
  }
  function linesBy(r, re) { return (r?.lines ?? []).filter(l => re.test(`${l.name} ${l.where ?? ""}`)); }
  function isOn(l) { return ["on", "less", "fixed"].includes(l?.state); }
  function showLines(r) { return (r?.lines ?? []).map(l => `${l.amount} ${l.name} [${l.state}]`).join(", ").slice(0, 300); }
  /** The Boons a [Melee, Strike] roll of `actor` against `target` gets from Vulnerable (the roll's rules, effects.mjs modifierList). */
  async function strikeBoons(actor, target) {
    const E = await FX();
    return E.modifierList(actor, ["attack", "melee", "strike"], [target]).filter(m => /vulnerable/i.test(m.name ?? "") && m.match !== false).reduce((s, m) => s + (Number(m.boons) || 0), 0);
  }
  /** The staged key of the combatant whose turn it is. */
  function turnKey(ctx) { const tid = ctx.combat?.combatant?.tokenId; return [...ctx.tokens.entries()].find(([, t]) => t?.id === tid)?.[0] ?? ""; }
  /** Ends turns (the GM's next turn) until the next turn of `key` has started (at least one step). */
  async function nextTurnOf(ctx, key, max = 12) {
    if (!ctx.combat) return false;
    for (let i = 0; i < max; i++) { await ctx.combat.nextTurn(); await sleep(500); if (turnKey(ctx) === key) return true; }
    return false;
  }
  async function turnOf(ctx, key) { return turnKey(ctx) === key || nextTurnOf(ctx, key); }
  /** v0.0.808: past the end of `key`'s next turn (a duration in rounds counts down there: Chapter 2, Rounds). */
  async function endTurnOf(ctx, key) {
    if (!(await nextTurnOf(ctx, key))) return false;
    await ctx.combat.nextTurn(); await sleep(500);
    return true;
  }

  /** A damage card's first row applied to a staged token (ccdamage.mjs, as its Apply button), with a factor ("1" full, "0.5" Half). */
  async function applyRow(ctx, a, tokKey, actor, comps, what, factor = "1") {
    const CD = await import("./ccdamage.mjs");
    const tok = ctx.tokens.get(tokKey);
    const msg = await CD.postCcDamage({ title: "Auto test damage", originUuid: actor.uuid, groups: [{ tier: 0, comps }], targets: [{ uuid: tok?.uuid ?? actor.uuid, name: actor.name, tier: 0 }] });
    if (!msg) { a.check(`${what}: the damage card posts`, false); return null; }
    ctx.onCleanup(async () => { try { await msg.delete(); } catch (e) { /* gone */ } });
    const kind = msg.getFlag(F, "ccDmg")?.rows?.[0]?.applied ? "ccAdjust" : "ccApply";   // Apply on its own (the world setting): adjust it
    await CD.ccDamageClick(kind, { dataset: { row: "0", factor } }, msg);
    await sleep(250);
    const r = game.messages.get(msg.id)?.getFlag(F, "ccDmg")?.rows?.[0];
    if (!r?.applied) { a.check(`${what}: applied`, false); return null; }
    return { took: { B: Number(r.applied.took?.B) || 0, M: Number(r.applied.took?.M) || 0 }, mods: r.applied.mods ?? [] };
  }

  /* ---- Halving: a damage card's row applied with Half */
  async function noGuard(actor) { await actor.update({ "system.guard": 0, "system.reduceNext": 0 }); await sleep(120); }
  async function halfApply(ctx, a, actor, comps, what) {
    const CD = await import("./ccdamage.mjs"), CC = await import("./chatcards.mjs");
    const tok = ctx.tokens.get("Orc Warrior");
    const msg = await CD.postCcDamage({ title: "Auto test damage", originUuid: actor.uuid, groups: [{ tier: 0, comps }], targets: [{ uuid: tok?.uuid ?? actor.uuid, name: actor.name, tier: 0 }] });
    if (!msg) { a.check(`${what}: the damage card posts`, false); return null; }
    ctx.onCleanup(async () => { try { await msg.delete(); } catch (e) { /* gone */ } });
    const kind = msg.getFlag(F, "ccDmg")?.rows?.[0]?.applied ? "ccAdjust" : "ccApply";   // Apply on its own (the world setting): adjust it to Half
    await CD.ccDamageClick(kind, { dataset: { row: "0", factor: "0.5" } }, msg);
    await sleep(250);
    const m = game.messages.get(msg.id), s = m?.getFlag(F, "ccDmg"), r = s?.rows?.[0];
    if (!r?.applied) { a.check(`${what}: Half applied`, false); return null; }
    const rw = (r.applied.mods ?? []).filter(x => ["resist", "weak", "immune"].includes(x.kind));
    a.check(`${what}: the Orc Warrior has no Resistance or Weakness to it`, !rw.length, rw.map(x => x.label).join(", "));
    const led = CC.ledgerModel(s.groups[r.g].comps, r.applied.mods ?? [], { factor: r.applied.factor ?? 1, took: r.applied.took ?? {} });
    const half = {}, lines = { B: [], M: [] }, labels = { B: [], M: [] };
    for (const b of led) { for (const l of b.lines) { lines[b.pool].push(l.v); labels[b.pool].push(l.label); if (l.label === "Half") half[b.pool] = l.v; } }
    return { took: { B: Number(r.applied.took?.B) || 0, M: Number(r.applied.took?.M) || 0 }, half, lines, labels, html: m.content ?? "" };
  }
  return { PACK_WEAPONS, SB, FX, madeEffect, put, instancesOf, give, wornArmor, breakdowns, rowNames, hasRow, speedOf, modelText, moveTo, p1bStage, p1bShared, p1bDoomed, liveCheckWindow, openChip, rollFrom, rollChip, splitRows, sumOf, cardRows, dieValue, RDcOf, rollWindows, openRoll, readRoll, closeRoll, useFrom, useWindow, chipWindow, sheetWindow, shakeOffWindow, lingering, wear, linesBy, isOn, showLines, strikeBoons, turnKey, nextTurnOf, turnOf, endTurnOf, applyRow, noGuard, halfApply };
}

/** The recipes; h: checkauto.mjs's helpers { sleep, waitFor, findCompendiumDoc }. */
export function moreRecipes(h) {
  const { sleep, waitFor, findCompendiumDoc } = h;
  const { PACK_WEAPONS, SB, madeEffect, put, instancesOf, give, wornArmor, breakdowns, rowNames, hasRow, speedOf, modelText, moveTo, p1bStage, p1bShared, p1bDoomed, openChip, rollFrom, rollChip, splitRows, sumOf, cardRows, dieValue, RDcOf, closeRoll, useFrom, useWindow, chipWindow, sheetWindow, shakeOffWindow, lingering, wear, linesBy, isOn, showLines, strikeBoons, turnKey, nextTurnOf, turnOf, endTurnOf, applyRow, noGuard, halfApply } = recipeHelpers(h);
  return {
    "armor-new-world": {
      mode: "auto",
      summary: "Reads the Armor compendium (17, each with its Flavor and Passive), the pregens' worn armor, and that the 4 armor Reactions are gone",
      async run(ctx, a) {
        const pack = game.packs.get(PACK_WEAPONS);
        a.check("The weapons compendium is there", Boolean(pack));
        if (!pack) return;
        const armors = (await pack.getDocuments()).filter(d => d.type === "armor");
        a.equal("Armors in the compendium", armors.length, 17);
        const bad = armors.filter(d => !/<i>[^<]+<\/i>/.test(d.system?.description ?? "") || !/Passive:/.test(d.system?.description ?? ""));
        a.check("Each armor has its Flavor line and \"Category. Passive: …\"", !bad.length, bad.map(d => d.name).join(", "));
        for (const d of armors.slice(0, 17)) {
          await d.sheet.render({ force: true });
          const el = await waitFor(() => d.sheet?.element, { timeout: 1500 });
          const ok = /Passive:/.test(el?.textContent ?? "");
          try { await d.sheet.close(); } catch (e) { /* ok */ }
          if (!ok) { a.check(`${d.name}'s sheet shows its Passive`, false); break; }
        }
        const want = { "Aveline (level 1)": "Field Harness", "Durgan (level 1)": "Almain Rivet", "Tobin (level 1)": "Almain Rivet", "Sylwen (level 1)": "Buff Coat", "Kaela (level 1)": "Buff Coat" };
        const gone = ["Drop & Absorb", "Slip Aside", "Catch the Blade", "Steel Rebound"];
        for (const [pc, armor] of Object.entries(want)) {
          const src = await findCompendiumDoc([`${F}.pcs`], pc);
          a.check(`${pc} is in the compendium`, Boolean(src));
          if (!src) continue;
          a.equal(`${pc} wears`, wornArmor(src)?.name ?? "(none)", armor);
          const left = [...src.items].filter(i => gone.includes(i.name)).map(i => i.name);
          a.check(`${pc} has no armor Reaction`, !left.length, left.join(", "));
        }
        const actions = game.packs.get(`${F}.actions`);
        const idx = actions ? await actions.getIndex() : [];
        const still = [...idx].filter(e => gone.includes(e.name)).map(e => e.name);
        a.check("The Actions compendium has no armor Reaction", !still.length, still.join(", "));
      }
    },

    "armor-buff-coat": {
      mode: "auto",
      summary: "Sylwen (Buff Coat) far from the Orc Warrior, then adjacent: Speed 1 higher with a Buff Coat line, then back",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: syl } = await ctx.spawn("Sylwen (level 1)", { col: 0, row: 0 });
        await ctx.spawn("Orc Warrior", { col: 5, row: 0 });
        await ctx.startCombat();
        a.equal("Sylwen wears", wornArmor(syl)?.name ?? "(none)", "Buff Coat");
        await sleep(300);
        const far = (await breakdowns(syl)).speed;
        a.equal("Far: Speed is the base + 1", far.total, Number(syl.system.speed) + 1);
        a.check("Far: the breakdown lists Buff Coat", hasRow(far, /buff coat/i), rowNames(far).join(", "));
        await moveTo(ctx, "Sylwen (level 1)", 4, 0);
        await waitFor(() => speedOf(syl) === Number(syl.system.speed), { timeout: 2000 });
        const near = (await breakdowns(syl)).speed;
        a.equal("Engaged: Speed back to the base", near.total, Number(syl.system.speed));
        a.check("Engaged: no Buff Coat line", !hasRow(near, /buff coat/i), rowNames(near).join(", "));
      }
    },

    "armor-field-harness": {
      mode: "auto",
      summary: "Aveline's Steadiness with the Field Harness worn (+1, a Field Harness line) and taken off (back)",
      async run(ctx, a) {
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
        const armor = wornArmor(ave);
        a.equal("Aveline wears", armor?.name ?? "(none)", "Field Harness");
        if (!armor) return;
        const on = (await breakdowns(ave)).steady;
        a.check("Worn: the breakdown lists Field Harness", hasRow(on, /field harness/i), rowNames(on).join(", "));
        await armor.update({ "system.worn": false });
        await sleep(150);
        const off = (await breakdowns(ave)).steady;
        a.equal("Off: Steadiness 1 lower", off.total, on.total - 1);
        a.check("Off: no Field Harness line", !hasRow(off, /field harness/i), rowNames(off).join(", "));
      }
    },

    "armor-maximilian": {
      mode: "auto",
      summary: "Durgan in the Maximilian Harness with a two-handed weapon: the Fists are offered and threaten; without it, no Fists",
      async run(ctx, a) {
        const { actor: dur } = await ctx.spawn("Durgan (level 1)", { placeToken: false });
        const FI = await import("./fists.mjs");
        for (const w of dur.itemTypes.weapon ?? []) if (w.system?.wielded && !FI.isFists(w)) await w.update({ "system.wielded": false });
        for (const ar of dur.itemTypes.armor ?? []) if (ar.system?.worn) await ar.update({ "system.worn": false });
        const axe = await give(dur, [PACK_WEAPONS], "Mattock", { wielded: true });
        const max = await give(dur, [PACK_WEAPONS], "Maximilian Harness", { worn: true });
        a.check("Durgan holds a Mattock (two-handed)", Boolean(axe?.system?.wielded));
        a.check("Durgan wears the Maximilian Harness", Boolean(max?.system?.worn));
        if (!axe || !max) return;
        a.check("Both hands are full", !FI.hasFreeHand(dur));
        const basic = dur.items.find(i => i.type === "action" && /^basic attack$/i.test(i.name));
        a.check("Durgan has Basic Attack", Boolean(basic));
        const fists = FI.fistsOf(dur);
        a.check("Durgan has Fists", Boolean(fists));
        a.check("Worn: the Fists can be used", FI.fistsUsable(dur));
        if (basic) a.check("Worn: Basic Attack offers the Fists", FI.weaponCandidates(dur, basic).some(w => FI.isFists(w)));
        if (fists) a.check("Worn: the Fists threaten (they flank)", FI.weaponThreatens(dur, fists));
        await max.update({ "system.worn": false });
        await sleep(150);
        a.check("Off: the Fists can't be used", !FI.fistsUsable(dur));
        if (basic) a.check("Off: Basic Attack doesn't offer the Fists", !FI.weaponCandidates(dur, basic).some(w => FI.isFists(w)));
      }
    },

    "p2-armor-on-off": {
      mode: "auto",
      summary: "Aveline's Field Harness off (AD 2 lower with No armor, Speed 1 higher) and on (back); its sheet lists Heavy's drawbacks",
      async run(ctx, a) {
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
        const armor = wornArmor(ave);
        a.equal("Aveline wears", armor?.name ?? "(none)", "Field Harness");
        if (!armor) return;
        const on = await breakdowns(ave);
        await armor.update({ "system.worn": false });
        await sleep(150);
        const off = await breakdowns(ave);
        a.equal("Off: Armor Defense 2 lower", off.ad.total, on.ad.total - 2);
        a.check("Off: the AD breakdown lists No armor", hasRow(off.ad, /no armor/i), rowNames(off.ad).join(", "));
        a.equal("Off: Speed 1 higher", off.speed.total, on.speed.total + 1);
        await armor.update({ "system.worn": true });
        await sleep(150);
        const back = await breakdowns(ave);
        a.equal("On again: Armor Defense back", back.ad.total, on.ad.total);
        a.equal("On again: Speed back", back.speed.total, on.speed.total);
        const el = await ctx.openSheet(armor);
        const txt = el?.textContent ?? "";
        const missing = ["Bulky", "Draining", "Noisy", "Stiff", "Heavy armor"].filter(w => !txt.includes(w));
        a.check("The armor's sheet lists Bulky, Draining, Noisy, Stiff and Heavy armor", !missing.length, missing.length ? `missing ${missing.join(", ")}` : "");
      }
    },

    "p2-category-change": {
      mode: "auto",
      summary: "Aveline's Field Harness set to Medium (Draining and Noisy only, Speed +1), then back to Heavy",
      async run(ctx, a) {
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
        const armor = wornArmor(ave);
        a.equal("Aveline wears", armor?.name ?? "(none)", "Field Harness");
        if (!armor) return;
        const { categorySources } = await import("./passives.mjs");
        const names = () => categorySources(ave).map(s => String(s.name ?? ""));
        const sp0 = speedOf(ave);
        await armor.update({ "system.category": "medium" });
        await sleep(150);
        const med = names();
        a.check("Medium: the drawbacks are Draining and Noisy", med.includes("Draining") && med.includes("Noisy") && !med.includes("Bulky") && !med.includes("Stiff"), med.join(", "));
        a.equal("Medium: Speed 1 higher", speedOf(ave), sp0 + 1);
        const el = await ctx.openSheet(armor);
        const txt = el?.textContent ?? "";
        a.check("Medium: the sheet's lines name Draining and Noisy, not Bulky", txt.includes("Draining") && txt.includes("Noisy") && !txt.includes("Bulky"));
        await armor.update({ "system.category": "heavy" });
        await sleep(150);
        const hv = names();
        a.check("Heavy again: Bulky, Draining, Noisy, Stiff", ["Bulky", "Draining", "Noisy", "Stiff"].every(n => hv.includes(n)), hv.join(", "));
        a.equal("Heavy again: Speed back", speedOf(ave), sp0);
      }
    },

    "stack-bulky-penalty": {
      mode: "auto",
      summary: "Aveline (Bulky) with a hand-made Speed −1 bonus: 1 lower than before, 2 lower than with no armor; both lines in the breakdown",
      async run(ctx, a) {
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
        const sp0 = speedOf(ave);
        const fx = await madeEffect(ctx, "Leaden Boots", [{ ruleType: "stats", stat: "speed", amount: -1, countsAs: "bonus" }]);
        await put(ave, fx);
        const bd = (await breakdowns(ave)).speed;
        a.equal("With the Effect: Speed 1 lower", bd.total, sp0 - 1);
        a.check("The breakdown lists Bulky and the Effect", hasRow(bd, /bulky/i) && hasRow(bd, /leaden boots/i), rowNames(bd).join(", "));
        // v0.0.796 (Lucas's report of v0.0.795: the check compared with no armor while the Effect was still on): no armor and no Effect
        const armor = wornArmor(ave);
        if (armor) {
          for (const e of instancesOf(ave, fx)) await e.delete();
          await armor.update({ "system.worn": false });
          await sleep(150);
          a.equal("2 lower than with no armor and no Effect", bd.total, speedOf(ave) - 2);
        }
      }
    },

    "stack-support-limit": {
      mode: "auto",
      summary: "Aveline: two different +1 AD bonuses add (+2); three named Support stop at +2 with a \"limit of 2 (Support)\" line",
      async run(ctx, a) {
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
        const ad0 = (await breakdowns(ave)).ad.total;
        const plus = named => [{ ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus", ...(named ? { named } : {}) }];
        const one = await madeEffect(ctx, "Firm Footing", plus(""));
        const two = await madeEffect(ctx, "Steel Nerve", plus(""));
        await put(ave, one); await put(ave, two);
        a.equal("Two different bonuses: AD +2", (await breakdowns(ave)).ad.total, ad0 + 2);
        for (const e of [...ave.effects].filter(x => [one.uuid, two.uuid].includes(x.getFlag(F, "effectUuid")))) await e.delete();
        await sleep(120);
        const s1 = await madeEffect(ctx, "Cover Me", plus("support"));
        const s2 = await madeEffect(ctx, "Shoulder In", plus("support"));
        const s3 = await madeEffect(ctx, "Hold Fast", plus("support"));
        await put(ave, s1); await put(ave, s2); await put(ave, s3);
        const bd = (await breakdowns(ave)).ad;
        a.equal("Three Support: still AD +2", bd.total, ad0 + 2);
        a.check("The breakdown has \"limit of 2 (Support)\"", hasRow(bd, /limit of 2 \(support\)/i), rowNames(bd).join(", "));
      }
    },

    "stack-cap-4": {
      mode: "auto",
      summary: "Tobin with five different +1 AD bonuses: AD +4 and an \"at most 4\" line",
      async run(ctx, a) {
        const { actor: tob } = await ctx.spawn("Tobin (level 1)", { placeToken: false });
        const ad0 = (await breakdowns(tob)).ad.total;
        for (const n of ["Quick Feet", "Duck", "Weave", "Lean Back", "Sidestep"]) {
          await put(tob, await madeEffect(ctx, n, [{ ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus" }]));
        }
        const bd = (await breakdowns(tob)).ad;
        a.equal("AD rises by 4, not 5", bd.total, ad0 + 4);
        a.check("The breakdown has \"at most 4\"", hasRow(bd, /at most 4/i), rowNames(bd).join(", "));
      }
    },

    "stack-two-hindered": {
      mode: "auto",
      summary: "The Orc Warrior Hindered by Kaela and by Tobin, plus a hand-made \"Speed becomes floor(speed/2)\": halved once",
      async run(ctx, a) {
        const { actor: orc } = await ctx.spawn("Orc Warrior", { placeToken: false });
        const { actor: kae } = await ctx.spawn("Kaela (level 1)", { placeToken: false });
        const { actor: tob } = await ctx.spawn("Tobin (level 1)", { placeToken: false });
        const hindered = await findCompendiumDoc([`${F}.conditions`], "Hindered");
        a.check("Hindered is in the Conditions compendium", Boolean(hindered));
        if (!hindered) return;
        await put(orc, hindered, kae);
        await put(orc, hindered, tob);
        await put(orc, await madeEffect(ctx, "Mired", [{ ruleType: "stats", stat: "speed", amount: "floor(speed/2)", countsAs: "setTo" }]));
        const base = Number(orc.system.speed) || 0;
        a.equal("Its Speed is halved once", speedOf(orc), Math.floor(base / 2));
      }
    },

    "stack-daunted-source": {
      mode: "auto",
      summary: "Tobin made Daunted by the Grave Wisp, then by the Ogre Chieftain: one Daunted, the Ogre Chieftain's",
      async run(ctx, a) {
        const { actor: tob } = await ctx.spawn("Tobin (level 1)", { placeToken: false });
        const { actor: wisp } = await ctx.spawn("Grave Wisp", { placeToken: false });
        const { actor: ogre } = await ctx.spawn("Ogre Chieftain", { placeToken: false });
        const daunted = await findCompendiumDoc([`${F}.conditions`], "Daunted");
        a.check("Daunted is in the Conditions compendium", Boolean(daunted));
        if (!daunted) return;
        await put(tob, daunted, wisp);
        await put(tob, daunted, ogre);
        const list = instancesOf(tob, daunted);
        a.equal("One Daunted", list.length, 1);
        a.equal("It is the Ogre Chieftain's", list[0]?.origin ?? "", ogre.uuid);
      }
    },

    "audit-guard-renew": {
      mode: "auto",
      summary: "Kaela's hand-made \"Guard 5\" Effect, 3 damage (Guard 2), the same Effect again: Guard 5, one Effect",
      async run(ctx, a) {
        const { actor: kae } = await ctx.spawn("Kaela (level 1)", { placeToken: false });
        const fx = await madeEffect(ctx, "Warding Ash", [{ ruleType: "stats", stat: "guard", amount: 5 }]);
        const over = { duration: { until: "rounds", rounds: 3 } };
        await put(kae, fx, kae, over);
        a.equal("Guard 5", Number(kae.system.guard) || 0, 5);
        const { dealDamageEx } = await import("./damage.mjs");
        await dealDamageEx(kae, [{ pool: "B", total: 3, subtype: "Bl" }]);
        await sleep(200);
        a.equal("After 3 damage: Guard 2", Number(kae.system.guard) || 0, 2);
        await put(kae, fx, kae, over);
        a.equal("Again: Guard 5, not 2", Number(kae.system.guard) || 0, 5);
        a.equal("One Effect", instancesOf(kae, fx).length, 1);
      }
    },

    "rules-climb": {
      mode: "auto",
      summary: "Sylwen's Climb card: \"Athletics Check: Body or Instinct vs. DC 13\" and its three Tiers; nothing moves the token",
      async run(ctx, a) {
        const { actor: syl } = await ctx.spawn("Sylwen (level 1)", { placeToken: false });
        const climb = syl.items.find(i => i.type === "action" && /^climb$/i.test(i.name));
        a.check("Sylwen has Climb in her Basic Actions", Boolean(climb));
        if (!climb) return;
        const { cardModel } = await import("./cardmodel.mjs");
        const txt = modelText(cardModel(climb, { actor: syl }));
        a.check("The roll line reads Athletics Check: Body or Instinct vs. DC 13", /Athletics Check/.test(txt) && /Body or Instinct/.test(txt) && /DC 13/.test(txt));
        for (const t of ["You don't move.", "You Climb 2 squares.", "You Climb up to your Speed."]) a.check(`A Tier reads "${t}"`, txt.includes(t));
        a.check("No Tier moves the token by itself", !/@Move\[/.test(JSON.stringify(climb.system.versions ?? [])));
      }
    },

    "merge-party1-open": {
      mode: "auto",
      summary: "Tirza and Ragde open with their class (Witch, Kineticist); Frays of Sleep's bar reads Astral 1 and Thaumaturgy 1",
      async stage(ctx) {
        const { actor } = await ctx.spawn("Tirza (level 1)", { placeToken: false });
        await ctx.spawn("Ragde (level 1)", { placeToken: false });
        await ctx.openSheet(actor);
      },
      async run(ctx, a) {
        for (const [pc, cls] of [["Tirza (level 1)", "Witch"], ["Ragde (level 1)", "Kineticist"]]) {
          let actor = null;
          try { ({ actor } = await ctx.spawn(pc, { placeToken: false })); } catch (e) { a.check(`${pc} imports`, false, e?.message ?? String(e)); continue; }
          a.check(`${pc}'s class is ${cls}`, (actor.itemTypes?.class ?? []).some(c => c.name === cls));
          const el = await ctx.openSheet(actor);
          a.check(`${pc}'s sheet opens`, Boolean(el));
          if (pc.startsWith("Tirza")) {
            const frays = actor.items.find(i => /^frays of sleep$/i.test(i.name));
            a.check("Tirza has Frays of Sleep", Boolean(frays));
            if (frays) {
              // v0.0.796 (Lucas's report of v0.0.795): the bar is the card's (the card opened from the sheet: buildSoloCard), not the sheet's row
              const { buildSoloCard, traitWords } = await import("./actioncard.mjs");
              const html = await buildSoloCard(frays, { actor });
              const bar = html.match(/<div class="ap-title[^"]*">[\s\S]*?<\/div>/)?.[0] ?? "";
              a.check("Frays of Sleep's bar reads Astral 1 • Thaumaturgy 1", /Astral 1 • Thaumaturgy 1/.test(bar), bar.replace(/<[^>]+>/g, " ").trim().slice(0, 120));
              const words = String(traitWords(frays.system.traits ?? []) ?? "").replace(/<[^>]+>/g, " ");
              a.check("No Path or School chip in its traits", !/astral|thaumaturgy/i.test(words), words.trim().slice(0, 120));
            }
          }
        }
      }
    },

    // v0.0.799 (Lucas, 2026-12-16: "Run P1b and the halving tests from the checklist. Automate whichever test you thing its possible to automate"):
    // the P1b window and card are driven the way a click does (the chip's handleInline, the window's own buttons), the halving through the damage
    // card's own Apply (ccDamageClick with Half), each read whole from the window, the card or the damage taken.
    "p1b-window": {
      mode: "auto",
      summary: "Tobin's vs: Check against the Orc Warrior (2 Banes against it) and the Goblin Sneak: The roll, then a row a creature with its Mind DC and sum; no DC field, no Routine; the bar's count",
      stage: ctx => p1bStage(ctx),
      async run(ctx, a) {
        const { orc, gob } = await p1bStage(ctx);
        const { app } = await openChip(ctx, "appeal|vs:mind");
        a.check("The Check window opens", Boolean(app?.element));
        if (!app?.element) return;
        const el = app.element, IN = await import("./inline.mjs");
        a.check("\"The roll\" first, on every creature", /The roll/.test(el.querySelector(".rd-ledger")?.textContent ?? "") && /on every creature/.test(el.querySelector(".rd-ledger")?.textContent ?? ""));
        a.check("Then \"Each creature\"", /Each creature/.test(el.querySelector(".ckm-head")?.textContent ?? ""));
        const rows = splitRows(el);
        a.equal("Rows", rows.map(r => r.name).join(", "), "Orc Warrior, Goblin Sneak");
        for (const [r, act] of [[rows[0], orc], [rows[1], gob]]) if (r) a.equal(`${r.name}'s DC`, r.dc, `Mind DC ${IN.attrDcOf(act, "mind")}`);
        a.check("Each row has its sum", rows.length === 2 && rows.every(r => /[+−-]\s*\d/.test(r.sum)), rows.map(r => r.sum).join(" | "));
        a.check("The 2 Banes only in the Orc Warrior's row", /Auto Ward/.test(rows[0]?.own ?? "") && /(?:▼\s*2|2 Banes)/.test(rows[0]?.own ?? "") && !/Auto Ward/.test(rows[1]?.own ?? ""), rows.map(r => r.own).join(" | "));   // v0.0.801: the row writes them "▼2" 
        a.check("The Ward is not in \"The roll\"", !/Auto Ward/.test(el.querySelector(".rd-ledger")?.textContent ?? ""));
        el.querySelector(`.ckm-row button[data-act="grp"]`)?.click();
        await sleep(250);
        const open = app.element.querySelector(".ckm-row.open");
        a.check("The Orc Warrior's row opens on its line", /Auto Ward/.test(open?.textContent ?? ""), open?.textContent?.trim().slice(0, 160));
        a.check("No DC field", !app.element.querySelector('[data-field="noTargetDc"]'));
        a.check("No Routine", !app.element.querySelector('[data-act="routine"]'));
        a.equal("The bar", (app.element.querySelector(".rd-foot-live")?.textContent ?? "").trim(), "2d12, one roll for 2 creatures");
        await app.close();
      }
    },

    "p1b-card": {
      mode: "auto",
      summary: "Tobin rolls the chip: one card, the dice once, a row for each creature with its own total, Mind DC and Tier; the Orc Warrior's row names the Effect",
      stage: ctx => p1bStage(ctx),
      async run(ctx, a) {
        const { orc, gob } = await p1bStage(ctx);
        const IN = await import("./inline.mjs");
        const card = await rollChip(ctx, a, "appeal|vs:mind");
        if (!card) return;
        a.equal("The dice once", card.querySelectorAll(".cc-shared").length, 1);
        a.equal("Dice shown", card.querySelectorAll(".cc-shared .cc-dg").length, 2);   // v0.0.801: a die, not a face (a 12 explodes into a chain)
        const rows = cardRows(card);
        a.equal("A row a creature", rows.map(r => r.name).join(", ").split(", ").sort().join(", "), "Goblin Sneak, Orc Warrior");
        const o = rows.find(r => r.name === "Orc Warrior"), g = rows.find(r => r.name === "Goblin Sneak");
        if (!o || !g) return;
        a.check("The Orc Warrior: its Mind DC", o.def.includes(`Mind DC ${IN.attrDcOf(orc, "mind")}`), o.def);
        a.check("The Goblin Sneak: its Mind DC", g.def.includes(`Mind DC ${IN.attrDcOf(gob, "mind")}`), g.def);
        a.check("Each its own total", Number.isFinite(o.total) && Number.isFinite(g.total), `${o.total} / ${g.total}`);
        a.check("Each its own Tier", /Tier \d|Critical/.test(o.tier) && /Tier \d|Critical/.test(g.tier), `${o.tier} / ${g.tier}`);
        a.check("The Orc Warrior's row names the Effect, the goblin's doesn't", /Auto Ward/.test(o.panel) && !/Auto Ward/.test(g.panel));
      }
    },

    "p1b-shared": {
      mode: "auto",
      summary: "Goblin Sneak Vulnerable 1, Tobin a \"their rolls, 1 Bane\" Effect: Vulnerable only in the goblin's row; Tobin's Bane in The roll, counted in both sums",
      async stage(ctx) { await p1bShared(ctx); },
      async run(ctx, a) {
        const before = await p1bStage(ctx);
        let { app } = await openChip(ctx, "appeal|vs:mind");
        const sums0 = splitRows(app?.element).map(r => sumOf(r.sum));
        await app?.close();
        await sleep(200);
        await p1bShared(ctx, before);
        ({ app } = await openChip(ctx, "appeal|vs:mind"));
        a.check("The Check window opens", Boolean(app?.element));
        if (!app?.element) return;
        const rows = splitRows(app.element), roll = app.element.querySelector(".rd-ledger")?.textContent ?? "";
        a.check("Vulnerable only in the Goblin Sneak's row", /Vulnerable/.test(rows[1]?.own ?? "") && !/Vulnerable/.test(rows[0]?.own ?? "") && !/Vulnerable/.test(roll), rows.map(r => r.own).join(" | "));
        a.check("Tobin's Bane in \"The roll\", in no row", /Auto Weariness/.test(roll) && !rows.some(r => /Auto Weariness/.test(r.own)));
        const sums1 = rows.map(r => sumOf(r.sum));
        a.equal("The Orc Warrior's sum: 1 lower (the Bane)", sums1[0] - sums0[0], -1);
        a.equal("The Goblin Sneak's sum: the same (Vulnerable's Boon and the Bane cancel)", sums1[1] - sums0[1], 0);
        await app.close();
      }
    },

    "p1b-remove": {
      mode: "auto",
      summary: "Tobin: × on the Goblin Sneak's row (1 creature); target the Ogre Chieftain too and press Target (3 rows, each its lines); every row out: Roll is off",
      stage: ctx => p1bStage(ctx),
      async run(ctx, a) {
        await p1bStage(ctx);
        await ctx.spawn("Ogre Chieftain", { col: 3, row: 2 });
        const { app } = await openChip(ctx, "appeal|vs:mind");
        a.check("The Check window opens", Boolean(app?.element));
        if (!app?.element) return;
        const gobRm = [...app.element.querySelectorAll('[data-act="rmc"]')].find(b => /Goblin Sneak/.test(b.getAttribute("aria-label") ?? ""));
        gobRm?.click();
        await sleep(250);
        a.equal("The Goblin Sneak leaves", splitRows(app.element).map(r => r.name).join(", "), "Orc Warrior");
        a.equal("The bar", (app.element.querySelector(".rd-foot-live")?.textContent ?? "").trim(), "2d12, one roll for 1 creature");
        await ctx.target("Ogre Chieftain", { releaseOthers: false });
        await ctx.target("Goblin Sneak", { releaseOthers: false });
        app.element.querySelector('[data-act="targetmode"]')?.click();
        await sleep(400);
        const rows = splitRows(app.element);
        a.equal("Target brings back every targeted creature", rows.map(r => r.name).sort().join(", "), "Goblin Sneak, Ogre Chieftain, Orc Warrior");
        a.check("Each with its own lines (the Ward only on the Orc Warrior)", /Auto Ward/.test(rows.find(r => r.name === "Orc Warrior")?.own ?? "") && !rows.filter(r => r.name !== "Orc Warrior").some(r => /Auto Ward/.test(r.own)), rows.map(r => r.own).join(" | "));
        for (let i = 0; i < 4 && app.element.querySelector('[data-act="rmc"]'); i++) { app.element.querySelector('[data-act="rmc"]').click(); await sleep(250); }
        a.check("Every row out: Roll is off", app.element.querySelector('[data-act="roll"]')?.disabled === true);
        await app.close();
      }
    },

    "p1b-doomed": {
      mode: "auto",
      summary: "Tobin vs the Grave Wisp (rolls against it Doomed) and the Orc Warrior: three dice; the Wisp's row keeps the two lowest, the Orc Warrior's the first two",
      async stage(ctx) { await p1bDoomed(ctx); },
      async run(ctx, a) {
        await p1bDoomed(ctx);
        const card = await rollChip(ctx, a, "appeal|vs:mind");
        if (!card) return;
        const dice = [...card.querySelectorAll(".cc-shared .cc-dg")].map(g => dieValue([...g.querySelectorAll(".cc-die")].map(d => d.textContent)));   // v0.0.801: a die is its chain (a 12 explodes)
        a.equal("Three dice on the card", dice.length, 3);
        const rows = cardRows(card), w = rows.find(r => r.name === "Grave Wisp"), o = rows.find(r => r.name === "Orc Warrior");
        a.check("A row for each", Boolean(w && o), rows.map(r => r.name).join(", "));
        if (!w || !o || dice.length !== 3) return;
        const low = [...dice].sort((x, y) => x - y).slice(0, 2).join(",");
        a.equal("The Grave Wisp's row keeps the two lowest", [...w.kept].sort((x, y) => x - y).join(","), low);
        a.equal("The Orc Warrior's row keeps the first two", o.kept.join(","), dice.slice(0, 2).join(","));
      }
    },

    "p1b-unchanged": {
      mode: "auto",
      summary: "A dc:targets chip against two (one DC, the highest; \"A second creature\" 1 Bane; one Tier) and Aveline's vs: chip against one (the one-creature window, its DC field)",
      async stage(ctx) { await p1bStage(ctx, "Sylwen (level 1)"); },
      async run(ctx, a) {
        const { orc, gob } = await p1bStage(ctx, "Sylwen (level 1)", { ward: false });
        const IN = await import("./inline.mjs");
        let { app } = await openChip(ctx, "appeal|dc:targets");
        a.check("Sylwen's dc:targets window opens", Boolean(app?.element));
        if (app?.element) {
          a.check("Not split: no row a creature", !app.element.querySelector(".ckm-row"));
          a.check("No Bane for the second creature", !/A second creature|more creatures/.test(app.element.textContent));   // v0.0.801: the Bane is gone (book 2026-12-15)
          const hi = Math.max(IN.attrDcOf(orc, "appeal"), IN.attrDcOf(gob, "appeal"));
          a.equal("One DC, the highest", RDcOf(app), hi);
          const card = await rollFrom(ctx, app);
          a.equal("One Tier on the card", card ? card.querySelectorAll(".cc-pill").length : -1, 1);
        }
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { col: 0, row: 3 });
        await ctx.clearSelection();
        await ctx.select("Aveline (level 1)");
        await ctx.target("Orc Warrior");
        ({ app } = await openChip(ctx, "appeal|vs:mind"));
        a.check("Aveline's vs: window opens", Boolean(app?.element && ave));
        if (!app?.element) return;
        a.check("The one-creature window: no row a creature", !app.element.querySelector(".ckm-row"));
        a.check("Its DC field", Boolean(app.element.querySelector('[data-field="noTargetDc"]')));
        a.equal("The DC is the Orc Warrior's Mind DC", RDcOf(app), IN.attrDcOf(orc, "mind"));
        await app.close();
      }
    },

    "ch1-half-pools": {
      mode: "auto",
      summary: "Orc Warrior: [V] 3 Sl + [R] 3 Sl, Half: 2 Vigor and 1 Resolve; [V] 2 Fi + [R] 5 Fi, Half: 1 Vigor and 3 Resolve; the breakdown's Half lines the same",
      async stage(ctx) { await ctx.spawn("Orc Warrior", { col: 1, row: 0 }); },
      async run(ctx, a) {
        const { actor } = await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
        await noGuard(actor);
        for (const [comps, want, half] of [
          [[{ pool: "B", sub: "Sl", total: 3 }, { pool: "M", sub: "Sl", total: 3 }], { B: 2, M: 1 }, { B: "−1", M: "−2" }],
          [[{ pool: "B", sub: "Fi", total: 2 }, { pool: "M", sub: "Fi", total: 5 }], { B: 1, M: 3 }, { B: "−1", M: "−2" }]]) {
          const w = comps.map(c => `[${c.pool === "B" ? "V" : "R"}] ${c.total} ${c.sub}`).join(" + ");
          const out = await halfApply(ctx, a, actor, comps, w);
          if (!out) continue;
          a.equal(`${w}, Half: Vigor`, out.took.B, want.B);
          a.equal(`${w}, Half: Resolve`, out.took.M, want.M);
          for (const p of ["B", "M"]) a.equal(`${w}: the ${p === "B" ? "Vigor" : "Resolve"} Half line`, out.half[p] ?? "(none)", half[p]);
        }
      }
    },

    "ch1-half-subtype": {
      mode: "auto",
      summary: "Orc Warrior: [V] 7 Sl + [V] 3 Fi, Half: takes 6 (4 + 2); the breakdown keeps the full lines and adds \"Half −4\" after Resistance and Weakness, before Guard",
      async stage(ctx) { await ctx.spawn("Orc Warrior", { col: 1, row: 0 }); },
      async run(ctx, a) {
        const { actor } = await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
        await noGuard(actor);
        const comps = [{ pool: "B", sub: "Sl", total: 7 }, { pool: "B", sub: "Fi", total: 3 }];
        const out = await halfApply(ctx, a, actor, comps, "[V] 7 Sl + [V] 3 Fi");
        if (out) {
          a.equal("It takes 6", out.took.B + out.took.M, 6);
          a.equal("The full lines, then Half", out.lines.B.join(" | "), "7 | 3 | −4");
          a.check("The card's breakdown shows the Half line", /Half/.test(out.html));
        }
        await ctx.grantGuard(actor, 2);
        await sleep(200);
        const g = await halfApply(ctx, a, actor, comps, "the same with Guard 2");
        if (g) {
          const labels = g.labels.B, iH = labels.indexOf("Half"), iG = labels.findIndex(l => /guard/i.test(l));
          a.check("Half comes before Guard", iH >= 0 && iG > iH, labels.join(" | "));
          a.equal("With Guard 2 it takes 4", g.took.B + g.took.M, 4);
        }
      }
    },

    "ch1-item-bb": {
      mode: "auto",
      summary: "The rule's name select offers Item; Sylwen with three \"1 Boon (Item)\" Effects rolls against the Goblin Sneak: 2 Boons count, \"3 Boons (Item), 2 count\"",
      async stage(ctx) { await ctx.spawn("Sylwen (level 1)", { col: 0, row: 0 }); await ctx.spawn("Goblin Sneak", { col: 2, row: 0 }); },
      async run(ctx, a) {
        const { FIELDS } = await import("./fxsheet.mjs");
        const html = FIELDS.rolls.boonsAndBanes({ boonsAndBanes: { boons: 1, named: "item" } }, {});
        a.check("The rule's name select offers Item (and it is on)", /data-f="boonsAndBanes\.named" data-v="item" class="on"/.test(html));
        const { actor: syl } = await ctx.spawn("Sylwen (level 1)", { col: 0, row: 0 });
        const { actor: gob } = await ctx.spawn("Goblin Sneak", { col: 2, row: 0 });
        for (const n of ["Auto Charm", "Auto Token", "Auto Trinket"]) await put(syl, await madeEffect(ctx, n, [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1, named: "item" } }]));
        const E = await import("./effects.mjs"), { bbCount } = await import("./calc.mjs"), { bbNotes } = await import("./rolldlg.mjs");
        const list = E.modifierList(syl, ["attack", "melee", "strike"], [gob]).filter(m => /^Auto (Charm|Token|Trinket)$/.test(m.name ?? ""));
        a.equal("Each of the three counts on her attack", list.length, 3);
        const res = E.resolveModifiers(syl, list.map(m => m.id));
        a.check("Each is named Item", res.sources.filter(s => /^Auto /.test(s.name)).every(s => s.bb === "item"), JSON.stringify(res.sources));
        const n = bbCount(res.sources);
        a.equal("The roll counts 2 Boons", n.boons, 2);
        const t = { boons: n.boons, banes: n.banes, capped: Object.entries(n.groups).filter(([, g]) => g.boons > 2).map(([k, g]) => ({ name: "Item", side: "Boons", raw: g.boons, kept: g.keptBoons, k })) };
        a.check("The note: \"3 Boons (Item), 2 count\"", bbNotes(t).includes("3 Boons (Item), 2 count"), bbNotes(t).join(" | "));
      }
    },

    // v0.0.807 (Lucas: "Write the recipes"; archive/foundry-plans/checklist-triage.md, AUTOMATE "easy*"): the roll and Save windows are opened as the selected token
    // (an Action's use, a chip, a sheet's button), read from their own model (openRoll below) and closed without rolling
    "armor-almain": {
      mode: "auto",
      summary: "Durgan (Almain Rivet) between the Orc Warrior and the Goblin Sneak: the Orc's Basic Attack lists Flanking and Almain Rivet, they cancel; the goblin away: Almain Rivet n/a, no Flanking",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: dur } = await ctx.spawn("Durgan (level 1)", { col: 0, row: 0 });
        await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
        await ctx.spawn("Goblin Sneak", { col: -1, row: 0 });
        a.equal("Durgan wears", wornArmor(dur)?.name ?? "(none)", "Almain Rivet");
        let r = await useWindow(ctx, a, "Orc Warrior", "Basic Attack", ["Durgan (level 1)"]);
        if (r) {
          const fl = linesBy(r, /flanking/i).find(isOn), ar = linesBy(r, /almain rivet/i).find(isOn);
          a.check("Flanked: the flank's Boon is on", Boolean(fl), showLines(r));
          a.check("Flanked: Almain Rivet, 1 Bane (Field), is on", ar?.amount === "▼1", showLines(r));
          a.check("They cancel: 1 Boon and 1 Bane, each counted whole", fl?.amount === "▲1" && ar?.amount === "▼1" && fl.state !== "less" && ar.state !== "less", `${fl?.amount} ${fl?.state} / ${ar?.amount} ${ar?.state}`);
          await closeRoll(r);
        }
        await moveTo(ctx, "Goblin Sneak", -1, 4);
        r = await useWindow(ctx, a, "Orc Warrior", "Basic Attack", ["Durgan (level 1)"]);
        if (!r) return;
        a.check("Not flanked: Almain Rivet is n/a", linesBy(r, /almain rivet/i).some(l => l.state === "na"), showLines(r));
        a.check("Not flanked: no Flanking Boon", !linesBy(r, /flanking/i).some(isOn), showLines(r));
        await closeRoll(r);
      }
    },

    "armor-foot-combat": {
      mode: "auto",
      summary: "Aveline in the Foot Combat Harness: the Goblin Sneak's Grab refused by its Requirements when she counts too big, the Orc's Shove lists 1 Bane; Durgan's Grab gets neither",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { col: 0, row: 0 });
        const { actor: gob } = await ctx.spawn("Goblin Sneak", { col: 1, row: 0 });
        await ctx.spawn("Orc Warrior", { col: -1, row: 0 });
        const { actor: dur } = await ctx.spawn("Durgan (level 1)", { col: 0, row: 1 });
        const fch = await wear(ave, "Foot Combat Harness");
        a.check("Aveline wears the Foot Combat Harness", Boolean(fch?.system?.worn));
        if (!fch) return;
        const { sizeRankAgainst } = await import("./rulequery.mjs");
        const grabWarn = r => (r?.warns ?? []).some(w => /can't use Grab/i.test(w));
        // the Requirement: "The target's SR is at most 1 higher than yours" (config.mjs requirementProblem), her Size Rank against this user
        const tooBig = who => sizeRankAgainst(ave, who, ["appeal", "body", "handle"], { name: "grab", basicKey: "grab" }) > (Number(who.system?.size ?? 3) || 3) + 1;
        let r = await useWindow(ctx, a, "Goblin Sneak", "Grab", ["Aveline (level 1)"]);
        if (r) {
          a.check(tooBig(gob) ? "The goblin's Grab: refused by its Requirements (she counts as too big)" : "The goblin's Grab: she doesn't count as too big, no refusal", grabWarn(r) === tooBig(gob), r.warns.join(" | "));
          await closeRoll(r);
        }
        r = await useWindow(ctx, a, "Orc Warrior", "Shove", ["Aveline (level 1)"]);
        if (r) {
          a.check("The Orc's Shove lists Foot Combat Harness, 1 Bane", linesBy(r, /foot combat harness/i).some(l => isOn(l) && l.amount === "▼1"), showLines(r));
          a.check("The Orc's Shove: not refused", !(r.warns ?? []).some(w => /can't use Shove/i.test(w)), r.warns.join(" | "));
          await closeRoll(r);
        }
        r = await useWindow(ctx, a, "Durgan (level 1)", "Grab", ["Aveline (level 1)"]);
        if (!r) return;
        a.check("An ally's Grab: no Foot Combat Harness Bane", !linesBy(r, /foot combat harness/i).some(isOn), showLines(r));
        a.check("An ally's Grab: no refusal", !grabWarn(r) && !tooBig(dur), r.warns.join(" | "));
        await closeRoll(r);
      }
    },

    "rules-climb-athletics": {
      mode: "auto",
      summary: "Aveline with Athletics 2 uses Climb: an Athletics Check with her Attribute + 2 and 1 Bane from Stiff; without the armor, no Bane",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { col: 0, row: 0 });
        await ave.update({ "system.skills.athletics": 2 });
        await sleep(150);
        let r = await useWindow(ctx, a, "Aveline (level 1)", "Climb");
        if (r) {
          const name = String(r.roll?.name ?? ""), key = /instinct/i.test(name) ? "instinct" : "body";
          a.check("The roll is an Athletics Check (Body or Instinct)", /Athletics/.test(name) && /Body|Instinct/.test(name), name);
          a.equal("Its Modifier: her Attribute + 2", Number(r.roll?.mod), (Number(ave.system.attributes?.[key]) || 0) + 2);
          a.check("1 Bane from Stiff (Field Harness)", r.lines.some(l => /stiff/i.test(`${l.name} ${l.where} ${l.text}`) && isOn(l) && l.amount === "▼1"), showLines(r));
          await closeRoll(r);
        }
        const armor = wornArmor(ave);
        if (armor) await armor.update({ "system.worn": false });
        await sleep(150);
        r = await useWindow(ctx, a, "Aveline (level 1)", "Climb");
        if (!r) return;
        a.check("Without the armor: no Stiff Bane", !r.lines.some(l => /stiff/i.test(`${l.name} ${l.where}`) && isOn(l)), showLines(r));
        await closeRoll(r);
      }
    },

    // "the movement line's Mode / Costs controls save" is left out (an editor's controls typed into)
    "rules-climb-favored": {
      mode: "auto",
      summary: "Sylwen with the Climb Feature: Climb's window has Climb Favored; the Feature's sheet lists its two rule sentences",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: syl } = await ctx.spawn("Sylwen (level 1)", { col: 0, row: 0 });
        const feat = await give(syl, [`${F}.features`], "Climb");
        a.check("Sylwen has the Climb Feature", feat?.type === "feature", feat?.type ?? "not found");
        if (!feat) return;
        const r = await useWindow(ctx, a, "Sylwen (level 1)", "Climb");
        if (r) {
          a.check("The window shows Climb Favored (the Feature's line, on)", r.lines.some(l => l.amount === "Favored" && /climb/i.test(`${l.name} ${l.where}`) && isOn(l)), showLines(r));
          await closeRoll(r);
        }
        const el = await ctx.openSheet(feat, { tab: "details" });
        const txt = (el?.textContent ?? "").replace(/\s+/g, " ");
        for (const s of ["Climbing costs them 1 square a square.", "Their Climb is Favored."]) a.check(`The Feature's rules read "${s}"`, txt.includes(s), txt.slice(0, 200));
      }
    },

    "p1-shake-off": {
      mode: "auto",
      summary: "Kaela Lingering with \"their rolls, 2 Boons, only Shake Off\": Aveline's Shake Off Save lists the 2 Boons; a Body Save from Kaela's sheet doesn't",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        await ctx.spawn("Aveline (level 1)", { col: 0, row: 0 });
        const { actor: kae } = await ctx.spawn("Kaela (level 1)", { col: 1, row: 0 });
        await put(kae, await madeEffect(ctx, "Auto Steady Hands", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 2 }, when: ["action:name:shake-off"] }]));
        a.check("Kaela is Lingering", await lingering(ctx, kae));
        let r = await shakeOffWindow(ctx, a, "Aveline (level 1)", "Kaela (level 1)");
        const has = rr => linesBy(rr, /auto steady hands/i).some(l => isOn(l) && l.amount === "▲2");
        if (r) { a.check("Kaela's Shake Off Save lists the 2 Boons", has(r), showLines(r)); await closeRoll(r); }
        r = await sheetWindow(ctx, a, kae, "rollAttr", { key: "body" }, { shiftKey: true });
        if (!r) return;
        a.check("It is a Body Save", /Body Save/.test(r.title), r.title);
        a.check("The Body Save from the sheet: no 2 Boons", !has(r), showLines(r));
        await closeRoll(r);
      }
    },

    "p1-renamed-grab": {
      mode: "auto",
      summary: "The Orc Warrior's Grab renamed Iron Grip; Durgan \"rolls against them, 1 Bane, only Grab\": Iron Grip's window lists the Bane",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: orc } = await ctx.spawn("Orc Warrior", { col: 0, row: 0 });
        const { actor: dur } = await ctx.spawn("Durgan (level 1)", { col: 1, row: 0 });
        const grab = orc.items.find(i => i.type === "action" && /^grab$/i.test(i.name));
        a.check("The Orc Warrior has Grab", Boolean(grab));
        if (!grab) return;
        await grab.update({ name: "Iron Grip" });
        await put(dur, await madeEffect(ctx, "Auto Slippery", [{ ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes: 1 }, when: ["action:name:grab"] }]));
        const r = await useWindow(ctx, a, "Orc Warrior", "Iron Grip", ["Durgan (level 1)"]);
        if (!r) return;
        a.check("The roll window lists Durgan's 1 Bane", linesBy(r, /auto slippery/i).some(l => isOn(l) && l.amount === "▼1"), showLines(r));
        await closeRoll(r);
      }
    },

    "p1-slug": {
      mode: "auto",
      summary: "Aveline's Smite: Rules name smite; renamed God's Light with \"1 Boon, only Smite\": the Boon is listed; the Rules name cleared: gone (god-s-light)",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { col: 0, row: 0 });
        await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
        const smite = ave.items.find(i => i.type === "action" && /^smite$/i.test(i.name));
        a.check("Aveline has Smite", Boolean(smite));
        if (!smite) return;
        const el = await ctx.openSheet(smite, { tab: "details" });
        const field = el?.querySelector('input[name="system.slug"]');
        a.check("Its Details have a Rules name field", Boolean(field));
        a.equal("The Rules name", field?.value || field?.placeholder || "", "smite");
        await smite.update({ name: "God's Light" });
        await put(ave, await madeEffect(ctx, "Auto Fervor", [{ ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { boons: 1 }, when: ["action:name:smite"] }]));
        const fervor = rr => linesBy(rr, /auto fervor/i).some(l => isOn(l) && l.amount === "▲1");
        let r = await useWindow(ctx, a, "Aveline (level 1)", "God's Light", ["Orc Warrior"]);
        if (r) { a.check("Renamed: the roll window lists the 1 Boon", fervor(r), showLines(r)); await closeRoll(r); }
        await smite.update({ "system.slug": "" });
        await sleep(150);
        const { actionSlugOf } = await import("./facts.mjs");
        a.equal("The Rules name cleared: the name is used", actionSlugOf(smite), "god-s-light");
        r = await useWindow(ctx, a, "Aveline (level 1)", "God's Light", ["Orc Warrior"]);
        if (!r) return;
        a.check("Cleared: the Boon is gone", !fervor(r), showLines(r));
        await closeRoll(r);
      }
    },

    // v0.0.809 (Lucas's run of v0.0.807: the chip read "You are Engaged (Doomed)"): a roll's own Engaged chip names no one; the chip that names a
    // creature is the target's, "Engaged with X" (actions.mjs:1029, :952: the target is Engaged with someone other than the roller). So Sylwen
    // shoots Durgan, who stands Engaged with Goblin Sneak (2), and the chip must keep the "(2)" (chatcards.mjs:147 bbName, v0.0.781)
    "audit-token-number": {
      mode: "auto",
      summary: "Sylwen makes a Ranged Strike (her bow's Basic Attack) at Durgan, Engaged with Goblin Sneak (2): the chip reads \"Engaged with Goblin Sneak (2)\"",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        await ctx.spawn("Sylwen (level 1)", { col: 0, row: 0 });
        await ctx.spawn("Goblin Sneak", { col: 0, row: 4 });
        await ctx.spawn("Durgan (level 1)", { col: 3, row: 0 });
        const { tokenDoc: g2 } = await ctx.spawn("Goblin Sneak", { key: "Goblin Sneak (2)", col: 4, row: 0 });
        await g2?.update({ name: "Goblin Sneak (2)" });   // the token's name, as Foundry numbers a second one
        await sleep(150);
        const r = await useWindow(ctx, a, "Sylwen (level 1)", "Basic Attack", ["Durgan (level 1)"]);
        if (!r) return;
        const hit = l => /Engaged with Goblin Sneak \(2\)/.test(`${l.name ?? ""} ${l.where ?? ""} ${l.text ?? ""}`);
        a.check("The chip reads \"Engaged with Goblin Sneak (2)\"", r.lines.some(hit) || /Engaged with Goblin Sneak \(2\)/.test(r.text), showLines(r));
        await closeRoll(r);
      }
    },

    "armor-gothic": {
      mode: "auto",
      summary: "Aveline Prone in the Gothic Harness: the Orc's Basic Attack and hers are Doomed (Gothic Harness); standing, neither",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { col: 0, row: 0 });
        await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
        const gh = await wear(ave, "Gothic Harness");
        a.check("Aveline wears the Gothic Harness", Boolean(gh?.system?.worn));
        if (!gh) return;
        const prone = await findCompendiumDoc([`${F}.conditions`], "Prone");
        if (!prone) { a.check("Prone is in the Conditions compendium", false); return; }
        await put(ave, prone);
        const doomed = r => linesBy(r, /gothic harness/i).some(l => isOn(l) && l.amount === "Doomed");
        for (const [standing, label] of [[false, "Prone"], [true, "Standing"]]) {
          if (standing) { for (const e of instancesOf(ave, prone)) await e.delete(); await sleep(200); }
          for (const [who, at, whose] of [["Orc Warrior", "Aveline (level 1)", "The Orc's Strike"], ["Aveline (level 1)", "Orc Warrior", "Her Strike"]]) {
            const r = await useWindow(ctx, a, who, "Basic Attack", [at]);
            if (!r) continue;
            a.check(`${label}: ${whose} is ${standing ? "not Doomed" : "Doomed (Gothic Harness)"}`, doomed(r) === !standing, showLines(r));
            await closeRoll(r);
          }
        }
      }
    },

    "armor-hauberk-corslet": {
      mode: "auto",
      summary: "Aveline in the Hauberk: the Orc's Grab 1 Bane, her Break Free 1 Boon; in the Corslet: the Orc's Trip 1 Bane",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { col: 0, row: 0 });
        await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
        const hb = await wear(ave, "Hauberk");
        a.check("Aveline wears the Hauberk", Boolean(hb?.system?.worn));
        if (!hb) return;
        const lists = (r, re, amt) => linesBy(r, re).some(l => isOn(l) && l.amount === amt);
        let r = await useWindow(ctx, a, "Orc Warrior", "Grab", ["Aveline (level 1)"]);
        if (r) { a.check("The Grab lists Hauberk, 1 Bane", lists(r, /hauberk/i, "▼1"), showLines(r)); await closeRoll(r); }
        await ctx.applyEffect(ave, "Immobilized");   // Break Free's Requirement
        await sleep(200);
        r = await useWindow(ctx, a, "Aveline (level 1)", "Break Free");
        if (r) { a.check("Her Break Free lists Hauberk, 1 Boon", lists(r, /hauberk/i, "▲1"), showLines(r)); await closeRoll(r); }
        const co = await wear(ave, "Corslet");
        a.check("Aveline wears the Corslet", Boolean(co?.system?.worn));
        r = await useWindow(ctx, a, "Orc Warrior", "Trip", ["Aveline (level 1)"]);
        if (!r) return;
        a.check("The Trip lists Corslet, 1 Bane", lists(r, /corslet/i, "▼1"), showLines(r));
        await closeRoll(r);
      }
    },

    "armor-coat-of-plates": {
      mode: "auto",
      summary: "Durgan in the Coat of Plates: Tobin's Feint window and his Tumble's Check window (the chain link's, against Durgan) list Coat of Plates, 2 Banes",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: dur } = await ctx.spawn("Durgan (level 1)", { col: 1, row: 0 });
        const { actor: tob } = await ctx.spawn("Tobin (level 1)", { col: 0, row: 0 });
        const cp = await wear(dur, "Coat of Plates");
        a.check("Durgan wears the Coat of Plates", Boolean(cp?.system?.worn));
        if (!cp) return;
        const lists = r => linesBy(r, /coat of plates/i).some(l => isOn(l) && l.amount === "▼2");
        let r = await useWindow(ctx, a, "Tobin (level 1)", "Feint", ["Durgan (level 1)"]);
        if (r) { a.check("The Feint window lists Coat of Plates, 2 Banes", lists(r), showLines(r)); await closeRoll(r); }
        // the Tumble's roll is its card's dc:targets chip against each creature passed (chainrun.mjs rollHere): that window, against Durgan
        const tumble = tob.items.find(i => i.type === "action" && /^tumble$/i.test(i.name));
        a.check("Tobin has Tumble", Boolean(tumble));
        if (!tumble) return;
        r = await chipWindow(ctx, a, "Check", "appeal|roll:action|dc:targets", tumble, { roller: tob, vsCreature: dur });
        if (!r) return;
        a.check("The Tumble window lists Coat of Plates, 2 Banes", lists(r), showLines(r));
        await closeRoll(r);
      }
    },

    "armor-gambeson": {
      mode: "auto",
      summary: "Kaela in the Gambeson, Lingering: her Shake Off Save lists Gambeson, 2 Boons; her Body Save from the sheet doesn't",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: kae } = await ctx.spawn("Kaela (level 1)", { col: 0, row: 0 });
        const gb = await wear(kae, "Gambeson");
        a.check("Kaela wears the Gambeson", Boolean(gb?.system?.worn));
        if (!gb) return;
        a.check("Kaela is Lingering", await lingering(ctx, kae));
        const has = r => linesBy(r, /gambeson/i).some(l => isOn(l) && l.amount === "▲2");
        let r = await shakeOffWindow(ctx, a, "Kaela (level 1)", null);
        if (r) { a.check("Her Shake Off Save lists Gambeson, 2 Boons", has(r), showLines(r)); await closeRoll(r); }
        r = await sheetWindow(ctx, a, kae, "rollAttr", { key: "body" }, { shiftKey: true });
        if (!r) return;
        a.check("Her Body Save: no Gambeson Boons", !has(r), showLines(r));
        await closeRoll(r);
      }
    },

    "armor-reivers-jack": {
      mode: "auto",
      summary: "Tobin in the Reiver's Jack: his Stealth Check's Noisy line is n/a (\"Reiver's Jack: Noisy doesn't apply\"); the Goblin Sneak's Seek lists Reiver's Jack, 1 Bane",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: tob } = await ctx.spawn("Tobin (level 1)", { col: 0, row: 0 });
        const { tokenDoc: gobTok } = await ctx.spawn("Goblin Sneak", { col: 3, row: 0 });
        const rj = await wear(tob, "Reiver's Jack");
        a.check("Tobin wears the Reiver's Jack", Boolean(rj?.system?.worn));
        if (!rj) return;
        let r = await sheetWindow(ctx, a, tob, "rollSkill", { skill: "stealth", attr: "instinct" });
        if (r) {
          a.check("A Stealth Check", /Stealth/.test(r.title), r.title);
          a.check("Noisy is n/a: \"Reiver's Jack: Noisy doesn't apply\"", r.lines.some(l => /noisy/i.test(`${l.name} ${l.text}`) && l.state === "na" && /Reiver's Jack: Noisy doesn't apply/.test(l.text)), showLines(r));
          await closeRoll(r);
        }
        // v0.0.809 (Lucas's run of v0.0.807: "its window opens" failed): Seek targets by itself the creatures Hidden or Unsensed to the seeker from
        // Hide, and asks how far first (actions.mjs:774-790): Tobin is made Hidden to the goblin (his flag twod12.hide, hide.mjs, set without the chat
        // line setHideByHand posts) and the 1 AP Version is given (rdState.ap, no question)
        await tob.setFlag(F, "hide", { [gobTok?.id ?? ""]: "hidden" });
        await sleep(150);
        r = await useWindow(ctx, a, "Goblin Sneak", "Seek", [], { rdState: { ap: 1 } });
        if (!r) return;
        a.check("The Seek lists Reiver's Jack, 1 Bane", linesBy(r, /reiver's jack/i).some(l => isOn(l) && l.amount === "▼1"), showLines(r));
        await closeRoll(r);
      }
    },

    // v0.0.807 (Lucas: "Write the recipes"; checklist-triage.md, AUTOMATE "easy"): read from the world with the helpers above
    // "Tier 3: 1d4! + 1d4! + Modifier" is read as two exploding d4s and the Modifier on the Basic Attack's Tier 3 (its roll window's own Tiers)
    "rules-fists-basic": {
      mode: "auto",
      summary: "Aveline: no Fists Action; empty-handed the Basic Attack uses the Fists (Tier 2: 2 + Arms, Blunt; Tier 3: the d4s and Arms); with an Arming Sword, the sword first and the Fists the other choice",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { col: 0, row: 0 });
        await ctx.spawn("Goblin Sneak", { col: 1, row: 0 });
        const FI = await import("./fists.mjs");
        a.check("No Fists Action in her Actions", !ave.items.some(i => i.type === "action" && /^fists$/i.test(i.name)));
        for (const w of ave.itemTypes.weapon ?? []) if (w.system?.wielded && !FI.isFists(w)) await w.update({ "system.wielded": false });
        await sleep(150);
        const basic = ave.items.find(i => i.type === "action" && /^basic attack$/i.test(i.name));
        a.check("Aveline has Basic Attack", Boolean(basic));
        if (!basic) return;
        const empty = FI.weaponCandidates(ave, basic);
        a.check("Empty-handed: the Basic Attack's weapon is the Fists", empty.length >= 1 && FI.isFists(empty[0]), empty.map(w => w.name).join(", "));
        const r = await useWindow(ctx, a, "Aveline (level 1)", "Basic Attack", ["Goblin Sneak"]);
        if (r) {
          const RD = await import("./rolldlg.mjs"), v = r.app.inp?.versions?.[0], mod = Number(r.roll?.mod) || 0;
          const tier = n => RD.poolLines(v?.tiers?.[n], []).flatMap(l => l.segs.map(s => `${s.t} ${s.sub}`)).join(" + ");
          a.check(`Tier 2: 2 + her Arms Modifier (${mod}), Blunt`, /\b2\b/.test(tier(2)) && tier(2).includes(String(mod)) && /\bBl\b/.test(tier(2)), tier(2));
          a.check(`Tier 3: 1d4! + 1d4! + her Modifier (${mod})`, (tier(3).match(/1d4!/g) ?? []).length + (tier(3).match(/2d4!/g) ?? []).length * 2 >= 2 && tier(3).includes(String(mod)), tier(3));
          await closeRoll(r);
        }
        const sword = await give(ave, [PACK_WEAPONS], "Arming Sword", { wielded: true });
        a.check("She holds an Arming Sword", Boolean(sword?.system?.wielded));
        const held = FI.weaponCandidates(ave, basic);
        a.equal("With the sword: the sword comes first", held[0]?.name ?? "(none)", "Arming Sword");
        a.check("Fists is the other choice", held.slice(1).some(w => FI.isFists(w)), held.map(w => w.name).join(", "));
      }
    },

    "rules-harrying": {
      mode: "auto",
      summary: "Sylwen's Harrying Shot on the Goblin Sneak: Power vs. Instinct DC; Tier 2 [V] 1d4! Piercing and [R] 1d4! Psychic as two lines; on the Orc Warrior (Resist Piercing 1, Weak Psychic 1) each line its own",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        await ctx.spawn("Sylwen (level 1)", { col: 0, row: 0 });
        await ctx.spawn("Goblin Sneak", { col: 3, row: 0 });
        const r = await useWindow(ctx, a, "Sylwen (level 1)", /^harrying shot$/i, ["Goblin Sneak"]);
        if (r) {
          const RD = await import("./rolldlg.mjs"), v = r.app.inp?.versions?.[0];
          a.check("The roll is Power", /Power/.test(String(r.roll?.name ?? "")), String(r.roll?.name));
          a.check("vs. Instinct DC", /Instinct/.test(r.groups.find(g => g.id === "def")?.title ?? "") || /vs\. Instinct/.test(r.text), r.groups.find(g => g.id === "def")?.title);
          const t2 = RD.poolLines(v?.tiers?.[2], []);
          const has = (p, sub) => t2.some(l => l.pool === p && l.segs.some(s => s.sub === sub && /1d4!/.test(s.t)));
          a.check("Tier 2: [V] 1d4! Piercing and [R] 1d4! Psychic, two lines", t2.length === 2 && has("B", "Pi") && has("M", "Ps"), JSON.stringify(t2));
          await closeRoll(r);
        }
        // the damage card's row, applied in full: Resistance and Weakness are taken line by line (as the halving recipes apply it)
        const { actor: orc } = await ctx.spawn("Orc Warrior", { col: 2, row: 2 });
        await noGuard(orc);
        await put(orc, await madeEffect(ctx, "Auto Hide Coat", [{ ruleType: "stats", stat: "resistance", subtype: "Pi", amount: 1 }, { ruleType: "stats", stat: "weakness", subtype: "Ps", amount: 1 }]));
        const out = await applyRow(ctx, a, "Orc Warrior", orc, [{ pool: "B", sub: "Pi", total: 3 }, { pool: "M", sub: "Ps", total: 3 }], "[V] 3 Pi + [R] 3 Ps", "1");
        if (!out) return;
        a.check("Piercing's line: its Resistance", out.mods.some(m => m.kind === "resist" && m.sub === "Pi") && !out.mods.some(m => m.kind === "resist" && m.sub === "Ps"), JSON.stringify(out.mods));
        a.check("Psychic's line: its Weakness", out.mods.some(m => m.kind === "weak" && m.sub === "Ps") && !out.mods.some(m => m.kind === "weak" && m.sub === "Pi"), JSON.stringify(out.mods));
        a.equal("Vigor takes 2 (3 − 1)", out.took.B, 2);
        a.equal("Resolve takes 4 (3 + 1)", out.took.M, 4);
      }
    },

    // "No empty box" stays a look; the Dagger is not in the compendium: the Dirk (a knife of the Weapons compendium) stands in
    "ai-hints-gone": {
      mode: "auto",
      summary: "Smite (Show help on), Kaela's Fireblood (a rule open, + Add an ending), the Dirk and the Dwarf folk: none of the gone grey lines; no \"an Apex\" at Escalation 0",
      async stage(ctx) {
        const { actor: aveline } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
        const { actor: kaela } = await ctx.spawn("Kaela (level 1)", { placeToken: false });
        const actDoc = aveline.items.find(i => i.type === "action" && (i.system?.versions?.length ?? 0) > 1) ?? aveline.items.find(i => i.type === "action");
        const fxDoc = kaela.items.find(i => /fireblood/i.test(i.name));   // a Feature since v0.0.604
        if (actDoc) await ctx.openSheet(actDoc, { tab: "details" });
        if (fxDoc) await ctx.openSheet(fxDoc, { tab: "details" });
      },
      async run(ctx, a) {
        const GONE = ["Works while this", "No rule yet", "0: none. 1 to 6", "Effects applied with"];
        const scan = (what, txt) => { const hit = GONE.filter(g => txt.includes(g)); a.check(`${what}: no gone grey line`, !hit.length, hit.join(" | ")); };
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
        const { actor: kae } = await ctx.spawn("Kaela (level 1)", { placeToken: false });
        const smite = ave.items.find(i => i.type === "action" && /^smite$/i.test(i.name));
        a.check("Aveline has Smite", Boolean(smite));
        if (smite) {
          let el = await ctx.openSheet(smite, { tab: "details" });
          const help = el?.querySelector("[data-sheethelp]");
          if (help && !help.checked) { help.click(); await sleep(400); el = smite.sheet?.element ?? el; }
          const txt = el?.textContent ?? "";
          scan("Smite (Show help on)", txt);
          if (!(Number(smite.system?.escalation) > 0)) a.check("Smite's Escalation 0: no \"an Apex\"", !/an Apex/.test(txt));
        }
        const fire = kae.items.find(i => /fireblood/i.test(i.name));
        a.check("Kaela has Fireblood", Boolean(fire));
        if (fire) {
          let el = await ctx.openSheet(fire, { tab: "details" });
          el?.querySelector('[data-fr="open"]')?.click();
          await sleep(400);
          el = fire.sheet?.element ?? el;
          [...(el?.querySelectorAll("button, a, [role=button]") ?? [])].find(b => /Add an ending/i.test(b.textContent ?? ""))?.click();
          await sleep(400);
          scan("Fireblood (a rule open, + Add an ending)", fire.sheet?.element?.textContent ?? el?.textContent ?? "");
        }
        for (const [pack, name] of [[PACK_WEAPONS, "Dirk"], [`${F}.classes`, "Dwarf"]]) {
          const d = await findCompendiumDoc([pack], name);
          a.check(`${name} is in the compendium`, Boolean(d));
          if (!d) continue;
          await d.sheet.render({ force: true });
          const el = await waitFor(() => d.sheet?.element, { timeout: 1800 });
          scan(name, el?.textContent ?? "");
          try { await d.sheet.close(); } catch (e) { /* ok */ }
        }
      }
    },

    // (2), a once-a-world switch made on load (Dice So Nice off), and "the roll offers the Slide on the Strained target" are left out
    "card-line-any": {
      mode: "auto",
      summary: "Aveline's Sworn Blade's card line moved to Smite: Smite's card shows \"Strained: You can Slide the target 1.\" on both Versions, the Basic Attack's doesn't; back: as before",
      async run(ctx, a) {
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
        const sb = ave.items.find(i => /^sworn blade$/i.test(i.name));
        const smite = ave.items.find(i => i.type === "action" && /^smite$/i.test(i.name));
        const basic = ave.items.find(i => i.type === "action" && /^basic attack$/i.test(i.name));
        a.check("Aveline has Sworn Blade, Smite and Basic Attack", Boolean(sb && smite && basic));
        if (!sb || !smite || !basic) return;
        const { itemRules } = await import("./rulequery.mjs");
        const rules0 = foundry.utils.deepClone(itemRules(sb.system));
        const line = rules0.find(r => r.ruleType === "changesAction" && r.what === "actionLine");
        a.check("Its rule is an Action's card line", Boolean(line), JSON.stringify(rules0).slice(0, 200));
        if (!line) return;
        // v0.0.809 (Lucas's run of v0.0.807: "1 on the card"): Smite's 3 AP block is drawn as its face ("As the 2 AP Version, with ..."); each
        // Version's own lines are the card model's (cardmodel.mjs: `resolved` for a face Version, v0.0.767's line on every Version's block)
        const { cardModel } = await import("./cardmodel.mjs");
        const slideOn = vm => (vm.resolved ?? vm.lines ?? []).some(l => /^Strained$/i.test(l.label) && /Slide the target 1/.test(String(l.text)));
        const perVersion = it => (cardModel(it, { actor: ave }).allVersions ?? []).map(vm => ({ ap: vm.ap, on: slideOn(vm) }));
        const show = list => list.map(x => `${x.ap} AP ${x.on ? "yes" : "no"}`).join(", ");
        await sb.update({ system: { rules: rules0.map(r => (r === line ? { ...r, when: ["action:name:smite"] } : r)) } });
        await sleep(200);
        const s1 = perVersion(smite), b1 = perVersion(basic);
        a.check("On Smite: every Version has \"Strained: You can Slide the target 1.\"", s1.length >= 2 && s1.every(x => x.on), show(s1));
        a.check("The Basic Attack's card doesn't", !b1.some(x => x.on), show(b1));
        await sb.update({ system: { rules: rules0 } });
        await sleep(200);
        a.check("Back on Basic Attack: its card shows it", perVersion(basic).some(x => x.on), show(perVersion(basic)));
        a.check("Back on Basic Attack: Smite's doesn't", !perVersion(smite).some(x => x.on), show(perVersion(smite)));
      }
    },

    // the faint chip and its "Off: Vulnerable 2 applies" line are a look (seen in audit-faint-disc); the Boons are read from the roll's rules
    "stack-own-durations": {
      mode: "auto",
      summary: "The Goblin Sneak: Vulnerable 1 (EoT) from Kaela and Tobin is one; with Vulnerable 1 (EoE) and Vulnerable 2 (1 round): two, a Strike gets 2 Boons; after the round, 1",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: kae } = await ctx.spawn("Kaela (level 1)", { col: 0, row: 0 });
        const { actor: tob } = await ctx.spawn("Tobin (level 1)", { col: 0, row: 1 });
        const { actor: gob } = await ctx.spawn("Goblin Sneak", { col: 1, row: 0 });
        const vul = await findCompendiumDoc([`${F}.conditions`], "Vulnerable");
        if (!vul) { a.check("Vulnerable is in the Conditions compendium", false); return; }
        await ctx.startCombat();
        await put(gob, vul, kae, { value: 1, duration: { until: "endOfTurn" } });
        await put(gob, vul, tob, { value: 1, duration: { until: "endOfTurn" } });
        a.equal("First: one Vulnerable 1", instancesOf(gob, vul).length, 1);
        await put(gob, vul, kae, { value: 1, duration: { until: "endOfEncounter" } });
        // v0.0.809 (Lucas's run of v0.0.807: "got 2, expected 1"): a 1-round duration counts down at the end of the slot it was applied in, from
        // that slot's next turn (Chapter 2, Rounds; effects.mjs durationStep): it is gone once the turn after the current one has ended
        const slot = turnKey(ctx);
        await put(gob, vul, tob, { value: 2, duration: { until: "rounds", rounds: 1 } });
        a.equal("Then: two instances", instancesOf(gob, vul).length, 2);
        a.equal("A Strike against it gets 2 Boons", await strikeBoons(kae, gob), 2);
        await endTurnOf(ctx, slot);
        a.equal("After the round: one left", instancesOf(gob, vul).length, 1);
        a.equal("Vulnerable 1 applies: 1 Boon", await strikeBoons(kae, gob), 1);
      }
    },

    // The Do's Field Harness no longer resists Slash (armor pass, v0.0.793): a hand-made "Resistance Slash 2" stands in for it
    "stack-resist-timers": {
      mode: "auto",
      summary: "Aveline (Resist Slash 2) with a hand-made Resist Slash 3 for 1 round: [V] 6 Slash now 3 off, after her next turn ends 2 off",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { col: 0, row: 0 });
        await ctx.spawn("Orc Warrior", { col: 1, row: 0 });
        await put(ave, await madeEffect(ctx, "Auto Slash Ward", [{ ruleType: "stats", stat: "resistance", subtype: "Sl", amount: 2 }]));
        await ctx.startCombat();
        await turnOf(ctx, "Aveline (level 1)");
        const fx = await madeEffect(ctx, "Auto Resistance Slash 3", [{ ruleType: "stats", stat: "resistance", subtype: "Sl", amount: 3 }]);
        await put(ave, fx, ave, { duration: { until: "rounds", rounds: 1 } });
        const hit = async what => { await noGuard(ave); const o = await applyRow(ctx, a, "Aveline (level 1)", ave, [{ pool: "B", sub: "Sl", total: 6 }], what, "1"); return o ? 6 - o.took.B - o.took.M : NaN; };
        a.equal("Now: 3 off the damage", await hit("[V] 6 Sl now"), 3);
        await endTurnOf(ctx, "Aveline (level 1)");   // v0.0.808: the round ends with her next turn (Chapter 2, Rounds), as in stack-own-durations
        a.equal("Next round: the 1-round Effect is gone", instancesOf(ave, fx).length, 0);
        a.equal("Next round: 2 off the damage", await hit("[V] 6 Sl next round"), 2);
      }
    },

    "stack-prone-twice": {
      mode: "auto",
      summary: "The Ogre Chieftain makes Durgan Prone twice: one Prone; Durgan uses Stand: none, and nothing it brought",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: dur } = await ctx.spawn("Durgan (level 1)", { col: 0, row: 0 });
        const { actor: ogre } = await ctx.spawn("Ogre Chieftain", { col: 2, row: 0 });
        const prone = await findCompendiumDoc([`${F}.conditions`], "Prone");
        if (!prone) { a.check("Prone is in the Conditions compendium", false); return; }
        await put(dur, prone, ogre);
        await put(dur, prone, ogre);
        const ids = instancesOf(dur, prone).map(e => e.id);
        a.equal("One Prone", ids.length, 1);
        const r = await useWindow(ctx, a, "Durgan (level 1)", "Stand");
        if (!r) return;
        await useFrom(ctx, r);
        await waitFor(() => !instancesOf(dur, prone).length, { timeout: 3000 });
        a.equal("Stand ends it", instancesOf(dur, prone).length, 0);
        const left = [...dur.effects].filter(e => ids.includes(e.getFlag(F, "linkedTo")));
        a.check("Nothing it brought is left", !left.length, left.map(e => e.name).join(", "));
      }
    },

    "audit-renew": {
      mode: "auto",
      summary: "Kaela makes the Orc Warrior Vulnerable 2 for 1 round on her turn and again on her next: one Vulnerable 2, its round fresh, still on at the Orc's next turn",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: kae } = await ctx.spawn("Kaela (level 1)", { col: 0, row: 0 });
        const { actor: orc } = await ctx.spawn("Orc Warrior", { col: 2, row: 0 });
        const vul = await findCompendiumDoc([`${F}.conditions`], "Vulnerable");
        if (!vul) { a.check("Vulnerable is in the Conditions compendium", false); return; }
        await ctx.startCombat();
        const over = { value: 2, duration: { until: "rounds", rounds: 1 } };
        await turnOf(ctx, "Kaela (level 1)");
        await put(orc, vul, kae, over);
        await nextTurnOf(ctx, "Kaela (level 1)");
        await put(orc, vul, kae, over);
        const list = instancesOf(orc, vul);
        a.equal("One Vulnerable", list.length, 1);
        a.equal("Vulnerable 2", Number(list[0]?.getFlag(F, "value")) || 0, 2);
        a.equal("Its 1 round is fresh", Number(list[0]?.getFlag(F, "remaining")) || 0, 1);
        await nextTurnOf(ctx, "Orc Warrior");
        a.equal("Still on at the Orc's next turn", instancesOf(orc, vul).length, 1);
      }
    },

    "audit-speed-order": {
      mode: "auto",
      summary: "Aveline (Bulky) with a hand-made +2 Speed bonus, Hindered: Speed is the lower of (Speed + 2 − 1) and half of (Speed + 2)",
      async run(ctx, a) {
        const { actor: ave } = await ctx.spawn("Aveline (level 1)", { placeToken: false });
        const hindered = await findCompendiumDoc([`${F}.conditions`], "Hindered");
        if (!hindered) { a.check("Hindered is in the Conditions compendium", false); return; }
        const base = Number(ave.system.speed) || 0;
        await put(ave, await madeEffect(ctx, "Auto Fleet", [{ ruleType: "stats", stat: "speed", amount: 2, countsAs: "bonus" }]));
        await put(ave, hindered);
        const bd = (await breakdowns(ave)).speed;
        a.check("The breakdown lists Bulky, the bonus and Hindered", hasRow(bd, /bulky/i) && hasRow(bd, /auto fleet/i) && hasRow(bd, /hindered/i), rowNames(bd).join(", "));
        // v0.0.809 (Lucas's run of v0.0.807: "got 3, expected 2"): the book (Chapter 3, Changes to your Speed) adds the increases first, then halving
        // and a reduction don't stack, the lower applies: min(Speed + 2 − 1, half of (Speed + 2)), never half and then −1 (speedmods.mjs, v0.0.631/781)
        const want = Math.min(base + 2 - 1, Math.floor((base + 2) / 2));
        a.equal(`Speed: the lower of ${base} + 2 − 1 and half of (${base} + 2)`, bd.total, want);
        a.equal("Her Speed (the sheet's)", speedOf(ave), want);
      }
    },

    // "Doomed in both roll windows" is armor-gothic's; this one reads the Speed each use gets (useAction's speedFor, the Charge's own facts)
    "armor-lancer": {
      mode: "auto",
      summary: "Durgan in the Lancer's Harness: the Charge's Speed has no Bulky penalty (1 higher than the Advance's); the Advance's has it",
      async run(ctx, a) {
        const { actor: dur } = await ctx.spawn("Durgan (level 1)", { placeToken: false });
        const lh = await wear(dur, "Lancer's Harness");
        a.check("Durgan wears the Lancer's Harness", Boolean(lh?.system?.worn));
        if (!lh) return;
        const { speedFor } = await import("./speedmods.mjs"), { useFacts } = await import("./rulequery.mjs"), { actionSlugOf } = await import("./facts.mjs");
        const speedOfUse = n => { const it = dur.items.find(i => i.type === "action" && i.name === n); return it ? speedFor(dur, useFacts(dur, it.system.traits ?? [], { basicKey: it.getFlag(F, "basic") ?? "", name: actionSlugOf(it) })) : NaN; };
        const charge = speedOfUse("Charge"), adv = speedOfUse("Advance");
        a.equal("The Advance: Bulky's −1 (her Speed on the sheet)", adv, speedOf(dur));
        a.equal("The Charge: no Bulky penalty (1 higher)", charge, adv + 1);
      }
    },

    // the hover card, and the Save card's row against Kaela's area spell (a cast and a Save card), are left out: its hover text field is read instead
    "names-prone-words": {
      mode: "auto",
      summary: "Prone's description, hover text, rule sentences and sheet read \"1 Bane (Field)\" and \"1 Boon (Field)\", never \"Field Bane\" or \"Field Boon\"",
      async run(ctx, a) {
        const prone = await findCompendiumDoc([`${F}.conditions`], "Prone");
        a.check("Prone is in the Conditions compendium", Boolean(prone));
        if (!prone) return;
        const FR = await import("./fxrules.mjs");
        const desc = String(prone.system.description ?? "").replace(/<[^>]+>/g, " "), hover = String(prone.system.autoHover ?? "");
        const sents = (prone.system.rules ?? []).map(r => { try { return FR.plainText(FR.sentence(FR.normRule(r), { host: "effect" })); } catch (e) { return ""; } }).join(" ");
        for (const [what, t] of [["The description", desc], ["The hover text", hover], ["The rule sentences", sents]]) {
          a.check(`${what} reads "1 Bane (Field)" and "1 Boon (Field)"`, t.includes("1 Bane (Field)") && t.includes("1 Boon (Field)"), t.slice(0, 200));
          a.check(`${what}: no "Field Bane" or "Field Boon"`, !/Field (Bane|Boon)/.test(t));
        }
        await prone.sheet.render({ force: true });
        const el = await waitFor(() => prone.sheet?.element, { timeout: 1800 });
        a.check("Its sheet: no \"Field Bane\" or \"Field Boon\"", Boolean(el) && !/Field (Bane|Boon)/.test(el.textContent ?? ""));
        try { await prone.sheet.close(); } catch (e) { /* ok */ }
      }
    },

    // the roll window's n/a line ("they aren't on solid ground") is left out: the Effect's lines are read from the breakdowns
    "living-stone-ground": {
      mode: "auto",
      summary: "Ragde with Living Stone (Earth Gate): walking AD and Steadiness +1; flying back to normal; in the Field Harness no +1 while walking",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: rag, tokenDoc } = await ctx.spawn("Ragde (level 1)", { col: 0, row: 0 });
        const ls = (await game.packs.get(`${F}.effects`)?.getDocuments())?.find(d => /^living stone \(earth gate\)$/i.test(d.name)) ?? null;
        a.check("Living Stone (Earth Gate) is in the Effects compendium", Boolean(ls));
        if (!ls || !tokenDoc) return;
        const { statBreakdowns } = await SB();
        const b0 = statBreakdowns(rag);
        await put(rag, ls);
        const on = (bd, re = /living stone/i) => hasRow(bd, re);
        let b = statBreakdowns(rag);
        a.equal("Walking: Armor Defense +1", b.ad.total, b0.ad.total + 1);
        a.equal("Walking: Steadiness +1", b.steady.total, b0.steady.total + 1);
        await tokenDoc.update({ movementAction: "fly" });
        await waitFor(() => statBreakdowns(rag).ad.total === b0.ad.total, { timeout: 2000 });
        b = statBreakdowns(rag);
        a.equal("Flying: Armor Defense back", b.ad.total, b0.ad.total);
        a.equal("Flying: Steadiness back", b.steady.total, b0.steady.total);
        await tokenDoc.update({ movementAction: "walk" });
        await sleep(300);
        const fh = await wear(rag, "Field Harness");
        a.check("Ragde wears the Field Harness", Boolean(fh?.system?.worn));
        b = statBreakdowns(rag);
        a.check("Heavy armor, walking: no Living Stone line on AD or Steadiness", !on(b.ad) && !on(b.steady), `${rowNames(b.ad).join(", ")} / ${rowNames(b.steady).join(", ")}`);
      }
    }
  };
}
