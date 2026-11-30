import { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { sanitizeExternalUrl } from '../data/siteConfig';

export function DocumentViewerLink({
  url,
  title,
  label = 'View Document',
}: {
  url: string;
  title: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const safeUrl = sanitizeExternalUrl(url);
  if (!safeUrl) return null;

  const isDataImage = safeUrl.startsWith('data:image/');

  if (!isDataImage) {
    return (
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          fontSize: 12.5,
          color: 'var(--gold)',
          fontWeight: 700,
          textDecoration: 'underline',
        }}
      >
        <span>{label}</span>
        <ExternalLink size={12} />
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          background: 'none',
          border: 'none',
          padding: 0,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          fontSize: 12.5,
          color: 'var(--gold)',
          fontWeight: 700,
          textDecoration: 'underline',
          cursor: 'pointer',
        }}
      >
        <span>{label}</span>
        <ExternalLink size={12} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            background: 'rgba(5, 10, 20, 0.85)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--gold-border)',
              borderRadius: 14,
              padding: 16,
              maxWidth: 'min(92vw, 760px)',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <strong style={{ color: 'var(--gold)', fontSize: 15 }}>{title}</strong>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close document preview"
                style={{
                  background: 'rgba(11, 20, 36, 0.8)',
                  border: '1px solid var(--gold-border)',
                  color: '#fff',
                  borderRadius: 8,
                  width: 32,
                  height: 32,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={16} />
              </button>
            </div>
            <img
              src={safeUrl}
              alt={title}
              style={{
                maxWidth: '100%',
                maxHeight: 'calc(90vh - 96px)',
                objectFit: 'contain',
                borderRadius: 8,
                background: '#0b1424',
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
