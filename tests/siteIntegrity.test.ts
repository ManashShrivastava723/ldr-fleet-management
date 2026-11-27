import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  SITE_CONFIG,
  buildEmployerWhatsAppUrl,
  buildGeneralWhatsAppUrl,
  buildSendCvWhatsAppUrl,
  buildWhatsAppUrl,
  hasValidPhoneDigits,
  isNonBlank,
} from '../src/data/siteConfig.ts';
import { firebaseConfig } from '../src/lib/firebase.ts';
import { SERVICES_LIST } from '../src/data/services.ts';
import { INDUSTRIES_LIST } from '../src/data/industries.ts';
import {
  PROCESS_VARIATION_NOTE,
  RECRUITMENT_PROCESS_STEPS,
  SCREENING_PILLARS,
} from '../src/data/processAndQuality.ts';
import { JOB_OPENINGS } from '../src/data/jobs.ts';
import { POLICY_DOCUMENTS } from '../src/data/policies.ts';

test('WhatsApp CV URL builder handles empty and full inputs safely', () => {
  const emptyUrl = buildSendCvWhatsAppUrl();
  assert.ok(emptyUrl.startsWith('https://wa.me/918955963097?text='));
  assert.ok(decodeURIComponent(emptyUrl).includes('CV/Resume'));

  const fullUrl = buildSendCvWhatsAppUrl({
    candidateName: 'Amit & Co.',
    phone: '9876543210',
    city: 'Delhi NCR',
    role: 'Fleet Operations Supervisor',
    industry: 'Transportation & Logistics',
    experience: '3–6 Years',
    jobId: 'LDR-101',
    resumeFileName: 'Amit_CV.pdf',
    notes: 'Ready immediately',
  });
  const decoded = decodeURIComponent(fullUrl);
  assert.ok(decoded.includes('Target Position: Fleet Operations Supervisor (Ref: LDR-101)'));
  assert.ok(decoded.includes('Candidate Name: Amit & Co.'));
  assert.ok(decoded.includes('CV File Ready to Attach: Amit_CV.pdf'));
});

test('Employer & General WhatsApp builders generate valid wa.me links', () => {
  const empUrl = buildEmployerWhatsAppUrl({
    companyName: 'Apex Auto',
    contactName: 'R. Verma',
    phone: '9810497750',
    city: 'IMT Manesar',
    sector: 'Automotive & Engineering',
    headcount: '15',
  });
  const decoded = decodeURIComponent(empUrl);
  assert.ok(empUrl.startsWith('https://wa.me/918955963097?text='));
  assert.ok(decoded.includes('Organization: Apex Auto'));
  assert.ok(decoded.includes('Work Location: IMT Manesar'));

  assert.ok(buildGeneralWhatsAppUrl('Bulk Hiring').includes('Bulk%20Hiring'));
  assert.ok(buildWhatsAppUrl('Hi').startsWith('https://wa.me/918955963097?text=Hi'));
});

test('PDF Company Profile contact details and disclosures match verbatim', () => {
  assert.equal(SITE_CONFIG.companyName, 'LDR Fleet Management');
  assert.equal(SITE_CONFIG.email, 'ldrfleetmanagement@gmail.com');
  assert.equal(SITE_CONFIG.websiteDisplay, 'ldrfleetmanagement.com');
  assert.deepEqual(
    SITE_CONFIG.phones.map((p) => p.raw),
    ['8955963097', '9810497750', '9560785613'],
  );
  assert.ok(SITE_CONFIG.offices.headOffice.address.includes('Burari, Delhi – 110084'));
  assert.ok(SITE_CONFIG.offices.branchOffice.address.includes('Manesar – 122052'));
  assert.equal(
    SITE_CONFIG.govDisclaimer,
    'Government recruitment is conducted by the relevant authorities. No appointment or selection is guaranteed.',
  );
});

test('All 8 solutions, 14 industries, 6 process steps, 5 pillars, and 8 policy pages exist cleanly', () => {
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
  for (const doc of POLICY_DOCUMENTS) {
    assert.ok(doc.sections.length >= 3, `Policy ${doc.slug} must have detailed sections`);
  }
});

test('All job openings link to valid industry slugs or recognized sector labels', () => {
  const industrySlugs = new Set(INDUSTRIES_LIST.map((i) => i.slug));
  assert.ok(JOB_OPENINGS.length >= 10);
  const seenSlugs = new Set<string>();
  for (const job of JOB_OPENINGS) {
    assert.ok(!seenSlugs.has(job.slug), `Duplicate job slug: ${job.slug}`);
    seenSlugs.add(job.slug);
    assert.ok(
      industrySlugs.has(job.industrySlug),
      `Job ${job.id} references unknown industrySlug ${job.industrySlug}`,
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
  assert.equal(hasValidPhoneDigits('8955963097'), true);
  assert.equal(hasValidPhoneDigits('+91 89559 63097'), true);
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
