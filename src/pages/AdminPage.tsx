import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { INDUSTRIES_LIST } from '../data/industries';
import { useSiteSettings } from '../hooks/useSiteSettings';
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_SITE_SETTINGS,
  addHeroSlide,
  addJobPosting,
  addNotice,
  compressImageForFirestore,
  deleteHeroSlide,
  deleteJobPosting,
  deleteNotice,
  fetchHeroSlides,
  fetchJobPostings,
  fetchNoticesState,
  formatAdminError,
  isPermissionDeniedError,
  resetHeroSlidesToDefault,
  resetSiteMediaSlot,
  saveSiteMediaSlot,
  saveSiteSettings,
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
  type SiteMediaSlotKey,
  type SiteSettings,
} from '../lib/adminBackend';

const ADMIN_PASSWORD = 'ldrfleet@admin';
const SESSION_KEY = 'ldr_admin_auth';

type AdminTab = 'dashboard' | 'jobs' | 'notices' | 'hero' | 'contact';

const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} { allow read, write: if request.auth != null && request.auth.uid == userId; }
    match /jobs/{jobId} { allow read: if true; allow create, update, delete: if request.auth != null; }
    match /jobPostings/{docId} { allow read, write: if true; }
    match /adminHeroSlides/{docId} { allow read, write: if true; }
    match /adminNotices/{docId} { allow read, write: if true; }
    match /adminSettings/{docId} { allow read, write: if true; }
    match /adminMedia/{docId} { allow read, write: if true; }
    match /candidateApplications/{docId} { allow create: if true; allow read: if request.auth != null; }
    match /employerMandates/{docId} { allow create: if true; allow read: if request.auth != null; }
    match /contactInquiries/{docId} { allow create: if true; }
  }
}`;

const CROP_PRESETS = [
  { label: 'Center Balance', value: 'center center' },
  { label: 'Upper Focus (Faces / Roof Sign)', value: 'center 25%' },
  { label: 'Upper-Mid Focus', value: 'center 38%' },
  { label: 'Lower-Mid Focus (Meeting / Planes)', value: 'center 62%' },
  { label: 'Lower Focus', value: 'center 75%' },
];

/* ─── Status Alert Banner ─── */

function AdminAlert({
  error,
  success,
  onClear,
}: {
  error: string;
  success?: string;
  onClear: () => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!error && !success) return null;

  if (success && !error) {
    return (
      <div className="admin-alert is-success" role="status">
        <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
        <span style={{ flex: 1 }}>{success}</span>
        <button type="button" className="admin-alert-close" onClick={onClear} aria-label="Dismiss">
          <X size={15} />
        </button>
      </div>
    );
  }

  const showRulesHelp = isPermissionDeniedError(error);

  return (
    <div className="admin-alert is-error" role="alert">
      <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, marginBottom: showRulesHelp ? 8 : 0 }}>{error}</div>
        {showRulesHelp && (
          <div style={{ fontSize: 12.5, lineHeight: 1.55, opacity: 0.95 }}>
            <div>
              <strong>Quick Fix (30 sec):</strong> Go to{' '}
              <a
                href="https://console.firebase.google.com/project/ldr-fleet-b1f90/firestore/rules"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--gold)', textDecoration: 'underline', fontWeight: 700 }}
              >
                Firebase Console → Firestore Rules
              </a>
              , paste these rules, and click <strong>Publish</strong>:
            </div>
            <pre className="admin-rules-code">{FIRESTORE_RULES_SNIPPET}</pre>
            <button
              type="button"
              className="admin-action-btn"
              onClick={() => {
                void navigator.clipboard?.writeText(FIRESTORE_RULES_SNIPPET).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                });
              }}
            >
              <Copy size={13} />
              <span>{copied ? 'Copied Rules!' : 'Copy Firestore Rules'}</span>
            </button>
          </div>
        )}
      </div>
      <button type="button" className="admin-alert-close" onClick={onClear} aria-label="Dismiss">
        <X size={15} />
      </button>
    </div>
  );
}

/* ─── Admin Auth Gate ─── */

function AdminLogin({ onAuth }: { onAuth: () => void }) {
  const [pw, setPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');

  function handleLogin() {
    if (pw === ADMIN_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, '1');
      onAuth();
    } else {
      setErr('Incorrect admin password. Please try again.');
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
            marginBottom: 16,
          }}
        >
          <Lock size={26} />
        </div>
        <h1 style={{ fontSize: 26, color: 'var(--gold)', marginBottom: 6 }}>
          LDR Admin Panel
        </h1>
        <p style={{ fontSize: 14, marginBottom: 22, color: 'var(--text-secondary)' }}>
          Manage Job Postings, Notice Board, Hero Photos &amp; Contact Settings
        </p>

        <div style={{ position: 'relative', marginBottom: 12 }}>
          <input
            type={showPw ? 'text' : 'password'}
            className="ldr-input"
            placeholder="Enter Admin Password"
            value={pw}
            onChange={(e) => {
              setPw(e.target.value);
              setErr('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleLogin();
            }}
            style={{ paddingRight: 44 }}
            autoFocus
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

        {err && (
          <div style={{ color: '#f87171', fontSize: 13, marginBottom: 12, textAlign: 'left' }}>
            {err}
          </div>
        )}

        <button
          type="button"
          className="ldr-pill-btn variant-gold"
          onClick={handleLogin}
          style={{ width: '100%', justifyContent: 'center', marginBottom: 16 }}
        >
          <span>Unlock Admin Panel</span>
        </button>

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

export function AdminPage() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(SESSION_KEY) === '1');
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!authed) {
    return <AdminLogin onAuth={() => setAuthed(true)} />;
  }

  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    setAuthed(false);
  }

  const NAV: { key: AdminTab; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard', label: 'Overview', icon: <LayoutDashboard size={18} /> },
    { key: 'jobs', label: 'Job Postings', icon: <Briefcase size={18} /> },
    { key: 'notices', label: 'Notice Board', icon: <Megaphone size={18} /> },
    { key: 'hero', label: 'Hero & Site Photos', icon: <ImageIcon size={18} /> },
    { key: 'contact', label: 'Contact & Settings', icon: <Phone size={18} /> },
  ];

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
        <span style={{ fontWeight: 800, color: 'var(--gold)', fontSize: 16 }}>
          LDR Fleet Admin
        </span>
        <Link to="/" className="admin-action-btn" style={{ marginLeft: 'auto' }}>
          <ExternalLink size={13} />
          <span>Site</span>
        </Link>
      </div>

      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="admin-sidebar-brand">
          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--gold)' }}>
            LDR Fleet Admin
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Firestore Live Control Center
          </div>
        </div>

        <nav className="admin-sidebar-nav">
          {NAV.map((item) => (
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
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--border-navy)' }}>
          <Link to="/" className="admin-sidebar-btn">
            <ExternalLink size={17} />
            <span>View Live Website</span>
          </Link>
          <button
            type="button"
            className="admin-sidebar-btn admin-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="admin-content">
        {tab === 'dashboard' && <DashboardPanel onNavigate={setTab} />}
        {tab === 'jobs' && <JobPostingsPanel />}
        {tab === 'notices' && <NoticesPanel />}
        {tab === 'hero' && <HeroSlidesPanel />}
        {tab === 'contact' && <ContactInfoPanel />}
      </main>
    </div>
  );
}

/* ─── Dashboard Overview ─── */

function DashboardPanel({ onNavigate }: { onNavigate: (t: AdminTab) => void }) {
  const { settings } = useSiteSettings();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [slidesCount, setSlidesCount] = useState(DEFAULT_HERO_SLIDES.length);
  const [noticesCount, setNoticesCount] = useState(0);
  const [usingCustomSlides, setUsingCustomSlides] = useState(false);

  useEffect(() => {
    void fetchJobPostings().then(setJobs);
    void fetchHeroSlides().then((s) => {
      if (s.length > 0) {
        setSlidesCount(s.filter((item) => item.isActive).length);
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
  }, []);

  const activeJobs = jobs.filter((j) => j.isActive).length;

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h2 className="admin-page-title">Admin Control Center</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            All changes save to Firebase Firestore and update live on your website.
          </p>
        </div>
        <Link to="/" className="ldr-pill-btn variant-gold is-compact">
          <span>View Live Website</span>
          <ExternalLink size={14} />
        </Link>
      </div>

      <div className="admin-stats-grid" style={{ marginBottom: 26 }}>
        <button
          type="button"
          className="admin-stat-card"
          onClick={() => onNavigate('jobs')}
          style={{ textAlign: 'left', cursor: 'pointer' }}
        >
          <Briefcase size={28} color="#D4AF4A" />
          <div>
            <span className="admin-stat-num">{activeJobs} / {jobs.length}</span>
            <span className="admin-stat-label">Active Job Postings</span>
          </div>
        </button>

        <button
          type="button"
          className="admin-stat-card"
          onClick={() => onNavigate('notices')}
          style={{ textAlign: 'left', cursor: 'pointer' }}
        >
          <Megaphone size={28} color="#D4AF4A" />
          <div>
            <span className="admin-stat-num">{noticesCount}</span>
            <span className="admin-stat-label">Active Homepage Notices</span>
          </div>
        </button>

        <button
          type="button"
          className="admin-stat-card"
          onClick={() => onNavigate('hero')}
          style={{ textAlign: 'left', cursor: 'pointer' }}
        >
          <ImageIcon size={28} color="#D4AF4A" />
          <div>
            <span className="admin-stat-num">{slidesCount}</span>
            <span className="admin-stat-label">
              Hero Slides ({usingCustomSlides ? 'Custom' : 'Default'})
            </span>
          </div>
        </button>

        <button
          type="button"
          className="admin-stat-card"
          onClick={() => onNavigate('contact')}
          style={{ textAlign: 'left', cursor: 'pointer' }}
        >
          <Phone size={28} color="#D4AF4A" />
          <div>
            <span className="admin-stat-num" style={{ fontSize: 18 }}>
              {settings.primaryPhone}
            </span>
            <span className="admin-stat-label">{settings.email}</span>
          </div>
        </button>
      </div>

      <div className="admin-form-card">
        <h3 style={{ color: 'var(--gold)', marginBottom: 14, fontSize: 18 }}>
          Quick Actions
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <button
            type="button"
            className="ldr-pill-btn variant-gold is-compact"
            onClick={() => onNavigate('jobs')}
          >
            <Plus size={14} />
            <span>Manage Job Postings</span>
          </button>
          <button
            type="button"
            className="ldr-pill-btn variant-whatsapp is-compact"
            onClick={() => onNavigate('notices')}
          >
            <Megaphone size={14} />
            <span>Post Homepage Notice</span>
          </button>
          <button
            type="button"
            className="ldr-pill-btn variant-email is-compact"
            onClick={() => onNavigate('hero')}
          >
            <Upload size={14} />
            <span>Change Hero Photos</span>
          </button>
          <button
            type="button"
            className="ldr-pill-btn variant-call is-compact"
            onClick={() => onNavigate('contact')}
          >
            <Phone size={14} />
            <span>Update Contact &amp; Text</span>
          </button>
        </div>
      </div>
    </>
  );
}

/* ─── Job Postings Panel (Main Detailed Section) ─── */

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

const EMPTY_JOB_FORM: JobFormState = {
  title: '',
  description: '',
  location: '',
  type: 'Full-time',
  sectorCategory: 'Private Sector',
  salaryRange: '',
  experience: '',
  qualification: '',
  vacancies: '',
  industry: INDUSTRIES_LIST[0]?.name ?? 'Transportation & Logistics',
  contactPhone: '',
  isUrgent: false,
  isActive: true,
};

function JobPostingsPanel() {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<JobFormState>(EMPTY_JOB_FORM);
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
    setForm(EMPTY_JOB_FORM);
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
      industry: job.industry || INDUSTRIES_LIST[0]?.name || '',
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
      industry: job.industry,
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

    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        location: form.location.trim(),
        description: form.description.trim(),
        salaryRange: form.salaryRange.trim(),
        experience: form.experience.trim(),
        qualification: form.qualification.trim(),
        vacancies: form.vacancies.trim(),
        industry: form.industry.trim(),
        contactPhone: form.contactPhone.trim(),
      };
      if (editId) {
        await updateJobPosting(editId, payload);
        setSuccess('Job posting updated and published.');
      } else {
        await addJobPosting(payload);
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

  async function handleDelete(id: string) {
    if (!confirm('Delete this job posting permanently?')) return;
    setError('');
    try {
      await deleteJobPosting(id);
      setSuccess('Job posting deleted.');
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleToggle(job: JobPosting, field: 'isActive' | 'isUrgent') {
    setError('');
    try {
      await updateJobPosting(job.id, { [field]: !job[field] });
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
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Plus size={14} />
            <span>Add Job Posting</span>
          </span>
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
              <label className="ldr-label">Industry / Sector</label>
              <select
                className="ldr-select"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
              >
                {INDUSTRIES_LIST.map((ind) => (
                  <option key={ind.id} value={ind.name}>
                    {ind.name}
                  </option>
                ))}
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
            <label className="ldr-label">Direct Contact Phone Override (optional)</label>
            <input
              className="ldr-input"
              placeholder="Leave blank to use site primary number"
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
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Save size={14} />
                <span>{saving ? 'Saving...' : editId ? 'Update Job' : 'Publish Job'}</span>
              </span>
            </button>
            <button type="button" className="ldr-pill-btn variant-call is-compact" onClick={resetForm}>
              <span>Cancel</span>
            </button>
          </div>
        </div>
      )}

      {/* Search & Filters */}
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
                  onClick={() => void handleDelete(job.id)}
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

/* ─── Hero Slides & Site Photos Panel (Firestore Free-Plan Compatible Upload) ─── */

function HeroSlidesPanel() {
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
    const data = await fetchHeroSlides();
    if (data.length === 0) {
      setSlides(DEFAULT_HERO_SLIDES);
      setUsingDefaults(true);
    } else {
      setSlides(data);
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
      if (editId) {
        const target =
          currentList.find((s) => s.id === editId) ??
          currentList.find((s) => s.order === slides.find((d) => d.id === editId)?.order);
        if (target) {
          await updateHeroSlide(target.id, {
            image: form.image.trim(),
            alt: form.alt.trim() || 'LDR Fleet Management Hero Photo',
            objectPosition: form.objectPosition.trim() || 'center center',
            isActive: form.isActive,
          });
        }
        setSuccess('Hero photo updated in Firestore!');
      } else {
        await addHeroSlide({
          image: form.image.trim(),
          alt: form.alt.trim() || 'LDR Fleet Management Hero Photo',
          objectPosition: form.objectPosition.trim() || 'center center',
          isActive: form.isActive,
          order: currentList.length,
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
      const curr = currentList[idx];
      const other = currentList[swapIdx];
      if (!curr || !other) return;
      await updateHeroSlide(curr.id, { order: other.order });
      await updateHeroSlide(other.id, { order: curr.order });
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
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Plus size={14} />
              <span>Add Hero Slide</span>
            </span>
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

      {/* Other Key Website Section Photos */}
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

function NoticesPanel() {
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
    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        body: form.body.trim(),
        contactPhone: form.contactPhone.trim(),
        ctaLabel: form.ctaLabel.trim(),
      };
      if (editId) {
        await updateNotice(editId, payload);
        setSuccess('Notice updated on homepage notice board.');
      } else {
        await addNotice(payload);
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

  async function handleDelete(id: string) {
    if (!confirm('Delete this notice permanently?')) return;
    setError('');
    try {
      await deleteNotice(id);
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
      await load();
    } catch (err) {
      setError(formatAdminError(err));
    }
  }

  async function handleSeedDefaults() {
    setError('');
    try {
      await seedDefaultNotices(settings);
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
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Plus size={14} />
            <span>Add Notice</span>
          </span>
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
              <label className="ldr-label">Direct Contact Number (Clickable Call &amp; WhatsApp)</label>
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
                  onClick={() => void handleDelete(notice.id)}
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

/* ─── Contact Details & Important Site Settings Panel ─── */

function ContactInfoPanel() {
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
    setSaving(true);
    try {
      await saveSiteSettings(form);
      await refreshSiteSettings();
      setSuccess('Contact details and website settings updated live across the entire site!');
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
      await saveSiteSettings(DEFAULT_SITE_SETTINGS);
      setForm(DEFAULT_SITE_SETTINGS);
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
          <h2 className="admin-page-title">Contact Details &amp; Site Settings</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Changes saved here automatically update Header, Hero buttons, Footer, Floating Rail &amp; Contact Page.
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

      <div className="admin-form-card">
        <h3 style={{ color: 'var(--gold)', marginBottom: 14, fontSize: 18 }}>
          Phone Numbers, WhatsApp &amp; Email
        </h3>
        <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
          <div>
            <label className="ldr-label">Primary Calling Number</label>
            <input
              className="ldr-input"
              value={form.primaryPhone}
              onChange={(e) => setForm({ ...form, primaryPhone: e.target.value })}
              placeholder="+91 93198 73780"
            />
          </div>
          <div>
            <label className="ldr-label">WhatsApp CV Number</label>
            <input
              className="ldr-input"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="+91 93198 73780"
            />
          </div>
        </div>

        <div className="ldr-form-row-2" style={{ marginBottom: 12 }}>
          <div>
            <label className="ldr-label">Secondary / Corporate Number</label>
            <input
              className="ldr-input"
              value={form.secondaryPhone}
              onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })}
              placeholder="+91 98104 97750"
            />
          </div>
          <div>
            <label className="ldr-label">Official Email Address</label>
            <input
              className="ldr-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="ldrfleetmanagement@gmail.com"
            />
          </div>
        </div>

        <div className="ldr-form-row-2" style={{ marginBottom: 20 }}>
          <div>
            <label className="ldr-label">Registered Head Office Address</label>
            <textarea
              className="ldr-textarea"
              rows={3}
              value={form.headOfficeAddress}
              onChange={(e) => setForm({ ...form, headOfficeAddress: e.target.value })}
            />
          </div>
          <div>
            <label className="ldr-label">Branch Office Address</label>
            <textarea
              className="ldr-textarea"
              rows={3}
              value={form.branchOfficeAddress}
              onChange={(e) => setForm({ ...form, branchOfficeAddress: e.target.value })}
            />
          </div>
        </div>

        <h3 style={{ color: 'var(--gold)', marginBottom: 14, fontSize: 18 }}>
          Homepage Text &amp; Slideshow Settings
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

        <div className="ldr-form-row-2" style={{ marginBottom: 18 }}>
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
