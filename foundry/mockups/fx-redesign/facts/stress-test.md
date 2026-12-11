# The stress test: every shipped rule and every future shape, written with `when`

Draft for Lucas (2026-12-11), agent 2 of 4. Nothing is built and no file of the system was changed. This file takes the fact dictionary (`fact-dictionary.md`) and the naming table (`../naming-table.md`) as written, rewrites all the data with them, and reports where they hold, where they bend and where they break.

**Read for it:** the dictionary, the engine map, the naming table, both research files, `packs/_source` (235 documents, read with a script: every `rules`, `ends`, `lifecycle`, `zone`, `moment*` and Version `fx`), `book/cards/**/*.json` (`foundry.rules`), `module/moment.mjs` (`MOMENTS`, `collectReactions`, `sideOk`), `module/effects.mjs modifierList`, `module/condrules.mjs`, `module/rollinput.mjs`. **Not done:** nothing was run in Foundry; two findings about Reactions (1.7) come from reading the code only and are marked "to check".

**Marks.** ✓ fits cleanly · ~ fits but is awkward (why) · ✗ can't be written (what is missing) · ≠ the new form would change what happens (how). One item, one mark: the worst of ✗, ≠, ~, ✓. In section 2, **–** means the shape has no condition to test and its payload isn't designed, and **P** means the condition fits but the thing it does has no rule part yet (not the dictionary's fault).

**How the JSON is written here:** keys unquoted and `id` left out to save width; uuids as `C.<pack>`. The keys are the naming table's, except where the dictionary folds a key into `when`.

## 0. The numbers

| What | Items | ✓ | ~ | ✗ | ≠ | – |
|---|---|---|---|---|---|---|
| Shipped rules (56 hosts) | 83 | 71 | 7 | 0 | 5 | |
| Shipped endings (parts that are on, 28 hosts) | 39 | 36 | 3 | 0 | 0 | |
| "If it's applied again" that is set | 1 | 1 | | | | |
| Zone rows that are on (5 Zones) | 8 | 8 | | | | |
| Reactions (`moment*` on an Action) | 21 | 12 | 6 | 1 | 2 | |
| A Version's Effect row with a condition | 1 | 1 | | | | |
| **Shipped, all** | **153** | **129** | **16** | **1** | **7** | |
| Written in `book/cards`, not in the packs (rules with a condition) | 17 | 13 | 3 | 1 | 0 | |
| Future shapes | 63 | 35 (7 with P) | 9 | 5 | 0 | 14 |

**What the numbers say.** The idea holds: 29 of the 83 rules get a `when`, with 52 terms in all (median 2, most 4), and no shipped rule is lost. The one ✗ is a formula inside a comparison (Rooted Line's "within your Reach").

**The seven ≠:** an Effect that names its origin and has none (Daunted's two rules, Provoked: 4.1); two the dictionary means (Hide (Tier 3) for each target; Fireblood's AP as listed: 4.3); two Reactions whose card prints a test the data lacks (Drop & Absorb, Shield Wall: 1.7).

**The 16 ~ come from places the dictionary leaves open**, not from the idea: one `when` on a rule with two parts (4.5), a card line's target (4.9), a Reaction's roles and what its event knows (4.8, 4.10 to 4.12), an ending that is two events (4.7), and sentences and one fact with no rule yet (4.17, 4.19).

## 1. Shipped data in the new form

### 1.1 Conditions (21 hosts, 38 rules)

| Host · rule | New form | Sentence | Mark |
|---|---|---|---|
| Blinded r1 | `{ruleType:"senses", sight:"cantSee"}` | They can't see. | ✓ |
| Blinded r2 | `{ruleType:"limits", allTerrainDifficult:true}` | All terrain is Difficult Terrain for them. | ✓ |
| Daunted r1 | `{ruleType:"rolls", boonsAndBanes:{banes:1}, when:["self:sees:origin"]}` | Their Rolls take 1 Bane, while they see Nari. | ≠ with no origin (GM-applied): today "sees" is true by default and the Bane counts; new: closed |
| Daunted r2 | `{ruleType:"limits", movement:{direction:"closerToOrigin"}, when:["self:sees:origin"]}` | Moving closer to Nari is Difficult Terrain for them, while they see Nari. | ≠ the same case. The shared `when` is stored twice (4.17) |
| Dazed | `{ruleType:"actionPoints", how:"losesNow", timesValue:true, restFromNextRegain:true}` | They lose 1 AP now, times its value; what they can't lose comes off their next regain. | ✓ (`maxDelta` dropped) |
| Empowered | `{ruleType:"rolls", empowered:{amount:1}}` | Their Rolls are Empowered 1. | ✓ |
| Grabbed r1 | `{ruleType:"grants", item:{uuid:"C.conditions", name:"Immobilized", type:"effect"}}` | They are Immobilized. | ✓ |
| Grabbed r2 | `{ruleType:"grants", item:{uuid:"C.actions", name:"Break Free", type:"action"}, actionAs:"offer"}` | Offers Break Free. | ✓ |
| Grabbed r3 | `{ruleType:"grants", item:{uuid:"C.conditions", name:"Vulnerable", type:"effect"}, effectValue:{how:"atLeast", amount:1}}` | They are Vulnerable 1. | ✓ |
| Grabbed r4 | `{ruleType:"coreBehavior", behavior:"heldInReach"}` | Held by Nari (engine). | ✓ |
| Half-Blinded | `{ruleType:"senses", sight:"obscured"}` | Every creature is at least Obscured to their sight. | ✓ |
| Hindered | `{ruleType:"stats", changes:"speed", amount:"floor(speed/2)", countsAs:"setTo"}` | Their Speed is halved, rounded down. | ✓ |
| Immobilized r1 | `{ruleType:"stats", changes:"speed", amount:"0", countsAs:"setTo"}` | Their Speed is 0. | ✓ |
| Immobilized r2 | `{ruleType:"limits", blocksActions:true, when:[{or:["action:trait:move","action:name:evade"]},{not:"action:name:break-free"}]}` and a second rule `{ruleType:"limits", cantDrag:true}` | They can't use [Move] Actions or Evade, except Break Free. · They can't willingly move. | ~ one rule today. In one rule the Action terms would also close `cantDrag` (4.5): it must be split, or the block's list must live in its part |
| Immobilized r3 | `{ruleType:"coreBehavior", behavior:"forcedMoveLock"}` | Hard to move (engine). | ✓ |
| Immobilized r4 | as Grabbed r2 | Offers Break Free. | ✓ |
| Imperiled r1 | `{ruleType:"rolls", boonsAndBanes:{doomed:true}}` | Their Rolls are Doomed. | ✓ |
| Imperiled r2 | `{ruleType:"grants", item:{…"Vulnerable"…}, effectValue:{how:"atLeast", amount:3}}` | They are Vulnerable 3. | ✓ |
| Leaning | `{ruleType:"coreBehavior", behavior:"cornerPeek"}` | Cover from a chosen corner (engine). | ✓ |
| Lingering | `{ruleType:"atMoment", moment:"turnEnd", then:"damage", damageDice:"1"}` | At the end of each of their turns, they take its damage. | ✓ (the reader skips the test today: 4.21) |
| Pressed | `{ruleType:"rolls", boonsAndBanes:{banes:1, named:"pressure", timesValue:true}, when:["action:trait:strike"]}` | Their [Strike] Actions take 1 Pressure Bane, times its value. | ✓ |
| Prone r1 | `{ruleType:"rolls", boonsAndBanes:{banes:1, named:"field"}, when:["action:trait:melee"]}` | Their [Melee] Actions take 1 Field Bane. | ✓ |
| Prone r2 | `{ruleType:"rolls", whoseRolls:"againstThem", boonsAndBanes:{boons:1, named:"field"}, when:["action:trait:melee"]}` | [Melee] Actions against them gain 1 Field Boon. | ✓ |
| Prone r3 | `{ruleType:"rolls", whoseRolls:"againstThem", boonsAndBanes:{banes:1, named:"field"}, when:["action:trait:ranged"]}` | [Ranged] Actions against them take 1 Field Bane. | ✓ |
| Prone r4 | `{ruleType:"limits", blocksActions:true, when:[{or:["action:trait:move","action:name:evade"]},{not:{or:["action:name:crawl","action:name:stand","action:name:break-free"]}}]}` | They can't use [Move] Actions or Evade, except Crawl, Stand and Break Free. | ✓ (the code copy at `actions.mjs:660` goes) |
| Prone r5 | `{ruleType:"coreBehavior", behavior:"lowPosture"}` | Low posture (engine). | ✓ (the head is written now; today `{kind:"core"}`) |
| Prone r6, r7 | `{ruleType:"grants", item:{uuid:"C.actions", name:"Stand", type:"action"}, actionAs:"offer"}` · the same with Crawl | Offers Stand. · Offers Crawl. | ✓ ✓ |
| Provoked | `{ruleType:"rolls", boonsAndBanes:{banes:1, timesValue:true}, when:["action:targets:creature",{not:"action:targets:origin"}]}` | Their Actions against any creature other than Nari take 1 Bane, times its value. | ≠ with no origin: today the Banes count (`originOk`), new: closed. Also ~: two terms for one idea, merged into one clause by a special case (4.15) |
| Quickened | `{ruleType:"actionPoints", how:"moreAtTurnStart", timesValue:true}` | They start each turn with 1 more AP, times its value. | ✓ (`endAfterSpend` dropped: not read in this mode) |
| Riled | `{ruleType:"stats", changes:"attributes", attributes:["mind","appeal"], amount:"-1", timesValue:true}` | Their Mind and Appeal are 1 lower, times its value. | ✓ (`attributes` is not a test: it stays a key) |
| Winded | the same with `["body","instinct"]` | Their Body and Instinct are 1 lower, times its value. | ✓ |
| Slowed | `{ruleType:"actionPoints", how:"regainsLess", amount:"-1", timesValue:true, endsAtTurnEnd:true}` | They regain 1 AP less, times its value; it ends at the end of that turn. | ✓ |
| Squeezing r1 | `{ruleType:"rolls", boonsAndBanes:{doomed:true}}` | Their Rolls are Doomed. | ✓ |
| Squeezing r2 | `{ruleType:"limits", allTerrainDifficult:true}` | All terrain is Difficult Terrain for them. | ✓ |
| Squeezing r3 | `{ruleType:"grants", item:{…"Vulnerable"…}, effectValue:{how:"halfLevel"}}` | They are Vulnerable (half their level, rounded up). | ✓ |
| Staggered | `{ruleType:"limits", chosenWhenApplied:true}`; the applied copy: `{ruleType:"limits", blocksActions:true, when:["action:reaction"]}` (or `"action:frequency:round"`, `"action:trait:spell"`) | They can't use what it names. · They can't use Reactions. | ✓ (the apply step writes the `when`) |
| Vulnerable | `{ruleType:"rolls", whoseRolls:"againstThem", boonsAndBanes:{boons:1, timesValue:true}}` | Rolls against them gain 1 Boon, times its value. | ✓ |

### 1.2 Effects on a creature (15 hosts, 18 rules)

| Host · rule | New form | Sentence | Mark |
|---|---|---|---|
| Afterglow r1 | `{ruleType:"senses", light:{bright:2, alpha:0.2, animation:{type:"sunburst", speed:2, intensity:3}}}` | Sheds Bright light in a 2 Emanation. | ✓ |
| Afterglow r2 | `{ruleType:"grants", item:{…"Vulnerable"…}, effectValue:{how:"atLeast", amount:1}}` | They are Vulnerable 1. | ✓ |
| Boss Punch (Boon) | `{ruleType:"rolls", howOften:"nextRollOnly", boonsAndBanes:{boons:1, timesValue:true}, when:["action:trait:strike","target:is:chosen"]}` | Their next [Strike] Action against the creature it was applied against gains 1 Boon, times its value. | ✓ (the role's word: 4.16) |
| Feint (Boon) | the same without `howOften` | Their [Strike] Actions against the creature it was applied against gain 1 Boon, times its value. | ✓ |
| Needling Word (Boon) | the same with `"action:trait:weapon"` | Their [Weapon] Actions against the creature it was applied against gain 1 Boon, times its value. | ✓ |
| Cinder Mantle r1 | `{ruleType:"stats", changes:"guard", amount:"2 + @origin.pow"}` | They gain Guard equal to 2 + Nari's Power Modifier. | ✓ |
| Cinder Mantle r2 | `{ruleType:"stats", changes:"resistance", subtype:"Fi", amount:"2 + @origin.pow"}` | They have Resistance to Fire equal to 2 + Nari's Power Modifier. | ✓ (`"Fi"` beside `damage:subtype:fire`: 4.13) |
| Feinted (Critical) | `{ruleType:"limits", blocksActions:true, when:["action:reaction","user:is:origin"]}` | They can't use a Reaction that Nari triggers. | ~ `user` here is the triggering creature, known only when a Reaction is offered (point M); at U1 the term has no subject. The entry's words ("from Nari") read wrong here (4.8) |
| Heckle (Doomed) | `{ruleType:"rolls", boonsAndBanes:{doomed:true}, when:["target:is:chosen"]}` | Their Rolls against the creature it was applied against are Doomed. | ✓ |
| Hide (Tier 3) | `{ruleType:"rolls", boonsAndBanes:{banes:1}, when:[{or:["action:name:seek","action:name:point-out"]},"target:is:origin"]}` | Their Seek or Point Out against Nari takes 1 Bane. | ≠ meant: tested for each target (today the whole roll once the origin is among the targets) |
| Light Step | `{ruleType:"limits", ignoresDifficultTerrain:true, movementTriggersNoReactions:true}` | They ignore Difficult Terrain; their movement triggers no enemy Reactions. | ✓ |
| Never the Same Way Twice | `{ruleType:"limits", actionsTriggerNoReactions:true}` | Their Actions trigger no enemy Reactions. | ✓ |
| Raised Shield | `{ruleType:"stats", changes:"defense", defense:"armor", timesValue:true}` | Their Armor Defense is 1 higher, times its value. | ✓ |
| Rooted Line | `{ruleType:"stats", changes:"defense", defense:"steadiness", amount:"2", countsAs:"increase"}` | Their Steadiness is 2 higher. | ✓ |
| Slip Away (Interact) | `{ruleType:"grants", item:{name:"Interact", type:"action"}, actionAs:"uses", askOnHud:true}` | They can use Interact once for 0 AP. | ✓ |
| Take Aim r1 | `{ruleType:"rolls", boonsAndBanes:{boons:1}, when:["action:trait:ranged","action:trait:strike"]}` | Their [Ranged, Strike] Actions gain 1 Boon. | ✓ |
| Take Aim r2 | `{ruleType:"rolls", ignores:{rangeBanes:"one"}, when:["action:trait:ranged","action:trait:strike"]}` | Their [Ranged, Strike] Actions ignore one range Bane. | ✓ |
| Unbound Mind | `{ruleType:"rolls", boonsAndBanes:{favored:true}, when:["roll:save","action:trait:magical"]}` | Their Saves against [Magical] Actions are Favored. | ✓ (a Save with no Action behind it: closed, as today) |

### 1.3 Features (14 hosts, 17 rules)

| Host · rule | New form | Sentence | Mark |
|---|---|---|---|
| Cornered | `{ruleType:"rolls", boonsAndBanes:{boons:1}, when:["action:name:shove","self:bloodied"]}` | Their Shove gains 1 Boon, while they're Bloodied. | ✓ (it now shows as an n/a chip on other rolls: section 3) |
| Dirty Fighting r1 | `{ruleType:"rolls", howOften:"onceARound", extraDamage:[{dice:"[Boons]d4!", pool:"M", subtype:"Ps", tiers:[1,2,3]}], when:["action:trait:weapon","weapon:property:light"]}` | Their [Weapon] Actions with a Light weapon deal [Boons]d4! more Psychic Resolve damage, once a round. | ✓ |
| Dirty Fighting r2 | `{ruleType:"changesAction", changes:"startingMastery", masteryProperty:"light", masteryValue:5}` | One weapon with the Light property starts at 5 Mastery. | ✓ (a weapon named by a key, not a fact: 4.15) |
| Drifting | `{ruleType:"limits", passesThroughCreatures:true, creaturesNotDifficultTerrain:true}` | They pass through creatures; creatures aren't Difficult Terrain for them. | ✓ |
| Fireblood r1 | `{ruleType:"atMoment", moment:"encounterStart", then:"givesEffect", effect:{uuid:"C.effects", name:"Fireblood"}}` | At the start of each encounter, they gain Fireblood. | ✓ |
| Fireblood r2 | `{ruleType:"atMoment", moment:"afterAction", then:"givesEffect", effect:{uuid:"C.effects", name:"Fireblood"}, oncePer:"turn", effectValue:{how:"raiseBy", amount:1, max:3}, when:["action:trait:fire","action:trait:spell",{gte:["action:ap",2]},{not:"action:release"}]}` | After they use a [Fire, Spell] Action that costs 2 AP or more, unless a release went into it, once a turn: they gain Fireblood, 1 higher (at most 3). | ≠ `action:ap` is the Version's AP; today `minAp` reads the AP paid (4.3). The longest `when` on a rule (4 terms) |
| Gang Up | `{ruleType:"rolls", flanksWithAnyAlly:true}` | They flank with any ally. | ✓ |
| Kindled Wrath | `{ruleType:"atMoment", moment:"allyBloodiedOrDown", then:"raisesEscalation"}` | When an ally becomes Bloodied or goes Down, once an encounter: their Escalation rises by 1. | ✓ (the name holds two tests that are also facts: 4.6) |
| Low Blow | `{ruleType:"changesAction", changes:"basicActionLine", line:"You can use Dirty Fighting a second time…", secondUseOf:"Dirty Fighting", when:["action:name:basic-attack",{or:["target:bloodied","target:strained"]}]}` + "before the roll" | Adds to Basic Attack, against a target already Bloodied or Strained: "You can use Dirty Fighting a second time…" | ~ the target term is the card line's heading, not a test that hides the line; "already, when you roll" has no fact and no key (4.9) |
| Steady Draw | `{ruleType:"changesAction", changes:"basicActionLine", line:"Once an encounter, when this Action gets a Tier 2 or 3…", extraDice:1, spendAp:1, spendForDice:"2dE", when:["action:name:basic-attack","target:strained"]}` + "before the roll" | Adds to Basic Attack, against a target already Strained: "Once an encounter…"; 1[D] more on a Tier 3. | ~ the same |
| Sworn Blade | `{ruleType:"changesAction", changes:"basicActionLine", line:"You can Slide the target 1.", when:["action:name:basic-attack","target:strained"]}` | Adds to Basic Attack, against a Strained target: "You can Slide the target 1." | ~ the same heading question (this one is read after the damage) |
| Shifting Aim r1 | `{ruleType:"rolls", boonsAndBanes:{boons:1, named:"field"}, when:["action:trait:ranged","action:trait:strike","self:moved-since-strike"]}` | Their [Ranged, Strike] Actions gain 1 Field Boon, after moving since their last Strike this turn. | ✓ |
| Shifting Aim r2 | `{ruleType:"changesAction", changes:"startingMastery", masteryProperty:"projectile", masteryValue:5}` | One weapon with the Projectile property starts at 5 Mastery. | ✓ (the head and the property are written now) |
| Stone-Sense | `{ruleType:"senses", givesSense:{name:"Lesser Tremorsense", range:4, perceivesAs:"obscured", needs:"ground"}}` | They have Lesser Tremorsense (4 squares). | ✓ |
| Swing and a Miss | `{ruleType:"atMoment", moment:"enemyMissesStrike", then:"raisesEscalation", oncePer:"encounter"}` | When an enemy's Strike misses them, once an encounter: their Escalation rises by 1. | ✓ |
| Thrill of the Kill | `{ruleType:"atMoment", moment:"damagedEnemyGoesDown", then:"raisesEscalation"}` | When an enemy they damaged goes Down, once an encounter: their Escalation rises by 1. | ✓ |
| Unburnt | `{ruleType:"stats", changes:"resistance", resistance:"immunity", subtype:"Fi", when:["user:is:self","action:trait:fire","action:trait:spell"]}` | They are Immune to Fire damage from their own [Fire, Spell] Actions. | ~ the sentence must join a `user` term and two `action` terms into one noun ("their own [Fire, Spell] Actions"): no rule in section 5 says how (4.17) |

### 1.4 Armor (4 hosts, 8 rules) and Actions (2 hosts, 2 rules)

| Host · rule | New form | Sentence | Mark |
|---|---|---|---|
| Brigandine | `{ruleType:"stats", changes:"resistance", subtype:"Pi", amount:2}` | They have Resistance 2 to Pierce. | ✓ |
| Gambeson | the same with `"Bl"` | They have Resistance 2 to Blunt. | ✓ |
| Buff Coat r1 | `{ruleType:"stats", changes:"resistance", subtype:"Sl"}` | They have Resistance 1 to Slash. | ✓ |
| Buff Coat r2 | `{ruleType:"rolls", boonsAndBanes:{boons:1}, when:[{or:["action:name:break-free","action:name:tumble"]}]}` | Their Break Free or Tumble gains 1 Boon. | ✓ |
| Gothic Harness r1 | `{ruleType:"stats", changes:"defense", defense:"steadiness", countsAs:"increase"}` | Their Steadiness is 1 higher. | ✓ |
| Gothic Harness r2 | `{ruleType:"stats", changes:"resistance", subtype:"Sl"}` | They have Resistance 1 to Slash. | ✓ |
| Gothic Harness r3 | `{ruleType:"stats", changes:"speed", amount:"-1", countsAs:"increase"}` | Their Speed is 1 lower. | ✓ |
| Gothic Harness r4 | `{ruleType:"rolls", boonsAndBanes:{banes:1}, when:["roll:skill:stealth"]}` | Their Stealth Checks take 1 Bane. | ✓ (a skill Check from an inline chip carries no skill today: the fact builder must add it) |
| Judge (Action) | `{ruleType:"grants", item:{name:"Judge", type:"action"}, moment:"encounterStart"}` | At the start of each encounter, they can use Judge once. | ✓ |
| Take the Opening (Action) | `{ruleType:"rolls", boonsAndBanes:{boons:1}, when:["action:name:take-the-opening"]}` | Their Take the Opening gains 1 Boon. | ~ an Action names itself by its slug; renamed, the rule breaks. `action:is:host` ("this Action gains 1 Boon") would not (4.19) |

### 1.5 Endings and "if it's applied again"

The 33 parts with no test are renames only, all ✓:

- `duration` 22: `{until:"endOfTurn"}` 9 · `{until:"rounds"}` 6 · `{until:"rounds", rounds:2}` 3 · `rounds:3` 1 · `{until:"endOfEncounter"}` 3.
- `originBecomes:["down"]` 5 (Daunted, Grabbed, Provoked, Fireblood, Stoked; the `down` copy goes) · `theyLeaveSquare:true` 3 (Imperiled, Leaning, Take Aim) · `theyGainHigherGuard:true` 1 (Cinder Mantle) · `originPlacesAgain:true` 1 (Burning Ground).
- `save:{attribute:"betterOfBodyInstinct", dc:13, rolled:"withShakeOff", onTier2:"halvedAndEnds"}` 1 (Lingering). Lingering's `ifAppliedAgain:{stacking:"onePerSubtype"}` is ✓ too.

The six endings with a test, as the dictionary writes them (4.5 of the dictionary: the ending's value is the list):

| Host | New form | Sentence | Mark |
|---|---|---|---|
| Boss Punch (Boon), Feint (Boon) | `ends:{duration:{until:"endOfTurn"}, theyUseAction:["action:trait:strike"]}` | Ends at the end of their turn, or when they use a [Strike] Action. | ✓ ✓ (the card says "against the target"; the data ends on any Strike: a question, 4.22) |
| Needling Word (Boon) | the same with `["action:trait:weapon"]` | …or when they use a [Weapon] Action. | ✓ |
| Unbound Mind | `theyUseAction:["roll:save"]` | …or when they make a Save. | ~ a Save is not "they use an Action": one key holds two events (U2 and R2), told apart by what the list names (4.7) |
| Heckle (Doomed) | `theyUseAction:["roll:any"]` | …or after their next roll of any kind. | ~ `roll:any` exists for this one ending only |
| Never the Same Way Twice | `theyUseAction:[]` + `lastsThroughIt` | …or once the next Action they use is over. | ~ an empty list here means "any Action's use, never a Save or a Check", and `lastsThroughIt` has no home beside a bare list (4.7) |

### 1.6 Zones (5, 8 rows on)

| Zone | New form (rows on, then Ends) | Sentence | Mark |
|---|---|---|---|
| Burning Ground | `inside:{hazardousTerrain:{affects:"everyone", alsoOrigin:true, patterns:["entering","turn"], damage:[{dice:"2 + 1d6!", pool:"B", subtype:"Fi"}]}, difficultTerrain:{affects:"everyone", alsoOrigin:true, when:[{eq:["given-by:ap",3]}]}}` · `ends:{duration:{until:"rounds", rounds:2}, originPlacesAgain:true}` | [HT: Entering, Turn] 2 + 1d6! Fire Vigor damage to everyone. Difficult Terrain for everyone, from the 3 AP Version. | ✓ ✓ (the naming table's `onlyWhen:{tests}` on a row becomes a bare `when`) |
| Cinder Stride (Trail) | `area:"setHere", shape:"trail", size:"1", inside:{hazardousTerrain:{affects:"everyone", alsoOrigin:true, patterns:["entering","turn"], damage:[{dice:"2", pool:"B", subtype:"Fi"}]}}` | [HT: Entering, Turn] 2 Fire Vigor damage to everyone. | ✓ |
| Consecrated Ground | `inside:{difficultTerrain:{affects:"enemies"}, gainsGuard:{affects:"allies", alsoOrigin:true, formula:"@origin.pow + 2"}}` | Difficult Terrain for enemies. Allies inside, and Nari, gain Guard equal to Nari's Power Modifier + 2 at the start of their turns. | ✓ ✓ |
| Covering Fire | `inside:{hazardousTerrain:{affects:"enemies", patterns:["entering","turn","movement"], damage:[{dice:"2 + @origin.wpn", pool:"B", subtype:"W"}]}, difficultTerrain:{affects:"enemies"}}` | [HT: Entering, Turn, Movement] 2 + Nari's Arms Modifier damage to enemies. Difficult Terrain for enemies. | ✓ ✓ |
| Crack the Ground | `inside:{difficultTerrain:{affects:"everyone", alsoOrigin:true}}` | Difficult Terrain for everyone. | ✓ |

### 1.7 Reactions (21 Actions with a moment)

Roles as the dictionary fixes them: `self` the Reaction's owner, `user` the creature that does the thing, `target` the creature it is done to. The moment keeps today's name. **†** marks a term that today's moment name or `MOMENTS` entry already holds (who, the side of the source, the Tier): it is written in `when` only if the moments become plain events (4.6). `momentTarget` and `momentSplit` stay keys.

| Reaction · moment | `when` | Sentence (the Trigger) | Mark |
|---|---|---|---|
| Backhand, Slip Away · `enemyEndsTurn` | `["user:enemy"†,{lte:["user:distance",1]}]` | An enemy ends its turn within 1 square of them. | ✓ ✓ (the card says "adjacent": a word for `lte 1`, 4.17) |
| Bear the Blow · `boundDamage` | `["target:mark:bound"†,{lte:["target:distance",1]}]` | An Action would damage their Bound Ally within 1 square. | ✓ |
| Blood for Blood · `selfDamage` | `["target:is:self"†,"damage:pool:vigor","self:bloodied"]` | A creature deals Vigor damage to them, while they're Bloodied. | ✓ (read after the damage: this blow counts, as the dictionary says) |
| Bulwark of Faith · `strikeDamage` | `["user:enemy"†,"action:trait:strike"†,"target:ally"†,{lte:["target:distance",5]}]` | An enemy's [Strike] Action would damage an ally within 5 squares. | ✓ |
| Catch the Blade, Steel Rebound · `meleeStrikeHit` | `["action:trait:melee"†,"action:trait:strike"†,"target:is:self"†,{gte:["action:tier",2]}†]` | A [Melee, Strike] Action against them gets a Tier 2 or 3. | ~ ~ the cards say "hits you"; "hits" has no entry (4.17). `momentSelf` on them is noise today |
| Drop & Absorb · `strikeDamage` | `["user:enemy"†,"action:trait:strike"†,"target:is:self","damage:pool:vigor",{not:"self:condition:prone"}]` | An enemy's [Strike] Action would deal Vigor damage to them, while they aren't Prone. | ≠ twice, both toward the card. Today `momentSelf` means "you too" with no range, so an ally's damage opens it too; and "while you aren't Prone" is not tested. To check in Foundry |
| Dying Flare · `selfDown` | `["target:is:self"†]` + "would go Down"† | Their damage would reach their Health Pool. | ~ "would go Down" can't be a fact: the dictionary gives `target:became:down` only once the damage has landed (4.11). It lives in the moment's name |
| Goblin Shriek · `allyDown` | `["target:ally"†,"target:tag:goblin",{lte:["target:distance",6]}]` | A Goblin ally within 6 squares goes Down. | ✓ |
| Heckle · `wouldUse` | `["user:enemy"†,{or:["action:frequency:round","action:frequency:encounter"]},{not:"action:reaction"}†,"user:hears:self",{lte:["user:distance",5]}]` | An enemy within 5 squares that can hear them would use a Round or Encounter Action that isn't a Reaction. | ~ the dictionary writes `target:hears:self` and offers `hears` only for `target`; by its own roles the hearer is `user` (4.8). 5 terms |
| Judge (0R) · `markedDown` | `["target:mark:judge"†]` | The creature they Judged goes Down. | ~ the mark has already ended when this is read: a state fact is false at the very moment that asks for it (4.10) |
| Rebuke · `enemyMoves` | `["user:enemy"†,{lte:["user:distance",2]}]` | An enemy within 2 squares of them moves. | ~ in a movement the distance is the least over every square of the path (today's code); the fact has one value (4.12) |
| Rooted Line · `wouldForcedMove` | `[{or:["target:ally","target:is:self"]}†,{lte:["target:distance","reach"]}]` | They or an ally within their Reach would be moved by Forced Movement. | ✗ `lte` takes a number, and "within your Reach" is a formula (`momentRangeExpr`). The dictionary keeps a formula key, so "within N" has two forms (4.12) |
| Shield of Faith · `strikeDamage` | `["user:mark:judge","action:trait:strike"†,"target:ally"†,{lte:["target:distance",5]}]` | The creature they Judged would damage an ally within 5 squares with a [Strike] Action. | ✓ |
| Shield Wall · `strikeAgainst` | `["action:trait:strike"†,"target:ally"†,{lte:["target:distance",1]},"self:effect:raised-shield"]` | A [Strike] Action targets an ally within 1 square, while they have Raised Shield. | ≠ toward the card: "while your shield is raised" is not tested today (to check in Foundry). `X:effect` is marked "—" in the dictionary: this card needs it |
| Slip Aside · `strikeTier12` | `["action:trait:strike"†,"target:is:self"†,{lte:["action:tier",2]}†]` | A [Strike] Action against them gets a Tier 1 or 2. | ✓ |
| Snap Shot · `enemyAdjacent` | `["user:enemy"†]` (the direction stays the moment's) | An enemy would enter a square adjacent to them. | ✓ |
| Stone Blood · `selfDamage` | `["target:is:self"†,"action:trait:melee","action:trait:strike"]` | A [Melee, Strike] Action damages them. | ✓ |
| Take the Opening · `allyStrikeState` | `["user:ally"†,"action:trait:strike"†,"target:enemy"†,"self:threatens:target",{or:["target:became:bloodied","target:became:strained",{eq:["action:tier",3]}]}†]` | An ally's [Strike] Action against an enemy they threaten makes it Bloodied or Strained, or gets a Tier 3. | ✓ the longest `when` in the game (5 terms, one `or` of 3); it still reads |
| Unbound Mind · `wouldSave` | `["roll:save"†,"action:trait:magical"]` | They would make a Save against a [Magical] Action. | ✓ |

### 1.8 A Version's Effect rows, and the chips in card text

- **`fx` rows.** 15 rows ship, all in the `all` slot. One has a condition: Raise Shield's `{uuid, mode:"conditional"}`. It is not a test: it means "applied with the Effects button, not by itself". It stays a key (`apply:"byHand"`). ✓
- **What the dictionary doesn't cover.** The slots `t1` / `t2` / `t3` and the mode `down` (unused in the packs) are tests: `{eq:["action:tier",2]}` and `"target:became:down"`. The chips carry three more: `@Effect[…|on:2,3]` (Needling Word: a Tier), `|vs:held` (Heckle: who it is against), `|to:trigger` and `|threaten:yes`. This is a fifth place with its own small language. Shape I2 (a Minor enemy gets another Effect) needs a `when` exactly here (section 2).

### 1.9 Written in `book/cards`, not in the packs (17 rules with a condition)

| Card | New form (the part with the test) | Mark |
|---|---|---|
| Sharpshooter r1 (archer) | `{ruleType:"rolls", ignores:{engagedTargetBane:true}, when:["action:trait:projectile"]}` | ~ `projectile` is a trait of the use and a weapon property: `action:trait:projectile` or `weapon:property:projectile`? (4.14) |
| Long Draw (set-aside) | `{ruleType:"rolls", ignores:{rangeBanes:"one"}, when:["action:trait:projectile"]}` | ~ the same |
| Steady Nerves (set-aside) | `{ruleType:"rolls", ignores:{engagedBane:true}, when:["action:trait:ranged"]}` | ✓ |
| Heavy Blows (set-aside) | `{ruleType:"rolls", extraDamage:[{dice:"2", pool:"B", tiers:[3]}], when:["action:trait:melee","action:trait:strike","action:trait:weapon","weapon:property:two-handed"]}` | ✓ (`tiers:[3]` and `action:tier` both say "on a Tier 3": 4.15) |
| Mark Quarry r1, r2 (archer) | `when:["action:trait:projectile","action:trait:strike","target:mark:quarry"]` (today `vs:"marked"`) | ✓ ✓ with the kind named; `target:marked` would be a second way (4.15) |
| Killer's Focus, Radiant Zeal | `{ruleType:"grants", item:{…}, moment:"turnStart", when:[{gte:["self:escalation",1]}]}` | ✓ ✓ |
| Font of Mercy | `{ruleType:"stats", changes:"rally", rallyHeals:"power + 2", rallyAlliesWithin:5, when:[{gte:["self:escalation",1]}]}` | ✓ |
| Fleet | `{ruleType:"changesAction", changes:"evadeSquares", squares:1, when:[{gte:["self:escalation",6]}]}` | ✓ |
| Lean and Loose | `{ruleType:"changesAction", changes:"apCost", toAp:0, when:["action:name:lean",{eq:["action:ap",1]},{gte:["self:escalation",2]}]}` | ✓ (`fromAp` becomes a term; here `action:ap` must be the listed AP) |
| Roving Judgment | `{ruleType:"changesAction", changes:"apCost", toAp:0, when:["action:name:judge",{eq:["action:ap",1]},{gte:["self:escalation",2]}]}` | ~ today `markKind:"judge"` means "the Action that places that mark", not a name |
| Divine Power | `{ruleType:"grants", item:{…}, moment:"dealsDamage", when:["damage:subtype:holy","target:tag:profane"]}` | ✓ |
| Kindled Wrath (with `range:5`) | `{ruleType:"atMoment", moment:"allyBloodiedOrDown", then:"raisesEscalation", when:[{lte:["target:distance",5]}]}` | ✓ |
| Thrill of the Kill (`markDown`, `range:5`) | `{ruleType:"atMoment", moment:"markedGoesDown", then:"raisesEscalation", when:[{lte:["target:distance",5]}]}` | ✓ |
| Armor of Faith | `{ruleType:"atMoment", moment:"afterAction", then:"gainsGuard", when:["action:reaction","action:trait:divine",{gte:["self:escalation",2]}]}` | ✓ for the test (today's `onReaction` and `do:"guard"` have no reader: P) |
| Blade and Bow | `when:["action:trait:strike",{gte:["self:escalation",2]}, <alternated>]` | ✗ "alternated a [Melee] and a [Ranged] Strike" has no fact (the dictionary's 3.8 knows). This card is written, not only planned |

## 2. The 63 future shapes

| # | Shape | In the new form | Mark |
|---|---|---|---|
| A1 | A timed Boon or Bane on traits | `rolls` + `when:["action:trait:melee","action:trait:weapon"]`; Bloodlust's second rule `["roll:save"]` | ✓ |
| A2 | A named Boon or Bane | `boonsAndBanes:{banes:2, named:"pressure"}`, `whoseRolls:"againstThem"` (Air Shield) | ✓ |
| A3 | "Your next X against it" | `howOften:"nextRollOnly"` + `["action:trait:strike","target:is:chosen"]` + the two endings | ✓ |
| A4 | Works N times, then ends | `whoseRolls:"againstThem"`, `["action:trait:strike"]`, Doomed (Mirror Image) | ✓ P: the count of charges |
| A5 | A relation to one creature | Provoked, Daunted, `target:mark:judge` ✓. Charmed "can't target it with a harmful Action": `action:targets:origin` doesn't exist at U1 (no target yet), and "harmful" is no trait. Beguile's "a second creature counts as you": a role holds one creature | ✗ for Charmed and Beguile |
| A6 | Favored, Doomed, the result changed | Favored / Doomed ✓; "against one target of several" `target:is:chosen` ✓; "a Tier 3 becomes a Tier 2" `{eq:["action:tier",3]}` at R2 | ✓ P: change a Tier, swap the Defense |
| A7 | A penalty or a condition ignored | `ignores:{conditions:["daunted"]}`, `ignores:{engagedBane:true}` + traits | ✓ |
| A8 | Extra damage by Tier, with a rider | Rimebrand: `extraDamage:[{dice:"1d4", tiers:[3], thenEffect}]`. "On a Tier 3" has two forms (`tiers` and `action:tier`); "the first Tier 3" needs a once-while-it-lasts | ~ |
| A9 | Less damage dealt, a defense skipped | `["action:trait:strike"]` | ✓ P: the die off, "ignores Guard" |
| B1 | A stat up or down | no test; Sunder Armor "1 or 2 by Tier": the Action's value, or `{eq:["given-by:tier",3]}` | ✓ |
| B2 | Resistance by subtype, own Actions, by Tag | `["user:is:self","action:trait:fire"]`; "against [Magical] damage" `["action:trait:magical"]`; by the dealer's Tag `["user:tag:undead"]` | ✓ |
| B3 | Damage taken reduced, the next instance only | Shield Wall: `["action:trait:strike","damage:pool:vigor"]` | ✓ P: a Resistance with no subtype, "the next only" |
| B4 | Guard from a formula | no test | ✓ |
| B5 | A number from what just happened | "Guard equal to the damage dealt": `damage:amount` is a fact, but no rule says a number fact is also a formula value (`@damage.amount`) | ~ |
| B6 | A class counter | Fireblood (1.3); `action:release` is a class's word in the dictionary (its Q6) | ✓ |
| B7 | Surge | "the first spell each turn costs 1 more": `changesAction apCost`, `oncePer:"turn"`, `["action:trait:spell"]` | ✓ P: Surge itself |
| B8 | A rule that depends on Mastery | `{gte:["weapon:mastery",20]}` ✓. "This weapon is Doomed under Mastery 10": a weapon's own rule has no way to say "with this weapon" (`weapon:is:host`, the dictionary's 3.8), and "under 10" must be written `lte 9` | ~ |
| C1 | AP gained or lost at a moment | no test | ✓ |
| C2 | AP that pay only for some Actions | the scope reads at U1: `["action:trait:divine","action:reaction"]` | ✓ P: the earmarked AP |
| C3 | A cost changed, a line added | `apCost` + `["action:name:x",{eq:["action:ap",1]}]` ✓; Hallowed Stance `["action:trait:divine"]`, `oncePer:"turn"` ✓; the Bloodied: / Strained: lines as 1.3 | ~ (the card line, 4.9) |
| C4 | Sustain | no test | – |
| C5 | Actions blocked | `blocksActions` + `when` | ✓ |
| C6 | Behavior forced | no part | – |
| C7 | Movement bent | `limits` flags; `["self:sees:origin"]` | ✓ |
| C8 | A movement mode | no rules yet | – |
| D1 | A plain duration | `duration` | ✓ |
| D2 | A Save or an Action ends it | `save:{dc:"origin"}`; Venom: `rolls`, `["roll:against-this"]`, 1 Bane | ✓ |
| D3 | An event ends it | `theyUseAction` + `["action:trait:move"]`, `originBecomes:["bloodied","strained"]` | ✓ |
| D4 | Several endings | a set of parts | ✓ |
| D5 | An ending the model lacks | Freeze: a new event `theyTakeDamage` + `["damage:subtype:fire"]` ✓. Rain: "starts a turn in the Area": no fact (`X:in-zone`) | ✗ for Rain |
| D6 | Something happens when it ends | no part | – |
| D7 | The value changes while it lasts | no part | – |
| E1–E3 | Higher and longer; per subtype; one at a time | keys only | ✓ ✓ ✓ |
| E4 | The cap raised by another card | no part | – |
| E5 | An effect that changes or ends another | "ends one effect that is [Woven]": `given-by:trait:woven` exists, but `given-by` and `effect` are always the rule's own Effect: no subject for another Effect. "The condition isn't gained" (Iron Will): no fact for the Effect being applied | ✗ |
| F1 | Each turn | Freeze's Overcast: `atMoment turnEnd damage`, `["self:condition:slowed"]` | ✓ (the reader must stop skipping the test, 4.21) |
| F2 | Once a turn / round / encounter | `rolls` writes `howOften:"onceARound"`, `atMoment` writes `oncePer:"turn"`: two names for one idea | ~ |
| F3 | When I am hit, the attacker pays | at D: `["action:trait:melee"]`, the damage goes to `user` | ✓ P: damage to the attacker |
| F4 | When someone's state changes | `moment:"allyBloodiedOrDown"`; the same thing can now be written `["target:ally",{or:["target:became:bloodied","target:became:down"]}]` | ~ (two ways, 4.6) |
| F5 | At Escalation N, while Bloodied | `{gte:["self:escalation",2]}`, `"self:bloodied"` | ✓ |
| F6 | A compound condition | Shifting Aim ✓, `target:tag:profane` ✓, `target:minor` ✓; "alternated" and "in the Area": no fact | ✗ for those two |
| G1–G3 | An Action while a state holds; a condition of conditions; a question at a moment | `grants` with `actionAs`, `moment` | ✓ ✓ ✓ |
| G4 | A choice made once | no part (the nearest: `chosenWhenApplied` writes a `when` at apply) | – |
| G5 | A weapon changed | `weapons:"fists"` is a weapon test in a key; "this weapon" as B8 | ~ |
| H1 | An Aura | rows with `affects` | ✓ |
| H2 | A Zone with parts by Version | `when:[{eq:["given-by:ap",3]}]` on a row | ✓ |
| H3 | A Zone changed by a stretch | Safe "damages only your enemies": `inside.hazardousTerrain` is one keyed row, so "everyone, or enemies with Safe" needs `[{or:[{not:"given-by:stretch:safe"},"target:enemy"]}]`. A Zone has no bearer: whose enemy? And `affects` then says one thing and `when` another. Echo's "+1 round" needs a flag inside a formula | ~ |
| H4 | A Zone that changes rules | Storm "origin or target in the Area": a carried Effect with two rules: theirs `["action:trait:ranged","action:trait:strike"]`, and against them the same plus `{not:"user:effect:in-the-storm"}` so the Banes count once | ~ (it works; nobody would find it) P: Darkness |
| H5 | A made thing on the map | not rules | – |
| H6 | Light and senses | keys | ✓ |
| H7 | Senses shared | no part | – |
| I1 | A summon | needs C4, D6, G4 | – |
| I2 | Differs by the target's rank | decided when the Action applies it: a Version's Effect row has no `when` (1.8). On the Effect itself: `X:minor` is offered for `target` and `user`, not `self` | ✗ |
| I3 | A Boss's protection | no part | – |
| I4 | A linked pair | `target:mark:bound` (Bear the Blow, 1.7) | ✓ |
| I5 | A transformation | not designed | – |
| J1 | A Skill Talent | text by design; a Boon on a skill: `["roll:skill:stealth"]` | ✓ |
| J2 | A party's or a site's number | no host | – |
| J3 | False damage | no part | – |

## 3. Filter or gate: one list, three classes

**The decision the data supports: one `when`, never two lists.** Each term has a class, read from the subjects it names. The compiler splits the list once into three; the stored form stays one list.

| Class | A term is in it when | A miss means | The roll dialog shows |
|---|---|---|---|
| **now** | it names only `self`, `origin`, `turn`, `encounter`, `given-by`, `effect` | the rule doesn't work now | in the dialog, an n/a chip with the reason ("they aren't Bloodied"), switchable by hand (today's `withDropped`); on a card and a Save card it is left out |
| **roll** | it names `action`, `roll`, `weapon` or `damage`, and no creature of the event | the rule isn't about this roll | an n/a chip with the clause ("only [Ranged, Strike] Actions"), switchable (today's filter miss) |
| **target** | it names `target` or `user`, as the subject or as the role in a relation (`self:threatens:target`) | the rule isn't about this creature | the chip sits on the line of each target that passes; n/a with the clause ("only against Goblin A") when none passes |

An `or`, `and` or `not` takes the narrowest class inside it (target, then roll, then now). When several terms miss, the reason shown is the first miss in the order now, roll, target (today the gate is read first).

**Why one list.**

1. **The subject already says it.** All 52 terms on the 29 shipped rules that get a `when` fall in one class with no judgment: 38 roll, 10 target, 4 now (plus Burning Ground's row: now). No shipped rule has an `or` that mixes classes.
2. **Two lists would be two ways to say one thing.** `match:["self:bloodied"]` and `when:["self:bloodied"]` would both be writable, and a check would have to refuse one: that check is the class table.
3. **Two lists can't hold an `or` across them** ("either against a Prone target or while they're Bloodied", the dictionary's own example in its section 5).
4. **Two is the wrong number anyway.** Today there are three behaviours, not two: a filter miss (an n/a chip everywhere), a gate miss (left out; back as an n/a chip with its reason in the dialog only) and a miss on the target (`vs:"target"` / `"marked"`: no chip at all; `vs:"origin"`: dropped). The third is the one the code gets wrong today (the gate reads the first target only).

**The target class also settles the card line** (`targetAsLine`, the engine map's 3.9). The rule: *on a surface with no target (an Action card, the sheet, a HUD row), a target term never closes the rule: it is printed as its clause.* Sworn Blade's line shows on the Basic Attack card as "Strained: You can Slide the target 1"; in the roll dialog, with a target, the same term is tested for each target. No reader flag is needed.

**What each case shows.**

| Case | Today | New |
|---|---|---|
| Take Aim, a [Melee] Strike | n/a chip, the filter's words | the same: roll class, "only [Ranged, Strike] Actions" |
| Cornered, not Bloodied, a Shove | nothing | now class: an n/a chip, "they aren't Bloodied" |
| Cornered, Bloodied, a Basic Attack | nothing (a rule with a Basic Action is skipped) | roll class: an n/a chip, "only Shove". A small visible change: every rule that names an Action shows n/a on the others, as Buff Coat's already does |
| Feint (Boon), targets A (the chosen one) and B | a chip named for A | the chip on A's line; nothing on B's |
| Feint (Boon), target B only | nothing | target class: an n/a chip, "only against A" |
| Daunted, the origin out of sight | in the dialog, n/a: "you don't see Ogre Chieftain now" | the same chip and words, now class |
| Provoked by Nari, targets Nari and a goblin | in the dialog, n/a: "it doesn't count against the creature it came from" | roll class (the subject is `action`): n/a, "its targets include Nari" |
| Dirty Fighting, a weapon that isn't Light | `bonusesNotNow`: "it needs a Light weapon" | roll class, the same words from the fact's entry |
| Sworn Blade on the card, no target | the line "Strained: …" by a reader flag | the same line, by the rule above |
| Unbound Mind on the sheet | the sentence | the sentence; "On this creature now" says "depends on the roll" |
| Burning Ground cast for 2 AP | the row is off | now class: "only from the 3 AP Version" |

**Outside a roll the same three classes work.** A block (`limits blocksActions`): the roll terms are which Actions are blocked, a `self` term turns the block off with its reason. An ending or a Reaction: no chips; a miss means it isn't offered or doesn't end, silently, as today. A `stats` rule: any roll or target term keeps it out of the sheet's number (the dictionary's rule 5 in its section 1 is this same table).

## 4. Problems found, ranked

**Rank 1: they change what happens at the table, or leave two readings. Decide before anything is built.**

1. **"Unknown is closed, under `not` too" is wrong for half the subjects.** The dictionary treats "this subject never exists at this point" (a mistake in the rule) and "this event has no such thing" (normal) as one case.
   - **Three normal cases it gets wrong:** "Saves that aren't against a [Magical] Action" would not cover a hazard's Save (no Action: closed); `{not:"weapon:property:two-handed"}` would be closed for a spell (no weapon); a Resistance to damage that isn't from a [Magical] Action would not cover a fall.
   - **The opposite rule is wrong for creatures:** `{not:"target:bloodied"}` must not hold on a roll with no target. The dictionary's own words show the split: "against a target that isn't Bloodied" needs a target; ", not [Divine]" needs nothing. Fix in 5.1 (D1).
   - **A case of its own: an Effect that names its origin and has none** (Daunted or Provoked put on by the GM with no source). Today Daunted's Bane counts (it "sees" by default) and Provoked's Banes count against everyone. Under the dictionary, and under D1, both are off. Either that is accepted, or such an Effect can't be applied without its source.
2. **Three classes, one list** (section 3). The dictionary has the pieces (its rule 5 and "one target at a time") but never says a term has a class, what a miss of each class shows, or what a target term does with no target.
3. **`action:ap`: paid or listed.** The dictionary says "the AP of the Version used". Fireblood's `minAp` reads the AP paid, after cost rules and free uses; `apCost` rules (`fromAp`) and `given-by:ap` read the listed AP. With one fact, a 2 AP [Fire, Spell] made to cost 1 would raise Fireblood (today it doesn't). The book says "that costs 2 AP or more": Lucas's call.
4. **`action` at a Save means two things.** For a Save an Action calls for, `action` is that Action. For Shake Off the dictionary says `action:name:shake-off`: the saver's own Action. So "Saves against [Magical] Actions" silently leaves out a Shake Off against a spell's Lingering (as today, by accident: no source is passed). Dropping `source` (the dictionary's Q3) hides this; it needs a written answer: is a Shake Off a Save "against" the Action that gave the Effect?
5. **One `when` on a rule with two parts.** Immobilized r2 holds `blocksActions` and `cantDrag`. The Action terms belong to the first only; as the rule's `when` they close `cantDrag` outside an Action. Light Step and Drifting also hold two `limits` flags (no test today). Either a `limits` rule with `blocksActions` holds nothing else, or the block keeps its own list (`blocksActions:{when:[…]}`), which brings back two lists for that one part.
6. **A moment's name and a fact say the same thing.** `selfDamage` and `target:is:self`; `allyDown` and `target:ally`; `strikeTier12` and `{lte:["action:tier",2]}`; `meleeStrikeHit` and `action:trait:melee`; `allyStrikeState` and `user:ally` + `target:became:*`; and the rule moments `allyBloodiedOrDown`, `damagedEnemyGoesDown`, `enemyMissesStrike`, `markedGoesDown`.
   - In 1.7, 39 of the 63 terms are †. The dictionary leaves this to "the schema agent's choice" (its 4.5). It can't stay open: with both, Stone Blood is `selfDamage` + traits and could as well be a plain "damage landed" + `target:is:self` + traits. Fix in 5.1 (D6).
   - Judged against the whole game: today a new card tends to add a moment (`strikeTier12`, `meleeStrikeHit`, `allyStrikeState`, `boundDamage`, `wouldForcedMove` each serve one or two cards). Every class's Reactions would keep doing that.
7. **"They use an Action" is two events and has two empties.** Its list ends on an Action's use (U2), unless it names a roll kind, when it ends on a roll (R2: Unbound Mind, Heckle). Empty means "any Action's use, never a Save or a Check", while an empty `when` on a `rolls` rule means every roll, Saves and Checks too. `roll:any` exists only to switch the event. And a bare list leaves no place for `lastsThroughIt`.
8. **The roles in a Reaction are not written down, and the dictionary's own example breaks them.**
   - It maps `momentHears` to `target:hears:self` and offers `hears` "where: target"; in Heckle's moment the creature that must hear is the one that would use the Action: `user`. The same for `momentRange` ("`target:distance`, `user:distance` for a movement": Heckle's is `user`, and no movement).
   - Feinted (Critical) needs "the creature that triggers the Reaction": `user` at point M, nothing at U1.
   - Rule 9 names `user:is:self` as the one "is it the bearer?" test, while 3.1 also lists `target:is:self`; eight Reactions need the second unless the moment's name holds it.
   - A table of who is `user` and who is `target` at each moment is missing (5.1, D5).
9. **A card line's target state.** Three Features write a line on Basic Attack "against a Strained target". Per the dictionary this is `target:strained` in `when`, plus "a key of the rule" for before or after the roll. The naming table holds it only as values of `onlyWhen.targetIs` (`strainedBeforeRoll`), which `when` replaces; and a real test would hide the line on a card with no target.
   - Section 3's rule fixes the second half. For the first, a fact is cleaner than a hidden reading point: `target:was:strained` ("already, when the Action was used") beside `target:became:strained` ("this damage did it").
10. **A fact about what the event just ended.** Judge's 0R opens when "the creature you Judged goes Down", after the mark has ended; `target:mark:judge` is false then. Any "goes Down" moment that asks about a mark, or an Effect that ends on Down, has this. A rule is needed: at a "goes Down" moment, what ends because of it still counts.
11. **"Would" at an Interrupt.** `target:became:*` exists only once the damage has landed. `wouldDown`, `selfDown` (Dying Flare) and any "would become Bloodied" Interrupt have no fact. Either `became` reads as "would" at an Interrupt, or these stay moment names (see 6).
12. **Distance.**
   - In a movement, today's test is the least distance over every square of the path; `X:distance` has one value.
   - A comparison takes a number; "within your Reach" (Rooted Line), `pow+2`, `speed/2` are formulas, so the dictionary keeps a formula key, and "within N" then has two forms.
   - "Squares from the bearer" has no meaning in a Zone's row (a Zone has no bearer). And Rally's range is read where no `target` exists, so `rallyAlliesWithin` stays a key.

**Rank 2: two ways to say one thing.**

13. **Two vocabularies for the book's words.** Inside `when`: `fire`, `vigor`, `two-handed`, `low-posture`, `round`. In the keys beside it: `subtype:"Fi"`, `pool:"B"`, `weaponProperties:["twoHanded"]`, `behavior:"lowPosture"`, `masteryProperty:"light"`. One rule can hold both (`damage:subtype:fire` next to `subtype:"Fi"`). The naming table's Q6 puts the codes off; with `when` they sit side by side.
14. **A weapon's trait or its property.** The use's traits already include the weapon's mode (`melee`, `ranged`, `projectile`, `firearm`), and Snap Shot prints [Projectile] in its trait line. `weapon:property:projectile` says the same. Sharpshooter, Long Draw and Mark Quarry can each be written two ways.
15. **Smaller pairs.**
   - `X:marked` and `X:mark:<kind>` · a damage entry's `tiers:[3]` and `{eq:["action:tier",3]}` · `howOften:"onceARound"` (`rolls`) and `oncePer:"turn"` (`atMoment`).
   - A row's `affects` / `alsoOrigin` and `target:ally` / `target:is:origin` in its `when` · `allyWithin` and `target:distance` · `weapons:"fists"` and `weapon:group:*`.
   - `self:condition:x` as a number and `effect:value` on that Condition's own rule · Provoked's two terms (`action:targets:creature` + `not action:targets:origin`) for the book's one phrase · a passive's Escalation rung (`flags.minEscalation`) and `{gte:["self:escalation",N]}` on its rules.
16. **The role `chosen`.** It collides with `chosenWhenApplied` (Staggered: a different idea), and its words are the worst in the set: "against the creature it was applied against". The stored field is `targetUuid`; the book says "against the target".

**Rank 3: sentences.**

17. **Section 5 of the dictionary builds only `rolls` sentences.** No rule builds a Trigger or an Interrupt (its example 9 is hand-written), an ending, a block, a row, or a damage rule.
   - **Words missing or wrong where the data needs them:** `{lte:["X:distance",1]}` is "adjacent" on four cards; `{gte:["action:tier",2]}` is "hits" on two; `target:tag:goblin` reads "against a Goblin creature" where the Trigger needs "a Goblin ally"; `user:is:origin` reads "from Nari" where the block needs "that Nari triggers"; "under Mastery 10" can only be written "9 or less".
   - **Joins with no rule:** a `user` term with `action` terms (Unburnt); `roll:save` with `action` terms (said only in an example); Provoked's two terms.
   - **A shared `when`** is "written once" on screen but stored on each rule (Daunted): an edit to one leaves the other.
18. **Nothing in the shipped data is unreadable.** The longest are Take the Opening and Heckle (5 terms each) and Fireblood (4); all read as one sentence. The long ones to come are Zone rows with a stretch (H3) and Storm (H4).

**Rank 4: the dictionary's list of facts.**

19. **Facts that are missing.**
   - **Shipped or written data needs it:** `user:hears:self` (Heckle) · `X:effect:<slug>` and `X:condition:<slug>` marked as needed (Shield Wall, Drop & Absorb: the cards' own words) · `target:was:<state>` or a key (Steady Draw, Low Blow) · `action:is:host` (Take the Opening) · `self:last-strike:<trait>` (Blade and Bow is written in `archer.json`) · a formula as a comparison's second value (Rooted Line).
   - **A future shape needs it:** `weapon:is:host` (B8, G5) · `self:minor`, `self:rank`, `self:tag` (I2) · `X:in-zone` (D5, F6) · a subject for another Effect (E5) · `@damage.amount` and a flag as a formula value (B5, H3) · `action:category:<slug>` (today's `spec` "category:", unused in rules) · a `when` on a Version's Effect row (I2, 1.8).
20. **In the dictionary, and nothing shipped or planned needs it** (its "—" rows, right to wait): `X:unconscious` / `desperate` / `dying` / `shattered`, `X:behavior`, `X:rank`, `X:marked`, `self:left-square`, `action:critical`, `roll:attribute-action`, `weapon:group`, `damage:nonlethal`, `given-by:reaction`, `encounter:active`, `encounter:round`. Marked S but removable: `roll:any` (7) and `action:targets:creature` (15).

**Rank 5: the engine.**

21. **Behaviours that must change** (each a named exception in the parity test):

   - The predicate returns the class and the first missing term with its words; `rulesOfKind` no longer drops a roll or target miss.
   - Target terms are tested for each target (`modifierList` reads the first only); a Reaction picks the nearest creature that passes, as today.
   - The absent-subject rule (5.1, D1) replaces "a missing fact is false"; the registry's point decides what is refused when saved.
   - The end-of-turn damage and the endings read the test (both read rules raw today).
   - One fact builder for every site: a block and `afterAction` then see the use's traits (the weapon's mode too), a Save's or a Check's ending sees its Attribute, an Advance drag has its name, an inline skill Check has its skill. No shipped rule changes; future ones do.
   - `self:sees:origin` is no longer true by default (Daunted with no origin: 1.1).
   - A snapshot before the event for 10, and at the roll for `was` (9).
   - Cornered and Shifting Aim come through `modifierList` (the two chip builders go); Prone's code copy goes.

**A question the rewrite raised (not a fault of the design).**

22. Feint, Boss Punch and Needling Word say "your next [Strike] Action **against the target**", and their ending is "they use a [Strike] Action" against anyone. With `when` the ending could add "its targets include the chosen creature". Which is the rule?

## 5. Proposed fixes

### 5.1 To the fact dictionary

| # | Where | Change | To |
|---|---|---|---|
| D1 | section 1, rule 4; Q7 | "a `when` with an unknown term is closed, under `not` too" | Three cases. **Never at this point** (a `target` at a turn's start): refused when saved; it can't reach play. **A creature that isn't there** (`target`, `user`, `origin`, the chosen one; as subject or as role): every test about it fails, `not` included. **A thing that isn't there** (`action`, `weapon`, `damage`, `roll`, `given-by`): a test for one fails and its `not` holds. "Depends on the target" is a preview's word only |
| D2 | section 1, new rule | (none) | The class table of section 3: now / roll / target from the subjects; the narrowest wins in a compound; what a miss of each class shows; a target term with no target is printed, not tested |
| D3 | 3.2, `action:ap` | "The AP of the Version used" | Say which and why: the Version's listed AP at every point (then Fireblood changes: tell Lucas), or add `action:ap-paid` for U2 |
| D4 | section 1, "A Save at R1"; Q3 | "Shake Off is an Action the saver uses: `action:name:shake-off`" | Write the rule first (is a Shake Off a Save against the Action that gave the Effect?). If yes: at any Save, `action` is the Action saved against (for an ending Save, the Effect's `given-by`), and Shake Off is told by `roll:against-this` |
| D5 | section 1, row M; 3.1 "Where" | roles "by family" in one cell; `hears` "where: target" | A table: for each moment, who is `user`, who is `target`, whether `action` and `damage` exist. `X:hears:self` and `X:distance`: where `target` or `user` exists. Its 4.5: `momentHears` → `user:hears:self` for Heckle |
| D6 | 4.5, last rows | "or they stay in the moment's own name (the schema agent's choice)" | One way. Either the moments are plain events (damage would land / landed, a Strike resolved, a creature moves, a turn ends, a creature goes Down, would use an Action, would Save, would be Forced Moved) and every † term is written; or the names stay and a † fact is refused in that moment's `when`. Recommended: plain events for a Reaction's moment (it is where cards differ), the named ones kept for an `atMoment` rule's and a grant's moments (9 names), with their † facts refused there |
| D7 | 3.3, 4.5 | `roll:any`; `"theyUseAction": ["roll:save"]` | Delete `roll:any`. Two endings: `theyUseAction` (an Action's use) and `theyRoll` (a roll is made). Each is `true` or `{ when:[…], lastsThroughIt }`. Unbound Mind: `theyRoll:{when:["roll:save"]}`; Heckle (Doomed): `theyRoll:true`; Never the Same Way Twice: `theyUseAction:{lastsThroughIt:true}` |
| D8 | 3.5; 4.4 "…Before" | "a key of the `changesAction` rule, not a fact" | Add `target:was:bloodied` / `:strained` ("already, when the Action was used"; R1 to D). At an Interrupt, `target:became:*` reads "would become" |
| D9 | section 2, rule 5 | "`gte`, `lte`, `eq` take `[number fact, number]`" | "…`[number fact, number or formula]`", read by the one formula resolver. And: every number fact is a formula value under the same name (`@self.escalation`, `@given-by.ap`, `@damage.amount`, `@effect.value`) |
| D10 | 3.1 | `X:distance` "Squares from the bearer" | Add: "in a movement, the least over the squares it passes"; words: `lte 1` reads "adjacent to them" |
| D11 | 3.2, 4.3 | `action:targets:creature` + `{not:"action:targets:origin"}` for Provoked | `action:targets:<role>` is about the creatures targeted: with none targeted it fails, `not` included (D1's creature rule). Provoked is then `[{not:"action:targets:origin"}]`. Delete `action:targets:creature` |
| D12 | 3.1 | `X:marked`; `X:tag` / `X:rank` / `X:minor` "where: target, user" | Delete `X:marked` (always name the kind). Offer tag, rank and minor for `self` and `origin` too |
| D13 | section 2, rule 10 | the role `chosen` | Another word (it collides with `chosenWhenApplied`): for example `aimed`, words "against the creature it is aimed at"; on an applied copy, the name |
| D14 | 3.2, 3.4 | (none) | `action:is:host` and `weapon:is:host` ("this Action", "this weapon"), for a rule on an Action or a weapon. And one line: a trait the use already carries (`melee`, `ranged`, `projectile`, `firearm`) is written `action:trait:*`, never `weapon:property:*` |
| D15 | section 5 | sentence rules for `rolls` | Add the heads for a Trigger / Interrupt, an ending, a block, a row and a damage rule; the joins of 4.17; the words "adjacent", "hits" (or the rule that defines "hits") |
| D16 | section 1, new | (none) | "At a goes-Down moment, a mark or an Effect that ends because of it still counts" |
| D17 | 3.1, 3.8 marks | `X:effect` "—", `X:condition` "F", `self:last-strike` in 3.8 | S: Shield Wall; S: Drop & Absorb; written: Blade and Bow |

### 5.2 The roles at each event (a draft of the table D5 asks for)

| Event | `user` | `target` | `action` | `damage` |
|---|---|---|---|---|
| An Action would be used | who would use it | none (its held targets have no role: Heckle's "one of its targets" is a choice) | that Action | no |
| A Strike is made, or resolved | who strikes | each creature struck, one at a time | the Strike (with its Tier once resolved) | no |
| Damage would land, or landed | who deals it; none for a fall | who takes it | the Action behind it, if any | yes |
| A creature moves | who moves | none | the Action it moves with, if any | no |
| A turn ends | whose turn it is | none | none | no |
| A creature goes Down or changes state | who caused it, if a creature did | whose state changed | if an Action did it | if damage did |
| A Save would be made | whose Action calls for it; none for a hazard | who saves | that Action, if any | no |
| Forced Movement would move a creature | who moves it | who is moved | the Action | no |

In every row `self` is the Reaction's owner. "They take damage" is then `target:is:self`, "an ally does" is `target:ally`, "they or an ally" is an `or` of the two.

### 5.3 To the naming table

| # | Where | Change | To |
|---|---|---|---|
| N1 | 1.1 (the shared Action match) | `actions`, `allTraits`, `anyTraits`, `noTraits`, `basicAction`, `rollKinds`, `anyRoll`, `actionNames`, `skills`, `weaponProperties` | Delete the section: all of it is `when`. Its Q4 goes too |
| N2 | 1, 3, 6, Q8 | `onlyWhen`, `tests`, `escalationAtLeast`, `theySee`, `theyAre`, `targetIs`, `thisTurn`; `anyOf` / `allOf` / `atLeast` / `atMost` / `equals`; `they:are:bloodied`, `givenBy:ap:3` | One key `when` (a list) on the rule, the row, the ending and a Reaction. Operators `or`, `and`, `not`, `gte`, `lte`, `eq`. The dictionary's fact strings. Q8's "keep the typed fields" is reversed |
| N3 | 2.1 | `savesAgainst`, `attributes` (on `rolls`), `opponent`, `targetUuid` | In `when`. The applied copy keeps the creature under the role's name (D13) |
| N4 | 2.2 | `opponent`, `opponentTags`, `onlyOwnActions` | In `when` |
| N5 | 2.4, 2.5 | `actions`, `minimumAp`, `skipIfReleased`, `allyWithin`, `onlyDamage` | In `when` (`skipIfReleased` only if Lucas accepts a class word in the dictionary: its Q6) |
| N6 | 2.1, 2.4 | `howOften:"onceARound"` and `oncePer:"turn"` | One key: `oncePer: "turn" \| "round" \| "encounter"`; `howOften` keeps only `nextRollOnly` |
| N7 | 2.6 | `basicAction`, `actionName`, `mark`, `fromAp`, `onlyOutOfTurn`; the card line "stays in `onlyWhen.targetIs`" | In `when` (`action:name:*`, `{eq:["action:ap",1]}`, `{not:"turn:own"}`; the line's heading is its target term, D2 and D8) |
| N8 | 2.7 | `blocksActions:{anyTraits, basicActions, exceptBasicActions, frequencies}`; `cantUseReactions` | `blocksActions:true` + `when`, on a rule that holds nothing else (4.5); `cantUseReactions` is `blocksActions` + `["action:reaction"]` |
| N9 | 4 | `theyUseAction:{actions, targetUuid, lastsThroughIt}` | D7's two endings |
| N10 | 0 (⚠1), Q6 | the damage codes stay (`B`, `M`, `Fi`…) | Rename now, or at least inside rules: `pool:"vigor"`, `subtype:"fire"`. And every value that names a book thing uses the dictionary's slug: `"two-handed"`, `"low-posture"` (4.13) |
| N11 | 2.6 | `weapons:"fists" \| "all"`, `masteryProperty` | Say they are choices of a weapon, not tests, or fold them (`weapon:group:fists`) once D14's "this weapon" exists |
| N12 | 6 | "optional `onlyWhen: { tests }`" on a row; `affects` + `alsoOrigin` | `when` on a row; refuse `target:ally`, `target:enemy` and `target:is:origin` there (the row's `affects` says it), and say that a Zone's sides are its origin's. For a stretch that changes who a row affects (H3), make the rows a list, so two rows can differ in `affects` and `when` |
| N13 | 9 (examples) | Unbound Mind, Prone, Burning Ground, Fireblood "after" | Replace with the forms of sections 1.1 to 1.6 here |

## Assumptions I made

- The marks judge the dictionary and the naming table **as written**. A fix proposed here never changes a mark or a count.
- A rule with no test counts as ✓ when its keys rename cleanly. I did not judge the naming table's key names themselves (that is its own review), only where they meet `when`.
- Slugs I could not check against the book are guesses: `lean` (Lean and Loose's Basic Action), `quarry` (Mark Quarry's mark), `holy` (the subtype `Ho`), `in-the-storm`.
- "Nari" stands for the origin's name in every sentence, as in the dictionary.
- The two Reaction findings marked "to check" (Drop & Absorb opening for an ally; Shield Wall offered with no shield raised) are read from `sideOk` and the stored fields. I did not run them.
- Section 1.9 lists only the card rules with a condition. The packs are the measure for "shipped".
