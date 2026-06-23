import React from "react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { AXES, C, getMaturity, BENCHMARK, AGENT_MAP } from "./constants";
import { ShieldCheck, Target, Lightbulb, ArrowRight, AlertTriangle, Flag, ChevronDown, ChevronUp } from "lucide-react";

interface RightPanelProps {
  scores: Record<string, number>;
  confidence: number;
  levers: string[];
  useCases: string[];
  followUpCount: number;
  collapsed: boolean;
  onToggle: () => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  scores, confidence, levers, useCases, followUpCount, collapsed, onToggle,
}) => {
  const radarData = AXES.map((ax) => ({
    axis: ax.shortName,
    value: scores[ax.id] || 1,
    benchmark: BENCHMARK[ax.num - 1],
  }));

  const avgScore = React.useMemo(() => {
    const vals = AXES.map((a) => scores[a.id] || 1);
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }, [scores]);

  const mat = getMaturity(avgScore);

  if (collapsed) {
    return (
      <div style={{
        width: 48, background: C.white, borderLeft: `1px solid ${C.gray200}`,
        height: "100vh", position: "sticky", top: 0, display: "flex", flexDirection: "column",
        alignItems: "center", paddingTop: 16, zIndex: 20,
      }}>
        <button onClick={onToggle} style={{
          width: 32, height: 32, borderRadius: 8, background: C.offW, border: "none",
          color: C.navy, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <ChevronDown size={14} style={{ transform: "rotate(90deg)" }} />
        </button>
        <div style={{
          writingMode: "vertical-rl", textOrientation: "mixed",
          fontSize: 10, fontWeight: 700, color: C.gray400, marginTop: 16, letterSpacing: 1,
        }}>
          INSIGHTS
        </div>
        <div style={{
          width: 28, height: 28, borderRadius: 14, background: mat.bg,
          border: `2px solid ${mat.border}`, display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 10, fontWeight: 800, color: mat.color, marginTop: 12,
        }}>
          {avgScore.toFixed(1)}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      width: 310, background: C.white, borderLeft: `1px solid ${C.gray200}`,
      height: "100vh", position: "sticky", top: 0,
      padding: "20px 18px", overflowY: "auto", zIndex: 20,
    }}>
      {/* Toggle button */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 1.5 }}>
          LIVE INSIGHTS ENGINE
        </div>
        <button onClick={onToggle} style={{
          background: "none", border: "none", color: C.gray400, cursor: "pointer", padding: 2,
        }}>
          <ChevronDown size={14} style={{ transform: "rotate(-90deg)" }} />
        </button>
      </div>

      {/* Overall Score */}
      <div style={{
        background: mat.bg, border: `1.5px solid ${mat.border}`,
        borderRadius: 14, padding: "14px 16px", marginBottom: 20,
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: mat.color, marginBottom: 2 }}>Overall Maturity</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: mat.color, lineHeight: 1 }}>{avgScore.toFixed(1)}<span style={{ fontSize: 12 }}>/5</span></div>
        </div>
        <div style={{
          padding: "6px 12px", borderRadius: 8,
          background: `${mat.color}15`, fontSize: 11, fontWeight: 800, color: mat.color,
        }}>
          {mat.label}
        </div>
      </div>

      {/* Radar Chart */}
      <div style={{ height: 200, width: "100%", marginBottom: 8 }}>
        <ResponsiveContainer width="100%" height={200} minWidth={180}>
          <RadarChart data={radarData}>
            <PolarGrid stroke={C.gray200} />
            <PolarAngleAxis dataKey="axis" tick={{ fill: C.gray500, fontSize: 9, fontWeight: 600 }} />
            <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
            <Radar dataKey="benchmark" stroke={C.gray300} fill="transparent" strokeDasharray="4 4" strokeWidth={1.5} />
            <Radar dataKey="value" stroke={C.gold} fill={C.gold} fillOpacity={0.15} strokeWidth={2.5} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <div style={{ display: "flex", gap: 16, justifyContent: "center", marginBottom: 20, fontSize: 9, color: C.gray400 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 12, height: 2, background: C.gold, borderRadius: 1 }} /> Current
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 12, height: 2, background: C.gray300, borderRadius: 1, borderTop: "1px dashed" }} /> Benchmark
        </span>
      </div>

      {/* Axis Scores */}
      <div style={{ marginBottom: 24 }}>
        {AXES.map((ax) => {
          const s = scores[ax.id] || 1;
          const m = getMaturity(s);
          return (
            <div key={ax.id} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: C.navy }}>{ax.shortName}</span>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <span style={{ fontSize: 9, fontWeight: 700, color: m.color, background: m.bg, padding: "1px 6px", borderRadius: 4 }}>
                    {m.label}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 800, color: C.navy }}>{s.toFixed(1)}</span>
                </div>
              </div>
              <div style={{ height: 4, background: C.gray100, borderRadius: 2, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(s / 5) * 100}%`, background: ax.color, transition: "width 0.5s", borderRadius: 2 }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Confidence */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <span style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 1 }}>CONFIDENCE</span>
          <span style={{ fontSize: 13, fontWeight: 800, color: confidence >= 70 ? C.green : confidence >= 40 ? C.gold : C.red }}>{confidence}%</span>
        </div>
        <div style={{ height: 5, background: C.gray100, borderRadius: 3, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${confidence}%`, background: confidence >= 70 ? C.green : confidence >= 40 ? C.gold : C.red, transition: "width 0.5s" }} />
        </div>
      </div>

      {/* Top Levers */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 1.5, marginBottom: 10 }}>
          TOP IMPROVEMENT LEVERS
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {levers.slice(0, 5).map((lever, i) => (
            <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <div style={{ background: C.gold + "20", padding: 3, borderRadius: 5, flexShrink: 0, marginTop: 1 }}>
                <Target size={11} color={C.goldM} />
              </div>
              <span style={{ fontSize: 11, color: C.navy, fontWeight: 600, lineHeight: 1.4 }}>{lever}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Pilot Candidates */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 1.5, marginBottom: 10 }}>
          CANDIDATE USE CASES
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {useCases.slice(0, 4).map((uc, i) => (
            <div key={i} style={{
              background: C.navy, padding: "10px 12px", borderRadius: 10,
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: C.gold, letterSpacing: 0.3 }}>{uc}</span>
              <ArrowRight size={11} color={C.gold} />
            </div>
          ))}
        </div>
      </div>

      {/* Follow-ups */}
      {followUpCount > 0 && (
        <div style={{
          padding: "12px 14px", background: `${C.gold}10`, border: `1px solid ${C.gold}30`,
          borderRadius: 12, marginBottom: 20,
          display: "flex", gap: 10, alignItems: "center",
        }}>
          <Flag size={14} color={C.gold} />
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.navy }}>{followUpCount} items flagged</div>
            <div style={{ fontSize: 10, color: C.gray400 }}>Need data / follow-up</div>
          </div>
        </div>
      )}

      {/* Draft Roadmap */}
      <div style={{
        padding: "16px", background: C.offW, borderRadius: 14, border: `1px solid ${C.gray200}`,
      }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
          <ShieldCheck size={16} color={C.green} />
          <span style={{ fontSize: 12, fontWeight: 800, color: C.navy }}>Draft Roadmap</span>
        </div>
        <div style={{ fontSize: 10, color: C.gray500, lineHeight: 1.6 }}>
          <strong>Phase 1 (Wk 1-4):</strong> Deep diagnostic validation<br />
          <strong>Phase 2 (Wk 5-10):</strong> Pilot deployment<br />
          <strong>Phase 3 (Wk 11-16):</strong> Scale & embed
        </div>
      </div>
    </div>
  );
};
