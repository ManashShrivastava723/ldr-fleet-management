import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Lock,
  MessageCircle,
  PhoneCall,
  UserCheck,
} from 'lucide-react';
import {
  CallNowButton,
  SendCvWhatsAppButton,
} from '../components/ActionButtons';
import { PageBreadcrumb } from '../components/PageBreadcrumb';
import { QuickSendCvWidget } from '../components/QuickSendCvWidget';
import { SITE_CONFIG, buildWhatsAppUrl } from '../data/siteConfig';

export function EmployeeLoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    if (identifier.trim().length < 5) {
      setErrorMessage('Please enter your registered mobile number, Candidate ID, or email.');
      return;
    }
    if (password.trim().length < 4) {
      setErrorMessage('Please enter a valid portal password.');
      return;
    }

    setStatusMessage(
      `Candidate portal sign-in requested for "${identifier.trim()}". Self-service credential verification is activated through your recruitment coordinator — tap WhatsApp or Call below for immediate application status or interview schedule confirmation.`,
    );
  }

  const quickStatusWaHref = buildWhatsAppUrl(
    `Hello LDR Fleet Management Recruitment Desk,\nI would like to check my Employee / Candidate application status.\nRegistered ID / Mobile: ${identifier || '[Enter Mobile / ID]'}`,
  );

  return (
    <>
      <PageBreadcrumb
        title="Employee Login"
        subtitle="Candidate & Employee Portal for registered job seekers and deployed associates."
        trail={[{ label: 'Portals' }, { label: 'Employee Login' }]}
      />

      <section className="ldr-section">
        <div className="ldr-container">
          <div className="ldr-promo-grid" style={{ alignItems: 'start' }}>
            {/* Employee Sign-In Card */}
            <div className="ldr-panel" style={{ borderTop: '4px solid var(--gold)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <UserCheck size={24} color="#D4AF4A" />
                <h2 style={{ fontSize: 26, marginBottom: 0 }}>
                  Candidate / Employee Sign In
                </h2>
              </div>
              <p style={{ fontSize: 14.5 }}>
                Access your registration status, interview coordination schedule,
                and onboarding document checklists with LDR Fleet Management.
              </p>

              <form
                onSubmit={handleLoginSubmit}
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <div>
                  <label className="ldr-label" htmlFor="emp-login-id">
                    Registered Mobile Number / Email / Candidate ID *
                  </label>
                  <input
                    id="emp-login-id"
                    type="text"
                    required
                    className="ldr-input"
                    placeholder="e.g., 98XXXXXXXX or email@example.com"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>

                <div>
                  <label className="ldr-label" htmlFor="emp-login-pass">
                    Password / Access PIN *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="emp-login-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      className="ldr-input"
                      placeholder="Enter your password"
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
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      style={{ accentColor: '#D4AF4A' }}
                    />
                    <span>Keep me signed in</span>
                  </label>
                  <a
                    href={quickStatusWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--gold)', fontWeight: 700 }}
                  >
                    Need Portal PIN? WhatsApp Desk
                  </a>
                </div>

                {errorMessage && (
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
                    {errorMessage}
                  </div>
                )}

                {statusMessage && (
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
                      <Info size={16} /> Portal Assistance Ready
                    </div>
                    <p style={{ margin: '0 0 10px', fontSize: 13.5 }}>{statusMessage}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      <a
                        href={quickStatusWaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#25D366', fontWeight: 800, textDecoration: 'underline' }}
                      >
                        Check Status on WhatsApp →
                      </a>
                      <span>•</span>
                      <a
                        href={SITE_CONFIG.primaryCallHref}
                        style={{ color: 'var(--gold)', fontWeight: 800, textDecoration: 'underline' }}
                      >
                        Call {SITE_CONFIG.primaryCallDisplay}
                      </a>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                  <button type="submit" className="ldr-pill-btn variant-gold">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <Lock size={15} />
                      <span>Sign In to Employee Portal</span>
                    </span>
                    <span className="ldr-pill-circle">
                      <CheckCircle2 size={16} />
                    </span>
                  </button>
                  <CallNowButton compact={true} />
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
                  By signing in, you acknowledge our{' '}
                  <Link to="/candidate-registration-policy" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                    Candidate Registration Policy
                  </Link>
                  ,{' '}
                  <Link to="/privacy-policy" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                    Privacy Policy
                  </Link>
                  ,{' '}
                  <Link to="/data-protection-policy" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                    Data Protection Policy
                  </Link>
                  , and{' '}
                  <Link to="/anti-fraud-notice" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                    Anti-Fraud Notice
                  </Link>
                  . Looking for Employer access?{' '}
                  <Link to="/employer-login" style={{ color: '#FFFFFF', fontWeight: 700 }}>
                    Go to Employer Login →
                  </Link>
                </div>
              </form>
            </div>

            {/* Right Panel: New Candidate Registration via WhatsApp CV */}
            <div className="ldr-panel" style={{ borderTop: '4px solid var(--wa-green)' }}>
              <QuickSendCvWidget
                heading="Not Registered Yet? Send Your CV on WhatsApp"
                subheading="Skip account delays — share your resume and details directly with our recruitment coordinators on WhatsApp for priority screening."
              />
              <div
                style={{
                  marginTop: 16,
                  paddingTop: 14,
                  borderTop: '1px solid var(--border-navy)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <SendCvWhatsAppButton compact={true} label="Direct WhatsApp Chat" />
                <a
                  href={SITE_CONFIG.phones[2].telHref}
                  className="ldr-pill-btn variant-call is-compact"
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <PhoneCall size={13} />
                    <span>Candidate Desk: {SITE_CONFIG.phones[2].raw}</span>
                  </span>
                  <span className="ldr-pill-circle">
                    <MessageCircle size={13} />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
