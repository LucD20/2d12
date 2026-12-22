// Scratch: writes before.json, the art as it was reviewed in round 1 (for compare.png and the "new" marks). Run once, before a round of changes.
import fs from "node:fs";
import { ART as REF } from "../../twod12/tools/icon-art.mjs";
import * as S1 from "./art-1.mjs"; import * as S2 from "./art-2.mjs"; import * as S3 from "./art-3.mjs";
fs.writeFileSync(new URL("./before.json", import.meta.url), JSON.stringify({ ...REF, ...S1.ART, ...S2.ART, ...S3.ART }));
