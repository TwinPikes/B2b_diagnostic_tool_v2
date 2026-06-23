import React from "react";
import { C, EvidenceType, QUESTIONS } from "../constants";
import { ModuleShell } from "../ui/ModuleShell";
import { EvidenceTag } from "../ui/EvidenceTag";
import { Link2, Plus, X } from "lucide-react";
import { ModuleScorecard } from "./ModuleScorecard";

interface Props {
  data: any; updateData: (v: any) => void;
  answers: Record<string, any>; onAnswer: (qId: string, val: any) => void;
  evidence: Record<string, EvidenceType>; onEvidence: (qId: string, val: EvidenceType) => void;
  followUps: Record<string, boolean>; onFollowUp: (qId: string, val: boolean) => void;
  workshopMode: boolean;
}

const INTEGRATIONS = ["ERP / Billing", "CPQ / Pricing", "Marketing Automation", "BI / Analytics", "Customer Support", "eCommerce"];
const DEFAULT_KPIS = ["Pipeline Value", "Win Rate", "Avg Deal Size", "Activity Score"];

export const ReportingCRM: React.FC<Props> = (props) => {
  const { data, updateData, evidence, onEvidence, answers, onAnswer, workshopMode, ...shellProps } = props;
  const adoption = data?.adoption ?? 60;
  const integrations = data?.integrations || ["ERP / Billing", "BI / Analytics"];
  const kpis = data?.kpis || DEFAULT_KPIS;
  const completeness = data?.completeness ?? 55;
  const newKpi = data?.newKpi || "";

  const toggleInt = (name: string) => {
    const next = integrations.includes(name) ? integrations.filter((i: string) => i !== name) : [...integrations, name];
    updateData({ ...data, integrations: next });
  };

  const canvas = (
    <ModuleScorecard moduleId="reporting" answers={answers} onAnswer={onAnswer} />
  );

  // Compute completion for scoring lock
  const reportingQs = QUESTIONS.reporting || [];
  const visibleQs = workshopMode ? reportingQs.filter(q => q.core) : reportingQs;
  const answeredCount = visibleQs.filter(q => isQAnswered(answers[q.id])).length;
  const allAnswered = answeredCount >= visibleQs.length && visibleQs.length > 0;

  return (
    <ModuleShell moduleId="reporting" title="Reporting, Governance & People"
      subtitle="Assess execution governance, KPI architecture, BI/reporting, people capabilities, and knowledge governance."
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