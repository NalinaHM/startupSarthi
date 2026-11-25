import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Flame,
  Hourglass,
  Landmark,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatMoney, formatMonthShort } from '../utils/format.js';

export default function OverviewTab({ dashboard, onNavigate, activeStartupContext = null }) {
  const { workspace, has_data: hasData, kpis, monthly_series: monthly, forecast_series: forecast, expense_breakdown: expenses, alerts, summary } = dashboard;
  const currency = workspace?.currency || 'USD';

  if (!hasData) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
        <h2 style={{ marginTop: 0 }}>Your Startup Ledger Is Empty</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: 540, margin: '8px auto 22px' }}>
          Record your first revenue/expense entries manually, upload a financial CSV export, or reload the pre-seed SaaS demo dataset to explore InsightIQ.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => onNavigate('transactions')}>
            Add Manual Entry
          </button>
          <button className="btn" onClick={() => onNavigate('csv')}>
            Upload CSV File
          </button>
        </div>
      </div>
    );
  }

  const chartData = monthly.map((m) => ({
    ...m,
    label: formatMonthShort(m.month),
  }));

  const forecastData = [
    {
      label: formatMonthShort(monthly[monthly.length - 1].month) + ' (Now)',
      holtCash: kpis.current_cash,
      baselineCash: kpis.current_cash,
    },
    ...forecast.map((f) => ({
      label: formatMonthShort(f.month),
      holtCash: f.projected_cash_holt,
      baselineCash: f.projected_cash_baseline,
    })),
  ];

  const runwayDisplay = kpis.runway_months === null ? 'Sustainable' : `${kpis.runway_months} mo`;

  return (
    <>
      {activeStartupContext?.result && (
        <div
          className="card"
          style={{
            marginBottom: 16,
            background: "linear-gradient(135deg, rgba(86,204,242,0.1), rgba(0,230,118,0.08))",
            border: "1px solid rgba(86,204,242,0.3)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            padding: "14px 18px",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 800, color: "#56ccf2", textTransform: "uppercase" }}>
              ⚡ DPR Bank Model Active: "{activeStartupContext.businessName}"
            </div>
            <div style={{ fontSize: 13, color: "#f1efe9", marginTop: 3 }}>
              Fixed Capital: ₹{activeStartupContext.dprReport?.fixedCapitalINR?.toLocaleString("en-IN") || '85,000'} · Working Capital: ₹{activeStartupContext.dprReport?.workingCapitalINR?.toLocaleString("en-IN") || '65,000'} · Est. Break-Even: {activeStartupContext.bootstrapPlan?.breakEvenMonths || 4} Months
            </div>
          </div>
          <button
            onClick={() => onNavigate("validator")}
            className="nav-pill-btn"
            style={{ borderColor: "rgba(86,204,242,0.4)", color: "#56ccf2" }}
          >
            ← View Full DPR & Loan File
          </button>
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">
            <span>Cash Balance</span>
            <Landmark size={16} color="#4f46e5" />
          </div>
          <div className="kpi-value">{formatMoney(kpis.current_cash, currency)}</div>
          <div className="kpi-foot">Starting cash + cleared flows</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Latest Revenue</span>
            <TrendingUp size={16} color="#059669" />
          </div>
          <div className="kpi-value">{formatMoney(kpis.latest_revenue, currency)}</div>
          <div className="kpi-foot">
            {kpis.revenue_mom_pct !== null && kpis.revenue_mom_pct !== undefined ? (
              <span style={{ color: kpis.revenue_mom_pct >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                {kpis.revenue_mom_pct >= 0 ? <ArrowUpRight size={13} style={{ verticalAlign: 'middle' }} /> : <ArrowDownRight size={13} style={{ verticalAlign: 'middle' }} />}
                {kpis.revenue_mom_pct > 0 ? '+' : ''}{kpis.revenue_mom_pct}% MoM
              </span>
            ) : (
              `Period ${kpis.latest_month}`
            )}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Net Monthly Burn</span>
            <Flame size={16} color="#e11d48" />
          </div>
          <div className="kpi-value">{formatMoney(kpis.trailing_net_burn, currency)}/mo</div>
          <div className="kpi-foot">Gross burn: {formatMoney(kpis.trailing_gross_burn, currency)}/mo</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Estimated Runway</span>
            <Hourglass size={16} color="#d97706" />
          </div>
          <div className="kpi-value">{runwayDisplay}</div>
          <div className="kpi-foot">
            <span className={`pill pill-${kpis.runway_status}`}>{kpis.runway_label}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Latest Net Profit / Loss</span>
            <AlertTriangle size={16} color={kpis.latest_net_profit >= 0 ? '#059669' : '#e11d48'} />
          </div>
          <div className="kpi-value" style={{ color: kpis.latest_net_profit >= 0 ? 'var(--green)' : 'var(--red)' }}>
            {formatMoney(kpis.latest_net_profit, currency)}
          </div>
          <div className="kpi-foot">Pending receivables: {formatMoney(kpis.pending_revenue_total, currency)}</div>
        </div>
      </div>

      {summary && (
        <div className="card summary-box" style={{ marginBottom: 20 }}>
          <div className="card-header" style={{ marginBottom: 10 }}>
            <div>
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={17} color="#4f46e5" />
                Plain-English Monthly Intelligence ({summary.month_label})
              </h3>
              <p className="card-sub">Deterministic founder summary grounded in verified ledger figures</p>
            </div>
            <button className="btn" onClick={() => onNavigate('ask')}>
              Ask Follow-up Question
            </button>
          </div>
          <p className="summary-headline">{summary.headline}</p>
          <p className="summary-para"><strong>Cash Flow vs. Profit:</strong> {summary.cash_vs_profit_note}</p>
          <p className="summary-para"><strong>What Changed:</strong> {summary.drivers_narrative}</p>
          <p className="summary-para"><strong>Runway Outlook:</strong> {summary.runway_narrative}</p>
          <strong style={{ fontSize: 13, color: '#1e1b4b' }}>Recommended Actions:</strong>
          <ul className="rec-list">
            {summary.recommendations.map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Monthly Revenue, Expenses & Net Cash Flow</h3>
              <p className="card-sub">Accrual P&L bars alongside cleared net cash movement</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" fontSize={12} />
                <YAxis fontSize={12} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(val) => formatMoney(val, currency)} />
                <Legend />
                <Bar dataKey="revenue" name="Revenue" fill="#10b981" radius={[5, 5, 0, 0]} />
                <Bar dataKey="expense" name="Expenses" fill="#f43f5e" radius={[5, 5, 0, 0]} />
                <Line type="monotone" dataKey="net_cash_flow" name="Net Cash Flow" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">6-Month Cash Runway Forecast</h3>
              <p className="card-sub">Damped Holt trend projection vs trailing-burn baseline</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 290 }}>
            <ResponsiveContainer>
              <LineChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" fontSize={12} />
                <YAxis fontSize={12} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(val) => formatMoney(val, currency)} />
                <Legend />
                <Line type="monotone" dataKey="holtCash" name="Holt Trend Cash" stroke="#4f46e5" strokeWidth={2.5} />
                <Line type="monotone" dataKey="baselineCash" name="Trailing-Burn Baseline" stroke="#94a3b8" strokeDasharray="5 5" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-equal">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Expense Drivers ({summary?.month_label})</h3>
              <p className="card-sub">Where cash is being spent this period</p>
            </div>
          </div>
          {expenses.map((item) => (
            <div className="bar-row" key={item.category}>
              <div className="bar-label">
                <span><strong>{item.category}</strong></span>
                <span>{formatMoney(item.amount, currency)} ({item.share_pct}%)</span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${Math.min(100, item.share_pct)}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Early Warnings & Financial Signals</h3>
              <p className="card-sub">Automated checks for runway risk, spend spikes, and uncollected cash</p>
            </div>
          </div>
          <div className="alert-list">
            {alerts.map((alert, idx) => (
              <div className={`alert-item alert-${alert.severity}`} key={`${alert.code}-${idx}`}>
                <div className="alert-title">{alert.title}</div>
                <div className="alert-detail">{alert.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
