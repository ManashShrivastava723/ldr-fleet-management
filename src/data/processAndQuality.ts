export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface ScreeningPillar {
  id: string;
  title: string;
  description: string;
}

export const RECRUITMENT_PROCESS_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Understand Requirements',
    description:
      'Identify employer needs, job descriptions and candidate requirements.',
  },
  {
    step: '02',
    title: 'Candidate Sourcing',
    description:
      'Reach suitable candidates through recruitment channels and outreach.',
  },
  {
    step: '03',
    title: 'Screening & Shortlisting',
    description:
      'Review candidate profiles, experience, skills and eligibility.',
  },
  {
    step: '04',
    title: 'Interview & Assessment',
    description:
      'Coordinate interviews, practical tests and assessments where required.',
  },
  {
    step: '05',
    title: 'Selection & Documentation',
    description:
      'Support selection communication and relevant document processes.',
  },
  {
    step: '06',
    title: 'Joining & Follow-Up',
    description:
      'Coordinate joining steps and follow-up as applicable.',
  },
];

export const PROCESS_VARIATION_NOTE =
  'Our process may vary based on role, employer requirements, location and the applicable recruitment procedure.';

export const SCREENING_PILLARS: ScreeningPillar[] = [
  {
    id: 'personal-interviews',
    title: 'Personal Interviews',
    description:
      'Recruitment discussions based on role requirements, candidate specialization and employer criteria.',
  },
  {
    id: 'screening-shortlisting',
    title: 'Screening & Shortlisting',
    description:
      'Review candidate experience, professional skills, suitability and relevant eligibility.',
  },
  {
    id: 'document-review',
    title: 'Document Review',
    description:
      'Review and coordinate required resumes, certificates and employment documents, as applicable.',
  },
  {
    id: 'competency-trade-assessment',
    title: 'Competency & Trade Assessment',
    description:
      'Skill tests or practical assessment coordination where required for the position.',
  },
  {
    id: 'candidate-communication',
    title: 'Candidate Communication',
    description:
      'Clear communication regarding relevant recruitment stages, expectations and next steps.',
  },
];

export const NATIONWIDE_PILLARS = [
  {
    title: 'Private-Sector Jobs Nationwide',
    description:
      'Explore opportunities across industries, cities, job categories and experience levels.',
  },
  {
    title: 'Selected Government-Sector Opportunities',
    description:
      'Job information and assistance for relevant vacancies, subject to official notifications, eligibility and application procedures.',
  },
  {
    title: 'Multi-State Candidate Outreach',
    description:
      'Recruitment support and candidate coordination across India.',
  },
  {
    title: 'Career Opportunity Awareness',
    description:
      'Helping candidates discover options aligned with qualifications, experience and skills.',
  },
];

export const QUALITY_METRICS = [
  {
    percent: 96,
    label: 'Document & Screening Precision',
  },
  {
    percent: 92,
    label: 'Employer Retention Benchmark',
  },
  {
    percent: 95,
    label: 'Timely Interview Coordination',
  },
];
