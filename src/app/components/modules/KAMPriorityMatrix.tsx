import React from "react";
import { C, KAM_AREAS, computeKAMAreaScores } from "../constants";

// ─────────────────────────────────────────────────────────────────────────────
// COMPUTE GROWTH BASELINE
// ─────────────────────────────────────────────────────────────────────────────
function computeGrowthBaseline(answers: Record<string, any>) {
  // kam2 is dual_numeric: { count: "KA growth rate", pct: "All accounts growth rate" }
  const kam2Ans = typeof answers.kam2 === "object" && answers.kam2 !== null ? answers.kam2 : {};
  const rate = parseFloat(kam2Ans.count);
  const allRate = parseFloat(kam2Ans.pct);
  const exp = parseFloat(answers.kam3);
  // kam6 is a "goal" type → stored as { pct: string; context: string }
  const kam6Raw = answers.kam6;
  const kam6 = typeof kam6Raw === "object" && kam6Raw !== null && "pct" in kam6Raw
    ? parseFloat(kam6Raw.pct)
    : parseFloat(kam6Raw);
  const kam1 = answers.kam1;

  const hasRate = !isNaN(rate);
  const hasAllRate = !isNaN(allRate);
  const hasExp = !isNaN(exp);
  const hasAmbition = !isNaN(kam6) && kam6 > 0;
  const hasRevShare = kam1 !== undefined && kam1 !== null && kam1 !== "";

  if (!hasRate && !hasExp && !hasAmbition && !hasRevShare) return null;

  const delta = hasRate && hasExp ? rate - exp : null;
  const status: "outperforming" | "on-par" | "underperforming" | "partial" =
    delta !== null
      ? delta > 0 ? "outperforming" : delta === 0 ? "on-par" : "underperforming"
      : "partial";

  return {
    rate: hasRate ? rate : null,
    allRate: hasAllRate ? allRate : null,
    exp: hasExp ? exp : null,
    delta,
    ambition: hasAmbition ? kam6 : null,
    revShare: hasRevShare ? kam1 : null,
    status,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// QUADRANT CONFIG
// ─────────────────────────────────────────────────────────────────────────────
const QUADRANTS = [
  { label: "Maintain",      fill: "#F0F4F8", textColor: "#64748B" },
  { label: "Stars",         fill: "#ECFDF5", textColor: "#16A34A" },
  { label: "De-prioritize", fill: "#F8F8F6", textColor: "#94A3B8" },
  { label: "Focus Here",    fill: "#FFF8E1", textColor: "#B8860B" },
];

// ─────────────────────────────────────────────────────────────────────────────
// GROWTH BASELINE CARD
// ─────────────────────────────────────────────────────────────────────────────
function GrowthBaselineCard({ answers }: { answers: Record<string, any> }) {
  const g = computeGrowthBaseline(answers);
  if (!g) return null;

  const accentColor =
    g.status === "outperforming" ? "#16A34A" :
    g.status === "underperforming" ? "#DC2626" :
    g.status === "on-par" ? "#D97706" : C.gray500;

  const bgColor =
    g.status === "outperforming" ? "#F0FDF4" :
    g.status === "underperforming" ? "#FEF2F2" :
    g.status === "on-par" ? "#FFFBEB" : C.gray50;

  const borderColor =
    g.status === "outperforming" ? "#BBF7D0" :
    g.status === "underperforming" ? "#FECACA" :
    g.status === "on-par" ? "#FDE68A" : C.gray200;

  // Collect all available values for scale computation
  const allValues = [
    g.rate, g.exp, g.ambition,
  ].filter((v): v is number => v !== null && v > 0);

  // Scale: 0 to max value + 20% headroom, minimum 10
  const scaleMax = allValues.length > 0
    ? Math.max(10, Math.ceil(Math.max(...allValues) * 1.2))
    : 10;

  const toPct = (v: number) => Math.max(0, Math.min(100, (v / scaleMax) * 100));

  // Whether we have enough to show the trajectory bar
  const hasBar = allValues.length > 0;

  return (
    <div style={{
      background: bgColor,
      border: `1.5px solid ${borderColor}`,
      borderRadius: 14,
      padding: "18px 20px",
    }}>
      {/* Top row: label + status + metric tiles */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        marginBottom: hasBar ? 16 : 0,
      }}>
        {/* Left: label + status */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 9,
            fontWeight: 800,
            color: C.gray400,
            letterSpacing: 1,
            textTransform: "uppercase",
            marginBottom: 4,
          }}>
            Growth Baseline
          </div>
          <div style={{
            fontSize: 11,
            fontWeight: 800,
            color: accentColor,
          }}>
            {g.status === "outperforming" ? "Outperforming target"
              : g.status === "underperforming" ? "Underperforming vs. target"
              : g.status === "on-par" ? "On par with target"
              : "Data partially captured"}
          </div>
        </div>

        {/* Right: metric tiles */}
        <div style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          flexShrink: 0,
        }}>
          {g.rate !== null && (
            <MetricTile label="Realized" value={`${g.rate}%`} color={C.navy} />
          )}
          {g.exp !== null && (
            <MetricTile label="Expected" value={`${g.exp}%`} color={C.gray500} />
          )}
          {g.delta !== null && (
            <MetricTile
              label="Gap"
              value={`${g.delta > 0 ? "+" : ""}${g.delta.toFixed(1)} pp`}
              color={accentColor}
              highlight
            />
          )}
          {g.ambition !== null && (
            <MetricTile label="Ambition" value={`${g.ambition}%`} color="#2563EB" />
          )}
          {g.ambition !== null && g.rate !== null && (() => {
            const ambGap = g.rate! - g.ambition!;
            return (
              <MetricTile
                label="Ambition Gap"
                value={`${ambGap > 0 ? "+" : ""}${ambGap.toFixed(1)} pp`}
                color={ambGap >= 0 ? "#16A34A" : "#2563EB"}
                highlight
              />
            );
          })()}
        </div>
      </div>

      {/* Growth trajectory bar */}
      {hasBar && (
        <div style={{ position: "relative" }}>
          {/* Track */}
          <div style={{
            height: 10,
            borderRadius: 5,
            background: `${C.navy}0A`,
            position: "relative",
            overflow: "visible",
          }}>
            {/* Filled bar up to realized rate */}
            {g.rate !== null && (
              <div style={{
                position: "absolute",
                top: 0, left: 0, bottom: 0,
                width: `${toPct(g.rate)}%`,
                borderRadius: 5,
                background: accentColor,
                opacity: 0.6,
                transition: "width 0.3s ease",
              }} />
            )}

            {/* Expected rate marker */}
            {g.exp !== null && (
              <div style={{
                position: "absolute",
                top: -3,
                left: `${toPct(g.exp)}%`,
                transform: "translateX(-50%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}>
                <div style={{
                  width: 3,
                  height: 16,
                  borderRadius: 1.5,
                  background: C.navy,
                  opacity: 0.5,
                }} />
              </div>
            )}

            {/* Ambition marker (destination flag) */}
            {g.ambition !== null && (
              <div style={{
                position: "absolute",
                top: -3,
                left: `${toPct(g.ambition)}%`,
                transform: "translateX(-50%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}>
                <div style={{
                  width: 3,
                  height: 16,
                  borderRadius: 1.5,
                  background: "#2563EB",
                }} />
              </div>
            )}

            {/* Realized rate dot */}
            {g.rate !== null && (
              <div style={{
                position: "absolute",
                top: "50%",
                left: `${toPct(g.rate)}%`,
                transform: "translate(-50%, -50%)",
                width: 14,
                height: 14,
                borderRadius: 7,
                background: C.white,
                border: `2.5px solid ${accentColor}`,
                boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
              }} />
            )}
          </div>

          {/* Axis labels row */}
          <div style={{
            position: "relative",
            height: 24,
            marginTop: 4,
          }}>
            {/* 0% label */}
            <span style={{
              position: "absolute",
              left: 0,
              fontSize: 8,
              color: C.gray400,
              fontWeight: 600,
            }}>
              0%
            </span>

            {/* Expected label */}
            {g.exp !== null && (
              <span style={{
                position: "absolute",
                left: `${toPct(g.exp)}%`,
                transform: "translateX(-50%)",
                fontSize: 8,
                fontWeight: 700,
                color: C.navy,
                opacity: 0.6,
                whiteSpace: "nowrap",
              }}>
                Expected {g.exp}%
              </span>
            )}

            {/* Ambition label */}
            {g.ambition !== null && (
              <span style={{
                position: "absolute",
                left: `${toPct(g.ambition)}%`,
                transform: "translateX(-50%)",
                fontSize: 8,
                fontWeight: 800,
                color: "#2563EB",
                whiteSpace: "nowrap",
              }}>
                Ambition {g.ambition}%
              </span>
            )}

            {/* Scale max label */}
            <span style={{
              position: "absolute",
              right: 0,
              fontSize: 8,
              color: C.gray400,
              fontWeight: 600,
            }}>
              {scaleMax}%
            </span>
          </div>

          {/* Legend row */}
          <div style={{
            display: "flex",
            gap: 14,
            marginTop: 2,
          }}>
            {g.rate !== null && (
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <div style={{
                  width: 8, height: 8, borderRadius: 4,
                  border: `2px solid ${accentColor}`,
                  background: C.white,
                }} />
                <span style={{ fontSize: 8, color: C.gray500, fontWeight: 600 }}>Realized</span>
              </div>
            )}
            {g.exp !== null && (
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <div style={{
                  width: 2, height: 10, borderRadius: 1,
                  background: C.navy,
                  opacity: 0.5,
                }} />
                <span style={{ fontSize: 8, color: C.gray500, fontWeight: 600 }}>Expected growth</span>
              </div>
            )}
            {g.ambition !== null && (
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <div style={{
                  width: 2, height: 10, borderRadius: 1,
                  background: "#2563EB",
                }} />
                <span style={{ fontSize: 8, color: C.gray500, fontWeight: 600 }}>Ambition target</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function MetricTile({ label, value, color, highlight }: {
  label: string; value: string; color: string; highlight?: boolean;
}) {
  return (
    <div style={{
      background: highlight ? `${color}10` : C.white,
      border: `1px solid ${highlight ? color : C.gray200}`,
      borderRadius: 10,
      padding: "8px 12px",
      textAlign: "center",
      minWidth: 64,
    }}>
      <div style={{ fontSize: 8, fontWeight: 700, color: C.gray400, marginBottom: 3, textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ fontSize: 15, fontWeight: 900, color }}>
        {value}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MATRIX COMPONENT — derives areas & scores from constants.ts
// ─────────────────────────────────────────────────────────────────────────────
interface Props {
  answers: Record<string, any>;
  onAnswer?: (qId: string, val: any) => void;
}

const WEIGHT_KEY = (id: string) => `kam_pw_${id}`;

export function KAMPriorityMatrix({ answers, onAnswer }: Props) {
  // Scores derived from constants — no duplicate score maps needed
  const scores = computeKAMAreaScores(answers);

  const hasAnyData = Object.values(scores).some(v => v !== null);

  const getWeight = (area: typeof KAM_AREAS[0]): number => {
    const stored = answers[WEIGHT_KEY(area.id)];
    if (stored !== undefined && stored !== null && stored !== "") {
      const n = parseInt(stored, 10);
      if (!isNaN(n) && n >= 1 && n <= 5) return n;
    }
    return area.strategicWeight;
  };

  const areaPositions = KAM_AREAS.map(area => {
    const score = scores[area.id] ?? null;
    const weight = getWeight(area);
    const maturity = score ?? null;
    // Priority = weight directly — the weight input IS the strategic priority (X-axis)
    // Maturity (Y-axis) already captures the gap; no need to conflate gap into X.
    const priority = maturity !== null ? weight : null;
    return { ...area, score, maturity, priority, weight };
  });

  const plotted = areaPositions.filter(a => a.maturity !== null && a.priority !== null);

  // Matrix dimensions
  const W = 500;
  const H = 450;
  const pad = { top: 70, right: 20, bottom: 48, left: 56 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;

  // KAM scoring is on a 1–4 scale
  const SCORE_MAX = 4;

  const toX = (priority: number) => pad.left + (priority / 5) * cw;
  const toY = (maturity: number) => pad.top + ch - (maturity / SCORE_MAX) * ch;

  const midX = pad.left + cw / 2;
  const midY = pad.top + ch / 2;

  return (
    <div style={{
      background: C.offW,
      borderRadius: 20,
      padding: 28,
      border: `2px solid ${C.gray200}`,
    }}>
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <div style={{
          fontSize: 18,
          fontWeight: 900,
          color: C.navy,
          marginBottom: 4,
          letterSpacing: -0.5,
        }}>
          KAM Priority Matrix
        </div>
        <div style={{ fontSize: 12, color: C.gray500, lineHeight: 1.5 }}>
          Capability maturity vs. improvement priority — with client growth baseline context
        </div>
      </div>

      {/* Growth Baseline Card */}
      <div style={{ marginBottom: 16 }}>
        <GrowthBaselineCard answers={answers} />
      </div>

      {/* Matrix + Legend row */}
      <div style={{
        background: C.white,
        borderRadius: 16,
        padding: 20,
        border: `1px solid ${C.gray200}`,
        display: "flex",
        gap: 20,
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
            <text x={pad.left} y={pad.top + ch + 16} fill={C.gray400}
              fontSize={9} fontWeight={600} textAnchor="middle">Low</text>
            <text x={midX} y={pad.top + ch + 16} fill={C.gray400}
              fontSize={9} fontWeight={600} textAnchor="middle">Medium</text>
            <text x={pad.left + cw} y={pad.top + ch + 16} fill={C.gray400}
              fontSize={9} fontWeight={600} textAnchor="middle">High</text>

            {/* Axis titles */}
            <text
              x={pad.left - 42} y={pad.top + ch / 2}
              fill={C.navy} fontSize={10} fontWeight={800}
              textAnchor="middle" letterSpacing={0.8}
              transform={`rotate(-90 ${pad.left - 42} ${pad.top + ch / 2})`}
            >
              MATURITY
            </text>
            <text
              x={pad.left + cw / 2} y={H - 8}
              fill={C.navy} fontSize={10} fontWeight={800}
              textAnchor="middle" letterSpacing={0.8}
            >
              IMPROVEMENT PRIORITY
            </text>

            {/* Quadrant labels */}
            <text x={pad.left + 10} y={pad.top + 16} fill={QUADRANTS[0].textColor}
              fontSize={9} fontWeight={700} opacity={0.7}>MAINTAIN</text>
            <text x={pad.left + cw - 10} y={pad.top + 16} fill={QUADRANTS[1].textColor}
              fontSize={9} fontWeight={700} textAnchor="end" opacity={0.7}>STARS</text>
            <text x={pad.left + 10} y={pad.top + ch - 8} fill={QUADRANTS[2].textColor}
              fontSize={9} fontWeight={700} opacity={0.7}>DE-PRIORITIZE</text>
            <text x={pad.left + cw - 10} y={pad.top + ch - 8} fill={QUADRANTS[3].textColor}
              fontSize={9} fontWeight={700} textAnchor="end" opacity={0.7}>FOCUS HERE</text>

            {/* Empty state */}
            {!hasAnyData && (
              <text x={pad.left + cw / 2} y={pad.top + ch / 2} fill={C.gray400}
                fontSize={12} fontWeight={600} textAnchor="middle" dominantBaseline="middle">
                Complete questions to plot capabilities
              </text>
            )}

            {/* Plotted area bubbles */}
            {plotted.map(area => {
              const x = toX(area.priority!);
              const y = toY(area.maturity!);
              const r = 26;
              return (
                <g key={area.id}>
                  <ellipse cx={x} cy={y + 2} rx={r} ry={r * 0.92}
                    fill="#000" opacity={0.06} />
                  <circle cx={x} cy={y} r={r}
                    fill={C.white} stroke={area.color} strokeWidth={2.5} />
                  <circle cx={x} cy={y} r={r - 2.5}
                    fill={area.color} opacity={0.1} />
                  <text x={x} y={y - 4} fill={area.color}
                    fontSize={11} fontWeight={900} textAnchor="middle" dominantBaseline="middle"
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
          gap: 8,
          minWidth: 200,
          flex: 1,
          paddingTop: 40,
        }}>
          {/* Column headers */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            paddingLeft: 0,
            marginBottom: 2,
          }}>
            <div style={{ width: 30, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <span style={{
                fontSize: 9,
                fontWeight: 800,
                color: C.gray400,
                letterSpacing: 1,
                textTransform: "uppercase",
              }}>
                Capability
              </span>
            </div>
            <div style={{
              width: 56,
              flexShrink: 0,
              textAlign: "center",
            }}>
              <span style={{
                fontSize: 8,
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
              padding: "10px 12px",
              background: C.white,
              border: `1.5px solid ${area.score !== null ? area.color : C.gray200}`,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              gap: 10,
              opacity: area.score !== null ? 1 : 0.5,
            }}>
              <div style={{
                width: 30, height: 30, borderRadius: 8,
                background: area.color,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                <span style={{ fontSize: 10, fontWeight: 900, color: C.white, letterSpacing: 0.5 }}>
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
                  fontSize: 14,
                  fontWeight: 900,
                  color: area.score !== null ? area.color : C.gray400,
                }}>
                  {area.score !== null ? area.score.toFixed(1) : "\u2014"}
                  <span style={{ fontSize: 9, fontWeight: 600, color: C.gray400 }}> / {SCORE_MAX}.0</span>
                </div>
              </div>
              {/* Editable priority weight */}
              <div style={{
                width: 56,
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
                        onAnswer(WEIGHT_KEY(area.id), area.weight - 1);
                      }
                    }}
                    disabled={area.weight <= 1}
                    style={{
                      width: 18,
                      height: 24,
                      border: "none",
                      background: "transparent",
                      cursor: area.weight <= 1 ? "default" : "pointer",
                      color: area.weight <= 1 ? C.gray300 : C.navy,
                      fontSize: 12,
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
                    width: 18,
                    textAlign: "center",
                    fontSize: 12,
                    fontWeight: 900,
                    color: C.navy,
                    lineHeight: "24px",
                  }}>
                    {area.weight}
                  </span>
                  <button
                    onClick={() => {
                      if (onAnswer && area.weight < 5) {
                        onAnswer(WEIGHT_KEY(area.id), area.weight + 1);
                      }
                    }}
                    disabled={area.weight >= 5}
                    style={{
                      width: 18,
                      height: 24,
                      border: "none",
                      background: "transparent",
                      cursor: area.weight >= 5 ? "default" : "pointer",
                      color: area.weight >= 5 ? C.gray300 : C.navy,
                      fontSize: 12,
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
            fontSize: 8,
            color: C.gray400,
            lineHeight: 1.5,
            marginTop: 4,
            paddingLeft: 2,
          }}>
            Priority weight (1{"\u2013"}5) directly controls horizontal position on the matrix.
          </div>
        </div>
      </div>
    </div>
  );
}