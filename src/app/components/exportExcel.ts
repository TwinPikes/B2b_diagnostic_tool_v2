import * as XLSX from "xlsx";
import {
  MODULES, QUESTIONS, AXES, Question,
  scoreQuestion, computeModuleMaturity,
  MODULE_AREAS, computeModuleAreaScores,
  KAM_AREAS, computeKAMAreaScores,
  getModuleGroupDefs, computeModuleGroupScores,
} from "./constants";
import { MODULE_PRIORITY_KEY } from "./modules/ModulePrioritySelector";

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
const SCORE_MAX = 4;

const PRIORITY_LABELS: Record<number, string> = {
  5: "Critical",
  4: "High",
  3: "Medium",
  2: "Low",
  1: "Not a Priority",
};

function getLevelLabel(score: number): string {
  if (score <= 1.5) return "Foundational";
  if (score <= 2.0) return "Developing";
  if (score <= 2.5) return "Emerging";
  if (score <= 3.0) return "Scaling";
  if (score <= 3.5) return "Advanced";
  return "Best-in-class";
}

const MODULE_SO_WHAT: Record<string, string> = {
  potential:  "Without a reliable segmentation model, resource allocation and coverage decisions are made on instinct — limiting both efficiency and growth ceiling.",
  leads:      "New logo generation is the engine of long-term revenue health. An underdeveloped lead engine creates dangerous dependency on the existing base.",
  g2m:        "Low execution predictability means growth targets are aspirational, not operational — campaigns don't convert because the activation infrastructure isn't there.",
  kam:        "Key accounts represent your highest-concentration revenue risk and your highest-potential whitespace. Underinvestment here has an asymmetric cost.",
  reporting:  "Without structured governance and performance management, commercial improvements degrade quickly — the operating system that sustains any transformation is missing.",
  tools:      "CRM and automation maturity directly constrains what is measurable and what is scalable. Low tool adoption means every improvement relies on individual effort, not system leverage.",
};

function formatAnswer(q: Question, answer: any): string {
  if (answer === undefined || answer === null || answer === "") return "";
  if (answer === "__na__") return "N/A";

  if (q.type === "source_breakdown" && Array.isArray(answer)) {
    return answer
      .map((s: any) => `${s.source || "?"}: ${s.pct ?? "?"}%`)
      .join("; ");
  }

  if (q.type === "dual_numeric" && typeof answer === "object") {
    const dn = answer as Record<string, any>;
    return `${dn.count ?? ""} / ${dn.pct ?? ""}`;
  }

  if (q.type === "numeric_text" && typeof answer === "object") {
    const nt = answer as Record<string, any>;
    const parts: string[] = [];
    if (nt.value !== undefined && nt.value !== "") parts.push(`#: ${nt.value}`);
    if (nt.revPct !== undefined && nt.revPct !== "") parts.push(`Rev%: ${nt.revPct}%`);
    if (nt.text) parts.push(nt.text);
    return parts.join(" — ");
  }

  if (q.type === "goal" && typeof answer === "object") {
    const parts: string[] = [];
    if (answer.pct !== undefined && answer.pct !== "") parts.push(`${answer.pct}%`);
    if (answer.context || answer.text) parts.push(answer.context || answer.text);
    return parts.join(" — ");
  }

  if (Array.isArray(answer)) {
    return answer.join("; ");
  }

  if (typeof answer === "object" && !Array.isArray(answer)) {
    return Object.entries(answer)
      .map(([k, v]) => `${k} (${v})`)
      .join("; ");
  }

  return String(answer);
}

function optionLabel(opt: string): string {
  const dashSplit = opt.split(" — ");
  if (dashSplit.length >= 2) return dashSplit[0];
  const colonSplit = opt.split(": ");
  if (colonSplit.length >= 2) return colonSplit[0];
  return opt.length > 100 ? opt.slice(0, 100) + "\u2026" : opt;
}

// Collect cross-module strengths & weaknesses (question-level)
function collectCrossModuleInsights(answers: Record<string, any>) {
  const strengths: Array<{ module: string; label: string; score: number }> = [];
  const weaknesses: Array<{ module: string; label: string; score: number }> = [];

  MODULES.forEach(m => {
    const qs = (QUESTIONS[m.id] || []).filter(q => q.scored);
    qs.forEach(q => {
      const s = scoreQuestion(q, answers[q.id]);
      if (s === null) return;
      const label = q.shortLabel || q.group || q.text;
      if (s >= 3.5) strengths.push({ module: m.name, label, score: s });
      if (s <= 2.5) weaknesses.push({ module: m.name, label, score: s });
    });
  });

  strengths.sort((a, b) => b.score - a.score);
  weaknesses.sort((a, b) => a.score - b.score);
  return { strengths: strengths.slice(0, 8), weaknesses: weaknesses.slice(0, 8) };
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN EXPORT
// ─────────────────────────────────────────────────────────────────────────────
export function exportToExcel(
  answers: Record<string, any>,
  companyName: string,
) {
  const wb = XLSX.utils.book_new();
  const today = new Date().toISOString().slice(0, 10);

  // Pre-compute data used across sheets
  const moduleData = MODULES.map(m => {
    const maturity = computeModuleMaturity(m.id, answers);
    const groups = getModuleGroupDefs(m.id);
    const groupScores = computeModuleGroupScores(m.id, answers);
    const scored = Object.values(groupScores).filter(v => v !== null).length;
    const pk = MODULE_PRIORITY_KEY(m.id);
    const pVal = typeof answers[pk] === "number" ? (answers[pk] as number) : null;
    const completion = groups.length > 0 ? Math.round((scored / groups.length) * 100) : 0;
    return {
      ...m, maturity, groups, groupScores, scored,
      priority: pVal, completion,
    };
  });

  const scoredModules = moduleData.filter(m => m.maturity !== null);
  const overallMaturity = scoredModules.length > 0
    ? scoredModules.reduce((s, m) => s + m.maturity!, 0) / scoredModules.length
    : null;
  const avgCompletion = moduleData.length > 0
    ? Math.round(moduleData.reduce((s, m) => s + m.completion, 0) / moduleData.length)
    : 0;

  // ── 1. EXECUTIVE SUMMARY sheet ────────────────────────────────────────────
  const execRows: any[][] = [
    ["SAM 2.0 DEEP DIAGNOSTIC — EXECUTIVE SUMMARY"],
    [],
    ["Company", companyName],
    ["Date", today],
    ["Overall Maturity Score", overallMaturity !== null ? Number(overallMaturity.toFixed(2)) : "N/A", "", overallMaturity !== null ? getLevelLabel(overallMaturity) : ""],
    ["Modules Scored", `${scoredModules.length} / ${MODULES.length}`],
    ["Average Completion", `${avgCompletion}%`],
    [],
    [],
    ["MODULE MATURITY OVERVIEW"],
    ["Module", "Maturity Score", "Max", "Level", "Strategic Priority", "Completion", "Areas Scored", "Maturity Gap"],
  ];

  moduleData.forEach(m => {
    execRows.push([
      m.name,
      m.maturity !== null ? Number(m.maturity.toFixed(1)) : "",
      SCORE_MAX,
      m.maturity !== null ? getLevelLabel(m.maturity) : "",
      m.priority !== null ? PRIORITY_LABELS[m.priority] || "" : "Not set",
      `${m.completion}%`,
      `${m.scored} / ${m.groups.length}`,
      m.maturity !== null ? Number((SCORE_MAX - m.maturity).toFixed(1)) : "",
    ]);
  });

  // Group / Sub-area scores per module
  execRows.push([]);
  execRows.push([]);
  execRows.push(["MODULE SUB-AREA SCORES"]);
  execRows.push(["Module", "Sub-Area", "Score", "Max", "Level"]);

  moduleData.forEach(m => {
    const gs = m.groupScores;
    m.groups.forEach(g => {
      const score = gs[g.id];
      execRows.push([
        m.name,
        g.label,
        score !== null ? Number(score.toFixed(1)) : "",
        SCORE_MAX,
        score !== null ? getLevelLabel(score) : "",
      ]);
    });
  });

  // Priority recommendations (composite ranking)
  execRows.push([]);
  execRows.push([]);
  execRows.push(["PRIORITY AREAS FOR COMMERCIAL TRANSFORMATION"]);
  execRows.push(["Ranked by composite urgency = Strategic Priority x Maturity Gap"]);
  execRows.push([]);
  execRows.push(["Rank", "Module", "Maturity", "Gap", "Priority Rating", "Urgency Score", "Strategic Insight"]);

  const ranked = scoredModules
    .map(m => {
      const gap = SCORE_MAX - m.maturity!;
      const effectivePriority = m.priority ?? 3;
      const urgency = effectivePriority * gap;
      return { ...m, gap, effectivePriority, urgency };
    })
    .sort((a, b) => b.urgency - a.urgency);

  ranked.forEach((m, i) => {
    execRows.push([
      i + 1,
      m.name,
      Number(m.maturity!.toFixed(1)),
      Number(m.gap.toFixed(1)),
      m.priority !== null ? PRIORITY_LABELS[m.priority] : "Medium (default)",
      Number(m.urgency.toFixed(1)),
      MODULE_SO_WHAT[m.id] || "",
    ]);
  });

  // Top Strengths & Weaknesses
  const { strengths, weaknesses } = collectCrossModuleInsights(answers);

  execRows.push([]);
  execRows.push([]);
  execRows.push(["CAPABILITY HIGHLIGHTS — TOP STRENGTHS (Score >= 3.5)"]);
  execRows.push(["Module", "Capability", "Score"]);
  if (strengths.length === 0) {
    execRows.push(["", "No strengths identified yet", ""]);
  } else {
    strengths.forEach(s => execRows.push([s.module, s.label, Number(s.score.toFixed(1))]));
  }

  execRows.push([]);
  execRows.push(["CAPABILITY HIGHLIGHTS — KEY WEAKNESSES (Score <= 2.5)"]);
  execRows.push(["Module", "Capability", "Score"]);
  if (weaknesses.length === 0) {
    execRows.push(["", "No weaknesses identified yet", ""]);
  } else {
    weaknesses.forEach(w => execRows.push([w.module, w.label, Number(w.score.toFixed(1))]));
  }

  // Strategic quadrant classification
  execRows.push([]);
  execRows.push([]);
  execRows.push(["STRATEGIC PRIORITY MATRIX CLASSIFICATION"]);
  execRows.push(["Module", "Maturity", "Priority", "Quadrant", "Recommended Action"]);

  moduleData.forEach(m => {
    if (m.maturity === null) return;
    const prio = m.priority ?? 3;
    const isHighPrio = prio >= 3;
    const isHighMat = m.maturity >= 2.75;
    let quadrant = "";
    let action = "";
    if (isHighPrio && isHighMat) { quadrant = "LEVERAGE"; action = "Protect & double down — these are competitive advantages"; }
    else if (isHighPrio && !isHighMat) { quadrant = "ACT NOW"; action = "Immediate investment required — high priority with significant gap"; }
    else if (!isHighPrio && isHighMat) { quadrant = "MAINTAIN"; action = "Strong but lower priority — maintain with minimal incremental investment"; }
    else { quadrant = "DEPRIORITIZE"; action = "Low urgency — address later as resources permit"; }

    execRows.push([
      m.name,
      Number(m.maturity.toFixed(1)),
      m.priority !== null ? PRIORITY_LABELS[m.priority] : "Not set",
      quadrant,
      action,
    ]);
  });

  const execSheet = XLSX.utils.aoa_to_sheet(execRows);
  execSheet["!cols"] = [
    { wch: 12 }, { wch: 42 }, { wch: 14 }, { wch: 10 },
    { wch: 18 }, { wch: 14 }, { wch: 14 }, { wch: 80 },
  ];
  XLSX.utils.book_append_sheet(wb, execSheet, "Executive Summary");

  // ── 2. One sheet per MODULE (detailed Q&A) ────────────────────────────────
  MODULES.forEach(m => {
    const qs = QUESTIONS[m.id] || [];
    const rows: any[][] = [
      [m.name],
      [],
      ["ID", "Section", "Question", "Type", "Scored?", "Answer (raw)", "Answer (label)", "Score", "Max"],
    ];

    qs.forEach(q => {
      const raw = answers[q.id];
      const score = q.scored ? scoreQuestion(q, raw) : null;
      const answerRaw = formatAnswer(q, raw);
      let answerLabel = answerRaw;
      if (q.type === "single" && typeof raw === "string" && raw !== "" && raw !== "__na__") {
        answerLabel = optionLabel(raw);
      }

      rows.push([
        q.id.toUpperCase(),
        q.group || "",
        q.text,
        q.type,
        q.scored ? "Yes" : "No",
        answerRaw,
        answerLabel,
        score !== null ? Number(score.toFixed(1)) : "",
        q.scored ? 4 : "",
      ]);
    });

    // Area scores at the bottom
    rows.push([]);
    rows.push(["AREA SCORES"]);
    rows.push(["Area", "Score", "Max"]);

    if (m.id === "kam") {
      const areaScores = computeKAMAreaScores(answers);
      KAM_AREAS.forEach(area => {
        const s = areaScores[area.id];
        rows.push([area.label, s !== null ? Number(s.toFixed(1)) : "", 4]);
      });
    } else {
      const areas = MODULE_AREAS[m.id];
      if (areas) {
        const areaScores = computeModuleAreaScores(m.id, answers);
        areas.forEach(area => {
          const s = areaScores[area.id];
          rows.push([area.label, s !== null ? Number(s.toFixed(1)) : "", 4]);
        });
      }
    }

    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [
      { wch: 8 },   // ID
      { wch: 38 },  // Section
      { wch: 80 },  // Question
      { wch: 14 },  // Type
      { wch: 8 },   // Scored?
      { wch: 60 },  // Answer raw
      { wch: 40 },  // Answer label
      { wch: 8 },   // Score
      { wch: 6 },   // Max
    ];
    const sheetName = m.name.length > 31 ? m.name.slice(0, 31) : m.name;
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  });

  // ── 3. Write & download ────────────────────────────────────────────────────
  const safeName = companyName.replace(/[^a-zA-Z0-9_-]/g, "_") || "Diagnostic";
  XLSX.writeFile(wb, `SAM_Diagnostic_${safeName}_${today}.xlsx`);
}