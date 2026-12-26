# The kit as text

Each piece as it is stored. With **{ }** beside the tabs (GM only) you can paste one over the whole text of an empty item of that type. `Item.frostbite`, `Item.frost` and the like stand for your own Effects: remove those lines and drop your Effect in their place. Below each is the sentence the sheet writes.

### G1. Frostbite

On an Effect.

```json
{
  "negative": true,
  "rules": [
    {"ruleType":"stats","stat":"speed","amount":-2,"countsAs":"bonus"},
    {"ruleType":"stats","stat":"weakness","subtype":"Co","amount":2}
  ],
  "ends": {
    "duration": {"until":"rounds","rounds":2},
    "save": {"attribute":"body","dc":"origin","rolled":"endOfTurn","onTier2":"ends"}
  }
}
```

- Reads: -2 penalty to every Speed. / They have Weak 2 Cold. / Lasts 2 rounds, or until a Body Save (the origin's DC) at the end of their turn ends it.

### G2. Ice Spike

On an Action.

```json
{
  "flavor": "The air goes white along the line of your finger.",
  "traits": ["power", "ranged"],
  "frequency": "atwill",
  "targets": "One creature",
  "distance": "10",
  "vs": "ward",
  "versions": [
    {
      "ap": 2,
      "t1": [{"pool":"B","dice":"1d4","subtype":"Co"}],
      "t2": [{"pool":"B","dice":"1d8","subtype":"Co"}],
      "t3": [{"pool":"B","dice":"2d8","subtype":"Co"}],
      "after": "@Effect[Item.frostbite|tier:2]{Frostbite}"
    }
  ]
}
```

- Reads: On a Tier 2 or a Tier 3: the target gains Frostbite.

### G3. Frost

On an Effect.

```json
{
  "hasValue": true,
  "maxValue": 5,
  "ends": {"duration":{"until":"endOfEncounter"}}
}
```

- Reads: Lasts until EoE.

### G4. Cold Blood

On a Feature.

```json
{
  "flavor": "Every spell leaves a little more winter in you.",
  "rules": [
    {"ruleType":"atMoment","moment":"actionUse","does":"givesEffect","effect":{"uuid":"Item.frost","name":"Frost"},"effectValue":{"how":"raiseBy","amount":1},"when":["action:trait:power",{"not":"action:name:ice-burst"},"user:is:self"]}
  ]
}
```

- Reads: After they use a [Power] Action: they gain Frost (raised by 1), not with their Ice Burst.

### G5. Ice Burst

On an Action.

```json
{
  "flavor": "You let go of all the cold you were holding.",
  "traits": ["power", "ranged"],
  "frequency": "atwill",
  "targets": "One creature",
  "distance": "10",
  "vs": "ward",
  "versions": [
    {
      "ap": 2,
      "spends": {"uuid":"Item.frost","name":"Frost","amount":3},
      "t1": [{"pool":"B","dice":"1d8","subtype":"Co"}],
      "t2": [{"pool":"B","dice":"2d8","subtype":"Co"}],
      "t3": [{"pool":"B","dice":"4d8","subtype":"Co"}]
    }
  ],
  "rules": [
    {"ruleType":"rolls","whoseRolls":"theirs","extraDamage":[{"dice":"1d8","pool":"B","subtype":"Co"}],"when":["action:name:ice-burst","target:effect:frostbite"]}
  ]
}
```

- Reads: Costs 2 AP · 3 Frost. / Their Ice Burst: +1d8 [V] Cold damage, while the target has Frostbite.

### G6. Ice Shell

On an Action.

```json
{
  "flavor": "The wound closes under ice before it can bleed.",
  "traits": ["power"],
  "frequency": "atwill",
  "targets": "You",
  "distance": "self",
  "reaction": true,
  "reactionKind": "trigger",
  "trigger": {"moment":"damage","when":["source:trait:melee","target:is:self"]},
  "reactsTo": "self",
  "versions": [
    {"ap":1,"noTiers":true,"after":"@Guard[2+pow]"}
  ]
}
```

- Reads: A creature deals damage with a [Melee] Action, against them. / After the damage: you gain Guard 2 + [Power].

### G7. Frozen Ground

On an Effect.

```json
{
  "where": "onMap",
  "zone": {"area":"fromAction","inside":[{"row":"difficultTerrain","affects":"enemies"}]},
  "ends": {"duration":{"until":"rounds","rounds":2}}
}
```

- Note: The sheet says "2 Emanation" until an Action places it; then it says that Action's area.
- Reads: 2 Emanation. Its squares are Difficult Terrain for enemies. / Lasts 2 rounds.

### G8. Freeze the Ground

On an Action.

```json
{
  "flavor": "Frost runs out from your heel and the stones go slick.",
  "traits": ["power"],
  "frequency": "atwill",
  "distance": "10",
  "areaCfg": {"size":2,"shape":"burst","within":10,"targets":"all","keep":true,"rounds":2},
  "versions": [
    {"ap":2,"noTiers":true,"fx":{"all":[{"uuid":"Item.frozen-ground","mode":"auto"}]}}
  ]
}
```

- It has no rule of its own: its area and its Effect say everything.

### G9. Biting Cold

On a Feature.

```json
{
  "flavor": "The worse you bleed, the colder the air around you.",
  "rules": [
    {"ruleType":"aura","size":2,"inside":[{"row":"givesEffect","affects":"enemies","effect":{"uuid":"Item.chilled","name":"Chilled"}}],"when":["self:bloodied"]}
  ]
}
```

With an Effect, Chilled:

```json
{
  "negative": true,
  "rules": [
    {"ruleType":"rolls","whoseRolls":"theirs","boonsAndBanes":{"banes":1},"when":["roll:save"]}
  ]
}
```

- Reads: Aura 2: Enemies inside gain Chilled, while they're Bloodied. / Chilled: Their Saves: 1 Bane.

---

[Wiki home](README.md) · Previous: [What has no rule yet](limits.md)
