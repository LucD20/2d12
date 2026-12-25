// v0.0.812 (Lucas, 2026-12-17: "Can any more checks from the checklist be automated?", then "Write the recipes"): the second set of auto recipes.
// Each key is a test id of foundry/to-test.md (a test split in two has its read-from-the-world part here as "<id>-auto"); checkauto.mjs merges
// them into RECIPES. Like checkrecipes.mjs, a recipe only makes tagged temporary documents (the staged actors, tokens and combats, the hand-made
// Effect items) and removes what else it makes (its chat cards, the Reactions stacks it opened, its Regions) at cleanup. Card names are patterns
// or lower case (t164: no card name as a string in module/ code).
import { recipeHelpers } from "./checkrecipes.mjs";

const F = "twod12";
const KAE = "Kaela (level 1)", RAG = "Ragde (level 1)", AVE = "Aveline (level 1)", DUR = "Durgan (level 1)", SYL = "Sylwen (level 1)", TOB = "Tobin (level 1)";
const ORC = "Orc Warrior", GOB = "Goblin Sneak", OGRE = "Ogre Chieftain";

/** The recipes; h: checkauto.mjs's helpers { sleep, waitFor, findCompendiumDoc }. */
export function moreRecipes2(h) {
  const { sleep, waitFor } = h;
  const { madeEffect, put, instancesOf, give, breakdowns, wear, useWindow, useFrom, closeRoll, rollWindows, turnOf, endTurnOf, nextTurnOf, turnKey, noGuard } = recipeHelpers(h);
  const FX = () => import("./effects.mjs");

  /* ---- shared helpers of this file */
  const textOf = html => { const d = document.createElement("div"); d.innerHTML = String(html ?? ""); return (d.textContent ?? "").replace(/\s+/g, " ").trim(); };
  const short = (s, n = 260) => String(s ?? "").slice(0, n);
  /** Every chat message made after this point is deleted at cleanup; returns the list of those made so far. */
  function newMessages(ctx) {
    const before = new Set(game.messages.map(m => m.id));
    ctx.onCleanup(async () => { for (const m of game.messages.filter(x => !before.has(x.id))) { try { await m.delete(); } catch (e) { /* gone */ } } });
    return () => game.messages.filter(m => !before.has(m.id));
  }
  /** A compendium document by a name pattern (packs: short names). */
  async function packDoc(packs, re) {
    for (const p of packs) {
      const pack = game.packs.get(`${F}.${p}`);
      if (!pack) continue;
      const hit = (await pack.getIndex()).find(e => re.test(String(e.name ?? "")));
      if (hit) return pack.getDocument(hit._id);
    }
    return null;
  }
  /** A world Effect item copied from the compendium for this test (tagged, removed at cleanup). */
  async function packEffect(ctx, re) {
    const src = await packDoc(["effects", "conditions"], re);
    return src ?? null;
  }
  const actionOf = (actor, re) => actor?.items?.find(i => i.type === "action" && re.test(i.name)) ?? null;
  /** The combat ends (deleted, as the GM's End Combat does it, without its question). */
  async function endCombat(ctx) {
    if (!ctx.combat) return;
    try { await ctx.combat.delete(); } catch (e) { /* gone */ }
    ctx.combat = null;
    await sleep(900);
  }
  /** A staged creature uses an Action: its window's Use is pressed when one opens; an Action that opens none (quick AP) just runs. */
  async function useQuick(ctx, a, key, re, targets = [], opts = {}) {
    const actor = ctx.actors.get(key), item = actionOf(actor, re);
    a.check(`${key} has ${re.source.replace(/[\^$\\]/g, "")}`, Boolean(item));
    if (!item) return false;
    await ctx.clearSelection(); await ctx.select(key);
    for (const [i, t] of targets.entries()) await ctx.target(t, { releaseOthers: i === 0 });
    newMessages(ctx);
    const before = new Set(rollWindows());
    const { useAction } = await import("./actions.mjs");
    const job = Promise.resolve().then(() => useAction(actor, item, { noHandle: true, ...opts })).catch(e => console.warn("twod12 | auto use", e));
    const app = await waitFor(() => rollWindows().find(x => !before.has(x) && x.element && !x.done), { timeout: 2500 });
    if (app) {
      ctx.onCleanup(async () => { try { if (!app.done) await app.close(); } catch (e) { /* closed */ } });
      await sleep(150);
      app.element?.querySelector('[data-act="roll"]:not([disabled])')?.click();
    }
    await Promise.race([job, sleep(5000)]);
    await sleep(400);
    return true;
  }
  /** Reactions: the stacks opened from now on are read, answered or cancelled; at cleanup every live one is cancelled (the GM's Cancel:
   *  nobody reacted) and its card removed. Also the "[twod12 Reactions]" console lines (what each moment offered and why one was left out). */
  async function rxWatch(ctx) {
    const M = await import("./moment.mjs");
    const msgs = newMessages(ctx), logs = [], log0 = console.log;
    console.log = function (...args) { try { const s = String(args[0] ?? ""); if (s.startsWith("[twod12 Reactions]")) logs.push(s.slice(0, 400)); } catch (e) { /* never break it */ } return log0.apply(this, args); };
    const stacks = (since = null) => msgs().filter(m => m.getFlag(F, "rx") && (!since || !since.has(m.id))).map(m => ({ msg: m, st: m.getFlag(F, "rx") }));
    const cancelAll = async () => {
      for (const { st } of stacks()) if (!st.done) { try { await M.hostAnswer(st.id, -1, "cancel", game.user.id); } catch (e) { /* gone */ } }
      await sleep(250);
    };
    let quiet = null;
    ctx.onCleanup(async () => { console.log = log0; if (quiet !== null) Hooks.off("createChatMessage", quiet); await cancelAll(); });
    return {
      M, logs, stacks, cancelAll,
      /** Cancels every stack as soon as it opens (a test about something else: an attack's Reactions don't hold it). */
      silence() { if (quiet === null) quiet = Hooks.on("createChatMessage", m => { const st = m.getFlag?.(F, "rx"); if (st && !st.done) setTimeout(() => M.hostAnswer(st.id, -1, "cancel", game.user.id).catch(() => {}), 60); }); },
      /** Runs `trigger` and waits for a row of a stack opened (or joined) after it: its item name `re` and, if given, its reactor. Returns
       *  { row, st, lines, job } (row null when none came); keep: the stack stays open (the caller answers it), else it is cancelled. */
      async offer(trigger, re, actorUuid = "", { timeout = 4000, keep = false, passHolds = false } = {}) {
        const n0 = logs.length, seen = new Set(stacks().filter(x => x.st.done).map(x => x.msg.id)), passed = new Set();
        const job = Promise.resolve().then(trigger).catch(e => console.warn("twod12 | auto trigger", e));
        const mine = r => re.test(r.itemName ?? "") && (!actorUuid || r.actorUuid === actorUuid);
        const hit = await waitFor(() => {
          for (const { msg, st } of stacks(seen)) {
            const row = (st.rows ?? []).find(mine);
            if (row) return { row, st, msg };
            // passHolds: another Interrupt that holds the trigger (an "ally takes damage" stack before the Down) is cancelled, so the trigger goes on
            if (passHolds && st.hold && !st.done && !passed.has(st.id)) { passed.add(st.id); M.hostAnswer(st.id, -1, "cancel", game.user.id).catch(() => {}); }
          }
          return null;
        }, { timeout });
        if (!hit) await Promise.race([job, sleep(1200)]);
        const lines = logs.slice(n0).join(" | ");
        if (!keep) { await cancelAll(); await Promise.race([job, sleep(3000)]); }
        return { row: hit?.row ?? null, st: hit?.st ?? null, msg: hit?.msg ?? null, lines: short(lines, 500) || "(no Reactions console line)", job };
      },
      /** Presses Use on any roll window that opens for a while (a Reaction's own use). */
      async pressWindows(ms = 3000) {
        const end = Date.now() + ms, pressed = new Set();
        while (Date.now() < end) {
          for (const w of rollWindows()) if (w.element && !w.done && !pressed.has(w)) { pressed.add(w); ctx.onCleanup(async () => { try { if (!w.done) await w.close(); } catch (e) { /* closed */ } }); w.element.querySelector('[data-act="roll"]:not([disabled])')?.click(); }
          await sleep(120);
        }
      }
    };
  }
  /** A Zone of an Effect item placed on these grid cells as an Action's area is (template.mjs: the zone flag, the cause with the Action's traits
   *  and path), from `originKey`'s creature; deleted at cleanup. */
  async function placeZone(ctx, effectItem, originKey, cells, action = null) {
    const { zoneFromItem } = await import("./zone.mjs");
    const { shapesForCells } = await import("./regionshape.mjs");
    const { parseSpellRanks } = await import("./config.mjs");
    const origin = ctx.tokens.get(originKey), oa = ctx.actors.get(originKey);
    const traits = [...(action?.system?.traits ?? [])];
    if (action?.system?.ranks) { const r = parseSpellRanks(action.system.ranks); traits.push(...r.paths.map(p => `__path:${p}`), ...r.schools.map(s => `__school:${s}`)); }
    const zone = { ...zoneFromItem(effectItem), cells: cells.map(c => `${c.i},${c.j}`), originUuid: oa?.uuid ?? "", originDisposition: Number(origin?.disposition ?? 1),
      cause: { originUuid: oa?.uuid ?? "", actionName: action?.name ?? "", ap: null, traits }, srcName: action?.name ?? "" };
    const shapes = shapesForCells(cells, (i, j) => canvas.grid.getTopLeftPoint({ i, j }), canvas.grid.size);
    const [r] = await canvas.scene.createEmbeddedDocuments("Region", [{ name: zone.name, color: "#c0504d", visibility: CONST.REGION_VISIBILITY?.ALWAYS ?? 2, flags: { [F]: { autoTest: true, zone } }, shapes, behaviors: [] }], { twod12Area: true });
    ctx.onCleanup(async () => { try { if (canvas.scene?.regions?.get(r?.id)) await r.delete(); } catch (e) { /* gone */ } });
    await sleep(600);
    return r ?? null;
  }
  /** The grid cell of a staged square (col, row from the staging origin). */
  function cellAt(ctx, col, row) { const { gs, cx, cy } = ctx.gridOrigin(); return canvas.grid.getOffset({ x: cx + col * gs + gs / 2, y: cy + row * gs + gs / 2 }); }
  /** The cells of a square of side 2n+1 around (col, row). */
  function cellsAround(ctx, col, row, n) { const out = []; for (let dc = -n; dc <= n; dc++) for (let dr = -n; dr <= n; dr++) out.push(cellAt(ctx, col + dc, row + dr)); return out; }
  /** A damage card's rows applied (Apply, or Adjust when it applied on its own): each row's { name, took (B+M), mods }. */
  async function applyAll(msg) {
    const CD = await import("./ccdamage.mjs");
    const rows = msg.getFlag(F, "ccDmg")?.rows ?? [];
    for (const [i, r] of rows.entries()) { await CD.ccDamageClick(r.applied ? "ccAdjust" : "ccApply", { dataset: { row: String(i), factor: "1" } }, game.messages.get(msg.id)); await sleep(250); }
    return (game.messages.get(msg.id)?.getFlag(F, "ccDmg")?.rows ?? []).map(r => ({ uuid: r.uuid, name: r.name, took: (Number(r.applied?.took?.B) || 0) + (Number(r.applied?.took?.M) || 0), applied: !!r.applied, mods: r.applied?.mods ?? r.mods ?? [] }));
  }
  const powOf = actor => Number(actor?.system?.powerMod ?? actor?.system?.magicMod) || 0;
  const surgeOf = actor => Number(actor?.system?.surge) || 0;

  return {
    "cinder-mantle": {
      mode: "auto",
      summary: "Kaela with Cinder Mantle (from Cinder Stride): Guard 2 + her Power Modifier and Fire Resistance of the same",
      async run(ctx, a) {
        const { actor: kae } = await ctx.spawn(KAE, { placeToken: false });
        const cm = await packEffect(ctx, /^cinder mantle$/i);
        a.check("Cinder Mantle is in the Effects compendium", Boolean(cm));
        if (!cm) return;
        if (!actionOf(kae, /^cinder stride$/i)) await ctx.dropItem(kae, [`${F}.actions`], /^cinder stride$/i);   // v0.0.937: she knows two spells
        const stride = actionOf(kae, /^cinder stride$/i);
        a.check("Cinder Stride gives Cinder Mantle", Boolean(stride) && (JSON.stringify(stride.system ?? {}).includes(cm.id) || /cinder mantle/i.test(JSON.stringify(stride.system ?? {}))), stride ? "" : "no Cinder Stride");
        const want = 2 + powOf(kae);
        await put(kae, cm);
        const inst = instancesOf(kae, cm)[0];
        a.check("Kaela has Cinder Mantle", Boolean(inst));
        a.equal(`Its Guard: 2 + her Power Modifier (${powOf(kae)})`, Number(inst?.getFlag(F, "guardLeft")), want);
        const { dmgModsOf } = await import("./ccdamage.mjs");
        a.equal("Fire Resistance: the same", Number(dmgModsOf(kae)?.resist?.Fi) || 0, want);
      }
    },

    "unburnt": {
      mode: "auto",
      summary: "Kaela's own Burning Ground over her and the Orc Warrior: its [HT: Entering] damage card; Kaela takes none (Unburnt), the orc takes it",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: kae } = await ctx.spawn(KAE, { col: 0, row: 0 });
        const { actor: orc } = await ctx.spawn(ORC, { col: 1, row: 0 });
        a.check("Kaela has Unburnt", kae.items.some(i => i.type === "feature" && /^unburnt$/i.test(i.name)));
        const act = await give(kae, [`${F}.actions`], "burning ground");
        const bg = await packEffect(ctx, /^burning ground$/i);
        a.check("Burning Ground (the Action and its Zone) is in the compendium", Boolean(act && bg));
        if (!act || !bg) return;
        await noGuard(kae); await noGuard(orc);
        const msgs = newMessages(ctx);
        await placeZone(ctx, bg, KAE, cellsAround(ctx, 0, 0, 1), act);
        const card = await waitFor(() => msgs().find(m => m.getFlag(F, "ccDmg") && /\[HT: Entering\]/.test(m.getFlag(F, "ccDmg")?.name ?? "")), { timeout: 5000 });
        a.check("The area's [HT: Entering] damage card is posted", Boolean(card), msgs().map(m => textOf(m.content).slice(0, 60)).join(" / "));
        if (!card) return;
        const rows = await applyAll(card);
        const k = rows.find(r => r.name?.startsWith("Kaela")), o = rows.find(r => r.name?.startsWith("Orc"));
        a.check("The card has a row for Kaela and one for the Orc Warrior", Boolean(k && o), rows.map(r => r.name).join(", "));
        if (!k || !o) return;
        a.equal("Kaela takes none of it", k.took, 0);
        a.check("Her row names her Immunity", k.mods.some(m => m.kind === "immune" || /immun|unburnt/i.test(m.label ?? "")), k.mods.map(m => m.label).join(", "));
        a.check("The Orc Warrior takes it", o.took > 0, `took ${o.took}`);
      }
    },

    "burning-ground": {
      mode: "auto",
      summary: "Kaela's Burning Ground on the map; the Orc Warrior moves in: its [HT: Entering] damage card targets the orc, who takes it",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: kae } = await ctx.spawn(KAE, { col: 0, row: 0 });
        const { actor: orc, tokenDoc: ot } = await ctx.spawn(ORC, { col: 6, row: 0 });
        const act = await give(kae, [`${F}.actions`], "burning ground");
        const bg = await packEffect(ctx, /^burning ground$/i);
        a.check("Burning Ground (the Action and its Zone) is in the compendium", Boolean(act && bg));
        if (!act || !bg || !ot) return;
        await noGuard(orc);
        const msgs = newMessages(ctx);
        await placeZone(ctx, bg, KAE, cellsAround(ctx, 3, 0, 1), act);
        a.check("Nothing is hit when it appears (nobody inside)", !msgs().some(m => m.getFlag(F, "ccDmg")));
        const { gs, cx, cy } = ctx.gridOrigin();
        await ot.update({ x: cx + 3 * gs, y: cy }, { animate: false });
        const card = await waitFor(() => msgs().find(m => m.getFlag(F, "ccDmg") && /\[HT: Entering\]/.test(m.getFlag(F, "ccDmg")?.name ?? "")), { timeout: 5000 });
        a.check("Moving in posts the [HT: Entering] damage card", Boolean(card), msgs().map(m => textOf(m.content).slice(0, 60)).join(" / "));
        if (!card) return;
        const rows = await applyAll(card);
        a.check("It targets the Orc Warrior", rows.length === 1 && rows[0].uuid === ot.uuid, rows.map(r => r.name).join(", "));
        a.check("The Orc Warrior takes it (Fire)", (rows[0]?.took ?? 0) > 0, `took ${rows[0]?.took}`);
      }
    },

    "fix-living-stone-gate": {
      mode: "auto",
      // v0.0.862: the Gate comes from Channel Elements' Mode, one at a time (the Fire Gate ends the Earth Gate); no longer "any use of Channel Elements"
      summary: "Ragde: Channel Elements (Earth Gate) gives Living Stone (Earth Gate): AD and Steadiness +1; Channel Elements (Fire Gate) ends it (both back) and gives the Fire Gate; the end of the encounter ends the Fire Gate",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: rag } = await ctx.spawn(RAG, { col: 0, row: 0 });
        await ctx.spawn(ORC, { col: 4, row: 0 });
        const ls = await packEffect(ctx, /^living stone \(earth gate\)$/i), fg = await packEffect(ctx, /^fire gate$/i);
        a.check("Living Stone (Earth Gate) and Fire Gate are in the Effects compendium", Boolean(ls && fg));
        if (!ls || !fg) return;
        await ctx.startCombat();
        a.check("It is Ragde's turn", await turnOf(ctx, RAG), turnKey(ctx));
        const b0 = await breakdowns(rag);
        await useQuick(ctx, a, RAG, /^channel elements$/i, [], { mode: "Earth Gate" });
        await waitFor(() => instancesOf(rag, ls).length, { timeout: 2500 });
        a.check("Channel Elements (Earth Gate) gives it", instancesOf(rag, ls).length === 1);
        let b = await breakdowns(rag);
        a.equal("While it lasts: Armor Defense +1", b.ad.total, b0.ad.total + 1);
        a.equal("While it lasts: Steadiness +1", b.steady.total, b0.steady.total + 1);
        await useQuick(ctx, a, RAG, /^channel elements$/i, [], { mode: fg.name });
        await waitFor(() => !instancesOf(rag, ls).length && instancesOf(rag, fg).length, { timeout: 2500 });
        a.check("The Fire Gate ends it", !instancesOf(rag, ls).length, instancesOf(rag, ls).map(e => e.name).join(", "));
        a.check("Ragde has the Fire Gate", instancesOf(rag, fg).length === 1);
        b = await breakdowns(rag);
        a.equal("Armor Defense back", b.ad.total, b0.ad.total);
        a.equal("Steadiness back", b.steady.total, b0.steady.total);
        await endCombat(ctx);
        await waitFor(() => !instancesOf(rag, fg).length, { timeout: 2500 });
        a.check("The end of the encounter ends the Fire Gate", !instancesOf(rag, fg).length);
      }
    },

    "p2-surge": {
      mode: "auto",
      summary: "Kaela's starting Surge in the Buff Coat, a Brigandine (1 lower, \"Encounter start (−1 Draining)\") and a Gothic Harness (1 lower); in the Harness Fire Bolt costs 1 more the first time a turn, then its card's cost; off her turn no extra",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: kae } = await ctx.spawn(KAE, { col: 0, row: 0 });
        await ctx.spawn(ORC, { col: 3, row: 0 });
        const why = () => String(kae.getFlag(F, "surgeLog")?.[0]?.why ?? "");
        await ctx.startCombat();
        const s0 = surgeOf(kae);
        a.check(`Buff Coat: the full starting Surge (${s0}), no Draining`, !/draining/i.test(why()), why());
        await endCombat(ctx);
        for (const armor of ["Brigandine", "Gothic Harness"]) {
          const w = await wear(kae, armor);
          a.check(`Kaela wears the ${armor}`, Boolean(w?.system?.worn));
          await ctx.startCombat();
          a.equal(`${armor}: the starting Surge is 1 lower`, surgeOf(kae), Math.max(0, s0 - 1));
          a.check(`${armor}: the Surge log says "Encounter start (−1 Draining)"`, /Encounter start \(\u22121 Draining\)/.test(why()), why());
          if (armor === "Brigandine") await endCombat(ctx);
        }
        const rx = await rxWatch(ctx); rx.silence();
        const { setSurgeValue } = await import("./escalation.mjs");
        const { effectiveSurge } = await import("./hooks.mjs");
        const bolt = actionOf(kae, /^fire bolt$/i);
        a.check("Kaela has Fire Bolt", Boolean(bolt));
        if (!bolt) return;
        const v = bolt.system.versions?.[0], base = effectiveSurge(kae, bolt, v).base;
        a.check("It is Kaela's turn", await turnOf(ctx, KAE), turnKey(ctx));
        await setSurgeValue(kae, base + 4, "Auto test");
        let s = surgeOf(kae);
        await useQuick(ctx, a, KAE, /^fire bolt$/i, [ORC], { rdState: { ap: 1 } });
        a.equal(`First Fire Bolt of her turn: its Surge ${base} + 1`, s - surgeOf(kae), base + 1);
        s = surgeOf(kae);
        await useQuick(ctx, a, KAE, /^fire bolt$/i, [ORC], { rdState: { ap: 1 } });
        a.equal(`Second Fire Bolt: its card's Surge (${base})`, s - surgeOf(kae), base);
        await nextTurnOf(ctx, ORC);
        const off = effectiveSurge(kae, bolt, v);
        a.equal("Off her turn: its card's Surge, no extra", off.cost, base);
        a.check("Off her turn: it uses up nothing of her next turn", !Object.keys(off.stamps ?? {}).length, JSON.stringify(off.stamps));
        await nextTurnOf(ctx, KAE);
        a.equal("Her next turn: the first spell costs 1 more again", effectiveSurge(kae, bolt, v).cost, base + 1);
      }
    },

    "ch1-save-two-attr": {
      mode: "auto",
      summary: "A Save Action with Body and Appeal on Tobin: the window offers both; with Appeal the Orc Warrior's Save DC is 11 + Appeal, with Body 11 + Body",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: tob } = await ctx.spawn(TOB, { col: 0, row: 0 });
        await ctx.spawn(ORC, { col: 1, row: 0 });
        const blank = { t1: [], t2: [], t3: [], x1: "No effect.", x2: "No effect.", x3: "No effect.", effects: "", fx: { all: [], t1: [], t2: [], t3: [] } };
        const [act] = await tob.createEmbeddedDocuments("Item", [{ name: "Auto Two-Attribute Save", type: "action", system: { traits: ["save", "body", "appeal"], vs: "body", range: "1", versions: [{ ap: 1, noTiers: false, ...blank }] } }]);
        a.check("The test Action is made", Boolean(act));
        if (!act) return;
        const at = tob.system.attributes ?? {};
        if ((Number(at.appeal) || 0) === (Number(at.body) || 0)) a.check("Tobin's Appeal and Body differ (else the two DCs can't be told apart)", false, `Appeal ${at.appeal}, Body ${at.body}`);
        for (const k of ["appeal", "body"]) {
          const r = await useWindow(ctx, a, TOB, /^auto two-attribute save$/i, [ORC], { attrKey: k });
          if (!r) continue;
          if (k === "appeal") a.check("The window offers the Attribute pick (Body or Appeal)", (r.app.inp?.attrs?.list?.length ?? 0) > 1 || !!r.app.element?.querySelector("[data-attr]"), "a Save Action's window has no Attribute choice (actions.mjs: the pick is made only when it is not a Save)");
          a.equal(`Picking ${k === "appeal" ? "Appeal" : "Body"}: the window's Save DC is 11 + it`, Number(r.app.inp?.save?.dc), 11 + (Number(at[k]) || 0));
          const msgs = newMessages(ctx);
          await useFrom(ctx, r);
          const card = await waitFor(() => msgs().find(m => m.getFlag(F, "action")?.saveDc !== undefined), { timeout: 3000 });
          a.equal(`Picking ${k === "appeal" ? "Appeal" : "Body"}: the card's Save DC`, Number(card?.getFlag(F, "action")?.saveDc), 11 + (Number(at[k]) || 0));
        }
      }
    },

    "stack-two-auras-auto": {
      mode: "auto",
      summary: "Aveline's and Durgan's same Aura over Sylwen: two instances, one that doesn't apply, AD +1 not +2; Aveline walks away: one instance, still +1, nothing removed and put back",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave } = await ctx.spawn(AVE, { col: 0, row: 0 });
        const { actor: syl } = await ctx.spawn(SYL, { col: 1, row: 0 });
        const { actor: dur } = await ctx.spawn(DUR, { col: 2, row: 0 });
        const gift = await madeEffect(ctx, "Auto Steady Ranks", [{ ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus", named: "support" }]);
        const aura = await madeEffect(ctx, "Auto Ranks Aura", [{ ruleType: "aura", size: "2", inside: [{ row: "givesEffect", affects: "allies", effect: { uuid: gift.uuid, name: gift.name } }] }]);
        const ad0 = (await breakdowns(syl)).ad.total;
        await put(ave, aura); await put(dur, aura);
        await waitFor(() => instancesOf(syl, gift).length >= 2, { timeout: 3000 });
        const RQ = await import("./rulequery.mjs");
        a.equal("Sylwen has two instances", instancesOf(syl, gift).length, 2);
        a.equal("One of them doesn't apply (faint)", instancesOf(syl, gift).filter(e => RQ.shadowed(syl).has(e.id)).length, 1);
        a.equal("Armor Defense +1, not +2", (await breakdowns(syl)).ad.total, ad0 + 1);
        const made = [], gone = [];
        const hc = Hooks.on("createActiveEffect", e => { if (e.parent === syl) made.push(e.name); }), hd = Hooks.on("deleteActiveEffect", e => { if (e.parent === syl) gone.push(e.name); });
        try {
          const { gs, cx, cy } = ctx.gridOrigin();
          await ctx.tokens.get(AVE)?.update({ x: cx - 6 * gs, y: cy }, { animate: false });
          await waitFor(() => instancesOf(syl, gift).length === 1, { timeout: 3000 });
          await sleep(800);
        } finally { Hooks.off("createActiveEffect", hc); Hooks.off("deleteActiveEffect", hd); }
        a.equal("After Aveline leaves: one instance", instancesOf(syl, gift).length, 1);
        a.equal("Still Armor Defense +1", (await breakdowns(syl)).ad.total, ad0 + 1);
        a.check("Nothing put back on Sylwen, one removed (no flicker)", !made.length && gone.length === 1, `made: ${made.join(", ") || "none"}; removed: ${gone.join(", ") || "none"}`);
        void ave;
      }
    },

    "audit-faint-disc-auto": {
      mode: "auto",
      summary: "The Goblin Sneak with Vulnerable 1 (end of the encounter) and Vulnerable 2 (1 round): one Vulnerable shown on its token, its number 2",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: gob } = await ctx.spawn(GOB, { col: 0, row: 0 });
        await ctx.spawn(AVE, { col: 2, row: 0 });
        await ctx.startCombat();
        const vul = await packEffect(ctx, /^vulnerable$/i);
        a.check("Vulnerable is in the Conditions compendium", Boolean(vul));
        if (!vul) return;
        await put(gob, vul, ctx.actors.get(AVE), { value: 1, duration: { until: "endOfEncounter" } });
        await put(gob, vul, ctx.actors.get(AVE), { value: 2, duration: { until: "rounds", rounds: 1 } });
        const TF = await import("./tokenfx.mjs");
        const mine = instancesOf(gob, vul), shown = TF.shownEffects(gob).filter(e => e.getFlag?.(F, "effectUuid") === vul.uuid);
        a.check("One Vulnerable shown on the token", shown.length === 1, `instances: ${mine.map(e => e.name).join(", ")}; shown: ${shown.map(e => e.name).join(", ")}`);
        a.equal("Its number: 2", TF.effectNumber(shown[0]), "2");
      }
    },

    "smite-light": {
      mode: "auto",
      summary: "Aveline's 3 AP Smite on the Orc Warrior: the card's Afterglow line; the orc's token gains the light; past the end of her next turn the Effect and the light are gone",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave } = await ctx.spawn(AVE, { col: 0, row: 0 });
        const { actor: orc, tokenDoc: ot } = await ctx.spawn(ORC, { col: 1, row: 0 });
        const rx = await rxWatch(ctx); rx.silence();
        await ctx.startCombat();
        a.check("It is Aveline's turn", await turnOf(ctx, AVE), turnKey(ctx));
        const light0 = { b: Number(ot.light?.bright) || 0, d: Number(ot.light?.dim) || 0 };
        const msgs = newMessages(ctx);
        await useQuick(ctx, a, AVE, /^smite$/i, [ORC], { rdState: { ap: 3, forceTier: 2 }, ap: 3 });   // v0.0.813: a Tier 2 (Afterglow lands from Tier 2; a real roll can miss)
        const want = "Afterglow: Sheds Bright light in a 2 Emanation and Dim light 2 squares further. Is Vulnerable 1. Lasts 1 round.";
        const card = msgs().find(m => m.getFlag(F, "action")?.actorUuid === ave.uuid);
        const txt = card ? `${textOf(card.content)} ${JSON.stringify(card.getFlag(F, "cc") ?? {})}` : "";
        a.check("The card's Effect line reads the Afterglow sentence", txt.includes(want), card ? short(textOf(card.content), 400) : "no Smite card");
        const glow = () => [...orc.effects].find(e => /^afterglow/i.test(e.name));
        await waitFor(() => glow(), { timeout: 2500 });
        a.check("The Orc Warrior gains Afterglow", Boolean(glow()), [...orc.effects].map(e => e.name).join(", "));
        const lit = () => (Number(ot.light?.bright) || 0) > light0.b && (Number(ot.light?.dim) || 0) > light0.d;
        await waitFor(() => lit(), { timeout: 2500 });
        a.check("Its token sheds the light", lit(), `bright ${ot.light?.bright}, dim ${ot.light?.dim}`);
        await endTurnOf(ctx, AVE);
        await waitFor(() => !glow(), { timeout: 2500 });
        a.check("Past the end of her next turn: Afterglow ends", !glow());
        a.check("And the light goes out", (Number(ot.light?.bright) || 0) === light0.b && (Number(ot.light?.dim) || 0) === light0.d, `bright ${ot.light?.bright}, dim ${ot.light?.dim}`);
      }
    },

    "fx6-vtabs-ink": {
      mode: "auto",
      summary: "Durgan's Rally: Vigor only, the line \"Durgan heals N Vigor · 1 Rally Point · X left\" with no second Vigor line; Vigor and Resolve, \"heals N\" then \"A Vigor, B Resolve\"",
      async run(ctx, a) {
        const { actor: dur } = await ctx.spawn(DUR, { placeToken: false });
        const { useRally } = await import("./rally.mjs");
        const heal = Number(dur.system?.rallyHeal) || 0;
        a.check("Durgan has Rally Points and a Rally heal", (Number(dur.system?.rallyLeft) || 0) >= 2 && heal > 1, `left ${dur.system?.rallyLeft}, heal ${heal}`);
        const go = async () => {
          const msgs = newMessages(ctx);
          const job = useRally(dur, 1, "Rally");
          const w = await waitFor(() => [...(foundry.applications?.instances?.values?.() ?? [])].find(x => x?.constructor?.name === "HealWin" && x.element), { timeout: 2500 });
          if (w) { ctx.onCleanup(async () => { try { await w.close(); } catch (e) { /* closed */ } }); w.element.querySelector('button[data-hw="go"]')?.click(); }
          await Promise.race([job, sleep(3000)]);
          await sleep(300);
          return msgs().find(m => /heals/.test(m.content ?? ""));
        };
        const bdt = Number(dur.system?.bdt) || 0;
        await dur.update({ "system.damage.bodyLethal": bdt, "system.damage.mindLethal": 0 });
        let m = await go(), t = textOf(m?.content);
        a.check("Vigor only: \"Durgan heals N Vigor · 1 Rally Point · X left\"", /^Durgan heals \d+ Vigor 1 Rally Point \u00b7 \d+ left$/.test(t), t || "no Rally line");
        a.check("Vigor only: no second \"N Vigor\" line", (t.match(/Vigor/g) ?? []).length === 1, t);
        await dur.update({ "system.damage.bodyLethal": 1, "system.damage.mindLethal": 1 });   // v0.0.813: 1 of each, so any heal of 2+ fills both, whichever pool comes first
        m = await go(); t = textOf(m?.content);
        a.check("Vigor and Resolve: \"Durgan heals N\" then \"A Vigor, B Resolve\"", /^Durgan heals 2 ?1 Rally Point \u00b7 \d+ left ?1 Vigor, 1 Resolve$/.test(t), t || "no Rally line");
      }
    },

    "armor-arming-doublet": {
      mode: "auto",
      summary: "Sylwen in the Arming Doublet: her Stand from Prone posts \"Arming Doublet: if you ended your own Prone, you can Evade 1.\" with a clickable Evade 1; her Break Free card has its line",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: syl } = await ctx.spawn(SYL, { col: 0, row: 0 });
        await ctx.spawn(ORC, { col: 4, row: 0 });
        const ad = await wear(syl, "Arming Doublet");
        a.check("Sylwen wears the Arming Doublet", Boolean(ad?.system?.worn));
        const rx = await rxWatch(ctx); rx.silence();
        await ctx.startCombat();
        a.check("It is Sylwen's turn", await turnOf(ctx, SYL), turnKey(ctx));
        const enrich = async m => { const d = document.createElement("div"); d.innerHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(m?.content ?? "", { relativeTo: syl }); return d; };
        const read = async (re, want, what) => {
          const msgs = newMessages(ctx);
          await useQuick(ctx, a, SYL, re);
          const card = msgs().find(m => m.getFlag(F, "action")?.actorUuid === syl.uuid) ?? msgs().find(m => /Arming Doublet/.test(m.content ?? ""));
          const el = card ? await enrich(card) : null, t = (el?.textContent ?? "").replace(/\s+/g, " ");
          a.check(`${what}: the line "${want}"`, t.includes(want), short(t, 300) || "no card");
          a.check(`${what}: Evade 1 is a clickable link`, [...(el?.querySelectorAll('a.twod12-inline[data-twod12-inline="Move"]') ?? [])].some(x => /Evade 1/.test(x.textContent ?? "")), short(card?.content, 200));
        };
        await ctx.applyEffect(syl, "Prone");
        await read(/^stand$/i, "Arming Doublet: if you ended your own Prone, you can Evade 1.", "Stand");
        await ctx.applyEffect(syl, "Immobilized");
        await read(/^break free$/i, "Arming Doublet: if you ended your own Immobilized, you can Evade 1.", "Break Free");
      }
    },

    "ai-enclog-auto": {
      mode: "auto",
      summary: "In a fight, the Encounter Log's tiles: \"Damage the party took\", \"Damage prevented\", \"PC damage a round\", \"Reactions used / offered\"; small lines \"Health Pool\", \"before reductions\", \"per PC a round\", \"Rally Points spent\"; no \"Max HP\", \"HP\", \"raw\", \"PC-turn\"",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        await ctx.spawn(AVE, { col: 0, row: 0 });
        await ctx.spawn(ORC, { col: 1, row: 0 });
        await ctx.startCombat();
        await ctx.combat.nextTurn(); await sleep(500);
        const { toggleEncounterLog } = await import("./enclog.mjs");
        const find = () => [...(foundry.applications?.instances?.values?.() ?? [])].find(x => x?.constructor?.name === "EncounterLog" && x.element);
        const open0 = find();
        if (!open0) { await sleep(550); toggleEncounterLog(); }
        const w = await waitFor(find, { timeout: 2500 });
        a.check("The Encounter Log opens", Boolean(w));
        if (!w) return;
        if (!open0) ctx.onCleanup(async () => { try { await w.close(); } catch (e) { /* closed */ } });
        if (w.tab !== "summary") { w.tab = "summary"; await w.render(); }
        await sleep(400);
        const t = (w.element.textContent ?? "").replace(/\s+/g, " ");
        for (const s of ["Damage the party took", "Damage prevented", "PC damage a round", "Reactions used / offered", "Health Pool", "before reductions", "per PC a round", "Rally Points spent"]) a.check(`It reads "${s}"`, t.includes(s), short(t, 200));
        const tiles = [...w.element.querySelectorAll(".el-kpi")].map(x => (x.textContent ?? "").replace(/\s+/g, " ")).join(" | ");
        for (const re of [/Max HP/, /\bHP\b/, /\braw\b/, /PC-turn/]) a.check(`No "${re.source.replace(/\\b/g, "")}" on the tiles`, !re.test(tiles), short(tiles, 300));
      }
    },

    "armor-milanese": {
      mode: "auto",
      summary: "Aveline Bloodied in the Milanese Harness: her space blocks the Goblin Sneak; without it, it is Difficult Terrain for the goblin",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave, token: at } = await ctx.spawn(AVE, { col: 0, row: 0 });
        const { tokenDoc: gt } = await ctx.spawn(GOB, { col: 2, row: 0 });
        const mh = await wear(ave, "Milanese Harness");
        a.check("Aveline wears the Milanese Harness", Boolean(mh?.system?.worn));
        await ave.update({ "system.damage.bodyLethal": Math.max(1, Number(ave.system?.bdt) || 1) });   // Bloodied: Vigor damage up to its threshold (data.mjs deriveHealth)
        await sleep(200);
        a.check("Aveline is Bloodied", Boolean(ave.system?.bloodied), `damage ${ave.system?.damage?.bodyLethal}`);
        const { wayKind } = await import("./move.mjs");
        a.equal("Worn: her space blocks the goblin", wayKind(at ?? ctx.tokens.get(AVE)?.object, gt), "block");
        await mh.update({ "system.worn": false });
        await sleep(200);
        a.equal("Off: her space is Difficult Terrain for it", wayKind(at ?? ctx.tokens.get(AVE)?.object, gt), "dt");
      }
    },

    "armor-cuir-bouilli-auto": {
      mode: "auto",
      summary: "Sylwen in the Cuir Bouilli: her Evade enters Difficult Terrain, its first square at no extra; her Advance pays it as usual; in the Buff Coat the Evade can't",
      async run(ctx, a) {
        const { actor: syl } = await ctx.spawn(SYL, { placeToken: false });
        const { actionTerrain } = await import("./move.mjs");
        a.equal("Buff Coat: the Evade ignores no Difficult Terrain", actionTerrain(syl, "evade"), "");
        const cb = await wear(syl, "Cuir Bouilli");
        a.check("Sylwen wears the Cuir Bouilli", Boolean(cb?.system?.worn));
        a.equal("Cuir Bouilli: the Evade's first square of Difficult Terrain costs no extra", actionTerrain(syl, "evade"), "dt1");
        a.equal("The Advance pays Difficult Terrain as usual", actionTerrain(syl, "advance"), "");
      }
    },

    "n802-npc-basic-auto": {
      mode: "auto",
      summary: "The Orc Warrior (war axe in hand): its Basic Attack uses its Fists, Tiers 0 / 2 + Arms / 1d4! + Arms; Hamstringing Axe and Barbed Javelin still there",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: orc } = await ctx.spawn(ORC, { col: 0, row: 0 });
        await ctx.spawn(AVE, { col: 1, row: 0 });
        const FI = await import("./fists.mjs");
        const axe = (orc.itemTypes?.weapon ?? []).find(w => /axe/i.test(w.name) && !FI.isFists(w));
        if (axe && !axe.system?.wielded) { await axe.update({ "system.wielded": true }); await sleep(150); }
        a.check("It holds its war axe", Boolean(axe?.system?.wielded), (orc.itemTypes?.weapon ?? []).map(w => `${w.name}${w.system?.wielded ? " (held)" : ""}`).join(", "));
        const basic = actionOf(orc, /^basic attack$/i);
        a.check("Its Basic Attack is there", Boolean(basic));
        for (const re of [/^hamstringing axe$/i, /^barbed javelin$/i]) a.check(`Its own ${re.source.replace(/[\^$\\]/g, "").replace(/\bi$/, "")} is there`, Boolean(actionOf(orc, re)));
        if (!basic) return;
        const c = FI.weaponCandidates(orc, basic);
        a.check("The Basic Attack's weapon is its Fists, never the axe", c.length >= 1 && c.every(w => FI.isFists(w)), c.map(w => w.name).join(", "));
        const r = await useWindow(ctx, a, ORC, /^basic attack$/i, [AVE]);
        if (!r) return;
        const RD = await import("./rolldlg.mjs"), v = r.app.inp?.versions?.[0], mod = Number(r.roll?.mod) || 0;
        const tier = n => RD.poolLines(v?.tiers?.[n], []).flatMap(l => l.segs.map(s => `${s.t} ${s.sub}`)).join(" + ");
        a.check("Tier 1: 0", !/[1-9]/.test(tier(1)), tier(1));
        a.check(`Tier 2: 2 + its Arms Modifier (${mod}), Blunt`, (/\+/.test(tier(2)) ? (tier(2).match(new RegExp(`\\b(2|${mod})\\b`, "g")) ?? []).length >= 2 : new RegExp(`\\b${2 + mod}\\b`).test(tier(2))) && /\bBl\b/.test(tier(2)), tier(2));
        a.check(`Tier 3: 1d4! + its Arms Modifier (${mod})`, (tier(3).match(/1d4!/g) ?? []).length === 1 && tier(3).includes(String(mod)), tier(3));
        await closeRoll(r);
      }
    },

    "n802-leftover-auto": {
      mode: "auto",
      summary: "A test that leaves a Region, a template and a drawing on the map (untagged, as an Area does): the runner deletes them with its tokens (its check \"Nothing it made is left on the map\")",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        await ctx.spawn(KAE, { col: 0, row: 0 });
        const { gs, cx, cy } = ctx.gridOrigin();
        const { shapesForCells } = await import("./regionshape.mjs");
        const [r] = await canvas.scene.createEmbeddedDocuments("Region", [{ name: "Auto leftover", color: "#c0504d", shapes: shapesForCells(cellsAround(ctx, 2, 0, 0), (i, j) => canvas.grid.getTopLeftPoint({ i, j }), gs), behaviors: [] }]).catch(() => [null]);
        const [t] = await canvas.scene.createEmbeddedDocuments("MeasuredTemplate", [{ t: "circle", x: cx + gs / 2, y: cy + 3 * gs, distance: canvas.scene.grid.distance * 2 }]).catch(() => [null]);
        const [d] = await canvas.scene.createEmbeddedDocuments("Drawing", [{ x: cx, y: cy + 4 * gs, shape: { type: "r", width: gs, height: gs } }]).catch(() => [null]);
        a.check("A Region is on the map (a template and a drawing too, where this Foundry makes them)", Boolean(r), `${t ? "a template" : "no template"}, ${d ? "a drawing" : "no drawing"}`);
      }
    },

    /* ---- Reaction offers (moment.mjs): the trigger is driven, the stack read, then cancelled (nobody reacted) */
    "rx7b-judge-auto": {
      mode: "auto",
      summary: "The Orc Warrior Aveline Judged goes Down: Judge's 0R is offered to her in the Down's stack (one card)",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave } = await ctx.spawn(AVE, { col: 0, row: 0 });
        const { actor: orc, tokenDoc: ot } = await ctx.spawn(ORC, { col: 1, row: 0 });
        await ctx.spawn(DUR, { col: 0, row: 1 });
        await ctx.startCombat();
        const rx = await rxWatch(ctx);
        const { setQuarry } = await import("./mark.mjs");
        await setQuarry(ave, ot?.object ?? ot, "judge");
        a.check("Aveline has Judged the Orc Warrior", ave.getFlag(F, "quarry")?.kind === "judge");
        await noGuard(orc);
        const { applyToActor } = await import("./damage.mjs");
        const big = 999;
        const o = await rx.offer(() => applyToActor(orc, { B: { l: big, n: 0 }, M: { l: 0, n: 0 } }, { from: { uuid: ave.uuid, direct: true, traits: ["strike"] } }), /^judge$/i, ave.uuid, { timeout: 6000, passHolds: true });
        a.check("Judge is offered to Aveline", Boolean(o.row), o.lines);
        a.equal("In the Down's stack", o.st?.key ?? "(none)", `down:${orc.uuid}`);
        a.equal("One card for the Down", rx.stacks().filter(x => x.st.key === `down:${orc.uuid}`).length, 1);
      }
    },

    "rx7b-shield-wall-auto": {
      mode: "auto",
      summary: "The Orc Warrior's [Strike] at Durgan (Aveline's ally): with her shield raised, Shield Wall is offered before the roll; without it, not",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave } = await ctx.spawn(AVE, { col: 0, row: 0 });
        const { actor: dur, tokenDoc: dt } = await ctx.spawn(DUR, { col: 1, row: 0 });
        const { actor: orc } = await ctx.spawn(ORC, { col: 2, row: 0 });
        const sw = await give(ave, [`${F}.actions`], "shield wall");
        a.check("Aveline has Shield Wall", Boolean(sw));
        const strike = actionOf(orc, /^basic attack$/i);
        if (!sw || !strike) return;
        await ctx.startCombat();
        const rx = await rxWatch(ctx);
        const { useMoment } = rx.M;
        const held = [{ uuid: dt.uuid, actorUuid: dur.uuid, name: dur.name }];
        let o = await rx.offer(() => useMoment(orc, strike, { heldTargets: held }), /^shield wall$/i, ave.uuid, { timeout: 2500 });
        a.check("No shield raised: not offered", !o.row, o.lines);
        const rs = await packEffect(ctx, /^raised shield$/i);
        a.check("Raised Shield is in the compendium", Boolean(rs));
        if (!rs) return;
        await put(ave, rs);
        o = await rx.offer(() => useMoment(orc, strike, { heldTargets: held }), /^shield wall$/i, ave.uuid);
        a.check("Shield raised: Shield Wall is offered (an Interrupt of the Action's use, before its roll)", Boolean(o.row), o.lines);
      }
    },

    "rx7c-push": {
      mode: "auto",
      summary: "Aveline would gain Daunted (EoT) from Sylwen: Push Through is offered first; used, no Daunted and the line \"doesn't gain\"; then Dazed 1 (1 round) from Tobin: not offered (spent)",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave } = await ctx.spawn(AVE, { col: 0, row: 0 });
        const { actor: syl } = await ctx.spawn(SYL, { col: 3, row: 0 });
        const { actor: tob } = await ctx.spawn(TOB, { col: 3, row: 1 });
        await ctx.spawn(ORC, { col: 6, row: 0 });
        await ctx.startCombat();
        const rx = await rxWatch(ctx);
        const daunted = await packEffect(ctx, /^daunted$/i), dazed = await packEffect(ctx, /^dazed$/i);
        a.check("Daunted and Dazed are in the Conditions compendium", Boolean(daunted && dazed));
        if (!daunted || !dazed) return;
        const { createEffect, originInfo } = await FX();
        const o = await rx.offer(() => createEffect(ave, daunted, originInfo(syl.uuid), { duration: { until: "endOfTurn" } }), /^push through$/i, ave.uuid, { keep: true });
        a.check("Push Through is offered before Daunted is put on", Boolean(o.row) && !instancesOf(ave, daunted).length, o.lines);
        if (o.row) {
          await rx.M.hostAnswer(o.st.id, o.row.i, "use", game.user.id);
          await rx.pressWindows(2500);
          await Promise.race([o.job, sleep(3000)]);
          await sleep(400);
          a.check("Used: Aveline doesn't have Daunted", !instancesOf(ave, daunted).length, [...ave.effects].map(e => e.name).join(", "));
          a.check("A chat line says she doesn't gain it", game.messages.contents.slice(-8).some(m => /doesn.t gain/i.test(textOf(m.content)) && /Daunted/.test(textOf(m.content))));
        }
        await rx.cancelAll();
        const o2 = await rx.offer(() => createEffect(ave, dazed, originInfo(tob.uuid), { value: 1, duration: { until: "rounds", rounds: 1 } }), /^push through$/i, ave.uuid, { timeout: 2500 });
        a.check("Dazed 1 (1 round) from Tobin: not offered (spent for the encounter)", !o2.row, o2.lines);
        a.check("The console line says Push Through was left out", /push through/i.test(o2.lines), o2.lines);
      }
    },

    "rx7b-rebuke-auto": {
      mode: "auto",
      summary: "The Orc Warrior moves away from 1 to 4 squares of Durgan: Rebuke is offered, Move back to the last square within 2; a move from 4 to 5 offers nothing",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: dur } = await ctx.spawn(DUR, { col: 0, row: 0 });
        const { tokenDoc: ot } = await ctx.spawn(ORC, { col: 1, row: 0 });
        a.check("Durgan has Rebuke", Boolean(actionOf(dur, /^rebuke$/i)));
        await ctx.startCombat();
        const rx = await rxWatch(ctx);
        const { gs, cx, cy } = ctx.gridOrigin(), at = col => ({ x: cx + col * gs, y: cy });
        const path = (c0, c1) => Array.from({ length: c1 - c0 + 1 }, (_, k) => ({ ...at(c0 + k), width: 1, height: 1 }));
        let o = await rx.offer(() => rx.M.moveMoment(ot, at(1), at(4), { waypoints: path(1, 4) }), /^rebuke$/i, dur.uuid, { keep: true });
        a.check("Moving within 2 of Durgan: Rebuke is offered", Boolean(o.row), o.lines);
        const back = o.st?.base?.backAt ?? null;
        a.check("Move back goes to the last square within 2 (2 squares from him)", Boolean(back) && back.x === at(2).x && back.y === at(2).y, JSON.stringify(back));
        await rx.cancelAll();
        o = await rx.offer(() => rx.M.moveMoment(ot, at(4), at(5), { waypoints: path(4, 5) }), /^rebuke$/i, dur.uuid, { timeout: 2500 });
        a.check("A move 4 to 5 squares away: not offered", !o.row, o.lines);
      }
    },

    "rx7b-rooted-auto": {
      mode: "auto",
      summary: "Rooted Line on Durgan: offered before he is pushed, and before an ally within his Reach is pushed; not for an ally beyond it",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: dur, tokenDoc: dt } = await ctx.spawn(DUR, { col: 0, row: 0 });
        const { tokenDoc: avt } = await ctx.spawn(AVE, { col: 1, row: 0 });
        const { tokenDoc: syt } = await ctx.spawn(SYL, { col: 0, row: 5 });
        const { tokenDoc: ot } = await ctx.spawn(ORC, { col: 2, row: 0 });
        const rl = await give(dur, [`${F}.actions`], "rooted line");
        a.check("Durgan has Rooted Line", Boolean(rl));
        if (!rl) return;
        await ctx.startCombat();
        const rx = await rxWatch(ctx);
        const push = t => () => rx.M.forcedMoveMoment(t.object, { by: ot.object, label: "Pushed", n: 1 });
        let o = await rx.offer(push(dt), /^rooted line$/i, dur.uuid);
        a.check("Durgan would be pushed: offered", Boolean(o.row), o.lines);
        o = await rx.offer(push(avt), /^rooted line$/i, dur.uuid);
        a.check("Aveline (within his Reach) would be pushed: offered", Boolean(o.row), o.lines);
        o = await rx.offer(push(syt), /^rooted line$/i, dur.uuid, { timeout: 2500 });
        a.check("Sylwen (5 squares away) would be pushed: not offered", !o.row, o.lines);
      }
    },

    "rx7b-unbound": {
      mode: "auto",
      summary: "Unbound Mind on Sylwen: offered before her Save against Kaela's [Magical] Action; not against a non-magical one",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: syl } = await ctx.spawn(SYL, { col: 0, row: 0 });
        const { actor: kae } = await ctx.spawn(KAE, { col: 3, row: 0 });
        await ctx.spawn(ORC, { col: 6, row: 0 });
        const um = await give(syl, [`${F}.actions`], "unbound mind");
        a.check("Sylwen has Unbound Mind", Boolean(um));
        if (!um) return;
        await ctx.startCombat();
        const rx = await rxWatch(ctx);
        let o = await rx.offer(() => rx.M.saveMoment(syl, { fromUuid: kae.uuid, traits: ["save", "body"], label: "Body Save" }), /^unbound mind$/i, syl.uuid, { timeout: 2500 });
        a.check("A non-magical Save: not offered", !o.row, o.lines);
        o = await rx.offer(() => rx.M.saveMoment(syl, { fromUuid: kae.uuid, traits: ["magical", "spell", "save", "mind"], label: "Mind Save" }), /^unbound mind$/i, syl.uuid);
        a.check("A Save against Kaela's [Magical] Action: offered", Boolean(o.row), o.lines);
      }
    },

    "rx7b-shriek-auto": {
      mode: "auto",
      summary: "A goblin ally of the Goblin Sneak goes Down from Aveline: Goblin Shriek is offered in the Down's stack, on Aveline",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: g1 } = await ctx.spawn(GOB, { col: 0, row: 0 });
        const { actor: g2 } = await ctx.spawn(GOB, { key: "Goblin Sneak 2", col: 3, row: 0 });
        const { actor: ave, tokenDoc: avt } = await ctx.spawn(AVE, { col: 4, row: 0 });
        await ctx.startCombat();
        const rx = await rxWatch(ctx);
        await noGuard(g2);
        // v0.0.813 (Lucas's run: no offer): the Goblin Sneak is a Minion; a hit takes 1 tick whatever its size, so it starts on its last tick
        await g2.update({ "system.damage.bodyLethal": Math.max(0, (Number(g2.system?.ticksMax) || 3) - 1), "system.damage.mindLethal": 0, "system.damage.bodyNonlethal": 0, "system.damage.mindNonlethal": 0 });
        await sleep(150);
        a.equal("The second goblin is on its last tick", Number(g2.system?.ticksLeft), 1);
        const { applyToActor } = await import("./damage.mjs");
        const o = await rx.offer(() => applyToActor(g2, { B: { l: 999, n: 0 }, M: { l: 0, n: 0 } }, { from: { uuid: ave.uuid, direct: true, traits: ["strike"] } }), /^goblin shriek$/i, g1.uuid, { timeout: 6000, passHolds: true });
        a.check("Goblin Shriek is offered to the Goblin Sneak", Boolean(o.row), o.lines);
        a.equal("In the Down's stack", o.st?.key ?? "(none)", `down:${g2.uuid}`);
        a.check("On the creature that downed it (Aveline)", Boolean(o.row) && (o.row.targetActorUuid === ave.uuid || o.row.targetUuid === avt?.uuid), o.row ? `${o.row.targetName}` : "");
      }
    },

    "rx7b-backhand": {
      mode: "auto",
      summary: "Aveline ends her turn adjacent to the Ogre Chieftain: Backhand is offered, on her; Sylwen ending hers farther away: not offered",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: ave, tokenDoc: avt } = await ctx.spawn(AVE, { col: 0, row: 0 });
        const { actor: syl } = await ctx.spawn(SYL, { col: 5, row: 0 });
        const { actor: ogre } = await ctx.spawn(OGRE, { col: 1, row: 0 });
        await ctx.startCombat();
        const rx = await rxWatch(ctx);
        let o = await rx.offer(() => rx.M.endTurnMoment(ave), /^backhand$/i, ogre.uuid);
        a.check("Aveline adjacent ends her turn: Backhand is offered", Boolean(o.row), o.lines);
        a.check("On Aveline", Boolean(o.row) && (o.row.targetActorUuid === ave.uuid || o.row.targetUuid === avt?.uuid), o.row ? o.row.targetName : "");
        o = await rx.offer(() => rx.M.endTurnMoment(syl), /^backhand$/i, ogre.uuid, { timeout: 2500 });
        a.check("Sylwen farther away: not offered", !o.row, o.lines);
      }
    }
  };
}
