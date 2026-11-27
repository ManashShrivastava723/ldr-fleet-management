import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageBreadcrumbProps {
  title: string;
  trail: { label: string; to?: string }[];
  subtitle?: string;
}

export function PageBreadcrumb({ title, trail, subtitle }: PageBreadcrumbProps) {
  return (
    <section className="ldr-breadcrumb">
      <div className="ldr-container">
        <div className="ldr-breadcrumb-trail" style={{ marginBottom: 12 }}>
          <Link to="/">Home</Link>
          {trail.map((item, idx) => (
            <span
              key={`${item.label}-${idx}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <ChevronRight size={14} color="#D4AF4A" />
              {item.to ? (
                <Link to={item.to}>{item.label}</Link>
              ) : (
                <span style={{ color: 'var(--gold)', fontWeight: 700 }}>
                  {item.label}
                </span>
              )}
            </span>
          ))}
        </div>
        <h1 className="ldr-breadcrumb-title">{title}</h1>
        {subtitle && (
          <p style={{ maxWidth: 740, marginBottom: 0, fontSize: 16 }}>
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
