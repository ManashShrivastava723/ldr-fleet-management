import { useCallback, useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { isOwnerPhoneNumber, resolveGoogleMapsUrls } from '../../data/siteConfig';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import {
  DEFAULT_BRANCHES,
  addBranch,
  deleteBranch,
  fetchBranchesState,
  formatAdminError,
  reorderBranches,
  resetBranchesToDefault,
  seedDefaultBranches,
  updateBranch,
  type OfficeBranch,
} from '../../lib/adminBackend';
import type { AdminSession } from '../../lib/adminPermissions';
import { logAdminAuditAction } from '../../lib/adminStaffBackend';
import { AdminAlert } from './AdminShared';

interface BranchFormState {
  badge: string;
  title: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  timings: string;
  details: string;
  mapQuery: string;
  googleMapsUrl: string;
  isHeadOffice: boolean;
  isActive: boolean;
}

const EMPTY_BRANCH_FORM: BranchFormState = {
  badge: 'Branch Office',
  title: '',
  address: '',
  city: '',
  phone: '',
  email: '',
  timings: 'Mon – Sat • 9:30 AM – 6:30 PM',
  details: '',
  mapQuery: '',
  googleMapsUrl: '',
  isHeadOffice: false,
  isActive: true,
};

export function AdminBranchesPanel({ session }: { session: AdminSession }) {
  const { refreshSiteSettings } = useSiteSettings();
  const [branches, setBranches] = useState<OfficeBranch[]>([]);
  const [usingDefaults, setUsingDefaults] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<BranchFormState>(EMPTY_BRANCH_FORM);
  const [customDirectUrl, setCustomDirectUrl] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const state = await fetchBranchesState();
    if (!state.initialized && state.branches.length === 0) {
      setBranches(DEFAULT_BRANCHES);
      setUsingDefaults(true);
    } else {
      setBranches(state.branches);
      setUsingDefaults(false);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function resetForm() {
    setForm(EMPTY_BRANCH_FORM);
    setEditId(null);
    setCustomDirectUrl(false);
    setShowForm(false);
  }

  function openEdit(branch: OfficeBranch) {
    const autoUrls = resolveGoogleMapsUrls(branch.mapQuery || '', branch.address);
    const isCustomDirect =
      Boolean(branch.googleMapsUrl) && branch.googleMapsUrl.trim() !== autoUrls.directUrl;
    setForm({
      badge: branch.badge,
      title: branch.title,
      address: branch.address,
      city: branch.city,
      phone: branch.phone,
      email: branch.email,
      timings: branch.timings,
      details: branch.details,
      mapQuery: branch.mapQuery,
      googleMapsUrl: branch.googleMapsUrl,
      isHeadOffice: branch.isHeadOffice,
      isActive: branch.isActive,
    });
    setEditId(branch.id);
    setCustomDirectUrl(isCustomDirect);
    setShowForm(true);
    setError('');
    setSuccess('');
  }

  async function ensureSeeded(): Promise<OfficeBranch[]> {
    if (!usingDefaults) return branches;
    const seeded = await seedDefaultBranches(branches);
    setUsingDefaults(false);
    return seeded;
  }

  const previewMapUrls = resolveGoogleMapsUrls(
    form.mapQuery || form.googleMapsUrl,
    form.address,
  );

  async function handleSave() {
    setError('');
    setSuccess('');
    if (!form.title.trim()) {
      setError('Please enter a Branch / Office Title.');
      return;
    }
    if (!form.address.trim()) {
      setError('Please enter the complete office address.');
      return;
    }
    if (isOwnerPhoneNumber(form.phone)) {
      setError(
        'Owner personal number (+91 98104 97750) cannot be listed as a public branch phone.',
      );
      return;
    }

    setSaving(true);
    try {
      const current = await ensureSeeded();
      const rawMapInput = form.mapQuery.trim() || (customDirectUrl ? form.googleMapsUrl.trim() : '');
      const mapQueryVal = rawMapInput || form.address.trim();
      const resolved = resolveGoogleMapsUrls(rawMapInput, form.address.trim());
      const resolvedDirectUrl =
        customDirectUrl && form.googleMapsUrl.trim() ? form.googleMapsUrl.trim() : resolved.directUrl;
      const payload = {
        badge: form.badge.trim() || (form.isHeadOffice ? 'Registered Head Office' : 'Branch Office'),
        title: form.title.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        timings: form.timings.trim(),
        details: form.details.trim(),
        mapQuery: mapQueryVal,
        mapEmbedUrl: resolved.embedUrl,
        googleMapsUrl: resolvedDirectUrl,
        isHeadOffice: form.isHeadOffice,
        isActive: form.isActive,
      };

      if (editId) {
        await updateBranch(editId, payload);
        await logAdminAuditAction(session, {
          action: 'UPDATE',
          section: 'Branches & Maps',
          targetTitle: payload.title,
          details: `Updated branch "${payload.title}" (${payload.city || payload.address.slice(0, 40)}).`,
        });
        setSuccess('Office branch & Google Map location updated live!');
      } else {
        await addBranch({
          ...payload,
          order: current.length,
        });
        await logAdminAuditAction(session, {
          action: 'CREATE',
          section: 'Branches & Maps',
          targetTitle: payload.title,
          details: `Added new branch "${payload.title}" in ${payload.city || 'India'}.`,
        });
        setSuccess('New branch office added to Contact, Footer & About pages!');
      }
      resetForm();
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(branch: OfficeBranch) {
    if (!confirm(`Remove "${branch.title}" permanently?`)) return;
    setError('');
    try {
      await ensureSeeded();
      await deleteBranch(branch.id);
      await logAdminAuditAction(session, {
        action: 'DELETE',
        section: 'Branches & Maps',
        targetTitle: branch.title,
        details: `Deleted office branch "${branch.title}".`,
      });
      setSuccess(`Removed branch "${branch.title}".`);
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleToggle(branch: OfficeBranch) {
    setError('');
    try {
      await ensureSeeded();
      await updateBranch(branch.id, { isActive: !branch.isActive });
      await logAdminAuditAction(session, {
        action: 'TOGGLE',
        section: 'Branches & Maps',
        targetTitle: branch.title,
        details: `${!branch.isActive ? 'Shown' : 'Hidden'} branch "${branch.title}".`,
      });
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleMove(branch: OfficeBranch, dir: 'up' | 'down') {
    const idx = branches.findIndex((b) => b.id === branch.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= branches.length) return;
    setError('');
    try {
      const current = await ensureSeeded();
      const reordered = [...current];
      const [moved] = reordered.splice(idx, 1);
      if (!moved) return;
      reordered.splice(swapIdx, 0, moved);
      await reorderBranches(reordered.map((b) => b.id));
      await logAdminAuditAction(session, {
        action: 'UPDATE',
        section: 'Branches & Maps',
        targetTitle: branch.title,
        details: `Reordered branch "${branch.title}" ${dir}.`,
      });
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleRestoreDefaults() {
    if (!confirm('Restore Head Office (Burari) & Branch Office (Manesar) defaults?')) return;
    setError('');
    try {
      await resetBranchesToDefault();
      await logAdminAuditAction(session, {
        action: 'RESET',
        section: 'Branches & Maps',
        targetTitle: 'Default Offices',
        details: 'Restored default Burari & Manesar office locations.',
      });
      setSuccess('Restored default office locations.');
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Office Branches &amp; Google Map Locations</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Add new branches, edit addresses, timings, details, and pin exact Google Maps links or coordinates.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {!usingDefaults && (
            <button
              type="button"
              className="ldr-pill-btn variant-call is-compact"
              onClick={() => void handleRestoreDefaults()}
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
              setError('');
              setSuccess('');
            }}
          >
            <Plus size={14} />
            <span>Add New Branch</span>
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
            {editId ? 'Edit Office Branch' : 'Add New Office Branch'}
          </h3>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Office Title *</label>
              <input
                className="ldr-input"
                placeholder="e.g., Noida Sector 62 Branch Office"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Badge / Label</label>
              <input
                className="ldr-input"
                placeholder="e.g., Regional Branch — Noida"
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
              />
            </div>
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">City / Region</label>
              <input
                className="ldr-input"
                placeholder="e.g., Noida, UP"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Office Hours / Timings</label>
              <input
                className="ldr-input"
                placeholder="Mon – Sat • 9:30 AM – 6:30 PM"
                value={form.timings}
                onChange={(e) => setForm({ ...form, timings: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="ldr-label">Complete Office Address *</label>
            <textarea
              className="ldr-textarea"
              rows={2}
              placeholder="Shop / Plot / Floor, Landmark, City, PIN Code"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Branch Contact Number (Optional — Never Owner #)</label>
              <input
                className="ldr-input"
                placeholder="Leave blank to use site primary line"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Branch Email (Optional)</label>
              <input
                className="ldr-input"
                placeholder="Leave blank to use official site email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="ldr-label">Branch Services &amp; Details</label>
            <input
              className="ldr-input"
              placeholder="e.g., Industrial Hiring, Driver Onboarding, Corporate Coordination"
              value={form.details}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
            />
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">
                Google Maps Location / Coordinates / Embed URL
              </label>
              <input
                className="ldr-input"
                placeholder="Paste Google Maps link, coordinates (28.745, 77.201), or address query"
                value={form.mapQuery}
                onChange={(e) => {
                  const nextMapQuery = e.target.value;
                  const nextPreview = resolveGoogleMapsUrls(
                    nextMapQuery || (customDirectUrl ? form.googleMapsUrl : ''),
                    form.address,
                  );
                  setForm({
                    ...form,
                    mapQuery: nextMapQuery,
                    googleMapsUrl: customDirectUrl ? form.googleMapsUrl : nextPreview.directUrl,
                  });
                }}
              />
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
                Supports full address, coordinates (lat, lng), Google Maps share URL, or embed iframe code.
              </div>
            </div>
            <div>
              <label className="ldr-label">Direct &ldquo;Open in Google Maps&rdquo; URL (Optional)</label>
              <input
                className="ldr-input"
                placeholder="https://maps.google.com/... (auto-generated if blank)"
                value={form.googleMapsUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomDirectUrl(Boolean(val.trim()));
                  setForm({ ...form, googleMapsUrl: val });
                }}
              />
            </div>
          </div>

          {(form.address.trim() || form.mapQuery.trim() || form.googleMapsUrl.trim()) && (
            <div style={{ marginBottom: 14 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 6,
                  fontSize: 12,
                  color: 'var(--text-muted)',
                }}
              >
                <span>Live Google Maps Preview:</span>
                <a
                  href={form.googleMapsUrl.trim() || previewMapUrls.directUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--gold)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  <span>Test in Google Maps</span>
                  <ExternalLink size={12} />
                </a>
              </div>
              <iframe
                key={previewMapUrls.embedUrl}
                title="Branch Location Preview"
                src={previewMapUrls.embedUrl}
                style={{
                  width: '100%',
                  height: 220,
                  border: '1px solid var(--gold-border)',
                  borderRadius: 10,
                }}
                loading="lazy"
              />
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginBottom: 16 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: '#fff', fontSize: 14 }}>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                style={{ accentColor: 'var(--gold)' }}
              />
              <span>Active (Visible on Contact, Footer &amp; About)</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'var(--gold)', fontSize: 14 }}>
              <input
                type="checkbox"
                checked={form.isHeadOffice}
                onChange={(e) => setForm({ ...form, isHeadOffice: e.target.checked })}
                style={{ accentColor: 'var(--gold)' }}
              />
              <span>Mark as Registered Head Office</span>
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
              <span>{saving ? 'Saving...' : editId ? 'Update Branch' : 'Add Branch'}</span>
            </button>
            <button type="button" className="ldr-pill-btn variant-call is-compact" onClick={resetForm}>
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading office branches...</p>
      ) : branches.length === 0 ? (
        <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          All office branches removed. Click &ldquo;Add New Branch&rdquo; or &ldquo;Reset Defaults&rdquo;.
        </div>
      ) : (
        <div className="admin-list">
          {branches.map((branch, idx) => (
            <div key={branch.id} className="admin-list-item">
              <div style={{ flex: 1, minWidth: 230 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 5 }}>
                  <MapPin size={15} color="#D4AF4A" />
                  <strong style={{ color: '#fff', fontSize: 15 }}>{branch.title}</strong>
                  <span className={`admin-badge ${branch.isActive ? 'is-active' : 'is-inactive'}`}>
                    {branch.isActive ? 'Visible' : 'Hidden'}
                  </span>
                  {branch.isHeadOffice && <span className="admin-badge is-type">Head Office</span>}
                  {usingDefaults && <span className="admin-badge is-info">Default</span>}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  {branch.address}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', flexWrap: 'wrap', gap: '4px 12px' }}>
                  {branch.city && <span>City: {branch.city}</span>}
                  {branch.timings && <span>• {branch.timings}</span>}
                  {branch.phone && <span>• Tel: {branch.phone}</span>}
                  {branch.googleMapsUrl && (
                    <a
                      href={branch.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--gold)', textDecoration: 'underline' }}
                    >
                      Google Maps →
                    </a>
                  )}
                </div>
              </div>
              <div className="admin-list-actions">
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleMove(branch, 'up')}
                  disabled={idx === 0}
                  title="Move up"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleMove(branch, 'down')}
                  disabled={idx === branches.length - 1}
                  title="Move down"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleToggle(branch)}
                >
                  {branch.isActive ? 'Hide' : 'Show'}
                </button>
                <button type="button" className="admin-action-btn" onClick={() => openEdit(branch)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() => void handleDelete(branch)}
                  title="Delete Branch"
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
