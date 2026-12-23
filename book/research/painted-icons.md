# Small painted icons in older strategy and role-playing games (not a game-rules topic)

**2026-12-22. Question (Lucas, on round 2 of the damage icons, `foundry/mockups/damage-icons/round-2/`):** research that style, "going back on the ps2 era and such, 3d era, look at dominions specifically. See if any change would be necessary to be consistent with the style without feeling like App game, nor kids game like clash royale".

**What was read:** 32 Dominions icons (10 paths and 10 gems from the Dom 6 Inspector, 12 stats and abilities from illwiki, some of which may date from Dominions 5) and one official Dominions 6 screenshot; 7 Old School RuneScape item icons; both groups looked at enlarged and measured. Three articles [checked]. Not seen: Age of Empires and Travian icons (the wikis refused the request), Morrowind (same). No source by an artist of any of these games was found. The pictures are other people's work: none is kept in this repository.

## Measured (median of each group, inside the edge, at the icon's own size)

| Group | Saturation | Brightness | Pixels in deep shadow | Dark edge |
|---|---|---|---|---|
| Dominions paths | 0.58 | 0.47 | 10% | 34% |
| Dominions gems | 0.85 | 0.41 | 46% | 18% |
| Dominions stats | 0.54 | 0.40 | 38% | 36% |
| RuneScape items | 0.44 | 0.36 | 27% | 100% |
| Our round 2 | 0.44 | 0.57 | 3% | 60% |

Deep shadow: luminance under 0.3. Dark edge: share of edge pixels under 0.2. Ours were measured at 24 px. Small groups, so read the direction and not the decimals.

## Takeaways

1. **Dominions' icons are dark and strongly colored.** Ours are lighter and paler. Muting the colors further would move away from the style; deeper shadows would move toward it.
2. **The shadow side goes nearly black** in Dominions' gems, drops, breastplate and drumstick, with a small bright spot on the lit side. Ours have three close, even tones.
3. **Dominions has no drawn outline.** Its edge is the object's own shadow, heavy on one side. Its white icons (the flag, the candles) fade on a light page as a result. RuneScape draws a full 1 px black outline, so an outline belongs to the period too.
4. **Natural proportions and uneven shapes:** a real tree, a ragged fire, a cracked skull, forked lightning. Ours are plump and symmetrical, each filling its box.
5. **Things, seldom symbols.** The two abstract Dominions marks here (the star, the pentagram) are occult signs. Our Force pulse looks like an interface mark.
6. **Sizes vary:** path icons run from 14 to 31 px wide. The set holds together without equal weight.
7. **What makes Clash Royale look as it does** (Room 8 Studio [checked]): exaggerated forms, a cartoon stylization, few large details, bright saturated colors. It also has convincing materials, so materials alone don't separate us from it. Proportion and shadow do.
8. **Readability** (Lorc [checked], who drew many free game icons): at small size players know an icon by color and rough shape; Demigod's detailed, low-contrast icons became "identical brown blurs". So texture must not cost contrast.
9. **Outlines** (Lospec [checked]): black can be overpowering; a darker shade of the object's own color is softer, but an outline must always add contrast against the ground.

## How it applies: changes proposed for a round 3 (not decided)

- Add a fourth, near-black tone on the side away from the light, over about a quarter of the shape. Keep the hues, lower the middle tone.
- One small sharp highlight on metal, ice and liquid; none on wood, bone, horn or the drum skin.
- Tint the outline with the object's darkest color, heavier at the bottom right. It stays, since the light theme needs it.
- Break the symmetry: ragged flame, uneven crystals, forked lightning, a sun with unequal rays, notched and longer blades.
- Redraw the eye without cartoon lashes, the heart darker and less like a card suit, and Force as something physical.
- Keep: the materials, the light from the top left, 18 px, the type hues, and most subjects.
- Don't copy: real pixel art. Foundry zooms and scales its interface, and hard pixels blur at sizes that aren't whole multiples (Claude's judgment, not from a source).

## Sources

- [Dom 6 Inspector](https://larzm42.github.io/dom6inspector/), [illwiki, Magic](https://illwiki.com/dom5/dom6/magic), [Illwinter's Dominions 6 page](https://www.illwinter.com/dom6/)
- [Old School RuneScape wiki, item images](https://oldschool.runescape.wiki/w/Category:Item_inventory_images)
- [Lorc, Talking about icons (2009)](https://lorcblog.blogspot.com/2009/05/talking-about-icons.html)
- [Room 8 Studio, Game Art Analysis part 3](https://room8studio.com/news/game-art-analysis-pt-3-the-style/)
- [Lospec, Pixel Art Outlines part 2](https://lospec.com/articles/pixel-art-outlines-part-2-using-color)
