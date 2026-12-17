export interface Profile {
  readonly name: string;
  readonly location: string;
  readonly email: string;
  readonly linkedin: string;
  readonly github: string;
  readonly summary: string;
}

export interface ExperienceItem {
  readonly id: string;
  readonly key: string;
  readonly tags: readonly string[];
}

export interface EducationItem {
  readonly key: string;
}

export interface SkillGroup {
  readonly key: string;
  readonly items: readonly string[];
}

export interface ProjectItem {
  readonly key: string;
  readonly name: string;
  readonly tags: readonly string[];
  readonly repositoryUrl: string;
  readonly liveUrl: string;
  readonly liveLabel: string;
  readonly featured?: boolean;
}

export const PROFILE: Profile = {
  name: 'Salvatore Di Genua',
  location: 'about.location',
  email: 'salvatoredigenua.developer@gmail.com',
  linkedin: 'https://www.linkedin.com/in/salvatore-di-genua-b664b716a',
  github: 'https://github.com/SalvatoreDiGenua',
  summary: 'about.profile.summary',
};

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'orbyta',
    key: 'experience.items.orbyta',
    tags: ['Angular', 'TypeScript', 'RxJS', 'NgRx', 'STOMP'],
  },
  {
    id: 'scai',
    key: 'experience.items.scai',
    tags: ['Angular', 'RxJS', 'Micro-Frontend', 'Cypress', 'Team Leadership'],
  },
  {
    id: 'acca',
    key: 'experience.items.acca',
    tags: ['Angular', 'Node.js', 'Express.js', 'Socket.IO', 'MySQL'],
  },
];

export const EDUCATION: EducationItem[] = [
  { key: 'education.items.master' },
  { key: 'education.items.degree' },
  { key: 'education.items.diploma' },
];

export const SKILLS: SkillGroup[] = [
  {
    key: 'skills.groups.methods',
    items: ['requirements', 'architecture', 'leadership', 'mentoring', 'scrum'],
  },
  {
    key: 'skills.groups.frontend',
    items: [
      'angular',
      'typescript',
      'rxjs',
      'microfrontend',
      'signals',
      'standalone',
      'changeDetection',
      'state',
      'react',
    ],
  },
  {
    key: 'skills.groups.backend',
    items: ['node', 'rest', 'mysql', 'socket', 'express', 'stomp'],
  },
  {
    key: 'skills.groups.testing',
    items: ['cypress', 'review', 'karma', 'refactoring'],
  },
  {
    key: 'skills.groups.ui',
    items: [
      'html',
      'css',
      'tailwind',
      'material',
      'scss',
      'primeng',
      'bootstrap',
      'mui',
      'devexpress',
    ],
  },
  { key: 'skills.groups.ai', items: ['rag', 'mcp'] },
];

export const AI_TOOL_GROUPS = [
  {
    key: 'assistants',
    tools: ['codex', 'claude', 'cursor', 'opencode', 'antigravity', 'copilot'],
  },
  { key: 'integrations', tools: ['mcp', 'skills'] },
] as const;

export const PROJECTS: readonly ProjectItem[] = [
  {
    key: 'projects.requestLock',
    name: 'ngx-request-lock',
    tags: ['Angular', 'Signals', 'HttpClient', 'Interceptors'],
    repositoryUrl: 'https://github.com/SalvatoreDiGenua/ngx-request-lock-docs',
    liveUrl: 'https://ngx-request-lock-docs.netlify.app/',
    liveLabel: 'projects.documentation',
    featured: true,
  },
  {
    key: 'projects.angular',
    name: 'angular-boilerplate',
    tags: ['Angular', 'Signals', 'SSR', 'Hydration', 'Tailwind CSS'],
    repositoryUrl: 'https://github.com/SalvatoreDiGenua/angular-boilerplate',
    liveUrl:
      'https://stackblitz.com/fork/github/SalvatoreDiGenua/angular-boilerplate/tree/main?startScript=start&title=Angular%20Boilerplate',
    liveLabel: 'projects.liveDemo',
  },
];

export const AGENTIC_RAG = {
  id: 'agentic-rag',
  name: 'Agentic RAG Platform',
  backend: ['Python', 'LangChain', 'LangGraph'],
} as const;
