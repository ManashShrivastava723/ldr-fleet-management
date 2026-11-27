import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle, PhoneCall } from 'lucide-react';
import { SITE_CONFIG, buildSendCvWhatsAppUrl } from '../data/siteConfig';

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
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
        href={buildSendCvWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className="ldr-float-circle is-whatsapp"
        aria-label="Send CV on WhatsApp"
        title="Send CV on WhatsApp"
      >
        <MessageCircle size={22} />
        <span className="ldr-float-tooltip">Send CV on WhatsApp</span>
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
  );
}
