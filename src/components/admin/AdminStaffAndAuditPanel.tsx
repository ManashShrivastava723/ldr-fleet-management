import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  KeyRound,
  LogOut,
  RefreshCw,
  Save,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { formatAdminError } from '../../lib/adminBackend';
import {
  ADMIN_PERMISSION_DEFINITIONS,
  EMPTY_STAFF_PERMISSIONS,
  FULL_ADMIN_PERMISSIONS,
  listGrantedPermissionLabels,
  type AdminPermissionKey,
  type AdminSession,
  type StaffPermissions,
} from '../../lib/adminPermissions';
import {
  clearAuditLogsBatch,
  createStaffAccount,
  deleteAdminAuditLog,
  deleteAdminStaffSession,
  deleteStaffAccount,
  fetchAdminAuditLogs,
  fetchAdminStaffSessions,
  fetchStaffAccounts,
  getMainAdminConfigStatus,
  updateMainAdminCredentials,
  updateStaffAccount,
  type AdminAuditLogRecord,
  type AdminStaffSessionRecord,
  type StaffAccountRecord,
} from '../../lib/adminStaffBackend';
import { AdminAlert } from './AdminShared';
import { formatDateTime, formatDuration, isSessionStale } from './adminFormatters';

interface StaffFormState {
  employeeId: string;
  fullName: string;
  designation: string;
  password: string;
  isActive: boolean;
  permissions: StaffPermissions;
}

const EMPTY_STAFF_FORM: StaffFormState = {
  employeeId: '',
  fullName: '',
  designation: 'HR & Recruitment Staff',
  password: '',
  isActive: true,
  permissions: { ...EMPTY_STAFF_PERMISSIONS, manageJobs: true, manageNotices: true },
};

export function AdminStaffManagementPanel({
  session,
  onMainAdminUpdated,
}: {
  session: AdminSession;
  onMainAdminUpdated: (next: AdminSession) => void;
}) {
  const [staff, setStaff] = useState<StaffAccountRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<StaffAccountRecord | null>(null);
  const [form, setForm] = useState<StaffFormState>(EMPTY_STAFF_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Main Admin security form
  const [configuredMainId, setConfiguredMainId] = useState('admin');
  const [currentMainPass, setCurrentMainPass] = useState('');
  const [newMainId, setNewMainId] = useState('');
  const [newMainPass, setNewMainPass] = useState('');
  const [savingMainCreds, setSavingMainCreds] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [list, cfg] = await Promise.all([fetchStaffAccounts(), getMainAdminConfigStatus()]);
    setStaff(list);
    setConfiguredMainId(cfg.configuredId);
    setNewMainId((prev) => prev || cfg.configuredId);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function resetForm() {
    setForm(EMPTY_STAFF_FORM);
    setEditTarget(null);
    setShowForm(false);
  }

  function openNew() {
    setForm(EMPTY_STAFF_FORM);
    setEditTarget(null);
    setShowForm(true);
    setError('');
    setSuccess('');
  }

  function openEdit(acc: StaffAccountRecord) {
    setForm({
      employeeId: acc.employeeId,
      fullName: acc.fullName,
      designation: acc.designation,
      password: '',
      isActive: acc.isActive,
      permissions: { ...acc.permissions },
    });
    setEditTarget(acc);
    setShowForm(true);
    setError('');
    setSuccess('');
  }

  function togglePerm(key: AdminPermissionKey) {
    setForm((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [key]: !prev.permissions[key],
      },
    }));
  }

  function applyPreset(preset: 'hr' | 'content' | 'all' | 'none') {
    if (preset === 'hr') {
      setForm((prev) => ({
        ...prev,
        permissions: {
          ...EMPTY_STAFF_PERMISSIONS,
          manageJobs: true,
          manageNotices: true,
          manageSectors: true,
          viewWebsiteLeads: true,
          viewPortalLogs: true,
        },
      }));
    } else if (preset === 'content') {
      setForm((prev) => ({
        ...prev,
        permissions: {
          ...EMPTY_STAFF_PERMISSIONS,
          manageHeroAndMedia: true,
          manageBranches: true,
          managePolicies: true,
          manageLegalDocs: true,
          manageNotices: true,
        },
      }));
    } else if (preset === 'all') {
      setForm((prev) => ({ ...prev, permissions: { ...FULL_ADMIN_PERMISSIONS } }));
    } else {
      setForm((prev) => ({ ...prev, permissions: { ...EMPTY_STAFF_PERMISSIONS } }));
    }
  }

  async function handleSaveStaff() {
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      if (editTarget) {
        await updateStaffAccount(
          session,
          editTarget.id,
          {
            fullName: form.fullName,
            designation: form.designation,
            permissions: form.permissions,
            isActive: form.isActive,
            ...(form.password.trim() ? { newPassword: form.password.trim() } : {}),
          },
          `${form.fullName.trim()} (${editTarget.employeeId})`,
        );
        setSuccess(`Updated employee "${editTarget.employeeId}" and permissions!`);
      } else {
        await createStaffAccount(session, {
          employeeId: form.employeeId,
          fullName: form.fullName,
          designation: form.designation,
          password: form.password,
          permissions: form.permissions,
          isActive: form.isActive,
        });
        setSuccess(
          `Employee ID "${form.employeeId.trim().toLowerCase()}" created! They can now log into /admin under Employee Login.`,
        );
      }
      resetForm();
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(acc: StaffAccountRecord) {
    setError('');
    try {
      await updateStaffAccount(
        session,
        acc.id,
        { isActive: !acc.isActive },
        `${acc.fullName} (${acc.employeeId})`,
      );
      setSuccess(
        `Employee "${acc.employeeId}" is now ${!acc.isActive ? 'ACTIVE' : 'DISABLED'}.`,
      );
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleForceSignOut(acc: StaffAccountRecord) {
    setError('');
    try {
      await updateStaffAccount(
        session,
        acc.id,
        { revokeSession: true },
        `${acc.fullName} (${acc.employeeId})`,
      );
      setSuccess(`Forced sign-out for "${acc.employeeId}".`);
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleDelete(acc: StaffAccountRecord) {
    if (!confirm(`Delete employee ID "${acc.employeeId}" (${acc.fullName}) permanently?`)) return;
    setError('');
    try {
      await deleteStaffAccount(session, acc.id, `${acc.fullName} (${acc.employeeId})`);
      setSuccess(`Deleted employee "${acc.employeeId}".`);
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleUpdateMainCredentials() {
    setError('');
    setSuccess('');
    setSavingMainCreds(true);
    try {
      const nextSession = await updateMainAdminCredentials({
        session,
        currentPassword: currentMainPass,
        newMainAdminId: newMainId,
        newPassword: newMainPass,
      });
      onMainAdminUpdated(nextSession);
      setConfiguredMainId(nextSession.loginId);
      setCurrentMainPass('');
      setNewMainPass('');
      setSuccess(`Main Admin login updated! Use ID "${nextSession.loginId}" and your new password.`);
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSavingMainCreds(false);
    }
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Staff Employees &amp; Access Permissions</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Create segregated Employee IDs &amp; Passwords and grant exact website editing permissions per employee.
          </p>
        </div>
        <button type="button" className="ldr-pill-btn variant-gold is-compact" onClick={openNew}>
          <UserPlus size={14} />
          <span>Create Employee ID</span>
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
            {editTarget
              ? `Edit Employee: ${editTarget.fullName} (${editTarget.employeeId})`
              : 'Create New Employee Admin Account'}
          </h3>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Employee Login ID *</label>
              <input
                className="ldr-input"
                placeholder="e.g., priya.hr or emp01 (lowercase)"
                value={form.employeeId}
                disabled={Boolean(editTarget)}
                onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">
                {editTarget ? 'Reset Password (leave blank to keep existing)' : 'Employee Password *'}
              </label>
              <input
                type="password"
                className="ldr-input"
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 14 }}>
            <div>
              <label className="ldr-label">Employee Full Name *</label>
              <input
                className="ldr-input"
                placeholder="e.g., Priya Verma"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Role / Designation</label>
              <input
                className="ldr-input"
                placeholder="e.g., HR Recruiter / Content Coordinator"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <label className="ldr-label" style={{ marginBottom: 0 }}>
                Granted Authority / Permissions
              </label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" className="admin-action-btn" onClick={() => applyPreset('hr')}>
                  Preset: HR Recruiter
                </button>
                <button type="button" className="admin-action-btn" onClick={() => applyPreset('content')}>
                  Preset: Content &amp; Branches
                </button>
                <button type="button" className="admin-action-btn" onClick={() => applyPreset('all')}>
                  Grant All
                </button>
                <button type="button" className="admin-action-btn" onClick={() => applyPreset('none')}>
                  Clear All
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 8,
              }}
            >
              {ADMIN_PERMISSION_DEFINITIONS.map((def) => {
                const checked = form.permissions[def.key];
                return (
                  <label
                    key={def.key}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                      background: checked ? 'rgba(212, 175, 74, 0.12)' : 'rgba(11, 20, 36, 0.72)',
                      border: `1px solid ${checked ? 'var(--gold-border)' : 'var(--border-navy)'}`,
                      borderRadius: 10,
                      padding: '10px 12px',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePerm(def.key)}
                      style={{ accentColor: 'var(--gold)', marginTop: 3 }}
                    />
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>{def.label}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{def.description}</div>
                    </div>
                  </label>
                );
              })}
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
              <span>Account Enabled (Can log in as Employee)</span>
            </label>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="ldr-pill-btn variant-gold is-compact"
              onClick={() => void handleSaveStaff()}
              disabled={saving}
            >
              <Save size={14} />
              <span>{saving ? 'Saving...' : editTarget ? 'Update Employee' : 'Create Employee Account'}</span>
            </button>
            <button type="button" className="ldr-pill-btn variant-call is-compact" onClick={resetForm}>
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading staff accounts...</p>
      ) : staff.length === 0 ? (
        <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          No staff employee accounts created yet. Click &ldquo;Create Employee ID&rdquo; above to add your team.
        </div>
      ) : (
        <div className="admin-list" style={{ marginBottom: 28 }}>
          {staff.map((acc) => {
            const granted = listGrantedPermissionLabels(acc.permissions);
            const isStaleOnline =
              acc.isOnline && acc.lastSeenAtMs > 0 && Date.now() - acc.lastSeenAtMs > 180_000;
            return (
              <div key={acc.id} className="admin-list-item">
                <div style={{ flex: 1, minWidth: 250 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 5 }}>
                    <ShieldCheck size={16} color="#D4AF4A" />
                    <strong style={{ color: '#fff', fontSize: 15.5 }}>{acc.fullName}</strong>
                    <span className="admin-badge is-type">ID: {acc.employeeId}</span>
                    <span className={`admin-badge ${acc.isActive ? 'is-active' : 'is-inactive'}`}>
                      {acc.isActive ? 'Enabled' : 'Disabled'}
                    </span>
                    {acc.isOnline && (
                      <span className={`admin-badge ${isStaleOnline ? 'is-inactive' : 'is-hiring'}`}>
                        {isStaleOnline ? 'Tab Closed / Idle' : 'Online'}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 4 }}>
                    {acc.designation} • Logins: <strong>{acc.loginCount}</strong> • Changes Made:{' '}
                    <strong>{acc.changeCount}</strong>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                    Last Login: {formatDateTime(acc.lastLoginAtMs)} • Last Logout:{' '}
                    {formatDateTime(acc.lastLogoutAtMs)}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    {granted.length === 0 ? (
                      <span className="admin-badge is-inactive">No Permissions</span>
                    ) : (
                      granted.map((g) => (
                        <span key={g} className="admin-badge is-info">
                          {g}
                        </span>
                      ))
                    )}
                  </div>
                </div>
                <div className="admin-list-actions">
                  <button type="button" className="admin-action-btn" onClick={() => openEdit(acc)}>
                    Permissions / Edit
                  </button>
                  <button
                    type="button"
                    className="admin-action-btn"
                    onClick={() => void handleToggleActive(acc)}
                  >
                    {acc.isActive ? 'Disable' : 'Enable'}
                  </button>
                  {acc.isOnline && (
                    <button
                      type="button"
                      className="admin-action-btn"
                      onClick={() => void handleForceSignOut(acc)}
                      title="Force sign-out active session"
                    >
                      <LogOut size={13} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="admin-action-btn is-danger"
                    onClick={() => void handleDelete(acc)}
                    title="Delete Employee"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Main Admin Credentials Management */}
      <div className="admin-form-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <KeyRound size={18} color="#D4AF4A" />
          <h3 style={{ color: 'var(--gold)', margin: 0, fontSize: 18 }}>
            Main Admin ID &amp; Password Security
          </h3>
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
          Current Main Admin ID: <strong style={{ color: '#fff' }}>{configuredMainId}</strong>. Update your Main Admin login ID or rotate your password anytime.
        </p>

        <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
          <div>
            <label className="ldr-label">Current Main Admin Password *</label>
            <input
              type="password"
              className="ldr-input"
              placeholder="Enter current Main Admin password"
              value={currentMainPass}
              onChange={(e) => setCurrentMainPass(e.target.value)}
            />
          </div>
          <div>
            <label className="ldr-label">New Main Admin ID *</label>
            <input
              className="ldr-input"
              placeholder="e.g., admin or ravikant.owner"
              value={newMainId}
              onChange={(e) => setNewMainId(e.target.value)}
            />
          </div>
        </div>
        <div style={{ marginBottom: 14, maxWidth: 420 }}>
          <label className="ldr-label">New Main Admin Password * (min 6 chars)</label>
          <input
            type="password"
            className="ldr-input"
            placeholder="Enter new Main Admin password"
            value={newMainPass}
            onChange={(e) => setNewMainPass(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="ldr-pill-btn variant-gold is-compact"
          onClick={() => void handleUpdateMainCredentials()}
          disabled={savingMainCreds}
        >
          <Shield size={14} />
          <span>{savingMainCreds ? 'Updating...' : 'Update Main Admin Credentials'}</span>
        </button>
      </div>
    </>
  );
}

export function AdminAuditLogsPanel() {
  const [sessions, setSessions] = useState<AdminStaffSessionRecord[]>([]);
  const [logs, setLogs] = useState<AdminAuditLogRecord[]>([]);
  const [view, setView] = useState<'changes' | 'sessions'>('changes');
  const [actorFilter, setActorFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const [sessList, logList] = await Promise.all([
      fetchAdminStaffSessions(),
      fetchAdminAuditLogs(),
    ]);
    setSessions(sessList);
    setLogs(logList);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const actors = useMemo(() => {
    const map = new Map<string, string>();
    logs.forEach((l) => map.set(l.actorLoginId, `${l.actorName} (${l.actorLoginId})`));
    sessions.forEach((s) => map.set(s.loginId, `${s.staffName} (${s.loginId})`));
    return Array.from(map.entries());
  }, [logs, sessions]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (actorFilter !== 'ALL' && l.actorLoginId !== actorFilter) return false;
      if (!q) return true;
      return (
        l.actorName.toLowerCase().includes(q) ||
        l.actorLoginId.toLowerCase().includes(q) ||
        l.section.toLowerCase().includes(q) ||
        l.targetTitle.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q)
      );
    });
  }, [logs, actorFilter, search]);

  const filteredSessions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sessions.filter((s) => {
      if (actorFilter !== 'ALL' && s.loginId !== actorFilter) return false;
      if (!q) return true;
      return (
        s.staffName.toLowerCase().includes(q) ||
        s.loginId.toLowerCase().includes(q) ||
        s.status.toLowerCase().includes(q)
      );
    });
  }, [sessions, actorFilter, search]);

  async function handleClearAllLogs() {
    if (!confirm('Clear all change audit log entries?')) return;
    setError('');
    try {
      await clearAuditLogsBatch(logs.map((l) => l.id));
      setSuccess('Cleared change audit logs.');
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Staff Login / Logout &amp; Detailed Change Audit Logs</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Full visibility for Main Admin into when every employee logged in, logged out, and every single change they made.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="ldr-pill-btn variant-call is-compact"
            onClick={() => void load()}
          >
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
          {view === 'changes' && logs.length > 0 && (
            <button
              type="button"
              className="admin-action-btn is-danger"
              onClick={() => void handleClearAllLogs()}
            >
              <Trash2 size={14} />
              <span>Clear Logs</span>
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

      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`admin-action-btn ${view === 'changes' ? 'is-selected' : ''}`}
          onClick={() => setView('changes')}
        >
          Detailed Change Trail ({logs.length})
        </button>
        <button
          type="button"
          className={`admin-action-btn ${view === 'sessions' ? 'is-selected' : ''}`}
          onClick={() => setView('sessions')}
        >
          Login &amp; Logout Sessions ({sessions.length})
        </button>
      </div>

      <div className="admin-filter-bar">
        <div className="admin-search-wrap">
          <Search size={16} color="#8fa0bf" />
          <input
            type="text"
            className="admin-search-input"
            placeholder="Search employee, section, target item, or details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="ldr-select"
          style={{ maxWidth: 260 }}
          value={actorFilter}
          onChange={(e) => setActorFilter(e.target.value)}
        >
          <option value="ALL">All Admin &amp; Staff Users</option>
          {actors.map(([loginId, label]) => (
            <option key={loginId} value={loginId}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading audit records...</p>
      ) : view === 'changes' ? (
        filteredLogs.length === 0 ? (
          <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            No change audit entries match your filter.
          </div>
        ) : (
          <div className="admin-list">
            {filteredLogs.map((log) => (
              <div key={log.id} className="admin-list-item">
                <div style={{ flex: 1, minWidth: 240 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <Activity size={14} color="#D4AF4A" />
                    <strong style={{ color: '#fff', fontSize: 14.5 }}>{log.actorName}</strong>
                    <span className="admin-badge is-info">{log.actorLoginId}</span>
                    <span className={`admin-badge ${log.actorRole === 'main_admin' ? 'is-type' : 'is-hiring'}`}>
                      {log.actorRole === 'main_admin' ? 'MAIN ADMIN' : 'EMPLOYEE'}
                    </span>
                    <span
                      className={`admin-badge ${
                        log.action === 'DELETE'
                          ? 'is-urgent'
                          : log.action === 'CREATE'
                            ? 'is-active'
                            : 'is-info'
                      }`}
                    >
                      {log.action}
                    </span>
                    <span style={{ fontSize: 12.5, color: 'var(--gold)', fontWeight: 700 }}>
                      {log.section}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    <strong>{log.targetTitle}:</strong> {log.details}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>
                    {formatDateTime(log.timestampMs)}
                  </div>
                </div>
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() => {
                    setError('');
                    void deleteAdminAuditLog(log.id)
                      .then(load)
                      .catch((err) => setError(formatAdminError(err)));
                  }}
                  title="Delete log entry"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )
      ) : filteredSessions.length === 0 ? (
        <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          No login/logout sessions recorded yet.
        </div>
      ) : (
        <div className="admin-list">
          {filteredSessions.map((s) => {
            const stale = isSessionStale(s.status, s.logoutAtMs, s.lastSeenAtMs, s.loginAtMs);
            return (
              <div key={s.id} className="admin-list-item">
                <div style={{ flex: 1, minWidth: 240 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <strong style={{ color: '#fff', fontSize: 15 }}>{s.staffName}</strong>
                    <span className="admin-badge is-info">{s.loginId}</span>
                    <span className={`admin-badge ${s.role === 'main_admin' ? 'is-type' : 'is-hiring'}`}>
                      {s.role === 'main_admin' ? 'MAIN ADMIN' : 'EMPLOYEE'}
                    </span>
                    <span
                      className={`admin-badge ${
                        s.status === 'active' && !stale
                          ? 'is-active'
                          : s.status === 'revoked'
                            ? 'is-urgent'
                            : 'is-inactive'
                      }`}
                    >
                      {stale ? 'TAB CLOSED' : s.status.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    Login: <strong>{formatDateTime(s.loginAtMs)}</strong> • Logout:{' '}
                    <strong>
                      {s.logoutAtMs
                        ? formatDateTime(s.logoutAtMs)
                        : stale
                          ? 'Tab Closed (No Manual Sign Out)'
                          : 'Active / In Session'}
                    </strong>{' '}
                    • Duration:{' '}
                    <strong>{formatDuration(s.loginAtMs, s.logoutAtMs, s.lastSeenAtMs, s.status)}</strong>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    Last Heartbeat: {formatDateTime(s.lastSeenAtMs)}
                  </div>
                </div>
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() => {
                    setError('');
                    void deleteAdminStaffSession(s.id)
                      .then(load)
                      .catch((err) => setError(formatAdminError(err)));
                  }}
                  title="Remove session log"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
