import { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { slugifyText } from '../../data/siteConfig';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import {
  DEFAULT_JOB_SECTORS,
  addJobSector,
  deleteJobSector,
  fetchJobSectorsState,
  formatAdminError,
  reorderJobSectors,
  resetJobSectorsToDefault,
  seedDefaultJobSectors,
  updateJobSector,
  type JobSectorItem,
} from '../../lib/adminBackend';
import type { AdminSession } from '../../lib/adminPermissions';
import { logAdminAuditAction } from '../../lib/adminStaffBackend';
import { AdminAlert } from './AdminShared';

interface SectorFormState {
  name: string;
  slug: string;
  shortTag: string;
  overview: string;
  workforceApproach: string;
  keyRolesText: string;
  typicalLevels: string;
  locations: string;
  isActive: boolean;
}

const EMPTY_SECTOR_FORM: SectorFormState = {
  name: '',
  slug: '',
  shortTag: '',
  overview: '',
  workforceApproach: '',
  keyRolesText: '',
  typicalLevels: '',
  locations: '',
  isActive: true,
};

export function AdminJobSectorsPanel({ session }: { session: AdminSession }) {
  const { refreshSiteSettings } = useSiteSettings();
  const [sectors, setSectors] = useState<JobSectorItem[]>([]);
  const [usingDefaults, setUsingDefaults] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<SectorFormState>(EMPTY_SECTOR_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const state = await fetchJobSectorsState();
    if (!state.initialized && state.sectors.length === 0) {
      setSectors(DEFAULT_JOB_SECTORS);
      setUsingDefaults(true);
    } else {
      setSectors(state.sectors);
      setUsingDefaults(false);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function resetForm() {
    setForm(EMPTY_SECTOR_FORM);
    setEditId(null);
    setSlugTouched(false);
    setShowForm(false);
  }

  function openEdit(sector: JobSectorItem) {
    setForm({
      name: sector.name,
      slug: sector.slug,
      shortTag: sector.shortTag,
      overview: sector.overview,
      workforceApproach: sector.workforceApproach,
      keyRolesText: sector.keyRoles.join('\n'),
      typicalLevels: sector.typicalLevels,
      locations: sector.locations,
      isActive: sector.isActive,
    });
    setEditId(sector.id);
    setSlugTouched(true);
    setShowForm(true);
    setError('');
    setSuccess('');
  }

  async function ensureSeeded(): Promise<JobSectorItem[]> {
    if (!usingDefaults) return sectors;
    const seeded = await seedDefaultJobSectors(sectors);
    setUsingDefaults(false);
    return seeded;
  }

  async function handleSave() {
    setError('');
    setSuccess('');
    if (!form.name.trim()) {
      setError('Please enter a Job Sector / Industry Name.');
      return;
    }

    setSaving(true);
    try {
      const current = await ensureSeeded();
      const keyRoles = form.keyRolesText
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean);
      const cleanSlug = editId ? form.slug : slugifyText(form.slug || form.name);
      if (!cleanSlug) {
        setError('Please enter a valid Job Sector name or URL slug.');
        setSaving(false);
        return;
      }
      if (!editId && current.some((s) => s.slug === cleanSlug || s.id === cleanSlug)) {
        setError(`A Job Sector with slug "${cleanSlug}" already exists. Edit the existing sector or choose a unique name.`);
        setSaving(false);
        return;
      }

      const payload = {
        slug: cleanSlug,
        name: form.name.trim(),
        shortTag: form.shortTag.trim() || `${form.name.trim()} Staffing & Recruitment`,
        overview:
          form.overview.trim() ||
          `Dedicated recruitment and manpower solutions across ${form.name.trim()} operations nationwide.`,
        workforceApproach:
          form.workforceApproach.trim() ||
          'Structured screening covering role readiness, document verification, and shift adaptability.',
        keyRoles: keyRoles.length > 0 ? keyRoles : ['Executive & Operational Staff', 'Team Supervisor'],
        typicalLevels: form.typicalLevels.trim() || 'Entry-Level, Skilled Staff, Supervisors & Managers',
        locations: form.locations.trim() || 'Delhi NCR, Manesar & Pan-India',
        isActive: form.isActive,
      };

      if (editId) {
        await updateJobSector(editId, payload);
        await logAdminAuditAction(session, {
          action: 'UPDATE',
          section: 'Job Sectors',
          targetTitle: payload.name,
          details: `Updated job sector "${payload.name}".`,
        });
        setSuccess(`Job Sector "${payload.name}" updated live across Industries & CV forms!`);
      } else {
        await addJobSector({
          ...payload,
          order: current.length,
        });
        await logAdminAuditAction(session, {
          action: 'CREATE',
          section: 'Job Sectors',
          targetTitle: payload.name,
          details: `Added new job sector "${payload.name}".`,
        });
        setSuccess(`New Job Sector "${payload.name}" added and live across the entire website!`);
      }
      resetForm();
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(sector: JobSectorItem) {
    if (!confirm(`Remove job sector "${sector.name}" permanently?`)) return;
    setError('');
    try {
      await ensureSeeded();
      await deleteJobSector(sector.id);
      await logAdminAuditAction(session, {
        action: 'DELETE',
        section: 'Job Sectors',
        targetTitle: sector.name,
        details: `Deleted job sector "${sector.name}".`,
      });
      setSuccess(`Removed job sector "${sector.name}".`);
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleToggle(sector: JobSectorItem) {
    setError('');
    try {
      await ensureSeeded();
      await updateJobSector(sector.id, { isActive: !sector.isActive });
      await logAdminAuditAction(session, {
        action: 'TOGGLE',
        section: 'Job Sectors',
        targetTitle: sector.name,
        details: `${!sector.isActive ? 'Shown' : 'Hidden'} job sector "${sector.name}".`,
      });
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleMove(sector: JobSectorItem, dir: 'up' | 'down') {
    const idx = sectors.findIndex((s) => s.id === sector.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sectors.length) return;
    setError('');
    try {
      const current = await ensureSeeded();
      const reordered = [...current];
      const [moved] = reordered.splice(idx, 1);
      if (!moved) return;
      reordered.splice(swapIdx, 0, moved);
      await reorderJobSectors(reordered.map((s) => s.id));
      await logAdminAuditAction(session, {
        action: 'UPDATE',
        section: 'Job Sectors',
        targetTitle: sector.name,
        details: `Reordered job sector "${sector.name}" ${dir}.`,
      });
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleRestoreDefaults() {
    if (!confirm('Restore the default 14 Job Sectors?')) return;
    setError('');
    try {
      await resetJobSectorsToDefault();
      await logAdminAuditAction(session, {
        action: 'RESET',
        section: 'Job Sectors',
        targetTitle: 'Default 14 Sectors',
        details: 'Restored default 14 industry job sectors.',
      });
      setSuccess('Restored default 14 Job Sectors.');
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Job Sectors &amp; Industries ({sectors.length})</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Add new job sectors or edit existing industries — updates Homepage, Industries page &amp; all CV / Job Posting dropdowns automatically.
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
            <span>Add Job Sector</span>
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
            {editId ? `Edit Job Sector: ${form.name}` : 'Add New Job Sector'}
          </h3>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Sector / Industry Name *</label>
              <input
                className="ldr-input"
                placeholder="e.g., Aviation & Airport Operations"
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm({
                    ...form,
                    name,
                    slug: editId || slugTouched ? form.slug : slugifyText(name),
                  });
                }}
              />
            </div>
            <div>
              <label className="ldr-label">URL Slug</label>
              <input
                className="ldr-input"
                value={form.slug}
                disabled={Boolean(editId)}
                onChange={(e) => {
                  const nextSlug = slugifyText(e.target.value);
                  setSlugTouched(Boolean(nextSlug));
                  setForm({ ...form, slug: nextSlug });
                }}
                placeholder="aviation-airport-operations"
              />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="ldr-label">Short Tagline</label>
            <input
              className="ldr-input"
              placeholder="e.g., Ground Handling, Cabin Support, Cargo & Terminal Staff"
              value={form.shortTag}
              onChange={(e) => setForm({ ...form, shortTag: e.target.value })}
            />
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Typical Hiring Levels</label>
              <input
                className="ldr-input"
                placeholder="e.g., Associates, Technicians, Supervisors & Managers"
                value={form.typicalLevels}
                onChange={(e) => setForm({ ...form, typicalLevels: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Key Hiring Locations</label>
              <input
                className="ldr-input"
                placeholder="e.g., Delhi NCR, Mumbai, Bengaluru, Pan-India"
                value={form.locations}
                onChange={(e) => setForm({ ...form, locations: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="ldr-label">Sector Overview</label>
            <textarea
              className="ldr-textarea"
              rows={2}
              placeholder="Describe the employers and opportunities covered in this job sector..."
              value={form.overview}
              onChange={(e) => setForm({ ...form, overview: e.target.value })}
            />
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 14 }}>
            <div>
              <label className="ldr-label">Key Roles (one role per line)</label>
              <textarea
                className="ldr-textarea"
                rows={4}
                placeholder={'Ground Staff & Loader\nCargo Supervisor\nFleet Coordinator'}
                value={form.keyRolesText}
                onChange={(e) => setForm({ ...form, keyRolesText: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Screening &amp; Workforce Approach</label>
              <textarea
                className="ldr-textarea"
                rows={4}
                placeholder="How candidates are screened and verified for this sector..."
                value={form.workforceApproach}
                onChange={(e) => setForm({ ...form, workforceApproach: e.target.value })}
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
              <span>Active (Shown in Industries List, CV Forms &amp; Job Postings)</span>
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
              <span>{saving ? 'Saving...' : editId ? 'Update Sector' : 'Add Job Sector'}</span>
            </button>
            <button type="button" className="ldr-pill-btn variant-call is-compact" onClick={resetForm}>
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading job sectors...</p>
      ) : sectors.length === 0 ? (
        <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          No job sectors configured. Click &ldquo;Add Job Sector&rdquo; or &ldquo;Reset Defaults&rdquo;.
        </div>
      ) : (
        <div className="admin-list">
          {sectors.map((sec, idx) => (
            <div key={sec.id} className="admin-list-item">
              <div style={{ flex: 1, minWidth: 230 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  <Briefcase size={15} color="#D4AF4A" />
                  <strong style={{ color: '#fff', fontSize: 15 }}>{sec.name}</strong>
                  <span className={`admin-badge ${sec.isActive ? 'is-active' : 'is-inactive'}`}>
                    {sec.isActive ? 'Active' : 'Hidden'}
                  </span>
                  {usingDefaults && <span className="admin-badge is-info">Default</span>}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--gold)', marginBottom: 3 }}>
                  {sec.shortTag}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  /industries/{sec.slug} • {sec.keyRoles.length} key roles • {sec.locations}
                </div>
              </div>
              <div className="admin-list-actions">
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleMove(sec, 'up')}
                  disabled={idx === 0}
                  title="Move up"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleMove(sec, 'down')}
                  disabled={idx === sectors.length - 1}
                  title="Move down"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleToggle(sec)}
                >
                  {sec.isActive ? 'Hide' : 'Show'}
                </button>
                <button type="button" className="admin-action-btn" onClick={() => openEdit(sec)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() => void handleDelete(sec)}
                  title="Delete Sector"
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
