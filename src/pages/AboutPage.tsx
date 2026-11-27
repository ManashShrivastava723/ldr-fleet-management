import { CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import {
  CallNowButton,
  PillRouteButton,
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
                LDR Fleet Management is a recruitment and workforce solutions
                company focused on connecting job seekers with employment
                opportunities and helping businesses find suitable talent across
                India.
              </p>
              <p>
                We support recruitment across a wide range of private-sector
                industries, job categories and professional levels, while also
                sharing information and assistance for selected government-sector
                job opportunities, subject to official recruitment requirements.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 22 }}>
                <SendCvWhatsAppButton label="Send CV on WhatsApp" />
                <CallNowButton />
              </div>
            </div>

            <div className="ldr-about-media">
              <img
                src="/images/about-screening.jpg"
                alt="LDR Fleet Management Screening Consultation"
                className="ldr-about-img-main"
              />
              <img
                src="/images/about-onboarding.jpg"
                alt="LDR Fleet Management Onboarding Handshake"
                className="ldr-about-img-sub"
              />
              <div className="ldr-experience-box">
                <h3>24x7</h3>
                <p>WhatsApp CV Support &amp; Nationwide Hiring Reach</p>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: 22,
              marginBottom: 56,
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
