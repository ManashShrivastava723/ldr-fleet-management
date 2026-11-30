export interface PhoneLine {
  label: string;
  raw: string;
  display: string;
  telHref: string;
  waHref: string;
}

export const SITE_CONFIG = {
  companyName: 'LDR Fleet Management',
  shortName: 'LDR Fleet',
  profileTitle: 'Career Opportunities • Workforce Solutions',
  subtitleStrip:
    'Private Recruitment | Selected Government-Sector Job Information | Nationwide Reach',
  motto: 'Hire Empower | Manage Efficiently | Grow Together',
  driveMotto: 'Drive • Manage • Grow',
  coverSummary:
    'Redefining logistics, empowering businesses with reliable and efficient workforce solutions.',
  tagline:
    'Connecting Talent with Opportunities. Supporting Businesses with the Right Workforce.',
  employerSummary:
    'LDR Fleet Management provides end-to-end workforce mobility solutions for businesses across India. Our mission is to help you hire, manage, and grow your workforce efficiently.',
  jobSeekerSummary:
    'Looking for a job? Connect directly with our recruitment desk via WhatsApp or Email and align with trusted employers across logistics, manufacturing, retail, and 14+ industries.',
  strongerWorkforceBanner: {
    title: "Let's Build a Stronger Workforce",
    subtitle: 'Together, for a connected, skilled and prosperous India.',
  },
  year: '2026',
  email: 'ldrfleetmanagement@gmail.com',
  websiteDisplay: 'ldrfleetmanagement.com',
  websiteUrl: 'https://ldrfleetmanagement.com',
  primaryWhatsAppDigits: '919319873780',
  primaryCallDisplay: '+91 93198 73780',
  primaryCallHref: 'tel:+919319873780',
  phones: [
    {
      label: 'Primary Recruitment, Calling & WhatsApp CV Desk',
      raw: '9319873780',
      display: '+91 93198 73780',
      telHref: 'tel:+919319873780',
      waHref: 'https://wa.me/919319873780',
    },
    {
      label: 'Employer & Corporate Coordination Desk',
      raw: '9810497750',
      display: '+91 98104 97750',
      telHref: 'tel:+919810497750',
      waHref: 'https://wa.me/919810497750',
    },
  ] as PhoneLine[],
  offices: {
    headOffice: {
      badge: 'Registered Head Office — North Delhi',
      title: 'North Delhi Registered Head Office',
      address:
        'Ground Floor, Shop No. 3, Plot No. 34, Khasra No. 6/10, Tomar Colony, West Sant Nagar, Near Shani Mandir, Burari, Delhi – 110084',
      cityQuery: 'Tomar Colony West Sant Nagar Burari Delhi 110084',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Tomar%20Colony%20Burari%20Delhi%20110084&t=&z=14&ie=UTF8&iwloc=&output=embed',
    },
    branchOffice: {
      badge: 'Branch Office',
      title: 'Manesar Branch Office (Gurugram)',
      address:
        'Kasan Road Near Gurgaon National Highway, Manesar – 122052, Gurugram (Haryana)',
      cityQuery: 'Kasan Road IMT Manesar Gurugram Haryana 122052',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Kasan%20Road%20Manesar%20Gurugram%20Haryana%20122052&t=&z=14&ie=UTF8&iwloc=&output=embed',
    },
  },
  registrations: {
    legalName: 'Ravi Kant',
    tradeName: 'L.D.R. Fleet Management',
    constitution: 'Proprietorship',
    incorporatedOn: '03/08/2021',
    gstin: '07KJXPK8458N2ZP',
    gstValidFrom: '27/11/2025',
    labourCertificateNo: '2026100944',
    labourRegistrationDate: '28/10/2026',
    labourNatureOfBusiness: 'Manpower & Labor Export',
    udyamNumber: 'UDYAM-DL-04-0015689',
    udyamEnterpriseType: 'Micro Enterprise (Major Activity: Services)',
    udyamUnits: ['L.D.R. Fleet Management', 'RV Builders & Manpower'],
    isoCertificateNo: 'E20261056027',
    isoStandard: 'ISO 9001 : 2015 Quality Management System',
    isoScope: 'Provision of Manpower Supply Services and Parking Management Services',
    isoIssueDate: '29/10/2026',
    isoExpiryDate: '28/10/2029',
    nicCodes: [
      '78100 — Employment Placement Agencies',
      '78300 — Human Resources Provision & Management',
      '78200 — Temporary Employment Agency Activities',
      '79110 — Travel Agency & Mobility Support',
      '49219 — Urban & Suburban Passenger Land Transport',
      '52211 — Vehicle & Car Parking Management Services',
    ],
  },
  govDisclaimer:
    'Government recruitment is conducted by the relevant authorities. No appointment or selection is guaranteed.',
  antiFraudShortNotice:
    'Official communication is handled strictly through LDR Fleet Management phone lines (+91 93198 73780, +91 98104 97750), email (ldrfleetmanagement@gmail.com), and website (ldrfleetmanagement.com). Do not pay unauthorized individuals claiming guaranteed job appointments.',
  panIndiaCities: [
    'Delhi NCR',
    'Manesar & Gurugram',
    'Noida & Greater Noida',
    'Faridabad',
    'Mumbai',
    'Pune',
    'Bengaluru',
    'Chennai',
    'Hyderabad',
    'Ahmedabad',
    'Jaipur',
    'Chandigarh',
    'Lucknow',
    'Kanpur',
    'Indore',
    'Bhopal',
    'Kolkata',
    'Guwahati',
    'Nagpur',
    'Bhubaneswar',
    'Dehradun',
    'Ranchi',
  ],
};

export interface SendCvContactInput {
  candidateName?: string;
  phone?: string;
  city?: string;
  role?: string;
  industry?: string;
  experience?: string;
  notes?: string;
}

export interface ContactOverride {
  whatsappDigits?: string;
  email?: string;
}

export function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return SITE_CONFIG.primaryWhatsAppDigits;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function normalizeTelHref(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return SITE_CONFIG.primaryCallHref;
  if (digits.length === 10) return `tel:+91${digits}`;
  return `tel:+${digits}`;
}

export function buildWhatsAppUrl(
  message: string,
  digits = SITE_CONFIG.primaryWhatsAppDigits,
): string {
  return `https://wa.me/${normalizeWhatsAppDigits(digits)}?text=${encodeURIComponent(message)}`;
}

function buildSendCvSummaryLines(
  input: SendCvContactInput,
  channelLabel: 'WhatsApp chat' | 'email',
): string[] {
  const lines = [
    'Hello LDR Fleet Management Team,',
    'I would like to send my CV/Resume for career opportunities.',
  ];

  if (input.role) {
    lines.push(`Target Role / Trade: ${input.role}`);
  }
  if (input.industry) {
    lines.push(`Industry / Sector: ${input.industry}`);
  }
  if (input.candidateName) {
    lines.push(`Candidate Name: ${input.candidateName}`);
  }
  if (input.phone) {
    lines.push(`Contact Number: ${input.phone}`);
  }
  if (input.city) {
    lines.push(`Current / Preferred City: ${input.city}`);
  }
  if (input.experience) {
    lines.push(`Total Experience: ${input.experience}`);
  }
  if (input.notes) {
    lines.push(`Additional Note: ${input.notes}`);
  }

  lines.push('');
  lines.push(
    channelLabel === 'WhatsApp chat'
      ? 'I am attaching and sending my CV/Resume directly in this WhatsApp chat. Please guide me on next steps.'
      : 'I have attached my CV/Resume to this email. Please review my profile and guide me on suitable openings.',
  );

  return lines;
}

export function buildSendCvWhatsAppUrl(
  input: SendCvContactInput = {},
  contact?: ContactOverride,
): string {
  return buildWhatsAppUrl(
    buildSendCvSummaryLines(input, 'WhatsApp chat').join('\n'),
    contact?.whatsappDigits ?? SITE_CONFIG.primaryWhatsAppDigits,
  );
}

export function buildSendCvMailtoUrl(
  input: SendCvContactInput = {},
  contact?: ContactOverride,
): string {
  const targetEmail = contact?.email?.trim() || SITE_CONFIG.email;
  const subjectParts = ['CV / Resume Submission'];
  if (input.role) subjectParts.push(input.role);
  if (input.candidateName) subjectParts.push(input.candidateName);
  else if (input.city) subjectParts.push(input.city);
  subjectParts.push(SITE_CONFIG.companyName);

  const subject = subjectParts.join(' — ');
  const body = buildSendCvSummaryLines(input, 'email').join('\n');

  return `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildSendCvGmailUrl(
  input: SendCvContactInput = {},
  contact?: ContactOverride,
): string {
  const targetEmail = contact?.email?.trim() || SITE_CONFIG.email;
  const subjectParts = ['CV / Resume Submission'];
  if (input.role) subjectParts.push(input.role);
  if (input.candidateName) subjectParts.push(input.candidateName);
  else if (input.city) subjectParts.push(input.city);
  subjectParts.push(SITE_CONFIG.companyName);

  const subject = subjectParts.join(' — ');
  const body = buildSendCvSummaryLines(input, 'email').join('\n');

  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    targetEmail,
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export interface EmployerWhatsAppInput {
  companyName?: string;
  contactName?: string;
  phone?: string;
  city?: string;
  sector?: string;
  headcount?: string;
  requirement?: string;
}

export function buildEmployerWhatsAppUrl(
  input: EmployerWhatsAppInput = {},
  contact?: ContactOverride,
): string {
  const lines = [
    'Hello LDR Fleet Management Recruitment Desk,',
    'We are looking to hire / source workforce for our organization.',
  ];

  if (input.companyName) lines.push(`Organization: ${input.companyName}`);
  if (input.contactName) lines.push(`Contact Person: ${input.contactName}`);
  if (input.phone) lines.push(`Phone Number: ${input.phone}`);
  if (input.city) lines.push(`Work Location: ${input.city}`);
  if (input.sector) lines.push(`Industry Sector: ${input.sector}`);
  if (input.headcount) lines.push(`Estimated Positions: ${input.headcount}`);
  if (input.requirement) lines.push(`Role Details: ${input.requirement}`);

  lines.push('');
  lines.push('Please connect with us to discuss staffing requirements.');

  return buildWhatsAppUrl(
    lines.join('\n'),
    contact?.whatsappDigits ?? SITE_CONFIG.primaryWhatsAppDigits,
  );
}

export function buildEmployerMailtoUrl(
  input: EmployerWhatsAppInput = {},
  contact?: ContactOverride,
): string {
  const targetEmail = contact?.email?.trim() || SITE_CONFIG.email;
  const subject = `Workforce Staffing Mandate — ${
    input.companyName || 'Corporate Inquiry'
  } | ${SITE_CONFIG.companyName}`;
  const lines = [
    'Hello LDR Fleet Management Corporate Desk,',
    'We would like to discuss workforce sourcing / staffing requirements for our organization.',
  ];
  if (input.companyName) lines.push(`Organization: ${input.companyName}`);
  if (input.contactName) lines.push(`Contact Person: ${input.contactName}`);
  if (input.phone) lines.push(`Phone Number: ${input.phone}`);
  if (input.city) lines.push(`Work Location: ${input.city}`);
  if (input.sector) lines.push(`Industry Sector: ${input.sector}`);
  if (input.headcount) lines.push(`Estimated Positions: ${input.headcount}`);
  if (input.requirement) lines.push(`Role Details: ${input.requirement}`);
  lines.push('');
  lines.push('Please connect with us at your earliest convenience.');

  return `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    lines.join('\n'),
  )}`;
}

export function buildGeneralWhatsAppUrl(
  topic?: string,
  contact?: ContactOverride,
): string {
  const msg = topic
    ? `Hello LDR Fleet Management Team, I would like to inquire regarding ${topic}. Please share details.`
    : 'Hello LDR Fleet Management Team, I would like to connect regarding recruitment services and career opportunities.';
  return buildWhatsAppUrl(
    msg,
    contact?.whatsappDigits ?? SITE_CONFIG.primaryWhatsAppDigits,
  );
}

export function isNonBlank(value: string, minLength = 2): boolean {
  return value.trim().length >= minLength;
}

export function hasValidPhoneDigits(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}
