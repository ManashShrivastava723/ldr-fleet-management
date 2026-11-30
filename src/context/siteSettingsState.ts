import { createContext } from 'react';
import {
  DEFAULT_MEDIA_SLOTS,
  DEFAULT_SITE_SETTINGS,
  type SiteMediaItem,
  type SiteMediaSlotKey,
  type SiteSettings,
} from '../lib/adminBackend';
import {
  SITE_CONFIG,
  buildEmployerMailtoUrl,
  buildEmployerWhatsAppUrl,
  buildGeneralWhatsAppUrl,
  buildSendCvGmailUrl,
  buildSendCvMailtoUrl,
  buildSendCvWhatsAppUrl,
  buildWhatsAppUrl,
  type EmployerWhatsAppInput,
  type PhoneLine,
  type SendCvContactInput,
} from '../data/siteConfig';

export interface SiteSettingsContextValue {
  settings: SiteSettings;
  media: Record<SiteMediaSlotKey, SiteMediaItem>;
  primaryCallHref: string;
  whatsappDigits: string;
  phones: PhoneLine[];
  refreshSiteSettings: () => Promise<void>;
  buildCvWhatsAppUrl: (input?: SendCvContactInput) => string;
  buildCvMailtoUrl: (input?: SendCvContactInput) => string;
  buildCvGmailUrl: (input?: SendCvContactInput) => string;
  buildEmployerWaUrl: (input?: EmployerWhatsAppInput) => string;
  buildEmployerMailUrl: (input?: EmployerWhatsAppInput) => string;
  buildGeneralWaUrl: (topic?: string) => string;
  buildRawWhatsAppUrl: (message: string) => string;
}

const initialMedia = {} as Record<SiteMediaSlotKey, SiteMediaItem>;
DEFAULT_MEDIA_SLOTS.forEach((m) => {
  initialMedia[m.slot] = { ...m };
});

export const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_SITE_SETTINGS,
  media: initialMedia,
  primaryCallHref: SITE_CONFIG.primaryCallHref,
  whatsappDigits: SITE_CONFIG.primaryWhatsAppDigits,
  phones: SITE_CONFIG.phones,
  refreshSiteSettings: async () => {},
  buildCvWhatsAppUrl: (input) => buildSendCvWhatsAppUrl(input),
  buildCvMailtoUrl: (input) => buildSendCvMailtoUrl(input),
  buildCvGmailUrl: (input) => buildSendCvGmailUrl(input),
  buildEmployerWaUrl: (input) => buildEmployerWhatsAppUrl(input),
  buildEmployerMailUrl: (input) => buildEmployerMailtoUrl(input),
  buildGeneralWaUrl: (topic) => buildGeneralWhatsAppUrl(topic),
  buildRawWhatsAppUrl: (msg) => buildWhatsAppUrl(msg),
});
