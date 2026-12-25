# The new Basic Actions: the record (the core rework, batch 3; started 2026-11-22)

Every creature's Basic Actions, reworked one at a time with Lucas (`book/core-rework.md` B5 to B9). Nothing is in the book until he says so.

## Decided
- **Haul is Body only** (Lucas, 2026-11-22; it was Appeal or Body).
- **The order** (Lucas, 2026-11-22: "start with demoralize"): Demoralize, Aid, Feint, Tumble, Heal (its playtest version is decided), Trip and Shove; a Mind-damage Basic attack dropped (each class's Power attack deals Resolve damage).

## Demoralize: decided (Lucas, 2026-11-22: "Its good")

> **Demoralize** · Round · 1 AP · [Appeal]
> *You fix them with a look and a promise, and their guard slips.*
> Distance: 5 sq. · Target: One creature that can see or hear you
> Attack: Appeal vs. Appeal DC
> Tier 1: No effect. · Tier 2: Vulnerable 1 (1 round). · Tier 3: Vulnerable 1 (1 round), and Daunted of you (EoT).

Lucas's idea (Vulnerable 1 on Tier 2, Daunted added on Tier 3); Claude's change he accepted: Vulnerable for 1 round, not EoT (the target's EoT often comes right after your turn: only your own attacks would use it; for 1 round every ally's do). About 5 points a use against a Basic Attack's 6.6 [judgment, the Bestiary's rider prices]. Not [Strike]. PF2e's Demoralize was the model (Frightened 1: worse checks and DCs).

## Aid: decided (Lucas, 2026-11-22: "Good")

> **Aid** · Round · 1 AP · [Appeal, Focus, Instinct]
> *You call the opening, and a friend takes it.*
> Distance: 5 sq. · Target: One ally that can hear you
> Effect: The target is Quickened 1 on its next turn.
> Special: If the target is Daunted, you also make this Check. · Check: Appeal or Instinct vs. Action DC · Tier 2 or 3: The target is no longer Daunted.

Shape (A), handing an AP over (Claude's pick: Boons are too small for 1 AP, and rolling to help has a poor record, `research/helping.md`); Lucas added the Focus and Instinct traits and the Check against Daunted's Action DC (Chapter 1, Action DC), made only when the ally is Daunted.

**2026-12-25, renamed Rouse, with a 2 AP Version (Lucas: "Rouse and add your recommendations").** In other systems Aid helps a roll. As 2 AP: Quickened 1, and if the target is Vulnerable, an Appeal or Instinct roll against the Action DC of what made it so: Tier 2, 1 lower; Tier 3, gone. **2 AP is Claude's:** the ally gets 1 back, so the help costs 1 AP and a roll, as Demoralize does, and a failed roll still gives the AP (`research/helping-with-conditions.md`).

**2026-12-25, later (Lucas: "Let's do apples or mind for rouse", read as Appeal).** The rolls are Appeal or Mind, no longer Instinct, and the trait with them.

**Is Quickened 1 for 1 AP too strong? (Lucas asked, 2026-12-25; the Ruler's exact turns)** No. Over eight kits at level 1, giving up the fourth AP costs 5 to 10 damage and a fifth AP adds 0 to 8: it moves an AP, it doesn't make one. It pays when your last AP has no use and the ally is short of one: 5 to 8 damage, about a quarter of a turn. A second Quickened 1 adds nothing (Stacking). Watch: a creature with a weak AP feeding one with a strong AP, at higher ranks and levels.

## Stand on an ally (Lucas, 2026-12-25: "Change interact's part about helping an ally to stand")

Moved from Interact to Stand, as Break Free works on an ally: you, or one Prone ally within your Reach that isn't Unconscious. So it needs no free hand, can't be done in the middle of an Advance, and draws the Reactions that answer Stand against the helper.

## Break Free on an ally (Lucas, 2026-12-25: "add your recommendations")

Break Free reaches one Immobilized ally within your Reach, as Shake Off does. **Stand is unchanged:** Interact already helps a Prone creature within Reach stand up for 1 AP, and Chapter 8's Prone now says so.

## Feint: decided (Lucas, 2026-11-22: "A but Tier 3 I think it should be a critical. Leave t2 and t3 equal"; "reach is fine")

> **Feint** · Round · 1 AP · [Focus, Mind]
> *You show one blow and land another.*
> Distance: Reach · Target: One creature
> Attack: Mind vs. Mind DC
> Tier 1: No effect. · Tier 2 or 3: Your next [Strike] Action against the target this turn is Favored.
> Critical: The target can't use Reactions against you until the end of your turn.

What a setup is worth on the next Strike (+2 vs 13) [calc]: Basic Attack with a bow 6.6 plain, 9.1 Favored; with a Longsword 11.2 plain, 15.7 Favored. Asked by Lucas ("curiosity"): raising the next Strike's Tier by one would be 9.7 (bow) and 17.4 (Longsword): a little more than Favored, because a Tier 1 becomes a hit every time.

## Tumble: decided (Lucas, 2026-11-22: his shape, "I think it should lose Mind to Appeal")

> **Tumble** · At-will · 1 or 2 AP · [Appeal, Instinct, Move]
> *You duck, roll and slip past them.*
> Requirement: Your Speed is at least 4.
> 1 AP: Advance half your Speed (rounded down). · 2 AP: Evade 2.
> Special: You can move through enemies' spaces (never ending in one). Before you move, make the Check against the creatures whose spaces your path crosses: 1 Bane for each creature beyond the first.
> Check: Appeal or Instinct vs. the same Attribute's DC (the highest among them)
> Tier 1: You stop in the last square before the first enemy's space. · Tier 2 or 3: You pass.

Lucas's: the Speed 4 Requirement, half Speed for 1 AP (an Advance: it can trigger Reactions) or Evade 2 for 2 AP (no Reactions), At-will, one Check against the highest DC with 1 Bane per creature beyond the first, Appeal and Instinct. Claude's: no Difficult Terrain on Tier 2 (half of Speed 5 is 2 squares: a Difficult enemy square plus the step out would never fit). Noted: a Bloodied creature with Speed 5 (3 while Bloodied) can't Tumble.

## Trip and Shove: decided (Lucas, 2026-11-22: "I think we should do 2 AP as well, variable actions need a place in 2d12"; "Are they too strong? If not, move on")

> **Shove** · Round · 1 or 2 AP · [Body, Handle] · Distance: Reach · Target: One creature · Requirement: The target's Size is at most 1 larger than yours. · Attack: Body vs. Body DC
> 1 AP: No effect / Pushed 2 / Pushed 3. · 2 AP: Pushed 1 / Pushed 3 / Pushed 5. · Critical: Prone.

> **Trip** · Round · 1 or 2 AP · [Body, Handle, Instinct] · Distance: Reach · Target: One creature · Requirement: The target's Size is at most 1 larger than yours. · Attack: Body or Instinct vs. the same Attribute's DC
> 1 AP: No effect / Prone / [V] 1d6! Bl; Prone. · 2 AP: Hindered (EoT) / [V] 1d6! Bl; Prone / [V] 2d6! Bl; Prone. · Critical: [V] 1d6! Bl.

No [Strike] (they no longer use one of the 3 Strikes); two Versions each (the charter's rule 10 has an exception for Basic Actions that scale with AP: Lucas); the 2 AP Version buys a Tier 1 that does something. About 7.5 / 11.7 (Shove) and 6.8 / 10.7 (Trip) a use against a Basic Attack's 6.6 [judgment, the Bestiary's rider prices]. **Not too strong (Claude), with one watch:** four PCs can each Trip a single Boss once a round, so it spends its AP standing: the Boss rank (batch 5) needs its answer to Prone (H9: "never shut a boss down").

## Next: Heal (decided: written up when the batch is applied), then E3 (Prone from Kneel)
