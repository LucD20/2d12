# Effect editor redesign: inventory of the Effects and rules that exist today

Research only (2026-12-11, system `v0.0.744`). Nothing was changed. Source: `foundry/twod12/packs/_source/` rebuilt with `tools/build-packs.mjs` (rules are stored sparse, so the JSON shows what is set), the registry `module/fxrules.mjs` (`KINDS`, `OPTIONS_<kind>`, `normEnds`, `normInside`) and the editor `module/fxsheet.mjs`.

How to read the numbers: a "unique host" is one item counted once (the pregenerated PCs carry copies of the same Features, armor and Actions; the copies are left out). "Fields set" = the leaves the sparse rule stores, without `id`, `kind` and the bookkeeping names (`itemName`, `itemType`, `fxName`, `valued`).

The deprecated cards (`foundry/deprecated/`, `content.mjs deprecatedDocs`) are not the measure and are not counted. Section 1.9 only lists the shapes that exist nowhere else, so the editor's coverage is known.

---

## 1. Counts

### 1.1 Hosts

| Host | Unique items | With rules | Rules | Notes |
|---|---|---|---|---|
| Conditions (Effect items, `isCondition`) | 21 | 21 | 38 | 8 have a value |
| Effects on a creature | 17 | 15 | 18 | Fireblood and Stoked have no rule (counters read by `blood.mjs`) |
| Effects on the map (Zones) | 5 | 0 | 0 | a Zone has `zone.inside` rows instead of rules |
| Features (Passive Rules) | 14 | 14 | 17 | 12 in the Features pack, 2 only on NPCs (Drifting, Cornered) |
| Armor (Passive Rules) | 4 | 4 | 8 | Gothic Harness alone has 4 |
| Actions | 2 | 2 | 2 | Judge (grants itself), Take the Opening (a Boon on its own roll) |
| Talents, weapons, gear, Folk | 0 | 0 | 0 | 8 Talents and 8 weapons ship, none with a rule |
| **Total** | **63** | **56** | **83** | |

The 43 Effect items are the ones that show the full sheet (Where it is, Ends, Stacking, Automated, Advanced). The 20 passive hosts show only the hover preview and "What it does".

Rules per host: 0 rules: 7 · 1 rule: 41 · 2 rules: 10 · 3 rules: 1 · 4 rules: 3 · 7 rules: 1 (Prone). **Two hosts in three have exactly one rule.**

### 1.2 Rules of each kind

| Kind | Editor title | Rules | Options declared | Options used in shipped data |
|---|---|---|---|---|
| `act` | On matching Rolls | 25 | 37 | 19 |
| `value` | Changes a value | 15 | 19 | 10 |
| `grant` | Grants an Effect or Action | 11 | 24 | 9 |
| `limit` | Limits & Movement | 10 | 15 | 11 |
| `moment` | At a Moment / Turn Tick | 6 | 22 | 14 |
| `modact` | Modifies an Action / Weapons | 5 | 23 | 8 |
| `sense` | Senses & Light | 4 | 13 | 8 |
| `core` | Core Engine Behavior | 4 | 1 | 1 |
| `ap` | AP & Economy | 3 | 6 | 6 |
| `aura` | Aura | 0 | 5 | 0 |
| **Total** | | **83** | **165** | **76 (46%)** |

Kinds that appear together on one host: `act` alone 13 hosts, `value` alone 8, `limit` alone 5, `moment` alone 4, `ap` alone 3, `modact` alone 3. Every mixed host is one of a kind: `act+modact` (2), `act+limit`, `act+grant`, `limit+sense`, `grant+sense`, `act+value`, `act+grant+limit`, `core+grant+limit+value`, `core+grant×3`, `act+value×3`, `act×3+core+grant×2+limit`.

### 1.3 Options of each kind: used (times) and never used

**`act` (25 rules).** The part that is on: Boons and Banes 21 · Ignores 2 · Empowered 1 · Extra damage 1 · Shows a note 0. **No rule has two parts on.**

| Option | Used | Values seen |
|---|---|---|
| `bb.on` | 21 | |
| `filter.all` | 10 | `strike` ×3, `ranged+strike` ×3, `weapon`, `weapon+__light`, `__save`, `__name:take-the-opening` |
| `bb.boons` | 10 | always 1 |
| `bb.banes` | 7 | always 1 |
| `filter.any` | 6 | `melee` ×2, `ranged`, `__name:seek/point-out`, `__skill:stealth`, `__name:break-free/tumble` |
| `vs` | 6 | `target` ×4, `origin` 1, `notorigin` 1 |
| `bb.byValue` | 6 | |
| `bb.name` | 5 | `field` ×4, `pressure` 1 |
| `dir` = against | 3 | |
| `bb.doomed` | 3 | |
| `uses` | 2 | `next` 1, `round` 1 |
| `ign.*` | 2 | `range: one` 1, `flankAny` 1 |
| `emp`, `dmg`, `from`, `bb.favored`, `filter.basic` | 1 each | |

Never used: `filter.not`, `note.*` (3), `ign.low / medium / high / engaged / engagedTarget / coverLower / coverHigher / ignoreCond / daunted`, `vs: marked`, `support` name, `sees` and `origin` on the rule (the gate holds them), `attrs` and `targetUuid` (no control), `emp.mode` and `emp.enf` (dead).

**`value` (15 rules).** By `stat`: resist 6 · speed 3 · defense 3 (all three with `which`: steadiness ×2, armor ×1) · attribute 2 · guard 1 · rally 0 · uses 0.

| Option | Used | Values seen |
|---|---|---|
| `val` | 7 | `-1` ×3, `2`, `0`, `floor(speed/2)`, `2 + @origin.pow` |
| `rwSub` | 6 | Fire ×2, Slash ×2, Blunt, Pierce |
| `mode` | 5 | `inc` ×3, `set` ×2 |
| `byValue` | 3 | Riled, Winded, Raised Shield |
| `rwVal` | 3 | `2` ×2, `2 + @origin.pow` |
| `attrs` | 2 | |
| `rw: immune`, `own` | 1 each | Unburnt |

Never used: `name`, `vs`, `tags`, `min`, `sees`, `origin`, `rally`, `rallyRange` (no control), `freqWhich`, `rw: weak`, `which: all / ward / body / mind / appeal / instinct`.

**`grant` (11 rules).** 6 give an Action (`offers` ×4, `uses` ×1, itself at `when: enc` ×1), 5 give an Effect (Vulnerable ×4, Immobilized ×1). Set: `amode` 5, `valued` 4, `when` 1, `val` 1 (3), `valMode` 1 (`halfLevel`), `wait` 1. Never used: `origin`, `uses`, `ap`, `bbn`, `bbk`, `distinct`, `riders`, `pool`, `sub`, `tag`, `msg.*`, `when: turn / damage / markDown`, `amode: has`, `valMode: increase`, `src` and `asR` (no control).

**`limit` (10 rules).** `blockActions` 2 (both: trait `move` + basic `safeMovement` + exceptions), `allTerrainDifficult` 2, and once each: `blockDrag`, `moveDir: closer`, `chosen`, `noReactions: vsOrigin`, `ignoreDifficultTerrain`, `noMoveReactions`, `noActionReactions`, `passCreatures`, `noCreatureDt`. Never used: `noReactions: all`, `moveHow: cant`, `moveDir: away`, `noConsumables`, `blockActions.freqs`, `origin`.

**`moment` (6 rules).** Pairs: `turnEnd → damage` 1 (Lingering) · `encStart → grantEffect` 1 · `afterAction → grantEffect` 1 · `allyState → escalation` 1 · `damagedDown → escalation` 1 · `enemyStrikeMiss → escalation` 1. The seven `afterAction` fields are all set on the one rule that has that trigger. Never used: triggers `turnStart`, `onDamage`, `markDown`; Do `message`; `sub`, `range`, `dmgPool`, `dmgSub`, `dmgTag`, `msg.*`, `formula` (dead).

**`modact` (5 rules).** `basicLine` 3 (`lineText` ×3, and once each `againOf`, `extraD`, `spendAp`, `spendDice`), `mastery` 2 (`mval` 5 ×2, `mprop` light ×1). Never used: modes `apCost`, `evadeMore`, `weaponProp`, `actionText` and all their fields (`spec`, `markKind`, `fromAp`, `toAp`, `squares`, `weapon`, `gl`, `prop`, `whenUse`, `critical`, `effects`); `targetBasic` (always the default, Basic Attack), `extraDTier`, `spendTiers`, `spendPer` (dead).

**`sense` (4 rules).** `sight` 2 (none, obscured), `light` 1 (bright, alpha, anim, aspeed, aint), `grant` 1 (Stone-Sense: name, gives, range, needs). Never used: `perceiveShift`, `shiftWho`, `shiftExcludeOrigin`, `light.dim`, `light.color`.

**`core` (4 rules).** `heldInReach`, `forcedMoveLock`, `lowPosture`, `cornerPeek` once each. Never used: `exhaustedSleep` (no Exhausted Condition ships).

**`ap` (3 rules).** One of each mode: `turnStart` (Quickened), `regain` (Slowed), `loseNow` (Dazed). `byValue` on all three.

**`aura` (0 rules).** Nothing shipped has an Aura.

### 1.4 "When it works" (the gate)

7 of 83 rules (8%) have a gate; none has two tests.

| Gate field | Used | Where |
|---|---|---|
| `targetState` | 3 | Sworn Blade, Steady Draw, Low Blow: all `modact basicLine`, where it means "which line of the card", not a test |
| `sees` | 2 | both rules of Daunted |
| `turnMove` | 1 | Shifting Aim (`movedSinceStrike`) |
| `selfState` | 1 | Cornered (`bloodied`) |
| `minEsc`, `hasCond`, `lacksCond`, `when`, `origin` | 0 | |

So as a real condition the gate is used 4 times, and its Escalation, Has / Lacks condition and "Also" rows are never used.

### 1.5 Ends (43 Effect items)

How many parts are on: none (until removed) 15 · one 17 · two 11 · three or more 0.

| Ends part | Used | Detail |
|---|---|---|
| Time | 22 | EoT 9 · 1 round 6 · 2 rounds 3 · 3 rounds 1 · EoE 3 · Fading 0 |
| They use an Action | 6 | 5 with a filter (the same filter as the effect's own rule), 1 "any Action, lasts through it" (`after`) |
| Origin state | 5 | always "goes Down"; Bloodied / Strained never |
| They leave their square | 3 | Imperiled, Leaning, Take Aim |
| A Save / Shake Off | 1 | Lingering: Shake Off, better of Body / Instinct, DC 13, Tier 2 "Halved & ends" |
| They gain a higher Guard | 1 | Cinder Mantle |
| Its origin places it again (Zone) | 1 | Burning Ground |
| Origin stops threatening | 0 | |
| Doesn't end at the end of the encounter | 0 | |
| Someone uses an Action (Zone) | 0 | |

Combinations: Time alone 11 · Time + Action 6 · Origin state alone 3 · Time + Origin state 2 · Leave alone 2 · Save alone 1 · Time + Leave 1 · Time + higher Guard 1 · Time + recast 1. Never used inside Save: rolled at end of turn, the origin's DC, a set DC, any other Attribute, the other three Tier 2 choices.

### 1.6 Lifecycle and the item's own fields

| Field | Used (of 43) |
|---|---|
| `lifecycle.stacking` not default | 1 (Lingering: per subtype) |
| `lifecycle.exclusiveGroup`, `exclusiveMax`, `sustainAp` | 0 |
| `valued` | 13 (8 Conditions, 5 Effects) |
| `valueMax` | 1 (Fireblood: 3) |
| `selfApplied` (placed on the user) | 12 |
| `originFromUser` | 3 (Daunted, Grabbed, Provoked) |
| `hover` written by hand | 13 |
| `where: map` | 5 |
| `automation` rank set | 11 Effects (and every Feature) |

### 1.7 Zones (5) and their inside rows

| Zone | Area | Rows on | Ends |
|---|---|---|---|
| Burning Ground | from the Action | Hazard (everyone + origin; Entering, Turn; `2 + 1d6!` Fire) · Difficult Terrain (everyone + origin, **only from the 3 AP Version**) | 2 rounds, or placed again |
| Cinder Stride (Trail) | set here: Trail 1 | Hazard (everyone + origin; Entering, Turn; `2` Fire) | 2 rounds |
| Consecrated Ground | from the Action | Difficult Terrain (enemies) · Guard (allies + origin; `@origin.pow + 2`) | 3 rounds |
| Covering Fire | from the Action | Hazard (enemies; Entering, Turn, Movement; `2 + @origin.wpn`, the weapon's subtype) · Difficult Terrain (enemies) | 2 rounds |
| Crack the Ground | from the Action | Difficult Terrain (everyone + origin) | EoE |

Row usage: Difficult Terrain 4 · Hazard 3 · Guard 1 · Heals 0 · Carries an Effect 0 · Hazard "Gives an Effect" 0 · a row's "Only" (`when`) 1. Four of five take shape and size from the Action, so their stored `shape` and `size` are not what is drawn.

### 1.8 Formulas and origin

Formulas in shipped data: `floor(speed/2)`, `2 + @origin.pow` ×2, `@origin.pow + 2`, `2 + @origin.wpn`, `[Boons]d4!`, `2 + 1d6!`. Never used: `@target.`, `@self.`, `@value`, `@context.`, `has()`, `min / max / ceil / round / abs`.

What depends on the origin today: `vs` origin / notorigin / target (6 rules), the gate's `sees` (2), `noReactions: vsOrigin` (1), `moveDir: closer` (1), `heldInReach` (1), Ends "Origin goes Down" (5), `originFromUser` (3), `@origin.` formulas (4). About 14 of 63 hosts need an origin to be understood.

### 1.9 Shapes that exist only in the deprecated fixtures (not shipped)

Kept by the tests, so the editor still has to open them, but no live card uses them: an Aura rule carrying an Effect (2), the gate's `minEsc` (8 rules), Extra damage with several entries, Tier ticks and a "Then" Effect (10), a grant of uses with `bbn`, `distinct` and Tier `riders` (11), `vs: marked` (2), `ign` cover / engaged / ignoreCond, `perceiveShift`, `modact` `apCost` / `evadeMore` / `weaponProp`, `moment` Do `guard`, a Zone with one row.

---

## 2. A representative set (30)

Each entry: where it lives · the hover sentence (the hand-written `hover` when there is one, else the built one) · the sparse rules (uuids shortened to `C.<pack>`, ids left out) · what an editor must show at a glance.

### One rule, one part

**1. Half-Blinded** · Condition
- Hover: "All creatures are at least Obscured to its sight. Lasts until removed."
- `[{kind:"sense", sight:"obscured"}]`
- Must show: one line. Today the pane also offers Perceived as and a Token Light part, both off.

**2. Leaning** · Condition
- Hover: "Calculates Cover from a chosen corner and lowers their own Cover by 1 level (Total becomes High). Lasts until they leave their square."
- `[{kind:"core", behavior:"cornerPeek"}]` · Ends `{leave:{on:true}}`
- Must show: the behavior's name and that it is engine code (nothing to tune), and the one Ends line.

**3. Empowered** · Condition
- Hover: "Their Rolls: Empowered 1. Lasts until removed."
- `[{kind:"act", emp:{on:true, emp:1}}]`
- Must show: "every Roll they make" + Empowered. The only shipped use of the Empowered part; it has no setting at all.

**4. Vulnerable** · Condition, valued
- Hover: "Rolls against them: 1 Boon (times its value). Lasts until removed."
- `[{kind:"act", dir:"against", bb:{on:true, boons:1, byValue:true}}]`
- Must show: direction (against them), 1 Boon, × value. Today: 2 fields set, about 39 clickable controls and 11 part headers on screen, 10 of them "off".

**5. Hindered** · Condition
- Hover (own): "Your Speed is halved, rounded down." Built: "Every Speed becomes floor(speed÷2)."
- `[{kind:"value", stat:"speed", val:"floor(speed/2)", mode:"set"}]`
- Must show: Speed · set to · the formula, and the formula's reading in words.

**6. Riled** (Winded is its twin) · Condition, valued
- Hover (own): "Mind and Appeal lower by its value, for everything they set."
- `[{kind:"value", stat:"attribute", val:"-1", byValue:true, attrs:["mind","appeal"]}]`
- Must show: which Attributes, −1, × value.

**7. Gambeson** · armor (Passive Rules)
- Hover: "Has Resist 2 Blunt."
- `[{kind:"value", stat:"resist", rwSub:"Bl", rwVal:2}]`
- Must show: Resist · 2 · Blunt, and "works while worn". The simplest passive.

**8. Rooted Line** · Effect
- Hover: "Increase Steadiness by 2. Lasts 1 round."
- `[{kind:"value", which:"steadiness", val:"2", mode:"inc"}]` · Ends `{time:{on:true}}`
- Must show: that "Defense: Steadiness" is the stat (Steadiness is hidden inside the Defense list), +2 as an increase, 1 round.

**9. Feinted (Critical)** · Effect
- Hover (own): "No Reactions against the creature that feinted it, until the end of that creature's turn."
- `[{kind:"limit", noReactions:"vsOrigin"}]` · Ends `{time:{on:true, mode:"eot"}}`
- Must show: the one limit and who the origin is. Note the hand-written hover says "that creature's turn"; the built one says "their turn" (the bearer's).

**10. Light Step** · Effect, placed on the user
- Hover: "Ignores Difficult Terrain; Its movement doesn't trigger enemies' Reactions. Lasts until the end of their turn."
- `[{kind:"limit", ignoreDifficultTerrain:true, noMoveReactions:true}]` · Ends `{time:{on:true, mode:"eot"}}`
- Must show: the two ticked lines out of the pane's 12 toggles, nothing else.

**11. Staggered** · Condition
- Hover (own): "You can't use what it names: Reactions, a Frequency or a trait."
- `[{kind:"limit", chosen:true}]`
- Must show: "chosen when applied". Today the rule list labels this rule "(empty)".

**12. Quickened, Slowed, Dazed** · Conditions, valued (the three `ap` rules)
- Quickened `[{kind:"ap", byValue:true, endAfterSpend:true}]`: "Starts each turn with +1 AP (times its value) (changes Max AP)."
- Slowed `[{kind:"ap", mode:"regain", amount:"-1", byValue:true, endAfterSpend:true}]`: "Regains -1 AP (times its value) at the end of its turn (changes Max AP); ends after it spends AP."
- Dazed `[{kind:"ap", mode:"loseNow", byValue:true, maxDelta:false, carryToRegain:true}]`: "Loses its value in AP immediately (any remainder reduces its next turn's AP); then it ends."
- Must show: when (turn start / end of turn / now), how much, × value, and how it ends (Slowed and Dazed end by their rule, not by Ends).

**13. Kindled Wrath** (Thrill of the Kill, Swing and a Miss are the same shape) · Feature
- Hover: "When an ally becomes Bloodied or goes Down: once an encounter, its Escalation rises by 1."
- `[{kind:"moment", trigger:"allyState", do:"escalation"}]`
- Must show: trigger → what happens, as one line. "Once an encounter" is built in for two of the three and a stored field (`once`) for the third.

### One rule, several parts, or a rule plus Ends

**14. Lingering** · Condition
- Hover (own): "Damage at the end of each of your turns; Shake Off (1 AP) and a Save end it."
- `[{kind:"moment", dmg:"1", pool:""}]` · Ends `{save:{on:true, attr:"bodyinstinct", dcValue:13, when:"shakeOff", t2:"halfEnd"}}` · Lifecycle `{stacking:"perSubtype"}`
- Must show: the tick (end of turn, damage), the Save line with its four settings, and the stacking mode. The only Effect that uses a Save and the only one with a non-default lifecycle.

**15. Provoked** · Condition, valued, origin from the user
- Hover (own): "Banes equal to its value on your Actions against anyone but the creature that provoked you."
- `[{kind:"act", vs:"notorigin", bb:{on:true, banes:1, byValue:true}}]` · Ends `{originState:{on:true}}`
- Must show: against whom (anyone but the origin), the Bane × value, "until the origin goes Down", and who the origin is.

**16. Daunted** · Condition, origin from the user
- Hover: "While they see {origin}: 1 Bane on their Rolls and moving closer to it is Difficult Terrain for them. Lasts until {origin} goes Down."
- `[{kind:"act", bb:{on:true, banes:1}, gate:{sees:true}}, {kind:"limit", moveDir:"closer", gate:{sees:true}}]` · Ends `{originState:{on:true}}`
- Must show: one shared condition ("while they see the origin") over two rules. The hover already merges them; the editor shows the gate twice, once in each rule.

**17. Boss Punch (Boon)** (Feint and Needling Word are its near twins) · Effect, valued, on the user
- Hover (own): "Boons equal to its value on your next [Strike] Action against the target (EoT)."
- `[{kind:"act", filter:{all:["strike"]}, vs:"target", uses:"next", bb:{on:true, boons:1, byValue:true}}]` · Ends `{time:{on:true, mode:"eot"}, action:{on:true, filter:{all:["strike"]}}}`
- Must show: which Rolls ([Strike]), against the target, next one only, × value, and the two Ends. The fullest `act` rule shipped (5 settings); "next" is said twice (`uses` and Ends).

**18. Unbound Mind** · Effect, on the user
- Hover: "Their Rolls with [Save] Actions against [Magical] Actions: Favored. Lasts until the end of their turn, or until they use a [Save] Action."
- `[{kind:"act", filter:{all:["__save"]}, from:["magical"], bb:{on:true, favored:true}}]` · Ends `{time:{mode:"eot"}, action:{filter:{all:["__save"]}}}`
- Must show: the roll kind (Save), "against Actions with" (a row that appears only for Saves), Favored.

**19. Take Aim** · Effect, on the user
- Hover: "Their Rolls with [Ranged, Strike] Actions: 1 Boon. Their Rolls with [Ranged, Strike] Actions: ignore one range Bane. Lasts until the end of their turn, or until they leave their square."
- `[{kind:"act", filter:{all:["ranged","strike"]}, bb:{on:true, boons:1}}, {kind:"act", filter:{all:["ranged","strike"]}, ign:{on:true, range:"one"}}]` · Ends `{time:{mode:"eot"}, leave:{on:true}}`
- Must show: one "which Rolls" with two things added. It is stored as two rules with the same filter, although one `act` rule can hold both parts.

**20. Cinder Mantle** · Effect, on the user
- Hover: "Grants Guard equal to 2 + the origin's Power Modifier. Has Resist N Fire, N equal to 2 + the origin's Power Modifier. Lasts 1 round, or until they gain a higher Guard."
- `[{kind:"value", stat:"guard", val:"2 + @origin.pow"}, {kind:"value", stat:"resist", rwSub:"Fi", rwVal:"2 + @origin.pow"}]` · Ends `{time:{on:true}, higherGuard:{on:true}}`
- Must show: two values with formulas, read in words, and what the formula gave on an applied copy.

**21. Unburnt** · Feature
- Hover: "Has Immune Fire, only against the damage of its own [Fire, Spell] Actions."
- `[{kind:"value", stat:"resist", rw:"immune", rwSub:"Fi", own:{on:true, traits:["fire","spell"]}}]`
- Must show: Immune · Fire · only its own [Fire, Spell] Actions.

**22. Cornered** and **Shifting Aim** · Features (the two real gates)
- Cornered: "Their Rolls with Shove, while Bloodied: 1 Boon." `[{kind:"act", filter:{basic:"shove"}, bb:{on:true, boons:1}, gate:{selfState:"bloodied"}}]`
- Shifting Aim: "Their Rolls with [Ranged, Strike] Actions, after moving since their last Strike this turn: 1 Field Boon. Choose one weapon with the property Projectile: it starts at 5 Mastery." `[{kind:"act", filter:{all:["ranged","strike"]}, bb:{on:true, boons:1, name:"field"}, gate:{turnMove:"movedSinceStrike"}}, {kind:"modact", mval:5}]`
- Must show: the condition next to the rule it gates, and on a live creature whether it holds now (`gateWhyNot` already has the words).

### Grants, moments, text on a card

**23. Afterglow** · Effect
- Hover: "Sheds Bright light in a 2 Emanation and Dim light 2 squares further. Is Vulnerable 1. Lasts 1 round."
- `[{kind:"sense", light:{on:true, bright:2, alpha:0.2, anim:"sunburst", aspeed:2, aint:3}}, {kind:"grant", item:"C.conditions", itemName:"Vulnerable", valued:true}]` · Ends `{time:{on:true}}`
- Must show: the light (two numbers matter, four are looks) and the granted Condition with its value.

**24. Slip Away (Interact)** and **Judge** (grants of an Action)
- Slip Away, Effect: "Can use Interact once for 0 AP (waits on HUD). Lasts 1 round." `[{kind:"grant", itemName:"Interact", itemType:"action", amode:"uses", wait:true}]`
- Judge, Action: "At the start of each encounter, it can use Judge once for 0 AP." `[{kind:"grant", itemName:"Judge", itemType:"action", when:"enc"}]`
- Must show: which Action, when, how many uses, for how many AP. Both name the Action without a link (`item` is empty).

**25. Squeezing** · Condition
- Hover: "Their Rolls: Doomed. All terrain is Difficult Terrain. Is Vulnerable 1 (half its level, rounded up). Lasts until removed."
- `[{kind:"act", bb:{on:true, doomed:true}}, {kind:"limit", allTerrainDifficult:true}, {kind:"grant", item:"C.conditions", itemName:"Vulnerable", valued:true, valMode:"halfLevel"}]`
- Must show: three one-line rules of three kinds. `halfLevel` sits in a list labelled "If it has it already".

**26. Fireblood** · Feature, with its counter Effect
- Hover: "At the start of each encounter: it gains Fireblood. After it uses a [Fire, Spell] Action that costs 2 AP or more (once a turn): it gains Fireblood, its value raised by 1 (at most 3), unless a release went into that Action."
- `[{kind:"moment", trigger:"encStart", do:"grantEffect", fx:"C.effects", fxName:"Fireblood"}, {kind:"moment", trigger:"afterAction", do:"grantEffect", fx:"C.effects", fxName:"Fireblood", filter:{all:["fire","spell"]}, minAp:2, oncePerTurn:true, valMode:"increase", val:1, valMax:3, notOnRelease:true}]`
- The Effect it gives: no rules; `valued`, `valueMax: 3`, on the user; Ends `{time:{mode:"encounter"}, originState:{on:true}}`. Its hover is only "Lasts until EoE, or until {origin} goes Down."
- Must show: the most fields on one rule in the game (10): trigger, the Action filter, least cost, once a turn, the Effect, raise by, cap, the exception. And that the counter Effect is read by the Sorcerer's cards, which no rule says.

**27. Dirty Fighting** · Feature
- Hover: "Their Rolls with [Weapon, Light weapon] Actions, once a round: an extra [Boons]d4! [R] Psychic damage. Choose one weapon with the property Light: it starts at 5 Mastery."
- `[{kind:"act", filter:{all:["weapon","__light"]}, uses:"round", dmg:{on:true, list:[{dice:"[Boons]d4!", pool:"M", sub:"Ps", tiers:[1,2,3]}]}}, {kind:"modact", mprop:"light", mval:5}]`
- Must show: the only shipped Extra damage: dice formula, pool, subtype, Tiers, once a round. `__light` is a weapon property used as a trait.

**28. Steady Draw** (Sworn Blade and Low Blow are simpler) · Feature
- Hover: "Adds to Basic Attack: Once an encounter, when this Action gets a Tier 2 or 3, you can spend 1 AP to deal 2dE more to the target, as the weapon's damage (its pool and subtype); +1[D] on T3; spend 1 AP (1/encounter) for +2dE, against a target already Strained when you roll."
- `[{kind:"modact", mode:"basicLine", lineText:"Once an encounter, when this Action gets a Tier 2 or 3, you can spend 1 AP to deal 2dE more…", extraD:1, spendAp:1, spendDice:"2dE", gate:{targetState:"strainedBefore"}}]`
- Must show: which Basic Action, which card line (Strained before the roll), the text, and the three mechanical riders. The card line is set in "When it works", away from the rest; the hover repeats the same thing twice (the text, then the riders).

**29. Stone-Sense** · Feature (Folk)
- Hover: "Has Lesser Tremorsense (4 sq.): perceives creatures as Obscured (same ground)."
- `[{kind:"sense", grant:{name:"Lesser Tremorsense", gives:"obscured", range:4, needs:"ground"}}]`
- Must show: the sense's name, range, what it gives, what it needs. **The pane has no control for any of them**: it shows Sight, Perceived as and Token Light, all at their defaults.

### Many rules

**30. Gothic Harness** · armor
- No stored hover. Built: "Increase Steadiness by 1. Has Resist 1 Slash. Decrease every Speed by 1. Their Rolls with Actions that are [Stealth Checks]: 1 Bane."
- `[{kind:"value", which:"steadiness", mode:"inc"}, {kind:"value", stat:"resist", rwSub:"Sl"}, {kind:"value", stat:"speed", val:"-1", mode:"inc"}, {kind:"act", filter:{any:["__skill:stealth"]}, bb:{on:true, banes:1}}]`
- Must show: four short lines at once. Two of them rest on defaults the JSON does not show (Steadiness +1, Resist 1).

**31. Immobilized** · Condition (4 rules, 4 kinds)
- Hover: "Every Speed becomes 0. Can't use [Move] or Safe Movement Actions (except Break Free); Can't willingly move. Hard to move: unrolled Forced Movement fails; rolled or Save Actions must beat this effect's Action DC; Break Free removes it. Offers Break Free in the Situational tab while this effect lasts (an Action the creature has). Lasts until removed."
- `[{kind:"value", stat:"speed", val:"0", mode:"set"}, {kind:"limit", blockActions:{on:true, traits:["move"], basic:["safeMovement"], exceptBasic:["breakFree"]}, blockDrag:true}, {kind:"core", behavior:"forcedMoveLock"}, {kind:"grant", item:"C.actions", itemName:"Break Free", itemType:"action", amode:"offers"}]`
- Must show: all four rules without clicking each one; the blocked Actions with their exception.

**32. Grabbed** · Condition, origin from the user
- Hover: "Is Immobilized. Offers Break Free in the Situational tab while this effect lasts (an Action the creature has). Is Vulnerable 1. Held by the origin (occupies one hand; ends if out of Reach; only the origin can Force Move or Reposition them). Lasts until {origin} goes Down."
- `[{kind:"grant", item:"C.conditions", itemName:"Immobilized"}, {kind:"grant", item:"C.actions", itemName:"Break Free", itemType:"action", amode:"offers"}, {kind:"grant", item:"C.conditions", itemName:"Vulnerable", valued:true}, {kind:"core", behavior:"heldInReach"}]` · Ends `{originState:{on:true}}`
- Must show: that it carries two other Conditions (and through Immobilized, four more rules), so "why can't it move" is answered one level down.

**33. Prone** · Condition (7 rules, the most)
- Hover: "Their Rolls with Actions that are [Melee]: 1 Field Bane. Rolls against them with Actions that are [Melee]: 1 Field Boon. Rolls against them with Actions that are [Ranged]: 1 Field Bane. Can't use [Move] or Safe Movement Actions (except Crawl, Stand or Break Free). Gives no Cover to other creatures, can be passed through without Collision, and ends when they Stand. Offers Stand… Offers Crawl… Lasts until removed."
- `[{kind:"act", filter:{any:["melee"]}, bb:{on:true, banes:1, name:"field"}}, {kind:"act", dir:"against", filter:{any:["melee"]}, bb:{on:true, boons:1, name:"field"}}, {kind:"act", dir:"against", filter:{any:["ranged"]}, bb:{on:true, banes:1, name:"field"}}, {kind:"limit", blockActions:{on:true, traits:["move"], basic:["safeMovement"], exceptBasic:["crawl","stand","breakFree"]}}, {kind:"core"}, {kind:"grant", …"Stand", amode:"offers"}, {kind:"grant", …"Crawl", amode:"offers"}]`
- Must show: three roll rules that differ only in direction, filter and Boon or Bane; today the list labels two of them the same ("1 Field Bane"), and each needs a click to tell apart.

### Zones

**34. Burning Ground** · Effect on the map
- Hover: "1 / 2 Burst. [HT: Entering, Turn] Creatures inside, and {origin}, take 2 + 1d6! [V] Fire damage. Its squares are Difficult Terrain for every creature when its Action was used for 3 AP. Lasts 2 rounds, or until {origin} places it again."
- Zone (rows on): `ht:{who:"all", self:true, entering:true, turn:true, list:[{dice:"2 + 1d6!", pool:"B", sub:"Fi"}]}`, `diff:{who:"all", self:true, when:["context:ap:3"]}` · Ends `{time:{rounds:2}, recast:{on:true}}`
- Must show: the area comes from the Action (two sizes by Version), two rows, one of them only from the 3 AP Version. The most complex Zone.

**35. Consecrated Ground** · Effect on the map
- Hover: "2 Emanation. Its squares are Difficult Terrain for enemies. Allies inside, and {origin}, gain Guard equal to the origin's Power Modifier + 2 at the start of each of their turns. Lasts 3 rounds."
- Zone: `diff:{who:"enemies"}`, `guard:{who:"allies", self:true, formula:"@origin.pow + 2"}` · Ends `{time:{rounds:3}}`
- Must show: two rows aimed at two different sides.

**36. Covering Fire** · Effect on the map
- Hover: "3 Burst. [HT: Entering, Turn, Movement] Enemies inside take 2 + the origin's Arms Modifier [V] (the weapon's subtype) damage. Its squares are Difficult Terrain for enemies. Lasts 2 rounds."
- Zone: `ht:{who:"enemies", entering:true, turn:true, movement:true, list:[{dice:"2 + @origin.wpn", pool:"B", sub:"W"}]}`, `diff:{who:"enemies"}`
- Must show: the three Hazard triggers and the "weapon's subtype" damage.

**37. Cinder Stride (Trail)** · Effect on the map, shape set here
- Hover: "The Trail (the squares its origin left during its movement). [HT: Entering, Turn] Creatures inside, and {origin}, take 2 [V] Fire damage. Lasts 2 rounds."
- Zone: `src:"here", shape:"trail", size:"1"`, `ht:{who:"all", self:true, list:[{dice:"2", sub:"Fi"}]}`
- Must show: the only Zone whose shape is its own.

---

## 3. Patterns

### 3.1 How much a typical rule sets

Fields set per rule: 0 fields: 1 rule · 1: 15 · 2: 24 · 3: 17 · 4: 13 · 5: 9 · 6: 3 · 10: 1. **Median 3; 69% of rules set three fields or fewer.** A typical Effect is one rule of 2 or 3 fields and 0 or 1 Ends part. So a whole Effect is usually 3 to 5 facts.

What the sheet shows for those 3 to 5 facts (counted on the rendered tab; every segment button counts as one control):

| Effect | Facts set | Clickable controls on screen | Part headers (off) |
|---|---|---|---|
| Vulnerable (1 `act` rule) | 3 | about 39 | 11 (10 off) |
| Daunted, first rule (gate open) | 4 | about 67 | 13 (11 off) |
| Hindered (1 `value` rule) | 3 | about 29 | 8 (8 off) |
| Half-Blinded (1 `sense` rule) | 1 | about 20 | 9 (9 off) |
| Leaning (1 `core` rule) | 2 | about 14 | 8 (7 off) |
| Burning Ground (Zone, 2 rows) | 8 | about 58 | 12 (7 off) |

### 3.2 Combinations that recur

- **"A Boon or Bane on some Rolls"** is a quarter of everything: 21 of 83 rules. Its real settings are five: by or against, which Actions, against whom, how many (always 1 today), × value.
- **"On your next X" = `act` rule + Ends Time EoT + Ends "They use an Action" with the same filter** (5 Effects: Boss Punch, Feint, Needling Word, Unbound Mind, Heckle). The filter is typed twice.
- **"Time alone"** is the most common Ends (11), then "none" (15, mostly Conditions).
- **Origin Effects**: `originFromUser` + something "vs the origin" or "sees the origin" + Ends "Origin goes Down" (Daunted, Grabbed, Provoked).
- **A Condition that carries another**: a `grant` of Vulnerable (4 times) or Immobilized (1).
- **A posture or hold**: a `core` rule + `limit blockActions` + `grant … offers` (Prone, Immobilized, Grabbed).
- **Armor**: Resist N subtype, alone (2) or with one more line (2).
- **Escalation Features**: a `moment` with a trigger and `do: escalation`, nothing else (3).
- **A Feature that writes a line on Basic Attack**: `modact basicLine` + the gate's Target state as the line (3).
- **Zones**: Difficult Terrain in 4 of 5, Hazard in 3 of 5; the area from the Action in 4 of 5.

### 3.3 Where the editor shows the most noise for the least signal

1. **The Ends section.** Eight rows are always drawn; 15 Effects use none, 17 use one, 11 use two, none uses three. Three rows are never used by any Effect (Origin stops threatening, Doesn't end at the end of the encounter, and on Zones Someone uses an Action), and a Zone draws two more rows greyed "not for a Zone". This is the "scroll to find what is on" case in its purest form: on average 7 of 8 rows say "off".
2. **The `act` pane.** "Which Rolls" always draws 6 or 7 rows (On Rolls, With: three clause lines each with a trait picker, Basic Action, Against: 5 choices, Uses: 3, Only), then five part headers of which exactly one is ever on. The 12 Ignores controls serve 2 rules; "Shows a note" serves none.
3. **The gate ("When it works").** Nine rows behind one fold, used as a real test by 4 rules of 83, never with two rows at once. When it is open (Daunted) it adds about 25 controls above the rule's own.
4. **The `limit` pane.** 12 toggles and segments plus a "Blocks Actions" part with four chip rows; a rule ticks 1 or 2 of them.
5. **The inside rows of a Zone.** Five parts (Carries, Heals, Guard, Hazard, Difficult Terrain), each with Who (3) + "and the origin" + "Only" when open; Zones use 1 or 2. Carries and Heals are never used on a Zone today.
6. **The sections below Ends.** Stacking (1 user of 43), Automated, Advanced: three folds at the bottom of every Effect.
7. **The rule list needs a click per rule.** Only the selected rule's settings are visible, so Prone's seven rules are seven clicks, and two of its labels are identical. The built hover on top is the only full view, and it is prose, not linked to the rules.
8. **A `modact` pane shows another mode's world.** The six modes share nothing; the segment of six takes the first row, and four modes have no user.

### 3.4 Two ways to say one thing

| What | Way 1 | Way 2 (and 3) |
|---|---|---|
| "While they see the origin" | the rule's own "Only" toggle (`sees`, on `act`, `value`) | the gate's "Vision" toggle (`gate.sees`): `normRule` keeps both in step, and both are on screen in the same pane |
| The origin | an Origin chip in the rule, in the gate, in Ends "Origin state", in Ends "Origin stops threatening" | the item's `originFromUser` |
| "Has / lacks a Condition" | the gate's two free-text boxes (`hasCond`, `lacksCond`) | the gate's "Also" rows (`when`: Who · has / doesn't have · Condition). Neither is used |
| "Next one only" | `uses: "next"` on an `act` rule (1 Effect) | Ends "They use an Action" with the same filter (5 Effects); Feint and Needling Word say "next" in their hover with only the Ends |
| "This Basic Action" | `filter.basic` (a select; Cornered) | a `__name:<slug>` trait in the filter (Hide, Buff Coat, Take the Opening); `blockActions.basic` and `modact.targetBasic` use keys; a `grant` uses a dropped item or only a name |
| "Once an encounter" | built into `allyState` and `damagedDown` | a stored `once: "encounter"` on `enemyStrikeMiss` (no control) |
| "Once a round / a turn" | `act.uses: "round"` | `moment.oncePerTurn` |
| "Times its value" | `bb.byValue`, `value.byValue`, `ap.byValue` (three toggles, three labels) | `grant.valMode` / `moment.valMode` for a value it gives |
| Giving an Effect | a `grant` rule (while it lasts, each turn, each encounter, on damage) | a `moment` rule with `do: grantEffect` (encounter start, turn start, on damage, after an Action); Extra damage "Then"; Hazard "Gives an Effect"; a Zone row "Carries" |
| Damage each turn | `moment turnEnd → damage` (Lingering) | a Zone's Hazard row with "Turn" |
| Guard | `value stat: guard` (once, when applied) | a Zone or Aura row "Guard" (each turn) |
| Difficult Terrain | `limit.allTerrainDifficult`, `limit.moveDir` + "Is Difficult Terrain" | a Zone row |
| An area around a creature | an `aura` rule | a Zone with `shape: emanation` (stays where placed) |
| How an Effect ends | the Ends section | inside rules: `ap.endAfterSpend`, Dazed "then it ends", a `core` behavior ("ends when they Stand", "ends if out of Reach"), a spent `uses: next` rule |
| A condition on the target's state | the gate's Target state | for `modact basicLine` the same field means "which card line" |

### 3.5 Options whose label does not say what they do

- **Counts as: A bonus / An increase / Set to** (`value.mode`): the difference between a bonus and an increase is only in the help line under the pane.
- **Named: n/a / Field / Pressure / Support**: a book term with no hint that it caps stacking.
- **Uses: Every time / Once a round / Next one only** on a rule about Rolls reads like Frequency uses; `value stat: uses` ("Frequency Uses") and `grant.uses` are two other things with the same word.
- **Auto: Favored / Doomed** next to Boons and Banes steppers.
- **Against: a specific target** (`vs: target`): nothing says the target is filled in when the Effect is applied.
- **Gives: The Action / Uses of it / Offers it** (`grant.amode`).
- **If it has it already: The highest counts / Raise the value / Half its level**: the third is not about "already".
- **HUD: Waits on HUD (can cancel)**.
- **Chosen** (`limit.chosen`), **Spend** (`ap.endAfterSpend`), **Overflow** (`ap.carryToRegain`), **Scaling / Options / Value** (three row labels for the same "times the value" toggle).
- **Second use** (`modact.againOf`): a free-text Feature name.
- **Card line: set in When it works, Target state**: a pointer to another part of the pane.
- **Triggers** means two things: a `limit` row ("Its movement triggers no enemy Reactions") and the Hazard's Entering / Turn / Movement.
- **Bearer state / Turn state / Vision / Also** in the gate; "Hasn't left square this turn".
- **Core behavior labels** are engine names ("Forced-Move DC Contest (Immobilized)").
- **Kind titles**: "Changes a value" holds seven unrelated stats; "Limits & Movement" also holds "Its Actions trigger no enemy Reactions"; "Modifies an Action / Weapons" holds Starting Mastery.
- **Stacking: Default (keep higher & longer)**, **Exclusive group** (free text).
- **Advanced: Kind: A condition**, **Placed on: the target / the creature that used the Action**.

---

## 4. What looks wrong or inconsistent (reported, not fixed)

1. **Raised Shield's value is not in its sentence, and the pane has no control for it.** `{kind:"value", which:"armor", byValue:true}`: `defense.mjs` multiplies by the value, but the built sentence and the list label say "+1 bonus to Armor Defense" (no "times its value"), `valuePane` shows the "Times the condition's value" toggle only for Speed and Attributes, and `OPTIONS_value.byValue` names only `speedmods` as reader.
2. **Raised Shield's own hover promises an ending the data does not hold**: "ends early if you stop wielding the shield"; its Ends is Time, 1 round, only.
3. **Feint (Boon) and Needling Word (Boon) say "your next … Action" in their hover but have no `uses: "next"`**; Boss Punch (Boon), the same shape, has it. All three end on the first matching Action through Ends, so the result may be the same, but the three twins are built two ways.
4. **Quickened stores `endAfterSpend: true`**, which is read only for the `regain` mode (Slowed); the pane hides it for Quickened's mode and the sentence does not mention it.
5. **Dazed stores `maxDelta: false`**, a field the registry marks dead ("never read").
6. **Slowed's sentence reads "Regains -1 AP (times its value)"** (a negative amount "regained").
7. **Staggered's rule shows as "(empty)" in the rule list** (`ruleLabel` of a `limit` rule with only `chosen`).
8. **Stone-Sense's rule cannot be seen or edited in its pane** (`sense.grant` is "written in content, not the pane"); the pane shows only defaults.
9. **"It has a value" is offered only under "A condition"** (`advSec`: the `@valued` toggle is drawn when `isCondition`), yet five non-Condition Effects are valued (Boss Punch, Feint, Needling Word, Raised Shield, Fireblood).
10. **Fireblood and Stoked (Effects) have no rule**: the sheet can only say when they end. What they do lives in `blood.mjs` and the Sorcerer's cards.
11. **Crack the Ground's colors sit at the wrong level**: `system.show / outline / fill` (`#8a6a3a`) on the item, while `zone.outline` and `zone.fill` are empty; the other four Zones keep their colors inside `zone`.
12. **Zones are stored full, not sparse**: all five carry every Ends part and every inside row with `on: false` (the protocol says so on purpose), so their JSON does not show "what is set" the way every other item's does. Four also store `shape: "emanation", size: "2"`, which is not what is drawn (the area comes from the Action: "1 / 2 Burst", "3 Burst").
13. **Rules that rest on a default do something the moment they are added.** `{kind:"core"}` is Prone's Low Posture, `{kind:"value"}` is +1 to every Defense, `{kind:"ap"}` is +1 AP each turn, `{kind:"modact", mval:5}` means "Projectile" (Shifting Aim). In sparse JSON these read as empty rules.
14. **Two grants name an Action without a link**: Judge and Slip Away (Interact) have `itemName` but no `item`.
15. **Take Aim is two `act` rules with the same filter** where one rule with two parts on would say the same; no shipped rule uses two parts, so that ability of the pane is untested by content.
16. **The gate's Condition list is not the game's Conditions.** `COMMON_CONDS` offers Rattled and Exhausted (no such Condition ships) and lacks Empowered, Leaning, Quickened and Squeezing; the "Lacks condition" placeholder says "e.g. Frightened".
17. **`exhaustedSleep` has no user**: the `core` list offers "Resolve Drain & Sleep Loop (Exhausted)", and no Exhausted Condition is in the pack.
18. **Lingering stores `pool: ""`** ("By Attr") and its built sentence says only "takes 1 damage"; the real damage and subtype come from how it is applied, which the sheet does not say.
19. **Hide (Tier 3) is "against {origin}" without `originFromUser`**, unlike Daunted, Grabbed and Provoked. It may be right (the Action sets the origin), but the four origin Effects are not marked the same way.
20. **Heckle (Doomed) ends on `filter: ["__roll"]`**, which the sentence renders as "until they use an [Any roll] Action".
21. **Thirteen Effects have a hand-written hover** that the rules no longer drive (items 2 and 3 are two of them; Feinted (Critical) says "that creature's turn" where the built text says "their turn"). The sheet shows the written one and hides the built one, so a drift is invisible.
