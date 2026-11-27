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
  tagline:
    'Connecting Talent with Opportunities. Supporting Businesses with the Right Workforce.',
  strongerWorkforceBanner: {
    title: "Let's Build a Stronger Workforce",
    subtitle: 'Your growth. Our commitment. Connecting people with opportunity.',
  },
  year: '2026',
  email: 'ldrfleetmanagement@gmail.com',
  websiteDisplay: 'ldrfleetmanagement.com',
  websiteUrl: 'https://ldrfleetmanagement.com',
  primaryWhatsAppDigits: '918955963097',
  primaryCallDisplay: '+91 89559 63097',
  primaryCallHref: 'tel:+918955963097',
  phones: [
    {
      label: 'Primary Recruitment & CV Desk',
      raw: '8955963097',
      display: '+91 89559 63097',
      telHref: 'tel:+918955963097',
      waHref: 'https://wa.me/918955963097',
    },
    {
      label: 'Employer & Corporate Desk',
      raw: '9810497750',
      display: '+91 98104 97750',
      telHref: 'tel:+919810497750',
      waHref: 'https://wa.me/919810497750',
    },
    {
      label: 'Candidate Coordination Helpline',
      raw: '9560785613',
      display: '+91 95607 85613',
      telHref: 'tel:+919560785613',
      waHref: 'https://wa.me/919560785613',
    },
  ] as PhoneLine[],
  offices: {
    headOffice: {
      badge: 'Head Office — North Delhi',
      title: 'North Delhi Head Office',
      address:
        'Shop No. 3, Khasra No. 6/10, Gali No. 14, Tomar Colony, Near Shani Mandir, Burari, Delhi – 110084',
      cityQuery: 'Tomar Colony Burari Delhi 110084',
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
  govDisclaimer:
    'Government recruitment is conducted by the relevant authorities. No appointment or selection is guaranteed.',
  antiFraudShortNotice:
    'Official communication is handled strictly through LDR Fleet Management phone lines (8955963097, 9810497750, 9560785613), email (ldrfleetmanagement@gmail.com), and website (ldrfleetmanagement.com). Do not pay unauthorized individuals claiming guaranteed job appointments.',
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

export interface SendCvWhatsAppInput {
  candidateName?: string;
  phone?: string;
  city?: string;
  role?: string;
  industry?: string;
  experience?: string;
  jobId?: string;
  resumeFileName?: string;
  notes?: string;
}

export function buildWhatsAppUrl(
  message: string,
  digits = SITE_CONFIG.primaryWhatsAppDigits,
): string {
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildSendCvWhatsAppUrl(input: SendCvWhatsAppInput = {}): string {
  const lines = [
    'Hello LDR Fleet Management Team,',
    'I would like to send my CV/Resume for career opportunities.',
  ];

  if (input.role || input.jobId) {
    lines.push(
      `Target Position: ${input.role ?? 'General Opening'}${input.jobId ? ` (Ref: ${input.jobId})` : ''}`,
    );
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
  if (input.resumeFileName) {
    lines.push(`CV File Ready to Attach: ${input.resumeFileName}`);
  }
  if (input.notes) {
    lines.push(`Additional Note: ${input.notes}`);
  }

  lines.push('');
  lines.push(
    'I am attaching my PDF/DOCX CV file directly in this WhatsApp chat. Please guide me on next steps.',
  );

  return buildWhatsAppUrl(lines.join('\n'));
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

export function buildEmployerWhatsAppUrl(input: EmployerWhatsAppInput = {}): string {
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

  return buildWhatsAppUrl(lines.join('\n'));
}

export function buildGeneralWhatsAppUrl(topic?: string): string {
  const msg = topic
    ? `Hello LDR Fleet Management Team, I would like to inquire regarding ${topic}. Please share details.`
    : 'Hello LDR Fleet Management Team, I would like to connect regarding recruitment services and job opportunities.';
  return buildWhatsAppUrl(msg);
}

export function isNonBlank(value: string, minLength = 2): boolean {
  return value.trim().length >= minLength;
}

export function hasValidPhoneDigits(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}
