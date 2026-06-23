import React from "react";
import {
  Database, Target, Crown, Filter, Clock, BarChart3, GraduationCap, Users, LayoutGrid,
  ChevronRight, CheckCircle, Home, FileBarChart, Circle, Zap, Wrench,
} from "lucide-react";
import { C, MODULES, QUESTIONS } from "./constants";

interface SidebarProps {
  currentView: string;
  setView: (id: string) => void;
  completion: Record<string, number>;
  collapsed: boolean;
  onToggle: () => void;
}

const ICON_MAP: Record<string, any> = {
  Database, Target, Crown, Filter, Clock, BarChart3, GraduationCap, Users, LayoutGrid, Zap, Wrench,
};

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, completion, collapsed, onToggle }) => {
  const overallPct = React.useMemo(() => {
    const vals = MODULES.map((m) => completion[m.id] || 0);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [completion]);

  // Total questions answered across all modules
  const totalQStats = React.useMemo(() => {
    let answered = 0;
    let total = 0;
    MODULES.forEach(m => {
      const qs = QUESTIONS[m.id] || [];
      total += qs.length;
      // We don't have direct access to answers, but we can derive from completion pct
      answered += Math.round((completion[m.id] || 0) / 100 * qs.length);
    });
    return { answered, total };
  }, [completion]);

  if (collapsed) {
    return (
      <div style={{
        width: 60, background: C.navy, display: "flex", flexDirection: "column",
        alignItems: "center", paddingTop: 16, height: "100vh", position: "sticky", top: 0, zIndex: 20,
      }}>
        <button onClick={onToggle} style={{
          width: 36, height: 36, borderRadius: 10, background: `${C.gold}20`, border: "none",
          color: C.gold, cursor: "pointer", marginBottom: 20, fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <ChevronRight size={16} />
        </button>
        <button onClick={() => setView("dashboard")} style={{
          width: 36, height: 36, borderRadius: 10, background: currentView === "dashboard" ? C.gold + "30" : "transparent",
          border: "none", color: currentView === "dashboard" ? C.gold : C.gray400, cursor: "pointer", marginBottom: 8,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Home size={16} />
        </button>
        {MODULES.map((m, i) => {
          const Icon = ICON_MAP[m.icon] || Circle;
          const active = currentView === m.id;
          const done = (completion[m.id] || 0) >= 100;
          return (
            <button key={m.id} onClick={() => setView(m.id)} title={m.name} style={{
              width: 36, height: 36, borderRadius: 10, border: "none", cursor: "pointer", marginBottom: 4,
              background: active ? C.gold + "30" : "transparent",
              color: active ? C.gold : done ? C.green : C.gray400,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {done ? <CheckCircle size={16} /> : <Icon size={16} />}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div style={{
      width: 272, background: C.white, borderRight: `1px solid ${C.gray200}`,
      display: "flex", flexDirection: "column", height: "100vh",
      position: "sticky", top: 0, zIndex: 20,
    }}>
      <div style={{ padding: "20px 18px", flex: 1, overflowY: "auto" }}>
        {/* Dashboard link */}
        <button
          onClick={() => setView("dashboard")}
          style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "10px 14px", borderRadius: 10, width: "100%",
            background: currentView === "dashboard" ? C.navy : "transparent",
            border: "none", cursor: "pointer", textAlign: "left", marginBottom: 6,
          }}
        >
          <Home size={16} color={currentView === "dashboard" ? C.gold : C.gray400} />
          <span style={{ fontSize: 13, fontWeight: 700, color: currentView === "dashboard" ? C.white : C.navy }}>
            Dashboard
          </span>
        </button>

        <div style={{ fontSize: 9, fontWeight: 800, color: C.gray400, letterSpacing: 1.5, padding: "12px 14px 8px", textTransform: "uppercase" }}>
          Modules ({totalQStats.answered}/{totalQStats.total} answered — {overallPct}%)
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {MODULES.map((m, i) => {
            const Icon = ICON_MAP[m.icon] || Circle;
            const active = currentView === m.id;
            const pct = completion[m.id] || 0;
            const done = pct >= 100;
            const status = pct === 0 ? "Not started" : pct >= 100 ? "Complete" : "In progress";
            const statusColor = pct === 0 ? C.gray400 : pct >= 100 ? C.green : C.gold;

            return (
              <button
                key={m.id}
                onClick={() => setView(m.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 14px", borderRadius: 10, width: "100%",
                  background: active ? C.navy : "transparent",
                  border: "none", cursor: "pointer", textAlign: "left",
                  transition: "all 0.15s",
                }}
              >
                <div style={{
                  color: active ? C.gold : done ? C.green : C.gray400,
                  display: "flex", alignItems: "center", flexShrink: 0,
                }}>
                  {done ? <CheckCircle size={16} /> : <Icon size={16} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 12, fontWeight: 700,
                    color: active ? C.white : C.navy,
                    lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  }}>
                    {m.name}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
                    <div style={{ flex: 1, height: 3, background: active ? "rgba(255,255,255,0.15)" : C.gray100, borderRadius: 2, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: statusColor, transition: "width 0.4s", borderRadius: 2 }} />
                    </div>
                    <span style={{ fontSize: 9, fontWeight: 700, color: active ? "rgba(255,255,255,0.5)" : C.gray400 }}>
                      {m.time}
                    </span>
                  </div>
                </div>
                {active && <ChevronRight size={12} color={C.gold} />}
              </button>
            );
          })}
        </div>

        {/* Summary Link */}
        <div style={{ borderTop: `1px solid ${C.gray100}`, marginTop: 12, paddingTop: 12 }}>
          <button
            onClick={() => setView("summary")}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 14px", borderRadius: 10, width: "100%",
              background: currentView === "summary" ? C.navy : "transparent",
              border: "none", cursor: "pointer", textAlign: "left",
            }}
          >
            <FileBarChart size={16} color={currentView === "summary" ? C.gold : C.gray400} />
            <span style={{ fontSize: 12, fontWeight: 700, color: currentView === "summary" ? C.white : C.navy }}>
              Final Summary
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};