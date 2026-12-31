# Sounds in Dominions and the games of its time (not a game-rules topic)

**2026-12-31. Question (Lucas):** "Mockup classic sounds. Search the same that you did for the icon styles, the games etc. like dominions, age of empires 1/2, golden axe etc." For the Classic look, beside "Steel and leather" and "Guitar".

**[checked]**: read on the page. **[search]**: only in a search result's extract. No game's sound was listened to or measured, and none is kept here.

## What the sources say

- **Dominions 5** [checked]: a sample is mono, 22050 Hz, 16-bit or a-law. Each weapon has one sound "played when this weapon strikes", from a short table of things: dagger, sword, whip, "club, axe", "flail, morning star", "spear, pike", crossbow, bow, sling, javelin, fire flare, frost blast, life drain, banshee, electricity, "claw, bite, kick", explosion.
- **Age of Empires 1, effects** [checked, Aftermath's extract of Richard Moss's book]: mono, 22 kHz at most, sometimes cut from 16 to 8 bits, four sounds at once. Made with props: a ruler flopped on a desk and slowed down for the catapult, a small fake tree dropped by the microphone for a falling animal, a breath shifted in pitch and time for "new villager ready". The voices are one person speaking an invented language.
- **Age of Empires 1, music** [checked, same]: low-end sound cards played percussion far better than strings or woodwinds, "so they used lots of drums and kalimba and similar instruments". One track has a pan flute over tribal percussion. The gear: a small General MIDI synth, an E-MU sampler and a Proteus module.
- **Diablo 1** [checked, Matt Uelmen]: an Ensoniq ASR-10 sampler's own library gave "a surprising amount of sound effects"; no recording booth, no expensive microphones.
- **Golden Axe** [search; its board checked]: Sega System 16B, with a Yamaha YM2151 for music and an NEC uPD7759 that plays ADPCM samples. The YM2151 [checked]: 8 voices, each of 4 sine operators, one voice can be noise.
- **Heroes III** [search]: many effects came from the EastWest Scoring Tools library.
- **Not found:** Age of Empires II's own methods, which Golden Axe sounds are samples, where its screams come from, any of these games' interface sounds. Sega Retro, The Cutting Room Floor and ModDB refused the request.

## Takeaways

1. **One sound for one thing:** short, dry, one strike, no layers of reverb. Weapons sound like objects.
2. **The limit is part of the character:** mono, 22 kHz (nothing over 11 kHz), 8 or 16 bits, few sounds at once.
3. **Percussion carries the music:** hand drums and kalimba first, a flute or horn for a phrase.
4. **The arcade is another world:** FM brass, bass and bells, with rough samples for the hits.
5. **What we take is the manner,** never a melody, a voice or a sample from a game.

## How it applies: three directions (mockup `foundry/mockups/classic-sounds/`)

| Direction | From | In one line |
|---|---|---|
| Armory (Lucas's pick) | Dominions, Diablo | Each cue is a thing struck: wood, leather, blade, shield, bell |
| Town drums | Age of Empires 1 and 2 | Hand drums and kalimba; flute and horn for the result |
| Arcade | Golden Axe | FM synth and rough drum samples |

## Round 2: struck metal, loot and blows (2026-12-31, Lucas: "I like armory, but give me more on that vibe, according to the research")

- **Diablo 1's loot** [checked]: a dropped item has a spinning picture, "a whooshing sound effect, and an additional audio clip played when the item hits the ground". The landing depends on the kind of item, and these were "clearer, louder, and longer in duration" than the game's other sounds, so no treasure was missed. Diablo III kept the drop's "fwip-fwip-fwip".
- **Diablo II's gem** [checked]: Matt Uelmen bought dozens of wine glasses and tapped them until one gave the right note.
- **Diablo II's blows** [checked]: groceries wrapped in plastic and smashed were "the basis for almost all of the melee damage sounds". A club on leather and on chainmail sound different.
- **Making medieval blows, film sound editors** [checked, 2002]: record objects bigger than the ones shown (Randy Thom); crash every kind of ringy metal together; car jacks and snow chains for armor; tempered steel for the "shing", since plain steel is dull; a very short reverb; push the peak until it clips, for bite.
- **Not found:** any length or loudness for these, and how the inventory sounds were made. No game's own sound was listened to.
- **Recordings we may use:** CC0 packs on OpenGameArt (each page's license read): weapon on weapon, sword clashes, chains, hammers, metal sheets, coins, glass, wood breaking. Round 1's metal was computed; round 2 starts from these real strikes.

**What it gives:** three ways to go deeper in Armory. Loot: each number is an item that flips and lands, the result a rarer one. Melee: weapon on armor and body. Forge: bigger objects than the ones shown (anvil, sheet iron, chain, gate).

## Sources

- [How audio design enhances Diablo 2 (David Craddock)](https://www.gamedeveloper.com/audio/how-audio-design-enhances-diablo-2), [A Night With the Devil](https://significant-bits.com/night-with-devil/), [PCWorld, Diablo III's sound](https://www.pcworld.com/article/465972/scoring_sanctuary_the_sound_design_of_diablo_iii.html), [FilmSound, medieval war sounds](http://www.filmsound.org/QA/medievalwarsounds.htm)

- [Dominions 5 modding manual](https://illwinter.com/dom5/modmanual.html)
- [Aftermath, the story behind Age of Empires' "Wololo"](https://aftermath.site/boss-fight-age-of-empires/), [Mix, Ensemble Studios](https://www.mixonline.com/?p=94824)
- [Matt Uelmen, Audio Content for Diablo and Diablo 2](https://gamedeveloper.com/audio/audio-content-for-i-diablo-i-and-i-diablo-2-i-tools-teams-and-products)
- [Wikipedia, YM2151](https://en.wikipedia.org/wiki/Yamaha_YM2151), [Golden Axe](https://en.wikipedia.org/wiki/Golden_Axe_(video_game)); [Sega Wiki, System 16](https://sega.fandom.com/wiki/Sega_System_16), [VGMRips, Golden Axe](https://vgmrips.net/packs/topic/193) (extracts)
- [TCRF, Heroes III prerelease](https://tcrf.net/Prerelease:Heroes_of_Might_and_Magic_III:_The_Restoration_of_Erathia) (extract)
