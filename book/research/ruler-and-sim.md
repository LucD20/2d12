# Balance math, rulers and simulators

**Asked 2026-12-23** (Lucas: "Make a few fable researches on the topic, balance, ruler building, the calculations necessary etc and check old researches as well", then an audit). Four research notes, then four audits that tried to refute them. The plan they led to: `book/ruler/rebuild-plan.md`.

**How far to trust it:** the audits re-ran the notes' numbers with their own scripts. Of 55 claims checked in one audit, 42 were confirmed, 9 refuted and 4 left unsettled. Where a note and an audit disagree, the audit is right. Web pages were read through a summarizing tool; three statistics papers were read as text.

## Takeaways

- **The Encounter Score is a known model.** (T² + Q) ÷ 2N² is the damage taken when enemies die one at a time and the party never weakens; Tom Dunn derived the same (n + 1) ÷ 2 for D&D 5e. It assumes a fixed ratio between a Standard's damage × Health and a PC's, which nothing in the book states.
- **One CV a creature is exact only when all enemies share one damage ÷ Health.** Kill order alone moves a mixed line-up by up to 1.8 or 1.9 times. The best order is the highest damage ÷ Health first.
- **Averages mislead** wherever a rule has a floor, a pool or a tick: Guard, halving, overkill, Minions.
- **A Condition's worth depends on the fight:** the damage it stops matters more while more enemies stand.
- **One fight's dice are worth about 13 to 22 points of party Health.** Eleven fights catch a 5 point error 13% of the time; 80% needs about 114 fights. Validate the parts (Tiers, targets, movement), then the whole.
- **Pair the dice.** Comparing two versions of a card on the same rolls cuts the runs needed many times over, less so when the change moves the turn a creature dies.
- **How the simulated players choose moves results as much as the cards.** A simple player prices any card it can't use at nothing.
- **No other game was found that publishes a price for control effects from a fight model,** and no published test of a tabletop combat simulator against real play. Few searches, so weak evidence.

## Refuted along the way (don't reuse)

- "The Elite is worth 1.7": it answers different questions at 1.3 to 2.0, mostly by what its Encounter Action does.
- "Four PCs go first 78 / 47.5 / 31% of the time": that leaves out ties, which go to the PCs. It is 81.5 / 52.5 / 35.6%.
- "Steel Yourself costs 2 AP" (it costs 1) and "a PC's fourth AP is a Doomed Strike" (a turn has at most 3 Strikes).
- "Playtests 27 to 29 were forecast Normal": Normal was the result's band. The forecast was Deadly.

## The notes

| Raw note | What it holds |
|---|---|
| `raw/2026-12-23-ruler-past-work.md` | Every balance constant and where it came from; 14 ways the old rulers failed; Lucas's decisions; the fights |
| `raw/2026-12-23-balance-math-other-games.md` | Encounter budgets in other games, Lanchester, focus fire, pricing effects; the outside sources with links |
| `raw/2026-12-23-simulation-method.md` | Run counts, paired dice, validation, player policies; sources with links |
| `raw/2026-12-23-2d12-math.md` | 2d12's exact math from the book, and a checklist of mechanics with numbers |
| `raw/2026-12-23-audit-ruler.md` | The live Ruler, card by card |
| `raw/2026-12-23-audit-encounters.md` | The score, creature values, the fight table rebuilt |
| `raw/2026-12-23-audit-foundry-math.md` | Foundry's rules code against the book; which rules exist twice |
| `raw/2026-12-23-audit-completeness.md` | What the notes missed; 16 testable requirements |
