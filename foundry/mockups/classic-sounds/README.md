# Classic sounds

Sounds for the roll tally, to audition for the Classic look. Each set has heroes and enemies, 14 cues a side, named as `module/riffs.mjs` names them, so a chosen folder copies into `sounds/`. What the old games did: `book/research/old-game-sounds.md`.

**Not heard by Claude.** Everything was checked by measuring and by looking at spectrograms. Whether a set sounds good is for Lucas's ears.

Open `index.html` (double click; no network; works on a phone). Pick a direction and press a roll, or "Play a fight": seven rolls, heroes against enemies. "Play all" gives the same roll in Loot, Melee, Forge and Armory. The tally is in the Classic look, dark and light.

# Round 2: Loot, Melee, Forge

Lucas, 2026-12-31: "I like armory, but give me more on that vibe, according to the research". Three sets close to Armory, built from recordings: 173 short slices of CC0 packs, listed in `src/samples/SOURCES.md` with author and page. No melody and no voices.

## Loot (`sounds/loot`), after Diablo's items

A result turns once in the air, then lands. The six steps have no room for the turn, so they only land.

| Cue | Heroes | Enemies |
|---|---|---|
| `step1` to `step6` | leather, wooden bowl, buckle, knife, coins, gem | hide sack, bone, cracked pot, scrap iron, chain, nail |
| `bane` | an empty bottle lands and rolls | a pot breaks |
| `explode` | a purse bursts | a jar smashes and bones run out |
| `tier1` | a plain knife rattles on the boards | a bag of old bones |
| `tier2` | a sword falls flat on stone | a rusted helmet drops and rocks |
| `tier3` | a suit of mail and plate, coins running out | an iron cage full of scrap |
| `crit` | a heavy landing, a tapped glass over it (B5 and F#6) | the same, heavier; the glass is low and cracked |
| `crit2` | a chest opens, then the landing, a higher glass (D6 and A6) and gold | chain off a lid, the lid falls, a lower glass, bones |
| `damage` | a hatchet lands in the table | a crock of old iron comes down |

## Melee (`sounds/melee`), after Dominions' weapon table and Diablo II's blows

Tier 1 glances off, Tier 2 bites, Tier 3 cleaves. The crunch is wood cracking and a short wet splatter.

| Cue | Heroes | Enemies |
|---|---|---|
| `step1` to `step6` | spear shaft, two shafts, mace on a shaft, seax on an axe, sword on katana, dagger on an axe | club, seax on a shaft, two hafts, haft on a sabre, mace on an axe, mace on a sword |
| `bane` | the shaft is knocked aside and drops | the axe turns in the hand, its haft cracks |
| `explode` | two swords edge to edge | a mace on a drawn sword |
| `tier1` | the hilt skids along the blade | the maul goes wide and drags down the wall |
| `tier2` | an axe through leather, the blade stays in | a mace lands and something gives |
| `tier3` | an axe, the crunch, mail rings falling | the great axe through shield and shoulder |
| `crit` | three parries, faster and higher, then the blow | two slow blows on the guard, then the one that breaks it |
| `crit2` | blade slides down blade, two parries, the blow | the axe dragged off the stone, a blow, then through |
| `damage` | the blade is in, a wet crunch | the mace, short, and a crunch |

## Forge (`sounds/forge`), after film sound: record something bigger than what is shown

| Cue | Heroes | Enemies |
|---|---|---|
| `step1` to `step6` | mallet, two sheets of iron, cold iron, hammer, the anvil's horn | ram, barred door, plate, grate, chain, spike |
| `bane` | the hammer's head comes off and falls | the ram falls out of their hands |
| `explode` | hammer on anvil, a chain jumps | the winch lets go, the chain runs |
| `tier1` | the hammer slips, the sheet shivers | the gate drags over the stones |
| `tier2` | a full blow on the anvil, the bolt goes home | the portcullis drops a notch |
| `tier3` | the great door shuts and hums | the portcullis falls all the way |
| `crit` | the anvil rings, the gate slams under it | chain drags, the gate falls, the hall hums |
| `crit2` | two strokes, the gate, chain running out | the winch slips twice, then everything falls |
| `damage` | a sledge through a plank | the ram through the door |

## How round 2 was made

- **Slices.** `src/cut.py` cuts each strike out of its recording at the attack. No step shares a slice with another step of its side, and no recording is in the same cue of two sets.
- **Layers** follow the research: the turn or whoosh, the contact, the body, the ring, the debris, and a very short room. Most slices are pitched down, up to 21 semitones on the enemies' rings, which makes the thing sound bigger. The blows are driven into a soft ceiling, so their peaks flatten.
- **Computed, not recorded:** a low thump under the blows, the iron hum under Forge's gates, a faint anvil tone in its Criticals, and the two notes of Loot's glass, which sit over a recorded metal ding and a tapped glass.
- **The finish** is round 1's (loudness, ceilings, 8-bit A-law), but at 32000 Hz with everything under 12 kHz kept. Round 1 stopped at 9.8 kHz.

## Measures of round 2

On the finished OGG files, the lowest and highest of a set. "Small speakers": what is lost without anything under 250 Hz.

| | Loot H / E | Melee H / E | Forge H / E |
|---|---|---|---|
| Size (KB) | 151 / 153 | 148 / 149 | 148 / 148 |
| Loudness, farthest from its target (dB) | 0.3 / 0.4 | 0.4 / 0.4 | 0.5 / 0.3 |
| Highest true peak of a file (dBTP) | -3.4 / -4.0 | -3.8 / -4.3 | -3.8 / -4.1 |
| Four steps 90 ms apart, then a result (dBTP, highest) | -3.4 / -4.0 | -3.8 / -4.3 | -3.7 / -4.1 |
| A step over what still sounds from the ones before (dB, least) | 11 / 12 | 28 / 23 | 16 / 14 |
| Ring-down of a result, worst (dB) | -22 / -25 | -26 / -27 | -33 / -29 |
| Steps: spectral centroid, step1 to step6 (Hz) | 1055 to 6124 / 999 to 5029 | 1364 to 6130 / 920 to 3795 | 1263 to 5748 / 1061 to 4407 |
| Centroid of `crit` (Hz) | 3830 / 2925 | 4233 / 2995 | 3151 / 2822 |
| Small speakers, worst cue (dB) | -3.2 `bane` / -2.5 `explode` | -2.6 `tier2` / -3.7 `step1` | -2.1 `tier3` / -3.6 `tier3` |

- The centroid rises on every step in all six. Every cue starts within 10 ms of being asked, about 8 dB under its loudest moment at worst.
- Lengths are round 1's: steps 0.2 s, Tiers 0.6, 1.15 and 2.0 s, Criticals 2.45 to 2.5 s.
- **The blow comes after the start** where something leads into it: 70 to 100 ms on Loot's Tiers, 120 to 460 ms on the Criticals of all three.
- **Brighter than Armory:** the Criticals' centroid is about twice Armory's (1707 and 1448 Hz). Real steel has far more above 2 kHz than the computed blades had. If a set tires the ear, this is the first thing to turn down.
- **Distances** (24 bands and the loudness curve, averaged, dB): two of the new sets on the same side are 5.2 to 6.2 apart, Melee and Forge heroes the closest. The guitar's own two sides are 4.9 apart. From round 1's Armory on the same side: 7.0 to 9.0.
- Loot's enemy `damage` is brighter than the heroes' (2499 against 2237 Hz). Every other enemy cue is darker.

Browser (`check.mjs`, Chromium): 196 of 196 cues decode; 221 presses all made sound, each roll with the right number of sounds and the right result; the fight plays through in the three directions (20 s) with no tail cut; "Play all" shows its four names; a cue is at most 0.8 ms from its picture; a whole Critical roll at volume 100 peaks at -3.9 dBFS; no console errors, no network; no sideways scroll at 390 px.

# Round 1: Armory, Town drums, Arcade

## Armory (`sounds/armory`), after Dominions and Diablo

| Cue | Heroes | Enemies |
|---|---|---|
| `step1` to `step6` | leather strap, wood, buckle, mail, blade, coin | club, hide, bone, chain, rusted iron, iron hook |
| `bane` | something falls on the boards and rocks | a bone cracks, its halves fall |
| `explode` | steel on steel, a drum under it | a chain pulled taut |
| `tier1` | the blade skids off a shield | the club hits dirt, the chain drags after it |
| `tier2` | a sword blow that lands, the edge ringing | the club lands and something breaks |
| `tier3` | a heavy blow on a shield, the mail settles | an iron maul on an iron door, the chain falls |
| `crit` | the blow, larger, with a bell (G4) | the maul with a cracked low bell (near E3) |
| `crit2` | blade meets blade, slides, then the blow and a bell (A4) | the chain lashes, then the maul and a lower bell (near C#3) |
| `damage` | the edge bites wood and leather | the club again, short, with a crunch |

## Town drums (`sounds/town`), after Age of Empires 1 and 2

| Cue | Heroes: G minor with a natural sixth | Enemies: C with the flat second and flat fifth |
|---|---|---|
| `step1` to `step6` | kalimba G3 Bb3 C4 D4 F4 G4, each in a hand drum | marimba C3 Db3 Eb3 F3 Gb3 Bb3, each in a big drum |
| `bane` | the drum's skin pressed, the pitch falling | the same, lower |
| `explode` | a roll of the fingers, kalimba G D G D, a flute on top | three big drums; reed and trombone, C3 to Gb3 |
| `tier1` | flute C5, then A4 sagging | bassoon Eb3, then Db3 sagging |
| `tier2` | flute D4 F4 G4 over hand drums | bassoon Eb3 Db3 C3, tuba, one big drum |
| `tier3` | horns G Bb C, up to D5, in fifths; timpani | reed C Eb Db C, tuba; the horn stops on Gb3 |
| `crit` | horns G F G, C Bb A, up to D5; timpani, hand drums | reed and horn C Db Eb Gb F, stopping on Gb3 |
| `crit2` | horns D C Bb, C A F, down to G4 | Ab Gb Eb, Gb Eb Db, down to C3, a Db3 against it |
| `damage` | two drums and a low G | two big drums and a low C |

## Arcade (`sounds/arcade`), after Golden Axe

| Cue | Heroes: E minor, 168 BPM | Enemies: B, flat second and flat fifth, 120 BPM |
|---|---|---|
| `step1` to `step6` | plucked FM string E3 G3 A3 B3 D4 E4 | a hollow, lower one: B2 C3 D3 F3 G3 Bb3 |
| `bane` | the string dropping from E3, a thud | A2 dropping, a thud |
| `explode` | three quick notes into a brass stab, clash and snare | B2 F3 into C, F and B together |
| `tier1` | E in fifths, then a semitone lower and sagging | C and F# together, then B and F, sagging |
| `tier2` | D, then E | C, then B |
| `tier3` | E, G, A, then E with a lead on B4 and a bell | B, D, C, then B with F4 over it and an iron ring |
| `crit` | a stab, a run E F# G B A B D up to E5, E minor | a stab, a run C D F E F G, stopping on Bb3 over B |
| `crit2` | a stab, a run down E D B A G F# D to E4 | a stab, a run down A F E D F C to B2, C3 against it |
| `damage` | a stab with clash and kick | the same with B and F together |

The melodies were written for this, and none quotes a game's theme.

## How round 1 was made

- **Struck things** (Armory; the clash of Arcade) are modal synthesis: a blade is a free bar, a shield a plate, a coin a disc, a bell its usual partials. Mail and chain are many small rings, a slide is noise in a moving band. The drums under the blows are recordings.
- **Instruments** (Town drums) are recordings from FluidR3_GM, one note at a time through fluidsynth.
- **The FM chip** (Arcade) is written in Python on the YM2151's scheme: 4 sine operators a voice, at most 8 voices at once. It is no exact emulation. Drums and clashes are 4-bit ADPCM samples at 8000 Hz, the crash at 11025 Hz.
- **The period:** every cue is mono and passes through 22050 Hz. Armory and Town drums also pass through 8-bit A-law, whose noise falls with the sound, so a tail doesn't hiss.
- **The finish:** the loudness and peak ceilings of `tally-riffs/src/gen.py`, read from that file. A result falls by its own decay plus an even 12, 26 or 22 dB (Armory, Town drums, Arcade), then a 120 ms fade closes the file.

## Measures of round 1

| | Armory H / E | Town drums H / E | Arcade H / E |
|---|---|---|---|
| Size (KB) | 128 / 128 | 138 / 134 | 122 / 123 |
| Length: step, tier1, tier2, tier3, crit, crit2 (s), heroes | 0.2, 0.55, 1.1, 1.9, 2.45, 2.5 | 0.2, 0.55, 1.15, 1.93, 2.46, 2.46 | 0.2, 0.55, 1.1, 1.9, 2.26, 2.26 |
| The same, enemies | 0.2, 0.6, 1.1, 2.0, 2.5, 2.5 | 0.2, 0.6, 1.2, 2.05, 2.5, 2.5 | 0.2, 0.6, 1.2, 2.0, 2.37, 2.37 |
| Loudness, farthest from its target (dB) | 0.2 / 0.1 | 0.1 / 0.1 | 0.1 / 0.1 |
| Highest true peak of a file (dBTP) | -4.2 / -4.6 | -5.2 / -5.1 | -4.9 / -5.0 |
| Four steps 90 ms apart, then a result (dBTP) | -4.2 / -4.6 | -5.2 / -5.1 | -4.9 / -5.0 |
| A step over what still sounds from the ones before (dB, least) | 21 / 18 | 20 / 13 | 18 / 19 |
| Slowest time to half the peak (ms) | 1.7 / 1.2 | 6.7 / 6.8 | 4.2 / 9.8 |
| Ring-down of a result: the 100 ms before the fade against the loudest 100 ms (dB, worst) | -26 / -24 | -24 / -27 | -21 / -22 |
| Steps: spectral centroid, step1 to step6 (Hz), heroes | 1191 to 4366 | 1171 to 2118 | 749 to 2053 |
| The same, enemies | 1037 to 2709 | 664 to 1279 | 435 to 990 |
| Centroid of `crit` (Hz) | 1707 / 1448 | 1205 / 871 | 1888 / 1320 |
| Farthest from the intended note (cents) | no melody | 6.9 / 10.0 | 2.6 / 1.4 |
| Highest level above 5 kHz just before the fade (dBFS) | -60 / -77 | -74 / -80 | -64 / -98 |

- **Weakest on small speakers:** Town drums' enemy `bane` loses 7.6 dB, Arcade's 6.3, Town drums' enemy `damage` 5.6 and hero `step1` 5.5, Armory's enemy `damage` and `step2` 5.4. The guitar loses 2.6 at most.
- Two enemy cues are brighter than the heroes': Armory's `bane` (961 against 906 Hz) and Arcade's (1103 against 824). Town drums' enemy `step2` reads 10 cents flat, because the drum has a pitch of its own.
- Two directions are 5.7 dB apart at the least (Town drums' and Arcade's enemies), 6.7 to 11 elsewhere.

# Rebuild

```
python3 src/gen.py                 # sounds/<direction>/<side>/*.ogg  (fluidsynth, ffmpeg, numpy, scipy, soundfile; about 7 s)
node src/today-wav.mjs DIR         # today's sounds as WAV, for the distances (needs playwright)
python3 src/measure.py --today DIR --png DIR2     # the numbers above; spectrograms (needs Pillow)
node build.mjs                     # index.html (ffmpeg)
node check.mjs                     # the browser check; writes screenshot.png (needs playwright; about a minute)
python3 -I src/cut.py --from DIR   # only to change a slice: DIR holds the unpacked packs
```

`src/tools.py` and `build.mjs` read `../tally-riffs/` (the ruler, today's sounds, the guitar). The page embeds mp3 made from the OGGs, because Safari may refuse OGG.

# License of the sounds

Round 2's recordings are CC0; authors and pages are in `src/samples/SOURCES.md`. Round 1's recorded notes come from FluidR3_GM.sf2 (Frank Wen), MIT license, as shipped in the Debian package `fluid-soundfont-gm`. The code, the synthesis and the music here belong to the 2d12 repository.
