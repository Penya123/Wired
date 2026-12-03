// Language-neutral data. Descriptions live in src/i18n.

export const links = {
  github: 'https://github.com/Penya123',
  linkedin: 'https://www.linkedin.com/in/jorge-luis-sandoval-urenda-5063b1386',
  email: 'jorgesagt5@gmail.com',
} as const;

export const sectionIds = ['whoami', 'career', 'projects', 'stack', 'homelab', 'contact'] as const;
export type SectionId = (typeof sectionIds)[number];

export type ProjectKey = 'portscanner' | 'guesstheport' | 'sigmabank' | 'homelab';

export interface Project {
  key: ProjectKey;
  name: string;
  lang: string;
  /** ISO date of the first commit, shown ls -la style. */
  date: string;
  /** Repository URL, or null to point at the homelab status instead. */
  repo: string | null;
  perms: string;
}

export const projects: Project[] = [
  { key: 'portscanner', name: 'PortScanner-Go', lang: 'go', date: '2026-10-20', repo: 'https://github.com/Penya123/PortScanner-Go', perms: 'drwxr-xr-x' },
  { key: 'guesstheport', name: 'GuessThePort', lang: 'go', date: '2026-10-26', repo: 'https://github.com/Penya123/GuessThePort', perms: 'drwxr-xr-x' },
  { key: 'sigmabank', name: 'Sigma-Bank', lang: 'java', date: '2026-02-10', repo: 'https://github.com/Penya123/Sigma-Bank', perms: 'drwxr-xr-x' },
  { key: 'homelab', name: 'homelab', lang: 'debian', date: '2026-11-01', repo: null, perms: 'drwx------' },
];

export type ChipGroup = 'core' | 'lang' | 'tool' | 'next';
export interface Chip {
  id: string;
  label: string;
  group: ChipGroup;
}

export const stack: Chip[] = [
  { id: 'linux', label: 'linux', group: 'core' },
  { id: 'go', label: 'go', group: 'lang' },
  { id: 'java', label: 'java', group: 'lang' },
  { id: 'c', label: 'c', group: 'lang' },
  { id: 'python', label: 'python', group: 'lang' },
  { id: 'bash', label: 'bash', group: 'lang' },
  { id: 'js', label: 'javascript', group: 'lang' },
  { id: 'ts', label: 'typescript', group: 'lang' },
  { id: 'git', label: 'git', group: 'tool' },
  { id: 'docker', label: 'docker', group: 'tool' },
  { id: 'postgres', label: 'postgresql', group: 'tool' },
  { id: 'spring', label: 'spring boot', group: 'tool' },
  { id: 'odoo', label: 'odoo', group: 'tool' },
  { id: 'debian', label: 'debian', group: 'tool' },
  { id: 'caddy', label: 'caddy', group: 'tool' },
  { id: 'astro', label: 'astro', group: 'tool' },
  { id: 'k8s', label: 'kubernetes', group: 'next' },
  { id: 'terraform', label: 'terraform', group: 'next' },
  { id: 'aws', label: 'aws', group: 'next' },
  { id: 'cicd', label: 'ci/cd', group: 'next' },
];
