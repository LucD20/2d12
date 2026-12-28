// v0.0.897: Bespoke per-test staging recipes for checklist items that need non-default gear, Mastery,
// Features, Effects, starting states, spacing, or custom test items. Each recipe leaves a clean, fresh
// setup on the active scene so Lucas never has to drag-and-drop items or redo sheets by hand.
const F = "twod12";

const DUR = "Durgan (level 1)";
const AVE = "Aveline (level 1)";
const SYL = "Sylwen (level 1)";
const KAE = "Kaela (level 1)";
const TOB = "Tobin (level 1)";
const DURNIK = "Durnik Hearthguard (level 1)";
const THAU = "Thaugrim (level 1)";
const TIRZA = "Tirza (level 1)";
const RAGDE = "Ragde (level 1)";

const ORC = "Orc Warrior";
const GOB = "Goblin Sneak";
const WISP = "Grave Wisp";
const OGRE = "Ogre Chieftain";
const ACOLYTE = "Ash Acolyte";
const PRIEST = "Ash Priest";
const PYRE = "Pyre Guard";
const TEMPLAR = "Ash Templar";
const WOLF = "Wolf";

/** Creates the test Save Chain Action on Ogre Chieftain (Traits Chain, Save, Power; Body Save; T1 2d6, T2 1d6; stops on Critical). */
async function addChainSaveAction(ogre) {
  const [created] = await ogre.createEmbeddedDocuments("Item", [{
    name: "Test Save Chain",
    type: "action",
    system: {
      traits: ["chain", "save", "power"],
      vs: "body",
      targets: "Up to 4 creatures",
      distance: "10 sq.",
      chainStops: ["roll:critical"],
      versions: [{
        ap: 2,
        t1: [{ pool: "B", dice: "2d6", subtype: "blunt" }],
        t2: [{ pool: "B", dice: "1d6", subtype: "blunt" }],
        x3: "No effect."
      }]
    }
  }]);
  return created ?? null;
}

/** Applies the test Tumble Bane Effect ("rolls against them, 1 Bane, only Tumble") onto an actor. */
async function addTumbleBane(ctx, target) {
  const fx = await ctx.createWorldEffect("Tumble Bane (Test)", [{
    ruleType: "rolls",
    whoseRolls: "againstThem",
    boonsAndBanes: { banes: 1 },
    when: ["action:name:tumble"]
  }]);
  const { createEffect } = await import("./effects.mjs");
  return createEffect(target, fx, target);
}

/** v0.0.900: an area of Difficult Terrain (w x h squares from col, row of the staging origin), as an Action's area makes it; deleted at cleanup. */
async function stageDifficultTerrain(ctx, { col = 0, row = 0, w = 2, h = 2 } = {}) {
  const { shapesForCells } = await import("./regionshape.mjs"), { TWOD12 } = await import("./config.mjs");
  const { gs, cx, cy } = ctx.gridOrigin(), cells = [];
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) cells.push(canvas.grid.getOffset({ x: cx + (col + i) * gs + gs / 2, y: cy + (row + j) * gs + gs / 2 }));
  const difficulties = Object.fromEntries(Object.keys(TWOD12.movementActions).map(k => [k, 2]));
  const [r] = await canvas.scene.createEmbeddedDocuments("Region", [{ name: "Difficult Terrain (Test)", color: "#8a6d3b", visibility: CONST.REGION_VISIBILITY?.ALWAYS ?? 2, flags: { [F]: { autoTest: true } },
    shapes: shapesForCells(cells, (i, j) => canvas.grid.getTopLeftPoint({ i, j }), canvas.grid.size), behaviors: [{ type: "modifyMovementCost", name: "Difficult Terrain", system: { difficulties } }] }], { twod12Area: true });
  ctx.onCleanup(async () => { try { if (canvas.scene?.regions?.get(r?.id)) await r.delete(); } catch (e) { /* gone */ } });
  return r ?? null;
}

/** Returns bespoke per-test `stage(ctx)` recipes keyed by checklist test id. */
export function stageRecipes() {
  return {
    // ---- 2. Light Mode ----
    "n846-light": {
      mode: "stage",
      summary: "Stages Durgan & Orc Warrior in combat and opens Durgan's sheet for Light/Dark theme check",
      async stage(ctx) {
        const { actor: dur } = await ctx.spawn(DUR, { col: -1, row: 0 });
        await ctx.spawn(ORC, { col: 1, row: 0 });
        await ctx.startCombat();
        await ctx.select(DUR);
        await ctx.target(ORC);
        await ctx.openSheet(dur);
      }
    },

    // ---- 3. Terrain, Ruler & Walls ----
    "n831-cuir-terrain": {
      mode: "stage",
      summary: "Stages Sylwen wearing Cuir Bouilli (replaces Buff Coat) in combat, beside 2 x 3 squares of Difficult Terrain, for the Evade check",
      async stage(ctx) {
        const { actor: syl } = await ctx.spawn(SYL, { col: -1, row: 0 });
        await ctx.spawn(ORC, { col: 3, row: 0 });
        await ctx.wearArmor(syl, "Cuir Bouilli");
        await stageDifficultTerrain(ctx, { col: 0, row: -1, w: 2, h: 3 });
        await ctx.startCombat();
        await ctx.select(SYL);
      }
    },

    "armor-cuir-bouilli": {
      mode: "stage",
      summary: "Stages Sylwen wearing Cuir Bouilli (replaces Buff Coat) in combat, beside 2 x 3 squares of Difficult Terrain, for the Evade/Advance check",
      async stage(ctx) {
        const { actor: syl } = await ctx.spawn(SYL, { col: -1, row: 0 });
        await ctx.spawn(ORC, { col: 3, row: 0 });
        await ctx.wearArmor(syl, "Cuir Bouilli");
        await stageDifficultTerrain(ctx, { col: 0, row: -1, w: 2, h: 3 });
        await ctx.startCombat();
        await ctx.select(SYL);
      }
    },

    "rules-one-square": {
      mode: "stage",
      summary: "Stages Sylwen in combat with a Speed −7 Effect (Speed 1) for Climb 1-square Advance floor check",
      async stage(ctx) {
        const { actor: syl } = await ctx.spawn(SYL, { col: 0, row: 0 });
        await ctx.spawn(ORC, { col: 4, row: 0 });
        const fx = await ctx.createWorldEffect("Speed −7 (Test)", [{
          ruleType: "stats", stat: "speed", amount: -7, countsAs: "increase"   // v0.0.900: a bonus stops at −4 (book, the bonus cap)
        }]);
        const { createEffect } = await import("./effects.mjs");
        await createEffect(syl, fx, syl);
        await ctx.startCombat();
        await ctx.select(SYL);
      }
    },

    "rules-climb-cost": {
      mode: "stage",
      summary: "Stages Sylwen in combat (starts without Climb Feature; drag Climb from the checklist link after testing)",
      async stage(ctx) {
        const { actor: syl } = await ctx.spawn(SYL, { col: 0, row: 0 });
        await ctx.spawn(ORC, { col: 4, row: 0 });
        await ctx.startCombat();
        await ctx.select(SYL);
        await ctx.openSheet(syl);
      }
    },

    // ---- 4. Party 1 vs Ash Cult ----
    "n894-hud-stamps": {
      mode: "stage",
      summary: "Stages Thaugrim selected for HUD hover stamps check",
      async stage(ctx) {
        await ctx.spawn(THAU, { col: 0, row: 0 });
        await ctx.select(THAU);
      }
    },

    "n881-hud": {
      mode: "stage",
      summary: "Stages Durnik Hearthguard and Ash Templar for HUD Features tab & AP stamps check",
      async stage(ctx) {
        await ctx.spawn(DURNIK, { col: -1, row: 0 });
        await ctx.spawn(TEMPLAR, { col: 2, row: 0 });
        await ctx.select(DURNIK);
      }
    },

    "n885-hud-discs": {
      mode: "stage",
      summary: "Stages Ash Templar (selected) next to an Orc Warrior with a Condition for [V]/[R] HUD & disc overlap check",
      async stage(ctx) {
        await ctx.spawn(TEMPLAR, { col: 0, row: 0 });
        const { actor: orc } = await ctx.spawn(ORC, { col: 1, row: 0 });
        await ctx.applyEffect(orc, "Vulnerable");
        await ctx.select(TEMPLAR);
      }
    },

    "n884-talent-category": {
      mode: "stage",
      summary: "Stages Durnik Hearthguard and opens his sheet to inspect Oath of Burden & Bear the Blow",
      async stage(ctx) {
        const { actor: dur } = await ctx.spawn(DURNIK, { placeToken: false });
        await ctx.dropItem(dur, [`${F}.features`], /^shared burden$/i);   // v0.0.909: no pregen has a Combat Talent
        await ctx.openSheet(dur);
      }
    },

    "n865-judge-range": {
      mode: "stage",
      summary: "Stages Durnik Hearthguard and Ash Acolyte 12 squares apart in combat for Judge range check",
      async stage(ctx) {
        await ctx.spawn(DURNIK, { col: -6, row: 0 });
        await ctx.spawn(ACOLYTE, { col: 6, row: 0 });
        await ctx.startCombat();
        await ctx.select(DURNIK);
        await ctx.target(ACOLYTE);
      }
    },

    "n886-strained": {
      mode: "stage",
      summary: "Stages Thaugrim Strained (half Resolve) in combat and opens his sheet for Speed −1 check",
      async stage(ctx) {
        const { actor: th } = await ctx.spawn(THAU, { col: 0, row: 0 });
        await ctx.spawn(ORC, { col: 3, row: 0 });
        await ctx.setHealth(th, { strained: true });
        await ctx.startCombat();
        await ctx.select(THAU);
        await ctx.openSheet(th);
      }
    },

    "n877-battering-charge": {
      mode: "stage",
      summary: "Stages Thaugrim, Durnik (ally), an Orc 2 sq away, and a Bloodied Orc behind Durnik in combat",
      async stage(ctx) {
        await ctx.spawn(THAU, { col: -2, row: 0 });
        await ctx.spawn(DURNIK, { col: -1, row: 1 });
        await ctx.spawn(ORC, { key: "Orc Warrior (2 sq)", col: 0, row: 0 });
        const { actor: bloodiedOrc } = await ctx.spawn(ORC, { key: "Orc Warrior (Bloodied)", col: 1, row: 1 });
        await ctx.setHealth(bloodiedOrc, { bloodied: true });
        await ctx.startCombat();
        await ctx.select(THAU);
        await ctx.target("Orc Warrior (2 sq)");
      }
    },

    "n873-brutish-grip": {
      mode: "stage",
      summary: "Stages Thaugrim with Brutish Grip added (holding Mattock) adjacent to Orc Warrior in combat",
      async stage(ctx) {
        const { actor: th } = await ctx.spawn(THAU, { col: 0, row: 0 });
        await ctx.spawn(ORC, { col: 1, row: 0 });
        await ctx.dropItem(th, [`${F}.features`], /^brutish grip$/i);
        await ctx.startCombat();
        await ctx.select(THAU);
        await ctx.target(ORC);
      }
    },

    "n868-oa-reach": {
      mode: "stage",
      summary: "Stages Thaugrim with Mattock Range set to 2, 2 squares from Orc Warrior in combat",
      async stage(ctx) {
        const { actor: th } = await ctx.spawn(THAU, { col: -1, row: 0 });
        await ctx.dropItem(th, [`${F}.features`], /^opportunity attack$/i);   // v0.0.909: no pregen has a Combat Talent
        await ctx.spawn(ORC, { col: 1, row: 0 });
        const mattock = th.items.find(i => i.type === "weapon" && /mattock/i.test(i.name));
        if (mattock) await mattock.update({ "system.range": "2", "system.wielded": true });
        await ctx.startCombat();
        await ctx.select(ORC);
      }
    },

    "n868-oa-stand": {
      mode: "stage",
      summary: "Stages Thaugrim adjacent to a Prone Orc Warrior in combat for Opportunity Attack on Stand",
      async stage(ctx) {
        const { actor: th } = await ctx.spawn(THAU, { col: 0, row: 0 });
        await ctx.dropItem(th, [`${F}.features`], /^opportunity attack$/i);   // v0.0.909: no pregen has a Combat Talent
        const { actor: orc } = await ctx.spawn(ORC, { col: 1, row: 0 });
        await ctx.applyEffect(orc, "Prone");
        await ctx.startCombat();
        await ctx.select(ORC);
      }
    },

    "n883-witch-cards": {
      mode: "stage",
      summary: "Stages Tirza and opens her sheet to inspect Hexing Stare, Lay a Hex, Crooked Step & Feed on Misery",
      async stage(ctx) {
        const { actor: tirza } = await ctx.spawn(TIRZA, { placeToken: false });
        await ctx.openSheet(tirza);
      }
    },

    "n865-witch-targets": {
      mode: "stage",
      summary: "Stages Tirza and opens her sheet to check Hexing Stare, Crooked Step & Hold the Hex target lines",
      async stage(ctx) {
        const { actor: tirza } = await ctx.spawn(TIRZA, { placeToken: false });
        await ctx.openSheet(tirza);
      }
    },

    "n867-hold-the-hex": {
      mode: "stage",
      summary: "Stages Tirza and an Ash Acolyte already Riled (by Tirza) in combat for Hold the Hex check",
      async stage(ctx) {
        const { actor: tirza } = await ctx.spawn(TIRZA, { col: -1, row: 0 });
        const { actor: aco } = await ctx.spawn(ACOLYTE, { col: 2, row: 0 });
        await ctx.startCombat();
        await ctx.applyEffect(aco, "Riled", { origin: tirza, value: 2 });
        await ctx.select(TIRZA);
        await ctx.target(ACOLYTE);
      }
    },

    "n875-reach-spell": {
      mode: "stage",
      summary: "Stages Tirza 14 squares from an Orc Warrior in combat for Mind Needle + Reach Spell check",
      async stage(ctx) {
        const { actor: tir } = await ctx.spawn(TIRZA, { col: -7, row: 0 });
        await ctx.dropItem(tir, [`${F}.actions`], /^mind needle$/i);   // v0.0.937: not one of her three spells
        await ctx.dropItem(tir, [`${F}.features`], /^reach spell$/i);   // v0.0.909: no pregen has a Combat Talent
        await ctx.spawn(ORC, { col: 7, row: 0 });
        await ctx.startCombat();
        await ctx.select(TIRZA);
        await ctx.target(ORC);
      }
    },

    "n863-mind-needle-exposed": {
      mode: "stage",
      summary: "Stages Tirza, Ragde, and a Strained Goblin Sneak in combat for Mind Needle (Exposed) check",
      async stage(ctx) {
        const { actor: tirza } = await ctx.spawn(TIRZA, { col: -2, row: 0 });
        await ctx.spawn(RAGDE, { col: -2, row: 1 });
        const { actor: gob } = await ctx.spawn(GOB, { col: 2, row: 0 });
        await ctx.dropItem(tirza, [`${F}.actions`], /^mind needle$/i);
        await ctx.setHealth(gob, { strained: true });   // v0.0.942: a Strained line reads the target
        await ctx.startCombat();
        await ctx.select(TIRZA);
        await ctx.target(GOB);
      }
    },

    "n863-feed-on-misery": {
      mode: "stage",
      summary: "Stages Tirza vs a Riled Goblin Sneak and an unconditioned Goblin Sneak in combat",
      async stage(ctx) {
        const { actor: tirza } = await ctx.spawn(TIRZA, { col: -2, row: 0 });
        const { actor: g1 } = await ctx.spawn(GOB, { key: "Goblin Sneak (Riled)", col: 2, row: 0 });
        await ctx.spawn(GOB, { key: "Goblin Sneak #2", col: 2, row: 1 });
        await ctx.dropItem(tirza, [`${F}.actions`], /^mind needle$/i);   // v0.0.937
        await ctx.startCombat();
        await ctx.applyEffect(g1, "Riled", { origin: tirza, value: 1 });
        await ctx.select(TIRZA);
        await ctx.target("Goblin Sneak (Riled)");
      }
    },

    "n862-frays-surge": {
      mode: "stage",
      summary: "Stages Tirza (at 0 Surge) and a Goblin Sneak in combat for Frays of Sleep Surge check",
      async stage(ctx) {
        const { actor: tirza } = await ctx.spawn(TIRZA, { col: -2, row: 0 });
        await ctx.spawn(GOB, { col: 2, row: 0 });
        await ctx.startCombat();
        await ctx.setHealth(tirza, { surge: 0 });
        await ctx.select(TIRZA);
        await ctx.target(GOB);
      }
    },

    "n883-channel-elements": {
      mode: "stage",
      summary: "Stages Ragde in combat and opens Channel Elements' card",
      async stage(ctx) {
        const { actor: rag } = await ctx.spawn(RAGDE, { col: -1, row: 0 });
        await ctx.spawn(ORC, { col: 2, row: 0 });
        await ctx.startCombat();
        await ctx.select(RAGDE);
        const ce = rag.items.find(i => i.type === "action" && /channel elements/i.test(i.name));
        if (ce) await ctx.openSheet(ce);
      }
    },

    "n895-band-banes": {
      mode: "stage",
      summary: "Stages Ragde (Earth Gate active) 6 squares from Ash Priest in combat for range band Banes check",
      async stage(ctx) {
        const { actor: rag } = await ctx.spawn(RAGDE, { col: -3, row: 0 });
        await ctx.dropItem(rag, [`${F}.features`], /^weapon infusion$/i);   // v0.0.909: no pregen has a Combat Talent
        await ctx.spawn(PRIEST, { col: 3, row: 0 });
        await ctx.startCombat();
        await ctx.applyEffect(rag, d => /^earth gate$/i.test(d.name ?? ""));
        await ctx.select(RAGDE);
        await ctx.target(PRIEST);
      }
    },

    "n875-weapon-infusion": {
      mode: "stage",
      summary: "Stages Ragde with Fire Gate active and an Orc Warrior in combat for Weapon Infusion check",
      async stage(ctx) {
        const { actor: rag } = await ctx.spawn(RAGDE, { col: -2, row: 0 });
        await ctx.dropItem(rag, [`${F}.features`], /^weapon infusion$/i);   // v0.0.909: no pregen has a Combat Talent
        await ctx.spawn(ORC, { col: 2, row: 0 });
        await ctx.startCombat();
        await ctx.applyEffect(rag, d => /^fire gate$/i.test(d.name ?? ""));
        await ctx.select(RAGDE);
        await ctx.target(ORC);
      }
    },

    "n878-fault-line": {
      mode: "stage",
      summary: "Stages Ragde with two Orc Warriors 5 and 7 squares away in combat for Fault Line check",
      async stage(ctx) {
        await ctx.spawn(RAGDE, { col: -3, row: 0 });
        await ctx.spawn(ORC, { key: "Orc Warrior (5 sq)", col: 2, row: 0 });
        await ctx.spawn(ORC, { key: "Orc Warrior (7 sq)", col: 4, row: 0 });
        await ctx.startCombat();
        await ctx.select(RAGDE);
      }
    },

    "n862-elemental-blast": {
      mode: "stage",
      summary: "Stages Ragde with a Goblin at 2 sq, a Goblin at 6 sq, and a Bloodied Goblin in combat",
      async stage(ctx) {
        await ctx.spawn(RAGDE, { col: -3, row: 0 });
        await ctx.spawn(GOB, { key: "Goblin Sneak (2 sq)", col: -1, row: 0 });
        await ctx.spawn(GOB, { key: "Goblin Sneak (6 sq)", col: 3, row: 0 });
        const { actor: gB } = await ctx.spawn(GOB, { key: "Goblin Sneak (Bloodied)", col: 0, row: 1 });
        await ctx.setHealth(gB, { bloodied: true });
        await ctx.startCombat();
        await ctx.select(RAGDE);
        await ctx.target("Goblin Sneak (2 sq)");
      }
    },

    "n862-living-stone": {
      mode: "stage",
      summary: "Stages Ragde with Earth Gate active adjacent to Orc Warrior in combat for Living Stone Interrupt",
      async stage(ctx) {
        const { actor: rag } = await ctx.spawn(RAGDE, { col: 0, row: 0 });
        await ctx.spawn(ORC, { col: 1, row: 0 });
        await ctx.startCombat();
        await ctx.applyEffect(rag, d => /^earth gate$/i.test(d.name ?? ""));
        await ctx.select(ORC);
        await ctx.target(RAGDE);
      }
    },

    "n871-heat-haze-toggle": {
      mode: "stage",
      summary: "Stages Ragde with Fire Gate + Heat Haze (Smoke) active in combat for 0 AP toggle check",
      async stage(ctx) {
        const { actor: rag } = await ctx.spawn(RAGDE, { col: -1, row: 0 });
        await ctx.spawn(ORC, { col: 2, row: 0 });
        await ctx.startCombat();
        await ctx.applyEffect(rag, d => /^fire gate$/i.test(d.name ?? ""));
        await ctx.applyEffect(rag, d => /^heat haze \(smoke\)$/i.test(d.name ?? ""));
        await ctx.select(RAGDE);
      }
    },

    "n869-heat-haze-cover": {
      mode: "stage",
      summary: "Stages Ragde (Fire Gate active) between Durnik and Orc Warrior in combat for Heat Haze Medium cover",
      async stage(ctx) {
        await ctx.spawn(DURNIK, { col: -2, row: 0 });
        const { actor: rag } = await ctx.spawn(RAGDE, { col: 0, row: 0 });
        await ctx.spawn(ORC, { col: 2, row: 0 });
        await ctx.startCombat();
        await ctx.applyEffect(rag, d => /^fire gate$/i.test(d.name ?? ""));
        await ctx.select(RAGDE);
      }
    },

    "n889-kindling": {
      mode: "stage",
      summary: "Stages Thaugrim, Tirza, Ash Priest, and two Ash Acolytes (one Staggered) in combat for Kindling",
      async stage(ctx) {
        await ctx.spawn(THAU, { col: -1, row: 0 });
        await ctx.spawn(TIRZA, { col: -2, row: 1 });
        await ctx.spawn(ACOLYTE, { key: "Ash Acolyte", col: 0, row: 0 });
        const { actor: stag } = await ctx.spawn(ACOLYTE, { key: "Ash Acolyte (Staggered)", col: 0, row: 1 });
        await ctx.spawn(PRIEST, { col: 2, row: 0 });
        await ctx.startCombat();
        await ctx.applyEffect(stag, "Staggered (Reactions)");
        await ctx.select(THAU);
        await ctx.target("Ash Acolyte");
      }
    },

    // ---- 5. Classic Party vs Orc / Goblin / Wisp / Ogre ----
    "n857-hammer-then-beak": {
      mode: "stage",
      summary: "Stages Aveline wielding Nadziak (Mastery 10) vs Orc Warrior in combat for Hammer Then Beak",
      async stage(ctx) {
        const { actor: ave } = await ctx.spawn(AVE, { col: 0, row: 0 });
        await ctx.spawn(ORC, { col: 1, row: 0 });
        await ctx.dropWeapon(ave, "Nadziak", { hand: "main", mastery: 10 });
        await ctx.startCombat();
        await ctx.select(AVE);
        await ctx.target(ORC);
      }
    },

    "n880-warn-mark": {
      mode: "stage",
      summary: "Stages Aveline with a standing Orc Warrior and a Prone Orc Warrior in combat for ⚠ mark check",
      async stage(ctx) {
        await ctx.spawn(AVE, { col: 0, row: 0 });
        await ctx.spawn(ORC, { key: "Orc Warrior", col: 1, row: 0 });
        const { actor: pOrc } = await ctx.spawn(ORC, { key: "Orc Warrior (Prone)", col: 1, row: 1 });
        await ctx.applyEffect(pOrc, "Prone");
        await ctx.startCombat();
        await ctx.select(AVE);
        await ctx.target("Orc Warrior");
      }
    },

    "loh-line-distance": {
      mode: "stage",
      summary: "Stages Durgan 6 squares from Aveline in combat for Lay On Hands straight-line Speed cap check",
      async stage(ctx) {
        await ctx.spawn(DUR, { col: -3, row: 0 });
        await ctx.spawn(AVE, { col: 3, row: 0 });
        await ctx.spawn(ORC, { col: 4, row: 1 });
        await ctx.startCombat();
        await ctx.select(DUR);
        await ctx.target(AVE);
      }
    },

    "n858-wounding-shot": {
      mode: "stage",
      summary: "Stages Sylwen wielding Hunting Bow (Mastery 10) vs Orc Warrior in combat for Wounding Shot",
      async stage(ctx) {
        const { actor: syl } = await ctx.spawn(SYL, { col: -2, row: 0 });
        await ctx.spawn(ORC, { col: 2, row: 0 });
        await ctx.dropWeapon(syl, "Hunting Bow", { hand: "main", mastery: 10 });
        await ctx.startCombat();
        await ctx.select(SYL);
        await ctx.target(ORC);
      }
    },

    "n858-boss-punch": {
      mode: "stage",
      summary: "Stages Tobin wielding Dirk + off-hand Buckler (Mastery 10) vs two Orc Warriors in combat",
      async stage(ctx) {
        const { actor: tob } = await ctx.spawn(TOB, { col: 0, row: 0 });
        await ctx.spawn(ORC, { key: "Orc Warrior #1", col: 1, row: 0 });
        await ctx.spawn(ORC, { key: "Orc Warrior #2", col: 1, row: 1 });
        await ctx.dropWeapon(tob, "Buckler", { hand: "off", mastery: 10 });
        await ctx.startCombat();
        await ctx.select(TOB);
        await ctx.target("Orc Warrior #1");
      }
    },

    "n880-guard-ignored": {
      mode: "stage",
      summary: "Stages Tobin adjacent to an Orc Warrior with Guard 5 in combat for Gap Thrust Guard-ignored check",
      async stage(ctx) {
        await ctx.spawn(TOB, { col: 0, row: 0 });
        const { actor: orc } = await ctx.spawn(ORC, { col: 1, row: 0 });
        await ctx.startCombat();
        await ctx.grantGuard(orc, 5);
        await ctx.select(TOB);
        await ctx.target(ORC);
      }
    },

    "n880-hide-combat": {
      mode: "stage",
      summary: "Stages Goblin Sneak & Aveline in combat plus an extra Orc Warrior token outside the combat",
      async stage(ctx) {
        await ctx.spawn(GOB, { col: -1, row: 0 });
        await ctx.spawn(AVE, { col: 2, row: 0 });
        await ctx.spawn(ORC, { key: "Orc Warrior (not in combat)", col: 2, row: 2 });
        await ctx.startCombat([GOB, AVE]);
        await ctx.select(GOB);
      }
    },

    "stack-two-auras": {
      mode: "stage",
      summary: "Stages Aveline & Durgan with the same hand-made '+1 Defense, Support' Aura Effect around Sylwen",
      async stage(ctx) {
        const { actor: ave } = await ctx.spawn(AVE, { col: 0, row: 0 });
        await ctx.spawn(SYL, { col: 1, row: 0 });
        const { actor: dur } = await ctx.spawn(DUR, { col: 2, row: 0 });
        const gift = await ctx.createWorldEffect("Steady Ranks (Test)", [{
          ruleType: "stats", stat: "defense", defense: "armor", amount: 1, countsAs: "bonus", named: "support"
        }]);
        const aura = await ctx.createWorldEffect("Steady Ranks Aura (Test)", [{
          ruleType: "aura", size: "2", inside: [{ row: "givesEffect", affects: "allies", effect: { uuid: gift.uuid, name: gift.name } }]
        }]);
        const { createEffect } = await import("./effects.mjs");
        await createEffect(ave, aura, ave);
        await createEffect(dur, aura, dur);
        await ctx.select(AVE);
      }
    },

    "chain-save-crit": {
      mode: "stage",
      summary: "Stages Ogre Chieftain with pre-built Test Save Chain Action targeting Aveline, Durgan & Sylwen",
      async stage(ctx) {
        await ctx.spawn(AVE, { col: -2, row: 0 });
        await ctx.spawn(DUR, { col: -2, row: 1 });
        await ctx.spawn(SYL, { col: -2, row: 2 });
        const { actor: ogre } = await ctx.spawn(OGRE, { col: 2, row: 1 });
        await addChainSaveAction(ogre);
        await ctx.startCombat();
        await ctx.select(OGRE);
        await ctx.target(AVE, { releaseOthers: true });
        await ctx.target(DUR, { releaseOthers: false });
        await ctx.target(SYL, { releaseOthers: false });
      }
    },

    // ---- 6. Multi-Client & Dice So Nice ----
    "chain-save": {
      mode: "stage",
      summary: "Stages Ogre Chieftain with pre-built Test Save Chain Action targeting Aveline, Durgan, Sylwen & Kaela",
      async stage(ctx) {
        await ctx.spawn(AVE, { col: -2, row: 0 });
        await ctx.spawn(DUR, { col: -2, row: 1 });
        await ctx.spawn(SYL, { col: -2, row: 2 });
        await ctx.spawn(KAE, { col: -2, row: 3 });
        const { actor: ogre } = await ctx.spawn(OGRE, { col: 2, row: 1 });
        await addChainSaveAction(ogre);
        await ctx.startCombat();
        await ctx.select(OGRE);
        await ctx.target(AVE, { releaseOthers: true });
        await ctx.target(DUR, { releaseOthers: false });
        await ctx.target(SYL, { releaseOthers: false });
        await ctx.target(KAE, { releaseOthers: false });
      }
    },

    "chain-order": {
      mode: "stage",
      summary: "Stages Tobin targeting Orc Warrior, Goblin Sneak & Ogre Chieftain in combat for Chain order check",
      async stage(ctx) {
        await ctx.spawn(TOB, { col: -2, row: 1 });
        await ctx.spawn(ORC, { col: 1, row: 0 });
        await ctx.spawn(GOB, { col: 1, row: 1 });
        await ctx.spawn(OGRE, { col: 1, row: 2 });
        await ctx.startCombat();
        await ctx.select(TOB);
        await ctx.target(ORC, { releaseOthers: true });
        await ctx.target(GOB, { releaseOthers: false });
        await ctx.target(OGRE, { releaseOthers: false });
      }
    },

    "chain-begin": {
      mode: "stage",
      summary: "Stages Tobin targeting Orc Warrior (with 1 Bane vs Tumble Effect), Goblin Sneak & Ogre Chieftain",
      async stage(ctx) {
        await ctx.spawn(TOB, { col: -2, row: 1 });
        const { actor: orc } = await ctx.spawn(ORC, { col: 1, row: 0 });
        await ctx.spawn(GOB, { col: 1, row: 1 });
        await ctx.spawn(OGRE, { col: 1, row: 2 });
        await addTumbleBane(ctx, orc);
        await ctx.startCombat();
        await ctx.select(TOB);
        await ctx.target(ORC, { releaseOthers: true });
        await ctx.target(GOB, { releaseOthers: false });
        await ctx.target(OGRE, { releaseOthers: false });
      }
    },

    "chain-gm": {
      mode: "stage",
      summary: "Stages Tobin targeting Orc Warrior (with 1 Bane vs Tumble Effect), Goblin Sneak & Ogre Chieftain",
      async stage(ctx) {
        await ctx.spawn(TOB, { col: -2, row: 1 });
        const { actor: orc } = await ctx.spawn(ORC, { col: 1, row: 0 });
        await ctx.spawn(GOB, { col: 1, row: 1 });
        await ctx.spawn(OGRE, { col: 1, row: 2 });
        await addTumbleBane(ctx, orc);
        await ctx.startCombat();
        await ctx.select(TOB);
        await ctx.target(ORC, { releaseOthers: true });
        await ctx.target(GOB, { releaseOthers: false });
        await ctx.target(OGRE, { releaseOthers: false });
      }
    },

    "dsn-effects-wait": {
      mode: "stage",
      summary: "Stages Kaela vs a Vulnerable Orc Warrior in combat for Blood Bloom + Dice So Nice check",
      async stage(ctx) {
        await ctx.spawn(KAE, { col: -2, row: 0 });
        const { actor: orc } = await ctx.spawn(ORC, { col: 2, row: 0 });
        await ctx.startCombat();
        await ctx.applyEffect(orc, "Vulnerable", { value: 1 });
        await ctx.select(KAE);
        await ctx.target(ORC);
      }
    }
  };
}
