# Playtest Draft: Party 1 (Level 1 Converted PCs)

> **Status: PLAYTEST DRAFT (2026-12-14).** Quarantined from the core rulebook. Every new class feature, spell, and Talent here is provisional—meant for live-table playtesting before anything enters `rules-src/`. Armor assigned 2026-12-21 (Lucas: "assign the best for each"): Durnik Milanese Harness, Thaugrim Field Harness, Tirza Buff Coat, Ragde Gambeson.
>
> **Changed after the playtests (Lucas, 2026-12-22; Foundry v0.0.909):** the sheets below stay as played. The compendium PCs now have no Combat Talent; Durnik has Body 2, Mind 2, Instinct 1, Appeal −1 and no Mastery; Tirza has the same totals from legal choices; Ragde has Body 2, Mind 1, Instinct 1.

---

## Draft Rules Used in This Packet

### Obscuring Terrain (`[OT: Level]` or `[OT: Level, Directions]`)
- **Level (required):** `Obscured` (targets perceived as Obscured: 1 Field Bane) or `Hidden` (targets perceived as Hidden: Doomed; Hearing still works).
- **Directions (optional — default: `In, Out, Through`):**
  - `In`: targets inside the Area are Obscured/Hidden (to creatures outside or inside).
  - `Out`: targets outside the Area are Obscured/Hidden to observers inside it.
  - `Through`: targets whose center-to-center line passes through an OT square are Obscured/Hidden.
- Affects Sight only; other senses follow Chapter 3 (`Rules Every Sense Follows`). Written on cards simply as `[OT: Obscured]` or `[OT: Hidden, In]`.

---

## 1. Durnik Hearthguard (Dwarf Paladin)
*Existing 2d12 Paladin + 1 Draft Combat Talent (`Shared Burden`).*

- **Folk:** Dwarf (`11-folk.md`) — **Folk Feature:** **Rooted Line** (`Encounter, 0R`: +2 Steadiness to you and allies within Reach for 1 round).
- **Class:** Paladin (`12-paladin.md`)
- **Attributes:** Body +2, Mind +1, Instinct +1, Appeal 0 *(Dwarf +1 Bo/+1 Mi/+1 In/−1 Ap; Paladin +1 Bo/+1 Ap)*.
- **Health:** **33 Vigor / 17 Resolve** (Total 50, meets 1/3 floor) · **Rally Points:** 7 (heals 17).
- **Modifiers:** **Power +2, Arms +1** (Signature +2) · **Defense points:** 3, all in AD: **AD 14** (15 with Raise Shield), **WD 12**.
- **Speed:** 4 *(Dwarf: Bulky doesn't apply)* · **Steadiness:** 1.
- **Gear (`15-gear.md`):**
  - **Round Shield** (off hand: `Shield 1`, `Shove`, `Raise Shield` 1 AP; **Mastery 10 unlocked for playtest → `Shield Wall`**).
  - **Fists** (main hand free: `Barehanded, Melee, Non-threatening`, Blunt, `[V] 0 / 2 / 1d6!`).
  - **Armor:** **Milanese Harness** (Heavy, Plate): no enemy can move through his space, even while he's Bloodied. Resistance Slash 2; Bulky, Draining, Noisy, Stiff. *Why: he holds the line for Tirza and Ragde, and he spends most of a fight Bloodied.*
- **Existing Paladin Level 1 Cards:** **Judge**, **Smite** (works with Fists vs. Judged/Profane), **Sworn Blade**, **Drawing Light**, **Lay On Hands** (`Hallmark Action`), **Shield of Faith** (`Hallmark Reaction`).

### Draft Combat Talent — `Shared Burden` *(from `cards/talents-playtest.md`)*
> **Oath of Burden** · `Round · 0 AP` · `[Focus]`
> *You set your shoulder beside theirs: whatever comes for them comes through you.*
> **Target:** One ally.
> **Effect:** The target is your **Bound Ally** `(EoE)`. If another creature was your Bound Ally, it no longer is. While you have a Bound Ally, you have the Reaction **Bear the Blow**.
>
> **Bear the Blow** · `Turn · 0R`
> *You take the blow on the shoulder they would have taken it on.*
> **Requirement:** Your Bound Ally is adjacent to you.
> **Interrupt:** An Action would damage your Bound Ally.
> **Target:** Your Bound Ally.
> **Effect:** You gain **1 Guard**. You take half of that damage (rounded up); your Bound Ally takes the rest (split before Guard; each applies own Weakness and Guard; your Resistance and Immunity don't reduce your part, your Bound Ally's reduce theirs).

---

## 2. Thaugrim and Matilda (Dwarf Fighter — Draft Class)
*Class-light Fighter: lean chassis + Fundamentals (Basic Action upgrades) + Combat Hallmark + 2 Combat Talents at Level 1.*

- **Folk:** Dwarf (`11-folk.md`) — **Folk Feature:** **Stone Blood** (`Encounter, 0R`: gain Guard when a `[Melee, Strike]` damages you).
- **Class (Draft — Fighter):**
  - **Attributes:** Body +2, Mind +1, Instinct +2, Appeal −1 *(Dwarf + Fighter +1 Bo/+1 In)*.
  - **Health:** **31 Vigor / 16 Resolve** (Total 47, from 28/14 base) · **Rally Points:** 7 (heals 16).
  - **Modifiers (Locked):** **Arms +2, Power +1** (Signature +2) · **Defense points:** 2, both in AD: **AD 13**, **WD 12** · **Speed:** 4 *(Dwarf: Bulky doesn't apply)* · **Steadiness:** 2 *(Dwarf 1, Field Harness +1)*.
- **Gear:**
  - **Mattock "Matilda" *(Chapter 15, Picks, Basic; was the placeholder Greatpick until 2026-12-18)*:** `Melee, Puncture 3 (Mail), Relocate, Tool, Two-handed, Vicious` *(ignores 3 Guard of a target that wears Mail; Relocate without a free hand; +1[D] on a Critical)*, Pierce / Slash, Range 1, **`[V] 0 / 4 + 1d6! / 9 + 1d6!`**.
  - **Weapon Technique** *(Chapter 15; the record: `cards/picks-redesign.md`)*:
    > **Raven's Beak** · Weapon Technique · Mattock · Mastery 10 · `Round · 1 AP` · `[Arms, Melee, Strike, Weapon]`
    > *You turn the head in your hands and bring the beak down on a foe who can't get out from under it.*
    > **Distance:** Weapon · **Target:** One creature.
    > **Requirement:** The target is Prone.
    > **Attack:** Arms vs. Armor Defense.
    > **Tier 1:** `[V] 1d4! + [Mod]`.
    > **Tier 2:** `[V] 1[W] + 1[D] + [Mod]`.
    > **Tier 3:** `[V] 1[W] + 3[D] + [Mod]`.
  - **Armor:** **Field Harness** (Heavy, Plate): Steadiness +1. Resistance Slash 2; Bulky, Draining, Noisy, Stiff. *Why: Call of the Pyre (WD) pulled him toward the fire in the first Ash Cult fight; Steadiness 2 turns a Pulled 2 into nothing.*

### Draft Fighter Features
> **Combat Hallmark** · Fighter Feature · Level 1
> *You drill one move until your hands find it without thought.*
> **Passive / Daily**
> When you finish a Rest, choose one of your Combat Talents as your **Combat Hallmark**. You use your **Signature Modifier** for its rolls and DCs.
>
> **Daily:** When you use your Combat Hallmark, before rolling, choose one:
> - The Action gains the `[Unfailing]` trait.
> - If it costs more than 1 AP, reduce its cost by 1 AP. If it is a Reaction, reduce its cost to `0R`.

> **Fundamentals** · Fighter Feature · Level 1
> Choose **2** Basic Action upgrades.
> - **Battering Charge** *(Thaugrim's Pick 1)*: Your `Charge` requires only **2 squares** (instead of 3) and can pass through Difficult Terrain (including allies' and Bloodied enemies' spaces; you still can't enter a healthy enemy's space or end in another creature's space). On **Tier 2 or 3** of its `Basic Attack`, the target is **Pushed 1** (and **Prone** on Tier 3 if it is **Bloodied**).
> - **Brutish Grip** *(Thaugrim's Pick 2)*: You can use `Shove` and `Trip` without a free hand (using your Melee weapon's Reach if greater), and you may roll your **Signature Modifier** instead of Body or Instinct, against the Defense of your choice among those the Action lists.
> - **Press the Advantage** *(menu option)*: Your `Basic Attack` gains, after its Tiers: **Tier 2:** You can **Push 1**. **Tier 3:** You can **Push 2**. Whenever you Push a creature this way, you can Advance up to the number of squares it was Pushed (after Steadiness), in a straight line toward the last square of the Push.
> - **Second Wind** *(menu option)*: When you use `Steel Yourself`, you also gain **3 Guard** (`4 Guard` on the 2 AP Version).

### Draft Combat Talents (Thaugrim's 2 Level-1 Picks)
> **Opportunity Attack** · Talent · Stage 0 · `Round · 1R` · `[Arms, Melee, Strike, Weapon]`
> *You were waiting for them to look away.*
> **Distance:** Weapon · **Target:** The triggering enemy.
> **Interrupt:** An enemy within your Reach would leave a square during a `[Move]` Action, or would use the `Stand` Action.
> **Effect:** Make a `Basic Attack` against the target.

> **Vicious Swing** · Talent · Stage 0 · `Round · 2 AP` · `[Arms, Melee, Strike, Weapon]`
> *You plant your boots and pour your whole weight into one crushing blow.*
> **Distance:** Weapon · **Target:** One creature.
> **Attack:** Arms vs. Armor Defense.
> **Tier 1:** `[V] [Mod]`.
> **Tier 2:** `[V] 1[W] + 1[D] + [Mod]`.
> **Tier 3:** `[V] 1[W] + 3[D] + [Mod]`.
> **Special:** This Action deals **2 extra damage** if the target has Guard.

---

## 3. Tirza (Human [Orc Flavor] Witch / Hexer — Draft Class)
*Hex/debuff caster with counterplay. Familiar stays flavor for playtest 1.*

- **Folk:** Human (Orc flavor) (`11-folk.md`) — **Folk Feature:** **Quick Study** (`Encounter, 0 AP`: Assess + roll against lowest Defense).
- **Class (Draft — Witch):**
  - **Attributes:** Mind +2, Instinct +1, Appeal +1, Body 0 *(Human +1 Mi/+1 In; Witch +1 Mi/+1 Ap)*.
  - **Health:** **27 Resolve / 14 Vigor** (Total 41, from 24/12 base) · **Rally Points:** 6 (heals 14).
  - **Modifiers (Locked):** **Power +2, Arms +1** (Signature +2, Power DC 13) · **Defense point:** 1, in WD: **AD 11**, **WD 13** · **Speed:** 5 (6 while not Engaged) · **Steadiness:** 0.
  - **Armor:** **Buff Coat** (Light, Leather): Speed +1 while not Engaged. *Why: a caster at 6 squares; Light keeps her starting Surge for Frays of Sleep, and the extra square keeps her out of the Templar's reach and Pyre Burst.*
  - **Magic:** Opens **1 Path + 2 Schools** at rank 1 (**Astral 1**, **Thaumaturgy 1**, **Enchantment 1**). No Power Basic attack, no Hallmark Reaction.

### Draft Witch Features
> **Hexing Stare** · Witch Innate Hex · `Round · 1 AP` · `[Witch, Power, Save, Astral, Thaumaturgy, Focus, Handle, Incanted, Magical, Spell, Innate]`
> *Your gaze settles on them, and their thoughts turn sour and clumsy.*
> **Distance:** `6 sq.` · **Target:** One enemy · **Save:** Mind Save vs. Power DC.
> **Tier 1:** **Riled 2** `(1 round)`. · **Tier 2:** **Riled 1** `(1 round)`. · **Tier 3:** No effect.

> **Lay a Hex** · Witch Feature · `Round · 1 AP` · `[Witch, Focus, Magical]`
> *You knot a little spite into the words before you speak them.*
> **Target:** You. **Effect:** Your next `[Spell]` Action this turn gains the `[Witch]` trait.

> **Hold the Hex** · Witch Feature · `Round · 1 AP` · `[Witch, Focus, Magical]`
> *You keep your eye fixed on the crack in their nerve.*
> **Distance:** `6 sq.` · **Target:** One enemy suffering from a condition or ongoing effect from one of your `[Witch]` Actions.
> **Effect:** Extend that condition or effect by **1 round**. If you lose Line of Effect to the target, **the extension ends** (its original duration still runs as normal).

> **Feed on Misery** · Witch Feature · `Passive` · `[Witch]`
> *Every bruise and tremor makes the next curse bite deeper.*
> **Passive:** Once per round, when your `[Spell]` targets a creature that already has a condition and deals damage on the Tier rolled, it deals **`1d4!`** more damage (same pool and subtype as the spell).

### Draft Level-1 Spells (Tirza)
1. **Mind Needle** *(Astral 1 • Evocation 1 · `At-will · 1 AP` · `[Power, Ranged, Strike, Focus, Magical, Spell, Innate]`)*
   - *Distance:* `8 sq.` · *Target:* One creature · *Special:* Ignores **Low Cover**.
   - **Attack:** Power vs. Ward Defense · **T1:** `[R] 1d4! Ps` · **T2:** `[R] 1d6! Ps` · **T3:** `[R] 2d6! Ps` · **Crit:** **Riled 1** `(EoT)`.
   - **Strained** *(after Tiers)*: On Tier 3, the target's Cover against your allies' Actions is reduced by 1 level `(EoT)`.
   - **Overcast:** Carry. **+1 Surge:** Also ignores Medium Cover.
2. **Crooked Step** *(Astral 1 • Thaumaturgy 1 · `Round · 2 AP` · `[Power, Save, Focus, Magical, Spell]`)*
   - *Distance:* `6 sq.` · *Target:* One enemy · *Save:* Instinct Save vs. Power DC.
   - **T1:** The first `[Move]` Action the target uses on its turn costs **1 extra AP**, or it falls **Prone** after its first square and the Action ends `(2 rounds)`.
   - **T2:** As T1, but `1 round`.
   - **T3:** Its next `[Move]` Action costs **1 extra square** to start (EoT).
   - **Overcast:** Carry, Echo. **+1 Surge:** Before it falls Prone from this curse, you can Slide it 1.
3. **Borrowed Pace** *(Astral 1 • Enchantment 1 · `Round · 1 AP` · `[Power, Save, Focus, Magical, Spell, Woven]`)*
   - *Distance:* `6 sq.` · *Target:* One enemy · *Save:* Appeal Save vs. Power DC.
   - **T1:** While you hold this spell, the target's Speed can't exceed yours, and whenever you become Prone or Hindered, the target gains the same condition, for as long as yours lasts `(2 rounds)`.
   - **T2:** While you hold this spell, the target's Speed can't exceed yours `(2 rounds)`.
   - **T3:** No effect.
   - **Special:** While the target's Speed (before this spell limits it) is higher than yours, you have **+1 Speed (Support)**.
   - **Overcast:** Carry. **+1 Surge:** Whenever the target uses a `[Move]` Action while held, you may `Evade 1` (once per round).
4. **Frays of Sleep** *(Astral 1 • Thaumaturgy 1 · `Round · 2 AP · 1 Surge` · `[Power, Save, Focus, Magical, Spell]`)*
   - *Distance:* `6 sq.` · *Target:* One enemy · *Save:* Mind Save vs. Power DC.
   - **T1:** `[R] 2d6! Ps`; the target's `[Strike]` Actions deal `1d6` less damage (min 0) and it is **Exhausted 1** `(2 rounds)`.
   - **T2:** `[R] 1d8! Ps`; the target's `[Strike]` Actions deal `1d6` less damage (min 0) `(1 round)`.
   - **T3:** `[R] 1d4! Ps`.
   - **Overcast:** Carry, Echo. **+1 Surge:** Target can't use `Evade` while the spell lasts.

### Draft Combat Talent — `Reach Spell`
> **Reach Spell** · Talent · Stage 0 · `Round · 1 AP` · `[Focus]`
> *You stretch your casting across the field.*
> **Effect:** Your next `[Spell]` Action this turn has **double** its Distance (with range bands, only the first band doubles).

---

## 4. Ragde (Human Earth + Fire Kineticist — Draft Class)
*High-HP, low-AD Avatar-style elemental bender using Elemental Paths while ignoring Schools.*

- **Folk:** Human (`11-folk.md`) — **Folk Feature:** **Push Through** (`Encounter, 0R`: negate short Daunted, Dazed 1, Exhausted 1, or Slowed 1).
- **Class (Draft — Kineticist):**
  - **Attributes:** Body +2, Instinct +2, Mind 0, Appeal 0 *(Human +1 Bo/+1 In; Kineticist +1 Bo/+1 In)*.
  - **Health:** **33 Vigor / 17 Resolve** (Total 50, from 30/15 base) · **Rally Points:** 7 (heals 17).
  - **Modifiers (Flexible):** +2 / +1 *(Ragde chooses **Power +2, Arms +1**, Power DC 13)* · **Defense points:** 2, both in AD: **AD 13** (14 with Living Stone), **WD 12** · **Speed:** 5 · **Steadiness:** 0.
  - **Armor:** **Gambeson** (Light, Cloth): a Save to end a Lingering gains 2 Boons. *Why: Living Stone needs no Heavy armor and Medium's Draining costs a Surge; the Acolytes' Anoint in Ash ends in a Lingering burn.*
  - **Elemental Access:** Choose **Dual Gate** (2 Elemental Paths from `Fire, Air, Water, Earth` at rank 1, ignoring School requirements) OR **Single Gate** (1 Elemental Path, ignoring Schools, **+1 starting Surge**, count as **1 rank higher** in that Path for Overcast stretches, and **2 uses/encounter** of your Gate's Encounter ability). *Ragde is **Dual Gate (Earth 1, Fire 1)**.*

### Draft Kineticist Features
> **Channel Elements** · Kineticist Feature · `At-will · 0 or 1 AP` · `[Kineticist, Focus, Magical]`
> *You open yourself to the raw element, and it answers.*
> - **0 AP:** *Special:* Usable only at the **start of an encounter** (or in a stressful situation outside combat). Activate **one** of your open Gates `(EoE)`. Only **one Gate** can be active at a time.
> - **1 AP:** Switch your active Gate to another open Gate `(EoE)`.

> **Elemental Blast** · Kineticist Feature · `At-will · 1 AP` · `[Kineticist, Power, Strike]`
> *You tear a shard of stone from the floor or whip a lash of flame from your palm.*
> Uses **one of your open Gates**:
> - **Earth Gate:** Distance `3 sq.` (no `[Ranged]`), Power vs. Armor Defense, `[V]` Blunt — **T1:** `2` · **T2:** `3 + 1d4!` · **T3:** `5 + 1d6!` · **Crit:** `1d8!`; **Pushed 1**. **Bloodied** *(after Tiers)*: On Tier 3, **Pushed 1**.
> - **Fire Gate:** Distance `4 / 8 / 12 sq.`, gains `[Ranged]`, Power vs. Armor Defense, `[R]` Fire — **T1:** `1d4!` · **T2:** `1d8!` · **T3:** `1d12!` · **Crit:** `1d10!`, and one square the target occupies becomes `[HT: Turn]: [V] 2 Fi` `(1 round)`. **Bloodied** *(after Tiers)*: On Tier 3, one square the target occupies becomes `[HT: Turn]: [V] 2 Fi` `(1 round)`.

**Gate Passives (active while that Gate is channeled):**
- **Earth — `Living Stone`:** While on solid ground and wearing no Heavy armor, **+1 Armor Defense** and **+1 Steadiness**. **Interrupt (`Encounter · 1R`):** When a `[Strike]` would damage you, gain **4 Guard** and your square becomes Difficult Terrain `(EoE)`.
- **Fire — `Heat Haze`:** `0 AP` toggle while Fire Gate is active: smoke and shimmering heat rise off you, so you give **Medium Cover** (instead of Low Cover) to creatures behind you. **Encounter (`1 AP`, `2 Emanation`, hits allies too):** Instinct Save vs. Power DC — **T1:** `[V] 2d8! Fi` · **T2:** `[V] 2d6! Fi` · **T3:** `[V] 1d6! Fi`; the Area becomes `[HT: Turn]: [V] 1d4! Fi` `(1 round)`.

### Draft Level-1 Spells (Ragde)
1. **Fault Line** *(Earth 1 • Alteration 1 · `Round · 2 or 3 AP` · `[Power, Area, Save, Focus, Magical, Spell]`)*
   - *Distance:* `4 sq.` (Line starts anywhere in range) · *Save:* Body Save vs. Power DC.
   - **2 AP (`Line 4`):** **T1:** `[V] 2 + 1d6! Bl`; **Prone**. · **T2:** `[V] 2 + 1d4! Bl`. · **T3:** `[V] 1d4! Bl`. The Line becomes **Difficult Terrain** `(2 rounds)`.
   - **3 AP (`Line 6`):** As 2 AP in a **Line 6**, plus raise a **Stone Slab** in one empty square of the Line *(it ends with the Line; blocks movement & LoE, gives Cover like a wall; its Defenses are your Power DC; breaks if one Action deals 5+ damage)*.
   - **Overcast:** Echo, Safe. **+1 Surge:** Raise a second Stone Slab in another empty square of the Line.
2. **Stonebind Grit** *(Earth 1 • Alteration 1 · `Round · 1 AP` · `[Power, Save, Focus, Magical, Spell]`)*
   - *Distance:* `4 sq.` · *Target:* One creature · *Save:* Body Save vs. Power DC.
   - **T1:** **Hindered** and **Steadiness −2** `(2 rounds)`.
   - **T2:** **Hindered** and **Steadiness −1** `(1 round)`.
   - **T3:** No effect.
   - **Effect:** The square the target occupies becomes **Difficult Terrain** `(2 rounds)`.
   - **Overcast:** Carry. **+1 Surge:** Also affects one adjacent enemy.
3. **Heat Shimmer** *(Fire 1 • Alteration 1 · `Round · 2 AP` · `[Power, Area, Focus, Magical, Spell]`)*
   - *Distance:* `6 sq.` · *Area:* `2 Burst` (12 sq.).
   - **Effect:** For **1 round**, the Area is `[OT: Obscured]`, and whenever a creature inside it uses an Action that doesn't move it, it takes **`[V] 2 Fi`** after the Action resolves.
   - **Overcast:** Carry, Echo.

### Draft Combat Talent — `Weapon Infusion`
> **Weapon Infusion** · Talent · Stage 0 · `Round · 0 AP` · `[Focus]`
> *You shape raw power into a blade, spear, or hurled javelin.*
> **Effect:** Your next `[Power, Strike]` Action this turn takes a weapon form—choose one:
> - **Reach:** Distance becomes `2 sq.`, loses `[Ranged]` (if any), gains `[Melee]`.
> - **Thrown:** Distance becomes `4 / 8 / 12 sq.` (if shorter), and on Tier 3 the target is **Pushed 1**.
