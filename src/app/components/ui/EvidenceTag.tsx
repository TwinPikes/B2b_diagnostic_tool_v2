import React from "react";
import { C, EvidenceType } from "../constants";
import { Shield, Database, FileText, HelpCircle } from "lucide-react";

interface EvidenceTagProps {
  value: EvidenceType;
  onChange: (val: EvidenceType) => void;
}

const EVIDENCE_OPTIONS: { value: EvidenceType; label: string; icon: any; color: string }[] = [
  { value: "self", label: "Self-reported", icon: HelpCircle, color: C.gold },
  { value: "crm", label: "CRM data", icon: Database, color: C.green },
  { value: "doc", label: "Documented", icon: FileText, color: C.blue },
];

export const EvidenceTag: React.FC<EvidenceTagProps> = ({ value, onChange }) => {
  const [open, setOpen] = React.useState(false);
  const current = EVIDENCE_OPTIONS.find((e) => e.value === value) || EVIDENCE_OPTIONS[0];

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: "flex", alignItems: "center", gap: 4,
          padding: "3px 8px", borderRadius: 6,
          border: `1px solid ${current.color}30`,
          background: `${current.color}10`,
          fontSize: 9, fontWeight: 700, color: current.color,
          cursor: "pointer", whiteSpace: "nowrap",
          textTransform: "uppercase", letterSpacing: 0.5,
        }}
      >
        <Shield size={10} />
        {current.label}
      </button>
      {open && (
        <div style={{
          position: "absolute", top: "100%", right: 0, marginTop: 4,
          background: C.white, border: `1px solid ${C.gray200}`, borderRadius: 8,
          boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 50, minWidth: 140, overflow: "hidden",
        }}>
          {EVIDENCE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.value}
                onClick={() => { onChange(opt.value); setOpen(false); }}
                style={{
                  display: "flex", alignItems: "center", gap: 8, width: "100%",
                  padding: "8px 12px", border: "none",
                  background: value === opt.value ? `${opt.color}10` : "transparent",
                  fontSize: 11, fontWeight: 600, color: opt.color, cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <Icon size={12} /> {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
