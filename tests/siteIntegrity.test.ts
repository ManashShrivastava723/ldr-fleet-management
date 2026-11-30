import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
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
  normalizeTelHref,
  normalizeWhatsAppDigits,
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
    phone: '9810497750',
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

test('Updated PDF contact details, statutory registrations, and disclosures match', () => {
  assert.equal(SITE_CONFIG.companyName, 'LDR Fleet Management');
  assert.equal(SITE_CONFIG.email, 'ldrfleetmanagement@gmail.com');
  assert.equal(SITE_CONFIG.websiteDisplay, 'ldrfleetmanagement.com');
  assert.equal(SITE_CONFIG.primaryWhatsAppDigits, '919319873780');
  assert.equal(SITE_CONFIG.primaryCallDisplay, '+91 93198 73780');
  assert.equal(SITE_CONFIG.primaryCallHref, 'tel:+919319873780');
  assert.deepEqual(
    SITE_CONFIG.phones.map((p) => p.raw),
    ['9319873780', '9810497750'],
  );
  assert.ok(SITE_CONFIG.offices.headOffice.address.includes('Burari, Delhi – 110084'));
  assert.ok(SITE_CONFIG.offices.headOffice.address.includes('Plot No. 34'));
  assert.ok(SITE_CONFIG.offices.branchOffice.address.includes('Manesar – 122052'));

  assert.equal(SITE_CONFIG.registrations.gstin, '07KJXPK8458N2ZP');
  assert.equal(SITE_CONFIG.registrations.labourCertificateNo, '2026100944');
  assert.equal(SITE_CONFIG.registrations.udyamNumber, 'UDYAM-DL-04-0015689');
  assert.equal(SITE_CONFIG.registrations.isoCertificateNo, 'E20261056027');

  assert.equal(
    SITE_CONFIG.govDisclaimer,
    'Government recruitment is conducted by the relevant authorities. No appointment or selection is guaranteed.',
  );
});

test('All 8 solutions, 14 industries, 6 process steps, 5 pillars, and 8 policy rules exist cleanly without stale contacts or job board text', () => {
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
  assert.ok(!combinedPolicies.includes('Job listings showcased'));
  assert.ok(combinedPolicies.includes('+91 93198 73780'));
  assert.ok(combinedPolicies.includes('ldrfleetmanagement@gmail.com'));
  assert.ok(combinedPolicies.includes('07KJXPK8458N2ZP'));
  assert.ok(combinedPolicies.includes('UDYAM-DL-04-0015689'));

  for (const doc of POLICY_DOCUMENTS) {
    assert.ok(doc.sections.length >= 3, `Policy ${doc.slug} must have detailed sections`);
  }
});

test('Job postings are removed and hero/PDF photos exist on disk', () => {
  assert.equal(fs.existsSync(new URL('../src/data/jobs.ts', import.meta.url)), false);
  assert.equal(fs.existsSync(new URL('../src/pages/OpeningJobsPage.tsx', import.meta.url)), false);
  assert.equal(fs.existsSync(new URL('../src/pages/JobDetailPage.tsx', import.meta.url)), false);

  const appSource = fs.readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(!appSource.includes('/opening-jobs'));
  assert.ok(!appSource.includes('/job/:slug'));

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

test('Input validation helpers reject blank strings and invalid phone digits', () => {
  assert.equal(isNonBlank(''), false);
  assert.equal(isNonBlank('   '), false);
  assert.equal(isNonBlank('A'), false);
  assert.equal(isNonBlank('Amit'), true);

  assert.equal(hasValidPhoneDigits('abc'), false);
  assert.equal(hasValidPhoneDigits('12345'), false);
  assert.equal(hasValidPhoneDigits('9319873780'), true);
  assert.equal(hasValidPhoneDigits('+91 93198 73780'), true);
});

test('Firebase project config and Vercel SPA rewrite config are valid', () => {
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
});

test('Admin contact overrides, /admin route, and firestore rules are properly configured', () => {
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

  const appSource = fs.readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(appSource.includes('/admin'));

  const rulesSource = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  assert.ok(rulesSource.includes('jobPostings'));
  assert.ok(rulesSource.includes('adminHeroSlides'));
  assert.ok(rulesSource.includes('adminNotices'));
  assert.ok(rulesSource.includes('adminSettings'));
  assert.ok(rulesSource.includes('adminMedia'));
});
