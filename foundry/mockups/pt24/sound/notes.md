# I6, the sound of taking damage: the audition page

**Item I6 (Lucas, after playtest 24): "The taking damage noise is too subtle, and it needs a few different variations, just some tones, maybe slightly different durations."**

A mockup: `index.html` in this folder (one file, the browser's Web Audio, no sound files). Nothing in the system changed. **Not heard by Claude:** the page's code was run against a stub (every button, every run, no error), but the sounds themselves were never listened to. The numbers below are a first setting; Lucas's ears decide.

## Today's sound (set A on the page)

`playSlashHit()` in `foundry/twod12/module/impactfx.mjs`, called by `spawnSlash()` in `floattext.mjs` for every `kind: "damage"` entry:

- one burst of noise (the buffer fades by `(1 - t)^2.3`), a bandpass (Q 1.25) sweeping 2400 to 580 Hz, peak gain 0.26, 85 ms;
- a Critical: 2800 to 580 Hz, gain 0.36, 120 ms, plus `playStoneCrash(false)`;
- then times Foundry's Interface volume (default 0.5), off with the client setting `combatSfx`.

Why it is subtle: a single quiet layer, nothing under 580 Hz, 85 ms, and the buffer's own fade multiplies the gain's fade, so most of its energy is gone after 30 ms. And it is the same every time.

## The engine on the page

One function, `hit(recipe, k)`, with four optional layers, built from the same pieces impactfx.mjs already uses:

| Layer | What it is | Parameters |
|---|---|---|
| `body` | a sine falling in pitch, plus a quieter partial above it (so small speakers still carry it) | `f0`, `f1` (Hz, reached at 80% of `dur`), `gain`, `dur`, `harm` (the partial's ratio, 2 by default), `harmGain` (its share, 0.3) |
| `noise` | a noise buffer (fade power 2) through a bandpass or a lowpass that sweeps down | `type`, `f0`, `f1`, `q`, `gain`, `dur` |
| `click` | a few ms of noise through a highpass: the edge at the start | `hp`, `gain`, `dur` |
| `tones` | Resolve only: triangle waves through a lowpass (1200 to 320 Hz) that sag to 92% of their pitch | `f`, `gain`, `dur` |

`k = { pitch, dur, gain }` multiplies every layer (the size rule and the per-play shift). Every play shifts the pitch by up to 3% and the gain by up to 5%. A pick never repeats the variant picked just before.

## Set B, the cut with weight (5 variants)

| | Body (Hz, gain, s) | Noise, bandpass (Hz, Q, gain, s) | Click (Hz, gain, s) | Length |
|---|---|---|---|---|
| B1 Even | 150 to 62, 0.50, 0.11 | 2600 to 520, 1.1, 0.55, 0.13 | 3000, 0.22, 0.012 | 130 ms |
| B2 Bright | 175 to 70, 0.45, 0.09 | 3200 to 700, 1.4, 0.50, 0.11 | 3400, 0.24, 0.010 | 110 ms |
| B3 Low | 128 to 52, 0.55, 0.14 | 2100 to 420, 0.9, 0.58, 0.17 | 2600, 0.20, 0.014 | 170 ms |
| B4 Rasp | 160 to 58, 0.42, 0.12 | 2800 to 900, 1.8, 0.62, 0.15 | 3000, 0.22, 0.012 | 150 ms |
| B5 Heavy | 115 to 46, 0.58, 0.18 | 1800 to 380, 1.0, 0.60, 0.21 | 2400, 0.20, 0.016 | 210 ms |

## Set C, the body blow (5 variants)

| | Body (Hz, gain, s; partial) | Noise (type, Hz, Q, gain, s) | Click (Hz, gain, s) | Length |
|---|---|---|---|---|
| C1 Thump | 105 to 48, 0.72, 0.16; x2 at 0.35 | lowpass, 600 to 220, 0.7, 0.45, 0.09 | 1800, 0.28, 0.012 | 160 ms |
| C2 Knock | 135 to 60, 0.66, 0.12; x2.4 at 0.40 | bandpass, 900 to 350, 0.8, 0.50, 0.08 | 2200, 0.30, 0.010 | 120 ms |
| C3 Dull | 90 to 42, 0.76, 0.20; x2 at 0.32 | lowpass, 500 to 180, 0.7, 0.48, 0.12 | 1500, 0.20, 0.014 | 200 ms |
| C4 Slap | 120 to 55, 0.55, 0.13; x2 at 0.35 | bandpass, 1300 to 420, 0.9, 0.60, 0.11 | 2400, 0.32, 0.012 | 130 ms |
| C5 Deep | 98 to 40, 0.78, 0.24; x2 at 0.30 | lowpass, 450 to 160, 0.7, 0.46, 0.14 | 1600, 0.24, 0.016 | 240 ms |

## Set D, scaled by the hit

Set B for Vigor, plus:

- **The size** (`k`): light = pitch 1.12, length 0.85, gain 0.85; solid = 1, 1, 1; heavy = pitch 0.86, length 1.30, gain 1.08.
- **Resolve's own set** (4 variants, no cut and no click): a light body, short lowpassed noise, two close tones (a semitone apart, gains 0.26 and 0.22).

| | Body | Noise, lowpass | Tones (Hz, s) | Length |
|---|---|---|---|---|
| R1 | 130 to 70, 0.34, 0.10 | 900 to 300, 0.34, 0.07 | 294 + 311, 0.22 | 220 ms |
| R2 | 120 to 64, 0.36, 0.11 | 800 to 280, 0.34, 0.08 | 262 + 277, 0.26 | 260 ms |
| R3 | 140 to 74, 0.32, 0.09 | 1000 to 340, 0.32, 0.06 | 330 + 349, 0.18 | 180 ms |
| R4 | 112 to 60, 0.38, 0.12 | 760 to 260, 0.34, 0.08 | 247 + 262, 0.28 | 280 ms |

- **A Critical:** the heavy size, then a second stroke 70 ms later (body 92 to 34 Hz, 0.62, 0.24 s; bandpass noise 700 to 240 Hz, Q 0.7, 0.5, 0.2 s, fade power 1.8; click 1600 Hz, 0.26, 0.03 s), pitched 1.25 higher for Resolve. About 380 ms. It takes the place of today's `playStoneCrash(false)`.

## Claude's recommendation

**Set B for every hit, with set D's three rules.** B keeps the cut (it matches the slash drawn on the token) and adds the two things the complaint names: presence (a low body, a sharp start, about twice the peak) and variation (five tones, 110 to 210 ms, a small shift on every play). D then makes the sound say something: the size of the hit, the pool, a Critical.

- If the Resolve tones sound too musical, keep the pool rule out and use B for both pools: the size rule and the Critical work without it.
- Set C is the fallback if B is still thin on Lucas's speakers. Its cost: a sword sounds blunt.
- Loudness is the first thing to tune by ear. The gains above sum higher than today's on purpose; if it is harsh, lower all of them with one constant, not one by one.

## How it would go into the system (not done)

- `impactfx.mjs`: `playSlashHit({ crit })` becomes `playDamageHit({ pool, size, crit })`: the `hit()` function and the tables `B`, `R`, `SIZE`, `CRIT_STROKE` copied from the page; `getAudio()`, `interfaceVol()` and `makeNoiseBuf()` are already there and already honor `combatSfx` and the Interface volume. One exported `HIT_GAIN` constant over all layers for tuning. The "last variant" memory is a module variable per pool. The page's limiter (a `DynamicsCompressor` at -3 dB) is worth copying too: several tokens hit by one area can stack.
- `floattext.mjs`, `spawnSlash()`: the damage entry already carries `pool` (`"body"` / `"mind"`) and `crit`; pass them. The size needs the amount against the token's pool: an assumption to settle with Lucas, proposed as light under 15% of the pool's maximum, heavy over 35%, solid between.
- Several numbers on one token (two pools in one hit) come 300 ms apart today (`timing.stagger`), so each would play its own sound; that reads as right for Vigor then Resolve, but it should be heard in Foundry.
- A test: the tables' shape (every variant's length between 90 and 450 ms) and "never the same variant twice running".
- To the checklist (`foundry/to-test.md`) at the build: hit a PC several times and hear different hits; a Critical; a Resolve hit; `combatSfx` off is silent.
