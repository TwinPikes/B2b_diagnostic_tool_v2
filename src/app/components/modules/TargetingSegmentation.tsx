import React from "react";
import { C, EvidenceType, QUESTIONS } from "../constants";
import { ModuleShell } from "../ui/ModuleShell";
import { EvidenceTag } from "../ui/EvidenceTag";
import { Plus, Trash2 } from "lucide-react";
import { ModuleScorecard } from "./ModuleScorecard";

interface Props {
  data: any; updateData: (v: any) => void;
  answers: Record<string, any>; onAnswer: (qId: string, val: any) => void;
  evidence: Record<string, EvidenceType>; onEvidence: (qId: string, val: EvidenceType) => void;
  followUps: Record<string, boolean>; onFollowUp: (qId: string, val: boolean) => void;
  workshopMode: boolean;
}

const DEFAULT_SEGMENTS = [
  { name: "Key Accounts", accounts: 25, revPct: 60, channel: "Field", cadence: "Weekly", priority: "H" },
  { name: "Mid-market", accounts: 150, revPct: 30, channel: "Inside", cadence: "Monthly", priority: "M" },
  { name: "Long Tail", accounts: 800, revPct: 10, channel: "Digital", cadence: "Quarterly", priority: "L" },
];

function isQAnswered(answer: any): boolean {
  if (answer === undefined || answer === null || answer === "") return false;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "object") return Object.keys(answer).length > 0;
  return true;
}

export const TargetingSegmentation: React.FC<Props> = (props) => {
  const { data, updateData, evidence, onEvidence, answers, onAnswer, workshopMode, ...shellProps } = props;
  const segments = data?.segments || DEFAULT_SEGMENTS;
  const top20Rev = data?.top20Rev ?? 65;
  const tamKnown = data?.tamKnown ?? false;
  const tamValue = data?.tamValue ?? "";

  const setSeg = (i: number, f: string, v: any) => {
    const ns = [...segments]; ns[i] = { ...ns[i], [f]: v };
    updateData({ ...data, segments: ns });
  };
  const addSeg = () => updateData({ ...data, segments: [...segments, { name: "", accounts: 0, revPct: 0, channel: "Field", cadence: "Monthly", priority: "M" }] });

  const canvas = (
    <ModuleScorecard moduleId="potential" answers={answers} onAnswer={onAnswer} />
  );

  // Compute completion for scoring lock
  const potentialQs = QUESTIONS.potential || [];
  const visibleQs = workshopMode ? potentialQs.filter(q => q.core) : potentialQs;
  const answeredCount = visibleQs.filter(q => isQAnswered(answers[q.id])).length;
  const allAnswered = answeredCount >= visibleQs.length && visibleQs.length > 0;

  return (
    <ModuleShell moduleId="potential" title="Potential Definition & Segmentation"
      subtitle="Map market potential, segmentation approach, assignment logic and coverage model."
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