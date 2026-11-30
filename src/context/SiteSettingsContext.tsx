import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_MEDIA_SLOTS,
  DEFAULT_SITE_SETTINGS,
  fetchSiteMedia,
  fetchSiteSettings,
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
  normalizeTelHref,
  normalizeWhatsAppDigits,
  type PhoneLine,
} from '../data/siteConfig';
import { SiteSettingsContext } from './siteSettingsState';

function buildInitialMedia(): Record<SiteMediaSlotKey, SiteMediaItem> {
  const map = {} as Record<SiteMediaSlotKey, SiteMediaItem>;
  DEFAULT_MEDIA_SLOTS.forEach((m) => {
    map[m.slot] = { ...m };
  });
  return map;
}

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [media, setMedia] = useState<Record<SiteMediaSlotKey, SiteMediaItem>>(buildInitialMedia);

  const refreshSiteSettings = useCallback(async () => {
    const [nextSettings, nextMedia] = await Promise.all([
      fetchSiteSettings(),
      fetchSiteMedia(),
    ]);
    setSettings(nextSettings);
    setMedia(nextMedia);
  }, []);

  useEffect(() => {
    void refreshSiteSettings();
  }, [refreshSiteSettings]);

  const value = useMemo(() => {
    const whatsappDigits = normalizeWhatsAppDigits(settings.whatsappNumber || settings.primaryPhone);
    const primaryCallHref = normalizeTelHref(settings.primaryPhone);
    const override = {
      whatsappDigits,
      email: settings.email || SITE_CONFIG.email,
    };

    const phones: PhoneLine[] = [
      {
        label: SITE_CONFIG.phones[0]?.label ?? 'Primary Recruitment, Calling & WhatsApp CV Desk',
        raw: settings.primaryPhone.replace(/\D/g, '') || '9319873780',
        display: settings.primaryPhone || SITE_CONFIG.primaryCallDisplay,
        telHref: primaryCallHref,
        waHref: `https://wa.me/${whatsappDigits}`,
      },
    ];

    if (settings.secondaryPhone.trim()) {
      const secDigits = normalizeWhatsAppDigits(settings.secondaryPhone);
      phones.push({
        label: SITE_CONFIG.phones[1]?.label ?? 'Employer & Corporate Coordination Desk',
        raw: settings.secondaryPhone.replace(/\D/g, '') || '9810497750',
        display: settings.secondaryPhone.trim(),
        telHref: normalizeTelHref(settings.secondaryPhone),
        waHref: `https://wa.me/${secDigits}`,
      });
    }

    return {
      settings,
      media,
      primaryCallHref,
      whatsappDigits,
      phones,
      refreshSiteSettings,
      buildCvWhatsAppUrl: (input = {}) => buildSendCvWhatsAppUrl(input, override),
      buildCvMailtoUrl: (input = {}) => buildSendCvMailtoUrl(input, override),
      buildCvGmailUrl: (input = {}) => buildSendCvGmailUrl(input, override),
      buildEmployerWaUrl: (input = {}) => buildEmployerWhatsAppUrl(input, override),
      buildEmployerMailUrl: (input = {}) => buildEmployerMailtoUrl(input, override),
      buildGeneralWaUrl: (topic?: string) => buildGeneralWhatsAppUrl(topic, override),
      buildRawWhatsAppUrl: (msg: string) => buildWhatsAppUrl(msg, whatsappDigits),
    };
  }, [settings, media, refreshSiteSettings]);

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  );
}
