# Checklist triage (proposal, 2026-12-16, at v0.0.805)

A proposal only: `to-test.md`, the recipes and the code are untouched. All 97 tests of `to-test.md` are sorted into one bucket each.

| Bucket | Tests | What Lucas does |
|---|---|---|
| KEEP-NOW | 11 | Three short sittings (A, B, C below) |
| AUTOMATE | 35 | Nothing: Run open auto (2 have a recipe today, 33 need one) |
| PLAYTEST | 42 | Nothing now: watch them when that creature acts |
| RETIRE | 9 | Nothing: deleted from the list |
| Total | 97 | |

Of the 35 AUTOMATE tests: 2 have a recipe, 25 are easy (13 of them "easy*") and 8 are hard.

## KEEP-NOW (11)

- `n802-leftover` (v0.0.804) — Rev 2 fix of Lucas's report (rings left on the map); only an eye on the map can judge. Absorbs auto-checklist and auto-recipes-795 (same click).
- `n802-npc-basic` (v0.0.805) — Rev 3, the fix reported twice (v0.0.803/804) and today's rule (Fists' own Tiers); needs the new world. Also easy to automate later (card model).
- `n802-itemsheet` (v0.0.802) — Pure look: glass title bar, no frame, light-mode tab bar (v0.0.802).
- `chain-card` (v0.0.783) — The chain card's look; v0.0.783 says "Not tried in Foundry". One Tumble shows it.
- `chain-save` (v0.0.785) — The Save chain card (mockup B, v0.0.785) was never seen in Foundry; look and order of rows.
- `batch-1-editors-and-dmgwin` (v0.0.776) — Look: light-mode contrast, hotbar scrim, disabled buttons. Has a Stage recipe (one click sets it up).
- `batch-3-ergonomics-and-css` (v0.0.778) — Look: Target Glance, strips, drawer, narrow sheets. Has a Stage recipe.
- `batch-a-ui-stability` (v0.0.773) — Look: buffed stats green, popovers, chrome not overlapping. Has a Stage recipe.
- `rx7d-editor` (v0.0.774) — The Reaction section's listing look and sentence; same window as rx7d-light. Has a Stage recipe. Its "offer at 3, not 4" half can wait for play.
- `rx7d-light` (v0.0.774) — Pure look in the light theme. Has a Stage recipe.
- `slowed-squares` (v0.0.765) — Reported broken twice (v0.0.763, v0.0.765: "Still nothing happened"), no pass since; the struck-squares look and the "regain" trace need Lucas.

## AUTOMATE (35)

Judged from `checkrecipes.mjs` and `checkauto.mjs`:

- **easy**: helpers that exist (spawn, give, madeEffect, put, moveTo, startCombat, cardModel, statBreakdowns, the chip Check window, the damage card's Apply).
- **easy\***: one new shared helper first: open an Action's roll or Save window as the selected token and read its rows (today only the chip window has it: `openChip`). It serves 13 tests.
- **hard**: a multi-step flow must be driven (a chain, casts across turns, an editor typed into, a scene built).

- `p1b-card` (v0.0.804) — has recipe (auto, checkrecipes.mjs; fixed v0.0.801). Passes by Run open auto.
- `p1b-doomed` (v0.0.804) — has recipe (auto, checkrecipes.mjs; fixed v0.0.801). Passes by Run open auto.
- `ch1-save-two-attr` (v0.0.797) — hard: needs a made Action and the Save flow with the Attribute pick (v0.0.799 left it by hand for this reason).
- `armor-almain` (v0.0.793) — easy*: two tokens placed with moveTo, the Strike's roll window rows read (flank Boon, Almain Rivet Bane).
- `armor-foot-combat` (v0.0.793) — easy*: give armor, read Grab's Requirements refusal and the Shove window's row.
- `rules-climb-athletics` (v0.0.792) — easy*: set Athletics 2, open Climb's roll window, read its title, bonus and the Stiff Bane; armor off, no Bane.
- `rules-climb-favored` (v0.0.791) — easy*: give the Feature, read Favored in the roll window; the Rules tab's two sentences from the sheet DOM. "Controls save" left out.
- `rules-fists-basic` (v0.0.790) — easy: cardModel / weapon choices of the Basic Attack with empty hands and with a sword; no Fists Action in the items.
- `rules-harrying` (v0.0.790) — easy: cardModel reads Power vs. Instinct DC and the two damage lines; the per-line Resist/Weak as halfApply does (damage card).
- `p2-surge` (v0.0.772) — hard: the starting Surge in 3 armors is easy (startCombat, read Surge); the spell costs need casts across turns.
- `chain-gone` (v0.0.783) — hard: a running chain's windows must be driven in sequence and a token deleted between; logic is in t535/t536.
- `chain-closed` (v0.0.783) — hard: same chain driver, plus close / Roll / Skip / Stop buttons on the card.
- `p1-shake-off` (v0.0.771) — easy*: hand-made Effect (madeEffect, when action:name:shake-off), read the Save window's rows; t527 holds the logic.
- `p1-renamed-grab` (v0.0.771) — easy*: rename the item, hand-made Effect, read the roll window's Bane.
- `p1-slug` (v0.0.771) — easy*: read the Rules name field, rename, read the Boon; clear the field, read again.
- `log-map` (v0.0.773) — hard: needs a wall, a Tile and a Region made and a combat ended, then the JSON read; doable, long. Has a Stage recipe.
- `ai-hints-rolls` (v0.0.768) — hard: three windows and two cards opened and scanned for the gone strings; "no empty gap" stays a look.
- `ai-hints-gone` (v0.0.761) — easy: the Stage recipe already opens the sheets; add a scan for the gone strings. "No empty box" stays a look.
- `card-line-any` (v0.0.767) — easy for (1): cardModel of Smite and Basic Attack after the rule's edit (t357 already checks Smite). Drop (2): a once-a-world switch from v0.0.766.
- `rx7d-code` (v0.0.774) — hard: typing in the code view and reading its message; the sentence after Save is easy.
- `stack-own-durations` (v0.0.779) — easy: as the stack-* recipes (put twice, instancesOf, which one applies, Boons on a roll). The faint look is seen in audit-faint-disc.
- `stack-resist-timers` (v0.0.779) — easy: madeEffect Resistance 3 for 1 round, damage applied as halfApply does, combat.nextRound, again.
- `stack-two-auras` (v0.0.779) — hard: two auras and a walk-away through the aura refresh; "nothing flickers" can't be asserted (unsure it is worth it).
- `stack-prone-twice` (v0.0.779) — easy: Prone put twice, one instance; Stand used, none.
- `audit-renew` (v0.0.781) — easy: put, next turn, put again, read one instance and its remaining duration.
- `audit-speed-order` (v0.0.781) — easy: madeEffect +2 Speed, Hindered, statBreakdowns (as stack-bulky-penalty).
- `audit-token-number` (v0.0.781) — easy*: two goblins, read the Ranged Strike window's "Engaged with Goblin Sneak (2)" chip.
- `armor-gothic` (v0.0.793) — easy*: give armor, Prone, read Doomed in both roll windows; standing, none.
- `armor-hauberk-corslet` (v0.0.793) — easy*: give armor, read Grab / Break Free / Trip windows' rows.
- `armor-lancer` (v0.0.793) — easy: give armor, compare the Charge's Speed (basicSpeed) with the Advance's.
- `armor-coat-of-plates` (v0.0.793) — easy*: give armor, read Feint's and Tumble's windows (2 Banes).
- `armor-gambeson` (v0.0.793) — easy*: give armor and a Lingering, read Shake Off's Save rows and another Save's.
- `armor-reivers-jack` (v0.0.793) — easy*: give armor, read the Stealth window's n/a line and the Seek window's Bane.
- `names-prone-words` (v0.0.780) — easy: strings: the Prone Effect's description, rule sentences and the Save card row scanned for "(Field)" and no "Field Bane".
- `living-stone-ground` (v0.0.788) — easy: put the Effect, statBreakdowns walking / flying (token movementAction) / in Heavy armor.

## PLAYTEST (42)

"Stays" = already in that group. The others move out of "Now" (or change group).

- `armor-cuir-bouilli` (v0.0.793) — Playtest: Sylwen — a movement area and a drag; seen on the map.
- `armor-milanese` (v0.0.793) — Playtest: Aveline — a drag through her space; seen on the map.
- `rules-one-square` (v0.0.792) — Playtest: Sylwen — a drag's cost and area.
- `rules-climb-cost` (v0.0.791) — Playtest: Sylwen — the ruler's count while dragging.
- `merge-ot-zone` (v0.0.786) — Playtest: Ragde — a placed Zone and what Sight says; seen when he casts Heat Shimmer.
- `chain-order` (v0.0.783) — Playtest: Tobin — needs a player's client next to the GM's.
- `chain-begin` (v0.0.783) — Playtest: Tobin — needs the player logged in; one chain run shows it.
- `chain-gm` (v0.0.783) — Playtest: Tobin — the same run with the player out.
- `chain-stop` (v0.0.783) — Playtest: Tobin — a Tier 1 comes by itself in a few chains.
- `chain-begin-stack` (v0.0.783) — Playtest: GM — the Begin button is seen at every encounter start and Reaction stack. Its Do names the wrong owners (see Unsure).
- `batch-2-audio-and-feedback` (v0.0.777) — Playtest: GM — sound and feel; noticed (or not) during any fight.
- `batch-a-pixi-stability` (v0.0.773) — Playtest: Aveline — camera and token drift on a two-pool Smite; seen in play.
- `batch-b-motion-perf` (v0.0.773) — Playtest: GM — smooth pan, the chime; feel during a fight.
- `merge-rollanim-wait` (v0.0.773) — Playtest: GM — parked: only with the Roll animation on (off by default since v0.0.763). Unsure it is still wanted.
- `rx7b-load` (v0.0.771) — Playtest: Aveline — Shield of Faith offered and halving, seen whenever her mark hits an ally. Has a Stage recipe.
- `rx7b-guard` (v0.0.771) — Playtest: Durgan — no offer when Guard takes it all. Has a Stage recipe.
- `last-gasp` (v0.0.775) — Playtest: Grave Wisp — the order (damage, Down, Dying Flare, Evade) is seen when a wisp falls. Takes last-gasp-play's place.
- `audit-faint-disc` (v0.0.781) — Playtest: Goblin Sneak — one disc showing 2, and the faint chip's look (also covers stack-own-durations' look).
- `chain-log` (v0.0.783) — Playtest: Tobin (from Aveline) — read the Encounter Log after the chain sitting.
- `rx7c-push` (v0.0.772) — Playtest: Aveline — stays.
- `rx7b-shield-wall` (v0.0.771) — Playtest: Aveline — stays (Durnik Hearthguard has Shield Wall without dragging it).
- `rx7b-judge` (v0.0.771) — Playtest: Aveline — stays.
- `smite-light` (v0.0.769) — Playtest: Aveline — stays; the light is a look.
- `chain-one` (v0.0.783) — Playtest: Durgan — stays.
- `loh-line-distance` (v0.0.776) — Playtest: Durgan — stays.
- `rx7b-rebuke` (v0.0.771) — Playtest: Durgan — stays.
- `rx7b-rooted` (v0.0.771) — Playtest: Durgan — stays (Durnik Hearthguard has Rooted Line without dragging it).
- `fx6-vtabs-ink` (v0.0.769) — Playtest: Durgan — stays.
- `dsn-effects-wait` (v0.0.756) — Playtest: Kaela — parked: only with Dice So Nice on (off by default since v0.0.766). Unsure it is still wanted.
- `unburnt` (v0.0.756) — Playtest: Kaela — stays.
- `cinder-mantle` (v0.0.756) — Playtest: Kaela — stays (two numbers on a cast).
- `burning-ground` (v0.0.750) — Playtest: Kaela — stays.
- `armor-arming-doublet` (v0.0.804) — Playtest: Sylwen — stays; Rev 2 fix (v0.0.804), so first in her sitting. The line's text is easy to automate; the click is not.
- `rx7b-unbound` (v0.0.771) — Playtest: Sylwen — stays.
- `rx7b-shriek` (v0.0.771) — Playtest: Goblin Sneak — stays.
- `rx7b-backhand` (v0.0.771) — Playtest: Ogre Chieftain — stays.
- `fix-living-stone-gate` (v0.0.787) — Playtest: Ragde — stays.
- `you-too-zone` (v0.0.789) — Playtest: Ragde — stays.
- `heat-shimmer-damage` (v0.0.788) — Playtest: Ragde — stays.
- `chain-save-crit` (v0.0.785) — Playtest: GM — stays; the second half of chain-save's setup.
- `ai-enclog` (v0.0.760) — Playtest: GM — stays; read when a fight ends.
- `fx5-zone-light` (v0.0.750) — Playtest: GM — stays (once).

## RETIRE (9)

- `auto-recipes-795` (v0.0.796) — Its Expect ("only merge-party1-open and stack-bulky-penalty run") is false since v0.0.799 (9 more recipes run); the rest is n802-leftover.
- `auto-checklist` (v0.0.782) — Run open auto was rewritten v0.0.795-804; n802-leftover is the same click, and Stage / Clean are used by every staged test above. Unsure (see below).
- `rules-npc-fists` (v0.0.790) — Replaced by n802-npc-basic: v0.0.804 (always listed, Fists only) and v0.0.805 (the Fists' own Tiers) rewrote it.
- `p1-no-change` (v0.0.771) — "As before this version" (v0.0.771) has no baseline 34 versions on; t527 and t528-frozen.json hold the answers (v0.0.777).
- `rx7a-load` (v0.0.770) — Stage 7a was replaced by 7b in v0.0.771; rx7b-load has the same Do and a fuller Expect.
- `audit-charge-speed` (v0.0.781) — armor-lancer (v0.0.793) tests the same rule (Bulky off on Charge) with the real armor instead of a hand-made Effect.
- `p2-lancer-switch` (v0.0.772) — Same: armor-lancer (v0.0.793) is this Limits rule as data on the Lancer's Harness.
- `p2-stiff-slash` (v0.0.772) — Stiff on a climb is rules-climb-athletics (v0.0.792); Field Harness's Resist 2 Slash is read by stack-resist-timers.
- `last-gasp-play` (v0.0.775) — Same version and feature as last-gasp (v0.0.775), which says more; one of the two is enough.

## Sittings

KEEP-NOW, in a new world of v0.0.805 (n802-npc-basic and the chain tests need new compendium data). About 30 to 40 minutes in all.

- **Sitting A: windows only, no combat (dark, then light theme).**
  - `n802-itemsheet` (Aveline's Smite and armor), `n802-npc-basic` (the Orc Warrior's sheet and HUD, one roll).
  - Stage on `batch-a-ui-stability`, `batch-3-ergonomics-and-css`, then in the light theme `batch-1-editors-and-dmgwin`, `rx7d-editor`, `rx7d-light` (Durgan's Rebuke).
- **Sitting B: Tobin against the Goblin Sneak, Orc Warrior and Ogre Chieftain, then the four PCs against the Ogre.**
  - `chain-card` (Tobin's Tumble, three targets), then `chain-save` (the Ogre's test Save Action on Aveline, Durgan, Sylwen, Kaela).
  - If time allows, the same setup gives the playtest ones: `chain-begin`, `chain-gm`, `chain-stop`, `chain-order`, `chain-log`, `chain-save-crit`.
- **Sitting C: the Orc Warrior in a started combat, then Run open auto.**
  - `slowed-squares` (Slowed 2 from the HUD, two turns).
  - End the combat, click Run open auto and look at the map: `n802-leftover` (the run also checks `p1b-card` and `p1b-doomed`).

PLAYTEST, by scene (none blocks more work; each is watched when the creature acts):

- **Sitting D: Aveline and Durgan against the Orc Warrior and two Goblin Sneaks, combat started.**
  - Aveline: `rx7b-load`, `rx7b-judge`, `smite-light`, `batch-a-pixi-stability`, `rx7b-shield-wall`, `rx7c-push`, `armor-milanese`, `fx5-zone-light` (her half).
  - Durgan: `rx7b-guard`, `rx7b-rebuke`, `rx7b-rooted`, `loh-line-distance`, `chain-one`, `fx6-vtabs-ink`.
  - Goblin Sneak: `audit-faint-disc`, `rx7b-shriek`. GM: `chain-begin-stack`, `batch-2-audio-and-feedback`, `batch-b-motion-perf`, `ai-enclog` at the end.
- **Sitting E: Sylwen and Kaela against Grave Wisps.**
  - Sylwen: `armor-arming-doublet` first, `last-gasp`, `rx7b-unbound` (Kaela's spell on her).
  - Kaela: `unburnt`, `cinder-mantle`, `burning-ground`, `fx5-zone-light` (her half).
- **Sitting F: Sylwen alone on a map with Difficult Terrain, combat started.** `rules-climb-cost`, `rules-one-square`, `armor-cuir-bouilli`.
- **Sitting G: Ragde against a Goblin Sneak (Party 1).** `merge-ot-zone`, `heat-shimmer-damage`, `you-too-zone`, `fix-living-stone-gate`.
- **Sitting H: any PC ending its turn beside the Ogre Chieftain.** `rx7b-backhand` (fits at the end of Sitting B).
- **Parked, dice on:** `merge-rollanim-wait`, `dsn-effects-wait` (only if the Roll animation or Dice So Nice is switched back on).

## Unsure

- `auto-checklist` (RETIRE): its Run open auto half is covered, but nothing else names "Stage & Use" and Clean. If Lucas wants those two buttons checked by name, fold one line into `n802-leftover` instead of deleting.
- `merge-rollanim-wait`, `dsn-effects-wait` (PLAYTEST, parked): the code is still there (`rollanim.mjs`, `twod12.mjs` diceSoNiceOff), both are off by default; whether they are still supported is Lucas's call. If not, retire both.
- `chain-begin-stack`: its Do says "Aveline's Rebuke and Durgan's Shield Wall", but in `packs/_source/pcs` Rebuke is Durgan's and Shield Wall is only Durnik Hearthguard's. The test needs its Do rewritten whatever its bucket.
- `p2-stiff-slash` (RETIRE): its note "leave it out when it isn't a climb or a swim" reads as a question left to Lucas; if that question is still open it belongs in the rules backlog, not here.
- `rules-fists-basic`: it expects a PC's Fists Tier 3 as "1d4! + 1d4! + Modifier"; v0.0.805 changed only the NPC's Tiers (`basic.mjs forNpc`), so I took the PC's text as still right, without running it.
- `n802-npc-basic` and `armor-arming-doublet` are mechanical enough to automate; they are kept for the eye only because Lucas reported them broken this week.
- "easy*" assumes the Action roll window can be opened and read the way `openChip` does for a chip; I read the helpers, I did not write or run the new one.
- `stack-two-auras`, `ai-hints-rolls`, `log-map`, `ch1-save-two-attr`: automatable but long; leaving them by hand in a playtest group is a fair alternative.
- The changelog has v0.0.771-782 twice (two merged branches); I read both entries where a test's version fell there, and found no later rewrite of the Reactions (7b-7d), Last Gasp or the stacking rules.
