export type AdminPermissionKey =
  | 'manageJobs'
  | 'manageNotices'
  | 'manageHeroAndMedia'
  | 'manageContactSettings'
  | 'manageBranches'
  | 'managePolicies'
  | 'manageLegalDocs'
  | 'manageSectors'
  | 'manageDashboardContent'
  | 'viewPortalLogs';

export type StaffPermissions = Record<AdminPermissionKey, boolean>;

export type AdminRole = 'main_admin' | 'staff';

export type AdminTab =
  | 'dashboard'
  | 'jobs'
  | 'notices'
  | 'hero'
  | 'contact'
  | 'branches'
  | 'policies'
  | 'legalDocs'
  | 'sectors'
  | 'dashboardControl'
  | 'portalLogs'
  | 'staff'
  | 'audit';

export interface AdminSession {
  sessionId: string;
  role: AdminRole;
  accountId: string;
  loginId: string;
  displayName: string;
  designation: string;
  permissions: StaffPermissions;
  loginAtMs: number;
}

export interface PermissionDefinition {
  key: AdminPermissionKey;
  label: string;
  description: string;
  tab: AdminTab;
}

export const ADMIN_PERMISSION_DEFINITIONS: PermissionDefinition[] = [
  {
    key: 'manageJobs',
    label: 'Job Postings',
    description: 'Create, edit, pause, mark urgent, and delete job openings.',
    tab: 'jobs',
  },
  {
    key: 'manageNotices',
    label: 'Homepage Notice Board',
    description: 'Post, edit, toggle, and delete notices shown under the hero.',
    tab: 'notices',
  },
  {
    key: 'manageHeroAndMedia',
    label: 'Hero Slides & Site Photos',
    description: 'Upload, reorder, hide, or delete hero slideshow and website images.',
    tab: 'hero',
  },
  {
    key: 'manageContactSettings',
    label: 'Contact Numbers & Site Text',
    description: 'Update calling number, alternative phone/WhatsApp, email, and headline text.',
    tab: 'contact',
  },
  {
    key: 'manageBranches',
    label: 'Branches & Google Locations',
    description: 'Add, edit, or remove branch offices and Google Maps locations.',
    tab: 'branches',
  },
  {
    key: 'managePolicies',
    label: 'Policy Rules & Regulations',
    description: 'Edit existing policies or add new website rule & regulation pages.',
    tab: 'policies',
  },
  {
    key: 'manageLegalDocs',
    label: 'Legal Documents & Registrations',
    description: 'Add, edit, or remove statutory certificates (ISO, GST, Labour, MSME, etc.).',
    tab: 'legalDocs',
  },
  {
    key: 'manageSectors',
    label: 'Job Sectors / Industries',
    description: 'Add, edit, or remove industry verticals across the website and forms.',
    tab: 'sectors',
  },
  {
    key: 'manageDashboardContent',
    label: 'Dashboard & Section Visibility',
    description: 'Show, hide, or remove homepage sections, cities, metrics, and extra dashboard info.',
    tab: 'dashboardControl',
  },
  {
    key: 'viewPortalLogs',
    label: 'Portal Logins & Leads',
    description: 'View Employee & Employer login counts, session history, and submitted leads.',
    tab: 'portalLogs',
  },
];

export const FULL_ADMIN_PERMISSIONS: StaffPermissions = {
  manageJobs: true,
  manageNotices: true,
  manageHeroAndMedia: true,
  manageContactSettings: true,
  manageBranches: true,
  managePolicies: true,
  manageLegalDocs: true,
  manageSectors: true,
  manageDashboardContent: true,
  viewPortalLogs: true,
};

export const EMPTY_STAFF_PERMISSIONS: StaffPermissions = {
  manageJobs: false,
  manageNotices: false,
  manageHeroAndMedia: false,
  manageContactSettings: false,
  manageBranches: false,
  managePolicies: false,
  manageLegalDocs: false,
  manageSectors: false,
  manageDashboardContent: false,
  viewPortalLogs: false,
};

export function normalizePermissions(raw?: Partial<Record<string, unknown>> | null): StaffPermissions {
  return {
    manageJobs: Boolean(raw?.manageJobs),
    manageNotices: Boolean(raw?.manageNotices),
    manageHeroAndMedia: Boolean(raw?.manageHeroAndMedia),
    manageContactSettings: Boolean(raw?.manageContactSettings),
    manageBranches: Boolean(raw?.manageBranches),
    managePolicies: Boolean(raw?.managePolicies),
    manageLegalDocs: Boolean(raw?.manageLegalDocs),
    manageSectors: Boolean(raw?.manageSectors),
    manageDashboardContent: Boolean(raw?.manageDashboardContent),
    viewPortalLogs: Boolean(raw?.viewPortalLogs),
  };
}

export function isMainAdmin(session: AdminSession | null): boolean {
  return session?.role === 'main_admin';
}

export function hasAdminPermission(
  session: AdminSession | null,
  permission: AdminPermissionKey,
): boolean {
  if (!session) return false;
  if (session.role === 'main_admin') return true;
  return Boolean(session.permissions[permission]);
}

const TAB_TO_PERMISSION: Partial<Record<AdminTab, AdminPermissionKey>> = {
  jobs: 'manageJobs',
  notices: 'manageNotices',
  hero: 'manageHeroAndMedia',
  contact: 'manageContactSettings',
  branches: 'manageBranches',
  policies: 'managePolicies',
  legalDocs: 'manageLegalDocs',
  sectors: 'manageSectors',
  dashboardControl: 'manageDashboardContent',
  portalLogs: 'viewPortalLogs',
};

export function canAccessAdminTab(
  session: AdminSession | null,
  tab: AdminTab,
): boolean {
  if (!session) return false;
  if (tab === 'dashboard') return true;
  if (tab === 'staff' || tab === 'audit') {
    return session.role === 'main_admin';
  }
  const required = TAB_TO_PERMISSION[tab];
  if (!required) return false;
  return hasAdminPermission(session, required);
}

export function listGrantedPermissionLabels(permissions: StaffPermissions): string[] {
  return ADMIN_PERMISSION_DEFINITIONS.filter((def) => permissions[def.key]).map(
    (def) => def.label,
  );
}
