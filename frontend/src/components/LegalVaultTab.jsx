import { useState } from "react";
import { LEGAL_TEMPLATES } from "../data/legalTemplates";

export default function LegalVaultTab({ activeStartupContext, onNavigateTab }) {
  const [selectedTemplate, setSelectedTemplate] = useState(LEGAL_TEMPLATES[0]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [customParams, setCustomParams] = useState({
    businessName: activeStartupContext?.businessName || activeStartupContext?.suggestedBusinessName || "Namma Innovations Pvt Ltd",
    sector: activeStartupContext?.sector || "Technology & Software",
    city: activeStartupContext?.city || "Bengaluru",
    state: activeStartupContext?.state || "Karnataka",
    initialCapital: activeStartupContext?.bootstrapPlan?.minLaunchCostINR ? String(activeStartupContext.bootstrapPlan.minLaunchCostINR) : "50,000",
  });
  const [copiedId, setCopiedId] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const categories = ["All", ...new Set(LEGAL_TEMPLATES.map((t) => t.category))];

  const filtered = LEGAL_TEMPLATES.filter((t) => {
    const matchesCat = activeCategory === "All" || t.category === activeCategory;
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const activeContent = selectedTemplate ? selectedTemplate.content(customParams) : "";

  function handleCopy(template) {
    const text = template.content(customParams);
    navigator.clipboard.writeText(text);
    setCopiedId(template.id);
    setTimeout(() => setCopiedId(null), 2500);
  }

  function handleDownload(template) {
    const text = template.content(customParams);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = template.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", paddingBottom: 40 }}>
      {/* Top Banner */}
      <div
        className="card"
        style={{
          marginBottom: 20,
          background: "linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(16,185,129,0.08) 100%)",
          borderColor: "rgba(99,102,241,0.3)",
          borderRadius: 16,
          padding: 24,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 20, background: "rgba(99,102,241,0.2)", color: "#818cf8", fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
              📜 Indian Startup Legal Vault
            </div>
            <h2 style={{ margin: "0 0 6px", fontSize: 24, fontWeight: 900, color: "#f1efe9" }}>
              Investor-Grade Legal Agreements & Contracts
            </h2>
            <p style={{ margin: 0, fontSize: 13.5, color: "rgba(241,239,233,0.72)", maxWidth: 660, lineHeight: 1.55 }}>
              Standard Indian startup contracts drafted for the Companies Act (2013), Indian Contract Act (1872), and early-stage VC due diligence. Customize your startup name and download instant Word/Text files.
            </p>
          </div>

          {activeStartupContext?.businessName && (
            <div style={{ background: "rgba(0,230,118,0.1)", border: "1px solid rgba(0,230,118,0.3)", borderRadius: 12, padding: "10px 14px", fontSize: 12 }}>
              <div style={{ color: "#00e676", fontWeight: 800, marginBottom: 2 }}>⚡ AUTO-SYNCED FROM VALIDATOR</div>
              <div style={{ color: "#f1efe9", fontWeight: 700 }}>{activeStartupContext.businessName}</div>
              <div style={{ color: "rgba(241,239,233,0.6)" }}>{activeStartupContext.sector} · {activeStartupContext.state || "Karnataka"}</div>
            </div>
          )}
        </div>

        {/* Live Parameters Customizer */}
        <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
            ✏️ Customize Agreement Auto-Fill Variables
          </div>
          <div className="grid-4" style={{ gap: 10 }}>
            <div>
              <label className="field-label" style={{ marginBottom: 4, fontSize: 10 }}>Startup / Company Name</label>
              <input
                className="field-input"
                style={{ padding: "8px 12px", fontSize: 13 }}
                value={customParams.businessName}
                onChange={(e) => setCustomParams({ ...customParams, businessName: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" style={{ marginBottom: 4, fontSize: 10 }}>City / Taluk</label>
              <input
                className="field-input"
                style={{ padding: "8px 12px", fontSize: 13 }}
                value={customParams.city}
                onChange={(e) => setCustomParams({ ...customParams, city: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" style={{ marginBottom: 4, fontSize: 10 }}>State (Jurisdiction)</label>
              <input
                className="field-input"
                style={{ padding: "8px 12px", fontSize: 13 }}
                value={customParams.state}
                onChange={(e) => setCustomParams({ ...customParams, state: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" style={{ marginBottom: 4, fontSize: 10 }}>Initial Capital (INR)</label>
              <input
                className="field-input"
                style={{ padding: "8px 12px", fontSize: 13 }}
                value={customParams.initialCapital}
                onChange={(e) => setCustomParams({ ...customParams, initialCapital: e.target.value })}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`chip-btn ${activeCategory === cat ? "active" : ""}`}
              onClick={() => setActiveCategory(cat)}
              style={{ fontSize: 12, padding: "6px 12px" }}
            >
              {cat}
            </button>
          ))}
        </div>

        <input
          type="text"
          className="field-input"
          placeholder="🔍 Search legal templates (e.g. equity, NDA, IP, offer)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ maxWidth: 300, padding: "8px 14px", fontSize: 13 }}
        />
      </div>

      {/* Templates Card Grid */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {filtered.map((tpl) => {
          const isSelected = selectedTemplate?.id === tpl.id;
          return (
            <div
              key={tpl.id}
              className="card"
              style={{
                background: isSelected ? "rgba(99,102,241,0.08)" : "rgba(15,23,42,0.6)",
                borderColor: isSelected ? "#818cf8" : "rgba(255,255,255,0.09)",
                borderRadius: 14,
                padding: "18px 20px",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 14 }}>
                <div style={{ flex: 1, minWidth: 260 }}>
                  <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#f1efe9" }}>{tpl.title}</span>
                    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 6, background: "rgba(0,230,118,0.12)", color: "#00e676", fontWeight: 700 }}>
                      {tpl.badge}
                    </span>
                    <span style={{ fontSize: 11, color: "rgba(241,239,233,0.4)" }}>• {tpl.category}</span>
                  </div>

                  <p style={{ margin: "0 0 10px", fontSize: 13, color: "rgba(241,239,233,0.7)", lineHeight: 1.5 }}>
                    {tpl.summary}
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {tpl.tags.map((tag, tIdx) => (
                      <span key={tIdx} style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, background: "rgba(255,255,255,0.05)", color: "#cbd5e1" }}>
                        🏷️ {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    onClick={() => {
                      setSelectedTemplate(tpl);
                      setPreviewOpen(true);
                    }}
                    className="nav-pill-btn"
                    style={{ background: "rgba(99,102,241,0.18)", borderColor: "rgba(99,102,241,0.4)", color: "#818cf8" }}
                  >
                    👁️ Preview & Edit
                  </button>
                  <button
                    onClick={() => handleCopy(tpl)}
                    className="nav-pill-btn"
                    style={{ borderColor: copiedId === tpl.id ? "#00e676" : "rgba(255,255,255,0.14)", color: copiedId === tpl.id ? "#00e676" : "#f1efe9" }}
                  >
                    {copiedId === tpl.id ? "Copied ✓" : "📋 Copy"}
                  </button>
                  <button
                    onClick={() => handleDownload(tpl)}
                    className="nav-pill-btn"
                    style={{ background: "rgba(0,230,118,0.12)", borderColor: "rgba(0,230,118,0.35)", color: "#00e676" }}
                  >
                    ⬇️ Download .txt
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview Modal */}
      {previewOpen && selectedTemplate && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            backdropFilter: "blur(8px)",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            className="card"
            style={{
              width: "100%",
              maxWidth: 860,
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
              background: "#0d1322",
              borderColor: "rgba(99,102,241,0.35)",
              padding: 24,
              boxShadow: "0 20px 50px rgba(0,0,0,0.7)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: "0 0 2px", fontSize: 18, fontWeight: 900, color: "#f1efe9" }}>
                  {selectedTemplate.title}
                </h3>
                <div style={{ fontSize: 12, color: "#00e676" }}>Auto-populated for {customParams.businessName}</div>
              </div>
              <button
                onClick={() => setPreviewOpen(false)}
                className="btn-icon"
                style={{ fontSize: 18, color: "#94a3b8", background: "transparent", border: "none", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            <textarea
              readOnly
              value={activeContent}
              style={{
                flex: 1,
                minHeight: 380,
                background: "rgba(5,8,16,0.85)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 10,
                color: "#e2e8f0",
                fontFamily: "monospace",
                fontSize: 12.5,
                lineHeight: 1.6,
                padding: 16,
                resize: "none",
                outline: "none",
                whiteSpace: "pre-wrap",
              }}
            />

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
              <span style={{ fontSize: 12, color: "rgba(241,239,233,0.5)" }}>
                Tip: Review with a qualified Indian legal counsel before final execution.
              </span>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={() => handleCopy(selectedTemplate)}
                  className="nav-pill-btn"
                  style={{ color: copiedId === selectedTemplate.id ? "#00e676" : "#f1efe9" }}
                >
                  {copiedId === selectedTemplate.id ? "Copied ✓" : "📋 Copy to Clipboard"}
                </button>
                <button
                  onClick={() => handleDownload(selectedTemplate)}
                  className="primary-cta"
                  style={{ padding: "8px 18px", fontSize: 13 }}
                >
                  ⬇️ Download Agreement
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
