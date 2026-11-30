// Shared test helper (Phase 2.5 De-Rigging Pass): reads all stylesheets declared in system.json
// so tests verify CSS rules across modular stylesheets without hardcoding system.css / theme.css.
import fs from "node:fs";
import path from "node:path";

export function styleFiles(rootDir) {
  const sys = JSON.parse(fs.readFileSync(path.join(rootDir, "system.json"), "utf8"));
  return Array.isArray(sys.styles) ? sys.styles : [];
}

export function readAllStyles(rootDir) {
  return styleFiles(rootDir)
    .map(f => fs.readFileSync(path.join(rootDir, f), "utf8"))
    .join("\n");
}
