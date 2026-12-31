# Making the damage type matter: changing how Bloodied and Strained work

**Date:** 2026-12-31. **Asked by Lucas:** "It needs to feel like the damage type has an impact. Feel free to suggest even changes to the core mechanic, removal of etc", without breaking the system or making it confusing. Continues `hurt-states-worth-chasing.md` and `wounded-states.md`. **Options only; nothing here is a rule.**

**How far to trust it.** Four agents: other games (pages opened unless marked [lead]), our rules and logs (17 fights, several rule versions), a scratch fight model (not the Ruler; no map, no class cards), and a skeptic on the draft. The two model runs have different baselines: compare inside a run only.

## Takeaways

1. **The timing is the problem.** In the logs all 47 enemies with a Health Pool reached a state, at a median of 86% of their Health lost; 15 on the killing blow; 28 never began a turn in it. PCs: 16 of 68, about 1.3 turns each.
2. **Vigor + Resolve is the Health Pool, so nobody can have both states before Down,** and mixed damage only delays a state (12 of those 15 killing blows).
3. **Two Health tracks punish mixed parties:** +59% damage taken with pools doubled, +47% at one and a half. Players of Divinity: Original Sin 2 said the same of its two armors, and its successor drops them.
4. **One line at half Health is fair to every party, but the type then changes only the label,** and the choice of a high Vigor or a high Resolve loses its use.
5. **"Easier to hurt" states spiral:** +25% damage taken drops a hard fight from 61% won to 45%. Losses of output, the same on both sides, don't.
6. **An event is noticed, a small lasting penalty isn't.** A fight swings by a third on its own; a loss under about 15% of a turn can't be seen.
7. **A mental way out of the fight costs no balance:** an enemy taken Down mostly by Resolve damage breaks. In D&D 4e reports, foes that surrendered came back; so it must count as Down for good.

## The drafts, modeled (second run, a normal fight; noise about 1 point)

| Draft | Damage the party takes | Creatures that act again after the event | 5 Standards: won |
|---|---|---|---|
| Today | 0 | none | 76% |
| Half lines; Bloodied: Prone; Strained: Dazed 1 | −7 to −8% | 52 to 67% | 79% |
| Half lines; Prone and Hindered; Dazed 1 and no Reactions | −9 to −11% | 53 to 67% | 78% |
| Today's lines with the first pair of events | −1 to −2% | 29 to 40% | 76% |
| One line at half Health with the first pair | −4 to −5% | 46 to 63% | 78% |

- With the first pair, Resolve is better against casters and archers, and neither type against brutes and guardians. The second pair also makes Vigor better against brutes, but by 3%.
- The best play is one state, then the other. A mixed party isn't punished.
- A Standard's damage up by about 8% (the first pair) brings a normal fight back to today's cost.

## The skeptic's points that stand

- Prone from every Vigor attacker feeds focus fire on a front-line PC and gives [Ranged] attackers a Bane. Lucas already found Prone given too freely, on Saves.
- "The first time in an encounter" needs a mark for each creature and state: 14 in a normal fight. "When you become" needs none; its cost is a PC who heals and is hurt again (hard fight 62% won to 58%, first run).
- At half Vigor the open space (enemies walk through a Bloodied creature) comes after about one enemy turn: drop it, or the front line fails.
- Words the draft needs: not when the damage takes you Down; never from your own damage; never Minions or summons; after the whole Action resolves; if one Action causes both, only one happens.
- Winded 1 while Bloodied and Riled 1 while Strained: symmetric, nothing to mark, but few player Actions use those Attributes, so they would seldom be felt.

## Where the talk went (2026-12-31)

- **The line:** 30 to 40% of a pool left plays about the same; a third is the pick. Under 30% more states come just before Down; over 40% weak pools (12 or 14) reach one on the first hit far more often.
- **Bigger effects at today's lines** move a fight as much as an earlier start (−4% damage taken), but 6 in 10 land on a creature that never acts again, and a mixed party takes 6% more damage than a one-type one. Both together are too much (hard fights 77% won to 70%).
- **Health half as big again** makes fights about 40% longer: no.
- **Counting down (Lucas: players greatly dislike adding damage to a pool):** Health is three boxes, for a Standard Vigor 17, Resolve 17 and a shared Reserve 16 (working name). Damage empties its own box, then the Reserve, then the other box. Vigor 0: Bloodied. Resolve 0: Strained. All 0: Down. It matches the damage-adding rule in 2.6 million random hits (no healing tried).
- **Lucas said yes to building it as a trial, the look first:** `foundry/mockups/health-shapes/`.
- **The name (Lucas, 2026-12-31: "let's name it Grit"):** the shared box is **Grit**, not Reserve.
- **The look, round 1 (Lucas):** no ring around the token (pop-out art) and no candle bar; a sturdier core and wings, or two bars over one emptying from right to left; a symbol beside the bar as in Classic, no circled icons.
- **The look, round 2 (Lucas): "old D is better, others have style but would be hard to read, a new line is just better":** two lines, Vigor and Resolve over Grit. **Round 3:** D1, the brass frame, with an anvil for Grit.
- **Settled in the trial (book, Chapter 4; v0.1.58):** Dying or Shattered by the box that emptied first. Healing fills Grit first, then Vigor and Resolve, split as the creature likes. Its effect: a creature healed from Down stays Bloodied and Strained until its Grit is full.

## Rejected before (don't propose again)

Banes from the states; losing the Guard of unspent AP; a lasting halved Speed; Pressed; Minions or Grunts fleeing at Strained; an Elite's extra turn at a state as the rank's rule.

## Sources

Opened: Steam forum on Divinity: Original Sin 2's armor (app 435150) · 3djuegos.com on Larian's next Divinity · enworld.org, "Intimidate too good" (228278) and "Surrender or death" (257743) · techradar.com on Octopath Traveler 2 · Activision's Sekiro support page · lost-egg.github.io (Exalted 3 combat). [lead]: Honkai: Star Rail's weakness break (icy-veins.com).
