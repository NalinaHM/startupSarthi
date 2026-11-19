import { useState } from 'react';
import { Bot, Send, ShieldCheck } from 'lucide-react';
import { api } from '../api/client.js';

const STARTER_QUESTIONS = [
  'How long is our cash runway and what happens if we cut burn 20%?',
  'What drove our expenses and did anything spike recently?',
  'Compare our accrual profit vs actual cash flow this month.',
  'What actions should we prioritize right now?',
];

export default function AskInsightsTab({ aiInfo, selectedMonth }) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  async function ask(text) {
    const q = (text || question).trim();
    if (!q || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    if (!text) setQuestion('');
    setLoading(true);
    try {
      const res = await api.askInsight(q, selectedMonth);
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: res.answer,
          mode: res.mode,
          cited: res.cited_metrics,
          note: res.fallback_reason,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'ai', text: `Error: ${err.message}`, mode: 'error' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bot size={18} color="#4f46e5" /> Ask InsightIQ — Grounded Financial Q&A
          </h3>
          <p className="card-sub">
            Every number is computed deterministically by the backend first; zero ungrounded AI guesswork.
          </p>
        </div>
        <span className="pill pill-healthy">
          <ShieldCheck size={13} />
          {aiInfo?.mode === 'llm_grounded' ? `LLM Grounded (${aiInfo.model})` : 'Deterministic Grounded'}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        {STARTER_QUESTIONS.map((q) => (
          <button key={q} className="btn" style={{ fontSize: 12.5, padding: '7px 12px' }} onClick={() => ask(q)}>
            {q}
          </button>
        ))}
      </div>

      <div className="chat-box" style={{ minHeight: 220, marginBottom: 16 }}>
        {messages.length === 0 && (
          <div style={{ color: 'var(--text-muted)', fontSize: 13.5, padding: '24px 12px', textAlign: 'center', background: '#f8fafc', borderRadius: 12 }}>
            Pick a starter question above or ask anything about your cash balance, burn rate, runway, expenses, or P&L.
          </div>
        )}
        {messages.map((m, idx) => (
          <div key={idx} className={`chat-bubble ${m.role === 'user' ? 'chat-user' : 'chat-ai'}`}>
            <div>{m.text}</div>
            {m.note && (
              <div style={{ marginTop: 6, fontSize: 11.5, color: 'var(--amber)' }}>{m.note}</div>
            )}
            {m.cited && (
              <details style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Verified backend metrics cited ({m.mode})</summary>
                <pre style={{ marginTop: 6, padding: 8, borderRadius: 8, background: '#eef2ff', overflowX: 'auto', fontSize: 11.5 }}>
                  {JSON.stringify(m.cited, null, 2)}
                </pre>
              </details>
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
        style={{ display: 'flex', gap: 10 }}
      >
        <input
          className="input"
          placeholder="Ask about your startup runway, cash burn, expenses, or P&L..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button className="btn btn-primary" type="submit" disabled={loading}>
          <Send size={15} /> {loading ? 'Analyzing...' : 'Ask'}
        </button>
      </form>
    </div>
  );
}
