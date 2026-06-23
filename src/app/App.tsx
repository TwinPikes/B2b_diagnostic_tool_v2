import React from "react";
import { C, MODULES, AXES, QUESTIONS, AGENT_MAP, EvidenceType, getMaturity } from "./components/constants";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { FinalSummary } from "./components/FinalSummary";
import { exportToExcel } from "./components/exportExcel";
import { TargetingSegmentation } from "./components/modules/TargetingSegmentation";
import { KeyAccountMgmt } from "./components/modules/KeyAccountMgmt";
import { FunnelDealCycle } from "./components/modules/FunnelDealCycle";
import { TimeExecution } from "./components/modules/TimeExecution";
import { ReportingCRM } from "./components/modules/ReportingCRM";
import { ToolsModule } from "./components/modules/ToolsModule";
import { Logo } from "./components/Logo";
import { ClientSelector } from "./components/ClientSelector";
import {
  listClients, createClient, deleteClient,
  loadClientData, saveClientData,
  type ClientRecord,
} from "./components/api";
import { RotateCcw, ArrowLeft, Loader2, FileSpreadsheet } from "lucide-react";
import "../styles/fonts.css";

const EMPTY_MODULE_DATA = { potential: {}, leads: {}, g2m: {}, kam: {}, reporting: {}, tools: {} };

export default function App() {
  // ========== CLIENT STATE ==========
  const [clients, setClients] = React.useState<ClientRecord[]>([]);
  const [clientsLoading, setClientsLoading] = React.useState(true);
  const [clientsError, setClientsError] = React.useState<string | null>(null);
  const [activeClient, setActiveClient] = React.useState<ClientRecord | null>(null);
  const [dataLoading, setDataLoading] = React.useState(false);

  // ========== CORE STATE ==========
  const [currentView, setView] = React.useState("dashboard");
  const [workshopMode, setWorkshopMode] = React.useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);

  // Module canvas data
  const [moduleData, setModuleData] = React.useState<Record<string, any>>(EMPTY_MODULE_DATA);
  // Question answers
  const [answers, setAnswers] = React.useState<Record<string, any>>({});
  // Evidence tags
  const [evidence, setEvidence] = React.useState<Record<string, EvidenceType>>({});
  // Follow-up flags
  const [followUps, setFollowUps] = React.useState<Record<string, boolean>>({});

  // ========== SAVE STATUS ==========
  const [saveStatus, setSaveStatus] = React.useState<"idle" | "saving" | "saved" | "error">("idle");

  // ========== REFS FOR AUTO-SAVE ==========
  const saveTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestDataRef = React.useRef({ answers, evidence, followUps, moduleData });
  const isInitialLoadRef = React.useRef(true);

  // Keep ref in sync
  React.useEffect(() => {
    latestDataRef.current = { answers, evidence, followUps, moduleData };
  }, [answers, evidence, followUps, moduleData]);

  // ========== LOAD CLIENTS ON MOUNT ==========
  const fetchClients = React.useCallback(async () => {
    setClientsLoading(true);
    setClientsError(null);
    try {
      const list = await listClients();
      setClients(list);
    } catch (err: any) {
      console.error("Failed to load clients:", err);
      setClientsError(err.message || "Failed to load clients");
    } finally {
      setClientsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  // ========== CLIENT SELECTION → LOAD DATA ==========
  const handleSelectClient = React.useCallback(async (client: ClientRecord) => {
    setDataLoading(true);
    try {
      const data = await loadClientData(client.id);
      setAnswers(data.answers || {});
      setEvidence((data.evidence || {}) as Record<string, EvidenceType>);
      setFollowUps(data.followUps || {});
      setModuleData(data.moduleData || { ...EMPTY_MODULE_DATA });
      setActiveClient(client);
      setView("dashboard");
      setSaveStatus("idle");
    } catch (err: any) {
      console.error("Failed to load client data:", err);
      setClientsError(`Failed to load data for ${client.companyName}: ${err.message}`);
    } finally {
      setDataLoading(false);
    }
  }, []);

  // ========== CLIENT CRUD ==========
  const handleCreateClient = React.useCallback(async (data: Record<string, string>) => {
    const client = await createClient(data as any);
    setClients(prev => [client, ...prev]);
    // Auto-select the new client
    await handleSelectClient(client);
  }, [handleSelectClient]);

  const handleDeleteClient = React.useCallback(async (id: string) => {
    await deleteClient(id);
    setClients(prev => prev.filter(c => c.id !== id));
    if (activeClient?.id === id) {
      setActiveClient(null);
    }
  }, [activeClient]);

  const handleBackToClients = React.useCallback(async () => {
    // Force-save before navigating away
    if (activeClient) {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      try {
        await saveClientData(activeClient.id, latestDataRef.current);
      } catch (err) {
        console.error("Final save before exit failed:", err);
      }
    }
    setActiveClient(null);
    setView("dashboard");
    setAnswers({});
    setEvidence({});
    setFollowUps({});
    setModuleData({ ...EMPTY_MODULE_DATA });
    setSaveStatus("idle");
    // Refresh the client list to show updated dates/progress
    fetchClients();
  }, [activeClient, fetchClients]);

  // ========== AUTO-SAVE (debounced) ==========
  // Trigger auto-save on data change (only when a client is active)
  React.useEffect(() => {
    if (!activeClient) return;

    // Skip the initial load trigger
    if (isInitialLoadRef.current) {
      isInitialLoadRef.current = false;
      return;
    }

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

    setSaveStatus("saving");
    saveTimerRef.current = setTimeout(async () => {
      try {
        await saveClientData(activeClient.id, latestDataRef.current);
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus((prev) => prev === "saved" ? "idle" : prev), 2000);
      } catch (err: any) {
        console.error("Auto-save failed:", err);
        setSaveStatus("error");
      }
    }, 1200);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [answers, evidence, followUps, moduleData, activeClient]);

  // Reset initial load flag when client changes
  React.useEffect(() => {
    isInitialLoadRef.current = true;
  }, [activeClient?.id]);

  // ========== UPDATERS ==========
  const updateModuleData = (id: string, val: any) => {
    setModuleData((prev) => ({ ...prev, [id]: val }));
  };
  const onAnswer = (qId: string, val: any) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };
  const onEvidence = (qId: string, val: EvidenceType) => {
    setEvidence((prev) => ({ ...prev, [qId]: val }));
  };
  const onFollowUp = (qId: string, val: boolean) => {
    setFollowUps((prev) => ({ ...prev, [qId]: val }));
  };

  // ========== SCORING ENGINE ==========
  const scores = React.useMemo(() => {
    const axisScores: Record<string, number[]> = {};
    AXES.forEach((a) => (axisScores[a.id] = []));

    Object.entries(QUESTIONS).forEach(([moduleId, questions]) => {
      questions.forEach((q) => {
        if (!q.axis || !q.scored) return;
        const ans = answers[q.id];
        if (ans === undefined || ans === null || ans === "" || ans === "__na__") return;

        let score: number | null = null;

        if (q.type === "scale" && typeof ans === "number") {
          score = ans;
        } else if (q.scoreMap && typeof ans === "string" && q.scoreMap[ans] !== undefined) {
          score = q.scoreMap[ans];
        } else if (q.type === "yesno") {
          score = ans === "Yes" ? 4 : ans === "No" ? 1 : null;
        } else if (q.type === "multi" && Array.isArray(ans)) {
          if (q.scoreMap) {
            const selectedScores = ans
              .filter((a) => q.scoreMap![a] !== undefined)
              .map((a) => q.scoreMap![a]);
            score = selectedScores.length > 0
              ? selectedScores.reduce((a, b) => a + b, 0) / selectedScores.length
              : null;
          } else {
            score = Math.min(ans.length * 0.8, 5);
          }
        } else if (q.type === "numeric" && !isNaN(Number(ans))) {
          score = Math.min(Number(ans) / 20, 5);
        }

        if (score !== null && axisScores[q.axis]) {
          axisScores[q.axis].push(Math.max(1, Math.min(5, score)));
        }
      });
    });

    const result: Record<string, number> = {};
    const baselines: Record<string, number> = {
      potential: 2.8, leads: 2.4, g2m: 2.9, kam_axis: 2.2, reporting: 2.6, tools_axis: 2.7,
    };
    AXES.forEach((a) => {
      const vals = axisScores[a.id];
      if (vals.length === 0) {
        result[a.id] = baselines[a.id] || 2.5;
      } else {
        result[a.id] = vals.reduce((sum, v) => sum + v, 0) / vals.length;
      }
    });
    return result;
  }, [answers]);

  // ========== COMPLETION ==========
  const completion = React.useMemo(() => {
    const result: Record<string, number> = {};
    MODULES.forEach((m) => {
      const qs = QUESTIONS[m.id] || [];
      const filtered = workshopMode ? qs.filter((q) => q.core) : qs;
      if (filtered.length === 0) { result[m.id] = 0; return; }
      const answered = filtered.filter((q) => {
        const a = answers[q.id];
        return a !== undefined && a !== null && a !== "" && (Array.isArray(a) ? a.length > 0 : true);
      }).length;
      result[m.id] = Math.round((answered / filtered.length) * 100);
    });
    return result;
  }, [answers, workshopMode]);

  // ========== CONFIDENCE ==========
  const confidence = React.useMemo(() => {
    const allQuestions = Object.values(QUESTIONS).flat();
    const coreQuestions = allQuestions.filter((q) => q.core);
    if (coreQuestions.length === 0) return 50;
    const answered = coreQuestions.filter((q) => {
      const a = answers[q.id];
      return a !== undefined && a !== null && a !== "";
    }).length;
    const total = coreQuestions.length;
    return Math.round((answered / total) * 100);
  }, [answers]);

  // ========== LEVERS ==========
  const levers = React.useMemo(() => {
    const sorted = AXES.map((a) => ({ ...a, score: scores[a.id] || 1 }))
      .sort((a, b) => a.score - b.score);
    return sorted.slice(0, 5).map((a) => {
      const agent = AGENT_MAP[a.id];
      return `${a.name}: ${agent?.why || "Improvement opportunity detected"}`;
    });
  }, [scores]);

  // ========== USE CASES ==========
  const useCases = React.useMemo(() => {
    const sorted = AXES.map((a) => ({ ...a, score: scores[a.id] || 1 }))
      .sort((a, b) => a.score - b.score);
    return sorted.slice(0, 4).map((a) => AGENT_MAP[a.id]?.name || "Commercial Optimization").filter((v, i, arr) => arr.indexOf(v) === i);
  }, [scores]);

  // ========== FOLLOW-UP COUNT ==========
  const followUpCount = Object.values(followUps).filter(Boolean).length;

  // ========== OVERALL PROGRESS ==========
  const overallPct = React.useMemo(() => {
    const vals = MODULES.map((m) => completion[m.id] || 0);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [completion]);

  // ========== SHARED PROPS ==========
  const moduleProps = {
    answers, onAnswer, evidence, onEvidence,
    followUps, onFollowUp, workshopMode,
  };

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER: CLIENT SELECTOR (no active client)
  // ─────────────────────────────────────────────────────────────────────────
  if (!activeClient) {
    // Show loading overlay if loading a client's data
    return (
      <>
        <ClientSelector
          clients={clients}
          loading={clientsLoading}
          error={clientsError}
          onSelectClient={handleSelectClient}
          onCreateClient={handleCreateClient}
          onDeleteClient={handleDeleteClient}
          onRefresh={fetchClients}
        />
        {dataLoading && (
          <div style={{
            position: "fixed", inset: 0, zIndex: 2000,
            background: "rgba(255,255,255,0.85)", backdropFilter: "blur(4px)",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
          }}>
            <Loader2 size={36} color={C.navy} style={{ animation: "spin 1s linear infinite", marginBottom: 16 }} />
            <div style={{ fontSize: 14, fontWeight: 700, color: C.navy }}>Loading workspace…</div>
            <div style={{ fontSize: 11, color: C.gray500, marginTop: 4 }}>Retrieving diagnostic data</div>
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
          </div>
        )}
      </>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER: WORKSPACE (active client)
  // ─────────────────────────────────────────────────────────────────────────
  const companyName = activeClient.companyName;

  const renderContent = () => {
    switch (currentView) {
      case "dashboard":
        return <Dashboard completion={completion} onNavigate={setView} companyName={companyName} />;
      case "summary":
        return <FinalSummary scores={scores} confidence={confidence} levers={levers} useCases={useCases} followUpCount={followUpCount} completion={completion} answers={answers} onExport={() => exportToExcel(answers, companyName)} onNavigate={setView} />;
      case "potential":
        return <TargetingSegmentation data={moduleData.potential} updateData={(v) => updateModuleData("potential", v)} {...moduleProps} />;
      case "leads":
        return <FunnelDealCycle data={moduleData.leads} updateData={(v) => updateModuleData("leads", v)} {...moduleProps} />;
      case "g2m":
        return <TimeExecution data={moduleData.g2m} updateData={(v) => updateModuleData("g2m", v)} {...moduleProps} />;
      case "kam":
        return <KeyAccountMgmt data={moduleData.kam} updateData={(v) => updateModuleData("kam", v)} potentialData={moduleData.potential} {...moduleProps} />;
      case "reporting":
        return <ReportingCRM data={moduleData.reporting} updateData={(v) => updateModuleData("reporting", v)} {...moduleProps} />;
      case "tools":
        return <ToolsModule data={moduleData.tools} updateData={(v) => updateModuleData("tools", v)} {...moduleProps} />;
      default:
        return <Dashboard completion={completion} onNavigate={setView} companyName={companyName} />;
    }
  };

  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div style={{ minHeight: "100vh", background: C.offW, display: "flex", fontFamily: "'Outfit', sans-serif" }}>
      {/* LEFT SIDEBAR */}
      <Sidebar
        currentView={currentView}
        setView={setView}
        completion={completion}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* MAIN AREA */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* TOP BAR */}
        <div style={{
          height: 64, background: C.white, borderBottom: `1px solid ${C.gray200}`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 28px", position: "sticky", top: 0, zIndex: 10, flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* Back to clients button */}
            <button
              onClick={handleBackToClients}
              title="Back to Client List"
              style={{
                width: 34, height: 34, borderRadius: 8,
                border: `1.5px solid ${C.gray200}`, background: C.white,
                cursor: "pointer", display: "flex", alignItems: "center",
                justifyContent: "center", color: C.gray500,
                flexShrink: 0, transition: "all 0.15s",
              }}
            >
              <ArrowLeft size={14} />
            </button>

            <Logo />
            <div style={{ width: 1, height: 20, background: C.gray200 }} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{
                fontSize: 13, fontWeight: 800, color: C.navy,
                maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {companyName}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 9, color: C.gray400, fontWeight: 700, letterSpacing: 0.5 }}>{today}</span>
                <span style={{ fontSize: 9, color: C.gray400 }}>|</span>
                <span style={{ fontSize: 9, color: C.gold, fontWeight: 700 }}>{overallPct}% complete</span>
                {/* Save indicator */}
                {saveStatus === "saving" && (
                  <>
                    <span style={{ fontSize: 9, color: C.gray400 }}>|</span>
                    <span style={{ fontSize: 8, color: C.gray400, fontWeight: 600, display: "flex", alignItems: "center", gap: 3 }}>
                      <Loader2 size={8} style={{ animation: "spin 1s linear infinite" }} /> Saving…
                    </span>
                  </>
                )}
                {saveStatus === "saved" && (
                  <>
                    <span style={{ fontSize: 9, color: C.gray400 }}>|</span>
                    <span style={{ fontSize: 8, color: C.green, fontWeight: 700 }}>Saved ✓</span>
                  </>
                )}
                {saveStatus === "error" && (
                  <>
                    <span style={{ fontSize: 9, color: C.gray400 }}>|</span>
                    <span style={{ fontSize: 8, color: C.red, fontWeight: 700 }}>Save failed</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={() => {
              setAnswers({}); setEvidence({}); setFollowUps({});
              setModuleData({ potential: {}, leads: {}, g2m: {}, kam: {}, reporting: {}, tools: {} });
              setView("dashboard");
            }} style={{
              display: "flex", alignItems: "center", gap: 6, padding: "6px 14px",
              background: C.white, border: `1.5px solid ${C.gray200}`, borderRadius: 8,
              fontSize: 10, fontWeight: 700, color: C.gray500, cursor: "pointer",
            }}>
              <RotateCcw size={12} /> Reset
            </button>
            <button onClick={() => exportToExcel(answers, companyName)} style={{
              display: "flex", alignItems: "center", gap: 6, padding: "6px 18px",
              background: C.navy, border: "none", borderRadius: 8,
              fontSize: 10, fontWeight: 800, color: C.gold, cursor: "pointer",
            }}>
              <FileSpreadsheet size={12} /> Export to Excel
            </button>
          </div>
        </div>

        {/* MAIN CANVAS */}
        <main style={{
          padding: currentView === "dashboard" ? "32px 40px" : "32px 44px",
          maxWidth: 960, margin: "0 auto", width: "100%", flex: 1,
        }}>
          {renderContent()}
        </main>
      </div>

      {/* Global CSS animation */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        * { box-sizing: border-box; }
        input[type="range"] { height: 6px; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${C.gray200}; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: ${C.gray300}; }
      `}</style>
    </div>
  );
}