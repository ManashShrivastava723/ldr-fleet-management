import { Link, useParams } from 'react-router-dom';
import { Briefcase, CheckCircle2, ChevronRight, MapPin } from 'lucide-react';
import {
  CallNowButton,
  SendCvWhatsAppButton,
  WhatsAppDirectButton,
} from '../components/ActionButtons';
import { PageBreadcrumb } from '../components/PageBreadcrumb';
import { INDUSTRIES_LIST } from '../data/industries';
import { useJobOpenings } from '../hooks/useJobOpenings';

export function IndustriesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { jobs } = useJobOpenings();
  const activeIndustry =
    INDUSTRIES_LIST.find((ind) => ind.slug === slug) ?? INDUSTRIES_LIST[0];

  const matchingJobs = jobs.filter(
    (job) => job.industrySlug === activeIndustry.slug,
  );

  return (
    <>
      <PageBreadcrumb
        title={slug ? activeIndustry.name : 'Industries We Serve'}
        subtitle="Supporting 14 diverse industry verticals across India with structured recruitment, screening, and workforce deployment."
        trail={
          slug
            ? [{ label: 'Industries', to: '/industries' }, { label: activeIndustry.name }]
            : [{ label: 'Industries' }]
        }
      />

      <section className="ldr-section">
        <div className="ldr-container">
          <div
            className="ldr-responsive-sidebar-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) 340px',
              gap: 30,
              alignItems: 'start',
            }}
          >
            {/* Active Industry Rich Detail Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div className="ldr-panel" style={{ borderLeft: '4px solid var(--gold)' }}>
                <span className="ldr-eyebrow">Industry Specialization</span>
                <h2 style={{ fontSize: 30, marginBottom: 8 }}>
                  {activeIndustry.name}
                </h2>
                <p
                  style={{
                    color: 'var(--gold)',
                    fontWeight: 700,
                    fontSize: 15,
                    marginBottom: 16,
                  }}
                >
                  {activeIndustry.shortTag}
                </p>
                <p>{activeIndustry.overview}</p>
                <p>{activeIndustry.workforceApproach}</p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                    gap: 14,
                    margin: '22px 0',
                  }}
                >
                  <div
                    style={{
                      background: 'rgba(16, 28, 48, 0.72)',
                      border: '1px solid var(--border-navy)',
                      borderRadius: 10,
                      padding: 16,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        color: 'var(--gold)',
                        fontWeight: 700,
                        fontSize: 13.5,
                        marginBottom: 6,
                      }}
                    >
                      <Briefcase size={15} /> Typical Hiring Levels
                    </div>
                    <span style={{ fontSize: 14, color: '#FFFFFF' }}>
                      {activeIndustry.typicalLevels}
                    </span>
                  </div>

                  <div
                    style={{
                      background: 'rgba(16, 28, 48, 0.72)',
                      border: '1px solid var(--border-navy)',
                      borderRadius: 10,
                      padding: 16,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        color: 'var(--gold)',
                        fontWeight: 700,
                        fontSize: 13.5,
                        marginBottom: 6,
                      }}
                    >
                      <MapPin size={15} /> Key Hiring Hubs
                    </div>
                    <span style={{ fontSize: 14, color: '#FFFFFF' }}>
                      {activeIndustry.locations}
                    </span>
                  </div>
                </div>

                <h3 style={{ fontSize: 19, color: 'var(--gold)', marginBottom: 12 }}>
                  Key Roles We Source in {activeIndustry.name}
                </h3>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                    gap: 10,
                    marginBottom: 24,
                  }}
                >
                  {activeIndustry.keyRoles.map((role) => (
                    <div
                      key={role}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        background: 'rgba(16, 28, 48, 0.55)',
                        border: '1px solid var(--border-navy)',
                        borderRadius: 8,
                        padding: '10px 12px',
                        fontSize: 14,
                        color: '#FFFFFF',
                      }}
                    >
                      <CheckCircle2 size={16} color="#D4AF4A" style={{ flexShrink: 0 }} />
                      <span>{role}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  <SendCvWhatsAppButton
                    label={`Send CV for ${activeIndustry.name}`}
                    cvContext={{ industry: activeIndustry.name }}
                  />
                  <WhatsAppDirectButton
                    variant="gold"
                    label="Employer Staffing Desk"
                    message={`Hello LDR Fleet Management, we are hiring in the ${activeIndustry.name} sector. Please connect.`}
                  />
                  <CallNowButton />
                </div>
              </div>

              {matchingJobs.length > 0 && (
                <div className="ldr-panel">
                  <h3 style={{ fontSize: 20, marginBottom: 14 }}>
                    Current Openings in {activeIndustry.name}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {matchingJobs.map((job) => (
                      <div
                        key={job.id}
                        style={{
                          background: 'rgba(16, 28, 48, 0.72)',
                          border: '1px solid var(--border-navy)',
                          borderRadius: 10,
                          padding: 16,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: 12,
                        }}
                      >
                        <div>
                          <h4 style={{ fontSize: 17, marginBottom: 4 }}>
                            <Link to={`/job/${job.slug}`} style={{ color: '#FFFFFF' }}>
                              {job.title}
                            </Link>
                          </h4>
                          <span style={{ fontSize: 13.5, color: 'var(--gold)' }}>
                            {job.city} • {job.experience} • {job.salaryRange}
                          </span>
                        </div>
                        <SendCvWhatsAppButton
                          compact={true}
                          label="Send CV on WhatsApp"
                          cvContext={{
                            role: job.title,
                            city: job.city,
                            industry: job.sectorLabel,
                            jobId: job.id,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginBottom: 0 }}>
                Recruitment and staffing support is aligned with actual client
                requirements and available roles.
              </p>
            </div>

            {/* Right Sidebar: All 14 Industries */}
            <aside className="ldr-panel">
              <h3 style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 14 }}>
                All 14 Industries We Serve
              </h3>
              <ul className="ldr-sidebar-list">
                {INDUSTRIES_LIST.map((industry) => (
                  <li key={industry.id}>
                    <Link
                      to={`/industries/${industry.slug}`}
                      className={`ldr-sidebar-link ${
                        industry.slug === activeIndustry.slug ? 'active' : ''
                      }`}
                    >
                      <span>{industry.name}</span>
                      <ChevronRight size={15} />
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
