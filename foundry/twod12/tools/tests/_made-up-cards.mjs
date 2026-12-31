// The made-up cards alone, as a card file holds them (book/cards/README.md), before cardgen.mjs: { paladin, archer, gear, talents, bestiary, picks }: the
// groups of the shapes, not of the game. Apart from _made-up.mjs so a test that only needs a card doesn't load content.mjs.
import fs from "node:fs";
export const MADE_UP_CARDS = JSON.parse(fs.readFileSync(new URL("./made-up-cards.json", import.meta.url), "utf8")).cards;
