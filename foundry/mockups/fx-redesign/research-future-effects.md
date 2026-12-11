# The Effect editor's redesign: the effects the game has and will need

Research for the editor's full redesign (Lucas, 2026-12-11; `foundry/foundry-backlog.md`, "The Effect editor's full redesign"). No code or card was changed. This part covers **the game's side**: every shape of effect the book, the design records and the idea files hold or plan, set against today's model, to stress-test an editor design.

**Read for it (the model):** `foundry/twod12/docs/EFFECTS-PROTOCOL.md`; `module/fxrules.mjs` (`KINDS`, each kind's `defaults`, `MOMENT_PAIRS`); the rules in `tools/content.mjs` and in each `book/cards/stage0/*.json` `foundry` block.

**Read for it (the game):** `book/rules-src/08-conditions.md`, `15-gear.md`, `04-health.md`; `book/cards/set-aside/*.json`; `book/cards/magic-second-pass.md`, `magic-third-pass.md`, `magic-fourth-pass.md`; `book/magic-design.md` (decisions, 5b to 5l); `book/talents-design.md` (3, 9, 10); `book/bestiary-design.md` (Minions, the Boss, pricing); `book/skills-design.md` (K5); `book/cards/shields-redesign.md`; `book/ideas/`.

**How sure each "Today" cell is.** "Yes" means the protocol or a `defaults()` names the field, or a card's data already uses it. "No" means no kind, field or fact was found for it. **(?)** means I could not tell from the data alone and did not read the reader module: check before relying on it. Nothing was run in Foundry.

**Frequency** is judged against the whole game (eight Paths by six Schools of spells, every class's ladder to its Apex, Talents, the weapons' unlocks to Mastery 60, armors, summons, Elites and Bosses), not today's cards: common (most cards of a family), occasional (a few a class or Path), rare (a handful in the game).

---

## 1. The catalogue of shapes

### A. Numbers on a roll (`act`)

| # | Shape | Examples (source) | Today | How often |
|---|---|---|---|---|
| A1 | A timed Boon or Bane on a trait filter | Take Aim: [Ranged, Strike] +1 Boon, EoT (`stage0/talents-pt.json`); Bloodlust: [Melee, Weapon] +2 Boons, 1 Bane on Saves, 1 round (`set-aside/talents.json`); Storm: 2 Banes on [Ranged, Strike] (`magic-third-pass.md` 4) | Yes: `act` `bb`, `filter`, `ends.time` | Common |
| A2 | A named Boon or Bane (Field, Pressure, Support; at most 2 count) | Pressed, Prone (`08-conditions.md`); Air Shield: 2 Pressure Banes (`magic-second-pass.md` 16) | Yes: `bb.name` | Common |
| A3 | A one-shot: "your next X Action against it this turn" | Needling Word, Boss Punch, Find the Gap (`stage0/scoundrel.json`, `gear.json`, `archer.json`); Never the Same Way Twice (`folk.json`) | Yes: `uses: "next"`, `vs: "target"`, `ends.action.after`, `ends.time` | Common |
| A4 | Against the bearer, until it has been used N times | Vulnerable (every use); Mirror Image: Strikes against you are Doomed, ends after the second (`magic-second-pass.md` 12); Luck, Twist Fate ("then this spell ends"; Overcast: "after the second") | Partly: `dir: "against"` yes; `uses` is every / round / next only. **Missing: a count of charges (N uses, then it ends), which an Overcast can raise** | Common in Abjuration, Glamour, Enchantment |
| A5 | A relation to one creature ("of", "by", marked) | Provoked by, Daunted of (`08-conditions.md`); Judged by you (`paladin.json`); Challenge (`set-aside/talents.json`); Bound Ally (`talents-pt.json`); Charmed by (`magic-second-pass.md` 18) | Yes for rolls: `vs` origin / notorigin / marked, `gate.sees`, `ends.originState`. **Missing: "can't target it with a harmful Action" (Charmed); a second creature that "counts as you" (Beguile's Overcast)** | Common |
| A6 | Favored, Doomed, or the result itself changed | Unbound Mind: that Save is Favored (`folk.json`); Heckle: Doomed against one of its targets (`scoundrel.json`); Luck: a Tier 3 becomes a Tier 2; Quick Study: roll against its lowest Defense (`folk.json`) | Favored / Doomed yes. **Missing: change a Tier, cap a Tier, swap the Defense rolled against, "against one target of several"** | Occasional |
| A7 | A penalty ignored, or a condition ignored | Steady Nerves, Long Draw (`set-aside/talents.json`); Clear Lines, Gang Up (`archer.json`, `scoundrel.json`); Courage: ignore Daunted; Battle Fury: ignores Frightened (`magic-third-pass.md` 2) | Yes: `ign` (cover, range, engaged, `flankAny`, `ignoreCond[]`) | Common |
| A8 | Extra damage dice, by Tier, with a rider or a formula | Empowered; Rimebrand: +[R] 1d4 Co, the first Tier 3 Hinders (`set-aside/talents.json`); Dirty Fighting: 1d4! for each Boon that counts, once a round (`scoundrel.json`); Smite's dice by Escalation; One More Arrow | Yes: `dmg.list` (dice, pool, subtype, tiers, rider), `[Boons]`, `@value`, `uses: "round"` | Common |
| A9 | Less damage dealt, or a defense skipped | Wither: each Strike deals 1d6 less (`magic-third-pass.md` 14); Gap Thrust: ignores Guard (`gear.json`); Enfeebled | Partly: Enfeebled yes. **Missing: a die taken off damage dealt; "ignores Guard / Resistance"** | Occasional |

### B. Numbers on the creature (`value`)

| # | Shape | Examples | Today | How often |
|---|---|---|---|---|
| B1 | A stat up or down, flat or by the effect's value | Hindered, Winded, Riled, Exhausted; Sunder Armor: AD 1 or 2 lower by Tier (`magic-third-pass.md` 8); Raise Shield: +X AD (`shields-redesign.md`); Gothic Harness: Steadiness +1, Speed −1 (`15-gear.md`) | Yes: `value` defense / speed / attribute / steadiness, `byValue`, `min` | Common |
| B2 | Resistance, Weakness or Immunity by subtype | Every armor (`15-gear.md`); Unburnt: only your own [Fire, Spell] damage (`sorcerer.json`); Stoneskin: Resist 2 Bl, Pi and Sl plus Weak 2 Co (`magic-second-pass.md` 4); Rain: Resist 2 Fire for all in the Area | Yes: `resist` with `rwSub`, number or formula, `own`. One rule a subtype: Stoneskin is four rules. **Missing: by Tag ("living", "[Magical]"): the Tags aren't written (`magic-design.md` 3.6)** | Common |
| B3 | Damage taken reduced, whatever its type; the next instance only | Twist Fate: the next damage −2d6; Shield Wall: that Strike's Vigor damage −2 (`gear.json`); Shield of Faith, Drop & Absorb, Bear the Blow: half | **No as a rule:** `resist` needs a subtype. Halving and splitting live on the Reaction's card (?) | Occasional |
| B4 | Guard from a formula, and something tied to that Guard | Lay On Hands: 4 + Power Modifier; Cinder Mantle: Guard, and Fire Resistance while that Guard lasts (`spells.json`) | Yes: `guard` formula, `ends.higherGuard` | Common |
| B5 | A number taken from what just happened | Drain Life: Guard equal to the damage dealt (`magic-second-pass.md` 14); Bulwark of Faith: Guard equal to one of the target's Rally Points (`paladin.json`) | Partly: `@context.tier` / `.ap`, `@origin.`, `@target.` exist. **Missing: `@context.damage` (the damage the Action dealt)** | Occasional |
| B6 | A class resource: a counter with a cap | Fireblood stacks: start at 1, +1 after a 2 AP [Fire, Spell], at most 3, released by Stoke (`sorcerer.json`); Escalation +1 hooks (Thrill of the Kill, Kindled Wrath) | Yes: a valued Effect raised by `moment` `afterAction` (`valMode`, `valMax`, `oncePerTurn`); `do: "escalation"` | Occasional (one or two a class), but each is a class's core |
| B7 | Surge: gained by round, spent by spells, cut by armor | Medium armor: 1 less Surge at the start; Heavy: the first spell each turn costs 1 more (`15-gear.md`; `magic-design.md` 67 to 89); an NPC "starts with X Surge" (72) | **No:** no Surge in the model (no stat, no cost change, no trigger). It will sit on every armor and every caster | Common once magic is in |
| B8 | A rule that depends on Mastery | An Advanced weapon is Doomed under Mastery 10; unlocks at 20, 30, 45, 60 (`15-gear.md`); Bow Mastery: start at 5 | Partly: `modact` `mastery` sets a start. **Missing: a gate on Mastery ("at 20 or more")** | Common on weapons |

### C. AP and what the creature may do (`ap`, `limit`, `modact`)

| # | Shape | Examples | Today | How often |
|---|---|---|---|---|
| C1 | AP gained or lost at a moment | Quickened, Slowed, Dazed (`08-conditions.md`); Desperate: Slowed +1, at most 3 (`04-health.md`) | Yes: `ap` turnStart / regain / loseNow, `endAfterSpend` | Common |
| C2 | AP that pay only for some Actions | Tireless Vigil: 1 AP for [Divine] Reactions only, lost at your next turn (`paladin.json`) | **No rule:** hand-built in `combat.mjs`, `carousel.mjs` (the comments name the card). A second such card can't be made in data | Rare today; occasional later (martial Surge uses, T18) |
| C3 | A cost changed, a line added to an Action | Lean and Loose, Roving Judgment (cost 0); Steady Draw, Sworn Blade, Low Blow (a line on the Basic Attack); Hallowed Stance: once a turn, a [Divine] Action gains "Setup: You Advance 3" | Yes: `modact` apCost / basicLine / actionText. Hallowed Stance (a Setup on any Action by trait) (?) | Common: it is what class upgrades and Talents do |
| C4 | Sustain: pay each turn or it ends | Quicken: 1 AP a turn for an ally's Quickened 1; every summon (`magic-second-pass.md` 15, 21, 25); Talent seed: a cheaper Sustain for one Path | **No:** `lifecycle.sustainAp` is kept and shown but nothing reads it | Common for casters |
| C5 | Actions blocked | Staggered (Reactions / a trait / a Frequency); Prone; Immobilized | Yes: `limit` blockActions, noReactions, `chosen` | Common |
| C6 | Behavior forced, never a lost turn | Confused: its next Strike targets the nearest creature; Terror: a Minor enemy's first Action must be an Advance away; Compel: one Action you choose (`magic-second-pass.md` 19, 20, 22; decision 39) | **No:** nothing between "blocked" and free text | Occasional (Thaumaturgy) |
| C7 | Movement bent | Drifting, Weave: pass through creatures; Light Step: no Reactions, ignore Difficult Terrain; Daunted, Gust: closer is Difficult; Fleet: Evade +1 | Yes: `limit` passCreatures, moveDir, noMoveReactions; `modact` evadeMore | Common |
| C8 | A movement mode or a place change | Flying, Climbing (the summons' menu: "when written"); Blink: teleport, not movement (`magic-second-pass.md` 24) | **No:** the rules aren't written either | Occasional |

### D. When it ends (`ends`)

| # | Shape | Examples | Today | How often |
|---|---|---|---|---|
| D1 | A plain duration | EoT, 1 round, 2 rounds, EoE, Fading | Yes: `ends.time` | Common |
| D2 | A Save or an Action ends it, at a DC from the origin | Lingering (Shake Off, its Attributes, a DC); Immobilized (Break Free); Earth Grip: Break Free needs a Body Check against your Power DC; Venom: Shake Off takes 1 Bane | Yes: `ends.save`, the offers. The per-card twists to the ending (a Bane, another Attribute) (?) | Common |
| D3 | An event ends it | Take Aim: when you leave your square; Lock & Loose: until it uses a Move Action; Thwart Cut: when you stop threatening; Woven: when you become Bloodied or Strained | Yes: `leave`, `action`, `unthreatened`, `originState`, `hit`, `higherGuard` | Common |
| D4 | Several endings at once, whichever comes first | Take Aim (EoT or leaving); Judged (Down, a new Judge, EoE); a [Woven] spell (EoE, Down, you choose, Bloodied or Strained, a recast) | Yes: `ends` is a set, plus `exclusiveGroup` / `recast` | Common. **The editor's hardest everyday case** |
| D5 | An ending the model lacks | Freeze: ends if the target takes Fire damage; Sleep: wakes on damage; Rain: a Fire Lingering ends when its bearer starts a turn in the Area; out of a fight: 10 minutes, an hour, until your next Sleep (`magic-design.md` 124) | `hit` yes. **Missing: by subtype; "while in a Zone"; clock time** | Occasional |
| D6 | Something happens when it ends | Mirror Image's Overcast: you Evade 2 when it ends; Circle: the other is Dazed 1; Kindle Sprite: it flares when it leaves; Sleep's Overcast | **No:** no "when this ends" trigger | Occasional |
| D7 | The value changes while it lasts | Venom: the Lingering loses a die size each time (2d6, 1d8, 1d6, 1d4); Exhausted: +1 on a failed Save; Slowed spent | Partly: Fading, `endAfterSpend`. **Missing: a ladder of values** | Rare |

### E. Having it twice (`lifecycle`)

| # | Shape | Examples | Today | How often |
|---|---|---|---|---|
| E1 | Keep the higher and the longer | Every condition (`08-conditions.md`) | Yes: `default` | Common (the default) |
| E2 | One for each subtype | Lingering (decision 82) | Yes: `perSubtype` | Rare (one family) |
| E3 | One at a time, a new one ends the old | Judge, Bound Ally, Ice Pillar, the ogre's Grab, a [Woven] spell, a summon | Yes: `exclusiveGroup`, `exclusiveMax`, a Zone's `recast` | Common |
| E4 | The cap itself raised by another card | Talent seeds: two [Woven] spells, a second summon (`magic-design.md` 5l) | **No:** `exclusiveMax` is a number on the Effect; nothing changes it | Rare |
| E5 | An effect that changes or removes another | Strained: "the Provoked's value is 1 higher (at most 3)" (`scoundrel.json`); Hand of Mercy: ends one EoT effect; Regrowth's Overcast: ends one Lingering; Sunder Weave: ends a [Woven] spell; Push Through, Iron Will: the condition isn't gained | Partly: the value by Tier is the Action's. **Missing: "end one effect that is X" as data** (an applied Effect keeps its source's traits in `context.traits`, so the fact exists) | Occasional |

### F. Something happens at a moment (`moment`)

| # | Shape | Examples | Today | How often |
|---|---|---|---|---|
| F1 | Each turn | Lingering (damage at the end); Regrowth: Guard at the start of each turn; Freeze's Overcast: 1d4 Co at the end of each turn while Slowed | Damage at turn end yes. **`heal` and `guard` have no reader** (the protocol); Regrowth is only possible inside an Aura or a Zone | Common |
| F2 | Once a turn / round / encounter, when I do X | Blade and Bow, One More Arrow, Opening Shot (`archer.json`); Challenge; Fireblood | Mostly: `uses: "round"`, `oncePerTurn`, `once`, `gate.turnMove`. Opening Shot (an ally may spend 1R) (?) | Common |
| F3 | When I am hit, the attacker pays | Fire Shield: a creature that damages you with a [Melee] Action takes 1d4 Fi; Tangle Vines' Overcast: Break Free in the Area costs 1d4 Pi | **No:** `onDamage` runs `grantEffect` only, on the bearer | Occasional (every "thorns") |
| F4 | When someone's state changes | Kindled Wrath (an ally Bloodied or Down); Thrill of the Kill; Swing and a Miss | Yes: `allyState`, `damagedDown`, `enemyStrikeMiss` → `escalation` | Occasional |
| F5 | Only at Escalation N, or while Bloodied / Strained | Every Escalation Passive (2, 4, 6); Cornered; the Bloodied: and Strained: lines | Yes: `gate.minEsc`, `selfState`, `targetState` | Common |
| F6 | Only under a compound condition | Shifting Aim: left your square and no Strike since; Blade and Bow: alternated; Dark Sight "in the Area"; "against a Profane creature"; "a Minor enemy" | Partly: `gate.turnMove`, `when` terms over facts. **Missing facts: target's rank (Minor enemy), target's Tags, "in a Zone of mine", Mastery** | Common |

### G. Gaining things (`grant`, `modact`)

| # | Shape | Examples | Today | How often |
|---|---|---|---|---|
| G1 | An Action while a state holds | Prone offers Stand; Oath of Burden gives Bear the Blow; Cold Domain gives Rime Strike; the Shield property gives Raise Shield | Yes: `grant` has / uses / offers | Common |
| G2 | A condition made of other conditions | Grabbed = Immobilized + Vulnerable 1 + the hold; Imperiled; Smite's Afterglow = light + Vulnerable 1 | Yes: `grant` of an Effect, `core` | Occasional |
| G3 | A question at a moment | Judge at the start of the encounter or when the Judged goes Down | Yes: `grant` `when: "enc"` / `"markDown"` | Occasional |
| G4 | A choice made once | Lesser Blessing: choose a blessing; the god's domain (the playtesters' idea, `talents-design.md` 9); a summon's two picks from a menu; ammunition types | **No in `rules[]`:** a Talent's `choiceOptions` is its own field. A menu of rule sets has no home | Occasional |
| G5 | A weapon changed | Brawler: Fists lose Non-threatening; Sacred Weapon | Yes: `modact` weaponProp | Occasional |

### H. Space (`aura`, `zone`, `sense`)

| # | Shape | Examples | Today | How often |
|---|---|---|---|---|
| H1 | An Aura that follows the bearer | Courage: Aura 3, allies ignore Daunted; Divine Vigil; Tide Shape: adjacent squares are Difficult for enemies; the blessing's aura | Yes: `aura` with `inside` rows | Common from the middle levels; Elites and Bosses |
| H2 | A Zone that stays, with parts by Version | Burning Ground (3 AP adds Difficult Terrain); Consecrated Ground (Difficult for enemies, Guard for allies); Covering Fire; Brace | Yes: `zone`, `inside` rows, a row's `when` (`context:ap:3`) | Common |
| H3 | A Zone changed by an Overcast stretch | Safe: "it damages only your enemies"; Echo: +1 round; Mire's own: also [HT: Entering]; Flame Storm's: two creatures you choose aren't targets (`magic-fourth-pass.md`) | **No:** the context holds action, tier, AP, traits; not the stretches bought | Common (every spell prints an Overcast line) |
| H4 | A Zone that changes rules, not creatures | Storm: a [Ranged, Strike] whose origin **or target** is in the Area; Darkness: the Area is Darkness and no light lights it; Rain | Partly: a carried Effect covers "a creature in it". **Missing: "origin or target inside"; a Zone's light level** | Occasional |
| H5 | A made thing on the map | Ice Pillar: a wall with a Defense equal to your Action DC, one at a time (`talents-pt.json`); Hurled Goblin | Built as its own thing (an actor in `content.mjs`), not `rules[]` | Rare |
| H6 | Light and senses | Lantern of Faith; Stone-Sense; Half-Blinded; Call Out: allies perceive it one step better | Yes: `sense` light / sight / perceiveShift / grant | Occasional |
| H7 | Senses shared between creatures | Sharp Eyes; Circle's Overcast; Star Watcher: you perceive what it perceives | **No** | Rare |

### I. Creatures as effects

| # | Shape | Examples | Today | How often |
|---|---|---|---|---|
| I1 | A summon | Raise Dead and the seven others: Sustain 1 AP, one at a time, acts after you, leaves when you are Bloodied or Strained, two build picks, "when it leaves / appears" lines (`magic-fourth-pass.md`) | **No:** it needs C4, D6, E3, G4 and an actor together | Occasional, but a whole School |
| I2 | An effect that differs by the target's rank | Sleep, Terror, Gust, Nightmare: "a Minor enemy ... instead" (decision 39) | **No fact for rank** | Common in control spells |
| I3 | A Boss's protection | Proposed, parked: "at the end of each of its turns, a Boss can take 1d6 damage to end one condition on itself"; AP loss counts on one turn a round (`bestiary-design.md`, the Boss) | **No** (E5, and conditions read per turn) | Rare, but every Boss |
| I4 | A linked pair | Bound Ally and Bear the Blow (half each, before Guard); Circle: each counts the other's rank | Marks yes; the split is card code (?) | Rare |
| I5 | A transformation or a stance | None on record. The nearest: the playtesters' third blessing ("the aura inward, a boost to your stats"), which is B1 with a duration | Not designed; nothing to test against | Unknown |

### J. Outside a fight and outside a creature

| # | Shape | Examples | Today | How often |
|---|---|---|---|---|
| J1 | A Skill Talent | The twelve shapes of K5 (`skills-design.md` 11): more at Tier 3, a second try, a cost taken for an ally | Text by design (out-of-combat rules stay loose: the project's memory note "loose outside combat"). A Boon on a skill: `act` with `__skill:` | Common, but never a rule row |
| J2 | A party's or a site's number | Momentum (the party's), Alert (a site's) (`ideas/expedition-loop.md`); a Holding's Threat (`ideas/base-building.md`) | **No host:** not on a creature or an item | Much later |
| J3 | False damage | Glamour's: removed when its caster goes Down (decision 95) | **No:** damage that remembers its origin | Rare |

**The count.** Of 63 rows: 30 are expressible today, 13 partly, 18 not, and 2 have nothing to express (I5 not designed, J1 text by design). The "not" list is mostly magic (Sustain, Surge, stretches, summons, "when it ends") and control (forced behavior, rank).

---

## 2. The hardest cases for an editor to show clearly

1. **Take Aim** (`stage0/talents-pt.json`). Two rules (a Boon; a range Bane ignored) with one filter, and two endings (EoT, leaving your square). What a reader needs first is "this ends when you move", which today sits in another section from the rules. *Why hard:* endings belong to the whole Effect, rules are rows; the eye must join them.
2. **Grabbed** (`08-conditions.md`). Four rows, three of which are grants of other things (Immobilized, Vulnerable 1, Break Free offered) and one a `core` behavior with no fields. *Why hard:* the real behavior is inside the granted Effects; a flat list shows "grants Immobilized" and hides what that does. It needs an inline, read-only expansion.
3. **Fireblood, Stoke and Heartfire** (`stage0/sorcerer.json`). One counter Effect, raised by two `moment` rules on a Feature, read by two fields on Actions (`bloodRelease`, `diceRule: "heat"`). *Why hard:* the mechanic is spread over four items; opening any one shows a fragment. "Who raises this, who reads this" must be visible from the Effect.
4. **Burning Ground, and every spell after it.** A Zone whose rows are on or off by the Version cast (`when: context:ap:3`), soon also by stretch (Safe, Echo, its own "+N Surge" lines). *Why hard:* the editor shows one Effect; the table sees three or four variants of it. Troubleshooting needs "show me the 3 AP casting".
5. **Cinder Stride's Cinder Mantle** (`stage0/spells.json`). Guard and a Resistance whose life is tied to that Guard (`ends.higherGuard`), both numbers a formula of the origin. *Why hard:* a dependency between two rows, an ending that reads like a rule, and numbers that have no value until applied.
6. **Provoked N by a creature, raised by "Strained: 1 higher (at most 3)" and made Fading at 3 AP** (Get Under Its Skin, `scoundrel.json`). *Why hard:* the Effect is a template with three holes (the value, the source, the duration) filled by the Action. The editor must show the holes as holes, not as defaults that look like facts.
7. **Daunted** (`08-conditions.md`). Two rules that both work only "while you see the source". *Why hard:* a gate shared by several rows. Repeated on each row it is clutter; written once it must be clear which rows it covers.
8. **Prone**. Six lines in the book: a Bane by the bearer, a Boon and a Bane against it by trait, Actions blocked with exceptions, two offers, a `core` posture, no cover given. *Why hard:* the longest plain condition; it mixes "by" and "against" rules, where a wrong direction is the usual bug. It is the scroll test.
9. **Phoenix Pyre** (`magic-second-pass.md` 17). A [Woven] spell with an exception to Woven's own ending, a trigger ("when damage would take you Down"), damage capped, then an area Save, then it ends. *Why hard:* a default ending switched off by a Special, and an ordered chain (trigger, then Save, then end).
10. **Mirror Image / Luck / Twist Fate.** "Works N times, then ends", N raised by Overcast. *Why hard:* a live count (1 of 2 left) is state on the applied copy, not on the item; the editor on an applied Effect must show the template and the state apart.
11. **Storm** (`magic-third-pass.md` 4). A Zone touching everyone, whose own stretch exempts the caster, plus a Special that raises the caster's Escalation for [Air] spells while inside. *Why hard:* three audiences (all, all but the origin, the origin only) in one Effect.
12. **A summon** (`magic-fourth-pass.md`). Sustain, one at a time, three ways to leave, a build of two picks, lines at "appears" and "leaves". *Why hard:* it is an Effect on the caster, an actor on the map and a menu at once.
13. **Dirty Fighting with Low Blow** (`stage0/scoundrel.json`). A once-a-round rule whose dice are a formula of the roll (`[Boons]d4!`), and a second Feature that grants "a second use, on another target". *Why hard:* a rule on one item changed by a rule on another; "why didn't it fire" has four answers (the filter, the use spent, no Boon counted, the weapon not Light).
14. **Steady Draw** (`stage0/archer.json`). A `modact` with a state gate, an extra die at a Tier, an optional AP spend once an encounter, dice from Escalation, and a line of card text. *Why hard:* the most fields of any single rule today; most are off for most cards.
15. **Rules that do nothing.** Armor of Faith's card data holds `trigger: "onReaction"`, `do: "guard"`; `MOMENT_PAIRS` has no `onReaction` and the protocol says `guard` has no reader (?: not checked further). `lifecycle.sustainAp` is shown and unread. *Why hard:* a row that reads as a sentence and is dead is the worst troubleshooting case: the editor must mark a rule nothing reads.

---

## 3. What this means for the editor

### What must be first-class and always visible

- **The summary of what is on.** Lucas's complaint is the scroll to find the active parts. Every Effect in the catalogue is small: 1 to 3 rules is the norm, Prone's 6 the ceiling. So the top of the window can always hold the whole Effect as a short list of sentences, and nothing that is off needs a place on screen.
- **Endings, beside the rules, not after them.** D4 is common: most Effects have two or three endings, and "why is it still here / why did it go" is half of troubleshooting. One line: "Ends: EoT · when you leave your square · when the origin goes Down".
- **Whose it is: by / against, and against whom.** A1 to A5: the direction and the `vs` (anyone, the origin, the marked, all but the origin) are in nearly every roll rule and are the usual mistake. They belong in the sentence, never in a collapsed row.
- **The holes.** B4, B5, #6: a value, a source and a duration that the Action fills in. Show them as named slots ("Provoked **N** by **its origin**, for **the Action's duration**").
- **The gate, once.** F5 and F6 are common, and a gate often covers several rows (Daunted). The gate must read as part of the sentence when it is one row's, and as a heading when it is shared.
- **Having it twice.** E1 is the default and can be silent; E3 (one at a time) is common and must show when set, with its group's name.
- **What nothing reads.** #15: a mark on a rule, or a field, that no reader uses.
- **Where it comes from and who uses it.** #3, #13: the items that grant, raise, read or change this Effect, as links.

### What is rare and can sit behind "+ Add"

- `core` behaviors (five, on five Conditions), `sense` rows, light, weapon properties, Mastery starts, extra uses of a Frequency.
- Stacking modes other than the default and one-at-a-time (per subtype: one family).
- Formulas: most numbers are plain; the formula field can open from the number.
- A Zone's or an Aura's look (outline, fill), and its rows beyond the first.
- Compound `when` terms (`any`, `not`, comparisons): today written in content only, and shown as words.

### What the next rules will ask of the layout (not built; each goes through the Effects gate with Lucas)

Listed so the design leaves room, in the order the catalogue suggests they come: **charges** (A4); **Sustain** (C4), an Effect-level line beside the endings; **"when it ends"** (D6); **stretch facts** in the context (H3), which makes "view as cast" a need; **Surge** (B7); **the target's rank** as a fact (I2); **damage back to the attacker** (F3); **forced behavior** (C6); **a choice of rule sets** (G4).

### Where a sentence-first view breaks down

1. **Variants.** One sentence can't say "Difficult Terrain too, at 3 AP, unless Safe". Past one condition on a row it needs a variant switch (2 AP / 3 AP / with Safe) that filters the sentences, or a small table.
2. **Nested grants.** "Grants Immobilized" is a true sentence that tells nothing. The granted Effect's sentences must show indented under it.
3. **Cross-item mechanics.** Fireblood's sentence on the Effect is "a counter, at most 3"; the mechanic is on the Feature and two Actions. Sentences need the "used by" links or they mislead.
4. **Formulas of several terms.** "Guard equal to 2 + the origin's Power Modifier" reads well; "`min(3, @value + has(Strained))`" does not. Past two terms, show the formula and a worked number.
5. **Long filters.** all / any / not with five traits and a Basic Action makes a sentence nobody parses; chips read better than prose there.
6. **By and against in one Effect** (Prone). Sentences in a flat list hide the split; group them under "Its own rolls" and "Rolls against it".
7. **Dead and unset rows.** A sentence generator always produces a sentence; "Choose a damage type below" and an unread field must look different from a working rule.
8. **State on an applied copy.** Uses spent, the `armed` ending, the current value, the context (who, which Action, which Tier): none is in the template's sentence. The applied Effect's window needs a "now" strip: value, time left, uses left, given by.
9. **Order.** Phoenix Pyre and the summons have steps (trigger, then Save, then end). A list of sentences has no order unless the editor gives it one.
