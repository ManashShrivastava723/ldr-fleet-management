export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  shortDesc: string;
  fullIntro: string;
  fullDetail: string;
  idealFor: string;
  deliverables: string[];
  iconName:
    | 'Briefcase'
    | 'MapPin'
    | 'Users'
    | 'Wrench'
    | 'Cpu'
    | 'Landmark'
    | 'ClipboardCheck'
    | 'FileCheck2';
}

export const SERVICES_LIST: ServiceItem[] = [
  {
    id: 'private-sector-recruitment',
    slug: 'private-sector-recruitment',
    title: 'Private-Sector Recruitment',
    shortDesc:
      'Recruitment opportunities across industries, job categories and experience levels.',
    fullIntro:
      'Our Private-Sector Recruitment division connects qualified candidates with corporate, industrial, commercial, and operational employers across India.',
    fullDetail:
      'From entry-level staff to experienced supervisors and department managers, we align candidate background, skill readiness, and location preferences with verified employer mandates so both businesses and applicants experience transparent hiring.',
    idealFor: 'Corporate offices, factories, logistics hubs, retail chains, and service enterprises',
    deliverables: [
      'Role profiling & requirement mapping',
      'Sector-matched candidate sourcing across experience levels',
      'Salary & shift expectation alignment',
      'Employer interview scheduling & feedback loops',
    ],
    iconName: 'Briefcase',
  },
  {
    id: 'national-recruitment-support',
    slug: 'national-recruitment-support',
    title: 'National Recruitment Support',
    shortDesc:
      'Candidate outreach and recruitment coordination across states and regions in India.',
    fullIntro:
      'LDR Fleet Management operates with nationwide reach from our North Delhi Head Office (Burari) and regional branch desks including Manesar (Gurugram), supporting multi-state hiring drives.',
    fullDetail:
      'Whether an employer is expanding into industrial corridors in Haryana, Maharashtra, Gujarat, Karnataka, Tamil Nadu, or Eastern India—or a candidate seeks verified roles across states—our multi-state coordination desk bridges regional talent pools smoothly.',
    idealFor: 'Multi-city employers, Pan-India operations, and relocating job seekers',
    deliverables: [
      'Multi-state candidate outreach & mobilization',
      'Regional coordinator support across major Indian corridors',
      'Location-preference matching for outstation deployments',
      'Centralized communication from requirement to onboarding',
    ],
    iconName: 'MapPin',
  },
  {
    id: 'bulk-manpower-recruitment',
    slug: 'bulk-manpower-recruitment',
    title: 'Bulk Manpower Recruitment',
    shortDesc:
      'Candidate sourcing and coordination for employers with larger workforce needs.',
    fullIntro:
      'Designed for manufacturing plants, warehousing hubs, construction contractors, fleet terminals, and seasonal commercial operations needing disciplined high-volume hiring.',
    fullDetail:
      'We organize targeted sourcing pipelines, structured batch screening, and scheduled interview batches so organizations meet ramp-up deadlines without sacrificing basic document readiness or role clarity.',
    idealFor: 'Factories, warehouses, infrastructure sites, e-commerce hubs, and large fleets',
    deliverables: [
      'Batch candidate sourcing for high-volume shifts',
      'Pre-screening by trade, shift availability & location',
      'Group interview & drive coordination',
      'Structured attendance & joining follow-ups',
    ],
    iconName: 'Users',
  },
  {
    id: 'skilled-semi-skilled-hiring',
    slug: 'skilled-semi-skilled-hiring',
    title: 'Skilled & Semi-Skilled Hiring',
    shortDesc:
      'Recruitment support for skilled, semi-skilled, entry-level and operational roles.',
    fullIntro:
      'Practical recruitment support covering technicians, machine operators, commercial fleet drivers, loaders, warehouse pickers, maintenance helpers, hospitality staff, and field executives.',
    fullDetail:
      'We review hands-on work history, trade familiarity, safety orientation, and valid licenses/certifications where required, helping operational leaders deploy dependable frontline personnel.',
    idealFor: 'Fleet operations, production floors, workshops, construction & facility teams',
    deliverables: [
      'Trade, license & shift readiness screening',
      'Skilled, semi-skilled & helper tier segregation',
      'Practical trade assessment coordination',
      'Clear communication of work site conditions & shift duties',
    ],
    iconName: 'Wrench',
  },
  {
    id: 'technical-professional-hiring',
    slug: 'technical-professional-hiring',
    title: 'Technical & Professional Hiring',
    shortDesc:
      'Support for technical, office, administrative, management and specialist positions.',
    fullIntro:
      'Dedicated sourcing for engineers, IT specialists, accountants, HR coordinators, office administrators, dispatch controllers, quality assurance personnel, and middle-to-senior managers.',
    fullDetail:
      'Our specialists verify educational qualifications, software or domain proficiencies, managerial track records, and notice periods to deliver thoroughly evaluated shortlists for key business functions.',
    idealFor: 'Engineering, IT, finance, HR, sales leadership, and administrative teams',
    deliverables: [
      'Qualification & technical domain evaluation',
      'Structured CV shortlisting for office & specialist cadres',
      'Multi-round interview & technical panel coordination',
      'Offer discussion & joining timeline management',
    ],
    iconName: 'Cpu',
  },
  {
    id: 'government-sector-opportunity-info',
    slug: 'government-sector-opportunity-info',
    title: 'Government-Sector Opportunity Info',
    shortDesc:
      'Information and candidate assistance for selected vacancies, based on official notices and eligibility.',
    fullIntro:
      'We share structured awareness, official notification guidance, eligibility clarity, and application procedure assistance for selected government-sector job opportunities across India.',
    fullDetail:
      'All government recruitment processes are conducted strictly by the respective official authorities and commissions based on merit, examinations, and official selection rules. LDR Fleet Management provides informational guidance only and does not guarantee any government appointment or selection.',
    idealFor: 'Aspirants seeking clear updates on official public-sector notifications & eligibility',
    deliverables: [
      'Official notification summary & date tracking',
      'Age, qualification & eligibility checklist awareness',
      'Document readiness & form procedure information',
      'Strict adherence to official recruitment disclaimers',
    ],
    iconName: 'Landmark',
  },
  {
    id: 'screening-interview-coordination',
    slug: 'screening-interview-coordination',
    title: 'Screening & Interview Coordination',
    shortDesc:
      'Shortlisting, interview coordination and assessment support as required.',
    fullIntro:
      'Saving employer time through rigorous pre-interview validation, personal screening discussions, and coordinated trade or competency tests.',
    fullDetail:
      'Every candidate profile passes through eligibility verification, communication clarity checks, and direct schedule confirmation before reaching the hiring team, minimizing interview no-shows and mismatch risk.',
    idealFor: 'Employers seeking pre-vetted, interview-ready candidate pipelines',
    deliverables: [
      'Preliminary personal & telephonic screening',
      'Role specialization & eligibility validation',
      'Competency & practical trade test coordination',
      'Timely interview reminders & status tracking',
    ],
    iconName: 'ClipboardCheck',
  },
  {
    id: 'documentation-joining-support',
    slug: 'documentation-joining-support',
    title: 'Documentation & Joining Support',
    shortDesc:
      'Candidate communication and coordination through relevant recruitment and joining stages.',
    fullIntro:
      'Bridging the critical gap between candidate selection and Day-1 reporting through clear document checklists and structured pre-joining engagement.',
    fullDetail:
      'We coordinate resume verification, educational and experience certificate checklists, basic identity verification readiness, and onboarding communication so selected candidates transition smoothly into active roles.',
    idealFor: 'Selected candidates and HR onboarding teams completing pre-joining formalities',
    deliverables: [
      'Resume, certificate & employment document review',
      'Joining date, reporting location & shift orientation clarity',
      'Pre-joining dropout prevention follow-ups',
      'Post-joining coordination as required by client mandate',
    ],
    iconName: 'FileCheck2',
  },
];
