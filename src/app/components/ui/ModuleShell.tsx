import React from "react";
import { C, Question, QUESTIONS, EvidenceType } from "../constants";
import { QuestionCard } from "./QuestionCard";
import { LayoutDashboard, ClipboardList, ChevronRight, Lock, BarChart3 } from "lucide-react";

interface ModuleShellProps {
  moduleId: string;
  title: string;
  subtitle: string;
  canvasContent: React.ReactNode;
  answers: Record<string, any>;
  onAnswer: (qId: string, val: any) => void;
  evidence: Record<string, EvidenceType>;
  onEvidence: (qId: string, val: EvidenceType) => void;
  followUps: Record<string, boolean>;
  onFollowUp: (qId: string, val: boolean) => void;
  workshopMode: boolean;
  /** Custom label for the canvas/scoring tab (default "Canvas") */
  canvasLabel?: string;
  /** Custom icon for the canvas tab — "scoring" uses BarChart3, default uses LayoutDashboard */
  canvasIconType?: "scoring" | "default";
  /** When true, canvas tab is locked until questions are complete enough */
  canvasLocked?: boolean;
  /** Which tab to show by default */
  defaultTab?: "canvas" | "questions";
}

export const ModuleShell: React.FC<ModuleShellProps> = ({
  moduleId, title, subtitle, canvasContent,
  answers, onAnswer, evidence, onEvidence,
  followUps, onFollowUp, workshopMode,
  canvasLabel, canvasIconType, canvasLocked, defaultTab,
}) => {
  const [tab, setTab] = React.useState<"canvas" | "questions">(defaultTab || "canvas");
  const questions = QUESTIONS[moduleId] || [];
  const filtered = workshopMode ? questions.filter((q) => q.core) : questions;
  // Apply showIf conditional visibility against live answers
  const visible = filtered.filter((q) => {
    if (q.showIf) {
      const dep = answers[q.showIf.qId];
      if (!q.showIf.values.includes(dep)) return false;
    }
    if (q.numericCompare) {
      const v1 = parseFloat(answers[q.numericCompare.q1Id]);
      const v2 = parseFloat(answers[q.numericCompare.q2Id]);
      if (isNaN(v1) || isNaN(v2)) return false;
      const { op } = q.numericCompare;
      if (op === "gt"  && !(v1 >  v2)) return false;
      if (op === "lt"  && !(v1 <  v2)) return false;
      if (op === "gte" && !(v1 >= v2)) return false;
      if (op === "lte" && !(v1 <= v2)) return false;
    }
    return true;
  });
  const groups = [...new Set(visible.map((q) => q.group || "General"))];
  const answeredCount = visible.filter((q) => {
    const a = answers[q.id];
    return a !== undefined && a !== null && a !== "" && (Array.isArray(a) ? a.length > 0 : true);
  }).length;

  // If canvas is locked and we're on canvas tab, force to questions
  React.useEffect(() => {
    if (canvasLocked && tab === "canvas") {
      setTab("questions");
    }
  }, [canvasLocked]);

  // When canvas unlocks, don't auto-switch — user stays on questions until they click

  return (
    <div>
      {/* Module Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: C.navy, margin: "0 0 6px", lineHeight: 1.3 }}>{title}</h1>
        <p style={{ fontSize: 13, color: C.gray500, margin: 0 }}>{subtitle}</p>
      </div>

      {/* Tab Bar */}
      <div style={{
        display: "flex", gap: 4, marginBottom: 28,
        background: C.gray100, padding: 4, borderRadius: 12, width: "fit-content",
      }}>
        {[
          { key: "canvas" as const, label: canvasLabel || "Canvas", icon: canvasIconType === "scoring" ? BarChart3 : LayoutDashboard },
          { key: "questions" as const, label: `Questions (${answeredCount}/${visible.length})`, icon: ClipboardList },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 18px", borderRadius: 9, border: "none",
              background: tab === key ? C.white : "transparent",
              boxShadow: tab === key ? "0 2px 8px rgba(0,0,0,0.06)" : "none",
              fontSize: 12, fontWeight: 700,
              color: tab === key ? C.navy : C.gray400,
              cursor: "pointer", transition: "all 0.2s",
              ...(canvasLocked && key === "canvas" ? { pointerEvents: "none", opacity: 0.5 } : {}),
            }}
          >
            <Icon size={14} /> {label}
            {canvasLocked && key === "canvas" && <Lock size={14} style={{ marginLeft: 4 }} />}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === "canvas" ? (
        <div>{canvasContent}</div>
      ) : (
        <div>
          {groups.map((group) => {
            const groupQuestions = visible.filter((q) => (q.group || "General") === group);
            return (
              <div key={group} style={{ marginBottom: 32 }}>
                <div style={{
                  fontSize: 10, fontWeight: 800, color: C.gray400,
                  letterSpacing: 1.5, marginBottom: 14,
                  textTransform: "uppercase",
                }}>
                  {group}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {groupQuestions.map((q, i) => (
                    <QuestionCard
                      key={q.id}
                      question={q}
                      answer={answers[q.id]}
                      onAnswer={(val) => onAnswer(q.id, val)}
                      evidence={evidence[q.id]}
                      onEvidence={(val) => onEvidence(q.id, val)}
                      followUp={followUps[q.id]}
                      onFollowUp={(val) => onFollowUp(q.id, val)}
                      index={visible.indexOf(q)}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {/* Scoring unlock banner — shows when canvasLabel is custom and questions are complete */}
          {canvasLabel && !canvasLocked && answeredCount >= visible.length && visible.length > 0 && (
            <button
              onClick={() => setTab("canvas")}
              style={{
                width: "100%", marginTop: 8, padding: "20px 24px", borderRadius: 16,
                background: `linear-gradient(135deg, ${C.navy} 0%, #2D3A6B 100%)`,
                border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
              }}
            >
              <BarChart3 size={20} color={C.gold} />
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: C.white }}>
                  All questions answered — {canvasLabel} is ready
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>
                  Click to view your maturity scores, strengths, and priority matrix
                </div>
              </div>
              <ChevronRight size={18} color={C.gold} />
            </button>
          )}

          {/* Progress hint when canvas is locked */}
          {canvasLabel && canvasLocked && (
            <div style={{
              marginTop: 8, padding: "16px 20px", borderRadius: 14,
              background: C.gray50, border: `1.5px dashed ${C.gray200}`,
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <Lock size={16} color={C.gray300} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.gray500 }}>
                  {canvasLabel} unlocks after all questions are answered
                </div>
                <div style={{ fontSize: 11, color: C.gray400, marginTop: 2 }}>
                  {answeredCount} of {visible.length} completed — {visible.length - answeredCount} remaining
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};