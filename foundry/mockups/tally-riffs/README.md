# Tally riffs

Guitar sounds for the roll tally, to audition: four sets of 13 cues, and a page that plays them on the tally beside today's sounds. A mockup: nothing in the system uses these files yet.

**Not heard by Claude.** Everything below was checked by measuring and by looking at spectrograms. Whether a set sounds good is for Lucas's ears.

Open `index.html` (double click; no network). Pick a set, press a roll.

## The sets

| Set | What it is |
|---|---|
| A: Drop D chug | D minor, low D string, high gain. Palm-muted chugs on the numbers. The Critical: chords on D, F, G, a flat fifth in passing, chugs between, ending on a ringing D5 (170 BPM). |
| B: Hero lead | E minor, standard tuning. Picked lead notes on the numbers. The results put lead guitar over the chord; the Critical runs two leads in thirds up C and D into E (150 BPM). |
| C: Dark ops | Tuned down to C, slow (112 BPM), darker cabinet, more room. Single notes with the flat second and the tritone; one low drum, no cymbal. |
| D: Garage | G major, standard tuning, light crunch. Open chords with their thirds, strummed string by string; the Critical goes D, C, G (138 BPM). |

Cues in each set: `step1` to `step6` (one per number, rising), `bane`, `explode`, `tier1`, `tier2`, `tier3`, `crit`, `damage`. The music is original.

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
python3 src/gen.py                 # sounds/<set>/*.ogg   (fluidsynth, ffmpeg, numpy, scipy, soundfile; about 10 s)
node build.mjs                     # index.html           (ffmpeg)
python3 src/measure.py             # the numbers below
node check.mjs                     # the browser check; writes screenshot.png (needs playwright; about 3 minutes)
```

The page embeds each cue as mp3, made from the OGG by `build.mjs`, because Safari may refuse OGG in `decodeAudioData`. The silence an mp3 encoder puts in front is cut when the page loads. The files meant for Foundry are the OGGs in `sounds/`.

## Measures

Measured on the OGG files (`src/measure.py`). Loudness: the loudest 400 ms, K-weighted (BS.1770 filters), in LUFS. "Guitar alone" columns come from a render without drums, bass and room (`gen.py --dry`).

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

Browser (`check.mjs`, Chromium): 52 of 52 buffers decode; attack within 2.3 ms of the buffer's start after the mp3 trim; all 82 button presses produced sound (single cues and rolls); a cue is at most 2 ms from the change on screen (31 cues); a whole Tier 3 or Critical roll at volume 100 peaks between -7.3 and -5.1 dBFS; no console errors; no sideways scroll at 390 px.

## License of the sounds

The notes come from FluidR3_GM.sf2 (Frank Wen), MIT license, as shipped in the Debian package `fluid-soundfont-gm`. The code and the music here belong to the 2d12 repository.
