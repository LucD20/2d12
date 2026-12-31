// v0.1.7 (Lucas: "Design A"; foundry/mockups/keep-fighting): the Down window's inside, pure. The head: portrait, name, Dying or Shattered, the damage
// against the Health Pool with a mark where it is reached. Then one line for each moment of the fight, the two answers side by side, each button under
// its own column. down.mjs opens it (pickwindow.mjs, class pw-down); the CSS is items-dialogs.css "The Down window". Rules: the book, Chapter 4.
import { esc } from "./util.mjs";
import { nonlethalFull } from "./healthboxes.mjs";

const sg = n => { const v = Math.trunc(Number(n) || 0); return v < 0 ? `\u2212${-v}` : `+${v}`; };
export const DOWN_KINDS = { dying: { l: "Dying", attr: "body", check: "Body Check", cls: "v", stop: "Collapse" }, shattered: { l: "Shattered", attr: "mind", check: "Mind Check", cls: "r", stop: "Give up" } };
const T = n => `<b>Tier ${n}</b>`;

/** Pure: what the head and the rows read of a creature. slowed: the value its Down rider gives (down.mjs downSlowed). */
export const downFacts = (actor, slowed = 1) => { const s = actor?.system ?? {}; return { name: String(actor?.name ?? ""), img: String(actor?.img ?? ""), pool: Number(s.pool) || 0, vig: Number(s.bodyDamage) || 0, res: Number(s.mindDamage) || 0,
  total: Number(s.totalDamage) || 0, nonlethal: Number(s.nonlethal) || 0, grit: Number(s.grit) || 0, dominant: String(s.dominant ?? ""), body: Number(s.attributes?.body) || 0, mind: Number(s.attributes?.mind) || 0,
  bodyWounds: Number(s.bodyWounds) || 0, mindWounds: Number(s.mindWounds) || 0, slowed }; };

const acts = n => `You act with ${n} AP less (Slowed ${n})`;
const OUT = "No Actions; you are Prone and drop everything you hold";
const FOES = ["Enemies", "Attack you like anyone else", "Normally don't attack you"];
/** Pure: each question: { kind, q, cols, rows: [label, left, right] or [label, both], btns: [[key, label], [key, label]] }. lead: what just happened. */
export function fightQuestion(p, kind, lead = "") {
  const k = DOWN_KINDS[kind], table = `${k.l} Table`;
  return { kind, q: lead, cols: ["Fighting", "Unconscious"], btns: [["fight", "Keep fighting"], ["collapse", k.stop]], rows: [
    ["Your turn", acts(p.slowed), OUT],
    [`End of turn<br>${k.check} ${sg(p[k.attr])}`, `${T(1)}: ${table}`, `${T(1)}: ${table}<br>${T(3)}: you stabilize`],
    ["New damage", `Vigor: Body Check ${sg(p.body)}<br>Resolve: Mind Check ${sg(p.mind)}<br>${T("1 or 2")}: ${table}`, `${table}, with no Check`],
    FOES,
    ["Later", `You may ${k.stop.toLowerCase()} after a Check`, "You can't wake while Down"]] };
}
/** The Check of a Desperate creature whose Nonlethal damage is at its full Grit or higher: by its Dominant Damage; a tie, the better of the two. */
export const desperateAttr = p => (p.dominant === "Body" ? "body" : p.dominant === "Mind" ? "mind" : p.mind > p.body ? "mind" : "body");
/** lead: what happened (else, that a Nonlethal hit took them Down). At the full Grit or higher, keeping up asks for Checks. */
export function nonlethalQuestion(p, lead = "") {
  const full = nonlethalFull(p), at = desperateAttr(p), check = `${at === "body" ? "Body" : "Mind"} Check ${sg(p[at])}<br>${T(1)}: you fall Unconscious`;
  return { kind: "", q: lead || (full ? `You are Down, and your Nonlethal damage (${p.nonlethal}) is at your full Grit (${p.grit}) or higher.` : "A Nonlethal hit took you Down."), cols: ["Desperate", "Unconscious"], btns: [["desperate", "Keep fighting"], ["unconscious", "Fall Unconscious"]], rows: [
    ["Your turn", acts(p.slowed), OUT],
    full ? ["End of turn", check, "No Check"] : ["End of turn", "No Check"],
    ["Nonlethal damage", full ? "The same Check" : `At ${p.grit}, your full Grit (now ${p.nonlethal}), you make Checks to stay up`, "You become Dying or Shattered and roll on its Table"],
    ["Lethal damage", "You become Dying or Shattered and roll on its Table"],
    FOES] };
}
/** Pure: what a Table is rolled with (roll.mjs rollTable): 2d12 less the Attribute, 1d6 more a Wound of its kind. */
const tableDice = (at, wounds) => `2d12${at ? ` ${at > 0 ? "\u2212" : "+"} ${Math.abs(at)}` : ""}${wounds ? ` + ${wounds}d6` : ""}`;
export const tieQuestion = p => ({ kind: "", q: "Your Vigor and your Resolve ran out together. Which do you become?", cols: null, btns: [["dying", "Dying"], ["shattered", "Shattered"]], rows: [
  ["End of turn", `Body Check ${sg(p.body)}`, `Mind Check ${sg(p.mind)}`], ["Table", `Dying Table, ${tableDice(p.body, p.bodyWounds)}`, `Shattered Table, ${tableDice(p.mind, p.mindWounds)}`]] });
export const checkQuestion = (p, kind, dealt) => ({ kind, q: `The hit dealt ${dealt} Vigor and ${dealt} Resolve damage. Which Check do you make?`, cols: null, btns: [["body", "Body Check"], ["mind", "Mind Check"]], rows: [
  ["Modifier", sg(p.body), sg(p.mind)], ["Result", `${T("1 or 2")}: ${DOWN_KINDS[kind].l} Table. ${T(3)}: no effect.`]] });

/** Pure: the window's inside. p: downFacts; q: a question above. */
export function downWindowHtml(p, q) {
  const k = DOWN_KINDS[q.kind], max = Math.max(p.total, p.pool, 1), pc = n => `${(100 * n / max).toFixed(2)}%`;
  const st = k ? `<span class="kf-st ${k.cls}"><img src="systems/twod12/icons/conditions/painted/${q.kind}.svg" alt="">${k.l}</span>` : '<span class="kf-st">Down</span>';
  const up = p.total - p.pool + 1, row = r => `<div class="kf-r"><span class="k">${r[0]}</span>${r.length === 2 ? `<span class="both">${r[1]}</span>` : `<span>${r[1]}</span><span>${r[2]}</span>`}</div>`;
  const btn = ([key, l]) => `<button type="button" class="cw-btn" data-key="pick:one:${key}" data-row="one" data-k="${key}">${esc(l)}</button>`;
  return `<header class="cw-head kf-head"><img class="kf-port" src="${esc(p.img)}" alt=""><div><div class="kf-l1"><h1>${esc(p.name)}</h1>${st}</div>
    <p class="kf-dmg"><span>Damage ${p.total} / ${p.pool}.${up > 0 ? ` Remove ${up} and you are no longer Down.` : ""}</span><span class="kf-pn"><i class="dti dti-v"></i>${p.vig}</span><span class="kf-pn"><i class="dti dti-r"></i>${p.res}</span></p>
    <div class="kf-bar" role="img" aria-label="Vigor damage ${p.vig}, Resolve damage ${p.res}, Health Pool ${p.pool}"><i class="v" style="width:${pc(p.vig)}"></i><i class="r" style="width:${pc(p.res)}"></i><i class="mk" style="left:calc(${pc(p.pool)} - 2px)"></i></div></div></header>
  <div class="kf-body">${q.q ? `<p class="kf-q">${esc(q.q)}</p>` : ""}${q.cols ? `<div class="kf-r h"><span></span><span>${q.cols[0]}</span><span>${q.cols[1]}</span></div>` : ""}${q.rows.map(row).join("")}</div>
  <footer class="kf-foot">${q.btns.map(btn).join("")}</footer>`;
}
