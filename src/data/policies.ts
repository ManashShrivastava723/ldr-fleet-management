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
}

export const POLICY_DOCUMENTS: PolicyDocument[] = [
  {
    slug: 'terms-and-conditions',
    shortTitle: 'Terms & Conditions',
    title: 'Terms and Conditions',
    subtitle: 'Governing website access, candidate inquiries, and employer workforce coordination.',
    lastUpdated: 'November 2026',
    badgeText: 'Legal Document 01',
    summary:
      'By accessing ldrfleetmanagement.com or interacting with LDR Fleet Management through WhatsApp, phone, or office desks in Burari (North Delhi) and Manesar (Gurugram), you agree to the terms outlined below.',
    sections: [
      {
        heading: '1. Scope of Services',
        paragraphs: [
          'LDR Fleet Management operates as a private recruitment and workforce solutions organization providing private-sector recruitment, bulk manpower coordination, skilled/semi-skilled and technical hiring, screening & interview coordination, documentation support, and informational awareness for selected government-sector job notifications.',
          'All recruitment processes may vary depending on job role, employer mandate, work location, and applicable legal or statutory requirements.',
        ],
      },
      {
        heading: '2. Accuracy of Submitted Information',
        paragraphs: [
          'Candidates and employers using our website, WhatsApp CV submission channels, or login portals warrant that all resumes, identity credentials, employment histories, business details, and vacancy descriptions provided are truthful, current, and free from misrepresentation.',
        ],
        bullets: [
          'Forged certificates, altered identity cards, or fabricated experience letters lead to immediate disqualification.',
          'Employers must submit genuine, lawful, non-discriminatory job mandates complying with Indian labour regulations.',
        ],
      },
      {
        heading: '3. No Guaranteed Employment or Selection',
        paragraphs: [
          'Submitting a CV via WhatsApp or registering with LDR Fleet Management initiates profile review and matching, not an automatic employment contract. Final selection rests solely with the hiring organization or—where informational assistance applies—the respective government recruitment authority.',
        ],
      },
      {
        heading: '4. Intellectual Property & Official Channels',
        paragraphs: [
          'All brand assets, logos, layout elements, and written material on ldrfleetmanagement.com belong to LDR Fleet Management. Official communication is carried out solely through ldrfleetmanagement@gmail.com, ldrfleetmanagement.com, and our listed phone lines (8955963097, 9810497750, 9560785613).',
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
    badgeText: 'Legal Document 02',
    summary:
      'We respect your privacy and collect only information necessary to evaluate career eligibility, coordinate interviews, support employer mandates, and maintain transparent communication.',
    sections: [
      {
        heading: '1. Information We Collect',
        paragraphs: [
          'When you send your CV via WhatsApp, call our recruitment helplines, submit an inquiry, or access a portal, we may collect personal and professional details voluntarily shared by you.',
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
          'Information is used strictly for recruitment shortlisting, employer matching, interview scheduling, document review, onboarding coordination, and compliance verification.',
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
          'You may request updates or removal of your recruitment profile at any time by writing to ldrfleetmanagement@gmail.com or contacting +91 89559 63097.',
        ],
      },
    ],
  },
  {
    slug: 'candidate-registration-policy',
    shortTitle: 'Candidate Registration Policy',
    title: 'Candidate Registration Policy',
    subtitle: 'Standards for sending your CV via WhatsApp, profile screening, and interview participation.',
    lastUpdated: 'November 2026',
    badgeText: 'Legal Document 03',
    summary:
      'This policy explains how job seekers register their CV with LDR Fleet Management via WhatsApp, office walk-ins, or telephone consultation, and the standards expected during shortlisting.',
    sections: [
      {
        heading: '1. How to Register & Send Your CV',
        paragraphs: [
          'Candidates can submit their CV/Resume directly through our official WhatsApp redirect (+91 89559 63097), call our helpline (+91 89559 63097 / +91 98104 97750 / +91 95607 85613), or visit our Burari (North Delhi) or Manesar (Gurugram) offices during business hours.',
        ],
        bullets: [
          'Attach an updated CV in PDF or DOC/DOCX format when WhatsApp opens.',
          'Include accurate current city, target job role, experience level, and active contact number.',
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
          'Sending a CV via WhatsApp constitutes voluntary consent for LDR Fleet Management recruiters to contact you by phone, WhatsApp, or email regarding matching vacancies.',
        ],
      },
    ],
  },
  {
    slug: 'employer-agreement',
    shortTitle: 'Employer Agreement',
    title: 'Employer Agreement',
    subtitle: 'Framework governing corporate manpower mandates, screening coordination, and hiring compliance.',
    lastUpdated: 'November 2026',
    badgeText: 'Legal Document 04',
    summary:
      'Outlines mutual responsibilities between corporate clients / hiring establishments and LDR Fleet Management for private-sector, bulk manpower, technical, and operational staffing mandates.',
    sections: [
      {
        heading: '1. Mandate & Job Specification Clarity',
        paragraphs: [
          'Employers engaging LDR Fleet Management agree to provide clear job descriptions, skill/trade requirements, shift schedules, compensation brackets, statutory benefits (PF/ESI where applicable), and accurate workplace addresses prior to candidate sourcing.',
        ],
      },
      {
        heading: '2. Screening, Interview & Joining Coordination',
        paragraphs: [
          'LDR Fleet Management conducts candidate outreach, preliminary screening, shortlisting, interview scheduling, and joining follow-up aligned with the approved client requirement.',
          'Final technical assessment, workplace onboarding, and employment contract issuance remain under the Employer’s authority unless explicitly governed by a separate signed agreement.',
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
          'Any fee structure, replacement guarantee period, or retainer arrangement for corporate manpower supply applies solely under a written commercial work order signed by authorized representatives of both parties.',
        ],
      },
    ],
  },
  {
    slug: 'recruitment-disclaimer',
    shortTitle: 'Recruitment Disclaimer',
    title: 'Recruitment Disclaimer',
    subtitle: 'Essential transparency notice covering private-sector hiring and government-sector job info.',
    lastUpdated: 'November 2026',
    badgeText: 'Mandatory Notice 05',
    summary:
      'Government recruitment is conducted by the relevant authorities. No appointment or selection is guaranteed. Read the full scope and legal clarity below.',
    sections: [
      {
        heading: '1. Government-Sector Opportunity Information Disclosure',
        paragraphs: [
          'As stated in our official Company Profile: Government recruitment is conducted by the relevant authorities. No appointment or selection is guaranteed.',
          'LDR Fleet Management is a private recruitment and workforce solutions entity and is NOT a government agency, ministry, recruitment board, or public commission. Any information shared regarding selected government-sector vacancies is strictly informational awareness based on publicly released official notifications and eligibility criteria.',
        ],
      },
      {
        heading: '2. Private-Sector Merit & Employer Discretion',
        paragraphs: [
          'For private-sector jobs across industries, final selection, salary offers, shift assignments, and continuation of employment depend exclusively on candidate performance during interviews/assessments, document verification, and employer approval.',
        ],
      },
      {
        heading: '3. Representative Openings Notice',
        paragraphs: [
          'Job listings showcased on this website represent active or recurring hiring mandates across our 14 partner industry sectors and are subject to real-time closure or revision based on employer headcount updates.',
        ],
      },
    ],
  },
  {
    slug: 'refund-policy',
    shortTitle: 'Refund Policy (If Applicable)',
    title: 'Refund Policy (If Applicable)',
    subtitle: 'Clear rules differentiating candidate fee protection from written employer commercial engagements.',
    lastUpdated: 'November 2026',
    badgeText: 'Legal Document 06',
    summary:
      'LDR Fleet Management operates with financial transparency. Refund eligibility, if applicable, strictly follows written invoice terms and verified official channels.',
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
          'Any payment receipt verification or refund request must be emailed to ldrfleetmanagement@gmail.com with invoice/receipt reference and contact details, or verified via +91 89559 63097.',
        ],
      },
    ],
  },
  {
    slug: 'anti-fraud-notice',
    shortTitle: 'Anti-Fraud Notice',
    title: 'Anti-Fraud & Impersonation Notice',
    subtitle: 'Verify official LDR Fleet Management contacts and protect yourself from recruitment scams.',
    lastUpdated: 'November 2026',
    badgeText: 'Safety Notice 07',
    summary:
      'Protect your career and finances. Always verify recruitment calls, emails, and offer letters strictly against LDR Fleet Management’s official channels listed below.',
    sections: [
      {
        heading: '1. Official Verified Communication Channels Only',
        paragraphs: [
          'LDR Fleet Management communicates exclusively through the official coordinates published in our Company Profile and on this website:',
        ],
        bullets: [
          'Official Website: ldrfleetmanagement.com',
          'Official Email: ldrfleetmanagement@gmail.com',
          'Official Phone & WhatsApp Numbers: +91 89559 63097, +91 98104 97750, +91 95607 85613',
          'Head Office (North Delhi): Shop No. 3, Khasra No. 6/10, Gali No. 14, Tomar Colony, Near Shani Mandir, Burari, Delhi – 110084',
          'Branch Office: Kasan Road Near Gurgaon National Highway, Manesar – 122052, Gurugram (Haryana)',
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
          'Always verify interview schedules directly by calling +91 89559 63097 or emailing ldrfleetmanagement@gmail.com.',
        ],
      },
      {
        heading: '3. Reporting Suspicious Activity',
        paragraphs: [
          'If anyone falsely uses the LDR Fleet Management name or logo, capture screenshots/phone numbers and immediately report them via WhatsApp (+91 89559 63097) or email (ldrfleetmanagement@gmail.com).',
        ],
      },
    ],
  },
  {
    slug: 'data-protection-policy',
    shortTitle: 'Data Protection Policy',
    title: 'Data Protection Policy',
    subtitle: 'Security practices governing CVs, identity verification records, and WhatsApp transmissions.',
    lastUpdated: 'November 2026',
    badgeText: 'Legal Document 08',
    summary:
      'We apply strict access controls and purpose limitation to resumes, identity documents, and employment records entrusted to LDR Fleet Management.',
    sections: [
      {
        heading: '1. Document Minimization & Verification Safety',
        paragraphs: [
          'During initial CV screening via WhatsApp, candidates need only share their resume and basic eligibility summary. Sensitive identity or banking documents (such as Aadhaar/PAN copies for background checks or payroll onboarding) are requested only at legitimate shortlisting or joining verification stages.',
        ],
      },
      {
        heading: '2. Access Control & Internal Confidentiality',
        paragraphs: [
          'Candidate records and employer mandates are accessible only to authorized recruitment coordinators on a need-to-know basis for interview scheduling, document review, and joining support.',
        ],
      },
      {
        heading: '3. WhatsApp & Digital Channel Security Note',
        paragraphs: [
          'When you use our "Send CV on WhatsApp" button, your message and attachment are transmitted directly through WhatsApp’s encrypted messaging platform to LDR Fleet Management’s official recruitment desk (+91 89559 63097). Please verify the recipient number carefully before sending documents.',
        ],
      },
      {
        heading: '4. Data Retention, Correction & Erasure Rights',
        paragraphs: [
          'Active candidate profiles are retained for relevant opportunity matching for up to 24 months unless you request earlier deletion. To update, restrict, or delete your stored CV and records, contact ldrfleetmanagement@gmail.com or +91 89559 63097.',
        ],
      },
    ],
  },
];
