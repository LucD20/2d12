// v0.0.702 (Ch. 18 The Lead Check & Group Check): GM helper to identify the highest-total PC, check Routine eligibility,
// and post a clickable Lead or Group Check prompt (with Blind GM option).
import { TWOD12, doomStatus } from "./config.mjs";
import { esc } from "./util.mjs";
import { canTakeRoutine } from "./checkwindow.mjs";

export const SKILL_DCS = [
  { dc: 11, label: "Easy (11)" },
  { dc: 13, label: "Normal (13)" },
  { dc: 16, label: "Hard (16)" },
  { dc: 19, label: "Very hard (19)" },
  { dc: 22, label: "Extreme (22)" }
];

/** Pure: compute each PC's total for `(skillKey, attrKey)` and identify the lead PC(s). */
export function pickLeadPc(actors, skillKey, attrKey, dc = 13) {
  const rows = (actors ?? []).filter(a => a && (a.type === "character" || !a.type)).map(a => {
    const s = a.system ?? {};
    const attr = Math.trunc(Number(s.attributes?.[attrKey]) || 0);
    const pts = skillKey === "knowledge"
      ? Math.trunc(Number(s.knowledge?.value ?? 2)) || 0
      : skillKey === "general" || !skillKey
        ? 0
        : Math.max(0, Math.trunc(Number(s.skills?.[skillKey]) || 0));
    const total = attr + pts;
    const doomed = !!doomStatus(a);   // v0.0.741: Unconscious, or an Effect whose rules Doom every Roll (Imperiled, Squeezing)
    return { id: a.id ?? a.name, name: a.name ?? "PC", attr, pts, total, doomed, routine: canTakeRoutine({ total, dc, doomed }) };
  }).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  const best = rows.length ? rows[0].total : null;
  const leaders = best === null ? [] : rows.filter(r => r.total === best);
  return { rows, best, leaders, canRoutine: leaders.some(r => r.routine) };
}

/** GM tool: open Lead / Group Check window and post a clickable @Check prompt (or Routine Tier 2 result). */
export async function openLeadCheck() {
  if (!game.user?.isGM) return ui.notifications.warn("Only the GM can request a Lead or Group Check.");
  const pcs = (game.actors ?? []).filter(a => a.type === "character" && (a.hasPlayerOwner || game.combat?.combatants?.some(c => c.actorId === a.id)));
  const pool = pcs.length ? pcs : (game.actors ?? []).filter(a => a.type === "character");
  const skills = Object.entries(TWOD12.skills ?? {});
  const st = { skill: skills[0]?.[0] ?? "athletics", attr: skills[0]?.[1]?.attrs?.[0] ?? "body", dc: 13, blind: false, mode: "lead" };
  const { pickWith } = await import("./pickwindow.mjs");
  const sg = n => (n >= 0 ? `+${n}` : `−${-n}`);
  const result = await pickWith({
    title: "Lead / Group Check",
    model: () => {
      const info = pickLeadPc(pool, st.skill, st.attr, st.dc);
      const skillOpts = [...skills.map(([k, v]) => `<option value="${k}"${k === st.skill ? " selected" : ""}>${esc(v.label)}</option>`), `<option value="knowledge"${st.skill === "knowledge" ? " selected" : ""}>Knowledge</option>`, `<option value="general"${st.skill === "general" ? " selected" : ""}>General knowledge</option>`].join("");
      const attrOpts = Object.entries(TWOD12.attributes ?? {}).map(([k, l]) => `<option value="${k}"${k === st.attr ? " selected" : ""}>${esc(l)}</option>`).join("");
      const dcOpts = SKILL_DCS.map(d => `<option value="${d.dc}"${d.dc === st.dc ? " selected" : ""}>${esc(d.label)}</option>`).join("");
      const leadHtml = info.rows.length
        ? info.rows.map(r => `<div class="cw-attr"><span><b>${esc(r.name)}</b>${info.leaders.some(l => l.id === r.id) ? " · <em>Lead</em>" : ""}${r.routine ? " · Routine OK" : ""}</span><span><b>${sg(r.total)}</b></span></div>`).join("")
        : `<p>No player characters found in this world.</p>`;
      return {
        name: "Lead / Group Check", sub: "Ch. 18 Out-of-Combat", icon: "fa-users",
        sections: [
          { title: "Check", html: `<div class="cw-attr"><span>Skill</span><select data-lc="skill">${skillOpts}</select></div><div class="cw-attr"><span>Attribute</span><select data-lc="attr">${attrOpts}</select></div><div class="cw-attr"><span>DC</span><select data-lc="dc">${dcOpts}</select></div>` },
          { title: "Mode", choiceKey: "mode", choices: [
            { k: "lead", l: "Lead Check", sub: info.leaders.length ? `Highest total: ${info.leaders.map(x => x.name).join(" / ")} (${sg(info.best)})` : "One PC rolls for the party", on: st.mode === "lead" },
            { k: "group", l: "Group Check (all PCs)", sub: "Each PC rolls individually", on: st.mode === "group" },
            ...(info.canRoutine ? [{ k: "routine", l: "Take Routine (Tier 2)", sub: `Lead PC meets 11 + total ≥ DC ${st.dc} without rolling`, on: st.mode === "routine" }] : [])
          ] },
          { title: "Party totals", html: leadHtml }
        ],
        confirm: "Post to Chat", cancel: "Close"
      };
    },
    pick: (_r, k) => { if (["lead", "group", "routine"].includes(k)) st.mode = k; },
    onRender: el => {
      el.querySelectorAll("[data-lc]").forEach(sel => sel.addEventListener("change", () => {
        const k = sel.dataset.lc;
        if (k === "dc") st.dc = Number(sel.value) || 13;
        else { st[k] = sel.value; if (k === "skill" && TWOD12.skills?.[st.skill]?.attrs?.[0]) st.attr = TWOD12.skills[st.skill].attrs[0]; }
      }));
    },
    result: () => ({ ...st, info: pickLeadPc(pool, st.skill, st.attr, st.dc) })
  });
  if (!result) return null;
  const { sysCard } = await import("./sysmsg.mjs");
  const skLabel = result.skill === "knowledge" ? "Knowledge" : result.skill === "general" ? "General knowledge" : (TWOD12.skills?.[result.skill]?.label ?? result.skill);
  const atLabel = TWOD12.attributes?.[result.attr] ?? result.attr;
  if (result.mode === "routine") {
    const names = result.info.leaders.map(l => esc(l.name)).join(" / ") || "The party";
    await ChatMessage.create({ content: sysCard({ title: `${skLabel} Lead Check · Routine`, lead: `${names}: Tier 2`, text: `11 + total meets <b>DC ${result.dc}</b> (${esc(atLabel)}) — automatic Tier 2 without rolling.` }) });
    return result;
  }
  const who = result.mode === "lead" && result.info.leaders.length ? `Lead: <b>${result.info.leaders.map(l => esc(l.name)).join(" or ")}</b>` : "Every PC rolls";
  const raw = `${who} — @Check[${result.attr}|dc:${result.dc}|label:${skLabel} (${atLabel})]`;
  const enriched = await foundry.applications.ux.TextEditor.implementation.enrichHTML(raw);
  await ChatMessage.create({ content: sysCard({ title: result.mode === "lead" ? `${skLabel} Lead Check` : `${skLabel} Group Check`, lead: `DC ${result.dc} · ${esc(atLabel)}`, text: enriched }) });
  return result;
}
