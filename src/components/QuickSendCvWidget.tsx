import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileUp, MessageCircle, PhoneCall, Send } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { INDUSTRIES_LIST } from '../data/industries';
import {
  SITE_CONFIG,
  buildSendCvWhatsAppUrl,
  hasValidPhoneDigits,
  isNonBlank,
} from '../data/siteConfig';
import { saveCandidateApplication } from '../lib/ldrBackend';

interface QuickSendCvWidgetProps {
  defaultRole?: string;
  defaultIndustry?: string;
  defaultCity?: string;
  jobId?: string;
  heading?: string;
  subheading?: string;
  compact?: boolean;
  onSubmitted?: () => void;
}

export function QuickSendCvWidget({
  defaultRole = '',
  defaultIndustry = '',
  defaultCity = '',
  jobId,
  heading = 'Send Your CV Directly on WhatsApp',
  subheading = 'Fill your quick profile details below (or tap instant redirect) to open WhatsApp with LDR Fleet Management and attach your PDF/DOCX CV.',
  compact = false,
  onSubmitted,
}: QuickSendCvWidgetProps) {
  const uid = useId();
  const { user, profile } = useAuth();
  const [candidateName, setCandidateName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState(defaultCity);
  const [industry, setIndustry] = useState(defaultIndustry);
  const [role, setRole] = useState(defaultRole);
  const [experience, setExperience] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeFileName, setResumeFileName] = useState('');
  const [fileError, setFileError] = useState('');
  const [formError, setFormError] = useState('');
  const [redirectUrl, setRedirectUrl] = useState('');
  const [syncMessage, setSyncMessage] = useState('');

  useEffect(() => {
    setCity(defaultCity);
    setIndustry(defaultIndustry);
    setRole(defaultRole);
    setRedirectUrl('');
    setFormError('');
    setSyncMessage('');
  }, [defaultCity, defaultIndustry, defaultRole, jobId]);

  useEffect(() => {
    if (!profile && !user) return;
    setCandidateName((prev) => prev || profile?.fullName || user?.displayName || '');
    setPhone((prev) => prev || profile?.phone || '');
    setCity((prev) => prev || profile?.city || '');
  }, [profile, user]);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setFileError('');
    if (!file) {
      setResumeFile(null);
      setResumeFileName('');
      return;
    }
    const lower = file.name.toLowerCase();
    const valid =
      lower.endsWith('.pdf') ||
      lower.endsWith('.doc') ||
      lower.endsWith('.docx');
    if (!valid) {
      setFileError('Please select a PDF, DOC, or DOCX resume file.');
      setResumeFile(null);
      setResumeFileName('');
      e.target.value = '';
      return;
    }
    setResumeFile(file);
    setResumeFileName(file.name);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError('');
    setSyncMessage('');

    if (!isNonBlank(candidateName, 2)) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!hasValidPhoneDigits(phone)) {
      setFormError('Please enter a valid 10-digit mobile or WhatsApp number.');
      return;
    }
    if (!isNonBlank(city, 2)) {
      setFormError('Please enter your current or preferred work city.');
      return;
    }

    const cleanInput = {
      candidateName: candidateName.trim(),
      phone: phone.trim(),
      city: city.trim(),
      industry: industry || undefined,
      role: role.trim() || undefined,
      experience: experience.trim() || undefined,
      jobId,
      resumeFileName: resumeFileName || undefined,
    };

    const url = buildSendCvWhatsAppUrl(cleanInput);
    setRedirectUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');

    setSyncMessage('Saving record to LDR Portal...');
    void saveCandidateApplication(cleanInput, resumeFile).then((res) => {
      if (res.saved) {
        setSyncMessage(
          res.resumeUrl
            ? 'Application & CV file saved to LDR Firebase Portal.'
            : 'Application details saved to LDR Firebase Portal.',
        );
        onSubmitted?.();
      } else {
        setSyncMessage('');
      }
    });
  }

  const instantWaHref = buildSendCvWhatsAppUrl({
    role: role.trim() || defaultRole || undefined,
    industry: industry || defaultIndustry || undefined,
    city: city.trim() || defaultCity || undefined,
    jobId,
  });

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
          <MessageCircle size={14} /> Job Seekers • Instant WhatsApp Desk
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
        onSubmit={handleSubmit}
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
              <option value="">Select Experience</option>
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
              Target Role / Trade
            </label>
            <input
              id={`${uid}-role`}
              type="text"
              className="ldr-input"
              placeholder="e.g., Driver, Accountant, Engineer"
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
              {INDUSTRIES_LIST.map((ind) => (
                <option key={ind.id} value={ind.name}>
                  {ind.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            className="ldr-label"
            htmlFor={`${uid}-file`}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <FileUp size={14} /> Select CV File (PDF / DOC / DOCX — attach in WhatsApp chat)
          </label>
          <input
            id={`${uid}-file`}
            type="file"
            accept=".pdf,.doc,.docx"
            className="ldr-input"
            onChange={handleFileChange}
            style={{ padding: '8px 12px', fontSize: 13 }}
          />
          {fileError && (
            <p role="alert" style={{ color: '#FCA5A5', fontSize: 12.5, marginTop: 6, marginBottom: 0 }}>
              {fileError}
            </p>
          )}
          {resumeFileName && (
            <p style={{ color: '#25D366', fontSize: 12.5, marginTop: 6, marginBottom: 0 }}>
              Selected: <strong>{resumeFileName}</strong> — please attach this file after WhatsApp opens.
            </p>
          )}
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
              <span>Send CV on WhatsApp</span>
            </span>
            <span className="ldr-pill-circle">
              <MessageCircle size={17} />
            </span>
          </button>

          <a
            href={SITE_CONFIG.primaryCallHref}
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
            Prefer zero typing?{' '}
            <a
              href={instantWaHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#25D366', fontWeight: 700, textDecoration: 'underline' }}
            >
              Tap for 1-Click WhatsApp CV Chat
            </a>
          </span>
          <span>
            By sending, you agree to our{' '}
            <Link
              to="/candidate-registration-policy"
              style={{ color: 'var(--gold)', textDecoration: 'underline' }}
            >
              Candidate Policy
            </Link>
            .
          </span>
        </div>

        {redirectUrl && (
          <div
            role="status"
            style={{
              background: 'rgba(37, 211, 102, 0.12)',
              border: '1px solid rgba(37, 211, 102, 0.45)',
              borderRadius: 10,
              padding: '12px 14px',
              fontSize: 13.5,
              color: '#FFFFFF',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#25D366' }}>
              <CheckCircle2 size={16} />
              WhatsApp CV Redirect Ready!
            </div>
            {syncMessage && (
              <p style={{ margin: '6px 0 4px', fontSize: 12.5, color: 'var(--gold)', fontWeight: 700 }}>
                {syncMessage}
              </p>
            )}
            <p style={{ margin: '6px 0 8px', fontSize: 13, color: 'var(--text-secondary)' }}>
              If WhatsApp did not open automatically in a new tab, click below and attach your CV file in the chat:
            </p>
            <a
              href={redirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#25D366', fontWeight: 800, textDecoration: 'underline' }}
            >
              Open WhatsApp Chat (+91 89559 63097) →
            </a>
          </div>
        )}
      </form>
    </div>
  );
}
