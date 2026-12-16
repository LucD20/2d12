// v0.0.795 (Lucas, 2026-12-16: "Make the automation of the current checklist, the ones you dont need my input"): the auto recipes of the
// checklist's tests whose Expect is read whole from the world (stats, breakdowns, Effects, cards, compendium data), not from how it looks or
// feels. Each key is a test id of foundry/to-test.md; checkauto.mjs merges them into RECIPES. A recipe only reads and writes tagged temporary
// documents (the staged actors and tokens, and the hand-made Effect items below, all flagged autoTest), so Clean removes everything it made.
const F = "twod12";

/** The recipes; h: checkauto.mjs's helpers { sleep, waitFor, findCompendiumDoc }. */
export function moreRecipes({ sleep, waitFor, findCompendiumDoc }) {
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
    await doc.update({ x: cx + col * gs, y: cy + row * gs }, { twod12Forced: true, animate: false });
    await sleep(450);
  }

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
        const axe = await give(dur, [PACK_WEAPONS], "Greatpick", { wielded: true });
        const max = await give(dur, [PACK_WEAPONS], "Maximilian Harness", { worn: true });
        a.check("Durgan holds a Greatpick (two-handed)", Boolean(axe?.system?.wielded));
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
              const bar = html.match(/<div class="ap-title">[\s\S]*?<\/div>/)?.[0] ?? "";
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
    }
  };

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
  /** The DC of a one-creature Check window (its bar: "One roll against DC N"). */
  function RDcOf(app) { return Number((app.element.querySelector(".rd-foot-live")?.textContent ?? "").match(/DC (\d+)/)?.[1]); }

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
}
