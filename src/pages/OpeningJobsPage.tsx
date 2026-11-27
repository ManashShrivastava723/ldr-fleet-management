import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Filter, PhoneCall, Search, X } from 'lucide-react';
import { SendCvWhatsAppButton } from '../components/ActionButtons';
import { PageBreadcrumb } from '../components/PageBreadcrumb';
import { SITE_CONFIG } from '../data/siteConfig';
import { useJobOpenings } from '../hooks/useJobOpenings';

export function OpeningJobsPage() {
  const { jobs } = useJobOpenings();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('q') ?? '');
  const [selectedSector, setSelectedSector] = useState(() => searchParams.get('sector') ?? 'All');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState(() => searchParams.get('city') ?? 'All');

  useEffect(() => {
    const q = searchParams.get('q');
    const sec = searchParams.get('sector');
    const cty = searchParams.get('city');
    if (q !== null) setSearchTerm(q);
    if (sec !== null) setSelectedSector(sec);
    if (cty !== null) setSelectedCity(cty);
  }, [searchParams]);

  const sectors = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.sectorLabel))),
    [jobs],
  );

  const jobTypes = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.jobType))),
    [jobs],
  );

  const cities = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.city))),
    [jobs],
  );

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedSector('All');
    setSelectedTypes([]);
    setSelectedCity('All');
    setSearchParams({});
  };

  const filteredJobs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return jobs.filter((job) => {
      if (selectedSector !== 'All' && job.sectorLabel !== selectedSector) {
        return false;
      }
      if (selectedCity !== 'All' && job.city !== selectedCity) {
        return false;
      }
      if (selectedTypes.length > 0 && !selectedTypes.includes(job.jobType)) {
        return false;
      }
      if (q) {
        const hay =
          `${job.title} ${job.sectorLabel} ${job.city} ${job.shortSummary} ${job.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, searchTerm, selectedSector, selectedTypes, selectedCity]);

  return (
    <>
      <PageBreadcrumb
        title="Current Job Openings"
        subtitle="Explore verified private-sector mandates and selected government-sector information across India. Send your CV directly on WhatsApp."
        trail={[{ label: 'Opening Jobs' }]}
      />

      <section className="ldr-section">
        <div className="ldr-container">
          <div
            className="ldr-responsive-left-sidebar-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '300px minmax(0, 1fr)',
              gap: 28,
              alignItems: 'start',
            }}
          >
            {/* Left Filter Sidebar */}
            <aside className="ldr-panel" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    fontWeight: 800,
                    color: 'var(--gold)',
                    fontSize: 16,
                  }}
                >
                  <Filter size={17} /> Filter Openings
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <X size={13} /> Clear
                </button>
              </div>

              <div>
                <label className="ldr-label" htmlFor="job-search">
                  Search Keyword
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="job-search"
                    type="text"
                    className="ldr-input"
                    placeholder="Role, driver, engineer, city..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ paddingLeft: 36 }}
                  />
                  <Search
                    size={16}
                    color="#8FA0BF"
                    style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }}
                  />
                </div>
              </div>

              <div>
                <label className="ldr-label" htmlFor="job-sector">
                  Industry / Sector
                </label>
                <select
                  id="job-sector"
                  className="ldr-select"
                  value={selectedSector}
                  onChange={(e) => setSelectedSector(e.target.value)}
                >
                  <option value="All">All Sectors ({jobs.length})</option>
                  {sectors.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="ldr-label" htmlFor="job-city">
                  Location / Hub
                </label>
                <select
                  id="job-city"
                  className="ldr-select"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  <option value="All">All Cities</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="ldr-label">Jobs By Type</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {jobTypes.map((type) => {
                    const count = jobs.filter((j) => j.jobType === type).length;
                    return (
                      <label
                        key={type}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: 13.5,
                          cursor: 'pointer',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <input
                            type="checkbox"
                            checked={selectedTypes.includes(type)}
                            onChange={() => toggleType(type)}
                            style={{ accentColor: '#D4AF4A' }}
                          />
                          <span>{type}</span>
                        </span>
                        <span
                          style={{
                            background: 'rgba(16, 28, 48, 0.85)',
                            padding: '2px 8px',
                            borderRadius: 999,
                            fontSize: 12,
                            color: 'var(--gold)',
                            fontWeight: 700,
                          }}
                        >
                          {count}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border-navy)',
                  paddingTop: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <p style={{ fontSize: 13.5, marginBottom: 4 }}>
                  Want recruiters to match your profile automatically?
                </p>
                <SendCvWhatsAppButton compact={true} label="Send CV on WhatsApp" />
              </div>
            </aside>

            {/* Jobs Feed */}
            <div>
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
                <p style={{ marginBottom: 0, fontSize: 15 }}>
                  Showing <strong style={{ color: '#FFFFFF' }}>{filteredJobs.length}</strong> of{' '}
                  {jobs.length} active opportunities
                </p>
                <a
                  href={SITE_CONFIG.primaryCallHref}
                  style={{ color: 'var(--gold)', fontWeight: 700, fontSize: 14 }}
                >
                  Need immediate job guidance? Call {SITE_CONFIG.primaryCallDisplay}
                </a>
              </div>

              {filteredJobs.length === 0 ? (
                <div className="ldr-panel" style={{ textAlign: 'center', padding: 44 }}>
                  <h3 style={{ marginBottom: 10 }}>No openings matched your filters</h3>
                  <p style={{ marginBottom: 20 }}>
                    Don&apos;t worry — new mandates arrive daily across all 14 sectors.
                    Send your CV directly on WhatsApp and our team will reach out when a match opens.
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="ldr-pill-btn variant-gold"
                      onClick={resetFilters}
                    >
                      <span>Reset All Filters</span>
                      <span className="ldr-pill-circle">
                        <X size={16} />
                      </span>
                    </button>
                    <SendCvWhatsAppButton label="Send CV on WhatsApp" />
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  {filteredJobs.map((job) => (
                    <article key={job.id} className="ldr-job-card">
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: 16,
                          flexWrap: 'wrap',
                        }}
                      >
                        <div style={{ flex: '1 1 360px' }}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              flexWrap: 'wrap',
                              marginBottom: 8,
                            }}
                          >
                            {job.isNew && <span className="ldr-badge-new">NEW</span>}
                            <span className="ldr-badge-type">{job.jobType}</span>
                            <span style={{ fontSize: 12.5, color: 'var(--text-muted)', fontWeight: 700 }}>
                              Ref: {job.id}
                            </span>
                          </div>
                          <h2 style={{ fontSize: 22, marginBottom: 6 }}>
                            <Link to={`/job/${job.slug}`} style={{ color: '#FFFFFF' }}>
                              {job.title}
                            </Link>
                          </h2>
                          <div
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: '6px 14px',
                              fontSize: 13.5,
                              color: 'var(--gold)',
                              fontWeight: 600,
                              marginBottom: 10,
                            }}
                          >
                            <span>{job.sectorLabel}</span>
                            <span>•</span>
                            <span>{job.city}</span>
                            <span>•</span>
                            <span>Exp: {job.experience}</span>
                            <span>•</span>
                            <span>Vacancies: {job.vacancies}</span>
                          </div>
                          <p style={{ fontSize: 14.5, marginBottom: 0 }}>
                            {job.shortSummary}
                          </p>
                        </div>

                        <div className="ldr-job-list-actions">
                          <span style={{ fontSize: 14, fontWeight: 800, color: '#FFFFFF' }}>
                            {job.salaryRange}
                          </span>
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
                          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            <a
                              href={SITE_CONFIG.primaryCallHref}
                              className="ldr-pill-btn variant-call is-compact"
                            >
                              <span>Call HR</span>
                              <span className="ldr-pill-circle">
                                <PhoneCall size={13} />
                              </span>
                            </a>
                            <Link
                              to={`/job/${job.slug}`}
                              className="ldr-link-arrow"
                              style={{ color: 'var(--gold)' }}
                            >
                              <span>Details</span>
                              <ArrowRight size={14} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
