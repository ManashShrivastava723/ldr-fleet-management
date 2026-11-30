import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  FileText,
  LogIn,
  LogOut,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  EMPTY_PORTAL_COUNTERS,
  deletePortalLead,
  deletePortalLoginEvent,
  fetchAllPortalLeads,
  fetchPortalLoginAnalytics,
  formatAdminError,
  resetPortalLoginCounters,
  type PortalLoginCounters,
  type PortalLoginEventRecord,
  type PortalUserSummary,
} from '../../lib/adminBackend';
import { isMainAdmin, type AdminSession } from '../../lib/adminPermissions';
import { logAdminAuditAction } from '../../lib/adminStaffBackend';
import type {
  CandidateApplicationRecord,
  ContactInquiryRecord,
  EmployerMandateRecord,
} from '../../lib/ldrBackend';
import { AdminAlert } from './AdminShared';
import { formatDateTime } from './adminFormatters';

type SubView = 'events' | 'users' | 'applications' | 'mandates' | 'inquiries';

export function AdminPortalLogsPanel({ session }: { session: AdminSession }) {
  const [counters, setCounters] = useState<PortalLoginCounters>(EMPTY_PORTAL_COUNTERS);
  const [events, setEvents] = useState<PortalLoginEventRecord[]>([]);
  const [users, setUsers] = useState<PortalUserSummary[]>([]);
  const [applications, setApplications] = useState<CandidateApplicationRecord[]>([]);
  const [mandates, setMandates] = useState<EmployerMandateRecord[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiryRecord[]>([]);
  const [subView, setSubView] = useState<SubView>('events');
  const [roleFilter, setRoleFilter] = useState<'all' | 'employee' | 'employer'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [analytics, leads] = await Promise.all([
      fetchPortalLoginAnalytics(),
      fetchAllPortalLeads(),
    ]);
    setCounters(analytics.counters);
    setEvents(analytics.events);
    setUsers(analytics.users);
    setApplications(leads.applications);
    setMandates(leads.mandates);
    setInquiries(leads.inquiries);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const registeredEmployees = useMemo(
    () => users.filter((u) => u.role === 'employee').length,
    [users],
  );
  const registeredEmployers = useMemo(
    () => users.filter((u) => u.role === 'employer').length,
    [users],
  );

  // Fallback derived counts if counters doc wasn't initialized yet (respecting explicit resetAtMs)
  const resetCutoffMs = counters.resetAtMs || 0;
  const recentEventsSinceReset = useMemo(
    () => (resetCutoffMs > 0 ? events.filter((e) => e.timestampMs > resetCutoffMs) : events),
    [events, resetCutoffMs],
  );
  const employeeLoginCount = Math.max(
    counters.employeeLogins,
    recentEventsSinceReset.filter((e) => e.role === 'employee' && e.action !== 'logout').length,
  );
  const employerLoginCount = Math.max(
    counters.employerLogins,
    recentEventsSinceReset.filter((e) => e.role === 'employer' && e.action !== 'logout').length,
  );
  const employeeLogoutCount = Math.max(
    counters.employeeLogouts,
    recentEventsSinceReset.filter((e) => e.role === 'employee' && e.action === 'logout').length,
  );
  const employerLogoutCount = Math.max(
    counters.employerLogouts,
    recentEventsSinceReset.filter((e) => e.role === 'employer' && e.action === 'logout').length,
  );

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (roleFilter !== 'all' && ev.role !== roleFilter) return false;
      if (!q) return true;
      return (
        ev.displayName.toLowerCase().includes(q) ||
        ev.email.toLowerCase().includes(q) ||
        ev.companyName.toLowerCase().includes(q) ||
        ev.action.toLowerCase().includes(q)
      );
    });
  }, [events, roleFilter, search]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.companyName.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, search]);

  async function handleDeleteEvent(ev: PortalLoginEventRecord) {
    if (!confirm('Remove this login event record?')) return;
    setError('');
    try {
      await deletePortalLoginEvent(ev.id);
      await logAdminAuditAction(session, {
        action: 'DELETE',
        section: 'Portal Logins & Leads',
        targetTitle: ev.email || ev.displayName,
        details: `Removed ${ev.role} ${ev.action} log record.`,
      });
      setSuccess('Login event removed.');
      await loadAll();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleDeleteLead(
    col: 'candidateApplications' | 'employerMandates' | 'contactInquiries',
    id: string,
    label: string,
  ) {
    if (!confirm(`Remove "${label}" from the dashboard permanently?`)) return;
    setError('');
    try {
      await deletePortalLead(col, id);
      await logAdminAuditAction(session, {
        action: 'DELETE',
        section: 'Portal Logins & Leads',
        targetTitle: label,
        details: `Deleted record from ${col}.`,
      });
      setSuccess(`Removed "${label}".`);
      await loadAll();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleResetCounters() {
    if (!confirm('Reset aggregate Employee & Employer login/logout counters to zero?')) return;
    setError('');
    try {
      await resetPortalLoginCounters();
      await logAdminAuditAction(session, {
        action: 'RESET',
        section: 'Portal Logins & Leads',
        targetTitle: 'Portal Login Counters',
        details: 'Reset portal login/logout counters to zero.',
      });
      setSuccess('Portal login counters reset.');
      await loadAll();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Employee &amp; Employer Login Data &amp; Portal Leads</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Live count of Employee vs Employer logins, registrations, logouts, and submitted CV / Employer mandates.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="ldr-pill-btn variant-call is-compact"
            onClick={() => void loadAll()}
          >
            <RefreshCw size={14} />
            <span>Refresh Data</span>
          </button>
          {isMainAdmin(session) && (
            <button
              type="button"
              className="ldr-pill-btn variant-call is-compact"
              onClick={() => void handleResetCounters()}
            >
              <RotateCcw size={14} />
              <span>Reset Counters</span>
            </button>
          )}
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

      {/* KPI Summary Grid */}
      <div className="admin-stats-grid" style={{ marginBottom: 22 }}>
        <div className="admin-stat-card">
          <UserCheck size={28} color="#25D366" />
          <div>
            <span className="admin-stat-num">{employeeLoginCount}</span>
            <span className="admin-stat-label">
              Employee Portal Logins ({employeeLogoutCount} logouts)
            </span>
          </div>
        </div>

        <div className="admin-stat-card">
          <Building2 size={28} color="#D4AF4A" />
          <div>
            <span className="admin-stat-num">{employerLoginCount}</span>
            <span className="admin-stat-label">
              Employer Portal Logins ({employerLogoutCount} logouts)
            </span>
          </div>
        </div>

        <div className="admin-stat-card">
          <Users size={28} color="#60A5FA" />
          <div>
            <span className="admin-stat-num">
              {registeredEmployees} / {registeredEmployers}
            </span>
            <span className="admin-stat-label">Registered Employees / Employers</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <FileText size={28} color="#D4AF4A" />
          <div>
            <span className="admin-stat-num">
              {applications.length + mandates.length + inquiries.length}
            </span>
            <span className="admin-stat-label">
              CVs ({applications.length}) • Mandates ({mandates.length}) • Inquiries ({inquiries.length})
            </span>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {(
          [
            { key: 'events', label: `Login / Logout Feed (${events.length})` },
            { key: 'users', label: `Registered Accounts (${users.length})` },
            { key: 'applications', label: `Candidate CVs (${applications.length})` },
            { key: 'mandates', label: `Employer Mandates (${mandates.length})` },
            { key: 'inquiries', label: `Contact Inquiries (${inquiries.length})` },
          ] as { key: SubView; label: string }[]
        ).map((tabItem) => (
          <button
            key={tabItem.key}
            type="button"
            className={`admin-action-btn ${subView === tabItem.key ? 'is-selected' : ''}`}
            onClick={() => setSubView(tabItem.key)}
          >
            {tabItem.label}
          </button>
        ))}
      </div>

      {(subView === 'events' || subView === 'users') && (
        <div className="admin-filter-bar">
          <div className="admin-search-wrap">
            <Search size={16} color="#8fa0bf" />
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search name, email, company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(['all', 'employee', 'employer'] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={`admin-action-btn ${roleFilter === r ? 'is-selected' : ''}`}
                onClick={() => setRoleFilter(r)}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading portal analytics &amp; records...</p>
      ) : subView === 'events' ? (
        filteredEvents.length === 0 ? (
          <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            No Employee or Employer portal login events recorded yet.
          </div>
        ) : (
          <div className="admin-list">
            {filteredEvents.map((ev) => (
              <div key={ev.id} className="admin-list-item">
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    {ev.action === 'logout' ? (
                      <LogOut size={15} color="#f87171" />
                    ) : (
                      <LogIn size={15} color="#4ade80" />
                    )}
                    <strong style={{ color: '#fff', fontSize: 14.5 }}>
                      {ev.displayName || ev.email}
                    </strong>
                    <span className={`admin-badge ${ev.role === 'employer' ? 'is-type' : 'is-hiring'}`}>
                      {ev.role.toUpperCase()}
                    </span>
                    <span className={`admin-badge ${ev.action === 'logout' ? 'is-urgent' : 'is-active'}`}>
                      {ev.action.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {ev.email}
                    {ev.companyName ? ` • ${ev.companyName}` : ''} • {formatDateTime(ev.timestampMs)}
                  </div>
                </div>
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() => void handleDeleteEvent(ev)}
                  title="Remove event"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )
      ) : subView === 'users' ? (
        filteredUsers.length === 0 ? (
          <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            No registered portal user profiles found.
          </div>
        ) : (
          <div className="admin-list">
            {filteredUsers.map((u) => (
              <div key={u.uid} className="admin-list-item">
                <div style={{ flex: 1, minWidth: 230 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <strong style={{ color: '#fff', fontSize: 15 }}>
                      {u.companyName ? `${u.companyName} (${u.fullName})` : u.fullName || u.email}
                    </strong>
                    <span className={`admin-badge ${u.role === 'employer' ? 'is-type' : 'is-hiring'}`}>
                      {u.role.toUpperCase()}
                    </span>
                    <span className={`admin-badge ${u.isCurrentlyLoggedIn ? 'is-active' : 'is-inactive'}`}>
                      {u.isCurrentlyLoggedIn ? 'Logged In' : 'Signed Out'}
                    </span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    {u.email}
                    {u.phone ? ` • ${u.phone}` : ''}
                    {u.city ? ` • ${u.city}` : ''}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--gold)', marginTop: 3 }}>
                    Logins: {u.loginCount} • Logouts: {u.logoutCount} • Last Login:{' '}
                    {formatDateTime(u.lastLoginAtMs)} • Last Logout: {formatDateTime(u.lastLogoutAtMs)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : subView === 'applications' ? (
        applications.length === 0 ? (
          <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            No candidate CV records submitted yet.
          </div>
        ) : (
          <div className="admin-list">
            {applications.map((app) => (
              <div key={app.id} className="admin-list-item">
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <strong style={{ color: '#fff', fontSize: 15 }}>{app.candidateName}</strong>
                    <span className="admin-badge is-type">{app.role}</span>
                    <span className="admin-badge is-info">{app.status}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    {app.phone} • {app.city} • {app.industry} • Exp: {app.experience}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {formatDateTime(app.createdAtMs)}
                  </div>
                </div>
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() =>
                    void handleDeleteLead('candidateApplications', app.id, app.candidateName)
                  }
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              </div>
            ))}
          </div>
        )
      ) : subView === 'mandates' ? (
        mandates.length === 0 ? (
          <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            No employer staffing mandates submitted yet.
          </div>
        ) : (
          <div className="admin-list">
            {mandates.map((m) => (
              <div key={m.id} className="admin-list-item">
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <strong style={{ color: '#fff', fontSize: 15 }}>{m.companyName}</strong>
                    <span className="admin-badge is-type">{m.sector}</span>
                    <span className="admin-badge is-info">{m.status}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    Contact: {m.contactName} ({m.phone}) • {m.city}
                    {m.headcount ? ` • Headcount: ${m.headcount}` : ''}
                  </div>
                  {m.requirement && (
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>
                      {m.requirement}
                    </div>
                  )}
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {formatDateTime(m.createdAtMs)}
                  </div>
                </div>
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() =>
                    void handleDeleteLead('employerMandates', m.id, m.companyName)
                  }
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              </div>
            ))}
          </div>
        )
      ) : inquiries.length === 0 ? (
        <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          No contact inquiries submitted yet.
        </div>
      ) : (
        <div className="admin-list">
          {inquiries.map((inq) => (
            <div key={inq.id} className="admin-list-item">
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  <strong style={{ color: '#fff', fontSize: 15 }}>{inq.name}</strong>
                  <span className="admin-badge is-type">{inq.inquiryType}</span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Phone: {inq.phone} — {inq.message}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  {formatDateTime(inq.createdAtMs)}
                </div>
              </div>
              <button
                type="button"
                className="admin-action-btn is-danger"
                onClick={() => void handleDeleteLead('contactInquiries', inq.id, inq.name)}
              >
                <Trash2 size={14} />
                <span>Remove</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
