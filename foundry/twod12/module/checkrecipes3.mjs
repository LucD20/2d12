// v0.0.861 (Lucas, 2026-12-18: "Check which things from the checklist can be auto-ran", then "yes"): the auto recipes of the checklist's tests
// whose Expect reads from the world's data and an Action's roll window, nothing to look at. Each key is a test id of foundry/to-test.md (group
// "To automate"); checkauto.mjs merges them into RECIPES. As in checkrecipes.mjs, a recipe only writes to the staged (tagged) actors.
import { recipeHelpers } from "./checkrecipes.mjs";

const F = "twod12";
const AVE = "Aveline (level 1)", DUR = "Durgan (level 1)", SYL = "Sylwen (level 1)", TOB = "Tobin (level 1)", DURNIK = "Durnik Hearthguard (level 1)";
const ORC = "Orc Warrior", GOB = "Goblin Sneak", OGRE = "Ogre Chieftain", TEMPLAR = "Ash Templar";

/** The recipes; h: checkauto.mjs's helpers { sleep, waitFor, findCompendiumDoc }. */
export function moreRecipes3(h) {
  const { sleep, findCompendiumDoc } = h;
  const { PACK_WEAPONS, breakdowns, rowNames, wear, useWindow, closeRoll } = recipeHelpers(h);

  /** A Tier's damage parts as a short sign: "1d4!", "W+M", "W+D+M", "W+2D+M" ("" when the Tier deals none). */
  const sign = parts => (Array.isArray(parts) ? parts : []).map(p => (p.dice ? p.dice : p.useW ? `${Number(p.wCount) > 1 ? p.wCount : ""}W`
    : p.useD ? `${Number(p.dCount) > 1 ? p.dCount : ""}D` : p.useAt ? "M" : "")).filter(Boolean).join("+");
  const techOf = (actor, re) => (actor?.itemTypes?.action ?? []).find(i => i.system?.category === "Weapon Technique" && re.test(i.name)) ?? null;
  /** The weapon's Mastery set to `value` (the actor flag mastery.mjs reads), so its Technique unlocks. */
  async function setMastery(actor, weapon, value) {
    const M = await import("./mastery.mjs"), group = M.groupOf(weapon);
    await actor.setFlag(F, "mastery", { ...M.masteryOf(actor), [M.masteryKey(group)]: { name: group, value } });
    await sleep(120);
  }
  /** A compendium weapon added as a drop adds it (with its Technique: grants.mjs handleDrop), then held in `hand` ("main": the others let go). */
  async function arm(actor, name, hand = "main") {
    const src = await findCompendiumDoc([PACK_WEAPONS], name);
    if (!src) return null;
    const had = new Set(actor.items.map(i => i.id));
    const G = await import("./grants.mjs");
    await G.handleDrop(actor, src);
    await sleep(250);
    const w = (actor.itemTypes?.weapon ?? []).find(i => !had.has(i.id) && i.name === name) ?? null;
    if (!w) return null;
    if (hand === "main") for (const o of actor.itemTypes?.weapon ?? []) if (o.id !== w.id && o.system?.wielded) await o.update({ "system.wielded": false });
    await w.update({ "system.wielded": true, "system.hand": hand === "off" ? "off" : "" });
    await sleep(150);
    return w;
  }
  const wieldedOf = (actor, name) => (actor?.itemTypes?.weapon ?? []).find(w => w.name === name) ?? null;

  return {
    "n861-techniques-auto": {
      mode: "auto",
      summary: "Each Weapon Technique of v0.0.858 at Mastery 10: its Tier lines and riders (Pressed, Reposition, Slid, Lingering, Winded, Boons), and its roll window opens",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        await ctx.spawn(AVE, { col: 0, row: 0 });
        await ctx.spawn(DUR, { col: 0, row: 2 });
        await ctx.spawn(TOB, { col: 2, row: 2 });
        await ctx.spawn(SYL, { col: 6, row: 1 });
        await ctx.spawn(ORC, { col: 1, row: 1 });
        const BA = ["1d4!", "W+M", "W+D+M"], DICE = ["1d4!", "W+D", "W+2D+M"];
        const has = re => x => re.test(x), hasNot = re => x => !re.test(x);
        const cases = [
          { key: AVE, re: /^thwart cut$/i, lines: BA, fx: [has(/pressed\|value:1\b/), has(/pressed\|value:2\b/), has(/pressed\|value:2\b/)] },
          { key: DUR, re: /^seizing cut$/i, lines: ["", "W+M", "W+M"], fx: [has(/reposition\|distance:2\b/), has(/reposition\|distance:2\b/), has(/slid\|distance:2\b.*grabbed/)] },
          { key: SYL, re: /^circling shot$/i, lines: BA, fx: [hasNot(/evade/i), hasNot(/evade/i), hasNot(/evade/i)], opts: { noSetup: true } },
          { key: SYL, weapon: "Hunting Bow", re: /^wounding shot$/i, lines: BA, fx: [hasNot(/lingering/), has(/lingering\|dmg:2\b/), has(/lingering\|dmg:3\b/)] },
          { key: TOB, re: /^gap thrust$/i, lines: DICE, fx: [] },
          { key: TOB, weapon: "Kukri", re: /^hacking draw$/i, lines: DICE, fx: [has(/winded\|value:1\b/), has(/winded\|value:1\b/), has(/winded\|value:2\b/)] },
          { key: TOB, weapon: "Buckler", hand: "off", re: /^boss punch$/i, lines: BA, fx: [has(/value:1\]\{gains 1 Boon/), has(/value:2\]\{gains 2 Boons/), has(/value:2\]\{gains 2 Boons/)] }
        ];
        for (const c of cases) {
          const actor = ctx.actors.get(c.key), what = c.re.source.replace(/[\^$\\]/g, "");
          const w = c.weapon ? await arm(actor, c.weapon, c.hand) : null;
          if (c.weapon) a.check(`${c.key} holds a ${c.weapon}${c.hand === "off" ? " in the off hand" : ""}`, Boolean(w?.system?.wielded));
          const item = techOf(actor, c.re);
          a.check(`${c.key} has ${what}`, Boolean(item));
          if (!item) continue;
          const weapon = w ?? actor.items.get(item.getFlag(F, "weaponId") ?? "") ?? null;
          if (weapon) await setMastery(actor, weapon, 10);
          const v = item.system?.versions?.[0] ?? {};
          for (const n of [1, 2, 3]) a.equal(`${what}, Tier ${n}'s damage`, sign(v[`t${n}`]), c.lines[n - 1]);
          for (const [k, test] of c.fx.entries()) { const x = String(v[`x${k + 1}`] ?? ""); a.check(`${what}, Tier ${k + 1}'s rider`, test(x), x.slice(0, 200) || "(none)"); }
          // the roll window (rolldlg.mjs: tiers { 1: { parts: [{ pool, t, sub }] } }, the weapon's numbers resolved): it opens, a Tier with damage on the card has some
          const r = await useWindow(ctx, a, c.key, c.re, [ORC], { noHandle: true, ...(c.opts ?? {}) });
          if (!r) continue;
          const tiers = r.app?.inp?.tiers ?? r.app?.inp?.versions?.[0]?.tiers ?? null;
          if (tiers) for (const n of [1, 2, 3]) { const parts = tiers[n]?.parts ?? []; a.check(`${what}'s window, Tier ${n}: ${c.lines[n - 1] ? "damage" : "no damage"}`, (parts.length > 0) === Boolean(c.lines[n - 1]), parts.map(p => p.t).join(" + ") || "(none)"); }
          await closeRoll(r);
        }
      }
    },

    "n861-card-data-auto": {
      mode: "auto",
      summary: "The Hauberk's material and text, Natural Armor (Scale)'s rule, Shield Wall's text (8 + your Arms Modifier)",
      async run(ctx, a) {
        const C = await import("./config.mjs");
        const mats = Object.keys(C.TWOD12?.armorMaterials ?? {});
        a.equal("Five armor materials to choose from", mats.length, 5);
        const hb = await findCompendiumDoc([PACK_WEAPONS], "Hauberk");
        a.equal("The Hauberk's material", hb?.system?.material ?? "(none)", "mail");
        const hbText = String(hb?.system?.description || hb?.system?.text || "").replace(/<[^>]+>/g, " ");
        a.check('Its text says "Medium, Mail."', /Medium, Mail\./.test(hbText), hbText.slice(0, 160));
        const fp = game.packs.get(`${F}.features`), naHit = fp ? (await fp.getIndex()).find(e => /^natural armor \(scale\)$/i.test(String(e.name ?? ""))) : null;   // a card's name as a pattern (t164)
        const na = naHit ? await fp.getDocument(naHit._id) : null;
        const RQ = await import("./rulequery.mjs"), naRules = RQ.itemRules(na?.system ?? {});
        const rule = naRules.find(r => r.stat === "material");
        a.check("Natural Armor (Scale) has a material rule, Scale, with no amount", rule?.material === "scale" && !Number(rule?.amount), JSON.stringify(naRules).slice(0, 200));
        const FR = await import("./fxrules.mjs");
        const said = rule ? FR.sentence(rule) : "";
        a.check('Its rule reads "Counts as wearing Scale"', /^Counts as wearing Scale/.test(said), said);
        const { actor: dk } = await ctx.spawn(DURNIK, { placeToken: false });
        const sw = techOf(dk, /^shield wall$/i);
        const swText = String(sw?.system?.versions?.[0]?.effects ?? sw?.system?.effects ?? "");
        a.check("Durnik has Shield Wall", Boolean(sw));
        a.check('Shield Wall reads "by 8 + your Arms Modifier"', /Vigor damage to them by 8 \+ your Arms Modifier\./.test(swText), swText.slice(0, 220));
      }
    },

    "n861-npc-gear-auto": {
      mode: "auto",
      summary: "The playtest NPCs' Gear: the Orc's Handaxe, Spear and Hauberk; the Goblin's Dirk and Buff Coat; the Ogre's Mace and Natural Armor (Leather); the Templar's Arming Sword and Field Harness",
      async run(ctx, a) {
        const held = (actor, n) => Boolean(wieldedOf(actor, n)?.system?.wielded);
        const worn = (actor, n) => (actor.itemTypes?.armor ?? []).some(x => x.name === n && x.system?.worn);
        const list = actor => (actor.items ?? []).filter(i => ["weapon", "armor", "feature"].includes(i.type)).map(i => `${i.name}${i.system?.wielded ? " (held)" : ""}${i.system?.worn ? " (worn)" : ""}`).join(", ");
        const { actor: orc } = await ctx.spawn(ORC, { placeToken: false });
        a.check("The Orc holds a Handaxe, has a Spear not in hand, wears a Hauberk", held(orc, "Handaxe") && Boolean(wieldedOf(orc, "Spear")) && !held(orc, "Spear") && worn(orc, "Hauberk"), list(orc));
        const { actor: gob } = await ctx.spawn(GOB, { placeToken: false });
        a.check("The Goblin holds a Dirk and wears a Buff Coat", held(gob, "Dirk") && worn(gob, "Buff Coat"), list(gob));
        const { actor: ogre } = await ctx.spawn(OGRE, { placeToken: false });
        a.check("The Ogre holds a Mace and has Natural Armor (Leather)", held(ogre, "Mace") && ogre.items.some(i => i.type === "feature" && /^natural armor \(leather\)$/i.test(i.name)), list(ogre));
        const { actor: tem } = await ctx.spawn(TEMPLAR, { placeToken: false });
        a.check("The Templar holds an Arming Sword and wears a Field Harness", held(tem, "Arming Sword") && worn(tem, "Field Harness"), list(tem));
      }
    },

    "n861-npc-armor-auto": {
      mode: "auto",
      summary: "The Orc Warrior puts on a Buff Coat in a combat: its Armor Defense, Ward Defense and Speed don't change, and no armor row shows in them or its Basic Attack's window",
      async run(ctx, a) {
        if (!ctx.hasScene()) { a.check("An active scene", false, "no active scene"); return; }
        const { actor: orc } = await ctx.spawn(ORC, { col: 0, row: 0 });
        await ctx.spawn(AVE, { col: 1, row: 0 });
        const before = await breakdowns(orc);
        const coat = await wear(orc, "Buff Coat");
        a.check("The Orc wears the Buff Coat", Boolean(coat?.system?.worn));
        await ctx.startCombat();
        await sleep(300);
        const after = await breakdowns(orc);
        for (const k of ["ad", "wd", "speed"]) {
          a.equal(`${after[k].label} doesn't change`, after[k].total, before[k].total);
          a.check(`${after[k].label}: no armor row`, !rowNames(after[k]).some(n => /buff coat|light armor/i.test(n)), rowNames(after[k]).join(", "));
        }
        const r = await useWindow(ctx, a, ORC, /^basic attack$/i, [AVE]);
        if (!r) return;
        const armorLines = (r.lines ?? []).filter(l => /buff coat|light armor/i.test(`${l.name} ${l.text ?? ""}`));
        a.check("Its Basic Attack's window shows no armor line", !armorLines.length, armorLines.map(l => l.name).join(", "));
        await closeRoll(r);
      }
    }
  };
}
