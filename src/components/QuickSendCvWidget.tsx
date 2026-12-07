import { useEffect, useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardCheck, Mail, MessageCircle, PhoneCall, Send } from 'lucide-react';
import { buildSendCvWhatsAppUrl, hasValidPhoneDigits, isNonBlank } from '../data/siteConfig';
import { useAuth } from '../hooks/useAuth';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { saveCandidateApplication } from '../lib/ldrBackend';

interface QuickSendCvWidgetProps {
  defaultRole?: string;
  defaultIndustry?: string;
  defaultCity?: string;
  heading?: string;
  subheading?: string;
  compact?: boolean;
  onSubmitted?: () => void;
}

export function QuickSendCvWidget({
  defaultRole = '',
  defaultIndustry = '',
  defaultCity = '',
  heading = 'Send Your Details & CV — Or Request Career Advice',
  subheading = 'Fill your profile details below (ideal for Job Seekers, Students & Career Advice) — submit directly or connect via WhatsApp or Email.',
  compact = false,
  onSubmitted,
}: QuickSendCvWidgetProps) {
  const uid = useId();
  const { user, profile } = useAuth();
  const {
    settings,
    sectors,
    primaryCallHref,
    alternativeWhatsappDigits,
    buildCvWhatsAppUrl,
    buildCvMailtoUrl,
    buildCvGmailUrl,
  } = useSiteSettings();
  const [candidateName, setCandidateName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState(defaultCity);
  const [industry, setIndustry] = useState(defaultIndustry);
  const [role, setRole] = useState(defaultRole);
  const [experience, setExperience] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [redirectUrl, setRedirectUrl] = useState('');
  const [mailtoUrl, setMailtoUrl] = useState('');
  const [gmailUrl, setGmailUrl] = useState('');
  const [activeChannel, setActiveChannel] = useState<'whatsapp' | 'email' | 'form'>('whatsapp');
  const [syncMessage, setSyncMessage] = useState('');
  const [directSubmitted, setDirectSubmitted] = useState(false);

  useEffect(() => {
    setCity(defaultCity);
    setIndustry(defaultIndustry);
    setRole(defaultRole);
    setRedirectUrl('');
    setMailtoUrl('');
    setGmailUrl('');
    setFormError('');
    setSyncMessage('');
    setDirectSubmitted(false);
  }, [defaultCity, defaultIndustry, defaultRole]);

  useEffect(() => {
    if (!profile && !user) return;
    setCandidateName((prev) => prev || profile?.fullName || user?.displayName || '');
    setPhone((prev) => prev || profile?.phone || '');
    setEmail((prev) => prev || profile?.email || user?.email || '');
    setCity((prev) => prev || profile?.city || '');
  }, [profile, user]);

  function validateAndBuildInput() {
    setFormError('');
    setSyncMessage('');
    setDirectSubmitted(false);

    if (!isNonBlank(candidateName, 2)) {
      setFormError('Please enter your full name (at least 2 characters).');
      return null;
    }
    if (!hasValidPhoneDigits(phone)) {
      setFormError('Please enter a valid 10-digit mobile or WhatsApp number.');
      return null;
    }
    if (!isNonBlank(city, 2)) {
      setFormError('Please enter your current or preferred work city.');
      return null;
    }

    return {
      candidateName: candidateName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      city: city.trim(),
      industry: industry || undefined,
      role: role.trim() || undefined,
      experience: experience.trim() || undefined,
      notes: notes.trim() || undefined,
    };
  }

  async function persistProfile(
    cleanInput: NonNullable<ReturnType<typeof validateAndBuildInput>>,
    channel: 'whatsapp' | 'email' | 'form',
  ) {
    setSyncMessage('Saving details to LDR Portal...');
    const res = await saveCandidateApplication(cleanInput, channel);
    if (res.saved) {
      setSyncMessage(
        channel === 'whatsapp'
          ? 'Details saved to LDR Portal & Admin Leads! Please attach and send your CV file in the opened WhatsApp chat.'
          : channel === 'email'
            ? 'Details saved to LDR Portal & Admin Leads! Please attach your CV file in your opened email draft and hit Send.'
            : 'Request submitted & saved! Our recruitment and career guidance team can view your form and contact you shortly.',
      );
      onSubmitted?.();
    } else {
      setSyncMessage('');
    }
  }

  function handleWhatsAppSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanInput = validateAndBuildInput();
    if (!cleanInput) return;

    const wa = buildCvWhatsAppUrl(cleanInput);
    const mail = buildCvMailtoUrl(cleanInput);
    const gmail = buildCvGmailUrl(cleanInput);
    setActiveChannel('whatsapp');
    setRedirectUrl(wa);
    setMailtoUrl(mail);
    setGmailUrl(gmail);

    window.open(wa, '_blank', 'noopener,noreferrer');
    void persistProfile(cleanInput, 'whatsapp');
  }

  async function handleEmailSubmit() {
    const cleanInput = validateAndBuildInput();
    if (!cleanInput) return;

    const wa = buildCvWhatsAppUrl(cleanInput);
    const mail = buildCvMailtoUrl(cleanInput);
    const gmail = buildCvGmailUrl(cleanInput);
    setActiveChannel('email');
    setRedirectUrl(wa);
    setMailtoUrl(mail);
    setGmailUrl(gmail);

    await persistProfile(cleanInput, 'email');
    window.location.href = mail;
  }

  async function handleDirectFormSubmit() {
    const cleanInput = validateAndBuildInput();
    if (!cleanInput) return;

    const wa = buildCvWhatsAppUrl(cleanInput);
    const mail = buildCvMailtoUrl(cleanInput);
    const gmail = buildCvGmailUrl(cleanInput);
    setActiveChannel('form');
    setRedirectUrl(wa);
    setMailtoUrl(mail);
    setGmailUrl(gmail);
    setDirectSubmitted(true);

    await persistProfile(cleanInput, 'form');
  }

  const instantContext = {
    role: role.trim() || defaultRole || undefined,
    industry: industry || defaultIndustry || undefined,
    city: city.trim() || defaultCity || undefined,
  };
  const instantWaHref = buildCvWhatsAppUrl(instantContext);
  const instantMailHref = buildCvMailtoUrl(instantContext);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? 14 : 16,
      }}
    >
      <div>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 12,
            fontWeight: 800,
            color: '#25D366',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: 6,
          }}
        >
          <MessageCircle size={14} /> Job Seekers • Instant WhatsApp &amp; Email CV Desk
        </span>
        <h3
          style={{
            fontSize: compact ? 20 : 24,
            marginBottom: 8,
            color: '#FFFFFF',
          }}
        >
          {heading}
        </h3>
        <p style={{ fontSize: 14.5, marginBottom: 0 }}>{subheading}</p>
      </div>

      <form
        onSubmit={handleWhatsAppSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
      >
        <div
          className={compact ? undefined : 'ldr-form-row-2'}
          style={compact ? { display: 'grid', gridTemplateColumns: '1fr', gap: 12 } : undefined}
        >
          <div>
            <label className="ldr-label" htmlFor={`${uid}-name`}>
              Full Name *
            </label>
            <input
              id={`${uid}-name`}
              type="text"
              required
              className="ldr-input"
              placeholder="Enter your full name"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
            />
          </div>
          <div>
            <label className="ldr-label" htmlFor={`${uid}-phone`}>
              Mobile / WhatsApp No. *
            </label>
            <input
              id={`${uid}-phone`}
              type="tel"
              required
              className="ldr-input"
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>

        <div
          className={compact ? undefined : 'ldr-form-row-2'}
          style={compact ? { display: 'grid', gridTemplateColumns: '1fr', gap: 12 } : undefined}
        >
          <div>
            <label className="ldr-label" htmlFor={`${uid}-city`}>
              Current / Preferred City *
            </label>
            <input
              id={`${uid}-city`}
              type="text"
              required
              className="ldr-input"
              placeholder="e.g., Delhi, Manesar, Pune"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div>
            <label className="ldr-label" htmlFor={`${uid}-exp`}>
              Experience Level
            </label>
            <select
              id={`${uid}-exp`}
              className="ldr-select"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
            >
              <option value="">Select Experience / Category</option>
              <option value="Student / Career Advice">Student / Need Career Advice</option>
              <option value="Fresher (0–1 Year)">Fresher (0–1 Year)</option>
              <option value="1–3 Years">1–3 Years</option>
              <option value="3–6 Years">3–6 Years</option>
              <option value="6–10+ Years">6–10+ Years</option>
            </select>
          </div>
        </div>

        <div
          className={compact ? undefined : 'ldr-form-row-2'}
          style={compact ? { display: 'grid', gridTemplateColumns: '1fr', gap: 12 } : undefined}
        >
          <div>
            <label className="ldr-label" htmlFor={`${uid}-role`}>
              Target Role / Career Advice Topic
            </label>
            <input
              id={`${uid}-role`}
              type="text"
              className="ldr-input"
              placeholder="e.g., Driver, Accountant, Career Guidance"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>
          <div>
            <label className="ldr-label" htmlFor={`${uid}-sector`}>
              Industry Sector
            </label>
            <select
              id={`${uid}-sector`}
              className="ldr-select"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            >
              <option value="">Any / All Industries</option>
              {sectors.map((ind) => (
                <option key={ind.id} value={ind.name}>
                  {ind.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          className={compact ? undefined : 'ldr-form-row-2'}
          style={compact ? { display: 'grid', gridTemplateColumns: '1fr', gap: 12 } : undefined}
        >
          <div>
            <label className="ldr-label" htmlFor={`${uid}-email`}>
              Email Address (Optional)
            </label>
            <input
              id={`${uid}-email`}
              type="email"
              className="ldr-input"
              placeholder="yourname@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="ldr-label" htmlFor={`${uid}-notes`}>
              Career Question / Additional Note (Optional)
            </label>
            <input
              id={`${uid}-notes`}
              type="text"
              className="ldr-input"
              placeholder="Qualification, shift preference or advice question"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <div
          style={{
            background: 'rgba(37, 211, 102, 0.08)',
            border: '1px dashed rgba(37, 211, 102, 0.35)',
            borderRadius: 10,
            padding: '10px 12px',
            fontSize: 13,
            color: 'var(--text-secondary)',
          }}
        >
          Tap <strong style={{ color: '#25D366' }}>Send CV to WhatsApp</strong>,{' '}
          <strong style={{ color: '#93C5FD' }}>Send CV via Email</strong>, or{' '}
          <strong style={{ color: 'var(--gold)' }}>Submit Form</strong> below to save your request directly for callback &amp; career guidance.
        </div>

        {formError && (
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
            {formError}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            alignItems: 'center',
            marginTop: 4,
          }}
        >
          <button
            type="submit"
            className="ldr-pill-btn variant-whatsapp"
            style={{ flex: compact ? '1 1 100%' : '0 0 auto' }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Send size={15} />
              <span>Send CV to WhatsApp</span>
            </span>
            <span className="ldr-pill-circle">
              <MessageCircle size={17} />
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleEmailSubmit()}
            className="ldr-pill-btn variant-email"
            style={{ flex: compact ? '1 1 100%' : '0 0 auto' }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Mail size={15} />
              <span>Send CV via Email</span>
            </span>
            <span className="ldr-pill-circle">
              <Send size={15} />
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleDirectFormSubmit()}
            className="ldr-pill-btn variant-gold is-compact"
            style={{ flex: compact ? '1 1 100%' : '0 0 auto' }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ClipboardCheck size={14} />
              <span>Submit Form</span>
            </span>
          </button>

          <a
            href={primaryCallHref}
            className="ldr-pill-btn variant-call is-compact"
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <PhoneCall size={14} />
              <span>Call HR</span>
            </span>
            <span className="ldr-pill-circle">
              <PhoneCall size={14} />
            </span>
          </a>
        </div>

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
            1-Click Instant:{' '}
            <a
              href={instantWaHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#25D366', fontWeight: 700, textDecoration: 'underline' }}
            >
              WhatsApp CV
            </a>
            {alternativeWhatsappDigits && settings.alternativeWhatsapp && (
              <>
                {' • '}
                <a
                  href={buildSendCvWhatsAppUrl(instantContext, {
                    whatsappDigits: alternativeWhatsappDigits,
                    email: settings.email,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#25D366', fontWeight: 700, textDecoration: 'underline' }}
                >
                  Alt WhatsApp ({settings.alternativeWhatsapp})
                </a>
              </>
            )}
            {' • '}
            <a
              href={instantMailHref}
              style={{ color: '#93C5FD', fontWeight: 700, textDecoration: 'underline' }}
            >
              Email CV ({settings.email})
            </a>
          </span>
          <span>
            By sending, you agree to our{' '}
            <Link
              to="/candidate-registration-policy"
              style={{ color: 'var(--gold)', textDecoration: 'underline' }}
            >
              Candidate Rules
            </Link>
            .
          </span>
        </div>

        {(redirectUrl || mailtoUrl || directSubmitted) && (
          <div
            role="status"
            style={{
              background:
                activeChannel === 'whatsapp'
                  ? 'rgba(37, 211, 102, 0.12)'
                  : activeChannel === 'form'
                    ? 'rgba(212, 175, 74, 0.14)'
                    : 'rgba(59, 130, 246, 0.14)',
              border:
                activeChannel === 'whatsapp'
                  ? '1px solid rgba(37, 211, 102, 0.45)'
                  : activeChannel === 'form'
                    ? '1px solid var(--gold)'
                    : '1px solid rgba(96, 165, 250, 0.5)',
              borderRadius: 10,
              padding: '12px 14px',
              fontSize: 13.5,
              color: '#FFFFFF',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontWeight: 700,
                color:
                  activeChannel === 'whatsapp'
                    ? '#25D366'
                    : activeChannel === 'form'
                      ? 'var(--gold)'
                      : '#93C5FD',
              }}
            >
              <CheckCircle2 size={16} />
              {activeChannel === 'whatsapp'
                ? 'WhatsApp Chat Ready!'
                : activeChannel === 'form'
                  ? 'Form Request Submitted!'
                  : 'Email CV Draft Ready!'}
            </div>
            {syncMessage && (
              <p style={{ margin: '6px 0 4px', fontSize: 12.5, color: 'var(--gold)', fontWeight: 700 }}>
                {syncMessage}
              </p>
            )}
            <p style={{ margin: '6px 0 8px', fontSize: 13, color: 'var(--text-secondary)' }}>
              {activeChannel === 'form'
                ? 'Our team has received your submission. You can also connect immediately via WhatsApp or Email below:'
                : `Attach your CV file in your opened ${activeChannel === 'whatsapp' ? 'WhatsApp chat' : 'email client'}, or use the direct links below:`}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px' }}>
              {redirectUrl && (
                <a
                  href={redirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#25D366', fontWeight: 800, textDecoration: 'underline' }}
                >
                  WhatsApp ({settings.whatsappNumber || settings.primaryPhone}) →
                </a>
              )}
              {mailtoUrl && (
                <a
                  href={mailtoUrl}
                  style={{ color: '#93C5FD', fontWeight: 800, textDecoration: 'underline' }}
                >
                  Open Email App ({settings.email}) →
                </a>
              )}
              {gmailUrl && (
                <a
                  href={gmailUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--gold)', fontWeight: 800, textDecoration: 'underline' }}
                >
                  Compose in Gmail Web →
                </a>
              )}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
