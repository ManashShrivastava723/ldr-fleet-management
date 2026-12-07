import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Building2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  PhoneCall,
  Send,
  Users,
} from 'lucide-react';
import {
  CallNowButton,
  SendCvEmailButton,
  SendCvWhatsAppButton,
  WhatsAppDirectButton,
} from '../components/ActionButtons';
import { PageBreadcrumb } from '../components/PageBreadcrumb';
import { QuickSendCvWidget } from '../components/QuickSendCvWidget';
import {
  SITE_CONFIG,
  buildWhatsAppUrl,
  hasValidPhoneDigits,
  isNonBlank,
  normalizeTelHref,
  resolveGoogleMapsUrls,
} from '../data/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { saveContactInquiry } from '../lib/ldrBackend';

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialCity = searchParams.get('city') ?? '';
  const initialTabParam = searchParams.get('tab') ?? '';
  const isCareerAdviceDefault = initialTabParam === 'career-advice' || initialTabParam === 'inquiry';
  const { settings, media, branches, legalDocs, phones, whatsappLines, buildRawWhatsAppUrl } =
    useSiteSettings();

  const [activeTab, setActiveTab] = useState<'candidate' | 'general'>(
    isCareerAdviceDefault ? 'general' : 'candidate',
  );
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');

  const [inqName, setInqName] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqCity, setInqCity] = useState(initialCity);
  const [inqType, setInqType] = useState(
    initialTabParam === 'career-advice'
      ? 'Student / Career Advice & Guidance'
      : 'Student / Career Advice & Guidance',
  );
  const [inqMessage, setInqMessage] = useState('');
  const [inqError, setInqError] = useState('');
  const [waPreviewUrl, setWaPreviewUrl] = useState('');
  const [mailtoPreviewUrl, setMailtoPreviewUrl] = useState('');
  const [inqSavedNote, setInqSavedNote] = useState('');

  function buildInquiryMailto() {
    const subject = `${inqType} — ${inqName.trim() || 'Website Inquiry'} | ${SITE_CONFIG.companyName}`;
    const body = [
      'Hello LDR Fleet Management Team,',
      `Inquiry Type: ${inqType}`,
      `Name / Organization: ${inqName.trim() || '-'}`,
      `Phone: ${inqPhone.trim() || '-'}`,
      ...(inqEmail.trim() ? [`Email: ${inqEmail.trim()}`] : []),
      ...(inqCity.trim() ? [`City: ${inqCity.trim()}`] : []),
      `Message: ${inqMessage.trim() || '-'}`,
    ].join('\n');
    return `mailto:${settings.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  }

  function validateInquiryForm(): boolean {
    setInqError('');
    setInqSavedNote('');
    if (!isNonBlank(inqName, 2)) {
      setInqError('Please enter your name or company name.');
      return false;
    }
    if (!hasValidPhoneDigits(inqPhone)) {
      setInqError('Please enter a valid 10-digit phone or WhatsApp number.');
      return false;
    }
    if (!isNonBlank(inqMessage, 4)) {
      setInqError('Please describe your career advice question, requirement, or message.');
      return false;
    }
    return true;
  }

  async function submitInquiry(channel: 'whatsapp' | 'email' | 'form') {
    if (!validateInquiryForm()) return;

    const text = [
      'Hello LDR Fleet Management Team,',
      `Inquiry Type: ${inqType}`,
      `Name: ${inqName.trim()}`,
      `Phone: ${inqPhone.trim()}`,
      ...(inqEmail.trim() ? [`Email: ${inqEmail.trim()}`] : []),
      ...(inqCity.trim() ? [`City: ${inqCity.trim()}`] : []),
      `Message: ${inqMessage.trim()}`,
    ].join('\n');
    const url = buildRawWhatsAppUrl(text);
    const mailUrl = buildInquiryMailto();
    setWaPreviewUrl(url);
    setMailtoPreviewUrl(mailUrl);

    if (channel === 'whatsapp') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }

    const res = await saveContactInquiry({
      inquiryType: inqType,
      name: inqName.trim(),
      phone: inqPhone.trim(),
      email: inqEmail.trim() || undefined,
      city: inqCity.trim() || undefined,
      message: inqMessage.trim(),
      channel,
      source: 'contact-page-inquiry',
    });

    if (res.saved) {
      setInqSavedNote('Request submitted & visible in LDR Admin Website Form Leads!');
    }

    if (channel === 'email') {
      window.location.href = mailUrl;
    }
  }

  function handleGeneralInquiry(e: FormEvent) {
    e.preventDefault();
    void submitInquiry('whatsapp');
  }

  const activeBranch =
    branches.find((b) => b.id === selectedBranchId) ?? branches[0] ?? null;

  const activeMapUrls = activeBranch
    ? resolveGoogleMapsUrls(
        activeBranch.mapEmbedUrl || activeBranch.mapQuery || activeBranch.googleMapsUrl,
        activeBranch.address,
      )
    : null;

  const primaryLegalTag = legalDocs[1]?.registrationLabel || legalDocs[0]?.registrationLabel || '';

  return (
    <>
      <PageBreadcrumb
        title="Contact LDR Fleet Management"
        subtitle={`${SITE_CONFIG.strongerWorkforceBanner.title} — ${SITE_CONFIG.strongerWorkforceBanner.subtitle}`}
        trail={[{ label: 'Contact Us' }]}
      />

      <section className="ldr-section">
        <div className="ldr-container">
          {/* Top Contact Split */}
          <div className="ldr-about-split" style={{ marginBottom: 56 }}>
            <div>
              <img
                src={media.contactOffice.url}
                alt={media.contactOffice.alt}
                style={{
                  width: '100%',
                  borderRadius: 18,
                  border: '2px solid var(--gold-border)',
                  boxShadow: 'var(--shadow-card)',
                  marginBottom: 22,
                }}
              />

              <div
                className="ldr-panel"
                style={{
                  borderLeft: '4px solid var(--gold)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                }}
              >
                <h3 style={{ fontSize: 22, color: 'var(--gold)', marginBottom: 0 }}>
                  Official Coordinates &amp; Office Desks
                </h3>

                {branches.map((branch) => (
                  <div key={branch.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    {branch.isHeadOffice ? (
                      <MapPin size={20} color="#D4AF4A" style={{ flexShrink: 0, marginTop: 3 }} />
                    ) : (
                      <Building2 size={20} color="#D4AF4A" style={{ flexShrink: 0, marginTop: 3 }} />
                    )}
                    <div>
                      <strong style={{ color: '#FFFFFF', display: 'block' }}>
                        {branch.badge || branch.title}
                      </strong>
                      <span>{branch.address}</span>
                      {(branch.timings || branch.phone || branch.email || branch.details) && (
                        <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>
                          {branch.details && <div>{branch.details}</div>}
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', marginTop: 2 }}>
                            {branch.timings && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                <Clock size={12} color="#D4AF4A" />
                                {branch.timings}
                              </span>
                            )}
                            {branch.phone && (
                              <a
                                href={normalizeTelHref(branch.phone)}
                                style={{ color: 'var(--gold)', fontWeight: 700 }}
                              >
                                Desk: {branch.phone}
                              </a>
                            )}
                            {branch.email && (
                              <a
                                href={`mailto:${branch.email}`}
                                style={{ color: '#93C5FD', fontWeight: 700 }}
                              >
                                {branch.email}
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                      {branch.googleMapsUrl && (
                        <div style={{ marginTop: 4 }}>
                          <a
                            href={branch.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              color: 'var(--gold)',
                              fontSize: 12.5,
                              fontWeight: 700,
                              textDecoration: 'underline',
                            }}
                          >
                            <span>View on Google Maps</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <PhoneCall size={20} color="#D4AF4A" style={{ flexShrink: 0, marginTop: 3 }} />
                  <div>
                    <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: 4 }}>
                      Official Calling Lines
                    </strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {phones.map((p, idx) => (
                        <a
                          key={`${p.raw}-${idx}`}
                          href={p.telHref}
                          style={{ color: 'var(--gold)', fontWeight: 700, fontSize: 15 }}
                        >
                          {p.display} —{' '}
                          <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                            {p.label}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <MessageCircle size={20} color="#25D366" style={{ flexShrink: 0, marginTop: 3 }} />
                  <div>
                    <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: 4 }}>
                      WhatsApp Recruitment Desks
                    </strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {whatsappLines.map((w, idx) => (
                        <a
                          key={w.raw + idx}
                          href={buildWhatsAppUrl(
                            'Hello LDR Fleet Management Team, I would like to connect regarding career opportunities or hiring support.',
                            w.raw,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#25D366', fontWeight: 700, fontSize: 15 }}
                        >
                          {w.display} —{' '}
                          <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                            {w.label}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <Mail size={20} color="#D4AF4A" style={{ flexShrink: 0 }} />
                  <a href={`mailto:${settings.email}`} style={{ color: '#FFFFFF', fontWeight: 700 }}>
                    {settings.email}
                  </a>
                </div>

                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <Globe size={20} color="#D4AF4A" style={{ flexShrink: 0 }} />
                  <span>
                    {SITE_CONFIG.websiteDisplay}
                    {primaryLegalTag ? ` • ${primaryLegalTag}` : ''}
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 6 }}>
                  <SendCvWhatsAppButton compact={true} />
                  <SendCvEmailButton compact={true} />
                  <WhatsAppDirectButton compact={true} variant="gold" label="Employer WhatsApp" />
                  <CallNowButton compact={true} />
                </div>
              </div>
            </div>

            {/* Right Interactive WhatsApp / Email CV & Inquiry Card */}
            <div className="ldr-panel" style={{ borderColor: 'var(--gold)' }}>
              <div style={{ display: 'flex', gap: 10, marginBottom: 22, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('candidate')}
                  style={{
                    flex: 1,
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: '1px solid',
                    borderColor: activeTab === 'candidate' ? '#25D366' : 'var(--border-navy)',
                    background:
                      activeTab === 'candidate'
                        ? 'rgba(37, 211, 102, 0.14)'
                        : 'rgba(16, 28, 48, 0.65)',
                    color: activeTab === 'candidate' ? '#25D366' : '#B8C2D6',
                    fontWeight: 800,
                    fontSize: 14,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                >
                  <Users size={16} /> Job Seeker (Send CV)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('general')}
                  style={{
                    flex: 1,
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: '1px solid',
                    borderColor: activeTab === 'general' ? 'var(--gold)' : 'var(--border-navy)',
                    background:
                      activeTab === 'general'
                        ? 'rgba(212, 175, 74, 0.16)'
                        : 'rgba(16, 28, 48, 0.65)',
                    color: activeTab === 'general' ? 'var(--gold)' : '#B8C2D6',
                    fontWeight: 800,
                    fontSize: 14,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                >
                  <Building2 size={16} /> Career Advice / General Inquiry
                </button>
              </div>

              {activeTab === 'candidate' ? (
                <QuickSendCvWidget defaultCity={initialCity} />
              ) : (
                <form
                  onSubmit={handleGeneralInquiry}
                  style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                >
                  <div>
                    <h3 style={{ fontSize: 24, marginBottom: 6 }}>
                      Student Career Advice, Inquiry &amp; Employer Form
                    </h3>
                    <p style={{ fontSize: 14.5, marginBottom: 0 }}>
                      Submit your career guidance request, student inquiry, or staffing requirement directly to our desk or connect via WhatsApp/Email.
                    </p>
                  </div>

                  <div>
                    <label className="ldr-label" htmlFor="inq-type">
                      Inquiry Category
                    </label>
                    <select
                      id="inq-type"
                      className="ldr-select"
                      value={inqType}
                      onChange={(e) => setInqType(e.target.value)}
                    >
                      <option value="Student / Career Advice & Guidance">
                        Student / Career Advice &amp; Guidance
                      </option>
                      <option value="Job Seeker Career Counseling">
                        Job Seeker Career Counseling
                      </option>
                      <option value="Employer Requirement">Employer Workforce Requirement</option>
                      <option value="Bulk Manpower Inquiry">Bulk Manpower Deployment</option>
                      <option value="Parking & Mobility Services">Parking Management &amp; Fleet Mobility</option>
                      <option value="Government Job Awareness Info">Government-Sector Job Info</option>
                      <option value="Verification / Anti-Fraud Report">Verification / Anti-Fraud Report</option>
                    </select>
                  </div>

                  <div>
                    <label className="ldr-label" htmlFor="inq-name">
                      Your Name / Company Name *
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      required
                      className="ldr-input"
                      placeholder="Enter name or organization"
                      value={inqName}
                      onChange={(e) => setInqName(e.target.value)}
                    />
                  </div>

                  <div className="ldr-form-row-2">
                    <div>
                      <label className="ldr-label" htmlFor="inq-phone">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        id="inq-phone"
                        type="tel"
                        required
                        className="ldr-input"
                        placeholder="10-digit contact number"
                        value={inqPhone}
                        onChange={(e) => setInqPhone(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="ldr-label" htmlFor="inq-city">
                        City / Location (Optional)
                      </label>
                      <input
                        id="inq-city"
                        type="text"
                        className="ldr-input"
                        placeholder="e.g., Delhi, Manesar, Noida"
                        value={inqCity}
                        onChange={(e) => setInqCity(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="ldr-label" htmlFor="inq-email">
                      Email Address (Optional)
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      className="ldr-input"
                      placeholder="yourname@email.com"
                      value={inqEmail}
                      onChange={(e) => setInqEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="ldr-label" htmlFor="inq-msg">
                      Career Question, Requirement or Message *
                    </label>
                    <textarea
                      id="inq-msg"
                      rows={4}
                      required
                      className="ldr-textarea"
                      placeholder="Share qualification, career advice question, role, city, or requirement details..."
                      value={inqMessage}
                      onChange={(e) => setInqMessage(e.target.value)}
                    />
                  </div>

                  {inqError && (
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
                      {inqError}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <button type="submit" className="ldr-pill-btn variant-whatsapp">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <Send size={15} />
                        <span>Send via WhatsApp</span>
                      </span>
                      <span className="ldr-pill-circle">
                        <MessageCircle size={17} />
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void submitInquiry('email')}
                      className="ldr-pill-btn variant-email is-compact"
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Mail size={14} />
                        <span>Send via Email</span>
                      </span>
                      <span className="ldr-pill-circle">
                        <Send size={13} />
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void submitInquiry('form')}
                      className="ldr-pill-btn variant-gold is-compact"
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <ClipboardCheck size={14} />
                        <span>Submit Request</span>
                      </span>
                    </button>
                    <CallNowButton compact={true} />
                  </div>

                  {waPreviewUrl && (
                    <div
                      role="status"
                      style={{
                        background: 'rgba(212, 175, 74, 0.14)',
                        border: '1px solid var(--gold)',
                        borderRadius: 10,
                        padding: '12px 14px',
                        fontSize: 13.5,
                      }}
                    >
                      Inquiry formatted!{' '}
                      {inqSavedNote && <span style={{ color: '#25D366' }}>{inqSavedNote} </span>}
                      <a
                        href={waPreviewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: 'var(--gold)', fontWeight: 800, textDecoration: 'underline' }}
                      >
                        Open WhatsApp Now →
                      </a>
                      {mailtoPreviewUrl && (
                        <>
                          {' • '}
                          <a
                            href={mailtoPreviewUrl}
                            style={{ color: '#93C5FD', fontWeight: 800, textDecoration: 'underline' }}
                          >
                            Open Email App →
                          </a>
                        </>
                      )}
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Dynamic Office Maps Switcher */}
          {activeBranch && activeMapUrls && (
            <div className="ldr-panel">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                  marginBottom: 18,
                }}
              >
                <div style={{ maxWidth: 680 }}>
                  <h2 style={{ fontSize: 24, marginBottom: 4 }}>
                    Our Office Locations ({branches.length})
                  </h2>
                  <p style={{ marginBottom: 6, fontSize: 14.5 }}>
                    <strong style={{ color: 'var(--gold)' }}>{activeBranch.title}:</strong>{' '}
                    {activeBranch.address}
                  </p>
                  <a
                    href={activeBranch.googleMapsUrl || activeMapUrls.directUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      color: 'var(--gold)',
                      fontSize: 13.5,
                      fontWeight: 700,
                      textDecoration: 'underline',
                    }}
                  >
                    <MapPin size={14} />
                    <span>Open Exact Location in Google Maps</span>
                    <ExternalLink size={13} />
                  </a>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {branches.map((branch) => {
                    const isSelected = branch.id === activeBranch.id;
                    return (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() => setSelectedBranchId(branch.id)}
                        className={`ldr-pill-btn is-compact ${
                          isSelected ? 'variant-gold' : 'variant-call'
                        }`}
                      >
                        <span>{branch.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <iframe
                key={`${activeBranch.id}-${activeMapUrls.embedUrl}`}
                title={activeBranch.title}
                src={activeMapUrls.embedUrl}
                className="ldr-map-frame"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
