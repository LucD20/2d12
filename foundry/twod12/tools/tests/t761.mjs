// The module map (foundry/module-map.md) has every file of module/, and the mockups' index names only what is there (tools/maps.mjs at the repository's root).
import { spawnSync } from "node:child_process"; import path from "node:path";
const r = spawnSync(process.execPath, [path.resolve(import.meta.dirname, "../../../../tools/maps.mjs"), "--check"], { encoding: "utf8" });
console.log((r.stdout + r.stderr).trim());
if (r.status) process.exit(1);
