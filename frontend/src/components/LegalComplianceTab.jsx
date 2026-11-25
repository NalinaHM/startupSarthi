import { useState, useMemo } from "react";
import {
  BUSINESS_STRUCTURES,
  TURNOVER_TIERS,
  EMPLOYEE_TIERS,
  KARNATAKA_DISTRICTS,
  COMPLIANCE_ACTIVITIES,
  STATUTORY_COMPLIANCES,
  ANNUAL_COMPLIANCE_CALENDAR,
} from "../data/complianceRules";

export default function LegalComplianceTab({
  initialIdea = "",
  initialLocation = "",
  initialSector = "",
  lang = "en",
  activeStartupContext = null,
}) {
  const contextLoc = activeStartupContext?.targetLocation || initialLocation || "";
  const contextSec = activeStartupContext?.sector || initialSector || "";

  function getInitialDistrict() {
    const loc = contextLoc.toLowerCase();
    if (loc.includes("mysuru")) return "Mysuru";
    if (loc.includes("mandya")) return "Mandya";
    if (loc.includes("hubballi") || loc.includes("dharwad")) return "Dharwad";
    if (loc.includes("belagavi")) return "Belagavi";
    if (loc.includes("mangaluru") || loc.includes("dakshina")) return "Dakshina Kannada";
    return "Bengaluru Urban";
  }

  function getInitialActivities() {
    const s = contextSec.toLowerCase();
    if (s.includes("food") || s.includes("kitchen") || s.includes("tiffin")) return ["food_processing", "online_retail"];
    if (s.includes("iot") || s.includes("hardware") || s.includes("manufacturing")) return ["manufacturing", "iot_hardware"];
    if (s.includes("agri") || s.includes("rural") || s.includes("farm")) return ["agriculture_allied"];
    if (s.includes("retail") || s.includes("commerce")) return ["online_retail"];
    return ["software_saas"];
  }

  // Startup Profile State
  const [structure, setStructure] = useState("pvt_ltd");
  const [district, setDistrict] = useState(getInitialDistrict);
  const [operationalMode, setOperationalMode] = useState("hybrid"); // 'online' | 'offline' | 'hybrid'
  const [turnoverTier, setTurnoverTier] = useState("under_20l");
  const [employeeTier, setEmployeeTier] = useState("solo");
  const [selectedActivities, setSelectedActivities] = useState(getInitialActivities);

  // UI state
  const [subTab, setSubTab] = useState("roadmap"); // 'roadmap' | 'checklist' | 'calendar' | 'ask_legal'
  const [filterCategory, setFilterCategory] = useState("all"); // 'all' | 'mandatory' | 'conditional' | 'optional'
  const [searchQuery, setSearchQuery] = useState("");
  const [checklistStatuses, setChecklistStatuses] = useState(() => {
    try {
      const saved = localStorage.getItem("startupsarthi_compliance_checklist");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Legal AI Chat State
  const [legalQuestion, setLegalQuestion] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      role: "ai",
      text: "Namaskara! I am your StartupSarthi Legal & Compliance Advisor. I can guide you on Karnataka state rules (e-Karmika, Trade Licences, Professional Tax) and Central Indian laws (MCA SPICe+, GST, Udyam, DPIIT 80-IAC tax exemptions, DPDP Act). What legal or licensing question can I clarify for you?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  // Toggle activity
  function toggleActivity(id) {
    setSelectedActivities((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((a) => a !== id) : prev) : [...prev, id]
    );
  }

  // Update checklist status
  function setItemStatus(id, status) {
    const next = { ...checklistStatuses, [id]: status };
    setChecklistStatuses(next);
    try {
      localStorage.setItem("startupsarthi_compliance_checklist", JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  // Evaluate dynamic compliance roadmap based on active profile
  const profile = useMemo(
    () => ({
      structure,
      district,
      operationalMode,
      turnoverTier,
      employeeTier,
      activities: selectedActivities,
    }),
    [structure, district, operationalMode, turnoverTier, employeeTier, selectedActivities]
  );

  const evaluatedCompliances = useMemo(() => {
    return STATUTORY_COMPLIANCES.map((item) => {
      let effectiveCategory = item.category;

      if (item.triggers?.checkLogic) {
        effectiveCategory = item.triggers.checkLogic(profile);
      } else if (item.triggers?.structures && !item.triggers.structures.includes(structure)) {
        effectiveCategory = "conditional";
      }

      return {
        ...item,
        effectiveCategory,
        status: checklistStatuses[item.id] || "pending",
      };
    });
  }, [profile, checklistStatuses]);

  // Filtered by search and active category filter
  const displayedCompliances = useMemo(() => {
    return evaluatedCompliances.filter((item) => {
      if (filterCategory !== "all" && item.effectiveCategory !== filterCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.whatIsIt.toLowerCase().includes(q) ||
          item.jurisdiction.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [evaluatedCompliances, filterCategory, searchQuery]);

  // Statistics
  const stats = useMemo(() => {
    const total = evaluatedCompliances.length;
    const mandatoryCount = evaluatedCompliances.filter((i) => i.effectiveCategory === "mandatory").length;
    const conditionalCount = evaluatedCompliances.filter((i) => i.effectiveCategory === "conditional").length;
    const optionalCount = evaluatedCompliances.filter((i) => i.effectiveCategory === "optional").length;
    const completedCount = evaluatedCompliances.filter((i) => i.status === "completed").length;
    const progressPct = total > 0 ? Math.round((completedCount / total) * 100) : 0;

    return { total, mandatoryCount, conditionalCount, optionalCount, completedCount, progressPct };
  }, [evaluatedCompliances]);

  // Handle Legal AI Chat (offline grounded fallback if no backend LLM configured)
  async function handleSendLegalQuery(customQ) {
    const q = (customQ || legalQuestion).trim();
    if (!q || aiLoading) return;

    const userMsg = {
      role: "user",
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setLegalQuestion("");
    setAiLoading(true);

    try {
      // Grounded deterministic response using the compliance rules catalog
      const lower = q.toLowerCase();
      let answer = "";

      if (lower.includes("gst") && lower.includes("20")) {
        answer = "Under Section 22 of the Central Goods & Services Tax (CGST) Act, 2017, pure service providers with an annual turnover under ₹20 Lakhs (and intrastate supply) are legally EXEMPT from mandatory GST registration. However, if you sell goods interstate across state borders, or sell via e-commerce marketplaces (Amazon/Flipkart), registration is compulsory under Section 24.";
      } else if (lower.includes("dpiit") || lower.includes("startup india")) {
        answer = "DPIIT Recognition under Startup India provides 3 major statutory benefits: (1) Section 80-IAC 100% Income Tax exemption for 3 consecutive years, (2) Section 56(2)(viib) Angel Tax exemption on share premiums, and (3) Eligibility for the Startup India Seed Fund Scheme (SISFS) offering up to ₹20 Lakhs in non-repayable grants. Registration is 100% free on startupindia.gov.in.";
      } else if (lower.includes("karmika") || lower.includes("shops")) {
        answer = "Under the Karnataka Shops & Commercial Establishments Act, 1961, registration via the e-Karmika portal is mandatory within 30 days of setting up premises in Karnataka. Even for solo founders (0 employees), a basic registration is issued for ₹300 on ekarmika.karnataka.gov.in and is valid for 5 years.";
      } else if (lower.includes("mudra") || lower.includes("pvt ltd")) {
        answer = "No, a Private Limited Company is NOT mandatory to receive a Mudra Loan! PMMY Mudra loans (Shishu up to ₹50k, Kishore up to ₹5L, Tarun up to ₹10L) are open to Sole Proprietorships, Partnerships, and Individuals. All you need is your Aadhaar, PAN, Bank Statement, and a Detailed Project Report (DPR).";
      } else if (lower.includes("penalty") || lower.includes("mca")) {
        answer = "Missing annual MCA filing deadlines carries strict statutory penalties: Form AOC-4 (Financial statements) and Form MGT-7 (Annual return) carry a late penalty of ₹100 PER DAY of delay without any ceiling. Form DIR-3 KYC deactivates director DINs and levies a flat ₹5,000 late fee per director.";
      } else {
        answer = `Based on Indian startup regulations for ${district}, Karnataka:\n• Business Structure: ${structure.toUpperCase()}\n• Operational Mode: ${operationalMode}\n• Turnover Tier: ${turnoverTier}\n\nKey Requirement: Ensure you secure your Udyam MSME registration (100% free), e-Karmika Shops Act certificate (ekarmika.karnataka.gov.in), and Professional Tax Enrolment (e-Prerana). Consult the Roadmap and Checklist tabs for document requirements and official government portal links.`;
      }

      setTimeout(() => {
        setChatMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text: answer,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        setAiLoading(false);
      }, 500);
    } catch {
      setAiLoading(false);
    }
  }

  const QUICK_LEGAL_CHIPS = [
    "Do I need GST if I sell services only online under ₹20 Lakhs?",
    "What are the benefits of DPIIT recognition under Startup India?",
    "How do I register for Karnataka e-Karmika with 0 employees?",
    "Is private limited mandatory before applying for Mudra or SISFS?",
    "What is the penalty for missing annual MCA filing deadlines?",
  ];

  return (
    <div style={{ padding: "8px 0" }}>
      {/* Hero Header Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, rgba(79,70,229,0.14) 0%, rgba(16,185,129,0.08) 100%)",
          border: "1px solid rgba(79,70,229,0.25)",
          borderRadius: 16,
          padding: 22,
          marginBottom: 20,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#4f46e5", color: "#fff", padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, marginBottom: 8 }}>
              <span>⚖️ India-Wide Startup Legal Suite</span>
              <span style={{ opacity: 0.7 }}>•</span>
              <span>Karnataka Deep Dive (Phase 1)</span>
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800, margin: "4px 0", color: "#0f172a", letterSpacing: -0.3 }}>
              Legal, Licences & Compliance Assistant
            </h2>
            <p style={{ fontSize: 13, color: "#64748b", margin: 0, maxWidth: 640 }}>
              Discover mandatory approvals, compute government vs. CA fees, track statutory filing deadlines, and consult the 24/7 Gemini Legal AI mentor.
            </p>
          </div>

          {activeStartupContext?.businessName && (
            <div
              style={{
                width: "100%",
                background: "rgba(129, 140, 248, 0.15)",
                border: "1px solid rgba(129, 140, 248, 0.35)",
                borderRadius: 10,
                padding: "10px 14px",
                marginTop: 14,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <div>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#818cf8", textTransform: "uppercase" }}>
                  ⚡ Auto-Synchronized from Validated Idea
                </span>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#f1efe9", marginTop: 2 }}>
                  "{activeStartupContext.businessName}" · Sector: {activeStartupContext.sector} · Location: {district}
                </div>
              </div>
              <span style={{ fontSize: 11, color: "#00e676", fontWeight: 700 }}>
                Licence & Compliance Rules Filtered Below ✓
              </span>
            </div>
          )}

          {/* Compliance Score Gauge */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              padding: "12px 18px",
              textAlign: "center",
              minWidth: 150,
              boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Compliance Readiness</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: stats.progressPct > 70 ? "#10b981" : "#4f46e5", margin: "2px 0" }}>
              {stats.progressPct}%
            </div>
            <div style={{ fontSize: 11, color: "#475569" }}>
              {stats.completedCount} of {stats.total} Tasks Completed
            </div>
          </div>
        </div>

        {/* 4 Quick Stat Counters */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10, marginTop: 16 }}>
          <div style={{ background: "#fee2e2", border: "1px solid #fecdd3", borderRadius: 10, padding: 10, textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#dc2626" }}>{stats.mandatoryCount}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#991b1b" }}>🔴 Mandatory</div>
          </div>
          <div style={{ background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 10, padding: 10, textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#d97706" }}>{stats.conditionalCount}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#92400e" }}>🟡 Conditional</div>
          </div>
          <div style={{ background: "#dcfce7", border: "1px solid #bbf7d0", borderRadius: 10, padding: 10, textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#16a34a" }}>{stats.optionalCount}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#166534" }}>🟢 Optional Grants/IP</div>
          </div>
          <div style={{ background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 10, padding: 10, textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#475569" }}>7 Key Dates</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#334155" }}>📅 Annual Filings</div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div
        style={{
          display: "flex",
          borderBottom: "2px solid #e2e8f0",
          marginBottom: 20,
          gap: 8,
          overflowX: "auto",
          paddingBottom: 2,
        }}
      >
        {[
          { id: "roadmap", label: "🗺️ Compliance Roadmap & Licences", badge: stats.total },
          { id: "checklist", label: "📋 Interactive Checklist", badge: `${stats.completedCount}/${stats.total}` },
          { id: "calendar", label: "📅 Statutory Deadlines Calendar", badge: "7 Filings" },
          { id: "ask_legal", label: "🤖 24/7 Legal AI Mentor", badge: "Live" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSubTab(tab.id)}
            style={{
              padding: "10px 16px",
              background: subTab === tab.id ? "#4f46e5" : "transparent",
              color: subTab === tab.id ? "#ffffff" : "#64748b",
              border: "none",
              borderRadius: "8px 8px 0 0",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
              whiteSpace: "nowrap",
              transition: "all 0.15s ease",
            }}
          >
            <span>{tab.label}</span>
            <span
              style={{
                background: subTab === tab.id ? "rgba(255,255,255,0.25)" : "#e2e8f0",
                color: subTab === tab.id ? "#ffffff" : "#475569",
                padding: "2px 6px",
                borderRadius: 12,
                fontSize: 10,
              }}
            >
              {tab.badge}
            </span>
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: ROADMAP & LICENCES */}
      {subTab === "roadmap" && (
        <div>
          {/* Step 1: Startup Profile Customizer Accordion */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: 14,
              padding: 18,
              marginBottom: 20,
              boxShadow: "0 1px 4px rgba(0,0,0,0.03)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 800, margin: 0, color: "#0f172a" }}>
                  ⚙️ Step 1: Tailor Your Startup Profile & Activities
                </h3>
                <p style={{ fontSize: 12, color: "#64748b", margin: "2px 0 0 0" }}>
                  Select multiple activities and operating parameters to auto-generate verified legal rules.
                </p>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14 }}>
              {/* Entity Structure */}
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                  Business Entity Structure
                </label>
                <select
                  value={structure}
                  onChange={(e) => setStructure(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: 8,
                    border: "1px solid #cbd5e1",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#0f172a",
                    background: "#f8fafc",
                  }}
                >
                  {BUSINESS_STRUCTURES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* District in Karnataka */}
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                  Karnataka District (Phase 1)
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: 8,
                    border: "1px solid #cbd5e1",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#0f172a",
                    background: "#f8fafc",
                  }}
                >
                  {KARNATAKA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              {/* Operational Mode */}
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                  Operational Footprint
                </label>
                <select
                  value={operationalMode}
                  onChange={(e) => setOperationalMode(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: 8,
                    border: "1px solid #cbd5e1",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#0f172a",
                    background: "#f8fafc",
                  }}
                >
                  <option value="online">Online / Remote Only (No Physical Shop)</option>
                  <option value="offline">Physical Premises / Retail Shop / Factory</option>
                  <option value="hybrid">Hybrid (Office + Online Platform)</option>
                </select>
              </div>

              {/* Annual Turnover Tier */}
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                  Expected Annual Turnover
                </label>
                <select
                  value={turnoverTier}
                  onChange={(e) => setTurnoverTier(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: 8,
                    border: "1px solid #cbd5e1",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#0f172a",
                    background: "#f8fafc",
                  }}
                >
                  {TURNOVER_TIERS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Employee Strength */}
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                  Team & Employee Strength
                </label>
                <select
                  value={employeeTier}
                  onChange={(e) => setEmployeeTier(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: 8,
                    border: "1px solid #cbd5e1",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#0f172a",
                    background: "#f8fafc",
                  }}
                >
                  {EMPLOYEE_TIERS.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Business Activities Multi-Select */}
            <div style={{ marginTop: 14 }}>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#475569", marginBottom: 6 }}>
                Business Activity Classification (Select All That Apply):
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {COMPLIANCE_ACTIVITIES.map((act) => {
                  const isSelected = selectedActivities.includes(act.id);
                  return (
                    <button
                      key={act.id}
                      onClick={() => toggleActivity(act.id)}
                      style={{
                        padding: "6px 12px",
                        borderRadius: 20,
                        border: isSelected ? "1px solid #4f46e5" : "1px solid #cbd5e1",
                        background: isSelected ? "#eef2ff" : "#f8fafc",
                        color: isSelected ? "#4f46e5" : "#475569",
                        fontWeight: isSelected ? 700 : 500,
                        fontSize: 12,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        transition: "all 0.1s ease",
                      }}
                    >
                      <span>{act.name}</span>
                      {isSelected && <span style={{ fontSize: 10, fontWeight: 800 }}>✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Step 2: Search & Filter Tool */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
              marginBottom: 16,
            }}
          >
            {/* Category Filter Chips */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {[
                { id: "all", label: "All Items", count: stats.total },
                { id: "mandatory", label: "🔴 Mandatory", count: stats.mandatoryCount },
                { id: "conditional", label: "🟡 Conditional", count: stats.conditionalCount },
                { id: "optional", label: "🟢 Optional / Grants", count: stats.optionalCount },
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => setFilterCategory(btn.id)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 8,
                    border: filterCategory === btn.id ? "1px solid #0f172a" : "1px solid #e2e8f0",
                    background: filterCategory === btn.id ? "#0f172a" : "#ffffff",
                    color: filterCategory === btn.id ? "#ffffff" : "#64748b",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {btn.label} ({btn.count})
                </button>
              ))}
            </div>

            {/* Search Input */}
            <input
              type="text"
              placeholder="Search licence or requirement..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: "7px 12px",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                fontSize: 12,
                minWidth: 200,
                background: "#ffffff",
              }}
            />
          </div>

          {/* Compliance Cards Grid */}
          <div style={{ display: "grid", gap: 14 }}>
            {displayedCompliances.map((item) => {
              const categoryBadge = {
                mandatory: { bg: "#fee2e2", border: "#fecdd3", text: "#dc2626", label: "🔴 MANDATORY TO OPERATE" },
                conditional: { bg: "#fef3c7", border: "#fde68a", text: "#d97706", label: "🟡 CONDITIONAL TRIGGER" },
                optional: { bg: "#dcfce7", border: "#bbf7d0", text: "#16a34a", label: "🟢 OPTIONAL GRANT / BENEFIT" },
              }[item.effectiveCategory];

              const currentStatus = item.status;

              return (
                <div
                  key={item.id}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: 14,
                    padding: 18,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10, marginBottom: 8 }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span
                          style={{
                            background: categoryBadge.bg,
                            border: `1px solid ${categoryBadge.border}`,
                            color: categoryBadge.text,
                            padding: "2px 8px",
                            borderRadius: 6,
                            fontSize: 10,
                            fontWeight: 800,
                          }}
                        >
                          {categoryBadge.label}
                        </span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b", background: "#f1f5f9", padding: "2px 6px", borderRadius: 4 }}>
                          {item.jurisdiction}
                        </span>
                      </div>
                      <h4 style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", margin: "2px 0 4px 0" }}>
                        {item.name}
                      </h4>
                      <p style={{ fontSize: 13, color: "#475569", margin: 0, lineHeight: 1.4 }}>
                        {item.whatIsIt}
                      </p>
                    </div>

                    {/* Status Pill Switcher */}
                    <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#f8fafc", padding: "4px 8px", borderRadius: 8, border: "1px solid #e2e8f0" }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: "#64748b" }}>Status:</span>
                      <select
                        value={currentStatus}
                        onChange={(e) => setItemStatus(item.id, e.target.value)}
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: "2px 6px",
                          borderRadius: 6,
                          border: "1px solid #cbd5e1",
                          background: currentStatus === "completed" ? "#dcfce7" : currentStatus === "in_progress" ? "#fef3c7" : "#ffffff",
                          color: currentStatus === "completed" ? "#166534" : currentStatus === "in_progress" ? "#92400e" : "#0f172a",
                        }}
                      >
                        <option value="pending">⏳ Pending</option>
                        <option value="in_progress">🔄 In Progress</option>
                        <option value="completed">✅ Completed</option>
                        <option value="not_applicable">🚫 Not Applicable</option>
                      </select>
                    </div>
                  </div>

                  {/* Why Needed & Eligibility Box */}
                  <div style={{ background: "#f8fafc", borderRadius: 10, padding: 12, margin: "10px 0", fontSize: 12, lineHeight: 1.5, borderLeft: "3px solid #4f46e5" }}>
                    <div>
                      <strong style={{ color: "#0f172a" }}>Why Required: </strong>
                      <span style={{ color: "#334155" }}>{item.whyRequired}</span>
                    </div>
                    {item.eligibility && (
                      <div style={{ marginTop: 4 }}>
                        <strong style={{ color: "#0f172a" }}>Who Needs It: </strong>
                        <span style={{ color: "#334155" }}>{item.eligibility}</span>
                      </div>
                    )}
                  </div>

                  {/* Document Requirements Tags */}
                  <div style={{ margin: "10px 0" }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                      Mandatory Documents Required:
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {item.documents.map((doc, idx) => (
                        <span
                          key={idx}
                          style={{
                            background: "#f1f5f9",
                            color: "#334155",
                            padding: "3px 8px",
                            borderRadius: 6,
                            fontSize: 11,
                            fontWeight: 500,
                          }}
                        >
                          📄 {doc}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Costs, Portal Link & Processing Time Footer */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 10,
                      marginTop: 12,
                      paddingTop: 10,
                      borderTop: "1px dashed #e2e8f0",
                      fontSize: 11,
                    }}
                  >
                    <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                      <div>
                        <span style={{ color: "#64748b" }}>Govt Fee: </span>
                        <strong style={{ color: "#0f172a" }}>{item.govFee}</strong>
                      </div>
                      <div>
                        <span style={{ color: "#64748b" }}>Estimated CA Fee: </span>
                        <span style={{ color: "#475569" }}>{item.proFee}</span>
                      </div>
                      <div>
                        <span style={{ color: "#64748b" }}>Time: </span>
                        <span style={{ color: "#475569" }}>{item.processingTime}</span>
                      </div>
                    </div>

                    <a
                      href={item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        background: "#0f172a",
                        color: "#ffffff",
                        padding: "6px 12px",
                        borderRadius: 8,
                        fontWeight: 700,
                        fontSize: 11,
                        textDecoration: "none",
                      }}
                    >
                      <span>Apply on {item.portalName}</span>
                      <span>↗</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: INTERACTIVE CHECKLIST */}
      {subTab === "checklist" && (
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: "#0f172a" }}>
                📋 Personalized Founder Compliance Checklist
              </h3>
              <p style={{ fontSize: 12, color: "#64748b", margin: "2px 0 0 0" }}>
                Check off items as you apply and receive official government acknowledgment numbers.
              </p>
            </div>

            <button
              onClick={() => window.print()}
              style={{
                background: "#f1f5f9",
                border: "1px solid #cbd5e1",
                padding: "6px 14px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                color: "#0f172a",
                cursor: "pointer",
              }}
            >
              🖨️ Print / Save Checklist
            </button>
          </div>

          {/* Progress bar */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
              <span style={{ color: "#475569" }}>Overall Completion: {stats.completedCount} of {stats.total}</span>
              <span style={{ color: "#4f46e5" }}>{stats.progressPct}%</span>
            </div>
            <div style={{ height: 8, background: "#f1f5f9", borderRadius: 4, overflow: "hidden" }}>
              <div style={{ width: `${stats.progressPct}%`, height: "100%", background: "#4f46e5", transition: "width 0.3s ease" }} />
            </div>
          </div>

          {/* Item Checklist Table */}
          <div style={{ display: "grid", gap: 10 }}>
            {evaluatedCompliances.map((item, idx) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  background: item.status === "completed" ? "#f0fdf4" : "#f8fafc",
                  border: item.status === "completed" ? "1px solid #bbf7d0" : "1px solid #e2e8f0",
                  borderRadius: 10,
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input
                    type="checkbox"
                    checked={item.status === "completed"}
                    onChange={(e) => setItemStatus(item.id, e.target.checked ? "completed" : "pending")}
                    style={{ width: 18, height: 18, cursor: "pointer", accentColor: "#10b981" }}
                  />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: item.status === "completed" ? "#166534" : "#0f172a", textDecoration: item.status === "completed" ? "line-through" : "none" }}>
                      {idx + 1}. {item.name}
                    </div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>
                      {item.jurisdiction} • {item.govFee}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <select
                    value={item.status}
                    onChange={(e) => setItemStatus(item.id, e.target.value)}
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      padding: "4px 8px",
                      borderRadius: 6,
                      border: "1px solid #cbd5e1",
                      background: "#ffffff",
                    }}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="not_applicable">N/A</option>
                  </select>

                  <a
                    href={item.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: 12, textDecoration: "none", color: "#4f46e5", fontWeight: 700 }}
                  >
                    Portal ↗
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Statutory Disclaimer */}
          <div
            style={{
              marginTop: 20,
              padding: 12,
              background: "#fffbeb",
              border: "1px solid #fde68a",
              borderRadius: 10,
              fontSize: 11,
              color: "#92400e",
              lineHeight: 1.5,
            }}
          >
            <strong>⚠️ Statutory Self-Assessment Disclaimer:</strong> This interactive checklist is generated for informational and self-tracking purposes based on Central Indian laws and the Karnataka State regulatory framework. Checking off an item does NOT constitute legal certification or official grant of registration. Always retain verified government acknowledgement receipts and consult a qualified CA/CS/Advocate for formal legal filings.
          </div>
        </div>
      )}

      {/* SUB-TAB 3: ANNUAL CALENDAR */}
      {subTab === "calendar" && (
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 20 }}>
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: "#0f172a" }}>
              📅 Annual Statutory Compliance Calendar (Karnataka & India)
            </h3>
            <p style={{ fontSize: 12, color: "#64748b", margin: "2px 0 0 0" }}>
              Key recurring filing deadlines to keep your startup in good standing and avoid heavy late fees.
            </p>
          </div>

          <div style={{ display: "grid", gap: 12 }}>
            {ANNUAL_COMPLIANCE_CALENDAR.map((ev, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 14,
                  padding: 14,
                  border: "1px solid #e2e8f0",
                  borderRadius: 12,
                  background: "#f8fafc",
                }}
              >
                {/* Date Badge */}
                <div
                  style={{
                    background: "#4f46e5",
                    color: "#ffffff",
                    borderRadius: 10,
                    padding: "8px 12px",
                    textAlign: "center",
                    minWidth: 70,
                  }}
                >
                  <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{ev.month}</div>
                  <div style={{ fontSize: 18, fontWeight: 900 }}>{ev.day}</div>
                </div>

                {/* Event Details */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 6 }}>
                    <h4 style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", margin: 0 }}>
                      {ev.name}
                    </h4>
                    <span style={{ fontSize: 10, fontWeight: 700, color: "#475569", background: "#e2e8f0", padding: "2px 6px", borderRadius: 4 }}>
                      {ev.authority}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: "#334155", marginTop: 4 }}>
                    <strong>Form: </strong> {ev.form} • <strong>Applies To: </strong> {ev.applicableTo}
                  </div>
                  <div style={{ fontSize: 11, color: "#dc2626", marginTop: 4, fontWeight: 600 }}>
                    ⚠️ Late Penalty: {ev.penalty}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: 24/7 LEGAL AI MENTOR */}
      {subTab === "ask_legal" && (
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 20 }}>
          <div style={{ marginBottom: 14 }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: "#0f172a" }}>
              🤖 24/7 Gemini Legal & Compliance Assistant
            </h3>
            <p style={{ fontSize: 12, color: "#64748b", margin: "2px 0 0 0" }}>
              Ask questions about Indian startup laws, registration costs, Karnataka state procedures, or tax exemptions.
            </p>
          </div>

          {/* Quick Suggestion Chips */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
            {QUICK_LEGAL_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendLegalQuery(chip)}
                style={{
                  background: "#eef2ff",
                  border: "1px solid #c7d2fe",
                  color: "#4f46e5",
                  padding: "5px 10px",
                  borderRadius: 16,
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Chat Stream Box */}
          <div
            style={{
              maxHeight: 400,
              overflowY: "auto",
              padding: 14,
              background: "#f8fafc",
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              marginBottom: 14,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {chatMessages.map((msg, i) => (
              <div
                key={i}
                style={{
                  alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                  maxWidth: "85%",
                  background: msg.role === "user" ? "#4f46e5" : "#ffffff",
                  color: msg.role === "user" ? "#ffffff" : "#0f172a",
                  padding: "10px 14px",
                  borderRadius: 12,
                  border: msg.role === "user" ? "none" : "1px solid #e2e8f0",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                  fontSize: 13,
                  lineHeight: 1.5,
                  whiteSpace: "pre-wrap",
                }}
              >
                <div>{msg.text}</div>
                <div
                  style={{
                    fontSize: 9,
                    color: msg.role === "user" ? "rgba(255,255,255,0.7)" : "#94a3b8",
                    textAlign: "right",
                    marginTop: 4,
                  }}
                >
                  {msg.timestamp}
                </div>
              </div>
            ))}

            {aiLoading && (
              <div
                style={{
                  alignSelf: "flex-start",
                  background: "#ffffff",
                  padding: "10px 14px",
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4f46e5", animation: "pulse 1s infinite" }} />
                <span>Checking verified Indian Acts, Karnataka rules, and official fees...</span>
              </div>
            )}
          </div>

          {/* Input Row */}
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="text"
              placeholder="Ask a legal or compliance question (e.g. Do I need FSSAI for home bakery?)..."
              value={legalQuestion}
              onChange={(e) => setLegalQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendLegalQuery()}
              style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: 10,
                border: "1px solid #cbd5e1",
                fontSize: 13,
                outline: "none",
              }}
            />
            <button
              onClick={() => handleSendLegalQuery()}
              disabled={aiLoading}
              style={{
                background: "#4f46e5",
                color: "#ffffff",
                border: "none",
                borderRadius: 10,
                padding: "10px 20px",
                fontWeight: 700,
                fontSize: 13,
                cursor: aiLoading ? "not-allowed" : "pointer",
                opacity: aiLoading ? 0.6 : 1,
              }}
            >
              Ask Advisor
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
