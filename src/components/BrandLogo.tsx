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
    <div className="ldr-brand-wrap">
      <span className="ldr-logo-badge">
        <img
          src="/logo.png"
          alt="LDR Fleet Management Logo"
          width={imgDimensions}
          height={imgDimensions}
          className="ldr-brand-badge-img"
          style={{ width: imgDimensions, height: imgDimensions }}
        />
      </span>
      {showText && (
        <span className="ldr-brand-text">
          <span
            className="ldr-brand-title"
            style={{
              fontSize: size === 'lg' ? 20 : size === 'sm' ? 15.5 : 17,
            }}
          >
            {SITE_CONFIG.companyName}
          </span>
          <span
            className="ldr-brand-sub"
            style={{
              fontSize: size === 'sm' ? 10 : 11,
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
    <Link to="/" aria-label="LDR Fleet Management Home" className="ldr-brand-link">
      {content}
    </Link>
  );
}
