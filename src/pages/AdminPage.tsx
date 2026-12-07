import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileBadge2,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Upload,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { AdminBranchesPanel } from '../components/admin/AdminBranchesPanel';
import { AdminDashboardControlPanel } from '../components/admin/AdminDashboardControlPanel';
import { AdminJobSectorsPanel } from '../components/admin/AdminJobSectorsPanel';
import { AdminLegalDocsPanel } from '../components/admin/AdminLegalDocsPanel';
import { AdminPoliciesPanel } from '../components/admin/AdminPoliciesPanel';
import { AdminPortalLogsPanel } from '../components/admin/AdminPortalLogsPanel';
import { AdminAlert } from '../components/admin/AdminShared';
import { AdminAuditLogsPanel, AdminStaffManagementPanel } from '../components/admin/AdminStaffAndAuditPanel';
import { AdminWebsiteLeadsPanel } from '../components/admin/AdminWebsiteLeadsPanel';
import { SITE_CONFIG, isOwnerPhoneNumber, stripOwnerNumberFromText } from '../data/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';
import {
  DEFAULT_BRANCHES,
  DEFAULT_HERO_SLIDES,
  DEFAULT_JOB_SECTORS,
  DEFAULT_LEGAL_DOCUMENTS,
  DEFAULT_MANAGED_POLICIES,
  DEFAULT_SITE_SETTINGS,
  EMPTY_PORTAL_COUNTERS,
  addHeroSlide,
  addJobPosting,
  addNotice,
  checkAdminFirestorePermissionError,
  compressImageForFirestore,
  deleteHeroSlide,
  deleteJobPosting,
  deleteNotice,
  fetchBranchesState,
  fetchHeroSlidesState,
  fetchAllPortalLeads,
  fetchJobPostings,
  fetchJobSectorsState,
  fetchLegalDocsState,
  fetchNoticesState,
  fetchPoliciesState,
  fetchPortalLoginAnalytics,
  formatAdminError,
  reorderHeroSlides,
  resetHeroSlidesToDefault,
  resetSiteMediaSlot,
  saveSiteMediaSlot,
  saveSiteSettingsPatch,
  seedDefaultHeroSlides,
  seedDefaultNotices,
  updateHeroSlide,
  updateJobPosting,
  updateNotice,
  type AdminNotice,
  type HeroSlide,
  type JobEmploymentType,
  type JobPosting,
  type JobSectorCategory,
  type PortalLoginCounters,
  type SiteMediaSlotKey,
  type SiteSettings,
} from '../lib/adminBackend';
import {
  canAccessAdminTab,
  isMainAdmin,
  listGrantedPermissionLabels,
  type AdminRole,
  type AdminSession,
  type AdminTab,
} from '../lib/adminPermissions';
import {
  authenticateMainAdmin,
  authenticateStaffEmployee,
  clearAdminSessionLocally,
  fetchAdminAuditLogs,
  fetchStaffAccounts,
  heartbeatAndVerifySession,
  loadAdminSessionLocally,
  logAdminAuditAction,
  recordAdminLogout,
  saveAdminSessionLocally,
  sendUnloadLogoutBeacon,
  subscribeToStaffAccountStatus,
} from '../lib/adminStaffBackend';

const CROP_PRESETS = [
  { label: 'Center Balance', value: 'center center' },
  { label: 'Upper Focus (Faces / Roof Sign)', value: 'center 25%' },
  { label: 'Upper-Mid Focus', value: 'center 38%' },
  { label: 'Lower-Mid Focus (Meeting / Planes)', value: 'center 62%' },
  { label: 'Lower Focus', value: 'center 75%' },
];

/* ─── Segregated Main Admin vs Staff Employee Auth Gate ─── */

function AdminLogin({
  initialNotice,
  onAuth,
}: {
  initialNotice?: string;
  onAuth: (session: AdminSession) => void;
}) {
  const [roleTab, setRoleTab] = useState<AdminRole>('main_admin');
  const [loginId, setLoginId] = useState('');
  const [pw, setPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState(initialNotice || '');

  useEffect(() => {
    if (initialNotice) setErr(initialNotice);
  }, [initialNotice]);

  async function handleLogin() {
    if (submitting) return;
    setErr('');
    setSubmitting(true);
    try {
      const session =
        roleTab === 'main_admin'
          ? await authenticateMainAdmin(loginId, pw)
          : await authenticateStaffEmployee(loginId, pw);
      onAuth(session);
    } catch (error) {
      setErr(formatAdminError(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: 'var(--gold-subtle)',
            border: '1px solid var(--gold-border)',
            color: 'var(--gold)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 14,
          }}
        >
          {roleTab === 'main_admin' ? <Shield size={26} /> : <Lock size={26} />}
        </div>

        <h1 style={{ fontSize: 25, color: 'var(--gold)', marginBottom: 6 }}>
          LDR Fleet Control Center
        </h1>
        <p style={{ fontSize: 13.5, marginBottom: 18, color: 'var(--text-secondary)' }}>
          {roleTab === 'main_admin'
            ? 'Main Admin Panel — Full authority over website, staff IDs & audit logs.'
            : 'Employee Panel — Sign in with the Employee ID & Password assigned by Main Admin.'}
        </p>

        {/* Segregated Portal Switcher */}
        <div className="admin-role-tabs" role="tablist" aria-label="Admin Portal Role">
          <button
            type="button"
            role="tab"
            aria-selected={roleTab === 'main_admin'}
            className={`admin-role-tab ${roleTab === 'main_admin' ? 'is-active' : ''}`}
            onClick={() => {
              setRoleTab('main_admin');
              setErr('');
            }}
          >
            <Shield size={15} />
            <span>Main Admin</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={roleTab === 'staff'}
            className={`admin-role-tab ${roleTab === 'staff' ? 'is-active' : ''}`}
            onClick={() => {
              setRoleTab('staff');
              setErr('');
            }}
          >
            <UserCog size={15} />
            <span>Employee Login</span>
          </button>
        </div>

        <div style={{ textAlign: 'left', marginBottom: 12 }}>
          <label className="ldr-label" htmlFor="admin-login-id">
            {roleTab === 'main_admin' ? 'Main Admin ID' : 'Employee ID'}
          </label>
          <input
            id="admin-login-id"
            type="text"
            className="ldr-input"
            placeholder={
              roleTab === 'main_admin'
                ? 'Enter Main Admin ID (e.g., admin)'
                : 'Enter Employee ID (e.g., priya.hr)'
            }
            value={loginId}
            onChange={(e) => {
              setLoginId(e.target.value);
              setErr('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void handleLogin();
            }}
            autoFocus
            autoComplete="username"
          />
        </div>

        <div style={{ textAlign: 'left', marginBottom: 14 }}>
          <label className="ldr-label" htmlFor="admin-login-pw">
            {roleTab === 'main_admin' ? 'Main Admin Password' : 'Employee Password'}
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="admin-login-pw"
              type={showPw ? 'text' : 'password'}
              className="ldr-input"
              placeholder={
                roleTab === 'main_admin' ? 'Enter Main Admin Password' : 'Enter Employee Password'
              }
              value={pw}
              onChange={(e) => {
                setPw(e.target.value);
                setErr('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleLogin();
              }}
              style={{ paddingRight: 44 }}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: 4,
                display: 'inline-flex',
              }}
            >
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {err && (
          <div
            role="alert"
            style={{
              background: 'rgba(239, 68, 68, 0.14)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              borderRadius: 10,
              padding: '9px 12px',
              color: '#fecaca',
              fontSize: 13,
              marginBottom: 14,
              textAlign: 'left',
            }}
          >
            {err}
          </div>
        )}

        <button
          type="button"
          className="ldr-pill-btn variant-gold"
          onClick={() => void handleLogin()}
          disabled={submitting}
          style={{ width: '100%', justifyContent: 'center', marginBottom: 14 }}
        >
          <span>
            {submitting
              ? 'Verifying Credentials...'
              : roleTab === 'main_admin'
                ? 'Unlock Main Admin Panel'
                : 'Sign In as Employee'}
          </span>
        </button>

        <div
          style={{
            fontSize: 12,
            color: 'var(--text-muted)',
            lineHeight: 1.5,
            marginBottom: 14,
            padding: '10px 12px',
            borderRadius: 10,
            background: 'rgba(11, 20, 36, 0.6)',
            border: '1px solid var(--border-navy)',
            textAlign: 'left',
          }}
        >
          {roleTab === 'main_admin' ? (
            <span>
              <strong>Main Admin:</strong> Full authority over all sections, staff ID creation,
              permission controls, and detailed employee login/logout &amp; edit history.
            </span>
          ) : (
            <span>
              <strong>Staff Employee:</strong> Access is strictly limited to modules authorized by
              the Main Admin. Every login, logout, and change is audited.
            </span>
          )}
        </div>

        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            color: 'var(--text-muted)',
          }}
        >
          <span>← Back to LDR Website</span>
        </Link>
      </div>
    </div>
  );
}

/* ─── Main Admin Panel ─── */

interface NavItem {
  key: AdminTab;
  label: string;
  icon: React.ReactNode;
  group: 'core' | 'site' | 'owner';
}

export function AdminPage() {
  const [session, setSession] = useState<AdminSession | null>(() => loadAdminSessionLocally());
  const [authNotice, setAuthNotice] = useState('');
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleAuthenticated = useCallback((nextSession: AdminSession) => {
    setAuthNotice('');
    setSession(nextSession);
    setTab('dashboard');
  }, []);

  const handleSessionUpdated = useCallback((nextSession: AdminSession) => {
    saveAdminSessionLocally(nextSession);
    setSession(nextSession);
  }, []);

  const handleLogout = useCallback(async () => {
    if (!session) return;
    const current = session;
    setSession(null);
    setTab('dashboard');
    await recordAdminLogout(current);
  }, [session]);

  // Keep session verified against Firestore & sync updated permissions / revocation live
  useEffect(() => {
    if (!session) return;
    let active = true;

    const verifyNow = async () => {
      const res = await heartbeatAndVerifySession(session);
      if (!active) return;
      if (!res.valid) {
        clearAdminSessionLocally();
        setSession(null);
        setTab('dashboard');
        setAuthNotice(res.reason || 'Your admin session was closed.');
        return;
      }
      if (res.updatedSession) {
        const next = res.updatedSession;
        const permsChanged =
          JSON.stringify(next.permissions) !== JSON.stringify(session.permissions) ||
          next.displayName !== session.displayName ||
          next.designation !== session.designation;
        if (permsChanged) {
          setSession(next);
        }
      }
    };

    void verifyNow();
    const unsubscribeStaff = subscribeToStaffAccountStatus(session, (res) => {
      if (!active) return;
      if (!res.valid) {
        clearAdminSessionLocally();
        setSession(null);
        setTab('dashboard');
        setAuthNotice(res.reason || 'Your admin session was closed.');
        return;
      }
      if (res.updatedSession) {
        const next = res.updatedSession;
        const permsChanged =
          JSON.stringify(next.permissions) !== JSON.stringify(session.permissions) ||
          next.displayName !== session.displayName ||
          next.designation !== session.designation;
        if (permsChanged) {
          saveAdminSessionLocally(next);
          setSession(next);
        }
      }
    });
    const interval = window.setInterval(() => void verifyNow(), 30_000);
    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void verifyNow();
      }
    };
    window.addEventListener('focus', onVisibilityOrFocus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);

    return () => {
      active = false;
      unsubscribeStaff();
      window.clearInterval(interval);
      window.removeEventListener('focus', onVisibilityOrFocus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
    };
  }, [session]);

  // Best-effort unload beacon so closed browser tabs mark logout timestamp & offline status
  useEffect(() => {
    if (!session) return;
    const onPageHide = () => {
      sendUnloadLogoutBeacon(session);
    };
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [session]);

  // If employee permissions change live and current tab is no longer permitted, return to Overview
  useEffect(() => {
    if (session && !canAccessAdminTab(session, tab)) {
      setTab('dashboard');
    }
  }, [session, tab]);

  const ALL_NAV: NavItem[] = useMemo(
    () => [
      {
        key: 'dashboard',
        label: 'Overview',
        icon: <LayoutDashboard size={17} />,
        group: 'core',
      },
      {
        key: 'jobs',
        label: 'Job Postings',
        icon: <Briefcase size={17} />,
        group: 'core',
      },
      {
        key: 'notices',
        label: 'Notice Board',
        icon: <Megaphone size={17} />,
        group: 'core',
      },
      {
        key: 'websiteLeads',
        label: 'Website Form Leads',
        icon: <Inbox size={17} />,
        group: 'core',
      },
      {
        key: 'hero',
        label: 'Hero & Site Photos',
        icon: <ImageIcon size={17} />,
        group: 'core',
      },
      {
        key: 'contact',
        label: 'Contact & Settings',
        icon: <Phone size={17} />,
        group: 'site',
      },
      {
        key: 'branches',
        label: 'Branches & Google Maps',
        icon: <MapPin size={17} />,
        group: 'site',
      },
      {
        key: 'policies',
        label: 'Policy Rules & Regs',
        icon: <ShieldCheck size={17} />,
        group: 'site',
      },
      {
        key: 'legalDocs',
        label: 'Legal Documents',
        icon: <FileBadge2 size={17} />,
        group: 'site',
      },
      {
        key: 'sectors',
        label: 'Job Sectors',
        icon: <Layers size={17} />,
        group: 'site',
      },
      {
        key: 'dashboardControl',
        label: 'Remove / Hide Info',
        icon: <SlidersHorizontal size={17} />,
        group: 'site',
      },
      {
        key: 'portalLogs',
        label: 'Employee & Employer Logins',
        icon: <Users size={17} />,
        group: 'owner',
      },
      {
        key: 'staff',
        label: 'Staff IDs & Access',
        icon: <UserCog size={17} />,
        group: 'owner',
      },
      {
        key: 'audit',
        label: 'Staff Login & Change Logs',
        icon: <Activity size={17} />,
        group: 'owner',
      },
    ],
    [],
  );

  if (!session) {
    return <AdminLogin initialNotice={authNotice} onAuth={handleAuthenticated} />;
  }

  const visibleNav = ALL_NAV.filter((item) => canAccessAdminTab(session, item.key));
  const coreNav = visibleNav.filter((i) => i.group === 'core');
  const siteNav = visibleNav.filter((i) => i.group === 'site');
  const ownerNav = visibleNav.filter((i) => i.group === 'owner');
  const mainAdminActive = isMainAdmin(session);

  function renderNavGroup(title: string, items: NavItem[]) {
    if (items.length === 0) return null;
    return (
      <div className="admin-sidebar-section">
        <div className="admin-sidebar-section-label">{title}</div>
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`admin-sidebar-btn ${tab === item.key ? 'is-active' : ''}`}
            onClick={() => {
              setTab(item.key);
              setSidebarOpen(false);
            }}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <div className="admin-mobile-topbar">
        <button
          type="button"
          className="admin-mobile-toggle"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle admin menu"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 800, color: 'var(--gold)', fontSize: 15 }}>
            {mainAdminActive ? 'LDR Main Admin' : 'LDR Staff Panel'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {session.displayName} ({session.loginId})
          </div>
        </div>
        <Link to="/" className="admin-action-btn" style={{ marginLeft: 'auto' }}>
          <ExternalLink size={13} />
          <span>Site</span>
        </Link>
      </div>

      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="admin-sidebar-brand">
          <div style={{ fontSize: 17.5, fontWeight: 800, color: 'var(--gold)' }}>
            LDR Fleet Control
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
            {mainAdminActive ? 'Main Admin Full Authority' : 'Scoped Employee Workspace'}
          </div>

          <div className="admin-user-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 4 }}>
              <span
                className={`admin-role-badge ${mainAdminActive ? 'is-main' : 'is-staff'}`}
              >
                {mainAdminActive ? 'MAIN ADMIN' : 'EMPLOYEE'}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                ID: {session.loginId}
              </span>
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>
              {session.displayName}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {session.designation}
            </div>
          </div>
        </div>

        <nav className="admin-sidebar-nav">
          {renderNavGroup('Operations', coreNav)}
          {renderNavGroup('Website & Compliance', siteNav)}
          {renderNavGroup(
            mainAdminActive ? 'Analytics, Staff & Audit' : 'Analytics',
            ownerNav,
          )}
        </nav>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            marginTop: 'auto',
            paddingTop: 12,
            borderTop: '1px solid var(--border-navy)',
          }}
        >
          <Link to="/" className="admin-sidebar-btn">
            <ExternalLink size={17} />
            <span>View Live Website</span>
          </Link>
          <button
            type="button"
            className="admin-sidebar-btn admin-logout-btn"
            onClick={() => void handleLogout()}
          >
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="admin-sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="admin-content">
        {tab === 'dashboard' && (
          <DashboardPanel session={session} onNavigate={setTab} />
        )}
        {tab === 'jobs' && canAccessAdminTab(session, 'jobs') && (
          <JobPostingsPanel session={session} />
        )}
        {tab === 'notices' && canAccessAdminTab(session, 'notices') && (
          <NoticesPanel session={session} />
        )}
        {tab === 'websiteLeads' && canAccessAdminTab(session, 'websiteLeads') && (
          <AdminWebsiteLeadsPanel session={session} onNavigate={setTab} />
        )}
        {tab === 'hero' && canAccessAdminTab(session, 'hero') && (
          <HeroSlidesPanel session={session} />
        )}
        {tab === 'contact' && canAccessAdminTab(session, 'contact') && (
          <ContactInfoPanel session={session} onNavigate={setTab} />
        )}
        {tab === 'branches' && canAccessAdminTab(session, 'branches') && (
          <AdminBranchesPanel session={session} />
        )}
        {tab === 'policies' && canAccessAdminTab(session, 'policies') && (
          <AdminPoliciesPanel session={session} />
        )}
        {tab === 'legalDocs' && canAccessAdminTab(session, 'legalDocs') && (
          <AdminLegalDocsPanel session={session} />
        )}
        {tab === 'sectors' && canAccessAdminTab(session, 'sectors') && (
          <AdminJobSectorsPanel session={session} />
        )}
        {tab === 'dashboardControl' && canAccessAdminTab(session, 'dashboardControl') && (
          <AdminDashboardControlPanel session={session} />
        )}
        {tab === 'portalLogs' && canAccessAdminTab(session, 'portalLogs') && (
          <AdminPortalLogsPanel session={session} />
        )}
        {tab === 'staff' && canAccessAdminTab(session, 'staff') && (
          <AdminStaffManagementPanel
            session={session}
            onMainAdminUpdated={handleSessionUpdated}
          />
        )}
        {tab === 'audit' && canAccessAdminTab(session, 'audit') && (
          <AdminAuditLogsPanel />
        )}
      </main>
    </div>
  );
}

/* ─── Dashboard Overview ─── */

function DashboardPanel({
  session,
  onNavigate,
}: {
  session: AdminSession;
  onNavigate: (t: AdminTab) => void;
}) {
  const { settings, refreshSiteSettings } = useSiteSettings();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [slidesCount, setSlidesCount] = useState(DEFAULT_HERO_SLIDES.length);
  const [usingCustomSlides, setUsingCustomSlides] = useState(false);
  const [noticesCount, setNoticesCount] = useState(2);
  const [branchesCount, setBranchesCount] = useState(DEFAULT_BRANCHES.length);
  const [sectorsCount, setSectorsCount] = useState(DEFAULT_JOB_SECTORS.length);
  const [legalDocsCount, setLegalDocsCount] = useState(DEFAULT_LEGAL_DOCUMENTS.length);
  const [policiesCount, setPoliciesCount] = useState(DEFAULT_MANAGED_POLICIES.length);
  const [portalCounters, setPortalCounters] = useState<PortalLoginCounters>(EMPTY_PORTAL_COUNTERS);
  const [leadsCount, setLeadsCount] = useState(0);
  const [portalEventFallback, setPortalEventFallback] = useState({
    employeeLogins: 0,
    employerLogins: 0,
    employeeLogouts: 0,
    employerLogouts: 0,
  });
  const [staffSummary, setStaffSummary] = useState({ total: 0, online: 0, auditLogs: 0 });
  const [cardError, setCardError] = useState('');
  const [cardSuccess, setCardSuccess] = useState('');

  const mainAdminActive = isMainAdmin(session);
  const canViewPortalStats = canAccessAdminTab(session, 'portalLogs');
  const canViewWebsiteLeads = canAccessAdminTab(session, 'websiteLeads');
  const canCustomizeDashboard = canAccessAdminTab(session, 'dashboardControl');

  useEffect(() => {
    void checkAdminFirestorePermissionError().then((permErr) => {
      if (permErr) setCardError(permErr);
    });
    void fetchJobPostings().then(setJobs);
    void fetchHeroSlidesState().then(({ slides, initialized }) => {
      if (!initialized && slides.length === 0) {
        setSlidesCount(DEFAULT_HERO_SLIDES.length);
        setUsingCustomSlides(false);
      } else {
        setSlidesCount(slides.filter((item) => item.isActive).length);
        setUsingCustomSlides(true);
      }
    });
    void fetchNoticesState().then(({ notices, initialized }) => {
      if (!initialized && notices.length === 0) {
        setNoticesCount(2);
      } else {
        setNoticesCount(notices.filter((n) => n.isActive).length);
      }
    });
    void fetchBranchesState().then(({ branches, initialized }) => {
      if (!initialized && branches.length === 0) {
        setBranchesCount(DEFAULT_BRANCHES.length);
      } else {
        setBranchesCount(branches.filter((b) => b.isActive).length);
      }
    });
    void fetchJobSectorsState().then(({ sectors, initialized }) => {
      if (!initialized && sectors.length === 0) {
        setSectorsCount(DEFAULT_JOB_SECTORS.length);
      } else {
        setSectorsCount(sectors.filter((s) => s.isActive).length);
      }
    });
    void fetchLegalDocsState().then(({ legalDocs, initialized }) => {
      if (!initialized && legalDocs.length === 0) {
        setLegalDocsCount(DEFAULT_LEGAL_DOCUMENTS.length);
      } else {
        setLegalDocsCount(legalDocs.filter((d) => d.isActive).length);
      }
    });
    void fetchPoliciesState().then(({ policies, initialized }) => {
      if (!initialized && policies.length === 0) {
        setPoliciesCount(DEFAULT_MANAGED_POLICIES.length);
      } else {
        setPoliciesCount(policies.filter((p) => p.isActive).length);
      }
    });

    if (canViewWebsiteLeads) {
      void fetchAllPortalLeads().then(({ applications, mandates, inquiries }) => {
        setLeadsCount(applications.length + mandates.length + inquiries.length);
      });
    }

    if (canViewPortalStats) {
      void fetchPortalLoginAnalytics().then(({ counters, events }) => {
        setPortalCounters(counters);
        const cutoff = counters.resetAtMs || 0;
        const recent = cutoff > 0 ? events.filter((e) => e.timestampMs > cutoff) : events;
        setPortalEventFallback({
          employeeLogins: recent.filter((e) => e.role === 'employee' && e.action !== 'logout').length,
          employerLogins: recent.filter((e) => e.role === 'employer' && e.action !== 'logout').length,
          employeeLogouts: recent.filter((e) => e.role === 'employee' && e.action === 'logout').length,
          employerLogouts: recent.filter((e) => e.role === 'employer' && e.action === 'logout').length,
        });
      });
    }

    if (mainAdminActive) {
      void Promise.all([fetchStaffAccounts(), fetchAdminAuditLogs()]).then(([staff, logs]) => {
        setStaffSummary({
          total: staff.length,
          online: staff.filter((s) => s.isOnline).length,
          auditLogs: logs.length,
        });
      });
    }
  }, [canViewPortalStats, canViewWebsiteLeads, mainAdminActive]);

  async function handleHideCard(cardKey: string, label: string) {
    if (!canCustomizeDashboard) return;
    setCardError('');
    setCardSuccess('');
    try {
      const nextHidden = Array.from(new Set([...settings.dashboardHiddenCards, cardKey]));
      await saveSiteSettingsPatch({ dashboardHiddenCards: nextHidden });
      await logAdminAuditAction(session, {
        action: 'SETTINGS',
        section: 'Dashboard & Section Visibility',
        targetTitle: label,
        details: `Removed "${label}" from Admin Overview dashboard.`,
      });
      await refreshSiteSettings();
      setCardSuccess(`Removed "${label}" from Overview. Restore anytime via "Remove / Hide Info".`);
    } catch (err) {
      setCardError(formatAdminError(err));
    }
  }

  const hidden = settings.dashboardHiddenCards;
  const activeJobs = jobs.filter((j) => j.isActive).length;
  const employeeLogins = Math.max(portalCounters.employeeLogins, portalEventFallback.employeeLogins);
  const employerLogins = Math.max(portalCounters.employerLogins, portalEventFallback.employerLogins);
  const employeeLogouts = Math.max(portalCounters.employeeLogouts, portalEventFallback.employeeLogouts);
  const employerLogouts = Math.max(portalCounters.employerLogouts, portalEventFallback.employerLogouts);
  const grantedLabels = listGrantedPermissionLabels(session.permissions);

  const cards: {
    key: string;
    tab: AdminTab;
    icon: React.ReactNode;
    value: string;
    label: string;
    valueFontSize?: number;
  }[] = [
    {
      key: 'jobs',
      tab: 'jobs',
      icon: <Briefcase size={26} color="#D4AF4A" />,
      value: `${activeJobs} / ${jobs.length}`,
      label: 'Active Job Postings',
    },
    {
      key: 'notices',
      tab: 'notices',
      icon: <Megaphone size={26} color="#D4AF4A" />,
      value: String(noticesCount),
      label: 'Active Homepage Notices',
    },
    {
      key: 'websiteLeads',
      tab: 'websiteLeads',
      icon: <Inbox size={26} color="#D8B4FE" />,
      value: String(leadsCount),
      label: 'Website Form Leads & Requests',
    },
    {
      key: 'hero',
      tab: 'hero',
      icon: <ImageIcon size={26} color="#D4AF4A" />,
      value: String(slidesCount),
      label: `Hero Slides (${usingCustomSlides ? 'Custom' : 'Default'})`,
    },
    {
      key: 'branches',
      tab: 'branches',
      icon: <MapPin size={26} color="#D4AF4A" />,
      value: String(branchesCount),
      label: 'Active Office Branches & Maps',
    },
    {
      key: 'sectors',
      tab: 'sectors',
      icon: <Layers size={26} color="#D4AF4A" />,
      value: String(sectorsCount),
      label: 'Active Job Sectors',
    },
    {
      key: 'legalDocs',
      tab: 'legalDocs',
      icon: <FileBadge2 size={26} color="#D4AF4A" />,
      value: String(legalDocsCount),
      label: 'Statutory Legal Documents',
    },
    {
      key: 'policies',
      tab: 'policies',
      icon: <ShieldCheck size={26} color="#D4AF4A" />,
      value: String(policiesCount),
      label: 'Published Rules & Policies',
    },
    {
      key: 'employeeLogins',
      tab: 'portalLogs',
      icon: <UserCheck size={26} color="#25D366" />,
      value: String(employeeLogins),
      label: `Employee Portal Logins (${employeeLogouts} logouts)`,
    },
    {
      key: 'employerLogins',
      tab: 'portalLogs',
      icon: <Building2 size={26} color="#60A5FA" />,
      value: String(employerLogins),
      label: `Employer Portal Logins (${employerLogouts} logouts)`,
    },
    {
      key: 'contact',
      tab: 'contact',
      icon: <Phone size={26} color="#D4AF4A" />,
      value: settings.primaryPhone,
      label: settings.alternativePhone
        ? `Alt: ${settings.alternativePhone} • ${settings.email}`
        : settings.email,
      valueFontSize: 17,
    },
  ];

  const visibleCards = cards.filter(
    (c) => !hidden.includes(c.key) && canAccessAdminTab(session, c.tab),
  );

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">
            {mainAdminActive ? 'Main Admin Control Center' : `Employee Workspace — ${session.displayName}`}
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            {mainAdminActive
              ? 'Full authority over website sections, contacts, branches, staff IDs & detailed audit logs.'
              : 'Your edits save directly to Firestore and are logged under your Employee ID.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {canCustomizeDashboard && (
            <button
              type="button"
              className="ldr-pill-btn variant-call is-compact"
              onClick={() => onNavigate('dashboardControl')}
            >
              <SlidersHorizontal size={14} />
              <span>Customize / Remove Info</span>
            </button>
          )}
          <Link to="/" className="ldr-pill-btn variant-gold is-compact">
            <span>View Live Website</span>
            <ExternalLink size={14} />
          </Link>
        </div>
      </div>

      <AdminAlert
        error={cardError}
        success={cardSuccess}
        onClear={() => {
          setCardError('');
          setCardSuccess('');
        }}
      />

      {/* Role Authority & Quick Oversight Banner */}
      {mainAdminActive ? (
        <div
          className="admin-form-card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 20,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Shield size={17} color="#D4AF4A" />
              <strong style={{ color: '#fff', fontSize: 15 }}>
                Main Admin Authority &amp; Team Oversight
              </strong>
              <span className="admin-badge is-active">FULL ACCESS</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Staff Accounts: <strong>{staffSummary.total}</strong> ({staffSummary.online} online) •
              Audit Trail Events: <strong>{staffSummary.auditLogs}</strong> • Portal Logins:{' '}
              <strong>{employeeLogins + employerLogins}</strong>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="admin-action-btn is-selected"
              onClick={() => onNavigate('staff')}
            >
              <UserCog size={14} />
              <span>Manage Staff IDs &amp; Access</span>
            </button>
            <button
              type="button"
              className="admin-action-btn"
              onClick={() => onNavigate('audit')}
            >
              <Activity size={14} />
              <span>Staff Login &amp; Change Logs</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="admin-form-card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <ShieldCheck size={17} color="#D4AF4A" />
            <strong style={{ color: '#fff', fontSize: 15 }}>
              Authorized Modules Granted by Main Admin
            </strong>
          </div>
          {grantedLabels.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: '#fca5a5' }}>
              No editing permissions have been assigned to your Employee ID yet. Please contact the Main Admin.
            </p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {grantedLabels.map((lbl) => (
                <span key={lbl} className="admin-badge is-info">
                  {lbl}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {hidden.length > 0 && canCustomizeDashboard && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            padding: '10px 14px',
            borderRadius: 10,
            background: 'rgba(212, 175, 74, 0.08)',
            border: '1px solid var(--gold-border)',
            marginBottom: 18,
            fontSize: 13,
            color: 'var(--text-secondary)',
          }}
        >
          <span>
            {hidden.length} dashboard card{hidden.length === 1 ? '' : 's'} currently removed from Overview.
          </span>
          <button
            type="button"
            className="admin-action-btn is-selected"
            onClick={() => onNavigate('dashboardControl')}
          >
            Restore / Manage Visibility
          </button>
        </div>
      )}

      {visibleCards.length > 0 && (
        <div className="admin-stats-grid" style={{ marginBottom: 24 }}>
          {visibleCards.map((card) => (
            <div key={card.key} className="admin-stat-card-wrap">
              <button
                type="button"
                className="admin-stat-card"
                onClick={() => onNavigate(card.tab)}
                style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
              >
                {card.icon}
                <div style={{ minWidth: 0 }}>
                  <span
                    className="admin-stat-num"
                    style={card.valueFontSize ? { fontSize: card.valueFontSize } : undefined}
                  >
                    {card.value}
                  </span>
                  <span className="admin-stat-label">{card.label}</span>
                </div>
              </button>
              {canCustomizeDashboard && (
                <button
                  type="button"
                  className="admin-stat-remove"
                  title={`Remove "${card.label}" from dashboard`}
                  aria-label={`Remove ${card.label} from dashboard`}
                  onClick={() => void handleHideCard(card.key, card.label)}
                >
                  <X size={13} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {!hidden.includes('quickActions') && (
        <div className="admin-form-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginBottom: 14,
            }}
          >
            <h3 style={{ color: 'var(--gold)', margin: 0, fontSize: 18 }}>
              Quick Actions
            </h3>
            {canCustomizeDashboard && (
              <button
                type="button"
                className="admin-action-btn is-danger"
                onClick={() => void handleHideCard('quickActions', 'Quick Actions Panel')}
              >
                <X size={13} />
                <span>Remove Panel</span>
              </button>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {canAccessAdminTab(session, 'jobs') && (
              <button
                type="button"
                className="ldr-pill-btn variant-gold is-compact"
                onClick={() => onNavigate('jobs')}
              >
                <Plus size={14} />
                <span>Manage Job Postings</span>
              </button>
            )}
            {canAccessAdminTab(session, 'notices') && (
              <button
                type="button"
                className="ldr-pill-btn variant-whatsapp is-compact"
                onClick={() => onNavigate('notices')}
              >
                <Megaphone size={14} />
                <span>Post Homepage Notice</span>
              </button>
            )}
            {canAccessAdminTab(session, 'websiteLeads') && (
              <button
                type="button"
                className="ldr-pill-btn variant-gold is-compact"
                onClick={() => onNavigate('websiteLeads')}
              >
                <Inbox size={14} />
                <span>View Website Form Leads ({leadsCount})</span>
              </button>
            )}
            {canAccessAdminTab(session, 'hero') && (
              <button
                type="button"
                className="ldr-pill-btn variant-email is-compact"
                onClick={() => onNavigate('hero')}
              >
                <Upload size={14} />
                <span>Change Hero Photos</span>
              </button>
            )}
            {canAccessAdminTab(session, 'branches') && (
              <button
                type="button"
                className="ldr-pill-btn variant-call is-compact"
                onClick={() => onNavigate('branches')}
              >
                <MapPin size={14} />
                <span>Branches &amp; Maps</span>
              </button>
            )}
            {canAccessAdminTab(session, 'policies') && (
              <button
                type="button"
                className="ldr-pill-btn variant-call is-compact"
                onClick={() => onNavigate('policies')}
              >
                <ShieldCheck size={14} />
                <span>Edit Policy Rules</span>
              </button>
            )}
            {canAccessAdminTab(session, 'sectors') && (
              <button
                type="button"
                className="ldr-pill-btn variant-call is-compact"
                onClick={() => onNavigate('sectors')}
              >
                <Layers size={14} />
                <span>Add Job Sector</span>
              </button>
            )}
            {canAccessAdminTab(session, 'portalLogs') && (
              <button
                type="button"
                className="ldr-pill-btn variant-call is-compact"
                onClick={() => onNavigate('portalLogs')}
              >
                <Users size={14} />
                <span>Employee &amp; Employer Logins</span>
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/* ─── Job Postings Panel ─── */

interface JobFormState {
  title: string;
  description: string;
  location: string;
  type: JobEmploymentType;
  sectorCategory: JobSectorCategory;
  salaryRange: string;
  experience: string;
  qualification: string;
  vacancies: string;
  industry: string;
  contactPhone: string;
  isUrgent: boolean;
  isActive: boolean;
}

function JobPostingsPanel({ session }: { session: AdminSession }) {
  const { sectors } = useSiteSettings();
  const defaultIndustry = sectors[0]?.name ?? 'Transportation & Logistics';

  const emptyJobForm: JobFormState = useMemo(
    () => ({
      title: '',
      description: '',
      location: '',
      type: 'Full-time',
      sectorCategory: 'Private Sector',
      salaryRange: '',
      experience: '',
      qualification: '',
      vacancies: '',
      industry: defaultIndustry,
      contactPhone: '',
      isUrgent: false,
      isActive: true,
    }),
    [defaultIndustry],
  );

  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<JobFormState>(emptyJobForm);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'active' | 'inactive' | 'urgent'>('all');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const data = await fetchJobPostings();
    setJobs(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function resetForm() {
    setForm(emptyJobForm);
    setEditId(null);
    setShowForm(false);
  }

  function openEdit(job: JobPosting) {
    setForm({
      title: job.title,
      description: job.description,
      location: job.location,
      type: job.type,
      sectorCategory: job.sectorCategory,
      salaryRange: job.salaryRange,
      experience: job.experience,
      qualification: job.qualification,
      vacancies: job.vacancies,
      industry: job.industry || defaultIndustry,
      contactPhone: job.contactPhone,
      isUrgent: job.isUrgent,
      isActive: job.isActive,
    });
    setEditId(job.id);
    setShowForm(true);
    setError('');
    setSuccess('');
  }

  function openDuplicate(job: JobPosting) {
    setForm({
      title: `${job.title} (Copy)`,
      description: job.description,
      location: job.location,
      type: job.type,
      sectorCategory: job.sectorCategory,
      salaryRange: job.salaryRange,
      experience: job.experience,
      qualification: job.qualification,
      vacancies: job.vacancies,
      industry: job.industry || defaultIndustry,
      contactPhone: job.contactPhone,
      isUrgent: job.isUrgent,
      isActive: true,
    });
    setEditId(null);
    setShowForm(true);
  }

  async function handleSave() {
    setError('');
    setSuccess('');
    if (!form.title.trim()) {
      setError('Please enter a Job Title.');
      return;
    }
    if (!form.location.trim()) {
      setError('Please enter the Job Location / City.');
      return;
    }
    if (isOwnerPhoneNumber(form.contactPhone)) {
      setError(
        'Owner personal number (+91 98104 97750) cannot be used in job postings. Leave blank or use an official hiring line.',
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        location: form.location.trim(),
        description: stripOwnerNumberFromText(form.description.trim()),
        salaryRange: form.salaryRange.trim(),
        experience: form.experience.trim(),
        qualification: form.qualification.trim(),
        vacancies: form.vacancies.trim(),
        industry: form.industry.trim(),
        contactPhone: form.contactPhone.trim(),
      };
      if (editId) {
        await updateJobPosting(editId, payload);
        await logAdminAuditAction(session, {
          action: 'UPDATE',
          section: 'Job Postings',
          targetTitle: payload.title,
          details: `Updated job "${payload.title}" (${payload.location}).`,
        });
        setSuccess('Job posting updated and published.');
      } else {
        await addJobPosting(payload);
        await logAdminAuditAction(session, {
          action: 'CREATE',
          section: 'Job Postings',
          targetTitle: payload.title,
          details: `Created job "${payload.title}" in ${payload.location} (${payload.industry}).`,
        });
        setSuccess('New job posting added and visible on homepage!');
      }
      resetForm();
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(job: JobPosting) {
    if (!confirm(`Delete job posting "${job.title}" permanently?`)) return;
    setError('');
    try {
      await deleteJobPosting(job.id);
      await logAdminAuditAction(session, {
        action: 'DELETE',
        section: 'Job Postings',
        targetTitle: job.title,
        details: `Deleted job posting "${job.title}".`,
      });
      setSuccess('Job posting deleted.');
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleToggle(job: JobPosting, field: 'isActive' | 'isUrgent') {
    setError('');
    try {
      const nextVal = !job[field];
      await updateJobPosting(job.id, { [field]: nextVal });
      await logAdminAuditAction(session, {
        action: 'TOGGLE',
        section: 'Job Postings',
        targetTitle: job.title,
        details: `${field === 'isActive' ? (nextVal ? 'Activated' : 'Paused') : nextVal ? 'Marked Urgent' : 'Unmarked Urgent'} job "${job.title}".`,
      });
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((job) => {
      if (filterMode === 'active' && !job.isActive) return false;
      if (filterMode === 'inactive' && job.isActive) return false;
      if (filterMode === 'urgent' && !job.isUrgent) return false;
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.industry.toLowerCase().includes(q)
      );
    });
  }, [jobs, search, filterMode]);

  const hasCustomSelectedSector =
    Boolean(form.industry) &&
    form.industry !== 'General / Multi-Sector' &&
    !sectors.some((s) => s.name === form.industry);

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Job Postings</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Active postings automatically appear on the Homepage &ldquo;Current Job Openings&rdquo; section with Apply via WhatsApp, Email &amp; Call buttons.
          </p>
        </div>
        <button
          type="button"
          className="ldr-pill-btn variant-gold is-compact"
          onClick={() => {
            resetForm();
            setShowForm(true);
            setError('');
            setSuccess('');
          }}
        >
          <Plus size={14} />
          <span>Add Job Posting</span>
        </button>
      </div>

      <AdminAlert
        error={error}
        success={success}
        onClear={() => {
          setError('');
          setSuccess('');
        }}
      />

      {showForm && (
        <div className="admin-form-card">
          <h3 style={{ color: 'var(--gold)', marginBottom: 16 }}>
            {editId ? 'Edit Job Posting' : 'Create Job Posting'}
          </h3>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Job Title *</label>
              <input
                className="ldr-input"
                placeholder="e.g., Heavy Commercial Driver (HMV) / Fleet Supervisor"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Location / City *</label>
              <input
                className="ldr-input"
                placeholder="e.g., Delhi NCR / Manesar / Pan-India"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Industry / Job Sector</label>
              <select
                className="ldr-select"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
              >
                {sectors.map((ind) => (
                  <option key={ind.id} value={ind.name}>
                    {ind.name}
                  </option>
                ))}
                {hasCustomSelectedSector && (
                  <option value={form.industry}>{form.industry}</option>
                )}
                <option value="General / Multi-Sector">General / Multi-Sector</option>
              </select>
            </div>
            <div>
              <label className="ldr-label">Employment Type &amp; Sector</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <select
                  className="ldr-select"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as JobEmploymentType })}
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Shift-Based">Shift-Based</option>
                </select>
                <select
                  className="ldr-select"
                  value={form.sectorCategory}
                  onChange={(e) =>
                    setForm({ ...form, sectorCategory: e.target.value as JobSectorCategory })
                  }
                >
                  <option value="Private Sector">Private Sector</option>
                  <option value="Gov-Sector Info">Gov-Sector Info</option>
                </select>
              </div>
            </div>
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Salary / Stipend Range</label>
              <input
                className="ldr-input"
                placeholder="e.g., ₹22,000 – ₹32,000 / month + Incentives"
                value={form.salaryRange}
                onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Experience Required</label>
              <input
                className="ldr-input"
                placeholder="e.g., 1–4 Years / Freshers Eligible"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
              />
            </div>
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Number of Vacancies / Openings</label>
              <input
                className="ldr-input"
                placeholder="e.g., 15 Openings"
                value={form.vacancies}
                onChange={(e) => setForm({ ...form, vacancies: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Qualification / License Requirement</label>
              <input
                className="ldr-input"
                placeholder="e.g., 12th Pass / Valid Commercial DL"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="ldr-label">Direct Contact Phone Override (Optional — Never Owner #)</label>
            <input
              className="ldr-input"
              placeholder="Leave blank to use site primary recruitment number (+91 93198 73780)"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label className="ldr-label">Job Description &amp; Responsibilities</label>
            <textarea
              className="ldr-textarea"
              rows={4}
              placeholder="Describe key duties, shift timing, interview location, documents required..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginBottom: 18 }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                color: '#fff',
                fontSize: 14,
              }}
            >
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                style={{ accentColor: 'var(--gold)' }}
              />
              <span>Publish Live (Visible on website)</span>
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                color: '#f87171',
                fontSize: 14,
              }}
            >
              <input
                type="checkbox"
                checked={form.isUrgent}
                onChange={(e) => setForm({ ...form, isUrgent: e.target.checked })}
                style={{ accentColor: '#ef4444' }}
              />
              <span>Mark as URGENT Hiring</span>
            </label>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="ldr-pill-btn variant-gold is-compact"
              onClick={() => void handleSave()}
              disabled={saving}
            >
              <Save size={14} />
              <span>{saving ? 'Saving...' : editId ? 'Update Job' : 'Publish Job'}</span>
            </button>
            <button type="button" className="ldr-pill-btn variant-call is-compact" onClick={resetForm}>
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      <div className="admin-filter-bar">
        <div className="admin-search-wrap">
          <Search size={16} color="#8fa0bf" />
          <input
            type="text"
            className="admin-search-input"
            placeholder="Search job title, city, or sector..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(['all', 'active', 'urgent', 'inactive'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className={`admin-action-btn ${filterMode === mode ? 'is-selected' : ''}`}
              onClick={() => setFilterMode(mode)}
            >
              {mode.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading job postings...</p>
      ) : filteredJobs.length === 0 ? (
        <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          {jobs.length === 0
            ? 'No job postings created yet. Click "Add Job Posting" above to publish your first opening.'
            : 'No job postings match the current filter.'}
        </div>
      ) : (
        <div className="admin-list">
          {filteredJobs.map((job) => (
            <div key={job.id} className="admin-list-item">
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                  <strong style={{ color: '#fff', fontSize: 15.5 }}>{job.title}</strong>
                  <span className={`admin-badge ${job.isActive ? 'is-active' : 'is-inactive'}`}>
                    {job.isActive ? 'Live' : 'Paused'}
                  </span>
                  {job.isUrgent && <span className="admin-badge is-urgent">Urgent</span>}
                  <span className="admin-badge is-type">{job.type}</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', flexWrap: 'wrap', gap: '4px 12px' }}>
                  <span>{job.location}</span>
                  {job.industry && <span>• {job.industry}</span>}
                  {job.salaryRange && <span style={{ color: 'var(--gold)' }}>• {job.salaryRange}</span>}
                  {job.vacancies && <span>• {job.vacancies}</span>}
                </div>
                {job.description && (
                  <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', margin: '6px 0 0', opacity: 0.85 }}>
                    {job.description.slice(0, 140)}
                    {job.description.length > 140 ? '...' : ''}
                  </p>
                )}
              </div>

              <div className="admin-list-actions">
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleToggle(job, 'isActive')}
                >
                  {job.isActive ? 'Pause' : 'Activate'}
                </button>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleToggle(job, 'isUrgent')}
                >
                  {job.isUrgent ? 'Unmark Urgent' : 'Mark Urgent'}
                </button>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => openDuplicate(job)}
                  title="Duplicate Job"
                >
                  <Copy size={13} />
                </button>
                <button type="button" className="admin-action-btn" onClick={() => openEdit(job)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() => void handleDelete(job)}
                  title="Delete Job"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/* ─── Hero Slides & Site Photos Panel ─── */

function HeroSlidesPanel({ session }: { session: AdminSession }) {
  const { media, refreshSiteSettings } = useSiteSettings();
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [usingDefaults, setUsingDefaults] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({
    image: '',
    alt: '',
    objectPosition: 'center center',
    isActive: true,
  });
  const [compressInfo, setCompressInfo] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mediaUploadingSlot, setMediaUploadingSlot] = useState<SiteMediaSlotKey | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const state = await fetchHeroSlidesState();
    if (!state.initialized && state.slides.length === 0) {
      setSlides(DEFAULT_HERO_SLIDES);
      setUsingDefaults(true);
    } else {
      setSlides(state.slides);
      setUsingDefaults(false);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function resetForm() {
    setForm({ image: '', alt: '', objectPosition: 'center center', isActive: true });
    setEditId(null);
    setCompressInfo('');
    setShowForm(false);
  }

  function openEdit(slide: HeroSlide) {
    setForm({
      image: slide.image,
      alt: slide.alt,
      objectPosition: slide.objectPosition || 'center center',
      isActive: slide.isActive,
    });
    setEditId(slide.id);
    setCompressInfo('');
    setShowForm(true);
    setError('');
    setSuccess('');
  }

  async function ensureSeededIfNeeded(): Promise<HeroSlide[]> {
    if (!usingDefaults) return slides;
    const seeded = await seedDefaultHeroSlides(slides);
    setUsingDefaults(false);
    return seeded;
  }

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    setCompressInfo('Compressing photo for Firestore...');
    try {
      const res = await compressImageForFirestore(file);
      setForm((prev) => ({
        ...prev,
        image: res.dataUrl,
        alt: prev.alt || file.name.replace(/\.[^.]+$/, ''),
      }));
      setCompressInfo(
        `Ready for Firestore: ${res.width}x${res.height}px • ${res.originalKb} KB → ${res.compressedKb} KB`,
      );
    } catch (err) {
      setError(formatAdminError(err));
      setCompressInfo('');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSave() {
    setError('');
    setSuccess('');
    if (!form.image.trim()) {
      setError('Please upload a photo or paste an image URL.');
      return;
    }

    setSaving(true);
    try {
      const currentList = await ensureSeededIfNeeded();
      const altText = form.alt.trim() || 'LDR Fleet Management Hero Photo';
      if (editId) {
        const target =
          currentList.find((s) => s.id === editId) ??
          currentList.find((s) => s.order === slides.find((d) => d.id === editId)?.order);
        if (target) {
          await updateHeroSlide(target.id, {
            image: form.image.trim(),
            alt: altText,
            objectPosition: form.objectPosition.trim() || 'center center',
            isActive: form.isActive,
          });
          await logAdminAuditAction(session, {
            action: 'UPDATE',
            section: 'Hero & Site Photos',
            targetTitle: altText,
            details: `Updated hero slide "${altText}".`,
          });
        }
        setSuccess('Hero photo updated in Firestore!');
      } else {
        await addHeroSlide({
          image: form.image.trim(),
          alt: altText,
          objectPosition: form.objectPosition.trim() || 'center center',
          isActive: form.isActive,
          order: currentList.length,
        });
        await logAdminAuditAction(session, {
          action: 'CREATE',
          section: 'Hero & Site Photos',
          targetTitle: altText,
          details: `Added new hero slideshow photo "${altText}".`,
        });
        setSuccess('New hero slide added to slideshow!');
      }
      resetForm();
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(slide: HeroSlide) {
    if (!confirm('Remove this hero slide from the slideshow?')) return;
    setError('');
    try {
      const currentList = await ensureSeededIfNeeded();
      const target =
        currentList.find((s) => s.id === slide.id) ??
        currentList.find((s) => s.order === slide.order);
      if (target) {
        await deleteHeroSlide(target.id);
        await logAdminAuditAction(session, {
          action: 'DELETE',
          section: 'Hero & Site Photos',
          targetTitle: target.alt || 'Hero Slide',
          details: `Deleted hero slide "${target.alt || target.id}".`,
        });
      }
      setSuccess('Hero slide removed.');
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleToggleActive(slide: HeroSlide) {
    setError('');
    try {
      const currentList = await ensureSeededIfNeeded();
      const target =
        currentList.find((s) => s.id === slide.id) ??
        currentList.find((s) => s.order === slide.order);
      if (target) {
        await updateHeroSlide(target.id, { isActive: !target.isActive });
        await logAdminAuditAction(session, {
          action: 'TOGGLE',
          section: 'Hero & Site Photos',
          targetTitle: target.alt || 'Hero Slide',
          details: `${!target.isActive ? 'Shown' : 'Hidden'} hero slide "${target.alt || target.id}".`,
        });
      }
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleMove(slide: HeroSlide, dir: 'up' | 'down') {
    const idx = slides.findIndex((s) => s.id === slide.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= slides.length) return;
    setError('');
    try {
      const currentList = await ensureSeededIfNeeded();
      const reordered = [...currentList];
      const [moved] = reordered.splice(idx, 1);
      if (!moved) return;
      reordered.splice(swapIdx, 0, moved);
      await reorderHeroSlides(reordered.map((s) => s.id));
      await logAdminAuditAction(session, {
        action: 'UPDATE',
        section: 'Hero & Site Photos',
        targetTitle: slide.alt || 'Hero Slide',
        details: `Reordered hero slide "${slide.alt || slide.id}" ${dir}.`,
      });
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleResetHeroDefaults() {
    if (!confirm('Reset hero slideshow back to the default project asset photos?')) return;
    setError('');
    try {
      await resetHeroSlidesToDefault();
      await logAdminAuditAction(session, {
        action: 'RESET',
        section: 'Hero & Site Photos',
        targetTitle: 'Default Hero Slides',
        details: 'Reset hero slideshow to default project asset photos.',
      });
      setSuccess('Hero slideshow restored to default asset photos.');
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleSiteMediaUpload(slot: SiteMediaSlotKey, file: File) {
    setError('');
    setSuccess('');
    setMediaUploadingSlot(slot);
    try {
      const res = await compressImageForFirestore(file, { maxWidth: 1200, maxHeight: 900 });
      await saveSiteMediaSlot(slot, res.dataUrl, media[slot].alt);
      await logAdminAuditAction(session, {
        action: 'UPDATE',
        section: 'Hero & Site Photos',
        targetTitle: media[slot].label,
        details: `Uploaded custom photo for "${media[slot].label}" (${res.compressedKb} KB).`,
      });
      await refreshSiteSettings();
      setSuccess(`Updated "${media[slot].label}" (${res.compressedKb} KB saved to Firestore).`);
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setMediaUploadingSlot(null);
    }
  }

  async function handleResetSiteMedia(slot: SiteMediaSlotKey) {
    setError('');
    try {
      await resetSiteMediaSlot(slot);
      await logAdminAuditAction(session, {
        action: 'RESET',
        section: 'Hero & Site Photos',
        targetTitle: media[slot].label,
        details: `Restored default photo for "${media[slot].label}".`,
      });
      await refreshSiteSettings();
      setSuccess(`Restored default photo for "${media[slot].label}".`);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Hero Slides &amp; Website Photos</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Upload photos directly from your phone/PC — automatically compressed for your Firebase Free Plan (Firestore) with no external storage needed.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {!usingDefaults && (
            <button
              type="button"
              className="ldr-pill-btn variant-call is-compact"
              onClick={() => void handleResetHeroDefaults()}
            >
              <RotateCcw size={14} />
              <span>Reset Defaults</span>
            </button>
          )}
          <button
            type="button"
            className="ldr-pill-btn variant-gold is-compact"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
          >
            <Plus size={14} />
            <span>Add Hero Slide</span>
          </button>
        </div>
      </div>

      <AdminAlert
        error={error}
        success={success}
        onClear={() => {
          setError('');
          setSuccess('');
        }}
      />

      {showForm && (
        <div className="admin-form-card">
          <h3 style={{ color: 'var(--gold)', marginBottom: 16 }}>
            {editId ? 'Edit / Replace Hero Slide Photo' : 'Add New Hero Slide'}
          </h3>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', marginBottom: 16 }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileSelect(e)}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="ldr-pill-btn variant-whatsapp is-compact"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              <Upload size={14} />
              <span>{uploading ? 'Compressing...' : 'Upload Photo From Device'}</span>
            </button>
            {compressInfo && (
              <span style={{ fontSize: 12.5, color: '#4ade80', fontWeight: 700 }}>
                {compressInfo}
              </span>
            )}
          </div>

          {form.image && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                Desktop 16:9 Crop Preview:
              </div>
              <div
                style={{
                  width: '100%',
                  maxWidth: 420,
                  aspectRatio: '16 / 9',
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '1px solid var(--gold-border)',
                  background: '#0b1424',
                }}
              >
                <img
                  src={form.image}
                  alt={form.alt || 'Hero Preview'}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: form.objectPosition || 'center center',
                  }}
                />
              </div>
            </div>
          )}

          <div style={{ marginBottom: 12 }}>
            <label className="ldr-label">Or Paste Image URL / Path</label>
            <input
              className="ldr-input"
              placeholder="Paste external image URL OR upload using green button above"
              value={form.image.startsWith('data:image/') ? '[Uploaded Compressed Photo Ready]' : form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />
            {form.image.startsWith('data:image/') && (
              <button
                type="button"
                className="admin-action-btn"
                style={{ marginTop: 6 }}
                onClick={() => {
                  setForm({ ...form, image: '' });
                  setCompressInfo('');
                }}
              >
                Clear Uploaded Image
              </button>
            )}
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 14 }}>
            <div>
              <label className="ldr-label">Photo Description / Alt Text</label>
              <input
                className="ldr-input"
                placeholder="e.g., LDR Fleet Management Office Lounge"
                value={form.alt}
                onChange={(e) => setForm({ ...form, alt: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Crop Focus Position (Desktop &amp; Mobile)</label>
              <select
                className="ldr-select"
                value={
                  CROP_PRESETS.some((p) => p.value === form.objectPosition)
                    ? form.objectPosition
                    : '__custom__'
                }
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    setForm({ ...form, objectPosition: e.target.value });
                  }
                }}
              >
                {CROP_PRESETS.map((preset) => (
                  <option key={preset.value} value={preset.value}>
                    {preset.label} ({preset.value})
                  </option>
                ))}
                <option value="__custom__">Custom ({form.objectPosition})</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: '#fff', fontSize: 14 }}>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                style={{ accentColor: 'var(--gold)' }}
              />
              <span>Show this slide on Homepage Hero</span>
            </label>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="ldr-pill-btn variant-gold is-compact"
              onClick={() => void handleSave()}
              disabled={saving || uploading}
            >
              <Save size={14} />
              <span>{saving ? 'Saving...' : 'Save Hero Slide'}</span>
            </button>
            <button type="button" className="ldr-pill-btn variant-call is-compact" onClick={resetForm}>
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading slides...</p>
      ) : slides.length === 0 ? (
        <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: 34 }}>
          All hero slides removed. Click &ldquo;Add Hero Slide&rdquo; or &ldquo;Reset Defaults&rdquo; above.
        </div>
      ) : (
        <div className="admin-list" style={{ marginBottom: 34 }}>
          {slides.map((slide, idx) => (
            <div key={slide.id} className="admin-list-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 0 }}>
                <img
                  src={slide.image}
                  alt={slide.alt}
                  style={{
                    width: 96,
                    height: 54,
                    objectFit: 'cover',
                    objectPosition: slide.objectPosition,
                    borderRadius: 6,
                    border: '1px solid var(--border-navy)',
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 3 }}>
                    <strong style={{ color: '#fff', fontSize: 14 }}>Slide {idx + 1}: {slide.alt || 'Hero Photo'}</strong>
                    <span className={`admin-badge ${slide.isActive ? 'is-active' : 'is-inactive'}`}>
                      {slide.isActive ? 'Visible' : 'Hidden'}
                    </span>
                    {usingDefaults && <span className="admin-badge is-info">Default</span>}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Focus: {slide.objectPosition} •{' '}
                    {slide.image.startsWith('data:image/') ? 'Uploaded in Firestore' : slide.image}
                  </div>
                </div>
              </div>
              <div className="admin-list-actions">
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleMove(slide, 'up')}
                  disabled={idx === 0}
                  title="Move up"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleMove(slide, 'down')}
                  disabled={idx === slides.length - 1}
                  title="Move down"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleToggleActive(slide)}
                >
                  {slide.isActive ? 'Hide' : 'Show'}
                </button>
                <button type="button" className="admin-action-btn" onClick={() => openEdit(slide)}>
                  Replace / Edit
                </button>
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() => void handleDelete(slide)}
                  title="Delete Slide"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="admin-page-header" style={{ marginTop: 12 }}>
        <div>
          <h3 style={{ color: 'var(--gold)', margin: 0, fontSize: 19 }}>
            Other Website Photos
          </h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Replace photos shown in About Us, Pan-India Banner, Screening Section &amp; Contact Us pages.
          </p>
        </div>
      </div>

      <div className="admin-list">
        {(Object.keys(media) as SiteMediaSlotKey[]).map((slot) => {
          const item = media[slot];
          const isCustom = item.url !== item.defaultUrl;
          return (
            <div key={slot} className="admin-list-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 0 }}>
                <img
                  src={item.url}
                  alt={item.alt}
                  style={{
                    width: 84,
                    height: 54,
                    objectFit: 'cover',
                    borderRadius: 6,
                    border: '1px solid var(--border-navy)',
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ color: '#fff', fontSize: 14 }}>{item.label}</strong>
                    {isCustom && <span className="admin-badge is-active">Custom</span>}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.alt}</div>
                </div>
              </div>
              <div className="admin-list-actions">
                <label className="admin-action-btn" style={{ cursor: 'pointer' }}>
                  <Upload size={13} />
                  <span>{mediaUploadingSlot === slot ? 'Uploading...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleSiteMediaUpload(slot, file);
                      e.target.value = '';
                    }}
                  />
                </label>
                {isCustom && (
                  <button
                    type="button"
                    className="admin-action-btn is-danger"
                    onClick={() => void handleResetSiteMedia(slot)}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ─── Notice Board Panel ─── */

function NoticesPanel({ session }: { session: AdminSession }) {
  const { settings } = useSiteSettings();
  const [notices, setNotices] = useState<AdminNotice[]>([]);
  const [initialized, setInitialized] = useState(true);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    body: '',
    type: 'Urgent' as AdminNotice['type'],
    contactPhone: '',
    ctaLabel: 'Call / WhatsApp',
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetchNoticesState();
    setNotices(res.notices);
    setInitialized(res.initialized);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function resetForm() {
    setForm({
      title: '',
      body: '',
      type: 'Urgent',
      contactPhone: settings.primaryPhone,
      ctaLabel: 'Call / WhatsApp',
      isActive: true,
    });
    setEditId(null);
    setShowForm(false);
  }

  function openEdit(notice: AdminNotice) {
    setForm({
      title: notice.title,
      body: notice.body,
      type: notice.type,
      contactPhone: notice.contactPhone,
      ctaLabel: notice.ctaLabel || 'Call / WhatsApp',
      isActive: notice.isActive,
    });
    setEditId(notice.id);
    setShowForm(true);
    setError('');
    setSuccess('');
  }

  async function handleSave() {
    setError('');
    setSuccess('');
    if (!form.title.trim()) {
      setError('Please enter a Notice Title.');
      return;
    }
    if (isOwnerPhoneNumber(form.contactPhone)) {
      setError(
        'Owner personal number (+91 98104 97750) cannot be placed on public hiring notices.',
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        body: stripOwnerNumberFromText(form.body.trim()),
        contactPhone: form.contactPhone.trim(),
        ctaLabel: form.ctaLabel.trim(),
      };
      if (editId) {
        await updateNotice(editId, payload);
        await logAdminAuditAction(session, {
          action: 'UPDATE',
          section: 'Notice Board',
          targetTitle: payload.title,
          details: `Updated notice "${payload.title}".`,
        });
        setSuccess('Notice updated on homepage notice board.');
      } else {
        await addNotice(payload);
        await logAdminAuditAction(session, {
          action: 'CREATE',
          section: 'Notice Board',
          targetTitle: payload.title,
          details: `Posted new ${payload.type} notice "${payload.title}".`,
        });
        setSuccess('New notice posted to homepage notice board!');
      }
      resetForm();
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(notice: AdminNotice) {
    if (!confirm(`Delete notice "${notice.title}" permanently?`)) return;
    setError('');
    try {
      await deleteNotice(notice.id);
      await logAdminAuditAction(session, {
        action: 'DELETE',
        section: 'Notice Board',
        targetTitle: notice.title,
        details: `Deleted notice "${notice.title}".`,
      });
      setSuccess('Notice deleted.');
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleToggle(notice: AdminNotice) {
    setError('');
    try {
      await updateNotice(notice.id, { isActive: !notice.isActive });
      await logAdminAuditAction(session, {
        action: 'TOGGLE',
        section: 'Notice Board',
        targetTitle: notice.title,
        details: `${!notice.isActive ? 'Shown' : 'Hidden'} notice "${notice.title}".`,
      });
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleSeedDefaults() {
    setError('');
    try {
      await seedDefaultNotices(settings);
      await logAdminAuditAction(session, {
        action: 'RESET',
        section: 'Notice Board',
        targetTitle: 'Default Notices',
        details: 'Loaded default official notices into Firestore.',
      });
      setSuccess('Default official notices loaded into Firestore for editing.');
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  const typeBadgeClass = (t: string) => {
    if (t === 'Urgent') return 'is-urgent';
    if (t === 'Hiring') return 'is-hiring';
    return 'is-info';
  };

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Homepage Notice Board</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Appears directly below the Homepage Hero Slideshow for urgent postings, hiring updates &amp; contact numbers.
          </p>
        </div>
        <button
          type="button"
          className="ldr-pill-btn variant-gold is-compact"
          onClick={() => {
            resetForm();
            setShowForm(true);
            setError('');
            setSuccess('');
          }}
        >
          <Plus size={14} />
          <span>Add Notice</span>
        </button>
      </div>

      <AdminAlert
        error={error}
        success={success}
        onClear={() => {
          setError('');
          setSuccess('');
        }}
      />

      {!initialized && notices.length === 0 && !showForm && (
        <div className="admin-form-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <strong style={{ color: '#fff', display: 'block' }}>
              Currently showing built-in default notices on the homepage.
            </strong>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Add your own notice or load the default notices into Firestore to edit them.
            </span>
          </div>
          <button
            type="button"
            className="admin-action-btn"
            onClick={() => void handleSeedDefaults()}
          >
            Load Default Notices to Edit
          </button>
        </div>
      )}

      {showForm && (
        <div className="admin-form-card">
          <h3 style={{ color: 'var(--gold)', marginBottom: 16 }}>
            {editId ? 'Edit Notice' : 'Create Notice'}
          </h3>
          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Notice Title *</label>
              <input
                className="ldr-input"
                placeholder="e.g., Urgent Hiring: 20 Commercial Drivers — Delhi & Manesar"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Badge Type</label>
              <select
                className="ldr-select"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as AdminNotice['type'] })}
              >
                <option value="Urgent">Urgent</option>
                <option value="Hiring">Hiring</option>
                <option value="Info">Info</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="ldr-label">Hiring Details / Notice Message</label>
            <textarea
              className="ldr-textarea"
              rows={3}
              placeholder="Write full hiring details, shift timings, salary info, walk-in address, etc."
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
            />
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 14 }}>
            <div>
              <label className="ldr-label">Direct Contact Number (Never Owner #)</label>
              <input
                className="ldr-input"
                placeholder="+91 93198 73780"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Button Label (optional)</label>
              <input
                className="ldr-input"
                placeholder="Call / WhatsApp"
                value={form.ctaLabel}
                onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: '#fff', fontSize: 14 }}>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                style={{ accentColor: 'var(--gold)' }}
              />
              <span>Active (show on Homepage Notice Board)</span>
            </label>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="ldr-pill-btn variant-gold is-compact"
              onClick={() => void handleSave()}
              disabled={saving}
            >
              <Save size={14} />
              <span>{saving ? 'Saving...' : 'Save Notice'}</span>
            </button>
            <button type="button" className="ldr-pill-btn variant-call is-compact" onClick={resetForm}>
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading notices...</p>
      ) : notices.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>
          No custom Firestore notices saved yet. Click &ldquo;Add Notice&rdquo; to post a notice.
        </p>
      ) : (
        <div className="admin-list">
          {notices.map((notice) => (
            <div key={notice.id} className="admin-list-item">
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  <strong style={{ color: '#fff', fontSize: 15 }}>{notice.title}</strong>
                  <span className={`admin-badge ${notice.isActive ? 'is-active' : 'is-inactive'}`}>
                    {notice.isActive ? 'Visible' : 'Hidden'}
                  </span>
                  <span className={`admin-badge ${typeBadgeClass(notice.type)}`}>
                    {notice.type}
                  </span>
                </div>
                {notice.body && (
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    {notice.body}
                  </div>
                )}
                {notice.contactPhone && (
                  <div style={{ fontSize: 12.5, color: 'var(--gold)', fontWeight: 700 }}>
                    Contact: {notice.contactPhone}
                  </div>
                )}
              </div>
              <div className="admin-list-actions">
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleToggle(notice)}
                >
                  {notice.isActive ? 'Hide' : 'Show'}
                </button>
                <button type="button" className="admin-action-btn" onClick={() => openEdit(notice)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() => void handleDelete(notice)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/* ─── Contact Details, Alternative Phones & Isolated Owner Info Panel ─── */

function ContactInfoPanel({
  session,
  onNavigate,
}: {
  session: AdminSession;
  onNavigate: (t: AdminTab) => void;
}) {
  const { settings, refreshSiteSettings } = useSiteSettings();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  async function handleSave() {
    setError('');
    setSuccess('');
    if (
      isOwnerPhoneNumber(form.primaryPhone) ||
      isOwnerPhoneNumber(form.alternativePhone) ||
      isOwnerPhoneNumber(form.whatsappNumber) ||
      isOwnerPhoneNumber(form.alternativeWhatsapp)
    ) {
      setError(
        'Owner personal number (+91 98104 97750) cannot be placed in Primary/Alternative Calling or WhatsApp lines. Keep it strictly inside the Owner Info card below.',
      );
      return;
    }

    setSaving(true);
    try {
      const contactPatch: Partial<SiteSettings> = {
        primaryPhone: form.primaryPhone.trim() || DEFAULT_SITE_SETTINGS.primaryPhone,
        alternativePhone: form.alternativePhone.trim(),
        whatsappNumber: form.whatsappNumber.trim() || DEFAULT_SITE_SETTINGS.whatsappNumber,
        alternativeWhatsapp: form.alternativeWhatsapp.trim(),
        email: form.email.trim() || DEFAULT_SITE_SETTINGS.email,
        ownerName: form.ownerName.trim() || SITE_CONFIG.ownerInfo.name,
        ownerRole: form.ownerRole.trim() || SITE_CONFIG.ownerInfo.role,
        ownerPhone: form.ownerPhone.trim(),
        showOwnerInfo: form.showOwnerInfo,
        heroTitle: stripOwnerNumberFromText(form.heroTitle),
        heroSubtitle: stripOwnerNumberFromText(form.heroSubtitle),
        topStripText: stripOwnerNumberFromText(form.topStripText),
        slideIntervalMs: form.slideIntervalMs,
        govDisclaimer: stripOwnerNumberFromText(form.govDisclaimer),
        antiFraudShortNotice: stripOwnerNumberFromText(form.antiFraudShortNotice),
      };
      await saveSiteSettingsPatch(contactPatch);
      await logAdminAuditAction(session, {
        action: 'SETTINGS',
        section: 'Contact & Settings',
        targetTitle: 'Site Contact & Text Settings',
        details: `Updated contact lines (Primary: ${contactPatch.primaryPhone}${
          contactPatch.alternativePhone ? `, Alt: ${contactPatch.alternativePhone}` : ''
        }${contactPatch.alternativeWhatsapp ? `, Alt WA: ${contactPatch.alternativeWhatsapp}` : ''}).`,
      });
      await refreshSiteSettings();
      setSuccess('Contact details, alternative numbers, and website settings updated live!');
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleRestoreDefaults() {
    if (!confirm('Restore contact info and website text to default configuration?')) return;
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const defaultContactPatch: Partial<SiteSettings> = {
        primaryPhone: DEFAULT_SITE_SETTINGS.primaryPhone,
        alternativePhone: DEFAULT_SITE_SETTINGS.alternativePhone,
        whatsappNumber: DEFAULT_SITE_SETTINGS.whatsappNumber,
        alternativeWhatsapp: DEFAULT_SITE_SETTINGS.alternativeWhatsapp,
        email: DEFAULT_SITE_SETTINGS.email,
        ownerName: DEFAULT_SITE_SETTINGS.ownerName,
        ownerRole: DEFAULT_SITE_SETTINGS.ownerRole,
        ownerPhone: DEFAULT_SITE_SETTINGS.ownerPhone,
        showOwnerInfo: DEFAULT_SITE_SETTINGS.showOwnerInfo,
        heroTitle: DEFAULT_SITE_SETTINGS.heroTitle,
        heroSubtitle: DEFAULT_SITE_SETTINGS.heroSubtitle,
        topStripText: DEFAULT_SITE_SETTINGS.topStripText,
        slideIntervalMs: DEFAULT_SITE_SETTINGS.slideIntervalMs,
        govDisclaimer: DEFAULT_SITE_SETTINGS.govDisclaimer,
        antiFraudShortNotice: DEFAULT_SITE_SETTINGS.antiFraudShortNotice,
      };
      await saveSiteSettingsPatch(defaultContactPatch);
      setForm((prev) => ({ ...prev, ...defaultContactPatch }));
      await logAdminAuditAction(session, {
        action: 'RESET',
        section: 'Contact & Settings',
        targetTitle: 'Default Contact Settings',
        details: 'Restored default contact numbers and site copy.',
      });
      await refreshSiteSettings();
      setSuccess('Restored default contact details and homepage text.');
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Contact Numbers, WhatsApp &amp; Site Settings</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Configure primary and alternative calling/WhatsApp numbers, official email, isolated Owner Info, and homepage text.
          </p>
        </div>
        <button
          type="button"
          className="ldr-pill-btn variant-call is-compact"
          onClick={() => void handleRestoreDefaults()}
          disabled={saving}
        >
          <RotateCcw size={14} />
          <span>Restore Defaults</span>
        </button>
      </div>

      <AdminAlert
        error={error}
        success={success}
        onClear={() => {
          setError('');
          setSuccess('');
        }}
      />

      {/* Public Recruitment & Direct Contact Lines */}
      <div className="admin-form-card">
        <h3 style={{ color: 'var(--gold)', marginBottom: 6, fontSize: 18 }}>
          Public Recruitment Phone Numbers, WhatsApp &amp; Email
        </h3>
        <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 14 }}>
          These numbers appear on Call Now buttons, WhatsApp CV desks, Header, Footer, and Contact Us. The owner number (+91 98104 97750) is automatically blocked from public hiring fields.
        </p>

        <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
          <div>
            <label className="ldr-label">Primary Calling Number *</label>
            <input
              className="ldr-input"
              value={form.primaryPhone}
              onChange={(e) => setForm({ ...form, primaryPhone: e.target.value })}
              placeholder="+91 93198 73780"
            />
          </div>
          <div>
            <label className="ldr-label">Alternative Phone Number (Optional)</label>
            <input
              className="ldr-input"
              value={form.alternativePhone}
              onChange={(e) => setForm({ ...form, alternativePhone: e.target.value })}
              placeholder="Add an alternative calling helpline (optional)"
            />
          </div>
        </div>

        <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
          <div>
            <label className="ldr-label">Primary WhatsApp CV Number *</label>
            <input
              className="ldr-input"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="+91 93198 73780"
            />
          </div>
          <div>
            <label className="ldr-label">Alternative WhatsApp Number (Optional)</label>
            <input
              className="ldr-input"
              value={form.alternativeWhatsapp}
              onChange={(e) => setForm({ ...form, alternativeWhatsapp: e.target.value })}
              placeholder="Add an alternative WhatsApp desk number (optional)"
            />
          </div>
        </div>

        <div style={{ maxWidth: 460 }}>
          <label className="ldr-label">Official Email Address *</label>
          <input
            className="ldr-input"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="ldrfleetmanagement@gmail.com"
          />
        </div>
      </div>

      {/* Strictly Isolated Owner / Proprietor Info */}
      <div className="admin-form-card" style={{ borderColor: 'rgba(212, 175, 74, 0.5)' }}>
        <h3 style={{ color: 'var(--gold)', marginBottom: 6, fontSize: 18 }}>
          Proprietor / Owner Information (Strictly Isolated)
        </h3>
        <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 14 }}>
          Displayed ONLY inside the statutory Proprietor / Owner Information card on the About Us page (when enabled). Never listed on job posts, hiring notices, CV buttons, or direct contact bars.
        </p>

        <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
          <div>
            <label className="ldr-label">Owner / Proprietor Name</label>
            <input
              className="ldr-input"
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              placeholder="Ravi Kant"
            />
          </div>
          <div>
            <label className="ldr-label">Owner Role / Title</label>
            <input
              className="ldr-input"
              value={form.ownerRole}
              onChange={(e) => setForm({ ...form, ownerRole: e.target.value })}
              placeholder="Proprietor / Owner"
            />
          </div>
        </div>

        <div className="ldr-form-row-2" style={{ alignItems: 'center' }}>
          <div>
            <label className="ldr-label">Owner Info Line (Shown ONLY in Owner Info)</label>
            <input
              className="ldr-input"
              value={form.ownerPhone}
              onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })}
              placeholder="+91 98104 97750"
            />
          </div>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              color: '#fff',
              fontSize: 14,
              marginTop: 18,
            }}
          >
            <input
              type="checkbox"
              checked={form.showOwnerInfo}
              onChange={(e) => setForm({ ...form, showOwnerInfo: e.target.checked })}
              style={{ accentColor: 'var(--gold)' }}
            />
            <span>Show Proprietor / Owner Info Box on About Us Page</span>
          </label>
        </div>
      </div>

      {/* Office Locations Shortcut */}
      {canAccessAdminTab(session, 'branches') && (
        <div
          className="admin-form-card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <strong style={{ color: '#fff', display: 'block', marginBottom: 2 }}>
              Head Office, Branches &amp; Google Maps Locations
            </strong>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Add new branches, update office addresses, timings, or paste exact Google Maps links/coordinates.
            </span>
          </div>
          <button
            type="button"
            className="admin-action-btn is-selected"
            onClick={() => onNavigate('branches')}
          >
            <MapPin size={14} />
            <span>Open Branches &amp; Google Maps</span>
          </button>
        </div>
      )}

      {/* Homepage Text & Disclaimers */}
      <div className="admin-form-card">
        <h3 style={{ color: 'var(--gold)', marginBottom: 14, fontSize: 18 }}>
          Homepage Text, Slideshow &amp; Compliance Disclaimers
        </h3>

        <div style={{ marginBottom: 12 }}>
          <label className="ldr-label">Hero Section Headline</label>
          <input
            className="ldr-input"
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
          />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label className="ldr-label">Hero Section Subtitle</label>
          <textarea
            className="ldr-textarea"
            rows={2}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
          />
        </div>

        <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
          <div>
            <label className="ldr-label">Top Navigation Bar Tagline</label>
            <input
              className="ldr-input"
              value={form.topStripText}
              onChange={(e) => setForm({ ...form, topStripText: e.target.value })}
            />
          </div>
          <div>
            <label className="ldr-label">Hero Auto-Slide Rotation Speed</label>
            <select
              className="ldr-select"
              value={form.slideIntervalMs}
              onChange={(e) => setForm({ ...form, slideIntervalMs: Number(e.target.value) })}
            >
              <option value={3500}>Fast (3.5 seconds)</option>
              <option value={5500}>Normal (5.5 seconds)</option>
              <option value={8000}>Slow (8 seconds)</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label className="ldr-label">Government Recruitment Disclaimer</label>
          <textarea
            className="ldr-textarea"
            rows={2}
            value={form.govDisclaimer}
            onChange={(e) => setForm({ ...form, govDisclaimer: e.target.value })}
          />
        </div>

        <div style={{ marginBottom: 18 }}>
          <label className="ldr-label">Footer Anti-Fraud Verification Notice</label>
          <textarea
            className="ldr-textarea"
            rows={2}
            value={form.antiFraudShortNotice}
            onChange={(e) => setForm({ ...form, antiFraudShortNotice: e.target.value })}
          />
        </div>

        <button
          type="button"
          className="ldr-pill-btn variant-gold"
          onClick={() => void handleSave()}
          disabled={saving}
        >
          <Save size={15} />
          <span>{saving ? 'Saving All Settings...' : 'Save Contact & Site Settings'}</span>
        </button>
      </div>
    </>
  );
}
