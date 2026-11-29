import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Mail, MessageCircle, PhoneCall, Send } from 'lucide-react';
import {
  SITE_CONFIG,
  buildSendCvMailtoUrl,
  buildSendCvWhatsAppUrl,
  buildWhatsAppUrl,
  type SendCvContactInput,
} from '../data/siteConfig';

interface BaseBtnProps {
  label?: string;
  compact?: boolean;
  className?: string;
  icon?: ReactNode;
}

export function SendCvWhatsAppButton({
  label = 'Send CV to WhatsApp',
  compact = false,
  className = '',
  cvContext,
}: BaseBtnProps & { cvContext?: SendCvContactInput }) {
  const href = buildSendCvWhatsAppUrl(cvContext);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`ldr-pill-btn variant-whatsapp ${compact ? 'is-compact' : ''} ${className}`}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <Send size={compact ? 14 : 15} />
        <span>{label}</span>
      </span>
      <span className="ldr-pill-circle">
        <MessageCircle size={compact ? 15 : 17} />
      </span>
    </a>
  );
}

export function SendCvEmailButton({
  label = 'Send CV via Email',
  compact = false,
  className = '',
  cvContext,
}: BaseBtnProps & { cvContext?: SendCvContactInput }) {
  const href = buildSendCvMailtoUrl(cvContext);
  return (
    <a
      href={href}
      className={`ldr-pill-btn variant-email ${compact ? 'is-compact' : ''} ${className}`}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <Mail size={compact ? 14 : 15} />
        <span>{label}</span>
      </span>
      <span className="ldr-pill-circle">
        <Send size={compact ? 14 : 15} />
      </span>
    </a>
  );
}

export function WhatsAppDirectButton({
  label = 'WhatsApp Us',
  message,
  compact = false,
  variant = 'whatsapp',
  className = '',
}: BaseBtnProps & {
  message?: string;
  variant?: 'whatsapp' | 'gold';
}) {
  const href = buildWhatsAppUrl(
    message ??
      'Hello LDR Fleet Management Team, I would like to connect regarding hiring / career support.',
  );
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`ldr-pill-btn ${variant === 'gold' ? 'variant-gold' : 'variant-whatsapp'} ${
        compact ? 'is-compact' : ''
      } ${className}`}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <MessageCircle size={compact ? 15 : 16} />
        <span>{label}</span>
      </span>
      <span className="ldr-pill-circle">
        <ChevronRight size={compact ? 16 : 18} />
      </span>
    </a>
  );
}

export function CallNowButton({
  label = `Call ${SITE_CONFIG.primaryCallDisplay}`,
  href = SITE_CONFIG.primaryCallHref,
  compact = false,
  variant = 'call',
  className = '',
}: BaseBtnProps & {
  href?: string;
  variant?: 'call' | 'gold' | 'outline-light';
}) {
  const variantClass =
    variant === 'gold'
      ? 'variant-gold'
      : variant === 'outline-light'
        ? 'variant-outline-light'
        : 'variant-call';
  return (
    <a
      href={href}
      className={`ldr-pill-btn ${variantClass} ${compact ? 'is-compact' : ''} ${className}`}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <PhoneCall size={compact ? 14 : 15} />
        <span>{label}</span>
      </span>
      <span className="ldr-pill-circle">
        <PhoneCall size={compact ? 14 : 16} />
      </span>
    </a>
  );
}

export function PillRouteButton({
  to,
  label,
  variant = 'gold',
  compact = false,
  className = '',
}: {
  to: string;
  label: string;
  variant?: 'gold' | 'call' | 'outline-light';
  compact?: boolean;
  className?: string;
}) {
  const variantClass =
    variant === 'call'
      ? 'variant-call'
      : variant === 'outline-light'
        ? 'variant-outline-light'
        : 'variant-gold';
  return (
    <Link
      to={to}
      className={`ldr-pill-btn ${variantClass} ${compact ? 'is-compact' : ''} ${className}`}
    >
      <span>{label}</span>
      <span className="ldr-pill-circle">
        <ChevronRight size={compact ? 16 : 18} />
      </span>
    </Link>
  );
}
