export default function FounderJourneyStepper({ activeTab, onSelectTab, activeStartupContext }) {
  const STAGES = [
    {
      id: "validator",
      step: 1,
      title: "Discover",
      sub: "AI Validator & VC",
      icon: "💡",
      color: "#00e676",
    },
    {
      id: "schemes",
      step: 2,
      title: "Fund",
      sub: "Mudra & Subsidies",
      icon: "🏛️",
      color: "#ffb830",
    },
    {
      id: "legal",
      step: 3,
      title: "Licence",
      sub: "Statutory & Karnataka",
      icon: "⚖️",
      color: "#818cf8",
    },
    {
      id: "legalVault",
      step: 4,
      title: "Contracts",
      sub: "Agreements Vault",
      icon: "📜",
      color: "#c58aff",
    },
    {
      id: "overview",
      step: 5,
      title: "Treasury",
      sub: "Runway & Cash Burn",
      icon: "📊",
      color: "#56ccf2",
    },
    {
      id: "transactions",
      step: 6,
      title: "Ledger",
      sub: "Revenue & Costs",
      icon: "💳",
      color: "#00e676",
    },
    {
      id: "reports",
      step: 7,
      title: "Scale",
      sub: "P&L & Projections",
      icon: "📈",
      color: "#ffb830",
    },
  ];

  const currentIdx = STAGES.findIndex((s) => s.id === activeTab);

  return (
    <div
      className="card no-print"
      style={{
        marginBottom: 22,
        padding: "16px 20px",
        background: "rgba(15, 23, 42, 0.75)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        borderRadius: 16,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>🧭</span>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#00e676" }}>
              7-Stage Indian Founder Journey
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#f1efe9" }}>
              {activeStartupContext?.businessName
                ? `Active Venture: "${activeStartupContext.businessName}" (${activeStartupContext.sector || "India"})`
                : "No Startup Active — Start at Stage 1 to Auto-Configure Everything"}
            </div>
          </div>
        </div>

        {activeStartupContext?.result && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "4px 12px",
              background: "rgba(0, 230, 118, 0.1)",
              border: "1px solid rgba(0, 230, 118, 0.3)",
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 800,
              color: "#00e676",
            }}
          >
            <span>✓ {activeStartupContext.result.verdict} ({activeStartupContext.result.verdictScore}/100)</span>
          </div>
        )}
      </div>

      {/* Stepper Steps Bar */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 8,
          overflowX: "auto",
          paddingBottom: 4,
        }}
      >
        {STAGES.map((s, idx) => {
          const isActive = s.id === activeTab;
          const isPassed = currentIdx > idx;

          return (
            <button
              key={s.id}
              onClick={() => onSelectTab(s.id)}
              style={{
                background: isActive
                  ? `linear-gradient(135deg, ${s.color}22, rgba(255,255,255,0.06))`
                  : "rgba(255,255,255,0.025)",
                border: isActive
                  ? `2px solid ${s.color}`
                  : isPassed
                  ? "1px solid rgba(0, 230, 118, 0.25)"
                  : "1px solid rgba(255,255,255,0.08)",
                borderRadius: 12,
                padding: "8px 10px",
                textAlign: "left",
                cursor: "pointer",
                transition: "all 0.15s ease",
                minWidth: 110,
                color: "#f1efe9",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: isActive ? s.color : "#94a3b8" }}>
                  STAGE {s.step}
                </span>
                <span style={{ fontSize: 13 }}>{s.icon}</span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: isActive ? "#ffffff" : isPassed ? "#00e676" : "#cbd5e1", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {s.title}
              </div>
              <div style={{ fontSize: 10, color: "rgba(241,239,233,0.5)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {s.sub}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
