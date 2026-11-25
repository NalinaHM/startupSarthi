import { useState } from "react";
import { formatINR } from "../data/schemes";

export default function PitchDeckTab({ result, targetLocation, sector, lang = "en" }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  if (!result) return null;

  const ms = result.marketSize || {};
  const dpr = result.dprReport || {};
  const plan = result.bootstrapPlan || {};
  const mkt = result.marketingStrategy || {};

  const SLIDES = [
    {
      num: 1,
      badge: "Venture Overview",
      title: result.suggestedBusinessName || "Startup Venture",
      subtitle: result.oneLiner || "Innovative Indian Startup Solution",
      tagline: `Sector: ${sector} · Base: ${targetLocation || "Karnataka, India"}`,
      content: (
        <div style={{ textAlign: "center", padding: "30px 20px" }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>🚀</div>
          <h2 style={{ fontSize: 32, fontWeight: 900, margin: "0 0 10px", color: "#f1efe9" }}>
            {result.suggestedBusinessName || "Startup Venture"}
          </h2>
          <p style={{ fontSize: 18, color: "#00e676", fontWeight: 700, margin: "0 auto 16px", maxWidth: 600 }}>
            "{result.oneLiner}"
          </p>
          <div style={{ display: "inline-flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            <span style={{ padding: "6px 14px", borderRadius: 20, background: "rgba(0,230,118,0.12)", color: "#00e676", fontSize: 13, fontWeight: 700 }}>
              📍 {targetLocation || "India"}
            </span>
            <span style={{ padding: "6px 14px", borderRadius: 20, background: "rgba(86,204,242,0.12)", color: "#56ccf2", fontSize: 13, fontWeight: 700 }}>
              🏢 {sector}
            </span>
            <span style={{ padding: "6px 14px", borderRadius: 20, background: "rgba(197,138,255,0.12)", color: "#c58aff", fontSize: 13, fontWeight: 700 }}>
              ★ VC Verdict: {result.verdict} ({result.verdictScore}/100)
            </span>
          </div>
        </div>
      ),
    },
    {
      num: 2,
      badge: "The Problem",
      title: "Real & Urgent Customer Pain Point",
      subtitle: "Why existing market alternatives fail customers today",
      content: (
        <div style={{ padding: "20px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <div style={{ padding: "8px 16px", borderRadius: 12, background: "rgba(255,94,94,0.15)", color: "#ff5e5e", fontSize: 18, fontWeight: 900 }}>
              Pain Score: {result.problemStrength?.score || 8}/10
            </div>
            <span style={{ fontSize: 14, color: "rgba(241,239,233,0.7)" }}>High urgency customer bottleneck</span>
          </div>
          <div className="card" style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,94,94,0.25)", padding: 22 }}>
            <h4 style={{ margin: "0 0 10px", fontSize: 16, color: "#ff7a7a" }}>Critical Market Gap:</h4>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: "rgba(241,239,233,0.9)" }}>
              {result.problemStrength?.analysis || "Customers currently face high costs, lack of local availability, and fragmented informal services with zero accountability."}
            </p>
          </div>
        </div>
      ),
    },
    {
      num: 3,
      badge: "The Solution",
      title: "Lean & Scalable Product Solution",
      subtitle: "Solving the problem at a fraction of incumbent cost",
      content: (
        <div style={{ padding: "20px 0" }}>
          <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
            <div className="card" style={{ background: "rgba(0,230,118,0.06)", borderColor: "rgba(0,230,118,0.25)", padding: 18 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#00e676", textTransform: "uppercase", marginBottom: 6 }}>
                💡 Proposed Offering
              </div>
              <p style={{ margin: 0, fontSize: 14, color: "#f1efe9", lineHeight: 1.6 }}>
                {dpr.businessModelSummary || result.oneLiner}
              </p>
            </div>
            <div className="card" style={{ background: "rgba(86,204,242,0.06)", borderColor: "rgba(86,204,242,0.25)", padding: 18 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#56ccf2", textTransform: "uppercase", marginBottom: 6 }}>
                ⚡ Bootstrap Advantage
              </div>
              <p style={{ margin: 0, fontSize: 14, color: "#f1efe9", lineHeight: 1.6 }}>
                {plan.cashflowStrategy || "Pre-selling to early adopters, zero-debt operations, and hyper-local trust."}
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      num: 4,
      badge: "Market Sizing",
      title: "Market Opportunity (TAM / SAM / SOM)",
      subtitle: "Addressable market in India and regional target hubs",
      content: (
        <div style={{ padding: "20px 0" }}>
          <div className="grid-3" style={{ gap: 14, marginBottom: 20 }}>
            <div className="card" style={{ textAlign: "center", background: "rgba(86,204,242,0.08)", borderColor: "rgba(86,204,242,0.3)", padding: 20 }}>
              <div style={{ fontSize: 11, color: "rgba(241,239,233,0.5)", textTransform: "uppercase", fontWeight: 800, marginBottom: 6 }}>Total Addressable (TAM)</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: "#56ccf2" }}>{ms.tam || "₹3,500 Cr"}</div>
              <div style={{ fontSize: 11, color: "rgba(241,239,233,0.5)", marginTop: 4 }}>Entire Indian Market</div>
            </div>
            <div className="card" style={{ textAlign: "center", background: "rgba(0,230,118,0.08)", borderColor: "rgba(0,230,118,0.3)", padding: 20 }}>
              <div style={{ fontSize: 11, color: "rgba(241,239,233,0.5)", textTransform: "uppercase", fontWeight: 800, marginBottom: 6 }}>Serviceable Addressable (SAM)</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: "#00e676" }}>{ms.sam || "₹400 Cr"}</div>
              <div style={{ fontSize: 11, color: "rgba(241,239,233,0.5)", marginTop: 4 }}>Regional & State Segment</div>
            </div>
            <div className="card" style={{ textAlign: "center", background: "rgba(255,184,48,0.08)", borderColor: "rgba(255,184,48,0.3)", padding: 20 }}>
              <div style={{ fontSize: 11, color: "rgba(241,239,233,0.5)", textTransform: "uppercase", fontWeight: 800, marginBottom: 6 }}>Serviceable Obtainable (SOM)</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: "#ffb830" }}>{ms.som || "₹12 Cr"}</div>
              <div style={{ fontSize: 11, color: "rgba(241,239,233,0.5)", marginTop: 4 }}>Realistic Year 1–3 Capture</div>
            </div>
          </div>
          <div className="card" style={{ padding: "14px 18px", background: "rgba(255,255,255,0.03)" }}>
            <strong>Market Insight:</strong> <span style={{ color: "rgba(241,239,233,0.8)" }}>{ms.insight}</span>
          </div>
        </div>
      ),
    },
    {
      num: 5,
      badge: "Business Model",
      title: "Revenue Streams & Cash Generation",
      subtitle: "How this startup makes money and scales margins",
      content: (
        <div style={{ padding: "20px 0" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {(result.revenueModels || []).map((rm, idx) => (
              <div key={idx} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px", borderLeft: "4px solid #00e676" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#f1efe9" }}>{rm.model}</div>
                  <div style={{ fontSize: 13, color: "rgba(241,239,233,0.7)", marginTop: 3 }}>{rm.rationale}</div>
                </div>
                <span style={{ padding: "4px 10px", borderRadius: 8, background: "rgba(0,230,118,0.12)", color: "#00e676", fontSize: 12, fontWeight: 800, textTransform: "uppercase" }}>
                  {rm.fit || "High"} Fit
                </span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      num: 6,
      badge: "Defensibility",
      title: "Competitive Moat & Unfair Advantage",
      subtitle: "Why competitors and large incumbents cannot easily copy this",
      content: (
        <div style={{ padding: "20px 0" }}>
          <div className="card" style={{ background: "rgba(197,138,255,0.08)", borderColor: "rgba(197,138,255,0.3)", padding: 22, marginBottom: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 800, color: "#c58aff", textTransform: "uppercase" }}>
                🛡️ Moat Type: {result.moat?.type || "Local Network Advantage"}
              </span>
              <span style={{ fontSize: 16, fontWeight: 900, color: "#c58aff", fontFamily: "monospace" }}>
                Score: {result.moat?.score || 7}/10
              </span>
            </div>
            <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: "rgba(241,239,233,0.9)" }}>
              {result.moat?.explanation}
            </p>
          </div>
        </div>
      ),
    },
    {
      num: 7,
      badge: "Go-To-Market",
      title: "3-Phase GTM Strategy & Growth Hacks",
      subtitle: "Customer acquisition plan from ₹0 to scale",
      content: (
        <div style={{ padding: "20px 0" }}>
          <div className="grid-3" style={{ gap: 12, marginBottom: 16 }}>
            {[result.gtm?.phase1, result.gtm?.phase2, result.gtm?.phase3].map((ph, idx) => (
              <div key={idx} className="card" style={{ background: "rgba(0,0,0,0.3)", borderColor: "rgba(255,255,255,0.08)", padding: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#00e676", textTransform: "uppercase", marginBottom: 6 }}>
                  Phase {idx + 1}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: "#f1efe9", marginBottom: 8 }}>
                  {ph?.title}
                </div>
                <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: "rgba(241,239,233,0.7)", lineHeight: 1.5 }}>
                  {(ph?.tactics || []).map((tac, tIdx) => (
                    <li key={tIdx} style={{ marginBottom: 4 }}>{tac}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="card" style={{ padding: "12px 16px", background: "rgba(197,138,255,0.06)", borderColor: "rgba(197,138,255,0.2)" }}>
            <span style={{ color: "#c58aff", fontWeight: 700 }}>⚡ Campaign Hook: </span>
            <span style={{ fontStyle: "italic", color: "#f1efe9" }}>"{mkt.messagingHook || "Solve real problems, grow profitably."}"</span>
          </div>
        </div>
      ),
    },
    {
      num: 8,
      badge: "Financial Projections",
      title: "Year 1 Projections & Break-Even",
      subtitle: "Revenue, monthly expenses, profit margins, and break-even timeline",
      content: (
        <div style={{ padding: "20px 0" }}>
          <div className="grid-3" style={{ gap: 12, marginBottom: 16 }}>
            <div className="card" style={{ textAlign: "center", padding: 16, background: "rgba(0,230,118,0.06)" }}>
              <div style={{ fontSize: 11, color: "rgba(241,239,233,0.5)" }}>Lean Launch Cost</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: "#00e676" }}>{formatINR(plan.minLaunchCostINR || 25000)}</div>
            </div>
            <div className="card" style={{ textAlign: "center", padding: 16, background: "rgba(86,204,242,0.06)" }}>
              <div style={{ fontSize: 11, color: "rgba(241,239,233,0.5)" }}>Break-Even Target</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: "#56ccf2" }}>{plan.breakEvenMonths || 4} Months</div>
            </div>
            <div className="card" style={{ textAlign: "center", padding: 16, background: "rgba(255,184,48,0.06)" }}>
              <div style={{ fontSize: 11, color: "rgba(241,239,233,0.5)" }}>Total Project DPR</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: "#ffb830" }}>{formatINR(dpr.totalProjectCostINR || 150000)}</div>
            </div>
          </div>
          <table className="dpr-table" style={{ borderRadius: 10, overflow: "hidden" }}>
            <thead>
              <tr>
                <th>Timeline Period</th>
                <th>Projected Monthly Revenue</th>
                <th>Estimated Profit / Mo</th>
              </tr>
            </thead>
            <tbody>
              {(dpr.monthlyProjections || []).map((row, idx) => (
                <tr key={idx}>
                  <td>{row.period}</td>
                  <td>{formatINR(row.monthlyRevenueINR)}</td>
                  <td style={{ fontWeight: 800, color: "#00e676" }}>{formatINR(row.monthlyProfitINR)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
    {
      num: 9,
      badge: "The Ask",
      title: "Funding Ask & Government Subsidy Mix",
      subtitle: "Capital structure utilizing Mudra, PMEGP subsidy, and founder equity",
      content: (
        <div style={{ padding: "20px 0" }}>
          <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
            <div className="card" style={{ padding: 20, background: "rgba(0,230,118,0.08)", borderColor: "rgba(0,230,118,0.3)" }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#00e676", textTransform: "uppercase", marginBottom: 6 }}>
                Means of Finance (Capital Stack)
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Promoter Margin (Own Share):</span>
                  <strong>{formatINR(dpr.ownContributionINR || 15000)}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", color: "#00e676" }}>
                  <span>PMEGP Govt Subsidy (Non-Repayable):</span>
                  <strong>{formatINR(dpr.govtSubsidyEstINR || 37500)}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", color: "#ffb830" }}>
                  <span>Bank Loan / Mudra Kishore:</span>
                  <strong>{formatINR(dpr.bankLoanRequiredINR || 97500)}</strong>
                </div>
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 8, display: "flex", justifyContent: "space-between", fontWeight: 800 }}>
                  <span>Total Capital Required:</span>
                  <span>{formatINR(dpr.totalProjectCostINR || 150000)}</span>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 20, background: "rgba(86,204,242,0.06)", borderColor: "rgba(86,204,242,0.25)" }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#56ccf2", textTransform: "uppercase", marginBottom: 6 }}>
                Use of Funds Allocation
              </div>
              <ul style={{ margin: "12px 0 0", paddingLeft: 18, fontSize: 13, color: "rgba(241,239,233,0.8)", lineHeight: 1.8 }}>
                <li>Setup, Equipment & Licences: ~45%</li>
                <li>Initial Inventory & Raw Materials: ~30%</li>
                <li>Local Customer Acquisition & Digital Presence: ~15%</li>
                <li>Contingency Reserve: ~10%</li>
              </ul>
            </div>
          </div>
        </div>
      ),
    },
    {
      num: 10,
      badge: "Founder Commitment",
      title: "Join Us in Launching This Venture",
      subtitle: "Contact information & next statutory steps",
      content: (
        <div style={{ textAlign: "center", padding: "30px 20px" }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>🤝</div>
          <h3 style={{ fontSize: 24, fontWeight: 900, color: "#f1efe9", margin: "0 0 10px" }}>
            Ready to Build "{result.suggestedBusinessName}"
          </h3>
          <p style={{ fontSize: 14, color: "rgba(241,239,233,0.7)", maxWidth: 540, margin: "0 auto 20px" }}>
            Project validated with StartupSarthi AI. Bank DPR and Karnataka compliance filings prepared.
          </p>
          <div style={{ display: "inline-block", padding: "14px 28px", borderRadius: 12, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.12)" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#00e676" }}>Founders: [Applicant Full Name]</div>
            <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>Location: {targetLocation || "Karnataka, India"}</div>
          </div>
        </div>
      ),
    },
  ];

  const slide = SLIDES[currentSlide];

  return (
    <div className="non-dpr-section" style={{ maxWidth: 960, margin: "0 auto" }}>
      {/* Top Slide Controls */}
      <div
        className="card no-print"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          padding: "12px 18px",
          marginBottom: 16,
          background: "rgba(15, 23, 42, 0.8)",
          borderRadius: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 18 }}>🎯</span>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "#00e676" }}>
              10-Slide Investor & Incubator Pitch Deck
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#f1efe9" }}>
              Slide {slide.num} of 10: {slide.badge}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            onClick={() => setCurrentSlide((prev) => Math.max(0, prev - 1))}
            disabled={currentSlide === 0}
            className="nav-pill-btn"
            style={{ padding: "6px 12px" }}
          >
            ← Previous
          </button>
          <span style={{ fontSize: 12, fontFamily: "monospace", color: "#94a3b8", padding: "0 4px" }}>
            {currentSlide + 1} / 10
          </span>
          <button
            onClick={() => setCurrentSlide((prev) => Math.min(SLIDES.length - 1, prev + 1))}
            disabled={currentSlide === SLIDES.length - 1}
            className="nav-pill-btn"
            style={{ padding: "6px 12px" }}
          >
            Next →
          </button>
          <button
            onClick={() => window.print()}
            className="primary-cta"
            style={{ padding: "6px 14px", fontSize: 12, marginLeft: 6 }}
          >
            🖨️ Print Deck
          </button>
        </div>
      </div>

      {/* Main Slide Canvas */}
      <div
        className="card"
        style={{
          minHeight: 440,
          background: "linear-gradient(135deg, #0d1424 0%, #080c16 100%)",
          border: "2px solid rgba(99,102,241,0.3)",
          borderRadius: 20,
          padding: "32px 36px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Slide Header */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ padding: "4px 12px", borderRadius: 20, background: "rgba(99,102,241,0.2)", color: "#818cf8", fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              SLIDE {slide.num} • {slide.badge}
            </span>
            <span style={{ fontSize: 11, color: "rgba(241,239,233,0.4)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              StartupSarthi Pitch Suite
            </span>
          </div>

          <h2 style={{ margin: "0 0 6px", fontSize: 24, fontWeight: 900, color: "#f1efe9" }}>
            {slide.title}
          </h2>
          <p style={{ margin: 0, fontSize: 13.5, color: "rgba(241,239,233,0.65)" }}>
            {slide.subtitle}
          </p>
        </div>

        {/* Slide Main Content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {slide.content}
        </div>

        {/* Slide Footer */}
        <div
          style={{
            paddingTop: 16,
            borderTop: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 11,
            color: "rgba(241,239,233,0.4)",
          }}
        >
          <span>{result.suggestedBusinessName || "Startup"} · Confidential VC Deck</span>
          <span>Slide {slide.num} of 10</span>
        </div>
      </div>

      {/* Slide Thumbnails Rail */}
      <div
        className="no-print"
        style={{
          display: "flex",
          gap: 8,
          overflowX: "auto",
          marginTop: 16,
          padding: "6px 2px",
        }}
      >
        {SLIDES.map((s, idx) => (
          <button
            key={s.num}
            onClick={() => setCurrentSlide(idx)}
            style={{
              flex: "0 0 auto",
              padding: "6px 12px",
              borderRadius: 8,
              background: currentSlide === idx ? "rgba(99,102,241,0.25)" : "rgba(255,255,255,0.04)",
              border: currentSlide === idx ? "1px solid #818cf8" : "1px solid rgba(255,255,255,0.08)",
              color: currentSlide === idx ? "#ffffff" : "#94a3b8",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            {s.num}. {s.badge}
          </button>
        ))}
      </div>
    </div>
  );
}
