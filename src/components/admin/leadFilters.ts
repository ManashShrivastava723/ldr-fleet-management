import type { LeadCollectionName } from '../../lib/adminBackend';
import type {
  CandidateApplicationRecord,
  ContactInquiryRecord,
  EmployerMandateRecord,
} from '../../lib/ldrBackend';

export type LeadFormCategory = 'cv_candidate' | 'contact_inquiry' | 'employer_mandate';

export type LeadDatePreset =
  | 'all'
  | 'today'
  | 'yesterday'
  | 'this_week'
  | 'last_week'
  | 'last_7_days'
  | 'this_month'
  | 'last_month'
  | 'last_30_days'
  | 'specific_date'
  | 'specific_week'
  | 'custom_range';

export type LeadFormFilter =
  | 'all'
  | 'student_career'
  | 'cv_candidate'
  | 'contact_inquiry'
  | 'employer_mandate';

export type LeadSortBy = 'newest' | 'oldest' | 'name_asc' | 'status';

export const LEAD_STATUS_OPTIONS = [
  'New',
  'Submitted (WhatsApp CV)',
  'Submitted (Email CV)',
  'New Form Request',
  'Contacted',
  'Career Advice Provided',
  'In Progress',
  'Shortlisted',
  'Follow-Up Needed',
  'Resolved',
  'Closed',
] as const;

export interface UnifiedWebsiteLead {
  key: string;
  id: string;
  collectionName: LeadCollectionName;
  formCategory: LeadFormCategory;
  isStudentOrCareerAdvice: boolean;
  displayName: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  sectorOrIndustry: string;
  topicOrRole: string;
  experienceOrHeadcount: string;
  messageOrNotes: string;
  channel: string;
  source: string;
  status: string;
  adminNotes: string;
  createdAtMs: number;
  updatedAtMs: number;
  updatedBy: string;
}

export interface LeadFilterCriteria {
  datePreset: LeadDatePreset;
  specificDate?: string;
  specificWeek?: string;
  fromDate?: string;
  toDate?: string;
  formFilter: LeadFormFilter;
  statusFilter: string;
  sectorFilter: string;
  channelFilter: string;
  search: string;
  sortBy: LeadSortBy;
  nowMs?: number;
}

export const DEFAULT_LEAD_FILTERS: LeadFilterCriteria = {
  datePreset: 'all',
  specificDate: '',
  specificWeek: '',
  fromDate: '',
  toDate: '',
  formFilter: 'all',
  statusFilter: 'all',
  sectorFilter: 'all',
  channelFilter: 'all',
  search: '',
  sortBy: 'newest',
};

const STUDENT_CAREER_RE = /student|career|advice|counsel|guid(e|ance)|fresher/i;

export function inferChannelLabel(channel?: string, source?: string, status?: string): string {
  const combined = `${channel || ''} ${source || ''} ${status || ''}`.toLowerCase();
  if (combined.includes('whatsapp')) return 'WhatsApp';
  if (combined.includes('email')) return 'Email';
  if (combined.includes('form') || combined.includes('career') || combined.includes('contact')) {
    return 'Direct Form';
  }
  return 'Website Form';
}

export function buildUnifiedLeads(input: {
  applications: CandidateApplicationRecord[];
  mandates: EmployerMandateRecord[];
  inquiries: ContactInquiryRecord[];
}): UnifiedWebsiteLead[] {
  const leads: UnifiedWebsiteLead[] = [];

  for (const app of input.applications) {
    const channel = inferChannelLabel(app.channel, app.source, app.status);
    const isCareer = STUDENT_CAREER_RE.test(
      `${app.role} ${app.experience} ${app.notes || ''} ${app.source || ''}`,
    );
    leads.push({
      key: `candidateApplications:${app.id}`,
      id: app.id,
      collectionName: 'candidateApplications',
      formCategory: 'cv_candidate',
      isStudentOrCareerAdvice: isCareer,
      displayName: app.candidateName || 'Unnamed Candidate',
      contactPerson: app.candidateName || '',
      phone: app.phone || '',
      email: app.email || app.userEmail || '',
      city: app.city || '',
      sectorOrIndustry: app.industry || 'General',
      topicOrRole: app.role || 'General Role / Career Inquiry',
      experienceOrHeadcount: app.experience || '',
      messageOrNotes: app.notes || '',
      channel,
      source: app.source || 'CV & Career Desk',
      status: app.status || 'New',
      adminNotes: app.adminNotes || '',
      createdAtMs: app.createdAtMs || 0,
      updatedAtMs: app.updatedAtMs || 0,
      updatedBy: app.updatedBy || '',
    });
  }

  for (const inq of input.inquiries) {
    const channel = inferChannelLabel(inq.channel, inq.source, inq.status);
    const isCareer = STUDENT_CAREER_RE.test(`${inq.inquiryType} ${inq.message} ${inq.source || ''}`);
    leads.push({
      key: `contactInquiries:${inq.id}`,
      id: inq.id,
      collectionName: 'contactInquiries',
      formCategory: 'contact_inquiry',
      isStudentOrCareerAdvice: isCareer,
      displayName: inq.name || 'Unnamed Visitor',
      contactPerson: inq.name || '',
      phone: inq.phone || '',
      email: inq.email || '',
      city: inq.city || '',
      sectorOrIndustry: isCareer ? 'Career Advice & Guidance' : 'General Inquiry',
      topicOrRole: inq.inquiryType || 'Contact Inquiry',
      experienceOrHeadcount: '',
      messageOrNotes: inq.message || '',
      channel,
      source: inq.source || 'Contact / Career Advice Form',
      status: inq.status || 'New',
      adminNotes: inq.adminNotes || '',
      createdAtMs: inq.createdAtMs || 0,
      updatedAtMs: inq.updatedAtMs || 0,
      updatedBy: inq.updatedBy || '',
    });
  }

  for (const man of input.mandates) {
    const channel = inferChannelLabel(man.channel, man.source, man.status);
    leads.push({
      key: `employerMandates:${man.id}`,
      id: man.id,
      collectionName: 'employerMandates',
      formCategory: 'employer_mandate',
      isStudentOrCareerAdvice: false,
      displayName: man.companyName || man.contactName || 'Employer Request',
      contactPerson: man.contactName || '',
      phone: man.phone || '',
      email: man.email || man.userEmail || '',
      city: man.city || '',
      sectorOrIndustry: man.sector || 'General',
      topicOrRole: 'Employer Staffing Mandate',
      experienceOrHeadcount: man.headcount ? `Headcount: ${man.headcount}` : '',
      messageOrNotes: man.requirement || '',
      channel,
      source: man.source || 'Employer Hiring Desk',
      status: man.status || 'New',
      adminNotes: man.adminNotes || '',
      createdAtMs: man.createdAtMs || 0,
      updatedAtMs: man.updatedAtMs || 0,
      updatedBy: man.updatedBy || '',
    });
  }

  return leads.sort((a, b) => b.createdAtMs - a.createdAtMs);
}

/* ─── Date & Week Range Helpers ─── */

export function startOfLocalDayMs(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function endOfLocalDayMs(ms: number): number {
  const d = new Date(ms);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

export function parseLocalDateStart(ymd: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0, 0);
  return Number.isNaN(d.getTime()) ? null : d.getTime();
}

export function parseLocalDateEnd(ymd: string): number | null {
  const start = parseLocalDateStart(ymd);
  if (start === null) return null;
  const d = new Date(start);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

/**
 * Computes Monday 00:00:00.000 through Sunday 23:59:59.999 for the week containing refMs + weekOffset weeks.
 */
export function getWeekBounds(refMs: number, weekOffset = 0): { startMs: number; endMs: number } {
  const d = new Date(refMs);
  const dayOfWeek = d.getDay() === 0 ? 7 : d.getDay(); // Mon=1 .. Sun=7
  const monday = new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate() - (dayOfWeek - 1) + weekOffset * 7,
    0,
    0,
    0,
    0,
  );
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return { startMs: monday.getTime(), endMs: sunday.getTime() };
}

/**
 * Parses HTML <input type="week"> strings like "2026-W50" into Monday..Sunday bounds.
 */
export function parseIsoWeekInput(weekStr: string): { startMs: number; endMs: number } | null {
  const m = /^(\d{4})-W(\d{2})$/.exec(weekStr.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const week = Number(m[2]);
  if (week < 1 || week > 53) return null;

  const jan4 = new Date(year, 0, 4, 0, 0, 0, 0);
  const jan4Day = jan4.getDay() === 0 ? 7 : jan4.getDay();
  const week1Monday = new Date(year, 0, 4 - (jan4Day - 1), 0, 0, 0, 0);

  const monday = new Date(week1Monday);
  monday.setDate(week1Monday.getDate() + (week - 1) * 7);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return { startMs: monday.getTime(), endMs: sunday.getTime() };
}

export function getDateRangeBounds(criteria: {
  datePreset: LeadDatePreset;
  specificDate?: string;
  specificWeek?: string;
  fromDate?: string;
  toDate?: string;
  nowMs?: number;
}): { startMs: number | null; endMs: number | null } {
  const now = criteria.nowMs ?? Date.now();

  switch (criteria.datePreset) {
    case 'all':
      return { startMs: null, endMs: null };
    case 'today': {
      return { startMs: startOfLocalDayMs(now), endMs: endOfLocalDayMs(now) };
    }
    case 'yesterday': {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      return { startMs: startOfLocalDayMs(y.getTime()), endMs: endOfLocalDayMs(y.getTime()) };
    }
    case 'this_week':
      return getWeekBounds(now, 0);
    case 'last_week':
      return getWeekBounds(now, -1);
    case 'last_7_days': {
      const start = new Date(now);
      start.setDate(start.getDate() - 6);
      return { startMs: startOfLocalDayMs(start.getTime()), endMs: endOfLocalDayMs(now) };
    }
    case 'last_30_days': {
      const start = new Date(now);
      start.setDate(start.getDate() - 29);
      return { startMs: startOfLocalDayMs(start.getTime()), endMs: endOfLocalDayMs(now) };
    }
    case 'this_month': {
      const d = new Date(now);
      const start = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0).getTime();
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999).getTime();
      return { startMs: start, endMs: end };
    }
    case 'last_month': {
      const d = new Date(now);
      const start = new Date(d.getFullYear(), d.getMonth() - 1, 1, 0, 0, 0, 0).getTime();
      const end = new Date(d.getFullYear(), d.getMonth(), 0, 23, 59, 59, 999).getTime();
      return { startMs: start, endMs: end };
    }
    case 'specific_date': {
      if (!criteria.specificDate) return { startMs: null, endMs: null };
      const s = parseLocalDateStart(criteria.specificDate);
      const e = parseLocalDateEnd(criteria.specificDate);
      return { startMs: s, endMs: e };
    }
    case 'specific_week': {
      if (!criteria.specificWeek) return { startMs: null, endMs: null };
      const bounds = parseIsoWeekInput(criteria.specificWeek);
      return bounds ? { startMs: bounds.startMs, endMs: bounds.endMs } : { startMs: null, endMs: null };
    }
    case 'custom_range': {
      const s = criteria.fromDate ? parseLocalDateStart(criteria.fromDate) : null;
      const e = criteria.toDate ? parseLocalDateEnd(criteria.toDate) : null;
      return { startMs: s, endMs: e };
    }
  }
}

export function filterUnifiedLeads(
  leads: UnifiedWebsiteLead[],
  criteria: LeadFilterCriteria,
): UnifiedWebsiteLead[] {
  const { startMs, endMs } = getDateRangeBounds(criteria);
  const q = criteria.search.trim().toLowerCase();

  const filtered = leads.filter((lead) => {
    if (startMs !== null && (!lead.createdAtMs || lead.createdAtMs < startMs)) return false;
    if (endMs !== null && (!lead.createdAtMs || lead.createdAtMs > endMs)) return false;

    if (criteria.formFilter === 'student_career' && !lead.isStudentOrCareerAdvice) return false;
    if (
      criteria.formFilter === 'cv_candidate' &&
      lead.formCategory !== 'cv_candidate'
    ) {
      return false;
    }
    if (
      criteria.formFilter === 'contact_inquiry' &&
      lead.formCategory !== 'contact_inquiry'
    ) {
      return false;
    }
    if (
      criteria.formFilter === 'employer_mandate' &&
      lead.formCategory !== 'employer_mandate'
    ) {
      return false;
    }

    if (
      criteria.statusFilter !== 'all' &&
      lead.status.toLowerCase() !== criteria.statusFilter.toLowerCase()
    ) {
      return false;
    }

    if (
      criteria.sectorFilter !== 'all' &&
      lead.sectorOrIndustry.toLowerCase() !== criteria.sectorFilter.toLowerCase()
    ) {
      return false;
    }

    if (
      criteria.channelFilter !== 'all' &&
      lead.channel.toLowerCase() !== criteria.channelFilter.toLowerCase()
    ) {
      return false;
    }

    if (q) {
      const haystack = [
        lead.displayName,
        lead.contactPerson,
        lead.phone,
        lead.email,
        lead.city,
        lead.sectorOrIndustry,
        lead.topicOrRole,
        lead.experienceOrHeadcount,
        lead.messageOrNotes,
        lead.adminNotes,
        lead.status,
        lead.id,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (criteria.sortBy) {
      case 'oldest':
        return a.createdAtMs - b.createdAtMs;
      case 'name_asc':
        return a.displayName.localeCompare(b.displayName);
      case 'status':
        return a.status.localeCompare(b.status) || b.createdAtMs - a.createdAtMs;
      case 'newest':
      default:
        return b.createdAtMs - a.createdAtMs;
    }
  });
}

export function computeLeadSummary(leads: UnifiedWebsiteLead[], nowMs = Date.now()) {
  const todayStart = startOfLocalDayMs(nowMs);
  const todayEnd = endOfLocalDayMs(nowMs);
  const weekBounds = getWeekBounds(nowMs, 0);

  let today = 0;
  let thisWeek = 0;
  let newCount = 0;
  let studentCareerCount = 0;
  let cvCount = 0;
  let employerCount = 0;
  let inquiryCount = 0;

  for (const lead of leads) {
    if (lead.createdAtMs >= todayStart && lead.createdAtMs <= todayEnd) today += 1;
    if (lead.createdAtMs >= weekBounds.startMs && lead.createdAtMs <= weekBounds.endMs) {
      thisWeek += 1;
    }
    if (lead.status === 'New' || lead.status === 'New Form Request') newCount += 1;
    if (lead.isStudentOrCareerAdvice) studentCareerCount += 1;
    if (lead.formCategory === 'cv_candidate') cvCount += 1;
    else if (lead.formCategory === 'employer_mandate') employerCount += 1;
    else inquiryCount += 1;
  }

  return {
    total: leads.length,
    today,
    thisWeek,
    newCount,
    studentCareerCount,
    cvCount,
    employerCount,
    inquiryCount,
  };
}

function escapeCsvCell(raw: string): string {
  const val = String(raw ?? '');
  const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildLeadsCsv(leads: UnifiedWebsiteLead[]): string {
  const headers = [
    'Submitted Date',
    'Form Type',
    'Student / Career Advice',
    'Name / Company',
    'Contact Person',
    'Phone',
    'Email',
    'City',
    'Sector / Category',
    'Role / Inquiry Topic',
    'Experience / Headcount',
    'Message / Requirement',
    'Channel',
    'Status',
    'Admin Notes',
    'Document ID',
  ];
  const rows = leads.map((l) => [
    l.createdAtMs ? new Date(l.createdAtMs).toISOString() : '',
    l.formCategory,
    l.isStudentOrCareerAdvice ? 'Yes' : 'No',
    l.displayName,
    l.contactPerson,
    l.phone,
    l.email,
    l.city,
    l.sectorOrIndustry,
    l.topicOrRole,
    l.experienceOrHeadcount,
    l.messageOrNotes,
    l.channel,
    l.status,
    l.adminNotes,
    l.id,
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}
