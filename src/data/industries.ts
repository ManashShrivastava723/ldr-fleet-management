export interface IndustryItem {
  id: string;
  slug: string;
  name: string;
  shortTag: string;
  overview: string;
  workforceApproach: string;
  keyRoles: string[];
  typicalLevels: string;
  locations: string;
}

export const INDUSTRIES_LIST: IndustryItem[] = [
  {
    id: 'manufacturing-industrial-production',
    slug: 'manufacturing-industrial-production',
    name: 'Manufacturing & Industrial Production',
    shortTag: 'Plant Operations, Production Lines & Quality Control',
    overview:
      'We support manufacturing plants, machining units, and industrial production lines across Delhi NCR, Manesar, Faridabad, Pune, Chennai, and pan-India industrial belts with dependable technical and shop-floor talent.',
    workforceApproach:
      'Candidates are screened for shift readiness, machine operation safety, production discipline, and applicable ITI/diploma/degree credentials before interview scheduling.',
    keyRoles: [
      'Plant Head & Production Supervisor',
      'CNC / VMC / Machine Operator',
      'Quality Control (QA/QC) Inspector',
      'Industrial Maintenance Technician',
      'Assembly Line & Packing Staff',
    ],
    typicalLevels: 'Operators, Skilled Technicians, Supervisors & Plant Managers',
    locations: 'Manesar, Bawal, Faridabad, Noida, Pune, Ahmedabad, Chennai',
  },
  {
    id: 'oil-gas-energy',
    slug: 'oil-gas-energy',
    name: 'Oil, Gas & Energy',
    shortTag: 'Power Generation, Solar, Pipeline & Utility Operations',
    overview:
      'Providing technical, safety, utility, and operational staffing support for energy projects, fuel distribution fleets, solar installations, and industrial utility facilities.',
    workforceApproach:
      'Strict focus on safety awareness, electrical/mechanical trade certifications, statutory compliance readiness, and field adaptability.',
    keyRoles: [
      'Electrical & Mechanical Maintenance Engineer',
      'Safety Officer (HSE)',
      'Utility & Boiler Operator',
      'Solar Site Technician',
      'Tanker Fleet & Depot Coordinator',
    ],
    typicalLevels: 'Certified Technicians, Site Engineers & HSE Leads',
    locations: 'Gujarat, Haryana, Rajasthan, Maharashtra, Odisha, Assam',
  },
  {
    id: 'construction-infrastructure',
    slug: 'construction-infrastructure',
    name: 'Construction & Infrastructure',
    shortTag: 'Civil Engineering, Highways, EPC & Site Manpower',
    overview:
      'Supporting civil contractors, EPC firms, real estate developers, and infrastructure projects with both supervisory engineering professionals and bulk skilled trades.',
    workforceApproach:
      'We coordinate project-phase manpower deployment with site readiness verification, trade competency checks, and transparent project-location communication.',
    keyRoles: [
      'Site Civil Engineer & Project Coordinator',
      'Billing & Quantity Surveyor',
      'Site Supervisor & Foreman',
      'Heavy Equipment / Crane Operator',
      'Mason, Welder, Fitter & Electrical Crew',
    ],
    typicalLevels: 'Skilled Trades, Site Supervisors & Project Engineers',
    locations: 'Delhi NCR, Mumbai, Hyderabad, Bengaluru, Lucknow, Pan-India Sites',
  },
  {
    id: 'healthcare-hospitals',
    slug: 'healthcare-hospitals',
    name: 'Healthcare & Hospitals',
    shortTag: 'Hospitals, Clinics, Diagnostics & Support Staff',
    overview:
      'Connecting multi-specialty hospitals, diagnostic laboratories, clinics, and healthcare enterprises with compassionate clinical support, administrative, and facility personnel.',
    workforceApproach:
      'Careful review of medical/paramedical credentials, hygiene and patient-care orientation, and shift flexibility for 24x7 healthcare operations.',
    keyRoles: [
      'Hospital Administrator & Front Desk Executive',
      'Staff Nurse & Paramedical Assistant',
      'Lab & Pharmacy Technician',
      'Billing & TPA Coordinator',
      'Ward Attendant & Ambulance Fleet Driver',
    ],
    typicalLevels: 'Support Staff, Paramedics, Nursing & Hospital Administration',
    locations: 'Delhi NCR, Gurugram, Chandigarh, Jaipur, Mumbai, Bengaluru',
  },
  {
    id: 'it-software',
    slug: 'it-software',
    name: 'IT & Software',
    shortTag: 'Software Development, IT Support, QA & Back-Office Tech',
    overview:
      'Sourcing qualified software developers, system administrators, IT helpdesk engineers, MIS analysts, and digital operations staff for growing tech and corporate firms.',
    workforceApproach:
      'Technical profile verification covering stack proficiency, project portfolio review, communication assessment, and notice-period planning.',
    keyRoles: [
      'Full-Stack / Frontend Developer',
      'IT Support & Network Administrator',
      'QA Software Tester',
      'MIS & Data Operations Executive',
      'Computer Operator & CRM Specialist',
    ],
    typicalLevels: 'Junior Analysts, Engineers, Team Leads & IT Managers',
    locations: 'Gurugram, Noida, Bengaluru, Pune, Hyderabad, Chennai',
  },
  {
    id: 'banking-financial-services',
    slug: 'banking-financial-services',
    name: 'Banking & Financial Services',
    shortTag: 'Accounting, Corporate Finance, Audit & BFSI Operations',
    overview:
      'Matching corporate finance departments, NBFCs, insurance desks, and chartered enterprises with detail-oriented accounting, compliance, and client relationship professionals.',
    workforceApproach:
      'Verification of accounting software skills (Tally, ERP, Excel), statutory reporting familiarity, and background/document integrity.',
    keyRoles: [
      'Account & Finance Manager',
      'Account Executive (GST / TDS / Payroll)',
      'Back-Office Verification Executive',
      'Relationship & Loan Processing Officer',
      'Audit & Compliance Assistant',
    ],
    typicalLevels: 'Executives, Senior Accountants & Finance Managers',
    locations: 'Delhi, Gurugram, Mumbai, Ahmedabad, Kolkata, Jaipur',
  },
  {
    id: 'education-academic-institutions',
    slug: 'education-academic-institutions',
    name: 'Education & Academic Institutions',
    shortTag: 'Schools, Colleges, Training Centers & Campus Staff',
    overview:
      'Supporting schools, universities, vocational skill centers, and ed-tech organizations with academic, administrative, counselling, and campus transport teams.',
    workforceApproach:
      'Screening emphasizes academic background, subject clarity, student communication skills, and verified campus safety credentials.',
    keyRoles: [
      'Academic Coordinator & Counsellor',
      'Subject Teacher & Vocational Trainer',
      'Admissions & Front Office Executive',
      'Campus Admin & Lab Assistant',
      'School Transport & Fleet Coordinator',
    ],
    typicalLevels: 'Trainers, Teachers, Admin Officers & Transport Staff',
    locations: 'Delhi NCR, Haryana, UP, Rajasthan, Punjab & Pan-India',
  },
  {
    id: 'hospitality-hotels',
    slug: 'hospitality-hotels',
    name: 'Hospitality & Hotels',
    shortTag: 'Hotels, Corporate Guest Houses, F&B & Facility Teams',
    overview:
      'Providing polished front-of-house, food & beverage, kitchen, housekeeping, and guest-transport personnel to hotels, resorts, corporate cafeterias, and hospitality groups.',
    workforceApproach:
      'Personal interview evaluation focused on grooming, guest etiquette, rotational shift availability, and service responsiveness.',
    keyRoles: [
      'Front Office & Guest Relations Executive',
      'F&B Steward & Kitchen Commis / Chef',
      'Housekeeping Supervisor & Room Attendant',
      'Facility & Banquet Coordinator',
      'Guest Fleet Chauffeur & Valet Staff',
    ],
    typicalLevels: 'Associates, Supervisors & Duty Managers',
    locations: 'Delhi NCR, Gurugram, Jaipur, Goa, Mumbai, Chandigarh',
  },
  {
    id: 'retail-sales-marketing',
    slug: 'retail-sales-marketing',
    name: 'Retail, Sales & Marketing',
    shortTag: 'Showrooms, B2B/B2C Sales, Merchandising & Brand Promotion',
    overview:
      'Recruiting energetic sales associates, store managers, field sales executives, business development managers, and retail cashiers across consumer markets.',
    workforceApproach:
      'Candidates are evaluated on communication fluency, target orientation, territory familiarity, and customer handling confidence.',
    keyRoles: [
      'Area Sales & Business Development Executive',
      'Retail Store Manager & Floor Supervisor',
      'Counter Sales & Cashier Executive',
      'Field Promoter & Merchandiser',
      'Tele-Sales & Customer Support Specialist',
    ],
    typicalLevels: 'Promoters, Executives, Store Leads & Area Managers',
    locations: 'Delhi NCR, Mumbai, Bengaluru, Hyderabad, Lucknow, Indore',
  },
  {
    id: 'transportation-logistics',
    slug: 'transportation-logistics',
    name: 'Transportation & Logistics',
    shortTag: 'Fleet Operations, Dispatch, Commercial Drivers & Route Control',
    overview:
      'A core specialization of LDR Fleet Management: connecting logistics operators, fleet owners, courier networks, and industrial transporters with verified operational and commercial driving talent.',
    workforceApproach:
      'Thorough validation of commercial driving licenses (LMV/HMV), route knowledge, GPS/dispatch familiarity, safety record, and identity documents.',
    keyRoles: [
      'Fleet Manager & Transport Supervisor',
      'Dispatch & GPS Route Coordinator',
      'Commercial HMV / LMV / Corporate Driver',
      'Delivery Hub Associate & Rider',
      'Fleet Maintenance & Workshop Incharge',
    ],
    typicalLevels: 'Drivers, Route Coordinators, Hub Leads & Fleet Managers',
    locations: 'Manesar, Delhi NCR, Bhiwandi, Pune, Chennai, Pan-India Freight Corridors',
  },
  {
    id: 'warehousing-supply-chain',
    slug: 'warehousing-supply-chain',
    name: 'Warehousing & Supply Chain',
    shortTag: 'Inventory, Fulfillment Centers, Forklift & Cold Chain Teams',
    overview:
      'Delivering rapid, scalable recruitment for fulfillment centers, 3PL warehouses, distribution parks, and cold-chain hubs across major industrial zones.',
    workforceApproach:
      'Batch screening tailored for multi-shift warehouse schedules, WMS/scanner familiarity, MHE certification, and physical safety compliance.',
    keyRoles: [
      'Warehouse Manager & Shift Incharge',
      'Inventory & WMS Data Executive',
      'Forklift / Reach-Truck Operator',
      'Picker, Packer, Loader & Scanner Staff',
      'Dispatch & Gate Documentation Clerk',
    ],
    typicalLevels: 'Warehouse Associates, MHE Operators, Supervisors & Hub Managers',
    locations: 'Manesar, Tauru, Bilaspur, Bhiwandi, Bengaluru, Kolkata',
  },
  {
    id: 'automotive-engineering',
    slug: 'automotive-engineering',
    name: 'Automotive & Engineering',
    shortTag: 'OEM Plants, Auto Ancillaries, EV & Design Engineering',
    overview:
      'Deep experience serving the Manesar–Gurugram–Faridabad automotive cluster and nationwide OEM/ancillary facilities across manufacturing, assembly, R&D, and tooling.',
    workforceApproach:
      'Technical screening across mechanical, electrical, quality, and CAD/CAM specializations alongside trade-level assembly readiness.',
    keyRoles: [
      'Mechanical & Electrical Maintenance Engineer',
      'Auto Assembly & Paint-Shop Technician',
      'Tool Room & Welding Specialist',
      'PCB / CAD Design & NPD Engineer',
      'Plant Quality & Vendor Development Officer',
    ],
    typicalLevels: 'Diploma Apprentices, Technicians, Engineers & Unit Heads',
    locations: 'IMT Manesar, Gurugram, Faridabad, Noida, Pune, Hosur, Sanand',
  },
  {
    id: 'agriculture-horticulture',
    slug: 'agriculture-horticulture',
    name: 'Agriculture & Horticulture',
    shortTag: 'Agri-Inputs, Cold Storage, Farm Operations & Rural Supply',
    overview:
      'Supporting agribusiness companies, seed & fertilizer enterprises, cold-storage operators, greenhouse/horticulture farms, and rural agri-supply chains.',
    workforceApproach:
      'We connect candidates familiar with regional agronomy, rural market outreach, tractor/machinery operation, and post-harvest storage logistics.',
    keyRoles: [
      'Agri-Sales & Field Extension Officer',
      'Horticulture & Greenhouse Supervisor',
      'Cold-Storage & Packhouse Coordinator',
      'Agri-Supply Depot Manager',
      'Farm Equipment & Tractor Operator',
    ],
    typicalLevels: 'Field Technicians, Agronomy Supervisors & Territory Leads',
    locations: 'Haryana, Punjab, Uttar Pradesh, Madhya Pradesh, Maharashtra, Gujarat',
  },
  {
    id: 'fmcg-service-industries',
    slug: 'fmcg-service-industries',
    name: 'FMCG & Service Industries',
    shortTag: 'Consumer Goods, Distribution, Facility & Corporate Services',
    overview:
      'Fueling FMCG distribution networks, packaging plants, corporate offices, and essential facility services with reliable frontline, administrative, and management manpower.',
    workforceApproach:
      'Fast turnaround hiring supported by personal screening, document checks, and clear expectation setting for field and facility teams.',
    keyRoles: [
      'FMCG Territory Sales & Distributor Coordinator',
      'Packaging Line & Quality Supervisor',
      'Executive Assistant / PA & Back-Office Staff',
      'Security, Facility & Housekeeping Supervisor',
      'Customer Care & Field Service Technician',
    ],
    typicalLevels: 'Frontline Associates, Office Coordinators & Regional Supervisors',
    locations: 'Pan-India Metro, Tier-2 & Industrial Markets',
  },
];
