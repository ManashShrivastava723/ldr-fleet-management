import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Building2,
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
  hasValidPhoneDigits,
  isNonBlank,
} from '../data/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { saveContactInquiry } from '../lib/ldrBackend';

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialCity = searchParams.get('city') ?? '';
  const { settings, media, phones, buildRawWhatsAppUrl } = useSiteSettings();

  const [activeTab, setActiveTab] = useState<'candidate' | 'general'>('candidate');
  const [mapBranch, setMapBranch] = useState<'head' | 'branch'>('head');

  const [inqName, setInqName] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqType, setInqType] = useState('Employer Requirement');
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
      `Message: ${inqMessage.trim() || '-'}`,
    ].join('\n');
    return `mailto:${settings.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  }

  function handleGeneralInquiry(e: FormEvent) {
    e.preventDefault();
    setInqError('');
    setInqSavedNote('');

    if (!isNonBlank(inqName, 2)) {
      setInqError('Please enter your name or company name.');
      return;
    }
    if (!hasValidPhoneDigits(inqPhone)) {
      setInqError('Please enter a valid 10-digit phone or WhatsApp number.');
      return;
    }
    if (!isNonBlank(inqMessage, 4)) {
      setInqError('Please describe your requirement or message.');
      return;
    }

    const text = [
      'Hello LDR Fleet Management Team,',
      `Inquiry Type: ${inqType}`,
      `Name: ${inqName.trim()}`,
      `Phone: ${inqPhone.trim()}`,
      `Message: ${inqMessage.trim()}`,
    ].join('\n');
    const url = buildRawWhatsAppUrl(text);
    setWaPreviewUrl(url);
    setMailtoPreviewUrl(buildInquiryMailto());
    window.open(url, '_blank', 'noopener,noreferrer');

    void saveContactInquiry({
      inquiryType: inqType,
      name: inqName.trim(),
      phone: inqPhone.trim(),
      message: inqMessage.trim(),
    }).then((res) => {
      if (res.saved) {
        setInqSavedNote('Inquiry logged in LDR Firebase portal.');
      }
    });
  }

  const activeOffice =
    mapBranch === 'head'
      ? SITE_CONFIG.offices.headOffice
      : SITE_CONFIG.offices.branchOffice;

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

                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <MapPin size={20} color="#D4AF4A" style={{ flexShrink: 0, marginTop: 3 }} />
                  <div>
                    <strong style={{ color: '#FFFFFF', display: 'block' }}>
                      {SITE_CONFIG.offices.headOffice.badge}
                    </strong>
                    <span>{settings.headOfficeAddress}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <Building2 size={20} color="#D4AF4A" style={{ flexShrink: 0, marginTop: 3 }} />
                  <div>
                    <strong style={{ color: '#FFFFFF', display: 'block' }}>
                      {SITE_CONFIG.offices.branchOffice.badge}
                    </strong>
                    <span>{settings.branchOfficeAddress}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <PhoneCall size={20} color="#D4AF4A" style={{ flexShrink: 0, marginTop: 3 }} />
                  <div>
                    <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: 4 }}>
                      Official Telephone, WhatsApp &amp; Helplines
                    </strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {phones.map((p) => (
                        <a
                          key={p.raw + p.display}
                          href={p.telHref}
                          style={{ color: 'var(--gold)', fontWeight: 700, fontSize: 15 }}
                        >
                          {p.display} — <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{p.label}</span>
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
                    {SITE_CONFIG.websiteDisplay} • GSTIN: {SITE_CONFIG.registrations.gstin}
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
                  <Building2 size={16} /> Employer / General Inquiry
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
                      Connect via WhatsApp, Email or Call
                    </h3>
                    <p style={{ fontSize: 14.5, marginBottom: 0 }}>
                      Submit your hiring requirement or general message to open
                      an immediate structured conversation with our desk.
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
                    <label className="ldr-label" htmlFor="inq-msg">
                      Requirement or Message *
                    </label>
                    <textarea
                      id="inq-msg"
                      rows={4}
                      required
                      className="ldr-textarea"
                      placeholder="Share roles, city, headcount, or query details..."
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
                    <a href={buildInquiryMailto()} className="ldr-pill-btn variant-email is-compact">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Mail size={14} />
                        <span>Send via Email</span>
                      </span>
                      <span className="ldr-pill-circle">
                        <Send size={13} />
                      </span>
                    </a>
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

          {/* Office Maps Switcher */}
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
              <div>
                <h2 style={{ fontSize: 24, marginBottom: 4 }}>
                  Our Office Locations
                </h2>
                <p style={{ marginBottom: 0, fontSize: 14.5 }}>
                  {mapBranch === 'head' ? settings.headOfficeAddress : settings.branchOfficeAddress}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setMapBranch('head')}
                  className={`ldr-pill-btn is-compact ${
                    mapBranch === 'head' ? 'variant-gold' : 'variant-call'
                  }`}
                >
                  <span>North Delhi Head Office</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMapBranch('branch')}
                  className={`ldr-pill-btn is-compact ${
                    mapBranch === 'branch' ? 'variant-gold' : 'variant-call'
                  }`}
                >
                  <span>Manesar Branch Office</span>
                </button>
              </div>
            </div>

            <iframe
              title={activeOffice.title}
              src={activeOffice.mapEmbedUrl}
              className="ldr-map-frame"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </>
  );
}
