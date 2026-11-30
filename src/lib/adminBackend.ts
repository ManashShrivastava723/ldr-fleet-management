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
} from 'firebase/firestore';
import { db } from './firebase';
import { SITE_CONFIG } from '../data/siteConfig';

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

export interface SiteSettings {
  primaryPhone: string;
  secondaryPhone: string;
  whatsappNumber: string;
  email: string;
  headOfficeAddress: string;
  branchOfficeAddress: string;
  heroTitle: string;
  heroSubtitle: string;
  topStripText: string;
  slideIntervalMs: number;
  govDisclaimer: string;
  antiFraudShortNotice: string;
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

export interface CompressedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  originalKb: number;
  compressedKb: number;
}

/* ─── Default Seed Data ─── */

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
  secondaryPhone: SITE_CONFIG.phones[1]?.display ?? '+91 98104 97750',
  whatsappNumber: SITE_CONFIG.primaryCallDisplay,
  email: SITE_CONFIG.email,
  headOfficeAddress: SITE_CONFIG.offices.headOffice.address,
  branchOfficeAddress: SITE_CONFIG.offices.branchOffice.address,
  heroTitle: `${SITE_CONFIG.strongerWorkforceBanner.title} Together`,
  heroSubtitle: `${SITE_CONFIG.strongerWorkforceBanner.subtitle} ${SITE_CONFIG.coverSummary}`,
  topStripText: SITE_CONFIG.subtitleStrip,
  slideIntervalMs: 5500,
  govDisclaimer: SITE_CONFIG.govDisclaimer,
  antiFraudShortNotice: SITE_CONFIG.antiFraudShortNotice,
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

export function buildDefaultNotices(settings: SiteSettings = DEFAULT_SITE_SETTINGS): AdminNotice[] {
  return [
    {
      id: 'default-notice-1',
      title: 'Urgent Direct Hiring & CV Desk Open Across 14+ Sectors',
      body: `Send your updated CV directly on WhatsApp or call our official recruitment helpline (${settings.primaryPhone}) for immediate coordination across Logistics, Fleet, Aviation, Warehouse, Office & Technical openings.`,
      type: 'Urgent',
      contactPhone: settings.primaryPhone,
      ctaLabel: 'Call / WhatsApp Desk',
      isActive: true,
      createdAtMs: Date.now(),
    },
    {
      id: 'default-notice-2',
      title: 'Bulk Workforce Deployment — Delhi NCR, Manesar & Pan-India',
      body: `Employers seeking verified drivers, supervisors, technicians, hospitality, retail, and corporate staff can connect with our North Delhi & IMT Manesar desks (${settings.email}).`,
      type: 'Hiring',
      contactPhone: settings.secondaryPhone || settings.primaryPhone,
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
        contactPhone: String(data.contactPhone ?? ''),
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
  const docRef = await addDoc(collection(db, 'jobPostings'), {
    ...input,
    createdAtMs: Date.now(),
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateJobPosting(
  id: string,
  input: Partial<Omit<JobPosting, 'id' | 'createdAtMs'>>,
): Promise<void> {
  await updateDoc(doc(db, 'jobPostings', id), {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteJobPosting(id: string): Promise<void> {
  await deleteDoc(doc(db, 'jobPostings', id));
}

/* ─── Hero Slides CRUD ─── */

export async function fetchHeroSlides(): Promise<HeroSlide[]> {
  try {
    const snap = await getDocs(collection(db, 'adminHeroSlides'));
    const list: HeroSlide[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        image: String(data.image ?? ''),
        alt: String(data.alt ?? ''),
        objectPosition: String(data.objectPosition ?? 'center center'),
        isActive: data.isActive !== false,
        order: typeof data.order === 'number' ? data.order : 0,
      };
    });
    return list.sort((a, b) => a.order - b.order);
  } catch {
    return [];
  }
}

export async function fetchActiveHeroSlides(): Promise<HeroSlide[]> {
  const slides = await fetchHeroSlides();
  if (slides.length === 0) return DEFAULT_HERO_SLIDES;
  const active = slides.filter((s) => s.isActive && s.image.trim().length > 0);
  return active.length > 0 ? active : DEFAULT_HERO_SLIDES;
}

export async function addHeroSlide(input: Omit<HeroSlide, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'adminHeroSlides'), {
    ...input,
    createdAt: serverTimestamp(),
  });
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
}

export async function deleteHeroSlide(id: string): Promise<void> {
  await deleteDoc(doc(db, 'adminHeroSlides', id));
}

export async function seedDefaultHeroSlides(
  slides: HeroSlide[] = DEFAULT_HERO_SLIDES,
): Promise<HeroSlide[]> {
  const batch = writeBatch(db);
  const created: HeroSlide[] = [];
  slides.forEach((s, index) => {
    const ref = doc(collection(db, 'adminHeroSlides'));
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
  return created;
}

export async function resetHeroSlidesToDefault(): Promise<void> {
  const snap = await getDocs(collection(db, 'adminHeroSlides'));
  if (snap.empty) return;
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

/* ─── Notice Board CRUD ─── */

async function markNoticeBoardInitialized(): Promise<void> {
  await setDoc(
    doc(db, 'adminSettings', 'noticeBoardMeta'),
    { initialized: true, updatedAt: serverTimestamp() },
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
        return {
          id: d.id,
          title: String(data.title ?? ''),
          body: String(data.body ?? ''),
          type,
          contactPhone: String(data.contactPhone ?? ''),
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
  const docRef = await addDoc(collection(db, 'adminNotices'), {
    ...input,
    createdAtMs: Date.now(),
    createdAt: serverTimestamp(),
  });
  await markNoticeBoardInitialized();
  return docRef.id;
}

export async function updateNotice(
  id: string,
  input: Partial<Omit<AdminNotice, 'id' | 'createdAtMs'>>,
): Promise<void> {
  await updateDoc(doc(db, 'adminNotices', id), {
    ...input,
    updatedAt: serverTimestamp(),
  });
  await markNoticeBoardInitialized();
}

export async function deleteNotice(id: string): Promise<void> {
  await deleteDoc(doc(db, 'adminNotices', id));
  await markNoticeBoardInitialized();
}

export async function seedDefaultNotices(settings?: SiteSettings): Promise<void> {
  const defaults = buildDefaultNotices(settings);
  const batch = writeBatch(db);
  defaults.forEach((item) => {
    const ref = doc(collection(db, 'adminNotices'));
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
  await markNoticeBoardInitialized();
}

/* ─── Site Settings & Contact Details ─── */

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const [settingsSnap, legacySnap] = await Promise.all([
      getDoc(doc(db, 'adminSettings', 'siteSettings')),
      getDoc(doc(db, 'adminSettings', 'contactInfo')),
    ]);

    if (settingsSnap.exists()) {
      const data = settingsSnap.data();
      return {
        primaryPhone: String(data.primaryPhone || DEFAULT_SITE_SETTINGS.primaryPhone),
        secondaryPhone: String(data.secondaryPhone ?? DEFAULT_SITE_SETTINGS.secondaryPhone),
        whatsappNumber: String(data.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber),
        email: String(data.email || DEFAULT_SITE_SETTINGS.email),
        headOfficeAddress: String(data.headOfficeAddress || DEFAULT_SITE_SETTINGS.headOfficeAddress),
        branchOfficeAddress: String(data.branchOfficeAddress || DEFAULT_SITE_SETTINGS.branchOfficeAddress),
        heroTitle: String(data.heroTitle || DEFAULT_SITE_SETTINGS.heroTitle),
        heroSubtitle: String(data.heroSubtitle || DEFAULT_SITE_SETTINGS.heroSubtitle),
        topStripText: String(data.topStripText || DEFAULT_SITE_SETTINGS.topStripText),
        slideIntervalMs:
          typeof data.slideIntervalMs === 'number' && data.slideIntervalMs >= 2500
            ? data.slideIntervalMs
            : DEFAULT_SITE_SETTINGS.slideIntervalMs,
        govDisclaimer: String(data.govDisclaimer || DEFAULT_SITE_SETTINGS.govDisclaimer),
        antiFraudShortNotice: String(
          data.antiFraudShortNotice || DEFAULT_SITE_SETTINGS.antiFraudShortNotice,
        ),
      };
    }

    if (legacySnap.exists()) {
      const data = legacySnap.data();
      return {
        ...DEFAULT_SITE_SETTINGS,
        primaryPhone: String(data.phone || DEFAULT_SITE_SETTINGS.primaryPhone),
        whatsappNumber: String(data.whatsapp || DEFAULT_SITE_SETTINGS.whatsappNumber),
        email: String(data.email || DEFAULT_SITE_SETTINGS.email),
        headOfficeAddress: String(data.address || DEFAULT_SITE_SETTINGS.headOfficeAddress),
      };
    }

    return DEFAULT_SITE_SETTINGS;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  await setDoc(doc(db, 'adminSettings', 'siteSettings'), {
    ...settings,
    updatedAt: serverTimestamp(),
  });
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
