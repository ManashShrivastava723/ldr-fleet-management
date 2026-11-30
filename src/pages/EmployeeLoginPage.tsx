import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import {
  CallNowButton,
  SendCvEmailButton,
  SendCvWhatsAppButton,
} from '../components/ActionButtons';
import { PageBreadcrumb } from '../components/PageBreadcrumb';
import { QuickSendCvWidget } from '../components/QuickSendCvWidget';
import { useAuth } from '../hooks/useAuth';
import { useSiteSettings } from '../hooks/useSiteSettings';
import {
  hasValidPhoneDigits,
  isNonBlank,
} from '../data/siteConfig';
import {
  fetchMyCandidateApplications,
  loginPortalUser,
  logoutPortalUser,
  mapFirebaseError,
  registerPortalUser,
  sendPortalPasswordReset,
  type CandidateApplicationRecord,
} from '../lib/ldrBackend';

export function EmployeeLoginPage() {
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const { settings, primaryCallHref, buildRawWhatsAppUrl } = useSiteSettings();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [applications, setApplications] = useState<CandidateApplicationRecord[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [appsError, setAppsError] = useState('');

  const loadApplications = useCallback(async () => {
    if (!user) return;
    setAppsLoading(true);
    setAppsError('');
    try {
      const items = await fetchMyCandidateApplications(user.uid);
      setApplications(items);
    } catch (err) {
      setAppsError(mapFirebaseError(err));
    } finally {
      setAppsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      void loadApplications();
    } else {
      setApplications([]);
    }
  }, [user, loadApplications]);

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    if (!email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    if (authMode === 'register') {
      if (!isNonBlank(fullName, 2)) {
        setErrorMessage('Please enter your full name.');
        return;
      }
      if (!hasValidPhoneDigits(phone)) {
        setErrorMessage('Please enter a valid 10-digit mobile / WhatsApp number.');
        return;
      }
      if (!isNonBlank(city, 2)) {
        setErrorMessage('Please enter your current city.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (authMode === 'login') {
        await loginPortalUser({
          email,
          password,
          remember: rememberMe,
          expectedRole: 'employee',
        });
        await refreshProfile();
        setStatusMessage('Signed in to LDR Employee Portal.');
      } else {
        await registerPortalUser({
          email,
          password,
          role: 'employee',
          fullName,
          phone,
          city,
          remember: rememberMe,
        });
        await refreshProfile();
        setStatusMessage('Candidate account created and signed in.');
      }
    } catch (err) {
      setErrorMessage(mapFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleForgotPassword() {
    setErrorMessage('');
    setStatusMessage('');
    if (!email.includes('@')) {
      setErrorMessage('Enter your registered email address above, then click Reset Password.');
      return;
    }
    try {
      await sendPortalPasswordReset(email);
      setStatusMessage(
        `Password reset email sent to ${email.trim()}. Check your inbox or spam folder.`,
      );
    } catch (err) {
      setErrorMessage(mapFirebaseError(err));
    }
  }

  async function handleLogout() {
    setErrorMessage('');
    setStatusMessage('');
    await logoutPortalUser();
  }

  const quickStatusWaHref = buildRawWhatsAppUrl(
    `Hello LDR Fleet Management Recruitment Desk,\nI would like to check my Employee / Candidate application status.\nRegistered Email / Name: ${user?.email || email || '[Enter Email / Mobile]'}`,
  );

  return (
    <>
      <PageBreadcrumb
        title="Employee Login"
        subtitle="Candidate & Employee Portal backed by Firebase Authentication & Cloud Firestore for registered job seekers."
        trail={[{ label: 'Portals' }, { label: 'Employee Login' }]}
      />

      <section className="ldr-section">
        <div className="ldr-container">
          <div className="ldr-promo-grid" style={{ alignItems: 'start' }}>
            {/* Left Card: Firebase Employee Auth OR Live Candidate Dashboard */}
            <div className="ldr-panel" style={{ borderTop: '4px solid var(--gold)' }}>
              {authLoading ? (
                <p style={{ marginBottom: 0 }}>Checking portal session...</p>
              ) : user ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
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
                        ACTIVE CANDIDATE SESSION
                      </span>
                      <h2 style={{ fontSize: 24, marginBottom: 4 }}>
                        {profile?.fullName || user.displayName || 'Registered Candidate'}
                      </h2>
                      <p style={{ fontSize: 13.5, marginBottom: 0, color: 'var(--text-secondary)' }}>
                        {user.email}
                        {profile?.phone ? ` • ${profile.phone}` : ''}
                        {profile?.city ? ` • ${profile.city}` : ''}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="ldr-pill-btn variant-outline-light is-compact"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </div>

                  {profile?.role === 'employer' && (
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
                      This account is registered as an <strong>Employer</strong>.{' '}
                      <Link to="/employer-login" style={{ color: 'var(--gold)', fontWeight: 800, textDecoration: 'underline' }}>
                        Open Employer Dashboard →
                      </Link>
                    </div>
                  )}

                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        marginBottom: 12,
                      }}
                    >
                      <h3 style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 0 }}>
                        My Submitted CV Applications ({applications.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => void loadApplications()}
                        disabled={appsLoading}
                        style={{
                          background: 'rgba(16, 28, 48, 0.75)',
                          border: '1px solid var(--gold-border)',
                          color: 'var(--gold)',
                          borderRadius: 8,
                          padding: '6px 10px',
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <RefreshCw size={13} />
                        <span>{appsLoading ? 'Refreshing...' : 'Refresh'}</span>
                      </button>
                    </div>

                    {appsError && (
                      <div
                        role="alert"
                        style={{
                          background: 'rgba(239, 68, 68, 0.14)',
                          border: '1px solid rgba(239, 68, 68, 0.45)',
                          color: '#FECACA',
                          borderRadius: 10,
                          padding: '10px 14px',
                          fontSize: 13,
                          marginBottom: 12,
                        }}
                      >
                        {appsError}
                      </div>
                    )}

                    {applications.length === 0 ? (
                      <div
                        style={{
                          background: 'rgba(16, 28, 48, 0.65)',
                          border: '1px solid var(--border-navy)',
                          borderRadius: 10,
                          padding: 16,
                          fontSize: 14,
                        }}
                      >
                        No CV submissions saved under this account yet. Use the{' '}
                        <strong style={{ color: '#25D366' }}>Send Your CV on WhatsApp</strong>{' '}
                        form on the right while signed in to track your applications here.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {applications.map((appItem) => (
                          <div
                            key={appItem.id}
                            style={{
                              background: 'rgba(16, 28, 48, 0.75)',
                              border: '1px solid var(--border-navy)',
                              borderRadius: 10,
                              padding: 14,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 6,
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: 8,
                              }}
                            >
                              <strong style={{ color: '#FFFFFF', fontSize: 15 }}>
                                {appItem.role}
                              </strong>
                              <span className="ldr-badge-type">{appItem.status}</span>
                            </div>
                            <span style={{ fontSize: 13, color: 'var(--gold)' }}>
                              {appItem.industry} • {appItem.city}
                              {appItem.jobId && appItem.jobId !== 'DIRECT-CV'
                                ? ` • Ref: ${appItem.jobId}`
                                : ''}
                            </span>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: 8,
                                fontSize: 12.5,
                                color: 'var(--text-muted)',
                              }}
                            >
                              <span>
                                {appItem.createdAtMs
                                  ? new Date(appItem.createdAtMs).toLocaleString()
                                  : 'Recently submitted'}
                              </span>
                              {appItem.experience && (
                                <span style={{ color: 'var(--text-secondary)' }}>
                                  Exp: {appItem.experience}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <SendCvWhatsAppButton
                      compact={true}
                      label="Follow Up on WhatsApp"
                      cvContext={{
                        candidateName: profile?.fullName || user.displayName || undefined,
                        phone: profile?.phone || undefined,
                        city: profile?.city || undefined,
                      }}
                    />
                    <SendCvEmailButton
                      compact={true}
                      label="Send CV via Email"
                      cvContext={{
                        candidateName: profile?.fullName || user.displayName || undefined,
                        phone: profile?.phone || undefined,
                        city: profile?.city || undefined,
                      }}
                    />
                    <CallNowButton compact={true} />
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <UserCheck size={24} color="#D4AF4A" />
                    <h2 style={{ fontSize: 26, marginBottom: 0 }}>
                      Candidate / Employee Portal
                    </h2>
                  </div>
                  <p style={{ fontSize: 14.5 }}>
                    Sign in or create your candidate account to save CV submissions
                    and track interview progress with LDR Fleet Management.
                  </p>

                  {/* Auth Mode Tabs */}
                  <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setErrorMessage('');
                        setStatusMessage('');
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
                      <Lock size={15} /> Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('register');
                        setErrorMessage('');
                        setStatusMessage('');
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
                      <UserPlus size={15} /> Create Account
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => void handleAuthSubmit(e)}
                    style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                  >
                    {authMode === 'register' && (
                      <>
                        <div>
                          <label className="ldr-label" htmlFor="emp-reg-name">
                            Full Name *
                          </label>
                          <input
                            id="emp-reg-name"
                            type="text"
                            required
                            className="ldr-input"
                            placeholder="Enter your full name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                          />
                        </div>
                        <div className="ldr-form-row-2">
                          <div>
                            <label className="ldr-label" htmlFor="emp-reg-phone">
                              Mobile / WhatsApp No. *
                            </label>
                            <input
                              id="emp-reg-phone"
                              type="tel"
                              required
                              className="ldr-input"
                              placeholder="10-digit mobile number"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="ldr-label" htmlFor="emp-reg-city">
                              Current / Preferred City *
                            </label>
                            <input
                              id="emp-reg-city"
                              type="text"
                              required
                              className="ldr-input"
                              placeholder="e.g., Delhi, Manesar"
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <div>
                      <label className="ldr-label" htmlFor="emp-login-id">
                        Email Address *
                      </label>
                      <input
                        id="emp-login-id"
                        type="email"
                        required
                        className="ldr-input"
                        placeholder="candidate@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="ldr-label" htmlFor="emp-login-pass">
                        Password *
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          id="emp-login-pass"
                          type={showPassword ? 'text' : 'password'}
                          required
                          className="ldr-input"
                          placeholder={authMode === 'register' ? 'Create password (min 6 chars)' : 'Enter your password'}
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
                          background: 'rgba(37, 211, 102, 0.14)',
                          border: '1px solid #25D366',
                          borderRadius: 10,
                          padding: '12px 14px',
                          fontSize: 13.5,
                          color: '#FFFFFF',
                        }}
                      >
                        {statusMessage}
                      </div>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="ldr-pill-btn variant-gold"
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <Lock size={15} />
                          <span>
                            {submitting
                              ? 'Please wait...'
                              : authMode === 'login'
                                ? 'Sign In to Employee Portal'
                                : 'Create Candidate Account'}
                          </span>
                        </span>
                        <span className="ldr-pill-circle">
                          <CheckCircle2 size={16} />
                        </span>
                      </button>
                      <CallNowButton compact={true} />
                    </div>

                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      Need immediate help?{' '}
                      <a
                        href={quickStatusWaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#25D366', fontWeight: 700, textDecoration: 'underline' }}
                      >
                        WhatsApp Candidate Desk →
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
                      By continuing, you acknowledge our{' '}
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
                </>
              )}
            </div>

            {/* Right Panel: Quick Candidate CV Submission (Saves to Firestore + Opens WhatsApp or Email) */}
            <div className="ldr-panel" style={{ borderTop: '4px solid var(--wa-green)' }}>
              <QuickSendCvWidget
                heading={
                  user
                    ? 'Submit New CV Details (Portal, WhatsApp & Email)'
                    : 'Not Registered Yet? Send CV via WhatsApp or Email'
                }
                subheading="Fill in your quick details and choose WhatsApp or Email — attach and send your CV directly to our recruitment desk."
                onSubmitted={() => {
                  if (user) void loadApplications();
                }}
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
                <SendCvEmailButton compact={true} label="Direct Email CV" />
                <a
                  href={primaryCallHref}
                  className="ldr-pill-btn variant-call is-compact"
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <PhoneCall size={13} />
                    <span>Call {settings.primaryPhone}</span>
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
