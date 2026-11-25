import { useState, useRef, useEffect } from "react";
import { BUDGET_TIERS, FOUNDER_PROFILES, SECTORS } from "../data/schemes";
import { LANGUAGES, t } from "../i18n/translations";
import { analyzeStartupIdea } from "../services/aiService";
import {
  deleteSavedIdea,
  loadLanguage,
  loadSavedIdeas,
  saveIdeaToDevice,
  saveLanguage,
} from "../utils/storage";
import BudgetPlannerTab from "./BudgetPlannerTab";
import SchemesMatcherTab from "./SchemesMatcherTab";
import DprReportTab from "./DprReportTab";
import { LocationTab, MarketingTab, VcAnalysisTab } from "./VcLocationMarketingTabs";
import SavedIdeasDrawer from "./SavedIdeasDrawer";
import FinancialAssistantTab from "./FinancialAssistantTab";
import LegalComplianceTab from "./LegalComplianceTab";
import PitchDeckTab from "./PitchDeckTab";

const VERDICT_CONFIG = {
  "STRONG BET": { color: "#00e676", bg: "rgba(0,230,118,0.08)", border: "rgba(0,230,118,0.32)" },
  "WORTH EXPLORING": { color: "#56ccf2", bg: "rgba(86,204,242,0.08)", border: "rgba(86,204,242,0.32)" },
  "PROCEED WITH CAUTION": { color: "#ffb830", bg: "rgba(255,184,48,0.08)", border: "rgba(255,184,48,0.32)" },
  "HARD PASS": { color: "#ff5e5e", bg: "rgba(255,94,94,0.08)", border: "rgba(255,94,94,0.32)" },
};

const EXAMPLES = [
  {
    idea: "Home-cooked millet tiffin & healthy lunch subscription for college students and IT workers using WhatsApp orders",
    location: "Mysuru, Karnataka",
    sector: "Food, Tiffin & Cloud Kitchen",
    budgetId: "under25k",
  },
  {
    idea: "On-demand solar pump & farm equipment rental + soil testing micro-service for smallholder villages",
    location: "Mandya, Karnataka (Rural)",
    sector: "Agritech & Rural Business",
    budgetId: "zero",
  },
  {
    idea: "Eco-friendly paper bag & biodegradable plate micro-manufacturing unit supplying local bakeries and kirana stores",
    location: "Hubballi, Karnataka",
    sector: "Manufacturing & Micro-Unit",
    budgetId: "25k-1l",
  },
  {
    idea: "Doorstep mobile, laptop & appliance repair service run by certified local technicians on a commission model",
    location: "Bengaluru Suburbs",
    sector: "Services, Repair & Home Care",
    budgetId: "zero",
  },
];

export default function IdeaValidatorTab({ onNavigateTab, activeStartupContext, onSyncStartupContext }) {
  const [lang, setLang] = useState(() => loadLanguage());
  const [view, setView] = useState("home"); // 'home' | 'saved'

  // Form inputs
  const [idea, setIdea] = useState("");
  const [targetLocation, setTargetLocation] = useState("");
  const [sector, setSector] = useState(SECTORS[0]);
  const [budgetId, setBudgetId] = useState("zero");
  const [founderProfileId, setFounderProfileId] = useState("general");
  const [areaType, setAreaType] = useState("urban");

  // Analysis state
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [currentIdeaId, setCurrentIdeaId] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("budget"); // 'budget' | 'schemes' | 'legal' | 'dpr' | 'assistant' | 'vc' | 'location' | 'marketing'
  const [checkedDocs, setCheckedDocs] = useState({});
  const [savedIdeas, setSavedIdeas] = useState(() => loadSavedIdeas());
  const [justSaved, setJustSaved] = useState(false);
  const [printMode, setPrintMode] = useState("full");

  const textareaRef = useRef(null);
  const resultsRef = useRef(null);

  useEffect(() => {
    saveLanguage(lang);
  }, [lang]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [idea]);

  const selectedBudget = BUDGET_TIERS.find((b) => b.id === budgetId) || BUDGET_TIERS[0];
  const selectedProfile =
    FOUNDER_PROFILES.find((p) => p.id === founderProfileId) || FOUNDER_PROFILES[0];

  async function handleAnalyze() {
    if (!idea.trim() || loading) return;
    setLoading(true);
    setResult(null);
    setError(null);
    setCheckedDocs({});
    setJustSaved(false);
    setCurrentIdeaId(`idea_${Date.now()}`);

    try {
      const parsed = await analyzeStartupIdea({
        idea,
        targetLocation,
        sector,
        budgetTier: selectedBudget,
        founderProfile: selectedProfile,
        areaType,
        langCode: lang,
      });
      setResult(parsed);
      setActiveTab("budget");
      if (onSyncStartupContext) {
        onSyncStartupContext({
          businessName: parsed.suggestedBusinessName || "My Startup",
          idea: idea.trim(),
          targetLocation: targetLocation.trim(),
          sector,
          budgetTier: selectedBudget,
          founderProfile: selectedProfile,
          areaType,
          result: parsed,
          bootstrapPlan: parsed.bootstrapPlan,
          dprReport: parsed.dprReport,
        });
      }
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSaveCurrentIdea(nextCheckedDocs = checkedDocs) {
    if (!result) return;
    const id = currentIdeaId || `idea_${Date.now()}`;
    setCurrentIdeaId(id);
    const updated = saveIdeaToDevice({
      id,
      idea: idea.trim(),
      targetLocation: targetLocation.trim(),
      sector,
      budgetId,
      founderProfileId,
      areaType,
      lang,
      result,
      checkedDocs: nextCheckedDocs,
    });
    setSavedIdeas(updated);
    setJustSaved(true);
  }

  function handleToggleDoc(docKey) {
    const next = { ...checkedDocs, [docKey]: !checkedDocs[docKey] };
    setCheckedDocs(next);
    if (currentIdeaId && savedIdeas.some((item) => item.id === currentIdeaId)) {
      handleSaveCurrentIdea(next);
    }
  }

  function handleLoadSaved(item) {
    setIdea(item.idea || "");
    setTargetLocation(item.targetLocation || "");
    setSector(item.sector || SECTORS[0]);
    setBudgetId(item.budgetId || "zero");
    setFounderProfileId(item.founderProfileId || "general");
    setAreaType(item.areaType || "urban");
    setResult(item.result || null);
    setCheckedDocs(item.checkedDocs || {});
    setCurrentIdeaId(item.id);
    setJustSaved(true);
    setActiveTab("budget");
    setView("home");
    if (onSyncStartupContext && item.result) {
      onSyncStartupContext({
        businessName: item.result.suggestedBusinessName || item.sector,
        idea: item.idea,
        targetLocation: item.targetLocation,
        sector: item.sector,
        budgetTier: BUDGET_TIERS.find((b) => b.id === item.budgetId) || BUDGET_TIERS[0],
        founderProfile: FOUNDER_PROFILES.find((p) => p.id === item.founderProfileId) || FOUNDER_PROFILES[0],
        areaType: item.areaType || "urban",
        result: item.result,
        bootstrapPlan: item.result.bootstrapPlan,
        dprReport: item.result.dprReport,
      });
    }
  }

  function handleDeleteSaved(id) {
    const updated = deleteSavedIdea(id);
    setSavedIdeas(updated);
    if (id === currentIdeaId) {
      setJustSaved(false);
    }
  }

  function triggerPrint(mode = "full") {
    setPrintMode(mode);
    setTimeout(() => {
      window.print();
      setTimeout(() => setPrintMode("full"), 500);
    }, 80);
  }

  const vc = result
    ? VERDICT_CONFIG[result.verdict] || VERDICT_CONFIG["WORTH EXPLORING"]
    : null;

  const isAlreadySaved = Boolean(
    justSaved || (currentIdeaId && savedIdeas.some((item) => item.id === currentIdeaId)),
  );

  const RESULT_TABS = [
    { id: "deck", label: "🎯 10-Slide Pitch Deck", accent: "#ff5e5e" },
    { id: "budget", label: `💸 ${t(lang, "tabBudget")}`, accent: "#00e676" },
    { id: "schemes", label: `🏛️ ${t(lang, "tabSchemes")}`, accent: "#ffb830" },
    { id: "legal", label: `⚖️ ${t(lang, "tabLegal")}`, accent: "#818cf8" },
    { id: "dpr", label: `📄 ${t(lang, "tabDpr")}`, accent: "#56ccf2" },
    { id: "assistant", label: `🤖 ${t(lang, "tabAssistant")}`, accent: "#00e676" },
    { id: "vc", label: `📊 ${t(lang, "tabVc")}`, accent: "#00e676" },
    { id: "location", label: `📍 ${t(lang, "tabLocation")}`, accent: "#56ccf2" },
    { id: "marketing", label: `📣 ${t(lang, "tabMarketing")}`, accent: "#c58aff" },
  ];

  return (
    <div style={{ maxWidth: 1040, margin: "0 auto" }}>
      {/* Top Controls / Subbar */}
      <div
        className="no-print"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          padding: "12px 16px",
          background: "rgba(15, 23, 42, 0.8)",
          borderRadius: 14,
          border: "1px solid rgba(255,255,255,0.08)",
          marginBottom: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            onClick={() => setView("home")}
            className={`nav-pill-btn ${view === "home" ? "active" : ""}`}
            style={{
              background: view === "home" ? "rgba(0, 230, 118, 0.18)" : "transparent",
              color: view === "home" ? "#00e676" : "#cbd5e1",
              borderColor: view === "home" ? "#00e676" : "rgba(255,255,255,0.1)",
            }}
          >
            💡 {t(lang, "navAnalyze")}
          </button>
          <button
            onClick={() => setView("saved")}
            className={`nav-pill-btn ${view === "saved" ? "active" : ""}`}
            style={{
              background: view === "saved" ? "rgba(86, 204, 242, 0.18)" : "transparent",
              color: view === "saved" ? "#56ccf2" : "#cbd5e1",
              borderColor: view === "saved" ? "#56ccf2" : "rgba(255,255,255,0.1)",
            }}
          >
            📁 {t(lang, "savedIdeas")} ({savedIdeas.length})
          </button>
        </div>

        {/* Language Switcher */}
        <div className="lang-switcher">
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              className={`lang-btn ${lang === item.code ? "active" : ""}`}
              onClick={() => setLang(item.code)}
              title={item.nativeName}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {view === "saved" ? (
        <SavedIdeasDrawer
          savedIdeas={savedIdeas}
          onLoad={handleLoadSaved}
          onDelete={handleDeleteSaved}
          lang={lang}
        />
      ) : (
        <>
          {/* Hero Header */}
          <div
            className="no-print"
            style={{
              textAlign: "center",
              padding: "24px 16px 20px",
              marginBottom: 16,
            }}
          >
            <div
              style={{
                display: "inline-block",
                padding: "4px 14px",
                borderRadius: 20,
                background: "rgba(0, 230, 118, 0.12)",
                border: "1px solid rgba(0, 230, 118, 0.3)",
                color: "#00e676",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                marginBottom: 10,
              }}
            >
              ✨ {t(lang, "heroBadge")}
            </div>
            <h2
              style={{
                margin: "0 0 8px",
                fontSize: 26,
                fontWeight: 900,
                letterSpacing: "-0.02em",
                color: "#f1efe9",
              }}
            >
              {t(lang, "heroTitle1")}{" "}
              <span
                style={{
                  background: "linear-gradient(135deg, #00e676 0%, #56ccf2 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {t(lang, "heroTitle2")}
              </span>
            </h2>
            <p
              style={{
                margin: "0 auto",
                maxWidth: 640,
                fontSize: 13.5,
                color: "rgba(241, 239, 233, 0.72)",
                lineHeight: 1.55,
              }}
            >
              {t(lang, "heroSubtitle")}
            </p>
          </div>

          {/* Input Form Card */}
          <div
            className="card no-print"
            style={{
              background: "rgba(15, 23, 42, 0.7)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: 16,
              padding: 24,
              marginBottom: 24,
            }}
          >
            {/* Idea Textarea */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <label className="field-label" style={{ margin: 0 }}>
                  {t(lang, "ideaLabel")}
                </label>
                <span style={{ fontSize: 11, color: "rgba(241,239,233,0.4)" }}>
                  {t(lang, "shortcutHint")}
                </span>
              </div>
              <textarea
                ref={textareaRef}
                className="field-textarea"
                rows={3}
                placeholder={t(lang, "ideaPlaceholder")}
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    handleAnalyze();
                  }
                }}
                style={{
                  fontSize: 14.5,
                  minHeight: 84,
                  resize: "vertical",
                  background: "rgba(5, 8, 16, 0.7)",
                  color: "#f1efe9",
                }}
              />
            </div>

            {/* Quick Sample Ideas */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "rgba(241,239,233,0.5)",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  marginBottom: 8,
                }}
              >
                ⚡ {t(lang, "sampleTitle")}
              </div>
              <div className="chip-row">
                {EXAMPLES.map((ex, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="chip-btn"
                    onClick={() => {
                      setIdea(ex.idea);
                      setTargetLocation(ex.location);
                      setSector(ex.sector);
                      setBudgetId(ex.budgetId);
                    }}
                    style={{ fontSize: 12, padding: "7px 11px" }}
                  >
                    📍 {ex.location} ({ex.sector.split(",")[0]})
                  </button>
                ))}
              </div>
            </div>

            {/* Form Fields Grid */}
            <div className="grid-2" style={{ marginBottom: 18 }}>
              <div>
                <label className="field-label">{t(lang, "locationLabel")}</label>
                <input
                  type="text"
                  className="field-input"
                  placeholder={t(lang, "locationPlaceholder")}
                  value={targetLocation}
                  onChange={(e) => setTargetLocation(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label">{t(lang, "sectorLabel")}</label>
                <select
                  className="field-select"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                >
                  {SECTORS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="field-label">{t(lang, "budgetLabel")}</label>
                <select
                  className="field-select"
                  value={budgetId}
                  onChange={(e) => setBudgetId(e.target.value)}
                >
                  {BUDGET_TIERS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="field-label">{t(lang, "profileLabel")}</label>
                <select
                  className="field-select"
                  value={founderProfileId}
                  onChange={(e) => setFounderProfileId(e.target.value)}
                >
                  {FOUNDER_PROFILES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Area Type Toggle & Submit Button */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 14,
                paddingTop: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "rgba(241,239,233,0.6)" }}>
                  {t(lang, "areaTypeLabel")}:
                </span>
                <button
                  type="button"
                  className={`chip-btn ${areaType === "urban" ? "active" : ""}`}
                  onClick={() => setAreaType("urban")}
                  style={{ fontSize: 12, padding: "6px 12px" }}
                >
                  🏙️ {t(lang, "areaUrban")}
                </button>
                <button
                  type="button"
                  className={`chip-btn ${areaType === "rural" ? "active" : ""}`}
                  onClick={() => setAreaType("rural")}
                  style={{ fontSize: 12, padding: "6px 12px" }}
                >
                  🌾 {t(lang, "areaRural")}
                </button>
              </div>

              <button
                type="button"
                className="primary-cta"
                onClick={handleAnalyze}
                disabled={loading || !idea.trim()}
                style={{ padding: "12px 28px", fontSize: 14 }}
              >
                {loading ? t(lang, "analyzingBtn") : t(lang, "analyzeBtn")}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div
              className="card no-print"
              style={{
                background: "rgba(255, 94, 94, 0.1)",
                borderColor: "rgba(255, 94, 94, 0.35)",
                color: "#ff7a7a",
                marginBottom: 20,
              }}
            >
              ⚠️ {error}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div
              className="card"
              style={{
                textAlign: "center",
                padding: "48px 24px",
                marginBottom: 24,
                background: "rgba(15, 23, 42, 0.6)",
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  margin: "0 auto 16px",
                  borderRadius: "50%",
                  border: "3px solid rgba(0, 230, 118, 0.2)",
                  borderTopColor: "#00e676",
                  animation: "spin 0.9s linear infinite",
                }}
              />
              <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 800 }}>
                {t(lang, "loadingTitle")}
              </h3>
              <p style={{ margin: 0, fontSize: 13, color: "rgba(241,239,233,0.6)" }}>
                {t(lang, "loadingSub")}
              </p>
            </div>
          )}

          {/* Results View */}
          {result && (
            <div ref={resultsRef} style={{ marginTop: 24 }}>
              {/* Verdict Summary Card */}
              <div
                className="card"
                style={{
                  background: vc.bg,
                  borderColor: vc.border,
                  marginBottom: 18,
                  padding: 24,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                    gap: 14,
                    marginBottom: 12,
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 800,
                          letterSpacing: "0.1em",
                          textTransform: "uppercase",
                          color: vc.color,
                        }}
                      >
                        {result.verdict}
                      </span>
                      <span
                        style={{
                          background: "rgba(255,255,255,0.08)",
                          padding: "2px 8px",
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 800,
                          color: "#f1efe9",
                          fontFamily: "monospace",
                        }}
                      >
                        {result.verdictScore}/100
                      </span>
                    </div>
                    <h3
                      style={{
                        margin: "0 0 6px",
                        fontSize: 22,
                        fontWeight: 900,
                        color: "#f1efe9",
                      }}
                    >
                      {result.suggestedBusinessName || "Your Proposed Venture"}
                    </h3>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 14.5,
                        color: "rgba(241, 239, 233, 0.85)",
                        lineHeight: 1.5,
                      }}
                    >
                      {result.oneLiner}
                    </p>
                  </div>

                  {/* Action buttons */}
                  <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      onClick={() => handleSaveCurrentIdea()}
                      className="nav-pill-btn"
                      style={{
                        background: isAlreadySaved ? "rgba(0,230,118,0.18)" : "rgba(255,255,255,0.06)",
                        borderColor: isAlreadySaved ? "#00e676" : "rgba(255,255,255,0.14)",
                        color: isAlreadySaved ? "#00e676" : "#f1efe9",
                      }}
                    >
                      {isAlreadySaved ? t(lang, "savedDone") : `💾 ${t(lang, "saveIdea")}`}
                    </button>
                    <button onClick={() => triggerPrint("full")} className="nav-pill-btn">
                      🖨️ {t(lang, "printReport")}
                    </button>
                  </div>
                </div>
              </div>

              {/* 1-Click Platform Integration Banner */}
              <div
                className="card no-print"
                style={{
                  background: "linear-gradient(135deg, rgba(0,230,118,0.1), rgba(86,204,242,0.08))",
                  borderColor: "rgba(0,230,118,0.35)",
                  marginBottom: 18,
                  padding: "16px 20px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 800, color: "#00e676", textTransform: "uppercase" }}>
                      ⚡ 1-Click Platform Integration
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#f1efe9", marginTop: 2 }}>
                      Carry "{result.suggestedBusinessName}" through the full Indian startup launch stages:
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      onClick={() => onNavigateTab && onNavigateTab("schemes")}
                      className="nav-pill-btn"
                      style={{ background: "rgba(255,184,48,0.15)", borderColor: "#ffb830", color: "#ffb830" }}
                    >
                      🏛️ Stage 2: Mudra / PMEGP Subsidy →
                    </button>
                    <button
                      onClick={() => onNavigateTab && onNavigateTab("legal")}
                      className="nav-pill-btn"
                      style={{ background: "rgba(129,140,248,0.15)", borderColor: "#818cf8", color: "#818cf8" }}
                    >
                      ⚖️ Stage 3: Karnataka Statutory Licences →
                    </button>
                    <button
                      onClick={() => onNavigateTab && onNavigateTab("legalVault")}
                      className="nav-pill-btn"
                      style={{ background: "rgba(197,138,255,0.15)", borderColor: "#c58aff", color: "#c58aff" }}
                    >
                      📜 Stage 4: Draft Founder Agreements →
                    </button>
                    <button
                      onClick={() => onNavigateTab && onNavigateTab("overview")}
                      className="nav-pill-btn"
                      style={{ background: "rgba(86,204,242,0.15)", borderColor: "#56ccf2", color: "#56ccf2" }}
                    >
                      📊 Stage 5: Model Cash Runway & Burn →
                    </button>
                  </div>
                </div>
              </div>

              {/* Result Sub-Tabs */}
              <div className="tabs-scroll no-print" style={{ marginBottom: 18 }}>
                {RESULT_TABS.map((tb) => (
                  <button
                    key={tb.id}
                    className="tab-btn"
                    onClick={() => setActiveTab(tb.id)}
                    style={{
                      background: activeTab === tb.id ? "rgba(255,255,255,0.12)" : "transparent",
                      color: activeTab === tb.id ? "#ffffff" : "rgba(241,239,233,0.65)",
                      borderBottom:
                        activeTab === tb.id ? `2px solid ${tb.accent}` : "2px solid transparent",
                    }}
                  >
                    {tb.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {activeTab === "deck" && (
                <PitchDeckTab
                  result={result}
                  targetLocation={targetLocation}
                  sector={sector}
                  lang={lang}
                />
              )}

              {activeTab === "budget" && (
                <BudgetPlannerTab
                  result={result}
                  budgetTier={selectedBudget}
                  lang={lang}
                  onGoToSchemes={() => setActiveTab("schemes")}
                  onGoToDpr={() => setActiveTab("dpr")}
                  onGoToAssistant={() => setActiveTab("assistant")}
                />
              )}

              {activeTab === "schemes" && (
                <SchemesMatcherTab
                  result={result}
                  budgetTier={selectedBudget}
                  founderProfile={selectedProfile}
                  areaType={areaType}
                  checkedDocs={checkedDocs}
                  onToggleDoc={handleToggleDoc}
                  lang={lang}
                />
              )}

              {activeTab === "legal" && <LegalComplianceTab lang={lang} />}

              {activeTab === "dpr" && (
                <DprReportTab
                  result={result}
                  idea={idea}
                  targetLocation={targetLocation}
                  sector={sector}
                  founderProfileLabel={selectedProfile.label}
                  areaType={areaType}
                  lang={lang}
                  onPrintDpr={() => triggerPrint("dpr")}
                />
              )}

              {activeTab === "assistant" && (
                <FinancialAssistantTab
                  result={result}
                  idea={idea}
                  sector={sector}
                  budgetTier={selectedBudget}
                  targetLocation={targetLocation}
                  lang={lang}
                />
              )}

              {activeTab === "vc" && <VcAnalysisTab result={result} />}

              {activeTab === "location" && <LocationTab result={result} />}

              {activeTab === "marketing" && <MarketingTab result={result} />}
            </div>
          )}
        </>
      )}
    </div>
  );
}
