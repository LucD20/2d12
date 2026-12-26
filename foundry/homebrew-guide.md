# Homebrew guide: making your own Effects, Actions and Features in Foundry

For a GM who wants Foundry to run a homebrew idea without code. Each step explains one thing; then a GM does it on the same example, a frost mage's kit. The words in **bold** are the ones on the sheets. The rules of the game (what a Boon is, how a Save works) are in the book.

- **Something to copy:** `effects-recipes.md` has 34 more working examples.
- **Checked:** a test (t760) reads the kit at the end of this guide and plays each piece on the system's code. It was not tried in Foundry itself.

## Where an idea goes

Say the idea in one sentence first. The sentence tells you which item to make.

| The sentence starts with | Make | Example |
|---|---|---|
| "The target is..." or "for 2 rounds, they..." | an **Effect** | They are slower and take more Cold damage |
| "You attack...", "you spend 2 AP to..." | an **Action** | A spike of ice |
| "You always...", "when you..., you..." | a **Feature** (or a Talent) | Each time you use a [Power] Action, you gain 1 Frost |
| "While you wear it..." | the **Armor**, **Weapon** or **Gear** itself | A ring that warms you |
| "The ground there..." | an **Effect** set to **On the map (a Zone)** | Ice on the floor |
| "Creatures near you..." | a **Feature** or an **Effect** with an Aura | Cold air around you |

An Action never holds what it does to others for a while. That goes on an Effect, and the Action gives the Effect.

## The parts of a rule

Everything Foundry does by itself is a **rule** on one of these items. A Feature, a Talent, a weapon, armor, gear and a Folk have the same **Rules** list as an Effect, on the **Details** tab.

- **+ New rule** asks what kind of rule it is. A closed rule is one sentence; click it to open it.
- An open rule is a list of lines. Click a line to change it. **+ Add** adds a line: something more the rule does, or a condition from **Only when…**.
- **Every "if" line must hold.** For "this or that", open the line and press **or…**. For the opposite, press **make it “unless”**.
- **Read the sentence.** Foundry writes it from what is stored, so if the sentence is wrong, the rule is wrong. The same sentence is the hover text, until you press **Write your own**.
- A line marked **Off** says why the rule doesn't work. **Not as written** says how Foundry reads it. **Warning** means look again: often a name nothing has.
- **Try it** asks who has the rule, and what they use, then marks each line as true or false. Nothing is rolled or changed.
- **?** beside the tabs shows help under the fields. **{ }** in a rule shows it as text, to copy, paste or write what has no button.

> **GM:** I want a frost mage. Their spikes of ice slow people. Their power builds up as Frost, and they spend it on something big. That is an Effect, two Actions, a counter and a Feature. I make them in that order, because the Action needs the Effect to exist first.

## Step 1. An Effect: what it does to them

In the **Items** tab of the sidebar, create an Item of type **Effect**. Then add one rule for each thing it does. The kind for anything on the sheet (Speed, a Defense, a Resistance) is **A number on the sheet**.

A Speed or a Defense **counts as** one of two things. **A bonus** (or a penalty, when negative) follows the book's limits on bonuses. **An increase** is part of the value itself and is outside those limits.

> **GM:** I create Frostbite. **+ New rule**, **A number on the sheet**. I click the first line and pick **Speed**, then the value, and press − until it says −2. The sentence reads "-2 penalty to every Speed". A second rule: **Weakness**, type Cold, value 2. "They have Weak 2 Cold." Under **Advanced** I switch on **A negative effect**, so rules that ask about negative effects see it.

## Step 2. How the Effect ends

**Ends at the first of:** holds every way it can end. With none it stays until someone removes it. **+ Add an ending** offers:

- **After a time:** **EoT** (the end of the turn), **Rounds**, **Fading**, **EoE** (the end of the encounter).
- **A Save / Shake Off:** which Attribute, against a number or **The origin's** DC, rolled at the **End of their turn** or with **Shake Off (1 AP)**.
- **They use an Action** and **They roll**: after any, or only after the ones its own **+ Only when…** names.
- **Its origin goes Down (or another state)** and others about the creature that gave it.

The **origin** is the creature that gave the Effect. You will see the word in many lists.

> **GM:** Frostbite lasts 2 rounds: **After a time**, **Rounds**, 2. I also want a way out, so I add **A Save / Shake Off**: Body, **The origin's**, **End of their turn**, and on a Tier 2 it **Ends**. The sentence reads "Lasts 2 rounds, or until a Body Save (the origin's DC) at the end of their turn ends it." Exactly what I meant.

## Step 3. An Action that gives the Effect

Create an Item of type **Action**. Its **Details** tab follows the card: **The card** (traits, Flavor, targets, distance, what it rolls against), **When and where**, then **Versions**, one for each AP cost.

- **Traits** decide a lot. [Weapon] rolls your Arms Modifier and needs a weapon; [Power] rolls your Power Modifier. Rules find Actions by their traits.
- **Damage** is written as on a card: `[V] 1d8 Co` is 1d8 Cold to Vigor. The line under the field says how it was read.
- **Two Versions with the same AP** need a name each: a **Mode** field appears under the cost.
- **On use** gives an Effect to the targets whatever the roll. **After the damage** has steps, each on the Tiers you light.
- **Order of events**, on the left, says what will happen and when. Read it before you close the sheet.

> **GM:** Ice Spike: [Power] and [Ranged], one creature, distance 10, against Ward Defense. One Version, 2 AP. Tier 1 `[V] 1d4 Co`, Tier 2 `[V] 1d8 Co`, Tier 3 `[V] 2d8 Co`. Frostbite should need a good hit, so **On use** is wrong. Under **After the damage** I choose **+ Add a step**, **An Effect**, drag Frostbite from the sidebar onto it, and light **Tier 2** and **Tier 3** only.

## Step 4. A counter

A counter is an Effect with a value. Under **Advanced**, switch on **It has a value** and set **At most**. It needs no rule: other things read its value or spend it. A rule on the counter itself can use the value too, with **Times its value**.

> **GM:** I create an Effect called Frost, with a value, at most 5, that ends at **EoE**. It does nothing alone. That is fine: Foundry only has to count it.

## Step 5. A Feature that reacts to what you do

The kind **At a moment** waits for something to happen, then does one thing. Choose the moment, then what it **does**. The choices change with the moment: after an Action it can give an Effect or deal damage, at the start of a turn it can offer an Action.

- **Whose moment?** The line "from their own Action" keeps the rule to what the creature itself does. Leave it there.
- **The target gains it** gives the Effect to the target. Without it, the creature with the rule gains it.
- **Sets or raises its value** makes a counter go up. **Set to** gives that value; **Raised by** adds to what it has.
- **Once a turn or an encounter** limits it.

> **GM:** I create a Feature, Cold Blood. **At a moment**, after they use an Action, **Gives an Effect**, and I drop Frost on it. **+ Add**, **Sets or raises its value**, **Raised by** 1. **+ Add**, **has a trait…**, Power. "After they use a [Power] Action: they gain Frost (raised by 1)." Then I drop my Actions under **Actions granted**, so whoever gets the Feature gets them too.

## Step 6. An Action that spends it

**Also spends**, under a Version's cost, takes Surge and an Effect you drop there. The amount is paid with the AP, before the roll. With too little, the Action can't be used.

A rule on the Action itself (**While you have this Action**) can only be about that Action. Give it an "if" line with the Action's own name.

> **GM:** Ice Burst: 2 AP, and I drop Frost on **Also spends** and set it to 3. The card says "2 AP · 3 Frost". I want it to hurt a creature with Frostbite more: a rule, **On matching Rolls**, **Extra damage** 1d8 Cold, only when it **is a named Action…** Ice Burst, and against **a target with an Effect…** Frostbite.
>
> Then I see a problem. Ice Burst is a [Power] Action, so Cold Blood gives 1 Frost back each time. I go back to Cold Blood, add **is a named Action…** Ice Burst, open the line and press **make it “unless”**.

## Step 7. A Reaction

Under **When and where**, switch on **A Reaction**. An Interrupt comes before the thing it answers, a Trigger after it. Choose the moment, then say exactly when with **+ Only when…**. In these lists the *target* is the creature it was done to: "when they are hit" needs a line that says the target is themself. **Used on** says who your Reaction affects.

> **GM:** Ice Shell: when a melee attack hurts me, ice closes over the wound. A Trigger, 1 AP, moment **Damage**, only when it came from a [Melee] Action and the target is themself, used on **You**. The Version has no Tiers, and one step after: **Guard**, 2 + pow, for **You**. The sentence reads "A creature deals damage with a [Melee] Action, against them."

## Step 8. Ground and air: a Zone and an Aura

A **Zone** stays where it is put. An **Aura** moves with its creature. Both hold rows: who a row is for (**Allies**, **Enemies**, **Everyone**), and what it does inside (gives an Effect, heals, is Difficult Terrain...). An Effect a row gives lasts while the creature is inside.

For a Zone, make the Effect first and set **Where** to **On the map (a Zone)**. Then make the Action that places it: an area, with **It stays on the map** switched on, and the Effect dropped on **On use**. The Zone takes its shape and size **From the Action**.

> **GM:** Frozen Ground is an Effect **On the map (a Zone)**, with one row: **Difficult Terrain** for **Enemies**. It lasts 2 rounds. The Action, Freeze the Ground, is a Burst 2 within 10 squares that stays on the map.
>
> For the air around the mage I make a Feature, Biting Cold: **An Aura** of 2 that gives enemies an Effect. That Effect is Chilled: **On matching Rolls**, 1 Bane, only when the roll **is a Save**. I only want it when things go badly, so I add **are Bloodied** to the Aura. "Aura 2: Enemies inside gain Chilled, while they're Bloodied." In that sentence "they" is my mage.

## Step 9. Try it, then give it to someone

1. Open each rule and read its sentence. Use **Try it** on the ones with "if" lines.
2. Drop the Feature on a character. Its Actions come with it.
3. Put two tokens on an empty scene, start an encounter, and use each Action once. Check what should happen, then what should not: the wrong target, too little Frost, a healthy mage.
4. If Foundry leaves part of it to you, write that under **Done by hand**, so the table knows.

> **GM:** I use Ice Spike on a dummy until I get a Tier 2, and check its Speed. Then a Tier 1, and check that nothing was given. Two spikes and a Freeze the Ground make 3 Frost, so I can use Ice Burst. I use it, and Frost is gone.

**What you change later:** a character holds copies of the Feature and the Actions you dropped. To give them a changed one, delete their copy first, then drop yours again: a Feature they still have isn't added twice. For a Feature, delete the Actions it brought too, or they will have each one twice. An Effect is read from the sidebar each time an Action gives it, so changing it there is enough for the next use.

## Which rule does it

The recipe is in `effects-recipes.md`.

| I want | Kind of rule, or place | Recipe |
|---|---|---|
| Boons, Banes, extra damage, ignoring Cover or Guard | **On matching Rolls** | R11, R18, R19 |
| Rolls against them to be better or worse | **On matching Rolls**, Rolls made against them | R15 |
| Speed, a Defense, Resistance, Weakness, Guard | **A number on the sheet** | R3, R24, R25 |
| More or less AP each turn | **Action Points** | R3 |
| An Action to cost less AP | **Changes an Action** | R5 |
| Damage at the end of a turn | **At a moment** | R2 |
| Something when they become Bloodied or are hurt | **At a moment** | R16, R17 |
| An Action they have only while something holds | **Grants** | R9, R30 |
| To stop someone from using an Action | **Limits** | R12, R13 |
| To punish leaving or ignoring someone | **Limits** and **On matching Rolls** | R14 |
| To see, shed light or be harder to see | **Senses** | R22, R31 |
| Something around a creature | **An Aura** | R1, R26 |
| Something on the ground | an Effect **On the map (a Zone)** | R27, R28 |
| A stance, or a form | an Effect with **Toggle** under **If it's applied again** | R9, R25 |
| Only one at a time | **Exclusive group** under **If it's applied again** | R15 |
| A counter, and spending it | an Effect with a value; **Also spends** | R21, R34 |

**A core behavior** is what the book's own Conditions use (Grabbed, Prone). To grab or knock down, give the Condition itself.

## Numbers that depend on a creature

Where a field says it takes a formula, you can write names in it.

- **`@origin.`** reads the creature that gave the Effect: `2 + @origin.pow`.
- **`@target.`** reads the creature it is on: `floor(@target.body / 2)`.
- **`@value`** is the Effect's own value.
- The names: `pow`, `wpn` and `sig` (the Power, Arms and Signature Modifiers), `body`, `mind`, `appeal`, `instinct`, `level`, `stage`, `speed`.
- `min( )`, `max( )`, `floor( )`, `ceil( )` and + − × ÷ work. Dice work only where the field asks for dice.

## When it does nothing

Go down this list. Most problems are in the first three.

1. **Read the sentence again.** Is it what you meant, about the right creature?
2. **Is a line Off?** Open the rule and look under its lines.
3. **Try it.** The first line marked false is the reason.
4. **Is it a name?** A rule finds an Action or an Effect by its name. If you renamed the item, pick it again.
5. **Is it an old copy?** The character may hold the version from before your change (see step 9).
6. **Is there an encounter?** Turns, AP and Reactions need one. So does anything "at the start of a turn".
7. **Was the Effect put on by hand?** Then Foundry may not know who gave it, and a rule about its origin has nobody to look at. Use the Action that gives it.
8. **Is a stronger one there?** The same Effect twice counts once, at its highest value.
9. **Is the gear worn or held?** Gear gives nothing until **Gives its rules while** says which, and it is.

## What has no rule yet

These need the GM's hand, or a new option in the system:

- a number that counts an Effect's value on another item ("1 Boon for each 2 Frost" on a Feature). On the counter itself, **Times its value** does it;
- a number from what just happened ("heal half the damage dealt");
- spending any number of a counter. A Version spends a fixed amount, so make one Version for each;
- something when an Effect ends;
- a count of uses ("the next 3 Strikes"). The next one alone works (R18);
- changing the damage type of an Action;
- a new trait, damage type or weapon property.

Write what is left under **Done by hand**. An Effect with **Shows a note** can remind the player at the right roll.

## The kit as text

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
