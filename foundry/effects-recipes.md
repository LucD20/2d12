# Homebrew recipes for Effects

Working examples of what the Effects' rules can do with no code, for whoever writes the guide (Lucas, 2026-12: "We will much later write a documentation on how to use this automation"). They come from the Effects review (`effects-review.md`).

- Each block is what goes under `system` on the item it names. `Item.goaded` and the like stand for your own Effect or Action.
- In the editor: open a rule, press `{ }` and paste one object of `rules`. `ends`, `zone`, `trigger` and the item's own fields have their own controls.
- **Reads** is the sentence the sheet writes. Test t751 checks every recipe before each release: no issue, the same sentence, and what it does in play (on the real code, outside Foundry). None was tried in Foundry.
- An Action with a `trigger` that isn't a Reaction goes off by itself.

## Aura

### R1. A warlord's aura reaches farther once Bloodied (2, then 4)

On a Feature.

```json
{
  "rules": [
    {"ruleType":"aura","size":2,"inside":[{"row":"givesEffect","affects":"allies","effect":{"uuid":"Item.goaded","name":"Goaded"}}],"when":[{"not":"self:bloodied"}]},
    {"ruleType":"aura","size":4,"inside":[{"row":"givesEffect","affects":"allies","effect":{"uuid":"Item.goaded","name":"Goaded"}}],"when":["self:bloodied"]}
  ]
}
```

- Reads: Aura 2: Allies inside gain Goaded, while they aren't Bloodied. / Aura 4: Allies inside gain Goaded, while they're Bloodied.

## Bomb

### R2. A charge on a creature that goes off at the end of its next turn

On an Effect.

```json
{
  "rules": [
    {"ruleType":"atMoment","moment":"turnEnd","does":"damage","dice":"4d6","pool":"B","subtype":"Fi","when":["user:is:self"]}
  ],
  "ends": {"duration":{"until":"rounds","rounds":1}},
  "negative": true
}
```

- Reads: At the end of each of their turns: they take 4d6 [V] Fire damage. / Lasts 1 round.
- Note: It is a [Lingering] to the system (damage at the end of a turn): Shake Off can end it. Given during its bearer's own turn, it also burns at the end of that turn.

## Boss

### R3. Phase two: its shell cracks when Bloodied (Fire Immunity gone, Cold Weakness 5, 1 more AP)

On a Feature.

```json
{
  "rules": [
    {"ruleType":"stats","stat":"immunity","subtype":"Fi","when":[{"not":"self:bloodied"}]},
    {"ruleType":"stats","stat":"weakness","subtype":"Co","amount":5,"when":["self:bloodied"]},
    {"ruleType":"actionPoints","how":"moreAtTurnStart","amount":1,"when":["self:bloodied"]}
  ]
}
```

- Reads: They have Immune Fire, while they aren't Bloodied. / They have Weak 5 Cold, while they're Bloodied. / They start each turn with 1 more AP (this changes Max AP), while they're Bloodied.

## Cost

### R4. Blood magic: each spell costs its caster 1d4 Vigor

On a Feature.

```json
{
  "rules": [
    {"ruleType":"atMoment","moment":"actionUse","does":"damage","dice":"1d4","pool":"B","when":["action:trait:spell","user:is:self"]}
  ]
}
```

- Reads: After they use a [Spell] Action: they take 1d4 [V] damage.
- Note: The damage goes on the caster by itself, after the spell.

### R5. Cleave costs 1 AP while you're Bloodied

On a Talent.

```json
{
  "rules": [
    {"ruleType":"changesAction","what":"apCost","toAp":1,"when":["action:name:cleave","self:bloodied"]}
  ]
}
```

- Reads: Cleave costs 1 AP, while they're Bloodied.

## Counter

### R6. A penalty that grows with its value: -1 Mind Defense for each

On an Effect.

```json
{
  "rules": [
    {"ruleType":"stats","stat":"defense","defense":"mind","amount":-1,"countsAs":"bonus","timesValue":true}
  ],
  "hasValue": true,
  "maxValue": 5
}
```

- Reads: -1 penalty to Defense Mind DC (times its value).

## Damage

### R7. A bodyguard takes half of an ally's damage

On an Action.

```json
{
  "reaction": true,
  "reactionKind": "interrupt",
  "heldDamage": "shareHalf",
  "reactsTo": "target",
  "distance": "3",
  "trigger": {"moment":"damage","when":["target:ally"]},
  "versions": [
    {"ap":0}
  ]
}
```

- Reads: A creature would deal damage, against an ally.
- Note: Offered for an ally within 3, never for damage to you. Its cost is the Version's AP or its Reaction.

### R8. Thorns: a creature that hurts it with a Melee Action takes 1d4

On an Action.

```json
{
  "trigger": {"moment":"damage","when":["target:is:self","source:trait:melee","source:direct"]},
  "reactsTo": "user",
  "versions": [
    {"ap":0,"noTiers":true,"effects":"@Damage[1d4 Pi]"}
  ]
}
```

- Reads: A creature deals damage with a [Melee] Action, against them, from the Action itself.
- Note: It goes off by itself; its damage button is pressed by hand.

## Form

### R9. Bear Form: bigger, +1 Body, a Maul Action, no spells or weapons; used again, it ends

On an Effect.

```json
{
  "rules": [
    {"ruleType":"stats","stat":"sizeRank","amount":1},
    {"ruleType":"stats","stat":"attributes","attributes":["body"],"amount":1},
    {"ruleType":"limits","blocksActions":true,"when":[{"or":["action:trait:spell","action:trait:weapon"]}]},
    {"ruleType":"grants","action":{"uuid":"Item.maul","name":"Maul"},"actionAs":"known"}
  ],
  "ends": {"duration":{"until":"endOfEncounter"}},
  "appliedToUser": true,
  "ifAppliedAgain": {"toggles":true,"exclusiveGroup":"form"}
}
```

- Reads: They count as 1 Size Rank higher for the Requirements of an Action against them. / Body is 1 higher, for everything it sets. / They can't use [Spell] Actions or [Weapon] Actions. / They have the Action Maul while this effect lasts. / Lasts until EoE.
- Note: The token's picture and size are changed by hand.

### R10. Light feet: ignores Difficult Terrain

On a Folk.

```json
{
  "rules": [
    {"ruleType":"limits","ignoresDifficultTerrain":true}
  ]
}
```

- Reads: They ignore Difficult Terrain.
- Note: Flying has no rule in the book yet, and no rule gives it: this recipe is only the wings' other half.

## Item

### R11. A cursed ring: 1 Boon on Strikes, 1 Bane on Saves

On Gear, worn (its rules count while the ring is worn, never while it is only carried).

```json
{
  "use": "worn",
  "rules": [
    {"ruleType":"rolls","whoseRolls":"theirs","when":["action:trait:strike"],"boonsAndBanes":{"boons":1}},
    {"ruleType":"rolls","whoseRolls":"theirs","when":["roll:save"],"boonsAndBanes":{"banes":1}}
  ]
}
```

- Reads: Their [Strike] Actions: 1 Boon. / Their Saves: 1 Bane.

## Limit

### R12. Silence: no spells; a Mind Save at each turn's end

On an Effect.

```json
{
  "rules": [
    {"ruleType":"limits","blocksActions":true,"when":["action:trait:spell"]}
  ],
  "ends": {"duration":{"until":"rounds","rounds":1},"save":{"attribute":"mind","dc":"origin","rolled":"endOfTurn","onTier2":"ends"}},
  "negative": true
}
```

- Reads: They can't use [Spell] Actions. / Lasts 1 round, or until a Mind Save (the origin's DC) at the end of their turn ends it.

### R13. Stunned: no Actions at all

On an Effect.

```json
{
  "rules": [
    {"ruleType":"limits","blocksActions":true}
  ]
}
```

- Reads: They can't use Actions.
- Note: Every Action is refused, a Basic Action and a Reaction too.

### R14. Taunt: 2 Banes against anyone else, and leaving costs double

On an Effect.

```json
{
  "rules": [
    {"ruleType":"rolls","whoseRolls":"theirs","when":[{"not":"action:targets:origin"}],"boonsAndBanes":{"banes":2}},
    {"ruleType":"limits","movement":{"direction":"awayFromOrigin","is":"difficultTerrain"}}
  ],
  "negative": true
}
```

- Reads: Their Rolls: 2 Banes, unless the Action's targets include the origin. / Moving away from the origin is Difficult Terrain for them.
- Note: With no target chosen, no Bane shows: the roll window has to know whom the roll is against.

## Mark

### R15. A homebrew class's own mark: only its owner deals more to it, one at a time, gone when its owner falls

On an Effect.

```json
{
  "rules": [
    {"ruleType":"rolls","whoseRolls":"againstThem","when":["user:is:origin"],"extraDamage":[{"dice":"1d6","pool":"M","subtype":"Ps","tiers":[2,3]}]}
  ],
  "ends": {"duration":{"until":"endOfEncounter"},"originBecomes":["down"]},
  "negative": true,
  "ifAppliedAgain": {"exclusiveGroup":"hexblade-hex"}
}
```

- Reads: Rolls against them made by the origin: +1d6 [R] Psychic damage on T2/T3. / Lasts until EoE, or until the origin goes Down.

## Moment

### R16. When you become Bloodied, you gain an Effect

On an Action.

```json
{
  "trigger": {"moment":"stateChange","when":["target:is:self","target:becomes:bloodied"]},
  "reactsTo": "self",
  "versions": [
    {"ap":0,"noTiers":true,"fx":{"all":[{"uuid":"Item.second-wind"}]}}
  ]
}
```

- Reads: A creature becomes Bloodied, against them.
- Note: It goes off by itself. Your own damage counts too (v0.1.8). It doesn't answer what another Feature that goes off by itself did.

### R17. When you take damage, you and each ally within 3 gain 1 Boon

On an Action.

```json
{
  "trigger": {"moment":"damage","when":["target:is:self"]},
  "reactsTo": "group",
  "distance": "3",
  "versions": [
    {"ap":0,"noTiers":true,"fx":{"all":[{"uuid":"Item.avenge-me"}]}}
  ]
}
```

- Reads: A creature deals damage, against them.
- Note: `group` is you and each ally: you gain it too.

## Next time

### R18. The next Strike against it is Favored

On an Effect.

```json
{
  "rules": [
    {"ruleType":"rolls","whoseRolls":"againstThem","nextRollOnly":true,"when":["action:trait:strike"],"boonsAndBanes":{"favored":true}}
  ],
  "ends": {"duration":{"until":"rounds","rounds":1}},
  "negative": true
}
```

- Reads: The next Roll against them with [Strike] Actions is Favored (on their Save against a [Strike, Save] Action: Doomed). / Lasts 1 round.

## Number

### R19. Turn undead: 1d8 Holy more against the Undead

On a Talent.

```json
{
  "rules": [
    {"ruleType":"rolls","whoseRolls":"theirs","when":["target:tag:undead","action:trait:divine"],"extraDamage":[{"dice":"1d8","pool":"B","subtype":"Ho","tiers":[2,3]}]}
  ]
}
```

- Reads: Their [Divine] Actions against an Undead creature: +1d8 [V] Holy damage on T2/T3.

## Reaction

### R20. Riposte: when an enemy's Melee Strike misses you

On an Action.

```json
{
  "reaction": true,
  "reactionKind": "trigger",
  "trigger": {"moment":"actionRoll","when":["action:trait:melee","action:trait:strike","target:is:self",{"atMost":["action:tier",1]}]},
  "reactsTo": "user"
}
```

- Reads: A [Melee, Strike] Action's roll gets its Tier, against them, on a Tier 1 or lower.

## Resource

### R21. Fury: each Strike adds 1 (at most 5); Reckless Blow takes 1 Boon for each and spends them all

On a Feature.

```json
{
  "rules": [
    {"ruleType":"atMoment","moment":"actionUse","does":"givesEffect","effect":{"uuid":"Item.fury","name":"Fury"},"effectValue":{"how":"raiseBy","amount":1},"when":["action:trait:strike",{"not":"action:name:reckless-blow"},"user:is:self"]}
  ]
}
```

With an Effect, Fury:

```json
{
  "rules": [
    {"ruleType":"rolls","whoseRolls":"theirs","when":["action:name:reckless-blow"],"boonsAndBanes":{"boons":1,"timesValue":true}}
  ],
  "ends": {"duration":{"until":"endOfEncounter"},"theyUseAction":{"when":["action:name:reckless-blow"],"lastsThroughIt":true}},
  "hasValue": true,
  "maxValue": 5
}
```

- Reads: After they use a [Strike] Action: they gain Fury (raised by 1), not with their Reckless Blow. / Fury: Their Reckless Blow: 1 Boon times its value. / Lasts until EoE, or until they have used Reckless Blow (it lasts through that Action).
- Note: Reckless Blow has its Boons first, then Fury ends.

## Sense

### R22. Tremorsense 6, only of creatures on its own ground

On a Folk.

```json
{
  "rules": [
    {"ruleType":"senses","givesSense":{"name":"Tremorsense","range":6,"perceivesAs":"obscured","needs":"ground","note":"Only creatures on its own ground."}}
  ]
}
```

- Reads: They have Tremorsense (6 sq.): they perceive creatures as Obscured (same ground).
- Note: The editor has no control for `needs` and `note`: paste the rule with `{ }`.

## Shield

### R23. A ward that absorbs 5 + the caster's Power

On an Effect.

```json
{
  "rules": [
    {"ruleType":"stats","stat":"guard","amount":"5 + @origin.pow"}
  ],
  "ends": {"duration":{"until":"endOfEncounter"},"theyGainHigherGuard":true}
}
```

- Reads: They gain Guard equal to 5 + the origin's Power Modifier. / Lasts until EoE, or until they gain a higher Guard.

### R24. Fire Resistance while it has Guard

On a Feature.

```json
{
  "rules": [
    {"ruleType":"stats","stat":"resistance","subtype":"Fi","amount":"2 + pow","when":[{"atLeast":["self:guard",1]}]}
  ]
}
```

- Reads: They have Resist N Fire, N equal to 2 + pow, while they have Guard.

## Stance

### R25. A toggle stance, one stance at a time: +1 Armor, 1 less Speed

On an Effect.

```json
{
  "rules": [
    {"ruleType":"stats","stat":"defense","defense":"armor","amount":1,"countsAs":"bonus"},
    {"ruleType":"stats","stat":"speed","amount":-1,"countsAs":"increase"}
  ],
  "appliedToUser": true,
  "ifAppliedAgain": {"toggles":true,"exclusiveGroup":"stance"}
}
```

- Reads: +1 bonus to Armor Defense. / Decrease every Speed by 1.

## Terrain

### R26. The ground around a mire troll is Difficult Terrain for its enemies, wider each Stage

On a Feature.

```json
{
  "rules": [
    {"ruleType":"aura","size":"1 + stage","inside":[{"row":"difficultTerrain","affects":"enemies"}]}
  ]
}
```

- Reads: Aura (equal to 1 + stage): Its squares are Difficult Terrain for enemies.

### R27. A trail of fire: the squares its user crossed burn whoever enters or starts there

On an Effect.

```json
{
  "where": "onMap",
  "ends": {"duration":{"until":"rounds","rounds":2}},
  "zone": {"area":"setHere","shape":"trail","size":1,"inside":[{"row":"hazardousTerrain","affects":"everyone","patterns":["entering","turn"],"damage":[{"dice":"1d6","pool":"B","subtype":"Fi"}]}]}
}
```

- Reads: The Trail (the squares its origin left during its movement). [HT: Entering, Turn] Creatures inside take 1d6 [V] Fire damage. / Lasts 2 rounds.
- Note: The user's movement leaves it, so it needs a movement chip on the Action: `@Move[advance|distance:speed|trail:<this Effect's uuid>]`. The user isn't burned; add `"alsoOrigin": true` to the row for that.

### R28. A sanctuary: allies inside heal each turn, enemies see them worse; its caster pays 1 AP a turn to keep it

On an Effect.

```json
{
  "where": "onMap",
  "ends": {"duration":{"until":"rounds","rounds":1},"originSustains":{"ap":1}},
  "zone": {"area":"setHere","shape":"burst","size":2,"inside":[{"row":"heals","affects":"allies","alsoOrigin":true,"amount":"1d4 + @origin.pow"},{"row":"obscuringTerrain","affects":"enemies","level":"obscured","directions":["in"]}]}
}
```

- Reads: 2 Burst. Allies inside, and the origin, heal 1d4 + the origin's Power Modifier at the start of each of their turns. [OT: Obscured, In] Sight is Obscured for enemies. / Lasts 1 round. On each of their turns, the origin can pay 1 AP to make it last 1 more round.

## Weapon

### R29. A frost blade: 1d4 Cold more, and a Critical Hinders

On a weapon (while wielded).

```json
{
  "rules": [
    {"ruleType":"rolls","whoseRolls":"theirs","when":["action:trait:strike","weapon:is:host"],"extraDamage":[{"dice":"1d4","pool":"B","subtype":"Co","tiers":[2,3]}]},
    {"ruleType":"rolls","whoseRolls":"theirs","when":["action:trait:strike","weapon:is:host","roll:critical"],"extraDamage":[{"dice":"","pool":"B","tiers":[3],"effect":{"uuid":"Compendium.twod12.conditions.hindered","name":"Hindered"}}]}
  ]
}
```

- Reads: Their [Strike] Actions: +1d4 [V] Cold damage on T2/T3, with this weapon. / Their [Strike] Actions, with this weapon and on a Critical: the target gains Hindered on T3.

## While it holds

### R30. You know Flame Lash while Bloodied

On a Feature.

```json
{
  "rules": [
    {"ruleType":"grants","action":{"uuid":"Item.flame-lash","name":"Flame Lash"},"actionAs":"known","when":["self:bloodied"]}
  ]
}
```

- Reads: They have the Action Flame Lash, while they're Bloodied.
- Note: The Action comes and goes with the state. What it has used stays used.

### R31. A lantern: light while it is held

On Gear (held).

```json
{
  "use": "held",
  "rules": [
    {"ruleType":"senses","light":{"bright":3,"dim":3,"color":"#ffd27a","alpha":0.5}}
  ]
}
```

- Reads: They shed Bright light in a 3 Emanation and Dim light 3 squares further.

## Several targets and distance

### R32. After a spell, 1 Fury for each Bloodied target

On a Feature.

```json
{
  "rules": [
    {"ruleType":"atMoment","moment":"actionUse","does":"givesEffect","effect":{"uuid":"Item.fury","name":"Fury"},"effectValue":{"how":"raiseBy","amount":1},"when":["user:is:self","action:trait:spell","target:bloodied"]}
  ]
}
```

- Reads: After they use a [Spell] Action, for each target that is Bloodied: they gain Fury (raised by 1).
- Note: With `"anyTarget": true` it reads "if one of the targets is Bloodied" and happens once for the Action.

### R33. Point blank: 1 Boon within 2 squares

On a Feature.

```json
{
  "rules": [
    {"ruleType":"rolls","whoseRolls":"theirs","boonsAndBanes":{"boons":1},"when":[{"atMost":["target:distance",2]}]}
  ]
}
```

- Reads: Their Rolls: 1 Boon, within 2 squares.

## An Effect as a cost

### R34. A blow that spends 3 Fury

On an Action.

```json
{
  "traits": ["power"],
  "versions": [
    {"ap":2,"spends":{"uuid":"Item.fury","name":"Fury","amount":3}}
  ]
}
```

- Reads: Costs 2 AP · 3 Fury.
- Note: On the sheet: drop the Effect on "Also spends". It is paid with the AP, before the roll; with too little, the Action can't be used. Two Versions of the same AP, one with a price, each need a `mode` (its name).
