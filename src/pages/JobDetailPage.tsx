import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  PhoneCall,
  ShieldAlert,
} from 'lucide-react';
import {
  CallNowButton,
  PillRouteButton,
  SendCvWhatsAppButton,
} from '../components/ActionButtons';
import { PageBreadcrumb } from '../components/PageBreadcrumb';
import { QuickSendCvWidget } from '../components/QuickSendCvWidget';
import { SITE_CONFIG } from '../data/siteConfig';
import { useJobOpenings } from '../hooks/useJobOpenings';

export function JobDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { jobs, loading } = useJobOpenings();
  const job = jobs.find((item) => item.slug === slug);

  if (!job && loading) {
    return (
      <>
        <PageBreadcrumb
          title="Loading Opening..."
          trail={[{ label: 'Opening Jobs', to: '/opening-jobs' }, { label: 'Loading' }]}
        />
        <section className="ldr-section">
          <div className="ldr-container" style={{ textAlign: 'center', maxWidth: 640 }}>
            <p>Loading opening details...</p>
          </div>
        </section>
      </>
    );
  }

  if (!job) {
    return (
      <>
        <PageBreadcrumb
          title="Opening Not Found"
          trail={[{ label: 'Opening Jobs', to: '/opening-jobs' }, { label: 'Not Found' }]}
        />
        <section className="ldr-section">
          <div className="ldr-container" style={{ textAlign: 'center', maxWidth: 640 }}>
            <h2>This vacancy slug is unavailable or closed.</h2>
            <p>
              Browse all current openings or send your CV directly on WhatsApp so
              our recruitment coordinators can match you with active openings.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <PillRouteButton to="/opening-jobs" label="View All Openings" />
              <SendCvWhatsAppButton label="Send CV to WhatsApp" />
            </div>
          </div>
        </section>
      </>
    );
  }

  const relatedJobs = jobs.filter(
    (other) =>
      other.id !== job.id &&
      (other.industrySlug === job.industrySlug || other.state === job.state),
  ).slice(0, 3);

  const mapQuery = encodeURIComponent(job.city);

  return (
    <>
      <PageBreadcrumb
        title={job.title}
        subtitle={`${job.sectorLabel} • ${job.city} • Ref: ${job.id}`}
        trail={[
          { label: 'Opening Jobs', to: '/opening-jobs' },
          { label: job.title },
        ]}
      />

      <section className="ldr-section">
        <div className="ldr-container">
          <div style={{ marginBottom: 20 }}>
            <Link
              to="/opening-jobs"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                color: 'var(--gold)',
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              <ArrowLeft size={15} /> Back to All Openings
            </Link>
          </div>

          <div
            className="ldr-responsive-sidebar-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) 390px',
              gap: 30,
              alignItems: 'start',
            }}
          >
            {/* Main Job Info Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div className="ldr-panel" style={{ borderTop: '4px solid var(--gold)' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                    marginBottom: 16,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {job.isNew && <span className="ldr-badge-new">NEW</span>}
                    <span className="ldr-badge-type">{job.jobType}</span>
                  </div>
                  <span style={{ color: 'var(--gold)', fontWeight: 800 }}>
                    {job.salaryRange}
                  </span>
                </div>

                <h2 style={{ fontSize: 28, marginBottom: 8 }}>{job.title}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
                  <strong style={{ color: '#FFFFFF' }}>{job.companyDisplay}</strong> —{' '}
                  {job.city} ({job.state})
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
                  <SendCvWhatsAppButton
                    label="Send CV to WhatsApp"
                    cvContext={{
                      role: job.title,
                      city: job.city,
                      industry: job.sectorLabel,
                      jobId: job.id,
                    }}
                  />
                  <CallNowButton />
                </div>
              </div>

              <div className="ldr-panel">
                <h3 style={{ color: 'var(--gold)', fontSize: 20, marginBottom: 12 }}>
                  Role Overview
                </h3>
                <p>{job.overview}</p>

                <h3 style={{ color: 'var(--gold)', fontSize: 20, margin: '24px 0 12px' }}>
                  Key Responsibilities
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {job.responsibilities.map((resp) => (
                    <div
                      key={resp}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}
                    >
                      <CheckCircle2
                        size={18}
                        color="#D4AF4A"
                        style={{ flexShrink: 0, marginTop: 3 }}
                      />
                      <span>{resp}</span>
                    </div>
                  ))}
                </div>

                <h3 style={{ color: 'var(--gold)', fontSize: 20, margin: '24px 0 12px' }}>
                  Eligibility &amp; Candidate Requirements
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {job.requirements.map((req) => (
                    <div
                      key={req}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}
                    >
                      <CheckCircle2
                        size={18}
                        color="#25D366"
                        style={{ flexShrink: 0, marginTop: 3 }}
                      />
                      <span>{req}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="ldr-panel"
                style={{
                  borderColor: 'var(--gold-border)',
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                }}
              >
                <ShieldAlert size={20} color="#D4AF4A" style={{ flexShrink: 0, marginTop: 3 }} />
                <div style={{ fontSize: 13.5 }}>
                  <strong style={{ color: 'var(--gold)', display: 'block', marginBottom: 4 }}>
                    Recruitment Transparency Notice
                  </strong>
                  <span>
                    {SITE_CONFIG.govDisclaimer} Please verify interview and
                    joining communications strictly via{' '}
                    <Link
                      to="/anti-fraud-notice"
                      style={{ color: 'var(--gold)', textDecoration: 'underline' }}
                    >
                      official LDR Fleet Management channels
                    </Link>
                    .
                  </span>
                </div>
              </div>

              {relatedJobs.length > 0 && (
                <div>
                  <h3 style={{ fontSize: 22, marginBottom: 16 }}>
                    Related Openings
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {relatedJobs.map((rel) => (
                      <div key={rel.id} className="ldr-job-card" style={{ padding: 18 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 12,
                            flexWrap: 'wrap',
                          }}
                        >
                          <div>
                            <h4 style={{ fontSize: 17, marginBottom: 4 }}>
                              <Link to={`/job/${rel.slug}`} style={{ color: '#FFFFFF' }}>
                                {rel.title}
                              </Link>
                            </h4>
                            <span style={{ fontSize: 13, color: 'var(--gold)' }}>
                              {rel.city} • {rel.experience}
                            </span>
                          </div>
                          <SendCvWhatsAppButton
                            compact={true}
                            label="Send CV to WhatsApp"
                            cvContext={{
                              role: rel.title,
                              city: rel.city,
                              industry: rel.sectorLabel,
                              jobId: rel.id,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Sidebar: WhatsApp CV Apply + Job Summary + Map */}
            <aside style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div
                className="ldr-panel"
                style={{
                  borderColor: 'var(--wa-green)',
                  borderTop: '4px solid var(--wa-green)',
                }}
              >
                <QuickSendCvWidget
                  key={job.id}
                  compact={true}
                  defaultRole={job.title}
                  defaultIndustry={job.sectorLabel}
                  defaultCity={job.city}
                  jobId={job.id}
                  heading={`Apply for ${job.title}`}
                  subheading="Complete your details and redirect straight to WhatsApp with this job reference pre-filled."
                />
              </div>

              <div className="ldr-panel">
                <h3 style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 14 }}>
                  Job Detail Summary
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-navy)', paddingBottom: 8 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Job ID</span>
                    <strong style={{ color: '#FFFFFF' }}>{job.id}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-navy)', paddingBottom: 8 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Location</span>
                    <strong style={{ color: '#FFFFFF', textAlign: 'right' }}>{job.city}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-navy)', paddingBottom: 8 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Sector</span>
                    <strong style={{ color: 'var(--gold)', textAlign: 'right' }}>{job.sectorLabel}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-navy)', paddingBottom: 8 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Job Type</span>
                    <strong style={{ color: '#FFFFFF' }}>{job.jobType}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-navy)', paddingBottom: 8 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Vacancies</span>
                    <strong style={{ color: '#FFFFFF' }}>{job.vacancies}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-navy)', paddingBottom: 8 }}>
                    <span style={{ color: 'var(--text-muted)' }}>Experience</span>
                    <strong style={{ color: '#FFFFFF' }}>{job.experience}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Qualification</span>
                    <strong style={{ color: '#FFFFFF', textAlign: 'right' }}>{job.eligibilityType}</strong>
                  </div>
                </div>
              </div>

              <div className="ldr-panel">
                <h3
                  style={{
                    fontSize: 18,
                    color: 'var(--gold)',
                    marginBottom: 12,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <MapPin size={18} /> Location Map
                </h3>
                <iframe
                  title={`Map of ${job.city}`}
                  src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
                  style={{
                    width: '100%',
                    height: 220,
                    border: 0,
                    borderRadius: 10,
                  }}
                  loading="lazy"
                />
                <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5 }}>
                  <PhoneCall size={15} color="#D4AF4A" />
                  <a href={SITE_CONFIG.primaryCallHref} style={{ color: '#FFFFFF', fontWeight: 700 }}>
                    HR Helpline: {SITE_CONFIG.primaryCallDisplay}
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
