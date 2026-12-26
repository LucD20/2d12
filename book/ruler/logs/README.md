# The fights' logs

Foundry's Encounter Log archives, exported from Lucas's worlds and added with his yes (2026-12-24). The write-ups are `book/playtests/playtest-NN.md`. Read one with `node book/ruler/sim/logreader.mjs book/ruler/logs/playtest-28.json`.

| File | Played on | Squares | Notes |
|---|---|---|---|
| playtest-24.json | v0.0.606 | no | 2 damage to Durgan in round 2 names no attacker |
| playtest-25.json | v0.0.630 | no | |
| playtest-26.json | v0.0.686 | no | Kaela's 8 on Durgan is an ally's hit; the second fight (one Orc Warrior) is not a playtest: leave it out |
| playtest-27.json | v0.0.690 | no | A Grave Wisp's 10 on the Ogre is an ally's hit; two hits on Durgan (5 and 3) name no attacker |
| playtest-28.json | v0.0.702 | no | The second fight (the Ogre alone, one turn) is not a playtest: leave it out |
| playtest-29.json | v0.0.712 | yes | |
| ash-cult-1.json | v0.0.880 | yes | The second fight is Ash Cult 1 (Party 1, no armor). The first (6 rounds, 81%) has no write-up; Lucas: "might be glitched or something": leave it out |
| ash-cult-2.json | v0.0.892 | yes | The first fight (Thaugrim and Ragde alone) is not a playtest: leave it out |
| ash-cult-3-4.json | v0.0.966 | yes | The newest first: the Templar's fight (23%, score 54), then the Pyre Guard's (9%, score 35). The third (one round, no damage) is a false start: leave it out |
| four-fights-1.json | v0.0.984 | yes | 2026-12-25: three Orc Warriors on the Burnt Chapel, the newest first. The first is fight 1 (`stop-1.md`): Kaela, 43%, 3 rounds. The second has Aveline in Kaela's place (28%): leave it out. Neither is in `exact/logs.json` yet: the four go in together. Every Charge up to v0.0.985 names its start square as its end; a drag over a pew's edge up to v0.0.988 can be charged too much |
| four-fights-2.json | v0.1.2 | yes | 2026-12-26: fight 2 (`stop-1.md`), the Ogre Chieftain and an Orc Warrior on the Burnt Chapel, played three times, the newest first: 45.8%, then 77.1%, then 15.6%. None is in `exact/logs.json` yet. The Ogre paid 1 square too many on some moves; "Pushed 2, from K6 to K6" names the start as the end |
| four-fights-3.json | v0.1.7 | yes | 2026-12-26: fight 3 (`stop-1.md`), an Orc Warrior and 8 Goblin Sneaks on the Burnt Chapel, twice, the newest first. Second: 43.6%, 3 rounds, on the same version; Stoke's 2d8! was never added to a Blood Bloom, and Kaela's round 3 turn was skipped by accident. First: 35.2%, 2 rounds. Not in `exact/logs.json` yet. Goblin Sneak 1 used Goblin Shriek (Encounter) twice on one Blood Bloom; the second dealt Kaela 4 |

Each file is a list of fights, the newest first. Squares are in the log from v0.0.712, the map from v0.0.757 (none was saved until v0.0.972, which also has each Action's squares, distance, Cover, conditions and Boons by name).
