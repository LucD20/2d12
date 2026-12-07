// v0.0.702 (Ch. 14 Encounter Score): Standalone Mixed Encounter Builder ApplicationV2.
import { encounterScore } from "./roundrules.mjs";
import { esc } from "./util.mjs";

const { ApplicationV2 } = foundry.applications?.api ?? {};

export const GENERIC_RANKS = [
  { key: "minion", name: "Minion (30 CV)", cv: 30, minion: true },
  { key: "grunt", name: "Grunt (50 CV)", cv: 50, minion: false },
  { key: "standard", name: "Standard (100 CV)", cv: 100, minion: false },
  { key: "elite", name: "Elite (200 CV)", cv: 200, minion: false }
];

/** Pure: summarize a mixed encounter roster for `nPcs` PCs using `roundrules.mjs encounterScore`. */
export function buildEncounterSummary(entries = [], nPcs = 4) {
  const n = Math.max(1, Math.trunc(Number(nPcs)) || 4);
  const cvs = [];
  let minionCount = 0;
  for (const e of entries) {
    const qty = Math.max(0, Math.trunc(Number(e.qty)) || 0);
    for (let i = 0; i < qty; i++) {
      const minion = e.minion ?? Number(e.cv) === 30;
      if (minion) minionCount++;
      cvs.push({ cv: Number(e.cv) || 0, minion });
    }
  }
  const sc = encounterScore(cvs, n);
  const halfPriceMinions = Math.max(0, minionCount - n);
  return { n, totalEnemies: cvs.length, minionCount, halfPriceMinions, score: sc };
}

export class EncounterBuilderWindow extends (ApplicationV2 ?? class {}) {
  static DEFAULT_OPTIONS = {
    id: "twod12-encounter-builder",
    classes: ["twod12", "twod12-styled", "pickwin"],
    window: { title: "2d12 Encounter Builder", resizable: true },
    position: { width: 560, height: "auto" }
  };

  constructor() {
    super();
    const combatPcs = (game.combat?.combatants ?? []).filter(c => c.actor?.type === "character").length;
    const worldPcs = (game.actors ?? []).filter(a => a.type === "character" && a.hasPlayerOwner).length;
    this.nPcs = combatPcs || worldPcs || 4;
    this.entries = [];
  }

  async _renderHTML() {
    const sum = buildEncounterSummary(this.entries, this.nPcs);
    const npcs = (game.actors ?? []).filter(a => a.type === "npc").sort((a, b) => a.name.localeCompare(b.name));
    const head = sum.score
      ? `<div class="pw-head"><b>Encounter Score ${sum.score.score}</b> · <span class="es-band is-${sum.score.cls}">${esc(sum.score.band)}</span> <small>(T=${sum.score.T.toFixed(2)}, Q=${sum.score.Q.toFixed(2)}${sum.halfPriceMinions ? `, ${sum.halfPriceMinions} half-price Minion${sum.halfPriceMinions === 1 ? "" : "s"}` : ""})</small></div>`
      : `<div class="pw-head">Add enemies below to calculate the Ch. 14 Encounter Score.</div>`;
    const npcOpts = [
      ...GENERIC_RANKS.map(r => `<option value="gen:${r.key}">${esc(r.name)}</option>`),
      ...npcs.map(a => `<option value="act:${a.id}">${esc(a.name)} (${a.system?.cv ?? 100} CV${a.system?.isMinion ? ", Minion" : ""})</option>`)
    ].join("");
    const rows = this.entries.length
      ? this.entries.map((e, i) => `<div class="cw-attr"><span><b>${esc(e.name)}</b> <small>${e.cv} CV${e.minion ? " · Minion" : ""}</small></span><span class="sk-step"><button type="button" data-eb="dec" data-i="${i}">−</button><b>${e.qty}</b><button type="button" data-eb="inc" data-i="${i}">+</button></span></div>`).join("")
      : `<p class="sk-none">No enemies in this encounter yet.</p>`;
    const div = document.createElement("div");
    div.className = "pw-body";
    div.style.padding = "12px";
    div.innerHTML = `${head}
      <div class="cw-attr"><span>Party size (PCs)</span><span class="sk-step"><button type="button" data-eb="pc-dec">−</button><b>${this.nPcs}</b><button type="button" data-eb="pc-inc">+</button></span></div>
      <div class="cw-attr"><select data-eb-pick style="flex:1">${npcOpts}</select><button type="button" data-eb="add" style="margin-left:8px">+ Add</button></div>
      <div style="margin:10px 0">${rows}</div>
      <div class="cw-attr"><span></span><span><button type="button" data-eb="clear">Clear</button></span></div>`;
    return div;
  }

  _replaceHTML(result, content) {
    content.replaceChildren(result);
    content.querySelectorAll("[data-eb]").forEach(b => b.addEventListener("click", () => {
      const act = b.dataset.eb, i = Number(b.dataset.i);
      if (act === "pc-dec") this.nPcs = Math.max(1, this.nPcs - 1);
      else if (act === "pc-inc") this.nPcs = Math.min(12, this.nPcs + 1);
      else if (act === "inc" && this.entries[i]) this.entries[i].qty++;
      else if (act === "dec" && this.entries[i]) { this.entries[i].qty--; if (this.entries[i].qty <= 0) this.entries.splice(i, 1); }
      else if (act === "clear") this.entries = [];
      else if (act === "add") {
        const val = content.querySelector("[data-eb-pick]")?.value ?? "";
        if (val.startsWith("gen:")) {
          const g = GENERIC_RANKS.find(r => r.key === val.slice(4));
          if (g) {
            const ex = this.entries.find(x => x.key === val);
            if (ex) ex.qty++; else this.entries.push({ key: val, name: g.name, cv: g.cv, minion: g.minion, qty: 1 });
          }
        } else if (val.startsWith("act:")) {
          const a = game.actors?.get(val.slice(4));
          if (a) {
            const ex = this.entries.find(x => x.key === val);
            if (ex) ex.qty++; else this.entries.push({ key: val, name: a.name, cv: Number(a.system?.cv) || 100, minion: !!a.system?.isMinion, qty: 1 });
          }
        }
      }
      this.render();
    }));
  }
}

let builderApp = null;
export function openEncounterBuilder() {
  if (!builderApp) builderApp = new EncounterBuilderWindow();
  return builderApp.render({ force: true });
}
