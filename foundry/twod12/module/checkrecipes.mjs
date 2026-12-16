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
    }
  };
}
