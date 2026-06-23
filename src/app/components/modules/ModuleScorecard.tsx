import React from "react";
import {
  C, MODULES, QUESTIONS,
  ModuleGroupDef, getModuleGroupDefs, getModuleGroupQuestions,
  computeModuleGroupScores, computeModuleMaturity, scoreQuestion,
  MODULE_AREAS,
} from "../constants";
import {
  CheckCircle2, AlertTriangle,
} from "lucide-react";
import { ModulePriorityMatrix } from "./ModulePriorityMatrix";
import { ModulePrioritySelector } from "./ModulePrioritySelector";

const SCORE_MAX = 4;

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
function isAnswered(answer: any): boolean {
  if (answer === undefined || answer === null || answer === "" || answer === "__na__") return false;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "object") return Object.keys(answer).length > 0;
  return true;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. MATURITY HEADER
// ─────────────────────────────────────────────────────────────────────────────
function MaturityHeader({ moduleId, answers }: { moduleId: string; answers: Record<string, any> }) {
  const modDef = MODULES.find(m => m.id === moduleId);
  const overall = computeModuleMaturity(moduleId, answers);
  const groups = getModuleGroupDefs(moduleId);
  const groupScores = computeModuleGroupScores(moduleId, answers);
  const scoredGroups = Object.values(groupScores).filter((v): v is number => v !== null);

  const allQs = QUESTIONS[moduleId] || [];
  const scoredQs = allQs.filter(q => q.scored);
  const answeredScored = scoredQs.filter(q => isAnswered(answers[q.id])).length;

  return (
    <div style={{
      background: `linear-gradient(135deg, ${C.navy} 0%, #1e3a5f 100%)`,
      borderRadius: 20, padding: "28px 32px",
      display: "flex", justifyContent: "space-between", alignItems: "center",
      boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
    }}>
      <div>
        <div style={{
          fontSize: 11, fontWeight: 900, color: C.gold,
          letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8,
        }}>
          {modDef?.name || moduleId} Maturity Score
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 42, fontWeight: 900, color: C.white, lineHeight: 1, letterSpacing: -1 }}>
            {overall !== null ? overall.toFixed(1) : "\u2014"}
          </span>
          <span style={{ fontSize: 18, fontWeight: 600, color: C.gray400 }}>/ {SCORE_MAX}.0</span>
        </div>
        {overall === null && (
          <div style={{ marginTop: 10, fontSize: 11, color: C.gray400, fontStyle: "italic" }}>
            Complete diagnostic questions to generate maturity score
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 32, fontWeight: 900, color: C.gold, lineHeight: 1, marginBottom: 6 }}>
            {answeredScored}<span style={{ fontSize: 20, color: C.gray400 }}>/{scoredQs.length}</span>
          </div>
          <div style={{ fontSize: 9, color: C.gray400, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>
            Scored Qs
          </div>
        </div>

        {scoredGroups.length > 0 && (
          <>
            <div style={{ width: 2, height: 50, background: "#374151", borderRadius: 2 }} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 32, fontWeight: 900, color: "#34D399", lineHeight: 1, marginBottom: 6 }}>
                {scoredGroups.length}<span style={{ fontSize: 20, color: C.gray400 }}>/{groups.length}</span>
              </div>
              <div style={{ fontSize: 9, color: C.gray400, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>
                Areas Scored
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. GROUP SCORE BARS
// ─────────────────────────────────────────────────────────────────────────────
function GroupScoreBars({ moduleId, answers }: { moduleId: string; answers: Record<string, any> }) {
  const allGroups = getModuleGroupDefs(moduleId);
  // Only show groups that contain at least one scored question
  const groups = allGroups.filter(g => {
    const groupQs = (QUESTIONS[moduleId] || []).filter(q => (q.group || "General") === g.id && q.scored);
    return groupQs.length > 0;
  });
  const groupScores = computeModuleGroupScores(moduleId, answers);

  return (
    <div style={{
      background: C.white, borderRadius: 16, padding: "20px 24px",
      border: `1.5px solid ${C.gray200}`,
    }}>
      <div style={{ fontSize: 12, fontWeight: 800, color: C.navy, marginBottom: 16 }}>
        Scores by Area
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {groups.map(g => {
          const score = groupScores[g.id];
          const scoredQs = (QUESTIONS[moduleId] || []).filter(q => (q.group || "General") === g.id && q.scored);
          const answeredCount = scoredQs.filter(q => {
            const s = scoreQuestion(q, answers[q.id]);
            return s !== null;
          }).length;
          const pct = score !== null ? (score / SCORE_MAX) * 100 : 0;

          return (
            <div key={g.id}>
              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                marginBottom: 6,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 7, flexShrink: 0,
                    background: g.color, display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <span style={{ fontSize: 9, fontWeight: 900, color: C.white, letterSpacing: 0.5 }}>
                      {g.abbr}
                    </span>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: C.navy, lineHeight: 1.2 }}>
                      {g.label}
                    </div>
                    <div style={{ fontSize: 9, color: C.gray400 }}>
                      {answeredCount}/{scoredQs.length} scored
                    </div>
                  </div>
                </div>
                <span style={{
                  fontSize: 14, fontWeight: 900,
                  color: score !== null ? g.color : C.gray300,
                }}>
                  {score !== null ? score.toFixed(1) : "\u2014"}
                  <span style={{ fontSize: 9, fontWeight: 600, color: C.gray400 }}>/{SCORE_MAX}</span>
                </span>
              </div>

              {/* Bar */}
              <div style={{
                height: 8, borderRadius: 4,
                background: C.gray100,
                overflow: "hidden",
              }}>
                <div style={{
                  height: "100%", borderRadius: 4,
                  width: `${pct}%`,
                  background: score !== null
                    ? score >= 3.5 ? "#16A34A"
                    : score >= 2.5 ? g.color
                    : "#DC2626"
                    : C.gray200,
                  transition: "width 0.4s ease",
                }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. STRENGTHS & WEAKNESSES
// ─────────────────────────────────────────────────────────────────────────────
function StrengthsWeaknesses({ moduleId, answers }: { moduleId: string; answers: Record<string, any> }) {
  const groups = getModuleGroupDefs(moduleId);
  const qs = (QUESTIONS[moduleId] || []).filter(q => q.scored);

  const insights: Array<{ label: string; score: number; group: string; color: string }> = [];
  qs.forEach(q => {
    const score = scoreQuestion(q, answers[q.id]);
    if (score !== null) {
      const g = groups.find(g => g.id === (q.group || "General"));
      insights.push({
        label: q.shortLabel || q.text,
        score,
        group: q.group || "General",
        color: g?.color || C.gray500,
      });
    }
  });

  const sorted = [...insights].sort((a, b) => b.score - a.score);
  const strengths = sorted.filter(i => i.score >= 3.5);
  const weaknesses = [...sorted].reverse().filter(i => i.score <= 2.5);

  return (
    <div style={{
      background: C.white, borderRadius: 16, padding: "20px 24px",
      border: `1.5px solid ${C.gray200}`,
    }}>
      <div style={{ fontSize: 12, fontWeight: 800, color: C.navy, marginBottom: 16 }}>
        Strengths & Weaknesses
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Strengths */}
        <div>
          <div style={{
            display: "flex", alignItems: "center", gap: 6, marginBottom: 12,
            fontSize: 10, fontWeight: 800, color: "#16A34A",
            textTransform: "uppercase", letterSpacing: 0.5,
          }}>
            <CheckCircle2 size={12} />
            Strengths (Score &ge; 3.5)
          </div>

          {strengths.length === 0 && (
            <div style={{ fontSize: 9, color: C.gray400, fontStyle: "italic", padding: "12px 0" }}>
              {insights.length > 0 ? "No top strengths yet" : "Complete more questions to identify strengths"}
            </div>
          )}

          {strengths.map((item, i) => (
            <div key={i} style={{
              padding: "10px 12px", background: "#F0FDF4",
              border: "1px solid #BBF7D0", borderRadius: 8, marginBottom: 8,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: C.navy, flex: 1, minWidth: 0, marginRight: 8 }}>
                  {item.label.length > 80 ? item.label.slice(0, 80) + "\u2026" : item.label}
                </span>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#16A34A", flexShrink: 0 }}>
                  {item.score.toFixed(1)}
                </span>
              </div>
              <div style={{ fontSize: 8, color: C.gray500 }}>{item.group}</div>
            </div>
          ))}
        </div>

        {/* Weaknesses */}
        <div>
          <div style={{
            display: "flex", alignItems: "center", gap: 6, marginBottom: 12,
            fontSize: 10, fontWeight: 800, color: "#DC2626",
            textTransform: "uppercase", letterSpacing: 0.5,
          }}>
            <AlertTriangle size={12} />
            Weaknesses (Score &le; 2.5)
          </div>

          {weaknesses.length === 0 && (
            <div style={{ fontSize: 9, color: C.gray400, fontStyle: "italic", padding: "12px 0" }}>
              {insights.length > 0 ? "No critical weaknesses identified" : "Complete more questions to identify areas for improvement"}
            </div>
          )}

          {weaknesses.map((item, i) => (
            <div key={i} style={{
              padding: "10px 12px", background: "#FEF2F2",
              border: "1px solid #FECACA", borderRadius: 8, marginBottom: 8,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: C.navy, flex: 1, minWidth: 0, marginRight: 8 }}>
                  {item.label.length > 80 ? item.label.slice(0, 80) + "\u2026" : item.label}
                </span>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#DC2626", flexShrink: 0 }}>
                  {item.score.toFixed(1)}
                </span>
              </div>
              <div style={{ fontSize: 8, color: C.gray500 }}>{item.group}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. SCORING LOGIC (expandable per-group)
// ─────────────────────────────────────────────────────────────────────────────
function ScoringLogicPanel({ moduleId, group, answers }: {
  moduleId: string; group: ModuleGroupDef; answers: Record<string, any>;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const groupQs = getModuleGroupQuestions(moduleId, group.id);
  const groupScores = computeModuleGroupScores(moduleId, answers);
  const areaScore = groupScores[group.id];

  const questionScores = groupQs.map(q => ({
    ...q,
    score: scoreQuestion(q.question, answers[q.id]),
    answered: isAnswered(answers[q.id]),
    currentAnswer: answers[q.id],
  }));

  const answeredCount = questionScores.filter(q => q.answered).length;
  const scoredValues = questionScores.map(q => q.score).filter((s): s is number => s !== null);

  return (
    <div style={{
      background: C.white,
      border: `1.5px solid ${group.border}`,
      borderRadius: 12, overflow: "hidden",
    }}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          width: "100%", padding: "14px 18px", background: group.bg,
          border: "none", cursor: "pointer",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: group.color, opacity: 0.9,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ fontSize: 10, fontWeight: 900, color: "white", letterSpacing: 0.5 }}>
              {group.abbr}
            </span>
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: C.navy }}>{group.label}</div>
            <div style={{ fontSize: 9, color: C.gray500, marginTop: 1 }}>
              {answeredCount} / {groupQs.length} answered
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 900, color: areaScore !== null ? group.color : C.gray300 }}>
            {areaScore !== null ? areaScore.toFixed(1) : "\u2014"}
            <span style={{ fontSize: 9, fontWeight: 600, color: C.gray400 }}>/{SCORE_MAX}</span>
          </span>
          <span style={{ fontSize: 12, fontWeight: 700, color: C.gray400, width: 14, textAlign: "center" }}>
            {expanded ? "\u2212" : "+"}
          </span>
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div style={{ padding: "16px 18px", borderTop: `1px solid ${group.border}` }}>
          {questionScores.map((q, qi) => {
            const opts = q.question.options || [];
            const scoreMap = q.question.scoreMap || {};
            // Skip non-scored question types in the detail view
            if (!q.question.scored) {
              return (
                <div key={q.id} style={{ marginBottom: qi < questionScores.length - 1 ? 14 : 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                    <span style={{
                      fontSize: 8, fontWeight: 800, color: C.gray400,
                      background: C.gray100, padding: "2px 5px", borderRadius: 4,
                    }}>
                      {q.id.toUpperCase()}
                    </span>
                    <span style={{ fontSize: 9, fontWeight: 600, color: C.gray400, fontStyle: "italic" }}>
                      Contextual (not scored)
                    </span>
                  </div>
                  <div style={{ fontSize: 10, color: C.gray500, lineHeight: 1.4 }}>
                    {q.question.text}
                  </div>
                  {q.answered && (
                    <div style={{
                      marginTop: 4, fontSize: 9, color: C.navy, fontWeight: 600,
                      padding: "4px 8px", background: C.gray50, borderRadius: 6, display: "inline-block",
                    }}>
                      Answered
                    </div>
                  )}
                  {qi < questionScores.length - 1 && (
                    <div style={{ borderBottom: `1px dashed ${C.gray200}`, marginTop: 14 }} />
                  )}
                </div>
              );
            }

            return (
              <div key={q.id} style={{ marginBottom: qi < questionScores.length - 1 ? 14 : 0 }}>
                {/* Question header */}
                <div style={{
                  display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8,
                }}>
                  <div style={{ flex: 1, minWidth: 0, paddingRight: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                      <span style={{
                        fontSize: 8, fontWeight: 800, color: C.gray400,
                        background: C.gray100, padding: "2px 5px", borderRadius: 4, flexShrink: 0,
                      }}>
                        {q.id.toUpperCase()}
                      </span>
                    </div>
                    <div style={{ fontSize: 10, color: C.gray500, lineHeight: 1.4 }}>
                      {q.question.text}
                    </div>
                  </div>
                  <div style={{
                    padding: "4px 10px", borderRadius: 8, flexShrink: 0,
                    background: q.score !== null ? `${group.color}12` : C.gray50,
                    border: `1px solid ${q.score !== null ? `${group.color}30` : C.gray200}`,
                  }}>
                    <span style={{
                      fontSize: 13, fontWeight: 900,
                      color: q.score !== null ? group.color : C.gray300,
                    }}>
                      {q.score !== null ? q.score.toFixed(1) : "\u2014"}
                    </span>
                  </div>
                </div>

                {/* Option rows */}
                <div style={{ display: "flex", flexDirection: "column", gap: 3, marginLeft: 4 }}>
                  {opts.map((opt, oi) => {
                    const optScore = scoreMap[opt] ?? (oi + 1);
                    // Support both plain string answer and weighted Record<string, number>
                    const isSelected = typeof q.currentAnswer === "object" && q.currentAnswer !== null && !Array.isArray(q.currentAnswer)
                      ? opt in (q.currentAnswer as Record<string, number>)
                      : Array.isArray(q.currentAnswer)
                        ? q.currentAnswer.includes(opt)
                        : q.currentAnswer === opt;
                    const weightLabel = typeof q.currentAnswer === "object" && q.currentAnswer !== null && !Array.isArray(q.currentAnswer) && opt in q.currentAnswer
                      ? (q.currentAnswer as Record<string, number>)[opt] === 3 ? "MAIN" : (q.currentAnswer as Record<string, number>)[opt] === 1 ? "MINOR" : "RELEVANT"
                      : null;
                    return (
                      <div key={opt} style={{
                        display: "flex", alignItems: "center", gap: 8,
                        padding: "5px 10px", borderRadius: 6,
                        background: isSelected ? `${group.color}10` : "transparent",
                        border: `1px solid ${isSelected ? `${group.color}40` : "transparent"}`,
                      }}>
                        <span style={{
                          width: 22, height: 18, borderRadius: 4, flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 10, fontWeight: 800,
                          background: isSelected ? group.color : C.gray100,
                          color: isSelected ? C.white : C.gray400,
                        }}>
                          {optScore}
                        </span>
                        <span style={{
                          fontSize: 10, fontWeight: isSelected ? 700 : 500,
                          color: isSelected ? C.navy : C.gray500,
                          lineHeight: 1.3, flex: 1,
                        }}>
                          {opt}
                        </span>
                        {isSelected && (
                          <span style={{ fontSize: 9, fontWeight: 800, color: group.color, flexShrink: 0 }}>
                            {weightLabel ? `SELECTED (${weightLabel})` : "SELECTED"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                  {!q.answered && (
                    <div style={{ fontSize: 9, color: C.gray400, fontStyle: "italic", padding: "4px 10px" }}>
                      Not yet answered
                    </div>
                  )}
                </div>

                {qi < questionScores.length - 1 && (
                  <div style={{ borderBottom: `1px dashed ${C.gray200}`, marginTop: 14 }} />
                )}
              </div>
            );
          })}

          {/* Calculation card */}
          <div style={{
            marginTop: 16, padding: "12px 14px",
            background: group.color + "10", borderRadius: 10,
            border: `1px solid ${group.border}`,
          }}>
            <div style={{ fontSize: 9, fontWeight: 800, color: group.color, marginBottom: 6, letterSpacing: 0.5 }}>
              AREA SCORE CALCULATION
            </div>
            {scoredValues.length > 0 ? (
              <div style={{ fontSize: 10, color: C.gray700, lineHeight: 1.6, fontFamily: "'Outfit', monospace" }}>
                <span style={{ color: C.gray500 }}>
                  ({scoredValues.map(v => v.toFixed(1)).join(" + ")}) / {scoredValues.length}
                </span>
                <span style={{ color: group.color, fontWeight: 800 }}>
                  {" = "}{(scoredValues.reduce((a, b) => a + b, 0) / scoredValues.length).toFixed(2)}
                </span>
                <span style={{ color: C.gray400, fontWeight: 600 }}>
                  {" "}/ {SCORE_MAX}.0
                </span>
              </div>
            ) : (
              <div style={{ fontSize: 9, color: C.gray500, lineHeight: 1.5 }}>
                Answer at least one scored question to generate this area score.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ScoringLogic({ moduleId, answers }: { moduleId: string; answers: Record<string, any> }) {
  const groups = getModuleGroupDefs(moduleId);
  // Only show groups that contain at least one scored question
  const scoredGroups = groups.filter(g => {
    const groupQs = (QUESTIONS[moduleId] || []).filter(q => (q.group || "General") === g.id && q.scored);
    return groupQs.length > 0;
  });
  return (
    <div>
      <div style={{
        fontSize: 13, fontWeight: 900, color: C.navy,
        marginBottom: 16, letterSpacing: 0.5, textTransform: "uppercase",
      }}>
        How Scores are Calculated
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {scoredGroups.map(g => (
          <ScoringLogicPanel key={g.id} moduleId={moduleId} group={g} answers={answers} />
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN EXPORT
// ─────────────────────────────────────────────────────────────────────────────
interface ModuleScorecardProps {
  moduleId: string;
  answers: Record<string, any>;
  onAnswer?: (qId: string, val: any) => void;
  narrativeSlot?: React.ReactNode;
  narrativeAfterMatrix?: boolean;
}

export function ModuleScorecard({ moduleId, answers, onAnswer, narrativeSlot, narrativeAfterMatrix }: ModuleScorecardProps) {
  const overall = computeModuleMaturity(moduleId, answers);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <MaturityHeader moduleId={moduleId} answers={answers} />
      {!narrativeAfterMatrix && narrativeSlot}
      <ModulePrioritySelector moduleId={moduleId} answers={answers} onAnswer={onAnswer} />
      {narrativeAfterMatrix && narrativeSlot}
      {MODULE_AREAS[moduleId] && (
        <ModulePriorityMatrix moduleId={moduleId} answers={answers} onAnswer={onAnswer} />
      )}
      <StrengthsWeaknesses moduleId={moduleId} answers={answers} />
      <ScoringLogic moduleId={moduleId} answers={answers} />
    </div>
  );
}