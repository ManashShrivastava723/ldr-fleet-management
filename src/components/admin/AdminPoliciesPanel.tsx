import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Plus, RotateCcw, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { slugifyText } from '../../data/siteConfig';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import {
  DEFAULT_MANAGED_POLICIES,
  deletePolicy,
  fetchPoliciesState,
  formatAdminError,
  reorderPolicies,
  resetPoliciesToDefault,
  seedDefaultPolicies,
  upsertPolicy,
  type ManagedPolicyDocument,
} from '../../lib/adminBackend';
import type { AdminSession } from '../../lib/adminPermissions';
import { logAdminAuditAction } from '../../lib/adminStaffBackend';
import { AdminAlert } from './AdminShared';

interface EditableSection {
  heading: string;
  paragraphsText: string;
  bulletsText: string;
}

interface PolicyFormState {
  id?: string;
  slug: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  badgeText: string;
  lastUpdated: string;
  summary: string;
  isActive: boolean;
  isBuiltIn: boolean;
  order: number;
  sections: EditableSection[];
}

function toEditableSections(doc: ManagedPolicyDocument): EditableSection[] {
  return doc.sections.map((s) => ({
    heading: s.heading,
    paragraphsText: s.paragraphs.join('\n\n'),
    bulletsText: (s.bullets ?? []).join('\n'),
  }));
}

export function AdminPoliciesPanel({ session }: { session: AdminSession }) {
  const { refreshSiteSettings } = useSiteSettings();
  const [policies, setPolicies] = useState<ManagedPolicyDocument[]>([]);
  const [usingDefaults, setUsingDefaults] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<PolicyFormState | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const state = await fetchPoliciesState();
    if (!state.initialized && state.policies.length === 0) {
      setPolicies(DEFAULT_MANAGED_POLICIES);
      setUsingDefaults(true);
    } else {
      setPolicies(state.policies);
      setUsingDefaults(false);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function ensureSeeded() {
    if (!usingDefaults) return policies;
    const seeded = await seedDefaultPolicies(policies);
    setUsingDefaults(false);
    return seeded;
  }

  function openNew() {
    setForm({
      slug: '',
      shortTitle: '',
      title: '',
      subtitle: '',
      badgeText: `Website Rule ${String(policies.length + 1).padStart(2, '0')}`,
      lastUpdated: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      summary: '',
      isActive: true,
      isBuiltIn: false,
      order: policies.length,
      sections: [
        {
          heading: '1. Overview & Scope',
          paragraphsText: '',
          bulletsText: '',
        },
      ],
    });
    setSlugTouched(false);
    setShowForm(true);
    setError('');
    setSuccess('');
  }

  function openEdit(docItem: ManagedPolicyDocument) {
    setForm({
      id: docItem.id,
      slug: docItem.slug,
      shortTitle: docItem.shortTitle,
      title: docItem.title,
      subtitle: docItem.subtitle,
      badgeText: docItem.badgeText,
      lastUpdated: docItem.lastUpdated,
      summary: docItem.summary,
      isActive: docItem.isActive,
      isBuiltIn: docItem.isBuiltIn,
      order: docItem.order,
      sections: toEditableSections(docItem),
    });
    setSlugTouched(true);
    setShowForm(true);
    setError('');
    setSuccess('');
  }

  function updateSection(idx: number, patch: Partial<EditableSection>) {
    if (!form) return;
    const next = form.sections.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    setForm({ ...form, sections: next });
  }

  function addSection() {
    if (!form) return;
    setForm({
      ...form,
      sections: [
        ...form.sections,
        {
          heading: `${form.sections.length + 1}. New Clause / Regulation`,
          paragraphsText: '',
          bulletsText: '',
        },
      ],
    });
  }

  function removeSection(idx: number) {
    if (!form || form.sections.length <= 1) return;
    setForm({
      ...form,
      sections: form.sections.filter((_, i) => i !== idx),
    });
  }

  async function handleSave() {
    if (!form) return;
    setError('');
    setSuccess('');
    if (!form.title.trim()) {
      setError('Please enter a Policy Title.');
      return;
    }
    const resolvedSlug = form.id ? form.slug : slugifyText(form.slug || form.title);
    if (!resolvedSlug) {
      setError('Please enter a valid URL slug.');
      return;
    }

    const parsedSections = form.sections
      .map((s) => ({
        heading: s.heading.trim(),
        paragraphs: s.paragraphsText
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean),
        bullets: s.bulletsText
          .split('\n')
          .map((b) => b.trim())
          .filter(Boolean),
      }))
      .filter((s) => s.heading || s.paragraphs.length > 0 || s.bullets.length > 0);

    if (parsedSections.length === 0) {
      setError('Add at least one section with heading or content.');
      return;
    }

    setSaving(true);
    try {
      const current = await ensureSeeded();
      if (!form.id && current.some((p) => p.slug === resolvedSlug || p.id === resolvedSlug)) {
        setError(`A policy with URL slug "/${resolvedSlug}" already exists. Edit the existing policy or pick a unique slug.`);
        setSaving(false);
        return;
      }
      await upsertPolicy({
        id: form.id,
        slug: resolvedSlug,
        shortTitle: form.shortTitle.trim() || form.title.trim(),
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        badgeText: form.badgeText.trim() || 'Website Rule',
        lastUpdated: form.lastUpdated.trim() || 'November 2026',
        summary: form.summary.trim(),
        sections: parsedSections.map((s) => ({
          heading: s.heading,
          paragraphs: s.paragraphs,
          ...(s.bullets.length > 0 ? { bullets: s.bullets } : {}),
        })),
        isActive: form.isActive,
        isBuiltIn: form.isBuiltIn,
        order: form.order,
      });

      await logAdminAuditAction(session, {
        action: form.id ? 'UPDATE' : 'CREATE',
        section: 'Policies & Rules',
        targetTitle: form.title.trim(),
        details: `${form.id ? 'Updated' : 'Created'} policy "/${resolvedSlug}" (${parsedSections.length} sections).`,
      });

      setSuccess(`Policy "${form.title.trim()}" saved and live across Header, Footer & Policy page!`);
      setShowForm(false);
      setForm(null);
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(docItem: ManagedPolicyDocument) {
    setError('');
    try {
      await ensureSeeded();
      await upsertPolicy({ ...docItem, isActive: !docItem.isActive });
      await logAdminAuditAction(session, {
        action: 'TOGGLE',
        section: 'Policies & Rules',
        targetTitle: docItem.title,
        details: `${!docItem.isActive ? 'Published' : 'Hidden'} policy "${docItem.title}".`,
      });
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleDelete(docItem: ManagedPolicyDocument) {
    if (!confirm(`Delete "${docItem.title}" permanently?`)) return;
    setError('');
    try {
      await ensureSeeded();
      await deletePolicy(docItem.id);
      await logAdminAuditAction(session, {
        action: 'DELETE',
        section: 'Policies & Rules',
        targetTitle: docItem.title,
        details: `Deleted policy "/${docItem.slug}".`,
      });
      setSuccess(`Deleted policy "${docItem.title}".`);
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleMove(docItem: ManagedPolicyDocument, dir: 'up' | 'down') {
    const idx = policies.findIndex((p) => p.id === docItem.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= policies.length) return;
    setError('');
    try {
      const current = await ensureSeeded();
      const reordered = [...current];
      const [moved] = reordered.splice(idx, 1);
      if (!moved) return;
      reordered.splice(swapIdx, 0, moved);
      await reorderPolicies(reordered.map((p) => p.id));
      await logAdminAuditAction(session, {
        action: 'UPDATE',
        section: 'Policies & Rules',
        targetTitle: docItem.title,
        details: `Reordered policy "${docItem.title}" ${dir}.`,
      });
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleResetDefaults() {
    if (!confirm('Reset all policy rules & regulations back to the built-in 8 official policies?')) {
      return;
    }
    setError('');
    try {
      await resetPoliciesToDefault();
      await logAdminAuditAction(session, {
        action: 'RESET',
        section: 'Policies & Rules',
        targetTitle: 'Default 8 Policies',
        details: 'Restored default website rules and legal policies.',
      });
      setSuccess('Restored built-in official policy documents.');
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Website Policies, Rules &amp; Regulations</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Edit existing rules &amp; regulations or publish new policy documents live on the website.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {!usingDefaults && (
            <button
              type="button"
              className="ldr-pill-btn variant-call is-compact"
              onClick={() => void handleResetDefaults()}
            >
              <RotateCcw size={14} />
              <span>Reset Defaults</span>
            </button>
          )}
          <button type="button" className="ldr-pill-btn variant-gold is-compact" onClick={openNew}>
            <Plus size={14} />
            <span>Add New Policy / Rule</span>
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

      {showForm && form && (
        <div className="admin-form-card">
          <h3 style={{ color: 'var(--gold)', marginBottom: 16 }}>
            {form.id ? `Edit Policy: ${form.title}` : 'Create New Policy / Rule Document'}
          </h3>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Full Policy Title *</label>
              <input
                className="ldr-input"
                placeholder="e.g., Terms and Conditions"
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm({
                    ...form,
                    title,
                    slug: form.id || slugTouched ? form.slug : slugifyText(title),
                  });
                }}
              />
            </div>
            <div>
              <label className="ldr-label">Short Menu Label *</label>
              <input
                className="ldr-input"
                placeholder="e.g., Terms & Conditions"
                value={form.shortTitle}
                onChange={(e) => setForm({ ...form, shortTitle: e.target.value })}
              />
            </div>
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">URL Path Slug</label>
              <input
                className="ldr-input"
                value={form.slug}
                disabled={Boolean(form.id)}
                onChange={(e) => {
                  const nextSlug = slugifyText(e.target.value);
                  setSlugTouched(Boolean(nextSlug));
                  setForm({ ...form, slug: nextSlug });
                }}
                placeholder="terms-and-conditions"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <label className="ldr-label">Badge Label</label>
                <input
                  className="ldr-input"
                  value={form.badgeText}
                  onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
                />
              </div>
              <div>
                <label className="ldr-label">Last Updated</label>
                <input
                  className="ldr-input"
                  value={form.lastUpdated}
                  onChange={(e) => setForm({ ...form, lastUpdated: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="ldr-label">Subtitle</label>
            <input
              className="ldr-input"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label className="ldr-label">Top Highlight Summary Box</label>
            <textarea
              className="ldr-textarea"
              rows={2}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <h4 style={{ margin: 0, color: 'var(--gold)', fontSize: 16 }}>
                Policy Clauses &amp; Sections ({form.sections.length})
              </h4>
              <button type="button" className="admin-action-btn" onClick={addSection}>
                <Plus size={13} />
                <span>Add Section</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {form.sections.map((sec, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'rgba(11, 20, 36, 0.72)',
                    border: '1px solid var(--border-navy)',
                    borderRadius: 10,
                    padding: 14,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
                    <input
                      className="ldr-input"
                      placeholder="Section Heading (e.g., 1. Candidate Guidelines)"
                      value={sec.heading}
                      onChange={(e) => updateSection(idx, { heading: e.target.value })}
                    />
                    {form.sections.length > 1 && (
                      <button
                        type="button"
                        className="admin-action-btn is-danger"
                        onClick={() => removeSection(idx)}
                        title="Remove Section"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <label className="ldr-label">Paragraphs (separate paragraphs with a blank line)</label>
                    <textarea
                      className="ldr-textarea"
                      rows={3}
                      value={sec.paragraphsText}
                      onChange={(e) => updateSection(idx, { paragraphsText: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="ldr-label">Bullet Points (optional — one per line)</label>
                    <textarea
                      className="ldr-textarea"
                      rows={3}
                      value={sec.bulletsText}
                      onChange={(e) => updateSection(idx, { bulletsText: e.target.value })}
                    />
                  </div>
                </div>
              ))}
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
              <span>Active (Shown in Header Dropdown, Footer, Homepage &amp; Accessible via URL)</span>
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
              <span>{saving ? 'Saving...' : 'Save Policy Document'}</span>
            </button>
            <button
              type="button"
              className="ldr-pill-btn variant-call is-compact"
              onClick={() => {
                setShowForm(false);
                setForm(null);
              }}
            >
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading policies...</p>
      ) : (
        <div className="admin-list">
          {policies.map((docItem, idx) => (
            <div key={docItem.id} className="admin-list-item">
              <div style={{ flex: 1, minWidth: 230 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  <ShieldCheck size={15} color="#D4AF4A" />
                  <strong style={{ color: '#fff', fontSize: 15 }}>{docItem.title}</strong>
                  <span className={`admin-badge ${docItem.isActive ? 'is-active' : 'is-inactive'}`}>
                    {docItem.isActive ? 'Published' : 'Hidden'}
                  </span>
                  <span className="admin-badge is-type">{docItem.badgeText}</span>
                  {usingDefaults && <span className="admin-badge is-info">Default</span>}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  /{docItem.slug} • {docItem.sections.length} section{docItem.sections.length === 1 ? '' : 's'} • Updated: {docItem.lastUpdated}
                </div>
              </div>
              <div className="admin-list-actions">
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleMove(docItem, 'up')}
                  disabled={idx === 0}
                  title="Move up"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleMove(docItem, 'down')}
                  disabled={idx === policies.length - 1}
                  title="Move down"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleToggle(docItem)}
                >
                  {docItem.isActive ? 'Hide' : 'Publish'}
                </button>
                <button type="button" className="admin-action-btn" onClick={() => openEdit(docItem)}>
                  Edit Rules
                </button>
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() => void handleDelete(docItem)}
                  title="Delete Policy"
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
