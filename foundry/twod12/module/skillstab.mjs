// v0.0.662 (the sheets pass, item 3; foundry/mockups/skills-tab/skills-A.html, variation A, Lucas's answers in its brief.md; book, Chapter 11, Skills):
// the PC sheet's Skills tab. Pure: the sheet (pcsheet.mjs / actor-sheets.mjs) hands in the character's data and its Skill Talents' cards. One ruled table:
// the twelve skills (the points, then the two totals: each a button that opens the Check window), Knowledge (its two subjects, one pair of totals),
// general knowledge (Mind); then the Skill Talent(s) and the four Art slots (also on the Build tab). Edit (offered during Stage 0 on a Rest, before the
// class is taken, or to a GM): the points as steppers, the subjects as fields. A skill uses the Attribute alone (a Stage increase never counts on a Check).
import { TWOD12 } from "./config.mjs";
import { esc } from "./util.mjs";

export const KNOWLEDGE_START = 2;   // Chapter 11, Knowledge: starts at +2, one number for both subjects
export const ART_LEVELS = [3, 7, 11, 15];
const sg = n => { const v = Math.trunc(Number(n) || 0); return v < 0 ? `−${-v}` : `+${v}`; };

/** Pure: the cap of a skill at a level (Chapter 11, Skill Points: +2 in Stage 0, +3 in Stages 1 and 2, +4 from level 12). */
export const skillCap = level => { const l = Math.max(1, Math.trunc(Number(level)) || 1); return l >= 12 ? 4 : l >= 4 ? 3 : 2; };
/** Pure: the skill points a character has at a level (3 at level 1, 1 more at each odd level from 3; a class may give more: extra). */
export const skillPoints = (level, extra = 0) => { const l = Math.max(1, Math.min(15, Math.trunc(Number(level)) || 1)); return 3 + Math.floor((l - 1) / 2) + (Math.trunc(Number(extra)) || 0); };
/** Pure: the points spent: every skill's, and Knowledge's above its start. */
export const pointsSpent = sys => Object.keys(TWOD12.skills).reduce((n, k) => n + Math.max(0, Math.trunc(Number(sys?.skills?.[k]) || 0)), 0) + Math.max(0, (Math.trunc(Number(sys?.knowledge?.value ?? KNOWLEDGE_START)) || 0) - KNOWLEDGE_START);

/**
 * Pure (Lucas's answer 2: points move only on a Rest during Stage 0): why the points can't be moved now, or "". Free before the class is taken (the
 * build); then only during Stage 0 after a Rest; a GM always can.
 */
export function skillEditLock({ gm = false, hasClass = true, stage = 0, rested = false, unspent = false } = {}) {
  if (gm || !hasClass || unspent) return "";
  if ((Math.trunc(Number(stage)) || 0) > 0) return "Skill points can only move during Stage 0.";
  return rested ? "" : "Skill points move on a Rest: complete a Rest first.";
}

/**
 * Pure: a stepper's next value for a skill (or "knowledge"), kept inside its rules: 0 to the cap (Knowledge from +2), and no more points than the
 * character has. Returns the value to save, or null when the click does nothing.
 */
export function stepSkill(sys, key, d, level) {
  const cap = skillCap(level), isK = key === "knowledge", cur = Math.trunc(Number(isK ? (sys?.knowledge?.value ?? KNOWLEDGE_START) : sys?.skills?.[key]) || 0);
  const next = cur + (Math.sign(Number(d)) || 0), lo = isK ? KNOWLEDGE_START : 0;
  if (next < lo || next > cap || next === cur) return null;
  if (next > cur && pointsSpent(sys) >= skillPoints(level)) return null;
  return next;
}

/** Pure: the tab's model. sys: the character's system data; opts: { edit, lock (skillEditLock's reason), talents: [card HTML], arts: [{ level, name }] }. */
export function skillsModel(sys = {}, { edit = false, lock = "", talents = [], arts = [] } = {}) {
  const level = Math.max(1, Math.trunc(Number(sys.level)) || 1), cap = skillCap(level), have = skillPoints(level), spent = pointsSpent(sys);
  const at = k => Math.trunc(Number(sys.attributes?.[k]) || 0);
  const pts = k => Math.max(0, Math.trunc(Number(sys.skills?.[k]) || 0));
  const canAdd = spent < have;
  const rows = Object.entries(TWOD12.skills).map(([k, s]) => ({ k, label: s.label, pts: pts(k), up: canAdd && pts(k) < cap, down: pts(k) > 0, totals: s.attrs.map(a => ({ a, l: TWOD12.attributes[a], v: pts(k) + at(a) })) }));
  const kv = Math.max(KNOWLEDGE_START, Math.trunc(Number(sys.knowledge?.value ?? KNOWLEDGE_START)) || KNOWLEDGE_START);
  const subjects = [0, 1].map(i => String(sys.knowledge?.subjects?.[i] ?? ""));
  return { level, cap, have, spent, edit: !!edit && !lock, lock, rows, canEdit: !lock,
    knowledge: { v: kv, up: canAdd && kv < cap, down: kv > KNOWLEDGE_START, subjects, totals: ["mind", "instinct"].map(a => ({ a, l: TWOD12.attributes[a], v: kv + at(a) })) },
    general: { a: "mind", l: TWOD12.attributes.mind, v: at("mind") }, talents, arts: ART_LEVELS.map(l => ({ level: l, name: arts.find(x => x.level === l)?.name ?? "" })) };
}

const total = (key, t, what) => `<button type="button" class="sk-t" data-action="rollSkill" data-skill="${key}" data-attr="${t.a}" aria-label="Roll ${esc(what)} with ${esc(t.l)}"><span>${esc(t.l)}</span><b>${sg(t.v)}</b></button>`;
const stepper = (key, v, up, down, label) => `<span class="sk-step"><button type="button" data-action="stepSkill" data-skill="${key}" data-d="-1"${down ? "" : " disabled"} aria-label="1 less in ${esc(label)}">&minus;</button><b>${v}</b><button type="button" data-action="stepSkill" data-skill="${key}" data-d="1"${up ? "" : " disabled"} aria-label="1 more in ${esc(label)}">+</button></span>`;

/** Pure: the tab's HTML. */
export function skillsHtml(m) {
  const btn = m.canEdit ? `<button type="button" class="sk-btn" data-action="toggleSkills" aria-pressed="${m.edit}">${m.edit ? "Done" : "Edit"}</button>` : "";
  const head = `<div class="ps2-band"><b>Skills</b><span class="sk-sum">Skill points <b>${m.spent} / ${m.have}</b><i>&middot;</i>Cap <b>+${m.cap}</b></span>${btn}</div>`;
  const pts = (key, v, up, down, label) => (m.edit ? stepper(key, v, up, down, label) : `<b class="v${v ? "" : " z"}">${v}</b>`);
  const rows = m.rows.map(r => `<div class="sk-r${r.pts ? " has" : ""}"><span class="sk-n">${esc(r.label)}</span><span class="sk-p">${pts(r.k, r.pts, r.up, r.down, r.label)}</span>${r.totals.map(t => total(r.k, t, r.label)).join("")}</div>`).join("");
  const k = m.knowledge;
  const subj = m.edit ? `<span class="sk-subj e">${k.subjects.map((s, i) => `<input type="text" data-subject="${i}" value="${esc(s)}" aria-label="Knowledge subject ${i + 1}">`).join("")}</span>`
    : `<span class="sk-subj">${k.subjects.filter(Boolean).map(esc).join("<i>&middot;</i>") || "<em>No subjects written yet.</em>"}</span>`;
  const kn = `<div class="sk-r sk-kn has"><span class="sk-n">Knowledge</span><span class="sk-p">${pts("knowledge", k.v, k.up, k.down, "Knowledge")}</span>${k.totals.map(t => total("knowledge", t, "Knowledge")).join("")}${subj}</div>`;
  const gk = `<div class="sk-r sk-gk"><span class="sk-n">General knowledge</span><span class="sk-p"></span>${total("general", m.general, "general knowledge")}<span></span></div>`;
  const table = `<div class="sk-tbl skA"><div class="sk-r sk-hd"><span>Skill</span><span class="sk-p">Points</span><span class="sk-c">Check</span></div>${rows}${kn}${gk}</div>`;
  const tal = `<div class="ps2-band"><b>Skill Talent${m.talents.length > 1 ? "s" : ""}</b><span class="ps2-bsub">${m.level >= 3 ? "Levels 1 & 3" : "Level 1"}</span></div>${m.talents.length ? m.talents.join("") : `<p class="sk-none">No Skill Talent yet.</p>`}`;
  const arts = `<div class="ps2-band"><b>Arts</b><span class="ps2-bsub">to be decided</span></div><div class="sk-arts">${m.arts.map(a => `<div class="sk-art"><b>Level ${a.level}</b><span>${esc(a.name)}</span></div>`).join("")}</div>`;
  return `<div class="skt${m.edit ? " editing" : ""}">${head}${table}${tal}${arts}</div>`;
}
