import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  MessageCircle,
  PhoneCall,
  PlusCircle,
  RefreshCw,
  Send,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  CallNowButton,
  WhatsAppDirectButton,
} from '../components/ActionButtons';
import { PageBreadcrumb } from '../components/PageBreadcrumb';
import { useAuth } from '../hooks/useAuth';
import { INDUSTRIES_LIST } from '../data/industries';
import type { JobOpening } from '../data/jobs';
import {
  SITE_CONFIG,
  buildEmployerWhatsAppUrl,
  buildWhatsAppUrl,
  hasValidPhoneDigits,
  isNonBlank,
} from '../data/siteConfig';
import { useJobOpenings } from '../hooks/useJobOpenings';
import {
  deleteEmployerJob,
  fetchMyEmployerMandates,
  loginPortalUser,
  logoutPortalUser,
  mapFirebaseError,
  publishEmployerJob,
  registerPortalUser,
  saveEmployerMandate,
  sendPortalPasswordReset,
  type EmployerMandateRecord,
} from '../lib/ldrBackend';

export function EmployerLoginPage() {
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const { jobs, refreshJobs } = useJobOpenings();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Auth form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [regContactName, setRegContactName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberCorp, setRememberCorp] = useState(true);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [loginStatus, setLoginStatus] = useState('');
  const [loginError, setLoginError] = useState('');

  // Dashboard data
  const [mandates, setMandates] = useState<EmployerMandateRecord[]>([]);
  const [mandatesLoading, setMandatesLoading] = useState(false);

  // Post a Live Job Opening state (for authenticated employers)
  const [jobTitle, setJobTitle] = useState('');
  const [jobIndustrySlug, setJobIndustrySlug] = useState(INDUSTRIES_LIST[0].slug);
  const [jobType, setJobType] = useState<JobOpening['jobType']>('Full Time');
  const [jobCity, setJobCity] = useState('');
  const [jobState, setJobState] = useState('');
  const [jobExp, setJobExp] = useState('1–4 Years');
  const [jobVacancies, setJobVacancies] = useState('02');
  const [jobSalary, setJobSalary] = useState('');
  const [jobSummary, setJobSummary] = useState('');
  const [jobSaving, setJobSaving] = useState(false);
  const [jobNotice, setJobNotice] = useState('');
  const [jobErr, setJobErr] = useState('');

  // Quick Employer Onboarding / Mandate-to-WhatsApp state
  const [orgName, setOrgName] = useState('');
  const [hrName, setHrName] = useState('');
  const [hrPhone, setHrPhone] = useState('');
  const [location, setLocation] = useState('');
  const [sector, setSector] = useState('');
  const [details, setDetails] = useState('');
  const [onboardError, setOnboardError] = useState('');
  const [empWaHref, setEmpWaHref] = useState('');
  const [mandateSavedNote, setMandateSavedNote] = useState('');

  const loadEmployerData = useCallback(async () => {
    if (!user) return;
    setMandatesLoading(true);
    try {
      const list = await fetchMyEmployerMandates(user.uid);
      setMandates(list);
    } catch {
      // Ignore if Firestore rules aren't active yet
    } finally {
      setMandatesLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      void loadEmployerData();
      setOrgName((prev) => prev || profile?.companyName || user.displayName || '');
      setHrName((prev) => prev || profile?.fullName || '');
      setHrPhone((prev) => prev || profile?.phone || '');
      setLocation((prev) => prev || profile?.city || '');
    } else {
      setMandates([]);
    }
  }, [user, profile, loadEmployerData]);

  async function handleEmployerAuth(e: FormEvent) {
    e.preventDefault();
    setLoginError('');
    setLoginStatus('');

    if (!email.includes('@')) {
      setLoginError('Please enter your official corporate email address.');
      return;
    }
    if (password.trim().length < 6) {
      setLoginError('Password must be at least 6 characters.');
      return;
    }

    if (authMode === 'register') {
      if (!isNonBlank(regCompany, 2)) {
        setLoginError('Please enter your company / organization name.');
        return;
      }
      if (!isNonBlank(regContactName, 2)) {
        setLoginError('Please enter the authorized HR / manager name.');
        return;
      }
      if (!hasValidPhoneDigits(regPhone)) {
        setLoginError('Please enter a valid 10-digit corporate phone or WhatsApp number.');
        return;
      }
      if (!isNonBlank(regCity, 2)) {
        setLoginError('Please enter your facility or office city.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      if (authMode === 'login') {
        await loginPortalUser({
          email,
          password,
          remember: rememberCorp,
        });
        await refreshProfile();
        setLoginStatus('Signed in to LDR Employer Portal.');
      } else {
        await registerPortalUser({
          email,
          password,
          role: 'employer',
          fullName: regContactName,
          companyName: regCompany,
          phone: regPhone,
          city: regCity,
          remember: rememberCorp,
        });
        await refreshProfile();
        setLoginStatus('Corporate account registered and signed in.');
      }
    } catch (err) {
      setLoginError(mapFirebaseError(err));
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleForgotPassword() {
    setLoginError('');
    setLoginStatus('');
    if (!email.includes('@')) {
      setLoginError('Enter your corporate email above first, then click Reset Password.');
      return;
    }
    try {
      await sendPortalPasswordReset(email);
      setLoginStatus(`Password reset link sent to ${email.trim()}.`);
    } catch (err) {
      setLoginError(mapFirebaseError(err));
    }
  }

  async function handlePostLiveJob(e: FormEvent) {
    e.preventDefault();
    setJobErr('');
    setJobNotice('');

    if (!isNonBlank(jobTitle, 3)) {
      setJobErr('Please enter a clear job title.');
      return;
    }
    if (!isNonBlank(jobCity, 2)) {
      setJobErr('Please enter the job location city.');
      return;
    }
    if (!isNonBlank(jobSummary, 8)) {
      setJobErr('Please write a short job summary (at least 8 characters).');
      return;
    }

    const chosenSector =
      INDUSTRIES_LIST.find((i) => i.slug === jobIndustrySlug) ?? INDUSTRIES_LIST[0];

    setJobSaving(true);
    try {
      const created = await publishEmployerJob({
        title: jobTitle,
        sectorLabel: chosenSector.name,
        industrySlug: chosenSector.slug,
        companyDisplay: profile?.companyName || user?.displayName || 'LDR Fleet Client Mandate',
        jobType,
        city: jobCity,
        state: jobState || 'India',
        experience: jobExp,
        vacancies: jobVacancies,
        salaryRange: jobSalary || 'Competitive / As per industry',
        eligibilityType: 'Relevant Experience & KYC Verification',
        shortSummary: jobSummary,
        overview: jobSummary,
        responsibilities: [
          'Execute assigned role duties according to facility and safety standards.',
          'Coordinate shift reporting and operational checklists with site supervisor.',
        ],
        requirements: [
          `${jobExp} relevant experience in ${chosenSector.name}.`,
          'Valid ID/KYC documentation and readiness for interview verification.',
        ],
      });
      setJobTitle('');
      setJobSummary('');
      setJobSalary('');
      await refreshJobs();
      setJobNotice(`Job "${created.title}" (${created.id}) published live to Current Openings!`);
    } catch (err) {
      setJobErr(mapFirebaseError(err));
    } finally {
      setJobSaving(false);
    }
  }

  async function handleDeleteJob(firestoreDocId?: string) {
    if (!firestoreDocId) return;
    try {
      await deleteEmployerJob(firestoreDocId);
      await refreshJobs();
    } catch (err) {
      setJobErr(mapFirebaseError(err));
    }
  }

  function handleEmployerOnboard(e: FormEvent) {
    e.preventDefault();
    setOnboardError('');
    setMandateSavedNote('');

    if (!isNonBlank(orgName, 2)) {
      setOnboardError('Please enter your organization name.');
      return;
    }
    if (!isNonBlank(hrName, 2)) {
      setOnboardError('Please enter the authorized contact person name.');
      return;
    }
    if (!hasValidPhoneDigits(hrPhone)) {
      setOnboardError('Please enter a valid 10-digit phone or WhatsApp number.');
      return;
    }
    if (!isNonBlank(location, 2)) {
      setOnboardError('Please enter your work site city.');
      return;
    }

    const mandateInput = {
      companyName: orgName.trim(),
      contactName: hrName.trim(),
      phone: hrPhone.trim(),
      city: location.trim(),
      sector: sector || undefined,
      requirement: details.trim() || undefined,
    };

    const url = buildEmployerWhatsAppUrl(mandateInput);
    setEmpWaHref(url);
    window.open(url, '_blank', 'noopener,noreferrer');

    void saveEmployerMandate(mandateInput).then((res) => {
      if (res.saved) {
        setMandateSavedNote('Mandate saved to Firebase Employer Desk.');
        if (user) void loadEmployerData();
      }
    });
  }

  const resetPinHref = buildWhatsAppUrl(
    `Hello LDR Fleet Management Corporate Desk,\nWe request Employer Portal credentials / shortlist status for: ${user?.email || email || '[Organization / Email]'}`,
  );

  const myPostedJobs = user ? jobs.filter((j) => j.employerUid === user.uid) : [];

  return (
    <>
      <PageBreadcrumb
        title="Employer Login"
        subtitle="Corporate Client & Employer Portal backed by Firebase Authentication & Cloud Firestore for live job publishing and staffing mandates."
        trail={[{ label: 'Portals' }, { label: 'Employer Login' }]}
      />

      <section className="ldr-section">
        <div className="ldr-container">
          <div className="ldr-promo-grid" style={{ alignItems: 'start' }}>
            {/* Left Card: Employer Sign In / Register OR Live Corporate Dashboard */}
            <div className="ldr-panel" style={{ borderTop: '4px solid var(--gold)' }}>
              {authLoading ? (
                <p style={{ marginBottom: 0 }}>Checking corporate session...</p>
              ) : user ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 12,
                      paddingBottom: 16,
                      borderBottom: '1px solid var(--border-navy)',
                    }}
                  >
                    <div>
                      <span className="ldr-badge-new" style={{ marginBottom: 8 }}>
                        ACTIVE EMPLOYER PORTAL
                      </span>
                      <h2 style={{ fontSize: 24, marginBottom: 4 }}>
                        {profile?.companyName || user.displayName || 'Corporate Client'}
                      </h2>
                      <p style={{ fontSize: 13.5, marginBottom: 0, color: 'var(--text-secondary)' }}>
                        {profile?.fullName ? `${profile.fullName} • ` : ''}
                        {user.email}
                        {profile?.city ? ` • ${profile.city}` : ''}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void logoutPortalUser()}
                      className="ldr-pill-btn variant-outline-light is-compact"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </div>

                  {profile?.role === 'employee' && (
                    <div
                      style={{
                        background: 'rgba(212, 175, 74, 0.14)',
                        border: '1px solid var(--gold)',
                        borderRadius: 10,
                        padding: '10px 14px',
                        fontSize: 13.5,
                        color: '#FFFFFF',
                      }}
                    >
                      This account is registered as an <strong>Employee / Candidate</strong>.{' '}
                      <Link to="/employee-login" style={{ color: 'var(--gold)', fontWeight: 800, textDecoration: 'underline' }}>
                        Open Employee Portal →
                      </Link>
                    </div>
                  )}

                  {/* Post a Live Job Opening to Firestore */}
                  <div
                    style={{
                      background: 'rgba(16, 28, 48, 0.68)',
                      border: '1px solid var(--gold-border)',
                      borderRadius: 12,
                      padding: 18,
                    }}
                  >
                    <h3
                      style={{
                        fontSize: 18,
                        color: 'var(--gold)',
                        marginBottom: 12,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <PlusCircle size={18} /> Publish a Live Job Opening
                    </h3>

                    <form
                      onSubmit={(e) => void handlePostLiveJob(e)}
                      style={{ display: 'flex', flexDirection: 'column', gap: 11 }}
                    >
                      <div>
                        <label className="ldr-label" htmlFor="post-job-title">
                          Job Title *
                        </label>
                        <input
                          id="post-job-title"
                          type="text"
                          required
                          className="ldr-input"
                          placeholder="e.g., Fleet Supervisor / CNC Operator"
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                        />
                      </div>

                      <div className="ldr-form-row-2">
                        <div>
                          <label className="ldr-label" htmlFor="post-job-sector">
                            Industry Sector
                          </label>
                          <select
                            id="post-job-sector"
                            className="ldr-select"
                            value={jobIndustrySlug}
                            onChange={(e) => setJobIndustrySlug(e.target.value)}
                          >
                            {INDUSTRIES_LIST.map((ind) => (
                              <option key={ind.slug} value={ind.slug}>
                                {ind.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="ldr-label" htmlFor="post-job-type">
                            Employment Type
                          </label>
                          <select
                            id="post-job-type"
                            className="ldr-select"
                            value={jobType}
                            onChange={(e) => setJobType(e.target.value as JobOpening['jobType'])}
                          >
                            <option value="Full Time">Full Time</option>
                            <option value="Shift / Operations">Shift / Operations</option>
                            <option value="Contract / Project">Contract / Project</option>
                          </select>
                        </div>
                      </div>

                      <div className="ldr-form-row-2">
                        <div>
                          <label className="ldr-label" htmlFor="post-job-city">
                            City / Hub *
                          </label>
                          <input
                            id="post-job-city"
                            type="text"
                            required
                            className="ldr-input"
                            placeholder="e.g., IMT Manesar"
                            value={jobCity}
                            onChange={(e) => setJobCity(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="ldr-label" htmlFor="post-job-state">
                            State
                          </label>
                          <input
                            id="post-job-state"
                            type="text"
                            className="ldr-input"
                            placeholder="e.g., Haryana"
                            value={jobState}
                            onChange={(e) => setJobState(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="ldr-form-row-2">
                        <div>
                          <label className="ldr-label" htmlFor="post-job-exp">
                            Experience
                          </label>
                          <input
                            id="post-job-exp"
                            type="text"
                            className="ldr-input"
                            value={jobExp}
                            onChange={(e) => setJobExp(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="ldr-label" htmlFor="post-job-vac">
                            Vacancies / Salary
                          </label>
                          <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr', gap: 8 }}>
                            <input
                              id="post-job-vac"
                              type="text"
                              className="ldr-input"
                              placeholder="02"
                              value={jobVacancies}
                              onChange={(e) => setJobVacancies(e.target.value)}
                            />
                            <input
                              type="text"
                              className="ldr-input"
                              placeholder="₹22,000 – ₹30,000"
                              value={jobSalary}
                              onChange={(e) => setJobSalary(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="ldr-label" htmlFor="post-job-sum">
                          Role Summary *
                        </label>
                        <textarea
                          id="post-job-sum"
                          rows={2}
                          required
                          className="ldr-textarea"
                          placeholder="Key duties, shift timings, and qualification requirements..."
                          value={jobSummary}
                          onChange={(e) => setJobSummary(e.target.value)}
                        />
                      </div>

                      {jobErr && (
                        <div role="alert" style={{ color: '#FECACA', fontSize: 13 }}>
                          {jobErr}
                        </div>
                      )}
                      {jobNotice && (
                        <div role="status" style={{ color: '#25D366', fontSize: 13.5, fontWeight: 700 }}>
                          {jobNotice}{' '}
                          <Link to="/opening-jobs" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                            View on Openings →
                          </Link>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={jobSaving}
                        className="ldr-pill-btn variant-gold is-compact"
                        style={{ width: 'fit-content' }}
                      >
                        <Briefcase size={14} />
                        <span>{jobSaving ? 'Publishing...' : 'Publish Job to Website'}</span>
                      </button>
                    </form>
                  </div>

                  {/* My Live Published Jobs */}
                  <div>
                    <h3 style={{ fontSize: 17, color: 'var(--gold)', marginBottom: 10 }}>
                      My Published Job Openings ({myPostedJobs.length})
                    </h3>
                    {myPostedJobs.length === 0 ? (
                      <p style={{ fontSize: 13.5, marginBottom: 0 }}>
                        No live openings published by your account yet.
                      </p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {myPostedJobs.map((j) => (
                          <div
                            key={j.firestoreDocId || j.id}
                            style={{
                              background: 'rgba(16, 28, 48, 0.72)',
                              border: '1px solid var(--border-navy)',
                              borderRadius: 10,
                              padding: 12,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 10,
                              flexWrap: 'wrap',
                            }}
                          >
                            <div>
                              <Link
                                to={`/job/${j.slug}`}
                                style={{ color: '#FFFFFF', fontWeight: 700, fontSize: 14.5 }}
                              >
                                {j.title}
                              </Link>
                              <div style={{ fontSize: 12.5, color: 'var(--gold)' }}>
                                {j.id} • {j.city} • Vacancies: {j.vacancies}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleDeleteJob(j.firestoreDocId)}
                              title="Remove Job Opening"
                              style={{
                                background: 'rgba(239, 68, 68, 0.16)',
                                border: '1px solid rgba(239, 68, 68, 0.45)',
                                color: '#FECACA',
                                borderRadius: 8,
                                padding: '6px 10px',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                fontSize: 12,
                                fontWeight: 700,
                              }}
                            >
                              <Trash2 size={13} /> Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* My Submitted Mandates */}
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 10,
                      }}
                    >
                      <h3 style={{ fontSize: 17, color: 'var(--gold)', marginBottom: 0 }}>
                        My Submitted Staffing Mandates ({mandates.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => void loadEmployerData()}
                        disabled={mandatesLoading}
                        style={{
                          background: 'none',
                          border: '1px solid var(--gold-border)',
                          color: 'var(--gold)',
                          borderRadius: 8,
                          padding: '4px 10px',
                          fontSize: 12,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <RefreshCw size={12} /> Refresh
                      </button>
                    </div>
                    {mandates.length === 0 ? (
                      <p style={{ fontSize: 13.5, marginBottom: 0 }}>
                        No WhatsApp mandates saved yet under this account.
                      </p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {mandates.map((m) => (
                          <div
                            key={m.id}
                            style={{
                              background: 'rgba(16, 28, 48, 0.65)',
                              border: '1px solid var(--border-navy)',
                              borderRadius: 10,
                              padding: 12,
                              fontSize: 13,
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                              <strong style={{ color: '#FFFFFF' }}>{m.companyName}</strong>
                              <span className="ldr-badge-type">{m.status}</span>
                            </div>
                            <div style={{ color: 'var(--gold)' }}>
                              {m.sector} • {m.city}
                            </div>
                            {m.requirement && (
                              <div style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
                                {m.requirement}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <Building2 size={24} color="#D4AF4A" />
                    <h2 style={{ fontSize: 26, marginBottom: 0 }}>
                      Employer / Corporate Portal
                    </h2>
                  </div>
                  <p style={{ fontSize: 14.5 }}>
                    Sign in or register your organization to publish live job
                    openings and track workforce requirements across India.
                  </p>

                  {/* Auth Mode Tabs */}
                  <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setLoginError('');
                        setLoginStatus('');
                      }}
                      style={{
                        flex: 1,
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid',
                        borderColor: authMode === 'login' ? 'var(--gold)' : 'var(--border-navy)',
                        background:
                          authMode === 'login'
                            ? 'rgba(212, 175, 74, 0.16)'
                            : 'rgba(16, 28, 48, 0.65)',
                        color: authMode === 'login' ? 'var(--gold)' : 'var(--text-secondary)',
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                    >
                      <Lock size={15} /> Employer Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('register');
                        setLoginError('');
                        setLoginStatus('');
                      }}
                      style={{
                        flex: 1,
                        padding: '10px 14px',
                        borderRadius: 10,
                        border: '1px solid',
                        borderColor: authMode === 'register' ? '#25D366' : 'var(--border-navy)',
                        background:
                          authMode === 'register'
                            ? 'rgba(37, 211, 102, 0.14)'
                            : 'rgba(16, 28, 48, 0.65)',
                        color: authMode === 'register' ? '#25D366' : 'var(--text-secondary)',
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                    >
                      <UserPlus size={15} /> Register Company
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => void handleEmployerAuth(e)}
                    style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                  >
                    {authMode === 'register' && (
                      <>
                        <div className="ldr-form-row-2">
                          <div>
                            <label className="ldr-label" htmlFor="er-reg-company">
                              Company Name *
                            </label>
                            <input
                              id="er-reg-company"
                              type="text"
                              required
                              className="ldr-input"
                              placeholder="Organization Name"
                              value={regCompany}
                              onChange={(e) => setRegCompany(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="ldr-label" htmlFor="er-reg-contact">
                              Authorized HR / Lead *
                            </label>
                            <input
                              id="er-reg-contact"
                              type="text"
                              required
                              className="ldr-input"
                              placeholder="Your Name"
                              value={regContactName}
                              onChange={(e) => setRegContactName(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="ldr-form-row-2">
                          <div>
                            <label className="ldr-label" htmlFor="er-reg-phone">
                              Official Phone / WhatsApp *
                            </label>
                            <input
                              id="er-reg-phone"
                              type="tel"
                              required
                              className="ldr-input"
                              placeholder="10-digit number"
                              value={regPhone}
                              onChange={(e) => setRegPhone(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="ldr-label" htmlFor="er-reg-city">
                              Office / Plant City *
                            </label>
                            <input
                              id="er-reg-city"
                              type="text"
                              required
                              className="ldr-input"
                              placeholder="Manesar, Delhi, Pune..."
                              value={regCity}
                              onChange={(e) => setRegCity(e.target.value)}
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <div>
                      <label className="ldr-label" htmlFor="er-login-id">
                        Corporate Email *
                      </label>
                      <input
                        id="er-login-id"
                        type="email"
                        required
                        className="ldr-input"
                        placeholder="hr@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="ldr-label" htmlFor="er-login-pass">
                        Portal Password *
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          id="er-login-pass"
                          type={showPassword ? 'text' : 'password'}
                          required
                          className="ldr-input"
                          placeholder={authMode === 'register' ? 'Create password (min 6 chars)' : 'Enter corporate portal password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          style={{ paddingRight: 44 }}
                        />
                        <button
                          type="button"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword((prev) => !prev)}
                          style={{
                            position: 'absolute',
                            right: 10,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                          }}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 10,
                        fontSize: 13.5,
                      }}
                    >
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={rememberCorp}
                          onChange={(e) => setRememberCorp(e.target.checked)}
                          style={{ accentColor: '#D4AF4A' }}
                        />
                        <span>Remember corporate device</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => void handleForgotPassword()}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color: 'var(--gold)',
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontSize: 13.5,
                        }}
                      >
                        Reset Password
                      </button>
                    </div>

                    {loginError && (
                      <div
                        role="alert"
                        style={{
                          background: 'rgba(239, 68, 68, 0.14)',
                          border: '1px solid rgba(239, 68, 68, 0.45)',
                          color: '#FECACA',
                          borderRadius: 10,
                          padding: '10px 14px',
                          fontSize: 13.5,
                        }}
                      >
                        {loginError}
                      </div>
                    )}

                    {loginStatus && (
                      <div
                        role="status"
                        style={{
                          background: 'rgba(37, 211, 102, 0.14)',
                          border: '1px solid #25D366',
                          borderRadius: 10,
                          padding: '12px 14px',
                          fontSize: 13.5,
                          color: '#FFFFFF',
                        }}
                      >
                        {loginStatus}
                      </div>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                      <button
                        type="submit"
                        disabled={authSubmitting}
                        className="ldr-pill-btn variant-gold"
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <Lock size={15} />
                          <span>
                            {authSubmitting
                              ? 'Please wait...'
                              : authMode === 'login'
                                ? 'Sign In to Employer Portal'
                                : 'Create Corporate Account'}
                          </span>
                        </span>
                        <span className="ldr-pill-circle">
                          <CheckCircle2 size={16} />
                        </span>
                      </button>
                      <CallNowButton
                        compact={true}
                        href={SITE_CONFIG.phones[1].telHref}
                        label={`Call ${SITE_CONFIG.phones[1].raw}`}
                      />
                    </div>

                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      Prefer direct coordinator setup?{' '}
                      <a
                        href={resetPinHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#25D366', fontWeight: 700, textDecoration: 'underline' }}
                      >
                        WhatsApp Corporate Desk →
                      </a>
                    </div>

                    <div
                      style={{
                        borderTop: '1px solid var(--border-navy)',
                        paddingTop: 14,
                        fontSize: 12.5,
                        color: 'var(--text-muted)',
                        lineHeight: 1.6,
                      }}
                    >
                      Corporate partnerships are governed by our{' '}
                      <Link to="/employer-agreement" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                        Employer Agreement
                      </Link>
                      ,{' '}
                      <Link to="/refund-policy" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                        Refund Policy
                      </Link>
                      ,{' '}
                      <Link to="/terms-and-conditions" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                        Terms &amp; Conditions
                      </Link>
                      , and{' '}
                      <Link to="/data-protection-policy" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                        Data Protection Policy
                      </Link>
                      . Candidate?{' '}
                      <Link to="/employee-login" style={{ color: '#FFFFFF', fontWeight: 700 }}>
                        Go to Employee Login →
                      </Link>
                    </div>
                  </form>
                </>
              )}
            </div>

            {/* Right Panel: Quick Employer Onboarding & Mandate Submission */}
            <div className="ldr-panel" style={{ borderTop: '4px solid var(--wa-green)' }}>
              <h2 style={{ fontSize: 24, marginBottom: 8 }}>
                New Employer? Start Staffing on WhatsApp
              </h2>
              <p style={{ fontSize: 14.5 }}>
                Share your manpower requirement below — it saves directly to
                our Firebase desk and opens WhatsApp with our Burari &amp; Manesar leads.
              </p>

              <form
                onSubmit={handleEmployerOnboard}
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div className="ldr-form-row-2">
                  <div>
                    <label className="ldr-label" htmlFor="er-org">
                      Organization Name *
                    </label>
                    <input
                      id="er-org"
                      type="text"
                      required
                      className="ldr-input"
                      placeholder="Company Name"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="ldr-label" htmlFor="er-hr">
                      Authorized Contact *
                    </label>
                    <input
                      id="er-hr"
                      type="text"
                      required
                      className="ldr-input"
                      placeholder="HR / Plant Head Name"
                      value={hrName}
                      onChange={(e) => setHrName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="ldr-form-row-2">
                  <div>
                    <label className="ldr-label" htmlFor="er-phone">
                      Phone Number *
                    </label>
                    <input
                      id="er-phone"
                      type="tel"
                      required
                      className="ldr-input"
                      placeholder="10-digit mobile / office"
                      value={hrPhone}
                      onChange={(e) => setHrPhone(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="ldr-label" htmlFor="er-loc">
                      Work Site City *
                    </label>
                    <input
                      id="er-loc"
                      type="text"
                      required
                      className="ldr-input"
                      placeholder="Manesar, Delhi, Pune..."
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="ldr-label" htmlFor="er-sec">
                    Industry Sector
                  </label>
                  <select
                    id="er-sec"
                    className="ldr-select"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                  >
                    <option value="">Select Industry</option>
                    {INDUSTRIES_LIST.map((ind) => (
                      <option key={ind.id} value={ind.name}>
                        {ind.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="ldr-label" htmlFor="er-det">
                    Roles, Headcount &amp; Experience Needed
                  </label>
                  <textarea
                    id="er-det"
                    rows={3}
                    className="ldr-textarea"
                    placeholder="e.g., 12 Warehouse Pickers + 2 Supervisors, IMT Manesar"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                  />
                </div>

                {onboardError && (
                  <div
                    role="alert"
                    style={{
                      background: 'rgba(239, 68, 68, 0.14)',
                      border: '1px solid rgba(239, 68, 68, 0.45)',
                      color: '#FECACA',
                      borderRadius: 10,
                      padding: '10px 14px',
                      fontSize: 13.5,
                    }}
                  >
                    {onboardError}
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                  <button type="submit" className="ldr-pill-btn variant-whatsapp">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <Send size={15} />
                      <span>Send Mandate via WhatsApp</span>
                    </span>
                    <span className="ldr-pill-circle">
                      <MessageCircle size={16} />
                    </span>
                  </button>
                  <WhatsAppDirectButton
                    compact={true}
                    variant="gold"
                    label="Direct WhatsApp"
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, paddingTop: 6 }}>
                  <PhoneCall size={15} color="#D4AF4A" />
                  <span>
                    Prefer phone? Call{' '}
                    <a href={SITE_CONFIG.phones[1].telHref} style={{ color: 'var(--gold)', fontWeight: 700 }}>
                      {SITE_CONFIG.phones[1].display}
                    </a>{' '}
                    or{' '}
                    <a href={SITE_CONFIG.phones[0].telHref} style={{ color: 'var(--gold)', fontWeight: 700 }}>
                      {SITE_CONFIG.phones[0].display}
                    </a>
                  </span>
                </div>

                {empWaHref && (
                  <div
                    role="status"
                    style={{
                      background: 'rgba(37, 211, 102, 0.14)',
                      border: '1px solid #25D366',
                      borderRadius: 10,
                      padding: '10px 14px',
                      fontSize: 13.5,
                    }}
                  >
                    Mandate formatted!{' '}
                    {mandateSavedNote && (
                      <span style={{ color: '#25D366', fontWeight: 700 }}>{mandateSavedNote} </span>
                    )}
                    <a
                      href={empWaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#25D366', fontWeight: 800, textDecoration: 'underline' }}
                    >
                      Open WhatsApp Employer Chat →
                    </a>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
