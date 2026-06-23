import React from "react";
import { C, EvidenceType } from "../constants";
import { ModuleShell } from "../ui/ModuleShell";
import { EvidenceTag } from "../ui/EvidenceTag";
import { Settings, GripVertical } from "lucide-react";

interface Props {
  data: any; updateData: (v: any) => void;
  answers: Record<string, any>; onAnswer: (qId: string, val: any) => void;
  evidence: Record<string, EvidenceType>; onEvidence: (qId: string, val: EvidenceType) => void;
  followUps: Record<string, boolean>; onFollowUp: (qId: string, val: boolean) => void;
  workshopMode: boolean;
}

const RITUALS = [
  { id: "pipe", name: "Pipeline Review", freq: "Weekly", owner: "Sales Manager", color: C.navy2 },
  { id: "fore", name: "Forecast Call", freq: "Weekly", owner: "Head of Sales", color: C.navy },
  { id: "ka", name: "KA Strategic Review", freq: "Monthly", owner: "KAM Lead", color: C.goldM },
  { id: "one", name: "1:1 Coaching", freq: "Weekly", owner: "Direct Manager", color: C.green },
  { id: "qbr", name: "QBR / Business Review", freq: "Quarterly", owner: "CRO", color: C.gold },
  { id: "win", name: "Win/Loss Review", freq: "Monthly", owner: "Sales Ops", color: C.purple },
  { id: "train", name: "Training / Enablement", freq: "Monthly", owner: "L&D", color: C.blue },
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export const SalesCoachingGovernance: React.FC<Props> = (props) => {
  const { data, updateData, evidence, onEvidence, ...shellProps } = props;
  const schedule = data?.schedule || { Monday: ["fore"], Wednesday: ["pipe", "one"], Friday: [] } as Record<string, string[]>;
  const govMaturity = data?.govMaturity ?? 2;
  const coachTime = data?.coachTime ?? 12;

  const toggleRitual = (day: string, ritualId: string) => {
    const dayRituals = schedule[day] || [];
    const next = dayRituals.includes(ritualId)
      ? dayRituals.filter((r: string) => r !== ritualId)
      : [...dayRituals, ritualId];
    updateData({ ...data, schedule: { ...schedule, [day]: next } });
  };

  const canvas = (
    <div>
      {/* Maturity & Coaching indicators */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        <div style={{ background: C.white, borderRadius: 18, border: `1px solid ${C.gray200}`, padding: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: C.gray400, letterSpacing: 1, marginBottom: 14 }}>GOVERNANCE MATURITY</div>
          <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} onClick={() => updateData({ ...data, govMaturity: n })} style={{
                flex: 1, height: 44, borderRadius: 10, fontSize: 16, fontWeight: 800, cursor: "pointer",
                border: `2px solid ${govMaturity === n ? C.gold : C.gray200}`,
                background: govMaturity === n ? C.navy : C.white,
                color: govMaturity === n ? C.gold : C.gray400,
              }}>{n}</button>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: C.gray400 }}>
            <span>Ad hoc</span><span>Established</span><span>Best-in-class</span>
          </div>
        </div>

        <div style={{ background: C.white, borderRadius: 18, border: `1px solid ${C.gray200}`, padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: C.gray400, letterSpacing: 1 }}>COACHING TIME %</span>
            <EvidenceTag value={evidence["coach_time"] || "self"} onChange={v => onEvidence("coach_time", v)} />
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 12 }}>
            <span style={{ fontSize: 32, fontWeight: 800, color: C.navy }}>{coachTime}</span>
            <span style={{ fontSize: 14, color: C.gray400, fontWeight: 700 }}>% of mgr time</span>
          </div>
          <input type="range" min="0" max="40" value={coachTime}
            onChange={e => updateData({ ...data, coachTime: Number(e.target.value) })}
            style={{ width: "100%", accentColor: coachTime >= 15 ? C.green : coachTime >= 8 ? C.gold : C.red }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: C.gray400, marginTop: 4 }}>
            <span>0%</span><span>Benchmark: 15-20%</span><span>40%</span>
          </div>
        </div>
      </div>

      {/* Weekly Cadence Planner */}
      <div style={{ background: C.white, borderRadius: 18, border: `1px solid ${C.gray200}`, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.gray100}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: C.navy }}>Weekly Cadence Planner</span>
          <span style={{ fontSize: 10, color: C.gray400 }}>Click rituals to assign to days</span>
        </div>

        {/* Ritual bank */}
        <div style={{ padding: "12px 20px", background: C.gray50, borderBottom: `1px solid ${C.gray100}`, display: "flex", flexWrap: "wrap", gap: 6 }}>
          {RITUALS.map(r => (
            <div key={r.id} style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "6px 12px", borderRadius: 8,
              background: C.white, border: `1px solid ${C.gray200}`,
              fontSize: 10, fontWeight: 700, color: C.navy,
            }}>
              <div style={{ width: 6, height: 6, borderRadius: 3, background: r.color }} />
              {r.name}
              <span style={{ fontSize: 8, color: C.gray400 }}>{r.freq}</span>
            </div>
          ))}
        </div>

        {/* Day grid */}
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${DAYS.length}, 1fr)` }}>
          {DAYS.map(day => {
            const dayRituals = (schedule[day] || []) as string[];
            return (
              <div key={day} style={{ borderRight: `1px solid ${C.gray100}`, minHeight: 200 }}>
                <div style={{ padding: "10px 12px", background: C.gray50, borderBottom: `1px solid ${C.gray100}`, fontSize: 10, fontWeight: 800, color: C.gray400, textAlign: "center", letterSpacing: 0.5 }}>
                  {day.substring(0, 3).toUpperCase()}
                </div>
                <div style={{ padding: 8, display: "flex", flexDirection: "column", gap: 4 }}>
                  {dayRituals.map(rId => {
                    const ritual = RITUALS.find(r => r.id === rId);
                    if (!ritual) return null;
                    return (
                      <button key={rId} onClick={() => toggleRitual(day, rId)} style={{
                        padding: "8px 8px", borderRadius: 8, background: ritual.color,
                        border: "none", cursor: "pointer", textAlign: "left", width: "100%",
                      }}>
                        <div style={{ fontSize: 9, fontWeight: 700, color: C.white, lineHeight: 1.3 }}>{ritual.name}</div>
                        <div style={{ fontSize: 8, color: "rgba(255,255,255,0.6)" }}>{ritual.owner}</div>
                      </button>
                    );
                  })}
                  {/* Drop zone */}
                  <div style={{ padding: 8, borderRadius: 8, border: `1.5px dashed ${C.gray200}`, minHeight: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <select
                      value=""
                      onChange={e => { if (e.target.value) toggleRitual(day, e.target.value); }}
                      style={{ border: "none", background: "none", fontSize: 9, color: C.gray300, outline: "none", cursor: "pointer", fontFamily: "'Outfit'" }}
                    >
                      <option value="">+ Add</option>
                      {RITUALS.filter(r => !dayRituals.includes(r.id)).map(r => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <ModuleShell moduleId="governance" title="Governance & Team Evolution"
      subtitle="Map commercial rituals, coaching cadence, accountability mechanisms and capability development."
      canvasContent={canvas} evidence={evidence} onEvidence={onEvidence} {...shellProps} />
  );
};