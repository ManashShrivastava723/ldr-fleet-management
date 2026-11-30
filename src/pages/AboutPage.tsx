import { Award, CheckCircle2, Clock, ExternalLink, FileBadge2, MapPin, ShieldCheck, UserCheck } from 'lucide-react';
import {
  CallNowButton,
  PillRouteButton,
  SendCvEmailButton,
  SendCvWhatsAppButton,
} from '../components/ActionButtons';
import { DocumentViewerLink } from '../components/DocumentViewerLink';
import { PageBreadcrumb } from '../components/PageBreadcrumb';
import { SCREENING_PILLARS } from '../data/processAndQuality';
import { SITE_CONFIG, normalizeTelHref } from '../data/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';
import type { LegalDocCategory } from '../lib/adminBackend';

function LegalDocIcon({ category }: { category: LegalDocCategory }) {
  switch (category) {
    case 'Quality':
      return <Award size={18} color="#D4AF4A" />;
    case 'Tax':
      return <FileBadge2 size={18} color="#D4AF4A" />;
    case 'Labour':
      return <ShieldCheck size={18} color="#D4AF4A" />;
    default:
      return <CheckCircle2 size={18} color="#D4AF4A" />;
  }
}

export function AboutPage() {
  const { settings, media, branches, legalDocs } = useSiteSettings();
  return (
    <>
      <PageBreadcrumb
        title="About LDR Fleet Management"
        subtitle="Recruitment, employment support and workforce solutions across India."
        trail={[{ label: 'About Us' }]}
      />

      <section className="ldr-section">
        <div className="ldr-container">
          <div className="ldr-about-split" style={{ marginBottom: 60 }}>
            <div>
              <span className="ldr-eyebrow">Who We Are</span>
              <h2 className="ldr-section-title">
                Connecting Talent with Opportunities. Supporting Businesses with
                the Right Workforce.
              </h2>
              <div className="ldr-gold-rule" style={{ marginBottom: 18 }} />
              <p>
                {SITE_CONFIG.coverSummary} LDR Fleet Management is a recruitment
                and workforce solutions proprietorship focused on connecting job
                seekers with employment opportunities and helping businesses find
                suitable talent across India.
              </p>
              <p>
                We support recruitment across a wide range of private-sector
                industries, job categories and professional levels, alongside
                workforce mobility and parking management services, while sharing
                information and assistance for selected government-sector job
                opportunities subject to official recruitment requirements.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 22 }}>
                <SendCvWhatsAppButton label="Send CV to WhatsApp" />
                <SendCvEmailButton label="Send CV via Email" />
                <CallNowButton />
              </div>
            </div>

            <div className="ldr-about-media">
              <img
                src={media.aboutMain.url}
                alt={media.aboutMain.alt}
                className="ldr-about-img-main"
              />
              <img
                src={media.aboutSub.url}
                alt={media.aboutSub.alt}
                className="ldr-about-img-sub"
              />
              <div className="ldr-experience-box">
                <h3>ISO</h3>
                <p>9001:2015 Certified • GST &amp; MSME Registered Since 2021</p>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: 22,
              marginBottom: 48,
            }}
          >
            <div className="ldr-panel" style={{ borderLeft: '4px solid var(--gold)' }}>
              <h3 style={{ color: 'var(--gold)', fontSize: 20 }}>Our Mission</h3>
              <p style={{ marginBottom: 0 }}>
                To make recruitment more accessible and efficient by connecting
                people, skills and employment opportunities and supporting
                employers with talent sourcing and recruitment coordination.
              </p>
            </div>

            <div className="ldr-panel" style={{ borderLeft: '4px solid var(--gold)' }}>
              <h3 style={{ color: 'var(--gold)', fontSize: 20 }}>Our Vision</h3>
              <p style={{ marginBottom: 0 }}>
                To become a trusted nationwide recruitment and workforce
                solutions partner, connecting talent, employers and employment
                opportunities across India.
              </p>
            </div>

            <div className="ldr-panel" style={{ borderLeft: '4px solid var(--gold)' }}>
              <h3 style={{ color: 'var(--gold)', fontSize: 20 }}>Our Approach</h3>
              <p style={{ marginBottom: 0 }}>
                We focus on candidate outreach, screening, interview
                coordination, employer communication and recruitment
                support—helping candidates and businesses navigate recruitment
                steps with clarity.
              </p>
            </div>
          </div>

          {/* Official Statutory Credentials & Legal Documents */}
          {settings.sectionVisibility.legalDocuments && legalDocs.length > 0 && (
            <div
              className="ldr-panel"
              style={{ marginBottom: 48, borderColor: 'var(--gold-border)' }}
            >
              <div className="ldr-section-head" style={{ marginBottom: 22 }}>
                <span className="ldr-eyebrow">Official Compliance &amp; Registrations</span>
                <h2 className="ldr-section-title">
                  Statutory Credentials &amp; Quality Certification
                </h2>
                <div className="ldr-gold-rule" />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
                  gap: 16,
                }}
              >
                {legalDocs.map((docItem) => (
                  <div
                    key={docItem.id}
                    style={{
                      background: 'rgba(16, 28, 48, 0.72)',
                      border: '1px solid var(--border-navy)',
                      borderRadius: 12,
                      padding: 18,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <LegalDocIcon category={docItem.category} />
                      <h4 style={{ fontSize: 15.5, color: 'var(--gold)', marginBottom: 0 }}>
                        {docItem.title}
                      </h4>
                    </div>
                    <p style={{ fontSize: 13.5, marginBottom: 4, color: '#FFFFFF', fontWeight: 700 }}>
                      {docItem.registrationNumber}
                    </p>
                    {docItem.authority && (
                      <p style={{ fontSize: 12.5, marginBottom: 4, color: 'var(--text-muted)' }}>
                        {docItem.authority}
                      </p>
                    )}
                    <p style={{ fontSize: 13, marginBottom: docItem.documentUrl ? 8 : 0 }}>
                      {docItem.description}
                      {(docItem.validFrom || docItem.validUntil) &&
                        ` (${[docItem.validFrom, docItem.validUntil].filter(Boolean).join(' – ')})`}
                    </p>
                    {docItem.documentUrl && (
                      <DocumentViewerLink
                        url={docItem.documentUrl}
                        title={docItem.title}
                        label="View Document"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dedicated Registered Proprietor / Owner Information (Strictly Isolated From Hiring/Direct Contact) */}
          {settings.showOwnerInfo && (
            <div
              className="ldr-panel"
              style={{
                marginBottom: 48,
                borderColor: 'var(--gold-border)',
                borderLeft: '4px solid var(--gold)',
                background: 'rgba(16, 28, 48, 0.76)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <UserCheck size={20} color="#D4AF4A" />
                <h3 style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 0 }}>
                  Registered Proprietor / Owner Information
                </h3>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px 24px',
                  fontSize: 14.5,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  marginBottom: 8,
                }}
              >
                <span>
                  {settings.ownerRole}: {settings.ownerName}
                </span>
                <span>Trade Name: {SITE_CONFIG.registrations.tradeName}</span>
                {settings.ownerPhone && <span>Owner Office Line: {settings.ownerPhone}</span>}
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 0 }}>
                {SITE_CONFIG.ownerInfo.note}
              </p>
            </div>
          )}

          {settings.sectionVisibility.screeningQuality && (
            <div
              className="ldr-panel"
              style={{ marginBottom: 48, borderColor: 'var(--gold-border)' }}
            >
              <div className="ldr-section-head" style={{ marginBottom: 24 }}>
                <span className="ldr-eyebrow">Quality Framework</span>
                <h2 className="ldr-section-title">
                  Candidate Screening &amp; Quality Standards
                </h2>
                <div className="ldr-gold-rule" />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                  gap: 16,
                }}
              >
                {SCREENING_PILLARS.map((pillar) => (
                  <div
                    key={pillar.id}
                    style={{
                      background: 'rgba(16, 28, 48, 0.72)',
                      border: '1px solid var(--border-navy)',
                      borderRadius: 12,
                      padding: 18,
                      display: 'flex',
                      gap: 12,
                    }}
                  >
                    <CheckCircle2
                      size={20}
                      color="#D4AF4A"
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                    <div>
                      <h4 style={{ fontSize: 16, color: 'var(--gold)', marginBottom: 6 }}>
                        {pillar.title}
                      </h4>
                      <p style={{ fontSize: 14, marginBottom: 0 }}>
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {branches.length > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                gap: 22,
              }}
            >
              {branches.map((branch, idx) => (
                <div key={branch.id} className="ldr-panel">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    {branch.isHeadOffice ? (
                      <MapPin size={20} color="#D4AF4A" />
                    ) : (
                      <ShieldCheck size={20} color="#D4AF4A" />
                    )}
                    <h3 style={{ fontSize: 18, marginBottom: 0 }}>
                      {branch.badge || branch.title}
                    </h3>
                  </div>
                  <p style={{ fontSize: 14.5, marginBottom: 8 }}>{branch.address}</p>
                  {branch.details && (
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
                      {branch.details}
                    </p>
                  )}
                  {(branch.timings || branch.phone || branch.email) && (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '4px 12px',
                        fontSize: 12.5,
                        color: 'var(--text-muted)',
                        marginBottom: 14,
                      }}
                    >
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
                          {branch.phone}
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
                  )}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <PillRouteButton
                      to={idx === 0 ? '/contact' : '/services'}
                      label={idx === 0 ? 'Contact Office' : 'View Our 8 Solutions'}
                      compact={true}
                    />
                    {branch.googleMapsUrl && (
                      <a
                        href={branch.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ldr-pill-btn variant-call is-compact"
                      >
                        <span>Google Maps</span>
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
