import { createContext } from 'react';
import {
  DEFAULT_BRANCHES,
  DEFAULT_JOB_SECTORS,
  DEFAULT_LEGAL_DOCUMENTS,
  DEFAULT_MANAGED_POLICIES,
  DEFAULT_MEDIA_SLOTS,
  DEFAULT_SITE_SETTINGS,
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
  type EmployerWhatsAppInput,
  type PhoneLine,
  type SendCvContactInput,
} from '../data/siteConfig';

export interface SiteSettingsContextValue {
  settings: SiteSettings;
  media: Record<SiteMediaSlotKey, SiteMediaItem>;
  branches: OfficeBranch[];
  policies: ManagedPolicyDocument[];
  allPoliciesLoaded: boolean;
  legalDocs: LegalDocumentItem[];
  sectors: JobSectorItem[];
  allSectorsLoaded: boolean;
  primaryCallHref: string;
  whatsappDigits: string;
  alternativeWhatsappDigits: string | null;
  phones: PhoneLine[];
  whatsappLines: PhoneLine[];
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
  branches: DEFAULT_BRANCHES,
  policies: DEFAULT_MANAGED_POLICIES,
  allPoliciesLoaded: false,
  legalDocs: DEFAULT_LEGAL_DOCUMENTS,
  sectors: DEFAULT_JOB_SECTORS,
  allSectorsLoaded: false,
  primaryCallHref: SITE_CONFIG.primaryCallHref,
  whatsappDigits: SITE_CONFIG.primaryWhatsAppDigits,
  alternativeWhatsappDigits: null,
  phones: SITE_CONFIG.phones,
  whatsappLines: SITE_CONFIG.phones,
  refreshSiteSettings: async () => {},
  buildCvWhatsAppUrl: (input) => buildSendCvWhatsAppUrl(input),
  buildCvMailtoUrl: (input) => buildSendCvMailtoUrl(input),
  buildCvGmailUrl: (input) => buildSendCvGmailUrl(input),
  buildEmployerWaUrl: (input) => buildEmployerWhatsAppUrl(input),
  buildEmployerMailUrl: (input) => buildEmployerMailtoUrl(input),
  buildGeneralWaUrl: (topic) => buildGeneralWhatsAppUrl(topic),
  buildRawWhatsAppUrl: (msg) => buildWhatsAppUrl(msg),
});
