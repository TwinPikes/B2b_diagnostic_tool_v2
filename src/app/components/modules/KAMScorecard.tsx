import React from "react";
import {
  C, KAM_AREAS, KAMAreaDef,
  computeKAMAreaScores, scoreQuestion, getKAMAreaQuestions,
} from "../constants";
import {
  TrendingUp, LayoutGrid, Settings, Database, Target,
  TrendingDown, Minus, CheckCircle2, AlertTriangle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// ICON MAP — maps KAM_AREAS[].iconName to lucide component
// ─────────────────────────────────────────────────────────────────────────────
const ICON_MAP: Record<string, LucideIcon> = {
  LayoutGrid, Target, Settings, Database,
};

// ─────────────────────────────────────────────────────────────────────────────
// KAM scoring uses a 1–4 scale (4 answer options per question)
const KAM_SCORE_MAX = 4;

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
function isAnswered(answer: any): boolean {
  if (answer === undefined || answer === null || answer === "") return false;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "object") {
    // dual_numeric: {count,pct} — check BEFORE goal to avoid pct-key collision
    if ("count" in answer) return !!(answer.count || answer.pct);
    if ("pct" in answer || "horizon" in answer) return !!(answer.pct || answer.horizon);
    if ("yn" in answer) return !!answer.yn;
    return Object.keys(answer).length > 0;
  }
  return true;
}

// ─────────────────────────────────────────────────────────────────────────────
// SCORING LOGIC PANEL — fully derived from constants
// ─────────────────────────────────────────────────────────────────────────────
function ScoringLogicPanel({ area, answers }: { area: KAMAreaDef; answers: Record<string, any> }) {
  const [expanded, setExpanded] = React.useState(false);
  const areaQs = getKAMAreaQuestions(area.id);
  const areaScore = computeKAMAreaScores(answers)[area.id];

  const questionScores = areaQs.map(q => ({
    ...q,
    score: scoreQuestion(q.question, answers[q.id]),
    answered: isAnswered(answers[q.id]),
    currentAnswer: answers[q.id],
  }));

  const answeredCount = questionScores.filter(q => q.answered).length;
  const scoredValues = questionScores.map(q => q.score).filter((s): s is number => s !== null);

  const Icon = ICON_MAP[area.iconName] || LayoutGrid;

  return (
    <div style={{
      background: C.white,
      border: `1.5px solid ${area.border}`,
      borderRadius: 12,
      overflow: "hidden",
    }}>
      {/* Header - Clickable */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          width: "100%",
          padding: "14px 18px",
          background: area.bg,
          border: "none",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: area.color, opacity: 0.9,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Icon size={16} color="white" />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: C.navy }}>
              {area.label}
            </div>
            <div style={{ fontSize: 9, color: C.gray500, marginTop: 1 }}>
              {answeredCount} / {areaQs.length} answered
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* Area score badge */}
          <span style={{
            fontSize: 13, fontWeight: 900,
            color: areaScore !== null ? area.color : C.gray300,
          }}>
            {areaScore !== null ? `${areaScore.toFixed(1)}` : "\u2014"}
            <span style={{ fontSize: 9, fontWeight: 600, color: C.gray400 }}>/{KAM_SCORE_MAX}</span>
          </span>
          <span style={{ fontSize: 12, fontWeight: 700, color: C.gray400, width: 14, textAlign: "center" }}>
            {expanded ? "\u2212" : "+"}
          </span>
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div style={{ padding: "16px 18px", borderTop: `1px solid ${area.border}` }}>
          {/* Each question */}
          {questionScores.map((q, qi) => {
            const opts = q.question.options || [];
            const scoreMap = q.question.scoreMap || {};
            return (
              <div key={q.id} style={{
                marginBottom: qi < questionScores.length - 1 ? 14 : 0,
              }}>
                {/* Question header row */}
                <div style={{
                  display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                  marginBottom: 8,
                }}>
                  <div style={{ flex: 1, minWidth: 0, paddingRight: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                      <span style={{
                        fontSize: 8, fontWeight: 800, color: C.gray400,
                        background: C.gray100, padding: "2px 5px", borderRadius: 4, flexShrink: 0,
                      }}>
                        {q.id.toUpperCase()}
                      </span>
                      <span style={{ fontSize: 9, fontWeight: 700, color: area.color }}>
                        {q.label}
                      </span>
                    </div>
                    <div style={{ fontSize: 10, color: C.gray500, lineHeight: 1.4 }}>
                      {q.question.text}
                    </div>
                  </div>
                  {/* Score badge */}
                  <div style={{
                    padding: "4px 10px", borderRadius: 8, flexShrink: 0,
                    background: q.score !== null ? `${area.color}12` : C.gray50,
                    border: `1px solid ${q.score !== null ? `${area.color}30` : C.gray200}`,
                  }}>
                    <span style={{
                      fontSize: 13, fontWeight: 900,
                      color: q.score !== null ? area.color : C.gray300,
                    }}>
                      {q.score !== null ? q.score.toFixed(1) : "\u2014"}
                    </span>
                  </div>
                </div>

                {/* Answer option rows */}
                <div style={{
                  display: "flex", flexDirection: "column", gap: 3,
                  marginLeft: 4,
                }}>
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
                        padding: "5px 10px",
                        borderRadius: 6,
                        background: isSelected ? `${area.color}10` : "transparent",
                        border: `1px solid ${isSelected ? `${area.color}40` : "transparent"}`,
                      }}>
                        {/* Score pill */}
                        <span style={{
                          width: 22, height: 18, borderRadius: 4, flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 10, fontWeight: 800,
                          background: isSelected ? area.color : C.gray100,
                          color: isSelected ? C.white : C.gray400,
                        }}>
                          {optScore}
                        </span>
                        {/* Option text */}
                        <span style={{
                          fontSize: 10,
                          fontWeight: isSelected ? 700 : 500,
                          color: isSelected ? C.navy : C.gray500,
                          lineHeight: 1.3,
                          flex: 1,
                        }}>
                          {opt}
                        </span>
                        {/* Selected indicator */}
                        {isSelected && (
                          <span style={{ fontSize: 9, fontWeight: 800, color: area.color, flexShrink: 0 }}>
                            {weightLabel ? `SELECTED (${weightLabel})` : "SELECTED"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                  {/* Unanswered state */}
                  {!q.answered && (
                    <div style={{
                      fontSize: 9, color: C.gray400, fontStyle: "italic",
                      padding: "4px 10px",
                    }}>
                      Not yet answered
                    </div>
                  )}
                </div>

                {/* Separator between questions */}
                {qi < questionScores.length - 1 && (
                  <div style={{
                    borderBottom: `1px dashed ${C.gray200}`,
                    marginTop: 14,
                  }} />
                )}
              </div>
            );
          })}

          {/* Final calculation card */}
          <div style={{
            marginTop: 16,
            padding: "12px 14px",
            background: area.color + "10",
            borderRadius: 10,
            border: `1px solid ${area.border}`,
          }}>
            <div style={{ fontSize: 9, fontWeight: 800, color: area.color, marginBottom: 6, letterSpacing: 0.5 }}>
              AREA SCORE CALCULATION
            </div>
            {scoredValues.length > 0 ? (
              <div style={{ fontSize: 10, color: C.gray700, lineHeight: 1.6, fontFamily: "'Outfit', monospace" }}>
                <span style={{ color: C.gray500 }}>
                  ({scoredValues.map(v => v.toFixed(1)).join(" + ")}) / {scoredValues.length}
                </span>
                <span style={{ color: area.color, fontWeight: 800 }}>
                  {" = "}{areaScore !== null ? areaScore.toFixed(2) : "\u2014"}
                </span>
                <span style={{ color: C.gray400, fontWeight: 600 }}>
                  {" "}/ {KAM_SCORE_MAX}.0
                </span>
              </div>
            ) : (
              <div style={{ fontSize: 9, color: C.gray500, lineHeight: 1.5 }}>
                Answer at least one question to generate this area score.
                <br />
                Score = average of all answered question scores. Unanswered questions are excluded.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STRENGTHS & WEAKNESSES — fully derived from constants
// ─────────────────────────────────────────────────────────────────────────────
function StrengthsWeaknesses({ answers }: { answers: Record<string, any> }) {
  // Collect individual question-level insights from all areas
  const insights: Array<{ label: string; score: number; subset: string; color: string }> = [];

  KAM_AREAS.forEach(area => {
    const areaQs = getKAMAreaQuestions(area.id);
    areaQs.forEach(q => {
      const score = scoreQuestion(q.question, answers[q.id]);
      if (score !== null) {
        insights.push({
          label: q.label,
          score,
          subset: area.label,
          color: area.color,
        });
      }
    });
  });

  const sorted = [...insights].sort((a, b) => b.score - a.score);
  const strengths = sorted.filter(i => i.score >= 3.5);
  const weaknesses = [...sorted].reverse().filter(i => i.score <= 2.5);

  return (
    <div style={{
      background: C.white,
      borderRadius: 16,
      padding: "20px 24px",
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
              Complete more questions to identify strengths
            </div>
          )}

          {strengths.map((item, i) => (
            <div key={i} style={{
              padding: "10px 12px", background: "#F0FDF4",
              border: "1px solid #BBF7D0", borderRadius: 8, marginBottom: 8,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: C.navy }}>{item.label}</span>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#16A34A" }}>
                  {item.score.toFixed(1)}
                </span>
              </div>
              <div style={{ fontSize: 8, color: C.gray500 }}>{item.subset}</div>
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
            Weaknesses (Score &lt; 2.5)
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
                <span style={{ fontSize: 10, fontWeight: 700, color: C.navy }}>{item.label}</span>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#DC2626" }}>
                  {item.score.toFixed(1)}
                </span>
              </div>
              <div style={{ fontSize: 8, color: C.gray500 }}>{item.subset}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GROWTH NARRATIVE BANNER
// ─────────────────────────────────────────────────────────────────────────────
function GrowthNarrative({ answers }: { answers: Record<string, any> }) {
  // kam2 is now dual_numeric: { count: "KA growth rate", pct: "All accounts growth rate" }
  const kam2Ans = typeof answers.kam2 === "object" && answers.kam2 !== null ? answers.kam2 : {};
  const kaRate = parseFloat(kam2Ans.count);
  const allRate = parseFloat(kam2Ans.pct);
  const exp = parseFloat(answers.kam3);

  const hasData = !isNaN(kaRate) || !isNaN(exp);
  if (!hasData) return null;

  const rateVsExp = !isNaN(kaRate) && !isNaN(exp);
  const outperforming = rateVsExp && kaRate > exp;
  const onPar = rateVsExp && kaRate === exp;
  const underperforming = rateVsExp && kaRate < exp;

  const kaVsAll = !isNaN(kaRate) && !isNaN(allRate);

  return (
    <div style={{
      background: outperforming ? "#F0FDF4" : underperforming ? "#FEF2F2" : "#FFFBEB",
      border: `1px solid ${outperforming ? "#BBF7D0" : underperforming ? "#FECACA" : "#FDE68A"}`,
      borderRadius: 12, padding: "14px 18px",
      display: "flex", gap: 14, alignItems: "center",
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10, flexShrink: 0,
        background: outperforming ? "#16A34A" : underperforming ? "#DC2626" : "#D97706",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {outperforming
          ? <TrendingUp size={18} color="white" />
          : underperforming ? <TrendingDown size={18} color="white" />
          : <Minus size={18} color="white" />
        }
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: C.navy, marginBottom: 3 }}>
          {outperforming
            ? "Outperforming target \u2014 growth above expectation"
            : underperforming
            ? "Underperforming \u2014 gap vs growth target detected"
            : onPar ? "On par \u2014 growth matching expectations exactly"
            : "Growth data partially captured"}
        </div>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          {!isNaN(kaRate) && (
            <span style={{ fontSize: 10, color: C.gray500 }}>
              KA Realized: <strong style={{ color: C.navy }}>{kaRate}%</strong>
            </span>
          )}
          {!isNaN(allRate) && (
            <span style={{ fontSize: 10, color: C.gray500 }}>
              All Accounts: <strong style={{ color: C.navy }}>{allRate}%</strong>
            </span>
          )}
          {kaVsAll && (
            <span style={{ fontSize: 10, color: C.gray500 }}>
              KA vs All: <strong style={{ color: kaRate > allRate ? "#16A34A" : kaRate < allRate ? "#DC2626" : C.navy }}>
                {kaRate > allRate ? "+" : ""}{(kaRate - allRate).toFixed(1)} pp
              </strong>
            </span>
          )}
          {!isNaN(exp) && (
            <span style={{ fontSize: 10, color: C.gray500 }}>
              Target: <strong style={{ color: C.navy }}>{exp}%</strong>
            </span>
          )}
          {rateVsExp && (
            <span style={{ fontSize: 10, color: C.gray500 }}>
              Gap: <strong style={{ color: outperforming ? "#16A34A" : "#DC2626" }}>
                {kaRate > exp ? "+" : ""}{(kaRate - exp).toFixed(1)} pp
              </strong>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EXPORTED SECTION COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────
interface ScorecardProps {
  answers: Record<string, any>;
}

export function KAMMaturityHeader({ answers }: ScorecardProps) {
  const scores = computeKAMAreaScores(answers);
  const available = Object.values(scores).filter((v): v is number => v !== null);
  const overall = available.length > 0 ? available.reduce((a, b) => a + b, 0) / available.length : null;
  const allAreaQs = KAM_AREAS.flatMap(a => getKAMAreaQuestions(a.id));
  const totalAnswered = allAreaQs.filter(q => isAnswered(answers[q.id])).length;

  return (
    <div style={{
      background: `linear-gradient(135deg, ${C.navy} 0%, #1e3a5f 100%)`,
      borderRadius: 20,
      padding: "28px 32px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
    }}>
      <div>
        <div style={{
          fontSize: 11, fontWeight: 900, color: C.gold,
          letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8,
        }}>
          KAM Excellence Maturity Score
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 42, fontWeight: 900, color: C.white, lineHeight: 1, letterSpacing: -1 }}>
            {overall !== null ? overall.toFixed(1) : "\u2014"}
          </span>
          <span style={{ fontSize: 18, fontWeight: 600, color: C.gray400 }}>/ {KAM_SCORE_MAX}.0</span>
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
            {totalAnswered}<span style={{ fontSize: 20, color: C.gray400 }}>/{allAreaQs.length}</span>
          </div>
          <div style={{ fontSize: 9, color: C.gray400, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>
            Questions
          </div>
        </div>

        {available.length > 0 && (
          <>
            <div style={{ width: 2, height: 50, background: "#374151", borderRadius: 2 }} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 32, fontWeight: 900, color: "#34D399", lineHeight: 1, marginBottom: 6 }}>
                {available.length}<span style={{ fontSize: 20, color: C.gray400 }}>/{KAM_AREAS.length}</span>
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

export function KAMGrowthNarrative({ answers }: ScorecardProps) {
  return <GrowthNarrative answers={answers} />;
}

export function KAMStrengthsWeaknesses({ answers }: ScorecardProps) {
  return <StrengthsWeaknesses answers={answers} />;
}

export function KAMScoringLogic({ answers }: ScorecardProps) {
  return (
    <div>
      <div style={{
        fontSize: 13, fontWeight: 900, color: C.navy,
        marginBottom: 16, letterSpacing: 0.5, textTransform: "uppercase",
      }}>
        How Scores are Calculated
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {KAM_AREAS.map(area => (
          <ScoringLogicPanel key={area.id} area={area} answers={answers} />
        ))}
      </div>
    </div>
  );
}

export function KAMScorecard({ answers }: ScorecardProps) {
  const scores = computeKAMAreaScores(answers);
  const available = Object.values(scores).filter((v): v is number => v !== null);
  const overall = available.length > 0 ? available.reduce((a, b) => a + b, 0) / available.length : null;
  const allAreaQs = KAM_AREAS.flatMap(a => getKAMAreaQuestions(a.id));
  const totalAnswered = allAreaQs.filter(q => isAnswered(answers[q.id])).length;

  return (
    <div>
      {/* Overall header */}
      <div style={{
        background: `linear-gradient(135deg, ${C.navy} 0%, #1e3a5f 100%)`,
        borderRadius: 20, padding: "28px 32px", marginBottom: 28,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
      }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 900, color: C.gold, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 }}>
            KAM Excellence Maturity Score
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontSize: 42, fontWeight: 900, color: C.white, lineHeight: 1, letterSpacing: -1 }}>
              {overall !== null ? overall.toFixed(1) : "\u2014"}
            </span>
            <span style={{ fontSize: 18, fontWeight: 600, color: C.gray400 }}>/ {KAM_SCORE_MAX}.0</span>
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
              {totalAnswered}<span style={{ fontSize: 20, color: C.gray400 }}>/{allAreaQs.length}</span>
            </div>
            <div style={{ fontSize: 9, color: C.gray400, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>
              Questions
            </div>
          </div>
          {available.length > 0 && (
            <>
              <div style={{ width: 2, height: 50, background: "#374151", borderRadius: 2 }} />
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 32, fontWeight: 900, color: "#34D399", lineHeight: 1, marginBottom: 6 }}>
                  {available.length}<span style={{ fontSize: 20, color: C.gray400 }}>/{KAM_AREAS.length}</span>
                </div>
                <div style={{ fontSize: 9, color: C.gray400, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>
                  Areas Scored
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <GrowthNarrative answers={answers} />
      <StrengthsWeaknesses answers={answers} />

      {/* Scoring Logic (Expandable) */}
      <div style={{ marginTop: 28 }}>
        <div style={{ fontSize: 13, fontWeight: 900, color: C.navy, marginBottom: 16, letterSpacing: 0.5, textTransform: "uppercase" }}>
          How Scores are Calculated
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {KAM_AREAS.map(area => (
            <ScoringLogicPanel key={area.id} area={area} answers={answers} />
          ))}
        </div>
      </div>
    </div>
  );
}