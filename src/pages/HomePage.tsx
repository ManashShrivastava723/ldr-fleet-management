import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Cpu,
  FileBadge2,
  FileCheck2,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  PhoneCall,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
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
import { QuickSendCvWidget } from '../components/QuickSendCvWidget';
import { INDUSTRIES_LIST } from '../data/industries';
import { POLICY_DOCUMENTS } from '../data/policies';
import {
  NATIONWIDE_PILLARS,
  PROCESS_VARIATION_NOTE,
  QUALITY_METRICS,
  RECRUITMENT_PROCESS_STEPS,
  SCREENING_PILLARS,
} from '../data/processAndQuality';
import { SERVICES_LIST, type ServiceItem } from '../data/services';
import {
  SITE_CONFIG,
  buildEmployerMailtoUrl,
  buildEmployerWhatsAppUrl,
  buildGeneralWhatsAppUrl,
  hasValidPhoneDigits,
  isNonBlank,
} from '../data/siteConfig';
import { saveEmployerMandate } from '../lib/ldrBackend';

const HERO_SLIDES = [
  {
    id: 'slide-1',
    image: '/images/hero-office-lounge.jpg',
    objectPosition: 'center center',
    badge: 'LDR Fleet Management • Official Office & Reception',
    caption: 'Registered Head Office Coordination • Burari, North Delhi & IMT Manesar',
    chip: 'ISO 9001:2015 Certified • GST & MSME Registered • Pan-India Reach',
    title: 'Connecting Talent with Opportunities Across India',
    description:
      'Redefining logistics and workforce solutions — empowering businesses and job seekers with transparent recruitment, skilled manpower, and reliable onboarding.',
  },
  {
    id: 'slide-2',
    image: '/images/hero-workforce-team.jpg',
    objectPosition: 'center top',
    badge: 'Hire Empower | Manage Efficiently | Grow Together',
    caption: 'Skilled, Semi-Skilled, Fleet Drivers, Technical & Corporate Workforce',
    chip: 'Private Recruitment • Selected Gov-Sector Job Info • 14+ Industries',
    title: 'Supporting Businesses with the Right Workforce',
    description:
      'From logistics, fleet mobility, and parking management to manufacturing, engineering, IT, and retail — send your CV via WhatsApp or Email, or call +91 93198 73780.',
  },
  {
    id: 'slide-3',
    image: '/images/hero-team-meeting.jpg',
    objectPosition: 'center center',
    badge: 'Team Meeting • Plan • Discuss • Grow',
    caption: 'Structured Candidate Screening, Interview Scheduling & Client Alignment',
    chip: 'End-to-End Workforce Mobility & Corporate Staffing',
    title: 'Structured Hiring from Requirement to Joining',
    description:
      'Our coordinators align candidate qualifications, trade competencies, and documentation directly with verified employer requirements across India.',
  },
  {
    id: 'slide-4',
    image: '/images/hero-office-entrance.jpg',
    objectPosition: 'center center',
    badge: 'Drive • Manage • Grow',
    caption: 'Compliant Recruitment & Manpower Supply Solutions Since 2021',
    chip: 'Delhi Dept. of Labour & ISO 9001:2015 Compliant',
    title: "Let's Build a Stronger Workforce Together",
    description:
      'Together, for a connected, skilled and prosperous India — reliable private-sector placements and transparent government-sector vacancy awareness.',
  },
  {
    id: 'slide-5',
    image: '/images/hero-aviation-fleet.jpg',
    objectPosition: 'center center',
    badge: 'Nationwide Operations & Mobility Reach',
    caption: 'Connecting Talent & Fleet Operations Across Major Indian Hubs',
    chip: 'Pan-India Candidate Outreach • Multi-State Coordination',
    title: 'Pan-India Recruitment & Operations Reach',
    description:
      'Delivering dependable workforce mobilization, commercial transport staffing, and operational recruitment across metro and industrial corridors.',
  },
];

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
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);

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
    if (isHeroPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isHeroPaused]);

  function handleEmployerSubmit(e: FormEvent) {
    e.preventDefault();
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
    };

    const url = buildEmployerWhatsAppUrl(mandateInput);
    const mailUrl = buildEmployerMailtoUrl(mandateInput);
    setEmpWaLink(url);
    setEmpMailLink(mailUrl);
    window.open(url, '_blank', 'noopener,noreferrer');

    void saveEmployerMandate(mandateInput).then((res) => {
      if (res.saved) {
        setEmpSavedNote('Mandate also saved to LDR Employer Portal.');
      }
    });
  }

  const currentHero = HERO_SLIDES[activeSlide];

  return (
    <>
      {/* 1. HERO AUTO-SLIDESHOW (CURATED PDF PHOTOS) */}
      <section
        className="ldr-hero"
        aria-label="Featured Recruitment Highlights"
        onMouseEnter={() => setIsHeroPaused(true)}
        onMouseLeave={() => setIsHeroPaused(false)}
      >
        <div
          className="ldr-hero-bg"
          style={{ backgroundImage: `url(${currentHero.image})` }}
        />
        <div className="ldr-hero-overlay" />

        <div className="ldr-container">
          <div className="ldr-hero-grid">
            <div className="ldr-hero-content">
              <span className="ldr-hero-chip">
                <Sparkles size={14} />
                <span>{currentHero.chip}</span>
              </span>
              <h1 className="ldr-hero-title">{currentHero.title}</h1>
              <p className="ldr-hero-desc">{currentHero.description}</p>
              <div className="ldr-hero-cta-row">
                <SendCvWhatsAppButton label="Send CV to WhatsApp" />
                <SendCvEmailButton label="Send CV via Email" />
                <CallNowButton variant="gold" />
                <PillRouteButton
                  to="/services"
                  label="Explore Solutions"
                  variant="outline-light"
                />
              </div>
              <div className="ldr-hero-highlights">
                <span className="ldr-hero-highlight-item">ISO 9001:2015 Certified</span>
                <span className="ldr-hero-highlight-item">14+ Industry Verticals</span>
                <span className="ldr-hero-highlight-item">Pan-India Hiring Reach</span>
                <span className="ldr-hero-highlight-item">GST &amp; MSME Registered</span>
              </div>
            </div>

            <div className="ldr-hero-stage" aria-roledescription="carousel">
              {HERO_SLIDES.map((slide, idx) => (
                <figure
                  key={slide.id}
                  className={`ldr-hero-slide ${activeSlide === idx ? 'is-active' : ''}`}
                  aria-hidden={activeSlide !== idx}
                >
                  <img
                    src={slide.image}
                    alt={`${slide.badge} — ${slide.caption}`}
                    style={{ objectPosition: slide.objectPosition }}
                  />
                  <figcaption className="ldr-hero-slide-caption">
                    <div>
                      <span
                        style={{
                          display: 'block',
                          fontSize: 11.5,
                          fontWeight: 800,
                          color: 'var(--gold)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.07em',
                          marginBottom: 2,
                        }}
                      >
                        {slide.badge}
                      </span>
                      <span style={{ fontSize: 13.5, color: '#FFFFFF', fontWeight: 600 }}>
                        {slide.caption}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        color: 'var(--gold)',
                        background: 'rgba(11, 20, 36, 0.8)',
                        border: '1px solid var(--gold-border)',
                        borderRadius: 999,
                        padding: '3px 10px',
                        flexShrink: 0,
                      }}
                    >
                      0{idx + 1} / 0{HERO_SLIDES.length}
                    </span>
                  </figcaption>
                </figure>
              ))}

              <button
                type="button"
                className="ldr-hero-nav-btn is-prev"
                aria-label="Previous Slide"
                onClick={() =>
                  setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                className="ldr-hero-nav-btn is-next"
                aria-label="Next Slide"
                onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>

        <div className="ldr-hero-controls">
          {HERO_SLIDES.map((s, index) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Show Hero Slide ${index + 1}`}
              className={`ldr-hero-dot ${activeSlide === index ? 'active' : ''}`}
              onClick={() => setActiveSlide(index)}
            />
          ))}
        </div>
      </section>

      {/* 2. RECRUITMENT & EMPLOYMENT SOLUTIONS (PDF PAGE 3) */}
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
                    href={buildGeneralWhatsAppUrl(service.title)}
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

      {/* 3. DUAL ACTION PROMO: CANDIDATE SEND CV (WHATSAPP + EMAIL) & EMPLOYER HIRING DESK */}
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
              direct Email ({SITE_CONFIG.email}), and recruitment phone line ({SITE_CONFIG.primaryCallDisplay}).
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
                        {INDUSTRIES_LIST.map((ind) => (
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

                    <a
                      href={buildEmployerMailtoUrl({
                        companyName: empCompany.trim() || undefined,
                        contactName: empName.trim() || undefined,
                        phone: empPhone.trim() || undefined,
                        city: empCity.trim() || undefined,
                        sector: empSector || undefined,
                        headcount: empHeadcount.trim() || undefined,
                      })}
                      className="ldr-pill-btn variant-email is-compact"
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Mail size={14} />
                        <span>Email Desk</span>
                      </span>
                      <span className="ldr-pill-circle">
                        <Send size={13} />
                      </span>
                    </a>

                    <a
                      href={SITE_CONFIG.primaryCallHref}
                      className="ldr-pill-btn variant-call is-compact"
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <PhoneCall size={14} />
                        <span>Call {SITE_CONFIG.primaryCallDisplay}</span>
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
                    {SITE_CONFIG.phones.map((p, idx) => (
                      <span key={p.raw}>
                        <a href={p.telHref} style={{ color: '#FFFFFF', fontWeight: 700 }}>
                          {p.display}
                        </a>
                        {idx < SITE_CONFIG.phones.length - 1 ? ' • ' : ''}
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

      {/* 4. WHO WE ARE & 14 INDUSTRIES BAND */}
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
                14 Industries We Serve
              </h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))',
                  gap: 12,
                  marginBottom: 26,
                }}
              >
                {INDUSTRIES_LIST.map((industry) => (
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
                <PillRouteButton to="/industries" label="Explore All 14 Industries" />
                <SendCvWhatsAppButton label="Send CV to WhatsApp" />
                <SendCvEmailButton label="Send CV via Email" />
                <CallNowButton />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. OUR RECRUITMENT PROCESS (PDF PAGE 5: 01 - 06) */}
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

      {/* 6. AREA OF SERVICE — CAREERS & RECRUITMENT ACROSS INDIA (PDF PAGE 7 & PAGE 10) */}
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
              src="/images/pan-india-heritage.jpg"
              alt="Pan-India Recruitment Reach Across Major States and Cities"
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
            {SITE_CONFIG.panIndiaCities.map((city) => {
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
              <strong>Important Note:</strong> {SITE_CONFIG.govDisclaimer}
            </span>
          </div>
        </div>
      </section>

      {/* 7. STATUTORY CREDENTIALS, REGISTRATIONS & WEBSITE RULES (PDF PAGES 11-14) */}
      <section className="ldr-section">
        <div className="ldr-container">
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
            <div className="ldr-panel" style={{ borderTop: '4px solid var(--gold)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <Award size={22} color="#D4AF4A" />
                <h3 style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 0 }}>
                  ISO 9001:2015 Certified
                </h3>
              </div>
              <p style={{ fontSize: 14, color: '#FFFFFF', fontWeight: 700, marginBottom: 6 }}>
                Cert. No: {SITE_CONFIG.registrations.isoCertificateNo}
              </p>
              <p style={{ fontSize: 13.5, marginBottom: 0 }}>
                IAF &amp; EGAC Accredited QMS ({SITE_CONFIG.registrations.isoIssueDate} to{' '}
                {SITE_CONFIG.registrations.isoExpiryDate}). Scope:{' '}
                {SITE_CONFIG.registrations.isoScope}.
              </p>
            </div>

            <div className="ldr-panel" style={{ borderTop: '4px solid var(--gold)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <FileBadge2 size={22} color="#D4AF4A" />
                <h3 style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 0 }}>
                  GST Registered (REG-06)
                </h3>
              </div>
              <p style={{ fontSize: 14, color: '#FFFFFF', fontWeight: 700, marginBottom: 6 }}>
                GSTIN: {SITE_CONFIG.registrations.gstin}
              </p>
              <p style={{ fontSize: 13.5, marginBottom: 0 }}>
                Trade Name: {SITE_CONFIG.registrations.tradeName} •{' '}
                {SITE_CONFIG.registrations.constitution} (Proprietor:{' '}
                {SITE_CONFIG.registrations.legalName}, Regular since{' '}
                {SITE_CONFIG.registrations.gstValidFrom}).
              </p>
            </div>

            <div className="ldr-panel" style={{ borderTop: '4px solid var(--gold)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <ShieldCheck size={22} color="#D4AF4A" />
                <h3 style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 0 }}>
                  Delhi Labour Dept. (Form C)
                </h3>
              </div>
              <p style={{ fontSize: 14, color: '#FFFFFF', fontWeight: 700, marginBottom: 6 }}>
                Reg. No: {SITE_CONFIG.registrations.labourCertificateNo}
              </p>
              <p style={{ fontSize: 13.5, marginBottom: 0 }}>
                Delhi Shops &amp; Establishment Act, 1954 (Dated{' '}
                {SITE_CONFIG.registrations.labourRegistrationDate}) • Nature:{' '}
                {SITE_CONFIG.registrations.labourNatureOfBusiness}.
              </p>
            </div>

            <div className="ldr-panel" style={{ borderTop: '4px solid var(--gold)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <Building2 size={22} color="#D4AF4A" />
                <h3 style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 0 }}>
                  MSME Udyam Registered
                </h3>
              </div>
              <p style={{ fontSize: 14, color: '#FFFFFF', fontWeight: 700, marginBottom: 6 }}>
                {SITE_CONFIG.registrations.udyamNumber}
              </p>
              <p style={{ fontSize: 13.5, marginBottom: 0 }}>
                {SITE_CONFIG.registrations.udyamEnterpriseType} • Incorporated{' '}
                {SITE_CONFIG.registrations.incorporatedOn}. Covers Employment
                Placement, HR Provision, Passenger Mobility &amp; Parking
                Management.
              </p>
            </div>
          </div>

          {/* Website Rules & Compliance Quick Links */}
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
                to="/terms-and-conditions"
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
              {POLICY_DOCUMENTS.map((doc) => (
                <Link
                  key={doc.slug}
                  to={`/${doc.slug}`}
                  className="ldr-sidebar-link"
                  style={{ borderColor: 'var(--border-navy)' }}
                >
                  <span>{doc.shortTitle}</span>
                  <ArrowRight size={14} color="#D4AF4A" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. ABOUT SPLIT SECTION */}
      <section className="ldr-section-band">
        <div className="ldr-container">
          <div className="ldr-about-split">
            <div className="ldr-about-media">
              <img
                src="/images/hero-team-meeting.jpg"
                alt="LDR Fleet Management Team Planning and Screening Session"
                className="ldr-about-img-main"
              />
              <img
                src="/images/hero-office-entrance.jpg"
                alt="LDR Fleet Management Illuminated Corporate Entrance"
                className="ldr-about-img-sub"
              />
              <div className="ldr-experience-box">
                <h3>14+</h3>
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
                steps with clarity from our Burari (North Delhi) Registered Head
                Office and Manesar (Gurugram) Branch Office.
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
                    Dual NCR Hubs
                  </strong>
                  <span style={{ fontSize: 13.5 }}>
                    Registered Head Office in Burari (North Delhi) &amp; IMT
                    Manesar Branch serving Pan-India mandates.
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

      {/* 9. CANDIDATE SCREENING & WHY CHOOSE US */}
      <section className="ldr-why-choose-section">
        <div className="ldr-container">
          <div className="ldr-about-split">
            <div>
              <img
                src="/images/hero-workforce-team.jpg"
                alt="LDR Fleet Management Diverse Workforce Across Technical, Fleet and Corporate Sectors"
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

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 20,
                  justifyContent: 'flex-start',
                }}
              >
                {QUALITY_METRICS.map((metric) => (
                  <CircularGauge
                    key={metric.label}
                    percent={metric.percent}
                    label={metric.label}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. OVERLAPPING CTA STRIP (PDF PAGE 7 BANNER) */}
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
                  {SITE_CONFIG.strongerWorkforceBanner.title}
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', fontSize: 15 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Call Direct:</span>
                  {SITE_CONFIG.phones.map((p, idx) => (
                    <span key={p.raw}>
                      <a
                        href={p.telHref}
                        style={{ color: '#FFFFFF', fontWeight: 800 }}
                      >
                        {p.display}
                      </a>
                      {idx < SITE_CONFIG.phones.length - 1 ? ' • ' : ''}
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

      {/* 11. PORTAL ACCESS STRIP */}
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
    </>
  );
}
