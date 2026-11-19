import { Download, FileText } from 'lucide-react';
import { api } from '../api/client.js';
import { formatMoney } from '../utils/format.js';

export default function ReportsTab({ dashboard, selectedMonth, onMonthChange }) {
  const { workspace, has_data: hasData, monthly_series: monthly, revenue_breakdown: revSplit, expense_breakdown: expSplit, summary, available_months: months = [] } = dashboard;
  const currency = workspace?.currency || 'USD';

  if (!hasData) {
    return (
      <div className="card">
        <h3 className="card-title">Profit & Loss and Monthly Reports</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
          Record transactions or import a CSV to generate Profit & Loss statements and monthly summaries.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div>
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={17} color="#4f46e5" /> Monthly Financial Summary & P&L Statement
            </h3>
            <p className="card-sub">Inspect accrual profit, cash inflows/outflows, and ending cash month by month</p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              className="select"
              style={{ width: 150 }}
              value={selectedMonth || summary?.month || ''}
              onChange={(e) => onMonthChange(e.target.value)}
            >
              {months.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <a className="btn btn-primary" href={api.exportReportUrl(selectedMonth || summary?.month)} download>
              <Download size={15} /> Export Markdown Report
            </a>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Revenue</th>
                <th>Expenses</th>
                <th>Net Profit / Loss</th>
                <th>Margin</th>
                <th>Cash Inflow</th>
                <th>Cash Outflow</th>
                <th>Net Cash Flow</th>
                <th>Ending Cash</th>
              </tr>
            </thead>
            <tbody>
              {monthly.map((row) => (
                <tr key={row.month} style={row.month === summary?.month ? { background: '#eef2ff' } : undefined}>
                  <td><strong>{row.month}</strong></td>
                  <td style={{ color: 'var(--green)', fontWeight: 600 }}>{formatMoney(row.revenue, currency)}</td>
                  <td>{formatMoney(row.expense, currency)}</td>
                  <td style={{ fontWeight: 700, color: row.net_profit >= 0 ? 'var(--green)' : 'var(--red)' }}>
                    {formatMoney(row.net_profit, currency)}
                  </td>
                  <td>{row.profit_margin_pct}%</td>
                  <td>{formatMoney(row.cash_inflow, currency)}</td>
                  <td>{formatMoney(row.cash_outflow, currency)}</td>
                  <td style={{ fontWeight: 600, color: row.net_cash_flow >= 0 ? 'var(--green)' : 'var(--red)' }}>
                    {formatMoney(row.net_cash_flow, currency)}
                  </td>
                  <td><strong>{formatMoney(row.ending_cash, currency)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid-equal">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Revenue Streams ({summary?.month_label})</h3>
              <p className="card-sub">Contribution by revenue category</p>
            </div>
          </div>
          {revSplit.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No revenue logged for this month.</p>
          ) : (
            revSplit.map((r) => (
              <div className="bar-row" key={r.category}>
                <div className="bar-label">
                  <span><strong>{r.category}</strong></span>
                  <span>{formatMoney(r.amount, currency)} ({r.share_pct}%)</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${Math.min(100, r.share_pct)}%`, background: '#10b981' }} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Expense Categories ({summary?.month_label})</h3>
              <p className="card-sub">Cost structure for selected period</p>
            </div>
          </div>
          {expSplit.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No expenses logged for this month.</p>
          ) : (
            expSplit.map((e) => (
              <div className="bar-row" key={e.category}>
                <div className="bar-label">
                  <span><strong>{e.category}</strong></span>
                  <span>{formatMoney(e.amount, currency)} ({e.share_pct}%)</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${Math.min(100, e.share_pct)}%`, background: '#f43f5e' }} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
