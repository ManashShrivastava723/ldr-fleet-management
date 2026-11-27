import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../data/siteConfig';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  linkToHome?: boolean;
}

export function BrandLogo({
  size = 'md',
  showText = true,
  linkToHome = true,
}: BrandLogoProps) {
  const imgDimensions =
    size === 'sm' ? 42 : size === 'lg' ? 62 : 48;

  const content = (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
      <span className="ldr-logo-badge">
        <img
          src="/logo.png"
          alt="LDR Fleet Management Logo"
          width={imgDimensions}
          height={imgDimensions}
          style={{ width: imgDimensions, height: imgDimensions }}
        />
      </span>
      {showText && (
        <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
          <span
            style={{
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: size === 'lg' ? 20 : size === 'sm' ? 15 : 17,
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            {SITE_CONFIG.companyName}
          </span>
          <span
            style={{
              color: 'var(--gold)',
              fontWeight: 700,
              fontSize: size === 'sm' ? 10 : 11,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            Workforce &amp; Recruitment
          </span>
        </span>
      )}
    </div>
  );

  if (!linkToHome) return content;

  return (
    <Link to="/" aria-label="LDR Fleet Management Home" style={{ display: 'inline-flex' }}>
      {content}
    </Link>
  );
}
