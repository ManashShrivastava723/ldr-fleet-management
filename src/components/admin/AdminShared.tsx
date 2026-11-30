import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Copy, X } from 'lucide-react';
import { isPermissionDeniedError } from '../../lib/adminBackend';
import { FIRESTORE_RULES_SNIPPET } from './adminFormatters';

export function AdminAlert({
  error,
  success,
  onClear,
}: {
  error: string;
  success?: string;
  onClear: () => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!error && !success) return null;

  if (success && !error) {
    return (
      <div className="admin-alert is-success" role="status">
        <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
        <span style={{ flex: 1 }}>{success}</span>
        <button type="button" className="admin-alert-close" onClick={onClear} aria-label="Dismiss">
          <X size={15} />
        </button>
      </div>
    );
  }

  const showRulesHelp = isPermissionDeniedError(error);

  return (
    <div className="admin-alert is-error" role="alert">
      <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, marginBottom: showRulesHelp ? 8 : 0 }}>{error}</div>
        {showRulesHelp && (
          <div style={{ fontSize: 12.5, lineHeight: 1.55, opacity: 0.95 }}>
            <div>
              <strong>Quick Fix (30 sec):</strong> Go to{' '}
              <a
                href="https://console.firebase.google.com/project/ldr-fleet-b1f90/firestore/rules"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--gold)', textDecoration: 'underline', fontWeight: 700 }}
              >
                Firebase Console → Firestore Rules
              </a>
              , paste these rules, and click <strong>Publish</strong>:
            </div>
            <pre className="admin-rules-code">{FIRESTORE_RULES_SNIPPET}</pre>
            <button
              type="button"
              className="admin-action-btn"
              onClick={() => {
                void navigator.clipboard?.writeText(FIRESTORE_RULES_SNIPPET).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                });
              }}
            >
              <Copy size={13} />
              <span>{copied ? 'Copied Rules!' : 'Copy Firestore Rules'}</span>
            </button>
          </div>
        )}
      </div>
      <button type="button" className="admin-alert-close" onClick={onClear} aria-label="Dismiss">
        <X size={15} />
      </button>
    </div>
  );
}
