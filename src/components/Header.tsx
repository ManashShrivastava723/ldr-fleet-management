import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Mail,
  Menu,
  MessageCircle,
  PhoneCall,
  Send,
  ShieldCheck,
  UserCheck,
  Building2,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useSiteSettings } from '../hooks/useSiteSettings';

export function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'portals' | 'policies' | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const { settings, policies, primaryCallHref, buildCvWhatsAppUrl, buildCvMailtoUrl } =
    useSiteSettings();

  const sendCvUrl = buildCvWhatsAppUrl();
  const sendCvEmailUrl = buildCvMailtoUrl();

  const closeDrawer = () => setDrawerOpen(false);
  const closeMenus = () => setOpenDropdown(null);

  useEffect(() => {
    setOpenDropdown(null);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <>
      {settings.sectionVisibility.topBar && (
        <div className="ldr-top-bar">
          <div className="ldr-fluid-container ldr-top-bar-inner">
            <div className="ldr-top-left">
              <span className="ldr-top-badge">ISO 9001:2015 Certified • Pan-India</span>
              {settings.topStripText && <span>{settings.topStripText}</span>}
            </div>
            <div className="ldr-top-right">
              <a href={sendCvEmailUrl} className="ldr-top-email" title="Send CV via Email">
                <Mail size={14} color="#D4AF4A" />
                <span>{settings.email}</span>
              </a>
              <a
                href={sendCvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ldr-top-cta-tab"
              >
                <Send size={14} />
                <span>Send CV to WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      <header className="ldr-navbar">
        <div className="ldr-fluid-container ldr-navbar-inner">
          <BrandLogo size="sm" showText={true} />

          <nav ref={navRef} className="ldr-nav-desktop" aria-label="Main Navigation">
            <ul className="ldr-nav-links">
              <li>
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `ldr-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/about"
                  className={({ isActive }) =>
                    `ldr-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  About Us
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/services"
                  className={({ isActive }) =>
                    `ldr-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Services
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/industries"
                  className={({ isActive }) =>
                    `ldr-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Industries
                </NavLink>
              </li>

              <li
                className={`ldr-dropdown ${openDropdown === 'portals' ? 'is-open' : ''}`}
                onMouseLeave={() => setOpenDropdown((prev) => (prev === 'portals' ? null : prev))}
              >
                <button
                  type="button"
                  className="ldr-nav-link"
                  aria-haspopup="true"
                  aria-expanded={openDropdown === 'portals'}
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === 'portals' ? null : 'portals'))
                  }
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <span>Portals</span>
                  <ChevronDown size={14} />
                </button>
                <div className="ldr-dropdown-menu">
                  <NavLink to="/employee-login" className="ldr-dropdown-item" onClick={closeMenus}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <UserCheck size={15} color="#D4AF4A" />
                      Employee Login
                    </span>
                  </NavLink>
                  <NavLink to="/employer-login" className="ldr-dropdown-item" onClick={closeMenus}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <Building2 size={15} color="#D4AF4A" />
                      Employer Login
                    </span>
                  </NavLink>
                </div>
              </li>

              <li
                className={`ldr-dropdown ${openDropdown === 'policies' ? 'is-open' : ''}`}
                onMouseLeave={() => setOpenDropdown((prev) => (prev === 'policies' ? null : prev))}
              >
                <button
                  type="button"
                  className="ldr-nav-link"
                  aria-haspopup="true"
                  aria-expanded={openDropdown === 'policies'}
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === 'policies' ? null : 'policies'))
                  }
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <span>Rules &amp; Policies</span>
                  <ChevronDown size={14} />
                </button>
                <div className="ldr-dropdown-menu" style={{ minWidth: 270 }}>
                  {policies.map((doc) => (
                    <NavLink
                      key={doc.slug}
                      to={`/${doc.slug}`}
                      className="ldr-dropdown-item"
                      onClick={closeMenus}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <ShieldCheck size={14} color="#D4AF4A" />
                        {doc.shortTitle}
                      </span>
                    </NavLink>
                  ))}
                </div>
              </li>

              <li>
                <NavLink
                  to="/contact"
                  className={({ isActive }) =>
                    `ldr-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  Contact
                </NavLink>
              </li>
            </ul>
          </nav>

          <div className="ldr-header-actions ldr-header-desktop-actions">
            <a
              href={sendCvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ldr-pill-btn variant-whatsapp is-compact"
              title="Send CV to WhatsApp"
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MessageCircle size={14} />
                <span>WhatsApp CV</span>
              </span>
              <span className="ldr-pill-circle">
                <Send size={13} />
              </span>
            </a>

            <a
              href={sendCvEmailUrl}
              className="ldr-pill-btn variant-email is-compact"
              title="Send CV via Email"
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Mail size={14} />
                <span>Email CV</span>
              </span>
              <span className="ldr-pill-circle">
                <Send size={13} />
              </span>
            </a>

            <a
              href={primaryCallHref}
              className="ldr-pill-btn variant-call is-compact"
              title={`Call ${settings.primaryPhone}`}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <PhoneCall size={14} />
                <span>Call Now</span>
              </span>
              <span className="ldr-pill-circle">
                <PhoneCall size={13} />
              </span>
            </a>
          </div>

          <button
            type="button"
            className="ldr-mobile-trigger"
            aria-label="Open Navigation Menu"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={22} />
          </button>
        </div>
      </header>

      {drawerOpen && (
        <>
          <div
            className="ldr-drawer-backdrop"
            onClick={closeDrawer}
            aria-hidden="true"
          />
          <aside className="ldr-drawer" aria-label="Mobile Navigation Drawer">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid var(--border-navy)',
                paddingBottom: 14,
              }}
            >
              <BrandLogo size="sm" showText={true} />
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close Menu"
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--gold-border)',
                  color: '#FFFFFF',
                  width: 38,
                  height: 38,
                  borderRadius: 8,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <a
                href={sendCvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ldr-pill-btn variant-whatsapp"
                onClick={closeDrawer}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Send size={15} />
                  <span>Send CV to WhatsApp</span>
                </span>
                <span className="ldr-pill-circle">
                  <MessageCircle size={16} />
                </span>
              </a>
              <a
                href={sendCvEmailUrl}
                className="ldr-pill-btn variant-email"
                onClick={closeDrawer}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Mail size={15} />
                  <span>Send CV via Email</span>
                </span>
                <span className="ldr-pill-circle">
                  <Send size={15} />
                </span>
              </a>
              <a
                href={primaryCallHref}
                className="ldr-pill-btn variant-call"
                onClick={closeDrawer}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <PhoneCall size={15} />
                  <span>Call {settings.primaryPhone}</span>
                </span>
                <span className="ldr-pill-circle">
                  <PhoneCall size={15} />
                </span>
              </a>
            </div>

            <div>
              <p className="ldr-label" style={{ marginBottom: 8 }}>
                Navigation
              </p>
              <div className="ldr-sidebar-list">
                <Link to="/" className="ldr-sidebar-link" onClick={closeDrawer}>
                  Home
                </Link>
                <Link to="/about" className="ldr-sidebar-link" onClick={closeDrawer}>
                  About Us
                </Link>
                <Link to="/services" className="ldr-sidebar-link" onClick={closeDrawer}>
                  Recruitment Services
                </Link>
                <Link to="/industries" className="ldr-sidebar-link" onClick={closeDrawer}>
                  Industries We Serve
                </Link>
                <Link to="/contact" className="ldr-sidebar-link" onClick={closeDrawer}>
                  Contact Us
                </Link>
              </div>
            </div>

            <div>
              <p className="ldr-label" style={{ marginBottom: 8 }}>
                Login Portals
              </p>
              <div className="ldr-sidebar-list">
                <Link to="/employee-login" className="ldr-sidebar-link" onClick={closeDrawer}>
                  Employee Login
                </Link>
                <Link to="/employer-login" className="ldr-sidebar-link" onClick={closeDrawer}>
                  Employer Login
                </Link>
              </div>
            </div>

            <div>
              <p className="ldr-label" style={{ marginBottom: 8 }}>
                Website Rules &amp; Compliance
              </p>
              <div className="ldr-sidebar-list">
                {policies.map((doc) => (
                  <Link
                    key={doc.slug}
                    to={`/${doc.slug}`}
                    className="ldr-sidebar-link"
                    onClick={closeDrawer}
                  >
                    {doc.shortTitle}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
