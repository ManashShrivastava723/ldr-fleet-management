import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Download,
  Edit3,
  FileText,
  GraduationCap,
  Inbox,
  Mail,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Shield,
  Trash2,
  UserCog,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  isOwnerPhoneNumber,
  normalizeTelHref,
  normalizeWhatsAppDigits,
  stripOwnerNumberFromText,
} from '../../data/siteConfig';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import {
  bulkDeletePortalLeads,
  deletePortalLead,
  fetchAllPortalLeads,
  formatAdminError,
  updatePortalLead,
} from '../../lib/adminBackend';
import {
  canEditWebsiteLeads,
  isMainAdmin,
  type AdminSession,
  type AdminTab,
} from '../../lib/adminPermissions';
import { logAdminAuditAction } from '../../lib/adminStaffBackend';
import { AdminAlert } from './AdminShared';
import { formatDateTime } from './adminFormatters';
import {
  DEFAULT_LEAD_FILTERS,
  LEAD_STATUS_OPTIONS,
  buildLeadsCsv,
  buildUnifiedLeads,
  computeLeadSummary,
  filterUnifiedLeads,
  type LeadDatePreset,
  type LeadFilterCriteria,
  type LeadFormFilter,
  type LeadSortBy,
  type UnifiedWebsiteLead,
} from './leadFilters';

interface EditFormState {
  displayName: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  sectorOrIndustry: string;
  topicOrRole: string;
  experienceOrHeadcount: string;
  messageOrNotes: string;
  status: string;
  adminNotes: string;
}

const DATE_PRESETS: { value: LeadDatePreset; label: string }[] = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'this_week', label: 'This Week' },
  { value: 'last_week', label: 'Last Week' },
  { value: 'last_7_days', label: 'Last 7 Days' },
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
  { value: 'last_30_days', label: 'Last 30 Days' },
  { value: 'specific_date', label: 'Specific Date' },
  { value: 'specific_week', label: 'Specific Week' },
  { value: 'custom_range', label: 'Custom Range' },
];

export function AdminWebsiteLeadsPanel({
  session,
  onNavigate,
}: {
  session: AdminSession;
  onNavigate?: (tab: AdminTab) => void;
}) {
  const { sectors } = useSiteSettings();
  const [leads, setLeads] = useState<UnifiedWebsiteLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<LeadFilterCriteria>(DEFAULT_LEAD_FILTERS);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [editingLead, setEditingLead] = useState<UnifiedWebsiteLead | null>(null);
  const [editForm, setEditForm] = useState<EditFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const canEdit = canEditWebsiteLeads(session);
  const mainAdminActive = isMainAdmin(session);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAllPortalLeads();
      const unified = buildUnifiedLeads(data);
      setLeads(unified);
      setSelectedKeys((prev) => prev.filter((k) => unified.some((u) => u.key === k)));
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const summary = useMemo(() => computeLeadSummary(leads), [leads]);

  const availableSectors = useMemo(() => {
    const set = new Set<string>();
    sectors.forEach((s) => {
      if (s.name) set.add(s.name);
    });
    leads.forEach((l) => {
      if (l.sectorOrIndustry) set.add(l.sectorOrIndustry);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [sectors, leads]);

  const filteredLeads = useMemo(() => filterUnifiedLeads(leads, filters), [leads, filters]);

  const allFilteredSelected =
    filteredLeads.length > 0 && filteredLeads.every((l) => selectedKeys.includes(l.key));

  function toggleSelectAllFiltered() {
    if (allFilteredSelected) {
      const filteredSet = new Set(filteredLeads.map((l) => l.key));
      setSelectedKeys((prev) => prev.filter((k) => !filteredSet.has(k)));
    } else {
      setSelectedKeys((prev) =>
        Array.from(new Set([...prev, ...filteredLeads.map((l) => l.key)])),
      );
    }
  }

  function toggleSelectOne(key: string) {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  function openEditModal(lead: UnifiedWebsiteLead) {
    if (!canEdit) return;
    setEditingLead(lead);
    setEditForm({
      displayName: lead.displayName,
      contactPerson: lead.contactPerson,
      phone: lead.phone,
      email: lead.email,
      city: lead.city,
      sectorOrIndustry: lead.sectorOrIndustry,
      topicOrRole: lead.topicOrRole,
      experienceOrHeadcount: lead.experienceOrHeadcount.replace(/^Headcount:\s*/i, ''),
      messageOrNotes: lead.messageOrNotes,
      status: lead.status,
      adminNotes: lead.adminNotes,
    });
    setError('');
    setSuccess('');
  }

  function closeEditModal() {
    setEditingLead(null);
    setEditForm(null);
  }

  async function handleSaveEdit() {
    if (!editingLead || !editForm || !canEdit) return;
    if (!editForm.displayName.trim()) {
      setError('Name / Organization cannot be empty.');
      return;
    }
    if (isOwnerPhoneNumber(editForm.phone)) {
      setError('Owner personal number (+91 98104 97750) cannot be saved in public lead phone fields.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const cleanName = editForm.displayName.trim();
      const cleanPhone = editForm.phone.trim();
      const cleanEmail = editForm.email.trim();
      const cleanCity = editForm.city.trim();
      const cleanSector = editForm.sectorOrIndustry.trim() || 'General';
      const cleanTopic = editForm.topicOrRole.trim();
      const cleanExp = editForm.experienceOrHeadcount.trim();
      const cleanMsg = stripOwnerNumberFromText(editForm.messageOrNotes.trim());
      const cleanStatus = editForm.status.trim() || 'New';
      const cleanAdminNotes = editForm.adminNotes.trim();

      let patch: Record<string, unknown>;
      if (editingLead.collectionName === 'candidateApplications') {
        patch = {
          candidateName: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          city: cleanCity,
          industry: cleanSector,
          role: cleanTopic,
          experience: cleanExp,
          notes: cleanMsg,
          status: cleanStatus,
          adminNotes: cleanAdminNotes,
        };
      } else if (editingLead.collectionName === 'employerMandates') {
        patch = {
          companyName: cleanName,
          contactName: editForm.contactPerson.trim() || cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          city: cleanCity,
          sector: cleanSector,
          headcount: cleanExp,
          requirement: cleanMsg,
          status: cleanStatus,
          adminNotes: cleanAdminNotes,
        };
      } else {
        patch = {
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          city: cleanCity,
          inquiryType: cleanTopic || 'Contact Inquiry',
          message: cleanMsg,
          status: cleanStatus,
          adminNotes: cleanAdminNotes,
        };
      }

      await updatePortalLead(
        editingLead.collectionName,
        editingLead.id,
        patch,
        `${session.displayName} (${session.loginId})`,
      );
      await logAdminAuditAction(session, {
        action: 'UPDATE',
        section: 'Website Form Leads',
        targetTitle: cleanName,
        details: `Updated ${editingLead.formCategory} lead (${cleanStatus})${cleanAdminNotes ? ' + admin notes' : ''}.`,
      });
      closeEditModal();
      setSuccess(`Updated lead "${cleanName}" successfully.`);
      await loadAll();
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatusChange(lead: UnifiedWebsiteLead, nextStatus: string) {
    if (!canEdit) return;
    setError('');
    try {
      await updatePortalLead(
        lead.collectionName,
        lead.id,
        { status: nextStatus },
        `${session.displayName} (${session.loginId})`,
      );
      await logAdminAuditAction(session, {
        action: 'TOGGLE',
        section: 'Website Form Leads',
        targetTitle: lead.displayName,
        details: `Changed lead status from "${lead.status}" to "${nextStatus}".`,
      });
      setLeads((prev) =>
        prev.map((item) =>
          item.key === lead.key ? { ...item, status: nextStatus, updatedAtMs: Date.now() } : item,
        ),
      );
      setSuccess(`Updated status for "${lead.displayName}" to "${nextStatus}".`);
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleDeleteSingle(lead: UnifiedWebsiteLead) {
    if (!canEdit) return;
    if (!confirm(`Delete "${lead.displayName}" (${lead.topicOrRole}) permanently?`)) return;
    setError('');
    try {
      await deletePortalLead(lead.collectionName, lead.id);
      await logAdminAuditAction(session, {
        action: 'DELETE',
        section: 'Website Form Leads',
        targetTitle: lead.displayName,
        details: `Deleted ${lead.formCategory} lead (${lead.phone || lead.email || lead.id}).`,
      });
      setSuccess(`Deleted "${lead.displayName}".`);
      await loadAll();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleBulkDelete() {
    if (!canEdit || selectedKeys.length === 0) return;
    if (
      !confirm(
        `Delete ${selectedKeys.length} selected website form lead${selectedKeys.length === 1 ? '' : 's'} permanently?`,
      )
    ) {
      return;
    }
    setSaving(true);
    setError('');
    try {
      const selectedSet = new Set(selectedKeys);
      const targets = leads
        .filter((l) => selectedSet.has(l.key))
        .map((l) => ({ collectionName: l.collectionName, id: l.id }));
      const count = await bulkDeletePortalLeads(targets);
      await logAdminAuditAction(session, {
        action: 'DELETE',
        section: 'Website Form Leads',
        targetTitle: `${count} Leads`,
        details: `Bulk deleted ${count} submitted form lead records.`,
      });
      setSelectedKeys([]);
      setSuccess(`Deleted ${count} selected lead${count === 1 ? '' : 's'}.`);
      await loadAll();
    } catch (err) {
      setError(formatAdminError(err));
    } finally {
      setSaving(false);
    }
  }

  function handleExportCsv() {
    if (filteredLeads.length === 0) return;
    const csv = buildLeadsCsv(filteredLeads);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ldr-website-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function categoryBadge(lead: UnifiedWebsiteLead) {
    if (lead.isStudentOrCareerAdvice) {
      return <span className="admin-badge is-career">Student / Career Advice</span>;
    }
    if (lead.formCategory === 'employer_mandate') {
      return <span className="admin-badge is-type">Employer Mandate</span>;
    }
    if (lead.formCategory === 'cv_candidate') {
      return <span className="admin-badge is-hiring">Candidate / CV Form</span>;
    }
    return <span className="admin-badge is-info">Contact Inquiry</span>;
  }

  function statusBadgeClass(status: string): string {
    const s = status.toLowerCase();
    if (s.includes('new')) return 'is-urgent';
    if (s.includes('resolved') || s.includes('shortlisted') || s.includes('advice')) {
      return 'is-active';
    }
    if (s.includes('closed')) return 'is-inactive';
    return 'is-info';
  }

  const hasActiveFilters =
    filters.datePreset !== 'all' ||
    filters.formFilter !== 'all' ||
    filters.statusFilter !== 'all' ||
    filters.sectorFilter !== 'all' ||
    filters.channelFilter !== 'all' ||
    filters.search.trim().length > 0;

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Website Form Leads &amp; Student / Career Inquiries</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Every student career-advice request, CV submission, contact inquiry, and employer staffing form submitted on the website.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {mainAdminActive && onNavigate && (
            <button
              type="button"
              className="ldr-pill-btn variant-call is-compact"
              onClick={() => onNavigate('staff')}
            >
              <UserCog size={14} />
              <span>Choose Who Can View Leads</span>
            </button>
          )}
          <button
            type="button"
            className="ldr-pill-btn variant-email is-compact"
            onClick={handleExportCsv}
            disabled={filteredLeads.length === 0}
          >
            <Download size={14} />
            <span>Export CSV ({filteredLeads.length})</span>
          </button>
          <button
            type="button"
            className="ldr-pill-btn variant-gold is-compact"
            onClick={() => void loadAll()}
          >
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {!canEdit && (
        <div
          className="admin-alert"
          style={{
            background: 'rgba(59, 130, 246, 0.14)',
            border: '1px solid rgba(96, 165, 250, 0.45)',
            color: '#bfdbfe',
          }}
        >
          <Shield size={18} style={{ flexShrink: 0 }} />
          <span>
            <strong>View-Only Access:</strong> Main Admin granted you permission to view submitted forms. Contact the Main Admin if you need permission to edit or delete leads.
          </span>
        </div>
      )}

      <AdminAlert
        error={error}
        success={success}
        onClear={() => {
          setError('');
          setSuccess('');
        }}
      />

      {/* Summary KPI Cards */}
      <div className="admin-stats-grid" style={{ marginBottom: 20 }}>
        <div className="admin-stat-card">
          <Inbox size={26} color="#D4AF4A" />
          <div>
            <span className="admin-stat-num">{summary.total}</span>
            <span className="admin-stat-label">Total Website Submissions</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <Calendar size={26} color="#25D366" />
          <div>
            <span className="admin-stat-num">{summary.today}</span>
            <span className="admin-stat-label">Submitted Today ({summary.thisWeek} this week)</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <GraduationCap size={26} color="#C084FC" />
          <div>
            <span className="admin-stat-num">{summary.studentCareerCount}</span>
            <span className="admin-stat-label">Students / Career Advice Requests</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <FileText size={26} color="#60A5FA" />
          <div>
            <span className="admin-stat-num">{summary.newCount}</span>
            <span className="admin-stat-label">
              New Leads • CVs ({summary.cvCount}) • Employers ({summary.employerCount})
            </span>
          </div>
        </div>
      </div>

      {/* Date, Week, Category, Status & Search Filter Box */}
      <div className="admin-form-card" style={{ padding: 18 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--gold)', fontWeight: 700, fontSize: 14 }}>
            <Calendar size={16} />
            <span>Filter by Date / Week &amp; Form Details</span>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              className="admin-action-btn"
              onClick={() => setFilters(DEFAULT_LEAD_FILTERS)}
            >
              <RotateCcw size={13} />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>

        {/* Date / Week Quick Chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
          {DATE_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              className={`admin-action-btn ${filters.datePreset === preset.value ? 'is-selected' : ''}`}
              onClick={() => setFilters((prev) => ({ ...prev, datePreset: preset.value }))}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Conditional Specific Date / Week / Range Inputs */}
        {filters.datePreset === 'specific_date' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <label className="ldr-label" style={{ marginBottom: 0 }}>
              Select Date:
            </label>
            <input
              type="date"
              className="ldr-input"
              style={{ maxWidth: 210 }}
              value={filters.specificDate || ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, specificDate: e.target.value }))}
            />
          </div>
        )}

        {filters.datePreset === 'specific_week' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <label className="ldr-label" style={{ marginBottom: 0 }}>
              Select Week:
            </label>
            <input
              type="week"
              className="ldr-input"
              style={{ maxWidth: 220 }}
              value={filters.specificWeek || ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, specificWeek: e.target.value }))}
            />
          </div>
        )}

        {filters.datePreset === 'custom_range' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <label className="ldr-label" style={{ marginBottom: 0 }}>
              From:
            </label>
            <input
              type="date"
              className="ldr-input"
              style={{ maxWidth: 190 }}
              value={filters.fromDate || ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, fromDate: e.target.value }))}
            />
            <label className="ldr-label" style={{ marginBottom: 0 }}>
              To:
            </label>
            <input
              type="date"
              className="ldr-input"
              style={{ maxWidth: 190 }}
              value={filters.toDate || ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, toDate: e.target.value }))}
            />
          </div>
        )}

        {/* Secondary Facet Filters */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: 10,
            marginBottom: 12,
          }}
        >
          <div>
            <label className="ldr-label">Form / Lead Type</label>
            <select
              className="ldr-select"
              value={filters.formFilter}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, formFilter: e.target.value as LeadFormFilter }))
              }
            >
              <option value="all">All Website Forms</option>
              <option value="student_career">Students / Career Advice</option>
              <option value="cv_candidate">Candidate / CV Forms</option>
              <option value="contact_inquiry">Contact &amp; Inquiry Forms</option>
              <option value="employer_mandate">Employer Hiring Forms</option>
            </select>
          </div>

          <div>
            <label className="ldr-label">Status</label>
            <select
              className="ldr-select"
              value={filters.statusFilter}
              onChange={(e) => setFilters((prev) => ({ ...prev, statusFilter: e.target.value }))}
            >
              <option value="all">All Statuses</option>
              {LEAD_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="ldr-label">Sector / Category</label>
            <select
              className="ldr-select"
              value={filters.sectorFilter}
              onChange={(e) => setFilters((prev) => ({ ...prev, sectorFilter: e.target.value }))}
            >
              <option value="all">All Sectors</option>
              {availableSectors.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="ldr-label">Submission Channel</label>
            <select
              className="ldr-select"
              value={filters.channelFilter}
              onChange={(e) => setFilters((prev) => ({ ...prev, channelFilter: e.target.value }))}
            >
              <option value="all">All Channels</option>
              <option value="Direct Form">Direct Website Form</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="Email">Email</option>
            </select>
          </div>

          <div>
            <label className="ldr-label">Sort Order</label>
            <select
              className="ldr-select"
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, sortBy: e.target.value as LeadSortBy }))
              }
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name_asc">Name (A → Z)</option>
              <option value="status">By Status</option>
            </select>
          </div>
        </div>

        {/* Search & Bulk Actions */}
        <div className="admin-filter-bar" style={{ marginBottom: 0 }}>
          <div className="admin-search-wrap" style={{ maxWidth: '100%' }}>
            <Search size={16} color="#8fa0bf" />
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search student/candidate name, phone, email, city, topic, message, notes..."
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            />
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 700 }}>
            Showing {filteredLeads.length} of {leads.length} lead{leads.length === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      {/* Edit Lead Card */}
      {editingLead && editForm && canEdit && (
        <div className="admin-form-card" style={{ borderColor: 'var(--gold)' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div>
              <h3 style={{ color: 'var(--gold)', margin: 0 }}>
                Edit Submitted Lead — {editingLead.displayName}
              </h3>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                Submitted: {formatDateTime(editingLead.createdAtMs)} • Source: {editingLead.source}
              </div>
            </div>
            {categoryBadge(editingLead)}
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">
                {editingLead.formCategory === 'employer_mandate'
                  ? 'Company / Organization Name *'
                  : 'Full Name *'}
              </label>
              <input
                className="ldr-input"
                value={editForm.displayName}
                onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
              />
            </div>

            {editingLead.formCategory === 'employer_mandate' ? (
              <div>
                <label className="ldr-label">Authorized Contact Person</label>
                <input
                  className="ldr-input"
                  value={editForm.contactPerson}
                  onChange={(e) => setEditForm({ ...editForm, contactPerson: e.target.value })}
                />
              </div>
            ) : (
              <div>
                <label className="ldr-label">Email Address</label>
                <input
                  type="email"
                  className="ldr-input"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                />
              </div>
            )}
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">Phone / WhatsApp Number</label>
              <input
                className="ldr-input"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="ldr-label">City / Location</label>
              <input
                className="ldr-input"
                value={editForm.city}
                onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
              />
            </div>
          </div>

          <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
            <div>
              <label className="ldr-label">
                {editingLead.formCategory === 'contact_inquiry'
                  ? 'Inquiry Category / Career Topic'
                  : 'Target Role / Topic'}
              </label>
              <input
                className="ldr-input"
                value={editForm.topicOrRole}
                onChange={(e) => setEditForm({ ...editForm, topicOrRole: e.target.value })}
              />
            </div>

            <div>
              <label className="ldr-label">Lead Status</label>
              <select
                className="ldr-select"
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
              >
                {!LEAD_STATUS_OPTIONS.includes(editForm.status as (typeof LEAD_STATUS_OPTIONS)[number]) && (
                  <option value={editForm.status}>{editForm.status}</option>
                )}
                {LEAD_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {editingLead.formCategory !== 'contact_inquiry' && (
            <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
              <div>
                <label className="ldr-label">Industry / Sector</label>
                <input
                  className="ldr-input"
                  value={editForm.sectorOrIndustry}
                  onChange={(e) =>
                    setEditForm({ ...editForm, sectorOrIndustry: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="ldr-label">
                  {editingLead.formCategory === 'employer_mandate'
                    ? 'Positions / Headcount'
                    : 'Experience / Student Level'}
                </label>
                <input
                  className="ldr-input"
                  value={editForm.experienceOrHeadcount}
                  onChange={(e) =>
                    setEditForm({ ...editForm, experienceOrHeadcount: e.target.value })
                  }
                />
              </div>
            </div>
          )}

          {editingLead.formCategory === 'employer_mandate' && (
            <div style={{ marginBottom: 12 }}>
              <label className="ldr-label">Corporate Email</label>
              <input
                type="email"
                className="ldr-input"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              />
            </div>
          )}

          <div style={{ marginBottom: 12 }}>
            <label className="ldr-label">Submitted Message / Career Query / Requirement Details</label>
            <textarea
              className="ldr-textarea"
              rows={3}
              value={editForm.messageOrNotes}
              onChange={(e) => setEditForm({ ...editForm, messageOrNotes: e.target.value })}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label className="ldr-label">Internal Admin Notes &amp; Follow-up Remarks</label>
            <textarea
              className="ldr-textarea"
              rows={2}
              placeholder="e.g., Called candidate on Dec 7, career guidance scheduled, CV forwarded to client..."
              value={editForm.adminNotes}
              onChange={(e) => setEditForm({ ...editForm, adminNotes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="ldr-pill-btn variant-gold is-compact"
              onClick={() => void handleSaveEdit()}
              disabled={saving}
            >
              <Save size={14} />
              <span>{saving ? 'Saving...' : 'Save Lead Changes'}</span>
            </button>
            <button
              type="button"
              className="ldr-pill-btn variant-call is-compact"
              onClick={closeEditModal}
            >
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      {/* Bulk Selection Bar */}
      {canEdit && filteredLeads.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 12,
            padding: '10px 14px',
            borderRadius: 10,
            background: 'rgba(11, 20, 36, 0.72)',
            border: '1px solid var(--border-navy)',
          }}
        >
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              fontSize: 13.5,
              fontWeight: 700,
              color: '#fff',
            }}
          >
            <input
              type="checkbox"
              checked={allFilteredSelected}
              onChange={toggleSelectAllFiltered}
              style={{ accentColor: 'var(--gold)' }}
            />
            <span>Select All Filtered ({filteredLeads.length})</span>
          </label>

          {selectedKeys.length > 0 && (
            <button
              type="button"
              className="admin-action-btn is-danger"
              disabled={saving}
              onClick={() => void handleBulkDelete()}
            >
              <Trash2 size={14} />
              <span>Delete Selected ({selectedKeys.length})</span>
            </button>
          )}
        </div>
      )}

      {/* Leads List */}
      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading submitted website forms &amp; leads...</p>
      ) : filteredLeads.length === 0 ? (
        <div className="admin-form-card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          {leads.length === 0
            ? 'No website form submissions recorded yet.'
            : 'No submitted forms match the selected date/week or filter criteria.'}
        </div>
      ) : (
        <div className="admin-list">
          {filteredLeads.map((lead) => {
            const isSelected = selectedKeys.includes(lead.key);
            const waReplyHref = lead.phone
              ? buildWhatsAppUrl(
                  `Hello ${lead.displayName}, this is the LDR Fleet Management team responding to your ${lead.topicOrRole} request.`,
                  normalizeWhatsAppDigits(lead.phone),
                )
              : '';

            return (
              <article
                key={lead.key}
                className="admin-list-item"
                style={{
                  alignItems: 'flex-start',
                  borderColor: isSelected ? 'var(--gold)' : undefined,
                }}
              >
                {canEdit && (
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelectOne(lead.key)}
                    aria-label={`Select ${lead.displayName}`}
                    style={{ accentColor: 'var(--gold)', marginTop: 4 }}
                  />
                )}

                <div style={{ flex: 1, minWidth: 240 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      flexWrap: 'wrap',
                      marginBottom: 6,
                    }}
                  >
                    <strong style={{ color: '#fff', fontSize: 15.5 }}>{lead.displayName}</strong>
                    {categoryBadge(lead)}
                    <span className="admin-badge is-type">{lead.channel}</span>
                    <span className={`admin-badge ${statusBadgeClass(lead.status)}`}>
                      {lead.status}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '4px 14px',
                      fontSize: 13,
                      color: 'var(--text-secondary)',
                      marginBottom: 4,
                    }}
                  >
                    {lead.contactPerson &&
                      lead.formCategory === 'employer_mandate' &&
                      lead.contactPerson !== lead.displayName && (
                        <span>
                          Contact: <strong style={{ color: '#fff' }}>{lead.contactPerson}</strong>
                        </span>
                      )}
                    {lead.phone && (
                      <span>
                        Phone: <strong style={{ color: 'var(--gold)' }}>{lead.phone}</strong>
                      </span>
                    )}
                    {lead.email && <span>Email: {lead.email}</span>}
                    {lead.city && <span>City: {lead.city}</span>}
                    {lead.sectorOrIndustry && <span>Sector: {lead.sectorOrIndustry}</span>}
                    {lead.topicOrRole && <span>Topic / Role: {lead.topicOrRole}</span>}
                    {lead.experienceOrHeadcount && <span>{lead.experienceOrHeadcount}</span>}
                  </div>

                  {lead.messageOrNotes && (
                    <div
                      style={{
                        fontSize: 13,
                        color: '#e2e8f0',
                        background: 'rgba(11, 20, 36, 0.55)',
                        borderRadius: 8,
                        padding: '8px 10px',
                        marginTop: 6,
                        whiteSpace: 'pre-line',
                      }}
                    >
                      {lead.messageOrNotes}
                    </div>
                  )}

                  {lead.adminNotes && (
                    <div
                      style={{
                        fontSize: 12.5,
                        color: '#fde68a',
                        marginTop: 6,
                      }}
                    >
                      <strong>Admin Note:</strong> {lead.adminNotes}
                    </div>
                  )}

                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 6 }}>
                    Submitted: {formatDateTime(lead.createdAtMs)}
                    {lead.source ? ` • Source: ${lead.source}` : ''}
                    {lead.updatedAtMs > lead.createdAtMs &&
                      ` • Last updated: ${formatDateTime(lead.updatedAtMs)}${
                        lead.updatedBy ? ` by ${lead.updatedBy}` : ''
                      }`}
                  </div>
                </div>

                <div
                  className="admin-list-actions"
                  style={{ flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}
                >
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    {lead.phone && (
                      <a href={normalizeTelHref(lead.phone)} className="admin-action-btn" title="Call Lead">
                        <PhoneCall size={13} />
                        <span>Call</span>
                      </a>
                    )}
                    {waReplyHref && (
                      <a
                        href={waReplyHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-action-btn"
                        style={{ color: '#4ade80' }}
                        title="Reply via WhatsApp"
                      >
                        <MessageCircle size={13} />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    {lead.email && (
                      <a
                        href={`mailto:${lead.email}?subject=${encodeURIComponent(
                          `LDR Fleet Management — Regarding your ${lead.topicOrRole}`,
                        )}`}
                        className="admin-action-btn"
                        style={{ color: '#93c5fd' }}
                        title="Send Email"
                      >
                        <Mail size={13} />
                        <span>Email</span>
                      </a>
                    )}
                  </div>

                  {canEdit && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <select
                        className="ldr-select"
                        aria-label={`Change status for ${lead.displayName}`}
                        style={{ padding: '5px 8px', fontSize: 12, minWidth: 150 }}
                        value={lead.status}
                        onChange={(e) => void handleQuickStatusChange(lead, e.target.value)}
                      >
                        {!LEAD_STATUS_OPTIONS.includes(
                          lead.status as (typeof LEAD_STATUS_OPTIONS)[number],
                        ) && <option value={lead.status}>{lead.status}</option>}
                        {LEAD_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className="admin-action-btn"
                        onClick={() => openEditModal(lead)}
                      >
                        <Edit3 size={13} />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        className="admin-action-btn is-danger"
                        onClick={() => void handleDeleteSingle(lead)}
                        title="Delete Lead"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
