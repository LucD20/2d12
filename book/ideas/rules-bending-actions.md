# Rules-Bending Action Ideas (Saved 2026-12-21)

Drafted and Neon-audited from the Level-1 class actions exercise (`pack-checklist-897`), then updated with Lucas's design calls. Saved here for future classes, Talents, and class expansions; not yet priced or applied to the book.

---

## Future Tank-Main Class

### Bastion of Light · Round · 1 or 2 AP
*You plant your feet and flare wings of hard light from your shoulders, turning open ground into stone against your foes.*
Divine · Focus · Paladin *(replace traits for the Tank class)*
**Target:** You

— **1 AP** —
**Effect:** For 1 round, your space counts as a solid wall as tall as you for enemies (blocking their Line of Effect, Sight, and Corners, and giving them Cover as a wall does; it doesn't block Hearing, and enemies still collide with you as a creature). Enemies can still target you normally, and can't pass through your space even while you are Bloodied. You and your allies ignore your space for Line of Effect, Cover, and Corners. Your Steadiness increases by 2 for 1 round. This effect on your space ends if you are Prone, go Down, or fall Unconscious.

— **2 AP** —
**Effect:** As the 1 AP Version, and choose up to two squares within your Reach that you have Line of Effect to and that hold no creature or object; they stay where you placed them for 1 round. Enemies treat each square as a solid wall 1 square high (blocking movement, Line of Effect, and Sight, but not Hearing; giving Cover; solid corners; and causing Collision as an object). Allies can pass through them as normal terrain (never ending their movement there) and ignore them for Line of Effect, Cover, Corners, and Forced Movement. The squares can't be targeted or damaged.

---

## Talent

### Stand in Their Stead · Round · 1R
*A flash of golden light trades your footing for your comrade's, setting you in the path of the incoming blow.*
Focus *(adjust traits if non-Divine)*
**Distance:** 2 sq. | **Target:** One willing ally of your Size
**Requirement:** Neither you nor the target is Immobilized, and both of you are on the same ground.
**Interrupt:** An enemy would use a [Strike] Action that targets only the target.
**Effect:** You and the target swap squares (each of you is moved by a Reposition, ignoring Reach and anything between your squares). If you swap, you become the target of that [Strike] Action instead of the target, before the roll (even if the enemy couldn't perceive you); the Action uses your Defenses, cover, Senses, and conditions from your new square.

*Note:* Check frequency (`Round` vs. `Encounter`) when pricing as a Talent (Charter Rule 16).

---

## Paladin

### Sacred Oath *(formerly Edict of the Duel)* · Round · 1 AP
*You seal an oath of single combat in white light; whenever your foe turns its hand against another, the vow burns it.*
Power · Save · Divine · Paladin
**Distance:** 5 sq. | **Target:** One enemy
**Special:** If the target is Judged by you, it takes 1 Bane (Pressure) on this Save.
**Save:** Appeal
**Tier 1:** For 1 round, whenever the target uses an Action whose targets include a creature other than you and the target (and do not include you), it takes [R] 1d6! Ho (1d8! if Profane) before the roll and is Vulnerable 1 (EoT). This effect ends if you go Down or fall Unconscious.
**Tier 2:** For 1 round, whenever the target uses a [Strike] Action whose targets include a creature other than you and the target (and do not include you), it takes [R] 1d6! Ho (1d8! if Profane) before the roll. This effect ends if you go Down or fall Unconscious.
**Tier 3:** The target is Provoked 1 by you (1 round).

*Note:* Dice (`1d6!` / `1d8!`) and Tier 1 rider (`Vulnerable 1 (EoT)` vs. `Bright light 2` / `Provoked 1`) are placeholders until priced.

---

## Archer

### Bank Shot · Round · 1 or 2 AP
*You sight on the stone pillar beside them, and your arrow glances around the corner where no straight shot could reach.*
Arms · Projectile · Ranged · Weapon · Strike · Archer
**Distance:** Weapon | **Target:** One creature you perceive (no Line of Effect needed from you)
**Bounce square:** Choose one empty square within your weapon's Normal range, adjacent to a wall or full-height solid obstacle that blocks Line of Effect, to which you have Line of Effect.
**Special:** Measure Line of Effect and the target's Cover from the bounce square instead of your square (ignore Cover between you and the bounce square). Measure your weapon's Range as the distance from your square to the bounce square plus the distance from the bounce square to the target, counting each segment separately. Senses are still checked from your square as normal (a target you only hear is Hidden, so the roll is Doomed).
**Attack:** Arms vs. Armor Defense

— **1 AP** —
**Tier 1:** [V] [Mod].
**Tier 2:** [V] 1[W].
**Tier 3:** [V] 1[W] + [Mod]; Vulnerable 1 (EoT).

— **2 AP** —
As the 1 AP Version, with the target Pushed 2 away from the bounce square on a Tier 2 or 3.

*Relation to Ricochet:* `Ricochet` (`book/cards/talents-playtest.md`, `stage0/talents-pt.json`) bounces off a *creature* to deal half damage to a second creature within 2 sq.; its own notes flagged `Bank Shot` (bouncing off a *wall* to bypass Cover/LoE) as a separate future branch.

### Crossfire · Round · 1 AP
*You hold a bead on the foe in your friend's blade-reach, catching it between arrow and steel.*
Projectile · Ranged · Weapon · Focus · Archer
**Distance:** Weapon (Normal range) | **Target:** One enemy
**Effect:** For 1 round, while an ally is Engaged with the target, you have Line of Effect to the target, and you stand on the opposite side of it within your weapon's Normal range (following Flanking's opposite-side geometry), you and that ally flank it: your [Projectile, Ranged, Strike] Actions against it gain Flanking's 1 Boon (Field) (denied if an enemy threatens you, as normal) and ignore the Field Bane for the target being Engaged with that ally.

### Spoiling Shot · Round · 1R
*You loose an arrow at their leading foot as they lunge, throwing off their strike.*
Arms · Projectile · Ranged · Weapon · Strike · Archer
**Distance:** Weapon (Normal range) | **Target:** One enemy
**Interrupt:** The target would use a [Melee, Strike] Action against an ally (after any Setup, before its roll).
**Attack:** Arms vs. Body DC
**Tier 1:** [V] [Mod]; the triggering Action takes 1 Bane (Pressure).
**Tier 2:** [V] 1[W]; the target is Pressed 1 (EoT).
**Tier 3:** [V] 1[W] + [Mod]; the triggering Action is Doomed.
**Critical:** The triggering Action is disrupted.

---

## Scoundrel

### Put Them Between Us · Round · 1 or 2 AP
*You catch a sleeve, shout behind their ear, and step into the spot they just left so their friends have to swing through them.*
Appeal · Instinct · Scoundrel
**Distance:** Reach | **Target:** One enemy
**Requirement:** The target's SR is at most 1 higher than yours.
**Bloodied/Strained:** On a Tier 2 or 3, you also gain 1 Boon on your next [Weapon] Action against the target this turn.
**Attack:** Appeal or Instinct vs. Appeal DC or Instinct DC (the one you rolled)

— **1 AP** —
**Tier 1:** You Evade 1.
**Tier 2:** If you and the target are the same Size, you swap squares (each of you is moved by a Reposition; Steadiness doesn't stop this swap, and if either creature can't be moved, neither moves); otherwise, you can Evade 1 to another empty square adjacent to the target. For 1 round, while you are adjacent to the target, whenever the target would give you Low cover against another creature's Action, it gives you High cover against that Action instead.
**Tier 3:** As Tier 2, and the target threatens no one (1 round).

— **2 AP** —
**Effect:** As the 1 AP Version, and once while that High cover lasts, you can use the following Reaction (**0R**; you need Line of Effect to and perception of the attacker): **Trigger:** Another creature's [Strike] Action gets a Tier 1 against you while the target gives you that High cover against it. **Effect:** That Tier 1's damage and effects don't apply to you. If the target is within that Action's Distance and the attacker has Line of Effect to and perceives it, the attacker immediately repeats that [Strike] Action's roll against the target alone instead (no AP or extra use spent), using the same Defense type with the target's own Defense, Boons, Banes, and conditions.

### Wait Your Turn · Encounter · 1R
*You toss a coin at its feet, catch its cloak on a nail, or bark a warning that isn't there, and its moment slips right past it.*
Appeal · Scoundrel
**Distance:** 5 sq. | **Target:** One enemy that can see or hear you
**Trigger:** The target's turn starts, and another creature outside its Squad hasn't had a turn this round.
**Attack:** Appeal vs. Mind DC
**Tier 1:** —
**Tier 2:** Choose another creature on the target's side (outside its Squad) that hasn't had a turn this round. That creature and the target swap places in the turn order as in Swapping Initiative (no AP spent; if the target is in a Squad, it leaves that Squad; the target's turn is paused with its AP frozen until its new place comes, and the chosen creature takes its turn now). If there is no such creature, nothing happens.
**Tier 3:** As Tier 2, except you can choose any creature (outside the target's Squad) that hasn't had a turn this round.

### Blind Spot *(Higher Level)* · Round · 1 or 2 AP
*You flick a cloak hem across its face, kick grit at its eyes, and slip to the side it isn't watching.*
Instinct · Subtle · Scoundrel
**Distance:** 2 sq. | **Target:** One creature
**Attack:** Instinct vs. Instinct DC

— **1 AP** —
**Tier 1:** You Evade 1, and the target perceives you as no better than Obscured (until the end of your turn).
**Tier 2:** You Evade 1, and you become Hidden to the target from Hide (1 round), even without High Cover and while it can see you. Sight (and Sneak's end-of-turn High Cover check) doesn't end this Hide; your non-[Subtle] Actions, movement other than Sneak, the target's Seek, and an enemy's Point Out still end it as normal.
**Tier 3:** As Tier 2, and your next [Weapon] Action with a Light weapon this turn that targets only the target gains the [Subtle] trait.

— **2 AP** —
**Bloodied/Strained:** On a Tier 2 or 3, you become Unsensed to the target from Hide instead of Hidden (Sight and Sneak's end-of-turn High Cover check don't end or downgrade this Hide; the target's Seek or an enemy's Point Out turns it to Hidden as normal).
**Effect:** As the 1 AP Version, except on a Tier 1 the target perceives you as no better than Obscured (1 round), and on a Tier 2 or 3 you can Evade 2 instead of 1.
**Special:** Moving with this Action's Evade doesn't end Hide.
