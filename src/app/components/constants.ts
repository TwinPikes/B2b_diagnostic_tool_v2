// ========== DESIGN TOKENS ==========
export const C = {
  navy: "#1F1E45",
  navy2: "#2D3A6B",
  gold: "#C2A34E",
  goldL: "#F0E8CB",
  goldM: "#B59240",
  white: "#FFFFFF",
  offW: "#F8F7F4",
  gray50: "#F9FAFB",
  gray100: "#F3F4F6",
  gray200: "#E5E7EB",
  gray300: "#D1D5DB",
  gray400: "#9CA3AF",
  gray500: "#6B7280",
  gray700: "#374151",
  red: "#DC2626",
  green: "#059669",
  blue: "#2563EB",
  purple: "#7C3AED",
  blueGrey: "#607D8B",
};

// ========== MODULE DEFINITIONS ==========
export interface ModuleDef {
  id: string;
  name: string;
  icon: string;
  sub: string;
  time: string;
  coreQCount: number;
  fullQCount: number;
}

export const MODULES: ModuleDef[] = [
  { id: "potential",  name: "Potential Definition & Segmentation",  icon: "Target",    sub: "Segmentation methodology, design, potential, growth levers & guardrails", time: "4-6 min", coreQCount: 9, fullQCount: 9 },
  { id: "leads",      name: "New Leads Generation",                 icon: "Filter",    sub: "Lead contribution, sources, targeting, conversion & governance",          time: "6-8 min", coreQCount: 17, fullQCount: 17 },
  { id: "g2m",        name: "G2M Efficiency & Activation",          icon: "Zap",       sub: "Execution predictability, pipeline, activity, activation & approvals",    time: "4-6 min", coreQCount: 14, fullQCount: 14 },
  { id: "kam",        name: "KAM Excellence",                       icon: "Crown",     sub: "Growth baseline, opportunity mapping, account governance & CRM linkage",  time: "6-8 min", coreQCount: 20, fullQCount: 20 },
  { id: "reporting",  name: "Reporting, Governance & People",       icon: "BarChart3", sub: "Operating rhythm, KPI architecture, people capabilities & knowledge systems", time: "15-18 min", coreQCount: 11, fullQCount: 11 },
  { id: "tools",      name: "Tools",                                icon: "Wrench",    sub: "CRM effectiveness, adoption, and commercial automation / AI maturity",       time: "8-10 min", coreQCount: 5,  fullQCount: 5 },
];

// ========== SAM AXES ==========
export interface SAMAxis {
  id: string;
  num: number;
  name: string;
  color: string;
  shortName: string;
}

export const AXES: SAMAxis[] = [
  { id: "potential",  num: 1, name: "Potential Definition & Segmentation", color: "#2D5FA3", shortName: "Potential" },
  { id: "leads",      num: 2, name: "New Leads Generation",                color: "#3D7A60", shortName: "Leads" },
  { id: "g2m",        num: 3, name: "G2M Efficiency & Activation",         color: "#607D8B", shortName: "G2M" },
  { id: "kam_axis",   num: 4, name: "KAM Excellence",                      color: "#C2A34E", shortName: "KAM" },
  { id: "reporting",   num: 5, name: "Reporting, Governance & People",      color: "#6B4FA3", shortName: "Report & Gov" },
  { id: "tools_axis",  num: 6, name: "Tools",                               color: "#2D5FA3", shortName: "Tools" },
];

export const MATURITY = [
  { max: 1.5, label: "Foundational",  color: "#DC2626", bg: "#FEF2F2", border: "#FECACA" },
  { max: 2.5, label: "Developing",    color: "#D97706", bg: "#FFFBEB", border: "#FDE68A" },
  { max: 3.5, label: "Scaling",       color: "#CA8A04", bg: "#FEFCE8", border: "#FEF08A" },
  { max: 4.2, label: "Advanced",      color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0" },
  { max: 5.0, label: "Best-in-class", color: "#0D9488", bg: "#F0FDFA", border: "#99F6E4" },
];

export const getMaturity = (s: number) => MATURITY.find((m) => s <= m.max) || MATURITY[4];

export const BENCHMARK = [3.2, 2.8, 3.0, 2.8, 2.9, 2.7];

export const AGENT_MAP: Record<string, { name: string; why: string }> = {
  potential:  { name: "KA Insight Agent",           why: "Automates segmentation & whitespace discovery at scale" },
  leads:      { name: "New Leads Generation Agent", why: "Scales prospect discovery and automated scoring" },
  g2m:        { name: "Proposal Factory Agent",     why: "Standardizes and accelerates the full commercial motion" },
  kam_axis:   { name: "KA Insight Agent",           why: "Drives structured account planning & expansion actions" },
  reporting:   { name: "Back Office Automation",     why: "Embeds accountability and discipline in daily workflows" },
  tools_axis:  { name: "CRM & AI Optimization",     why: "Maximizes technology ROI and commercial automation" },
};

// ========== QUESTION TYPES ==========
export type QuestionType = "single" | "multi" | "numeric" | "text" | "scale" | "yesno" | "ranking" | "select" | "goal" | "dual_numeric" | "numeric_text" | "source_breakdown";

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  options?: string[];
  axis?: string;
  scored?: boolean;
  core: boolean;
  group?: string;
  helper?: string;
  scoreMap?: Record<string, number>;
  // Conditional visibility
  showIf?: { qId: string; values: string[] };
  // Numeric comparison visibility — show this question when answers[q1Id] op answers[q2Id]
  numericCompare?: { q1Id: string; q2Id: string; op: "gt" | "lt" | "gte" | "lte" };
  // Vertical icon layout for multi questions
  displayStyle?: "vertical-icons" | "maturity-levels";
  optionEmoji?: Record<string, string>;
  // Weighted multi — adds priority selector per selected item
  weighted?: boolean;
  // yesno with no N/A + inline text expansion
  noNa?: boolean;
  expandOnYes?: boolean;
  // ── KAM scorecard/matrix integration ──
  // Which KAM capability area this question feeds into (matches KAM_AREAS[].id)
  kamArea?: string;
  // Short label shown in the "How Scores are Calculated" panel
  shortLabel?: string;
  // Custom labels for "goal" type: pctLabel for the numeric field, textLabel for the free-text field
  goalLabels?: { pctLabel?: string; textLabel?: string };
  // Extra numeric % input for numeric_text type (informational, no scoring)
  extraNumericLabel?: string;
}

export type EvidenceType = "self" | "crm" | "doc" | null;

// ========== QUESTION BANKS (per module) ==========
export const QUESTIONS: Record<string, Question[]> = {

  // ── 1. POTENTIAL DEFINITION & SEGMENTATION (9 questions) ──────────────────
  // SCORING: All single choice, Option1=1, Option2=2, Option3=3, Option4=4
  potential: [
    // ── SEGMENTATION METHODOLOGY & REFRESH ─────────────────────────────────
    { id: "pd1", text: "Do you have a defined and regularly updated segmentation methodology that reflects your business challenges and differentiates the go-to-market by channel/segment?", type: "single", displayStyle: "maturity-levels", core: true, group: "Segmentation Methodology & Refresh", axis: "potential", scored: true, options: ["No — segmentation is informal/ad hoc; no common methodology", "Basic — segmentation exists but is static or not aligned to GTM/channel differences", "Defined — methodology is defined, updated periodically, and drives different approaches by segment/channel", "Embedded — refreshed on a clear cadence (or trigger-based) and used systematically for coverage, priorities, and commercial rules across channels"], scoreMap: { "No — segmentation is informal/ad hoc; no common methodology": 1, "Basic — segmentation exists but is static or not aligned to GTM/channel differences": 2, "Defined — methodology is defined, updated periodically, and drives different approaches by segment/channel": 3, "Embedded — refreshed on a clear cadence (or trigger-based) and used systematically for coverage, priorities, and commercial rules across channels": 4 } },
    { id: "pd2", text: "How often is the segmentation model reviewed and recalibrated based on performance and market changes?", type: "single", core: true, group: "Segmentation Methodology & Refresh", axis: "potential", scored: true, options: ["Never / only when issues arise", "Occasionally (ad hoc)", "At least annually (planning cycle)", "Quarterly or trigger-based (systematic refresh cadence)"], scoreMap: { "Never / only when issues arise": 1, "Occasionally (ad hoc)": 2, "At least annually (planning cycle)": 3, "Quarterly or trigger-based (systematic refresh cadence)": 4 } },

    // ── SEGMENTATION ACTIONABILITY ──────────────────────────────────────────
    { id: "pd3", text: "Is the segmentation actively used to differentiate service levels and resource allocation (coverage model) across the customer base?", type: "single", core: true, group: "Segmentation Actionability", axis: "potential", scored: true, options: ["No differentiation", "Defined but ignored", "Partially applied (varies by region/team)", "Fully integrated (coverage, capacity, service levels aligned to segments)"], scoreMap: { "No differentiation": 1, "Defined but ignored": 2, "Partially applied (varies by region/team)": 3, "Fully integrated (coverage, capacity, service levels aligned to segments)": 4 } },
    { id: "pd4", text: "Are accounts assigned and managed based on segmentation (clear ownership rules and stable portfolios)?", type: "single", core: true, group: "Segmentation Actionability", axis: "potential", scored: true, options: ["No — assignments are historical/personal; frequent exceptions", "Partial — rules exist but many exceptions; unstable portfolios", "Defined — assignment rules used for main segments; periodic rebalancing", "Managed — rule-based assignment + capacity management; rebalanced based on segment performance/potential"], scoreMap: { "No — assignments are historical/personal; frequent exceptions": 1, "Partial — rules exist but many exceptions; unstable portfolios": 2, "Defined — assignment rules used for main segments; periodic rebalancing": 3, "Managed — rule-based assignment + capacity management; rebalanced based on segment performance/potential": 4 } },
    { id: "pd5", text: "Are there commercial guardrails linked to segmentation (e.g., discount/margin limits, approval workflows, standard terms) that govern exceptions?", type: "single", core: true, group: "Segmentation Actionability", axis: "potential", scored: true, options: ["No guardrails; case-by-case decisions", "Guardrails exist but not used to govern decisions", "Applied for main segments/products; exceptions tracked inconsistently", "Operationalized — enforced via workflow/approvals with override reporting and continuous improvement"], scoreMap: { "No guardrails; case-by-case decisions": 1, "Guardrails exist but not used to govern decisions": 2, "Applied for main segments/products; exceptions tracked inconsistently": 3, "Operationalized — enforced via workflow/approvals with override reporting and continuous improvement": 4 } },

    // ── POTENTIAL & WHITESPACE ──────────────────────────────────────────────
    { id: "pd6", text: "Do you quantify customer potential (wallet) by account and/or segment to identify whitespace opportunities?", type: "single", core: true, group: "Potential & Whitespace", axis: "potential", scored: true, options: ["No — only sales history is used", "High-level estimates for some areas/accounts", "Systematic for priority segments/accounts (80/20)", "Systematic + used for planning, target setting, and share-of-wallet tracking"], scoreMap: { "No — only sales history is used": 1, "High-level estimates for some areas/accounts": 2, "Systematic for priority segments/accounts (80/20)": 3, "Systematic + used for planning, target setting, and share-of-wallet tracking": 4 } },
    { id: "pd7", text: "Is opportunity sizing structured by category/solution (e.g., spend map, install base), not just a generic 'more sales' view?", type: "single", core: true, group: "Potential & Whitespace", axis: "potential", scored: true, options: ["No — generic opportunity view only", "Some manual mapping in a few cases", "Structured sizing for key categories/segments (repeatable approach)", "Structured across segments + embedded in pipeline/account planning and reviews"], scoreMap: { "No — generic opportunity view only": 1, "Some manual mapping in a few cases": 2, "Structured sizing for key categories/segments (repeatable approach)": 3, "Structured across segments + embedded in pipeline/account planning and reviews": 4 } },
    { id: "pd8", text: "Do you have a structured way to monitor competitors and market dynamics (e.g., positioning, pricing moves, offerings)?", type: "single", displayStyle: "maturity-levels", core: true, group: "Potential & Whitespace", axis: "potential", scored: true, options: ["No — competitor knowledge is anecdotal; not captured or shared", "Basic — informal tracking by individuals; insights not systematically used", "Structured — regular competitive insights (sources + owners) used to inform segment priorities and messaging", "Embedded — competitive intelligence is governed (cadence + repository) and drives updates to segmentation, plays, and commercial guardrails"], scoreMap: { "No — competitor knowledge is anecdotal; not captured or shared": 1, "Basic — informal tracking by individuals; insights not systematically used": 2, "Structured — regular competitive insights (sources + owners) used to inform segment priorities and messaging": 3, "Embedded — competitive intelligence is governed (cadence + repository) and drives updates to segmentation, plays, and commercial guardrails": 4 } },

    // ── DATA QUALITY & SINGLE VIEW ─────────────────────────────────────────
    { id: "pd9", text: "Do you have the minimum data quality needed to segment and size potential consistently (e.g., industry, size, group, contacts, installed base, products, revenue, margin)?", type: "single", core: true, group: "Data Quality & Single View", axis: "potential", scored: true, options: ["Data incomplete/inconsistent; not reliable", "Basic data exists but gaps common; no clear ownership", "Data standards + ownership exist; quality monitored periodically", "Data standards + monitoring + correction loops; consistent across BUs/channels"], scoreMap: { "Data incomplete/inconsistent; not reliable": 1, "Basic data exists but gaps common; no clear ownership": 2, "Data standards + ownership exist; quality monitored periodically": 3, "Data standards + monitoring + correction loops; consistent across BUs/channels": 4 } },
  ],

  // ── 3. NEW LEADS GENERATION (17 questions) ─────────────────────────────────
  leads: [
    // ── OVERVIEW — LEAD CONTRIBUTION & AMBITION ────────────────────────────
    { id: "nl1", text: "What % of total revenue comes from NEW customers acquired in the last 12 months?", type: "numeric", core: true, group: "Overview — Lead Contribution & Ambition" },
    { id: "nl2", text: "How does the revenue coming from new business compare to your existing customer base in terms of average ticket size?", type: "single", core: true, group: "Overview — Lead Contribution & Ambition", options: ["New business brings a lower average ticket than the existing base", "New business is broadly in line with the existing base average ticket", "New business brings a higher average ticket than the existing base"], scoreMap: { "New business brings a lower average ticket than the existing base": 1, "New business is broadly in line with the existing base average ticket": 2, "New business brings a higher average ticket than the existing base": 3 } },
    { id: "nl3", text: "What are your targets for new business for the next 12 months?", type: "numeric_text", core: true, group: "Overview — Lead Contribution & Ambition", goalLabels: { pctLabel: "# of New Clients", textLabel: "Key assumptions or context" }, extraNumericLabel: "Revenue % from New Business" },
    { id: "nl4", text: "Which are the main sources of lead generation? Provide an estimated % breakdown of new leads generation.", type: "source_breakdown", core: true, group: "Overview — Lead Contribution & Ambition", helper: "Add each source (e.g. web inbound, B&M inbound, outbound, SEO, trade fairs, referrals…) and its estimated % share." },
    { id: "nl5", text: "Compared to what you believe is achievable in your market, how ambitious is the current contribution from New Leads?", type: "single", core: true, group: "Overview — Lead Contribution & Ambition", options: ["Far below my expectations (too low)", "Slightly below my expectations", "In line with my expectations", "Above my expectations"], scoreMap: { "Far below my expectations (too low)": 1, "Slightly below my expectations": 2, "In line with my expectations": 3, "Above my expectations": 4 } },
    // ── LEAD SOURCES & TARGETING ───────────────────────────────────────────
    { id: "nl6", text: "How structured and 'always-on' is your New Lead generation engine (across the main sources)?", type: "single", displayStyle: "maturity-levels", core: true, group: "Lead Sources & Targeting", axis: "leads", scored: true, options: ["Ad hoc / episodic; no repeatable programs, limited measurement", "Some campaigns exist, but not standardized; results not consistently tracked", "Standard programs exist for key segments/sources; targets and basic KPIs tracked", "Always-on, integrated engine; continuous optimization (tests), clear owners, targets and ROI/KPIs used to reallocate effort"], scoreMap: { "Ad hoc / episodic; no repeatable programs, limited measurement": 1, "Some campaigns exist, but not standardized; results not consistently tracked": 2, "Standard programs exist for key segments/sources; targets and basic KPIs tracked": 3, "Always-on, integrated engine; continuous optimization (tests), clear owners, targets and ROI/KPIs used to reallocate effort": 4 } },
    { id: "nl7", text: "Is there a clear ICP definition for lead generation (who to target, what to exclude), shared by Marketing and Sales?", type: "single", core: true, group: "Lead Sources & Targeting", axis: "leads", scored: true, options: ["No ICP / target broad", "ICP exists but not operational (not used in campaigns/SDR)", "ICP operational for main segments, applied inconsistently", "ICP operational + refreshed periodically + used to prioritize channels and messaging"], scoreMap: { "No ICP / target broad": 1, "ICP exists but not operational (not used in campaigns/SDR)": 2, "ICP operational for main segments, applied inconsistently": 3, "ICP operational + refreshed periodically + used to prioritize channels and messaging": 4 } },
    { id: "nl8", text: "Do you have a standardized lead scoring / qualification model to assess New Leads (fit + intent) and decide if they are worth Sales follow-up?", type: "single", core: true, group: "Lead Sources & Targeting", axis: "leads", scored: true, options: ["No — No scoring/qualification model; decisions are ad hoc", "Partial — Basic criteria exist, but not consistently applied", "Defined — Clear criteria and thresholds defined and used for main segments/channels", "Operationalized — Implemented in CRM/marketing automation; regularly reviewed using conversion data"], scoreMap: { "No — No scoring/qualification model; decisions are ad hoc": 1, "Partial — Basic criteria exist, but not consistently applied": 2, "Defined — Clear criteria and thresholds defined and used for main segments/channels": 3, "Operationalized — Implemented in CRM/marketing automation; regularly reviewed using conversion data": 4 } },
    { id: "nl9", text: "Do you have clear routing rules to assign qualified New Leads to the right channel (e.g., SDR, AE, Partner), with defined SLAs and tracking?", type: "single", core: true, group: "Lead Sources & Targeting", axis: "leads", scored: true, options: ["No — Routing is manual/ad hoc; ownership unclear", "Partial — Some routing rules exist, but exceptions frequent and SLAs not enforced", "Defined — Routing rules + SLAs exist for main segments; compliance varies", "Operationalized — Automated routing + SLAs enforced; acceptance/rejection reasons tracked"], scoreMap: { "No — Routing is manual/ad hoc; ownership unclear": 1, "Partial — Some routing rules exist, but exceptions frequent and SLAs not enforced": 2, "Defined — Routing rules + SLAs exist for main segments; compliance varies": 3, "Operationalized — Automated routing + SLAs enforced; acceptance/rejection reasons tracked": 4 } },
    { id: "nl10", text: "Once a New Lead is routed, how consistent and fast is the follow-up (speed-to-lead + standard cadence)?", type: "single", core: true, group: "Lead Sources & Targeting", axis: "leads", scored: true, options: ["Ad hoc; response times not measured", "Basic follow-up; inconsistent by rep/channel", "Standard cadences for main segments; response times measured", "Enforced & optimized — cadences + SLAs enforced; response times monitored; QA/coaching to improve"], scoreMap: { "Ad hoc; response times not measured": 1, "Basic follow-up; inconsistent by rep/channel": 2, "Standard cadences for main segments; response times measured": 3, "Enforced & optimized — cadences + SLAs enforced; response times monitored; QA/coaching to improve": 4 } },
    { id: "nl11", text: "Do you have adequate capacity and role clarity for lead generation (BDR/SDR vs AE/KAM), aligned with targets?", type: "single", core: true, group: "Lead Sources & Targeting", axis: "leads", scored: true, options: ["No dedicated capacity", "Some capacity, unclear ownership or unstable coverage", "Capacity defined", "Dedicated & managed — dedicated BDR/SDR capacity for priority segments"], scoreMap: { "No dedicated capacity": 1, "Some capacity, unclear ownership or unstable coverage": 2, "Capacity defined": 3, "Dedicated & managed — dedicated BDR/SDR capacity for priority segments": 4 } },
    // ── CONVERSION & FUNNEL VISIBILITY ─────────────────────────────────────
    { id: "nl12", text: "Is the lead-to-meeting-to-opportunity funnel measured by stage with clear conversion KPIs?", type: "single", core: true, group: "Conversion & Funnel Visibility", axis: "leads", scored: true, options: ["Not measured", "Measured partially (some stages or channels)", "Measured end-to-end; reporting irregular", "Measured end-to-end + used in governance to improve conversion (by segment/channel)"], scoreMap: { "Not measured": 1, "Measured partially (some stages or channels)": 2, "Measured end-to-end; reporting irregular": 3, "Measured end-to-end + used in governance to improve conversion (by segment/channel)": 4 } },
    { id: "nl13", text: "Do you have a structured feedback loop on lead quality (accept/reject reasons and outcomes) that is used to improve targeting and messaging?", type: "single", core: true, group: "Conversion & Funnel Visibility", axis: "leads", scored: true, options: ["Not captured", "Captured inconsistently (free text)", "Standard reasons captured; analysis occasional", "Standard reasons + recurring analysis and actions (campaign adjustments, list hygiene, messaging tests)"], scoreMap: { "Not captured": 1, "Captured inconsistently (free text)": 2, "Standard reasons captured; analysis occasional": 3, "Standard reasons + recurring analysis and actions (campaign adjustments, list hygiene, messaging tests)": 4 } },
    // ── GOVERNANCE, ENABLEMENT & ASSETS ────────────────────────────────────
    { id: "nl14", text: "Is there a recurring governance cadence for lead generation performance (weekly/monthly), with owners and actions tracked to closure?", type: "single", core: true, group: "Governance, Enablement & Assets", axis: "leads", scored: true, options: ["No cadence", "Informal cadence; no action tracking", "Structured cadence with basic scorecard", "Operating system: scorecard + action log + experimentation backlog + resource decisions"], scoreMap: { "No cadence": 1, "Informal cadence; no action tracking": 2, "Structured cadence with basic scorecard": 3, "Operating system: scorecard + action log + experimentation backlog + resource decisions": 4 } },
    { id: "nl15", text: "Are there reusable enablement assets for lead generation (value proposition, talk tracks, objection handling, email templates) and are they used?", type: "single", core: true, group: "Governance, Enablement & Assets", axis: "leads", scored: true, options: ["No assets", "Assets exist but not used", "Used for some segments/campaigns", "Standardized library + usage tracked + continuous improvement (A/B testing insights)"], scoreMap: { "No assets": 1, "Assets exist but not used": 2, "Used for some segments/campaigns": 3, "Standardized library + usage tracked + continuous improvement (A/B testing insights)": 4 } },
    { id: "nl16", text: "Are incentives, related to new leads generation and conversion, aligned between Marketing & Sales?", type: "single", core: true, group: "Governance, Enablement & Assets", axis: "leads", scored: true, options: ["No alignment (siloed), with no shared KPIs", "Partial alignment based on volume", "Alignment on basic shared funnel metrics", "Fully integrated growth incentives"], scoreMap: { "No alignment (siloed), with no shared KPIs": 1, "Partial alignment based on volume": 2, "Alignment on basic shared funnel metrics": 3, "Fully integrated growth incentives": 4 } },
    // ── TOOLS & DATA ──────────────────────────────────────────────────────
    { id: "nl17", text: "What is the level of automation in the new leads generation and conversion processes?", type: "single", displayStyle: "maturity-levels", core: true, group: "Tools & Data", axis: "leads", scored: true, options: ["Completely manual: email & Excel", "Lead capture basic tools used, not related to CRM", "Integrated CRM, marketing automation & dashboards", "Complete End-2-End automation from Lead Generation, through Scoring, Routing, results tracking and AI learning model"], scoreMap: { "Completely manual: email & Excel": 1, "Lead capture basic tools used, not related to CRM": 2, "Integrated CRM, marketing automation & dashboards": 3, "Complete End-2-End automation from Lead Generation, through Scoring, Routing, results tracking and AI learning model": 4 } },
  ],

  // ── 4. G2M EFFICIENCY & ACTIVATION (15 questions) ───────────────────────
  g2m: [
    // ── PIPELINE & FORECAST ──────────────────────────────────────────────
    { id: "gm1", text: "How predictable is sales performance versus budget/forecast?", type: "single", displayStyle: "maturity-levels", core: true, group: "Pipeline & Forecast", axis: "g2m", scored: true, options: ["Low predictability — frequent surprises; outcomes hard to anticipate", "Some predictability — big swings; causes understood only after the fact", "Generally predictable — deviations explainable; corrective actions exist", "Highly predictable — early indicators drive timely actions and resource shifts"], scoreMap: { "Low predictability — frequent surprises; outcomes hard to anticipate": 1, "Some predictability — big swings; causes understood only after the fact": 2, "Generally predictable — deviations explainable; corrective actions exist": 3, "Highly predictable — early indicators drive timely actions and resource shifts": 4 } },
    { id: "gm2", text: "Is pipeline coverage managed proactively (not just reported), with clear expectations by team/role?", type: "single", core: true, group: "Pipeline & Forecast", axis: "g2m", scored: true, options: ["Not managed; pipeline is a list", "Reviewed but weak actions", "Managed with targets; actions taken sometimes", "Managed as an operating system; actions tracked to closure"], scoreMap: { "Not managed; pipeline is a list": 1, "Reviewed but weak actions": 2, "Managed with targets; actions taken sometimes": 3, "Managed as an operating system; actions tracked to closure": 4 } },
    { id: "gm3", text: "Are opportunity qualification standards clear and used to prioritize effort (what counts as a must-win deal)?", type: "single", core: true, group: "Pipeline & Forecast", axis: "g2m", scored: true, options: ["No standards", "Informal / manager-dependent", "Defined and applied in most cases", "Embedded; disqualification reasons tracked and improved"], scoreMap: { "No standards": 1, "Informal / manager-dependent": 2, "Defined and applied in most cases": 3, "Embedded; disqualification reasons tracked and improved": 4 } },
    { id: "gm4", text: "Do you have a structured budgeting & forecasting process that is reliable enough to drive decisions (resources, escalation, activation), not just reporting?", type: "single", core: true, group: "Pipeline & Forecast", axis: "g2m", scored: true, options: ["No structured process; forecasts mostly 'gut feel'", "Basic process exists; accuracy and use vary widely", "Structured process with regular reviews; reasonably reliable", "Robust process; reliable forecasts drive proactive decisions and resource shifts"], scoreMap: { "No structured process; forecasts mostly 'gut feel'": 1, "Basic process exists; accuracy and use vary widely": 2, "Structured process with regular reviews; reasonably reliable": 3, "Robust process; reliable forecasts drive proactive decisions and resource shifts": 4 } },
    { id: "gm5", text: "How are opportunities managed as they progress (or stall) through the opportunity pipeline stages?", type: "single", core: true, group: "Pipeline & Forecast", axis: "g2m", scored: true, options: ["Manual, no rules: Opportunity stages are updated manually with no formal criteria; deals can move forward or backward without clear guidelines", "Rules exist, weak enforcement: Stage criteria are defined, but enforcement is inconsistent and most updates remain manual (low automation)", "Rule-based automation (CRM-driven): Stage progression is guided by strict, CRM-based rules/signals, supported by predefined (static) opportunity alerts", "Fully automated (predictive): Stage progression is supported by predictive analytics and AI deal scoring, with proactive alerts and recommendations (high automation)"], scoreMap: { "Manual, no rules: Opportunity stages are updated manually with no formal criteria; deals can move forward or backward without clear guidelines": 1, "Rules exist, weak enforcement: Stage criteria are defined, but enforcement is inconsistent and most updates remain manual (low automation)": 2, "Rule-based automation (CRM-driven): Stage progression is guided by strict, CRM-based rules/signals, supported by predefined (static) opportunity alerts": 3, "Fully automated (predictive): Stage progression is supported by predictive analytics and AI deal scoring, with proactive alerts and recommendations (high automation)": 4 } },
    // ── ACTIVITY MANAGEMENT ──────────────────────────────────────────────
    { id: "gm6", text: "Is sales capacity (headcount + roles + skills) sized and allocated to match the growth ambition and customer potential across segments/channels?", type: "single", displayStyle: "maturity-levels", core: true, group: "Activity Management", axis: "g2m", scored: true, options: ["No — capacity is historical; skill gaps unmanaged", "Partial — sizing discussed ad hoc; gaps known but not addressed", "Defined — capacity model exists; key skill gaps addressed for main teams", "Managed — capacity and skills actively planned and rebalanced; productivity benchmarks used"], scoreMap: { "No — capacity is historical; skill gaps unmanaged": 1, "Partial — sizing discussed ad hoc; gaps known but not addressed": 2, "Defined — capacity model exists; key skill gaps addressed for main teams": 3, "Managed — capacity and skills actively planned and rebalanced; productivity benchmarks used": 4 } },
    { id: "gm7", text: "Do you have clear visibility on sales activity levels and productivity (by role/team/segment)?", type: "single", core: true, group: "Activity Management", axis: "g2m", scored: true, options: ["No — activity/productivity not measured or not trusted", "Partial — basic metrics exist, but incomplete/inconsistent", "Defined — clear visibility by role/team; reporting used periodically", "Managed — visibility is used in execution reviews and drives actions (coaching/process/tool changes)"], scoreMap: { "No — activity/productivity not measured or not trusted": 1, "Partial — basic metrics exist, but incomplete/inconsistent": 2, "Defined — clear visibility by role/team; reporting used periodically": 3, "Managed — visibility is used in execution reviews and drives actions (coaching/process/tool changes)": 4 } },
    { id: "gm8", text: "Do you believe there is meaningful 'firepower' to unlock with the current team (i.e., increase selling capacity without adding headcount), and is it actively pursued?", type: "single", core: true, group: "Activity Management", axis: "g2m", scored: true, options: ["No / unknown — not assessed or no clear opportunities identified", "Hypothesized — believed to exist, but not quantified or acted on consistently", "Identified — specific levers identified (time allocation, admin load, meeting load, conversion), actions planned", "Actively managed — levers executed with ownership; gains tracked (time saved, productivity uplift, conversion improvement)"], scoreMap: { "No / unknown — not assessed or no clear opportunities identified": 1, "Hypothesized — believed to exist, but not quantified or acted on consistently": 2, "Identified — specific levers identified (time allocation, admin load, meeting load, conversion), actions planned": 3, "Actively managed — levers executed with ownership; gains tracked (time saved, productivity uplift, conversion improvement)": 4 } },
    { id: "gm9", text: "Do you believe there is significant productivity upside (i.e., with better ways of working, automatization… you could sustain the same sales output with fewer people)?", type: "single", core: true, group: "Activity Management", axis: "g2m", scored: true, options: ["We suspect there is productivity upside, but we haven't measured it", "Partial — some metrics exist, but no consistent baseline or method to quantify potential", "Defined — baseline and key drivers identified; improvement opportunities quantified", "Managed — productivity is actively managed with a program"], scoreMap: { "We suspect there is productivity upside, but we haven't measured it": 1, "Partial — some metrics exist, but no consistent baseline or method to quantify potential": 2, "Defined — baseline and key drivers identified; improvement opportunities quantified": 3, "Managed — productivity is actively managed with a program": 4 } },
    // ── ACTIVATION ───────────────────────────────────────────────────────
    { id: "gm10", text: "For your priority segments/channels, do you have a defined commercial approach (value proposition, offer, and recommended sales steps) that is used consistently?", type: "single", core: true, group: "Activation", axis: "g2m", scored: true, options: ["No — approach varies by rep/team; not standardized", "Partial — some guidelines exist, but adoption is inconsistent", "Defined — defined approach for main segments/channels; used in most cases", "Embedded — approach is embedded in enablement/coaching and reviewed/updated based on results"], scoreMap: { "No — approach varies by rep/team; not standardized": 1, "Partial — some guidelines exist, but adoption is inconsistent": 2, "Defined — defined approach for main segments/channels; used in most cases": 3, "Embedded — approach is embedded in enablement/coaching and reviewed/updated based on results": 4 } },
    { id: "gm11", text: "When you launch campaigns/initiatives, is activation coordinated end-to-end (Marketing → Sales/Channel) with measurement and feedback?", type: "single", core: true, group: "Activation", axis: "g2m", scored: true, options: ["Ad hoc handoffs", "Some coordination; limited measurement", "Clear activation process; measured", "Closed-loop: feedback improves targeting/messaging and reallocates effort"], scoreMap: { "Ad hoc handoffs": 1, "Some coordination; limited measurement": 2, "Clear activation process; measured": 3, "Closed-loop: feedback improves targeting/messaging and reallocates effort": 4 } },
    { id: "gm12", text: "Are roles and rules of engagement clear across channels including conflict management?", type: "single", core: true, group: "Activation", axis: "g2m", scored: true, options: ["Unclear roles; frequent friction", "Basic rules; inconsistent application", "Defined for main channels; conflicts handled case-by-case", "Governed; conflicts tracked and reduced over time"], scoreMap: { "Unclear roles; frequent friction": 1, "Basic rules; inconsistent application": 2, "Defined for main channels; conflicts handled case-by-case": 3, "Governed; conflicts tracked and reduced over time": 4 } },
    { id: "gm13", text: "Are growth levers defined and prioritized per segment (e.g., land, expand, cross-sell, win-back, renewals) with clear focus areas?", type: "single", core: true, group: "Activation", axis: "g2m", scored: true, options: ["No — generic growth approach", "Some levers defined, not prioritized", "Levers prioritized per segment and communicated", "Levers prioritized + translated into plays/campaigns with owners and KPIs"], scoreMap: { "No — generic growth approach": 1, "Some levers defined, not prioritized": 2, "Levers prioritized per segment and communicated": 3, "Levers prioritized + translated into plays/campaigns with owners and KPIs": 4 } },
    // ── EXECUTION & REPORTING ────────────────────────────────────────────
    { id: "gm14", text: "Are commercial approvals (pricing/discount exceptions) predictable and fast enough to support execution?", type: "single", core: true, group: "Execution & Reporting", axis: "g2m", scored: true, options: ["Slow/unpredictable; blocks deals", "Some guardrails; inconsistent process", "Defined process; turnaround monitored", "Operationalized workflow; overrides analyzed and improved"], scoreMap: { "Slow/unpredictable; blocks deals": 1, "Some guardrails; inconsistent process": 2, "Defined process; turnaround monitored": 3, "Operationalized workflow; overrides analyzed and improved": 4 } },
    { id: "gm15", text: "Are tools/reporting sufficiently adopted to run execution governance (CRM hygiene + dashboards used in reviews)?", type: "single", core: true, group: "Execution & Reporting", axis: "g2m", scored: true, options: ["Low trust / manual reporting", "Basic adoption; workarounds common", "Good adoption; dashboards used regularly", "High adoption; dashboards drive decisions"], scoreMap: { "Low trust / manual reporting": 1, "Basic adoption; workarounds common": 2, "Good adoption; dashboards used regularly": 3, "High adoption; dashboards drive decisions": 4 } },
  ],

  // ── 5. KAM EXCELLENCE (20 questions) ──────────────────────────────────────
  // SCORING RULES:
  //   Single-choice: Option1 = 1, Option2 = 2, Option3 = 3, Option4 = 4 (max 4.0)
  //   Multi-select:  avg of selected option scores (round to 1 dec.)
  //   Numeric (%):   no scoring — raw value passes to canvas/summary
  //   Goal (% + text): no scoring — both values pass to canvas/summary
  // ─────────────────────────────────────────────────────────────────────────
  kam: [

    // ── OVERVIEW — GROWTH DYNAMICS ──────────────────────────────────────────
    { id: "kam1", text: "What % of total revenue currently comes from key accounts?", type: "numeric", core: true, group: "Overview — Growth Dynamics", helper: "Auto-populated from the Potential Definition & Segmentation canvas (Key Accounts % Revenue). You can override manually." },
    { id: "kam2", text: "What is the realized annual revenue growth rate for key accounts (Last 12 Months)?", type: "dual_numeric", core: true, group: "Overview — Growth Dynamics", goalLabels: { pctLabel: "Key accounts growth rate (Last 12 Months)", textLabel: "All accounts growth rate (Last 12 Months)" }, helper: "Enter both rates as percentages (e.g., 12 for 12%). This enables comparison between key accounts and the broader portfolio." },
    { id: "kam3", text: "What annual growth rate do you expect / target for key accounts this year?", type: "numeric", core: true, group: "Overview — Growth Dynamics", helper: "Enter as a percentage (e.g., 15 for 15%). This will be compared against the realized rate above." },
    {
      id: "kam4", text: "What are the main drivers that support your expectations for this year?",
      type: "multi", core: true, group: "Overview — Growth Dynamics", axis: "kam_axis", scored: true,
      displayStyle: "vertical-icons", weighted: true,
      options: ["Market Dynamics", "Gain/Lose SoW in existing customers", "Expand New Clients or Segments", "Product Competitiveness", "Support Services"],
      optionEmoji: { "Market Dynamics": "\uD83C\uDF0D", "Gain/Lose SoW in existing customers": "\uD83C\uDFAF", "Expand New Clients or Segments": "\uD83D\uDE80", "Product Competitiveness": "\u26A1", "Support Services": "\uD83D\uDEE0\uFE0F" },
      scoreMap: { "Market Dynamics": 1, "Gain/Lose SoW in existing customers": 2, "Expand New Clients or Segments": 3, "Product Competitiveness": 4, "Support Services": 5 },
      helper: "Select all that apply and assign a weight to each: Main driver, Also relevant, or Minor factor.",
      kamArea: "segmentation", shortLabel: "Growth driver mix & weighting",
    },
    {
      id: "kam5", text: "Generally speaking, how is your SoW in your KA portfolio?",
      type: "single", core: true, group: "Overview — Growth Dynamics", axis: "kam_axis", scored: true,
      options: ["I don't have visibility", "Low, a lot to gain", "Medium, there is room for improvement", "High, we are in a defend position"],
      scoreMap: { "I don't have visibility": 1, "Low, a lot to gain": 2, "Medium, there is room for improvement": 3, "High, we are in a defend position": 4 },
    },
    {
      id: "kam6", text: "If the overall sales and support functions structure worked as you wished, what would be a realistic growth ambition for the key account portfolio?",
      type: "goal", core: true, group: "Overview — Growth Dynamics", axis: "kam_axis",
      goalLabels: { pctLabel: "TARGET GROWTH RATE", textLabel: "Key assumptions or context" },
    },
    {
      id: "kam7", text: "What areas should we improve to achieve your ambition?",
      type: "multi", core: true, group: "Overview — Growth Dynamics", axis: "kam_axis", scored: true,
      displayStyle: "vertical-icons", weighted: true,
      options: ["Focus in gaining SoW in existing customers", "Acquisition New Clients or Segments", "Improve Product Competitiveness", "Improve Support Services", "Improve KAM operating model (cadence, planning, governance)"],
      optionEmoji: { "Focus in gaining SoW in existing customers": "\uD83C\uDFAF", "Acquisition New Clients or Segments": "\uD83D\uDE80", "Improve Product Competitiveness": "\u26A1", "Improve Support Services": "\uD83D\uDEE0\uFE0F", "Improve KAM operating model (cadence, planning, governance)": "\uD83D\uDCCB" },
      scoreMap: { "Focus in gaining SoW in existing customers": 1, "Acquisition New Clients or Segments": 2, "Improve Product Competitiveness": 3, "Improve Support Services": 4, "Improve KAM operating model (cadence, planning, governance)": 5 },
      helper: "Select all that apply and assign a weight to each: Main driver, Also relevant, or Minor factor.",
    },

    // ── ACCOUNT SEGMENTATION & TIERING ─────────────────────────────────────
    {
      id: "kam8", text: "Is there a formal system to define and tier key accounts (incl. clear entry/exit criteria)?",
      type: "single", core: true, group: "Account Segmentation & Tiering", axis: "kam_axis", scored: true,
      options: ["No formal system", "Informal / manager-dependent", "Formal criteria exist but inconsistent application", "Formal + consistently applied + changes are traceable"],
      scoreMap: { "No formal system": 1, "Informal / manager-dependent": 2, "Formal criteria exist but inconsistent application": 3, "Formal + consistently applied + changes are traceable": 4 },
      kamArea: "segmentation", shortLabel: "Formal tiering system",
    },
    {
      id: "kam9", text: "Is this segmentation actively used to differentiate service levels and resource allocation?",
      type: "single", core: true, group: "Account Segmentation & Tiering", axis: "kam_axis", scored: true,
      options: ["No differentiation", "Defined but ignored", "Partially applied", "Fully integrated"],
      scoreMap: { "No differentiation": 1, "Defined but ignored": 2, "Partially applied": 3, "Fully integrated": 4 },
      kamArea: "segmentation", shortLabel: "Segmentation actively used",
    },
    {
      id: "kam10", text: "Are there commercial guardrails linking account tiers to margin targets and/or discount limits, with a clear exceptions approval process?",
      type: "single", core: true, group: "Account Segmentation & Tiering", axis: "kam_axis", scored: true,
      options: ["No guardrails (case-by-case negotiation)", "Guardrails exist but not used to govern decisions", "Partially applied (some products/regions/teams; exceptions inconsistent)", "Fully integrated (consistent use + exception workflow + override reporting)"],
      scoreMap: { "No guardrails (case-by-case negotiation)": 1, "Guardrails exist but not used to govern decisions": 2, "Partially applied (some products/regions/teams; exceptions inconsistent)": 3, "Fully integrated (consistent use + exception workflow + override reporting)": 4 },
      kamArea: "segmentation", shortLabel: "Commercial guardrails",
    },
    {
      id: "kam11", text: "How frequently is the tiering model reviewed and validated against actual performance?",
      type: "single", core: true, group: "Account Segmentation & Tiering", axis: "kam_axis", scored: true,
      options: ["Never", "Spontaneously / ad hoc", "At least once a year", "Real time / continuously (trigger-based, with at least quarterly review)"],
      scoreMap: { "Never": 1, "Spontaneously / ad hoc": 2, "At least once a year": 3, "Real time / continuously (trigger-based, with at least quarterly review)": 4 },
      kamArea: "segmentation", shortLabel: "Tiering review frequency",
    },

    // ── WHITESPACE & OPPORTUNITY DISCOVERY ────────────────────────────────
    {
      id: "kam12", text: "Do you have a systematized methodology for whitespace identification within established accounts?",
      type: "single", displayStyle: "maturity-levels", core: true, group: "Whitespace & Opportunity Discovery", axis: "kam_axis", scored: true,
      options: ["No methodology", "Ad hoc rep-driven", "Standardized methodology / templates exist", "Standardized + executed via structured discovery sprints (repeatable cadence & outputs)"],
      scoreMap: { "No methodology": 1, "Ad hoc rep-driven": 2, "Standardized methodology / templates exist": 3, "Standardized + executed via structured discovery sprints (repeatable cadence & outputs)": 4 },
      kamArea: "whitespace", shortLabel: "Whitespace methodology",
    },
    {
      id: "kam13", text: "Do you have a quantified baseline of potential per key account (e.g., wallet estimate / install base / spend by category) to size whitespace?",
      type: "single", core: true, group: "Whitespace & Opportunity Discovery", axis: "kam_axis", scored: true,
      options: ["No / purely intuitive", "High-level estimate for a few accounts", "Systematic for Tier A accounts (80/20)", "Systematic + used for prioritization and SoW tracking"],
      scoreMap: { "No / purely intuitive": 1, "High-level estimate for a few accounts": 2, "Systematic for Tier A accounts (80/20)": 3, "Systematic + used for prioritization and SoW tracking": 4 },
      kamArea: "whitespace", shortLabel: "Quantified potential baseline",
    },
    {
      id: "kam14", text: "Is the whitespace opportunity pipeline visible and tracked centrally?",
      type: "single", core: true, group: "Whitespace & Opportunity Discovery", axis: "kam_axis", scored: true,
      options: ["Not tracked", "Stored in individual account plans", "Visible but separated from CRM pipeline", "Fully integrated in CRM"],
      scoreMap: { "Not tracked": 1, "Stored in individual account plans": 2, "Visible but separated from CRM pipeline": 3, "Fully integrated in CRM": 4 },
      kamArea: "whitespace", shortLabel: "Whitespace tracking",
    },
    {
      id: "kam15", text: "Is there a structured definition and prioritization of growth levers to pursue the identified whitespaces (incl. Levers detail, owners and execution plan)?",
      type: "single", core: true, group: "Whitespace & Opportunity Discovery", axis: "kam_axis", scored: true,
      options: ["Ad hoc rep-driven", "Standard levers defined", "Levers prioritized & planned", "Managed with an improvement loop"],
      scoreMap: { "Ad hoc rep-driven": 1, "Standard levers defined": 2, "Levers prioritized & planned": 3, "Managed with an improvement loop": 4 },
      kamArea: "whitespace", shortLabel: "Growth lever orchestration",
    },

    // ── ACCOUNT GOVERNANCE & STAKEHOLDER ENGAGEMENT ────────────────────────
    {
      id: "kam16", text: "Is there a defined meeting cadence that KAMs are expected to follow with their clients, and is there a defined structure for what to cover?",
      type: "single", core: true, group: "Account Governance & Stakeholder Engagement", axis: "kam_axis", scored: true,
      options: ["No cadence", "Cadence defined without content structure", "Cadence and content defined", "Cadence + content + mandatory outputs (action plan / mutual plan / next steps) and quality control"],
      scoreMap: { "No cadence": 1, "Cadence defined without content structure": 2, "Cadence and content defined": 3, "Cadence + content + mandatory outputs (action plan / mutual plan / next steps) and quality control": 4 },
      kamArea: "governance", shortLabel: "Meeting cadence & structure",
    },
    {
      id: "kam17", text: "Stakeholder management: to what extent do KAMs understand their key clients' organizational structure, key stakeholders, and decision-making dynamics?",
      type: "single", core: true, group: "Account Governance & Stakeholder Engagement", axis: "kam_axis", scored: true,
      displayStyle: "maturity-levels",
      options: ["Low: reactive contacts, no formal mapping", "Medium: basic map for some accounts, irregular updates", "High: formal stakeholder maps for Tier A/B + engagement plan", "Best-in-class: multi-threading + succession coverage + relationship health tracked"],
      scoreMap: { "Low: reactive contacts, no formal mapping": 1, "Medium: basic map for some accounts, irregular updates": 2, "High: formal stakeholder maps for Tier A/B + engagement plan": 3, "Best-in-class: multi-threading + succession coverage + relationship health tracked": 4 },
      kamArea: "governance", shortLabel: "Stakeholder management depth",
    },
    {
      id: "kam18", text: "Do you have an internal governance process for the KAM function (regular meetings, KPIs, and standard templates)?",
      type: "single", core: true, group: "Account Governance & Stakeholder Engagement", axis: "kam_axis", scored: true,
      options: ["No \u2014 no formal governance; managed ad hoc", "Basic \u2014 some meetings/KPIs exist, but not standardized or inconsistently applied", "Defined \u2014 regular cadence + standard KPIs and templates used for main key accounts", "Embedded \u2014 governance is an operating system"],
      scoreMap: { "No \u2014 no formal governance; managed ad hoc": 1, "Basic \u2014 some meetings/KPIs exist, but not standardized or inconsistently applied": 2, "Defined \u2014 regular cadence + standard KPIs and templates used for main key accounts": 3, "Embedded \u2014 governance is an operating system": 4 },
      kamArea: "governance", shortLabel: "Internal portfolio governance",
    },

    // ── CRM UTILIZATION ────────────────────────────────────────────────────
    {
      id: "kam19", text: "Is KA segmentation and tiering captured, maintained, and visible in the CRM?",
      type: "single", core: true, group: "CRM Utilization", axis: "kam_axis", scored: true,
      options: ["Not captured", "Partially / not updated", "Captured and maintained (standard fields + clear owner; updated on a defined cadence)", "Operationalized (data quality rules/automation + monitored; used in dashboards and governance decisions)"],
      scoreMap: { "Not captured": 1, "Partially / not updated": 2, "Captured and maintained (standard fields + clear owner; updated on a defined cadence)": 3, "Operationalized (data quality rules/automation + monitored; used in dashboards and governance decisions)": 4 },
      kamArea: "crm", shortLabel: "Segmentation in CRM",
    },
    {
      id: "kam20", text: "Is there a systematic link in the CRM between whitespace opportunities and active pipeline?",
      type: "single", core: true, group: "CRM Utilization", axis: "kam_axis", scored: true,
      options: ["No", "Partial (some tagging, inconsistent)", "Yes structurally, but reporting not used", "Yes + reporting + used in governance (MBR/QBR/forecast)"],
      scoreMap: { "No": 1, "Partial (some tagging, inconsistent)": 2, "Yes structurally, but reporting not used": 3, "Yes + reporting + used in governance (MBR/QBR/forecast)": 4 },
      kamArea: "crm", shortLabel: "Whitespace-pipeline link",
    },
  ],

  // ── 5. REPORTING, GOVERNANCE & PEOPLE (11 questions) ──────────────────────
  // SCORING: All single choice, Option1=1, Option2=2, Option3=3, Option4=4
  reporting: [
    // ── GOVERNANCE ────────────────────────────────────────────────────────
    { id: "tr4", text: "Is there a clear execution governance process (cadence + agenda/content) at different levels (team/region/leadership)?", type: "single", core: true, group: "Governance", axis: "reporting", scored: true, options: ["No common process; meetings vary widely", "Some meetings exist, but cadence/content inconsistent", "Structured cadence and agendas for main levels; partial compliance", "Operating system: clear cadences + standard agendas + decision rights + action tracking"], scoreMap: { "No common process; meetings vary widely": 1, "Some meetings exist, but cadence/content inconsistent": 2, "Structured cadence and agendas for main levels; partial compliance": 3, "Operating system: clear cadences + standard agendas + decision rights + action tracking": 4 } },
    { id: "tr5", text: "Is the governance process measurably improving performance (e.g., better predictability, conversion, productivity), not just reviewing numbers?", type: "single", core: true, group: "Governance", axis: "reporting", scored: true, options: ["No — mainly reporting; limited impact on outcomes", "Sometimes — improvements are anecdotal or sporadic", "Mostly — governance drives actions and some measurable improvements", "Yes — continuous improvement loop with clear impact metrics and follow-through"], scoreMap: { "No — mainly reporting; limited impact on outcomes": 1, "Sometimes — improvements are anecdotal or sporadic": 2, "Mostly — governance drives actions and some measurable improvements": 3, "Yes — continuous improvement loop with clear impact metrics and follow-through": 4 } },
    // ── BI / REPORTING ────────────────────────────────────────────────────
    { id: "tr6", text: "Are commercial KPIs clearly defined and balanced between leading and lagging indicators?", type: "single", core: true, group: "BI / Reporting", axis: "reporting", scored: true, options: ["No — KPIs unclear or mainly lagging outcomes", "Partial — some leading indicators, but inconsistent definitions", "Defined — balanced KPI set; definitions mostly consistent", "Embedded — KPI tree (leading→lagging) drives management actions"], scoreMap: { "No — KPIs unclear or mainly lagging outcomes": 1, "Partial — some leading indicators, but inconsistent definitions": 2, "Defined — balanced KPI set; definitions mostly consistent": 3, "Embedded — KPI tree (leading→lagging) drives management actions": 4 } },
    { id: "tr7", text: "Do all teams use the same reports/dashboards to run the business (single version of truth)?", type: "single", core: true, group: "BI / Reporting", axis: "reporting", scored: true, options: ["No — multiple reports and conflicting numbers", "Partial — some standard reports, but many local versions", "Mostly — standard dashboards used by main teams; some exceptions", "Yes — standardized dashboards used consistently across teams; self-serve"], scoreMap: { "No — multiple reports and conflicting numbers": 1, "Partial — some standard reports, but many local versions": 2, "Mostly — standard dashboards used by main teams; some exceptions": 3, "Yes — standardized dashboards used consistently across teams; self-serve": 4 } },
    { id: "tr8", text: "Are reporting updates, access levels, and usability sufficient for management (right frequency, easy access, minimal manual work)?", type: "single", core: true, group: "BI / Reporting", axis: "reporting", scored: true, options: ["No — manual reporting; slow/limited access", "Partial — some automation, but manual consolidation common", "Good — regular refresh; occasional manual fixes", "High — automated refresh; easy access; used routinely in cadence"], scoreMap: { "No — manual reporting; slow/limited access": 1, "Partial — some automation, but manual consolidation common": 2, "Good — regular refresh; occasional manual fixes": 3, "High — automated refresh; easy access; used routinely in cadence": 4 } },
    // ── PEOPLE DEVELOPMENT ───────────────────────────────────────────────
    { id: "tr11", text: "Do you believe you have the right people and capabilities in the commercial team to execute the strategy (coverage of key skills, not just headcount)?", type: "single", core: true, group: "People Development", axis: "reporting", scored: true, options: ["No — clear capability gaps; success depends on a few individuals", "Partially — gaps are known, but addressed ad hoc", "Mostly — key capabilities covered for main teams; some gaps remain", "Yes, and managed — capability model exists; gaps are assessed and closed systematically (hiring/enablement/mobility)"], scoreMap: { "No — clear capability gaps; success depends on a few individuals": 1, "Partially — gaps are known, but addressed ad hoc": 2, "Mostly — key capabilities covered for main teams; some gaps remain": 3, "Yes, and managed — capability model exists; gaps are assessed and closed systematically (hiring/enablement/mobility)": 4 } },
    { id: "tr12", text: "Do you have a structured way to identify different performance levels in the sales team (top / solid / underperformers) and take consistent actions accordingly?", type: "single", core: true, group: "People Development", axis: "reporting", scored: true, options: ["No — performance is managed case by case; limited differentiation", "Partial — performance levels are recognized, but actions are inconsistent", "Defined — clear criteria and regular reviews; structured improvement plans are used for underperformance", "Embedded — systematic performance management with tracked outcomes (improvement, role changes, exits) and clear consequences/rewards"], scoreMap: { "No — performance is managed case by case; limited differentiation": 1, "Partial — performance levels are recognized, but actions are inconsistent": 2, "Defined — clear criteria and regular reviews; structured improvement plans are used for underperformance": 3, "Embedded — systematic performance management with tracked outcomes (improvement, role changes, exits) and clear consequences/rewards": 4 } },
    { id: "tr13", text: "How equipped are your first-line sales managers to lead and coach (beyond being top individual contributors)?", type: "single", displayStyle: "maturity-levels", core: true, group: "People Development", axis: "reporting", scored: true, options: ["Mostly 'accidental managers' — promoted top sellers; limited coaching/people leadership skills", "Mixed — some strong managers, but overall capability uneven", "Developed — managers trained with clear expectations and routines; coaching happening", "Strong management system — manager competency model + enablement + performance expectations; coaching quality is measured"], scoreMap: { "Mostly 'accidental managers' — promoted top sellers; limited coaching/people leadership skills": 1, "Mixed — some strong managers, but overall capability uneven": 2, "Developed — managers trained with clear expectations and routines; coaching happening": 3, "Strong management system — manager competency model + enablement + performance expectations; coaching quality is measured": 4 } },
    { id: "tr14", text: "Do you have a clear development path for commercial roles (skills model, enablement plan, progression), and is it used?", type: "single", core: true, group: "People Development", axis: "reporting", scored: true, options: ["No clear path; training ad hoc", "Some training exists; path not role-based or not used consistently", "Defined role-based development path; used for main teams", "Embedded: skills model + enablement cadence + assessment; measurable improvements"], scoreMap: { "No clear path; training ad hoc": 1, "Some training exists; path not role-based or not used consistently": 2, "Defined role-based development path; used for main teams": 3, "Embedded: skills model + enablement cadence + assessment; measurable improvements": 4 } },
    { id: "tr15", text: "Do you believe the incentive model is effective and aligned with company objectives (driving the right behaviors and outcomes)?", type: "single", core: true, group: "People Development", axis: "reporting", scored: true, options: ["No — misaligned; drives wrong behaviors or complexity dominates", "Partially — some alignment, but key issues remain", "Mostly — generally effective; minor misalignments", "Yes — strongly aligned; reviewed regularly and optimized with evidence"], scoreMap: { "No — misaligned; drives wrong behaviors or complexity dominates": 1, "Partially — some alignment, but key issues remain": 2, "Mostly — generally effective; minor misalignments": 3, "Yes — strongly aligned; reviewed regularly and optimized with evidence": 4 } },
    // ── KNOWLEDGE GOVERNANCE & BEST PRACTICES ────────────────────────────
    { id: "tr16", text: "Do you have a governed way to share and keep commercial knowledge up to date (sales assets, pricing guidance, competitive insights, best practices)?", type: "single", core: true, group: "Knowledge Governance & Best Practices", axis: "reporting", scored: true, options: ["No — knowledge scattered; outdated content common", "Basic — repositories exist but ownership/updates unclear", "Defined — central repository with owners; periodic updates; best practices shared", "Embedded — governance with versioning, update cadence, and adoption; best practices systematized"], scoreMap: { "No — knowledge scattered; outdated content common": 1, "Basic — repositories exist but ownership/updates unclear": 2, "Defined — central repository with owners; periodic updates; best practices shared": 3, "Embedded — governance with versioning, update cadence, and adoption; best practices systematized": 4 } },
  ],

  // ── 6. TOOLS (5 questions) ─────────────────────────────────────────────────
  // SCORING: All single choice, Option1=1, Option2=2, Option3=3, Option4=4
  tools: [
    // ── CRM ───────────────────────────────────────────────────────────────
    { id: "tr1", text: "Is the CRM the single source of truth for core commercial data (account contacts, pipeline, sales activity), and is it trusted by management?", type: "single", core: true, group: "CRM", axis: "tools_axis", scored: true, options: ["No — data unreliable; teams rely on spreadsheets", "Partial — CRM used, but significant gaps/duplicates; trust is low", "Defined — CRM mostly trusted for core objects; periodic data clean-up", "Managed — CRM trusted; data quality rules + ownership + ongoing hygiene governance"], scoreMap: { "No — data unreliable; teams rely on spreadsheets": 1, "Partial — CRM used, but significant gaps/duplicates; trust is low": 2, "Defined — CRM mostly trusted for core objects; periodic data clean-up": 3, "Managed — CRM trusted; data quality rules + ownership + ongoing hygiene governance": 4 } },
    { id: "tr2", text: "What is the level of CRM adoption in day-to-day sales execution (pipeline updates, activities, next steps), across teams?", type: "single", core: true, group: "CRM", axis: "tools_axis", scored: true, options: ["Low — inconsistent use; data entered late or not at all", "Partial — used by some teams/roles; workarounds common", "Good — used by main teams; occasional gaps", "High — consistent use across teams; required for operating rhythm"], scoreMap: { "Low — inconsistent use; data entered late or not at all": 1, "Partial — used by some teams/roles; workarounds common": 2, "Good — used by main teams; occasional gaps": 3, "High — consistent use across teams; required for operating rhythm": 4 } },
    { id: "tr3", text: "Do you believe you are leveraging the full value of your CRM capabilities (relative to what you are paying for)?", type: "single", core: true, group: "CRM", axis: "tools_axis", scored: true, options: ["No — significant underuse vs license/features", "Partially — some key features underused; value not maximized", "Mostly — most relevant capabilities used; some gaps remain", "Yes — capabilities fully leveraged; continuous optimization and enablement"], scoreMap: { "No — significant underuse vs license/features": 1, "Partially — some key features underused; value not maximized": 2, "Mostly — most relevant capabilities used; some gaps remain": 3, "Yes — capabilities fully leveraged; continuous optimization and enablement": 4 } },
    // ── AUTOMATION / AI ──────────────────────────────────────────────────
    { id: "tr9", text: "Do you use automation/AI in commercial processes today (e.g., lead routing, email/sequence automation, call insights), and does it have measurable impact?", type: "single", displayStyle: "maturity-levels", core: true, group: "Automation / AI", axis: "tools_axis", scored: true, options: ["No — little to no use", "Pilot — limited use; impact not measured", "Adopted — used in key areas; some impact evidence", "Scaled — broadly adopted; impact measured and continuously improved"], scoreMap: { "No — little to no use": 1, "Pilot — limited use; impact not measured": 2, "Adopted — used in key areas; some impact evidence": 3, "Scaled — broadly adopted; impact measured and continuously improved": 4 } },
    { id: "tr10", text: "Do you have a prioritized roadmap of automation/AI opportunities (use cases, owners, timeline) to improve sales efficiency?", type: "single", core: true, group: "Automation / AI", axis: "tools_axis", scored: true, options: ["No roadmap", "Backlog exists but not prioritized or owned", "Prioritized roadmap for main use cases; execution partial", "Managed roadmap: owners + delivery cadence + benefits tracking"], scoreMap: { "No roadmap": 1, "Backlog exists but not prioritized or owned": 2, "Prioritized roadmap for main use cases; execution partial": 3, "Managed roadmap: owners + delivery cadence + benefits tracking": 4 } },
  ],
};

// ========== PILOT USE CASES ==========
export const PILOT_CARDS = [
  { id: "lead_gen",         name: "Lead Generation Agent",    icon: "Target",   desc: "AI-driven prospect discovery & scoring",             defaultImpact: "H", defaultFeasibility: "M" },
  { id: "ka_insight",       name: "KA Insight Agent",         icon: "Brain",    desc: "Automated account intelligence & whitespace",        defaultImpact: "H", defaultFeasibility: "L" },
  { id: "proposal_factory", name: "Proposal Factory Agent",   icon: "FileText", desc: "Standardized proposal generation & pricing",         defaultImpact: "H", defaultFeasibility: "H" },
  { id: "back_office",      name: "Back Office Automation",   icon: "Settings", desc: "Admin automation & workflow optimization",           defaultImpact: "M", defaultFeasibility: "H" },
  { id: "next_best",        name: "Next-Best Action Engine",  icon: "Zap",      desc: "Real-time recommendation for reps",                  defaultImpact: "H", defaultFeasibility: "M" },
  { id: "smart_coach",      name: "Smart Coach",              icon: "Users",    desc: "AI-powered coaching insights & nudges",              defaultImpact: "M", defaultFeasibility: "M" },
];

// ==========================================================================
// KAM CAPABILITY AREAS — Single source of truth for Scorecard + Priority Matrix
// ==========================================================================
// To add/remove a KAM capability area:
//   1. Add/remove its entry below
//   2. Tag/untag questions above with kamArea + shortLabel
//   That's it — Scorecard & Priority Matrix derive everything from here.
// ==========================================================================
export interface KAMAreaDef {
  id: string;
  label: string;
  shortLabel: string;
  abbr: string;           // 2-letter bubble label used in Priority Matrix
  color: string;
  bg: string;             // light background for Scorecard panels
  border: string;         // border for Scorecard panels
  iconName: string;       // lucide icon name (mapped to component in KAMScorecard.tsx)
  strategicWeight: number; // default X-position on Priority Matrix (1-5)
}

export const KAM_AREAS: KAMAreaDef[] = [
  { id: "segmentation", label: "Account Segmentation & Tiering",          shortLabel: "Segmentation", abbr: "ST", color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0", iconName: "LayoutGrid", strategicWeight: 4 },
  { id: "whitespace",   label: "Whitespace & Opportunity Discovery",     shortLabel: "Whitespace",   abbr: "WS", color: "#D97706", bg: "#FFFBEB", border: "#FDE68A", iconName: "Target",     strategicWeight: 5 },
  { id: "governance",   label: "Account Governance & Stakeholder Engagement", shortLabel: "Governance", abbr: "AG", color: C.gold,   bg: "#FFFBEB", border: "#FDE68A", iconName: "Settings",   strategicWeight: 3 },
  { id: "crm",          label: "CRM Utilization",                        shortLabel: "CRM",          abbr: "CR", color: "#7C3AED", bg: "#F5F3FF", border: "#DDD6FE", iconName: "Database",   strategicWeight: 3 },
];

// ==========================================================================
// GENERIC SCORING UTILITIES — used by Scorecard, Matrix, and Strengths/Weaknesses
// ==========================================================================

/** Score a single question given its definition and the user's answer.
 *  Returns a 1.0–5.0 score or null if unanswered / unscorable. */
export function scoreQuestion(q: Question, answer: any): number | null {
  if (answer === undefined || answer === null || answer === "" || answer === "__na__") return null;
  // yesno → Yes = 4, No = 1
  if (q.type === "yesno") {
    if (answer === "Yes") return 4;
    if (answer === "No") return 1;
    return null;
  }
  // Multi-select with scoreMap → average of selected option scores
  // Supports both plain array and weighted Record<option, weight> formats
  if (q.type === "multi" && q.scoreMap) {
    // Weighted format: Record<string, number>
    if (typeof answer === "object" && answer !== null && !Array.isArray(answer)) {
      const entries = Object.entries(answer as Record<string, number>)
        .filter(([opt]) => q.scoreMap![opt] !== undefined);
      if (entries.length === 0) return null;
      const weightedSum = entries.reduce((s, [opt, w]) => s + q.scoreMap![opt] * w, 0);
      const totalWeight = entries.reduce((s, [, w]) => s + w, 0);
      return totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 10) / 10 : null;
    }
    // Plain array format
    if (Array.isArray(answer)) {
      const scores = answer
        .filter(a => q.scoreMap![a] !== undefined)
        .map(a => q.scoreMap![a]);
      if (scores.length === 0) return null;
      return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
    }
  }
  // scoreMap lookup (single / select)
  if (q.scoreMap && typeof answer === "string" && q.scoreMap[answer] !== undefined) {
    return q.scoreMap[answer];
  }
  // scale → direct numeric
  if (q.type === "scale" && typeof answer === "number") {
    return answer;
  }
  return null;
}

/** Compute per-area scores for all KAM_AREAS.
 *  Automatically finds questions tagged with each area's id via kamArea. */
export function computeKAMAreaScores(answers: Record<string, any>): Record<string, number | null> {
  const kamQs = QUESTIONS.kam || [];
  const result: Record<string, number | null> = {};

  KAM_AREAS.forEach(area => {
    const areaQs = kamQs.filter(q => q.kamArea === area.id);
    const scores = areaQs
      .map(q => scoreQuestion(q, answers[q.id]))
      .filter((s): s is number => s !== null);
    result[area.id] = scores.length > 0
      ? scores.reduce((a, b) => a + b, 0) / scores.length
      : null;
  });

  return result;
}

/** Get the list of scored questions for a given KAM area.
 *  Returns { id, shortLabel, type, question } for each. */
export function getKAMAreaQuestions(areaId: string) {
  return (QUESTIONS.kam || [])
    .filter(q => q.kamArea === areaId)
    .map(q => ({
      id: q.id,
      label: q.shortLabel || q.text,
      type: q.type === "yesno" ? ("yesno" as const) : ("scaled" as const),
      question: q,
    }));
}

/** Compute per-module maturity score = average of all scored single-choice + multi-select questions.
 *  Numeric questions are excluded. Returns null if no scored questions answered. */
export function computeModuleMaturity(moduleId: string, answers: Record<string, any>): number | null {
  const qs = QUESTIONS[moduleId] || [];
  const scores: number[] = [];
  qs.forEach(q => {
    if (!q.scored) return;
    const s = scoreQuestion(q, answers[q.id]);
    if (s !== null) scores.push(s);
  });
  if (scores.length === 0) return null;
  return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
}

// ==========================================================================
// GENERIC MODULE GROUP SCORING — used by ModuleScorecard for all non-KAM modules
// ==========================================================================

/** Color palette for module groups — cycles through these */
const GROUP_PALETTE = [
  { color: "#2D5FA3", bg: "#EFF6FF", border: "#BFDBFE" },
  { color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0" },
  { color: "#D97706", bg: "#FFFBEB", border: "#FDE68A" },
  { color: "#7C3AED", bg: "#F5F3FF", border: "#DDD6FE" },
  { color: "#DC2626", bg: "#FEF2F2", border: "#FECACA" },
  { color: "#0891B2", bg: "#ECFEFF", border: "#A5F3FC" },
  { color: "#9333EA", bg: "#FAF5FF", border: "#E9D5FF" },
  { color: "#EA580C", bg: "#FFF7ED", border: "#FED7AA" },
];

export interface ModuleGroupDef {
  id: string;
  label: string;
  abbr: string;
  color: string;
  bg: string;
  border: string;
}

/** Derive group definitions for a module from its questions */
export function getModuleGroupDefs(moduleId: string): ModuleGroupDef[] {
  const qs = QUESTIONS[moduleId] || [];
  const groups = [...new Set(qs.map(q => q.group || "General"))];
  return groups.map((g, i) => {
    const palette = GROUP_PALETTE[i % GROUP_PALETTE.length];
    const words = g.replace(/[^a-zA-Z\s]/g, "").trim().split(/\s+/);
    const abbr = words.length >= 2
      ? (words[0][0] + words[1][0]).toUpperCase()
      : g.slice(0, 2).toUpperCase();
    return { id: g, label: g, abbr, ...palette };
  });
}

/** Get questions belonging to a specific group within a module */
export function getModuleGroupQuestions(moduleId: string, groupId: string) {
  return (QUESTIONS[moduleId] || [])
    .filter(q => (q.group || "General") === groupId)
    .map(q => ({ id: q.id, label: q.shortLabel || q.text, question: q }));
}

/** Compute per-group scores for a module. Returns { groupId: score | null } */
export function computeModuleGroupScores(moduleId: string, answers: Record<string, any>): Record<string, number | null> {
  const groups = getModuleGroupDefs(moduleId);
  const result: Record<string, number | null> = {};
  groups.forEach(g => {
    const groupQs = (QUESTIONS[moduleId] || []).filter(q => (q.group || "General") === g.id && q.scored);
    const scores = groupQs
      .map(q => scoreQuestion(q, answers[q.id]))
      .filter((s): s is number => s !== null);
    result[g.id] = scores.length > 0
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
      : null;
  });
  return result;
}

// ==========================================================================
// MODULE PRIORITY AREAS — one area per question section for Priority Matrix
// Each area label must match the question group name exactly.
// ==========================================================================

export interface ModuleAreaDef {
  id: string;
  label: string;
  shortLabel: string;
  abbr: string;
  color: string;
  bg: string;
  border: string;
  groups: string[];
  strategicWeight: number;
}

export const MODULE_AREAS: Record<string, ModuleAreaDef[]> = {
  potential: [
    { id: "seg_methodology",   label: "Segmentation Methodology & Refresh",  shortLabel: "Seg Methodology", abbr: "SM", color: "#2D5FA3", bg: "#EFF6FF", border: "#BFDBFE", groups: ["Segmentation Methodology & Refresh"],  strategicWeight: 5 },
    { id: "seg_design",        label: "Segmentation Actionability", shortLabel: "Seg Actionability", abbr: "SA", color: "#D97706", bg: "#FFFBEB", border: "#FDE68A", groups: ["Segmentation Actionability"], strategicWeight: 4 },
    { id: "potential_ws",      label: "Potential & Whitespace",              shortLabel: "Whitespace",      abbr: "PW", color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0", groups: ["Potential & Whitespace"],              strategicWeight: 4 },
    { id: "data_quality",      label: "Data Quality & Single View",          shortLabel: "Data Quality",    abbr: "DQ", color: "#DC2626", bg: "#FEF2F2", border: "#FECACA", groups: ["Data Quality & Single View"],          strategicWeight: 4 },
  ],
  leads: [
    { id: "lead_sources",   label: "Lead Sources & Targeting",                shortLabel: "Lead Sources",      abbr: "LS", color: "#D97706", bg: "#FFFBEB", border: "#FDE68A", groups: ["Lead Sources & Targeting"],                strategicWeight: 5 },
    { id: "conversion",     label: "Conversion & Funnel Visibility",          shortLabel: "Conversion",        abbr: "CF", color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0", groups: ["Conversion & Funnel Visibility"],          strategicWeight: 4 },
    { id: "gov_enablement", label: "Governance, Enablement & Assets",         shortLabel: "Governance",        abbr: "GE", color: "#7C3AED", bg: "#F5F3FF", border: "#DDD6FE", groups: ["Governance, Enablement & Assets"],         strategicWeight: 3 },
    { id: "tools_data",     label: "Tools & Data",                            shortLabel: "Tools",             abbr: "TD", color: "#0891B2", bg: "#ECFEFF", border: "#A5F3FC", groups: ["Tools & Data"],                            strategicWeight: 3 },
  ],
  g2m: [
    { id: "pipeline_forecast",   label: "Pipeline & Forecast",                shortLabel: "Pipeline",         abbr: "PF", color: "#2D5FA3", bg: "#EFF6FF", border: "#BFDBFE", groups: ["Pipeline & Forecast"],                strategicWeight: 5 },
    { id: "activity_mgmt",       label: "Activity Management",                shortLabel: "Activity",         abbr: "AM", color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0", groups: ["Activity Management"],                strategicWeight: 4 },
    { id: "activation",          label: "Activation",                          shortLabel: "Activation",       abbr: "AC", color: "#7C3AED", bg: "#F5F3FF", border: "#DDD6FE", groups: ["Activation"],                          strategicWeight: 4 },
    { id: "exec_reporting",      label: "Execution & Reporting",              shortLabel: "Exec & Report",    abbr: "ER", color: "#D97706", bg: "#FFFBEB", border: "#FDE68A", groups: ["Execution & Reporting"],              strategicWeight: 3 },
  ],
  reporting: [
    { id: "gov",            label: "Governance",                            shortLabel: "Governance",  abbr: "GV", color: "#D97706", bg: "#FFFBEB", border: "#FDE68A", groups: ["Governance"],                            strategicWeight: 4 },
    { id: "bi_reporting",   label: "BI / Reporting",                        shortLabel: "BI",          abbr: "BI", color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0", groups: ["BI / Reporting"],                        strategicWeight: 3 },
    { id: "people_dev",     label: "People Development",                    shortLabel: "People",      abbr: "PD", color: "#7C3AED", bg: "#F5F3FF", border: "#DDD6FE", groups: ["People Development"],                    strategicWeight: 5 },
    { id: "knowledge_gov",  label: "Knowledge Governance & Best Practices", shortLabel: "Knowledge",   abbr: "KG", color: "#DC2626", bg: "#FEF2F2", border: "#FECACA", groups: ["Knowledge Governance & Best Practices"], strategicWeight: 4 },
  ],
  tools: [
    { id: "crm",            label: "CRM",                                  shortLabel: "CRM",        abbr: "CR", color: "#2D5FA3", bg: "#EFF6FF", border: "#BFDBFE", groups: ["CRM"],                                  strategicWeight: 4 },
    { id: "automation_ai",  label: "Automation / AI",                       shortLabel: "AI",          abbr: "AI", color: "#0891B2", bg: "#ECFEFF", border: "#A5F3FC", groups: ["Automation / AI"],                       strategicWeight: 5 },
  ],
};

/** Compute per-area scores for a module using MODULE_AREAS definitions. */
export function computeModuleAreaScores(moduleId: string, answers: Record<string, any>): Record<string, number | null> {
  const areas = MODULE_AREAS[moduleId];
  if (!areas) return {};
  const qs = QUESTIONS[moduleId] || [];
  const result: Record<string, number | null> = {};

  areas.forEach(area => {
    const areaQs = qs.filter(q => q.scored && area.groups.includes(q.group || "General"));
    const scores = areaQs
      .map(q => scoreQuestion(q, answers[q.id]))
      .filter((s): s is number => s !== null);
    result[area.id] = scores.length > 0
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
      : null;
  });

  return result;
}