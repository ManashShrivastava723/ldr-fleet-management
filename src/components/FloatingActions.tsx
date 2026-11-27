import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle, PhoneCall, Send } from 'lucide-react';
import { SITE_CONFIG, buildSendCvWhatsAppUrl } from '../data/siteConfig';

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const sendCvHref = buildSendCvWhatsAppUrl();

  return (
    <>
      {/* Desktop & Tablet Right-Edge Floating Rail */}
      <div className="ldr-floating-rail" aria-label="Quick WhatsApp and Call Actions">
        {showTop && (
          <button
            type="button"
            className="ldr-float-circle is-top"
            aria-label="Scroll to top"
            title="Back to Top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowUp size={20} />
            <span className="ldr-float-tooltip">Back to Top</span>
          </button>
        )}

        <a
          href={sendCvHref}
          target="_blank"
          rel="noopener noreferrer"
          className="ldr-float-circle is-whatsapp"
          aria-label="Send CV to WhatsApp"
          title="Send CV to WhatsApp"
        >
          <MessageCircle size={22} />
          <span className="ldr-float-tooltip">Send CV to WhatsApp</span>
        </a>

        <a
          href={SITE_CONFIG.primaryCallHref}
          className="ldr-float-circle is-call"
          aria-label={`Call ${SITE_CONFIG.primaryCallDisplay}`}
          title={`Call ${SITE_CONFIG.primaryCallDisplay}`}
        >
          <PhoneCall size={20} />
          <span className="ldr-float-tooltip">Call {SITE_CONFIG.primaryCallDisplay}</span>
        </a>
      </div>

      {/* Mobile Fixed Bottom Action Bar (prevents floating icons from covering inputs) */}
      <div className="ldr-mobile-bottom-bar" aria-label="Mobile Quick Actions">
        <a
          href={sendCvHref}
          target="_blank"
          rel="noopener noreferrer"
          className="ldr-mobile-bar-btn is-whatsapp"
        >
          <Send size={15} />
          <span>Send CV to WhatsApp</span>
        </a>

        <a
          href={SITE_CONFIG.primaryCallHref}
          className="ldr-mobile-bar-btn is-call"
        >
          <PhoneCall size={15} />
          <span>Call Now</span>
        </a>

        {showTop && (
          <button
            type="button"
            className="ldr-mobile-bar-top"
            aria-label="Scroll to top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowUp size={17} />
          </button>
        )}
      </div>
    </>
  );
}
