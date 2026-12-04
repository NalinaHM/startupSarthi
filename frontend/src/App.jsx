import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Bot,
  Building2,
  ChevronDown,
  CreditCard,
  Database,
  FileSpreadsheet,
  FileText,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Scale,
  Shield,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  api,
  clearSession,
  getStoredToken,
  getStoredUser,
  getStoredWorkspaceId,
  saveSession,
} from './api/client.js';
import AskInsightsTab from './components/AskInsightsTab.jsx';
import AuthModal from './components/AuthModal.jsx';
import CsvUploadTab from './components/CsvUploadTab.jsx';
import FounderJourneyStepper from './components/FounderJourneyStepper.jsx';
import ThisWeekGuide from './components/ThisWeekGuide.jsx';
import IdeaValidatorTab from './components/IdeaValidatorTab.jsx';
import LegalComplianceTab from './components/LegalComplianceTab.jsx';
import LegalVaultTab from './components/LegalVaultTab.jsx';
import OverviewTab from './components/OverviewTab.jsx';
import PricingTab from './components/PricingTab.jsx';
import PrivacyModal from './components/PrivacyModal.jsx';
import ReportsTab from './components/ReportsTab.jsx';
import SchemesMatcherTab from './components/SchemesMatcherTab.jsx';
import TransactionsTab from './components/TransactionsTab.jsx';
import WorkspaceModal from './components/WorkspaceModal.jsx';

const NAV_ITEMS = [
  { id: 'validator', label: '1. AI Idea Validator', icon: Sparkles },
  { id: 'schemes', label: '2. Mudra & Subsidies', icon: Landmark },
  { id: 'legal', label: '3. Legal & Licences', icon: Scale },
  { id: 'legalVault', label: '4. Legal Document Vault', icon: FileText },
  { id: 'overview', label: '5. Treasury & Cockpit', icon: LayoutDashboard },
  { id: 'transactions', label: '6. Manual Entry & Ledger', icon: Database },
  { id: 'csv', label: '7. Bank CSV Upload', icon: FileSpreadsheet },
  { id: 'reports', label: '8. P&L & Monthly Reports', icon: BarChart3 },
  { id: 'ask', label: '9. AI Financial Advisor', icon: Bot },
  { id: 'pricing', label: 'Subscription & Plans', icon: CreditCard },
];

export default function App() {
  const [tab, setTab] = useState('validator');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [user, setUser] = useState(getStoredUser());
  const [workspaces, setWorkspaces] = useState([]);
  const [workspace, setWorkspace] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [transactionsData, setTransactionsData] = useState(null);
  const [aiInfo, setAiInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Active Venture Context (Cross-Module Sync)
  const [activeStartupContext, setActiveStartupContext] = useState(() => {
    try {
      const saved = localStorage.getItem('startupsarthi_active_context');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleSyncStartupContext = useCallback((newContext) => {
    setActiveStartupContext(newContext);
    try {
      localStorage.setItem('startupsarthi_active_context', JSON.stringify(newContext));
    } catch {
      // ignore
    }
    setToast({
      text: `Saved "${newContext.businessName || 'your idea'}". This week’s 3 actions are ready.`,
      type: 'ok',
    });
  }, []);

  // Modals
  const [authOpen, setAuthOpen] = useState(false);
  const [wsModalOpen, setWsModalOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [wsDropdownOpen, setWsDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const notify = useCallback((text, type = 'ok') => {
    setToast({ text, type });
  }, []);

  const loadAll = useCallback(async (monthOverride) => {
    const activeMonth = monthOverride !== undefined ? monthOverride : selectedMonth;
    try {
      const token = getStoredToken();
      let activeWs = null;
      let userProfile = null;
      let userWsList = [];

      if (token) {
        try {
          const meRes = await api.getMe();
          userProfile = meRes.user;
          userWsList = meRes.workspaces || [];
          setUser(userProfile);
          setWorkspaces(userWsList);

          const storedWsId = getStoredWorkspaceId();
          activeWs = userWsList.find((w) => w.id === storedWsId) || userWsList[0] || null;
          if (activeWs) {
            saveSession(token, userProfile, activeWs.id);
          }
        } catch {
          // Token expired or invalid
          clearSession();
          setUser(null);
        }
      }

      const [healthRes, dashRes, txRes] = await Promise.all([
        api.health(),
        api.getDashboard(activeMonth || undefined),
        api.listTransactions(),
      ]);

      setAiInfo(healthRes.ai);
      setDashboard(dashRes);
      setWorkspace(dashRes.workspace || activeWs);
      setTransactionsData(txRes);

      if (!activeMonth && dashRes?.focus_month) {
        setSelectedMonth(dashRes.focus_month);
      }
    } catch (err) {
      notify(`Connection notice: ${err.message}`, 'err');
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, notify]);

  useEffect(() => {
    loadAll();
    function handleUnauthorized() {
      setUser(null);
      notify('Session expired. Please sign in again.', 'err');
      loadAll();
    }
    window.addEventListener('insightiq:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('insightiq:unauthorized', handleUnauthorized);
  }, [loadAll, notify]);

  async function handleMonthChange(nextMonth) {
    setSelectedMonth(nextMonth);
    await loadAll(nextMonth);
  }

  async function handleSeedDemo() {
    try {
      await api.seedDemo();
      setSelectedMonth('');
      await loadAll('');
      notify('Loaded 8-month pre-seed SaaS demo dataset.', 'ok');
    } catch (err) {
      notify(err.message, 'err');
    }
  }

  async function handleReset() {
    try {
      await api.resetWorkspace();
      setSelectedMonth('');
      await loadAll('');
      notify('Cleared workspace transactions.', 'ok');
    } catch (err) {
      notify(err.message, 'err');
    }
  }

  function handleAuthSuccess(loggedInUser, activeWs) {
    setUser(loggedInUser);
    setWorkspace(activeWs);
    if (activeWs) {
      saveSession(getStoredToken(), loggedInUser, activeWs.id);
    }
    setSelectedMonth('');
    loadAll('');
  }

  function handleSignOut() {
    clearSession();
    setUser(null);
    setWorkspaces([]);
    notify('Signed out successfully.', 'ok');
    loadAll('');
  }

  function handleSwitchWorkspace(targetWs) {
    saveSession(getStoredToken(), user, targetWs.id);
    setWorkspace(targetWs);
    setWsDropdownOpen(false);
    notify(`Switched to workspace: ${targetWs.name}`, 'ok');
    setSelectedMonth('');
    loadAll('');
  }

  function handleWorkspaceCreated(newWs) {
    setWorkspaces((prev) => [...prev, newWs]);
    handleSwitchWorkspace(newWs);
  }

  return (
    <div className="app-shell">
      {/* Mobile Top Bar */}
      <header className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn-icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="brand-mark" style={{ width: 30, height: 30, fontSize: 13, background: '#4f46e5' }}>SS</div>
          <span style={{ fontWeight: 800, fontSize: 16 }}>StartupSarthi</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {user ? (
            <span className="badge badge-accent" style={{ fontSize: 11 }}>{user.full_name.split(' ')[0]}</span>
          ) : (
            <button className="btn btn-sm btn-primary" onClick={() => setAuthOpen(true)}>Sign In</button>
          )}
        </div>
      </header>

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div>
          <div className="brand">
            <div className="brand-mark" style={{ background: '#4f46e5' }}>SS</div>
            <div>
              <div className="brand-title">StartupSarthi</div>
              <div className="brand-sub">Idea to this week’s next step</div>
            </div>
          </div>

          {/* Active Startup Switcher */}
          <div style={{ position: 'relative', marginBottom: 14 }}>
            <button
              type="button"
              className="workspace-selector-btn"
              onClick={() => setWsDropdownOpen(!wsDropdownOpen)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                <Building2 size={16} color="#6366f1" style={{ flexShrink: 0 }} />
                <div style={{ textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#f8fafc', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {workspace?.name || 'NovaFlow SaaS'}
                  </div>
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>
                    {workspace?.currency || 'USD'} • {workspace?.role || 'owner'}
                  </div>
                </div>
              </div>
              <ChevronDown size={14} color="#94a3b8" />
            </button>

            {wsDropdownOpen && (
              <div className="workspace-dropdown">
                <div className="workspace-dropdown-label">Your Startup Workspaces</div>
                {workspaces.length > 0 ? (
                  workspaces.map((ws) => (
                    <button
                      key={ws.id}
                      className={`workspace-dropdown-item ${workspace?.id === ws.id ? 'active' : ''}`}
                      onClick={() => handleSwitchWorkspace(ws)}
                    >
                      <span style={{ fontWeight: 600 }}>{ws.name}</span>
                      <span className="badge" style={{ fontSize: 9 }}>{ws.currency}</span>
                    </button>
                  ))
                ) : (
                  <div style={{ padding: '8px 10px', fontSize: 11, color: '#94a3b8' }}>
                    Single workspace mode. Sign in to create multiple startups.
                  </div>
                )}
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', margin: '4px 0' }} />
                <button
                  className="workspace-dropdown-item add-btn"
                  onClick={() => {
                    setWsDropdownOpen(false);
                    if (!user) {
                      setAuthOpen(true);
                    } else {
                      setWsModalOpen(true);
                    }
                  }}
                >
                  <Plus size={13} /> Add Startup Workspace
                </button>
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="nav-list">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className={`nav-item ${tab === id ? 'active' : ''}`}
                onClick={() => {
                  setTab(id);
                  setMobileMenuOpen(false);
                }}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div>
          {/* User Status / Account Footer */}
          <div className="user-profile-box">
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                  <div className="avatar-circle">
                    {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#f8fafc', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {user.full_name}
                    </div>
                    <div style={{ fontSize: 10, color: '#94a3b8', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {user.email}
                    </div>
                  </div>
                </div>
                <button className="btn-icon" title="Sign Out" onClick={handleSignOut}>
                  <LogOut size={14} color="#94a3b8" />
                </button>
              </div>
            ) : (
              <button
                className="btn btn-primary"
                style={{ width: '100%', fontSize: 12, padding: '7px 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                onClick={() => setAuthOpen(true)}
              >
                <User size={13} /> Sign In / Register
              </button>
            )}
          </div>

          <div className="sidebar-footer">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#e2e8f0', fontWeight: 600, fontSize: 12 }}>
                <BarChart3 size={13} color="#10b981" /> Deterministic First
              </div>
              <button
                className="link-btn"
                style={{ fontSize: 11, color: '#6366f1', display: 'flex', alignItems: 'center', gap: 3 }}
                onClick={() => setPrivacyOpen(true)}
              >
                <Shield size={11} /> Privacy
              </button>
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.4 }}>
              Calculations verified in Python before narrative explanations.
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-area">
        <header className="topbar">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1>
                {activeStartupContext?.businessName
                  ? activeStartupContext.businessName
                  : (workspace?.name || 'StartupSarthi Launchpad')}
              </h1>
              {activeStartupContext?.result && (
                <span className="badge badge-accent" style={{ fontSize: 11, fontWeight: 700, background: 'rgba(0,230,118,0.15)', color: '#00e676', border: '1px solid rgba(0,230,118,0.3)' }}>
                  ★ {activeStartupContext.result.verdict}
                </span>
              )}
            </div>
            <p>
              {activeStartupContext?.sector
                ? `${activeStartupContext.sector} · ${activeStartupContext.targetLocation || 'Karnataka, India'} · Integrated Founder Co-Pilot`
                : 'Bring one idea. Leave with the three things to do this week.'}
            </p>
          </div>
          <div className="topbar-actions">
            <button className="btn" onClick={handleSeedDemo}>
              <RefreshCw size={14} /> Load SaaS Demo
            </button>
            <button className="btn btn-danger" onClick={handleReset}>
              <Trash2 size={14} /> Clear Data
            </button>
          </div>
        </header>

        {/* 7-Stage Interactive Founder Journey Stepper */}
        <FounderJourneyStepper
          activeTab={tab}
          onSelectTab={setTab}
          activeStartupContext={activeStartupContext}
        />

        {toast && (
          <div className={`toast ${toast.type === 'err' ? 'toast-err' : 'toast-ok'}`}>
            <span>{toast.text}</span>
            <button
              onClick={() => setToast(null)}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: 700, color: 'inherit' }}
            >
              Dismiss
            </button>
          </div>
        )}

        {tab === 'validator' && (
          <div style={{ padding: '4px 0 20px' }}>
            <IdeaValidatorTab
              onNavigateTab={setTab}
              activeStartupContext={activeStartupContext}
              onSyncStartupContext={handleSyncStartupContext}
            />
          </div>
        )}

        {tab === 'schemes' && (
          <div style={{ padding: '8px 0' }}>
            <ThisWeekGuide
              compact
              context={activeStartupContext}
              ideaId={activeStartupContext?.ideaId}
              onNavigate={setTab}
            />
            <SchemesMatcherTab
              standalone
              activeStartupContext={activeStartupContext}
            />
          </div>
        )}

        {tab === 'legal' && (
          <div style={{ padding: '8px 0' }}>
            <ThisWeekGuide
              compact
              context={activeStartupContext}
              ideaId={activeStartupContext?.ideaId}
              onNavigate={setTab}
            />
            <LegalComplianceTab
              activeStartupContext={activeStartupContext}
            />
          </div>
        )}

        {tab === 'legalVault' && (
          <div style={{ padding: '8px 0' }}>
            <LegalVaultTab
              activeStartupContext={activeStartupContext}
              onNavigateTab={setTab}
            />
          </div>
        )}

        {tab !== 'validator' && tab !== 'schemes' && tab !== 'legal' && tab !== 'legalVault' && (
          loading || !dashboard ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
              <div className="brand-mark" style={{ margin: '0 auto 16px', width: 44, height: 44 }}>SS</div>
              Loading StartupSarthi Financial Intelligence & Treasury...
            </div>
          ) : (
            <>
              {tab === 'overview' && (
                <OverviewTab
                  dashboard={dashboard}
                  onNavigate={setTab}
                  activeStartupContext={activeStartupContext}
                />
              )}
              {tab === 'transactions' && (
                <TransactionsTab
                  workspace={workspace}
                  transactionsData={transactionsData}
                  onReload={() => loadAll()}
                  notify={notify}
                />
              )}
              {tab === 'csv' && (
                <CsvUploadTab
                  workspace={workspace}
                  onImported={() => {
                    setSelectedMonth('');
                    return loadAll('');
                  }}
                  notify={notify}
                />
              )}
              {tab === 'reports' && (
                <ReportsTab
                  dashboard={dashboard}
                  selectedMonth={selectedMonth}
                  onMonthChange={handleMonthChange}
                />
              )}
              {tab === 'ask' && <AskInsightsTab aiInfo={aiInfo} selectedMonth={selectedMonth} />}
              {tab === 'pricing' && <PricingTab notify={notify} />}
            </>
          )
        )}
      </main>

      {/* Touch Bottom Bar for Mobile Devices */}
      <nav className="mobile-bottom-bar">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`bottom-bar-item ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={18} />
            <span>{label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>

      {/* Modals */}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        notify={notify}
      />
      <WorkspaceModal
        isOpen={wsModalOpen}
        onClose={() => setWsModalOpen(false)}
        onCreated={handleWorkspaceCreated}
        notify={notify}
      />
      <PrivacyModal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />
    </div>
  );
}
