import React from "react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { C, AXES, getMaturity, BENCHMARK } from "./constants";
import { X, Download, Printer, Calendar, Shield } from "lucide-react";
import { Logo } from "./Logo";

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  companyName: string;
  date: string;
  scores: Record<string, number>;
  confidence: number;
  levers: string[];
  useCases: string[];
  followUpCount: number;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open, onClose, companyName, date, scores, confidence, levers, useCases, followUpCount,
}) => {
  if (!open) return null;

  const avgScore = AXES.map(a => scores[a.id] || 1).reduce((a, b) => a + b, 0) / AXES.length;
  const mat = getMaturity(avgScore);
  const radarData = AXES.map(ax => ({
    axis: ax.shortName, Current: scores[ax.id] || 1, Benchmark: BENCHMARK[ax.num - 1],
  }));

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center",
      backdropFilter: "blur(4px)",
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        width: 680, maxHeight: "90vh", background: C.white, borderRadius: 24,
        boxShadow: "0 32px 64px rgba(0,0,0,0.2)", overflow: "hidden", display: "flex", flexDirection: "column",
      }}>
        {/* Modal Header */}
        <div style={{ padding: "20px 28px", borderBottom: `1px solid ${C.gray200}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Download size={18} color={C.navy} />
            <span style={{ fontSize: 15, fontWeight: 800, color: C.navy }}>Export Report Preview</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 16px",
              border: `1.5px solid ${C.gray200}`, borderRadius: 8, background: C.white,
              fontSize: 11, fontWeight: 700, color: C.gray500, cursor: "pointer",
            }}>
              <Printer size={12} /> Print
            </button>
            <button style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 16px",
              border: "none", borderRadius: 8, background: C.navy,
              fontSize: 11, fontWeight: 800, color: C.gold, cursor: "pointer",
            }}>
              <Download size={12} /> Download PDF
            </button>
            <button onClick={onClose} style={{ background: "none", border: "none", color: C.gray400, cursor: "pointer", padding: 4 }}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* PDF Preview */}
        <div style={{ flex: 1, overflow: "auto", padding: 28 }}>
          <div style={{ background: C.white, border: `1px solid ${C.gray200}`, borderRadius: 16, overflow: "hidden" }}>
            {/* Cover */}
            <div style={{ background: C.navy, padding: "40px 36px", position: "relative" }}>
              <div style={{ position: "absolute", top: -60, right: -40, width: 240, height: 240, borderRadius: "50%", background: `radial-gradient(circle, ${C.gold}12, transparent)` }} />
              <div style={{ position: "relative" }}>
                <Logo dark />
                <div style={{ marginTop: 28 }}>
                  <div style={{ fontSize: 9, fontWeight: 800, color: C.gold, letterSpacing: 2, marginBottom: 4 }}>SAM 2.0 DEEP DIAGNOSTIC REPORT</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: C.white, marginBottom: 8 }}>{companyName}</div>
                  <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
                      <Calendar size={12} /> {date}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
                      <Shield size={12} /> Confidence: {confidence}%
                    </span>
                  </div>
                </div>
                <div style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "flex-end" }}>
                  <div>
                    <div style={{ fontSize: 40, fontWeight: 800, color: C.gold, lineHeight: 1 }}>{avgScore.toFixed(1)}</div>
                    <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)" }}>Overall Score</div>
                  </div>
                  <div style={{ padding: "6px 14px", borderRadius: 8, background: `${mat.color}30`, color: mat.color, fontSize: 11, fontWeight: 800 }}>
                    {mat.label}
                  </div>
                </div>
              </div>
            </div>

            {/* Radar */}
            <div style={{ padding: "28px 36px" }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.navy, marginBottom: 20 }}>SAM Maturity Profile</div>
              <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
                <div style={{ width: 240, height: 200 }}>
                  <ResponsiveContainer width="100%" height={200} minWidth={200}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke={C.gray200} />
                      <PolarAngleAxis dataKey="axis" tick={{ fill: C.gray500, fontSize: 9 }} />
                      <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
                      <Radar dataKey="Benchmark" stroke={C.gray300} fill="transparent" strokeDasharray="4 4" />
                      <Radar dataKey="Current" stroke={C.gold} fill={C.gold} fillOpacity={0.15} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ flex: 1 }}>
                  {AXES.map(ax => {
                    const s = scores[ax.id] || 1;
                    const m = getMaturity(s);
                    return (
                      <div key={ax.id} style={{ marginBottom: 10 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginBottom: 3 }}>
                          <span style={{ fontWeight: 700, color: C.navy }}>{ax.name}</span>
                          <span style={{ fontWeight: 800, color: m.color }}>{s.toFixed(1)} ({m.label})</span>
                        </div>
                        <div style={{ height: 5, background: C.gray100, borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${(s / 5) * 100}%`, background: ax.color, borderRadius: 3 }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Levers & Pilots */}
            <div style={{ padding: "0 36px 28px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: C.navy, marginBottom: 12 }}>Top Improvement Levers</div>
                {levers.slice(0, 5).map((l, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 6 }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: C.gold }}>{i + 1}.</span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: C.gray700, lineHeight: 1.4 }}>{l}</span>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: C.navy, marginBottom: 12 }}>Recommended Pilots</div>
                {useCases.slice(0, 3).map((uc, i) => (
                  <div key={i} style={{
                    background: C.navy, padding: "10px 14px", borderRadius: 8, marginBottom: 6,
                    display: "flex", alignItems: "center", gap: 8,
                  }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: C.gold }}>{i + 1}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: C.white }}>{uc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Roadmap */}
            <div style={{ padding: "20px 36px 28px", borderTop: `1px solid ${C.gray100}` }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: C.navy, marginBottom: 14 }}>Suggested Roadmap</div>
              <div style={{ display: "flex", gap: 12 }}>
                {[
                  { phase: "Phase 1", title: "Diagnostic", weeks: "Wk 1-4", color: C.navy },
                  { phase: "Phase 2", title: "Pilot", weeks: "Wk 5-10", color: C.gold },
                  { phase: "Phase 3", title: "Scale", weeks: "Wk 11-16", color: C.green },
                ].map((p, i) => (
                  <div key={i} style={{ flex: 1, background: C.offW, borderRadius: 10, padding: 14, borderTop: `3px solid ${p.color}` }}>
                    <div style={{ fontSize: 9, fontWeight: 800, color: p.color, letterSpacing: 0.5 }}>{p.phase}</div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: C.navy, marginTop: 2 }}>{p.title}</div>
                    <div style={{ fontSize: 9, color: C.gray400 }}>{p.weeks}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Follow-ups */}
            {followUpCount > 0 && (
              <div style={{ padding: "16px 36px 28px" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: C.gray500 }}>
                  {followUpCount} items flagged for follow-up data collection
                </div>
              </div>
            )}

            {/* Footer */}
            <div style={{ padding: "16px 36px", background: C.gray50, borderTop: `1px solid ${C.gray100}`, display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 9, color: C.gray400 }}>Confidential | TwinPikes SAM 2.0 Diagnostic</span>
              <span style={{ fontSize: 9, color: C.gray400 }}>{date}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
