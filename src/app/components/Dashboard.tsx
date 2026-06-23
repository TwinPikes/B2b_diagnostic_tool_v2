import React from "react";
import {
  Database, Target, Crown, Filter, Clock, BarChart3, GraduationCap, Users, LayoutGrid,
  ArrowRight, CheckCircle, Circle, Play, ChevronRight, Zap, Wrench,
} from "lucide-react";
import { C, MODULES } from "./constants";

interface DashboardProps {
  completion: Record<string, number>;
  onNavigate: (id: string) => void;
  companyName: string;
}

const ICON_MAP: Record<string, any> = {
  Database, Target, Crown, Filter, Clock, BarChart3, GraduationCap, Users, LayoutGrid, Zap, Wrench,
};

export const Dashboard: React.FC<DashboardProps> = ({ completion, onNavigate, companyName }) => {
  const overallPct = React.useMemo(() => {
    const vals = MODULES.map((m) => completion[m.id] || 0);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [completion]);

  const completedCount = MODULES.filter((m) => (completion[m.id] || 0) >= 100).length;

  // Compute estimated remaining time based on module completion
  const estRemainingMin = React.useMemo(() => {
    let total = 0;
    MODULES.forEach((m) => {
      const pct = completion[m.id] || 0;
      if (pct >= 100) return;
      // Parse upper bound from time string like "3-5 min"
      const match = m.time.match(/(\d+)\s*-\s*(\d+)/);
      const upper = match ? Number(match[2]) : 5;
      total += Math.round(upper * (1 - pct / 100));
    });
    return total;
  }, [completion]);

  return (
    <div>
      {/* Hero */}
      <div style={{
        background: C.navy, borderRadius: 24, padding: "40px 44px", marginBottom: 36,
        position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: -60, right: -40, width: 280, height: 280,
          borderRadius: "50%", background: `radial-gradient(circle, ${C.gold}15, transparent)`,
        }} />
        <div style={{ position: "relative" }}>
          <div style={{ fontSize: 10, fontWeight: 800, color: C.gold, letterSpacing: 2, marginBottom: 8, textTransform: "uppercase" }}>
            SAM 2.0 Deep Diagnostic
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: C.white, margin: "0 0 8px", lineHeight: 1.3 }}>
            {companyName} Workspace
          </h1>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.55)", margin: "0 0 28px", maxWidth: 500, lineHeight: 1.6 }}>
            Complete each diagnostic module to build a comprehensive commercial blueprint.
            Work through Canvas artifacts and diagnostic Questions for each area.
          </p>
          <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 36, fontWeight: 800, color: C.gold, lineHeight: 1 }}>{overallPct}%</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>Overall Progress</div>
            </div>
            <div style={{ width: 1, height: 40, background: "rgba(255,255,255,0.1)" }} />
            <div>
              <div style={{ fontSize: 36, fontWeight: 800, color: C.white, lineHeight: 1 }}>{completedCount}<span style={{ fontSize: 16, color: "rgba(255,255,255,0.4)" }}>/{MODULES.length}</span></div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>Modules Complete</div>
            </div>
            <div style={{ width: 1, height: 40, background: "rgba(255,255,255,0.1)" }} />
            <div>
              <div style={{ fontSize: 36, fontWeight: 800, color: C.white, lineHeight: 1 }}>~{estRemainingMin}<span style={{ fontSize: 14, color: "rgba(255,255,255,0.4)" }}> min</span></div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>Est. Remaining</div>
            </div>
          </div>
        </div>
      </div>

      {/* Module Grid */}
      <div style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 1.5, marginBottom: 16, textTransform: "uppercase" }}>
        Diagnostic Modules
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 32 }}>
        {MODULES.map((m, i) => {
          const Icon = ICON_MAP[m.icon] || Circle;
          const pct = completion[m.id] || 0;
          const done = pct >= 100;
          const status = pct === 0 ? "Not started" : done ? "Complete" : "In progress";
          const statusColor = pct === 0 ? C.gray400 : done ? C.green : C.gold;

          return (
            <button
              key={m.id}
              onClick={() => onNavigate(m.id)}
              style={{
                background: C.white, borderRadius: 18, border: `1.5px solid ${done ? C.green + "40" : C.gray200}`,
                padding: "22px 20px", textAlign: "left", cursor: "pointer",
                transition: "all 0.2s", display: "flex", flexDirection: "column",
                position: "relative", overflow: "hidden",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 12,
                  background: done ? `${C.green}10` : C.offW,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {done ? <CheckCircle size={20} color={C.green} /> : <Icon size={20} color={C.navy} />}
                </div>
                <span style={{
                  fontSize: 9, fontWeight: 700, color: statusColor, background: `${statusColor}15`,
                  padding: "3px 8px", borderRadius: 6,
                }}>
                  {status}
                </span>
              </div>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.navy, marginBottom: 4, lineHeight: 1.3 }}>{m.name}</div>
              <div style={{ fontSize: 11, color: C.gray400, marginBottom: 14, lineHeight: 1.4 }}>{m.sub}</div>
              <div style={{ marginTop: "auto" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 10, color: C.gray400, fontWeight: 600 }}>{m.time}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, color: statusColor }}>{pct}%</span>
                </div>
                <div style={{ height: 4, background: C.gray100, borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: statusColor, transition: "width 0.4s", borderRadius: 2 }} />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div style={{ display: "flex", gap: 16 }}>
        <button onClick={() => {
          const firstIncomplete = MODULES.find((m) => (completion[m.id] || 0) < 100);
          if (firstIncomplete) onNavigate(firstIncomplete.id);
        }} style={{
          flex: 1, padding: "18px 24px", borderRadius: 16, background: C.navy,
          border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
        }}>
          <Play size={16} color={C.gold} />
          <span style={{ fontSize: 13, fontWeight: 800, color: C.gold }}>Continue Workshop</span>
        </button>
        <button onClick={() => onNavigate("summary")} style={{
          flex: 1, padding: "18px 24px", borderRadius: 16, background: C.white,
          border: `1.5px solid ${C.gray200}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
        }}>
          <BarChart3 size={16} color={C.navy} />
          <span style={{ fontSize: 13, fontWeight: 800, color: C.navy }}>View Summary</span>
        </button>
      </div>
    </div>
  );
};