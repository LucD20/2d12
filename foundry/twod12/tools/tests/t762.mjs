// The magic guard (book/tools/guard.sh): every guarded magic and Talents file is there and as last recorded (book/magic-files.sha256).
// Red: read what changed in each file it names; only when every change was meant, run: bash book/tools/guard.sh rebuild
import { spawnSync } from "node:child_process"; import path from "node:path";
const r = spawnSync("bash", ["book/tools/guard.sh", "check"], { cwd: path.resolve(import.meta.dirname, "../../../.."), encoding: "utf8" });
console.log(r.status === 0 ? "every guarded magic file is there and as last recorded" : `${r.stdout ?? ""}${r.stderr ?? ""}${r.error ?? ""}`);
if (r.status !== 0) process.exit(1);
