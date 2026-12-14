# Stage 7, Reactions: the proposal (for Lucas's approval)

Written 2026-12-14 on `pack-effects-engine` (Foundry v0.0.756). Nothing is built until you approve. It follows `final-spec.md` sections 2.3, 2.4, 4.5, 4.6 rows 5 and 6, 6 (stage 7) and 7 (decisions 7, 9 and 11.5).

Words used below, said once: a **term** is one test in a `when` list ("an enemy", "within 2 squares"). A **fact** is what a term asks (`user:enemy`). A **role** is a creature or thing the event names: `user` (who does it), `target` (who it is done to), `source` (the Action behind it), `self` (the creature that has the Reaction).

## 1. What stage 7 is

1. A Reaction's "when it is offered" is stored as its Trigger sentence: `trigger: { moment, when }`, the same `when` lists every rule already uses.
2. One list of moments (12) serves a Reaction's trigger, an `atMoment` rule and a grant's `moment` (decision 9). The 21 Reaction moments and the 9 rule moments go.
3. The 14 `moment…` fields on an Action (`momentRange`, `momentPool`, `momentTarget`…) are replaced by terms, plus two plain keys: `reactsTo` (who the Reaction is used on) and `heldDamage` (what it does to damage it holds).
4. Drop & Absorb and Shield Wall are made to follow their cards, and Push Through is offered by itself (a new subject: the Effect being applied).
5. The Action sheet's Reaction section becomes a listing like the rule editor's (stage 6). One breaking version: a new world.

## 2. The one list of moments

Each moment has an **Interrupt point** (before it happens: Chapter 2) and a **Trigger point** (after it). An Interrupt is read at the first, a Trigger at the second; an `atMoment` rule or a grant is always read at the Trigger point (no rule holds anything). "Roles" are who the event names (2.4's stage-7 rows).

| Moment | Interrupt point | Trigger point (and rules) | Roles | Used by |
|---|---|---|---|---|
| `encounterStart` | none | after Initiative, in the start stack (as today) | none | rules: Fireblood r1; grant: Judge |
| `turnStart` | none | after everything at the start of that turn | `user`: whose turn | book cards: Killer's Focus, Radiant Zeal (grants) |
| `turnEnd` | none | a rule: at the end of that turn; a Reaction: after everything at its end (Chapter 2, Ends Its Turn) | `user`: whose turn | rule: Lingering; Reactions: Slip Away, Backhand |
| `actionUse` | after its AP are paid, before its roll (held) | after the Action has resolved | `user`, `action`, `weapon`; `target`: each of its targets, when a term names it | Heckle, Shield Wall (Interrupts); rule: Fireblood r2 (was `afterAction`) |
| `actionRoll` | none (Chapter 2: a Reaction can't change that roll) | once its Tier against a target is known, for each target | as an Action's roll (R2) | Slip Aside; rule: Swing and a Miss (was `enemyMissesStrike`) |
| `damage` | once the damage is known, before it is dealt (Chapter 2) | after it is dealt | `user` deals it, `target` takes it, `source`, `damage` | Bulwark of Faith, Shield of Faith, Bear the Blow, Drop & Absorb, Dying Flare (Interrupts); Stone Blood, Catch the Blade, Steel Rebound, Blood for Blood, Take the Opening (Triggers); grant: Divine Power (was `dealsDamage`) |
| `stateChange` | none | after a creature becomes Bloodied, Strained or Down (facts read from just before, so a mark is still seen) | `user` caused it, `target` changed, `source`, `damage` if damage did it | Goblin Shriek, Judge (0R); rules: Kindled Wrath, Thrill of the Kill (were `allyBloodiedOrDown`, `damagedEnemyGoesDown`, `markedGoesDown`) |
| `movement` | before a step leaves a square | after a step leaves a square (Chapter 2, Moving Within N Squares); once per Move Action | `user`: the mover; its distance is the square it leaves | Rebuke |
| `entering` | before it enters a square (Move back, as today) | after it enters one (Chapter 2, Entering a Square) | `user`: the mover; its distance is the square it enters | Snap Shot |
| `forcedMovement` | before it is moved, before its Steadiness is read | after it is moved | `user` moves it, `target` is moved, `source` if an Action does it | Rooted Line |
| `save` | before the roll | after the result | `user`: whose Action calls for it; `target`: the saver; `source`: that Action | Unbound Mind |
| `effectGain` (new) | once the result that gives it is known, before it is put on (your decision 81, "A") | after it is put on | `user`: who gives it; `target`: who would gain it; `source`; `applied`: the Effect (new, section 4) | Push Through; the book's draft Iron Will |

- **Why `movement` and `entering` are two:** Chapter 2 defines both, and they measure different squares: "an enemy within 2 squares moves" is about the square it leaves, "would enter a square adjacent to you" about the square it enters. One moment with one distance can't say both.
- **Gone with no card using them:** `strikeAgainst`, `allyDamage`, `wouldDown`, `meleeStrikeHit`, `enemyEnters` are each one moment of the list with a term (e.g. "an ally would go Down" is `damage` with `target:ally`, `target:becomes:down`). `selfDowned` goes: a Down creature can't use a Reaction (Chapter 2, Your own fall).
- **Kept free, not built:** "moves closer" and "moves away" (Chapter 2 defines them; Overwatch's old card used one). They become two facts on `entering` the day a card needs them.
- **Naming (an assumption):** the spec's draft said `trigger { event, when }`; I propose `moment`, the word rules already use, so the same word names the same list everywhere.

## 3. Every Reaction, before and after

How a card's lines become the stored trigger: the **Trigger or Interrupt sentence** becomes terms in its own order (your decision 11.5); a term from the **Target line** ("One ally") sits where the sentence says "the target"; a **Requirement** line's terms come last. The **Distance** line is not a term: it is read as for any Action (a number, Reach, or Weapon, which for a [Melee] Action is its threat), with Line of Effect and perceiving, as today. Today's `momentRange` mixed the two, which is how Shield Wall's card says Reach while Foundry used 1.

`reactsTo` is who it is used on: `self` (You, or an Area around you), `user` (the triggering creature), `target` (the creature the event is done to), `pick` (chosen when used: Judge), `group` (Rooted Line). It replaces `momentTarget`.

| Card (who has it) | Trigger or Interrupt today (the card) | Today's test | Stored after: `moment` · `when` · `reactsTo` | What changes in play |
|---|---|---|---|---|
| Backhand (Ogre Chieftain) | T: An enemy ends its turn adjacent to the ogre. | `enemyEndsTurn`, Within 1, Used on source | `turnEnd` · `["user:enemy", {atMost:["user:distance",1]}]` · `user` | none |
| Slip Away (Sylwen) | T: An enemy ends its turn adjacent to you. | the same | the same | none |
| Rebuke (Durgan) | T: An enemy within 2 squares of you moves. | `enemyMoves`, Within 2 | `movement` · `["user:enemy", {atMost:["user:distance",2]}]` · `user` | none |
| Snap Shot (Archer; drag onto Sylwen) | I: The target would enter a square adjacent to you. (Target: One enemy) | `enemyAdjacent` | `entering` · `["user:enemy", {atMost:["user:distance",1]}]` · `user` | none |
| Heckle (Tobin) | I: The target would use a Round or Encounter Action (not a Reaction). (Target: One creature that can hear you) | `wouldUse`, Within 5, `momentFreq`, `momentHears`, enemies only | `actionUse` · `["user:hears:self", {or:["action:frequency:round","action:frequency:encounter"]}, {not:"action:reaction"}]` · `user` (+ `"user:enemy"` after `user:hears:self` if Q3 is yes) | none if Q3 is yes; else allies' Actions are offered too |
| Shield Wall (drag onto Aveline) | I: A creature uses a [Strike] Action against the target while your shield is raised. (Target: One ally; Distance: Reach) | `wouldStrike`, Within 1; the shield not tested | `actionUse` · `["action:trait:strike", "target:ally", "self:effect:raised-shield"]` · `target` | offered only while you have Raised Shield; the ally may be anywhere in your Reach, not only adjacent |
| Slip Aside (Sylwen) | T: A [Strike] Action against you gets a Tier 1 or Tier 2. | `strikeTier12` | `actionRoll` · `["action:trait:strike", "target:is:self", {atMost:["action:tier",2]}]` · `self` | none |
| Catch the Blade (Tobin) | T: A [Melee, Strike] Action damages you. | `selfDamage`, traits melee, strike; Used on source | `damage` · `["source:trait:melee", "source:trait:strike", "source:direct", "target:is:self"]` · `user` | Q2: no longer on the end-of-turn damage of a Lingering such an Action gave |
| Steel Rebound (Aveline, Durgan) | T: the same | the same | the same | the same |
| Stone Blood (Durgan) | T: the same | the same, Used on you | the same, `reactsTo: self` | the same |
| Bulwark of Faith (Paladin level 2; drag onto Aveline) | I: An enemy's [Strike] Action would damage the target. (One ally, 5 sq.) | `strikeDamage`, Within 5 | `damage` · `["user:enemy", "source:trait:strike", "source:direct", "target:ally"]` · `target` | Q1: not offered when Guard and reductions would take all of it |
| Shield of Faith (Aveline) | I: The creature you Judged would damage the target with a [Strike] Action. (One ally, 5 sq.) | `strikeDamage`, Within 5, `momentMarked` judge | `damage` · `["user:mark:judge", "source:direct", "target:ally", "source:trait:strike"]` · `target` | Q1 |
| Bear the Blow (Playtest Talent) | I: An Action would damage your Bound Ally. Requirement: your Bound Ally is adjacent to you. | `boundDamage`, Within 1; any damage that has a creature behind it | `damage` · `["source:direct", "target:mark:bound", {atMost:["target:distance",1]}]` · `target` | Q1; Q2: no longer on a Lingering's or a Zone's damage |
| Drop & Absorb (Kaela) | I: A [Strike] Action would deal Vigor damage to you while you aren't Prone. (Target: You) | `strikeDamage`, You too, `momentPool` Vigor, halve; Prone not tested | `damage` · `["source:trait:strike", "source:direct", "damage:pool:vigor", "target:is:self", {not:"self:condition:prone"}]` · `self` · `heldDamage: halveVigor` | see "Drop & Absorb" below |
| Dying Flare (Grave Wisp) | I: The wisp's damage would reach its Health Pool. | `selfDown`, lands | `damage` · `["target:is:self", "target:becomes:down"]` · `self` (its Area) · `heldDamage: lands` | none |
| Blood for Blood (Orc Warrior) | T: The target deals Vigor damage to the orc (the blow that makes it Bloodied counts). Requirement: The orc is Bloodied. (2 sq.) | `selfDamage`, pool Vigor, state Bloodied, Used on source | `damage` · `["damage:pool:vigor", "target:is:self", "self:bloodied"]` · `user` | none |
| Take the Opening (Tobin, the Cheap Distraction build) | T: An ally's [Strike] Action makes the target Bloodied or Strained, or is a Tier 3. (Target: The triggering creature; Weapon) | `allyStrikeState`, threat, the struck creature an enemy | `damage` · `["user:ally", "source:trait:strike", "source:direct", "target:enemy", {or:["target:becomes:bloodied","target:becomes:strained",{equals:["source:tier",3]}]}]` · `target` | Q1 (a Tier 3 wholly on Guard); Q4 (the Target line) |
| Goblin Shriek (Goblin Sneak) | T: A Goblin ally goes Down. (Target: The triggering creature; 6 sq.) | `allyDown`, Within 6 of the fallen goblin, tag goblin, Used on source | `stateChange` · `["target:tag:goblin", "target:ally", "target:becomes:down"]` · `user` | the 6 squares are to the creature that put it Down only (its Distance line); Q5 |
| Judge, 0R (Aveline, Durgan) | T: the creature you Judged goes Down. | `markedDown`, pick | `stateChange` · `["target:mark:judge", "target:becomes:down"]` · `pick` | none |
| Rooted Line (drag onto Durgan) | I: A target would be moved by Forced Movement. (You and each ally within your Reach) | `wouldForcedMove`, You too, Within reach, group | `forcedMovement` · `[{or:["target:is:self", {and:["target:ally", {atMost:["target:distance","reach"]}]}]}]` · `group` | none (your 2026-12-13 answer: kept as the card) |
| Unbound Mind (Elf; drag onto Sylwen) | I: You would make a Save against a [Magical] Action. | `wouldSave`, traits magical | `save` · `["target:is:self", "source:trait:magical"]` · `self` | none |
| Push Through (Aveline) | I: You would gain Daunted, Dazed 1, Exhausted 1 or Slowed 1, and it would last 1 round at most… | none: by hand | `effectGain` · `["target:is:self", {or:["applied:condition:daunted", {equals:["applied:condition:dazed",1]}, {equals:["applied:condition:exhausted",1]}, {equals:["applied:condition:slowed",1]}]}, {atMost:["applied:rounds",1]}]` · `self` · `heldEffects: preventOne` | offered by itself; Use: that condition isn't put on (several at once: you choose one); Q6 |
| Iron Will (book draft, `magic-fourth-pass.md`; not shipped) | I: An Action's result would make the target Frightened, Charmed, Confused or Dazed. (You or one ally) | none | `effectGain` · `["source:direct", {or:["target:is:self","target:ally"]}, {or:["applied:condition:frightened","applied:condition:charmed","applied:condition:confused","applied:condition:dazed"]}]` · `target` · `heldEffects: preventAll` | shown only to prove the facts; built with its card |

### Drop & Absorb, toward its card (your stage-1 answer)

- **Today (you, on v0.0.747; the code hasn't changed since):** not offered when an ally beside Kaela is hit, and not offered while she is Prone.
- **Why, found in the code:** its Vigor test (`momentPool`) reads the pools that took damage, but the "would damage" moment (`damageMoment`) never passes them. So it is **never offered at all**, even to Kaela standing (your check didn't ask that case). Prone was never tested; the ally case would have been offered if the pool had been read.
- **The card:** only Kaela, only a [Strike], only Vigor, only while not Prone; any creature's Strike (today's code also wanted an enemy's).
- **After:** offered to Kaela standing when a Strike would deal her Vigor damage (Q1: some of it past her Guard); not for an ally; not while Prone. Used: Prone, and **only the Vigor part** is halved, as the card says (today's `halve` halves everything).

### Shield Wall, toward its card (your stage-1 answer)

- **Today:** on v0.0.747 it wasn't offered with no shield raised (nor at all: its moment was then after the roll). v0.0.748 moved it to "a creature uses a [Strike] Action against the target", before the roll, adjacent allies only, **with no shield test**: from v0.0.748 it would be offered with no shield raised (not tried since).
- **The card:** "while your shield is raised" (the Effect Raised Shield on you); Distance Reach; Target One ally.
- **After:** offered only while you have Raised Shield, for an ally within your Reach. Its AD bonus and 2 Vigor reduction stay by hand (Silver), unchanged.

## 4. What stage 7 adds to the engine (each a smallest reusable extension, Effects protocol step 3)

Most facts a Reaction needs exist since stage 2, marked R and not yet readable anywhere (`facts.mjs`: `X:ally`, `X:enemy`, `user:hears`, `target:becomes`, `action:tier`, `source:tier`…). Stage 7 gives each its moments. Five things are new:

1. **The `trigger` key on an Action** (`{ moment, when }`) and `reactsTo`. Not a rule: an Action's rules may only be about itself (t489), and a trigger says when the Action is offered. Smallest because the `when` is the same list, read by the same `ruleHolds`, checked by the same `ruleIssues`, edited by the same listing.
2. **`heldDamage`** (`halve`, `halveVigor`, `shareHalf`, `lands`) and **`heldEffects`** (`preventOne`, `preventAll`): what a used Interrupt does to what it holds. `heldDamage` is today's `momentSplit` renamed, plus `halveVigor` (Drop & Absorb's card). `heldEffects` is new, for Push Through and Iron Will. A key on the Reaction, because it is part of what the Reaction does, not when.
3. **A new subject, `applied`: the Effect being applied** (spec section 3, "plainly coming": first in line). Three families: `applied:condition:<slug>` (a number on a valued one: "Dazed 1"), `applied:effect:<slug>`, `applied:rounds` (how long it lasts: until the end of a turn, 1 round, or none of its own count as 1; a save or the encounter count as more). Why not `target:condition:dazed`: that asks what the creature has now, and it doesn't have it yet; one fact meaning two things breaks rule 8 (one way to say each thing). It reads only at `effectGain`.
4. **`source:direct`**, a bare flag: "the Action itself deals it or gives it (its Tier lines, its Effect line), not a Zone, an Aura or a Lingering it left". Needed because a Lingering's end-of-turn damage carries the traits of the Action that gave it (v0.0.612, for Unburnt), so `source:trait:strike` alone would offer Bulwark, Shield of Faith, Drop & Absorb and Take the Opening on a Barbed Javelin's Lingering, which today's code doesn't. One flag on the existing subject, readable at `damage` and `effectGain`; the alternative (two meanings of `source`) breaks Unburnt or the Reactions.
5. **`self:damaged:target`**, a relation: "they damaged it this encounter". Thrill of the Kill ("an enemy you have damaged goes Down") had its own moment; with one list it needs a fact. It reads the record the code already keeps (`mark.mjs`, `hurtBy`).

Also: `turnStart`, `turnEnd`, `actionUse` and `damage` now name `user`, so a rule about the bearer's own turn or use says so: Lingering gets `user:is:self`, Fireblood r2 and Divine Power the same (no hidden default: the spec's assumption 1). Their sentences don't change ("At the end of each of their turns"; t506 keeps them).

**What stays code, and why** (spec section 5):

- The Distance line, Line of Effect, perceiving the target and the triggering creature, Hidden from a Sneak: searches in space.
- Once per triggering Action, once per Move Action, Move back, the stack, the timer, the Use / Pass rows: the events themselves and state a use changes.
- Who may react at all: in the combat, not Down (Dying Flare's own moment aside), not blocked (Staggered, Feinted's `cantReactToOrigin`, Light Step's `movementTriggersNoReactions`, Never the Same Way Twice's `actionsTriggerNoReactions`), AP left.
- The damage's order (Chapter 4: Resistance, halving, reductions, Guard): a Reaction whose terms ask what the damage would make of the creature (`target:becomes:down`) is asked once Guard is counted, the others before halving, as today.
- Doing what a Reaction holds: halving, the split (`share.mjs`), "lands anyway", removing a held Effect.

## 5. Every change you will notice in play

1. **Drop & Absorb is offered** (Kaela standing, a Strike's Vigor damage); halves only the Vigor part; still never for an ally or while Prone.
2. **Shield Wall** needs Raised Shield and reaches your whole Reach.
3. **Distance lines read as for any Action.** Goblin Shriek: the 6 squares are to the creature that put the goblin Down, not to the fallen goblin (Q5). Every other card keeps its number.
4. **Guard** (Q1, if you agree): Bulwark, Shield of Faith, Bear the Blow and Drop & Absorb aren't offered when Guard and reductions would take all of the damage; Take the Opening isn't offered for a Tier 3 wholly on Guard.
5. **Lingering and Zone damage** (Q2, if you agree): Stone Blood, Catch the Blade, Steel Rebound and Bear the Blow aren't offered on it.
6. **Heckle:** no change if Q3 is yes (the card says "One enemy"); if no, an ally's Round Action offers it too.
7. **Push Through is offered by itself** (Aveline); used, the condition never lands (a chat line says so).
8. **The Action sheet's Reaction section** is a listing: Interrupt or Trigger, the moment, its "Only when…" lines, Used on, Held. The old Moment, Within, You too, Of, Needs, Pool, State, Tag, Used on and Damage fields go.
9. **Rule sentences don't change** (Lingering, Fireblood, Kindled Wrath, Thrill of the Kill, Swing and a Miss): stored differently, same words.
10. **The console line** that names what a moment offered and why each watching Reaction was left out (today only Forced Movement and Judge) is printed for every moment, with the first term that failed.

**Breaks old worlds** (in 7b): every Reaction in a world loses its `moment…` fields, and an applied Lingering keeps an old moment name, so its rule is off with an issue. A new world, or the PCs and NPCs dragged in again from the compendiums.

## 6. The build plan

Version numbers assume nothing else lands first; each version has its bump, its changelog entry (one paragraph, 800 characters at most), its `to-test.md` entries (each Do names its PC or NPC) and `node tools/build-checklist.mjs`, the full suite passing, and the backlog items ticked in the same commit. Test numbers: the next free ones (t514 on today), checked before each is created.

**7.0, the book first (no version).** Chapter 2, "What a Reaction Responds To": the moments in the book's words, each with its Interrupt and Trigger timing (most sections exist: Entering a Square, Moving Within N Squares, Ends Its Turn); the "would gain a condition" timing (decision 81, decided 2026-11-19, never written); the answers to section 7 (cards changed in `book/cards/stage0/*.json`). `build_rules.py` to `unresolved refs: 0`; logged in `rules-backlog.md`.

**7a, the freeze and the moments beside (v0.0.757; nothing on screen).**
- Freeze today's offers from v0.0.756's code: each of the 21 Reactions against a corpus of made-up events (sides, distances, pools, states, traits, marks, Tags, Frequencies, hearing, threat, Prone, Raised Shield).
- The moment list in `fxrules.mjs` (one table: points, roles, which `does` each runs), the moments of the R facts, the new facts of section 4, the event fact builders in `rulequery.mjs`.
- Tests: the freeze; every moment fills the roles it claims; a term naming a role its moment lacks is refused by `ruleIssues`; parity: today's fields turned into terms answer as frozen, except the named changes of section 5.
- Foundry check: the world loads; a Strike still offers Shield of Faith to Aveline.

**7b, the breaking version (v0.0.758).**
- Stored `trigger`, `reactsTo`, `heldDamage`; the `moment…` fields deleted; the 9 rule moments renamed to the list with their terms; `collectReactions` reads `ruleHolds` over each moment's facts; the moments' openers fill them (the damage moment now passes its pools: Drop & Absorb).
- `content.mjs`, `book/cards`, the 21 Reactions and 8 rules rewritten; t509 (the sentence's order) covers triggers; the tests that name moments rewritten.
- Tests: zero issues over every shipped item (t507); each Reaction offered or not over the corpus (the named changes only); the rule moments' sentences unchanged (t506).
- Breaks old worlds (changelog and report).

**7c, Push Through (v0.0.759).** The `effectGain` moment in the one place Effects are put on (`createEffect`, every sender of t499's list goes through it), the `applied` subject, `heldEffects`. Push Through goes from Bronze to Gold. Tests: Push Through on each of its four conditions, a 2-round Slowed (not offered), two at once (one chosen), the Interrupt resolved before the Effect exists.

**7d, the editor (v0.0.760).** The Action sheet's Reaction section in layout D: Interrupt or Trigger, the moment, "+ Add › Only when…" offering the facts the moment can read, Used on, Held; the code view for the trigger; the trigger's sentence and hover in the dictionary's words. Documents: `EFFECTS-PROTOCOL.md` section 7 and `.claude/rules/effects.md`. Tests: t493 over the new lines; a trigger edited and saved round-trips.

**Your Foundry checks** (each Do names its creature; all in a started combat):

| Version | Do | Expect |
|---|---|---|
| 7b | **Orc Warrior** Strikes **Kaela** (standing, Gambeson). Then knock her Prone and Strike again. Then Strike **Aveline** beside her. | Offered only the first time; used: Kaela falls Prone, only the Vigor half is taken |
| 7b | Give **Aveline** a Round Shield and Shield Wall; **Durgan** stands beside her; **Orc Warrior** uses War Axe on Durgan. Again after Aveline uses Raise Shield. | Not offered, then offered before the roll |
| 7b | Set **Durgan**'s Guard to 20; **Aveline** has Judged the **Orc Warrior**, which Strikes Durgan. Again at Guard 0. | Q1: Shield of Faith not offered, then offered |
| 7b | **Orc Warrior**'s Barbed Javelin hits **Kaela** (Lingering); Kaela ends her turn. | Drop & Absorb not offered for the Lingering's damage |
| 7b | **Tobin** (Cheap Distraction build) beside an **Ogre Chieftain**; **Sylwen** shoots it to Bloodied. Then a **Goblin Sneak** is put Down by Sylwen 5 squares from a second Goblin Sneak. | Take the Opening offered against the ogre; Goblin Shriek offered against Sylwen |
| 7b | Each of Rebuke (**Durgan**), Slip Away and Slip Aside (**Sylwen**), Snap Shot (dragged onto Sylwen), Heckle (**Tobin**), Stone Blood and Steel Rebound (**Durgan**), Catch the Blade (**Tobin**), Blood for Blood (**Orc Warrior**), Backhand (**Ogre Chieftain**), Dying Flare (**Grave Wisp**), Judge 0R (**Aveline**), Rooted Line and Unbound Mind (dragged onto **Durgan**, **Sylwen**) | Offered exactly as on v0.0.756 (one row each in `to-test.md`) |
| 7c | **Sylwen** uses Harrying Shot on **Aveline** (Daunted, EoT). Then **Tobin** uses Cheap Distraction on her (Dazed 1, 1 round), after Push Through is spent. | Push Through offered; used, no Daunted; then nothing offered |
| 7d | On **Durgan**'s Rebuke, open the Reaction section, change "within 2" to 3, save; an enemy moves from 3 squares. | The listing reads the trigger as a sentence; the change is offered at 3 |

## 7. Questions for you (one batch)

1. **Guard and "would damage".** Chapter 4 says damage your Guard takes "doesn't trigger anything that happens when you take damage". Is an Interrupt "would damage the target" (Bulwark, Shield of Faith, Bear the Blow, Drop & Absorb) offered when Guard and reductions would take all of it? And Take the Opening's "or is a Tier 3" when the Guard takes it all? **I recommend: no to both**, as Chapter 4 reads; one sentence in Chapter 2.
2. **A Lingering's or a Zone's damage, and "An Action damages you".** Does Stone Blood ("A [Melee, Strike] Action damages you") answer the end-of-turn damage of a Lingering that such an Action gave? Bear the Blow ("An Action would damage your Bound Ally") a Zone's damage? Today Foundry says yes to both, by accident. **I recommend: no**: "an Action damages" is the Action's own use (its Tier lines, its Effect line); "damage from an Action" (Unburnt) keeps its Lingering. One line in Chapter 2.
3. **Heckle's target.** Its Target is "One creature that can hear you"; Foundry offers it for enemies only. Should an ally's Round Action offer it? **I recommend: the card says "One enemy that can hear you"**: Doomed and Riled on an ally have no use, and an offer on each ally's Action is noise.
4. **Take the Opening's Target line.** It says "The triggering creature", which Chapter 2 defines as the creature whose Action sets the Reaction off: the ally. Foundry attacks the creature the ally struck. **I recommend: "Target: One enemy"**, the Trigger unchanged ("the target" is then the struck enemy, as Snap Shot's).
5. **Perceiving a creature the Trigger names.** Chapter 2 asks you to perceive the target and the triggering creature; a feature's "when" asks you to perceive every creature it names. Must a Reaction's user perceive a creature its Trigger names that is neither (the fallen goblin of Goblin Shriek)? **I recommend: yes, as a feature's "when"**; then Goblin Shriek needs no range to the fallen goblin (today Foundry uses 6, which the card doesn't say).
6. **Push Through and a Zone's condition.** "It would last 1 round at most: until the end of a turn, for 1 round, or with no duration of its own". Is a Slowed 1 that a Zone or an Aura gives (it lasts while you are inside) one of them? **I recommend: no**: it lasts as long as you stay, so it isn't 1 round at most.

## Assumptions I made

- `trigger: { moment, when }` rather than the spec's draft `event`: one word for one list. `reactsTo` and its five values as the skeptic's review named them, with `self` added for "You".
- The Distance line is not stored as a term; only a distance the Trigger or a Requirement says is.
- `self:threatens:target` stays in the registry unread: with the Distance line read as for any Action, Take the Opening doesn't need it. Opportunity Attack (set aside) would.
- `movement` and `entering` are two moments, as Chapter 2 defines two things.
- `applied:rounds` counts "until the end of a turn" and "no duration of its own" as 1 (Push Through's own words).
- Rules on `turnStart`, `turnEnd`, `actionUse` and `damage` that mean the bearer's own write `user:is:self` (no default).
- The stage 0 words table's section 4 was a draft; the trigger's generated words are approved with this file and frozen in 7d (t506).
- Memory notes: none used beyond CLAUDE.md (judge against the whole game).

## Lucas's answers (2026-12-14)

"1.5. Triggering enemy. Yes to all default". Questions 1-4 and 6: the recommendations. Question 5, read as: the Reaction's user must perceive the triggering enemy, not every creature the Trigger names (to confirm with Lucas). The build waits for his checklist on v0.0.756.
