import { Award, CheckCircle2, FileBadge2, MapPin, ShieldCheck } from 'lucide-react';
import {
  CallNowButton,
  PillRouteButton,
  SendCvEmailButton,
  SendCvWhatsAppButton,
} from '../components/ActionButtons';
import { PageBreadcrumb } from '../components/PageBreadcrumb';
import { SCREENING_PILLARS } from '../data/processAndQuality';
import { SITE_CONFIG } from '../data/siteConfig';

export function AboutPage() {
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
                src="/images/hero-team-meeting.jpg"
                alt="LDR Fleet Management Team Planning and Screening Consultation"
                className="ldr-about-img-main"
              />
              <img
                src="/images/hero-office-entrance.jpg"
                alt="LDR Fleet Management Corporate Entrance"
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

          {/* Official Statutory Credentials */}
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
              <div
                style={{
                  background: 'rgba(16, 28, 48, 0.72)',
                  border: '1px solid var(--border-navy)',
                  borderRadius: 12,
                  padding: 18,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <Award size={18} color="#D4AF4A" />
                  <h4 style={{ fontSize: 15.5, color: 'var(--gold)', marginBottom: 0 }}>
                    ISO 9001:2015 QMS
                  </h4>
                </div>
                <p style={{ fontSize: 13.5, marginBottom: 4, color: '#FFFFFF', fontWeight: 700 }}>
                  Cert. No: {SITE_CONFIG.registrations.isoCertificateNo}
                </p>
                <p style={{ fontSize: 13, marginBottom: 0 }}>
                  {SITE_CONFIG.registrations.isoScope} (Valid:{' '}
                  {SITE_CONFIG.registrations.isoIssueDate} –{' '}
                  {SITE_CONFIG.registrations.isoExpiryDate}).
                </p>
              </div>

              <div
                style={{
                  background: 'rgba(16, 28, 48, 0.72)',
                  border: '1px solid var(--border-navy)',
                  borderRadius: 12,
                  padding: 18,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <FileBadge2 size={18} color="#D4AF4A" />
                  <h4 style={{ fontSize: 15.5, color: 'var(--gold)', marginBottom: 0 }}>
                    GST Registration
                  </h4>
                </div>
                <p style={{ fontSize: 13.5, marginBottom: 4, color: '#FFFFFF', fontWeight: 700 }}>
                  GSTIN: {SITE_CONFIG.registrations.gstin}
                </p>
                <p style={{ fontSize: 13, marginBottom: 0 }}>
                  Form GST REG-06 • {SITE_CONFIG.registrations.tradeName} (
                  {SITE_CONFIG.registrations.constitution}:{' '}
                  {SITE_CONFIG.registrations.legalName}).
                </p>
              </div>

              <div
                style={{
                  background: 'rgba(16, 28, 48, 0.72)',
                  border: '1px solid var(--border-navy)',
                  borderRadius: 12,
                  padding: 18,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <ShieldCheck size={18} color="#D4AF4A" />
                  <h4 style={{ fontSize: 15.5, color: 'var(--gold)', marginBottom: 0 }}>
                    Delhi Dept. of Labour
                  </h4>
                </div>
                <p style={{ fontSize: 13.5, marginBottom: 4, color: '#FFFFFF', fontWeight: 700 }}>
                  Form C Reg. No: {SITE_CONFIG.registrations.labourCertificateNo}
                </p>
                <p style={{ fontSize: 13, marginBottom: 0 }}>
                  Delhi Shops &amp; Establishment Act • Nature:{' '}
                  {SITE_CONFIG.registrations.labourNatureOfBusiness}.
                </p>
              </div>

              <div
                style={{
                  background: 'rgba(16, 28, 48, 0.72)',
                  border: '1px solid var(--border-navy)',
                  borderRadius: 12,
                  padding: 18,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <CheckCircle2 size={18} color="#D4AF4A" />
                  <h4 style={{ fontSize: 15.5, color: 'var(--gold)', marginBottom: 0 }}>
                    MSME Udyam Registered
                  </h4>
                </div>
                <p style={{ fontSize: 13.5, marginBottom: 4, color: '#FFFFFF', fontWeight: 700 }}>
                  {SITE_CONFIG.registrations.udyamNumber}
                </p>
                <p style={{ fontSize: 13, marginBottom: 0 }}>
                  Incorporated {SITE_CONFIG.registrations.incorporatedOn} • Units:{' '}
                  {SITE_CONFIG.registrations.udyamUnits.join(' & ')}.
                </p>
              </div>
            </div>
          </div>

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

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: 22,
            }}
          >
            <div className="ldr-panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <MapPin size={20} color="#D4AF4A" />
                <h3 style={{ fontSize: 18, marginBottom: 0 }}>
                  {SITE_CONFIG.offices.headOffice.badge}
                </h3>
              </div>
              <p style={{ fontSize: 14.5, marginBottom: 14 }}>
                {SITE_CONFIG.offices.headOffice.address}
              </p>
              <PillRouteButton to="/contact" label="Contact Head Office" compact={true} />
            </div>

            <div className="ldr-panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <ShieldCheck size={20} color="#D4AF4A" />
                <h3 style={{ fontSize: 18, marginBottom: 0 }}>
                  {SITE_CONFIG.offices.branchOffice.badge}
                </h3>
              </div>
              <p style={{ fontSize: 14.5, marginBottom: 14 }}>
                {SITE_CONFIG.offices.branchOffice.address}
              </p>
              <PillRouteButton to="/services" label="View Our 8 Solutions" compact={true} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
