# Vagabond's spellcasting

**Date:** 2026-12-01. **Asked by Lucas** (the Sorcerer's record, while deciding Overcast's spare ranks and Fork): "Have we reviewed TTRPG Vagabond's casting? It has some good ideas in there." It had not been reviewed; the only earlier mention in `book/research/` is ICON's Vagabond class, an unrelated game.

**The game:** *Vagabond // Pulp Fantasy RPG* by Taron "Indestructoboy" Pounds (Land of the Blind, LLC). Kickstarter 2023, Gamefound 2024, shipped 2025. A d20 game with B/X roots. The Core Rulebook has 18 classes and 60+ spells [summary, store listings].

**What was read, and how far to trust it.** One independent researcher. The official book was not reachable (DriveThruRPG and Kickstarter returned 403); copies on anyflip and scribd looked unauthorized and were not used. **The numbers come from the community Foundry VTT system** (github.com/mordachai/vagabond, published under the publisher's third-party license, "a non-official adaptation"): its cost code, config tables and rules strings [read: code]. It follows book revisions, so a number may differ from Lucas's printing. Also read: a Rascal News announcement, one review (myherobrain.blog, 2026-04-28), an EN World thread. The community is small; no in-depth critique of the cost table was found.

**Other games' rules and opinions, never 2d12's. Nothing here is decided.**

**Lucas, on reading it (2026-12-01):** "I expected little from it, vagabond's spellcasting is broken, too strong, but I like the idea of it, but I dont know if there is space in 2d12 for it." Its use so far: the case for decision 135 (Fork priced card by card).

---

## 1. How it works

- **Every spell is a "cantrip" augmented with Mana.** The designer: "Vagabond's magic system is non-Vancian … every Spell is a 'cantrip' that can be augmented with the Mana Point system to change its targets and area-of-effect"; one Burn covers what 5e splits into several spells. It is built on Knave, Errant and Neoclassical Geek Revival, and "Augmented Casting … allows players to create Signature Spells of their own" [read, Rascal News].
- **A spell is a fixed core:** a damage type, an Effect (Burn: Burning with a countdown die, Cd4), a Crit line, and a base duration (every spell in the system: "until your next turn") [read: code].
- **At each cast you assemble it:** damage, an effect, or both; a delivery; its size. A reviewer called it "Lego-block-like" [read].
- **The Mana cost** [read: code]:
  - **Damage:** the first d6 is free; each extra die costs +1.
  - **Effect:** free alone, **+1 when combined with damage**.
  - **Delivery:** a base cost plus a cost for each step (table below).
  - **Discounts** from class features and perks, with a floor of 0.
- **Two limits:**
  - **Max Mana** is ×4 your level for a full caster, ×2 for a half-caster. It is a **daily** pool, restored by a Rest.
  - **Casting Max**, the most Mana one cast can spend, is 2 + level for full casters and 1 + ½ level for half-casters. A level 1 Wizard has 4 Mana and spends at most 3 on one cast.
- **The Cast Check** is a d20 skill check (each class its own skill). Imbue and Glyph deliveries skip it. **A failed cast loses its Mana** by default (the Foundry system offers half or none as house rules).
- **A Crit upgrades a die in the effect** (Burn's Cd4 becomes Cd6), rather than adding damage.
- **Focus:** you hold one spell at a time. Some spells charge an upkeep each round, Ward **1 Mana per target each round**.
- **Spells known:** full casters know 4 at level 1 (5 at 3, 6 at 5, 7 at 7, 8 at 9); half-casters know 2. **Lists aren't tied to classes:** "build your Wizard as a healer, your Luminary as a blaster, your Sorcerer as a gish" [read]. Classes differ by casting skill, Mana, Casting Max and features. The Wizard's Sculpt Spell takes −1 Mana off each cast; the Sorcerer's Spell-Slinger makes spell dice d8s and widens the crit range.
- **Levels widen, the spell text never changes:** more Mana, a bigger Casting Max, more spells, discounts, bigger dice.

**Delivery prices** (5 ft = 1 square) [read: code]:

| Delivery | Base | Base size | Each step |
|---|---|---|---|
| Touch | 0 | a target in reach, or yourself | none |
| Remote | 0 | one target | **+1 for each extra target** |
| Imbue | 0 | a willing creature's weapon; the attack roll is the Cast Check | +2 for each extra target |
| Cube | 1 | a 5' cube | +1 for each extra cube |
| Aura | 2 | 10' radius around you, **targets of your choice** | +1 for each +5' |
| Cone | 2 | 15' | +2 for each +5' |
| Line | 2 | 5' × 30' | +1 for each +10'; wider or taller doubles the cost |
| Sphere | 2 | 5' radius | +1 for each +5' |
| Glyph | 2 | a 5' trap that fires a cube when you choose | none |

**Worked example** (the researcher's sums from the code): Burn, Remote on one foe, 1d6 and Burning: 1 Mana. With 2d6: 2 Mana. With 2d6 on two foes: 3, a level 1 Wizard's ceiling. A 15' Cone with 1d6 and Burning: 3.

## 2. What people say

- **Praise:** "a cool and surprisingly deep system of using Mana points"; "the Lego-like magic system is truly clever"; "so much fun as its own minigame" [read, myherobrain]. The same reviewer worries it makes a non-caster "significantly less fun" by comparison.
- **Criticism:** "magic-slinging far outpaces melee fighters" at later levels (a reviewer relaying someone else's report) [read]; Mana is tight at low levels [summary]; perks changed between printings [read, EN World].

## 3. How it applies to 2d12

- **"+1 target" priced flat:** on a one-target delivery it costs the same as +1 damage die; **areas never pay per target**, and pay a high entry fee with cheap growth. This is the opposite of the division Lucas worries about (a +1 target adds V ÷ N), and it is held only by the per-cast ceiling and the daily pool. It **supports making "+1 creature" a price each card prints**, not a shared ladder.
- **The per-cast ceiling separate from the pool** is 2d12's own cap already (Surge on Overcast ≤ Escalation − 1).
- **"An effect costs +1 when it rides on damage"** is a pricing idea for a spell's own stretches: a condition added to a damage spell is a priced stretch; a condition spell has it free.
- **An Aura that picks its targets** is the premium area; 2d12's equivalent would be a Talent (allies spared: the area-growth seed, magic-design 5l).
- **The crit upgrades the effect's die**, not the damage: a model for a spell's Critical line.
- **Focus one at a time, with upkeep per target per round**, matches [Woven] and [Sustained] (decisions 28, 29); a per-target Sustain is an option for buffs on several allies.
- **4 spells known at level 1 for a full caster** matches the Sorcerer's S5.
- **Imbue** (a spell delivered through a weapon's attack roll) is a shape for a gish (Talents, later).
- **Not taken:** composing every spell at the table (2d12 writes cards for the least ambiguity, as with Crucible: `research/crucible.md`); a daily pool (refused, decision 54); losing the cost on a failed check (2d12's casting never fails to cost Surge anyway: decision 116 outside a fight).

## 4. Sources

- Rascal News: https://rascal.news/vagabond-pulp-fantasy-ttrpg-now-on-gamefound [read]
- myherobrain.blog, "Choosing a light heroic system, part 3: Vagabond": https://myherobrain.blog/2026/04/28/choosing-a-light-heroic-system-part-3-vagabond/ [read]
- EN World: https://www.enworld.org/posts/9801228 (thread: https://www.enworld.org/threads/vagabond-ttrpg-opinions.707152) [read]
- The Foundry system: https://foundryvtt.com/packages/vagabond ; https://github.com/mordachai/vagabond (`module/sheets/handlers/spell-handler.mjs`, `module/helpers/config.mjs`, `module/data/actor-character.mjs`, `packs/_source/spells/`, `packs/_source/classes/`, `lang/en.json`) [read: code]
- DriveThruRPG product 512122, the Kickstarter FAQ, the publisher's store [summary only]
