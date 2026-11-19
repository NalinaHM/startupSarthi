import { useState } from 'react';
import { Check, ShieldCheck, Sparkles, Zap } from 'lucide-react';

export default function PricingTab({ notify }) {
  const [currency, setCurrency] = useState('INR'); // 'INR' | 'USD'
  const [activePlan, setActivePlan] = useState('free');

  function handleSelectPlan(planName) {
    if (planName === activePlan) {
      notify(`You are already on the ${planName.toUpperCase()} plan.`, 'ok');
      return;
    }
    setActivePlan(planName);
    notify(`Simulated subscription upgrade to ${planName.toUpperCase()} plan! (Payments integration in Phase 5)`, 'ok');
  }

  const prices = {
    free: { INR: '₹0', USD: '$0', period: 'forever' },
    starter: { INR: '₹499', USD: '$19', period: '/month' },
    growth: { INR: '₹999', USD: '$39', period: '/month' },
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1080, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', padding: '12px 0 6px' }}>
        <div className="badge badge-accent" style={{ display: 'inline-flex', marginBottom: 10 }}>
          <Sparkles size={13} style={{ marginRight: 6 }} /> Subscription Plans (Roadmap Phase 5)
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: '4px 0 8px', letterSpacing: '-0.02em' }}>
          Predictable Pricing for Early-Stage Founders
        </h1>
        <p style={{ color: '#64748b', fontSize: 15, maxWidth: 620, margin: '0 auto 18px' }}>
          Understand your true monthly cash burn, runway, and financial health without hiring an expensive financial analyst.
        </p>

        <div className="tab-pill-group" style={{ display: 'inline-flex' }}>
          <button
            className={`tab-pill ${currency === 'INR' ? 'active' : ''}`}
            onClick={() => setCurrency('INR')}
            type="button"
          >
            Billing in INR (₹)
          </button>
          <button
            className={`tab-pill ${currency === 'USD' ? 'active' : ''}`}
            onClick={() => setCurrency('USD')}
            type="button"
          >
            Billing in USD ($)
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        {/* FREE PLAN */}
        <div className="pricing-card">
          <div className="pricing-header">
            <span className="plan-name">Free Explorer</span>
            <div className="plan-price">
              {prices.free[currency]} <span className="plan-period">{prices.free.period}</span>
            </div>
            <p className="plan-sub">For pre-revenue or solo founders exploring core metrics.</p>
          </div>

          <button
            className={`btn ${activePlan === 'free' ? 'btn-outline' : 'btn-primary'}`}
            style={{ width: '100%', marginBottom: 18 }}
            onClick={() => handleSelectPlan('free')}
          >
            {activePlan === 'free' ? 'Current Active Plan' : 'Select Free'}
          </button>

          <ul className="feature-list">
            <li><Check size={16} color="#10b981" /> 1 Startup Workspace</li>
            <li><Check size={16} color="#10b981" /> Manual Revenue & Expense Ledger</li>
            <li><Check size={16} color="#10b981" /> Monthly Cash Inflow vs Outflow Chart</li>
            <li><Check size={16} color="#10b981" /> Trailing Net Cash Burn & Runway Tier</li>
            <li><Check size={16} color="#10b981" /> SQLite Encrypted Tenant Isolation</li>
          </ul>
        </div>

        {/* STARTER PLAN */}
        <div className="pricing-card popular">
          <div className="popular-badge">
            <Zap size={12} style={{ marginRight: 4 }} /> Most Popular for SaaS
          </div>
          <div className="pricing-header">
            <span className="plan-name">Starter SaaS</span>
            <div className="plan-price">
              {prices.starter[currency]} <span className="plan-period">{prices.starter.period}</span>
            </div>
            <p className="plan-sub">For early-stage startups and small agencies tracking burn.</p>
          </div>

          <button
            className={`btn ${activePlan === 'starter' ? 'btn-outline' : 'btn-primary'}`}
            style={{ width: '100%', marginBottom: 18 }}
            onClick={() => handleSelectPlan('starter')}
          >
            {activePlan === 'starter' ? 'Current Active Plan' : 'Upgrade to Starter'}
          </button>

          <ul className="feature-list">
            <li><Check size={16} color="#10b981" /> <strong>Everything in Free</strong></li>
            <li><Check size={16} color="#10b981" /> Unlimited CSV Uploads & Validation</li>
            <li><Check size={16} color="#10b981" /> <strong>6-Month Holt Runway Forecast</strong></li>
            <li><Check size={16} color="#10b981" /> Early Risk Warnings (expense spikes & uncollected invoices)</li>
            <li><Check size={16} color="#10b981" /> Downloadable Markdown Financial Reports</li>
          </ul>
        </div>

        {/* GROWTH PLAN */}
        <div className="pricing-card">
          <div className="pricing-header">
            <span className="plan-name">Growth & Scale</span>
            <div className="plan-price">
              {prices.growth[currency]} <span className="plan-period">{prices.growth.period}</span>
            </div>
            <p className="plan-sub">For growing tech startups managing multiple projects and teams.</p>
          </div>

          <button
            className={`btn ${activePlan === 'growth' ? 'btn-outline' : 'btn-primary'}`}
            style={{ width: '100%', marginBottom: 18 }}
            onClick={() => handleSelectPlan('growth')}
          >
            {activePlan === 'growth' ? 'Current Active Plan' : 'Upgrade to Growth'}
          </button>

          <ul className="feature-list">
            <li><Check size={16} color="#10b981" /> <strong>Everything in Starter</strong></li>
            <li><Check size={16} color="#10b981" /> <strong>"Ask InsightIQ" Grounded AI Assistant</strong></li>
            <li><Check size={16} color="#10b981" /> Multi-Startup Workspaces (up to 5 startups)</li>
            <li><Check size={16} color="#10b981" /> Team Collaborators & Role Permissions</li>
            <li><Check size={16} color="#10b981" /> Priority Email & Discord Founder Support</li>
          </ul>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
        <div style={{ width: 42, height: 42, borderRadius: 10, background: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ShieldCheck size={24} />
        </div>
        <div>
          <h4 style={{ margin: 0, fontSize: 15, color: '#0f172a' }}>100% Deterministic Financial Guarantee</h4>
          <p style={{ margin: '3px 0 0', fontSize: 13, color: '#64748b' }}>
            InsightIQ never allows an AI model to guess, invent, or hallucinate your numbers. All ratios, burn rates, and runway curves are calculated locally in Python with full reproducibility.
          </p>
        </div>
      </div>
    </div>
  );
}
