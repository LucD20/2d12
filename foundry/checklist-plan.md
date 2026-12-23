# How the Test checklist is run (2026-12-23; built in v0.0.949)

**Lucas picked "Short runs"; built in v0.0.949.** The rules in force: the head of `to-test.md`. This file is the reason and the first sort; his report of v0.0.943 the same day passed 16 of these, so the list started at 28 tests in the runs, 37 watched, 47 by code and 7 with players. He asked for a better way than 100+ tests at once. The research: `book/research/manual-testing.md`. The older sort of 97 tests, `checklist-triage.md`, was applied in v0.0.806.

## Why the list is long again

- **It fills faster than it empties.** From 2026-12-16 to v0.0.945 on 12-23, `to-test.md` got about 226 new tests and lost about 228: some 28 a day coming in (counted from the commits; a renamed test counts as new).
- **A clean-up doesn't hold.** The triage of 12-16 and his reports took the list from over 100 to 54 by 12-18. On 12-19 it was at 116.
- **He answers about 9 tests a report** (the median of the 18 reports in the backlogs that give both counts; the most was 35).
- **The tests do find faults:** in those reports 79 of 235 answers were a Fail, one in three. So the answer isn't fewer checks, it is fewer checks that need him.
- **None of the 118 runs by itself in Foundry today;** 48 have a headless test (`twod12/tools/tests/checklist`), written after v0.0.892, and the list doesn't use them.

## Short runs

1. **A run is one sitting on one setup, about ten tests,** in the order they are met. The bar shows one run ("Run 1, 3 of 8"), never the total. Stage sets the run up once.
2. **What goes in a run:** a fix of something he reported, a new thing that would stop a playtest, a look only he can judge. At most three runs wait at a time. When they are full, a new test waits outside.
3. **What he watches while he plays:** one line for each creature, with no Pass to press. It closes after a playtest where that creature acted and he reported nothing about it.
4. **What Claude checks:** numbers, lists, refusals and wording become automated tests, run before each release, and never reach his list.
5. **With players:** what needs a second client waits for a day when someone is connected.

**What it costs him:** a fault in a watched card can show up in a playtest instead of before it, and he takes the automated tests' word for the logic. Claude has to write the 28 automated tests that are missing.

## Today's 118 tests, sorted this way (Claude's reading, before the build)

| Where | Tests |
|---|---|
| Runs | 30 |
| Watched while playing | 35 |
| Automated | 46 (18 have a headless test, 28 need one) |
| With players | 7 |

- **Run 1, windows and looks, no fight (13):** `n905-spells-tab-overcast`, `n919-build-lines`, `n907-icons`, `n911-color-dark`, `n911-color-light`, `n846-light`, `n945-compendium-theme`, `n926-look-classic`, `n927-classic-rest`, `n930-classic-last`, `n929-audit-faults`, `n928-faint-labels`, `n946-class`.
- **Run 2, the HUD in one fight (10):** `n941-order-tab`, `n941-order-rows`, `n941-order-tabs`, `n941-order-classic`, `n937-dock-place`, `n866-hud`, `n945-overcast-tier`, `n876-crooked-step`, `n946-gates`, `n946-spells`.
- **Run 3, the map: areas and the ruler (7):** `n933-ah-eyes`, `n933-ah-hit`, `n931-area-height`, `n885-ruler-dt`, `n841-ruler-counts`, `n833-one-cost`, `n832-drag-queue`.
- **Watched:** `n935-guitar`, `n934-column`, `n934-classic-hit`, `n934-classic-tally`, `n932-rx-audit`, `n930-rx-report`, `n930-rx-held`, `n924-damage-icons`, `n931-area-air`, `n898-hex`, `n877-battering-charge`, `n883-lay-a-hex`, `n938-stoke-resolves`, `n939-sustained`, `n936-fundamentals`, `n864-squares`, `n869-heat-haze-cover`, `merge-ot-zone`, `heat-shimmer-damage`, `ash-acolyte`, `n890-priest`, `n899-not-one-step`, `n902-howl`, `n892-templar`, `n945-lingering`, `n880-warn-mark`, `n916-typed-card`, `n918-sent-button`, `n920-buttons-everywhere`, `last-gasp`, `fx5-zone-light`, `stack-two-auras`, `batch-b-motion-perf`, `ash-priest`, `ash-templar`.
- **Automated, a headless test exists** (some leave a look to him: read its EYES lines first)**:** `n831-cuir-terrain`, `armor-cuir-bouilli`, `log-map`, `n873-brutish-grip`, `n867-hold-the-hex`, `n879-borrowed-pace`, `n863-mind-needle-exposed`, `n863-feed-on-misery`, `n864-frays-less-damage`, `n885-ragde-notes`, `n872-heat-haze-frequency`, `n871-heat-haze-toggle`, `you-too-zone`, `n887-anoint`, `loh-line-distance`, `n880-guard-ignored`, `rx7b-shriek`, `n880-hide-combat`.
- **Automated, to write:** `n922-class-rules`, `n936-classes`, `n933-ah-wall`, `n933-ah-gm`, `n931-area-wall`, `n931-area-unseen`, `n944-hud-thrown`, `n944-hud-two-weapons`, `n938-climbing`, `n938-shield-item`, `n938-fading-twice`, `n938-dying-both-pools`, `n938-zero-ap`, `n937-overcast-cap`, `n937-surge-outside`, `n937-npc-surge`, `n937-magic-mastery`, `n937-woven`, `n936-gate-spells`, `n939-instinct`, `n939-mastery`, `n939-steady-draw`, `n939-single-gate`, `n936-weaponmaster`, `n945-hud-card`, `n916-weapon-column`, `n915-fireblood-try`, `n915-save-window`.
- **With players:** `chain-save-crit`, `n832-undo-shared`, `chain-save`, `chain-order`, `chain-begin`, `chain-gm`, `dsn-effects-wait`.

## The two ways he didn't pick

- **Runs only:** all 118 stay his, cut into about 12 runs by setup. Nothing is left to automated tests or to chance; at 9 answers a report it is about 13 reports, and the list keeps growing.
- **Play only:** no list. Each version gives him one fight and five things to watch. It costs him the least; looks, rare cards and settings would go unchecked.
