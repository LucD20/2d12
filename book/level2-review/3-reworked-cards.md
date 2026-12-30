# Batch 3: existing spells and Talents that were rewritten

Compared a72014b4 with HEAD, card by card, book JSON and Foundry tool files. **The merge lost none of main's fixes:** main touched only pictures and Wolf notes on these files (`bestiary.json`, Ashfall, Bandit Thug, Heat Shimmer, Single Gate), and all are at HEAD.

## 1. Verdicts

| Card | Verdict |
|---|---|
| Crooked Step | **Rework Foundry; Ask Lucas** (the cost changed) |
| Borrowed Pace | **Fix** (Foundry knocks the target Prone at once); the wording is better |
| Frays of Sleep | **Fix** (Foundry); Ask Lucas (lost −4 Resolve) |
| Cinder Stride | **Ask Lucas** (three decisions overturned) |
| Burning Ground, Heartfire, Blood Bloom | **Ask Lucas** (Lingering's price swapped) |
| Bear the Blow, Stone Blood | **Ask Lucas** (0R to 1R) |
| Opportunity Attack | **Fix** Foundry; confirm the three nerfs |
| Vicious Swing | Keep; its test is red |
| Weapon Infusion | **Fix** (wording and Foundry) |
| Elemental Blast (Earth) | **Ask Lucas** (now [Ranged]) |
| Fault Line | Fix (small); damage cut looks deliberate |
| Stonebind Grit, Mind Needle | Fix (small) |
| Heat Shimmer, Hexing Stare, Fire Bolt, Rime Strike, Reach Spell, Take Aim, Cold Domain, Shared Burden | Keep |

## 2. Findings, worst first

**1. Breaks play: Borrowed Pace, Tier 1, makes the target Prone on the cast (Foundry).** `party1-playtest.mjs`, card at line 308. The new sentence "Whenever an enemy's Action makes you Prone, the target falls Prone;" is turned by `gen.mjs:136` into two `@Condition[prone]` chips (seen in the built card; the old text built none; test t632 fails: "Borrowed Pace's Tier 1 gives no Condition by itself"). `inline.mjs:1414, 1424` (`giveSaveTier`) applies every condition chip in a Save's Tier by itself. Fix: add to its `version.sub` `["@Condition[prone]", "Prone"]`. Also:
- The Effect's COPY rule still copies Prone or Hindered from **any** cause; the card now says only "an enemy's Action".
- Foundry's Tier 3 lacks "(the spell isn't held [Woven])", and says "you may" where the book says "you can".

**2. Breaks play: Crooked Step does something else in Foundry.** The card (`witch.json:170`): "they take [R] 1d6! Ps or fall Prone after their first square". The Effects (`party1-playtest.mjs`, `TOLL`, line 867) still charge `ap: 1`, still say "costs 1 extra AP", and still answer only [Move] Actions, where the card says "move with an Action" (Evade and other movement included). A toll paid in damage is a new extension, so the Effects gate applies; until then, rate it Bronze, "by hand". See question 1.

**3. Breaks play: Frays of Sleep, Tier 1 (Foundry).** The built text is `@Condition[hindered|value:1]` with **no duration**, so Hindered 1 doesn't end after 2 rounds. The "1 Bane on all Rolls" is not in the Effect "Frays of Sleep (2 rounds)", though the note says Tier 1 gives it. The old card's `@Condition[exhausted|value:1|rounds:2]` did both. Fix: `sub: [["@Condition[hindered|value:1]{Hindered 1}", "@Condition[hindered|value:1|rounds:2]{Hindered 1}"]]` (`sub` runs on the converted text), plus a `rolls` rule for the Bane on the 2-round Effect.

**4. Wrong: Cinder Stride overturns Lucas's S30, S32 and S33** (`cards/sorcerer-redesign.md:56-59`), with nothing logged.
- **Mantle.** S33: "Fire Resistance equal to 2 + your Power Modifier **while that Guard lasts**". Now the Resistance lasts the full round. Foundry's Cinder Mantle (`content.mjs:760`) still ends with its Guard, so book and Foundry disagree.
- **School.** Evocation became **Alteration**. The Sorcerer's quick build is Evocation (`17-sorcerer.md:33`), and Kaela has only Evocation 1, so neither meets its ranks any more.

**5. Wrong: Lingering's Overcast price.** Burning Ground went from 1 to **2** Surge (`spells.json:67`); Heartfire and Blood Bloom from 2 to **1** (`sorcerer.json:132, 202`). S25 decided +1 for Burning Ground ("Lingering yes"). Test t634 fails on it. Blood Bloom's 2 Burst gives it to every Tier 1 for the same 1 Surge as Heartfire's one target.

**6. Wrong: Opportunity Attack in Foundry deals [Mod].** Card: "(without adding [Mod] to its damage)". The button is still `@Use[Basic Attack|ap:0]`, a normal Basic Attack, which adds [Mod] on Tiers 2 and 3. Its note claims the opposite. Three nerfs came together: no Stand trigger, no [Mod], "threaten" for "within your Reach". They follow `research/combat-talents.md:27`, not a logged decision. t586 fails (it expects Stand). At 1R it is now weaker than the Basic Attack the same AP buys on your turn, and it needs a trigger. I would cut Stand or [Mod], not both.

**7. Wrong: Bear the Blow, 0R to 1R** (`talents-pt.json:202`). Lucas's 2026-11-20 answer ("3. Ok") set 0R because at 1R it was "about 0 early in a fight, +2 to +4 late" (`talents-playtest.md:180, 194`). The added 1 Guard doesn't repay an AP: it moves about 2 to 4 damage a use and prevents 1.

**8. Wrong: Stone Blood, 0R to 1R** (`folk.json:126`), but Chapter 11 still says "**Stone Blood** (Encounter, 0R)" (`11-folk.md:60`). The open item (`rules-backlog.md`, "Stone Blood is a passive in disguise") proposed a 1-round Guard and is not ticked. Fix: `11-folk.md:60` to "(Encounter, 1R)", and tick the item if Lucas confirms.

**9. Unclear: Weapon Infusion, Thrown.** "can have a Distance of 4 / 8 / 12 sq. instead of its own, loses [Melee] and gains [Ranged]": if you don't take the Distance, do the traits still change? It matters: [Ranged] is Doomed while Engaged. New wording: "On your next [Power, Strike] Action this turn, you can use a Distance of 4 / 8 / 12 sq. instead of its own; if you do, it loses [Melee] and gains [Ranged]. On a Tier 3, the target is Pushed 1." Foundry's Effect (line 791) has no `traits` rule for it.

**10. Unclear: Elemental Blast (Earth) gained [Ranged].** The playtest draft said "Distance 3 sq. (**no `[Ranged]`**)" (`party-1.md:190`). It is now Doomed while Engaged and takes 1 Bane (Field) against a target Engaged with an ally. At 3 squares that will come up often; not logged.

**11. Small fixes**
- **Fault Line:** the book dropped [Focus]; Foundry kept it. Damage fell by about 1 a Tier (Tier 1 6.0 to 5.0, Tier 2 5.0 to 4.0, Tier 3 the same). The Overcast slab in Foundry lacks "[Wall: Full 1, 5 or 2 AP]" and "it ends with the Line". Chapter 3's "creating another with the same Action ends your earlier wall" can be read to remove the first slab: write "a second one on the 3 AP Version, **and both stay**".
- **Stonebind Grit:** the Overcast says "second **creature**" in the book, "second **enemy**" in Foundry. Use creature.
- **Mind Needle:** "against you and your allies' Actions" is broken grammar. Write "against your Actions and your allies' Actions". It now helps the caster too, but Foundry's Effect (line 759) still excludes the caster (`not: user:is:origin`).
- **Heartfire:** "Fi, plus your heat dice" no longer gives the heat dice a subtype. In "Heat dice", write "1d6! **Fi** for each Fireblood stack".

**12. Tests.** The full run at HEAD: 687 ok, 28 changed, 8 failed. Six failures come from this batch: t501 and t582 (Vicious Swing), t506 (Shimmering Heat's words), t586, t632, t634. I didn't trace t99, t637 or the 28.

**13. Not recorded.** Crooked Step, Opportunity Attack, Vicious Swing, Bear the Blow, Stone Blood, Cinder Stride and the Surge prices have no line in `rules-backlog.md` or their records. The Ruler marks seven of the cards "Unread".

**Good, keep:** Heat Shimmer's "spends AP on an Action on their turn" (Reactions and 0 AP Actions no longer burn you; Foundry matches). Borrowed Pace no longer lets you drop Prone to trip the target. Frays' "to each target". Rime Strike's pillar on the Wall rule. Fire Bolt's smaller splash. Vicious Swing without the bare +2: the Ruler still has it at +32% on a standing turn.

## 3. Questions for Lucas

1. **Crooked Step.** On 2026-12-19 you chose "they must use 1 extra AP or they fall prone". It is now 1d6! Resolve or Prone. For: decision 141 says a bend on AP is always Encounter. Against: at most about 8 damage on a Tier 1 and 4 on a Tier 2, for 2 AP, and the target picks the lesser harm. *Recommend: keep the damage choice, raise it to 2d6!.*
2. **Cinder Stride:** is the simpler Mantle and Alteration yours? *Recommend: accept the simpler Mantle and update Foundry; go back to Evocation.*
3. **Lingering:** which prices? *Recommend: Heartfire 1, Blood Bloom 2, Burning Ground 2.*
4. **Bear the Blow at 1R?** *Recommend: 0R, Frequency Round.*
5. **Elemental Blast (Earth) [Ranged]?** *Recommend: remove it.*
6. **Frays of Sleep** swapped Exhausted 1 for Hindered 1 and 1 Bane, losing Exhausted's −4 Resolve. *Recommend: accept; Exhausted stays for fatigue.*

## 4. Unsure

- Burning Ground lost "a creature it already affected this turn-cycle isn't affected again". Chapter 3 now calls the new area "a fresh one", so a recast can burn a creature the old fire burned on its last turn.
- Rime Strike's pillar can now be cleared by an adjacent creature for 2 AP. I found no Foundry button for it.
- Whether [Focus] left Heartfire, Blood Bloom, Cinder Stride and Fault Line by choice.

## 5. Not checked

Nothing was run in Foundry: findings 1 to 3 and 6 come from the code and the built card data. Mirror Flicker is in report 5 and Phantom Double in report 4. Hexing Stare's new Overcast isn't priced. Of the class pages' prose I checked only Stone Blood's line and the Sorcerer's quick build.
