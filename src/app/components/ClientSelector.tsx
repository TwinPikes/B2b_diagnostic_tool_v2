import React from "react";
import { C, MODULES, QUESTIONS } from "./constants";
import { Logo } from "./Logo";
import {
  Plus, Search, Building2, User, Mail, Globe, Users, FileText,
  ChevronRight, Trash2, Calendar, Clock, Briefcase, Loader2, AlertCircle,
} from "lucide-react";
import type { ClientRecord } from "./api";

// ─────────────────────────────────────────────────────────────────────────────
// CLIENT FORM MODAL
// ─────────────────────────────────────────────────────────────────────────────

const INDUSTRIES = [
  "Technology", "Financial Services", "Healthcare", "Manufacturing",
  "Retail & CPG", "Energy & Utilities", "Telecommunications",
  "Professional Services", "Media & Entertainment", "Transportation & Logistics",
  "Real Estate", "Education", "Government & Public Sector", "Other",
];

const COMPANY_SIZES = [
  "1–50 employees", "51–200 employees", "201–1,000 employees",
  "1,001–5,000 employees", "5,001–20,000 employees", "20,000+ employees",
];

interface FormField {
  key: string;
  label: string;
  icon: React.ReactNode;
  type: "text" | "email" | "select" | "textarea";
  placeholder: string;
  required?: boolean;
  options?: string[];
}

const FORM_FIELDS: FormField[] = [
  { key: "companyName", label: "Company Name", icon: <Building2 size={14} />, type: "text", placeholder: "e.g. Acme Global", required: true },
  { key: "contactName", label: "Primary Contact", icon: <User size={14} />, type: "text", placeholder: "e.g. Jane Doe" },
  { key: "contactEmail", label: "Contact Email", icon: <Mail size={14} />, type: "email", placeholder: "e.g. jane@acme.com" },
  { key: "contactRole", label: "Contact Role", icon: <Briefcase size={14} />, type: "text", placeholder: "e.g. VP of Sales" },
  { key: "industry", label: "Industry", icon: <Globe size={14} />, type: "select", placeholder: "Select industry", options: INDUSTRIES },
  { key: "companySize", label: "Company Size", icon: <Users size={14} />, type: "select", placeholder: "Select size", options: COMPANY_SIZES },
  { key: "region", label: "Region / Market", icon: <Globe size={14} />, type: "text", placeholder: "e.g. EMEA, North America" },
  { key: "notes", label: "Engagement Notes", icon: <FileText size={14} />, type: "textarea", placeholder: "Context, objectives, special considerations…" },
];

function ClientForm({ onSubmit, onCancel, initial, loading }: {
  onSubmit: (data: Record<string, string>) => void;
  onCancel: () => void;
  initial?: Partial<ClientRecord>;
  loading?: boolean;
}) {
  const [form, setForm] = React.useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    FORM_FIELDS.forEach(f => {
      init[f.key] = (initial as any)?.[f.key] || "";
    });
    return init;
  });

  const isValid = (form.companyName || "").trim().length > 0;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }} onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div style={{
        background: C.white, borderRadius: 24, width: 560,
        maxHeight: "90vh", overflow: "hidden",
        display: "flex", flexDirection: "column",
        boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
      }}>
        {/* Header */}
        <div style={{
          padding: "24px 28px 16px", borderBottom: `1px solid ${C.gray200}`,
        }}>
          <div style={{ fontSize: 18, fontWeight: 900, color: C.navy, marginBottom: 4 }}>
            {initial?.id ? "Edit Client" : "New Client Engagement"}
          </div>
          <div style={{ fontSize: 11, color: C.gray500, lineHeight: 1.5 }}>
            Enter client details to create a diagnostic workspace. All fields except Company Name are optional.
          </div>
        </div>

        {/* Scrollable form body */}
        <div style={{ padding: "20px 28px", overflowY: "auto", flex: 1 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {FORM_FIELDS.map(f => (
              <div key={f.key}>
                <label style={{
                  display: "flex", alignItems: "center", gap: 6,
                  fontSize: 10, fontWeight: 700, color: C.navy, marginBottom: 6,
                }}>
                  <span style={{ color: C.gray400 }}>{f.icon}</span>
                  {f.label}
                  {f.required && <span style={{ color: "#DC2626", fontSize: 10 }}>*</span>}
                </label>
                {f.type === "select" ? (
                  <select
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    style={{
                      width: "100%", padding: "10px 14px", borderRadius: 10,
                      border: `1.5px solid ${C.gray200}`, background: C.gray50,
                      fontSize: 12, fontWeight: 600, color: form[f.key] ? C.navy : C.gray400,
                      outline: "none", cursor: "pointer",
                      fontFamily: "'Outfit', sans-serif",
                    }}
                  >
                    <option value="">{f.placeholder}</option>
                    {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : f.type === "textarea" ? (
                  <textarea
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    rows={3}
                    style={{
                      width: "100%", padding: "10px 14px", borderRadius: 10,
                      border: `1.5px solid ${C.gray200}`, background: C.gray50,
                      fontSize: 12, fontWeight: 600, color: C.navy,
                      outline: "none", resize: "vertical", minHeight: 60,
                      fontFamily: "'Outfit', sans-serif",
                    }}
                  />
                ) : (
                  <input
                    type={f.type}
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    style={{
                      width: "100%", padding: "10px 14px", borderRadius: 10,
                      border: `1.5px solid ${C.gray200}`, background: C.gray50,
                      fontSize: 12, fontWeight: 600, color: C.navy,
                      outline: "none",
                      fontFamily: "'Outfit', sans-serif",
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: "16px 28px", borderTop: `1px solid ${C.gray200}`,
          display: "flex", gap: 12, justifyContent: "flex-end",
        }}>
          <button
            onClick={onCancel}
            style={{
              padding: "10px 24px", borderRadius: 10, background: C.white,
              border: `1.5px solid ${C.gray200}`, cursor: "pointer",
              fontSize: 12, fontWeight: 700, color: C.gray500,
            }}
          >
            Cancel
          </button>
          <button
            onClick={() => isValid && onSubmit(form)}
            disabled={!isValid || loading}
            style={{
              padding: "10px 28px", borderRadius: 10, background: isValid ? C.navy : C.gray300,
              border: "none", cursor: isValid && !loading ? "pointer" : "default",
              fontSize: 12, fontWeight: 800, color: C.gold,
              display: "flex", alignItems: "center", gap: 8,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading && <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />}
            {initial?.id ? "Save Changes" : "Create Workspace"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CONFIRM DELETE MODAL
// ─────────────────────────────────────────────────────────────────────────────
function ConfirmDelete({ clientName, onConfirm, onCancel, loading }: {
  clientName: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }} onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div style={{
        background: C.white, borderRadius: 20, width: 420, padding: "28px 32px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: 14, background: "#FEF2F2",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 16,
        }}>
          <AlertCircle size={24} color="#DC2626" />
        </div>
        <div style={{ fontSize: 16, fontWeight: 800, color: C.navy, marginBottom: 6 }}>
          Delete Client?
        </div>
        <div style={{ fontSize: 12, color: C.gray500, lineHeight: 1.6, marginBottom: 20 }}>
          This will permanently delete <strong style={{ color: C.navy }}>{clientName}</strong> and all associated diagnostic data including answers, evidence, and module canvas data. This action cannot be undone.
        </div>
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <button onClick={onCancel} style={{
            padding: "10px 24px", borderRadius: 10, background: C.white,
            border: `1.5px solid ${C.gray200}`, cursor: "pointer",
            fontSize: 12, fontWeight: 700, color: C.gray500,
          }}>
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading} style={{
            padding: "10px 24px", borderRadius: 10, background: "#DC2626",
            border: "none", cursor: loading ? "default" : "pointer",
            fontSize: 12, fontWeight: 800, color: C.white,
            display: "flex", alignItems: "center", gap: 6,
            opacity: loading ? 0.7 : 1,
          }}>
            {loading && <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />}
            Delete Permanently
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN: CLIENT SELECTOR
// ─────────────────────────────────────────────────────────────────────────────
interface ClientSelectorProps {
  clients: ClientRecord[];
  loading: boolean;
  error: string | null;
  onSelectClient: (client: ClientRecord) => void;
  onCreateClient: (data: Record<string, string>) => Promise<void>;
  onDeleteClient: (id: string) => Promise<void>;
  onRefresh: () => void;
}

export const ClientSelector: React.FC<ClientSelectorProps> = ({
  clients, loading, error, onSelectClient, onCreateClient, onDeleteClient, onRefresh,
}) => {
  const [showForm, setShowForm] = React.useState(false);
  const [formLoading, setFormLoading] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<ClientRecord | null>(null);
  const [deleteLoading, setDeleteLoading] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const filtered = search.trim().length > 0
    ? clients.filter(c =>
        c.companyName.toLowerCase().includes(search.toLowerCase()) ||
        c.contactName?.toLowerCase().includes(search.toLowerCase()) ||
        c.industry?.toLowerCase().includes(search.toLowerCase())
      )
    : clients;

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const handleCreate = async (data: Record<string, string>) => {
    setFormLoading(true);
    try {
      await onCreateClient(data);
      setShowForm(false);
    } catch (e) {
      console.error(e);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await onDeleteClient(deleteTarget.id);
      setDeleteTarget(null);
    } catch (e) {
      console.error(e);
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return "—";
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: C.offW,
      fontFamily: "'Outfit', sans-serif",
    }}>
      {/* Top bar */}
      <div style={{
        height: 64, background: C.white, borderBottom: `1px solid ${C.gray200}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 36px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Logo />
          <div style={{ width: 1, height: 22, background: C.gray200 }} />
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.navy }}>SAM 2.0 Deep Diagnostic</div>
            <div style={{ fontSize: 9, color: C.gray400, fontWeight: 700, letterSpacing: 0.5 }}>
              Client Workspace Manager
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 920, margin: "0 auto", padding: "36px 40px" }}>
        {/* Hero */}
        <div style={{
          background: `linear-gradient(135deg, ${C.navy} 0%, #1e3a5f 100%)`,
          borderRadius: 24, padding: "40px 44px", marginBottom: 32,
          position: "relative", overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", top: -60, right: -40, width: 300, height: 300,
            borderRadius: "50%", background: `radial-gradient(circle, ${C.gold}15, transparent)`,
          }} />
          <div style={{ position: "relative" }}>
            <div style={{
              fontSize: 10, fontWeight: 800, color: C.gold,
              letterSpacing: 2, marginBottom: 8, textTransform: "uppercase",
            }}>
              TwinPikes Consulting
            </div>
            <h1 style={{
              fontSize: 28, fontWeight: 800, color: C.white,
              margin: "0 0 8px", lineHeight: 1.3,
            }}>
              Client Diagnostic Workspaces
            </h1>
            <p style={{
              fontSize: 14, color: "rgba(255,255,255,0.55)",
              margin: "0 0 24px", maxWidth: 520, lineHeight: 1.6,
            }}>
              Create or continue a diagnostic engagement. Each client workspace
              preserves all questionnaire answers, scoring, and module progress.
            </p>
            <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 36, fontWeight: 800, color: C.gold, lineHeight: 1 }}>
                  {clients.length}
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>
                  Client{clients.length === 1 ? "" : "s"}
                </div>
              </div>
              <div style={{ width: 1, height: 40, background: "rgba(255,255,255,0.1)" }} />
              <div>
                <div style={{ fontSize: 36, fontWeight: 800, color: C.white, lineHeight: 1 }}>
                  5
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>
                  Modules per Workspace
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action bar */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24, alignItems: "center" }}>
          {/* Search */}
          <div style={{
            flex: 1, position: "relative",
          }}>
            <Search size={14} color={C.gray400} style={{
              position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)",
            }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search clients by name, contact, or industry…"
              style={{
                width: "100%", padding: "10px 14px 10px 36px", borderRadius: 10,
                border: `1.5px solid ${C.gray200}`, background: C.white,
                fontSize: 12, fontWeight: 600, color: C.navy, outline: "none",
                fontFamily: "'Outfit', sans-serif",
              }}
            />
          </div>
          <button
            onClick={() => setShowForm(true)}
            style={{
              padding: "10px 22px", borderRadius: 10, background: C.navy,
              border: "none", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 8,
              fontSize: 12, fontWeight: 800, color: C.gold,
              flexShrink: 0,
            }}
          >
            <Plus size={14} /> New Client
          </button>
        </div>

        {/* Error state */}
        {error && (
          <div style={{
            padding: "14px 18px", borderRadius: 12, marginBottom: 20,
            background: "#FEF2F2", border: "1px solid #FECACA",
            display: "flex", alignItems: "center", gap: 10,
          }}>
            <AlertCircle size={16} color="#DC2626" />
            <span style={{ fontSize: 11, color: "#92400E", fontWeight: 600 }}>{error}</span>
            <button onClick={onRefresh} style={{
              marginLeft: "auto", fontSize: 10, fontWeight: 700, color: "#DC2626",
              background: "none", border: "none", cursor: "pointer", textDecoration: "underline",
            }}>
              Retry
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <Loader2 size={28} color={C.navy} style={{ animation: "spin 1s linear infinite", marginBottom: 12 }} />
            <div style={{ fontSize: 12, color: C.gray500, fontWeight: 600 }}>Loading clients…</div>
          </div>
        )}

        {/* Empty state */}
        {!loading && sorted.length === 0 && (
          <div style={{
            textAlign: "center", padding: "60px 40px",
            background: C.white, borderRadius: 20, border: `1.5px dashed ${C.gray200}`,
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: 16, background: `${C.gold}15`,
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 16px",
            }}>
              <Building2 size={28} color={C.gold} />
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: C.navy, marginBottom: 6 }}>
              {search ? "No matching clients" : "No clients yet"}
            </div>
            <div style={{ fontSize: 12, color: C.gray500, lineHeight: 1.6, marginBottom: 20 }}>
              {search
                ? "Try adjusting your search terms."
                : "Create your first client diagnostic workspace to get started."
              }
            </div>
            {!search && (
              <button
                onClick={() => setShowForm(true)}
                style={{
                  padding: "12px 28px", borderRadius: 12, background: C.navy,
                  border: "none", cursor: "pointer",
                  fontSize: 13, fontWeight: 800, color: C.gold,
                  display: "inline-flex", alignItems: "center", gap: 8,
                }}
              >
                <Plus size={16} /> Create First Client
              </button>
            )}
          </div>
        )}

        {/* Client Grid */}
        {!loading && sorted.length > 0 && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
          }}>
            {sorted.map((client) => (
              <div
                key={client.id}
                style={{
                  background: C.white, borderRadius: 18,
                  border: `1.5px solid ${C.gray200}`,
                  padding: "20px 22px", cursor: "pointer",
                  transition: "all 0.2s",
                  display: "flex", flexDirection: "column",
                  position: "relative",
                }}
                onClick={() => onSelectClient(client)}
              >
                {/* Delete button */}
                <button
                  onClick={(e) => { e.stopPropagation(); setDeleteTarget(client); }}
                  style={{
                    position: "absolute", top: 12, right: 12,
                    width: 28, height: 28, borderRadius: 7,
                    border: "none", background: "transparent",
                    cursor: "pointer", display: "flex",
                    alignItems: "center", justifyContent: "center",
                    color: C.gray300, transition: "color 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#DC2626")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = C.gray300)}
                  title="Delete client"
                >
                  <Trash2 size={14} />
                </button>

                {/* Company name + industry */}
                <div style={{ marginBottom: 12 }}>
                  <div style={{
                    fontSize: 16, fontWeight: 800, color: C.navy,
                    lineHeight: 1.3, marginBottom: 4, paddingRight: 30,
                  }}>
                    {client.companyName}
                  </div>
                  {client.industry && (
                    <span style={{
                      fontSize: 9, fontWeight: 700, color: C.gold,
                      background: `${C.gold}12`, padding: "2px 8px",
                      borderRadius: 5, display: "inline-block",
                    }}>
                      {client.industry}
                    </span>
                  )}
                </div>

                {/* Contact details */}
                <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 14 }}>
                  {client.contactName && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <User size={10} color={C.gray400} />
                      <span style={{ fontSize: 10, color: C.gray500, fontWeight: 600 }}>
                        {client.contactName}
                        {client.contactRole && ` — ${client.contactRole}`}
                      </span>
                    </div>
                  )}
                  {client.companySize && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Users size={10} color={C.gray400} />
                      <span style={{ fontSize: 10, color: C.gray500, fontWeight: 600 }}>{client.companySize}</span>
                    </div>
                  )}
                </div>

                {/* Footer: dates + arrow */}
                <div style={{
                  marginTop: "auto",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  paddingTop: 12, borderTop: `1px solid ${C.gray100}`,
                }}>
                  <div style={{ display: "flex", gap: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <Calendar size={9} color={C.gray400} />
                      <span style={{ fontSize: 9, color: C.gray400, fontWeight: 600 }}>
                        Created {formatDate(client.createdAt)}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <Clock size={9} color={C.gray400} />
                      <span style={{ fontSize: 9, color: C.gray400, fontWeight: 600 }}>
                        Updated {formatDate(client.updatedAt)}
                      </span>
                    </div>
                  </div>
                  <ChevronRight size={14} color={C.gold} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {showForm && (
        <ClientForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
          loading={formLoading}
        />
      )}
      {deleteTarget && (
        <ConfirmDelete
          clientName={deleteTarget.companyName}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteLoading}
        />
      )}

      {/* Spinner keyframe */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};
