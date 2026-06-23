import React from "react";
import { C, EvidenceType, QUESTIONS } from "../constants";
import { ModuleShell } from "../ui/ModuleShell";
import { EvidenceTag } from "../ui/EvidenceTag";
import { AlertTriangle } from "lucide-react";
import { ModuleScorecard } from "./ModuleScorecard";

interface Props {
  data: any; updateData: (v: any) => void;
  answers: Record<string, any>; onAnswer: (qId: string, val: any) => void;
  evidence: Record<string, EvidenceType>; onEvidence: (qId: string, val: EvidenceType) => void;
  followUps: Record<string, boolean>; onFollowUp: (qId: string, val: boolean) => void;
  workshopMode: boolean;
}

const ROLES = ["Field Rep", "Inside Rep", "Sales Manager", "KAM", "Sales Ops"];
const DEFAULT_TIME = [
  { label: "Customer-facing Selling", value: 35, color: C.goldM },
  { label: "Prospecting & Research", value: 15, color: C.navy2 },
  { label: "Internal Meetings", value: 20, color: C.navy },
  { label: "CRM & Admin", value: 20, color: "#475569" },
  { label: "Proposal / Pricing / Approvals", value: 10, color: "#94A3B8" },
];

function isQAnswered(answer: any): boolean {
  if (answer === undefined || answer === null || answer === "") return false;
  if (Array.isArray(answer)) return answer.length > 0;
  if (typeof answer === "object") return Object.keys(answer).length > 0;
  return true;
}

export const TimeExecution: React.FC<Props> = (props) => {
  const { data, updateData, evidence, onEvidence, answers, onAnswer, workshopMode, ...shellProps } = props;
  const role = data?.role || "Field Rep";
  const allocation = data?.allocation || DEFAULT_TIME;
  const total = allocation.reduce((s: number, a: any) => s + a.value, 0);
  const nonSelling = allocation.filter((a: any) => !a.label.includes("Customer-facing") && !a.label.includes("Prospecting")).reduce((s: number, a: any) => s + a.value, 0);

  const setVal = (i: number, v: number) => {
    const next = [...allocation]; next[i] = { ...next[i], value: v };
    updateData({ ...data, allocation: next });
  };

  const canvas = (
    <ModuleScorecard moduleId="g2m" answers={answers} onAnswer={onAnswer} />
  );

  // Compute completion for scoring lock
  const g2mQs = QUESTIONS.g2m || [];
  const visibleQs = workshopMode ? g2mQs.filter(q => q.core) : g2mQs;
  const answeredCount = visibleQs.filter(q => isQAnswered(answers[q.id])).length;
  const allAnswered = answeredCount >= visibleQs.length && visibleQs.length > 0;

  return (
    <ModuleShell moduleId="g2m" title="G2M Efficiency & Activation"
      subtitle="Analyze sales model design, time distribution, activity priorities and capability activation."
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