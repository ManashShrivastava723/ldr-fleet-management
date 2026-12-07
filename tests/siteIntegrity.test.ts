import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  OWNER_PHONE_LAST10,
  SITE_CONFIG,
  buildEmployerMailtoUrl,
  buildEmployerWhatsAppUrl,
  buildGeneralWhatsAppUrl,
  buildSendCvGmailUrl,
  buildSendCvMailtoUrl,
  buildSendCvWhatsAppUrl,
  buildWhatsAppUrl,
  hasValidPhoneDigits,
  isNonBlank,
  isOwnerPhoneNumber,
  normalizeTelHref,
  normalizeWhatsAppDigits,
  resolveGoogleMapsUrls,
  sanitizeExternalUrl,
  slugifyText,
  stripOwnerNumberFromText,
} from '../src/data/siteConfig.ts';
import { firebaseConfig } from '../src/lib/firebase.ts';
import { SERVICES_LIST } from '../src/data/services.ts';
import { INDUSTRIES_LIST } from '../src/data/industries.ts';
import {
  PROCESS_VARIATION_NOTE,
  RECRUITMENT_PROCESS_STEPS,
  SCREENING_PILLARS,
} from '../src/data/processAndQuality.ts';
import { POLICY_DOCUMENTS } from '../src/data/policies.ts';
import {
  DEFAULT_MAIN_ADMIN_ACCEPTED_IDS,
  DEFAULT_MAIN_ADMIN_ID,
  DEFAULT_MAIN_ADMIN_PASSWORD_HASH,
  hashPassword,
  sha256Hex,
  verifyPassword,
} from '../src/lib/passwordHash.ts';
import {
  EMPTY_STAFF_PERMISSIONS,
  FULL_ADMIN_PERMISSIONS,
  canAccessAdminTab,
  canEditWebsiteLeads,
  hasAdminPermission,
  isMainAdmin,
  listGrantedPermissionLabels,
  normalizePermissions,
  type AdminSession,
  type AdminTab,
} from '../src/lib/adminPermissions.ts';
import {
  DEFAULT_LEAD_FILTERS,
  buildLeadsCsv,
  buildUnifiedLeads,
  computeLeadSummary,
  filterUnifiedLeads,
  getDateRangeBounds,
  getWeekBounds,
  parseIsoWeekInput,
} from '../src/components/admin/leadFilters.ts';
import {
  FIRESTORE_RULES_SNIPPET,
  formatDateTime,
  formatDuration,
  isSessionStale,
} from '../src/components/admin/adminFormatters.ts';

test('WhatsApp CV URL builder uses +91 93198 73780 and handles empty and full inputs safely', () => {
  const emptyUrl = buildSendCvWhatsAppUrl();
  assert.ok(emptyUrl.startsWith('https://wa.me/919319873780?text='));
  assert.ok(decodeURIComponent(emptyUrl).includes('CV/Resume'));

  const fullUrl = buildSendCvWhatsAppUrl({
    candidateName: 'Amit & Co.',
    phone: '9319873780',
    city: 'Delhi NCR',
    role: 'Fleet Operations Supervisor',
    industry: 'Transportation & Logistics',
    experience: '3–6 Years',
    notes: 'Ready immediately',
  });
  const decoded = decodeURIComponent(fullUrl);
  assert.ok(decoded.includes('Target Role / Trade: Fleet Operations Supervisor'));
  assert.ok(decoded.includes('Candidate Name: Amit & Co.'));
  assert.ok(decoded.includes('WhatsApp chat'));
});

test('Email CV URL builders generate valid mailto and Gmail compose URLs', () => {
  const emptyMailto = buildSendCvMailtoUrl();
  assert.ok(emptyMailto.startsWith('mailto:ldrfleetmanagement@gmail.com?subject='));
  const emptyDecoded = decodeURIComponent(emptyMailto);
  assert.ok(emptyDecoded.includes('CV / Resume Submission'));
  assert.ok(emptyDecoded.includes('attached my CV/Resume to this email'));

  const fullMailto = buildSendCvMailtoUrl({
    candidateName: 'Priya Sharma',
    phone: '+91 93198 73780',
    city: 'North Delhi',
    role: 'Accountant',
    industry: 'Banking & Financial Services',
    experience: '1–3 Years',
  });
  const fullDecoded = decodeURIComponent(fullMailto);
  assert.ok(fullDecoded.includes('Accountant'));
  assert.ok(fullDecoded.includes('Priya Sharma'));
  assert.ok(fullDecoded.includes('North Delhi'));

  const gmailUrl = buildSendCvGmailUrl({ candidateName: 'Priya Sharma' });
  assert.ok(gmailUrl.startsWith('https://mail.google.com/mail/?view=cm'));
  assert.ok(gmailUrl.includes('ldrfleetmanagement%40gmail.com'));
});

test('Employer & General WhatsApp and Email builders generate valid links', () => {
  const empUrl = buildEmployerWhatsAppUrl({
    companyName: 'Apex Auto',
    contactName: 'R. Verma',
    phone: '9319873780',
    city: 'IMT Manesar',
    sector: 'Automotive & Engineering',
    headcount: '15',
  });
  const decoded = decodeURIComponent(empUrl);
  assert.ok(empUrl.startsWith('https://wa.me/919319873780?text='));
  assert.ok(decoded.includes('Organization: Apex Auto'));
  assert.ok(decoded.includes('Work Location: IMT Manesar'));

  const empMailto = buildEmployerMailtoUrl({ companyName: 'Apex Auto', city: 'Delhi' });
  assert.ok(empMailto.startsWith('mailto:ldrfleetmanagement@gmail.com?subject='));
  assert.ok(decodeURIComponent(empMailto).includes('Organization: Apex Auto'));

  assert.ok(buildGeneralWhatsAppUrl('Bulk Hiring').includes('Bulk%20Hiring'));
  assert.ok(buildWhatsAppUrl('Hi').startsWith('https://wa.me/919319873780?text=Hi'));
});

test('Contact details, owner number isolation, statutory registrations, and Google Maps defaults match', () => {
  assert.equal(SITE_CONFIG.companyName, 'LDR Fleet Management');
  assert.equal(SITE_CONFIG.email, 'ldrfleetmanagement@gmail.com');
  assert.equal(SITE_CONFIG.websiteDisplay, 'ldrfleetmanagement.com');
  assert.equal(SITE_CONFIG.primaryWhatsAppDigits, '919319873780');
  assert.equal(SITE_CONFIG.primaryCallDisplay, '+91 93198 73780');
  assert.equal(SITE_CONFIG.primaryCallHref, 'tel:+919319873780');

  // Direct hiring & public support lines MUST NOT include owner personal number 9810497750
  assert.deepEqual(
    SITE_CONFIG.phones.map((p) => p.raw),
    ['9319873780'],
  );
  assert.equal(SITE_CONFIG.ownerInfo.phoneRaw, OWNER_PHONE_LAST10);
  assert.equal(SITE_CONFIG.ownerInfo.phoneDisplay, '+91 98104 97750');
  assert.ok(!SITE_CONFIG.antiFraudShortNotice.includes('98104'));

  assert.ok(SITE_CONFIG.offices.headOffice.address.includes('Burari, Delhi – 110084'));
  assert.ok(SITE_CONFIG.offices.headOffice.address.includes('Plot No. 34'));
  assert.ok(SITE_CONFIG.offices.headOffice.mapEmbedUrl.includes('output=embed'));
  assert.ok(SITE_CONFIG.offices.headOffice.googleMapsUrl.includes('google.com/maps'));

  assert.ok(SITE_CONFIG.offices.branchOffice.address.includes('Manesar – 122052'));
  assert.ok(SITE_CONFIG.offices.branchOffice.mapEmbedUrl.includes('output=embed'));
  assert.ok(SITE_CONFIG.offices.branchOffice.googleMapsUrl.includes('google.com/maps'));

  assert.equal(SITE_CONFIG.registrations.gstin, '07KJXPK8458N2ZP');
  assert.equal(SITE_CONFIG.registrations.labourCertificateNo, '2026100944');
  assert.equal(SITE_CONFIG.registrations.udyamNumber, 'UDYAM-DL-04-0015689');
  assert.equal(SITE_CONFIG.registrations.isoCertificateNo, 'E20261056027');

  assert.equal(
    SITE_CONFIG.govDisclaimer,
    'Government recruitment is conducted by the relevant authorities. No appointment or selection is guaranteed.',
  );
});

test('Owner phone detection and text sanitization block +91 9810497750 across formats', () => {
  assert.equal(isOwnerPhoneNumber('9810497750'), true);
  assert.equal(isOwnerPhoneNumber('+91 98104 97750'), true);
  assert.equal(isOwnerPhoneNumber('+91-98104-97750'), true);
  assert.equal(isOwnerPhoneNumber('09810497750'), true);
  assert.equal(isOwnerPhoneNumber('00919810497750'), true);
  assert.equal(isOwnerPhoneNumber('9319873780, 9810497750'), true);
  assert.equal(isOwnerPhoneNumber('+91 93198 73780 / +91 98104 97750'), true);
  assert.equal(isOwnerPhoneNumber('98104.97750'), true);
  assert.equal(isOwnerPhoneNumber('9319873780'), false);
  assert.equal(isOwnerPhoneNumber('+91 93198 73780'), false);
  assert.equal(isOwnerPhoneNumber(''), false);
  assert.equal(isOwnerPhoneNumber(null), false);

  const sanitized = stripOwnerNumberFromText('Call +91 93198 73780, +91 98104 97750 today');
  assert.ok(!sanitized.includes('98104'));
  assert.ok(sanitized.includes('93198 73780'));

  const sanitizedDotted = stripOwnerNumberFromText('Desk: 0091-9810 497 750 or 98104.97750');
  assert.ok(!sanitizedDotted.includes('9810'));
  assert.ok(!sanitizedDotted.includes('97750'));
});

test('Google Maps URL resolver parses addresses, coordinates, iframe snippets, place URLs, and short links', () => {
  const fromQuery = resolveGoogleMapsUrls('IMT Manesar, Gurugram', 'Fallback Address');
  assert.ok(fromQuery.embedUrl.includes('output=embed'));
  assert.ok(fromQuery.embedUrl.includes('IMT%20Manesar'));
  assert.ok(fromQuery.directUrl.includes('google.com/maps/search'));

  const fromCoords = resolveGoogleMapsUrls('28.7554, 77.1938', 'Burari Delhi');
  assert.ok(fromCoords.embedUrl.includes('28.7554%2C77.1938'));
  assert.ok(fromCoords.directUrl.includes('28.7554%2C77.1938'));

  const fromLocCoords = resolveGoogleMapsUrls('loc:28.7554, 77.1938', 'Burari Delhi');
  assert.ok(fromLocCoords.embedUrl.includes('28.7554%2C77.1938'));

  const fromPlacePin = resolveGoogleMapsUrls(
    'https://www.google.com/maps/place/Test/@28.70,77.10,15z/data=!3d28.7554!4d77.1938',
    'Burari Delhi',
  );
  assert.ok(fromPlacePin.embedUrl.includes('28.7554%2C77.1938'));
  assert.ok(fromPlacePin.directUrl.includes('/maps/place/Test/'));

  const fromAtCoords = resolveGoogleMapsUrls(
    'https://www.google.com/maps/@28.3552,76.9215,16z',
    'Manesar',
  );
  assert.ok(fromAtCoords.embedUrl.includes('28.3552%2C76.9215'));

  const fromIframe = resolveGoogleMapsUrls(
    '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!2d77.1980!3d28.7491&amp;foo=bar" width="600"></iframe>',
    'Burari Delhi',
  );
  assert.equal(fromIframe.embedUrl, 'https://www.google.com/maps/embed?pb=!1m18!1m12!2d77.1980!3d28.7491&foo=bar');
  assert.ok(fromIframe.directUrl.includes('28.7491%2C77.1980'));

  const fromBareShortUrl = resolveGoogleMapsUrls('maps.app.goo.gl/abcXYZ', 'Tomar Colony Burari');
  assert.equal(fromBareShortUrl.directUrl, 'https://maps.app.goo.gl/abcXYZ');
  assert.ok(fromBareShortUrl.embedUrl.includes('Tomar%20Colony%20Burari'));

  const fromShortUrl = resolveGoogleMapsUrls('https://maps.app.goo.gl/abcXYZ', 'Tomar Colony Burari');
  assert.equal(fromShortUrl.directUrl, 'https://maps.app.goo.gl/abcXYZ');
  assert.ok(fromShortUrl.embedUrl.includes('Tomar%20Colony%20Burari'));

  const fromBlank = resolveGoogleMapsUrls('   ', 'Noida Sector 62');
  assert.ok(fromBlank.embedUrl.includes('Noida%20Sector%2062'));

  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeExternalUrl('maps.app.goo.gl/test123'), 'https://maps.app.goo.gl/test123');
  assert.equal(sanitizeExternalUrl('data:image/png;base64,iVBOR'), 'data:image/png;base64,iVBOR');
});

test('All 8 solutions, 14 industries, 6 process steps, 5 pillars, and 8 policy rules exist cleanly without stale or owner contacts', () => {
  assert.equal(SERVICES_LIST.length, 8);
  assert.equal(INDUSTRIES_LIST.length, 14);
  for (const ind of INDUSTRIES_LIST) {
    assert.ok(ind.overview.length > 40, `Industry ${ind.name} must have rich overview`);
    assert.ok(ind.keyRoles.length >= 4, `Industry ${ind.name} must list key roles`);
  }

  assert.equal(RECRUITMENT_PROCESS_STEPS.length, 6);
  assert.equal(RECRUITMENT_PROCESS_STEPS[0].step, '01');
  assert.equal(RECRUITMENT_PROCESS_STEPS[5].step, '06');
  assert.ok(PROCESS_VARIATION_NOTE.includes('Our process may vary'));
  assert.equal(SCREENING_PILLARS.length, 5);

  const expectedPolicySlugs = [
    'terms-and-conditions',
    'privacy-policy',
    'candidate-registration-policy',
    'employer-agreement',
    'recruitment-disclaimer',
    'refund-policy',
    'anti-fraud-notice',
    'data-protection-policy',
  ];
  assert.deepEqual(
    POLICY_DOCUMENTS.map((d) => d.slug),
    expectedPolicySlugs,
  );

  const combinedPolicies = JSON.stringify(POLICY_DOCUMENTS);
  assert.ok(!combinedPolicies.includes('8955963097'));
  assert.ok(!combinedPolicies.includes('9560785613'));
  assert.ok(!combinedPolicies.includes('9810497750'));
  assert.ok(!combinedPolicies.includes('98104 97750'));
  assert.ok(!combinedPolicies.includes('Job listings showcased'));
  assert.ok(combinedPolicies.includes('+91 93198 73780'));
  assert.ok(combinedPolicies.includes('ldrfleetmanagement@gmail.com'));
  assert.ok(combinedPolicies.includes('07KJXPK8458N2ZP'));
  assert.ok(combinedPolicies.includes('UDYAM-DL-04-0015689'));

  for (const doc of POLICY_DOCUMENTS) {
    assert.ok(doc.sections.length >= 3, `Policy ${doc.slug} must have detailed sections`);
  }
});

test('Job postings static data removed and hero/PDF photos exist on disk', () => {
  assert.equal(fs.existsSync(new URL('../src/data/jobs.ts', import.meta.url)), false);
  assert.equal(fs.existsSync(new URL('../src/pages/OpeningJobsPage.tsx', import.meta.url)), false);
  assert.equal(fs.existsSync(new URL('../src/pages/JobDetailPage.tsx', import.meta.url)), false);

  const appSource = fs.readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(!appSource.includes('/opening-jobs'));
  assert.ok(!appSource.includes('/job/:slug'));
  assert.ok(appSource.includes('/:policySlug'));

  const expectedImages = [
    'hero-office-lounge.jpg',
    'hero-workforce-team.jpg',
    'hero-team-meeting.jpg',
    'hero-office-entrance.jpg',
    'hero-aviation-fleet.jpg',
    'pan-india-heritage.jpg',
  ];
  for (const img of expectedImages) {
    assert.ok(
      fs.existsSync(new URL(`../public/images/${img}`, import.meta.url)),
      `Missing extracted PDF image: ${img}`,
    );
  }
});

test('Input validation and slugify helpers behave cleanly on edge cases', () => {
  assert.equal(isNonBlank(''), false);
  assert.equal(isNonBlank('   '), false);
  assert.equal(isNonBlank('A'), false);
  assert.equal(isNonBlank('Amit'), true);

  assert.equal(hasValidPhoneDigits('abc'), false);
  assert.equal(hasValidPhoneDigits('12345'), false);
  assert.equal(hasValidPhoneDigits('9319873780'), true);
  assert.equal(hasValidPhoneDigits('+91 93198 73780'), true);

  assert.equal(slugifyText('Aviation & Airport Ops!'), 'aviation-and-airport-ops');
  assert.equal(slugifyText('   '), '');
});

test('Password hashing (SHA-256 + salted verification) and default Main Admin credentials work accurately', () => {
  assert.equal(
    sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  );

  assert.equal(DEFAULT_MAIN_ADMIN_ID, 'admin');
  assert.ok(DEFAULT_MAIN_ADMIN_ACCEPTED_IDS.includes('admin'));
  assert.equal(verifyPassword('ldrfleet@admin', DEFAULT_MAIN_ADMIN_PASSWORD_HASH), true);
  assert.equal(verifyPassword('wrongpass', DEFAULT_MAIN_ADMIN_PASSWORD_HASH), false);

  const customHash = hashPassword('SecretStaff#2026');
  assert.equal(verifyPassword('SecretStaff#2026', customHash), true);
  assert.equal(verifyPassword('SecretStaff#2025', customHash), false);
  assert.equal(verifyPassword('anything', 'malformed-hash'), false);
});

test('Segregated Main Admin vs Staff Employee permissions enforce least privilege strictly', () => {
  const mainSession: AdminSession = {
    sessionId: 's_main',
    role: 'main_admin',
    accountId: 'main_admin',
    loginId: 'admin',
    displayName: 'Main Admin',
    designation: 'Owner',
    permissions: { ...EMPTY_STAFF_PERMISSIONS },
    loginAtMs: Date.now(),
  };

  const allTabs: AdminTab[] = [
    'dashboard',
    'jobs',
    'notices',
    'websiteLeads',
    'hero',
    'contact',
    'branches',
    'policies',
    'legalDocs',
    'sectors',
    'dashboardControl',
    'portalLogs',
    'staff',
    'audit',
  ];

  assert.equal(isMainAdmin(mainSession), true);
  assert.equal(canEditWebsiteLeads(mainSession), true);
  for (const t of allTabs) {
    assert.equal(canAccessAdminTab(mainSession, t), true, `Main Admin must access ${t}`);
  }
  assert.equal(hasAdminPermission(mainSession, 'managePolicies'), true);

  const staffSession: AdminSession = {
    sessionId: 's_emp',
    role: 'staff',
    accountId: 'emp_1',
    loginId: 'priya.hr',
    displayName: 'Priya',
    designation: 'HR Recruiter',
    permissions: normalizePermissions({
      manageJobs: true,
      manageNotices: true,
      manageSectors: true,
      viewWebsiteLeads: true,
    }),
    loginAtMs: Date.now(),
  };

  assert.equal(isMainAdmin(staffSession), false);
  assert.equal(canAccessAdminTab(staffSession, 'dashboard'), true);
  assert.equal(canAccessAdminTab(staffSession, 'jobs'), true);
  assert.equal(canAccessAdminTab(staffSession, 'notices'), true);
  assert.equal(canAccessAdminTab(staffSession, 'sectors'), true);
  assert.equal(canAccessAdminTab(staffSession, 'websiteLeads'), true);
  assert.equal(canEditWebsiteLeads(staffSession), false);
  assert.equal(canAccessAdminTab(staffSession, 'contact'), false);
  assert.equal(canAccessAdminTab(staffSession, 'branches'), false);
  assert.equal(canAccessAdminTab(staffSession, 'policies'), false);
  assert.equal(canAccessAdminTab(staffSession, 'legalDocs'), false);
  assert.equal(canAccessAdminTab(staffSession, 'dashboardControl'), false);
  assert.equal(canAccessAdminTab(staffSession, 'portalLogs'), false);
  assert.equal(canAccessAdminTab(staffSession, 'staff'), false);
  assert.equal(canAccessAdminTab(staffSession, 'audit'), false);
  assert.equal(canAccessAdminTab(null, 'dashboard'), false);
  assert.equal(canEditWebsiteLeads(null), false);

  const labels = listGrantedPermissionLabels(staffSession.permissions);
  assert.deepEqual(labels, [
    'Job Postings',
    'Homepage Notice Board',
    'Job Sectors / Industries',
    'Website Form Leads (View)',
  ]);
  assert.equal(listGrantedPermissionLabels(FULL_ADMIN_PERMISSIONS).length, 12);
});

test('Firebase project config, Vercel SPA rewrite, and Firestore rules/snippets are synchronized', () => {
  assert.equal(firebaseConfig.projectId, 'ldr-fleet-b1f90');
  assert.equal(firebaseConfig.authDomain, 'ldr-fleet-b1f90.firebaseapp.com');
  assert.equal(firebaseConfig.storageBucket, 'ldr-fleet-b1f90.firebasestorage.app');

  const vercelRaw = fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8');
  const vercelCfg = JSON.parse(vercelRaw);
  assert.equal(vercelCfg.framework, 'vite');
  assert.equal(vercelCfg.outputDirectory, 'dist');
  assert.ok(
    Array.isArray(vercelCfg.rewrites) &&
      vercelCfg.rewrites.some((r: { destination?: string }) => r.destination === '/index.html'),
  );

  const rulesSource = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  const requiredCollections = [
    'users',
    'jobs',
    'jobPostings',
    'adminHeroSlides',
    'adminNotices',
    'adminSettings',
    'adminMedia',
    'adminBranches',
    'adminPolicies',
    'adminLegalDocs',
    'adminJobSectors',
    'adminStaffAccounts',
    'adminStaffSessions',
    'adminAuditLogs',
    'portalStats',
    'portalLoginEvents',
    'candidateApplications',
    'employerMandates',
    'contactInquiries',
  ];
  for (const col of requiredCollections) {
    assert.ok(rulesSource.includes(col), `firestore.rules missing collection: ${col}`);
    assert.ok(
      FIRESTORE_RULES_SNIPPET.includes(col),
      `FIRESTORE_RULES_SNIPPET missing collection: ${col}`,
    );
  }
});

test('Admin contact overrides, formatters, and public page isolation contracts pass', () => {
  assert.equal(normalizeWhatsAppDigits('+91 98765 43210'), '919876543210');
  assert.equal(normalizeWhatsAppDigits('9876543210'), '919876543210');
  assert.equal(normalizeTelHref('9876543210'), 'tel:+919876543210');

  const customWa = buildSendCvWhatsAppUrl(
    { role: 'Driver' },
    { whatsappDigits: '919876543210', email: 'hr@custom.in' },
  );
  assert.ok(customWa.startsWith('https://wa.me/919876543210?text='));

  const customMail = buildSendCvMailtoUrl(
    { role: 'Driver' },
    { whatsappDigits: '919876543210', email: 'hr@custom.in' },
  );
  assert.ok(customMail.startsWith('mailto:hr@custom.in?subject='));

  assert.equal(formatDateTime(0), '—');
  assert.equal(formatDuration(0, 0, 0, 'active'), '—');
  assert.equal(formatDuration(1000, 31000, 31000, 'logged_out'), '30s');
  assert.equal(formatDuration(1000, 3661000, 3661000, 'logged_out'), '1h 1m');
  assert.equal(formatDuration(1000, 0, 31000, 'active'), '30s (tab closed)');
  assert.equal(formatDuration(1000, 0, 301000, 'active'), '5m 0s (tab closed)');
  assert.equal(isSessionStale('active', 0, Date.now() - 200_000, Date.now() - 300_000), true);
  assert.equal(isSessionStale('logged_out', 5000, 5000, 1000), false);

  const adminPageSrc = fs.readFileSync(new URL('../src/pages/AdminPage.tsx', import.meta.url), 'utf8');
  assert.ok(adminPageSrc.includes('authenticateMainAdmin'));
  assert.ok(adminPageSrc.includes('authenticateStaffEmployee'));
  assert.ok(adminPageSrc.includes('subscribeToStaffAccountStatus'));
  assert.ok(adminPageSrc.includes('fetchHeroSlidesState'));
  assert.ok(adminPageSrc.includes('saveSiteSettingsPatch'));
  assert.ok(adminPageSrc.includes('SITE_CONFIG'));
  assert.ok(adminPageSrc.includes('AdminBranchesPanel'));
  assert.ok(adminPageSrc.includes('AdminPoliciesPanel'));
  assert.ok(adminPageSrc.includes('AdminLegalDocsPanel'));
  assert.ok(adminPageSrc.includes('AdminJobSectorsPanel'));
  assert.ok(adminPageSrc.includes('AdminDashboardControlPanel'));
  assert.ok(adminPageSrc.includes('AdminPortalLogsPanel'));
  assert.ok(adminPageSrc.includes('AdminStaffManagementPanel'));
  assert.ok(adminPageSrc.includes('AdminAuditLogsPanel'));
  assert.ok(adminPageSrc.includes('alternativePhone'));
  assert.ok(adminPageSrc.includes('alternativeWhatsapp'));

  const policyPageSrc = fs.readFileSync(new URL('../src/pages/PolicyPage.tsx', import.meta.url), 'utf8');
  assert.ok(policyPageSrc.includes('allPoliciesLoaded'));
  assert.ok(!policyPageSrc.includes('?? policies[0]'));

  const aboutPageSrc = fs.readFileSync(new URL('../src/pages/AboutPage.tsx', import.meta.url), 'utf8');
  assert.ok(aboutPageSrc.includes('settings.showOwnerInfo'));
  assert.ok(aboutPageSrc.includes('Registered Proprietor / Owner Information'));
  assert.ok(aboutPageSrc.includes('DocumentViewerLink'));
  assert.ok(adminPageSrc.includes('AdminWebsiteLeadsPanel'));
});

test('Website form leads normalization, date/week filters, CSV export & inquiry form persistence work accurately', () => {
  // Dec 7, 2026 14:00 local (Monday, ISO week 2026-W50)
  const monNoon = new Date(2026, 11, 7, 14, 0, 0, 0).getTime();
  const prevWed = new Date(2026, 11, 2, 11, 30, 0, 0).getTime();
  const twoWeeksAgo = new Date(2026, 10, 20, 10, 0, 0, 0).getTime();

  const leads = buildUnifiedLeads({
    applications: [
      {
        id: 'app1',
        userId: null,
        userEmail: null,
        email: 'rohit@student.in',
        candidateName: 'Rohit Student',
        phone: '9876500001',
        city: 'Delhi',
        industry: 'Transportation & Logistics',
        role: 'Career Advice for Logistics',
        experience: 'Student / Career Advice',
        notes: 'Looking for starter opportunities after graduation',
        channel: 'form',
        source: 'web-quick-cv-form',
        jobId: 'DIRECT-CV',
        status: 'New Form Request',
        createdAtMs: monNoon,
      },
    ],
    inquiries: [
      {
        id: 'inq1',
        userId: null,
        inquiryType: 'Student / Career Advice & Guidance',
        name: 'Ananya Verma',
        phone: '9876500002',
        email: 'ananya@example.com',
        city: 'Manesar',
        message: 'Need counseling on aviation ground staff eligibility',
        channel: 'email',
        source: 'contact-page-inquiry',
        status: 'New',
        createdAtMs: prevWed,
      },
    ],
    mandates: [
      {
        id: 'man1',
        userId: null,
        userEmail: null,
        companyName: '=LogiCorp India',
        contactName: 'K. Mehta',
        phone: '9876500003',
        city: 'Gurugram',
        sector: 'Supply Chain',
        headcount: '25',
        requirement: 'Need commercial drivers',
        channel: 'whatsapp',
        status: 'Contacted',
        createdAtMs: twoWeeksAgo,
      },
    ],
  });

  assert.equal(leads.length, 3);
  const summary = computeLeadSummary(leads, monNoon);
  assert.equal(summary.total, 3);
  assert.equal(summary.today, 1);
  assert.equal(summary.thisWeek, 1);
  assert.equal(summary.studentCareerCount, 2);

  // This week filter returns only Monday item
  const thisWeekFiltered = filterUnifiedLeads(leads, {
    ...DEFAULT_LEAD_FILTERS,
    datePreset: 'this_week',
    nowMs: monNoon,
  });
  assert.deepEqual(thisWeekFiltered.map((l) => l.id), ['app1']);

  // Last week filter returns previous Wednesday inquiry
  const lastWeekFiltered = filterUnifiedLeads(leads, {
    ...DEFAULT_LEAD_FILTERS,
    datePreset: 'last_week',
    nowMs: monNoon,
  });
  assert.deepEqual(lastWeekFiltered.map((l) => l.id), ['inq1']);

  // Specific ISO week 2026-W50 parses cleanly
  const isoWeekBounds = parseIsoWeekInput('2026-W50');
  assert.ok(isoWeekBounds !== null);
  const stdWeekBounds = getWeekBounds(monNoon, 0);
  assert.equal(isoWeekBounds.startMs, stdWeekBounds.startMs);

  // Custom date range Nov 18 - Nov 25 returns only employer mandate
  const rangeBounds = getDateRangeBounds({
    datePreset: 'custom_range',
    fromDate: '2026-11-18',
    toDate: '2026-11-25',
  });
  assert.ok(rangeBounds.startMs !== null && rangeBounds.endMs !== null);
  const customRangeFiltered = filterUnifiedLeads(leads, {
    ...DEFAULT_LEAD_FILTERS,
    datePreset: 'custom_range',
    fromDate: '2026-11-18',
    toDate: '2026-11-25',
  });
  assert.deepEqual(customRangeFiltered.map((l) => l.id), ['man1']);

  // CSV formula-injection neutralization check
  const csv = buildLeadsCsv(leads);
  assert.ok(csv.includes("'=LogiCorp India"));

  // ContactPage & Employer forms must persist across channels (not skip Email)
  const contactSrc = fs.readFileSync(new URL('../src/pages/ContactPage.tsx', import.meta.url), 'utf8');
  assert.ok(contactSrc.includes("submitInquiry('email')"));
  assert.ok(contactSrc.includes("submitInquiry('form')"));
});
