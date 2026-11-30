export interface PolicySection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface PolicyDocument {
  slug: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  badgeText: string;
  summary: string;
  sections: PolicySection[];
  isActive?: boolean;
  order?: number;
}

export const POLICY_DOCUMENTS: PolicyDocument[] = [
  {
    slug: 'terms-and-conditions',
    shortTitle: 'Terms & Conditions',
    title: 'Terms and Conditions',
    subtitle:
      'Governing website rules, candidate CV submissions, statutory disclosures, and employer workforce coordination.',
    lastUpdated: 'November 2026',
    badgeText: 'Website Rule 01',
    summary:
      'By accessing ldrfleetmanagement.com or interacting with LDR Fleet Management through WhatsApp (+91 93198 73780), Email (ldrfleetmanagement@gmail.com), phone, or our Delhi NCR offices, you agree to the website rules and terms outlined below.',
    sections: [
      {
        heading: '1. Legal Identity & Statutory Registrations',
        paragraphs: [
          'L.D.R. Fleet Management operates as a registered Proprietorship (Proprietor: Ravi Kant, incorporated 03/08/2021) headquartered at Ground Floor, Shop No. 3, Plot No. 34, Khasra No. 6/10, Gali No. 14, Tomar Colony, West Sant Nagar, Near Shani Mandir, Burari, Delhi – 110084, with regional branch coordination desks including Kasan Road Near Gurgaon National Highway, Manesar – 122052, Gurugram (Haryana).',
        ],
        bullets: [
          'GSTIN (Form GST REG-06, Regular): 07KJXPK8458N2ZP (Valid from 27/11/2025).',
          'Department of Labour, NCT Delhi (Form C, Shops & Establishment Act): Certificate No. 2026100944 (Manpower & Labor Export).',
          'MSME Udyam Registration Number: UDYAM-DL-04-0015689 (Micro Enterprise — Services; units: L.D.R. Fleet Management & RV Builders & Manpower).',
          'ISO 9001:2015 Quality Management System: Certificate No. E20261056027 (IAF & EGAC Accredited; Scope: Provision of Manpower Supply Services and Parking Management Services).',
        ],
      },
      {
        heading: '2. Scope of Website & Recruitment Services',
        paragraphs: [
          'LDR Fleet Management operates as a private recruitment, workforce mobility, parking management, and manpower solutions organization providing private-sector recruitment, bulk manpower coordination, skilled/semi-skilled and technical hiring, screening & interview coordination, documentation support, and informational awareness for selected government-sector job notifications.',
          'All recruitment processes may vary depending on job role, employer mandate, work location, and applicable legal or statutory requirements.',
        ],
      },
      {
        heading: '3. Accuracy of Submitted Information',
        paragraphs: [
          'Candidates and employers using our website, WhatsApp or Email CV submission channels, or login portals warrant that all resumes, identity credentials, employment histories, business details, and staffing mandates provided are truthful, current, and free from misrepresentation.',
        ],
        bullets: [
          'Forged certificates, altered identity cards, or fabricated experience letters lead to immediate disqualification.',
          'Employers must submit genuine, lawful, non-discriminatory staffing mandates complying with Indian labour regulations.',
        ],
      },
      {
        heading: '4. No Guaranteed Employment or Selection',
        paragraphs: [
          'Submitting a CV via WhatsApp or Email or registering with LDR Fleet Management initiates profile review and matching, not an automatic employment contract. Final selection rests solely with the hiring organization or—where informational assistance applies—the respective government recruitment authority.',
        ],
      },
      {
        heading: '5. Intellectual Property & Official Channels',
        paragraphs: [
          'All brand assets, logos, layout elements, and written material on ldrfleetmanagement.com belong to LDR Fleet Management. Official recruitment and support communication is carried out solely through ldrfleetmanagement@gmail.com, ldrfleetmanagement.com, and our official helpline (+91 93198 73780).',
        ],
      },
    ],
  },
  {
    slug: 'privacy-policy',
    shortTitle: 'Privacy Policy',
    title: 'Privacy Policy',
    subtitle: 'How LDR Fleet Management collects, processes, and safeguards personal information.',
    lastUpdated: 'November 2026',
    badgeText: 'Website Rule 02',
    summary:
      'We respect your privacy and collect only information necessary to evaluate career eligibility, coordinate interviews, support employer mandates, and maintain transparent communication.',
    sections: [
      {
        heading: '1. Information We Collect',
        paragraphs: [
          'When you send your CV via WhatsApp (+91 93198 73780) or Email (ldrfleetmanagement@gmail.com), call our recruitment helplines, submit an inquiry, or access a portal, we may collect personal and professional details voluntarily shared by you.',
        ],
        bullets: [
          'Identity & contact details: Full name, phone/WhatsApp number, email address, current city, and preferred work location.',
          'Professional credentials: Resume/CV, educational certificates, trade licenses (such as LMV/HMV where applicable), and past employment records.',
          'Employer records: Company name, authorized HR contact details, hiring specifications, and site location.',
        ],
      },
      {
        heading: '2. Purpose of Processing',
        paragraphs: [
          'Information is used strictly for recruitment shortlisting, employer matching, interview scheduling, document review, onboarding coordination, and ISO 9001:2015 compliant record management.',
          'We do not sell, rent, or trade candidate mobile numbers or resumes to unrelated third-party telemarketers.',
        ],
      },
      {
        heading: '3. Sharing with Prospective Employers',
        paragraphs: [
          'Relevant candidate CV details and eligibility summaries are shared only with prospective employers or authorized hiring coordinators strictly in connection with roles aligned with your qualifications and interest.',
        ],
      },
      {
        heading: '4. Contact for Privacy Requests',
        paragraphs: [
          'You may request updates or removal of your recruitment profile at any time by writing to ldrfleetmanagement@gmail.com or contacting +91 93198 73780.',
        ],
      },
    ],
  },
  {
    slug: 'candidate-registration-policy',
    shortTitle: 'Candidate Rules & Policy',
    title: 'Candidate Registration Policy',
    subtitle:
      'Rules for submitting your CV via WhatsApp or Email, profile screening, and interview participation.',
    lastUpdated: 'November 2026',
    badgeText: 'Website Rule 03',
    summary:
      'This policy explains how job seekers register their CV with LDR Fleet Management via WhatsApp, direct Email, office walk-ins, or telephone consultation, and the rules expected during shortlisting.',
    sections: [
      {
        heading: '1. How to Register & Send Your CV',
        paragraphs: [
          'LDR Fleet Management connects candidates directly via active employer requirement matching rather than public job-board postings. Candidates can submit their CV/Resume directly through:',
        ],
        bullets: [
          'WhatsApp CV Desk: +91 93198 73780 (tap any "Send CV to WhatsApp" button and attach your PDF or DOC/DOCX resume in chat).',
          'Direct Email CV Desk: ldrfleetmanagement@gmail.com (tap any "Send CV via Email" button to compose a pre-filled email and attach your CV directly).',
          'Telephone & Office Desk: Call +91 93198 73780 or visit our Registered Head Office in Burari (North Delhi) or our regional branch offices during business hours.',
          'Include accurate current city, target job role/trade, experience level, and active contact number.',
        ],
      },
      {
        heading: '2. Screening & Assessment Standards',
        paragraphs: [
          'Registered profiles undergo personal interview discussions, skill and eligibility verification, document review, and practical or trade assessments where required by the hiring employer.',
        ],
      },
      {
        heading: '3. Interview Punctuality & Honesty',
        paragraphs: [
          'Once an interview or trade test is scheduled with an employer, candidates are expected to attend on time with original supporting certificates/licenses or inform the coordinator in advance if unable to attend.',
        ],
      },
      {
        heading: '4. Voluntary Consent & Profile Validity',
        paragraphs: [
          'Sending a CV via WhatsApp or Email constitutes voluntary consent for LDR Fleet Management recruiters to contact you by phone, WhatsApp, or email regarding matching opportunities.',
        ],
      },
    ],
  },
  {
    slug: 'employer-agreement',
    shortTitle: 'Employer Agreement',
    title: 'Employer Agreement',
    subtitle:
      'Framework governing corporate manpower mandates, workforce mobility, parking management, and hiring compliance.',
    lastUpdated: 'November 2026',
    badgeText: 'Website Rule 04',
    summary:
      'Outlines mutual responsibilities between corporate clients / hiring establishments and LDR Fleet Management for private-sector recruitment, bulk manpower supply, technical staffing, and workforce mobility mandates.',
    sections: [
      {
        heading: '1. Mandate & Job Specification Clarity',
        paragraphs: [
          'Employers engaging LDR Fleet Management agree to provide clear role descriptions, skill/trade requirements, shift schedules, compensation brackets, statutory benefits (PF/ESI where applicable), and accurate workplace addresses prior to candidate sourcing.',
        ],
      },
      {
        heading: '2. ISO 9001:2015 Screening, Interview & Joining Coordination',
        paragraphs: [
          'Under our ISO 9001:2015 certified Quality Management System (Certificate No. E20261056027), LDR Fleet Management conducts candidate outreach, preliminary screening, shortlisting, interview scheduling, and joining follow-up aligned with the approved client requirement.',
          'Final technical assessment, workplace onboarding, and employment contract issuance remain under the Employer’s authority unless explicitly governed by a separate signed work order.',
        ],
      },
      {
        heading: '3. Lawful Employment & Workplace Safety',
        paragraphs: [
          'Employers confirm that all listed roles comply with applicable Indian labour laws, minimum wage rules, occupational safety norms, and zero-discrimination hiring practices.',
        ],
      },
      {
        heading: '4. Commercial Engagement Terms',
        paragraphs: [
          'Any fee structure, GST-compliant invoicing (GSTIN 07KJXPK8458N2ZP), replacement guarantee period, or retainer arrangement for corporate manpower supply or parking management services applies solely under a written commercial work order signed by authorized representatives of both parties.',
        ],
      },
    ],
  },
  {
    slug: 'recruitment-disclaimer',
    shortTitle: 'Recruitment Disclaimer',
    title: 'Recruitment Disclaimer',
    subtitle:
      'Essential transparency notice covering private-sector hiring and government-sector job info.',
    lastUpdated: 'November 2026',
    badgeText: 'Mandatory Notice 05',
    summary:
      'Government recruitment is conducted by the relevant authorities. No appointment or selection is guaranteed. Read the full scope and legal clarity below.',
    sections: [
      {
        heading: '1. Government-Sector Opportunity Information Disclosure',
        paragraphs: [
          'As stated in our official Company Profile: Government recruitment is conducted by the relevant authorities. No appointment or selection is guaranteed.',
          'LDR Fleet Management is a private recruitment, manpower supply, and workforce solutions proprietorship and is NOT a government agency, ministry, recruitment board, or public commission. Any information shared regarding selected government-sector vacancies is strictly informational awareness based on publicly released official notifications and eligibility criteria.',
        ],
      },
      {
        heading: '2. Private-Sector Merit & Employer Discretion',
        paragraphs: [
          'For private-sector roles across industries, final selection, salary offers, shift assignments, and continuation of employment depend exclusively on candidate performance during interviews/assessments, document verification, and employer approval.',
        ],
      },
      {
        heading: '3. Active Employer Mandates & Direct CV Matching Notice',
        paragraphs: [
          'LDR Fleet Management matches candidate CVs submitted via WhatsApp (+91 93198 73780) or Email (ldrfleetmanagement@gmail.com) directly against active, verified employer mandates across our partner industry sectors, which remain subject to real-time closure or headcount revision.',
        ],
      },
    ],
  },
  {
    slug: 'refund-policy',
    shortTitle: 'Refund Policy (If Applicable)',
    title: 'Refund Policy (If Applicable)',
    subtitle:
      'Clear rules differentiating candidate fee protection from written employer commercial engagements.',
    lastUpdated: 'November 2026',
    badgeText: 'Website Rule 06',
    summary:
      'LDR Fleet Management operates with financial transparency under registered proprietorship GSTIN 07KJXPK8458N2ZP. Refund eligibility, if applicable, strictly follows written invoice terms and verified official channels.',
    sections: [
      {
        heading: '1. Candidate Protection Policy',
        paragraphs: [
          'LDR Fleet Management does not sell guaranteed jobs, backdoor government appointments, or paid interview passes. Candidates should never pay cash or personal UPI transfers to unauthorized third parties claiming placement guarantees.',
          'Where any optional, explicitly documented candidate administrative or trade-testing facilitation fee is ever lawfully disclosed in writing beforehand under official company receipt, refund eligibility (if applicable) will follow the specific written receipt terms.',
        ],
      },
      {
        heading: '2. Employer Commercial Mandates & Retainers',
        paragraphs: [
          'For corporate clients with a signed written service agreement, any advance retainer, bulk drive mobilization fee, or replacement clause is governed strictly by the executed Service Order / Employer Agreement.',
        ],
        bullets: [
          'If an agreed replacement window applies and a placed candidate leaves within the stipulated period, replacement sourcing is prioritized first per contract terms.',
          'Where an unutilized commercial advance is refundable by written contract, verified refunds are processed to the originating bank account within 10–15 business days after written reconciliation.',
        ],
      },
      {
        heading: '3. How to Raise a Billing or Refund Query',
        paragraphs: [
          'Any payment receipt verification or refund request must be emailed to ldrfleetmanagement@gmail.com with invoice/receipt reference and contact details, or verified via +91 93198 73780.',
        ],
      },
    ],
  },
  {
    slug: 'anti-fraud-notice',
    shortTitle: 'Anti-Fraud Notice',
    title: 'Anti-Fraud & Impersonation Notice',
    subtitle:
      'Verify official LDR Fleet Management credentials and protect yourself from recruitment scams.',
    lastUpdated: 'November 2026',
    badgeText: 'Safety Notice 07',
    summary:
      'Protect your career and finances. Always verify recruitment calls, emails, and offer letters strictly against LDR Fleet Management’s official channels and statutory registrations listed below.',
    sections: [
      {
        heading: '1. Official Verified Communication Channels & Registrations',
        paragraphs: [
          'LDR Fleet Management communicates exclusively through the official coordinates published in our Company Profile and verified statutory records:',
        ],
        bullets: [
          'Official Website: ldrfleetmanagement.com',
          'Official Email (CV & Official Queries): ldrfleetmanagement@gmail.com',
          'Official Primary Calling & WhatsApp Number: +91 93198 73780',
          'Registered Head Office (North Delhi): Ground Floor, Shop No. 3, Plot No. 34, Khasra No. 6/10, Gali No. 14, Tomar Colony, West Sant Nagar, Near Shani Mandir, Burari, Delhi – 110084',
          'Regional Branch Desks: Including Kasan Road Near Gurgaon National Highway, Manesar – 122052, Gurugram (Haryana) and authorized expansion branches',
          'Statutory Credentials: GSTIN 07KJXPK8458N2ZP • Delhi Labour Reg. No. 2026100944 • MSME Udyam UDYAM-DL-04-0015689 • ISO 9001:2015 Cert. E20261056027',
        ],
      },
      {
        heading: '2. Warning Signs of Recruitment Fraud',
        paragraphs: [
          'Beware of fraudsters impersonating recruiters, claiming guaranteed government postings, sending fake offer letters over personal chat accounts, or demanding urgent money transfers.',
        ],
        bullets: [
          'Never transfer money to personal bank accounts or unknown QR codes for "seat confirmation" or "backdoor government selection".',
          'Government jobs cannot be purchased; government recruitment is conducted strictly by relevant official authorities.',
          'Always verify interview schedules directly by calling +91 93198 73780 or emailing ldrfleetmanagement@gmail.com.',
        ],
      },
      {
        heading: '3. Reporting Suspicious Activity',
        paragraphs: [
          'If anyone falsely uses the LDR Fleet Management name or logo, capture screenshots/phone numbers and immediately report them via WhatsApp (+91 93198 73780) or email (ldrfleetmanagement@gmail.com).',
        ],
      },
    ],
  },
  {
    slug: 'data-protection-policy',
    shortTitle: 'Data Protection Policy',
    title: 'Data Protection Policy',
    subtitle:
      'Security practices governing CVs, identity verification records, WhatsApp chats, and Email submissions.',
    lastUpdated: 'November 2026',
    badgeText: 'Website Rule 08',
    summary:
      'We apply strict access controls and purpose limitation to resumes, identity documents, and employment records entrusted to LDR Fleet Management.',
    sections: [
      {
        heading: '1. Document Minimization & Verification Safety',
        paragraphs: [
          'During initial CV screening via WhatsApp or Email, candidates need only share their resume and basic eligibility summary. Sensitive identity or banking documents (such as Aadhaar/PAN copies for background checks or payroll onboarding) are requested only at legitimate shortlisting or joining verification stages.',
        ],
      },
      {
        heading: '2. Access Control & Internal Confidentiality',
        paragraphs: [
          'Candidate records and employer mandates are accessible only to authorized recruitment coordinators on a need-to-know basis for interview scheduling, document review, and joining support.',
        ],
      },
      {
        heading: '3. WhatsApp & Email CV Transmission Note',
        paragraphs: [
          'When you use our "Send CV to WhatsApp" button, your message opens directly with LDR Fleet Management’s official recruitment desk (+91 93198 73780). When you use "Send CV via Email", your mail client opens pre-addressed to ldrfleetmanagement@gmail.com. Always verify the recipient number or email address before sending documents.',
        ],
      },
      {
        heading: '4. Data Retention, Correction & Erasure Rights',
        paragraphs: [
          'Active candidate profiles are retained for relevant opportunity matching for up to 24 months unless you request earlier deletion. To update, restrict, or delete your stored CV and records, contact ldrfleetmanagement@gmail.com or +91 93198 73780.',
        ],
      },
    ],
  },
];
