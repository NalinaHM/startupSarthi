import { useState } from 'react';
import { Building2, X } from 'lucide-react';
import { api, saveSession } from '../api/client.js';

export default function WorkspaceModal({ isOpen, onClose, onCreated, notify }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    currency: 'USD',
    starting_cash: 50000,
  });

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.createWorkspace({
        name: form.name.trim(),
        currency: form.currency,
        starting_cash: parseFloat(form.starting_cash) || 0,
      });
      notify(`Workspace "${res.name}" created!`, 'ok');
      onCreated(res);
      onClose();
    } catch (err) {
      notify(err.message, 'err');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: '#eef2ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4f46e5',
              }}
            >
              <Building2 size={18} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 17, color: '#0f172a' }}>Add Startup Workspace</h2>
              <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>
                Keep separate financial records for each company or project
              </p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}>
          <div>
            <label className="field-label">Company / Startup Name</label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="e.g. Apex Labs or CloudMetrics"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="field-label">Reporting Currency</label>
              <select
                className="form-input"
                value={form.currency}
                onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
              >
                <option value="USD">USD ($)</option>
                <option value="INR">INR (₹)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
            <div>
              <label className="field-label">Opening Cash Balance</label>
              <input
                type="number"
                min="0"
                step="500"
                className="form-input"
                value={form.starting_cash}
                onChange={(e) => setForm((p) => ({ ...p, starting_cash: e.target.value }))}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Startup Workspace'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
