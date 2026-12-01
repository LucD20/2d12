# Playtest 21 (2026-12-01): the first Normal fight by the Encounter Score

Lucas ran **three Orc Warriors against the four PCs**, the line-up Chapter 14 now calls the normal fight (Encounter Score 38: about 37% of
the party's Health on average dice), as the baseline before the magic playtest kit. His questions are answered in section 3; his Foundry
note is in `foundry/foundry-backlog.md`, "PLAYTEST 21".

## 1. The numbers

| | The score's average | **Playtest 21** |
|---|---:|---:|
| Health taken | 38% (the dice model: ±14) | **19% (Easy)** |
| The last enemy fell | about 3 rounds | **round 3, the 1st turn (about 2.1)** |
| Enemy turns | about 7 or 8 | **4** (and 0 Reactions: Blood for Blood offered once, passed) |
| The orcs' damage | about 17 a turn | **35 in 4 turns: about 9 a turn** (Tiers 2 / 5 / 1, no Critical) |
| The party's damage | about 17 a PC turn | **169 in 9 PC turns: about 19** |
| Downs | | **0** |

## 2. Claude's reading

1. **Easy, on one fight, for three reasons that stack:** the orcs rolled low (9 a turn against 17); **they never used War Howl** (their
   biggest damage in playtest 20) and passed their one Blood for Blood; and the party killed Orc Warrior 1 in round 1, before its second
   turn (it had Charged in alone), so the enemies got 4 turns instead of about 7. Each alone moves a fight a band.
2. **It is about 1½ times the dice model's spread below the average:** not evidence against the score yet. Two or three more fights of the
   same line-up, with the orcs played to their cards (War Howl when two PCs are in its area, Blood for Blood when it fires), would say whether
   38 holds.
3. **The orcs' play matters as much as their dice:** an orc that Charges alone in round 1 dies before it acts twice. Playtest 20's orcs used
   War Howl three times. A short "how it fights" line on each stat block would help the GM play a creature to its price (for the Bestiary,
   not now).

## 3. Lucas's questions

- **"What happens if you have 2 Doomed and 1 Favored?"** Chapter 1, "Favored and Doomed Rolls": several effects that make a roll Doomed
  make it Doomed once, and a roll that is both Favored and Doomed is a normal roll of 2d12, its Boons and Banes added. So 2 Doomed and
  1 Favored is a normal roll.
- **"Range on the target in the token HUD shows the squares between you and the enemy, not the distance."** A bug: Chapter 3 counts the
  squares to the other creature, not the one it stands on (adjacent is 1). Logged.
- **"What is the difference between Feint T2 and Demoralize T2? Demoralize seems straight up better."** Mostly yes; see section 4.

## 4. Feint and Demoralize (Claude's analysis; nothing changed)

| | Feint | Demoralize |
|---|---|---|
| Cost | 1 AP, Round, Reach | 1 AP, Round, 5 squares |
| Roll | Mind | Appeal |
| Tier 2 | 1 Boon on **your next Strike** against the target **this turn** | the target is Vulnerable 1 until the end of **its** next turn: **every** Action against it gains a Boon, yours and your allies' |
| Tier 3 | 2 Boons on your next Strike | Vulnerable 1 for 1 round |
| Critical | the target can't react to you this turn | |
| Limit | none | once per target per encounter |

- **Demoralize's Tier 2 is worth several Boons** (every ally who acts before the target's turn), Feint's exactly one. With zipper turns,
  about 2 to 3 attacks gain it: about 1½ to 2½ damage against Feint's ½ [Claude's arithmetic; a Boon on a PC's Strike ≈ +0.5].
- **Its price is the once-per-target limit**, which bites only against a lone enemy. In a fight of three orcs Demoralize has three uses.
- **Feint's own edges:** it repeats every round on the same target, and its Critical stops Reactions (Blood for Blood).
- **Options for Lucas (not proposed as decided):** (a) Feint's Boons last for all your Strikes against the target this turn, not only the
  next; (b) Feint's Tier 3 also makes the target Vulnerable 1 (EoT); (c) Demoralize's Vulnerable lasts to the end of **your** turn (EoT
  of the user), so it helps only your own attacks, like Feint, and stays Appeal-based at range; (d) keep both, and accept that Demoralize
  is the better opener and Feint the repeatable one.
