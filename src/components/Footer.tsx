import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  PhoneCall,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { POLICY_DOCUMENTS } from '../data/policies';
import { SITE_CONFIG } from '../data/siteConfig';
import { useSiteSettings } from '../hooks/useSiteSettings';

export function Footer() {
  const {
    settings,
    primaryCallHref,
    phones,
    buildCvWhatsAppUrl,
    buildCvMailtoUrl,
  } = useSiteSettings();
  const sendCvHref = buildCvWhatsAppUrl();
  const sendCvEmailHref = buildCvMailtoUrl();

  return (
    <footer className="ldr-footer">
      <div className="ldr-container">
        <div className="ldr-footer-grid">
          <div>
            <div style={{ marginBottom: 18 }}>
              <BrandLogo size="md" showText={true} />
            </div>
            <p style={{ fontSize: 14.5, lineHeight: 1.65, marginBottom: 18 }}>
              {SITE_CONFIG.companyName} connects job seekers with private-sector
              opportunities and selected government-sector vacancy information
              while supporting businesses across India with dependable workforce
              mobility solutions.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
              <a
                href={sendCvHref}
                target="_blank"
                rel="noopener noreferrer"
                className="ldr-pill-btn variant-whatsapp is-compact"
              >
                <span>Send CV to WhatsApp</span>
                <span className="ldr-pill-circle">
                  <MessageCircle size={14} />
                </span>
              </a>
              <a
                href={sendCvEmailHref}
                className="ldr-pill-btn variant-email is-compact"
              >
                <span>Send CV via Email</span>
                <span className="ldr-pill-circle">
                  <Mail size={14} />
                </span>
              </a>
              <a
                href={primaryCallHref}
                className="ldr-pill-btn variant-call is-compact"
              >
                <span>Call {settings.primaryPhone}</span>
                <span className="ldr-pill-circle">
                  <PhoneCall size={14} />
                </span>
              </a>
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: 'var(--gold)' }}>
              <Globe size={15} />
              <span>
                {SITE_CONFIG.websiteDisplay} • ISO 9001:2015 Certified
              </span>
            </div>
          </div>

          <div>
            <h4 className="ldr-footer-title">Quick Links</h4>
            <ul className="ldr-footer-list">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/about">About Us</Link>
              </li>
              <li>
                <Link to="/services">Services &amp; Solutions</Link>
              </li>
              <li>
                <Link to="/industries">Industries We Serve</Link>
              </li>
              <li>
                <Link to="/contact">Contact Us</Link>
              </li>
              <li>
                <Link to="/employee-login">Employee Login</Link>
              </li>
              <li>
                <Link to="/employer-login">Employer Login</Link>
              </li>
              <li>
                <Link to="/admin">Admin Panel</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="ldr-footer-title">Website Rules &amp; Policies</h4>
            <ul className="ldr-footer-list">
              {POLICY_DOCUMENTS.map((doc) => (
                <li key={doc.slug}>
                  <Link to={`/${doc.slug}`}>{doc.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="ldr-footer-title">Connect With Us</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 14 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <MapPin size={17} color="#D4AF4A" style={{ flexShrink: 0, marginTop: 3 }} />
                <div>
                  <strong style={{ color: '#FFFFFF', display: 'block', fontSize: 13 }}>
                    {SITE_CONFIG.offices.headOffice.badge}
                  </strong>
                  <span>{settings.headOfficeAddress}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <MapPin size={17} color="#D4AF4A" style={{ flexShrink: 0, marginTop: 3 }} />
                <div>
                  <strong style={{ color: '#FFFFFF', display: 'block', fontSize: 13 }}>
                    {SITE_CONFIG.offices.branchOffice.badge}
                  </strong>
                  <span>{settings.branchOfficeAddress}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <PhoneCall size={17} color="#D4AF4A" style={{ flexShrink: 0, marginTop: 3 }} />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px' }}>
                  {phones.map((p) => (
                    <a
                      key={p.raw + p.display}
                      href={p.telHref}
                      style={{ color: '#FFFFFF', fontWeight: 700 }}
                    >
                      {p.display}
                    </a>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <MessageCircle size={17} color="#25D366" style={{ flexShrink: 0 }} />
                <a
                  href={sendCvHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#25D366', fontWeight: 700 }}
                >
                  WhatsApp CV Desk: {settings.whatsappNumber || settings.primaryPhone}
                </a>
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Mail size={17} color="#93C5FD" style={{ flexShrink: 0 }} />
                <a href={sendCvEmailHref} style={{ wordBreak: 'break-word', color: '#93C5FD', fontWeight: 700 }}>
                  Email CV Desk: {settings.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            background: 'rgba(24, 40, 74, 0.72)',
            border: '1px solid var(--gold-border)',
            borderRadius: 12,
            padding: '16px 20px',
            marginBottom: 24,
            fontSize: 13.5,
            lineHeight: 1.6,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: 'var(--gold)',
              fontWeight: 800,
              marginBottom: 6,
            }}
          >
            <AlertTriangle size={16} />
            <span>Recruitment Disclaimer, Statutory Credentials &amp; Anti-Fraud Notice</span>
          </div>
          <p style={{ marginBottom: 6, color: '#FFFFFF', fontWeight: 600 }}>
            {settings.govDisclaimer}
          </p>
          <p style={{ marginBottom: 6, fontSize: 13, color: 'var(--gold)' }}>
            Registered Proprietorship: {SITE_CONFIG.registrations.tradeName} • GSTIN:{' '}
            {SITE_CONFIG.registrations.gstin} • Delhi Labour Reg:{' '}
            {SITE_CONFIG.registrations.labourCertificateNo} • Udyam:{' '}
            {SITE_CONFIG.registrations.udyamNumber} • ISO 9001:2015:{' '}
            {SITE_CONFIG.registrations.isoCertificateNo}
          </p>
          <p style={{ marginBottom: 0, fontSize: 13 }}>
            {settings.antiFraudShortNotice}{' '}
            <Link
              to="/recruitment-disclaimer"
              style={{ color: 'var(--gold)', fontWeight: 700, textDecoration: 'underline' }}
            >
              Read Full Disclaimer
            </Link>{' '}
            •{' '}
            <Link
              to="/anti-fraud-notice"
              style={{ color: 'var(--gold)', fontWeight: 700, textDecoration: 'underline' }}
            >
              Anti-Fraud Notice
            </Link>
          </p>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border-navy)',
            padding: '18px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: 13.5,
            color: 'var(--text-muted)',
          }}
        >
          <span>
            © {SITE_CONFIG.year} {SITE_CONFIG.companyName}. All Rights Reserved.
          </span>
          <span>
            {SITE_CONFIG.strongerWorkforceBanner.title} —{' '}
            {SITE_CONFIG.strongerWorkforceBanner.subtitle}
          </span>
        </div>
      </div>
    </footer>
  );
}
