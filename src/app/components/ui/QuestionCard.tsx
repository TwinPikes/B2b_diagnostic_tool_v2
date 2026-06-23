import React from "react";
import { C, Question, EvidenceType } from "../constants";
import { Flag, ChevronDown, ChevronUp, GripVertical, Users, UserCheck, Network, Crown } from "lucide-react";

interface QuestionCardProps {
  question: Question;
  answer: any;
  onAnswer: (val: any) => void;
  evidence?: EvidenceType;
  onEvidence?: (val: EvidenceType) => void;
  followUp?: boolean;
  onFollowUp?: (val: boolean) => void;
  index: number;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question, answer, onAnswer, evidence, onEvidence, followUp, onFollowUp, index,
}) => {
  const q = question;
  const isAnswered = (() => {
    if (answer === undefined || answer === null || answer === "") return false;
    if (Array.isArray(answer)) return answer.length > 0;
    if (typeof answer === "object") {
      // dual_numeric: {count,pct} — check BEFORE goal to avoid pct-key collision
      if ("count" in answer) return !!(answer.count || answer.pct);
      // goal: {pct,context}
      if ("pct" in answer || "horizon" in answer || "context" in answer) return !!(answer.pct || answer.horizon || answer.context);
      // yesno-expand: {yn,detail}
      if ("yn" in answer) return !!answer.yn;
      // numeric_text: {value,text}
      if ("value" in answer && "text" in answer) return !!(answer.value || answer.text);
      // weighted multi: Record<string,number>
      return Object.keys(answer).length > 0;
    }
    return true;
  })();

  const renderControl = () => {
    switch (q.type) {
      case "single":
      case "select":
        // ── Maturity-levels visual ladder (used for ALL single questions) ────
        {
          const levelConfig = [
            { color: "#DC2626", bg: "#FEF2F2", border: "#FECACA", icon: Users,     tag: "Level 1" },
            { color: "#D97706", bg: "#FFFBEB", border: "#FDE68A", icon: UserCheck, tag: "Level 2" },
            { color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0", icon: Network,   tag: "Level 3" },
            { color: "#0D9488", bg: "#F0FDFA", border: "#99F6E4", icon: Crown,     tag: "Level 4" },
          ];

          const opts = q.options || [];

          return (
            <div style={{ display: "flex", flexDirection: "column", gap: 0, position: "relative" }}>
              {/* Vertical progress line */}
              <div style={{
                position: "absolute", left: 23, top: 28, bottom: 28,
                width: 2, background: C.gray200, zIndex: 0,
              }} />

              {opts.map((opt, i) => {
                const conf = levelConfig[i] || levelConfig[levelConfig.length - 1];
                const isActive = answer === opt;
                const Icon = conf.icon;
                // Parse the option: supports "Label — desc", "Label: desc", or plain text
                const dashIdx = opt.indexOf(" — ");
                const colonIdx = opt.indexOf(":");
                let label: string;
                let desc: string;
                if (dashIdx > 0) {
                  label = opt.slice(0, dashIdx).trim();
                  desc = opt.slice(dashIdx + 3).trim();
                } else if (colonIdx > 0) {
                  label = opt.slice(0, colonIdx).trim();
                  desc = opt.slice(colonIdx + 1).trim();
                } else {
                  label = opt;
                  desc = "";
                }

                return (
                  <button
                    key={opt}
                    onClick={() => onAnswer(opt)}
                    style={{
                      display: "flex", alignItems: "flex-start", gap: 14,
                      padding: "14px 16px",
                      textAlign: "left",
                      border: `2px solid ${isActive ? conf.color : "transparent"}`,
                      background: isActive ? conf.bg : "transparent",
                      borderRadius: 14,
                      cursor: "pointer", transition: "all 0.2s",
                      position: "relative", zIndex: 1,
                      marginBottom: i < opts.length - 1 ? 2 : 0,
                    }}
                  >
                    {/* Level node */}
                    <div style={{
                      width: 46, height: 46, borderRadius: 12, flexShrink: 0,
                      background: isActive ? conf.color : C.gray100,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.2s",
                      boxShadow: isActive ? `0 4px 12px ${conf.color}30` : "none",
                    }}>
                      <Icon size={20} color={isActive ? "white" : C.gray400} />
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, minWidth: 0, paddingTop: 2 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{
                          fontSize: 9, fontWeight: 800, letterSpacing: 0.8,
                          color: isActive ? conf.color : C.gray400,
                          textTransform: "uppercase",
                        }}>
                          {conf.tag}
                        </span>
                        <span style={{
                          fontSize: 13, fontWeight: isActive ? 800 : 700,
                          color: isActive ? conf.color : C.navy,
                        }}>
                          {label}
                        </span>
                      </div>
                      {desc && (
                        <div style={{
                          fontSize: 11, lineHeight: 1.5,
                          color: isActive ? C.navy : C.gray500,
                          fontWeight: isActive ? 600 : 400,
                        }}>
                          {desc}
                        </div>
                      )}
                    </div>

                    {/* Score badge */}
                    <div style={{
                      width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                      background: isActive ? conf.color : C.gray50,
                      border: `1.5px solid ${isActive ? conf.color : C.gray200}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      marginTop: 4,
                    }}>
                      <span style={{
                        fontSize: 14, fontWeight: 900,
                        color: isActive ? "white" : C.gray400,
                      }}>
                        {i + 1}
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* N/A option */}
              <button
                onClick={() => onAnswer("__na__")}
                style={{
                  padding: "8px 16px", borderRadius: 10, fontSize: 11, fontWeight: 600,
                  border: `1.5px solid ${answer === "__na__" ? C.gray400 : C.gray100}`,
                  background: answer === "__na__" ? C.gray100 : C.gray50,
                  color: C.gray400, cursor: "pointer", fontStyle: "italic",
                  textAlign: "left", marginTop: 6, marginLeft: 60,
                  width: "fit-content", position: "relative", zIndex: 1,
                }}
              >
                N/A
              </button>
            </div>
          );
        }

      case "multi":
        const selected: string[] = Array.isArray(answer) ? answer : [];

        // ── Vertical icon layout (with optional weights) ─────────────────
        if (q.displayStyle === "vertical-icons") {
          // Weighted answer format: Record<optionValue, weight 1|2|3>
          // Plain selected (no weight) also stores as record with weight 1 by default
          const weightMap: Record<string, number> = (
            typeof answer === "object" && answer !== null && !Array.isArray(answer)
          ) ? answer : {};

          const WEIGHTS = [
            { w: 3, label: "Main driver",    color: C.navy,  bg: `${C.navy}15`  },
            { w: 2, label: "Also relevant",  color: C.gold,  bg: `${C.gold}15`  },
            { w: 1, label: "Minor factor",   color: C.gray400, bg: C.gray100 },
          ];

          const toggle = (opt: string) => {
            const next = { ...weightMap };
            if (opt in next) delete next[opt];
            else next[opt] = 2; // default "Also relevant" on first select
            onAnswer(Object.keys(next).length ? next : null);
          };

          const setWeight = (opt: string, w: number) => {
            onAnswer({ ...weightMap, [opt]: w });
          };

          return (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {(q.options || []).map((opt) => {
                const isActive = opt in weightMap;
                const currentW = weightMap[opt] ?? 2;
                const emoji = q.optionEmoji?.[opt];
                return (
                  <div key={opt} style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                    <button
                      onClick={() => toggle(opt)}
                      style={{
                        display: "flex", alignItems: "center", gap: 12,
                        padding: "12px 16px",
                        borderRadius: isActive && q.weighted ? "10px 10px 0 0" : 10,
                        textAlign: "left",
                        border: `1.5px solid ${isActive ? C.navy : C.gray200}`,
                        borderBottom: isActive && q.weighted ? `1px solid ${C.gray200}` : undefined,
                        background: isActive ? `${C.navy}08` : C.white,
                        cursor: "pointer", transition: "all 0.15s", width: "100%",
                      }}
                    >
                      {emoji && (
                        <span style={{
                          fontSize: 18, width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                          background: isActive ? C.navy : C.gray100,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          transition: "background 0.15s",
                        }}>
                          {emoji}
                        </span>
                      )}
                      <span style={{
                        fontSize: 12, fontWeight: isActive ? 700 : 600,
                        color: isActive ? C.navy : C.gray700, flex: 1, lineHeight: 1.4,
                      }}>
                        {opt}
                      </span>
                      <div style={{
                        width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                        border: `2px solid ${isActive ? C.navy : C.gray300}`,
                        background: isActive ? C.navy : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        transition: "all 0.15s",
                      }}>
                        {isActive && <div style={{ width: 8, height: 8, borderRadius: 2, background: C.gold }} />}
                      </div>
                    </button>

                    {/* Weight selector — only shows when item is selected and question is weighted */}
                    {isActive && q.weighted && (
                      <div style={{
                        display: "flex", border: `1.5px solid ${C.navy}`, borderTop: "none",
                        borderRadius: "0 0 10px 10px", overflow: "hidden",
                      }}>
                        {WEIGHTS.map((wOpt, wi) => (
                          <button
                            key={wOpt.w}
                            onClick={(e) => { e.stopPropagation(); setWeight(opt, wOpt.w); }}
                            style={{
                              flex: 1, padding: "7px 0",
                              background: currentW === wOpt.w ? wOpt.bg : C.gray50,
                              border: "none",
                              borderRight: wi < 2 ? `1px solid ${C.gray200}` : "none",
                              fontSize: 10, fontWeight: currentW === wOpt.w ? 800 : 600,
                              color: currentW === wOpt.w ? wOpt.color : C.gray400,
                              cursor: "pointer", transition: "all 0.12s",
                            }}
                          >
                            {wOpt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        }

        // ── Default horizontal layout ────────────────────────────────────
        return (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {(q.options || []).map((opt) => {
              const active = selected.includes(opt);
              return (
                <button
                  key={opt}
                  onClick={() => {
                    const next = active ? selected.filter((s) => s !== opt) : [...selected, opt];
                    onAnswer(next);
                  }}
                  style={{
                    padding: "7px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                    border: `1.5px solid ${active ? C.navy : C.gray200}`,
                    background: active ? C.navy : C.white,
                    color: active ? C.white : C.gray700,
                    cursor: "pointer", transition: "all 0.15s",
                  }}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        );

      case "numeric":
        return (
          <div style={{ display: "inline-flex", alignItems: "center", position: "relative" }}>
            <input
              type="number"
              value={answer || ""}
              onChange={(e) => onAnswer(e.target.value)}
              placeholder="Enter value..."
              style={{
                width: 200, padding: "10px 36px 10px 14px", border: `1.5px solid ${C.gray200}`,
                borderRadius: 10, fontSize: 14, fontWeight: 600, color: C.navy,
                outline: "none", fontFamily: "'Outfit', sans-serif", textAlign: "right",
              }}
            />
            <span style={{
              position: "absolute", right: 12,
              fontSize: 14, fontWeight: 800, color: C.gray300, pointerEvents: "none",
            }}>%</span>
          </div>
        );

      case "dual_numeric": {
        const dnAns = (typeof answer === "object" && answer !== null && "count" in answer)
          ? answer as { count: string; pct: string }
          : { count: "", pct: "" };
        const countLabel = q.goalLabels?.pctLabel || "Count";
        const pctLabel2 = q.goalLabels?.textLabel || "%";
        return (
          <div style={{ display: "flex", gap: 16, alignItems: "flex-end" }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 6 }}>
                {countLabel}
              </div>
              <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
                <input
                  type="number"
                  value={dnAns.count}
                  onChange={(e) => onAnswer({ ...dnAns, count: e.target.value })}
                  placeholder="0"
                  style={{
                    width: 120, padding: "10px 32px 10px 14px", border: `1.5px solid ${dnAns.count ? C.navy : C.gray200}`,
                    borderRadius: 10, fontSize: 16, fontWeight: 700, color: C.navy,
                    outline: "none", fontFamily: "'Outfit', sans-serif", textAlign: "right",
                  }}
                />
                <span style={{ position: "absolute", right: 10, fontSize: 14, fontWeight: 800, color: dnAns.count ? C.navy : C.gray300, pointerEvents: "none" }}>%</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 6 }}>
                {pctLabel2}
              </div>
              <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
                <input
                  type="number"
                  value={dnAns.pct}
                  onChange={(e) => onAnswer({ ...dnAns, pct: e.target.value })}
                  placeholder="0"
                  style={{
                    width: 120, padding: "10px 32px 10px 14px", border: `1.5px solid ${dnAns.pct ? C.navy : C.gray200}`,
                    borderRadius: 10, fontSize: 16, fontWeight: 700, color: C.navy,
                    outline: "none", fontFamily: "'Outfit', sans-serif", textAlign: "right",
                  }}
                />
                <span style={{ position: "absolute", right: 10, fontSize: 14, fontWeight: 800, color: dnAns.pct ? C.navy : C.gray300, pointerEvents: "none" }}>%</span>
              </div>
            </div>
          </div>
        );
      }

      case "numeric_text": {
        const ntAns = (typeof answer === "object" && answer !== null && "value" in answer)
          ? answer as { value: string; text: string; revPct?: string }
          : { value: "", text: "", revPct: "" };
        const numLabel = q.goalLabels?.pctLabel || "Value";
        const txtLabel = q.goalLabels?.textLabel || "";
        const extraLabel = q.extraNumericLabel || "";
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Target fields side by side when both exist */}
            <div style={{ display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 160 }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 4 }}>
                  {numLabel}
                </div>
                <div style={{ fontSize: 9, color: C.gray400, marginBottom: 8, lineHeight: 1.3 }}>
                  Target number of new logos to acquire
                </div>
                <input
                  type="number"
                  value={ntAns.value}
                  onChange={(e) => onAnswer({ ...ntAns, value: e.target.value })}
                  placeholder="0"
                  style={{
                    width: "100%", maxWidth: 160, padding: "10px 14px", border: `1.5px solid ${ntAns.value ? C.navy : C.gray200}`,
                    borderRadius: 10, fontSize: 18, fontWeight: 800, color: C.navy,
                    outline: "none", fontFamily: "'Outfit', sans-serif", textAlign: "right",
                  }}
                />
              </div>
              {extraLabel && (
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 4 }}>
                    {extraLabel}
                  </div>
                  <div style={{ fontSize: 9, color: C.gray400, marginBottom: 8, lineHeight: 1.3 }}>
                    Expected revenue share from new customers
                  </div>
                  <div style={{ position: "relative", display: "inline-flex", alignItems: "center", width: "100%", maxWidth: 160 }}>
                    <input
                      type="number"
                      value={ntAns.revPct || ""}
                      onChange={(e) => onAnswer({ ...ntAns, revPct: e.target.value })}
                      placeholder="0"
                      style={{
                        width: "100%", padding: "10px 32px 10px 14px", border: `1.5px solid ${ntAns.revPct ? C.navy : C.gray200}`,
                        borderRadius: 10, fontSize: 18, fontWeight: 800, color: C.navy,
                        outline: "none", fontFamily: "'Outfit', sans-serif", textAlign: "right",
                      }}
                    />
                    <span style={{ position: "absolute", right: 10, fontSize: 14, fontWeight: 800, color: ntAns.revPct ? C.navy : C.gray300, pointerEvents: "none" }}>%</span>
                  </div>
                </div>
              )}
            </div>
            {txtLabel && (
              <div>
                <div style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 6 }}>
                  {txtLabel}
                </div>
                <textarea
                  value={ntAns.text || ""}
                  onChange={(e) => onAnswer({ ...ntAns, text: e.target.value })}
                  placeholder="Add context or key assumptions..."
                  rows={2}
                  style={{
                    width: "100%", padding: "10px 14px", border: `1.5px solid ${C.gray200}`,
                    borderRadius: 10, fontSize: 13, color: C.navy, resize: "vertical",
                    outline: "none", fontFamily: "'Outfit', sans-serif",
                  }}
                />
              </div>
            )}
          </div>
        );
      }

      case "source_breakdown": {
        const rows: Array<{ source: string; pct: string }> = Array.isArray(answer) ? answer : [];
        const total = rows.reduce((s, r) => s + (parseFloat(r.pct) || 0), 0);
        const updateRow = (i: number, field: string, val: string) => {
          const next = [...rows];
          next[i] = { ...next[i], [field]: val };
          onAnswer(next);
        };
        const addRow = () => onAnswer([...rows, { source: "", pct: "" }]);
        const removeRow = (i: number) => onAnswer(rows.filter((_: any, idx: number) => idx !== i));
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 2 }}>
              Source Breakdown
            </div>
            {rows.map((row: any, i: number) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  value={row.source}
                  onChange={(e) => updateRow(i, "source", e.target.value)}
                  placeholder="Source name..."
                  style={{
                    flex: 1, padding: "8px 12px", border: `1.5px solid ${C.gray200}`,
                    borderRadius: 8, fontSize: 12, fontWeight: 600, color: C.navy,
                    outline: "none", fontFamily: "'Outfit', sans-serif",
                  }}
                />
                <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
                  <input
                    type="number"
                    value={row.pct}
                    onChange={(e) => updateRow(i, "pct", e.target.value)}
                    placeholder="0"
                    min={0} max={100}
                    style={{
                      width: 72, padding: "8px 28px 8px 10px", border: `1.5px solid ${C.gray200}`,
                      borderRadius: 8, fontSize: 12, fontWeight: 700, color: C.navy,
                      outline: "none", fontFamily: "'Outfit', sans-serif", textAlign: "right",
                    }}
                  />
                  <span style={{ position: "absolute", right: 8, fontSize: 11, fontWeight: 800, color: C.gray300, pointerEvents: "none" }}>%</span>
                </div>
                <button
                  onClick={() => removeRow(i)}
                  style={{ background: "none", border: "none", color: C.gray300, cursor: "pointer", fontSize: 16, padding: "0 4px" }}
                >×</button>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <button
                onClick={addRow}
                style={{
                  padding: "6px 14px", borderRadius: 8, fontSize: 11, fontWeight: 700,
                  border: `1.5px dashed ${C.gray200}`, background: "none",
                  color: C.gray400, cursor: "pointer",
                }}
              >+ Add source</button>
              {rows.length > 0 && (
                <span style={{
                  fontSize: 11, fontWeight: 800,
                  color: Math.abs(total - 100) < 0.5 ? C.green : total > 0 ? C.gold : C.gray400,
                }}>
                  Total: {total.toFixed(0)}%
                </span>
              )}
            </div>
          </div>
        );
      }

      case "text":
        return (
          <textarea
            value={answer || ""}
            onChange={(e) => onAnswer(e.target.value)}
            placeholder="Type your response..."
            rows={3}
            style={{
              width: "100%", padding: "12px 14px", border: `1.5px solid ${C.gray200}`,
              borderRadius: 10, fontSize: 13, color: C.navy, resize: "vertical",
              outline: "none", fontFamily: "'Outfit', sans-serif",
            }}
          />
        );

      case "scale":
        return (
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => onAnswer(n)}
                style={{
                  width: 44, height: 44, borderRadius: 10, fontSize: 16, fontWeight: 800,
                  border: `2px solid ${answer === n ? C.gold : C.gray200}`,
                  background: answer === n ? C.navy : C.white,
                  color: answer === n ? C.gold : C.gray500,
                  cursor: "pointer", transition: "all 0.15s",
                }}
              >
                {n}
              </button>
            ))}
            <span style={{ fontSize: 11, color: C.gray400, marginLeft: 8 }}>1 = Low ... 5 = High</span>
          </div>
        );

      case "yesno":
        const ynOpts = q.noNa ? ["Yes", "No"] : ["Yes", "No", "N/A"];
        // Answer can be a plain string or { yn, detail } when expandOnYes is active
        const ynVal = typeof answer === "object" && answer !== null ? answer.yn : answer;
        const ynDetail = typeof answer === "object" && answer !== null ? answer.detail ?? "" : "";
        const isYesSelected = ynVal === "Yes";
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", gap: 8 }}>
              {ynOpts.map((opt) => {
                const isActive = ynVal === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => {
                      // When expandOnYes, switching to Yes keeps detail; switching away clears to string
                      if (q.expandOnYes && opt === "Yes") onAnswer({ yn: "Yes", detail: ynDetail });
                      else onAnswer(opt);
                    }}
                    style={{
                      padding: "8px 24px", borderRadius: 10, fontSize: 13, fontWeight: 700,
                      border: `2px solid ${isActive ? (opt === "Yes" ? C.green : opt === "No" ? C.red : C.gray300) : C.gray200}`,
                      background: isActive ? (opt === "Yes" ? `${C.green}15` : opt === "No" ? `${C.red}15` : C.gray50) : C.white,
                      color: isActive ? (opt === "Yes" ? C.green : opt === "No" ? C.red : C.gray500) : C.gray500,
                      cursor: "pointer", transition: "all 0.15s",
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {/* Inline text expansion when Yes is selected */}
            {q.expandOnYes && isYesSelected && (
              <textarea
                value={ynDetail}
                onChange={(e) => onAnswer({ yn: "Yes", detail: e.target.value })}
                placeholder="Describe how the segmentation system works..."
                rows={3}
                autoFocus
                style={{
                  width: "100%", padding: "12px 14px",
                  border: `1.5px solid ${C.green}60`,
                  borderRadius: 10, fontSize: 13, color: C.navy,
                  resize: "vertical", outline: "none",
                  fontFamily: "'Outfit', sans-serif",
                  background: `${C.green}08`,
                }}
              />
            )}
          </div>
        );

      case "ranking":
        const ranked: string[] = Array.isArray(answer) ? answer : [];
        const remaining = (q.options || []).filter((o) => !ranked.includes(o));
        return (
          <div style={{ display: "flex", gap: 24 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: C.gray400, marginBottom: 8, letterSpacing: 1 }}>RANKED</div>
              {ranked.map((item, i) => (
                <div key={item} style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "8px 12px",
                  background: C.navy, borderRadius: 8, marginBottom: 4, color: C.white,
                }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: C.gold, width: 18 }}>{i + 1}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, flex: 1 }}>{item}</span>
                  <button onClick={() => onAnswer(ranked.filter((r) => r !== item))}
                    style={{ background: "none", border: "none", color: C.gray300, cursor: "pointer", fontSize: 14 }}>x</button>
                </div>
              ))}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: C.gray400, marginBottom: 8, letterSpacing: 1 }}>AVAILABLE</div>
              {remaining.map((item) => (
                <button key={item} onClick={() => onAnswer([...ranked, item])}
                  style={{
                    display: "flex", alignItems: "center", gap: 8, padding: "8px 12px",
                    background: C.gray50, border: `1px solid ${C.gray200}`, borderRadius: 8,
                    marginBottom: 4, width: "100%", cursor: "pointer", fontSize: 12,
                    fontWeight: 600, color: C.gray700, textAlign: "left",
                  }}
                >
                  <span style={{ color: C.gray300 }}>+</span> {item}
                </button>
              ))}
            </div>
          </div>
        );

      case "goal":
        const goalAns = (typeof answer === "object" && answer !== null && "pct" in answer)
          ? answer as { pct: string; horizon: string; context: string }
          : { pct: "", horizon: "", context: "" };

        const pctLabel = q.goalLabels?.pctLabel || "Target growth rate";
        const textLabel = q.goalLabels?.textLabel || "";

        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* % target input */}
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 8 }}>
                {pctLabel}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
                  <input
                    type="number"
                    value={goalAns.pct}
                    onChange={(e) => onAnswer({ ...goalAns, pct: e.target.value })}
                    placeholder="0"
                    min={0}
                    max={999}
                    style={{
                      width: 100, padding: "10px 36px 10px 14px",
                      border: `1.5px solid ${goalAns.pct ? C.navy : C.gray200}`,
                      borderRadius: 10, fontSize: 20, fontWeight: 800, color: C.navy,
                      outline: "none", fontFamily: "'Outfit', sans-serif",
                      textAlign: "right",
                    }}
                  />
                  <span style={{
                    position: "absolute", right: 12,
                    fontSize: 16, fontWeight: 800, color: goalAns.pct ? C.navy : C.gray300,
                    pointerEvents: "none",
                  }}>
                    %
                  </span>
                </div>
                <span style={{ fontSize: 12, color: C.gray400 }}>annual revenue growth</span>
              </div>
            </div>

            {/* Optional free-text context field */}
            {textLabel && (
              <div>
                <div style={{ fontSize: 10, fontWeight: 800, color: C.gray400, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 8 }}>
                  {textLabel}
                </div>
                <textarea
                  value={goalAns.context || goalAns.horizon || ""}
                  onChange={(e) => onAnswer({ ...goalAns, context: e.target.value, horizon: e.target.value })}
                  placeholder="Add context or key assumptions..."
                  rows={2}
                  style={{
                    width: "100%", padding: "10px 14px",
                    border: `1.5px solid ${C.gray200}`,
                    borderRadius: 10, fontSize: 13, color: C.navy,
                    resize: "vertical", outline: "none",
                    fontFamily: "'Outfit', sans-serif",
                  }}
                />
              </div>
            )}

            {/* Live summary */}
            {(goalAns.pct || goalAns.context || goalAns.horizon) && (
              <div style={{
                padding: "10px 14px", borderRadius: 10,
                background: C.navy, display: "flex", alignItems: "center", gap: 8,
              }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: C.gold }}>
                  {goalAns.pct ? `+${goalAns.pct}%` : "—"}
                </span>
                <span style={{ fontSize: 12, color: "#9CA3AF" }}>
                  growth target{(goalAns.context || goalAns.horizon) ? ` — ${goalAns.context || goalAns.horizon}` : ""}
                </span>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div style={{
      background: C.white, borderRadius: 16, border: `1.5px solid ${isAnswered ? `${C.green}40` : followUp ? `${C.gold}60` : C.gray200}`,
      padding: "20px 24px", position: "relative",
      transition: "border-color 0.2s",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flex: 1 }}>
          <span style={{
            fontSize: 10, fontWeight: 800, color: C.gray400,
            background: C.gray50, padding: "3px 8px", borderRadius: 6, marginTop: 2,
            whiteSpace: "nowrap",
          }}>
            Q{index + 1}
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.navy, lineHeight: 1.5, marginBottom: 2 }}>
              {q.text}
            </div>
            {q.helper && (
              <div style={{ fontSize: 11, color: C.gray400, fontStyle: "italic" }}>{q.helper}</div>
            )}
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
          {q.axis && (
            <span style={{
              fontSize: 8, fontWeight: 800, color: C.blueGrey, background: `${C.blueGrey}15`,
              padding: "3px 6px", borderRadius: 4, letterSpacing: 0.5,
            }}>
              {q.axis.toUpperCase()}
            </span>
          )}
          <button
            onClick={() => onFollowUp?.(!followUp)}
            title="Flag for follow-up"
            style={{
              background: followUp ? `${C.gold}20` : "none", border: "none",
              padding: 4, borderRadius: 6, cursor: "pointer",
              color: followUp ? C.gold : C.gray300,
            }}
          >
            <Flag size={13} />
          </button>
        </div>
      </div>
      {renderControl()}
      {isAnswered && (
        <div style={{
          position: "absolute", top: 8, left: -6,
          width: 12, height: 12, borderRadius: 6, background: C.green,
          border: `2px solid ${C.white}`,
        }} />
      )}
    </div>
  );
};