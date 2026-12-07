import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type DocumentData,
  type UpdateData,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  SITE_CONFIG,
  isOwnerPhoneNumber,
  resolveGoogleMapsUrls,
  sanitizeExternalUrl,
  slugifyText,
  stripOwnerNumberFromText,
} from '../data/siteConfig';
import { INDUSTRIES_LIST, type IndustryItem } from '../data/industries';
import { POLICY_DOCUMENTS, type PolicyDocument, type PolicySection } from '../data/policies';
import { QUALITY_METRICS } from '../data/processAndQuality';
import type {
  CandidateApplicationRecord,
  ContactInquiryRecord,
  EmployerMandateRecord,
  PortalRole,
} from './ldrBackend';

/* ─── Types ─── */

export type JobEmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Shift-Based';
export type JobSectorCategory = 'Private Sector' | 'Gov-Sector Info';

export interface JobPosting {
  id: string;
  title: string;
  description: string;
  location: string;
  type: JobEmploymentType;
  sectorCategory: JobSectorCategory;
  salaryRange: string;
  experience: string;
  qualification: string;
  vacancies: string;
  industry: string;
  contactPhone: string;
  isUrgent: boolean;
  isActive: boolean;
  createdAtMs: number;
}

export interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  objectPosition: string;
  isActive: boolean;
  order: number;
}

export interface AdminNotice {
  id: string;
  title: string;
  body: string;
  type: 'Urgent' | 'Hiring' | 'Info';
  contactPhone: string;
  ctaLabel: string;
  isActive: boolean;
  createdAtMs: number;
}

export interface SectionVisibilityConfig {
  topBar: boolean;
  heroSlideshow: boolean;
  noticeBoard: boolean;
  liveJobs: boolean;
  services: boolean;
  directActionDesk: boolean;
  industries: boolean;
  recruitmentProcess: boolean;
  panIndia: boolean;
  legalDocuments: boolean;
  policiesSection: boolean;
  aboutSection: boolean;
  screeningQuality: boolean;
  ctaStrip: boolean;
  portalCards: boolean;
  govDisclaimer: boolean;
  antiFraudNotice: boolean;
}

export interface QualityMetricItem {
  percent: number;
  label: string;
}

export interface SiteSettings {
  primaryPhone: string;
  alternativePhone: string;
  secondaryPhone?: string;
  whatsappNumber: string;
  alternativeWhatsapp: string;
  email: string;
  headOfficeAddress: string;
  branchOfficeAddress: string;
  heroTitle: string;
  heroSubtitle: string;
  topStripText: string;
  slideIntervalMs: number;
  govDisclaimer: string;
  antiFraudShortNotice: string;
  ownerName: string;
  ownerRole: string;
  ownerPhone: string;
  showOwnerInfo: boolean;
  sectionVisibility: SectionVisibilityConfig;
  panIndiaCities: string[];
  qualityMetrics: QualityMetricItem[];
  dashboardHiddenCards: string[];
}

export type SiteMediaSlotKey =
  | 'aboutMain'
  | 'aboutSub'
  | 'panIndia'
  | 'screening'
  | 'contactOffice';

export interface SiteMediaItem {
  slot: SiteMediaSlotKey;
  label: string;
  url: string;
  alt: string;
  defaultUrl: string;
}

export interface OfficeBranch {
  id: string;
  badge: string;
  title: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  timings: string;
  details: string;
  mapQuery: string;
  mapEmbedUrl: string;
  googleMapsUrl: string;
  isHeadOffice: boolean;
  isActive: boolean;
  order: number;
}

export interface ManagedPolicyDocument extends PolicyDocument {
  id: string;
  isActive: boolean;
  order: number;
  isBuiltIn: boolean;
}

export type LegalDocCategory = 'Quality' | 'Tax' | 'Labour' | 'MSME' | 'Compliance' | 'Other';

export interface LegalDocumentItem {
  id: string;
  title: string;
  authority: string;
  registrationNumber: string;
  registrationLabel: string;
  validFrom: string;
  validUntil: string;
  description: string;
  category: LegalDocCategory;
  documentUrl: string;
  isActive: boolean;
  order: number;
}

export interface JobSectorItem extends IndustryItem {
  isActive: boolean;
  order: number;
}

export interface PortalLoginCounters {
  employeeLogins: number;
  employerLogins: number;
  employeeRegistrations: number;
  employerRegistrations: number;
  employeeLogouts: number;
  employerLogouts: number;
  totalLogins: number;
  totalLogouts: number;
  lastEmployeeLoginAtMs: number;
  lastEmployerLoginAtMs: number;
  lastEmployeeLogoutAtMs: number;
  lastEmployerLogoutAtMs: number;
  resetAtMs?: number;
}

export interface PortalLoginEventRecord {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  companyName: string;
  role: PortalRole;
  action: 'login' | 'register' | 'logout';
  sessionId: string;
  timestampMs: number;
}

export interface PortalUserSummary {
  uid: string;
  role: PortalRole;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  companyName: string;
  loginCount: number;
  logoutCount: number;
  lastLoginAtMs: number;
  lastLogoutAtMs: number;
  isCurrentlyLoggedIn: boolean;
  createdAtMs: number;
}

export interface CompressedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  originalKb: number;
  compressedKb: number;
}

/* ─── Default Seed Data ─── */

export const DEFAULT_SECTION_VISIBILITY: SectionVisibilityConfig = {
  topBar: true,
  heroSlideshow: true,
  noticeBoard: true,
  liveJobs: true,
  services: true,
  directActionDesk: true,
  industries: true,
  recruitmentProcess: true,
  panIndia: true,
  legalDocuments: true,
  policiesSection: true,
  aboutSection: true,
  screeningQuality: true,
  ctaStrip: true,
  portalCards: true,
  govDisclaimer: true,
  antiFraudNotice: true,
};

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'default-slide-1',
    image: '/images/hero-office-lounge.jpg',
    alt: 'LDR Fleet Management Official Reception Lounge & Executive Workspace',
    objectPosition: 'center center',
    isActive: true,
    order: 0,
  },
  {
    id: 'default-slide-2',
    image: '/images/hero-office-entrance.jpg',
    alt: 'LDR Fleet Management Corporate Building Entrance — Drive, Manage, Grow',
    objectPosition: 'center 38%',
    isActive: true,
    order: 1,
  },
  {
    id: 'default-slide-3',
    image: '/images/hero-team-meeting.jpg',
    alt: 'LDR Fleet Management Recruitment Team Strategy & Briefing Session',
    objectPosition: 'center 54%',
    isActive: true,
    order: 2,
  },
  {
    id: 'default-slide-4',
    image: '/images/hero-aviation-fleet.jpg',
    alt: 'Airport Terminal & Aviation Operations — Pan-India Workforce & Fleet Reach',
    objectPosition: 'center 68%',
    isActive: true,
    order: 3,
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  primaryPhone: SITE_CONFIG.primaryCallDisplay,
  alternativePhone: '',
  whatsappNumber: SITE_CONFIG.primaryCallDisplay,
  alternativeWhatsapp: '',
  email: SITE_CONFIG.email,
  headOfficeAddress: SITE_CONFIG.offices.headOffice.address,
  branchOfficeAddress: SITE_CONFIG.offices.branchOffice.address,
  heroTitle: `${SITE_CONFIG.strongerWorkforceBanner.title} Together`,
  heroSubtitle: `${SITE_CONFIG.strongerWorkforceBanner.subtitle} ${SITE_CONFIG.coverSummary}`,
  topStripText: SITE_CONFIG.subtitleStrip,
  slideIntervalMs: 5500,
  govDisclaimer: SITE_CONFIG.govDisclaimer,
  antiFraudShortNotice: SITE_CONFIG.antiFraudShortNotice,
  ownerName: SITE_CONFIG.ownerInfo.name,
  ownerRole: SITE_CONFIG.ownerInfo.role,
  ownerPhone: SITE_CONFIG.ownerInfo.phoneDisplay,
  showOwnerInfo: true,
  sectionVisibility: { ...DEFAULT_SECTION_VISIBILITY },
  panIndiaCities: [...SITE_CONFIG.panIndiaCities],
  qualityMetrics: QUALITY_METRICS.map((m) => ({ ...m })),
  dashboardHiddenCards: [],
};

export const DEFAULT_MEDIA_SLOTS: SiteMediaItem[] = [
  {
    slot: 'aboutMain',
    label: 'About Section Main Photo',
    url: '/images/hero-team-meeting.jpg',
    defaultUrl: '/images/hero-team-meeting.jpg',
    alt: 'LDR Fleet Management Team Planning and Screening Session',
  },
  {
    slot: 'aboutSub',
    label: 'About Section Secondary Photo',
    url: '/images/hero-office-entrance.jpg',
    defaultUrl: '/images/hero-office-entrance.jpg',
    alt: 'LDR Fleet Management Illuminated Corporate Entrance',
  },
  {
    slot: 'panIndia',
    label: 'Pan-India Careers Banner Photo',
    url: '/images/pan-india-heritage.jpg',
    defaultUrl: '/images/pan-india-heritage.jpg',
    alt: 'Pan-India Recruitment Reach Across Major States and Cities',
  },
  {
    slot: 'screening',
    label: 'Candidate Screening Workforce Photo',
    url: '/images/hero-workforce-team.jpg',
    defaultUrl: '/images/hero-workforce-team.jpg',
    alt: 'LDR Fleet Management Diverse Workforce Across Technical, Fleet and Corporate Sectors',
  },
  {
    slot: 'contactOffice',
    label: 'Contact Page Office Photo',
    url: '/images/hero-office-lounge.jpg',
    defaultUrl: '/images/hero-office-lounge.jpg',
    alt: 'LDR Fleet Management Official Office Reception',
  },
];

export const DEFAULT_BRANCHES: OfficeBranch[] = [
  {
    id: 'head-office-burari',
    badge: SITE_CONFIG.offices.headOffice.badge,
    title: SITE_CONFIG.offices.headOffice.title,
    address: SITE_CONFIG.offices.headOffice.address,
    city: 'North Delhi',
    phone: '',
    email: '',
    timings: 'Mon – Sat • 9:30 AM – 6:30 PM',
    details: 'Registered Headquarters, Statutory Compliance Desk & Nationwide Recruitment Operations',
    mapQuery: SITE_CONFIG.offices.headOffice.cityQuery,
    mapEmbedUrl: SITE_CONFIG.offices.headOffice.mapEmbedUrl,
    googleMapsUrl: SITE_CONFIG.offices.headOffice.googleMapsUrl,
    isHeadOffice: true,
    isActive: true,
    order: 0,
  },
  {
    id: 'branch-office-manesar',
    badge: SITE_CONFIG.offices.branchOffice.badge,
    title: SITE_CONFIG.offices.branchOffice.title,
    address: SITE_CONFIG.offices.branchOffice.address,
    city: 'Manesar, Gurugram',
    phone: '',
    email: '',
    timings: 'Mon – Sat • 9:30 AM – 6:30 PM',
    details: 'IMT Manesar Industrial Belt, Automotive, Warehousing & Commercial Fleet Hiring Desk',
    mapQuery: SITE_CONFIG.offices.branchOffice.cityQuery,
    mapEmbedUrl: SITE_CONFIG.offices.branchOffice.mapEmbedUrl,
    googleMapsUrl: SITE_CONFIG.offices.branchOffice.googleMapsUrl,
    isHeadOffice: false,
    isActive: true,
    order: 1,
  },
];

export const DEFAULT_MANAGED_POLICIES: ManagedPolicyDocument[] = POLICY_DOCUMENTS.map(
  (docItem, idx) => ({
    ...docItem,
    id: docItem.slug,
    sections: docItem.sections.map((s) => ({
      heading: s.heading,
      paragraphs: [...s.paragraphs],
      bullets: s.bullets ? [...s.bullets] : undefined,
    })),
    isActive: true,
    order: idx,
    isBuiltIn: true,
  }),
);

export const DEFAULT_LEGAL_DOCUMENTS: LegalDocumentItem[] = [
  {
    id: 'iso-9001-2015',
    title: 'ISO 9001:2015 Certified',
    authority: 'IAF & EGAC Accredited QMS (ACPL Audittech)',
    registrationNumber: `Cert. No: ${SITE_CONFIG.registrations.isoCertificateNo}`,
    registrationLabel: `ISO 9001:2015: ${SITE_CONFIG.registrations.isoCertificateNo}`,
    validFrom: SITE_CONFIG.registrations.isoIssueDate,
    validUntil: SITE_CONFIG.registrations.isoExpiryDate,
    description: `Scope: ${SITE_CONFIG.registrations.isoScope}.`,
    category: 'Quality',
    documentUrl: '',
    isActive: true,
    order: 0,
  },
  {
    id: 'gst-reg-06',
    title: 'GST Registered (REG-06)',
    authority: 'Government of India — Form GST REG-06 (Regular)',
    registrationNumber: `GSTIN: ${SITE_CONFIG.registrations.gstin}`,
    registrationLabel: `GSTIN: ${SITE_CONFIG.registrations.gstin}`,
    validFrom: SITE_CONFIG.registrations.gstValidFrom,
    validUntil: 'Active Regular',
    description: `Trade Name: ${SITE_CONFIG.registrations.tradeName} • ${SITE_CONFIG.registrations.constitution} (Proprietor: ${SITE_CONFIG.registrations.legalName}).`,
    category: 'Tax',
    documentUrl: '',
    isActive: true,
    order: 1,
  },
  {
    id: 'delhi-labour-form-c',
    title: 'Delhi Labour Dept. (Form C)',
    authority: 'Department of Labour, Govt. of NCT Delhi',
    registrationNumber: `Reg. No: ${SITE_CONFIG.registrations.labourCertificateNo}`,
    registrationLabel: `Delhi Labour Reg: ${SITE_CONFIG.registrations.labourCertificateNo}`,
    validFrom: SITE_CONFIG.registrations.labourRegistrationDate,
    validUntil: 'Active Establishment',
    description: `Delhi Shops & Establishment Act, 1954 • Nature: ${SITE_CONFIG.registrations.labourNatureOfBusiness}.`,
    category: 'Labour',
    documentUrl: '',
    isActive: true,
    order: 2,
  },
  {
    id: 'msme-udyam',
    title: 'MSME Udyam Registered',
    authority: 'Ministry of Micro, Small & Medium Enterprises',
    registrationNumber: SITE_CONFIG.registrations.udyamNumber,
    registrationLabel: `Udyam: ${SITE_CONFIG.registrations.udyamNumber}`,
    validFrom: SITE_CONFIG.registrations.incorporatedOn,
    validUntil: 'Active Micro Enterprise',
    description: `${SITE_CONFIG.registrations.udyamEnterpriseType} • Units: ${SITE_CONFIG.registrations.udyamUnits.join(' & ')}. Covers Employment Placement, HR Provision, Passenger Mobility & Parking Management.`,
    category: 'MSME',
    documentUrl: '',
    isActive: true,
    order: 3,
  },
];

export const DEFAULT_JOB_SECTORS: JobSectorItem[] = INDUSTRIES_LIST.map((ind, idx) => ({
  ...ind,
  keyRoles: [...ind.keyRoles],
  isActive: true,
  order: idx,
}));

export function buildDefaultNotices(settings: SiteSettings = DEFAULT_SITE_SETTINGS): AdminNotice[] {
  const safePrimary = isOwnerPhoneNumber(settings.primaryPhone)
    ? SITE_CONFIG.primaryCallDisplay
    : settings.primaryPhone || SITE_CONFIG.primaryCallDisplay;
  const safeAlt =
    settings.alternativePhone && !isOwnerPhoneNumber(settings.alternativePhone)
      ? settings.alternativePhone
      : safePrimary;

  return [
    {
      id: 'default-notice-1',
      title: 'Urgent Direct Hiring & CV Desk Open Across Partner Sectors',
      body: `Send your updated CV directly on WhatsApp or call our official recruitment helpline (${safePrimary}) for immediate coordination across Logistics, Fleet, Aviation, Warehouse, Office & Technical openings.`,
      type: 'Urgent',
      contactPhone: safePrimary,
      ctaLabel: 'Call / WhatsApp Desk',
      isActive: true,
      createdAtMs: Date.now(),
    },
    {
      id: 'default-notice-2',
      title: 'Bulk Workforce Deployment — Delhi NCR, Manesar & Pan-India',
      body: `Employers seeking verified drivers, supervisors, technicians, hospitality, retail, and corporate staff can connect with our Head Office & Branch recruitment desks (${settings.email}).`,
      type: 'Hiring',
      contactPhone: safeAlt,
      ctaLabel: 'Connect Now',
      isActive: true,
      createdAtMs: Date.now() - 1000,
    },
  ];
}

/* ─── Error Formatter ─── */

export function formatAdminError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code ?? '')
      : '';
  const msg = error instanceof Error ? error.message : String(error ?? '');

  if (code === 'permission-denied' || code === 'firestore/permission-denied') {
    return 'PERMISSION_DENIED: Firestore security rules blocked this write. Open Firebase Console → Firestore Database → Rules and publish the rules from firestore.rules.';
  }
  if (msg.toLowerCase().includes('longer than') || msg.toLowerCase().includes('size')) {
    return 'Image or data is too large for a single Firestore document (max 1 MB). Try a smaller photo or paste an external image URL.';
  }
  return msg || 'Failed to save changes to Firestore. Please check your connection.';
}

export function isPermissionDeniedError(message: string): boolean {
  return message.includes('PERMISSION_DENIED') || message.toLowerCase().includes('permission');
}

/* ─── Client-Side Image Compression for Free-Plan Firestore ─── */

export async function compressImageForFirestore(
  file: File,
  options?: { maxWidth?: number; maxHeight?: number; maxDataUrlBytes?: number },
): Promise<CompressedImageResult> {
  const maxWidthInit = options?.maxWidth ?? 1440;
  const maxHeightInit = options?.maxHeight ?? 1080;
  const maxBytes = options?.maxDataUrlBytes ?? 700_000;
  const originalKb = Math.round(file.size / 1024);

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });

    const scaleAttempts = [1, 0.8, 0.65, 0.5];
    const qualityAttempts = [0.84, 0.72, 0.6, 0.48];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is not available for image compression.');
    }

    let bestDataUrl = '';
    let bestWidth = img.naturalWidth;
    let bestHeight = img.naturalHeight;

    for (const scaleFactor of scaleAttempts) {
      const targetMaxW = Math.round(maxWidthInit * scaleFactor);
      const targetMaxH = Math.round(maxHeightInit * scaleFactor);
      const ratio = Math.min(targetMaxW / img.naturalWidth, targetMaxH / img.naturalHeight, 1);
      const w = Math.max(1, Math.round(img.naturalWidth * ratio));
      const h = Math.max(1, Math.round(img.naturalHeight * ratio));

      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      for (const quality of qualityAttempts) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        bestDataUrl = dataUrl;
        bestWidth = w;
        bestHeight = h;
        if (dataUrl.length <= maxBytes) {
          return {
            dataUrl,
            width: w,
            height: h,
            originalKb,
            compressedKb: Math.round((dataUrl.length * 0.75) / 1024),
          };
        }
      }
    }

    if (bestDataUrl.length > 920_000) {
      throw new Error('Image remains too large after compression. Please pick a smaller image.');
    }

    return {
      dataUrl: bestDataUrl,
      width: bestWidth,
      height: bestHeight,
      originalKb,
      compressedKb: Math.round((bestDataUrl.length * 0.75) / 1024),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/* ─── Job Postings CRUD (Zero Composite Index Queries) ─── */

export async function fetchJobPostings(): Promise<JobPosting[]> {
  try {
    const snap = await getDocs(collection(db, 'jobPostings'));
    const list: JobPosting[] = snap.docs.map((d) => {
      const data = d.data();
      const rawType = String(data.type ?? 'Full-time');
      const type: JobEmploymentType = ['Full-time', 'Part-time', 'Contract', 'Shift-Based'].includes(rawType)
        ? (rawType as JobEmploymentType)
        : 'Full-time';
      const sectorCategory: JobSectorCategory =
        data.sectorCategory === 'Gov-Sector Info' ? 'Gov-Sector Info' : 'Private Sector';

      const rawPhone = String(data.contactPhone ?? '');
      return {
        id: d.id,
        title: String(data.title ?? ''),
        description: String(data.description ?? ''),
        location: String(data.location ?? ''),
        type,
        sectorCategory,
        salaryRange: String(data.salaryRange ?? ''),
        experience: String(data.experience ?? ''),
        qualification: String(data.qualification ?? ''),
        vacancies: String(data.vacancies ?? ''),
        industry: String(data.industry ?? ''),
        contactPhone: isOwnerPhoneNumber(rawPhone) ? '' : rawPhone,
        isUrgent: Boolean(data.isUrgent),
        isActive: data.isActive !== false,
        createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : 0,
      };
    });
    return list.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch {
    return [];
  }
}

export async function fetchActiveJobPostings(): Promise<JobPosting[]> {
  const all = await fetchJobPostings();
  return all.filter((j) => j.isActive);
}

export async function addJobPosting(
  input: Omit<JobPosting, 'id' | 'createdAtMs'>,
): Promise<string> {
  if (isOwnerPhoneNumber(input.contactPhone)) {
    throw new Error('Owner personal number (+91 98104 97750) cannot be used in job postings.');
  }
  const docRef = await addDoc(collection(db, 'jobPostings'), {
    ...input,
    title: stripOwnerNumberFromText(input.title),
    location: stripOwnerNumberFromText(input.location),
    description: stripOwnerNumberFromText(input.description),
    createdAtMs: Date.now(),
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateJobPosting(
  id: string,
  input: Partial<Omit<JobPosting, 'id' | 'createdAtMs'>>,
): Promise<void> {
  if (input.contactPhone && isOwnerPhoneNumber(input.contactPhone)) {
    throw new Error('Owner personal number (+91 98104 97750) cannot be used in job postings.');
  }
  const cleanPatch: UpdateData<DocumentData> = { ...input, updatedAt: serverTimestamp() };
  if (typeof input.title === 'string') cleanPatch.title = stripOwnerNumberFromText(input.title);
  if (typeof input.location === 'string') cleanPatch.location = stripOwnerNumberFromText(input.location);
  if (typeof input.description === 'string') {
    cleanPatch.description = stripOwnerNumberFromText(input.description);
  }
  await updateDoc(doc(db, 'jobPostings', id), cleanPatch);
}

export async function deleteJobPosting(id: string): Promise<void> {
  await deleteDoc(doc(db, 'jobPostings', id));
}

/* ─── Hero Slides CRUD (With Initialized Flag so All Slides Can Be Removed) ─── */

async function markHeroSlidesInitialized(initialized = true): Promise<void> {
  await setDoc(
    doc(db, 'adminSettings', 'heroSlidesMeta'),
    { initialized, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function fetchHeroSlidesState(): Promise<{
  slides: HeroSlide[];
  initialized: boolean;
}> {
  try {
    const [snap, metaSnap] = await Promise.all([
      getDocs(collection(db, 'adminHeroSlides')),
      getDoc(doc(db, 'adminSettings', 'heroSlidesMeta')),
    ]);
    const list: HeroSlide[] = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          image: String(data.image ?? ''),
          alt: String(data.alt ?? ''),
          objectPosition: String(data.objectPosition ?? 'center center'),
          isActive: data.isActive !== false,
          order: typeof data.order === 'number' ? data.order : 0,
        };
      })
      .sort((a, b) => a.order - b.order);

    const initialized = metaSnap.exists() ? Boolean(metaSnap.data().initialized) : list.length > 0;
    return { slides: list, initialized };
  } catch {
    return { slides: [], initialized: false };
  }
}

export async function fetchHeroSlides(): Promise<HeroSlide[]> {
  const { slides } = await fetchHeroSlidesState();
  return slides;
}

export async function fetchActiveHeroSlides(): Promise<HeroSlide[]> {
  const { slides, initialized } = await fetchHeroSlidesState();
  if (!initialized && slides.length === 0) return DEFAULT_HERO_SLIDES;
  return slides.filter((s) => s.isActive && s.image.trim().length > 0);
}

export async function addHeroSlide(input: Omit<HeroSlide, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'adminHeroSlides'), {
    ...input,
    createdAt: serverTimestamp(),
  });
  await markHeroSlidesInitialized(true);
  return docRef.id;
}

export async function updateHeroSlide(
  id: string,
  input: Partial<Omit<HeroSlide, 'id'>>,
): Promise<void> {
  await updateDoc(doc(db, 'adminHeroSlides', id), {
    ...input,
    updatedAt: serverTimestamp(),
  });
  await markHeroSlidesInitialized(true);
}

export async function deleteHeroSlide(id: string): Promise<void> {
  await deleteDoc(doc(db, 'adminHeroSlides', id));
  await markHeroSlidesInitialized(true);
}

export async function seedDefaultHeroSlides(
  slides: HeroSlide[] = DEFAULT_HERO_SLIDES,
): Promise<HeroSlide[]> {
  const batch = writeBatch(db);
  const created: HeroSlide[] = [];
  slides.forEach((s, index) => {
    const ref = doc(db, 'adminHeroSlides', s.id || `slide-${index + 1}`);
    const item: HeroSlide = {
      id: ref.id,
      image: s.image,
      alt: s.alt,
      objectPosition: s.objectPosition,
      isActive: s.isActive,
      order: index,
    };
    batch.set(ref, {
      image: item.image,
      alt: item.alt,
      objectPosition: item.objectPosition,
      isActive: item.isActive,
      order: item.order,
      createdAt: serverTimestamp(),
    });
    created.push(item);
  });
  await batch.commit();
  await markHeroSlidesInitialized(true);
  return created;
}

export async function resetHeroSlidesToDefault(): Promise<void> {
  const snap = await getDocs(collection(db, 'adminHeroSlides'));
  if (!snap.empty) {
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  await markHeroSlidesInitialized(false);
}

export async function reorderHeroSlides(orderedIds: string[]): Promise<void> {
  const batch = writeBatch(db);
  orderedIds.forEach((id, idx) => {
    batch.update(doc(db, 'adminHeroSlides', id), {
      order: idx,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
  await markHeroSlidesInitialized(true);
}

/* ─── Notice Board CRUD ─── */

async function markNoticeBoardInitialized(initialized = true): Promise<void> {
  await setDoc(
    doc(db, 'adminSettings', 'noticeBoardMeta'),
    { initialized, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function fetchNoticesState(): Promise<{
  notices: AdminNotice[];
  initialized: boolean;
}> {
  try {
    const [snap, metaSnap] = await Promise.all([
      getDocs(collection(db, 'adminNotices')),
      getDoc(doc(db, 'adminSettings', 'noticeBoardMeta')),
    ]);
    const list: AdminNotice[] = snap.docs
      .map((d) => {
        const data = d.data();
        const rawType = String(data.type ?? 'Info');
        const type: AdminNotice['type'] = ['Urgent', 'Hiring', 'Info'].includes(rawType)
          ? (rawType as AdminNotice['type'])
          : 'Info';
        const rawPhone = String(data.contactPhone ?? '');
        const cleanPhone = isOwnerPhoneNumber(rawPhone) ? '' : rawPhone;
        return {
          id: d.id,
          title: String(data.title ?? ''),
          body: stripOwnerNumberFromText(String(data.body ?? '')),
          type,
          contactPhone: cleanPhone,
          ctaLabel: String(data.ctaLabel ?? ''),
          isActive: data.isActive !== false,
          createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : 0,
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);

    const initialized = metaSnap.exists() ? Boolean(metaSnap.data().initialized) : list.length > 0;
    return { notices: list, initialized };
  } catch {
    return { notices: [], initialized: false };
  }
}

export async function fetchNotices(): Promise<AdminNotice[]> {
  const { notices } = await fetchNoticesState();
  return notices;
}

export async function fetchActiveNotices(settings?: SiteSettings): Promise<AdminNotice[]> {
  const { notices, initialized } = await fetchNoticesState();
  if (!initialized && notices.length === 0) {
    return buildDefaultNotices(settings);
  }
  return notices.filter((n) => n.isActive);
}

export async function addNotice(
  input: Omit<AdminNotice, 'id' | 'createdAtMs'>,
): Promise<string> {
  if (isOwnerPhoneNumber(input.contactPhone)) {
    throw new Error('Owner personal number (+91 98104 97750) cannot be placed on public hiring notices.');
  }
  const docRef = await addDoc(collection(db, 'adminNotices'), {
    ...input,
    title: stripOwnerNumberFromText(input.title),
    body: stripOwnerNumberFromText(input.body),
    createdAtMs: Date.now(),
    createdAt: serverTimestamp(),
  });
  await markNoticeBoardInitialized(true);
  return docRef.id;
}

export async function updateNotice(
  id: string,
  input: Partial<Omit<AdminNotice, 'id' | 'createdAtMs'>>,
): Promise<void> {
  if (input.contactPhone && isOwnerPhoneNumber(input.contactPhone)) {
    throw new Error('Owner personal number (+91 98104 97750) cannot be placed on public hiring notices.');
  }
  const cleanPatch: UpdateData<DocumentData> = { ...input, updatedAt: serverTimestamp() };
  if (typeof input.title === 'string') cleanPatch.title = stripOwnerNumberFromText(input.title);
  if (typeof input.body === 'string') cleanPatch.body = stripOwnerNumberFromText(input.body);
  await updateDoc(doc(db, 'adminNotices', id), cleanPatch);
  await markNoticeBoardInitialized(true);
}

export async function deleteNotice(id: string): Promise<void> {
  await deleteDoc(doc(db, 'adminNotices', id));
  await markNoticeBoardInitialized(true);
}

export async function seedDefaultNotices(settings?: SiteSettings): Promise<void> {
  const defaults = buildDefaultNotices(settings);
  const batch = writeBatch(db);
  defaults.forEach((item) => {
    const ref = doc(db, 'adminNotices', item.id);
    batch.set(ref, {
      title: item.title,
      body: item.body,
      type: item.type,
      contactPhone: item.contactPhone,
      ctaLabel: item.ctaLabel,
      isActive: true,
      createdAtMs: item.createdAtMs,
      createdAt: serverTimestamp(),
    });
  });
  await batch.commit();
  await markNoticeBoardInitialized(true);
}

/* ─── Site Settings & Contact Details (Sanitizes Owner Phone Exposure) ─── */

function parseSectionVisibility(raw: unknown): SectionVisibilityConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SECTION_VISIBILITY };
  const obj = raw as Record<string, unknown>;
  const result = { ...DEFAULT_SECTION_VISIBILITY };
  (Object.keys(DEFAULT_SECTION_VISIBILITY) as (keyof SectionVisibilityConfig)[]).forEach((key) => {
    if (typeof obj[key] === 'boolean') {
      result[key] = obj[key] as boolean;
    }
  });
  return result;
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const [settingsSnap, legacySnap] = await Promise.all([
      getDoc(doc(db, 'adminSettings', 'siteSettings')),
      getDoc(doc(db, 'adminSettings', 'contactInfo')),
    ]);

    if (settingsSnap.exists()) {
      const data = settingsSnap.data();

      const rawPrimary = String(data.primaryPhone || DEFAULT_SITE_SETTINGS.primaryPhone);
      const safePrimary = isOwnerPhoneNumber(rawPrimary)
        ? DEFAULT_SITE_SETTINGS.primaryPhone
        : rawPrimary;

      // Read alternativePhone or non-owner legacy secondaryPhone
      const rawAlt =
        typeof data.alternativePhone === 'string'
          ? data.alternativePhone
          : typeof data.secondaryPhone === 'string'
            ? data.secondaryPhone
            : '';
      const safeAltPhone = isOwnerPhoneNumber(rawAlt) ? '' : rawAlt.trim();

      const rawWa = String(data.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber);
      const safeWa = isOwnerPhoneNumber(rawWa)
        ? DEFAULT_SITE_SETTINGS.whatsappNumber
        : rawWa;

      const rawAltWa = String(data.alternativeWhatsapp ?? '');
      const safeAltWa = isOwnerPhoneNumber(rawAltWa) ? '' : rawAltWa.trim();

      const rawAntiFraud =
        typeof data.antiFraudShortNotice === 'string'
          ? data.antiFraudShortNotice
          : DEFAULT_SITE_SETTINGS.antiFraudShortNotice;
      const safeAntiFraud = isOwnerPhoneNumber(rawAntiFraud)
        ? stripOwnerNumberFromText(rawAntiFraud) || DEFAULT_SITE_SETTINGS.antiFraudShortNotice
        : rawAntiFraud;

      const rawCities = Array.isArray(data.panIndiaCities)
        ? data.panIndiaCities.map((c) => String(c).trim()).filter(Boolean)
        : DEFAULT_SITE_SETTINGS.panIndiaCities;

      const rawMetrics = Array.isArray(data.qualityMetrics)
        ? data.qualityMetrics
            .filter((m) => m && typeof m === 'object')
            .map((m) => ({
              percent: Number((m as { percent?: unknown }).percent) || 90,
              label: String((m as { label?: unknown }).label ?? ''),
            }))
            .filter((m) => m.label.trim().length > 0)
        : DEFAULT_SITE_SETTINGS.qualityMetrics;

      const rawHiddenCards = Array.isArray(data.dashboardHiddenCards)
        ? data.dashboardHiddenCards.map((c) => String(c))
        : [];

      return {
        primaryPhone: safePrimary,
        alternativePhone: safeAltPhone,
        whatsappNumber: safeWa,
        alternativeWhatsapp: safeAltWa,
        email: String(data.email || DEFAULT_SITE_SETTINGS.email),
        headOfficeAddress: String(data.headOfficeAddress || DEFAULT_SITE_SETTINGS.headOfficeAddress),
        branchOfficeAddress: String(data.branchOfficeAddress || DEFAULT_SITE_SETTINGS.branchOfficeAddress),
        heroTitle: typeof data.heroTitle === 'string' ? data.heroTitle : DEFAULT_SITE_SETTINGS.heroTitle,
        heroSubtitle: typeof data.heroSubtitle === 'string' ? data.heroSubtitle : DEFAULT_SITE_SETTINGS.heroSubtitle,
        topStripText: typeof data.topStripText === 'string' ? data.topStripText : DEFAULT_SITE_SETTINGS.topStripText,
        slideIntervalMs:
          typeof data.slideIntervalMs === 'number' && data.slideIntervalMs >= 2500
            ? data.slideIntervalMs
            : DEFAULT_SITE_SETTINGS.slideIntervalMs,
        govDisclaimer:
          typeof data.govDisclaimer === 'string'
            ? data.govDisclaimer
            : DEFAULT_SITE_SETTINGS.govDisclaimer,
        antiFraudShortNotice: safeAntiFraud,
        ownerName: String(data.ownerName || DEFAULT_SITE_SETTINGS.ownerName),
        ownerRole: String(data.ownerRole || DEFAULT_SITE_SETTINGS.ownerRole),
        ownerPhone: String(data.ownerPhone || DEFAULT_SITE_SETTINGS.ownerPhone),
        showOwnerInfo: data.showOwnerInfo !== false,
        sectionVisibility: parseSectionVisibility(data.sectionVisibility),
        panIndiaCities: rawCities,
        qualityMetrics: rawMetrics,
        dashboardHiddenCards: rawHiddenCards,
      };
    }

    if (legacySnap.exists()) {
      const data = legacySnap.data();
      const rawPhone = String(data.phone || DEFAULT_SITE_SETTINGS.primaryPhone);
      const rawWa = String(data.whatsapp || DEFAULT_SITE_SETTINGS.whatsappNumber);
      return {
        ...DEFAULT_SITE_SETTINGS,
        primaryPhone: isOwnerPhoneNumber(rawPhone) ? DEFAULT_SITE_SETTINGS.primaryPhone : rawPhone,
        whatsappNumber: isOwnerPhoneNumber(rawWa) ? DEFAULT_SITE_SETTINGS.whatsappNumber : rawWa,
        email: String(data.email || DEFAULT_SITE_SETTINGS.email),
        headOfficeAddress: String(data.address || DEFAULT_SITE_SETTINGS.headOfficeAddress),
      };
    }

    return DEFAULT_SITE_SETTINGS;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

function sanitizeSettingsPatch(patch: Partial<SiteSettings>): Record<string, unknown> {
  if (
    isOwnerPhoneNumber(patch.primaryPhone) ||
    isOwnerPhoneNumber(patch.alternativePhone) ||
    isOwnerPhoneNumber(patch.whatsappNumber) ||
    isOwnerPhoneNumber(patch.alternativeWhatsapp)
  ) {
    throw new Error(
      'Owner number (+91 98104 97750) cannot be saved as a hiring, calling, or WhatsApp contact line. Keep it strictly inside Owner Info only.',
    );
  }

  const out: Record<string, unknown> = { ...patch, updatedAt: serverTimestamp() };
  if (typeof patch.alternativePhone === 'string') {
    out.secondaryPhone = patch.alternativePhone;
  }
  if (typeof patch.antiFraudShortNotice === 'string') {
    out.antiFraudShortNotice = stripOwnerNumberFromText(patch.antiFraudShortNotice);
  }
  if (typeof patch.heroTitle === 'string') {
    out.heroTitle = stripOwnerNumberFromText(patch.heroTitle);
  }
  if (typeof patch.heroSubtitle === 'string') {
    out.heroSubtitle = stripOwnerNumberFromText(patch.heroSubtitle);
  }
  if (typeof patch.topStripText === 'string') {
    out.topStripText = stripOwnerNumberFromText(patch.topStripText);
  }
  if (typeof patch.govDisclaimer === 'string') {
    out.govDisclaimer = stripOwnerNumberFromText(patch.govDisclaimer);
  }
  return out;
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  await setDoc(doc(db, 'adminSettings', 'siteSettings'), sanitizeSettingsPatch(settings));
}

export async function saveSiteSettingsPatch(patch: Partial<SiteSettings>): Promise<void> {
  await setDoc(doc(db, 'adminSettings', 'siteSettings'), sanitizeSettingsPatch(patch), {
    merge: true,
  });
}

export async function checkAdminFirestorePermissionError(): Promise<string> {
  try {
    await getDoc(doc(db, 'adminSettings', 'siteSettings'));
    return '';
  } catch (err) {
    const formatted = formatAdminError(err);
    return isPermissionDeniedError(formatted) ? formatted : '';
  }
}

/* ─── Additional Site Media Slots (1 Document Per Image) ─── */

export async function fetchSiteMedia(): Promise<Record<SiteMediaSlotKey, SiteMediaItem>> {
  const result = {} as Record<SiteMediaSlotKey, SiteMediaItem>;
  DEFAULT_MEDIA_SLOTS.forEach((slot) => {
    result[slot.slot] = { ...slot };
  });

  try {
    const snap = await getDocs(collection(db, 'adminMedia'));
    snap.docs.forEach((d) => {
      const slot = d.id as SiteMediaSlotKey;
      if (result[slot]) {
        const data = d.data();
        if (typeof data.url === 'string' && data.url.trim()) {
          result[slot] = {
            ...result[slot],
            url: data.url.trim(),
            alt: typeof data.alt === 'string' && data.alt.trim() ? data.alt.trim() : result[slot].alt,
          };
        }
      }
    });
  } catch {
    // Keep defaults on error
  }
  return result;
}

export async function saveSiteMediaSlot(
  slot: SiteMediaSlotKey,
  url: string,
  alt: string,
): Promise<void> {
  await setDoc(doc(db, 'adminMedia', slot), {
    url: url.trim(),
    alt: alt.trim(),
    updatedAt: serverTimestamp(),
  });
}

export async function resetSiteMediaSlot(slot: SiteMediaSlotKey): Promise<void> {
  await deleteDoc(doc(db, 'adminMedia', slot));
}

/* ─── Office Branches & Google Map Locations CRUD ─── */

async function markBranchesInitialized(initialized = true): Promise<void> {
  await setDoc(
    doc(db, 'adminSettings', 'branchesMeta'),
    { initialized, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function fetchBranchesState(): Promise<{
  branches: OfficeBranch[];
  initialized: boolean;
}> {
  try {
    const [snap, metaSnap] = await Promise.all([
      getDocs(collection(db, 'adminBranches')),
      getDoc(doc(db, 'adminSettings', 'branchesMeta')),
    ]);
    const list: OfficeBranch[] = snap.docs
      .map((d) => {
        const data = d.data();
        const address = stripOwnerNumberFromText(String(data.address ?? ''));
        const mapQuery = String(data.mapQuery ?? address);
        const resolvedMaps = resolveGoogleMapsUrls(
          String(data.mapEmbedUrl || mapQuery),
          address,
        );
        const rawPhone = String(data.phone ?? '');
        const cleanGoogleUrl = sanitizeExternalUrl(String(data.googleMapsUrl ?? ''));
        return {
          id: d.id,
          badge: String(data.badge ?? 'Branch Office'),
          title: String(data.title ?? ''),
          address,
          city: String(data.city ?? ''),
          phone: isOwnerPhoneNumber(rawPhone) ? '' : rawPhone,
          email: String(data.email ?? ''),
          timings: String(data.timings ?? ''),
          details: stripOwnerNumberFromText(String(data.details ?? '')),
          mapQuery,
          mapEmbedUrl: resolvedMaps.embedUrl,
          googleMapsUrl: cleanGoogleUrl || resolvedMaps.directUrl,
          isHeadOffice: Boolean(data.isHeadOffice),
          isActive: data.isActive !== false,
          order: typeof data.order === 'number' ? data.order : 0,
        };
      })
      .sort((a, b) => a.order - b.order);

    const initialized = metaSnap.exists() ? Boolean(metaSnap.data().initialized) : list.length > 0;
    return { branches: list, initialized };
  } catch {
    return { branches: [], initialized: false };
  }
}

export async function fetchActiveBranches(): Promise<OfficeBranch[]> {
  const { branches, initialized } = await fetchBranchesState();
  if (!initialized && branches.length === 0) return DEFAULT_BRANCHES;
  return branches.filter((b) => b.isActive);
}

export async function seedDefaultBranches(
  branches: OfficeBranch[] = DEFAULT_BRANCHES,
): Promise<OfficeBranch[]> {
  const batch = writeBatch(db);
  const seeded: OfficeBranch[] = [];
  branches.forEach((b, idx) => {
    const ref = doc(db, 'adminBranches', b.id || `branch-${idx + 1}`);
    const item: OfficeBranch = { ...b, id: ref.id, order: idx };
    batch.set(ref, {
      badge: item.badge,
      title: item.title,
      address: item.address,
      city: item.city,
      phone: item.phone,
      email: item.email,
      timings: item.timings,
      details: item.details,
      mapQuery: item.mapQuery,
      mapEmbedUrl: item.mapEmbedUrl,
      googleMapsUrl: item.googleMapsUrl,
      isHeadOffice: item.isHeadOffice,
      isActive: item.isActive,
      order: item.order,
      createdAt: serverTimestamp(),
    });
    seeded.push(item);
  });
  await batch.commit();
  await markBranchesInitialized(true);
  return seeded;
}

export async function addBranch(input: Omit<OfficeBranch, 'id'>): Promise<string> {
  if (isOwnerPhoneNumber(input.phone)) {
    throw new Error('Owner personal number (+91 98104 97750) cannot be listed as a branch contact line.');
  }
  const cleanAddress = stripOwnerNumberFromText(input.address);
  const cleanDetails = stripOwnerNumberFromText(input.details);
  const cleanDirect = sanitizeExternalUrl(input.googleMapsUrl);
  const resolved = resolveGoogleMapsUrls(
    input.mapQuery || cleanDirect || input.mapEmbedUrl,
    cleanAddress,
  );
  const docRef = await addDoc(collection(db, 'adminBranches'), {
    ...input,
    address: cleanAddress,
    details: cleanDetails,
    mapEmbedUrl: resolved.embedUrl,
    googleMapsUrl: cleanDirect || resolved.directUrl,
    createdAt: serverTimestamp(),
  });
  await markBranchesInitialized(true);
  return docRef.id;
}

export async function updateBranch(
  id: string,
  input: Partial<Omit<OfficeBranch, 'id'>>,
): Promise<void> {
  if (input.phone && isOwnerPhoneNumber(input.phone)) {
    throw new Error('Owner personal number (+91 98104 97750) cannot be listed as a branch contact line.');
  }
  const patch: UpdateData<DocumentData> = { ...input, updatedAt: serverTimestamp() };
  if (typeof input.address === 'string') {
    patch.address = stripOwnerNumberFromText(input.address);
  }
  if (typeof input.details === 'string') {
    patch.details = stripOwnerNumberFromText(input.details);
  }
  if (
    typeof input.mapQuery === 'string' ||
    typeof input.mapEmbedUrl === 'string' ||
    typeof input.googleMapsUrl === 'string'
  ) {
    const cleanDirect = sanitizeExternalUrl(input.googleMapsUrl);
    const resolved = resolveGoogleMapsUrls(
      input.mapQuery || cleanDirect || input.mapEmbedUrl || '',
      typeof patch.address === 'string' ? patch.address : input.address || '',
    );
    patch.mapEmbedUrl = resolved.embedUrl;
    if (typeof input.googleMapsUrl === 'string') {
      patch.googleMapsUrl = cleanDirect || resolved.directUrl;
    }
  }
  await updateDoc(doc(db, 'adminBranches', id), patch);
  await markBranchesInitialized(true);
}

export async function reorderBranches(orderedIds: string[]): Promise<void> {
  const batch = writeBatch(db);
  orderedIds.forEach((id, idx) => {
    batch.update(doc(db, 'adminBranches', id), {
      order: idx,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
  await markBranchesInitialized(true);
}

export async function deleteBranch(id: string): Promise<void> {
  await deleteDoc(doc(db, 'adminBranches', id));
  await markBranchesInitialized(true);
}

export async function resetBranchesToDefault(): Promise<void> {
  const snap = await getDocs(collection(db, 'adminBranches'));
  if (!snap.empty) {
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  await markBranchesInitialized(false);
}

/* ─── Policies, Rules & Regulations CRUD ─── */

async function markPoliciesInitialized(initialized = true): Promise<void> {
  await setDoc(
    doc(db, 'adminSettings', 'policiesMeta'),
    { initialized, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

function normalizeSections(raw: unknown): PolicySection[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s) => s && typeof s === 'object')
    .map((s) => {
      const sec = s as Record<string, unknown>;
      const paragraphs = Array.isArray(sec.paragraphs)
        ? sec.paragraphs.map((p) => String(p).trim()).filter(Boolean)
        : [];
      const bullets = Array.isArray(sec.bullets)
        ? sec.bullets.map((b) => String(b).trim()).filter(Boolean)
        : undefined;
      return {
        heading: String(sec.heading ?? ''),
        paragraphs,
        ...(bullets && bullets.length > 0 ? { bullets } : {}),
      };
    });
}

export async function fetchPoliciesState(): Promise<{
  policies: ManagedPolicyDocument[];
  initialized: boolean;
}> {
  try {
    const [snap, metaSnap] = await Promise.all([
      getDocs(collection(db, 'adminPolicies')),
      getDoc(doc(db, 'adminSettings', 'policiesMeta')),
    ]);
    const list: ManagedPolicyDocument[] = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          slug: String(data.slug || d.id),
          shortTitle: String(data.shortTitle ?? ''),
          title: String(data.title ?? ''),
          subtitle: String(data.subtitle ?? ''),
          lastUpdated: String(data.lastUpdated ?? 'November 2026'),
          badgeText: String(data.badgeText ?? 'Website Rule'),
          summary: String(data.summary ?? ''),
          sections: normalizeSections(data.sections),
          isActive: data.isActive !== false,
          order: typeof data.order === 'number' ? data.order : 0,
          isBuiltIn: Boolean(data.isBuiltIn),
        };
      })
      .sort((a, b) => a.order - b.order);

    const initialized = metaSnap.exists() ? Boolean(metaSnap.data().initialized) : list.length > 0;
    return { policies: list, initialized };
  } catch {
    return { policies: [], initialized: false };
  }
}

export async function fetchActivePolicies(): Promise<ManagedPolicyDocument[]> {
  const { policies, initialized } = await fetchPoliciesState();
  if (!initialized && policies.length === 0) return DEFAULT_MANAGED_POLICIES;
  return policies.filter((p) => p.isActive);
}

export async function seedDefaultPolicies(
  policies: ManagedPolicyDocument[] = DEFAULT_MANAGED_POLICIES,
): Promise<ManagedPolicyDocument[]> {
  const batch = writeBatch(db);
  const seeded: ManagedPolicyDocument[] = [];
  policies.forEach((p, idx) => {
    const cleanId = p.slug || p.id || `policy-${idx + 1}`;
    const ref = doc(db, 'adminPolicies', cleanId);
    const item: ManagedPolicyDocument = { ...p, id: cleanId, slug: cleanId, order: idx };
    batch.set(ref, {
      slug: item.slug,
      shortTitle: item.shortTitle,
      title: item.title,
      subtitle: item.subtitle,
      lastUpdated: item.lastUpdated,
      badgeText: item.badgeText,
      summary: item.summary,
      sections: item.sections,
      isActive: item.isActive,
      order: item.order,
      isBuiltIn: item.isBuiltIn,
      createdAt: serverTimestamp(),
    });
    seeded.push(item);
  });
  await batch.commit();
  await markPoliciesInitialized(true);
  return seeded;
}

export async function upsertPolicy(
  policy: Omit<ManagedPolicyDocument, 'id'> & { id?: string },
): Promise<string> {
  const cleanSlug = slugifyText(policy.slug || policy.title);
  if (!cleanSlug) throw new Error('Please provide a valid Policy title or URL slug.');
  const reservedSlugs = [
    'about',
    'services',
    'industries',
    'industry',
    'contact',
    'admin',
    'employee-login',
    'employer-login',
    'employeer-login',
  ];
  if (reservedSlugs.includes(cleanSlug)) {
    throw new Error(`Slug "/${cleanSlug}" is reserved for a core page. Choose a different policy slug.`);
  }
  const docId = policy.id || cleanSlug;
  await setDoc(
    doc(db, 'adminPolicies', docId),
    {
      slug: cleanSlug,
      shortTitle: policy.shortTitle.trim() || policy.title.trim(),
      title: policy.title.trim(),
      subtitle: policy.subtitle.trim(),
      lastUpdated: policy.lastUpdated.trim() || 'November 2026',
      badgeText: policy.badgeText.trim() || 'Website Rule',
      summary: policy.summary.trim(),
      sections: policy.sections,
      isActive: policy.isActive !== false,
      order: typeof policy.order === 'number' ? policy.order : 0,
      isBuiltIn: Boolean(policy.isBuiltIn),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
  await markPoliciesInitialized(true);
  return docId;
}

export async function deletePolicy(id: string): Promise<void> {
  await deleteDoc(doc(db, 'adminPolicies', id));
  await markPoliciesInitialized(true);
}

export async function resetPoliciesToDefault(): Promise<void> {
  const snap = await getDocs(collection(db, 'adminPolicies'));
  if (!snap.empty) {
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  await markPoliciesInitialized(false);
}

export async function reorderPolicies(orderedIds: string[]): Promise<void> {
  const batch = writeBatch(db);
  orderedIds.forEach((id, idx) => {
    batch.update(doc(db, 'adminPolicies', id), {
      order: idx,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
  await markPoliciesInitialized(true);
}

/* ─── Legal Documents CRUD ─── */

async function markLegalDocsInitialized(initialized = true): Promise<void> {
  await setDoc(
    doc(db, 'adminSettings', 'legalDocsMeta'),
    { initialized, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function fetchLegalDocsState(): Promise<{
  legalDocs: LegalDocumentItem[];
  initialized: boolean;
}> {
  try {
    const [snap, metaSnap] = await Promise.all([
      getDocs(collection(db, 'adminLegalDocs')),
      getDoc(doc(db, 'adminSettings', 'legalDocsMeta')),
    ]);
    const list: LegalDocumentItem[] = snap.docs
      .map((d) => {
        const data = d.data();
        const rawCat = String(data.category ?? 'Compliance');
        const category: LegalDocCategory = [
          'Quality',
          'Tax',
          'Labour',
          'MSME',
          'Compliance',
          'Other',
        ].includes(rawCat)
          ? (rawCat as LegalDocCategory)
          : 'Compliance';
        return {
          id: d.id,
          title: String(data.title ?? ''),
          authority: String(data.authority ?? ''),
          registrationNumber: String(data.registrationNumber ?? ''),
          registrationLabel: String(data.registrationLabel ?? ''),
          validFrom: String(data.validFrom ?? ''),
          validUntil: String(data.validUntil ?? ''),
          description: String(data.description ?? ''),
          category,
          documentUrl: sanitizeExternalUrl(String(data.documentUrl ?? '')),
          isActive: data.isActive !== false,
          order: typeof data.order === 'number' ? data.order : 0,
        };
      })
      .sort((a, b) => a.order - b.order);

    const initialized = metaSnap.exists() ? Boolean(metaSnap.data().initialized) : list.length > 0;
    return { legalDocs: list, initialized };
  } catch {
    return { legalDocs: [], initialized: false };
  }
}

export async function fetchActiveLegalDocs(): Promise<LegalDocumentItem[]> {
  const { legalDocs, initialized } = await fetchLegalDocsState();
  if (!initialized && legalDocs.length === 0) return DEFAULT_LEGAL_DOCUMENTS;
  return legalDocs.filter((docItem) => docItem.isActive);
}

export async function seedDefaultLegalDocs(
  docs: LegalDocumentItem[] = DEFAULT_LEGAL_DOCUMENTS,
): Promise<LegalDocumentItem[]> {
  const batch = writeBatch(db);
  const seeded: LegalDocumentItem[] = [];
  docs.forEach((item, idx) => {
    const ref = doc(db, 'adminLegalDocs', item.id || `legal-${idx + 1}`);
    const clean: LegalDocumentItem = { ...item, id: ref.id, order: idx };
    batch.set(ref, {
      title: clean.title,
      authority: clean.authority,
      registrationNumber: clean.registrationNumber,
      registrationLabel: clean.registrationLabel,
      validFrom: clean.validFrom,
      validUntil: clean.validUntil,
      description: clean.description,
      category: clean.category,
      documentUrl: clean.documentUrl,
      isActive: clean.isActive,
      order: clean.order,
      createdAt: serverTimestamp(),
    });
    seeded.push(clean);
  });
  await batch.commit();
  await markLegalDocsInitialized(true);
  return seeded;
}

export async function addLegalDoc(input: Omit<LegalDocumentItem, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'adminLegalDocs'), {
    ...input,
    documentUrl: sanitizeExternalUrl(input.documentUrl),
    createdAt: serverTimestamp(),
  });
  await markLegalDocsInitialized(true);
  return docRef.id;
}

export async function updateLegalDoc(
  id: string,
  input: Partial<Omit<LegalDocumentItem, 'id'>>,
): Promise<void> {
  const patch: UpdateData<DocumentData> = { ...input, updatedAt: serverTimestamp() };
  if (typeof input.documentUrl === 'string') {
    patch.documentUrl = sanitizeExternalUrl(input.documentUrl);
  }
  await updateDoc(doc(db, 'adminLegalDocs', id), patch);
  await markLegalDocsInitialized(true);
}

export async function deleteLegalDoc(id: string): Promise<void> {
  await deleteDoc(doc(db, 'adminLegalDocs', id));
  await markLegalDocsInitialized(true);
}

export async function resetLegalDocsToDefault(): Promise<void> {
  const snap = await getDocs(collection(db, 'adminLegalDocs'));
  if (!snap.empty) {
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  await markLegalDocsInitialized(false);
}

export async function reorderLegalDocs(orderedIds: string[]): Promise<void> {
  const batch = writeBatch(db);
  orderedIds.forEach((id, idx) => {
    batch.update(doc(db, 'adminLegalDocs', id), {
      order: idx,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
  await markLegalDocsInitialized(true);
}

/* ─── Job Sectors / Industries CRUD ─── */

async function markJobSectorsInitialized(initialized = true): Promise<void> {
  await setDoc(
    doc(db, 'adminSettings', 'jobSectorsMeta'),
    { initialized, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function fetchJobSectorsState(): Promise<{
  sectors: JobSectorItem[];
  initialized: boolean;
}> {
  try {
    const [snap, metaSnap] = await Promise.all([
      getDocs(collection(db, 'adminJobSectors')),
      getDoc(doc(db, 'adminSettings', 'jobSectorsMeta')),
    ]);
    const list: JobSectorItem[] = snap.docs
      .map((d) => {
        const data = d.data();
        const keyRoles = Array.isArray(data.keyRoles)
          ? data.keyRoles.map((r) => String(r).trim()).filter(Boolean)
          : [];
        return {
          id: d.id,
          slug: String(data.slug || d.id),
          name: String(data.name ?? ''),
          shortTag: String(data.shortTag ?? ''),
          overview: String(data.overview ?? ''),
          workforceApproach: String(data.workforceApproach ?? ''),
          keyRoles,
          typicalLevels: String(data.typicalLevels ?? ''),
          locations: String(data.locations ?? ''),
          isActive: data.isActive !== false,
          order: typeof data.order === 'number' ? data.order : 0,
        };
      })
      .sort((a, b) => a.order - b.order);

    const initialized = metaSnap.exists() ? Boolean(metaSnap.data().initialized) : list.length > 0;
    return { sectors: list, initialized };
  } catch {
    return { sectors: [], initialized: false };
  }
}

export async function fetchActiveJobSectors(): Promise<JobSectorItem[]> {
  const { sectors, initialized } = await fetchJobSectorsState();
  if (!initialized && sectors.length === 0) return DEFAULT_JOB_SECTORS;
  return sectors.filter((s) => s.isActive);
}

export async function seedDefaultJobSectors(
  sectors: JobSectorItem[] = DEFAULT_JOB_SECTORS,
): Promise<JobSectorItem[]> {
  const batch = writeBatch(db);
  const seeded: JobSectorItem[] = [];
  sectors.forEach((sec, idx) => {
    const cleanId = sec.slug || sec.id || `sector-${idx + 1}`;
    const ref = doc(db, 'adminJobSectors', cleanId);
    const item: JobSectorItem = { ...sec, id: cleanId, slug: cleanId, order: idx };
    batch.set(ref, {
      slug: item.slug,
      name: item.name,
      shortTag: item.shortTag,
      overview: item.overview,
      workforceApproach: item.workforceApproach,
      keyRoles: item.keyRoles,
      typicalLevels: item.typicalLevels,
      locations: item.locations,
      isActive: item.isActive,
      order: item.order,
      createdAt: serverTimestamp(),
    });
    seeded.push(item);
  });
  await batch.commit();
  await markJobSectorsInitialized(true);
  return seeded;
}

export async function addJobSector(input: Omit<JobSectorItem, 'id'>): Promise<string> {
  const cleanSlug = slugifyText(input.slug || input.name);
  if (!cleanSlug) throw new Error('Please enter a valid Job Sector name.');
  const ref = doc(db, 'adminJobSectors', cleanSlug);
  await setDoc(ref, {
    ...input,
    slug: cleanSlug,
    createdAt: serverTimestamp(),
  });
  await markJobSectorsInitialized(true);
  return ref.id;
}

export async function updateJobSector(
  id: string,
  input: Partial<Omit<JobSectorItem, 'id'>>,
): Promise<void> {
  await updateDoc(doc(db, 'adminJobSectors', id), {
    ...input,
    updatedAt: serverTimestamp(),
  });
  await markJobSectorsInitialized(true);
}

export async function deleteJobSector(id: string): Promise<void> {
  await deleteDoc(doc(db, 'adminJobSectors', id));
  await markJobSectorsInitialized(true);
}

export async function resetJobSectorsToDefault(): Promise<void> {
  const snap = await getDocs(collection(db, 'adminJobSectors'));
  if (!snap.empty) {
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  await markJobSectorsInitialized(false);
}

export async function reorderJobSectors(orderedIds: string[]): Promise<void> {
  const batch = writeBatch(db);
  orderedIds.forEach((id, idx) => {
    batch.update(doc(db, 'adminJobSectors', id), {
      order: idx,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
  await markJobSectorsInitialized(true);
}

/* ─── Portal Login Analytics & Leads Management ─── */

export const EMPTY_PORTAL_COUNTERS: PortalLoginCounters = {
  employeeLogins: 0,
  employerLogins: 0,
  employeeRegistrations: 0,
  employerRegistrations: 0,
  employeeLogouts: 0,
  employerLogouts: 0,
  totalLogins: 0,
  totalLogouts: 0,
  lastEmployeeLoginAtMs: 0,
  lastEmployerLoginAtMs: 0,
  lastEmployeeLogoutAtMs: 0,
  lastEmployerLogoutAtMs: 0,
  resetAtMs: 0,
};

export async function fetchPortalLoginAnalytics(): Promise<{
  counters: PortalLoginCounters;
  events: PortalLoginEventRecord[];
  users: PortalUserSummary[];
}> {
  try {
    const [counterSnap, eventsSnap, usersSnap] = await Promise.all([
      getDoc(doc(db, 'portalStats', 'loginCounters')),
      getDocs(collection(db, 'portalLoginEvents')),
      getDocs(collection(db, 'users')),
    ]);

    const cData = counterSnap.exists() ? counterSnap.data() : {};
    const counters: PortalLoginCounters = {
      employeeLogins: Number(cData.employeeLogins) || 0,
      employerLogins: Number(cData.employerLogins) || 0,
      employeeRegistrations: Number(cData.employeeRegistrations) || 0,
      employerRegistrations: Number(cData.employerRegistrations) || 0,
      employeeLogouts: Number(cData.employeeLogouts) || 0,
      employerLogouts: Number(cData.employerLogouts) || 0,
      totalLogins: Number(cData.totalLogins) || 0,
      totalLogouts: Number(cData.totalLogouts) || 0,
      lastEmployeeLoginAtMs: Number(cData.lastEmployeeLoginAtMs) || 0,
      lastEmployerLoginAtMs: Number(cData.lastEmployerLoginAtMs) || 0,
      lastEmployeeLogoutAtMs: Number(cData.lastEmployeeLogoutAtMs) || 0,
      lastEmployerLogoutAtMs: Number(cData.lastEmployerLogoutAtMs) || 0,
      resetAtMs: Number(cData.resetAtMs) || 0,
    };

    const events: PortalLoginEventRecord[] = eventsSnap.docs
      .map((d) => {
        const data = d.data();
        const rawAction = String(data.action ?? 'login');
        const action: PortalLoginEventRecord['action'] =
          rawAction === 'register' || rawAction === 'logout' ? rawAction : 'login';
        return {
          id: d.id,
          uid: String(data.uid ?? ''),
          email: String(data.email ?? ''),
          displayName: String(data.displayName ?? ''),
          companyName: String(data.companyName ?? ''),
          role: (data.role === 'employer' ? 'employer' : 'employee') as PortalRole,
          action,
          sessionId: String(data.sessionId ?? ''),
          timestampMs: typeof data.timestampMs === 'number' ? data.timestampMs : 0,
        };
      })
      .sort((a, b) => b.timestampMs - a.timestampMs);

    const users: PortalUserSummary[] = usersSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          uid: d.id,
          role: (data.role === 'employer' ? 'employer' : 'employee') as PortalRole,
          fullName: String(data.fullName ?? ''),
          email: String(data.email ?? ''),
          phone: String(data.phone ?? ''),
          city: String(data.city ?? ''),
          companyName: String(data.companyName ?? ''),
          loginCount: typeof data.loginCount === 'number' ? data.loginCount : 0,
          logoutCount: typeof data.logoutCount === 'number' ? data.logoutCount : 0,
          lastLoginAtMs: typeof data.lastLoginAtMs === 'number' ? data.lastLoginAtMs : 0,
          lastLogoutAtMs: typeof data.lastLogoutAtMs === 'number' ? data.lastLogoutAtMs : 0,
          isCurrentlyLoggedIn: Boolean(data.isCurrentlyLoggedIn),
          createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : 0,
        };
      })
      .sort((a, b) => Math.max(b.lastLoginAtMs, b.createdAtMs) - Math.max(a.lastLoginAtMs, a.createdAtMs));

    return { counters, events, users };
  } catch {
    return {
      counters: { ...EMPTY_PORTAL_COUNTERS },
      events: [],
      users: [],
    };
  }
}

export async function deletePortalLoginEvent(id: string): Promise<void> {
  await deleteDoc(doc(db, 'portalLoginEvents', id));
}

export async function resetPortalLoginCounters(): Promise<void> {
  await setDoc(doc(db, 'portalStats', 'loginCounters'), {
    ...EMPTY_PORTAL_COUNTERS,
    resetAtMs: Date.now(),
    updatedAt: serverTimestamp(),
  });
}

export async function fetchAllPortalLeads(): Promise<{
  applications: CandidateApplicationRecord[];
  mandates: EmployerMandateRecord[];
  inquiries: ContactInquiryRecord[];
}> {
  try {
    const [appSnap, manSnap, inqSnap] = await Promise.all([
      getDocs(collection(db, 'candidateApplications')),
      getDocs(collection(db, 'employerMandates')),
      getDocs(collection(db, 'contactInquiries')),
    ]);

    const applications: CandidateApplicationRecord[] = appSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: data.userId ? String(data.userId) : null,
          userEmail: data.userEmail ? String(data.userEmail) : null,
          email: data.email ? String(data.email) : data.userEmail ? String(data.userEmail) : '',
          candidateName: String(data.candidateName ?? ''),
          phone: String(data.phone ?? ''),
          city: String(data.city ?? ''),
          industry: String(data.industry ?? ''),
          role: String(data.role ?? ''),
          experience: String(data.experience ?? ''),
          notes: data.notes ? String(data.notes) : '',
          channel: data.channel ? String(data.channel) : '',
          source: data.source ? String(data.source) : '',
          jobId: String(data.jobId ?? 'DIRECT-CV'),
          status: String(data.status ?? 'New'),
          adminNotes: data.adminNotes ? String(data.adminNotes) : '',
          createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : 0,
          updatedAtMs: typeof data.updatedAtMs === 'number' ? data.updatedAtMs : 0,
          updatedBy: data.updatedBy ? String(data.updatedBy) : '',
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);

    const mandates: EmployerMandateRecord[] = manSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: data.userId ? String(data.userId) : null,
          userEmail: data.userEmail ? String(data.userEmail) : null,
          email: data.email ? String(data.email) : data.userEmail ? String(data.userEmail) : '',
          companyName: String(data.companyName ?? ''),
          contactName: String(data.contactName ?? ''),
          phone: String(data.phone ?? ''),
          city: String(data.city ?? ''),
          sector: String(data.sector ?? ''),
          headcount: String(data.headcount ?? ''),
          requirement: String(data.requirement ?? ''),
          channel: data.channel ? String(data.channel) : '',
          source: data.source ? String(data.source) : '',
          status: String(data.status ?? 'New'),
          adminNotes: data.adminNotes ? String(data.adminNotes) : '',
          createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : 0,
          updatedAtMs: typeof data.updatedAtMs === 'number' ? data.updatedAtMs : 0,
          updatedBy: data.updatedBy ? String(data.updatedBy) : '',
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);

    const inquiries: ContactInquiryRecord[] = inqSnap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: data.userId ? String(data.userId) : null,
          inquiryType: String(data.inquiryType ?? ''),
          name: String(data.name ?? ''),
          phone: String(data.phone ?? ''),
          email: data.email ? String(data.email) : '',
          city: data.city ? String(data.city) : '',
          message: String(data.message ?? ''),
          channel: data.channel ? String(data.channel) : '',
          source: data.source ? String(data.source) : '',
          status: String(data.status ?? 'New'),
          adminNotes: data.adminNotes ? String(data.adminNotes) : '',
          createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : 0,
          updatedAtMs: typeof data.updatedAtMs === 'number' ? data.updatedAtMs : 0,
          updatedBy: data.updatedBy ? String(data.updatedBy) : '',
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);

    return { applications, mandates, inquiries };
  } catch {
    return { applications: [], mandates: [], inquiries: [] };
  }
}

export type LeadCollectionName = 'candidateApplications' | 'employerMandates' | 'contactInquiries';

export async function updatePortalLead(
  collectionName: LeadCollectionName,
  id: string,
  patch: Record<string, unknown>,
  updatedByLabel?: string,
): Promise<void> {
  const sanitizedPatch: Record<string, unknown> = {
    ...patch,
    updatedAtMs: Date.now(),
    updatedAt: serverTimestamp(),
  };
  if (updatedByLabel) {
    sanitizedPatch.updatedBy = updatedByLabel;
  }
  await updateDoc(doc(db, collectionName, id), sanitizedPatch as UpdateData<DocumentData>);
}

export async function deletePortalLead(
  collectionName: LeadCollectionName,
  id: string,
): Promise<void> {
  await deleteDoc(doc(db, collectionName, id));
}

export async function bulkDeletePortalLeads(
  items: { collectionName: LeadCollectionName; id: string }[],
): Promise<number> {
  if (items.length === 0) return 0;
  let deleted = 0;
  for (let i = 0; i < items.length; i += 400) {
    const chunk = items.slice(i, i + 400);
    const batch = writeBatch(db);
    chunk.forEach((item) => {
      batch.delete(doc(db, item.collectionName, item.id));
    });
    await batch.commit();
    deleted += chunk.length;
  }
  return deleted;
}
