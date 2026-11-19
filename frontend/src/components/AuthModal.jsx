import { useState } from 'react';
import { KeyRound, Lock, Mail, Sparkles, User, X } from 'lucide-react';
import { api, saveSession } from '../api/client.js';

export default function AuthModal({ isOpen, onClose, onAuthSuccess, notify }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: '',
    password: '',
    full_name: '',
    startup_name: '',
    currency: 'USD',
    starting_cash: 50000,
  });

  if (!isOpen) return null;

  function handleChange(field, val) {
    setForm((prev) => ({ ...prev, [field]: val }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({
          email: form.email,
          password: form.password,
        });
        saveSession(res.access_token, res.user, res.active_workspace?.id);
        notify(`Welcome back, ${res.user.full_name}!`, 'ok');
        onAuthSuccess(res.user, res.active_workspace);
      } else {
        const res = await api.register({
          email: form.email,
          password: form.password,
          full_name: form.full_name,
          startup_name: form.startup_name || `${form.full_name}'s Startup`,
          currency: form.currency,
          starting_cash: parseFloat(form.starting_cash) || 0,
        });
        saveSession(res.access_token, res.user, res.active_workspace?.id);
        notify(`Account created for ${res.active_workspace?.name}!`, 'ok');
        onAuthSuccess(res.user, res.active_workspace);
      }
      onClose();
    } catch (err) {
      notify(err.message, 'err');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setLoading(true);
    try {
      const res = await api.login({
        email: 'demo@insightiq.local',
        password: 'password123',
      });
      saveSession(res.access_token, res.user, res.active_workspace?.id);
      notify('Logged in as Demo Founder.', 'ok');
      onAuthSuccess(res.user, res.active_workspace);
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
          <div>
            <h2 style={{ margin: 0, fontSize: 18, color: '#0f172a' }}>
              {mode === 'login' ? 'Sign In to InsightIQ' : 'Create Founder Account'}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
              Protected, tenant-isolated startup financial intelligence
            </p>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="tab-pill-group" style={{ margin: '14px 0 18px' }}>
          <button
            className={`tab-pill ${mode === 'login' ? 'active' : ''}`}
            onClick={() => setMode('login')}
            type="button"
          >
            Sign In
          </button>
          <button
            className={`tab-pill ${mode === 'register' ? 'active' : ''}`}
            onClick={() => setMode('register')}
            type="button"
          >
            New Founder Register
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {mode === 'register' && (
            <>
              <div>
                <label className="field-label">Your Full Name</label>
                <div className="input-group">
                  <User size={15} className="input-icon" />
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="Alex Morgan"
                    value={form.full_name}
                    onChange={(e) => handleChange('full_name', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Startup or Business Name</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="NovaFlow AI"
                  value={form.startup_name}
                  onChange={(e) => handleChange('startup_name', e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label">Currency</label>
                  <select
                    className="form-input"
                    value={form.currency}
                    onChange={(e) => handleChange('currency', e.target.value)}
                  >
                    <option value="USD">USD ($)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
                <div>
                  <label className="field-label">Opening Cash</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    className="form-input"
                    value={form.starting_cash}
                    onChange={(e) => handleChange('starting_cash', e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="field-label">Founder Email</label>
            <div className="input-group">
              <Mail size={15} className="input-icon" />
              <input
                type="email"
                required
                className="form-input"
                placeholder="founder@startup.com"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="field-label">Password</label>
            <div className="input-group">
              <Lock size={15} className="input-icon" />
              <input
                type="password"
                required
                minLength={6}
                className="form-input"
                placeholder="••••••••••••"
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', marginTop: 6 }}
          >
            {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In to Workspace' : 'Create Protected Workspace'}
          </button>
        </form>

        <div style={{ margin: '16px 0', textAlign: 'center', position: 'relative' }}>
          <div style={{ borderTop: '1px solid #e2e8f0', margin: '10px 0' }} />
          <span
            style={{
              position: 'absolute',
              top: '-10px',
              left: '50%',
              transform: 'translateX(-50%)',
              background: '#fff',
              padding: '0 8px',
              color: '#94a3b8',
              fontSize: 11,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Or Instant Demo
          </span>
        </div>

        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={loading}
          className="btn"
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            background: '#f8fafc',
            border: '1px dashed #cbd5e1',
          }}
        >
          <Sparkles size={15} color="#6366f1" />
          <span>1-Click Continue as Demo Founder</span>
        </button>
      </div>
    </div>
  );
}
