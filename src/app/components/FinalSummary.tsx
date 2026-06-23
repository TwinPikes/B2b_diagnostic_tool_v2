import React from "react";
import {
  C, MODULES, QUESTIONS,
  computeModuleMaturity, computeModuleGroupScores,
  getModuleGroupDefs, scoreQuestion,
} from "./constants";
import { MODULE_PRIORITY_KEY } from "./modules/ModulePrioritySelector";
import { Logo } from "./Logo";
import {
  FileSpreadsheet, AlertTriangle, Star, Flame,
  TrendingUp, TrendingDown, ChevronRight, ArrowRight,
  Shield, Award, Zap, AlertCircle, Flag,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES & CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
interface FinalSummaryProps {
  scores: Record<string, number>;
  confidence: number;
  levers: string[];
  useCases: string[];
  followUpCount: number;
  completion: Record<string, number>;
  answers: Record<string, any>;
  onExport: () => void;
  onNavigate: (view: string) => void;
}

const MODULE_COLORS: Record<string, string> = {
  potential:  "#2D5FA3",
  leads:      "#3D7A60",
  g2m:        "#607D8B",
  kam:        "#C2A34E",
  reporting:  "#6B4FA3",
  tools:      "#2D5FA3",
};

const PRIORITY_LABELS: Record<number, { label: string; color: string; short: string }> = {
  5: { label: "Critical",        color: "#DC2626", short: "CRIT" },
  4: { label: "High",            color: "#EA580C", short: "HIGH" },
  3: { label: "Medium",          color: "#D97706", short: "MED" },
  2: { label: "Low",             color: "#64748B", short: "LOW" },
  1: { label: "Not a Priority",  color: "#94A3B8", short: "N/A" },
};

const SCORE_MAX = 4;

// Tier definitions based on overall maturity
const TIERS = [
  { max: 1.5, label: "Foundational",  color: "#DC2626", bg: "#FEF2F2", border: "#FECACA", icon: Shield,  narrative: "The commercial model is largely informal. Core processes, governance, and tools need to be established before any systematic growth initiative can succeed." },
  { max: 2.0, label: "Developing",    color: "#EA580C", bg: "#FFF7ED", border: "#FED7AA", icon: Shield,  narrative: "Basic structures exist but are inconsistently applied. There is significant room to formalize processes, close capability gaps, and create repeatable commercial motions." },
  { max: 2.5, label: "Emerging",       color: "#D97706", bg: "#FFFBEB", border: "#FDE68A", icon: Zap,     narrative: "The organization is building commercial capability, with some areas showing strength. Focus on standardizing what works and addressing the remaining structural gaps." },
  { max: 3.0, label: "Scaling",        color: "#CA8A04", bg: "#FEFCE8", border: "#FEF08A", icon: Zap,     narrative: "Commercial processes are broadly defined and adopted. The opportunity is now to optimize, connect the dots across modules, and embed continuous improvement." },
  { max: 3.5, label: "Advanced",       color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0", icon: Award,   narrative: "Strong commercial maturity across most dimensions. Focus shifts to fine-tuning, leveraging technology/AI, and sustaining operational excellence at scale." },
  { max: 5.0, label: "Best-in-class",  color: "#0D9488", bg: "#F0FDFA", border: "#99F6E4", icon: Award,   narrative: "Exceptional commercial maturity. The organization operates with a fully integrated, data-driven commercial operating system. Sustain, innovate, and lead." },
];

const getTier = (score: number) => TIERS.find((t) => score <= t.max) || TIERS[TIERS.length - 1];

const getLevel = (score: number) => {
  if (score <= 1.5) return { label: "Foundational",  color: "#DC2626", bg: "#FEF2F2" };
  if (score <= 2.0) return { label: "Developing",    color: "#EA580C", bg: "#FFF7ED" };
  if (score <= 2.5) return { label: "Emerging",       color: "#D97706", bg: "#FFFBEB" };
  if (score <= 3.0) return { label: "Scaling",        color: "#CA8A04", bg: "#FEFCE8" };
  if (score <= 3.5) return { label: "Advanced",       color: "#16A34A", bg: "#F0FDF4" };
  return               { label: "Best-in-class",  color: "#0D9488", bg: "#F0FDFA" };
};

const MODULE_SO_WHAT: Record<string, string> = {
  potential:  "Without a reliable segmentation model, resource allocation and coverage decisions are made on instinct \u2014 limiting both efficiency and growth ceiling.",
  leads:      "New logo generation is the engine of long-term revenue health. An underdeveloped lead engine creates dangerous dependency on the existing base.",
  g2m:        "Low execution predictability means growth targets are aspirational, not operational \u2014 campaigns don\u2019t convert because the activation infrastructure isn\u2019t there.",
  kam:        "Key accounts represent your highest-concentration revenue risk and your highest-potential whitespace. Underinvestment here has an asymmetric cost.",
  reporting:  "Without structured governance and performance management, commercial improvements degrade quickly \u2014 the operating system that sustains any transformation is missing.",
  tools:      "CRM and automation maturity directly constrains what is measurable and what is scalable. Low tool adoption means every improvement relies on individual effort, not system leverage.",
};

// Shared card style
const card = (extra?: React.CSSProperties): React.CSSProperties => ({
  background: C.white,
  borderRadius: 16,
  border: `1.5px solid ${C.gray200}`,
  padding: "28px 32px",
  ...extra,
});

const sectionLabel = (text: string, sub?: string) => (
  <div style={{ marginBottom: 20 }}>
    <div style={{
      fontSize: 11, fontWeight: 900, color: C.gold, letterSpacing: 2,
      textTransform: "uppercase", marginBottom: 4,
    }}>
      {text}
    </div>
    {sub && (
      <div style={{ fontSize: 12, color: C.gray500, lineHeight: 1.5 }}>{sub}</div>
    )}
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: collect cross-module strengths + weaknesses (question-level)
// ─────────────────────────────────────────────────────────────────────────────
function collectCrossModuleInsights(answers: Record<string, any>) {
  const strengths: Array<{ module: string; modColor: string; label: string; score: number }> = [];
  const weaknesses: Array<{ module: string; modColor: string; label: string; score: number }> = [];

  MODULES.forEach(m => {
    const qs = (QUESTIONS[m.id] || []).filter(q => q.scored);
    qs.forEach(q => {
      const s = scoreQuestion(q, answers[q.id]);
      if (s === null) return;
      const label = q.shortLabel || q.group || q.text;
      if (s >= 3.5) strengths.push({ module: m.name, modColor: MODULE_COLORS[m.id] || C.gray500, label, score: s });
      if (s <= 2.5) weaknesses.push({ module: m.name, modColor: MODULE_COLORS[m.id] || C.gray500, label, score: s });
    });
  });

  strengths.sort((a, b) => b.score - a.score);
  weaknesses.sort((a, b) => a.score - b.score);
  return { strengths: strengths.slice(0, 6), weaknesses: weaknesses.slice(0, 6) };
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 1: EXECUTIVE HEADER — tier badge, overall score, key stats
// ────────────────────────────────────────────────────────────────────────────
function ExecutiveHeader({ overallMaturity, scoredCount, totalCount, completion }: {
  overallMaturity: number | null;
  scoredCount: number;
  totalCount: number;
  completion: Record<string, number>;
}) {
  const tier = overallMaturity !== null ? getTier(overallMaturity) : null;
  const TierIcon = tier?.icon || Shield;
  const avgCompletion = MODULES.length > 0
    ? Math.round(MODULES.reduce((s, m) => s + (completion[m.id] || 0), 0) / MODULES.length)
    : 0;
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div style={{
      background: `linear-gradient(145deg, ${C.navy} 0%, #162040 60%, #1a3152 100%)`,
      borderRadius: 20, padding: "0", marginBottom: 32,
      overflow: "hidden", position: "relative",
    }}>
      {/* Decorative elements */}
      <div style={{ position: "absolute", top: -80, right: -40, width: 300, height: 300, borderRadius: "50%", background: `radial-gradient(circle, ${C.gold}08, transparent)`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: -100, left: -60, width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.02), transparent)", pointerEvents: "none" }} />

      {/* Top strip with report info */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "18px 36px 0", position: "relative",
      }}>
        <div style={{
          fontSize: 9, fontWeight: 800, color: C.gold, letterSpacing: 2.5,
          textTransform: "uppercase",
        }}>
          SAM 2.0 Deep Diagnostic
        </div>
        <div style={{ fontSize: 9, fontWeight: 600, color: "rgba(255,255,255,0.35)", letterSpacing: 0.5 }}>
          {today}
        </div>
      </div>

      {/* Main content */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "28px 36px 32px", position: "relative",
      }}>
        {/* Left: Score circle + Tier badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {/* Score circle */}
          <div style={{
            width: 120, height: 120, borderRadius: "50%",
            border: `4px solid ${tier ? tier.color : "rgba(255,255,255,0.15)"}`,
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            background: `${tier ? tier.color : "rgba(255,255,255,0.05)"}12`,
            boxShadow: tier ? `0 0 40px ${tier.color}15` : "none",
          }}>
            <div style={{ fontSize: 42, fontWeight: 900, color: C.white, lineHeight: 1, letterSpacing: -1 }}>
              {overallMaturity !== null ? overallMaturity.toFixed(1) : "\u2014"}
            </div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", fontWeight: 600, marginTop: 2 }}>
              / {SCORE_MAX}
            </div>
          </div>

          <div>
            <div style={{
              fontSize: 10, fontWeight: 800, color: "rgba(255,255,255,0.45)",
              letterSpacing: 2, marginBottom: 8, textTransform: "uppercase",
            }}>
              Overall Maturity
            </div>
            {tier ? (
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {/* Tier badge */}
                <div style={{
                  display: "inline-flex", alignItems: "center", gap: 8,
                  padding: "8px 18px", borderRadius: 10,
                  background: `${tier.color}20`,
                  border: `1.5px solid ${tier.color}40`,
                }}>
                  <TierIcon size={16} color={tier.color} />
                  <span style={{
                    fontSize: 15, fontWeight: 900, color: tier.color,
                    letterSpacing: 0.5,
                  }}>
                    {tier.label}
                  </span>
                </div>
              </div>
            ) : (
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", fontStyle: "italic" }}>
                Complete modules to generate score
              </div>
            )}
          </div>
        </div>

        {/* Right: Key stats */}
        <div style={{ display: "flex", gap: 32, position: "relative" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 30, fontWeight: 900, color: C.gold, lineHeight: 1 }}>
              {scoredCount}<span style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.3)" }}>/{totalCount}</span>
            </div>
            <div style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.4)", marginTop: 6, letterSpacing: 1, textTransform: "uppercase" }}>
              Modules Scored
            </div>
          </div>
          <div style={{ width: 1, background: "rgba(255,255,255,0.08)" }} />
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 30, fontWeight: 900, color: C.white, lineHeight: 1 }}>
              {avgCompletion}<span style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.3)" }}>%</span>
            </div>
            <div style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.4)", marginTop: 6, letterSpacing: 1, textTransform: "uppercase" }}>
              Avg Completion
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 2: EXECUTIVE SUMMARY BAND
// ─────────────────────────────────────────────────────────────────────────────
function ExecutiveSummaryBand({ overallMaturity, moduleScores, answers }: {
  overallMaturity: number | null;
  moduleScores: Array<{ id: string; name: string; maturity: number | null }>;
  answers: Record<string, any>;
}) {
  if (overallMaturity === null) return null;
  const tier = getTier(overallMaturity);
  const scored = moduleScores.filter(m => m.maturity !== null);
  const strongest = [...scored].sort((a, b) => b.maturity! - a.maturity!)[0];
  const weakest = [...scored].sort((a, b) => a.maturity! - b.maturity!)[0];

  return (
    <div style={{
      ...card(),
      marginBottom: 32,
      borderLeft: `4px solid ${tier.color}`,
      padding: "24px 28px",
    }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 8, marginBottom: 14,
      }}>
        <div style={{
          fontSize: 9, fontWeight: 900, color: C.gold,
          letterSpacing: 2, textTransform: "uppercase",
        }}>
          Executive Summary
        </div>
        <div style={{
          padding: "2px 10px", borderRadius: 6,
          background: `${tier.color}12`, border: `1px solid ${tier.color}25`,
          fontSize: 9, fontWeight: 800, color: tier.color,
        }}>
          {tier.label}
        </div>
      </div>
      <div style={{
        fontSize: 13, color: C.gray700, lineHeight: 1.75, marginBottom: 12,
      }}>
        {tier.narrative}
      </div>
      {strongest && weakest && strongest.id !== weakest.id && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "8px 14px", borderRadius: 10,
            background: "#F0FDF4", border: "1px solid #BBF7D0",
          }}>
            <TrendingUp size={13} color="#16A34A" />
            <span style={{ fontSize: 10, fontWeight: 700, color: C.navy }}>
              Strongest: <span style={{ color: "#16A34A", fontWeight: 800 }}>{strongest.name}</span>
              <span style={{ color: C.gray400, fontWeight: 600 }}> ({strongest.maturity!.toFixed(1)})</span>
            </span>
          </div>
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "8px 14px", borderRadius: 10,
            background: "#FEF2F2", border: "1px solid #FECACA",
          }}>
            <TrendingDown size={13} color="#DC2626" />
            <span style={{ fontSize: 10, fontWeight: 700, color: C.navy }}>
              Weakest: <span style={{ color: "#DC2626", fontWeight: 800 }}>{weakest.name}</span>
              <span style={{ color: C.gray400, fontWeight: 600 }}> ({weakest.maturity!.toFixed(1)})</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 3: RADAR CHART — 6-axis spider chart
// ─────────────────────────────────────────────────────────────────────────────
function RadarChart({ moduleScores }: {
  moduleScores: Array<{ id: string; name: string; maturity: number | null }>;
}) {
  const scored = moduleScores.filter(m => m.maturity !== null);
  if (scored.length < 2) return null;

  const W = 460;
  const H = 420;
  const cx = W / 2;
  const cy = H / 2;
  const R = 160;
  const levels = [1, 2, 3, 4];
  const n = MODULES.length;
  const angleStep = (2 * Math.PI) / n;
  // Start from top (-90deg)
  const angle = (i: number) => -Math.PI / 2 + i * angleStep;

  const toXY = (i: number, val: number) => {
    const r = ((val - 0) / SCORE_MAX) * R;
    return { x: cx + r * Math.cos(angle(i)), y: cy + r * Math.sin(angle(i)) };
  };

  // Data polygon
  const dataPoints = MODULES.map((m, i) => {
    const ms = moduleScores.find(ms => ms.id === m.id);
    const val = ms?.maturity ?? 0;
    return toXY(i, val);
  });
  const dataPath = dataPoints.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") + " Z";

  return (
    <div style={{ ...card(), marginBottom: 32 }}>
      {sectionLabel(
        "Maturity Radar",
        "Six-axis view of commercial maturity across all diagnostic modules."
      )}
      <div style={{
        display: "flex", justifyContent: "center",
        background: C.offW, borderRadius: 14, border: `1px solid ${C.gray200}`,
        padding: "24px 16px",
      }}>
        <svg width={W} height={H} style={{ display: "block" }}>
          {/* Level rings */}
          {levels.map(lev => {
            const pts = Array.from({ length: n }, (_, i) => toXY(i, lev));
            const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") + " Z";
            return (
              <g key={lev}>
                <path d={path} fill="none" stroke={C.gray200} strokeWidth={1} opacity={0.7} />
                {/* Level label on the first axis */}
                <text
                  x={cx + 6} y={cy - ((lev / SCORE_MAX) * R) + 4}
                  fill={C.gray400} fontSize={8} fontWeight={600}
                >
                  {lev}
                </text>
              </g>
            );
          })}

          {/* Axis lines & labels */}
          {MODULES.map((m, i) => {
            const end = toXY(i, SCORE_MAX);
            const labelR = R + 32;
            const lx = cx + labelR * Math.cos(angle(i));
            const ly = cy + labelR * Math.sin(angle(i));
            const modColor = MODULE_COLORS[m.id] || C.gray500;
            const ms = moduleScores.find(ms => ms.id === m.id);
            const scoreText = ms?.maturity != null ? ms.maturity.toFixed(1) : "\u2014";

            return (
              <g key={m.id}>
                <line
                  x1={cx} y1={cy} x2={end.x} y2={end.y}
                  stroke={C.gray200} strokeWidth={1}
                />
                {/* Label */}
                <text
                  x={lx} y={ly - 6}
                  fill={modColor}
                  fontSize={10} fontWeight={800}
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {m.name.length > 20 ? m.name.split(/\s+/).slice(0, 3).join(" ") : m.name}
                </text>
                {/* Score below label */}
                <text
                  x={lx} y={ly + 8}
                  fill={C.navy}
                  fontSize={13} fontWeight={900}
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {scoreText}
                </text>
              </g>
            );
          })}

          {/* Data polygon */}
          <path d={dataPath} fill={`${C.gold}20`} stroke={C.gold} strokeWidth={2.5} />

          {/* Data points */}
          {MODULES.map((m, i) => {
            const ms = moduleScores.find(ms => ms.id === m.id);
            if (ms?.maturity === null || ms?.maturity === undefined) return null;
            const p = toXY(i, ms.maturity);
            const modColor = MODULE_COLORS[m.id] || C.gray500;
            return (
              <g key={`dot-${m.id}`}>
                <circle cx={p.x} cy={p.y} r={7} fill={C.white} stroke={modColor} strokeWidth={2.5} />
                <circle cx={p.x} cy={p.y} r={3} fill={modColor} />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 4: SCORECARD TABLE
// ─────────────────────────────────────────────────────────────────────────────
function ScorecardTable({ moduleScores, answers, completion }: {
  moduleScores: Array<{ id: string; name: string; maturity: number | null }>;
  answers: Record<string, any>;
  completion: Record<string, number>;
}) {
  return (
    <div style={{ ...card(), marginBottom: 32 }}>
      {sectionLabel("Module Maturity Scorecard", "Maturity scores per diagnostic module on a 1\u20134 scale.")}

      {/* Table header */}
      <div style={{
        display: "grid", gridTemplateColumns: "200px 1fr 70px 90px 90px",
        padding: "0 0 12px", borderBottom: `2px solid ${C.navy}`, gap: 16, alignItems: "end",
      }}>
        {["Module", "", "Score", "Level", "Priority"].map(h => (
          <span key={h} style={{
            fontSize: 8, fontWeight: 900, color: C.navy,
            letterSpacing: 1.2, textTransform: "uppercase",
          }}>{h}</span>
        ))}
      </div>

      {/* Module rows */}
      {moduleScores.map((m, mi) => {
        const level = m.maturity !== null ? getLevel(m.maturity) : null;
        const pct = m.maturity !== null ? ((m.maturity - 1) / 3) * 100 : 0;
        const pk = MODULE_PRIORITY_KEY(m.id);
        const pVal = typeof answers[pk] === "number" ? answers[pk] as number : null;
        const pDef = pVal !== null ? PRIORITY_LABELS[pVal] : null;
        const modColor = MODULE_COLORS[m.id] || C.gray400;
        const comp = completion[m.id] || 0;
        const isLast = mi === moduleScores.length - 1;

        return (
          <div key={m.id} style={{
            display: "grid", gridTemplateColumns: "200px 1fr 70px 90px 90px",
            padding: "16px 0", borderBottom: isLast ? "none" : `1px solid ${C.gray100}`,
            gap: 16, alignItems: "center",
          }}>
            {/* Module label */}
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 4, height: 36, borderRadius: 2, background: modColor,
                flexShrink: 0,
              }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.navy, lineHeight: 1.3 }}>
                  {m.name}
                </div>
                <div style={{ fontSize: 9, color: C.gray400, marginTop: 2 }}>
                  {comp}% complete
                </div>
              </div>
            </div>

            {/* Bar */}
            <div style={{
              height: 10, background: C.gray100, borderRadius: 5,
              overflow: "hidden", position: "relative",
            }}>
              {m.maturity !== null && (
                <div style={{
                  position: "absolute", top: 0, left: 0,
                  height: "100%", width: `${Math.max(pct, 2)}%`,
                  background: `linear-gradient(90deg, ${modColor}90, ${modColor})`,
                  borderRadius: 5,
                  transition: "width 0.6s ease",
                }} />
              )}
            </div>

            {/* Score */}
            <div style={{ textAlign: "center" }}>
              {m.maturity !== null ? (
                <span style={{ fontSize: 18, fontWeight: 900, color: C.navy }}>
                  {m.maturity.toFixed(1)}
                  <span style={{ fontSize: 10, fontWeight: 600, color: C.gray400 }}>/4</span>
                </span>
              ) : (
                <span style={{ fontSize: 12, color: C.gray300 }}>{"\u2014"}</span>
              )}
            </div>

            {/* Level badge */}
            <div style={{ textAlign: "center" }}>
              {level ? (
                <span style={{
                  display: "inline-block", padding: "5px 12px", borderRadius: 6,
                  fontSize: 9, fontWeight: 800, color: level.color, background: level.bg,
                }}>
                  {level.label}
                </span>
              ) : (
                <span style={{ fontSize: 9, color: C.gray400, fontStyle: "italic" }}>---</span>
              )}
            </div>

            {/* Priority */}
            <div style={{ textAlign: "center" }}>
              {pDef ? (
                <span style={{
                  display: "inline-block", padding: "5px 12px", borderRadius: 6,
                  fontSize: 9, fontWeight: 800, color: pDef.color,
                  background: `${pDef.color}12`,
                  border: `1px solid ${pDef.color}25`,
                }}>
                  {pDef.label}
                </span>
              ) : (
                <span style={{ fontSize: 9, color: C.gray400, fontStyle: "italic" }}>Not set</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 5: Priority × Maturity Matrix (scatter plot)
// ─────────────────────────────────────────────────────────────────────────────
function PriorityMatrix({ items }: {
  items: Array<{ id: string; name: string; maturity: number | null; priority: number | null; modColor: string }>;
}) {
  const scoredItems = items.filter(i => i.maturity !== null);
  if (scoredItems.length === 0) return null;

  const W = 700;
  const H = 420;
  const pad = { top: 56, right: 40, bottom: 56, left: 60 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;
  const toX = (priority: number) => pad.left + ((priority - 1) / 4) * cw;
  const toY = (maturity: number) => pad.top + ch - ((maturity - 1) / 3) * ch;
  const midX = pad.left + cw * (2 / 4);
  const midY = toY(2.75);

  return (
    <div style={{ ...card(), marginBottom: 32 }}>
      {sectionLabel(
        "Strategic Priority Matrix",
        "Plotting each module by its strategic priority vs. current maturity to surface where investment will drive the most value."
      )}

      <div style={{
        display: "flex", justifyContent: "center",
        background: C.offW, borderRadius: 14, border: `1px solid ${C.gray200}`, padding: "20px 16px",
      }}>
        <svg width={W} height={H} style={{ display: "block" }}>
          {/* Quadrant fills */}
          <rect x={midX} y={pad.top} width={pad.left + cw - midX} height={midY - pad.top}
            fill="#ECFDF5" opacity={0.55} rx={6} />
          <rect x={midX} y={midY} width={pad.left + cw - midX} height={pad.top + ch - midY}
            fill="#FEF2F2" opacity={0.55} rx={6} />
          <rect x={pad.left} y={pad.top} width={midX - pad.left} height={midY - pad.top}
            fill="#EEF2F7" opacity={0.55} rx={6} />
          <rect x={pad.left} y={midY} width={midX - pad.left} height={pad.top + ch - midY}
            fill="#F5F5F0" opacity={0.55} rx={6} />

          {/* Mid-lines */}
          <line x1={midX} y1={pad.top} x2={midX} y2={pad.top + ch}
            stroke={C.gray300} strokeWidth={1.5} strokeDasharray="6,4" />
          <line x1={pad.left} y1={midY} x2={pad.left + cw} y2={midY}
            stroke={C.gray300} strokeWidth={1.5} strokeDasharray="6,4" />

          {/* Axes */}
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + ch}
            stroke={C.navy} strokeWidth={2} />
          <line x1={pad.left} y1={pad.top + ch} x2={pad.left + cw} y2={pad.top + ch}
            stroke={C.navy} strokeWidth={2} />

          {/* Y-axis ticks */}
          {[1, 2, 3, 4].map(v => (
            <g key={`y${v}`}>
              <line x1={pad.left - 4} y1={toY(v)} x2={pad.left} y2={toY(v)}
                stroke={C.navy} strokeWidth={1.5} />
              <text x={pad.left - 10} y={toY(v)} fill={C.gray500}
                fontSize={10} fontWeight={600} textAnchor="end" dominantBaseline="middle">
                {v}.0
              </text>
            </g>
          ))}

          {/* X-axis ticks */}
          {[1, 2, 3, 4, 5].map(v => {
            const labels = ["Not a\nPriority", "Low", "Medium", "High", "Critical"];
            return (
              <g key={`x${v}`}>
                <line x1={toX(v)} y1={pad.top + ch} x2={toX(v)} y2={pad.top + ch + 4}
                  stroke={C.navy} strokeWidth={1.5} />
                <text x={toX(v)} y={pad.top + ch + 20} fill={C.gray400}
                  fontSize={9} fontWeight={700} textAnchor="middle">
                  {labels[v - 1]}
                </text>
              </g>
            );
          })}

          {/* Axis labels */}
          <text
            x={pad.left - 44} y={pad.top + ch / 2}
            fill={C.navy} fontSize={10} fontWeight={800}
            textAnchor="middle" letterSpacing={1}
            transform={`rotate(-90 ${pad.left - 44} ${pad.top + ch / 2})`}
          >
            MATURITY
          </text>
          <text
            x={pad.left + cw / 2} y={H - 8}
            fill={C.navy} fontSize={10} fontWeight={800}
            textAnchor="middle" letterSpacing={1}
          >
            STRATEGIC PRIORITY
          </text>

          {/* Quadrant labels */}
          <text x={pad.left + 14} y={pad.top + 18} fill="#475569"
            fontSize={11} fontWeight={800} opacity={0.7}>MAINTAIN</text>
          <text x={pad.left + 14} y={pad.top + 32} fill="#64748B"
            fontSize={8} fontWeight={500} opacity={0.55}>Strong, but lower priority</text>

          <text x={pad.left + cw - 14} y={pad.top + 18} fill="#15803D"
            fontSize={11} fontWeight={800} textAnchor="end" opacity={0.7}>LEVERAGE</text>
          <text x={pad.left + cw - 14} y={pad.top + 32} fill="#16A34A"
            fontSize={8} fontWeight={500} textAnchor="end" opacity={0.55}>Protect &amp; double down</text>

          <text x={pad.left + 14} y={pad.top + ch - 18} fill="#94A3B8"
            fontSize={11} fontWeight={800} opacity={0.7}>DEPRIORITIZE</text>
          <text x={pad.left + 14} y={pad.top + ch - 5} fill="#94A3B8"
            fontSize={8} fontWeight={500} opacity={0.55}>Low urgency, address later</text>

          <text x={pad.left + cw - 14} y={pad.top + ch - 18} fill="#DC2626"
            fontSize={11} fontWeight={800} textAnchor="end" opacity={0.7}>ACT NOW</text>
          <text x={pad.left + cw - 14} y={pad.top + ch - 5} fill="#DC2626"
            fontSize={8} fontWeight={500} textAnchor="end" opacity={0.55}>High priority, biggest gaps</text>

          {/* Module bubbles */}
          {scoredItems.map(item => {
            const hasPrio = item.priority !== null;
            const effectivePriority = hasPrio ? item.priority! : 3;
            const x = toX(effectivePriority);
            const y = toY(item.maturity!);
            const r = 34;
            const words = item.name.split(/\s+/);
            const abbr = words.length >= 2
              ? words.slice(0, 2).map(w => w[0]).join("").toUpperCase()
              : item.name.slice(0, 3).toUpperCase();
            return (
              <g key={item.id}>
                <ellipse cx={x} cy={y + 3} rx={r} ry={r * 0.9}
                  fill="#000" opacity={0.05} />
                <circle cx={x} cy={y} r={r}
                  fill={C.white} stroke={item.modColor} strokeWidth={3}
                  strokeDasharray={hasPrio ? "none" : "6,4"} />
                <circle cx={x} cy={y} r={r - 3}
                  fill={item.modColor} opacity={0.08} />
                <text x={x} y={y - 7} fill={item.modColor}
                  fontSize={10} fontWeight={900} textAnchor="middle" dominantBaseline="middle"
                  letterSpacing={0.5}>
                  {abbr}
                </text>
                <text x={x} y={y + 10} fill={C.navy}
                  fontSize={13} fontWeight={900} textAnchor="middle" dominantBaseline="middle">
                  {item.maturity!.toFixed(1)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend strip */}
      <div style={{
        display: "flex", gap: 20, justifyContent: "center", marginTop: 16,
        flexWrap: "wrap",
      }}>
        {items.filter(i => i.maturity !== null).map(item => {
          const words = item.name.split(/\s+/);
          const abbr = words.length >= 2
            ? words.slice(0, 2).map(w => w[0]).join("").toUpperCase()
            : item.name.slice(0, 3).toUpperCase();
          return (
            <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 22, height: 22, borderRadius: "50%",
                border: `2px solid ${item.modColor}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 7, fontWeight: 900, color: item.modColor,
              }}>
                {abbr}
              </div>
              <span style={{ fontSize: 10, fontWeight: 600, color: C.gray500 }}>
                {item.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 6: Key Strategic Insights
// ─────────────────────────────────────────────────────────────────────────────
function InsightCard({ icon, title, subtitle, color, bgColor, borderColor, items, getLevel: gl }: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  color: string;
  bgColor: string;
  borderColor: string;
  items: Array<{ id: string; name: string; maturity: number | null; priority: number | null; modColor: string }>;
  getLevel: (s: number) => { label: string; color: string; bg: string };
}) {
  if (items.length === 0) return null;

  return (
    <div style={{
      borderRadius: 14, border: `1.5px solid ${borderColor}`,
      overflow: "hidden",
    }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "14px 20px", background: bgColor,
      }}>
        {icon}
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, color }}>{title}</div>
          <div style={{ fontSize: 10, color: `${color}99`, lineHeight: 1.4, marginTop: 1 }}>{subtitle}</div>
        </div>
      </div>

      <div style={{ padding: "8px 12px" }}>
        {items.map(item => {
          const level = item.maturity !== null ? gl(item.maturity) : null;
          const pDef = item.priority !== null ? PRIORITY_LABELS[item.priority] : null;
          return (
            <div key={item.id} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 12px", borderRadius: 10,
              background: C.white, marginBottom: 4,
              border: `1px solid ${C.gray100}`,
            }}>
              <div style={{
                width: 6, height: 28, borderRadius: 3, background: item.modColor,
                flexShrink: 0,
              }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: C.navy }}>{item.name}</div>
              </div>
              {level && (
                <div style={{
                  padding: "3px 10px", borderRadius: 5,
                  fontSize: 9, fontWeight: 800, color: level.color, background: level.bg,
                }}>
                  {item.maturity!.toFixed(1)} &mdash; {level.label}
                </div>
              )}
              {pDef && (
                <div style={{
                  padding: "3px 8px", borderRadius: 5,
                  fontSize: 8, fontWeight: 800, color: pDef.color,
                  background: `${pDef.color}10`, border: `1px solid ${pDef.color}20`,
                }}>
                  P: {pDef.short}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StrategicInsights({ items }: {
  items: Array<{ id: string; name: string; maturity: number | null; priority: number | null; modColor: string }>;
}) {
  const hasPriorities = items.some(i => i.priority !== null);
  if (!hasPriorities) return null;

  const urgentGaps = items.filter(
    i => i.priority !== null && i.priority >= 4 && i.maturity !== null && i.maturity <= 2.5
  );
  const foundations = items.filter(
    i => i.priority !== null && i.priority >= 4 && i.maturity !== null && i.maturity >= 3.0
  );
  const watchList = items.filter(
    i => i.priority !== null && i.priority >= 3 && i.maturity !== null && i.maturity > 2.5 && i.maturity < 3.0
  );

  const anyInsight = urgentGaps.length > 0 || foundations.length > 0 || watchList.length > 0;
  if (!anyInsight) return null;

  return (
    <div style={{ ...card(), marginBottom: 32 }}>
      {sectionLabel(
        "Key Strategic Findings",
        "Auto-classified based on the intersection of your priority ratings and maturity scores."
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <InsightCard
          icon={<Flame size={16} color="#DC2626" />}
          title="Urgent Gaps"
          subtitle="High priority + low maturity \u2014 immediate action required"
          color="#DC2626" bgColor="#FEF2F2" borderColor="#FECACA"
          items={urgentGaps} getLevel={getLevel}
        />
        <InsightCard
          icon={<Star size={16} color="#16A34A" />}
          title="Foundations of Strength"
          subtitle="High priority + strong maturity \u2014 protect and leverage"
          color="#16A34A" bgColor="#F0FDF4" borderColor="#BBF7D0"
          items={foundations} getLevel={getLevel}
        />
        <InsightCard
          icon={<AlertTriangle size={16} color="#D97706" />}
          title="Watch List"
          subtitle="Medium priority, approaching but not yet strong \u2014 monitor closely"
          color="#D97706" bgColor="#FFFBEB" borderColor="#FDE68A"
          items={watchList} getLevel={getLevel}
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 7: Capability Highlights (cross-module strengths/weaknesses)
// ─────────────────────────────────────────────────────────────────────────────
function TopStrengthsWeaknesses({ answers }: { answers: Record<string, any> }) {
  const { strengths, weaknesses } = collectCrossModuleInsights(answers);
  if (strengths.length === 0 && weaknesses.length === 0) return null;

  const renderList = (
    items: Array<{ module: string; modColor: string; label: string; score: number }>,
    type: "strength" | "weakness",
  ) => {
    if (items.length === 0) return (
      <div style={{ fontSize: 10, color: C.gray400, fontStyle: "italic", padding: 12 }}>
        No {type === "strength" ? "strengths" : "weaknesses"} identified yet
      </div>
    );

    return items.map((item, i) => (
      <div key={i} style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "10px 14px", borderRadius: 10,
        background: type === "strength" ? "#F0FDF410" : "#FEF2F210",
        border: `1px solid ${type === "strength" ? "#BBF7D040" : "#FECACA40"}`,
        marginBottom: 6,
      }}>
        <div style={{
          width: 5, height: 24, borderRadius: 3, background: item.modColor,
          flexShrink: 0,
        }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.navy, lineHeight: 1.3 }}>
            {item.label}
          </div>
          <div style={{ fontSize: 9, color: C.gray400, marginTop: 2 }}>{item.module}</div>
        </div>
        <div style={{
          fontSize: 13, fontWeight: 900,
          color: type === "strength" ? "#16A34A" : "#DC2626",
        }}>
          {item.score.toFixed(1)}
        </div>
      </div>
    ));
  };

  return (
    <div style={{ ...card(), marginBottom: 32 }}>
      {sectionLabel(
        "Capability Highlights",
        "Top-scoring strengths and lowest-scoring weaknesses across all modules."
      )}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Strengths */}
        <div>
          <div style={{
            display: "flex", alignItems: "center", gap: 8, marginBottom: 14,
            padding: "8px 14px", borderRadius: 10, background: "#F0FDF4",
            border: "1px solid #BBF7D0",
          }}>
            <TrendingUp size={14} color="#16A34A" />
            <span style={{ fontSize: 11, fontWeight: 800, color: "#16A34A" }}>
              Top Strengths
            </span>
            <span style={{ fontSize: 9, color: "#16A34A90", marginLeft: "auto" }}>
              Score {"\u2265"} 3.5
            </span>
          </div>
          {renderList(strengths, "strength")}
        </div>

        {/* Weaknesses */}
        <div>
          <div style={{
            display: "flex", alignItems: "center", gap: 8, marginBottom: 14,
            padding: "8px 14px", borderRadius: 10, background: "#FEF2F2",
            border: "1px solid #FECACA",
          }}>
            <TrendingDown size={14} color="#DC2626" />
            <span style={{ fontSize: 11, fontWeight: 800, color: "#DC2626" }}>
              Key Weaknesses
            </span>
            <span style={{ fontSize: 9, color: "#DC262690", marginLeft: "auto" }}>
              Score {"\u2264"} 2.5
            </span>
          </div>
          {renderList(weaknesses, "weakness")}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 8: Priority Areas for Commercial Transformation
// ─────────────────────────────────────────────────────────────────────────────
function PriorityRecommendations({ items, onNavigate }: {
  items: Array<{ id: string; name: string; maturity: number | null; priority: number | null; modColor: string }>;
  onNavigate: (view: string) => void;
}) {
  const scored = items.filter(i => i.maturity !== null);
  if (scored.length === 0) return null;

  const ranked = [...scored].map(m => {
    const gap = SCORE_MAX - m.maturity!;
    const effectivePriority = m.priority ?? 3;
    const urgency = effectivePriority * gap;
    return { ...m, gap, effectivePriority, urgency, hasPriority: m.priority !== null };
  }).sort((a, b) => b.urgency - a.urgency);

  const top3 = ranked.slice(0, 3);
  const priorityColors = ["#DC2626", "#D97706", "#0891B2"];
  const priorityBg = ["#FEF2F2", "#FFFBEB", "#ECFEFF"];
  const priorityBorder = ["#FECACA", "#FDE68A", "#A5F3FC"];

  return (
    <div style={{ marginBottom: 32 }}>
      {sectionLabel(
        "Priority Areas for Commercial Transformation",
        "Ranked by the intersection of strategic priority and maturity gap \u2014 modules where investment will drive the most value."
      )}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
        {top3.map((m, i) => {
          const level = getLevel(m.maturity!);
          const pDef = m.hasPriority && m.priority !== null ? PRIORITY_LABELS[m.priority] : null;
          const soWhat = MODULE_SO_WHAT[m.id] || "This area requires focused attention to unlock commercial performance.";

          return (
            <div key={m.id} style={{
              background: C.white, borderRadius: 16,
              border: `1.5px solid ${priorityBorder[i]}`,
              overflow: "hidden", display: "flex", flexDirection: "column",
            }}>
              {/* Priority badge header */}
              <div style={{
                background: priorityBg[i], padding: "12px 20px",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                borderBottom: `1px solid ${priorityBorder[i]}`,
              }}>
                <span style={{
                  fontSize: 9, fontWeight: 900, letterSpacing: 1.5,
                  color: priorityColors[i], textTransform: "uppercase" as const,
                }}>
                  Priority {i + 1}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {pDef && (
                    <span style={{
                      fontSize: 8, fontWeight: 800, color: pDef.color,
                      padding: "2px 6px", borderRadius: 4,
                      background: `${pDef.color}12`, border: `1px solid ${pDef.color}25`,
                    }}>
                      {pDef.label}
                    </span>
                  )}
                  <span style={{ fontSize: 9, fontWeight: 700, color: C.gray400 }}>
                    Gap: &minus;{m.gap.toFixed(1)} pts
                  </span>
                </div>
              </div>

              {/* Content */}
              <div style={{ padding: "20px 20px 16px", flex: 1, display: "flex", flexDirection: "column" }}>
                <div style={{
                  fontSize: 14, fontWeight: 800, color: C.navy, lineHeight: 1.3,
                  marginBottom: 10,
                }}>
                  {m.name}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                  <span style={{ fontSize: 22, fontWeight: 900, color: C.navy }}>
                    {m.maturity!.toFixed(1)}
                  </span>
                  <span style={{ fontSize: 11, color: C.gray400, fontWeight: 600 }}>/ {SCORE_MAX}.0</span>
                  <span style={{
                    padding: "3px 10px", borderRadius: 6,
                    fontSize: 9, fontWeight: 800, color: level.color, background: level.bg,
                    marginLeft: 2,
                  }}>
                    {level.label}
                  </span>
                </div>
                <div style={{
                  fontSize: 11, color: C.gray500, lineHeight: 1.65, flex: 1,
                }}>
                  {soWhat}
                </div>

                <button
                  onClick={() => onNavigate(m.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "8px 0", marginTop: 16,
                    background: "none", border: "none", cursor: "pointer",
                    fontSize: 10, fontWeight: 800, color: C.navy,
                  }}
                >
                  Explore module <ArrowRight size={11} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 9: CLOSING BAND — TwinPikes branding
// ─────────────────────────────────────────────────────────────────────────────
function ClosingBand() {
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div style={{
      background: `linear-gradient(135deg, ${C.navy} 0%, #162040 100%)`,
      borderRadius: 16, padding: "28px 36px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      marginBottom: 8,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Logo dark />
        <div style={{ width: 1, height: 32, background: "rgba(255,255,255,0.12)" }} />
        <div>
          <div style={{
            fontSize: 10, fontWeight: 700, color: C.gold,
            letterSpacing: 1, textTransform: "uppercase",
          }}>
            SAM 2.0 Deep Diagnostic Report
          </div>
          <div style={{
            fontSize: 9, color: "rgba(255,255,255,0.4)", marginTop: 3,
          }}>
            Generated {today} &bull; Confidential &mdash; for internal use only
          </div>
        </div>
      </div>

      <div style={{
        fontSize: 8, color: "rgba(255,255,255,0.25)", fontWeight: 600,
        textAlign: "right", lineHeight: 1.5,
      }}>
        Powered by TwinPikes<br />
        Strategic Advisory &amp; Management
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN EXPORT
// ─────────────────────────────────────────────────────────────────────────────
export const FinalSummary: React.FC<FinalSummaryProps> = ({
  scores, confidence, levers, useCases, followUpCount, completion, answers, onExport, onNavigate,
}) => {
  const moduleScores = MODULES.map(m => ({
    ...m,
    maturity: computeModuleMaturity(m.id, answers),
    groupScores: computeModuleGroupScores(m.id, answers),
    groups: getModuleGroupDefs(m.id),
  }));

  const scoredModules = moduleScores.filter(m => m.maturity !== null);
  const overallMaturity = scoredModules.length > 0
    ? Math.round((scoredModules.reduce((s, m) => s + m.maturity!, 0) / scoredModules.length) * 10) / 10
    : null;

  // Items for matrix & insights
  const items = moduleScores.map(m => {
    const pk = MODULE_PRIORITY_KEY(m.id);
    const pVal = typeof answers[pk] === "number" ? answers[pk] as number : null;
    return {
      id: m.id,
      name: m.name,
      maturity: m.maturity,
      priority: pVal,
      modColor: MODULE_COLORS[m.id] || C.gray500,
    };
  });

  return (
    <div>
      {/* Capturable content for PDF export */}
      <div id="final-summary-content">
        {/* Page header */}
        <div style={{ marginBottom: 8 }}>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: C.navy, margin: "0 0 6px", letterSpacing: -0.5 }}>
            Diagnostic Summary
          </h1>
          <p style={{ fontSize: 12, color: C.gray500, margin: 0, lineHeight: 1.6 }}>
            Aggregated maturity assessment across all six diagnostic modules with strategic priority alignment.
          </p>
        </div>

        {/* 1. Executive Header */}
        <ExecutiveHeader
          overallMaturity={overallMaturity}
          scoredCount={scoredModules.length}
          totalCount={MODULES.length}
          completion={completion}
        />

        {/* Missing Priorities Warning */}
        {(() => {
          const missingPriority = items.filter(i => i.maturity !== null && i.priority === null);
          if (missingPriority.length === 0) return null;
          return (
            <div style={{
              marginBottom: 24, padding: "16px 24px", borderRadius: 14,
              background: "#FFFDF5", border: `2px solid ${C.gold}`,
              boxShadow: `0 0 0 3px ${C.gold}10`,
              display: "flex", alignItems: "center", gap: 16,
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                background: C.gold,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Flag size={18} color={C.white} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: C.navy, marginBottom: 3 }}>
                  Strategic Priority not set for {missingPriority.length} module{missingPriority.length > 1 ? "s" : ""}
                </div>
                <div style={{ fontSize: 10, color: C.gray500, lineHeight: 1.5 }}>
                  The priority matrix, urgency ranking, and final recommendations are more accurate when every scored module has a strategic priority.
                  Missing: {missingPriority.map(m => m.name).join(", ")}.
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, flexShrink: 0, flexWrap: "wrap", maxWidth: 240, justifyContent: "flex-end" }}>
                {missingPriority.map(m => (
                  <button key={m.id} onClick={() => onNavigate(m.id)} style={{
                    display: "flex", alignItems: "center", gap: 4,
                    padding: "5px 12px", borderRadius: 7,
                    background: C.navy, border: "none", cursor: "pointer",
                    fontSize: 9, fontWeight: 800, color: C.gold,
                    whiteSpace: "nowrap",
                  }}>
                    {m.name.split(/\s+/).slice(0, 2).join(" ")}
                    <ArrowRight size={10} />
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {/* 2. Executive Summary Band */}
        {/* Removed: ExecutiveSummaryBand */}

        {/* 3. Radar Chart */}
        {/* Removed: RadarChart */}

        {/* 4. Module Maturity Scorecard */}
        <ScorecardTable
          moduleScores={moduleScores}
          answers={answers}
          completion={completion}
        />

        {/* 5. Strategic Priority Matrix */}
        {scoredModules.length > 0 && (
          <PriorityMatrix items={items} />
        )}

        {/* 6. Key Strategic Findings */}
        {/* Removed: StrategicInsights */}

        {/* 7. Priority Areas for Commercial Transformation */}
        <PriorityRecommendations items={items} onNavigate={onNavigate} />

        {/* 8. Capability Highlights */}
        <TopStrengthsWeaknesses answers={answers} />

        {/* 9. Closing Band */}
        <ClosingBand />
      </div>

      {/* Export CTA — outside capture zone */}
      <div style={{
        display: "flex", justifyContent: "center", gap: 16, paddingTop: 8, paddingBottom: 20,
      }}>
        <button onClick={onExport} style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "14px 32px", borderRadius: 12,
          background: C.navy, border: "none", cursor: "pointer",
        }}>
          <FileSpreadsheet size={16} color={C.gold} />
          <span style={{ fontSize: 13, fontWeight: 800, color: C.gold }}>Export to Excel</span>
          <ChevronRight size={14} color={C.gold} />
        </button>
      </div>
    </div>
  );
};