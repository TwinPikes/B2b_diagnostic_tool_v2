import React from "react";
import { C, MODULES } from "../constants";
import { Flag, Flame, ArrowUp, Minus, ArrowDown, AlertCircle, CheckCircle2 } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// MODULE-LEVEL PRIORITY SELECTOR
// Lets the user rate the strategic importance of an entire module (1–5).
// Stored in answers under key `__module_priority_<moduleId>`.
// ─────────────────────────────────────────────────────────────────────────────

export const MODULE_PRIORITY_KEY = (moduleId: string) =>
  `__module_priority_${moduleId}`;

interface PriorityLevel {
  value: number;
  label: string;
  description: string;
  color: string;
  bg: string;
  border: string;
  icon: React.ReactNode;
}

const PRIORITY_LEVELS: PriorityLevel[] = [
  {
    value: 1,
    label: "Not a Priority",
    description: "Not relevant to the current strategic cycle or out of scope",
    color: "#94A3B8",
    bg: "#F8F8F6",
    border: "#E5E7EB",
    icon: <ArrowDown size={16} />,
  },
  {
    value: 2,
    label: "Low",
    description: "Secondary focus — nice to improve but not a current priority",
    color: "#64748B",
    bg: "#F8FAFC",
    border: "#E2E8F0",
    icon: <Minus size={16} />,
  },
  {
    value: 3,
    label: "Medium",
    description: "Relevant capability — contributes meaningfully but not top priority",
    color: "#D97706",
    bg: "#FFFBEB",
    border: "#FDE68A",
    icon: <Flag size={16} />,
  },
  {
    value: 4,
    label: "High",
    description: "Major strategic lever — significant impact expected if improved",
    color: "#EA580C",
    bg: "#FFF7ED",
    border: "#FED7AA",
    icon: <ArrowUp size={16} />,
  },
  {
    value: 5,
    label: "Critical",
    description: "Top strategic priority — demands immediate focus and investment",
    color: "#DC2626",
    bg: "#FEF2F2",
    border: "#FECACA",
    icon: <Flame size={16} />,
  },
];

interface Props {
  moduleId: string;
  answers: Record<string, any>;
  onAnswer?: (qId: string, val: any) => void;
}

export function ModulePrioritySelector({ moduleId, answers, onAnswer }: Props) {
  const modDef = MODULES.find(m => m.id === moduleId);
  const key = MODULE_PRIORITY_KEY(moduleId);
  const currentValue: number | null =
    typeof answers[key] === "number" ? answers[key] : null;

  const isUnset = currentValue === null;

  const handleSelect = (value: number) => {
    if (onAnswer) {
      onAnswer(key, value);
    }
  };

  const selected = PRIORITY_LEVELS.find(l => l.value === currentValue) || null;

  return (
    <div
      style={{
        background: isUnset ? "#FFFDF5" : C.white,
        borderRadius: 16,
        padding: "22px 24px",
        border: isUnset
          ? `2px solid ${C.gold}`
          : `1.5px solid ${C.gray200}`,
        boxShadow: isUnset
          ? `0 0 0 3px ${C.gold}18, 0 2px 12px ${C.gold}12`
          : "none",
        transition: "all 0.3s ease",
        position: "relative" as const,
      }}
    >
      {/* Unset attention indicator */}
      {isUnset && (
        <div style={{
          position: "absolute", top: -10, right: 16,
          display: "flex", alignItems: "center", gap: 5,
          padding: "3px 10px 3px 7px", borderRadius: 8,
          background: C.gold, color: C.white,
          fontSize: 9, fontWeight: 800, letterSpacing: 0.5,
          textTransform: "uppercase",
          boxShadow: "0 2px 8px rgba(194,163,78,0.35)",
          animation: "priorityPulse 2s ease-in-out infinite",
        }}>
          <AlertCircle size={11} />
          Action Required
        </div>
      )}

      {/* Set confirmation indicator */}
      {!isUnset && selected && (
        <div style={{
          position: "absolute", top: -10, right: 16,
          display: "flex", alignItems: "center", gap: 4,
          padding: "3px 10px 3px 7px", borderRadius: 8,
          background: selected.color, color: C.white,
          fontSize: 9, fontWeight: 800, letterSpacing: 0.5,
          textTransform: "uppercase",
        }}>
          <CheckCircle2 size={11} />
          {selected.label}
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: 16 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 4,
          }}
        >
          <Flag size={14} color={isUnset ? C.gold : C.gold} />
          <span
            style={{
              fontSize: 12,
              fontWeight: 800,
              color: C.navy,
              letterSpacing: 0.2,
            }}
          >
            Strategic Priority for {modDef?.name || moduleId}
          </span>
        </div>
        <div
          style={{
            fontSize: 10,
            color: isUnset ? C.goldM : C.gray500,
            lineHeight: 1.5,
            paddingLeft: 22,
            fontWeight: isUnset ? 600 : 400,
          }}
        >
          {isUnset
            ? "Please rate the strategic importance of this module — this is required for the final diagnosis and priority matrix."
            : "How important is this module to your organization's strategic objectives right now? This feeds into the final diagnosis."}
        </div>
      </div>

      {/* Priority cards */}
      <div
        style={{
          display: "flex",
          gap: 8,
        }}
      >
        {PRIORITY_LEVELS.map((level) => {
          const isSelected = currentValue === level.value;
          return (
            <button
              key={level.value}
              onClick={() => handleSelect(level.value)}
              style={{
                flex: 1,
                padding: "14px 10px 12px",
                borderRadius: 12,
                border: isSelected
                  ? `2.5px solid ${level.color}`
                  : `1.5px solid ${level.border}`,
                background: isSelected ? level.bg : C.white,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                transition: "all 0.2s ease",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Selected indicator dot */}
              {isSelected && (
                <div
                  style={{
                    position: "absolute",
                    top: 6,
                    right: 6,
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    background: level.color,
                  }}
                />
              )}
              {/* Icon */}
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: isSelected ? level.color : `${level.color}15`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: isSelected ? C.white : level.color,
                  transition: "all 0.2s ease",
                }}
              >
                {level.icon}
              </div>
              {/* Value badge */}
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 900,
                  color: isSelected ? level.color : C.gray400,
                  lineHeight: 1,
                }}
              >
                {level.value}
              </span>
              {/* Label */}
              <span
                style={{
                  fontSize: 9,
                  fontWeight: isSelected ? 800 : 700,
                  color: isSelected ? level.color : C.gray500,
                  letterSpacing: 0.3,
                  textTransform: "uppercase",
                  lineHeight: 1.2,
                  textAlign: "center",
                }}
              >
                {level.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Description of selected */}
      {selected && (
        <div
          style={{
            marginTop: 12,
            padding: "10px 14px",
            borderRadius: 10,
            background: selected.bg,
            border: `1px solid ${selected.border}`,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              background: selected.color,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: 10,
              color: "#4B5563",
              lineHeight: 1.5,
            }}
          >
            <strong style={{ color: selected.color, fontWeight: 800 }}>
              {selected.label}
            </strong>{" "}
            — {selected.description}
          </span>
        </div>
      )}

      {/* Pulse animation */}
      {isUnset && (
        <style>{`
          @keyframes priorityPulse {
            0%, 100% { box-shadow: 0 2px 8px rgba(194,163,78,0.35); }
            50% { box-shadow: 0 2px 12px rgba(194,163,78,0.6); }
          }
        `}</style>
      )}
    </div>
  );
}