// v0.0.702 (Ch. 14 Encounter Score), redesigned v0.0.718 (E3 Option A: Two-Column Illuminated Ledger Studio).
import { encounterScore } from "./roundrules.mjs";
import { esc } from "./util.mjs";

const { ApplicationV2 } = foundry.applications?.api ?? {};

export const GENERIC_RANKS = [
  { key: "minion", name: "Minion (30 CV)", short: "Minion", cv: 30, rank: "minion", minion: true },
  { key: "grunt", name: "Grunt (50 CV)", short: "Grunt", cv: 50, rank: "grunt", minion: false },
  { key: "standard", name: "Standard (100 CV)", short: "Standard", cv: 100, rank: "standard", minion: false },
  { key: "elite", name: "Elite (200 CV)", short: "Elite", cv: 200, rank: "elite", minion: false }
];

const rankOf = (cv, minion) => (minion || cv <= 35 ? "minion" : cv <= 70 ? "grunt" : cv >= 170 ? "elite" : "standard");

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

/** Pure: map an Encounter Score onto the 4 equal-width meter bands (Easy 0–25 -> 0–25%, Normal 25–45 -> 25–50%, Hard 45–55 -> 50–75%, Deadly 55–85+ -> 75–100%). */
export function encounterMeterPct(score) {
  const s = Math.max(0, Number(score) || 0);
  let p;
  if (s <= 25) p = (s / 25) * 25;
  else if (s <= 45) p = 25 + ((s - 25) / 20) * 25;
  else if (s <= 55) p = 50 + ((s - 45) / 10) * 25;
  else p = 75 + Math.min(1, (s - 55) / 30) * 25;
  return Math.max(3, Math.min(98, p));
}

export class EncounterBuilderWindow extends (ApplicationV2 ?? class {}) {
  static DEFAULT_OPTIONS = {
    id: "twod12-encounter-builder",
    classes: ["twod12", "twod12-styled", "pickwin", "twod12-eb"],
    window: { title: "Encounter builder", resizable: true },
    position: { width: 680, height: "auto" }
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
    const sc = sum.score;
    const pct = sc ? encounterMeterPct(sc.score) : 0;

    const hero = `<div class="eb-hero">
      <div class="eb-score">
        <span class="eb-num">${sc ? sc.score : "&mdash;"}</span>
        ${sc ? `<span class="eb-band is-${esc(sc.cls)}">${esc(sc.band)}</span>` : `<span class="eb-empty-note">No enemies yet.</span>`}
        ${sc ? `<span class="eb-meta">T (the CVs added up) ${sc.T.toFixed(2)} &middot; Q (their squares added up) ${sc.Q.toFixed(2)}${sum.halfPriceMinions ? ` &middot; ${sum.halfPriceMinions} half-price Minion${sum.halfPriceMinions === 1 ? "" : "s"}` : ""}</span>` : ""}
      </div>
      <div class="eb-party">
        <span>PCs</span>
        <span class="eb-step"><button type="button" data-eb="pc-dec" aria-label="Remove PC">&minus;</button><b>${this.nPcs}</b><button type="button" data-eb="pc-inc" aria-label="Add PC">+</button></span>
      </div>
    </div>
    <div class="eb-meter-wrap">
      <div class="eb-meter">${sc ? `<div class="eb-needle" style="left:${pct.toFixed(1)}%"></div>` : ""}</div>
      <div class="eb-ticks"><span>Easy</span><span>Normal</span><span>Hard</span><span>Deadly</span></div>
    </div>`;

    const rosterRows = this.entries.length
      ? this.entries.map((e, i) => {
        const rk = e.rank ?? rankOf(Number(e.cv) || 100, !!e.minion);
        return `<div class="eb-row rk-${rk}">
          <div class="eb-row-info"><b>${esc(e.name)}</b><small>${e.cv} CV${e.minion ? " &middot; Minion" : ""} &middot; Subtotal ${e.cv * e.qty} CV</small></div>
          <span class="eb-step"><button type="button" data-eb="dec" data-i="${i}" aria-label="Remove one">&minus;</button><b>${e.qty}</b><button type="button" data-eb="inc" data-i="${i}" aria-label="Add one">+</button></span>
        </div>`;
      }).join("")
      : `<div class="eb-none">No enemies in this encounter yet.</div>`;

    const genericBtns = GENERIC_RANKS.map(r => `<button type="button" class="eb-rk rk-${r.rank}" data-eb="add-gen" data-k="${r.key}"><span>+ ${esc(r.short)}</span><small>${r.cv}</small></button>`).join("");
    const npcList = npcs.length
      ? npcs.map(a => {
        const cv = Number(a.system?.cv) || 100, minion = !!a.system?.isMinion;
        return `<div class="eb-npc"><span><b>${esc(a.name)}</b> <small>${cv} CV${minion ? " &middot; Minion" : ""}</small></span><button type="button" data-eb="add-act" data-id="${esc(a.id)}" aria-label="Add ${esc(a.name)}">+</button></div>`;
      }).join("")
      : `<div class="eb-none">No NPC actors in this world yet.</div>`;

    const div = document.createElement("div");
    div.className = "eb-wrap";
    div.innerHTML = `${hero}
      <div class="eb-cols">
        <div class="eb-col">
          <h4>Enemies (${sum.totalEnemies})</h4>
          <div class="eb-roster">${rosterRows}</div>
        </div>
        <div class="eb-col eb-add-col">
          <h4>By rank</h4>
          <div class="eb-ranks">${genericBtns}</div>
          <h4>This world's NPCs</h4>
          <div class="eb-npcs">${npcList}</div>
        </div>
      </div>
      <div class="eb-foot">
        <span>${sum.totalEnemies} ${sum.totalEnemies === 1 ? "enemy" : "enemies"} &middot; ${this.nPcs} PCs</span>
        <button type="button" class="eb-clear" data-eb="clear"${this.entries.length ? "" : " disabled"}>Clear</button>
      </div>`;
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
      else if (act === "add-gen") {
        const g = GENERIC_RANKS.find(r => r.key === b.dataset.k);
        if (g) {
          const key = `gen:${g.key}`, ex = this.entries.find(x => x.key === key);
          if (ex) ex.qty++; else this.entries.push({ key, name: g.short, cv: g.cv, rank: g.rank, minion: g.minion, qty: 1 });
        }
      } else if (act === "add-act") {
        const a = game.actors?.get(b.dataset.id);
        if (a) {
          const key = `act:${a.id}`, cv = Number(a.system?.cv) || 100, minion = !!a.system?.isMinion;
          const ex = this.entries.find(x => x.key === key);
          if (ex) ex.qty++; else this.entries.push({ key, name: a.name, cv, rank: rankOf(cv, minion), minion, qty: 1 });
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
