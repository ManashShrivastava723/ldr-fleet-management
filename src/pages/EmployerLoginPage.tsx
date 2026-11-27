import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Lock,
  MessageCircle,
  PhoneCall,
  Send,
} from 'lucide-react';
import {
  CallNowButton,
  WhatsAppDirectButton,
} from '../components/ActionButtons';
import { PageBreadcrumb } from '../components/PageBreadcrumb';
import { INDUSTRIES_LIST } from '../data/industries';
import {
  SITE_CONFIG,
  buildEmployerWhatsAppUrl,
  buildWhatsAppUrl,
  hasValidPhoneDigits,
  isNonBlank,
} from '../data/siteConfig';

export function EmployerLoginPage() {
  const [corpId, setCorpId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberCorp, setRememberCorp] = useState(true);
  const [loginStatus, setLoginStatus] = useState('');
  const [loginError, setLoginError] = useState('');

  // Quick Employer Onboarding / Mandate-to-WhatsApp state
  const [orgName, setOrgName] = useState('');
  const [hrName, setHrName] = useState('');
  const [hrPhone, setHrPhone] = useState('');
  const [location, setLocation] = useState('');
  const [sector, setSector] = useState('');
  const [details, setDetails] = useState('');
  const [onboardError, setOnboardError] = useState('');
  const [empWaHref, setEmpWaHref] = useState('');

  function handleEmployerLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError('');
    setLoginStatus('');

    if (corpId.trim().length < 4) {
      setLoginError('Please enter your official Employer Email or Client Code.');
      return;
    }
    if (password.trim().length < 4) {
      setLoginError('Please enter a valid portal password.');
      return;
    }

    setLoginStatus(
      `Employer portal sign-in requested for "${corpId.trim()}". Dedicated corporate account access is coordinated via your assigned LDR account manager — connect on WhatsApp or call +91 98104 97750 for instant candidate shortlist updates.`,
    );
  }

  function handleEmployerOnboard(e: FormEvent) {
    e.preventDefault();
    setOnboardError('');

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

    const url = buildEmployerWhatsAppUrl({
      companyName: orgName.trim(),
      contactName: hrName.trim(),
      phone: hrPhone.trim(),
      city: location.trim(),
      sector: sector || undefined,
      requirement: details.trim() || undefined,
    });
    setEmpWaHref(url);
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  const resetPinHref = buildWhatsAppUrl(
    `Hello LDR Fleet Management Corporate Desk,\nWe request Employer Portal credentials / shortlist status for: ${corpId || '[Organization / Email]'}`,
  );

  return (
    <>
      <PageBreadcrumb
        title="Employer Login"
        subtitle="Corporate Client & Employer Portal for workforce mandates, shortlisted candidate coordination, and recruitment onboarding."
        trail={[{ label: 'Portals' }, { label: 'Employer Login' }]}
      />

      <section className="ldr-section">
        <div className="ldr-container">
          <div className="ldr-promo-grid" style={{ alignItems: 'start' }}>
            {/* Employer Sign-In Card */}
            <div className="ldr-panel" style={{ borderTop: '4px solid var(--gold)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <Building2 size={24} color="#D4AF4A" />
                <h2 style={{ fontSize: 26, marginBottom: 0 }}>
                  Employer / Corporate Sign In
                </h2>
              </div>
              <p style={{ fontSize: 14.5 }}>
                Manage active hiring requirements, interview schedules, and
                candidate shortlists across Delhi NCR and Pan-India facilities.
              </p>

              <form
                onSubmit={handleEmployerLogin}
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div>
                  <label className="ldr-label" htmlFor="er-login-id">
                    Corporate Email / Client ID *
                  </label>
                  <input
                    id="er-login-id"
                    type="text"
                    required
                    className="ldr-input"
                    placeholder="hr@company.com or LDR-EMP-XXX"
                    value={corpId}
                    onChange={(e) => setCorpId(e.target.value)}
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
                      placeholder="Enter corporate portal password"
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
                  <a
                    href={resetPinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--gold)', fontWeight: 700 }}
                  >
                    Request Client Access on WhatsApp
                  </a>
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
                      background: 'rgba(212, 175, 74, 0.14)',
                      border: '1px solid var(--gold)',
                      borderRadius: 10,
                      padding: '12px 14px',
                      fontSize: 13.5,
                      color: '#FFFFFF',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--gold)', fontWeight: 800, marginBottom: 4 }}>
                      <Info size={16} /> Corporate Account Desk
                    </div>
                    <p style={{ margin: '0 0 10px', fontSize: 13.5 }}>{loginStatus}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      <a
                        href={resetPinHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#25D366', fontWeight: 800, textDecoration: 'underline' }}
                      >
                        WhatsApp Corporate Desk →
                      </a>
                      <span>•</span>
                      <a
                        href={SITE_CONFIG.phones[1].telHref}
                        style={{ color: 'var(--gold)', fontWeight: 800, textDecoration: 'underline' }}
                      >
                        Call {SITE_CONFIG.phones[1].display}
                      </a>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                  <button type="submit" className="ldr-pill-btn variant-gold">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <Lock size={15} />
                      <span>Sign In to Employer Portal</span>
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
            </div>

            {/* Right Panel: Quick Employer Onboarding & Mandate Submission */}
            <div className="ldr-panel" style={{ borderTop: '4px solid var(--wa-green)' }}>
              <h2 style={{ fontSize: 24, marginBottom: 8 }}>
                New Employer? Start Staffing on WhatsApp
              </h2>
              <p style={{ fontSize: 14.5 }}>
                Share your manpower requirement below to immediately connect
                with our Burari (North Delhi) or Manesar (Gurugram) recruitment
                leads via WhatsApp or Call.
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
