// Made-up cards for the tests: they exercise machinery that no card of the game uses today, or uses less of. Neutral names on purpose ("Test Action 01"):
// none of them is in the game, and nothing outside tools/tests/ reads this file (t802 checks it). A test that needs a card like these takes its
// documents from here in place of tools/content.mjs: the same exports, plus the made-up ones.
import fs from "node:fs";
export * from "../content.mjs";
import { docs } from "../content.mjs";
const D = JSON.parse(fs.readFileSync(new URL("./made-up-cards.json", import.meta.url), "utf8"));
/** Made-up documents, in the shape of content.mjs `docs`. */
export const MADE_UP = D.docs;
/** Those that were a class's picks (the lists some tests check). */
export const MADE_UP_PICKS = D.docs.filter(d => d.pick);
/** A second set: other shapes of the same kinds of card. */
export const MADE_UP_MORE = D.more;
/** The compendium's documents and the first set. */
export const allDocs = [...docs, ...MADE_UP];
export { MADE_UP_CARDS } from "./_made-up-cards.mjs";
