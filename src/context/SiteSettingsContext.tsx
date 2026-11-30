import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_BRANCHES,
  DEFAULT_JOB_SECTORS,
  DEFAULT_LEGAL_DOCUMENTS,
  DEFAULT_MANAGED_POLICIES,
  DEFAULT_MEDIA_SLOTS,
  DEFAULT_SITE_SETTINGS,
  fetchActiveBranches,
  fetchActiveJobSectors,
  fetchActiveLegalDocs,
  fetchActivePolicies,
  fetchSiteMedia,
  fetchSiteSettings,
  type JobSectorItem,
  type LegalDocumentItem,
  type ManagedPolicyDocument,
  type OfficeBranch,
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
  isOwnerPhoneNumber,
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
  const [branches, setBranches] = useState<OfficeBranch[]>(DEFAULT_BRANCHES);
  const [policies, setPolicies] = useState<ManagedPolicyDocument[]>(DEFAULT_MANAGED_POLICIES);
  const [allPoliciesLoaded, setAllPoliciesLoaded] = useState(false);
  const [legalDocs, setLegalDocs] = useState<LegalDocumentItem[]>(DEFAULT_LEGAL_DOCUMENTS);
  const [sectors, setSectors] = useState<JobSectorItem[]>(DEFAULT_JOB_SECTORS);
  const [allSectorsLoaded, setAllSectorsLoaded] = useState(false);

  const refreshSiteSettings = useCallback(async () => {
    const [
      nextSettings,
      nextMedia,
      nextBranches,
      nextPolicies,
      nextLegalDocs,
      nextSectors,
    ] = await Promise.all([
      fetchSiteSettings(),
      fetchSiteMedia(),
      fetchActiveBranches(),
      fetchActivePolicies(),
      fetchActiveLegalDocs(),
      fetchActiveJobSectors(),
    ]);
    setSettings(nextSettings);
    setMedia(nextMedia);
    setBranches(nextBranches);
    setPolicies(nextPolicies);
    setAllPoliciesLoaded(true);
    setLegalDocs(nextLegalDocs);
    setSectors(nextSectors);
    setAllSectorsLoaded(true);
  }, []);

  useEffect(() => {
    void refreshSiteSettings();
  }, [refreshSiteSettings]);

  const value = useMemo(() => {
    const safePrimaryPhone = isOwnerPhoneNumber(settings.primaryPhone)
      ? SITE_CONFIG.primaryCallDisplay
      : settings.primaryPhone || SITE_CONFIG.primaryCallDisplay;

    const safeWhatsappRaw = isOwnerPhoneNumber(settings.whatsappNumber)
      ? SITE_CONFIG.primaryCallDisplay
      : settings.whatsappNumber || safePrimaryPhone;

    const whatsappDigits = normalizeWhatsAppDigits(safeWhatsappRaw);
    const primaryCallHref = normalizeTelHref(safePrimaryPhone);
    const override = {
      whatsappDigits,
      email: settings.email || SITE_CONFIG.email,
    };

    const phones: PhoneLine[] = [
      {
        label: 'Primary Recruitment & Calling Desk',
        raw: safePrimaryPhone.replace(/\D/g, '') || '9319873780',
        display: safePrimaryPhone,
        telHref: primaryCallHref,
        waHref: `https://wa.me/${whatsappDigits}`,
      },
    ];

    const altPhoneTrimmed = (settings.alternativePhone || '').trim();
    if (altPhoneTrimmed && !isOwnerPhoneNumber(altPhoneTrimmed)) {
      const altDigits = normalizeWhatsAppDigits(altPhoneTrimmed);
      phones.push({
        label: 'Alternative Recruitment & Support Desk',
        raw: altPhoneTrimmed.replace(/\D/g, ''),
        display: altPhoneTrimmed,
        telHref: normalizeTelHref(altPhoneTrimmed),
        waHref: `https://wa.me/${altDigits}`,
      });
    }

    const whatsappLines: PhoneLine[] = [
      {
        label: 'Primary WhatsApp CV Desk',
        raw: safeWhatsappRaw.replace(/\D/g, '') || '9319873780',
        display: safeWhatsappRaw,
        telHref: normalizeTelHref(safeWhatsappRaw),
        waHref: `https://wa.me/${whatsappDigits}`,
      },
    ];

    const altWaTrimmed = (settings.alternativeWhatsapp || '').trim();
    let alternativeWhatsappDigits: string | null = null;
    if (altWaTrimmed && !isOwnerPhoneNumber(altWaTrimmed)) {
      const altWaDigits = normalizeWhatsAppDigits(altWaTrimmed);
      alternativeWhatsappDigits = altWaDigits;
      whatsappLines.push({
        label: 'Alternative WhatsApp Desk',
        raw: altWaTrimmed.replace(/\D/g, ''),
        display: altWaTrimmed,
        telHref: normalizeTelHref(altWaTrimmed),
        waHref: `https://wa.me/${altWaDigits}`,
      });
    }

    return {
      settings,
      media,
      branches,
      policies,
      allPoliciesLoaded,
      legalDocs,
      sectors,
      allSectorsLoaded,
      primaryCallHref,
      whatsappDigits,
      alternativeWhatsappDigits,
      phones,
      whatsappLines,
      refreshSiteSettings,
      buildCvWhatsAppUrl: (input = {}) => buildSendCvWhatsAppUrl(input, override),
      buildCvMailtoUrl: (input = {}) => buildSendCvMailtoUrl(input, override),
      buildCvGmailUrl: (input = {}) => buildSendCvGmailUrl(input, override),
      buildEmployerWaUrl: (input = {}) => buildEmployerWhatsAppUrl(input, override),
      buildEmployerMailUrl: (input = {}) => buildEmployerMailtoUrl(input, override),
      buildGeneralWaUrl: (topic?: string) => buildGeneralWhatsAppUrl(topic, override),
      buildRawWhatsAppUrl: (msg: string) => buildWhatsAppUrl(msg, whatsappDigits),
    };
  }, [
    settings,
    media,
    branches,
    policies,
    allPoliciesLoaded,
    legalDocs,
    sectors,
    allSectorsLoaded,
    refreshSiteSettings,
  ]);

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  );
}
