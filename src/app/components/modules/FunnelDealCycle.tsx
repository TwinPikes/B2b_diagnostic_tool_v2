import React from "react";
import { C, EvidenceType, QUESTIONS } from "../constants";
import { ModuleShell } from "../ui/ModuleShell";
import { EvidenceTag } from "../ui/EvidenceTag";
import { Clock, Zap, AlertCircle } from "lucide-react";
import { ModuleScorecard } from "./ModuleScorecard";
import { LeadsNarrative } from "./LeadsNarrative";

interface Props {
  data: any; updateData: (v: any) => void;
  answers: Record<string, any>; onAnswer: (qId: string, val: any) => void;
  evidence: Record<string, EvidenceType>; onEvidence: (qId: string, val: EvidenceType) => void;
  followUps: Record<string, boolean>; onFollowUp: (qId: string, val: boolean) => void;
  workshopMode: boolean;
}

const STAGES = [
  { id: "qual", name: "Qualify", days: 3 },
  { id: "disc", name: "Discover", days: 14 },
  { id: "prop", name: "Propose", days: 7 },
  { id: "nego", name: "Negotiate", days: 10 },
  { id: "clos", name: "Close", days: 5 },
];

export const FunnelDealCycle: React.FC<Props> = (props) => {
  const { data, updateData, evidence, onEvidence, answers, onAnswer, workshopMode, ...shellProps } = props;
  const funnel = data?.funnel || { leads: 1200, sql: 350, opps: 85, wins: 22, dealSize: "18k" };
  const stages = data?.stages || STAGES;

  const setFunnel = (k: string, v: any) => updateData({ ...data, funnel: { ...funnel, [k]: v } });
  const setStage = (i: number, f: string, v: any) => {
    const ns = [...stages]; ns[i] = { ...ns[i], [f]: v };
    updateData({ ...data, stages: ns });
  };

  const conv = (a: number, b: number) => b > 0 ? ((a / b) * 100).toFixed(1) : "0";
  const totalDays = stages.reduce((s: number, st: any) => s + (Number(st.days) || 0), 0);

  const canvas = (
    <ModuleScorecard
      moduleId="leads"
      answers={answers}
      onAnswer={onAnswer}
      narrativeSlot={<LeadsNarrative answers={answers} />}
      narrativeAfterMatrix
    />
  );

  // Compute completion for scoring lock
  const leadsQs = QUESTIONS.leads || [];
  const visibleQs = workshopMode ? leadsQs.filter(q => q.core) : leadsQs;
  const answeredCount = visibleQs.filter(q => isQAnswered(answers[q.id])).length;
  const allAnswered = answeredCount >= visibleQs.length && visibleQs.length > 0;

  return (
    <ModuleShell moduleId="leads" title="New Leads Generation"
      subtitle="Map lead flow, qualification pipeline, deal cycle speed, conversion rates and win/loss patterns."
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