import { Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import {
  CallNowButton,
  SendCvEmailButton,
  SendCvWhatsAppButton,
  WhatsAppDirectButton,
} from '../components/ActionButtons';
import { PageBreadcrumb } from '../components/PageBreadcrumb';
import { POLICY_DOCUMENTS } from '../data/policies';

interface PolicyPageProps {
  slug: string;
}

export function PolicyPage({ slug }: PolicyPageProps) {
  const doc =
    POLICY_DOCUMENTS.find((item) => item.slug === slug) ?? POLICY_DOCUMENTS[0];

  return (
    <>
      <PageBreadcrumb
        title={doc.title}
        subtitle={doc.subtitle}
        trail={[{ label: 'Website Rules & Policies' }, { label: doc.shortTitle }]}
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
            {/* Left Policy Navigation */}
            <aside className="ldr-panel" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <h3 style={{ fontSize: 17, color: 'var(--gold)', marginBottom: 12 }}>
                  Website Rules &amp; Policies
                </h3>
                <ul className="ldr-sidebar-list">
                  {POLICY_DOCUMENTS.map((item) => (
                    <li key={item.slug}>
                      <Link
                        to={`/${item.slug}`}
                        className={`ldr-sidebar-link ${item.slug === doc.slug ? 'active' : ''}`}
                      >
                        <span>{item.shortTitle}</span>
                        <ChevronRight size={15} />
                      </Link>
                    </li>
                  ))}
                </ul>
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
                  Have a verification or policy question?
                </p>
                <WhatsAppDirectButton
                  compact={true}
                  label="WhatsApp Helpdesk"
                  message={`Hello LDR Fleet Management, I have a question regarding your ${doc.title}.`}
                />
                <CallNowButton compact={true} />
              </div>
            </aside>

            {/* Main Policy Document Body */}
            <article className="ldr-panel" style={{ borderLeft: '4px solid var(--gold)' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 16,
                  paddingBottom: 14,
                  borderBottom: '1px solid var(--border-navy)',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12.5,
                    fontWeight: 800,
                    color: 'var(--gold)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                  }}
                >
                  <ShieldCheck size={16} /> {doc.badgeText}
                </span>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Last Updated: <strong style={{ color: '#FFFFFF' }}>{doc.lastUpdated}</strong>
                </span>
              </div>

              <h2 style={{ fontSize: 28, marginBottom: 12 }}>{doc.title}</h2>
              <p
                style={{
                  color: '#FFFFFF',
                  fontWeight: 600,
                  background: 'rgba(16, 28, 48, 0.72)',
                  border: '1px solid var(--gold-border)',
                  borderRadius: 10,
                  padding: '14px 16px',
                  marginBottom: 24,
                }}
              >
                {doc.summary}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {doc.sections.map((sec) => (
                  <section key={sec.heading}>
                    <h3 style={{ fontSize: 19, color: 'var(--gold)', marginBottom: 8 }}>
                      {sec.heading}
                    </h3>
                    {sec.paragraphs.map((para) => (
                      <p key={para} style={{ marginBottom: 10 }}>
                        {para}
                      </p>
                    ))}
                    {sec.bullets && (
                      <ul
                        style={{
                          margin: '8px 0 0',
                          paddingLeft: 20,
                          color: 'var(--text-secondary)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                        }}
                      >
                        {sec.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>

              <div
                style={{
                  marginTop: 28,
                  paddingTop: 20,
                  borderTop: '1px solid var(--border-navy)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <SendCvWhatsAppButton compact={true} label="Send CV to WhatsApp" />
                <SendCvEmailButton compact={true} label="Send CV via Email" />
                <CallNowButton compact={true} />
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
