import { useState } from 'react';
import { Pencil, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { DEFAULT_CATEGORIES, formatMoney } from '../utils/format.js';

const EMPTY_FORM = {
  tx_date: new Date().toISOString().slice(0, 10),
  tx_type: 'expense',
  category: 'Cloud & Infrastructure',
  amount: '',
  status: 'cleared',
  description: '',
};

export default function TransactionsTab({
  workspace,
  transactionsData,
  onReload,
  notify,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [wsDraft, setWsDraft] = useState({
    name: workspace?.name || '',
    currency: workspace?.currency || 'USD',
    starting_cash: workspace?.starting_cash ?? 0,
  });

  const currency = workspace?.currency || 'USD';
  const rows = (transactionsData?.transactions || []).filter((tx) => {
    if (filterType && tx.tx_type !== filterType) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        tx.category.toLowerCase().includes(q) ||
        (tx.description || '').toLowerCase().includes(q) ||
        tx.tx_date.includes(q)
      );
    }
    return true;
  });

  async function handleSubmit(e) {
    e.preventDefault();
    const numericAmount = Number(form.amount);
    if (!numericAmount || numericAmount <= 0) {
      notify('Amount must be greater than zero.', 'err');
      return;
    }
    const payload = { ...form, amount: numericAmount };
    try {
      if (editingId) {
        await api.updateTransaction(editingId, payload);
        notify('Transaction updated.', 'ok');
      } else {
        await api.createTransaction(payload);
        notify('Transaction added and KPIs recalculated.', 'ok');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await onReload();
    } catch (err) {
      notify(err.message, 'err');
    }
  }

  function startEdit(tx) {
    setEditingId(tx.id);
    setForm({
      tx_date: tx.tx_date,
      tx_type: tx.tx_type,
      category: tx.category,
      amount: String(tx.amount),
      status: tx.status,
      description: tx.description || '',
    });
  }

  async function handleDelete(id) {
    try {
      await api.deleteTransaction(id);
      notify('Transaction deleted.', 'ok');
      await onReload();
    } catch (err) {
      notify(err.message, 'err');
    }
  }

  async function handleSaveWorkspace(e) {
    e.preventDefault();
    try {
      await api.updateWorkspace({
        name: wsDraft.name,
        currency: wsDraft.currency,
        starting_cash: Number(wsDraft.starting_cash),
      });
      notify('Startup workspace configuration saved.', 'ok');
      await onReload();
    } catch (err) {
      notify(err.message, 'err');
    }
  }

  const suggestions = DEFAULT_CATEGORIES[form.tx_type] || [];

  return (
    <>
      <div className="grid-equal">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">{editingId ? 'Edit Transaction' : 'Record Revenue or Expense'}</h3>
              <p className="card-sub">Manual entries immediately update P&L, cash burn, and runway</p>
            </div>
            {editingId && (
              <button
                className="btn"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
              >
                <RotateCcw size={14} /> Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid" style={{ marginBottom: 12 }}>
              <div className="field">
                <label>Date</label>
                <input
                  className="input"
                  type="date"
                  value={form.tx_date}
                  onChange={(e) => setForm({ ...form, tx_date: e.target.value })}
                  required
                />
              </div>

              <div className="field">
                <label>Type</label>
                <select
                  className="select"
                  value={form.tx_type}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    setForm({
                      ...form,
                      tx_type: nextType,
                      category: DEFAULT_CATEGORIES[nextType][0],
                    });
                  }}
                >
                  <option value="revenue">Revenue (+ Inflow)</option>
                  <option value="expense">Expense (- Outflow)</option>
                </select>
              </div>

              <div className="field">
                <label>Cash Status</label>
                <select
                  className="select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="cleared">Cleared (Cash Paid/Received)</option>
                  <option value="pending">Pending (Uncollected/Unpaid)</option>
                </select>
              </div>
            </div>

            <div className="form-grid" style={{ marginBottom: 14 }}>
              <div className="field">
                <label>Category</label>
                <input
                  className="input"
                  list="insightiq-categories"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                />
                <datalist id="insightiq-categories">
                  {suggestions.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div className="field">
                <label>Amount ({currency})</label>
                <input
                  className="input"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="e.g. 2500"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  required
                />
              </div>

              <div className="field">
                <label>Description</label>
                <input
                  className="input"
                  type="text"
                  placeholder="Optional memo or client name"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
            </div>

            <button className="btn btn-primary" type="submit">
              {editingId ? <Save size={15} /> : <Plus size={15} />}
              {editingId ? 'Save Changes' : 'Add Entry'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Startup Workspace Settings</h3>
              <p className="card-sub">Set opening cash reserve before recorded ledger dates</p>
            </div>
          </div>

          <form onSubmit={handleSaveWorkspace}>
            <div className="form-grid" style={{ marginBottom: 14 }}>
              <div className="field">
                <label>Startup Name</label>
                <input
                  className="input"
                  value={wsDraft.name}
                  onChange={(e) => setWsDraft({ ...wsDraft, name: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label>Currency Code</label>
                <select
                  className="select"
                  value={wsDraft.currency}
                  onChange={(e) => setWsDraft({ ...wsDraft, currency: e.target.value })}
                >
                  <option value="USD">USD ($)</option>
                  <option value="INR">INR (INR)</option>
                  <option value="EUR">EUR (EUR)</option>
                  <option value="GBP">GBP (GBP)</option>
                </select>
              </div>
              <div className="field">
                <label>Starting Cash Reserve</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  step="100"
                  value={wsDraft.starting_cash}
                  onChange={(e) => setWsDraft({ ...wsDraft, starting_cash: e.target.value })}
                  required
                />
              </div>
            </div>
            <button className="btn btn-primary" type="submit">
              <Save size={15} /> Update Settings
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Financial Ledger ({rows.length} entries)</h3>
            <p className="card-sub">Filter, edit, or delete manual and CSV-imported records</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              className="input"
              style={{ width: 220 }}
              placeholder="Search category or memo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="select"
              style={{ width: 150 }}
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="revenue">Revenue Only</option>
              <option value="expense">Expense Only</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Description</th>
                <th>Status</th>
                <th>Amount</th>
                <th style={{ width: 110 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 28 }}>
                    No matching transactions found.
                  </td>
                </tr>
              ) : (
                rows.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.tx_date}</td>
                    <td>
                      <span className={`pill ${tx.tx_type === 'revenue' ? 'pill-healthy' : 'pill-critical'}`}>
                        {tx.tx_type}
                      </span>
                    </td>
                    <td><strong>{tx.category}</strong></td>
                    <td style={{ color: 'var(--text-muted)' }}>{tx.description || '—'}</td>
                    <td>
                      <span className={`pill ${tx.status === 'cleared' ? 'pill-info' : 'pill-warning'}`}>
                        {tx.status}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: tx.tx_type === 'revenue' ? 'var(--green)' : 'var(--text-main)' }}>
                      {tx.tx_type === 'revenue' ? '+' : '-'}{formatMoney(tx.amount, currency)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn" style={{ padding: '6px 9px' }} onClick={() => startEdit(tx)} title="Edit">
                          <Pencil size={13} />
                        </button>
                        <button className="btn btn-danger" style={{ padding: '6px 9px' }} onClick={() => handleDelete(tx.id)} title="Delete">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
