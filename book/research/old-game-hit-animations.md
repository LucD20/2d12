# Hit animations in Dominions and the games of its time

Question (Lucas, 2026-12-23): the Classic look's slash and damage numbers "likely needs a small animation search because old games/90s/age/and mainly dominions games had different animation frames you would want copy".

## What the sources say

- **Dominions 5: two pictures a unit.** One stands, the other is "the attack image" (`#spr2`); with none set, the first is used for both. Sizes 8 to 128 pixels. No drawn motion between them.
- **Dominions 5: the hit is its own effect.** `#explspr` sets "how the explosion looks like when a missile hits something or when a melee weapon strikes". Flying effects are listed with an animation length: a fire swirl 4, a multicolored swirl 8, a particle ball 9. The manual doesn't name the unit of length.
- **Heroes III (VCMI's measurements): 10 pictures a second** (100 ms each) at slow speed, 66 and 33 ms at medium and fast. Spell effects run at 10, 20 or 30 a second. Attack and hit play at one speed for every creature, so they stay in step.
- **Infinity Engine (Baldur's Gate): hard edges.** A sprite's palette has no used alpha: one color index is see-through, the rest solid. A picture is held by listing it twice. Effects may be blended over the scene.
- **Not found:** Age of Empires' and Diablo II's timings (the pages gave nothing or refused), and what Dominions' damage numbers look like in motion.

## What it means for 2d12's Classic look

1. **Held pictures, no glide.** 4 to 8 drawn pictures, each held 50 to 100 ms. This is the main difference from Modern, which moves smoothly.
2. **Hard edges, few colors.** A picture disappears by breaking into chips, not by fading.
3. **The hit is one effect over the creature,** the same length for every creature.
4. **The number moves in steps too:** it jumps up and stays, then is gone.
5. **Same total time as Modern,** so the table's pace doesn't change with the look a player picks.
6. **Every picture is ours.** We take the manner (count, hold, edge), never another game's art.

## Sources

- Dominions 5 modding manual: https://illwinter.com/dom5/modmanual.html
- VCMI, `CreatureAnimation.cpp`: https://raw.githubusercontent.com/vcmi/vcmi/develop/client/battle/CreatureAnimation.cpp
- IESDP, BAM and VVC formats: https://iesdp.bgforge.net/file_formats/ie_formats/bam_v1 , https://iesdp.bgforge.net/file_formats/ie_formats/vvc_v1
