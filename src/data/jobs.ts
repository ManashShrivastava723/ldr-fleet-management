export interface JobOpening {
  id: string;
  slug: string;
  title: string;
  sectorLabel: string;
  industrySlug: string;
  companyDisplay: string;
  jobType: 'Full Time' | 'Shift / Operations' | 'Contract / Project' | 'Advisory Info';
  city: string;
  state: string;
  experience: string;
  vacancies: string;
  salaryRange: string;
  eligibilityType: string;
  isNew: boolean;
  shortSummary: string;
  overview: string;
  responsibilities: string[];
  requirements: string[];
}

export const JOB_OPENINGS: JobOpening[] = [
  {
    id: 'LDR-101',
    slug: 'fleet-operations-supervisor-manesar-gurugram',
    title: 'Fleet Operations Supervisor',
    sectorLabel: 'Transportation & Logistics',
    industrySlug: 'transportation-logistics',
    companyDisplay: 'LDR Fleet Client Mandate',
    jobType: 'Full Time',
    city: 'Manesar, Gurugram',
    state: 'Haryana',
    experience: '2–5 Years',
    vacancies: '04',
    salaryRange: '₹24,000 – ₹34,000 / Month',
    eligibilityType: 'Graduate / Logistics Diploma',
    isNew: true,
    shortSummary:
      'Coordinating daily vehicle dispatch, GPS route monitoring, driver attendance, and trip documentation in IMT Manesar.',
    overview:
      'Seeking an experienced Fleet Operations Supervisor for an established commercial logistics and industrial transport partner operating along NH-48 Manesar–Gurugram corridor.',
    responsibilities: [
      'Manage daily vehicle placement, route scheduling, and on-time dispatch checklists.',
      'Monitor GPS tracking logs, trip sheets, fuel reconciliation, and driver attendance.',
      'Coordinate preventive maintenance schedules with workshop teams.',
      'Maintain clear communication with plant dispatch teams and corporate clients.',
    ],
    requirements: [
      '2–5 years of experience in fleet supervision, transport dispatch, or hub operations.',
      'Proficiency in MS Excel, trip reporting, and GPS tracking portals.',
      'Strong coordination skills with commercial drivers and warehouse gates.',
      'Willingness to work in rotational operational shifts at IMT Manesar.',
    ],
  },
  {
    id: 'LDR-102',
    slug: 'commercial-heavy-vehicle-driver-delhi-ncr',
    title: 'Commercial Heavy Vehicle Driver (HMV / LMV)',
    sectorLabel: 'Transportation & Logistics',
    industrySlug: 'transportation-logistics',
    companyDisplay: 'LDR Fleet Client Mandate',
    jobType: 'Shift / Operations',
    city: 'Delhi NCR (Burari & Manesar)',
    state: 'Delhi / Haryana',
    experience: '3–8 Years',
    vacancies: '15',
    salaryRange: '₹20,000 – ₹28,000 + Trip Allowance',
    eligibilityType: 'Valid Commercial DL + KYC',
    isNew: true,
    shortSummary:
      'Verified HMV and LMV commercial drivers required for scheduled NCR & inter-state freight and corporate fleet movement.',
    overview:
      'Multiple openings for disciplined commercial drivers across North Delhi (Burari Hub) and Manesar–Gurugram freight routes with verified fleet partners.',
    responsibilities: [
      'Operate commercial vehicles safely along assigned Delhi NCR and regional highway routes.',
      'Complete pre-trip vehicle safety inspections and maintain accurate logbooks.',
      'Ensure timely loading/unloading coordination and POD handover.',
      'Follow all traffic regulations, highway safety protocols, and cargo care norms.',
    ],
    requirements: [
      'Valid Commercial LMV or HMV Driving License with clean driving history.',
      'Minimum 3 years of commercial transport or corporate fleet driving experience.',
      'Complete KYC documentation (Aadhaar, PAN, License verification).',
      'Familiarity with Delhi NCR industrial zones and highway logistics corridors.',
    ],
  },
  {
    id: 'LDR-103',
    slug: 'warehouse-shift-incharge-manesar-faridabad',
    title: 'Warehouse Shift Incharge & Inventory Executive',
    sectorLabel: 'Warehousing & Supply Chain',
    industrySlug: 'warehousing-supply-chain',
    companyDisplay: 'LDR Fleet Client Mandate',
    jobType: 'Full Time',
    city: 'Manesar & Faridabad',
    state: 'Haryana',
    experience: '2–6 Years',
    vacancies: '05',
    salaryRange: '₹22,000 – ₹32,000 / Month',
    eligibilityType: 'Graduate + WMS / Excel',
    isNew: true,
    shortSummary:
      'Manage inbound GRN, bin allocation, picker/packer shift productivity, and dispatch reconciliation in 3PL hubs.',
    overview:
      'Leading warehousing & supply chain client requires dedicated shift leads to oversee fast-moving FMCG and auto-component inventory operations.',
    responsibilities: [
      'Supervise inbound unloading, GRN entry, put-away, picking, and dispatch loading.',
      'Coordinate shift manpower allocation across loaders, scanners, and forklift operators.',
      'Ensure 100% barcode/WMS accuracy and daily cycle-count audits.',
      'Maintain warehouse safety, housekeeping, and gate-pass compliance.',
    ],
    requirements: [
      '2–6 years in 3PL warehousing, e-commerce fulfillment, or factory stores.',
      'Hands-on knowledge of WMS systems, barcode scanners, and Excel reporting.',
      'Ability to lead teams of 15–30 warehouse associates per shift.',
    ],
  },
  {
    id: 'LDR-104',
    slug: 'plant-head-machining-automotive-faridabad',
    title: 'Plant Head / Production Manager (Machining Line)',
    sectorLabel: 'Automotive & Engineering',
    industrySlug: 'automotive-engineering',
    companyDisplay: 'LDR Fleet Client Mandate',
    jobType: 'Full Time',
    city: 'Faridabad',
    state: 'Haryana',
    experience: '8–15 Years',
    vacancies: '01',
    salaryRange: '₹65,000 – ₹95,000 / Month',
    eligibilityType: 'B.Tech / Diploma Mechanical',
    isNew: true,
    shortSummary:
      'Senior leadership opportunity managing CNC/VMC machining lines, OEE targets, quality standards, and plant workforce.',
    overview:
      'Urgent leadership requirement for an automotive precision components manufacturing unit in Faridabad industrial estate.',
    responsibilities: [
      'Lead end-to-end plant production planning, CNC/VMC cell productivity, and delivery targets.',
      'Drive quality control (IATF/ISO compliance), rejection reduction, and tool life optimization.',
      'Manage department heads across maintenance, QA/QC, stores, and shop-floor shifts.',
      'Coordinate manpower planning and skill matrix upgrades with HR.',
    ],
    requirements: [
      'B.Tech / Diploma in Mechanical or Production Engineering with 8–15 years experience.',
      'Proven leadership in automotive tier-1/tier-2 machining environments.',
      'Strong command of Lean Manufacturing, 5S, Kaizen, and shop-floor P&L control.',
    ],
  },
  {
    id: 'LDR-105',
    slug: 'electrical-mechanical-maintenance-engineer-manesar',
    title: 'Electrical & Mechanical Maintenance Engineer',
    sectorLabel: 'Manufacturing & Industrial Production',
    industrySlug: 'manufacturing-industrial-production',
    companyDisplay: 'LDR Fleet Client Mandate',
    jobType: 'Full Time',
    city: 'IMT Manesar',
    state: 'Haryana',
    experience: '3–7 Years',
    vacancies: '03',
    salaryRange: '₹28,000 – ₹45,000 / Month',
    eligibilityType: 'B.Tech / Diploma Electrical or Mechanical',
    isNew: true,
    shortSummary:
      'Preventive and breakdown maintenance of CNC machinery, DG sets, panels, compressors, and plant utilities.',
    overview:
      'Industrial production facility in IMT Manesar requires maintenance engineers capable of minimizing machine downtime across shifts.',
    responsibilities: [
      'Execute preventive, predictive, and breakdown maintenance across production lines.',
      'Troubleshoot PLC panels, motors, hydraulics, pneumatics, and utility compressors.',
      'Maintain spare-parts inventory logs and MTTR/MTBF reliability reports.',
      'Enforce lockout/tagout (LOTO) and electrical safety protocols.',
    ],
    requirements: [
      'Diploma or Degree in Electrical / Mechanical Engineering.',
      '3–7 years hands-on plant maintenance experience in manufacturing.',
      'Sound knowledge of industrial switchgear, PLC basics, and utility management.',
    ],
  },
  {
    id: 'LDR-106',
    slug: 'account-executive-gst-tally-north-delhi',
    title: 'Account & Finance Executive (Tally / GST)',
    sectorLabel: 'Banking & Financial Services',
    industrySlug: 'banking-financial-services',
    companyDisplay: 'LDR Fleet Client Mandate',
    jobType: 'Full Time',
    city: 'North Delhi (Burari / Rohini)',
    state: 'Delhi',
    experience: '2–6 Years',
    vacancies: '03',
    salaryRange: '₹20,000 – ₹32,000 / Month',
    eligibilityType: 'B.Com / M.Com + Tally Prime',
    isNew: true,
    shortSummary:
      'Handle day-to-day Tally entries, GST reconciliation, vendor billing, TDS records, and bank statements.',
    overview:
      'Corporate office requirement in North Delhi for a meticulous Accounts Executive managing transport, trading, and service billing.',
    responsibilities: [
      'Maintain daily vouchers, purchase/sales invoices, and ledger reconciliations in Tally Prime.',
      'Prepare GSTR-1, GSTR-3B working sheets, e-way bills, and TDS data.',
      'Track client receivables, vendor payables, and monthly bank reconciliations.',
      'Coordinate audit documentation with Chartered Accountants.',
    ],
    requirements: [
      'B.Com / M.Com graduate with 2–6 years in commercial or logistics accounting.',
      'Strong working expertise in Tally Prime, GST portals, and MS Excel.',
      'High accuracy with billing registers and statutory timelines.',
    ],
  },
  {
    id: 'LDR-107',
    slug: 'computer-operator-back-office-delhi-ncr',
    title: 'Computer Operator & Back-Office Coordinator',
    sectorLabel: 'IT & Software',
    industrySlug: 'it-software',
    companyDisplay: 'LDR Fleet Client Mandate',
    jobType: 'Full Time',
    city: 'Delhi & Noida',
    state: 'Delhi NCR',
    experience: '1–4 Years',
    vacancies: '06',
    salaryRange: '₹16,000 – ₹24,000 / Month',
    eligibilityType: 'Graduate / 12th + Computer Proficiency',
    isNew: false,
    shortSummary:
      'Data entry, MIS reporting, candidate/client documentation tracking, and daily office email coordination.',
    overview:
      'Immediate opportunities for reliable computer operators and MIS coordinators across administrative desks in Delhi and Noida.',
    responsibilities: [
      'Update daily MIS trackers, attendance logs, and client dispatch registers.',
      'Verify scanned onboarding documents, certificates, and digital records.',
      'Draft routine office emails and coordinate phone follow-ups with branch offices.',
    ],
    requirements: [
      'Fast, accurate typing speed with solid MS Office (Excel, Word) command.',
      '1–4 years in back-office, data operations, or HR/admin coordination.',
      'Organized communication and time-management habits.',
    ],
  },
  {
    id: 'LDR-108',
    slug: 'site-civil-engineer-infrastructure-pune-ncr',
    title: 'Site Civil Engineer & Quantity Supervisor',
    sectorLabel: 'Construction & Infrastructure',
    industrySlug: 'construction-infrastructure',
    companyDisplay: 'LDR Fleet Client Mandate',
    jobType: 'Contract / Project',
    city: 'Pune & Gurugram',
    state: 'Maharashtra / Haryana',
    experience: '3–7 Years',
    vacancies: '04',
    salaryRange: '₹28,000 – ₹42,000 / Month',
    eligibilityType: 'B.Tech / Diploma Civil',
    isNew: false,
    shortSummary:
      'Site execution, BBS verification, contractor billing, quality checks, and daily site manpower coordination.',
    overview:
      'Infrastructure contractor looking for civil engineers to oversee commercial warehouse and highway structural execution.',
    responsibilities: [
      'Supervise daily civil construction, concreting, shuttering, and finishing milestones.',
      'Verify site drawings, BOQ measurements, and subcontractor daily progress.',
      'Coordinate skilled tradesmen (masons, bar benders, carpenters) and safety compliance.',
    ],
    requirements: [
      'Diploma or B.Tech in Civil Engineering.',
      '3–7 years in industrial sheds, commercial buildings, or infrastructure.',
      'Proficiency in AutoCAD reading and site measurement books.',
    ],
  },
  {
    id: 'LDR-109',
    slug: 'hospital-front-office-admin-delhi',
    title: 'Hospital Front-Office & TPA Coordinator',
    sectorLabel: 'Healthcare & Hospitals',
    industrySlug: 'healthcare-hospitals',
    companyDisplay: 'LDR Fleet Client Mandate',
    jobType: 'Full Time',
    city: 'Delhi & Gurugram',
    state: 'Delhi NCR',
    experience: '1–5 Years',
    vacancies: '04',
    salaryRange: '₹18,000 – ₹28,000 / Month',
    eligibilityType: 'Graduate + Hospital Admin Exp',
    isNew: false,
    shortSummary:
      'Manage patient reception, appointment scheduling, OPD billing, and insurance/TPA desk coordination.',
    overview:
      'Reputed multi-specialty clinic and hospital network hiring courteous patient-care and TPA billing coordinators.',
    responsibilities: [
      'Welcome OPD/IPD patients and manage registration records smoothly.',
      'Coordinate insurance pre-authorization, TPA file submission, and discharge billing.',
      'Maintain doctor consultation schedules and patient communication updates.',
    ],
    requirements: [
      'Graduate with 1–5 years in hospital front-office or TPA operations.',
      'Polite verbal communication in Hindi & English.',
      'Basic familiarity with HMS software and cashless claim workflows.',
    ],
  },
  {
    id: 'LDR-110',
    slug: 'retail-b2b-sales-field-executive-pan-india',
    title: 'B2B & Retail Field Sales Executive',
    sectorLabel: 'Retail, Sales & Marketing',
    industrySlug: 'retail-sales-marketing',
    companyDisplay: 'LDR Fleet Client Mandate',
    jobType: 'Full Time',
    city: 'Mumbai, Bengaluru & Jaipur',
    state: 'Pan-India',
    experience: '1–5 Years',
    vacancies: '10',
    salaryRange: '₹20,000 – ₹30,000 + Incentives',
    eligibilityType: 'Graduate / Field Sales Ready',
    isNew: false,
    shortSummary:
      'Territory market coverage, distributor onboarding, store merchandising, and monthly sales target execution.',
    overview:
      'Multi-city openings across retail and FMCG distribution brands for proactive field sales executives.',
    responsibilities: [
      'Visit retail outlets and channel distributors across assigned territory beats.',
      'Achieve monthly secondary sales targets and expand new dealer accounts.',
      'Track market feedback, competitor visibility, and collection follow-ups.',
    ],
    requirements: [
      '1–5 years in FMCG, retail, B2B logistics, or consumer goods field sales.',
      'Two-wheeler with valid license preferred for field beats.',
      'Strong negotiation and local market knowledge.',
    ],
  },
  {
    id: 'LDR-111',
    slug: 'hotel-housekeeping-facility-supervisor-jaipur-delhi',
    title: 'Hospitality & Corporate Facility Supervisor',
    sectorLabel: 'Hospitality & Hotels',
    industrySlug: 'hospitality-hotels',
    companyDisplay: 'LDR Fleet Client Mandate',
    jobType: 'Full Time',
    city: 'Jaipur & Delhi NCR',
    state: 'Rajasthan / Delhi',
    experience: '2–5 Years',
    vacancies: '04',
    salaryRange: '₹19,000 – ₹27,000 / Month',
    eligibilityType: 'Hotel Management / Facility Exp',
    isNew: false,
    shortSummary:
      'Oversee guest housekeeping standards, corporate campus hygiene, staff rostering, and vendor checklists.',
    overview:
      'Hospitality and corporate facility management partners hiring dependable supervisors for hotels and business parks.',
    responsibilities: [
      'Supervise shift teams across rooms, lobbies, cafeterias, and corporate blocks.',
      'Inspect cleanliness, linen inventory, and sanitization equipment checklists.',
      'Conduct morning staff briefings and coordinate maintenance requests.',
    ],
    requirements: [
      '2+ years in hotel housekeeping or commercial facility supervision.',
      'High standards of grooming, staff discipline, and guest service.',
    ],
  },
  {
    id: 'LDR-112',
    slug: 'govt-sector-vacancy-information-awareness-desk',
    title: 'Selected Government-Sector Job Info & Eligibility Desk',
    sectorLabel: 'Government-Sector Opportunity Info',
    industrySlug: 'education-academic-institutions',
    companyDisplay: 'Official Vacancy Information Desk',
    jobType: 'Advisory Info',
    city: 'Pan-India (Online & Office Support)',
    state: 'All States',
    experience: '10th / 12th / ITI / Graduate',
    vacancies: 'Per Official Notice',
    salaryRange: 'As per Official Authority Pay Scale',
    eligibilityType: 'Subject to Official Eligibility Criteria',
    isNew: true,
    shortSummary:
      'Awareness & document readiness assistance for selected central/state PSU & railway/transport notifications. No appointment guaranteed.',
    overview:
      'LDR Fleet Management provides informational updates and documentation guidance for selected publicly notified government-sector opportunities. Note: All government recruitment is conducted strictly by the respective official authorities; no appointment or selection is guaranteed.',
    responsibilities: [
      'Review official recruitment notification dates, age limits, and reservation norms.',
      'Prepare verified educational certificates, photos, and eligibility checklists.',
      'Track examination schedules and official portal updates accurately.',
    ],
    requirements: [
      'Must meet every eligibility criterion specified in the relevant official authority notice.',
      'Candidates understand that selection depends solely on official examination/merit conducted by government authorities.',
    ],
  },
];
