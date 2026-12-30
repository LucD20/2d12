# 9. Foundry, tools and tests

Run at 19bb8506. All 36 red tests were rerun and diffed.

## 1. Verdict
| Piece | Verdict |
|---|---|
| 36 red tests | 25 follow the new content; 11 touch a real gap or a broken script |
| Gemini's test edits | Mostly fair; t260 and t297 aren't |
| `foundry/deprecated/` | Keep: a re-dump, nothing live reads it |
| `config.mjs` | Trait words match the book; fix F3, F4 |
| 21 new spells without Foundry data | Rework before a release: learnable now, half built |

Book build: `unresolved refs: 0`. Path alarm: green. Lint: 0 errors, 8 warnings.

## 2. Findings, worst first

**F1 (breaks play). The 21 new spells reach players half built.** From Hoarfrost to Mirror Flicker, none has a `foundry` block, yet t607 lists them as spells to learn. I cast each through the test kit:
- **Hoarfrost:** no Tier has damage data, so there is no Damage button.
- **Spell Snag:** always rolls against 13. `computeDC` returns the base DC for `vs: "action"`; only Break Free sets a real one (`actions.mjs:901`). Tier 2 always applies Dazed 1, Tier 1 always Riled 1; the card gives them only "if it has no roll and no Save".
- **Arc Lightning, Grave Toll, False Omen:** the Overreach line is missing from the Foundry card.
- **Rime Barrier, Veil Wall:** no area (`areaOf` returns null for "Wall N").
- **Flash Flood, Briar Snare, Slipstream:** area data has `keep: false`, so no lasting Zone.
- **Stone Aegis, Spell Snag, Death's Reprieve, Mirror Flicker:** no `trigger`, so never offered.
- **False Omen:** its damage isn't Phantom.

**F2 (wrong). Foundry no longer does what the new card says:**

| Card | Text now | Foundry does | Needs |
|---|---|---|---|
| Crooked Step T1/T2 | take [R] 1d6! Ps or fall Prone | asks for 1 more AP (`TOLL`, party1-playtest.mjs) | Extension: a toll paid in damage |
| Frays of Sleep T1 | Hindered 1 and 1 Bane on all Rolls, 2 rounds | Hindered 1 chip with no duration; no Bane, though its note claims one | Data |
| Borrowed Pace T1 | target falls Prone *whenever* an enemy's Action makes you Prone | **breaks play:** Tier 1 now holds two `@Condition[prone]` chips (t632), which `actions.mjs:2157` applies at once, so a failed Save knocks the target Prone (read in the code, not cast). The copy also answers any source | Chip: data (`sub`). Source: check the facts |
| Mind Needle, Strained | "against you and your allies' Actions" | excludes you (`not user:is:origin`) | Data |
| Weapon Infusion (Thrown) | loses [Melee], gains [Ranged] | no trait change | Data |
| Cinder Mantle | Resistance no longer tied to the Guard | still ends with the Guard (`content.mjs:760`) | Data |
| Heat Shimmer | "don't leave their square" | any [Move] Action counts as moving, so Stand isn't burned | Extension: a per-Action "left square" fact |
| Opportunity Attack | "you threaten"; no [Mod] | plain Basic Attack, [Mod] included; trigger only `user:enemy` | Extension: `self:threatens` has no trigger point |
| Thrill of the Kill | damaged "since the start of your most recent turn" | whole combat (`hurtBy`, damage.mjs:176) | Extension |
| Unchecked Power | a new Escalation hook | text only, no rule | Extension, probably |

The "spends AP on an Action on their turn" text is **Heat Shimmer's**, not Heat Haze's. Its AP and own-turn parts work.

**F3 (wrong). `environment` is wired in one place of five.** `config.mjs` has it; `calc.mjs:35`, `fxrules.mjs:358`, `fxsheet.mjs:44` and `inline.mjs:254` don't. Tried: 3 Environment Banes count 3 (3 Field Banes count 2), and `normRule` erases the name. Fix: add it to those four lists.

**F4 (wrong). No creature has Dismiss.** `config.mjs` puts it in the HUD groups, but the card has no `foundry.basic`, so it is an ordinary compendium Action. Fix in `basic-actions.json`: `"foundry": { "basic": "dismiss", "automation": "bronze", "img": "icons/svg/cancel.svg" }`, then `gen-basic.mjs`. Tried: the false lines of t159, t164 and t177 turn true; only counts are left.

**F5 (wrong). "Replacing an area" (`03-movement.md:491`) is general now**, but only Burning Ground has `originPlacesAgain`. Heat Shimmer, Fault Line and Cinder Stride's Trail don't. Data.

**F6 (unclear). Two texts for one card.** Party 1's cards live in the book JSON and in `party1-playtest.mjs`, and they differ:
- Stonebind Grit's Overcast: book "a second creature", Foundry "a second enemy".
- Fault Line: Foundry keeps [Focus], the book dropped it.
- Borrowed Pace: "can" against "may"; Tier 3's parenthesis is missing in Foundry.

## 3. The red tests

**Follow the change (25):**
- New counts, lists, traits or tags: t100, t146, t177*, t226, t241, t259, t261, t440, t443, t489, t503, t514, t528, t599, t607.
- Changed cards: t364, t365, t381, t432 (Stone Blood 1R), t642 (Surge 2 to 1).
- t524: Opportunity Attack without Stand. t582: Vicious Swing lost its Guard line. `target:guard` needs another fixture.
- t501: the same removal. t634: Blood Bloom's Overcast costs 1.
- t785: Cinder Stride is Alteration now. With `schools: { alteration: 3 }` it passes (tried).

*t177 also shows F4.

**Real gap or broken script (11):**
- t159, t164: F4.
- t632: Borrowed Pace. t640: Frays lost Exhausted; settle its data first.
- t586: Stand left on purpose, but its trigger still lacks "threaten".
- t506, t509, t540, t710: Shimmering Heat. t509: swap the last two terms of its `when` (`"user:is:self", "self:own-turn"`; tried, passes). t506: update its words table. t540 and t710 must make the creature act on its own turn (t710 tried, passes).
- t99: reads Bloodlust's old `settings` from the deprecated dump; its rules are intact in `rules[]`. Fix the script.
- t637: four checks. n864 (Frays, F2); n898 (Crooked Step's wording); n945-hud-card and n945-overcast-tier (Surge 2 to 1). Update `tested-by-code.md` too.

## 4. Gemini's test edits (all in e010da57)

| Test | Judgment |
|---|---|
| t111, t112, t129, t185, t189, t243, t255, t257, t269, t272, t274, t293, t310, t154 | Fair: another live card, or a count |
| **t260** | **Accepted a failure.** Parity went from 108 of 110 to 120 of 126; the expected file now lists Overreach missing on three spells, and Spell Snag's label |
| **t297** | **Empty.** It checks that `convertEffects` output includes "Interact" and "Reload", words already in the input. |
| t295, t296 | Kneel's three lines, Courage's Aura size and Brace's zone deleted, not replaced |
| t356 | The `perceivedShift` check on Called-Out became "is removed"; t355 and t732 still use that field |

## 5. Deprecated compendium
- `dump-deprecated.mjs` rewrote old JSON in today's schema (`settings` to `rules[]`): that is most of the 7,000 lines. `npcs.json` is the Bandit Thug redone; `weapons.json` gained the Dagger.
- Lost: the six Arts, and five effects (Kindle, Reveal, Brace, Courage, Courage (ignore Daunted)). Called-Out, Find the Gap and Keep Low left `content.mjs`. The Arts' text is in `set-aside/class-arts.md`; their data is only in git.
- Foundry loads nothing from there. t99 reads the files.

## 6. What reaches Foundry
- **In:** all of `spells.json`, Unchecked Power (text), Party 1's cards.
- **Not in:** the 13 combat Talents, the 14 out-of-combat spells (`load.mjs` FOUNDRY_STRUCTURE lists neither file), Cutting Feint, Iron Grit, Fundamentals, Battle Rhythm, Elemental Surge, Coven's Due. Classes give nothing at level 2.

**The five parser items:**
1. **Wall:** extension (area shape, placing, Zone, breaking).
2. **Overreach:** the line is a small parser and card-model change. The switch and the unreduced cost are an extension.
3. **Repeatable stretch:** small extension; `magic.mjs:68` drops `each`, so Foundry also prints "+1 Surge" without "each". School stretches already repeat: copy that.
4. **Hoarfrost:** data can give the base damage and a button for the other. Choosing by itself is an extension.
5. **Spell Snag:** `vsKey` already reads "Action DC". Missing: the held spell's Modifier. Extension.

**Missing from that list:** F2 to F5; Phantom damage; the four Reactions' triggers; lasting Zones for the Sustained areas; conditional conditions (Spell Snag); Illusion's Boon and Bane; [Spellweave] replacing; [Unbound]; the cards not in Foundry.

## 7. Ruler
`turn.mjs` stops at Rime Strike. **34 cards need reading:**
- Words changed (13): Rime Strike, Thrill of the Kill, Burning Ground, Cinder Stride, Opportunity Attack, Mind Needle, Crooked Step, Borrowed Pace, Frays of Sleep, Fault Line, Stonebind Grit, Heat Shimmer, Weapon Infusion.
- Never read (21): Dismiss, Unchecked Power, and 19 of the 21 new spells.
- Hoarfrost also errors: its "(or ...)" damage can't be parsed.

## 8. Book tools
All three changes are correct. `build_rules.py` has `config.mjs`'s new traits; `cards.py` draws Overreach and "each"; `rules_tools.py` exempts only Out-of-Combat spells from the Frequency check, and they print a casting time instead.

## 9. Work list, in order
1. Dismiss (F4), `environment` (F3).
2. Data fixes in F2 and F5; the order of Shimmering Heat's `when`.
3. Align the double texts (F6).
4. Draw the Overreach line and "each"; restore t260's expectation to no missing Overreach.
5. New spells: `foundry: false` until built, or build them in batches.
6. Repair t99, t506, t540, t582, t586, t632, t634, t640, t710, t785, t297 and the four checks of t637.
7. Rebuild the packs, read each remaining diff, then `--update` by name. A blanket `--update` would hide F2.
8. Reread the Ruler's 34 cards.
9. Ask Lucas about the extensions; then bump the version (0.1.29 is released).

## 10. Questions for Lucas
1. Hide the 21 spells from Foundry until built? *Recommended: yes.*
2. Which extensions first? *Recommended: Crooked Step's toll and Opportunity Attack (Party 1 uses them), then Overreach, then Wall.*
3. Should Stand burn in Heat Shimmer? The words say yes.

## 11. Unsure
- Borrowed Pace's cap "without this spell's bonus": the cap reads the caster's Speed; I didn't test whether the +1 is in it.

## 12. Not checked
Foundry itself, the gallery, both looks, prices.
