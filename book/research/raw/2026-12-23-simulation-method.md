# How to build and trust a combat simulator (raw report, 2026-12-23)

**The question (Lucas, 2026-12-23):** the Ruler and the SIM are to be rebuilt; "this is a math problem and one small wrong thing can likely break more than we realize". This report covers one angle: how a fight simulator is built so that its numbers can be trusted, how many runs and how many real fights that takes, and a protocol with numeric gates.

**How far to trust it.** Every claim carries a mark. [read]: the page or file was opened (link or file:line). [computed]: a script was run; the scripts are named in section 9. [lead]: a search summary only, the page was not opened. [opinion]: mine. Other games' and other fields' practice, never 2d12's rules. Nothing in the repository was edited.

**Scripts** (scratch, not in the repository): `/tmp/claude-0/s/049516769172/scratchpad/simmethod/` `toy.mjs`, `power.mjs`, `oldsim.mjs`, `dicecheck.mjs`. Section 9 says what each does so they can be rewritten.

## 1. The short answer

1. The rules are known exactly, so most of the SIM can be **verified** (code = book) to any precision wanted. Only two things need **validation** against the table: the decision policies and the map. Keep the two words apart (Sargent, section 2). [opinion]
2. Eleven real fights cannot validate outcome numbers. They detect a 15 point bias about two times in three, a 10 point bias one time in three, a 5 point bias one time in eight. [computed, section 4]
3. The fights hold far more data below the outcome: hundreds of attack rolls, damage per hit, AP spent on movement, who is attacked. Those can be tested with real power. Validate there first. [opinion, from 4]
4. A card's price is a difference between two simulations. With paired seeds a card-size change needs about 170 to 250 fights; without them about 10,000 a side. Paired seeds are a design requirement of the engine, not an option. [computed, section 3]
5. Every price is conditional on the policy that played it. The frozen SIM already measured that decisions move the result as much as the encounter's size. A price is reported as a range over policies or not at all. [read + opinion, section 6]

## 2. Verification and validation

- Sargent's definitions: verification is "ensuring that the computer program of the computerized model and its implementation are correct"; validation is substantiation that a model "within its domain of applicability possesses a satisfactory range of accuracy consistent with the intended application". [read: https://www.informs-sim.org/wsc05papers/014.pdf]
- A model is never valid in general: "It is often too costly and time consuming to determine that a model is absolutely valid over the complete domain of its intended applicability." Tests run "until sufficient confidence is obtained" for the intended use. [read: same paper]
- His four parts: conceptual model validity, computerized model verification, operational validity, data validity. [read: same paper]
- Techniques he lists that fit a fight simulator: comparison to other models ("simple cases of a simulation model are compared to known results of analytic models"), degenerate tests, extreme condition tests, traces, internal validity (the model's own run-to-run spread), parameter variability (sensitivity), predictive validation, a Turing test. [read: same paper, pp. 133-134]
- The two errors have names: rejecting a valid model is the "model builder's risk", accepting an invalid one the "model user's risk". With few real fights the second is the large one. [read: same paper, section 8.2]
- Law: "The most definitive test of a simulation model's validity is establishing that its output data closely resemble the output data that would be observed from the actual system." [read: https://www.informs-sim.org/wsc19papers/146.pdf, p. 1409]
- Law on tests: real and simulated outputs are "nonstationary" and "autocorrelated", so tests that assume independent observations "are not directly applicable"; since a model is an approximation, "a null hypothesis that the system and model are the 'same' is clearly false". He prefers an interval for the difference and the question whether it changes a decision. [read: same paper]
- **Applied to 2d12 [opinion]:** the 11 fights are level 1, four PCs, one person playing both sides. That is the whole domain any validation from them covers. They are also not independent (one player, learning, the same party), so the true information is below n = 11. The book's rules, on the other hand, are an exact specification: dice, Tiers, damage, AP, conditions can all be verified without any real fight.

## 3. Monte Carlo error, run counts, paired seeds

### 3.1 The spread of one fight

- Rank-level dice model (`book/ruler/encounter-score/mc.py`), Health taken as % of party Health, 4,000 fights each: 3 Standards against 4 PCs mean 34.3, SD 13.6; 4 Standards 56.3, SD 21.6; 5 Standards 86.0, SD 27.1; Elite + 2 Grunts + 3 Minions 38.8, SD 16.4. [computed: `mc.mc(L, n, runs=4000)`]
- Frozen SIM (`book/ruler/sim`, `RULES_BOOK`, the four R builds, default map), 300 fights: 4 Standards mean 21, SD 21; 6 Standards mean 52 to 53, SD 36 to 37. [computed: `oldsim.mjs 300`] The frozen SIM plays old rules; its SD is used here only as a second estimate of the spread.
- The table: the same line-up took 45, 57 and 100% (playtests 18, 19, 15) and 61 and 109% (20, 14). [read: book/bestiary-design.md:867] Two or three fights of one line-up; the spread is of the same order as the models'.
- Working values: SD 14 (a normal fight), 21 (a hard one), 36 (a deadly one, or the frozen SIM). [opinion]

### 3.2 Runs needed, unpaired and paired

Formulas: unpaired, each arm n = 2 (z σ / δ)²; paired, n = (z s_d / δ)² with s_d = σ √(2(1 − ρ)); z = 1.96 + 0.84 = 2.80 for a two-sided 5% test with 80% power. [computed: `power.mjs` part A] In brackets: the same with a Bonferroni correction for 60 comparisons (z = 4.18).

| Spread | Design | 1 point | 2 points | 5 points |
|---|---|---:|---:|---:|
| SD 14 | unpaired, each arm | 3,077 (6,850) | 770 (1,713) | 124 (274) |
| SD 14 | paired, ρ 0.75 | 770 (1,713) | 193 (429) | 31 (69) |
| SD 14 | paired, ρ 0.90 | 308 (685) | 77 (172) | 13 (28) |
| SD 14 | paired, ρ 0.98 | 62 (137) | 16 (35) | 3 (6) |
| SD 21 | unpaired, each arm | 6,923 (15,411) | 1,731 (3,853) | 277 (617) |
| SD 21 | paired, ρ 0.75 | 1,731 (3,853) | 433 (964) | 70 (155) |
| SD 21 | paired, ρ 0.90 | 693 (1,542) | 174 (386) | 28 (62) |
| SD 21 | paired, ρ 0.98 | 139 (309) | 35 (78) | 6 (13) |
| SD 36 | unpaired, each arm | 20,345 (45,289) | 5,087 (11,323) | 814 (1,812) |
| SD 36 | paired, ρ 0.75 | 5,087 (11,323) | 1,272 (2,831) | 204 (453) |
| SD 36 | paired, ρ 0.90 | 2,035 (4,529) | 509 (1,133) | 82 (182) |

- One mean to ±0.5 point (95%): 3,012 runs at SD 14; 6,777 at SD 21; 19,915 at SD 36. To ±1: 753; 1,695; 4,979. [computed: part A2]
- A rate (the party wins, a PC goes Down) at n runs, 95% half-width: n 300 gives ±4.5 points at p 0.2 and ±5.7 at p 0.5; n 2,000 gives ±1.8 and ±2.2; n 10,000 gives ±0.8 and ±1.0. [computed: part A3]
- **The frozen SIM's reports sit below these.** `policies.md` used "300 fights a cell" (book/ruler/sim/README.md:128) and called some differences "inside the noise"; at 300 fights and SD 21 a difference of two cells has a 95% half-width of about 3.4 points unpaired, so its "up to 4 points" and "within 1 point" findings were not resolved. [computed from the table's formula; read: README.md:128-135]

### 3.3 What ρ a real engine reaches

- L'Ecuyer et al.: "To reduce the variance in the comparisons, it is important to use well-synchonized common random numbers (CRNs) [...] that is, to ensure that the same random numbers are used for the same purpose across configurations. To achieve this, one would use a separate stream for each required source of random numbers in the system, and use one substream for each of the n independent runs". [read: https://www.gerad.ca/papers/G-2015-35.pdf, p. 2]
- **Measured on the frozen SIM** (one enemy's Health raised 5% or 25%, the same seed both sides, 300 pairs): one shared stream ρ 0.51 to 0.60; its `streams: true` option (one stream a creature, engine.mjs:100) ρ 0.72 to 0.78; s_d falls from 19-22 to 14-16 (4 Standards) and from 34-36 to 27 (6 Standards). [computed: `oldsim.mjs 300`]
- **Measured on a toy fight** (mc.py's numbers, 3 Standards against 4 PCs, 40,000 pairs, three stream designs: shared; one stream a creature; one number keyed by seed, creature, round, purpose and index) [computed: `toy.mjs`]:

| Change | Design | True effect | s_d | ρ | Fights identical | Pairs to see it | Unpaired, each arm |
|---|---|---:|---:|---:|---:|---:|---:|
| One PC's Tier 2 +1 damage | shared | −0.54 | 3.09 | 0.975 | 93% | 254 | 10,228 |
| the same | per creature | −0.57 | 2.57 | 0.983 | 94% | 162 | 9,374 |
| the same | keyed | −0.55 | 2.53 | 0.984 | 94% | 168 | 10,174 |
| One PC's Tier 2 and 3 +3 | per creature | −2.48 | 4.95 | 0.935 | 72% | 32 | 472 |
| One Standard +10% Health | shared | +1.50 | 12.56 | 0.612 | 0% | 548 | 1,423 |
| the same | keyed | +1.45 | 10.94 | 0.708 | 1% | 446 | 1,528 |

- Reading [opinion]: (a) a small change to one card leaves most fights identical, and the price comes from the few that differ; pairing gains a factor of 40 to 60 there. (b) A change that moves when creatures die (Health, a kill) desynchronises everything after it, and pairing gains only a factor of 3. (c) In the toy the shared stream is nearly as good because every turn draws the same count of numbers; the frozen SIM, with reactions and variable rolls, loses a third of the gain on a shared stream. A real engine with decisions will sit nearer the frozen SIM than the toy.
- **Design rule [opinion]:** every random number is addressed, not consumed in order: a hash of (seed, creature id, round, turn, purpose, index). Purposes at least: attack dice, damage dice, Saves, initiative, target tie-breaks, policy noise. A creature that takes an extra roll then disturbs nobody else's dice. Policy randomness gets its own purpose so a policy change does not move the dice.
- Counter-based generators exist for this: each number is computed from a key and a counter, with no sequential state (Salmon et al., "Parallel random numbers: as easy as 1, 2, 3", SC 2011). [lead: search summary; the paper was not opened] Keys 1, 2, 3 used raw give poor streams unless hashed first. [lead: Wikipedia summary]
- The frozen SIM's generator is mulberry32 (core.mjs:80): 32 bits of state, so at most 2³² streams, and its per-creature streams are seeded `base + i * 7919` (engine.mjs:100), an arithmetic pattern in seed space. [read] Informal sources rate mulberry32 the best 32-bit generator but report a PractRand failure at about 1 GB and that it is not equidistributed. [lead] At 40,000 fights of a few hundred numbers each this is millions of draws from related seeds: use a 128-bit state (sfc32, xoshiro128**) or a keyed hash. [opinion]
- Other variance reduction [opinion]: antithetic dice help little with Tier thresholds (the response is not monotone in a single uniform once targets change). Control variates are worth one cheap try: the fight's total of "expected damage rolled minus exact expectation" is known to have mean 0 and correlates with Health taken. Stratifying on initiative order (who goes first) is free and removes one known source of spread. None of these replaces pairing.
- Stopping rule [opinion]: fix the precision wanted before running (a half-width), run a pilot of 500 pairs for s_d, compute n, run n. Never "run until significant": stopping on a p-value inflates false positives.

## 4. What eleven fights can and cannot show

- Given: the Encounter Score predicted 53% on average against 52% taken over 11 four-PC fights, missing by about 15 points a fight (from the coordinator; not re-derived here). A mean absolute miss of 15 with normal errors is a residual SD of about 19 (15 ÷ 0.798). [computed]
- **The mean bias is known only to ±12.8 points** (n 11, SD 19, t 2.228). "53 against 52" is compatible with the score reading 12 points high or 13 low. At SD 15: ±10.1. At SD 25: ±16.8. [computed: `power.mjs` part B]
- **Power of a t-test on taken − predicted, two-sided 5%, 100,000 simulated samples each** [computed: part B]:

| Residual SD | Fights | Bias 5 | Bias 10 | Bias 15 |
|---|---:|---:|---:|---:|
| 15 | 11 | 17% | 52% | 85% |
| 19 | 11 | 13% | 35% | 66% |
| 25 | 11 | 9% | 22% | 44% |
| 19 | 20 | 20% | 61% | 92% |
| 19 | 30 | 28% | 80% | 99% |
| 19 | 50 | 44% | 95% | 100% |
| 19 | 100 | 74% | 100% | 100% |

- Fights needed for 80% power, n = (2.80 SD ÷ bias)²: at SD 19, 114 for 5 points, 29 for 10, 13 for 15; at SD 15, 71, 18, 8; at SD 25, 197, 50, 22. [computed: part B2]
- These assume independent fights. One player on both sides, one level, one party: the real power is lower and the domain is one corner of the game. [opinion; Law's point on non-independent data, section 2]
- **Percentile ranks.** For each real fight, run the SIM on that exact line-up, party and map, and record where the table's result falls in the SIM's distribution (0 to 1). If the SIM is right the ranks are uniform; this lets fights of different line-ups be pooled. Gneiting, Balabdaoui and Raftery (JRSS B 69, 2007): uniform ranks are necessary, not sufficient. [lead: search summary of the paper] Talts et al. 2018 use the same rank idea to validate inference code. [read: abstract only, https://arxiv.org/abs/1804.06788]
- Power of three rank checks, the table differing from the SIM by a bias or by a wider spread (the SIM says SD 19; 40,000 samples) [computed: part C]:

| Fights | Truth | Mean of ranks | Kolmogorov-Smirnov | Count outside the central 80% |
|---:|---|---:|---:|---:|
| 11 | bias 5 | 13% | 12% | 2% |
| 11 | bias 10 | 39% | 32% | 4% |
| 11 | bias 15 | 71% | 62% | 12% |
| 11 | spread × 1.5 | 11% | 14% | 23% |
| 11 | spread × 2 | 14% | 27% | 56% |
| 30 | bias 10 | 80% | 70% | 13% |
| 30 | spread × 1.5 | 10% | 23% | 68% |
| 30 | spread × 2 | 14% | 60% | 97% |

- The count rule: flag when 6 or more of 11 fights (11 or more of 30) fall outside the SIM's central 80% interval; false alarm 1.2% (2.6%). [computed: part C]
- Reading [opinion]: the mean of ranks finds a bias, the count finds a wrong spread; use both. With 11 fights a SIM whose swings are half or double the table's will usually pass. "Not rejected" must never be written as "validated".
- **Where the power is [opinion].** Playtest 4 alone had 34 PC attack rolls (book/ruler/sim/README.md:163). Eleven fights hold some hundreds. For a Tier share near 0.33, 400 rolls give a standard error of 2.4 points; 34 rolls give 8. So Tier frequencies given each roll's Modifier, Defense, Boons and Banes; damage per hit by Tier; attack rolls a turn; AP spent on movement; squares moved; the share of attacks on each target; rounds to first Down: each is testable now, from logs that exist (`sim/logreader.mjs`). An outcome percentage is the least informative thing a fight records.
- The outcome metric must be the same on both sides. The playtest files report "taken", "attempted" and "prevented" (book/playtests/playtest-24.md:12) and a fight at 116% (212 of 182 Health, book/playtests/playtest-23.md:15), so the measure is damage taken over maximum Health and can pass 100. The SIM's `lost` must be defined identically (Guard, healing, damage past 0) before any comparison. [read + opinion] The known analyzer fault (it reads 0% from the saved records) is the same class of error.

## 5. Calibration without overfitting

- With 11 noisy fights, each fitted constant spends data that cannot be spared. The repository has the example: the dice model fitted Elite 1.7, Grunt 0.45, Minion 0.2 and cut its own error from 4.5 to 1.8, while the playtests moved from 19.4 to 18.9 a fight, and the verdict was to keep the first draft (book/bestiary-design.md:873-886). [read] That was the right call and should be the rule. [opinion]
- Rules for the new SIM [opinion]: (1) no rule number is ever fitted to fights; rule numbers come from the book. (2) The only fitted things are policy parameters, and at most one or two. (3) A fight used to tune a policy is never used to validate. With 11 fights, tune on none: choose policies on principle, predict, compare. (4) Predictions are written down before a playtest is played (Sargent's predictive validation): the SIM's median and 80% interval for that line-up. (5) A change that improves the fit to the SIM's own model but not to the table is not evidence.
- Sargent lists data validity as its own part: the fights' records must themselves be right. One fight was already removed as bugged. Every record needs the rules version it was played on; a fight on older rules validates older rules. [read: Sargent; opinion]

## 6. Decision policies

- The frozen SIM measured it: "Decisions move the result as much as the encounter's size"; the normal fight costs 11% holding the line, 14% on the plan, 21% played casually; "How the GM plays the enemies matters more than anything the party does" (a PC Down in 48% against 23%). [read: book/ruler/sim/README.md:130-134; 300 fights a cell, so the small gaps there are unresolved, 3.2]
- Its Playtest 4 replay found the largest gap in a decision: Kaela dealt 11.5 a turn at the table against 18.4 in the SIM, the table at the SIM's 6th percentile, because she moved and chose other Actions. [read: README.md:160]
- Forum experience with D&D simulators says the same: the objection raised to a 4e Monte Carlo simulator in 2009 was how to model player tactics, and that terrain and conditions would "swamp the analysis"; its author answered "I'm not ready to simulate the effects of conditions yet". In that thread a plain damage ratio (0.776) matched the simulated one (0.779) for a comparison of two builds. [read: https://www.enworld.org/goto/post?id=4983364, fetched summary]
- A current public 5e tool computes "the 'average' game using probabilities" in place of dice, so a 10 Health creature hit by a 50% chance of 10 damage is shown at 5; its README says results "do result in slightly different outcomes" and shows no variance. [read: https://github.com/Trekiros/battleSim, fetched summary] This is the expectation shortcut: it loses kills, overkill and Down, which are thresholds. [opinion]
- Another commercial tool claims about 99.5% accuracy over 150,000 runs with no published validation. [lead] No public tabletop simulator found here publishes a validation against recorded play. [lead: three searches; absence of evidence only]
- Zook, Harrison and Riedl (2019): "We use MCTS rollouts as a proxy for player skill". Stronger agents changed some measures (game length, cards played) and not others (which words or cards); a second-player disadvantage in their card game "persisted" at every skill. Their caveat: "MCTS rollouts only represent one dimension of player skill." [read: https://ar5iv.labs.arxiv.org/html/1908.01423, fetched summary]
- Jaffe et al. (AIIDE 2012), "Evaluating Competitive Game Balance with Restricted Play": measure a feature by how much a player loses when forbidden to use it. [lead: abstract summaries; the page returned an error] This is the swap experiment of section 7 with a name and a literature.
- Pfau et al. (2020), "Dungeons & Replicants": agents trained on 213 real players' behaviour instead of "heuristic or optimal strategies", and balance differed by encounter. [lead: search summary]
- **What this means for the build [opinion]:**
  - A hand-written heuristic prices a card at zero when the heuristic does not know how to use it. The frozen SIM's "Kiting as written here doesn't pay" (README.md:133) may be that, not a fact about kiting. The policy must find uses by itself.
  - So the base policy is a search over legal actions using the engine as its forward model: one-step greedy with a rollout value (play each legal turn, finish the fight with a cheap default policy a few times on common seeds, keep the best). It needs no knowledge of any card. The engine must therefore be able to copy its state cheaply and to list legal actions.
  - Skill is a dial: rollouts per choice (0 = the default heuristic, a few = casual, many = expert) and a chance of taking the second-best turn. Prices are reported at three settings at least, for both sides.
  - An optimising policy overvalues high-ceiling cards and plays enemies harder than a GM does; a weak one undervalues anything positional. Neither is "the" price. A card whose price moves more than a set amount across policies is a finding in itself (a skill card), not noise.
  - Rollout policies are noisy choosers: the choice noise must come from its own random purpose (3.3) or pairing collapses.
  - Search cost multiplies run counts: 20 legal turns × 8 rollouts makes a fight about 160 times dearer. Budget it before choosing; the pairing gain of section 3 is what pays for it.

## 7. From a simulation to a price

- **The swap experiment.** Price(card) = outcome(reference party with the card) − outcome(the same party with the baseline card), paired seeds, over a fixed panel of encounters, maps and policies. [opinion]
- **Baseline.** The repository's Standard is the measure (the benchmark PC turn; "Price PC options [...] against the Standard", memory note feedback_balance_to_standard, from memory). The swap must replace the Standard's own piece, not be added on top of a full turn: an added card that competes for the same AP has a marginal price near zero for reasons of action economy, not power. [opinion]
- **Unit.** Health-taken points are not linear: a fight already won easily cannot get easier, and a lost one saturates. Price in an equivalent instead: find by bisection the flat damage bonus (or Health bonus) to the baseline that moves the outcome by the same amount, on the same seeds. The price is then "worth +x damage a turn", which is the ruler's own unit and comparable across encounters. [opinion]
- **Context dependence.** A rider's worth depends on allies (a Vulnerable setter with no one to exploit it), on enemies (a Push with no wall), on the map. One party is one cell. Shapley-style attribution averages a piece's marginal gain over the orders in which pieces are added. Its known problems as an importance measure: "mathematical problems arise", fixes need "further complexity, such as the need for causal reasoning", and the result may not match what a person means by importance (Kumar et al., ICML 2020). [read: abstract, https://arxiv.org/abs/2002.11097]
- For 2d12 [opinion]: exact Shapley is 2ⁿ coalitions and answers a question nobody asks ("the card's share of a party's total"). The useful, cheaper form: the marginal price over a small designed panel (say 3 parties × 4 encounters × 2 maps × 3 policies = 72 cells), reported as median, lowest and highest. A wide range is the answer for a synergy card; do not average it away. Interactions are measured directly as a 2 × 2 (A alone, B alone, both, neither).
- One-at-a-time changes explore almost nothing of a many-factor space: for ten factors, moving one at a time leaves over 99.75% of the input space unexplored (Saltelli and Annoni 2010, as quoted by later papers). [lead] So the panel must cross factors, not vary one from a single base fight. A screening design (Morris, or a fractional factorial) over rule constants shows which few constants move results before any card is priced. [opinion; method names from memory]
- **Multiple comparisons.** 60 cards × 72 cells is 4,320 comparisons; at 5% about 216 false "differences" appear by chance. [computed: 4,320 × 0.05] Do not test, estimate: every price carries an interval, sized by run count to a fixed half-width. Where a yes/no flag is wanted (a card outside its band), control the false discovery rate (Benjamini-Hochberg) or use the Bonferroni counts in the brackets of 3.2. [opinion; procedure names from memory]
- **Pitfalls seen in the repository [read]:** counting damage past 0 Health inflated damage 46% until Playtest 4 exposed it (sim/README.md:149); an Area's assumed target count differed from the grid's (README.md:65-68); a Zone priced by its ruler line assumed allies who walk out of it (README.md:66). Each is a price that was right in a formula and wrong in a fight. The cross-check of section 8 (V4) is aimed at exactly this.

## 8. The protocol, with gates

Thresholds marked * are my choice [opinion]; the arithmetic behind each is in sections 3 and 4.

### Verification (no real fight needed)

| Gate | What | Pass |
|---|---|---|
| V1 Dice | The exact enumeration (`calc.mjs tierProbs`, `critProb`) against a roller written separately from the book's text, over at least 200 cells of Modifier, DC, Boons, Banes, state; 1,000,000 rolls a cell | No cell beyond \|z\| 4*; 2 to 8% of cells beyond \|z\| 2*; each cell's three Tiers sum to 1 within 1e-9 |
| V2 Pure rules | Property tests on every pure rule function, random inputs | 0 failures in 100,000 cases* a property |
| V3 Determinism | The same seed and inputs give the same event log | Identical hash on two runs, two Node versions; 100* golden fights stored as hashes with their text logs |
| V4 Exact against simulated | For every card: the SIM's mean damage of one use against a fixed target, against the ruler's exact number | Within 3 standard errors, with the standard error at most 0.5%* of the value |
| V5 Invariants | Random legal play (a policy that picks any legal action), 100,000* fights | 0 violations |
| V6 Metamorphic | Relations of section 8.1, paired seeds | Each holds at the run count that would show a 1 point* breach |
| V7 Degenerate and extreme | Fights with a known answer (8.2) | Exact match, or within 3 standard errors |
| V8 Two implementations | The engine against a second, minimal one written from the book by another author, on a subset (open field, Basic Attacks, no Reactions) | Outcome distributions equal: means within 3 standard errors at 40,000* fights, quantiles 10/50/90 within 1 point* |
| V9 Mutation | Mutation testing on the pure rule modules | At least 85%* of mutants killed; every survivor read and either tested or explained |
| V10 Pairing | A one-card change, 2,000 pairs | ρ at least 0.9*; a no-op change (a card nobody can use) gives 100% identical fights |

### Precision (each reported number)

| Gate | Pass |
|---|---|
| P1 A headline Health-taken mean | 95% half-width at most 0.5 point*: about 3,000 fights at SD 14, 7,000 at SD 21, 20,000 at SD 36 |
| P2 A rate (win, a Down) | Half-width at most 1 point*: 10,000 fights |
| P3 A card's price | Paired; half-width at most 0.25 point* or 10%* of the price, whichever is larger; n from a 500-pair pilot's s_d; fixed in advance |
| P4 Every table | Prints n, the seed base, the interval, the rules version and the policy |

### Validation (real fights)

| Gate | What | Pass |
|---|---|---|
| R1 Metric | "Health taken" defined once and computed by one function for logs and SIM | The analyzer reproduces each playtest file's stated percentage within 1 point |
| R2 Rolls | Pooled attack rolls of all usable fights: observed Tiers against the exact odds of each roll | Chi-square not rejected at 1%*; a Foundry roller bug would show here first |
| R3 Components | Damage per hit by Tier, attack rolls a turn, AP on movement, squares moved, target shares | The table's value inside the SIM's central 90%* for at least 4 of 5* |
| R4 Outcome ranks | Each fight's percentile in the SIM's distribution for that line-up, party, map, policy | Mean rank inside 0.5 ± 0.17 (n 11; ± 0.10 at n 30); fewer than 6 of 11 outside the central 80% |
| R5 Stated power | Every validation statement says what it could have missed | With 11 fights: "a bias under about 15 points or a spread wrong by half would not have been seen" |
| R6 Hold-out | No fight used for both tuning and validation; predictions filed before play | Each new playtest file opens with the SIM's median and 80% interval, written first |
| R7 Domain | Validated range stated | Today: level 1, 4 PCs, one player. A number outside it is marked "unvalidated" |

- Targets for real data [computed, 4]: 30 independent fights give 80% power for a 10 point bias; 114 for 5 points. A 5 point outcome validation is out of reach by hand play; R2 and R3 are what can be reached.

### 8.1 Metamorphic relations (no oracle needed)

Metamorphic testing is used for simulation models because they often lack an oracle; Raunak and Olsen (2021) apply it to both verification and validation. [read: abstract page, https://www.nist.gov/publications/metamorphic-testing-continuum-verification-and-validation-simulation-models] Relations for 2d12 [opinion]:

1. More enemy Health, Defense or damage never lowers mean Health taken; more PC damage or Defense never raises it.
2. Renaming creatures, reordering the input lists, mirroring or rotating the map changes no distribution.
3. A card no creature may legally use, or an effect with duration 0, changes nothing: 100% identical fights.
4. A Boon and a Bane added together change nothing; 5 Boons equal 4.
5. Two identical parties swapped give the mirrored result.
6. Scaling every Health and every damage number by 2 keeps rounds and the Health share (flat bonuses scaled too).
7. An enemy with 0 damage makes Health taken 0; a PC with 0 Health at the start never acts.
8. Favored and Doomed together equal a normal roll.

### 8.2 Fights with a known answer

- One attacker, one target with huge Health, no movement: damage a turn equals the ruler's exact turn (with the Doomed repeats and Escalation as written).
- All dice replaced by their expectation and one enemy at a time: Health taken equals the closed form. For enemies of damage rate d and Health h killed in a fixed order by a party dealing P a round, damage taken = Σᵢ dᵢ × (Σ over j killed up to i of hⱼ) ÷ P. [computed by hand]
- This closed form is where the Encounter Score comes from: with dᵢ and hᵢ both proportional to cᵢ, Σᵢ cᵢ Σ_{j≤i} cⱼ = (T² + Q) ÷ 2 for every kill order. [computed by hand: the sum over ordered pairs i ≥ j] So the score assumes each creature's damage and Health are in the same ratio; when they are not, the kill order matters and the score does not see it. That is a statement the SIM can test directly. [opinion]

## 9. Engineering practice

- **Pure functions shared with the game.** Already the project's rule (book/sim-brief.md:46-47; .claude/rules/ruler.md). Keep it. The new engine is one function: (state, action, random source) → (new state, events). No module-level mutable state. [opinion]
- **Seeded and addressed randomness** (3.3); the seed, the rules version and the policy are part of every result (P4). [opinion]
- **Dice are rolled, not sampled from odds.** The frozen SIM draws a Tier from `calc.mjs tierProbs` with one uniform number (turn.mjs:94, engine.mjs:247) and a Critical from a second (engine.mjs:352). Its `--check` then compares the simulation "against the exact dice math (calc.mjs)" (spec.mjs:9): the same function on both sides, so an error in calc.mjs passes. The new engine rolls faces; `tierProbs` becomes the independent check (V1). [read + opinion]
- **Property-based tests** (QuickCheck's idea; fast-check is the usual JavaScript library) and **mutation testing** (Stryker for JavaScript). [lead: named from memory, no page opened this session] Differential testing of two implementations is the old "pseudo-oracle" approach. [lead: search summary of a 2011 UMass report]
- **Golden fights:** stored logs that must replay identically; a rule change updates them on purpose, with the diff read by a person, as `--update tNN` already works for the Foundry tests. [opinion]
- **Invariants for V5** [opinion]: Health between 0 and maximum; AP spent never above AP held; no Action by a creature that is Down or dead; at most 3 Strikes a turn; a Frequency never exceeded; damage dealt = Health lost + Guard absorbed + damage past 0, to the point; every condition has an end; no two creatures in a square; every move's cost matches `gridrules.stepCost`; the log replays to the same final state.

### What I ran

- `dicecheck.mjs`: a roller written from book/rules-src/01-roll.md (lines 14-16, 26, 35-37, 41, 75-86) against `calc.mjs tierProbs` and `critProb`; 8 cells (normal, Boons, Banes, the 4 cap, Favored, Doomed, Doomed with a Boon), 1,500,000 rolls each. All 32 comparisons within \|z\| 1.98. Example: +2 against DC 13: 27.78 / 45.49 / 26.74, Critical 4.48%; Favored 6.94 / 40.51 / 52.55, Critical 13.10%; Doomed 56.71 / 36.65 / 6.63. [computed] So `tierProbs` matches the book on these cells; 8 cells is a spot check, not V1.
- `toy.mjs`, `power.mjs`, `oldsim.mjs`: sections 3 and 4. `oldsim.mjs` imports `book/ruler/spec.mjs`, sets `RULES_BOOK`, and calls `fight()` with and without `streams`.
- `node book/ruler/spec.mjs --check` prints "ok"; `node book/ruler/test.mjs` prints "ALL PASSED (62 live Stage 0 cards + Playtest Analyzer)". [computed] The second passes while the analyzer is known to read 0% from saved records, so that test does not cover the path that fails.

## 10. The existing code: reusable and risky

### Reusable

- `foundry/twod12/module/calc.mjs`: `tierProbs`, `critProb`, `tierOf`, `keepThree`, `bbCount`, `bbResolve`, `saveTurned`. Exact enumeration, checked above on 8 cells. Use as the oracle of V1 and inside the ruler. [read + computed]
- `foundry/twod12/module/roundrules.mjs`: small pure functions (`turnAP`, `regainAP`, `atWillRepeat`, `encounterScore`, `ticksRemoved`, `minionState`, `flankBoons`, `coverMods`, `rangeBanes`, `proneMods`). `explodingDie(rollFace, sides)` takes its roller as an argument (line 268): the right shape for addressed randomness. [read]
- `foundry/twod12/module/gridrules.mjs`: `gridDistance`, `stepCost`, `coverLevel`, `emanationSquares`, `burstSquares`, `collisionDamage`: pure, 51 lines, test t247. [read]
- From the frozen SIM, as ideas and small files: the engine / policy split (policy.mjs); the event log with `ch` state changes and the viewer that "knows no rule"; `logreader.mjs` (reads real fights; needed for R2 and R3); `enclog.mjs` (a SIM fight in the table's format); the text map format; the `streams` idea; `outAtOnce` and its lesson. [read: sim/README.md]

### Risky

- **`RULES` is one mutable global with about 40 switches**, read 62 times in engine.mjs, turn.mjs and map.mjs, set by `Object.assign(S.RULES, ...)` (run.mjs:33). Two rule sets cannot run side by side in one process without mutating it between fights; a paired comparison of two rules depends on remembering to restore it. [read; count by grep]
- **`roundrules.mjs` holds live and retired rules side by side:** `ESC_MAX_R = 3`, `escalationStart`, `atWillBanes`, `unusedApGuard`, `givesMomentum` (lines 26-49) next to the 1-to-6 ladder and `atWillRepeat`. The sim README says the frozen SIM "calls roundrules.mjs atWillBanes, left as it was". A new engine can import the old name by mistake and nothing fails. [read: roundrules.mjs:26-49, sim/README.md:183]
- **Three copies of the d12:** `calc.mjs chain` (enumeration), `core.mjs rollDice` (its own loop, core.mjs:88-92), `roundrules.explodingDie`. The README's "it has no copy of them" is not true for the dice. [read]
- **Truncations inside the exact math:** `chain(6)` for two dice and `chain(2)` for three ("a third 12 in a row is 1 in 1,728", calc.mjs:143). At depth 2 a die that would explode a third time is counted as 12: 3 dice × 1/1,728 = about 0.17% of Favored and Doomed rolls carry a total that is at most a few points low. The sums still equal 1 and the Tier is almost never affected (those totals are already far above any DC), but it is an approximation inside the function that will be called exact. [read + computed: 3 ÷ 1,728]
- **`weaponAvg` and `weaponDieAvg` (calc.mjs:157-168) average a weapon die as (sides + 1) ÷ 2**, with no half point for an exploding die, while `avgFormula` (line 7) adds it for dice written with "!". The book says "A weapon's die explodes" (book/rules-src/15-gear.md:13). If the system's weapon data stores a bare "d4", Foundry's shown averages are 0.5 a die low. I did not check how the system rolls weapon dice; the ruler does not use these two functions (it reads Chapter 15 itself, core/weapons.mjs). [read; the consequence is unverified]
- **Cover exists twice in the system:** gridrules.mjs:4-5 says the system's own `cover.mjs` and `template.mjs` "still do this with the canvas". The SIM would validate `gridrules.coverLevel` while the table plays `cover.mjs`. The insets (0.04 and 0.02) are tuning numbers. [read]
- **The frozen SIM's class files are a hand copy of the cards** (`rework/*-r1.txt`, edited by `stage0lib.mjs` "by editing their text", README.md:177). The new SIM must read `book/cards/*.json` as the ruler does, or a third copy of every card exists. [read]
- **The open field draws Cover "by chance per shot"** and its movement choices live inside the engine (README.md:16, 139). Neither belongs in a new engine. [read]
- **`maxRounds = 12`** (engine.mjs:74, 503): a fight that reaches the cap is neither won nor lost; how it is counted in `lost` and `won` must be explicit, or long fights are censored without notice. [read; the effect not measured]
- **The frozen SIM has no working regression gate.** Its README and `.claude/rules/ruler.md` say the gate is the committed `report.md`; that file is now in `archive/ruler-old/legacy-2026-11/` with `maps.md`, `policies.md`, `areas.md`, `playtest-4-sim.md`, `stage0.md`. `--check` prints "ok" but only compares dice math. The README itself says its reports "would move if rerun". My rerun of "4 Standards (normal)" gave 21% of Health lost where the README reports 14%. [read + computed; the two numbers differ in rules and possibly in settings, so this shows drift, not a specific bug]

## 11. Errors and contradictions found

1. `book/ruler/encounter-score/mc.py:14-18`: the comment says an enemy swing averages "about mean"; the code averages 0.78 × mean (0.43 × 0.80 + 0.22 × 1.98 = 0.780; 400,000 draws: 0.7798). A "Standard, 17 a turn" in that model deals about 13.3. The comment also says "mean*.75" and "mean*1.9" where the code has 0.80 and 1.98. `cmp.py` fits a free scale, which hides it; bestiary-design.md:898 records a "×0.82" scale confusion from the same day. Every absolute number quoted from this model (the "±14", "4 Standards: 47% and 68%") is on that scale. [computed]
2. `mc.py:2`: "about 17.8 a turn"; the Tier table gives 3 × 6.075 = 18.2. [computed] Its PC Tier odds (.45 / .33 / .22) are stated, not derived; +2 against Defense 13 is 27.8 / 45.5 / 26.7 on a normal roll and 56.7 / 36.7 / 6.6 Doomed. [computed] I could not find which Defense and Modifier give .45 / .33 / .22.
3. `foundry/twod12/module/roundrules.mjs:60` comment: "to the nearest whole number, a half down" and "3 Standards 37 for 37.5"; line 61's code and its own comment round 37.5 to 38, as the book does (book/rules-src/14-bestiary.md:21, 26). Line 52 says "about 37 the normal fight"; the book says 38. Stale comments. [read]
4. `roundrules.mjs:64, 75`: a Minion past one a PC "counts half its CV"; the book says "each further Minion counts 0.15" (14-bestiary.md:12). The same for CV 30; different for a Minion of another CV, which the CLI accepts (`40m`, book/ruler/README.md:16). The rule is ambiguous in the book for that case. [read]
5. `roundrules.mjs:71`: a bare CV of exactly 30 is taken as a Minion. A non-Minion creature built at CV 30 would be discounted. [read]
6. `book/ruler/sim/core.mjs:4`: the stand-ins `globalThis.game`, `globalThis.CONFIG` and `globalThis.Hooks` sit after a `//` on the same line, so they are comment text and never run. The SIM runs without them today; a path that needs them would throw. [read]
7. `book/ruler/sim/README.md:84, 35` and `.claude/rules/ruler.md`: "The gate is the committed report.md"; "the reports must come out unchanged". No `report.md` is in `book/ruler/`; it is archived (section 10). The rule cannot be followed as written. [read]
8. `book/ruler/sim/README.md:128-135`: conclusions drawn from 300 fights a cell ("inside the noise", "within 1 point", "up to 4 points") without intervals; at that count a difference under about 3.4 points (SD 21) is unresolved. [computed]
9. `book/ruler/sim/README.md:88`: "The engine imports the rules from the Foundry system; it has no copy of them" against `core.mjs:88-92` (its own exploding d12 and keep-two logic) and `tables.mjs` (a frozen copy, which the README does state). [read]
10. `book/bestiary-design.md:867`: "eight fights can't tell the versions apart" is right; "That is the dice, not the formula" is not shown by eight fights: the same data cannot separate dice from a line-up effect either. [opinion on a read line]

## 12. What I could not settle

- The 11 fights' own numbers: I used the summary given (53 against 52, a 15 point miss) and did not rebuild the list. The residual SD of 19 is derived from the 15, assuming normal errors.
- Whether the table's swings are as wide as the SIM's. Three repeats of one line-up (45, 57, 100) are not enough; 11 fights have 23% power against a spread wrong by half (section 4).
- The ρ a full engine with search policies will reach. The toy says 0.94 to 0.98 for card changes, the frozen SIM 0.72 to 0.78 for a Health change. Gate V10 measures it on the real thing.
- The cost of rollout policies in this rules set (legal turns per choice); it decides whether P3 is minutes or hours.
- Whether Foundry rolls weapon dice as exploding and how `calc.mjs weaponAvg` is shown; whether `cover.mjs` and `gridrules.coverLevel` agree. Both are differential tests to write, not read here.
- Sources not opened: Salmon et al. 2011; Gneiting et al. 2007; Saltelli and Annoni 2010; Jaffe et al. 2012 (server error); Pfau et al. 2020; the mulberry32 test reports; Benjamini-Hochberg, QuickCheck, fast-check, Stryker, Morris screening (named from memory). Marked [lead] where used.
- No published validation of any tabletop combat simulator against recorded play was found; three searches do not prove there is none.

## Sources opened

- Sargent, "Verification and Validation of Simulation Models", WSC 2005: https://www.informs-sim.org/wsc05papers/014.pdf
- Law, "How to Build Valid and Credible Simulation Models", WSC 2019: https://www.informs-sim.org/wsc19papers/146.pdf
- L'Ecuyer, Munger, Oreshkin, Simard, "Random numbers for parallel computers", GERAD G-2015-35: https://www.gerad.ca/papers/G-2015-35.pdf
- Zook, Harrison, Riedl, "Monte-Carlo Tree Search for Simulation-based Strategy Analysis" (2019): https://ar5iv.labs.arxiv.org/html/1908.01423
- Kumar et al., "Problems with Shapley-value-based explanations as feature importance measures" (2020), abstract: https://arxiv.org/abs/2002.11097
- Talts et al., "Validating Bayesian Inference Algorithms with Simulation-Based Calibration" (2018), abstract: https://arxiv.org/abs/1804.06788
- Raunak and Olsen, "Metamorphic Testing on the Continuum of Verification and Validation of Simulation Models" (2021), abstract page: https://www.nist.gov/publications/metamorphic-testing-continuum-verification-and-validation-simulation-models
- EN World, "Monte Carlo versus 'The Math'" (2009): https://www.enworld.org/goto/post?id=4983364
- Trekiros, battleSim README: https://github.com/Trekiros/battleSim
- The three PDFs were read as extracted text; the web pages through a fetch tool that returns a summary with short quotes, so a quoted phrase from a page is the tool's quote, not my own reading of the page.
