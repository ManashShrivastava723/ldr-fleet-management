import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import {
  CallNowButton,
  SendCvEmailButton,
  SendCvWhatsAppButton,
  WhatsAppDirectButton,
} from '../components/ActionButtons';
import { PageBreadcrumb } from '../components/PageBreadcrumb';
import { SERVICES_LIST } from '../data/services';

export function ServicesPage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [hash]);

  return (
    <>
      <PageBreadcrumb
        title="Recruitment & Employment Solutions"
        subtitle="ISO 9001:2015 certified recruitment support, manpower supply & workforce mobility solutions for employers and job seekers."
        trail={[{ label: 'Services' }]}
      />

      <section className="ldr-section">
        <div className="ldr-container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) 330px',
              gap: 30,
              alignItems: 'start',
            }}
            className="ldr-responsive-sidebar-grid"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
              {SERVICES_LIST.map((service, index) => (
                <article
                  key={service.id}
                  id={service.slug}
                  className="ldr-panel"
                  style={{
                    borderLeft: '4px solid var(--gold)',
                    scrollMarginTop: 100,
                  }}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: 12,
                      fontWeight: 800,
                      color: 'var(--gold)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      marginBottom: 6,
                    }}
                  >
                    Solution 0{index + 1}
                  </span>
                  <h2 style={{ fontSize: 24, marginBottom: 10 }}>
                    {service.title}
                  </h2>
                  <p style={{ color: '#FFFFFF', fontWeight: 600 }}>
                    {service.fullIntro}
                  </p>
                  <p>{service.fullDetail}</p>

                  <div
                    style={{
                      background: 'rgba(16, 28, 48, 0.72)',
                      border: '1px solid var(--border-navy)',
                      borderRadius: 10,
                      padding: 16,
                      marginBottom: 18,
                    }}
                  >
                    <p
                      style={{
                        fontSize: 13.5,
                        color: 'var(--gold)',
                        fontWeight: 700,
                        marginBottom: 10,
                      }}
                    >
                      Ideal For: {service.idealFor}
                    </p>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                        gap: 8,
                      }}
                    >
                      {service.deliverables.map((del) => (
                        <div
                          key={del}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            fontSize: 13.5,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          <CheckCircle2 size={15} color="#D4AF4A" style={{ flexShrink: 0 }} />
                          <span>{del}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <SendCvWhatsAppButton
                      compact={true}
                      label="Send CV to WhatsApp"
                      cvContext={{ role: service.title }}
                    />
                    <SendCvEmailButton
                      compact={true}
                      label="Send CV via Email"
                      cvContext={{ role: service.title }}
                    />
                    <WhatsAppDirectButton
                      compact={true}
                      variant="gold"
                      label="Employer Inquiry"
                      message={`Hello LDR Fleet Management, we need support for ${service.title}. Please connect.`}
                    />
                    <CallNowButton compact={true} />
                  </div>
                </article>
              ))}
            </div>

            <aside className="ldr-sticky-aside">
              <div className="ldr-panel">
                <h3 style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 14 }}>
                  All 8 Solutions
                </h3>
                <ul className="ldr-sidebar-list">
                  {SERVICES_LIST.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.slug}`} className="ldr-sidebar-link">
                        <span>{s.title}</span>
                        <ChevronRight size={15} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="ldr-panel"
                style={{
                  borderColor: 'var(--gold)',
                  background: 'linear-gradient(155deg, #18284A 0%, #0B1424 100%)',
                }}
              >
                <h3 style={{ fontSize: 18, marginBottom: 8 }}>
                  Ready to Apply or Hire?
                </h3>
                <p style={{ fontSize: 14 }}>
                  Submit your CV directly via WhatsApp or Email, or call our
                  headquarters &amp; regional recruitment coordinators.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <SendCvWhatsAppButton compact={true} />
                  <SendCvEmailButton compact={true} />
                  <CallNowButton compact={true} />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
