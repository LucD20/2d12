// Run with: node tools/tests/run.mjs t809 (or node tools/tests/t809.mjs)
// v0.1.76 (Lucas, 2026-12-31: "the original simple 'coins' but with K1 color [...] the '+' sign from classic on the modern too"): the Rally Points' coins.
import fs from "node:fs";
import { lookFiles } from "../gen-look-icons.mjs";
const src = p => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8"), files = lookFiles();
let fails = 0; const say = (label, ok) => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${label}`); };
const grit = f => src(`icons/health/grit-${f}.svg`).match(/#[0-9a-f]{6}/g), modern = (g, s) => files[`icons/modern/${g}/coin-${s}.svg`], classic = s => files[`icons/classic/part/coin${s}.svg`];
for (const g of ["dark", "light"]) {
  say(`Modern, ${g}: Grit's own green, a plus on a coin left and on one about to be spent, none on a spent one`, grit(g).some(c => modern(g, "on").includes(`fill="${c}"`)) && /M7 4V10M4 7H10/.test(modern(g, "on")) && /M7 4V10M4 7H10/.test(modern(g, "go")) && !/M7 4V10/.test(modern(g, "off")));
}
say("Classic: Grit's painted green and the plus", ["", "-2"].every(s => classic(s).includes("#4aa356") && /M8 5V11M5 8H11/.test(classic(s))) && grit("classic").includes("#4aa356") && !/M8 5V11/.test(classic("-seat") + classic("-seat-light")));
say("Classic on the light sheet: a pale plus (v0.1.78, Lucas: \"classic light still has the black +\")", ["-light", "-2-light"].every(s => classic(s).includes('stroke="#fbf4e2"')) && /\.theme-light \{[^}]*coin-light\.svg[^}]*coin-2-light\.svg/.test(src("styles/look-classic-tokens.css")));
const tok = src("styles/tokens.css"), cl = src("styles/look-classic-tokens.css"), names = ["--art-coin:", "--art-coin-go:", "--art-coin-seat:"];
say("the three pictures: Modern's in both themes, Classic's own", names.every(n => tok.split(n).length === 3 && cl.includes(n)));
const sheet = src("styles/actor-sheets.css"), win = src("styles/items-dialogs.css");
say("the sheet and the Rally window take the same pictures", ["var(--art-coin)", "var(--art-coin-seat)"].every(v => sheet.includes(v) && win.includes(v)) && win.includes("var(--art-coin-go)"));
say("the hover says what each heals (the words can leave a full line)", src("templates/actor-sheet-pc.hbs").includes('data-tooltip="Each Rally Point heals {{pc.rally.heal}}"'));
console.log(fails ? `${fails} FAILED` : "all ok"); process.exit(fails ? 1 : 0);
