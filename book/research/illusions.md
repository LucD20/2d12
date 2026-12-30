# Illusions in tactical TTRPGs

**Asked 2026-12-28** (Lucas, while designing `Phantom Double` and considering a future `Veil Wall`, beside `10-magic.md`'s automatic spell identification): how tactical TTRPGs handle illusions, which ones do it well, the most disliked mechanics, how players like to use them, how bad players abuse them, and pitfalls/traps.

**Evidence key:** `[read]` = primary rules text opened in full; `[checked]` = discussion/article opened and read; `[lead]` = search snippet only.

## 1. How tactical TTRPGs handle illusions

- **D&D 4e `[read]`:** `Illusion` keyword has **no disbelief rule at all**; every power prints exact mechanical effects, usually vs. Will (`Mind`). *Illusory Wall* (Daily 10): blocks LoS for enemies only; Trigger when an enemy moves adjacent → `Int vs. Will` (Hit = can't cross this turn; Miss = stops blocking target's LoS and movement for the encounter). *Illusory Ambush* / *Visions of Avarice*: direct damage/pull/immobilize. **Best zero-fiat grid model; critique: less open-ended outside combat.**
- **Draw Steel `[read/lead]`:** No disbelief subsystem. *College of the Harlequin Mask* (Shadow) gives hard buffs + explicit end triggers (*I'm No Threat*: Strikes gain an edge + Disengage shift +1, ends when you harm/physically interact; *Clever Trick*: Triggered Action redirects an enemy strike to another enemy). **Cleanest modern tactical illusionist.**
- **Lancer `[lead]`:** Explicit save-on-trigger deployables. *Goblin H0R_OS II — False Idol*: Size-matched decoy (1 HP, pops on hit/damage). Before a hostile action vs. original, enemies with LoS to decoy roll SYSTEMS save; on failure they must target the decoy instead until end of next turn. **Best combat-decoy rule in print.**
- **Pathfinder 2e `[read]`:** Splits into two tracks: (1) zero-disbelief combat buffs (`Mirror Image`, `Blur`, `Illusory Disguise`) — spotless; (2) disbelief spells (`Illusory Object`, `Illusory Creature`) via `Seek`/`Interact` (Perception vs. Spell DC) or Will save. **Knowing ≠ Disbelieving:** pushed through an illusory door → you know it's fake, still can't see through until you disbelieve; even then it stays *"hazy and indistinct"* and *"may, at the GM's discretion, block vision enough to make those on the other side concealed."* *Illusory Creature* flanks, deals nonlethal mental damage, pops on hit, target recovers **half** illusory damage on disbelief (extra HP tracking). **High grid/VTT tracking friction.**
- **D&D 5e / 2024 `[read/checked]`:** `Study` action (Investigation vs. DC) or physical interaction → becomes *"faint"*. Leaves cover, triggers, blindfolds, and mimicry to DM fiat (`Tabletop Builds` `[checked]`). **Worst "Mother May I" reputation.**
- **SotDL / SotWW `[lead/read]`:** SotDL scales discerning rolls by Power gap (analogous to 2d12's `Heighten`).
- **13th Age / ICON `[lead]`:** No global disbelief rule; explicit trick/clone grid abilities.

## 2. Most disliked illusion mechanics

1. **"Mother May I" / GM fiat swing:** Huge power gap between strict and lenient GMs (`Tabletop Builds` `[checked]`, `r/dndnext` `[lead]`).
2. **Automatic / easy spell ID killing illusions on cast (2d12's exact collision with `10-magic.md`):** XGtE's `Identify a Spell` reaction lets casters spot *Major Image* on cast and shout *"It's an illusion!"* (`r/dndnext` `q9jjku` `[checked]`). Key counter-insights: knowing *Mirror Image* was cast doesn't tell you which copy is real; 3e-style ID spoofing makes lower checks misread the mimicked spell.
3. **Per-creature disbelief tracking & "GM discretion" haze:** Tracking who disbelieved, who knows without disbelieving, and whether haze grants concealment bogs down grids and VTTs (PF2e `[lead]`).
4. **Ally-shout / code-word free-disbelief chain:** Saying *"it's fake!"* or using a pre-agreed code word gives the whole party unilateral X-ray vision; forbidding warnings feels like forced metagaming (`q9jjku` `[checked]`, PF2e `[lead]`).
5. **Action-tax paradox:** Either enemies never spend actions checking (illusions unbeatable) or enemies waste turns poking real *Walls of Stone* (PF2e `[lead]`).
6. **Casters disbelieving their own illusions:** Notorious PF2e RAW quirk (`[lead]`).

## 3. How players like to use illusions

- Splitting the map / fake cover to redirect enemies or block ranged LoS for a round.
- Decoys and attack redirection (`False Idol`, `Mirror Image`, fake casters) to eat enemy tempo.
- Flanking and setup (`Phantom Double`, hiding behind fake cover).
- Ambushes, disguises, fake hazards, and "guarding the tell" (`roleplay-and-utility-magic.md`).

## 4. Common munchkin exploits (and 5 universal guardrails)

1. **One-way opaque sniper box / code-word fog** (allies see through, enemies can't) → **Guardrail:** Visual barriers default to symmetric `[OT]` (`In, Out and Through`) for everyone, caster included; even when pierced/broken, step down only to `[OT: Obscured]` (never Clear).
2. **5-ft opaque box over an enemy's head** (free Blinded, no Save) → **Guardrail:** Illusory walls/objects require **unoccupied squares** and never inflict `Blinded`/`Half-Blinded` unless the card is a `[Save]` vs. `Mind` that prints it.
3. **Mimicking higher-rank real spells for cheap** → **Guardrail:** A Veil spell delivers **only** the terrain tags, conditions, and damage printed on its card.
4. **Ally touch-and-shout chain** → **Guardrail:** Shouting never grants free immunity; ally warnings use **`Point Out`** (`06-basic-actions.md`) to grant 1 Boon on a Mind Save (never free bypass).
5. **Free Flanking / body-blocking / separate illusory-HP bookkeeping** → **Guardrail:** Explicitly state on each decoy card whether it flanks (since Summons cannot, `10-magic.md`), and state it is not a creature (no Engage, no blocking, no Cover). Use 2d12's **false damage** (`Nonlethal`, cleared on Bloodied/Strained/Down) instead of PF2e's recover-half HP tracking.

## 5. Three architectural models for 2d12

- **Model A — Zero-Disbelief Tactical (4e / Draw Steel / Lancer):** No disbelief subsystem. Every `[Illusion]` card writes its exact trigger/Save/end rule. Knowing a spell via `10-magic.md` gives *tactical knowledge* (e.g., *"Veil Wall is a Mind Save to cross, not stone"*), never free immunity.
  - `Veil Wall`: symmetric `[OT]` wall; entering a square triggers **Mind Save vs. Power DC** (0 AP, part of moving): Fail = stop at edge; Pass = cross through (still `[OT: Obscured]`).
  - `Phantom Double`: works even if known (Flanks + `Pressed 1` when popped).
- **Model B — Sight-vs-Movement Split (Streamlined PF2e):** Knowing an illusion is fake (via `10-magic.md`, `Point Out`, or contact) lets you **walk through** an illusory wall as **Difficult Terrain** (hesitating/blind), **while Sight stays `[OT: Hidden]`** until you spend `Seek` (1 AP) + Mind Save to **Pierce** it (stepping down only to `[OT: Obscured]`).
- **Model C — Spoofed Spell ID (3e / SotDL bolt-on):** `[Illusion]` masks its Veil Path/spell under `10-magic.md` unless the observer's **Veil rank > the casting's Heightened Veil rank**. Can be bolted onto Model A or B.

## 6. Sources

- **Pathfinder 2e `[read]`:** Archives of Nethys — [Disbelieving Illusions](https://2e.aonprd.com/Rules.aspx?ID=267), [Illusory Object](https://2e.aonprd.com/Spells.aspx?ID=1569), [Illusory Creature](https://2e.aonprd.com/Spells.aspx?ID=1567).
- **D&D 4e `[read]`:** D&D4 Wiki — [Illusory wall](https://dnd4.fandom.com/wiki/Illusory_wall), [Illusory ambush](https://dnd4.fandom.com/wiki/Illusory_ambush), [Visions of avarice](https://dnd4.fandom.com/wiki/Visions_of_avarice).
- **Draw Steel `[lead]`:** Steel Compendium — [I'm No Threat](https://steelcompendium.io/compendium/main/Rules/Abilities/Shadow/1st-Level%20Features/Im%20No%20Threat/), [Clever Trick](https://steelcompendium.io/compendium/main/Rules/Abilities/Shadow/1st-Level%20Features/Clever%20Trick/).
- **D&D 5e / 2024 `[checked]`:** Tabletop Builds — [What To Ask Before Playing An Illusionist](https://tabletopbuilds.com/what-to-ask-before-playing-an-illusionist/); `r/dndnext` — [Identifying a Spell nerfs illusion spells](https://www.reddit.com/r/dndnext/comments/q9jjku/psa_identifying_a_spell_rule_from_xgte_nerfs/).
- **Lancer / SotDL / 13th Age `[lead]`:** [Goblin — False Idol](https://omninet.fandom.com/wiki/Goblin); [SotDL Revised Changes](https://schwalbentertainment.com/wp-content/uploads/2019/04/SDL_Revised-Changes.pdf); [13th Age SRD](https://www.13thagesrd.com/classes/wizard/).
