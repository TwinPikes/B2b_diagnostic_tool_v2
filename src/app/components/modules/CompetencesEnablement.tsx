import React from "react";
import { C, EvidenceType } from "../constants";
import { ModuleShell } from "../ui/ModuleShell";
import { EvidenceTag } from "../ui/EvidenceTag";
import { TrendingUp, Users, BookOpen, Target } from "lucide-react";

interface Props {
  data: any; updateData: (v: any) => void;
  answers: Record<string, any>; onAnswer: (qId: string, val: any) => void;
  evidence: Record<string, EvidenceType>; onEvidence: (qId: string, val: EvidenceType) => void;
  followUps: Record<string, boolean>; onFollowUp: (qId: string, val: boolean) => void;
  workshopMode: boolean;
}

interface Tile { id: string; name: string; icon: any; metrics: { label: string; key: string; type: "pct" | "yn" | "days" }[] }

const TILES: Tile[] = [
  { id: "prospect", name: "Prospecting & Conversion", icon: Target, metrics: [
    { label: "% qualified opps", key: "qualPct", type: "pct" },
    { label: "Conversion rate", key: "convRate", type: "pct" },
    { label: "Cycle time (days)", key: "cycleTime", type: "days" },
  ]},
  { id: "reporting", name: "Reporting & CRM Usage", icon: TrendingUp, metrics: [
    { label: "Uses CRM reports", key: "usesCrm", type: "yn" },
    { label: "% opps complete info", key: "oppsComplete", type: "pct" },
  ]},
  { id: "product", name: "Product Understanding", icon: BookOpen, metrics: [
    { label: "Product knowledge score", key: "prodScore", type: "pct" },
    { label: "Competitor knowledge", key: "compKnow", type: "yn" },
  ]},
  { id: "planning", name: "Planning Discipline", icon: Users, metrics: [
    { label: "Tasks/events per opp", key: "tasksPerOpp", type: "days" },
    { label: "Weekly planning", key: "weeklyPlan", type: "yn" },
  ]},
];

export const CompetencesEnablement: React.FC<Props> = (props) => {
  const { data, updateData, evidence, onEvidence, ...shellProps } = props;
  const scores = data?.scores || {};
  const notes = data?.notes || "";

  const setScore = (key: string, val: any) => updateData({ ...data, scores: { ...scores, [key]: val } });

  const canvas = (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        {TILES.map(tile => {
          const Icon = tile.icon;
          return (
            <div key={tile.id} style={{ background: C.white, borderRadius: 18, border: `1px solid ${C.gray200}`, padding: 24 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 20 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: C.offW, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={18} color={C.navy} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 800, color: C.navy }}>{tile.name}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {tile.metrics.map(m => (
                  <div key={m.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: C.gray500 }}>{m.label}</span>
                    {m.type === "pct" ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <input type="number" value={scores[m.key] || ""} onChange={e => setScore(m.key, e.target.value)}
                          placeholder="--" style={{
                            width: 56, border: `1px solid ${C.gray200}`, borderRadius: 6, padding: "5px 8px",
                            fontSize: 13, fontWeight: 800, color: C.navy, textAlign: "center", outline: "none",
                          }} />
                        <span style={{ fontSize: 11, color: C.gray400 }}>%</span>
                      </div>
                    ) : m.type === "days" ? (
                      <input type="number" value={scores[m.key] || ""} onChange={e => setScore(m.key, e.target.value)}
                        placeholder="--" style={{
                          width: 56, border: `1px solid ${C.gray200}`, borderRadius: 6, padding: "5px 8px",
                          fontSize: 13, fontWeight: 800, color: C.navy, textAlign: "center", outline: "none",
                        }} />
                    ) : (
                      <div style={{ display: "flex", gap: 4 }}>
                        {["Yes", "No"].map(v => (
                          <button key={v} onClick={() => setScore(m.key, v)} style={{
                            padding: "5px 14px", borderRadius: 6, fontSize: 10, fontWeight: 700, cursor: "pointer",
                            border: `1.5px solid ${scores[m.key] === v ? (v === "Yes" ? C.green : C.red) : C.gray200}`,
                            background: scores[m.key] === v ? (v === "Yes" ? `${C.green}10` : `${C.red}10`) : C.white,
                            color: scores[m.key] === v ? (v === "Yes" ? C.green : C.red) : C.gray400,
                          }}>{v}</button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {/* Mini score indicator */}
              <div style={{ marginTop: 16, paddingTop: 12, borderTop: `1px solid ${C.gray100}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 9, fontWeight: 700, color: C.gray400, letterSpacing: 0.5 }}>READINESS</span>
                <div style={{ display: "flex", gap: 3 }}>
                  {[1, 2, 3, 4, 5].map(n => {
                    const filled = tile.metrics.filter(m => scores[m.key] !== undefined && scores[m.key] !== "").length;
                    const level = Math.ceil((filled / tile.metrics.length) * 5);
                    return (
                      <div key={n} style={{
                        width: 16, height: 5, borderRadius: 2,
                        background: n <= level ? C.gold : C.gray100,
                      }} />
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Notes */}
      <div style={{ background: C.white, borderRadius: 18, border: `1px solid ${C.gray200}`, padding: 24 }}>
        <span style={{ fontSize: 13, fontWeight: 800, color: C.navy, display: "block", marginBottom: 12 }}>Gap vs Target Notes</span>
        <textarea value={notes} onChange={e => updateData({ ...data, notes: e.target.value })}
          placeholder="Document capability gaps, target state, and development priorities..."
          rows={4} style={{ width: "100%", border: `1px solid ${C.gray200}`, borderRadius: 12, padding: 14, fontSize: 12, outline: "none", resize: "vertical", fontFamily: "'Outfit'", lineHeight: 1.6 }} />
      </div>
    </div>
  );

  return (
    <ModuleShell moduleId="competences" title="Competences & Enablement"
      subtitle="Build a competency scorecard and assess capability gaps across the commercial team."
      canvasContent={canvas} evidence={evidence} onEvidence={onEvidence} {...shellProps} />
  );
};
