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
import { SITE_CONFIG, buildSendCvWhatsAppUrl } from '../data/siteConfig';

export function Footer() {
  const sendCvHref = buildSendCvWhatsAppUrl();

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
              solutions.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
              <a
                href={sendCvHref}
                target="_blank"
                rel="noopener noreferrer"
                className="ldr-pill-btn variant-whatsapp is-compact"
              >
                <span>Send CV on WhatsApp</span>
                <span className="ldr-pill-circle">
                  <MessageCircle size={14} />
                </span>
              </a>
              <a
                href={SITE_CONFIG.primaryCallHref}
                className="ldr-pill-btn variant-call is-compact"
              >
                <span>Call Helpline</span>
                <span className="ldr-pill-circle">
                  <PhoneCall size={14} />
                </span>
              </a>
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: 'var(--gold)' }}>
              <Globe size={15} />
              <span>{SITE_CONFIG.websiteDisplay}</span>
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
                <Link to="/opening-jobs">Current Openings</Link>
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
            </ul>
          </div>

          <div>
            <h4 className="ldr-footer-title">Policies &amp; Legal</h4>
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
                  <span>{SITE_CONFIG.offices.headOffice.address}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <MapPin size={17} color="#D4AF4A" style={{ flexShrink: 0, marginTop: 3 }} />
                <div>
                  <strong style={{ color: '#FFFFFF', display: 'block', fontSize: 13 }}>
                    {SITE_CONFIG.offices.branchOffice.badge}
                  </strong>
                  <span>{SITE_CONFIG.offices.branchOffice.address}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <PhoneCall size={17} color="#D4AF4A" style={{ flexShrink: 0, marginTop: 3 }} />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px' }}>
                  {SITE_CONFIG.phones.map((p) => (
                    <a
                      key={p.raw}
                      href={p.telHref}
                      style={{ color: '#FFFFFF', fontWeight: 700 }}
                    >
                      {p.raw}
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
                  WhatsApp CV Desk: +91 89559 63097
                </a>
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Mail size={17} color="#D4AF4A" style={{ flexShrink: 0 }} />
                <a href={`mailto:${SITE_CONFIG.email}`} style={{ wordBreak: 'break-word' }}>
                  {SITE_CONFIG.email}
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
            <span>Recruitment Disclaimer &amp; Anti-Fraud Notice</span>
          </div>
          <p style={{ marginBottom: 6, color: '#FFFFFF', fontWeight: 600 }}>
            {SITE_CONFIG.govDisclaimer}
          </p>
          <p style={{ marginBottom: 0, fontSize: 13 }}>
            {SITE_CONFIG.antiFraudShortNotice}{' '}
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
            {SITE_CONFIG.tagline}
          </span>
        </div>
      </div>
    </footer>
  );
}
