// The path alarm (tools/check-paths.mjs at the repository's root): paths that would break without an error.
import { spawnSync } from "node:child_process"; import path from "node:path";
const REPO = path.resolve(import.meta.dirname, "../../../..");
const r = spawnSync(process.execPath, [path.join(REPO, "tools/check-paths.mjs"), REPO], { encoding: "utf8" });
console.log(r.status === 0 ? "every path holds" : r.stdout + r.stderr);
if (r.status) process.exit(1);
