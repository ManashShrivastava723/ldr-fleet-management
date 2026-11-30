import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ChevronDown,
  ChevronUp,
  FileBadge2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import {
  DEFAULT_LEGAL_DOCUMENTS,
  addLegalDoc,
  compressImageForFirestore,
  deleteLegalDoc,
  fetchLegalDocsState,
  formatAdminError,
  reorderLegalDocs,
  resetLegalDocsToDefault,
  seedDefaultLegalDocs,
  updateLegalDoc,
  type LegalDocCategory,
  type LegalDocumentItem,
} from '../../lib/adminBackend';
import type { AdminSession } from '../../lib/adminPermissions';
import { logAdminAuditAction } from '../../lib/adminStaffBackend';
import { DocumentViewerLink } from '../DocumentViewerLink';
import { AdminAlert } from './AdminShared';

interface LegalDocFormState {
  title: string;
  authority: string;
  registrationNumber: string;
  registrationLabel: string;
  validFrom: string;
  validUntil: string;
  description: string;
  category: LegalDocCategory;
  documentUrl: string;
  isActive: boolean;
}

const EMPTY_LEGAL_FORM: LegalDocFormState = {
  title: '',
  authority: '',
  registrationNumber: '',
  registrationLabel: '',
  validFrom: '',
  validUntil: '',
  description: '',
  category: 'Compliance',
  documentUrl: '',
  isActive: true,
};

export function AdminLegalDocsPanel({ session }: { session: AdminSession }) {
  const { refreshSiteSettings } = useSiteSettings();
  const [docs, setDocs] = useState<LegalDocumentItem[]>([]);
  const [usingDefaults, setUsingDefaults] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<LegalDocFormState>(EMPTY_LEGAL_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const state = await fetchLegalDocsState();
    if (!state.initialized && state.legalDocs.length === 0) {
      setDocs(DEFAULT_LEGAL_DOCUMENTS);
      setUsingDefaults(true);
    } else {
      setDocs(state.legalDocs);
      setUsingDefaults(false);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function resetForm() {
    setForm(EMPTY_LEGAL_FORM);
    setEditId(null);
    setShowForm(false);
  }

  function openEdit(item: LegalDocumentItem) {
    setForm({
      title: item.title,
      authority: item.authority,
      registrationNumber: item.registrationNumber,
      registrationLabel: item.registrationLabel,
      validFrom: item.validFrom,
      validUntil: item.validUntil,
      description: item.description,
      category: item.category,
      documentUrl: item.documentUrl,
      isActive: item.isActive,
    });
    setEditId(item.id);
    setShowForm(true);
    setError('');
    setSuccess('');
  }

  async function ensureSeeded(): Promise<LegalDocumentItem[]> {
    if (!usingDefaults) return docs;
    const seeded = await seedDefaultLegalDocs(docs);
    setUsingDefaults(false);
    return seeded;
  }

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const res = await compressImageForFirestore(file, {
        maxWidth: 1200,
        maxHeight: 1600,
        maxDataUrlBytes: 500_000,
      });
      setForm((prev) => ({ ...prev, documentUrl: res.dataUrl }));
      setSuccess(`Certificate image compressed (${res.compressedKb} KB) and ready to save.`);
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSave() {
    setError('');
    setSuccess('');
    if (!form.title.trim()) {
      setError('Please enter the Legal Document Title.');
      return;
    }
    if (!form.registrationNumber.trim()) {
      setError('Please enter the Registration / Certificate Number.');
      return;
    }

    setSaving(true);
    try {
      const current = await ensureSeeded();
      const payload = {
        title: form.title.trim(),
        authority: form.authority.trim(),
        registrationNumber: form.registrationNumber.trim(),
        registrationLabel:
          form.registrationLabel.trim() ||
          `${form.title.trim()}: ${form.registrationNumber.trim()}`,
        validFrom: form.validFrom.trim(),
        validUntil: form.validUntil.trim(),
        description: form.description.trim(),
        category: form.category,
        documentUrl: form.documentUrl.trim(),
        isActive: form.isActive,
      };

      if (editId) {
        await updateLegalDoc(editId, payload);
        await logAdminAuditAction(session, {
          action: 'UPDATE',
          section: 'Legal Documents',
          targetTitle: payload.title,
          details: `Updated legal document "${payload.title}" (${payload.registrationNumber}).`,
        });
        setSuccess('Legal document updated live across Home, About & Footer!');
      } else {
        await addLegalDoc({
          ...payload,
          order: current.length,
        });
        await logAdminAuditAction(session, {
          action: 'CREATE',
          section: 'Legal Documents',
          targetTitle: payload.title,
          details: `Added legal document "${payload.title}" (${payload.registrationNumber}).`,
        });
        setSuccess('New legal document added!');
      }
      resetForm();
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: LegalDocumentItem) {
    if (!confirm(`Remove legal document "${item.title}" permanently?`)) return;
    setError('');
    try {
      await ensureSeeded();
      await deleteLegalDoc(item.id);
      await logAdminAuditAction(session, {
        action: 'DELETE',
        section: 'Legal Documents',
        targetTitle: item.title,
        details: `Deleted legal document "${item.title}".`,
      });
      setSuccess(`Removed "${item.title}".`);
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleToggle(item: LegalDocumentItem) {
    setError('');
    try {
      await ensureSeeded();
      await updateLegalDoc(item.id, { isActive: !item.isActive });
      await logAdminAuditAction(session, {
        action: 'TOGGLE',
        section: 'Legal Documents',
        targetTitle: item.title,
        details: `${!item.isActive ? 'Shown' : 'Hidden'} legal document "${item.title}".`,
      });
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleMove(item: LegalDocumentItem, dir: 'up' | 'down') {
    const idx = docs.findIndex((d) => d.id === item.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= docs.length) return;
    setError('');
    try {
      const current = await ensureSeeded();
      const reordered = [...current];
      const [moved] = reordered.splice(idx, 1);
      if (!moved) return;
      reordered.splice(swapIdx, 0, moved);
      await reorderLegalDocs(reordered.map((d) => d.id));
      await logAdminAuditAction(session, {
        action: 'UPDATE',
        section: 'Legal Documents',
        targetTitle: item.title,
        details: `Reordered legal document "${item.title}" ${dir}.`,
      });
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleRestoreDefaults() {
    if (!confirm('Restore default 4 statutory credentials (ISO, GST, Delhi Labour, MSME)?')) {
      return;
    }
    setError('');
    try {
      await resetLegalDocsToDefault();
      await logAdminAuditAction(session, {
        action: 'RESET',
        section: 'Legal Documents',
        targetTitle: 'Default Legal Docs',
        details: 'Restored default statutory legal documents.',
      });
      setSuccess('Restored default statutory legal documents.');
      await Promise.all([load(), refreshSiteSettings()]);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Legal Documents &amp; Statutory Data</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Add, edit, hide, or permanently remove statutory certificates and legal registration records.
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
            <span>Add Legal Document</span>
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
            {editId ? 'Edit Legal Document' : 'Add New Legal Document'}
          </h3>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Document / Registration Title *</label>
              <input
                className="ldr-input"
                placeholder="e.g., EPFO Registration / PSARA License / ISO 9001:2015"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Category</label>
              <select
                className="ldr-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as LegalDocCategory })}
              >
                <option value="Quality">Quality / ISO</option>
                <option value="Tax">Tax / GST</option>
                <option value="Labour">Labour / Shops Act</option>
                <option value="MSME">MSME / Udyam</option>
                <option value="Compliance">Statutory Compliance</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Registration / Certificate Number *</label>
              <input
                className="ldr-input"
                placeholder="e.g., Cert. No: E20261056027"
                value={form.registrationNumber}
                onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">Issuing Authority</label>
              <input
                className="ldr-input"
                placeholder="e.g., Government of India / NCT Delhi"
                value={form.authority}
                onChange={(e) => setForm({ ...form, authority: e.target.value })}
              />
            </div>
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Short Footer Label</label>
              <input
                className="ldr-input"
                placeholder="e.g., GSTIN: 07KJXPK8458N2ZP"
                value={form.registrationLabel}
                onChange={(e) => setForm({ ...form, registrationLabel: e.target.value })}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <label className="ldr-label">Valid From / Issue Date</label>
                <input
                  className="ldr-input"
                  placeholder="DD/MM/YYYY"
                  value={form.validFrom}
                  onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
                />
              </div>
              <div>
                <label className="ldr-label">Valid Until / Status</label>
                <input
                  className="ldr-input"
                  placeholder="DD/MM/YYYY or Active"
                  value={form.validUntil}
                  onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="ldr-label">Scope / Details</label>
            <textarea
              className="ldr-textarea"
              rows={2}
              placeholder="Scope of certification, trade name, statutory act details..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label className="ldr-label">Certificate Image or External Document Link (Optional)</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => void handleFileSelect(e)}
              />
              <button
                type="button"
                className="ldr-pill-btn variant-whatsapp is-compact"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                <Upload size={14} />
                <span>{uploading ? 'Compressing...' : 'Upload Certificate Photo'}</span>
              </button>
              <input
                className="ldr-input"
                style={{ flex: 1, minWidth: 220 }}
                placeholder="Or paste verification link / document URL"
                value={form.documentUrl.startsWith('data:image/') ? '[Uploaded Certificate Image]' : form.documentUrl}
                onChange={(e) => setForm({ ...form, documentUrl: e.target.value })}
              />
              {form.documentUrl && (
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() => setForm({ ...form, documentUrl: '' })}
                >
                  Clear
                </button>
              )}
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
              <span>Visible on Website (Home, About &amp; Footer)</span>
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
              <span>{saving ? 'Saving...' : editId ? 'Update Document' : 'Save Legal Document'}</span>
            </button>
            <button type="button" className="ldr-pill-btn variant-call is-compact" onClick={resetForm}>
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading legal documents...</p>
      ) : docs.length === 0 ? (
        <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          All legal documents removed. Click &ldquo;Add Legal Document&rdquo; or &ldquo;Reset Defaults&rdquo;.
        </div>
      ) : (
        <div className="admin-list">
          {docs.map((item, idx) => (
            <div key={item.id} className="admin-list-item">
              <div style={{ flex: 1, minWidth: 230 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  <FileBadge2 size={15} color="#D4AF4A" />
                  <strong style={{ color: '#fff', fontSize: 15 }}>{item.title}</strong>
                  <span className={`admin-badge ${item.isActive ? 'is-active' : 'is-inactive'}`}>
                    {item.isActive ? 'Visible' : 'Hidden'}
                  </span>
                  <span className="admin-badge is-type">{item.category}</span>
                  {usingDefaults && <span className="admin-badge is-info">Default</span>}
                </div>
                <div style={{ fontSize: 13, color: 'var(--gold)', fontWeight: 700, marginBottom: 3 }}>
                  {item.registrationNumber}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  {item.description}
                  {item.documentUrl && (
                    <>
                      {' '}
                      <DocumentViewerLink
                        url={item.documentUrl}
                        title={item.title}
                        label="Attachment"
                      />
                    </>
                  )}
                </div>
              </div>
              <div className="admin-list-actions">
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleMove(item, 'up')}
                  disabled={idx === 0}
                  title="Move up"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleMove(item, 'down')}
                  disabled={idx === docs.length - 1}
                  title="Move down"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => void handleToggle(item)}
                >
                  {item.isActive ? 'Hide' : 'Show'}
                </button>
                <button type="button" className="admin-action-btn" onClick={() => openEdit(item)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="admin-action-btn is-danger"
                  onClick={() => void handleDelete(item)}
                  title="Delete Legal Document"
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
