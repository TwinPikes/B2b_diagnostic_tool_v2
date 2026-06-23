import React from "react";
import { C, EvidenceType, PILOT_CARDS } from "../constants";
import { ModuleShell } from "../ui/ModuleShell";
import { Target, Brain, FileText, Settings, Zap, Users, GripVertical, ArrowRight } from "lucide-react";

interface Props {
  data: any; updateData: (v: any) => void;
  answers: Record<string, any>; onAnswer: (qId: string, val: any) => void;
  evidence: Record<string, EvidenceType>; onEvidence: (qId: string, val: EvidenceType) => void;
  followUps: Record<string, boolean>; onFollowUp: (qId: string, val: boolean) => void;
  workshopMode: boolean;
}

const ICON_MAP: Record<string, any> = { Target, Brain, FileText, Settings, Zap, Users };
const DEPS = ["Data", "Process", "Tech", "People"];
const OWNERS = ["Commercial", "Sales Ops", "IT", "Leadership"];

export const Prioritization: React.FC<Props> = (props) => {
  const { data, updateData, evidence, onEvidence, ...shellProps } = props;
  const cards = data?.cards || PILOT_CARDS.map(c => ({
    ...c, impact: c.defaultImpact, feasibility: c.defaultFeasibility,
    dependencies: [] as string[], owner: "Commercial", evidenceStr: "med",
  }));

  const setCard = (i: number, f: string, v: any) => {
    const nc = [...cards]; nc[i] = { ...nc[i], [f]: v };
    updateData({ ...data, cards: nc });
  };

  const toggleDep = (i: number, dep: string) => {
    const current = cards[i].dependencies || [];
    const next = current.includes(dep) ? current.filter((d: string) => d !== dep) : [...current, dep];
    setCard(i, "dependencies", next);
  };

  // Position cards on matrix
  const getPos = (impact: string, feas: string) => {
    const iMap: Record<string, number> = { H: 20, M: 50, L: 80 };
    const fMap: Record<string, number> = { L: 15, M: 50, H: 85 };
    return { top: `${iMap[impact] || 50}%`, left: `${fMap[feas] || 50}%` };
  };

  const top3 = [...cards].sort((a: any, b: any) => {
    const iScore: Record<string, number> = { H: 3, M: 2, L: 1 };
    const fScore: Record<string, number> = { H: 3, M: 2, L: 1 };
    return (iScore[b.impact] + fScore[b.feasibility]) - (iScore[a.impact] + fScore[a.feasibility]);
  }).slice(0, 3);

  const canvas = (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 28 }}>
        {/* 2x2 Matrix */}
        <div style={{ background: C.white, borderRadius: 18, border: `1px solid ${C.gray200}`, padding: 24, position: "relative", minHeight: 440 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: C.navy, display: "block", marginBottom: 20 }}>Value vs Feasibility Matrix</span>
          <div style={{ position: "relative", height: 380 }}>
            {/* Grid lines */}
            <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 1, background: C.gray200 }} />
            <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 1, background: C.gray200 }} />
            {/* Quadrant labels */}
            <span style={{ position: "absolute", top: 4, left: 4, fontSize: 8, fontWeight: 700, color: C.gray300, textTransform: "uppercase" }}>High Impact / Low Feas.</span>
            <span style={{ position: "absolute", top: 4, right: 4, fontSize: 8, fontWeight: 700, color: `${C.green}80`, textTransform: "uppercase" }}>Quick Wins</span>
            <span style={{ position: "absolute", bottom: 4, left: 4, fontSize: 8, fontWeight: 700, color: C.gray300, textTransform: "uppercase" }}>Deprioritize</span>
            <span style={{ position: "absolute", bottom: 4, right: 4, fontSize: 8, fontWeight: 700, color: C.gray300, textTransform: "uppercase" }}>Low Impact / High Feas.</span>
            {/* Axis labels */}
            <span style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", fontSize: 9, fontWeight: 800, color: C.gray400 }}>HIGH IMPACT</span>
            <span style={{ position: "absolute", bottom: -10, left: "50%", transform: "translateX(-50%)", fontSize: 9, fontWeight: 800, color: C.gray400 }}>LOW IMPACT</span>
            <span style={{ position: "absolute", left: -8, top: "50%", transform: "translateY(-50%) rotate(-90deg)", fontSize: 9, fontWeight: 800, color: C.gray400, whiteSpace: "nowrap" }}>LOW FEASIBILITY</span>
            <span style={{ position: "absolute", right: -8, top: "50%", transform: "translateY(-50%) rotate(90deg)", fontSize: 9, fontWeight: 800, color: C.gray400, whiteSpace: "nowrap" }}>HIGH FEASIBILITY</span>

            {/* Cards positioned */}
            {cards.map((card: any, i: number) => {
              const pos = getPos(card.impact, card.feasibility);
              const Icon = ICON_MAP[card.icon] || Target;
              return (
                <div key={card.id} style={{
                  position: "absolute", ...pos, transform: "translate(-50%, -50%)",
                  background: C.navy, padding: "8px 14px", borderRadius: 10,
                  display: "flex", alignItems: "center", gap: 8, cursor: "pointer",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.15)", zIndex: 2,
                  whiteSpace: "nowrap", transition: "all 0.3s",
                }}>
                  <Icon size={13} color={C.gold} />
                  <span style={{ fontSize: 10, fontWeight: 700, color: C.white }}>{card.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card details + Top 3 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: C.offW, borderRadius: 16, padding: 20, border: `1px solid ${C.gray200}` }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: C.navy, display: "block", marginBottom: 14 }}>Top 3 Pilots</span>
            {top3.map((p: any, i: number) => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 24, height: 24, borderRadius: 12, background: C.navy, color: C.gold, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, flexShrink: 0 }}>{i + 1}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.navy }}>{p.name}</div>
                  <div style={{ fontSize: 9, color: C.gray400 }}>{p.desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
            <span style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 1 }}>USE CASE CARDS</span>
            {cards.map((card: any, i: number) => {
              const Icon = ICON_MAP[card.icon] || Target;
              return (
                <div key={card.id} style={{ background: C.white, borderRadius: 14, border: `1px solid ${C.gray200}`, padding: 14 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
                    <Icon size={14} color={C.navy} />
                    <span style={{ fontSize: 11, fontWeight: 800, color: C.navy, flex: 1 }}>{card.name}</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                    <div>
                      <span style={{ fontSize: 8, fontWeight: 700, color: C.gray400, letterSpacing: 0.5 }}>IMPACT</span>
                      <div style={{ display: "flex", gap: 3, marginTop: 4 }}>
                        {["L", "M", "H"].map(v => (
                          <button key={v} onClick={() => setCard(i, "impact", v)} style={{
                            flex: 1, padding: "4px", borderRadius: 4, fontSize: 9, fontWeight: 700, border: "none", cursor: "pointer",
                            background: card.impact === v ? C.navy : C.gray50,
                            color: card.impact === v ? C.gold : C.gray400,
                          }}>{v}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span style={{ fontSize: 8, fontWeight: 700, color: C.gray400, letterSpacing: 0.5 }}>FEASIBILITY</span>
                      <div style={{ display: "flex", gap: 3, marginTop: 4 }}>
                        {["L", "M", "H"].map(v => (
                          <button key={v} onClick={() => setCard(i, "feasibility", v)} style={{
                            flex: 1, padding: "4px", borderRadius: 4, fontSize: 9, fontWeight: 700, border: "none", cursor: "pointer",
                            background: card.feasibility === v ? C.navy : C.gray50,
                            color: card.feasibility === v ? C.gold : C.gray400,
                          }}>{v}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <span style={{ fontSize: 8, fontWeight: 700, color: C.gray400, letterSpacing: 0.5 }}>DEPENDENCIES</span>
                    <div style={{ display: "flex", gap: 3, marginTop: 4 }}>
                      {DEPS.map(d => (
                        <button key={d} onClick={() => toggleDep(i, d)} style={{
                          padding: "3px 8px", borderRadius: 4, fontSize: 8, fontWeight: 700, border: "none", cursor: "pointer",
                          background: (card.dependencies || []).includes(d) ? `${C.navy}15` : C.gray50,
                          color: (card.dependencies || []).includes(d) ? C.navy : C.gray400,
                        }}>{d}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: 8, fontWeight: 700, color: C.gray400, letterSpacing: 0.5 }}>OWNER</span>
                    <select value={card.owner} onChange={e => setCard(i, "owner", e.target.value)}
                      style={{ display: "block", marginTop: 4, border: `1px solid ${C.gray200}`, borderRadius: 4, fontSize: 9, padding: "3px 6px", outline: "none", width: "100%", fontFamily: "'Outfit'" }}>
                      {OWNERS.map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ModuleShell moduleId="prioritization" title="Prioritization"
      subtitle="Map commercial pilots onto a Value vs Feasibility matrix and build the pilot backlog."
      canvasContent={canvas} evidence={evidence} onEvidence={onEvidence} {...shellProps} />
  );
};
