import React from "react";
import { C, EvidenceType, QUESTIONS } from "../constants";
import { ModuleShell } from "../ui/ModuleShell";
import { ModuleScorecard } from "./ModuleScorecard";

interface Props {
  data: any; updateData: (v: any) => void;
  answers: Record<string, any>; onAnswer: (qId: string, val: any) => void;
  evidence: Record<string, EvidenceType>; onEvidence: (qId: string, val: EvidenceType) => void;
  followUps: Record<string, boolean>; onFollowUp: (qId: string, val: boolean) => void;
  workshopMode: boolean;
}

export const ToolsModule: React.FC<Props> = (props) => {
  const { data, updateData, evidence, onEvidence, answers, onAnswer, workshopMode, ...shellProps } = props;

  const canvas = (
    <ModuleScorecard moduleId="tools" answers={answers} onAnswer={onAnswer} />
  );

  // Compute completion for scoring lock
  const toolsQs = QUESTIONS.tools || [];
  const visibleQs = workshopMode ? toolsQs.filter(q => q.core) : toolsQs;
  const answeredCount = visibleQs.filter(q => isQAnswered(answers[q.id])).length;
  const allAnswered = answeredCount >= visibleQs.length && visibleQs.length > 0;

  return (
    <ModuleShell moduleId="tools" title="Tools"
      subtitle="Assess CRM effectiveness, adoption maturity, and commercial automation / AI readiness."
      canvasContent={canvas}
      canvasLabel="Scoring"
      canvasIconType="scoring"
      canvasLocked={!allAnswered}
      defaultTab="questions"
      evidence={evidence} onEvidence={onEvidence}
      answers={answers} onAnswer={onAnswer} workshopMode={workshopMode}
      {...shellProps} />
  );
};

function isQAnswered(answer: any): boolean {
  if (answer === undefined || answer === null || answer === "") return false;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "object") return Object.keys(answer).length > 0;
  return true;
}
