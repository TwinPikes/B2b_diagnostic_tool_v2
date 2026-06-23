import React from "react";
import { C, EvidenceType, QUESTIONS } from "../constants";
import { ModuleShell } from "../ui/ModuleShell";
import { KAMMaturityHeader, KAMGrowthNarrative, KAMStrengthsWeaknesses, KAMScoringLogic } from "./KAMScorecard";
import { KAMPriorityMatrix } from "./KAMPriorityMatrix";
import { ModulePrioritySelector } from "./ModulePrioritySelector";

interface Props {
  data: any; updateData: (v: any) => void;
  potentialData?: any;
  answers: Record<string, any>; onAnswer: (qId: string, val: any) => void;
  evidence: Record<string, EvidenceType>; onEvidence: (qId: string, val: EvidenceType) => void;
  followUps: Record<string, boolean>; onFollowUp: (qId: string, val: boolean) => void;
  workshopMode: boolean;
}

function isQAnswered(answer: any): boolean {
  if (answer === undefined || answer === null || answer === "") return false;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "object") {
    // dual_numeric: {count,pct} — check BEFORE goal to avoid pct-key collision
    if ("count" in answer) return !!(answer.count || answer.pct);
    if ("pct" in answer || "horizon" in answer || "context" in answer) return !!(answer.pct || answer.horizon || answer.context);
    if ("yn" in answer) return !!answer.yn;
    return Object.keys(answer).length > 0;
  }
  return true;
}

export const KeyAccountMgmt: React.FC<Props> = (props) => {
  const { data, updateData, potentialData, answers, onAnswer, evidence, onEvidence, workshopMode, ...shellProps } = props;

  // Auto-populate kam1 from the Potential Definition & Segmentation canvas
  const prevKaRevPct = React.useRef<number | null>(null);
  React.useEffect(() => {
    const segments: any[] = potentialData?.segments ?? [];
    const kaSeg = segments.find((s: any) =>
      typeof s.name === "string" && s.name.toLowerCase().includes("key account")
    );
    const revPct = kaSeg?.revPct;
    if (revPct === undefined || revPct === null) return;
    if (revPct === prevKaRevPct.current) return;
    prevKaRevPct.current = revPct;
    onAnswer("kam1", revPct);
  }, [potentialData]);

  // Compute whether all KAM questions are answered
  const kamQuestions = QUESTIONS.kam || [];
  const visibleQuestions = workshopMode ? kamQuestions.filter(q => q.core) : kamQuestions;
  const answeredCount = visibleQuestions.filter(q => isQAnswered(answers[q.id])).length;
  const allAnswered = answeredCount >= visibleQuestions.length && visibleQuestions.length > 0;

  const canvas = (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* 1. Maturity Score Header */}
      <KAMMaturityHeader answers={answers} />
      
      {/* 2. Growth Narrative */}
      <KAMGrowthNarrative answers={answers} />
      
      {/* 3. Module-level Strategic Priority */}
      <ModulePrioritySelector moduleId="kam" answers={answers} onAnswer={onAnswer} />
      
      {/* 4. Priority Matrix (legend on right, no strategic insights) */}
      <KAMPriorityMatrix answers={answers} onAnswer={onAnswer} />
      
      {/* 5. Strengths & Weaknesses */}
      <KAMStrengthsWeaknesses answers={answers} />
      
      {/* 6. How Scores are Calculated */}
      <KAMScoringLogic answers={answers} />
    </div>
  );

  return (
    <ModuleShell
      moduleId="kam"
      title="KAM Excellence"
      subtitle="Growth baseline, opportunity mapping, account governance & CRM linkage."
      canvasContent={canvas}
      canvasLabel="Scoring"
      canvasIconType="scoring"
      canvasLocked={!allAnswered}
      defaultTab="questions"
      answers={answers}
      onAnswer={onAnswer}
      evidence={evidence}
      onEvidence={onEvidence}
      workshopMode={workshopMode}
      {...shellProps}
    />
  );
};