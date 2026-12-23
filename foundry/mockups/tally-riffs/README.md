# Tally riffs

Guitar sounds for the roll tally, to audition. Round 2: a set for the players' rolls (Heroes) and one for the NPCs' rolls (Enemies), 14 cues each. Round 1's four sets (A to D, 13 cues each) stay for comparison. A page plays them on the tally beside today's sounds. A mockup: nothing in the system uses these files yet.

**Not heard by Claude.** Everything below was checked by measuring and by looking at spectrograms. Whether a set sounds good is for Lucas's ears.

Open `index.html` (double click; no network). Pick a set and press a roll, or press "Play a fight": seven rolls, heroes and enemies in turn.

## Round 2: Heroes and Enemies

Lucas on round 1: "I like A and B, for the melodic parts. Dark ops is good for enemies, with some B sprinkled as well."

**Heroes** (`sounds/h`): A's weight under B's melody. D on the low D string, 160 BPM, kick, snare and crash. The motif is four notes, **A D E F#** (fifth, root, second, major third).

| Cue | What it plays |
|---|---|
| `step1` to `step6` | Palm-muted D3 E3 F#3 A3 B3 D4 (D major pentatonic), a brighter amp setting than set A's steps. |
| `bane`, `tier1` | A3 sliding down a fourth; the dyad D3 A3 sliding down a minor third. |
| `explode` | D4 slid up from a minor third below, with the octave squeal and vibrato. |
| `tier2` | D5 chord; the lead plays A4 then holds D5 (the motif's first two notes). |
| `tier3` | D5, a chug, then the big D chord; the lead plays A4 D5 E5 and holds F#5 with an A5 over it. |
| `crit` | The cell on Bb (F Bb C D), on C (G C D E), then D major: F#5 held with A5 over it. Chugs between the chords. |
| `crit2` | The cell on D (A D E F#), an answer over C (G E F# A), then the high D6 with A5 under it. |
| `damage` | D5 stab, a muted chug, kick. |

**Enemies** (`sounds/e`): C's body with a little lead. Tuned down to C, 120 BPM, darker cabinet, more room, one low drum, no cymbal. The motif is the Heroes' cell bent: **G C Db Eb** (fifth, root, flat second, minor third). The lead is thin, slides into its last note from a semitone below and keeps a wide, slow vibrato. It plays on `tier3` and the Criticals only, and never ends on a note of the C chord.

| Cue | What it plays |
|---|---|
| `step1` to `step6` | Palm-muted C3 Db3 Eb3 F#3 G3 Bb3. |
| `bane`, `tier1` | F#3 sliding down a tritone; the tritone C3 F#3 sliding down. |
| `explode` | C4 slid up from a semitone below, with the squeal. |
| `tier2` | C5 chord and the low drum. No lead. |
| `tier3` | The big C chord; after a moment the lead answers G4 C5 and hangs on Db5. |
| `crit` | C5, a muted C, F#2 alone, Db5, back to C. The lead climbs G C Db Eb F and holds F#5 (the tritone) with A5 over it. |
| `crit2` | C5, Ab5, the F# chord, C. Two leads in thirds come down the harmonic minor (Eb D C B) and stop a tritone apart, Db5 under G5. |
| `damage` | C2 G2 stab, a muted C, the low drum. |

The two Criticals of a set take turns. Both sets keep round 1's loudness for each cue.

## Round 1: the four sets

| Set | What it is |
|---|---|
| A: Drop D chug | D minor, low D string, high gain. Palm-muted chugs on the numbers. The Critical: chords on D, F, G, a flat fifth in passing, chugs between, ending on a ringing D5 (170 BPM). |
| B: Hero lead | E minor, standard tuning. Picked lead notes on the numbers. The results put lead guitar over the chord; the Critical runs two leads in thirds up C and D into E (150 BPM). |
| C: Dark ops | Tuned down to C, slow (112 BPM), darker cabinet, more room. Single notes with the flat second and the tritone; one low drum, no cymbal. |
| D: Garage | G major, standard tuning, light crunch. Open chords with their thirds, strummed string by string; the Critical goes D, C, G (138 BPM). |

Cues in each round 1 set: `step1` to `step6` (one per number, rising), `bane`, `explode`, `tier1`, `tier2`, `tier3`, `crit`, `damage`. The music is original.

## How it was made

1. fluidsynth renders single notes of the clean guitar (General MIDI programs 27 and 28) from FluidR3_GM, dry, one note at a time.
2. `src/gen.py` places every note by sample. Pitch changes (bends, slides, vibrato, the second take) read the recording faster or slower.
3. All the strings of a chord go into one amp model together: a high-pass, two tanh stages at 8 times the sample rate, then a cabinet filter (low-pass near 5 kHz, a dip at 420 Hz, a peak at 2.4 kHz). The chord's notes clip against each other, as they do in a real amp.
4. Each cue is played twice. The second take uses the next semitone's recording tuned down, so it is a different recording of the same note. One take goes left, one right.
5. Bass, kick, snare, low tom and crash from the same soundfont sit under the big cues, quieter than the guitar. A short room is added. The steps and `bane` are mono and dry.
6. Every cue is set to the same loudness in all four sets and written as OGG Vorbis, 44.1 kHz.

The earlier attempt built the tone from oscillators. This one starts from recordings of a guitar.

## Rebuild

```
python3 src/gen.py                 # sounds/<set>/*.ogg   (fluidsynth, ffmpeg, numpy, scipy, soundfile; about 15 s; --sets he for round 2 only)
node build.mjs                     # index.html           (ffmpeg)
python3 src/measure.py             # the numbers below
node check.mjs                     # the browser check; writes screenshot.png (needs playwright; about 75 s)
```

The page embeds each cue as mp3, made from the OGG by `build.mjs`, because Safari may refuse OGG in `decodeAudioData`. The silence an mp3 encoder puts in front is cut when the page loads. The files meant for Foundry are the OGGs in `sounds/`.

## Measures

Measured on the OGG files (`src/measure.py`). Loudness: the loudest 400 ms, K-weighted (BS.1770 filters), in LUFS. "Guitar alone" columns come from a render without drums, bass and room (`gen.py --dry`).

**Round 2**

| | Heroes | Enemies |
|---|---|---|
| Size of the set (KB) | 165 | 156 |
| Length: step / tier1 / tier2 / tier3 / crit / crit2 (s) | 0.19 / 0.50 / 0.85 / 1.33 / 1.95 / 1.95 | 0.20 / 0.55 / 0.85 / 1.35 / 2.00 / 2.00 |
| Loudness: step / tier2 / tier3 / crit / crit2 | -26.1 / -17.1 / -14.1 / -13.6 / -13.6 | -26.2 / -17.2 / -14.2 / -13.6 / -13.7 |
| Highest true peak of a file (dBTP) | -5.0 | -4.8 |
| Four steps 90 ms apart, then tier3 / crit / crit2 (dBTP) | -5.6 / -5.0 / -5.8 | -5.2 / -5.5 / -4.9 |
| Slowest attack: time to half the peak (ms) | 2.0 | 2.2 |
| Loudest file ending, last 5 ms (dBFS) | -73 | -77 |
| Steps: spectral centroid, step1 to step6 (Hz) | 1114, 1096, 1157, 1790, 1098, 1155 | 1050, 799, 938, 1014, 1561, 1681 |
| Step: level 100 ms after its loudest point (dB) | -17 to -19 | -15 to -17 |
| Guitar alone, spectral centroid: tier2 / tier3 / crit's last chord / crit2's (Hz) | 1362 / 1805 / 940 / 912 | 697 / 1323 / 1059 / 1088 |
| Guitar alone, energy above 6 kHz in those (dB of the total, highest) | -31 | -43 |
| Guitar alone, farthest from the intended note (cents) | 8.5 | 7.2 |
| Lead against the rhythm guitar, 600 to 4000 Hz, tier3 and Criticals (dB) | about +1 (tier2: -1) | about -1.5 |
| Left against right, correlation | 0.42 to 0.70 | 0.40 to 0.85 |
| Largest loss when summed to mono (dB) | 1.5 | 1.5 |

With the crash, energy above 6 kHz in the Heroes' `tier3` and Criticals is -22 dB of the total.

**Round 1** (as first rendered; `tier1` and `bane` were rewritten afterwards and are not re-measured in this table)

| | A | B | C | D |
|---|---|---|---|---|
| Size of the set (KB) | 133 | 133 | 130 | 134 |
| Length: step / tier1 / tier2 / tier3 / crit (s) | 0.19 / 0.50 / 0.82 / 1.25 / 2.38 | 0.18 / 0.50 / 0.85 / 1.30 / 2.35 | 0.20 / 0.55 / 0.85 / 1.30 / 2.56 | 0.18 / 0.50 / 0.85 / 1.30 / 2.30 |
| Loudness: step / tier2 / tier3 / crit | -26.1 / -17.1 / -14.2 / -13.6 | -25.9 / -17.2 / -14.2 / -13.7 | -26.2 / -17.1 / -14.2 / -13.7 | -26.1 / -17.1 / -14.2 / -13.6 |
| Highest true peak of a file (dBTP) | -4.9 | -5.2 | -4.6 | -4.8 |
| Four steps 90 ms apart, then tier3 / crit (dBTP) | -4.9 / -5.8 | -6.0 / -5.4 | -6.5 / -4.7 | -5.3 / -4.8 |
| Slowest attack: time to half the peak (ms) | 2.0 | 1.8 | 2.2 | 2.0 |
| Loudest file ending, last 5 ms (dBFS) | -74 | -78 | -78 | -76 |
| Step: level 100 ms after its loudest point (dB) | -16 to -18 | -15 to -16 | -15 to -18 | -13 to -16 |
| Guitar alone, spectral centroid: tier2 / tier3 / crit's last chord (Hz) | 758 / 1284 / 1177 | 1310 / 1252 / 600 | 604 / 1069 / 982 | 1114 / 1587 / 848 |
| Guitar alone, energy above 6 kHz in those (dB of the total, highest) | -33 | -35 | -45 | -35 |
| Guitar alone, farthest from the intended note (cents) | 8.4 | 6.1 | 8.1 | 4.2 |
| Left against right, correlation | 0.41 to 0.88 | 0.55 to 0.92 | 0.42 to 0.95 | 0.51 to 0.77 |
| Largest loss when summed to mono (dB) | 1.5 | 1.1 | 1.5 | 1.2 |

With the crash, energy above 6 kHz in `tier3` and `crit` is -15 to -21 dB of the total (C has no crash: -46).

Browser (`check.mjs`, Chromium):

- 80 of 80 buffers decode; the attack is within 2.3 ms of the buffer's start after the mp3 trim.
- All 121 button presses (single cues and rolls) produced sound, and every roll played the number of sounds expected.
- A cue is at most 2 ms from the change on screen (31 cues).
- A whole Tier 3 or Critical roll of Heroes or Enemies at volume 100 peaks between -6.5 and -5.3 dBFS.
- Repeated Critical presses alternate `crit` and `crit2`; a Critical's bar is still up 1.5 s after the result.
- The fight takes 20.5 s and plays h/tier2, h/damage, e/tier3, e/damage, h/tier1, e/crit, h/crit.
- No console errors; no sideways scroll at 390 px.

In Foundry a tally leaves 1250 ms after the result. The page holds a Critical's bar until its riff ends; the system does not do that yet.

## License of the sounds

The notes come from FluidR3_GM.sf2 (Frank Wen), MIT license, as shipped in the Debian package `fluid-soundfont-gm`. The code and the music here belong to the 2d12 repository.
