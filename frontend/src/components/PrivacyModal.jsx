import { FileText, Lock, Shield, X } from 'lucide-react';

export default function PrivacyModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: '#ecfdf5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#059669',
              }}
            >
              <Shield size={18} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 17, color: '#0f172a' }}>Privacy Policy & Security Standards</h2>
              <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>
                How InsightIQ protects your startup financial records
              </p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 14, fontSize: 13, color: '#334155', maxHeight: '70vh', overflowY: 'auto', paddingRight: 4 }}>
          <div>
            <h4 style={{ margin: '0 0 6px', fontSize: 14, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Lock size={15} color="#4f46e5" /> 1. Tenant Data Isolation
            </h4>
            <p style={{ margin: 0, lineHeight: 1.5 }}>
              InsightIQ enforces strict multi-tenant isolation. Your revenue records, expense ledgers, and CSV uploads belong exclusively to your workspace and cannot be accessed or viewed by any other startup founder on the platform.
            </p>
          </div>

          <div>
            <h4 style={{ margin: '0 0 6px', fontSize: 14, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Shield size={15} color="#059669" /> 2. Password & Credential Security
            </h4>
            <p style={{ margin: 0, lineHeight: 1.5 }}>
              Account passwords are encrypted using multi-round salted <strong>bcrypt</strong> hashes. Plaintext passwords are never saved to disk or logged. All authenticated web and mobile API requests are signed with encrypted JSON Web Tokens (JWT).
            </p>
          </div>

          <div>
            <h4 style={{ margin: '0 0 6px', fontSize: 14, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
              <FileText size={15} color="#d97706" /> 3. Zero AI Financial Hallucinations
            </h4>
            <p style={{ margin: 0, lineHeight: 1.5 }}>
              Grounded in academic literature (COLING 2025), artificial intelligence models are strictly prohibited from performing raw financial arithmetic in InsightIQ. 100% of profit, cash burn, and runway figures are calculated deterministically in verified Python code before any natural-language explanation is generated.
            </p>
          </div>

          <div>
            <h4 style={{ margin: '0 0 6px', fontSize: 14, color: '#0f172a' }}>
              4. Product Boundary & Compliance
            </h4>
            <p style={{ margin: 0, lineHeight: 1.5 }}>
              InsightIQ is a financial intelligence and decision-support tool. It is <strong>not</strong> a statutory accounting replacement, tax-filing service, money lender, or banking service. Founders retain 100% ownership of their data and can export or clear their ledger at any time.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18, borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
          <button className="btn btn-primary" onClick={onClose}>
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}
