import React from "react";
import {
  C, MODULES, MODULE_AREAS, ModuleAreaDef,
  computeModuleAreaScores,
} from "../constants";

// ─────────────────────────────────────────────────────────────────────────────
// QUADRANT CONFIG (same as KAM)
// ─────────────────────────────────────────────────────────────────────────────
const QUADRANTS = [
  { label: "Maintain",      fill: "#F0F4F8", textColor: "#64748B" },
  { label: "Stars",         fill: "#ECFDF5", textColor: "#16A34A" },
  { label: "De-prioritize", fill: "#F8F8F6", textColor: "#94A3B8" },
  { label: "Focus Here",    fill: "#FFF8E1", textColor: "#B8860B" },
];

const SCORE_MAX = 4;
const WEIGHT_KEY = (moduleId: string, areaId: string) => `mod_pw_${moduleId}_${areaId}`;

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
interface Props {
  moduleId: string;
  answers: Record<string, any>;
  onAnswer?: (qId: string, val: any) => void;
}

export function ModulePriorityMatrix({ moduleId, answers, onAnswer }: Props) {
  const areas = MODULE_AREAS[moduleId];
  if (!areas || areas.length === 0) return null;

  const modDef = MODULES.find(m => m.id === moduleId);
  const areaScores = computeModuleAreaScores(moduleId, answers);

  const getWeight = (area: ModuleAreaDef): number => {
    const stored = answers[WEIGHT_KEY(moduleId, area.id)];
    if (stored !== undefined && stored !== null && stored !== "") {
      const n = parseInt(stored, 10);
      if (!isNaN(n) && n >= 1 && n <= 5) return n;
    }
    return area.strategicWeight;
  };

  const areaPositions = areas.map(area => {
    const score = areaScores[area.id] ?? null;
    const weight = getWeight(area);
    const priority = score !== null ? weight : null;
    return { ...area, score, maturity: score, priority, weight };
  });

  const plotted = areaPositions.filter(a => a.maturity !== null && a.priority !== null);
  const hasAnyData = plotted.length > 0;

  // Matrix dimensions
  const W = 460;
  const H = 400;
  const pad = { top: 60, right: 16, bottom: 44, left: 52 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;

  const toX = (priority: number) => pad.left + (priority / 5) * cw;
  const toY = (maturity: number) => pad.top + ch - (maturity / SCORE_MAX) * ch;

  const midX = pad.left + cw / 2;
  const midY = pad.top + ch / 2;

  return (
    <div style={{
      background: C.offW,
      borderRadius: 20,
      padding: 24,
      border: `2px solid ${C.gray200}`,
    }}>
      {/* Header */}
      <div style={{ marginBottom: 18 }}>
        <div style={{
          fontSize: 16,
          fontWeight: 900,
          color: C.navy,
          marginBottom: 3,
          letterSpacing: -0.3,
        }}>
          {modDef?.name || moduleId} Priority Matrix
        </div>
        <div style={{ fontSize: 11, color: C.gray500, lineHeight: 1.5 }}>
          Capability maturity vs. improvement priority — adjust weights to reflect strategic focus
        </div>
      </div>

      {/* Matrix + Legend row */}
      <div style={{
        background: C.white,
        borderRadius: 16,
        padding: 18,
        border: `1px solid ${C.gray200}`,
        display: "flex",
        gap: 18,
        alignItems: "flex-start",
      }}>
        {/* SVG Matrix */}
        <div style={{ flexShrink: 0 }}>
          <svg width={W} height={H} style={{ display: "block" }}>
            {/* Quadrant backgrounds */}
            <rect x={pad.left} y={pad.top} width={cw / 2} height={ch / 2}
              fill={QUADRANTS[0].fill} />
            <rect x={midX} y={pad.top} width={cw / 2} height={ch / 2}
              fill={QUADRANTS[1].fill} />
            <rect x={pad.left} y={midY} width={cw / 2} height={ch / 2}
              fill={QUADRANTS[2].fill} />
            <rect x={midX} y={midY} width={cw / 2} height={ch / 2}
              fill={QUADRANTS[3].fill} />

            {/* Mid-lines */}
            <line x1={midX} y1={pad.top} x2={midX} y2={pad.top + ch}
              stroke={C.gray200} strokeWidth={1} strokeDasharray="6,4" />
            <line x1={pad.left} y1={midY} x2={pad.left + cw} y2={midY}
              stroke={C.gray200} strokeWidth={1} strokeDasharray="6,4" />

            {/* Axes */}
            <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + ch}
              stroke={C.navy} strokeWidth={2} />
            <line x1={pad.left} y1={pad.top + ch} x2={pad.left + cw} y2={pad.top + ch}
              stroke={C.navy} strokeWidth={2} />

            {/* Y-axis tick marks + labels */}
            {[1, 2, 3, SCORE_MAX].map(v => {
              const y = toY(v);
              return (
                <g key={`y${v}`}>
                  <line x1={pad.left - 4} y1={y} x2={pad.left} y2={y}
                    stroke={C.navy} strokeWidth={1.5} />
                  <text x={pad.left - 8} y={y} fill={C.gray500}
                    fontSize={10} fontWeight={600} textAnchor="end" dominantBaseline="middle">
                    {v}.0
                  </text>
                </g>
              );
            })}

            {/* X-axis labels */}
            <text x={pad.left} y={pad.top + ch + 15} fill={C.gray400}
              fontSize={9} fontWeight={600} textAnchor="middle">Low</text>
            <text x={midX} y={pad.top + ch + 15} fill={C.gray400}
              fontSize={9} fontWeight={600} textAnchor="middle">Medium</text>
            <text x={pad.left + cw} y={pad.top + ch + 15} fill={C.gray400}
              fontSize={9} fontWeight={600} textAnchor="middle">High</text>

            {/* Axis titles */}
            <text
              x={pad.left - 38} y={pad.top + ch / 2}
              fill={C.navy} fontSize={9} fontWeight={800}
              textAnchor="middle" letterSpacing={0.8}
              transform={`rotate(-90 ${pad.left - 38} ${pad.top + ch / 2})`}
            >
              MATURITY
            </text>
            <text
              x={pad.left + cw / 2} y={H - 6}
              fill={C.navy} fontSize={9} fontWeight={800}
              textAnchor="middle" letterSpacing={0.8}
            >
              IMPROVEMENT PRIORITY
            </text>

            {/* Quadrant labels */}
            <text x={pad.left + 8} y={pad.top + 14} fill={QUADRANTS[0].textColor}
              fontSize={8} fontWeight={700} opacity={0.7}>MAINTAIN</text>
            <text x={pad.left + cw - 8} y={pad.top + 14} fill={QUADRANTS[1].textColor}
              fontSize={8} fontWeight={700} textAnchor="end" opacity={0.7}>STARS</text>
            <text x={pad.left + 8} y={pad.top + ch - 6} fill={QUADRANTS[2].textColor}
              fontSize={8} fontWeight={700} opacity={0.7}>DE-PRIORITIZE</text>
            <text x={pad.left + cw - 8} y={pad.top + ch - 6} fill={QUADRANTS[3].textColor}
              fontSize={8} fontWeight={700} textAnchor="end" opacity={0.7}>FOCUS HERE</text>

            {/* Empty state */}
            {!hasAnyData && (
              <text x={pad.left + cw / 2} y={pad.top + ch / 2} fill={C.gray400}
                fontSize={11} fontWeight={600} textAnchor="middle" dominantBaseline="middle">
                Complete questions to plot capabilities
              </text>
            )}

            {/* Plotted area bubbles */}
            {plotted.map(area => {
              const x = toX(area.priority!);
              const y = toY(area.maturity!);
              const r = 24;
              return (
                <g key={area.id}>
                  <ellipse cx={x} cy={y + 2} rx={r} ry={r * 0.92}
                    fill="#000" opacity={0.06} />
                  <circle cx={x} cy={y} r={r}
                    fill={C.white} stroke={area.color} strokeWidth={2.5} />
                  <circle cx={x} cy={y} r={r - 2.5}
                    fill={area.color} opacity={0.1} />
                  <text x={x} y={y - 4} fill={area.color}
                    fontSize={10} fontWeight={900} textAnchor="middle" dominantBaseline="middle"
                    letterSpacing={0.5}>
                    {area.abbr}
                  </text>
                  <text x={x} y={y + 10} fill={C.navy}
                    fontSize={10} fontWeight={700} textAnchor="middle" dominantBaseline="middle">
                    {area.score!.toFixed(1)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend — right side */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: 7,
          minWidth: 190,
          flex: 1,
          paddingTop: 30,
        }}>
          {/* Column headers */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 2,
          }}>
            <div style={{ width: 28, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <span style={{
                fontSize: 8,
                fontWeight: 800,
                color: C.gray400,
                letterSpacing: 1,
                textTransform: "uppercase",
              }}>
                Capability
              </span>
            </div>
            <div style={{
              width: 52,
              flexShrink: 0,
              textAlign: "center",
            }}>
              <span style={{
                fontSize: 7,
                fontWeight: 800,
                color: C.gray400,
                letterSpacing: 0.5,
                textTransform: "uppercase",
              }}>
                Priority
              </span>
            </div>
          </div>

          {areaPositions.map(area => (
            <div key={area.id} style={{
              padding: "9px 10px",
              background: C.white,
              border: `1.5px solid ${area.score !== null ? area.color : C.gray200}`,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              gap: 8,
              opacity: area.score !== null ? 1 : 0.5,
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: 7,
                background: area.color,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                <span style={{ fontSize: 9, fontWeight: 900, color: C.white, letterSpacing: 0.5 }}>
                  {area.abbr}
                </span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: 9,
                  fontWeight: 700,
                  color: C.navy,
                  lineHeight: 1.3,
                  marginBottom: 2,
                }}>
                  {area.shortLabel}
                </div>
                <div style={{
                  fontSize: 13,
                  fontWeight: 900,
                  color: area.score !== null ? area.color : C.gray400,
                }}>
                  {area.score !== null ? area.score.toFixed(1) : "\u2014"}
                  <span style={{ fontSize: 8, fontWeight: 600, color: C.gray400 }}> / {SCORE_MAX}.0</span>
                </div>
              </div>
              {/* Editable priority weight */}
              <div style={{
                width: 52,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0,
                  background: C.gray50,
                  borderRadius: 6,
                  border: `1px solid ${C.gray200}`,
                  overflow: "hidden",
                }}>
                  <button
                    onClick={() => {
                      if (onAnswer && area.weight > 1) {
                        onAnswer(WEIGHT_KEY(moduleId, area.id), area.weight - 1);
                      }
                    }}
                    disabled={area.weight <= 1}
                    style={{
                      width: 16,
                      height: 22,
                      border: "none",
                      background: "transparent",
                      cursor: area.weight <= 1 ? "default" : "pointer",
                      color: area.weight <= 1 ? C.gray300 : C.navy,
                      fontSize: 11,
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 0,
                      opacity: area.weight <= 1 ? 0.4 : 1,
                    }}
                  >
                    {"\u2212"}
                  </button>
                  <span style={{
                    width: 16,
                    textAlign: "center",
                    fontSize: 11,
                    fontWeight: 900,
                    color: C.navy,
                    lineHeight: "22px",
                  }}>
                    {area.weight}
                  </span>
                  <button
                    onClick={() => {
                      if (onAnswer && area.weight < 5) {
                        onAnswer(WEIGHT_KEY(moduleId, area.id), area.weight + 1);
                      }
                    }}
                    disabled={area.weight >= 5}
                    style={{
                      width: 16,
                      height: 22,
                      border: "none",
                      background: "transparent",
                      cursor: area.weight >= 5 ? "default" : "pointer",
                      color: area.weight >= 5 ? C.gray300 : C.navy,
                      fontSize: 11,
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 0,
                      opacity: area.weight >= 5 ? 0.4 : 1,
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Hint */}
          <div style={{
            fontSize: 7,
            color: C.gray400,
            lineHeight: 1.5,
            marginTop: 3,
            paddingLeft: 2,
          }}>
            Priority weight (1{"\u2013"}5) controls horizontal position on the matrix.
          </div>
        </div>
      </div>
    </div>
  );
}
