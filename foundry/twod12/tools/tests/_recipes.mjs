// The homebrew recipes of foundry/effects-recipes.md, read from the file itself (t751 checks them; this is no test by itself).
//   recipes(): [{ n, title, host, sys, also: [{ name, host, sys }], reads }]     reads: the line the file has after "- Reads: "
//   saidOf(R, { host, sys }): what the sheet's sentences say of it
import fs from "node:fs";
export const FILE = new URL("../../../effects-recipes.md", import.meta.url), GUIDE = new URL("../../../../wiki/kit-text.md", import.meta.url);
const HOSTS = [[/^On an Effect/, "effect"], [/^On a Feature/, "feature"], [/^On a Talent/, "talent"], [/^On an Action/, "action"], [/^On a weapon/, "weapon"], [/^On Gear/, "gear"], [/^On a Folk/, "folk"]];
/** letter: "R" the recipes, "G" the guide's kit (wiki/kit-text.md, the same form; t760). */
export function recipes(file = FILE, letter = "R") {
  const out = [];
  let r = null, host = "", name = "", code = null;
  for (const l of fs.readFileSync(file, "utf8").split("\n")) {
    if (code) { if (l === "```") { const sys = JSON.parse(code.join("\n")); if (name) r.also.push({ name, host, sys }); else r.sys = sys; code = null; } else code.push(l); continue; }
    const h = new RegExp(`^### ${letter}(\\d+)\\. (.+)$`).exec(l), w = /^With an? (Effect|Action), (.+):$/.exec(l);
    if (h) { r = { n: Number(h[1]), title: h[2], also: [], reads: "" }; out.push(r); name = ""; host = ""; } else if (!r) continue;
    else if (w) { host = w[1].toLowerCase(); name = w[2]; } else if (l === "```json") code = [];
    else if (l.startsWith("- Reads: ")) r.reads = l.slice(9);
    else for (const [re, k] of HOSTS) if (re.test(l) && !r.sys) { host = k; r.host = k; }
  }
  return out;
}
export function saidOf(R, { sys }) {
  const plain = t => R.plainText(t);
  return [...(sys.versions ?? []).filter(v => v.spends?.amount).map(v => `Costs ${v.ap} AP · ${v.spends.amount} ${v.spends.name}.`), ...(sys.rules ?? []).map(x => plain(R.sentence(R.normRule(x)))), ...(sys.where === "onMap" ? [plain(R.zoneSentence(sys.zone))] : []),
    ...(sys.ends && Object.keys(sys.ends).length ? [plain(R.endsSentence(sys.ends))] : []), ...(sys.trigger ? [plain(R.triggerSentence(sys.trigger, sys.reactionKind ?? "trigger"))] : [])];
}
