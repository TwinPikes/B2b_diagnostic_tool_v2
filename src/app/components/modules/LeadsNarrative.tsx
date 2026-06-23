import React from "react";
import { C } from "../constants";
import {
  Rocket, TrendingUp, Users, Target, Layers,
  Lightbulb, AlertTriangle,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Lead Contribution & Ambition — Redesigned Canvas Overview
//
// 4 blocks:
//   1. Diagnostic Headline Banner
//   2. Key Metrics Row (4 tiles)
//   3. Diagnostic Insight Strip
//   4. Top Lead Sources
// ─────────────────────────────────────────────────────────────────────────────

interface LeadsNarrativeProps {
  answers: Record<string, any>;
}

// ── Parse helpers ──────────────────────────────────────────────────────────
function pFloat(v: any): number | null {
  if (v === undefined || v === null || v === "") return null;
  const n = parseFloat(String(v));
  return isNaN(n) ? null : n;
}

// ── Ambition score mapping (nl5) ──────────────────────────────────────────
const AMBITION_MAP: Record<string, number> = {
  "Far below my expectations (too low)": 1,
  "Slightly below my expectations": 2,
  "In line with my expectations": 3,
  "Above my expectations": 4,
};

// ── Ticket dynamic score mapping (nl2) ────────────────────────────────────
const TICKET_MAP: Record<string, number> = {
  "New business brings a lower average ticket than the existing base": 1,
  "New business is broadly in line with the existing base average ticket": 2,
  "New business brings a higher average ticket than the existing base": 3,
};

// ── Ambition config ───────────────────────────────────────────────────────
const AMBITION_LEVELS: Record<number, {
  label: string; headline: string;
  color: string; bg: string; border: string; icon: React.ReactNode;
}> = {
  1: {
    label: "Far Below",
    headline: "Current new business contribution is far below expectations \u2014 a significant structural gap exists",
    color: "#DC2626", bg: "#FEF2F2", border: "#FECACA",
    icon: <AlertTriangle size={20} color="white" />,
  },
  2: {
    label: "Slightly Below",
    headline: "New business contribution is slightly below expectations \u2014 incremental improvements are needed",
    color: "#D97706", bg: "#FFFBEB", border: "#FDE68A",
    icon: <TrendingUp size={20} color="white" />,
  },
  3: {
    label: "On Track",
    headline: "New business contribution is in line with expectations \u2014 the engine is delivering",
    color: "#2563EB", bg: "#EFF6FF", border: "#BFDBFE",
    icon: <Target size={20} color="white" />,
  },
  4: {
    label: "Exceeding",
    headline: "New business contribution is above expectations \u2014 strong momentum to protect and scale",
    color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0",
    icon: <Rocket size={20} color="white" />,
  },
};

// ── Ticket dynamic config ─────────────────────────────────────────────────
const TICKET_BADGES: Record<number, { text: string; color: string; bg: string; border: string }> = {
  1: { text: "\u26a0 DILUTIVE \u2014 lower avg. ticket", color: "#D97706", bg: "#FFFBEB", border: "#FDE68A" },
  2: { text: "\u2192 NEUTRAL \u2014 in line with base", color: "#6B7280", bg: "#F3F4F6", border: "#E5E7EB" },
  3: { text: "\u2191 ACCRETIVE \u2014 higher avg. ticket", color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0" },
};

const TICKET_TILE: Record<number, { label: string; color: string }> = {
  1: { label: "Below base", color: "#DC2626" },
  2: { label: "In line", color: "#6B7280" },
  3: { label: "Above base", color: "#16A34A" },
};

// ── Rev % color logic ─────────────────────────────────────────────────────
function revPctColor(pct: number): string {
  if (pct < 5) return "#DC2626";
  if (pct <= 15) return "#D97706";
  if (pct <= 25) return "#0D9488";
  return "#16A34A";
}

// ── Insight text generator ────────────────────────────────────────────────
function generateInsight(
  newRevPct: number | null,
  ticketScore: number | null,
  ambitionScore: number | null,
  revPctTarget: number | null,
): string | null {
  // Priority-ordered rules
  if (ambitionScore === 4 && newRevPct !== null && newRevPct < 10) {
    return "A step-change in new business is the stated ambition, yet current contribution is low. This is the highest-effort, highest-risk growth path \u2014 it requires a dedicated engine, not incremental effort.";
  }
  if (newRevPct !== null && newRevPct < 10 && ambitionScore !== null && ambitionScore >= 3) {
    return "New business currently represents a small share of revenue, yet the ambition calls for a meaningful step-up. This gap between current reality and target requires a structural investment in lead generation capacity.";
  }
  if (newRevPct !== null && newRevPct >= 15 && ticketScore === 3 && ambitionScore !== null && ambitionScore >= 3) {
    return "New business is both meaningful in scale and value-accretive. The challenge now is to systematize what is working and scale it without losing quality.";
  }
  if (newRevPct !== null && newRevPct >= 10 && ticketScore === 1) {
    return "New business is growing in volume but coming in at a lower ticket size than the existing base \u2014 watch margin dilution. Growth quality matters as much as growth rate.";
  }
  if (ambitionScore === 1) {
    return "With no material increase expected from new business, growth will rely heavily on the existing base. Validate whether existing account expansion can realistically carry the growth ambition.";
  }

  // Default — build from available data
  const parts: string[] = [];
  if (newRevPct !== null) {
    parts.push(`New business contribution is ${newRevPct}% of revenue.`);
  }
  if (revPctTarget !== null && newRevPct !== null) {
    const gap = revPctTarget - newRevPct;
    parts.push(`The ambition for the next 12 months is set at ${revPctTarget}% \u2014 a ${gap > 0 ? "+" : ""}${gap.toFixed(0)} point ${gap >= 0 ? "increase" : "shift"}.`);
  } else if (revPctTarget !== null) {
    parts.push(`The revenue target from new business is ${revPctTarget}%.`);
  }
  if (parts.length > 0) {
    parts.push("Execution capacity and lead source diversification are the key enablers.");
  }
  return parts.length > 0 ? parts.join(" ") : null;
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════
export function LeadsNarrative({ answers }: LeadsNarrativeProps) {
  // ── Extract all data from Q1–Q5 ──────────────────────────────────────────
  const newRevPct = pFloat(answers.nl1);

  const nl2Answer = typeof answers.nl2 === "string" ? answers.nl2 : null;
  const ticketScore = nl2Answer !== null ? (TICKET_MAP[nl2Answer] ?? null) : null;

  const nl3 = typeof answers.nl3 === "object" && answers.nl3 !== null ? answers.nl3 : {};
  const newClientTarget = pFloat(nl3.value);
  const revPctTarget = pFloat(nl3.revPct);
  const assumptionsText = typeof nl3.text === "string" ? nl3.text.trim() : "";

  const sources: Array<{ source: string; pct: string }> = Array.isArray(answers.nl4) ? answers.nl4 : [];
  const validSources = sources
    .filter(s => s.source && pFloat(s.pct) !== null)
    .sort((a, b) => (parseFloat(b.pct) || 0) - (parseFloat(a.pct) || 0));

  const nl5Answer = typeof answers.nl5 === "string" ? answers.nl5 : null;
  const ambitionScore = nl5Answer !== null ? (AMBITION_MAP[nl5Answer] ?? null) : null;
  const ambition = ambitionScore !== null ? AMBITION_LEVELS[ambitionScore] : null;

  const ticketBadge = ticketScore !== null ? TICKET_BADGES[ticketScore] : null;
  const ticketTile = ticketScore !== null ? TICKET_TILE[ticketScore] : null;

  // ── Guard: empty state ───────────────────────────────────────────────────
  const hasAny = newRevPct !== null || nl2Answer !== null || newClientTarget !== null ||
    revPctTarget !== null || validSources.length > 0 || ambitionScore !== null;

  if (!hasAny) {
    return (
      <div style={{
        background: C.white, borderRadius: 16,
        border: `1.5px dashed ${C.gray200}`, padding: "40px 28px",
        textAlign: "center",
      }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.gray400, marginBottom: 6 }}>
          Lead Contribution & Ambition
        </div>
        <div style={{ fontSize: 12, color: C.gray400, lineHeight: 1.5 }}>
          Complete the Lead Contribution & Ambition questions to populate this overview.
        </div>
      </div>
    );
  }

  const insightText = generateInsight(newRevPct, ticketScore, ambitionScore, revPctTarget);

  // ── Tension indicator for revenue target tile ───────────────────────────
  const showTension = revPctTarget !== null && newRevPct !== null && revPctTarget > newRevPct * 2;

  return (
    <div style={{
      background: C.white, borderRadius: 16,
      border: `1.5px solid ${C.gray200}`, overflow: "hidden",
    }}>
      {/* ── Section label ── */}
      <div style={{
        padding: "16px 24px 0",
        fontSize: 11, fontWeight: 900, color: C.gold,
        letterSpacing: 1.5, textTransform: "uppercase",
      }}>
        Lead Contribution & Ambition
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          BLOCK 1 — DIAGNOSTIC HEADLINE BANNER
          ════════════════════════════════════════════════════════════════════ */}
      {ambition && (
        <div style={{
          margin: "14px 20px 0", padding: "18px 22px",
          background: ambition.bg, border: `1px solid ${ambition.border}`,
          borderRadius: 14, display: "flex", gap: 16, alignItems: "flex-start",
        }}>
          {/* Left — icon + headline + badges */}
          <div style={{
            width: 40, height: 40, borderRadius: 10, flexShrink: 0,
            background: ambition.color,
            display: "flex", alignItems: "center", justifyContent: "center",
            marginTop: 1,
          }}>
            {ambition.icon}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: 13, fontWeight: 800, color: C.navy,
              lineHeight: 1.45, marginBottom: 10,
            }}>
              {ambition.headline}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              {/* Badge 1: Ambition level */}
              <span style={{
                fontSize: 9, fontWeight: 800, letterSpacing: 0.5,
                color: ambition.color, textTransform: "uppercase",
                padding: "3px 10px", borderRadius: 5,
                background: `${ambition.color}12`, border: `1px solid ${ambition.color}30`,
              }}>
                {ambition.label}
              </span>
              <span style={{ fontSize: 9, color: C.gray400, fontWeight: 600 }}>
                Ambition Level {ambitionScore}/4
              </span>

              {/* Badge 2: Ticket dynamic */}
              {ticketBadge && (
                <>
                  <span style={{
                    width: 1, height: 14, background: C.gray200, flexShrink: 0,
                  }} />
                  <span style={{
                    fontSize: 9, fontWeight: 800, letterSpacing: 0.3,
                    color: ticketBadge.color, textTransform: "uppercase",
                    padding: "3px 10px", borderRadius: 5,
                    background: ticketBadge.bg, border: `1px solid ${ticketBadge.border}`,
                  }}>
                    {ticketBadge.text}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right — contextual note */}
          <div style={{
            flexShrink: 0, maxWidth: 140, textAlign: "right",
            fontSize: 8, color: C.gray400, lineHeight: 1.4,
            fontWeight: 500, paddingTop: 2,
          }}>
            Based on answers to Q1–Q5 — Lead Contribution & Ambition
          </div>
        </div>
      )}

      {/* If no ambition but we have SOME data, show a minimal header */}
      {!ambition && (
        <div style={{
          margin: "14px 20px 0", padding: "14px 18px",
          background: C.gray50, border: `1px solid ${C.gray200}`,
          borderRadius: 12,
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.gray500 }}>
            Diagnostic overview will populate as Q1–Q5 are answered
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          BLOCK 2 — KEY METRICS ROW (4 tiles)
          ════════════════════════════════════════════════════════════════════ */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr 1fr",
        gap: 12, padding: "16px 20px 0",
      }}>
        {/* Tile 1 — New-Customer Revenue */}
        <MetricTile
          icon={<TrendingUp size={14} color={newRevPct !== null ? revPctColor(newRevPct) : C.gray300} />}
          label="New-Customer Revenue"
          value={newRevPct !== null ? `${newRevPct}%` : "\u2014"}
          valueColor={newRevPct !== null ? revPctColor(newRevPct) : C.gray300}
          sub="of total revenue (L12M)"
          empty={newRevPct === null}
        />

        {/* Tile 2 — New Biz Ticket Size */}
        <MetricTile
          icon={<Users size={14} color={ticketTile ? ticketTile.color : C.gray300} />}
          label="New Biz Ticket Size"
          value={ticketTile ? ticketTile.label : "\u2014"}
          valueColor={ticketTile ? ticketTile.color : C.gray300}
          sub="vs. existing customer base"
          empty={ticketTile === null}
          smallValue
        />

        {/* Tile 3 — New Clients Target */}
        <MetricTile
          icon={<Target size={14} color={newClientTarget !== null ? "#16A34A" : C.gray300} />}
          label="New Clients Target"
          value={newClientTarget !== null ? `${newClientTarget}` : "Not set"}
          valueColor={newClientTarget !== null ? "#16A34A" : C.gray300}
          sub="new logos to acquire (next 12M)"
          empty={newClientTarget === null}
        />

        {/* Tile 4 — Revenue % Target */}
        <MetricTile
          icon={<Rocket size={14} color={revPctTarget !== null ? "#7C3AED" : C.gray300} />}
          label="Revenue % Target"
          value={revPctTarget !== null ? `${revPctTarget}%` : "Not set"}
          valueColor={revPctTarget !== null ? "#7C3AED" : C.gray300}
          sub="revenue share from new customers"
          empty={revPctTarget === null}
          footnote={showTension ? "Ambitious vs. current base" : undefined}
          footnoteColor="#D97706"
        />
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          BLOCK 3 — DIAGNOSTIC INSIGHT STRIP
          ════════════════════════════════════════════════════════════════════ */}
      {insightText && (
        <div style={{
          margin: "16px 20px 0", padding: "16px 20px",
          background: C.offW,
          borderLeft: `3.5px solid ${C.gold}`,
          borderRadius: "0 12px 12px 0",
        }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{
              width: 28, height: 28, borderRadius: 7, flexShrink: 0,
              background: `${C.gold}18`,
              display: "flex", alignItems: "center", justifyContent: "center",
              marginTop: 1,
            }}>
              <Lightbulb size={14} color={C.goldM} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 11, fontWeight: 700, color: C.navy,
                lineHeight: 1.6, letterSpacing: 0.1,
              }}>
                {insightText}
              </div>
              {assumptionsText && (
                <div style={{
                  marginTop: 10, paddingTop: 8,
                  borderTop: `1px solid ${C.gray200}`,
                  fontSize: 10, color: C.gray500, lineHeight: 1.5,
                  fontStyle: "italic",
                }}>
                  Key assumptions: {assumptionsText}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          BLOCK 4 — TOP LEAD SOURCES
          ════════════════════════════════════════════════════════════════════ */}
      <div style={{
        borderTop: `1px solid ${C.gray100}`,
        padding: "16px 20px 20px",
        marginTop: 16,
      }}>
        <div style={{
          fontSize: 9, fontWeight: 800, color: C.gray400,
          letterSpacing: 1, textTransform: "uppercase", marginBottom: 12,
        }}>
          Top Lead Sources
        </div>

        {/* No sources entered */}
        {validSources.length === 0 && (
          <div style={{
            padding: "18px 16px", borderRadius: 10,
            background: C.gray50, border: `1px dashed ${C.gray200}`,
            textAlign: "center",
          }}>
            <div style={{ fontSize: 11, color: C.gray400, fontWeight: 600, lineHeight: 1.5 }}>
              No lead sources entered — add sources in Q4 to populate this section.
            </div>
          </div>
        )}

        {/* Source bars */}
        {validSources.length > 0 && (
          <>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {validSources.map((s, i) => {
                const pct = parseFloat(s.pct) || 0;
                const BAR_COLORS = [C.navy, "#7C3AED", "#D97706", "#0891B2", "#16A34A", "#DC2626", "#9333EA", "#EA580C"];
                const c = BAR_COLORS[i % BAR_COLORS.length];
                const highConcentration = pct > 60;
                return (
                  <div key={`${s.source}-${i}`} style={{
                    flex: 1, minWidth: 110, maxWidth: 220,
                  }}>
                    <div style={{
                      padding: "12px 14px", borderRadius: 10,
                      background: `${c}08`, border: `1px solid ${c}20`,
                    }}>
                      <div style={{
                        display: "flex", justifyContent: "space-between",
                        alignItems: "baseline", marginBottom: 6,
                      }}>
                        <span style={{
                          fontSize: 10, fontWeight: 700, color: C.navy,
                          whiteSpace: "nowrap", overflow: "hidden",
                          textOverflow: "ellipsis", maxWidth: "62%",
                        }}>
                          {s.source}
                        </span>
                        <span style={{ fontSize: 14, fontWeight: 900, color: c, flexShrink: 0 }}>
                          {pct.toFixed(0)}%
                        </span>
                      </div>
                      <div style={{
                        height: 5, borderRadius: 3, background: `${c}15`,
                        overflow: "hidden",
                      }}>
                        <div style={{
                          height: "100%", borderRadius: 3,
                          width: `${Math.min(pct, 100)}%`,
                          background: c, transition: "width 0.4s ease",
                        }} />
                      </div>
                    </div>
                    {/* Concentration warning */}
                    {highConcentration && (
                      <div style={{
                        display: "flex", alignItems: "center", gap: 4,
                        marginTop: 5, paddingLeft: 4,
                      }}>
                        <AlertTriangle size={10} color="#D97706" />
                        <span style={{
                          fontSize: 8, fontWeight: 700, color: "#D97706",
                          lineHeight: 1.2,
                        }}>
                          High concentration — consider diversifying
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Single-source risk warning */}
            {validSources.length === 1 && (
              <div style={{
                marginTop: 10, padding: "10px 14px",
                background: "#FFFBEB", border: "1px solid #FDE68A",
                borderRadius: 8,
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <AlertTriangle size={13} color="#D97706" />
                <span style={{ fontSize: 10, fontWeight: 700, color: "#92400E", lineHeight: 1.4 }}>
                  Single-source lead generation is a structural risk. Diversification should be a near-term priority.
                </span>
              </div>
            )}

            {/* Summary line */}
            <div style={{
              marginTop: 10, paddingLeft: 2,
              fontSize: 9, color: C.gray400, fontWeight: 600,
              display: "flex", alignItems: "center", gap: 4,
            }}>
              <span>{validSources.length} lead source{validSources.length !== 1 ? "s" : ""} identified</span>
              {validSources.length <= 2 && (
                <span style={{ color: "#D97706", fontWeight: 700 }}>
                  — limited diversification
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── Reusable metric tile ────────────────────────────────────────────────────
function MetricTile({ icon, label, value, valueColor, sub, empty, smallValue, footnote, footnoteColor }: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueColor: string;
  sub: string;
  empty?: boolean;
  smallValue?: boolean;
  footnote?: string;
  footnoteColor?: string;
}) {
  return (
    <div style={{
      padding: "14px 16px", borderRadius: 12,
      background: empty ? C.gray50 : `${valueColor}06`,
      border: `1px solid ${empty ? C.gray200 : `${valueColor}18`}`,
      display: "flex", flexDirection: "column", gap: 6,
      opacity: empty ? 0.65 : 1,
      transition: "opacity 0.2s ease",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{
          width: 24, height: 24, borderRadius: 6,
          background: empty ? C.gray100 : `${valueColor}12`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {icon}
        </div>
        <span style={{
          fontSize: 9, fontWeight: 800, color: C.gray400,
          letterSpacing: 0.5, textTransform: "uppercase",
        }}>
          {label}
        </span>
      </div>
      <div style={{
        fontSize: smallValue ? 18 : 26, fontWeight: 900,
        color: valueColor,
        lineHeight: 1, letterSpacing: -0.5,
      }}>
        {value}
      </div>
      <div style={{
        fontSize: 9, color: C.gray500, lineHeight: 1.3,
        fontWeight: 500,
      }}>
        {sub}
      </div>
      {footnote && (
        <div style={{
          display: "flex", alignItems: "center", gap: 4,
          marginTop: 2,
        }}>
          <AlertTriangle size={10} color={footnoteColor || "#D97706"} />
          <span style={{
            fontSize: 8, fontWeight: 700,
            color: footnoteColor || "#D97706",
            lineHeight: 1.2,
          }}>
            {footnote}
          </span>
        </div>
      )}
    </div>
  );
}