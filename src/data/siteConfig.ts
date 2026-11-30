export interface PhoneLine {
  label: string;
  raw: string;
  display: string;
  telHref: string;
  waHref: string;
}

export const OWNER_PHONE_LAST10 = '9810497750';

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
    'Looking for a job? Connect directly with our recruitment desk via WhatsApp or Email and align with trusted employers across logistics, manufacturing, retail, and diverse partner industries.',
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
  // Direct hiring & public support lines ONLY (Owner personal number is strictly excluded)
  phones: [
    {
      label: 'Primary Recruitment, Calling & WhatsApp CV Desk',
      raw: '9319873780',
      display: '+91 93198 73780',
      telHref: 'tel:+919319873780',
      waHref: 'https://wa.me/919319873780',
    },
  ] as PhoneLine[],
  // Owner / Proprietor Info ONLY (never exposed in hiring, job posts, CV desks, or direct contact)
  ownerInfo: {
    name: 'Ravi Kant',
    role: 'Proprietor / Owner',
    tradeName: 'L.D.R. Fleet Management',
    phoneRaw: '9810497750',
    phoneDisplay: '+91 98104 97750',
    phoneHref: 'tel:+919810497750',
    note: 'Strictly for statutory proprietorship verification & owner-level escalation only. For all job inquiries, CV submissions, and recruitment support, please contact +91 93198 73780.',
  },
  offices: {
    headOffice: {
      badge: 'Registered Head Office — North Delhi',
      title: 'North Delhi Registered Head Office',
      address:
        'Ground Floor, Shop No. 3, Plot No. 34, Khasra No. 6/10, Gali No. 14, Tomar Colony, West Sant Nagar, Near Shani Mandir, Burari, Delhi – 110084',
      cityQuery:
        'Gali No. 14, Tomar Colony, West Sant Nagar, Near Shani Mandir, Burari, Delhi 110084',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Gali%20No.%2014%2C%20Tomar%20Colony%2C%20West%20Sant%20Nagar%2C%20Near%20Shani%20Mandir%2C%20Burari%2C%20Delhi%20110084&t=&z=16&ie=UTF8&iwloc=&output=embed',
      googleMapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Gali%20No.%2014%2C%20Tomar%20Colony%2C%20West%20Sant%20Nagar%2C%20Near%20Shani%20Mandir%2C%20Burari%2C%20Delhi%20110084',
    },
    branchOffice: {
      badge: 'Branch Office',
      title: 'Manesar Branch Office (Gurugram)',
      address:
        'Kasan Road Near Gurgaon National Highway, Manesar – 122052, Gurugram (Haryana)',
      cityQuery:
        'Kasan Road, Near Gurgaon National Highway, IMT Manesar, Gurugram, Haryana 122052',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Kasan%20Road%2C%20IMT%20Manesar%2C%20Gurugram%2C%20Haryana%20122052&t=&z=15&ie=UTF8&iwloc=&output=embed',
      googleMapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Kasan%20Road%2C%20IMT%20Manesar%2C%20Gurugram%2C%20Haryana%20122052',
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
    'Official recruitment communication is handled strictly through LDR Fleet Management phone line (+91 93198 73780), email (ldrfleetmanagement@gmail.com), and website (ldrfleetmanagement.com). Do not pay unauthorized individuals claiming guaranteed job appointments.',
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

export function isOwnerPhoneNumber(phone: string | undefined | null): boolean {
  if (!phone) return false;
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10) return false;
  return digits.slice(-10) === OWNER_PHONE_LAST10 || digits.includes(OWNER_PHONE_LAST10);
}

export function stripOwnerNumberFromText(text: string): string {
  return text
    .replace(
      /(?:,\s*|\s*[|/•-]\s*)?(?:(?:\+|0{0,2})?91[\s.-]*)?(?:0[\s.-]*)?9[\s.-]*8[\s.-]*1[\s.-]*0[\s.-]*4[\s.-]*9[\s.-]*7[\s.-]*7[\s.-]*5[\s.-]*0(?:\s*,)?/g,
      '',
    )
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,|/•-]+|[\s,|/•-]+$/g, '')
    .trim();
}

export function sanitizeExternalUrl(url: string | undefined | null): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return '';
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) {
    return trimmed;
  }
  const normalized =
    !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) &&
    /^(?:www\.|maps\.app\.goo\.gl|goo\.gl\/maps|google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)/i.test(
      trimmed,
    )
      ? `https://${trimmed}`
      : trimmed;
  if (/^https?:\/\//i.test(normalized)) {
    return normalized;
  }
  return '';
}

export function resolveGoogleMapsUrls(
  inputUrlOrQuery: string,
  fallbackAddress: string,
): { embedUrl: string; directUrl: string } {
  const rawInput = inputUrlOrQuery.trim();
  const fallback = fallbackAddress.trim() || SITE_CONFIG.offices.headOffice.cityQuery;

  // Support pasting full <iframe src="..."> snippet from Google Maps Share -> Embed
  let cleaned = rawInput;
  const iframeSrcMatch = rawInput.match(/src=["']([^"']+)["']/i);
  if (iframeSrcMatch?.[1]) {
    cleaned = iframeSrcMatch[1].trim();
  }
  cleaned = cleaned.replace(/&amp;/gi, '&');

  // Normalize bare Google Maps URLs pasted without protocol (e.g. "maps.app.goo.gl/...")
  if (
    !/^https?:\/\//i.test(cleaned) &&
    /^(?:www\.)?(?:maps\.app\.goo\.gl|goo\.gl\/maps|google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)/i.test(
      cleaned,
    )
  ) {
    cleaned = `https://${cleaned}`;
  }

  if (!cleaned) {
    const encoded = encodeURIComponent(fallback);
    return {
      embedUrl: `https://maps.google.com/maps?q=${encoded}&t=&z=16&ie=UTF8&iwloc=&output=embed`,
      directUrl: `https://www.google.com/maps/search/?api=1&query=${encoded}`,
    };
  }

  // Direct Google Maps embed URL
  if (
    /^https?:\/\/(www\.)?(?:google\.[a-z.]+|maps\.google\.[a-z.]+)\/maps\/embed/i.test(cleaned) ||
    (/^https?:\/\//i.test(cleaned) && /output=embed/i.test(cleaned))
  ) {
    const pbPinMatch = cleaned.match(/!2d(-?\d{1,3}(?:\.\d+)?)!3d(-?\d{1,2}(?:\.\d+)?)/);
    const pbAltMatch = cleaned.match(/!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/);
    const qMatch = cleaned.match(/[?&](?:q|query)=([^&]+)/i);
    let directUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallback)}`;
    if (pbPinMatch) {
      directUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${pbPinMatch[2]},${pbPinMatch[1]}`)}`;
    } else if (pbAltMatch) {
      directUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${pbAltMatch[1]},${pbAltMatch[2]}`)}`;
    } else if (qMatch?.[1]) {
      directUrl = `https://www.google.com/maps/search/?api=1&query=${qMatch[1]}`;
    }
    return {
      embedUrl: cleaned,
      directUrl,
    };
  }

  // Raw lat,lng coordinate pair e.g. "28.7456, 77.2012" (or "loc:28.7456, 77.2012")
  const coordOnlyMatch = cleaned.match(
    /^(?:loc:)?\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/i,
  );
  if (coordOnlyMatch) {
    const coords = `${coordOnlyMatch[1]},${coordOnlyMatch[2]}`;
    return {
      embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(coords)}&t=&z=16&ie=UTF8&iwloc=&output=embed`,
      directUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coords)}`,
    };
  }

  // Google Maps place/search URL (supports !3dlat!4dlng exact pin, @lat,lng, ll=, q=/query=/destination=)
  if (/^https?:\/\//i.test(cleaned)) {
    const pinCoordMatch = cleaned.match(/!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/);
    if (pinCoordMatch) {
      const coords = `${pinCoordMatch[1]},${pinCoordMatch[2]}`;
      return {
        embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(coords)}&t=&z=16&ie=UTF8&iwloc=&output=embed`,
        directUrl: cleaned,
      };
    }
    const atCoordMatch = cleaned.match(/@(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/);
    if (atCoordMatch) {
      const coords = `${atCoordMatch[1]},${atCoordMatch[2]}`;
      return {
        embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(coords)}&t=&z=16&ie=UTF8&iwloc=&output=embed`,
        directUrl: cleaned,
      };
    }
    const llMatch = cleaned.match(/[?&]ll=(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/i);
    if (llMatch) {
      const coords = `${llMatch[1]},${llMatch[2]}`;
      return {
        embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(coords)}&t=&z=16&ie=UTF8&iwloc=&output=embed`,
        directUrl: cleaned,
      };
    }
    const qMatch = cleaned.match(/[?&](?:q|query|destination)=(?:loc:)?([^&]+)/i);
    if (qMatch?.[1]) {
      return {
        embedUrl: `https://maps.google.com/maps?q=${qMatch[1]}&t=&z=16&ie=UTF8&iwloc=&output=embed`,
        directUrl: cleaned,
      };
    }
    // Fallback for shortened maps.app.goo.gl links: embed fallback address, link direct URL
    const encodedFallback = encodeURIComponent(fallback);
    return {
      embedUrl: `https://maps.google.com/maps?q=${encodedFallback}&t=&z=16&ie=UTF8&iwloc=&output=embed`,
      directUrl: cleaned,
    };
  }

  const encoded = encodeURIComponent(cleaned);
  return {
    embedUrl: `https://maps.google.com/maps?q=${encoded}&t=&z=16&ie=UTF8&iwloc=&output=embed`,
    directUrl: `https://www.google.com/maps/search/?api=1&query=${encoded}`,
  };
}

export function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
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
