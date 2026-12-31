# Classic sounds

Three sets of sounds for the roll tally, to audition for the Classic look: **Armory**, **Town drums** and **Arcade**. Each has heroes and enemies, 14 cues a side, named as `module/riffs.mjs` names them, so a chosen folder copies into `sounds/`. What the old games did: `book/research/old-game-sounds.md`.

**Not heard by Claude.** Everything was checked by measuring and by looking at spectrograms. Whether a set sounds good is for Lucas's ears.

Open `index.html` (double click; no network). Pick a direction and press a roll, or "Play a fight": seven rolls, heroes against enemies. "Play all" gives the same roll in the three directions. Steel & Leather and the guitar are there to compare. The tally is in the Classic look, dark and light.

## Armory (`sounds/armory`), after Dominions and Diablo

Things struck, dropped or scraped. No melody.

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

The melodies were written for this, and none quotes a game's theme. No set has voices or screams, because we have no recording of any.

## How it was made

- **Struck things** (Armory; the clash of Arcade) are modal synthesis: a blade is a free bar, a shield a plate, a coin a disc, a bell its usual partials. Each has its own modes, decay and contact time. Mail and chain are many small rings, a slide is noise in a moving band. The drums under the blows are recordings.
- **Instruments** (Town drums) are recordings from FluidR3_GM, one note at a time through fluidsynth, placed by `src/town.py`.
- **The FM chip** (Arcade) is written in Python on the YM2151's scheme: 4 sine operators a voice, envelopes in dB, one operator feeding itself, at most 8 voices at once (the script stops if a cue asks for more). It is no exact emulation. Drums and clashes are 4-bit ADPCM samples at 8000 Hz, the crash at 11025 Hz.
- **The period:** every cue is mono and passes through 22050 Hz, so nothing is above 11 kHz. Armory and Town drums also pass through 8-bit A-law, whose noise falls with the sound, so a tail doesn't hiss.
- **The finish:** the loudness and peak ceilings of `tally-riffs/src/gen.py`, read from that file. A result falls by itself (its own decay plus an even 12, 26 or 22 dB for Armory, Town drums and Arcade); only then a 120 ms fade closes the file.

## Rebuild

```
python3 src/gen.py                 # sounds/<direction>/<side>/*.ogg  (fluidsynth, ffmpeg, numpy, scipy, soundfile; about 5 s)
node src/today-wav.mjs DIR         # today's sounds as WAV, for the distances (needs playwright)
python3 src/measure.py --today DIR --png DIR2     # the numbers below; spectrograms (needs Pillow)
node build.mjs                     # index.html (ffmpeg)
node check.mjs                     # the browser check; writes screenshot.png (needs playwright; about 40 s)
```

`src/tools.py` and `build.mjs` read `../tally-riffs/` (the ruler, today's sounds, the guitar). The page embeds mp3 made from the OGGs, because Safari may refuse OGG.

## Measures

On the finished OGG files, the lowest and highest of a set.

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

- The centroid rises on every step in all six sets.
- The enemies' centroid is lower than the heroes' on every cue but two: Armory's `bane` (961 against 906 Hz) and Arcade's (1103 against 824).
- **Weakest on small speakers:** without anything under 250 Hz, Town drums' enemy `bane` loses 7.6 dB, Arcade's 6.3, Town drums' enemy `damage` 5.6 and hero `step1` 5.5, Armory's enemy `damage` and `step2` 5.4. The guitar loses 2.6 at most. On a laptop these will sound quiet.
- **Town drums' enemies, `step2`** reads 10 cents flat: the drum has a pitch of its own beside the marimba's.
- **Distances** compare 24 frequency bands and the loudness curve, averaged over the cues, in dB. The guitar's own heroes and enemies are 4.9 apart. Two directions are 5.7 apart at the least (Town drums' enemies and Arcade's enemies, both low), 6.7 to 11 elsewhere. From today's sounds: 11.7 or more; from the guitar: 6.7 or more. This measure can't tell a horn from FM brass, so it understates the difference between Town drums and Arcade.

Browser (`check.mjs`, Chromium): 112 of 112 cues decode; 143 presses all made sound, each roll with the right number of sounds and the right result; a second Critical plays `crit2`; the fight plays through in each direction (20 to 21 s) with no tail cut; a cue is at most 1.1 ms from its picture; a whole Critical roll at volume 100 peaks at -4.9 dBFS; no console errors, no network; no sideways scroll at 390 px.

## License of the sounds

The recorded notes come from FluidR3_GM.sf2 (Frank Wen), MIT license, as shipped in the Debian package `fluid-soundfont-gm`. The code, the synthesis and the music here belong to the 2d12 repository.
