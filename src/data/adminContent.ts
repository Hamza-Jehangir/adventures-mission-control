export const PROJECT_DEPARTMENTS = [
  'Tech Pod',
  'BD Pod',
  'Ops Pod',
  'Social Pod',
  'Finance Pod',
] as const

export type ProjectDepartment = (typeof PROJECT_DEPARTMENTS)[number]

export interface AdminProject {
  id: string
  title: string
  description: string
  departments: ProjectDepartment[]
  createdAt: string
}

export interface AdminTrainingNote {
  id: string
  field: string
  content: string
  publishedAt: string
}

export interface AdminCertificate {
  id: string
  internName: string
  internId: string
  description: string
  issuedAt: string
  certificateCode: string
}

export const TRAINING_FIELDS = [
  'Technical Skills',
  'Business Development',
  'Operations',
  'Communication',
  'Leadership',
  'Finance & Accounting',
] as const

export type KnowledgeLinkType = 'youtube' | 'ted' | 'article'

export interface KnowledgeLink {
  id: string
  type: KnowledgeLinkType
  title: string
  url: string
}

export interface KnowledgeCategory {
  id: string
  name: string
  description: string
  accent: string
  links: KnowledgeLink[]
}

export const DEFAULT_KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  {
    id: 'finance',
    name: 'Finance',
    description: 'Fundamentals of startup finance, unit economics, and fundraising.',
    accent: 'from-emerald-500 to-teal-600',
    links: [
      { id: 'f1', type: 'youtube', title: 'Startup Finance Basics', url: 'https://www.youtube.com/watch?v=En5cXXwF8RU' },
      { id: 'f2', type: 'ted', title: 'How to Speak Money', url: 'https://www.ted.com/talks' },
      { id: 'f3', type: 'article', title: 'Unit Economics for Startups', url: 'https://www.ycombinator.com/library' },
    ],
  },
  {
    id: 'bd',
    name: 'Business Development',
    description: 'Sales, partnerships, and growth strategies for early-stage ventures.',
    accent: 'from-blue-500 to-indigo-600',
    links: [
      { id: 'b1', type: 'youtube', title: 'B2B Sales for Startups', url: 'https://www.youtube.com/watch?v=4qVSrXA0d30' },
      { id: 'b2', type: 'ted', title: 'The Art of Pitching', url: 'https://www.ted.com/talks' },
      { id: 'b3', type: 'article', title: 'Partnership Playbook', url: 'https://www.firstround.com' },
    ],
  },
  {
    id: 'tech',
    name: 'Tech',
    description: 'Engineering, product development, and technical leadership.',
    accent: 'from-violet-500 to-purple-600',
    links: [
      { id: 't1', type: 'youtube', title: 'System Design for Startups', url: 'https://www.youtube.com/watch?v=UzLMhqA3Tco' },
      { id: 't2', type: 'ted', title: 'The Future of AI', url: 'https://www.ted.com/talks' },
      { id: 't3', type: 'article', title: 'Building MVP Fast', url: 'https://www.ycombinator.com/library' },
    ],
  },
  {
    id: 'operations',
    name: 'Operations',
    description: 'Process design, scaling ops, and execution excellence.',
    accent: 'from-orange-400 to-amber-500',
    links: [
      { id: 'o1', type: 'youtube', title: 'Operations at Scale', url: 'https://www.youtube.com/watch?v=4qVSrXA0d30' },
      { id: 'o2', type: 'ted', title: 'Efficiency in Chaos', url: 'https://www.ted.com/talks' },
      { id: 'o3', type: 'article', title: 'Ops Metrics That Matter', url: 'https://www.reforge.com' },
    ],
  },
  {
    id: 'economics',
    name: 'Economics',
    description: 'Micro/macro concepts applied to markets and venture decisions.',
    accent: 'from-cyan-500 to-sky-600',
    links: [
      { id: 'e1', type: 'youtube', title: 'Economics for Entrepreneurs', url: 'https://www.youtube.com/watch?v=3ez10ADR_gM' },
      { id: 'e2', type: 'ted', title: 'Behavioral Economics', url: 'https://www.ted.com/talks' },
      { id: 'e3', type: 'article', title: 'Market Sizing 101', url: 'https://www.mckinsey.com' },
    ],
  },
  {
    id: 'entrepreneurship',
    name: 'Entrepreneurship & Startups',
    description: 'Founder mindset, validation, fundraising, and building from zero to one.',
    accent: 'from-rose-500 to-pink-600',
    links: [
      { id: 's1', type: 'youtube', title: 'How to Start a Startup', url: 'https://www.youtube.com/watch?v=CBYhVcO4WgI' },
      { id: 's2', type: 'ted', title: 'Start with Why', url: 'https://www.ted.com/talks/simon_sinek_how_great_leaders_inspire_action' },
      { id: 's3', type: 'article', title: 'The Lean Startup Method', url: 'https://www.leanstartup.co' },
    ],
  },
]
