import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BellRing,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Cpu,
  FileBadge2,
  FileCheck2,
  GraduationCap,
  IndianRupee,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  PhoneCall,
  Send,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import {
  CallNowButton,
  PillRouteButton,
  SendCvEmailButton,
  SendCvWhatsAppButton,
  WhatsAppDirectButton,
} from '../components/ActionButtons';
import { CircularGauge } from '../components/CircularGauge';
import { DocumentViewerLink } from '../components/DocumentViewerLink';
import { QuickSendCvWidget } from '../components/QuickSendCvWidget';
import {
  NATIONWIDE_PILLARS,
  PROCESS_VARIATION_NOTE,
  RECRUITMENT_PROCESS_STEPS,
  SCREENING_PILLARS,
} from '../data/processAndQuality';
import { SERVICES_LIST, type ServiceItem } from '../data/services';
import {
  SITE_CONFIG,
  buildWhatsAppUrl,
  hasValidPhoneDigits,
  isNonBlank,
  normalizeTelHref,
  normalizeWhatsAppDigits,
} from '../data/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { saveEmployerMandate } from '../lib/ldrBackend';
import {
  DEFAULT_HERO_SLIDES,
  fetchActiveJobPostings,
  fetchActiveNotices,
  fetchActiveHeroSlides,
  type AdminNotice,
  type HeroSlide,
  type JobPosting,
  type LegalDocCategory,
} from '../lib/adminBackend';

function LegalDocIcon({ category }: { category: LegalDocCategory }) {
  switch (category) {
    case 'Quality':
      return <Award size={22} color="#D4AF4A" />;
    case 'Tax':
      return <FileBadge2 size={22} color="#D4AF4A" />;
    case 'Labour':
      return <ShieldCheck size={22} color="#D4AF4A" />;
    default:
      return <Building2 size={22} color="#D4AF4A" />;
  }
}

function ServiceIcon({ name }: { name: ServiceItem['iconName'] }) {
  switch (name) {
    case 'Briefcase':
      return <Briefcase size={26} />;
    case 'MapPin':
      return <MapPin size={26} />;
    case 'Users':
      return <Users size={26} />;
    case 'Wrench':
      return <Wrench size={26} />;
    case 'Cpu':
      return <Cpu size={26} />;
    case 'Landmark':
      return <Landmark size={26} />;
    case 'ClipboardCheck':
      return <ClipboardCheck size={26} />;
    case 'FileCheck2':
      return <FileCheck2 size={26} />;
  }
}

export function HomePage() {
  const {
    settings,
    media,
    branches,
    policies,
    legalDocs,
    sectors,
    primaryCallHref,
    phones,
    buildCvWhatsAppUrl,
    buildCvMailtoUrl,
    buildEmployerWaUrl,
    buildEmployerMailUrl,
    buildGeneralWaUrl,
  } = useSiteSettings();

  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(DEFAULT_HERO_SLIDES);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [notices, setNotices] = useState<AdminNotice[]>([]);
  const [activeJobs, setActiveJobs] = useState<JobPosting[]>([]);
  const [jobIndustryFilter, setJobIndustryFilter] = useState('ALL');

  // Load dynamic hero slides, notices, and active job postings from Firestore
  useEffect(() => {
    void fetchActiveHeroSlides().then((slides) => {
      setHeroSlides(slides);
      setActiveSlide(0);
    });
    void fetchActiveJobPostings().then(setActiveJobs);
  }, []);

  useEffect(() => {
    void fetchActiveNotices(settings).then(setNotices);
  }, [settings]);

  // Quick Employer Mandate-to-WhatsApp state
  const [empCompany, setEmpCompany] = useState('');
  const [empName, setEmpName] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empCity, setEmpCity] = useState('');
  const [empSector, setEmpSector] = useState('');
  const [empHeadcount, setEmpHeadcount] = useState('');
  const [empError, setEmpError] = useState('');
  const [empWaLink, setEmpWaLink] = useState('');
  const [empMailLink, setEmpMailLink] = useState('');
  const [empSavedNote, setEmpSavedNote] = useState('');

  useEffect(() => {
    if (isHeroPaused || heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, settings.slideIntervalMs || 5500);
    return () => window.clearInterval(timer);
  }, [isHeroPaused, heroSlides.length, settings.slideIntervalMs]);

  const jobIndustries = useMemo(() => {
    const unique = Array.from(new Set(activeJobs.map((j) => j.industry).filter(Boolean)));
    return unique;
  }, [activeJobs]);

  const displayedJobs = useMemo(() => {
    if (jobIndustryFilter === 'ALL') return activeJobs;
    return activeJobs.filter((j) => j.industry === jobIndustryFilter);
  }, [activeJobs, jobIndustryFilter]);

  async function submitEmployerMandate(channel: 'whatsapp' | 'email') {
    setEmpError('');
    setEmpSavedNote('');

    if (!isNonBlank(empCompany, 2)) {
      setEmpError('Please enter your company or organization name.');
      return;
    }
    if (!isNonBlank(empName, 2)) {
      setEmpError('Please enter the authorized contact person name.');
      return;
    }
    if (!hasValidPhoneDigits(empPhone)) {
      setEmpError('Please enter a valid 10-digit official phone or mobile number.');
      return;
    }
    if (!isNonBlank(empCity, 2)) {
      setEmpError('Please enter your work location or city.');
      return;
    }

    const mandateInput = {
      companyName: empCompany.trim(),
      contactName: empName.trim(),
      phone: empPhone.trim(),
      city: empCity.trim(),
      sector: empSector || undefined,
      headcount: empHeadcount.trim() || undefined,
      source: `home-employer-desk-${channel}`,
    };

    const url = buildEmployerWaUrl(mandateInput);
    const mailUrl = buildEmployerMailUrl(mandateInput);
    setEmpWaLink(url);
    setEmpMailLink(mailUrl);

    if (channel === 'whatsapp') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }

    const res = await saveEmployerMandate(mandateInput, channel);
    if (res.saved) {
      setEmpSavedNote('Mandate also saved to LDR Employer Portal & Admin Leads.');
    }

    if (channel === 'email') {
      window.location.href = mailUrl;
    }
  }

  function handleEmployerSubmit(e: FormEvent) {
    e.preventDefault();
    void submitEmployerMandate('whatsapp');
  }

  const safeActiveSlide = heroSlides.length > 0 ? activeSlide % heroSlides.length : 0;
  const vis = settings.sectionVisibility;
  const branchHubSummary =
    branches.length > 0
      ? branches.map((b) => b.city || b.title).join(' • ')
      : 'Burari (North Delhi) & Regional Branch Desks';

  return (
    <>
      {/* 1A. FULL-WIDTH TOP AUTO-SLIDESHOW HERO (NO BORDER, NO PHOTO COUNTER) */}
      {vis.heroSlideshow && heroSlides.length > 0 && (
        <section
          className="ldr-hero-slideshow"
          aria-label="LDR Fleet Management Showcase"
          aria-roledescription="carousel"
          onMouseEnter={() => setIsHeroPaused(true)}
          onMouseLeave={() => setIsHeroPaused(false)}
        >
          {heroSlides.map((slide, idx) => (
            <div
              key={slide.id}
              className={`ldr-hero-banner-slide ${safeActiveSlide === idx ? 'is-active' : ''}`}
              aria-hidden={safeActiveSlide !== idx}
            >
              <img
                src={slide.image}
                alt={slide.alt}
                className="ldr-hero-banner-img"
                style={{ objectPosition: slide.objectPosition }}
              />
            </div>
          ))}

          {heroSlides.length > 1 && (
            <>
              <button
                type="button"
                className="ldr-hero-nav-btn is-prev"
                aria-label="Previous Slide"
                onClick={() =>
                  setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                }
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                className="ldr-hero-nav-btn is-next"
                aria-label="Next Slide"
                onClick={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
              >
                <ChevronRight size={22} />
              </button>

              <div className="ldr-hero-controls">
                {heroSlides.map((s, index) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Show Hero Slide ${index + 1}`}
                    className={`ldr-hero-dot ${safeActiveSlide === index ? 'active' : ''}`}
                    onClick={() => setActiveSlide(index)}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* 1B. OFFICIAL NOTICE BOARD — Directly Below Hero Auto-Slideshow */}
      {vis.noticeBoard && notices.length > 0 && (
        <section className="ldr-notice-section" id="notice-board" aria-label="Official Notice Board">
          <div className="ldr-notice-ticker-bar">
            <div className="ldr-notice-label">
              <span className="ldr-notice-pulse" />
              <BellRing size={14} />
              <span>NOTICE BOARD</span>
            </div>
            <div className="ldr-notice-track-wrap">
              <div className="ldr-notice-track">
                {notices.concat(notices).map((notice, idx) => (
                  <div key={`${notice.id}-ticker-${idx}`} className="ldr-notice-item">
                    <span className={`ldr-notice-type-badge is-${notice.type.toLowerCase()}`}>
                      {notice.type.toUpperCase()}
                    </span>
                    <span className="ldr-notice-title">{notice.title}</span>
                    {notice.contactPhone && (
                      <span className="ldr-notice-phone-inline">• {notice.contactPhone}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="ldr-container">
            <div className="ldr-notice-cards-grid">
              {notices.map((notice) => {
                const phoneText = notice.contactPhone || settings.primaryPhone;
                const callUrl = normalizeTelHref(phoneText);
                const waUrl = buildWhatsAppUrl(
                  `Hello LDR Fleet Management, I saw the notice "${notice.title}" and would like more details.`,
                  normalizeWhatsAppDigits(phoneText),
                );
                return (
                  <article
                    key={notice.id}
                    className={`ldr-notice-card is-${notice.type.toLowerCase()}`}
                  >
                    <div className="ldr-notice-card-head">
                      <span className={`ldr-notice-type-badge is-${notice.type.toLowerCase()}`}>
                        {notice.type.toUpperCase()}
                      </span>
                      <span className="ldr-notice-card-title">{notice.title}</span>
                    </div>
                    {notice.body && (
                      <p className="ldr-notice-card-body">{notice.body}</p>
                    )}
                    <div className="ldr-notice-card-actions">
                      <a href={callUrl} className="ldr-notice-action is-call">
                        <PhoneCall size={13} />
                        <span>{phoneText}</span>
                      </a>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ldr-notice-action is-wa"
                      >
                        <MessageCircle size={13} />
                        <span>{notice.ctaLabel || 'WhatsApp'}</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 1C. LET'S BUILD A STRONGER WORKFORCE TOGETHER — POWERFUL ACTION BAR */}
      <section className="ldr-hero-cta-band">
        <div className="ldr-container">
          <div className="ldr-hero-cta-inner">
            <span className="ldr-eyebrow" style={{ marginBottom: 12 }}>
              ISO 9001:2015 Certified • GST &amp; MSME Registered • Pan-India Reach
            </span>
            <h1 className="ldr-hero-cta-title">
              {settings.heroTitle}
            </h1>
            <p className="ldr-hero-cta-subtitle">
              {settings.heroSubtitle} Connect directly via WhatsApp, Email,
              or Call ({phones.map((p) => p.display).join(' / ')}).
            </p>

            <div className="ldr-power-actions">
              <a
                href={buildCvWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="ldr-power-btn is-whatsapp"
              >
                <span className="ldr-power-btn-icon">
                  <MessageCircle size={22} />
                </span>
                <span className="ldr-power-btn-text">
                  <strong>Send CV to WhatsApp</strong>
                  <span>
                    Instant Chat • {settings.whatsappNumber || settings.primaryPhone}
                    {settings.alternativeWhatsapp ? ` • Alt: ${settings.alternativeWhatsapp}` : ''}
                  </span>
                </span>
                <ArrowRight size={18} className="ldr-power-btn-arrow" />
              </a>

              <a
                href={buildCvMailtoUrl()}
                className="ldr-power-btn is-email"
              >
                <span className="ldr-power-btn-icon">
                  <Mail size={22} />
                </span>
                <span className="ldr-power-btn-text">
                  <strong>Send CV via Email</strong>
                  <span>{settings.email}</span>
                </span>
                <ArrowRight size={18} className="ldr-power-btn-arrow" />
              </a>

              <a
                href={primaryCallHref}
                className="ldr-power-btn is-call"
              >
                <span className="ldr-power-btn-icon">
                  <PhoneCall size={22} />
                </span>
                <span className="ldr-power-btn-text">
                  <strong>Call Now</strong>
                  <span>
                    {settings.primaryPhone}
                    {settings.alternativePhone ? ` • Alt: ${settings.alternativePhone}` : ' • Direct Desk'}
                  </span>
                </span>
                <ArrowRight size={18} className="ldr-power-btn-arrow" />
              </a>
            </div>

            <div className="ldr-hero-highlights">
              <span className="ldr-hero-highlight-item">
                {sectors.length} Industry Verticals
              </span>
              <span className="ldr-hero-highlight-item">Private &amp; Bulk Hiring</span>
              <span className="ldr-hero-highlight-item">Selected Gov-Sector Job Info</span>
              {vis.liveJobs && activeJobs.length > 0 && (
                <a href="#job-openings" className="ldr-hero-highlight-link">
                  <span>View {activeJobs.length} Live Opening{activeJobs.length > 1 ? 's' : ''}</span>
                  <ArrowRight size={14} />
                </a>
              )}
              <Link to="/contact?tab=career-advice" className="ldr-hero-highlight-link">
                <span>Student / Career Advice Form</span>
                <ArrowRight size={14} />
              </Link>
              <Link to="/services" className="ldr-hero-highlight-link">
                <span>Explore All 8 Solutions</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 1D. LIVE JOB OPENINGS (POSTED VIA ADMIN PANEL) */}
      {vis.liveJobs && activeJobs.length > 0 && (
        <section className="ldr-section-band" id="job-openings">
          <div className="ldr-container">
            <div className="ldr-section-head is-center">
              <span className="ldr-eyebrow">Active Recruitment Mandates</span>
              <h2 className="ldr-section-title">Current Job Openings</h2>
              <div className="ldr-gold-rule" />
              <p className="ldr-section-subtitle">
                Apply directly via WhatsApp, Email, or phone with our recruitment coordinators.
              </p>
            </div>

            {jobIndustries.length > 1 && (
              <div className="ldr-jobs-filter-bar">
                <button
                  type="button"
                  className={`ldr-filter-chip ${jobIndustryFilter === 'ALL' ? 'is-active' : ''}`}
                  onClick={() => setJobIndustryFilter('ALL')}
                >
                  All Sectors ({activeJobs.length})
                </button>
                {jobIndustries.map((ind) => (
                  <button
                    key={ind}
                    type="button"
                    className={`ldr-filter-chip ${jobIndustryFilter === ind ? 'is-active' : ''}`}
                    onClick={() => setJobIndustryFilter(ind)}
                  >
                    {ind}
                  </button>
                ))}
              </div>
            )}

            <div className="ldr-live-jobs-grid">
              {displayedJobs.map((job) => {
                const jobPhone = job.contactPhone || settings.primaryPhone;
                const jobWaHref = buildWhatsAppUrl(
                  `Hello LDR Fleet Management Team,\nI am interested in the opening: ${job.title}\nLocation: ${job.location}${job.industry ? `\nSector: ${job.industry}` : ''}\nPlease guide me on sending my CV and interview steps.`,
                  normalizeWhatsAppDigits(job.contactPhone || settings.whatsappNumber),
                );
                const jobMailHref = buildCvMailtoUrl({
                  role: job.title,
                  city: job.location,
                  industry: job.industry,
                });
                const jobTelHref = normalizeTelHref(jobPhone);

                return (
                  <article key={job.id} className={`ldr-job-card ${job.isUrgent ? 'is-urgent' : ''}`}>
                    <div className="ldr-job-card-badges">
                      {job.isUrgent && <span className="ldr-job-badge is-urgent">Urgent Hiring</span>}
                      <span className="ldr-job-badge is-type">{job.type}</span>
                      <span className="ldr-job-badge is-sector">{job.sectorCategory}</span>
                    </div>

                    <h3 className="ldr-job-card-title">{job.title}</h3>
                    {job.industry && (
                      <div className="ldr-job-card-industry">{job.industry}</div>
                    )}

                    <div className="ldr-job-meta-list">
                      <span>
                        <MapPin size={14} color="#D4AF4A" />
                        <span>{job.location}</span>
                      </span>
                      {job.salaryRange && (
                        <span>
                          <IndianRupee size={14} color="#D4AF4A" />
                          <span>{job.salaryRange}</span>
                        </span>
                      )}
                      {job.experience && (
                        <span>
                          <Briefcase size={14} color="#D4AF4A" />
                          <span>{job.experience}</span>
                        </span>
                      )}
                      {job.qualification && (
                        <span>
                          <GraduationCap size={14} color="#D4AF4A" />
                          <span>{job.qualification}</span>
                        </span>
                      )}
                      {job.vacancies && (
                        <span>
                          <Users size={14} color="#D4AF4A" />
                          <span>{job.vacancies}</span>
                        </span>
                      )}
                    </div>

                    {job.description && (
                      <p className="ldr-job-card-desc">{job.description}</p>
                    )}

                    <div className="ldr-job-card-actions">
                      <a
                        href={jobWaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ldr-pill-btn variant-whatsapp is-compact"
                      >
                        <MessageCircle size={14} />
                        <span>Apply WhatsApp</span>
                      </a>
                      <a href={jobMailHref} className="ldr-pill-btn variant-email is-compact">
                        <Mail size={14} />
                        <span>Email CV</span>
                      </a>
                      <a href={jobTelHref} className="ldr-pill-btn variant-call is-compact">
                        <PhoneCall size={14} />
                        <span>Call</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 2. RECRUITMENT & EMPLOYMENT SOLUTIONS (PDF PAGE 3) */}
      {vis.services && (
        <section className="ldr-section">
        <div className="ldr-container">
          <div className="ldr-section-head is-center">
            <span className="ldr-eyebrow">What We Do For You</span>
            <h2 className="ldr-section-title">
              Recruitment &amp; Employment Solutions
            </h2>
            <div className="ldr-gold-rule" />
            <p className="ldr-section-subtitle">
              Recruitment support for employers, workforce mobility &amp; parking
              management capabilities, and transparent employment information for
              job seekers across India.
            </p>
          </div>

          <div className="ldr-services-grid">
            {SERVICES_LIST.map((service) => (
              <article key={service.id} className="ldr-service-card">
                <div>
                  <div className="ldr-service-icon">
                    <ServiceIcon name={service.iconName} />
                  </div>
                  <h3 className="ldr-service-title">{service.title}</h3>
                  <p className="ldr-service-desc">{service.shortDesc}</p>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-navy)',
                  }}
                >
                  <Link to={`/services#${service.slug}`} className="ldr-link-arrow">
                    <span>See Details</span>
                    <ArrowRight size={15} color="#D4AF4A" />
                  </Link>
                  <a
                    href={buildGeneralWaUrl(service.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: 12.5,
                      fontWeight: 800,
                      color: '#25D366',
                    }}
                  >
                    Enquire WhatsApp →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 3. DUAL ACTION PROMO: CANDIDATE SEND CV (WHATSAPP + EMAIL) & EMPLOYER HIRING DESK */}
      {vis.directActionDesk && (
      <section className="ldr-section-band" id="send-cv-whatsapp">
        <div className="ldr-container">
          <div className="ldr-section-head is-center">
            <span className="ldr-eyebrow">Direct Action Desks</span>
            <h2 className="ldr-section-title">
              Send Your CV via WhatsApp or Email — Or Request Workforce
            </h2>
            <div className="ldr-gold-rule" />
            <p className="ldr-section-subtitle">
              Fast, human-assisted coordination through our official WhatsApp,
              direct Email ({settings.email}), and recruitment phone line (
              {phones.map((p) => p.display).join(' / ')}).
            </p>
          </div>

          <div className="ldr-promo-grid">
            {/* Candidate Zone */}
            <div className="ldr-promo-card is-candidate">
              <QuickSendCvWidget />
            </div>

            {/* Employer Zone */}
            <div className="ldr-promo-card is-employer">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      fontWeight: 800,
                      color: 'var(--gold)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      marginBottom: 6,
                    }}
                  >
                    <Building2 size={14} /> LDR Employer • End-to-End Workforce Mobility
                  </span>
                  <h3 style={{ fontSize: 24, marginBottom: 8 }}>
                    Looking for Workforce Sourcing?
                  </h3>
                  <p style={{ fontSize: 14.5, marginBottom: 0 }}>
                    {SITE_CONFIG.employerSummary}
                  </p>
                </div>

                <form
                  onSubmit={handleEmployerSubmit}
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                >
                  <div className="ldr-form-row-2">
                    <div>
                      <label className="ldr-label" htmlFor="emp-company">
                        Company / Organization *
                      </label>
                      <input
                        id="emp-company"
                        type="text"
                        required
                        className="ldr-input"
                        placeholder="Company Name"
                        value={empCompany}
                        onChange={(e) => setEmpCompany(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="ldr-label" htmlFor="emp-contact">
                        Contact Person *
                      </label>
                      <input
                        id="emp-contact"
                        type="text"
                        required
                        className="ldr-input"
                        placeholder="HR / Manager Name"
                        value={empName}
                        onChange={(e) => setEmpName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="ldr-form-row-2">
                    <div>
                      <label className="ldr-label" htmlFor="emp-phone">
                        Official Mobile / Phone *
                      </label>
                      <input
                        id="emp-phone"
                        type="tel"
                        required
                        className="ldr-input"
                        placeholder="10-digit contact number"
                        value={empPhone}
                        onChange={(e) => setEmpPhone(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="ldr-label" htmlFor="emp-city">
                        Work Location *
                      </label>
                      <input
                        id="emp-city"
                        type="text"
                        required
                        className="ldr-input"
                        placeholder="e.g., Delhi NCR, IMT Manesar"
                        value={empCity}
                        onChange={(e) => setEmpCity(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="ldr-form-row-2">
                    <div>
                      <label className="ldr-label" htmlFor="emp-sector">
                        Industry Vertical
                      </label>
                      <select
                        id="emp-sector"
                        className="ldr-select"
                        value={empSector}
                        onChange={(e) => setEmpSector(e.target.value)}
                      >
                        <option value="">Select Industry</option>
                        {sectors.map((ind) => (
                          <option key={ind.id} value={ind.name}>
                            {ind.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="ldr-label" htmlFor="emp-count">
                        Positions / Headcount
                      </label>
                      <input
                        id="emp-count"
                        type="text"
                        className="ldr-input"
                        placeholder="e.g., 10 Operators, 2 Leads"
                        value={empHeadcount}
                        onChange={(e) => setEmpHeadcount(e.target.value)}
                      />
                    </div>
                  </div>

                  {empError && (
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
                      {empError}
                    </div>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 10,
                      alignItems: 'center',
                      marginTop: 6,
                    }}
                  >
                    <button type="submit" className="ldr-pill-btn variant-gold">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <MessageCircle size={15} />
                        <span>WhatsApp Employer Desk</span>
                      </span>
                      <span className="ldr-pill-circle">
                        <Send size={15} />
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void submitEmployerMandate('email')}
                      className="ldr-pill-btn variant-email is-compact"
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Mail size={14} />
                        <span>Email Desk</span>
                      </span>
                      <span className="ldr-pill-circle">
                        <Send size={13} />
                      </span>
                    </button>

                    <a
                      href={primaryCallHref}
                      className="ldr-pill-btn variant-call is-compact"
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <PhoneCall size={14} />
                        <span>Call {settings.primaryPhone}</span>
                      </span>
                      <span className="ldr-pill-circle">
                        <PhoneCall size={14} />
                      </span>
                    </a>
                  </div>

                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    Corporate onboarding follows our{' '}
                    <Link
                      to="/employer-agreement"
                      style={{ color: 'var(--gold)', textDecoration: 'underline' }}
                    >
                      Employer Agreement
                    </Link>
                    . Direct phone lines:{' '}
                    {phones.map((p, idx) => (
                      <span key={`${p.raw}-${idx}`}>
                        <a href={p.telHref} style={{ color: '#FFFFFF', fontWeight: 700 }}>
                          {p.display}
                        </a>
                        {idx < phones.length - 1 ? ' • ' : ''}
                      </span>
                    ))}
                  </div>

                  {empWaLink && (
                    <div
                      role="status"
                      style={{
                        background: 'rgba(212, 175, 74, 0.12)',
                        border: '1px solid var(--gold)',
                        borderRadius: 10,
                        padding: '10px 14px',
                        fontSize: 13.5,
                      }}
                    >
                      Employer inquiry ready!{' '}
                      {empSavedNote && <span style={{ color: '#25D366' }}>{empSavedNote} </span>}
                      <a
                        href={empWaLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: 'var(--gold)', fontWeight: 800, textDecoration: 'underline' }}
                      >
                        Open WhatsApp Employer Chat →
                      </a>
                      {empMailLink && (
                        <>
                          {' • '}
                          <a
                            href={empMailLink}
                            style={{ color: '#93C5FD', fontWeight: 800, textDecoration: 'underline' }}
                          >
                            Send via Email →
                          </a>
                        </>
                      )}
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 4. WHO WE ARE & INDUSTRIES BAND */}
      {vis.industries && (
      <section className="ldr-section-deep">
        <div className="ldr-container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 28 }}>
            <div>
              <span className="ldr-eyebrow">Who We Are</span>
              <h2 className="ldr-section-title">
                Trusted Nationwide Recruitment &amp; Workforce Solutions Partner
              </h2>
              <div className="ldr-gold-rule" style={{ marginBottom: 18 }} />
              <p style={{ maxWidth: 960, fontSize: 16 }}>
                LDR Fleet Management is a recruitment and workforce solutions
                company focused on connecting job seekers with employment
                opportunities and helping businesses find suitable talent across
                India. We support recruitment across a wide range of
                private-sector industries, job categories and professional
                levels, while also sharing information and assistance for
                selected government-sector job opportunities, subject to
                official recruitment requirements.
              </p>
            </div>

            <div>
              <h3 style={{ fontSize: 22, color: 'var(--gold)', marginBottom: 16 }}>
                {sectors.length} Industries We Serve
              </h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))',
                  gap: 12,
                  marginBottom: 26,
                }}
              >
                {sectors.map((industry) => (
                  <Link
                    key={industry.id}
                    to={`/industries/${industry.slug}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '13px 16px',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-navy)',
                      borderRadius: 10,
                      color: '#FFFFFF',
                      fontSize: 14.5,
                      fontWeight: 700,
                    }}
                  >
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        background: 'var(--gold)',
                        flexShrink: 0,
                      }}
                    />
                    <span>{industry.name}</span>
                  </Link>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <PillRouteButton
                  to="/industries"
                  label={`Explore All ${sectors.length} Industries`}
                />
                <SendCvWhatsAppButton label="Send CV to WhatsApp" />
                <SendCvEmailButton label="Send CV via Email" />
                <CallNowButton />
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 5. OUR RECRUITMENT PROCESS (PDF PAGE 5: 01 - 06) */}
      {vis.recruitmentProcess && (
      <section className="ldr-section">
        <div className="ldr-container">
          <div className="ldr-section-head is-center">
            <span className="ldr-eyebrow">Our Recruitment Process</span>
            <h2 className="ldr-section-title">
              A Structured Journey from Requirement to Joining
            </h2>
            <div className="ldr-gold-rule" />
            <p className="ldr-section-subtitle">
              Clear communication, thorough screening, and dependable
              coordination at every stage.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
              gap: 20,
            }}
          >
            {RECRUITMENT_PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="ldr-panel"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  borderColor: 'var(--gold-border)',
                }}
              >
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: '50%',
                    background: 'var(--gold)',
                    color: 'var(--ink-dark)',
                    fontWeight: 800,
                    fontSize: 16,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {item.step}
                </div>
                <h3 style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 0 }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: 14.5, marginBottom: 0 }}>
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <p
            style={{
              marginTop: 22,
              marginBottom: 0,
              textAlign: 'center',
              fontSize: 13.5,
              color: 'var(--text-muted)',
              fontStyle: 'italic',
            }}
          >
            {PROCESS_VARIATION_NOTE}
          </p>
        </div>
      </section>
      )}

      {/* 6. AREA OF SERVICE — CAREERS & RECRUITMENT ACROSS INDIA (PDF PAGE 7 & PAGE 10) */}
      {vis.panIndia && (
      <section className="ldr-section-band">
        <div className="ldr-container">
          <div className="ldr-section-head is-center">
            <span className="ldr-eyebrow">Area of Service — Pan India</span>
            <h2 className="ldr-section-title">
              Careers &amp; Recruitment Across India
            </h2>
            <div className="ldr-gold-rule" />
            <p className="ldr-section-subtitle">
              Private-sector opportunities • Selected government-sector job info •
              National outreach
            </p>
          </div>

          <div
            style={{
              maxWidth: 1020,
              margin: '0 auto 28px',
              borderRadius: 18,
              overflow: 'hidden',
              border: '2px solid var(--gold-border)',
              boxShadow: 'var(--shadow-card)',
              position: 'relative',
            }}
          >
            <img
              src={media.panIndia.url}
              alt={media.panIndia.alt}
              style={{
                width: '100%',
                maxHeight: 280,
                objectFit: 'cover',
                display: 'block',
              }}
            />
            <div
              style={{
                background: 'rgba(11, 20, 36, 0.88)',
                borderTop: '1px solid var(--gold-border)',
                padding: '12px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
                fontSize: 13.5,
              }}
            >
              <span style={{ color: 'var(--gold)', fontWeight: 800 }}>
                {SITE_CONFIG.motto}
              </span>
              <span style={{ color: '#FFFFFF' }}>
                Select a city hub below to send your CV directly via WhatsApp or Email
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
              gap: 18,
              marginBottom: 28,
            }}
          >
            {NATIONWIDE_PILLARS.map((pillar) => (
              <div key={pillar.title} className="ldr-panel" style={{ padding: 22 }}>
                <h3 style={{ fontSize: 16, color: 'var(--gold)', marginBottom: 8 }}>
                  {pillar.title}
                </h3>
                <p style={{ fontSize: 14, marginBottom: 0 }}>{pillar.description}</p>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 8,
              marginBottom: 26,
            }}
          >
            {settings.panIndiaCities.map((city) => {
              const queryCity = city.replace(' NCR', '').split('&')[0].trim();
              return (
                <Link
                  key={city}
                  to={`/contact?city=${encodeURIComponent(queryCity)}`}
                  className="ldr-city-chip"
                  title={`Send CV or enquire for ${city}`}
                >
                  {city}
                </Link>
              );
            })}
          </div>

          {vis.govDisclaimer && settings.govDisclaimer && (
            <div
              style={{
                maxWidth: 820,
                margin: '0 auto',
                background: 'rgba(16, 28, 48, 0.85)',
                border: '1px solid var(--gold-border)',
                borderRadius: 12,
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                textAlign: 'center',
                fontSize: 13.5,
                color: '#FFFFFF',
              }}
            >
              <ShieldAlert size={18} color="#D4AF4A" style={{ flexShrink: 0 }} />
              <span>
                <strong>Important Note:</strong> {settings.govDisclaimer}
              </span>
            </div>
          )}
        </div>
      </section>
      )}

      {/* 7. STATUTORY CREDENTIALS, REGISTRATIONS & WEBSITE RULES (PDF PAGES 11-14) */}
      {((vis.legalDocuments && legalDocs.length > 0) || (vis.policiesSection && policies.length > 0)) && (
      <section className="ldr-section">
        <div className="ldr-container">
          {vis.legalDocuments && legalDocs.length > 0 && (
            <>
              <div className="ldr-section-head is-center">
                <span className="ldr-eyebrow">Verified Registrations &amp; Website Rules</span>
                <h2 className="ldr-section-title">
                  Statutory Credentials &amp; Compliance Framework
                </h2>
                <div className="ldr-gold-rule" />
                <p className="ldr-section-subtitle">
                  Officially registered, ISO 9001:2015 certified, and governed by clear
                  candidate and employer transparency rules.
                </p>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))',
                  gap: 20,
                  marginBottom: 30,
                }}
              >
                {legalDocs.map((docItem) => (
                  <div key={docItem.id} className="ldr-panel" style={{ borderTop: '4px solid var(--gold)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                      <LegalDocIcon category={docItem.category} />
                      <h3 style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 0 }}>
                        {docItem.title}
                      </h3>
                    </div>
                    <p style={{ fontSize: 14, color: '#FFFFFF', fontWeight: 700, marginBottom: 6 }}>
                      {docItem.registrationNumber}
                    </p>
                    <p style={{ fontSize: 13.5, marginBottom: docItem.documentUrl ? 10 : 0 }}>
                      {docItem.description}
                      {(docItem.validFrom || docItem.validUntil) &&
                        ` (${[docItem.validFrom, docItem.validUntil].filter(Boolean).join(' to ')})`}
                    </p>
                    {docItem.documentUrl && (
                      <DocumentViewerLink
                        url={docItem.documentUrl}
                        title={docItem.title}
                        label="View Certificate / Document"
                      />
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Website Rules & Compliance Quick Links */}
          {vis.policiesSection && policies.length > 0 && (
            <div className="ldr-panel" style={{ borderColor: 'var(--gold-border)' }}>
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
                <div>
                  <h3 style={{ fontSize: 21, color: 'var(--gold)', marginBottom: 4 }}>
                    Website Rules, Candidate Guidelines &amp; Legal Policies
                  </h3>
                  <p style={{ fontSize: 14, marginBottom: 0 }}>
                    Review our official compliance rules covering free CV submission,
                    anti-fraud verification, employer agreements, and data privacy.
                  </p>
                </div>
                <PillRouteButton
                  to={`/${policies[0]?.slug || 'terms-and-conditions'}`}
                  label="Read All Website Rules"
                  compact={true}
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))',
                  gap: 10,
                }}
              >
                {policies.map((docItem) => (
                  <Link
                    key={docItem.slug}
                    to={`/${docItem.slug}`}
                    className="ldr-sidebar-link"
                    style={{ borderColor: 'var(--border-navy)' }}
                  >
                    <span>{docItem.shortTitle}</span>
                    <ArrowRight size={14} color="#D4AF4A" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
      )}

      {/* 8. ABOUT SPLIT SECTION */}
      {vis.aboutSection && (
      <section className="ldr-section-band">
        <div className="ldr-container">
          <div className="ldr-about-split">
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
                <h3>{sectors.length}+</h3>
                <p>Industry Sectors Covered Nationwide Across India</p>
              </div>
            </div>

            <div>
              <span className="ldr-eyebrow">Get To Know Us</span>
              <h2 className="ldr-section-title">About LDR Fleet Management</h2>
              <div className="ldr-gold-rule" style={{ marginBottom: 18 }} />
              <p style={{ marginBottom: 16 }}>
                {SITE_CONFIG.coverSummary} Our Mission is to make recruitment more
                accessible and efficient by connecting people, skills and
                employment opportunities and supporting employers with talent
                sourcing and recruitment coordination.
              </p>
              <p style={{ marginBottom: 22 }}>
                We focus on candidate outreach, screening, interview
                coordination, employer communication and recruitment
                support—helping candidates and businesses navigate recruitment
                steps with clarity across our active office hubs ({branchHubSummary}).
              </p>

              <div
                className="ldr-form-row-2"
                style={{
                  gap: 14,
                  marginBottom: 24,
                }}
              >
                <div className="ldr-panel" style={{ padding: 16 }}>
                  <strong style={{ color: 'var(--gold)', display: 'block', marginBottom: 4 }}>
                    Our Vision
                  </strong>
                  <span style={{ fontSize: 13.5 }}>
                    To become a trusted nationwide recruitment and workforce
                    solutions partner across India.
                  </span>
                </div>
                <div className="ldr-panel" style={{ padding: 16 }}>
                  <strong style={{ color: 'var(--gold)', display: 'block', marginBottom: 4 }}>
                    Active Office Hubs ({branches.length})
                  </strong>
                  <span style={{ fontSize: 13.5 }}>
                    {branchHubSummary} serving Pan-India recruitment mandates.
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <PillRouteButton to="/about" label="Read More About Us" />
                <SendCvWhatsAppButton label="Send CV to WhatsApp" />
                <SendCvEmailButton label="Send CV via Email" />
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 9. CANDIDATE SCREENING & WHY CHOOSE US */}
      {vis.screeningQuality && (
      <section className="ldr-why-choose-section">
        <div className="ldr-container">
          <div className="ldr-about-split">
            <div>
              <img
                src={media.screening.url}
                alt={media.screening.alt}
                style={{
                  width: '100%',
                  borderRadius: '20px',
                  border: '2px solid var(--gold-border)',
                  boxShadow: 'var(--shadow-card)',
                  maxHeight: 520,
                  objectFit: 'cover',
                  objectPosition: 'center top',
                }}
              />
            </div>

            <div>
              <span className="ldr-eyebrow">Candidate Screening &amp; Quality</span>
              <h2 className="ldr-section-title">
                Selection Support, Interviews &amp; Competency Assessment
              </h2>
              <div className="ldr-gold-rule" style={{ marginBottom: 18 }} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
                {SCREENING_PILLARS.map((pillar) => (
                  <div
                    key={pillar.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                      background: 'rgba(24, 40, 74, 0.72)',
                      border: '1px solid var(--border-navy)',
                      borderRadius: 10,
                      padding: '12px 15px',
                    }}
                  >
                    <CheckCircle2
                      size={18}
                      color="#D4AF4A"
                      style={{ flexShrink: 0, marginTop: 3 }}
                    />
                    <div>
                      <strong style={{ color: 'var(--gold)', fontSize: 14.5 }}>
                        {pillar.title}
                      </strong>
                      <p style={{ fontSize: 13.5, marginBottom: 0 }}>
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {settings.qualityMetrics.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 20,
                    justifyContent: 'flex-start',
                  }}
                >
                  {settings.qualityMetrics.map((metric) => (
                    <CircularGauge
                      key={metric.label}
                      percent={metric.percent}
                      label={metric.label}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 10. OVERLAPPING CTA STRIP (PDF PAGE 7 BANNER) */}
      {vis.ctaStrip && (
      <section className="ldr-cta-overlap-wrap">
        <div className="ldr-container">
          <div className="ldr-cta-overlap-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: '50%',
                  background: 'var(--gold)',
                  color: 'var(--ink-dark)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: 'var(--shadow-glow)',
                }}
              >
                <PhoneCall size={30} />
              </div>
              <div>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: 'var(--gold)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    display: 'block',
                  }}
                >
                  {SITE_CONFIG.strongerWorkforceBanner.subtitle}
                </span>
                <h2 style={{ fontSize: 'clamp(22px, 3vw, 30px)', marginBottom: 4 }}>
                  {SITE_CONFIG.motto}
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', fontSize: 15 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Call Direct:</span>
                  {phones.map((p, idx) => (
                    <span key={`${p.raw}-${idx}`}>
                      <a
                        href={p.telHref}
                        style={{ color: '#FFFFFF', fontWeight: 800 }}
                      >
                        {p.display}
                      </a>
                      {idx < phones.length - 1 ? ' • ' : ''}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <SendCvWhatsAppButton label="Send CV on WhatsApp" />
              <SendCvEmailButton label="Send CV via Email" />
              <WhatsAppDirectButton
                label="Employer WhatsApp"
                variant="gold"
                message={
                  'Hello LDR Fleet Management Team, we would like to discuss workforce / recruitment support for our organization.'
                }
              />
              <CallNowButton />
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 11. PORTAL ACCESS STRIP */}
      {vis.portalCards && (
      <section className="ldr-section-band">
        <div className="ldr-container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: 22,
            }}
          >
            <div className="ldr-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <UserCheck size={24} color="#D4AF4A" />
                <h3 style={{ fontSize: 20, marginBottom: 0 }}>Employee Portal</h3>
              </div>
              <p style={{ fontSize: 14.5, marginBottom: 0 }}>
                {SITE_CONFIG.jobSeekerSummary}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 'auto' }}>
                <PillRouteButton
                  to="/employee-login"
                  label="Employee Login"
                  compact={true}
                />
                <SendCvWhatsAppButton label="WhatsApp CV" compact={true} />
                <SendCvEmailButton label="Email CV" compact={true} />
              </div>
            </div>

            <div className="ldr-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Building2 size={24} color="#D4AF4A" />
                <h3 style={{ fontSize: 20, marginBottom: 0 }}>Employer Portal</h3>
              </div>
              <p style={{ fontSize: 14.5, marginBottom: 0 }}>
                {SITE_CONFIG.employerSummary}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 'auto' }}>
                <PillRouteButton
                  to="/employer-login"
                  label="Employer Login"
                  compact={true}
                />
                <WhatsAppDirectButton
                  compact={true}
                  label="Employer WhatsApp"
                  message="Hello LDR Fleet Management Corporate Desk, we would like to discuss hiring support."
                />
                <CallNowButton compact={true} />
              </div>
            </div>
          </div>
        </div>
      </section>
      )}
    </>
  );
}
