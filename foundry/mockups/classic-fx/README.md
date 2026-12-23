# Classic effects: the hit, the tally, the callout (mockup, 2026-12-23)

Lucas picked option B ("B"); built in v0.0.934 (`module/classicfx.mjs`, `look-classic.css` section 36). The page keeps all three options as drawn.

## Files

- `index.html`: the page, one file, no network. Per effect: Modern as it plays today beside Classic. Play buttons, Play all, speed (1x, 1/4x), dark or light, token size.
- `frames.jpg`: every hit option picture by picture with its time, Modern on top.
- `tally.jpg`, `callouts.jpg`: stills, Modern beside Classic, dark and light, at 2x.
- `src/`, `build.mjs`, `shoot.mjs`: the sources. `node build.mjs` writes `index.html` (it inlines the system's real `tokens.css`, `overlays.css` lines for `.ra-*` and `.tf-*`, `look-classic-tokens.css`, fonts, icons). `node shoot.mjs` writes the three pictures and reports console errors.

## 1. The hit on a token: three Classic options

All follow `book/research/old-game-hit-animations.md`: held pictures, hard edges, flat colors, an end that breaks into chips.

| | Pictures | Each | Cut | Whole hit |
|---|---|---|---|---|
| Modern (today) | none held | | 220 ms (Critical 280) | 980 ms (Critical 1250) |
| A. Dominions | 4, coarse (3 px cells) | 55 ms (Critical 70) | 220 ms (280) | 980 ms (1250) |
| B. Painted strike | 7 (2 px cells) | 60 ms (70) | 420 ms (490) | 980 ms (1250) |
| C. By damage type | 5 (2 px cells) | 60 ms (70) | 300 ms (350) | 980 ms (1250) |

- **A:** a burst over the creature (star, full burst with the ring, the burst in pieces, chips). The attacker's token holds one lunge pose for pictures 1 and 2. The struck token's jolt is two held offsets.
- **B:** a glint, a tapered steel cut that crosses the token, a spark, the wound in the pool's color, chips that fall.
- **C:** the shape and colors follow the damage type, with its painted icon stamped for pictures 2 to 4. Five shapes drawn: Slash, Pierce, Blunt, Fire, Psychic. The other seven types would each need a shape or borrow one with their own colors.
- **B and C run a longer cut than Modern.** A held picture shorter than 50 ms can't be seen, so 7 pictures can't fit 220 ms. The number ends at the same moment as Modern's, so a hit takes the same time.
- **The number (all three):** bevelled painted numerals with a dark edge, the painted heart, brain or shield beside them (an effect: its condition icon). Same place, size and total time as Modern. It lands in 2 held sizes, rests, climbs the same 26 px in 5 steps, then breaks in 2 steps (a checker of holes) where Modern fades.
- Guard and effect texts are Foundry's own scrolling text today (2000 ms). Classic keeps the 2000 ms and the distance, in held steps.

## 2. The roll tally and 3. the trigger callout

Same elements, classes, waits and timers as `rollanim.mjs` and `triggerfx.mjs`. Classic is `src/classic-fx.css` only: the bar is a strap in a bronze rim with riveted end caps, each number a sunk well, the total in the Tier's ink, toasts and the callout card small straps with the kind as enamel on the left edge. Every keyframe is `step-end`: rings grow in held sizes and end dashed then dotted, a cut die and a leaving card break into a checker, the drain bar steps. Both layers hang on `<body>`, which carries Foundry's Interface theme, so each has dark and light.

Times are the same in both looks: a check with two dice and three modifiers about 3.2 s, damage about 2.1 s, a card 2300 ms, its ring 940 ms, its line 1200 ms.

## How the build would go

- **No layout change.** Tally and callout: `classic-fx.css` goes into `look-classic.css` as it is (`.look-classic` is `html.look-classic` there); its `--clr-fx-*` values go to `look-classic-tokens.css`. One line of script: a flying number moves in 4 held places when the look is Classic.
- **The hit:** `floattext.mjs` already picks a renderer by setting (`renderers.plain`, `renderers.slash`). Classic adds one more, chosen by the look. Its pictures are baked once into a sprite sheet by a tool from the polygons in `src/hit.js`, and shown with nearest-neighbor scaling.
- **A needs the attacker:** the hit is started by the actor's update, which doesn't know who struck. The attack would have to pass the attacker's token for the lunge.
- **C needs the damage type:** the update only knows the pool. The damage would have to pass its type.

## What could not be matched

- Foundry's scrolling text (Guard, effects) is redrawn from memory of its core code: font, start point and easing are close, not exact.
- The dice are stand-ins for Dice So Nice; the HUD under the callouts is a plain box.
- A Critical hit never plays today: nothing sets `crit` on a floating number. The mockup draws the code path that exists (gold, larger, 280 and 1250 ms).
- Seen while drawing: in Modern, light theme, a damage tile's type color is the dark theme's (Slash is pale grey on a pale tile and can't be read). Classic uses the strap's ink for the word and number.
