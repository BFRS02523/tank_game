export interface TeamDefinition {
  id: string;
  name: string;
  color: string;
  darkColor: string;
  lightColor: string;
  theme: string;
  description: string;
  emoji: string;
}

export const TEAMS: TeamDefinition[] = [
  {
    id: 'product',
    name: 'Product Team',
    color: '#f97316',
    darkColor: '#c2410c',
    lightColor: '#fed7aa',
    theme: 'Chaos & Requirements',
    description: 'Masters of pivoting mid-battle. Their requirements change every 3 seconds.',
    emoji: '📋',
  },
  {
    id: 'data_science',
    name: 'Data Science Team',
    color: '#8b5cf6',
    darkColor: '#6d28d9',
    lightColor: '#ddd6fe',
    theme: 'Intelligence & Analysis',
    description: 'Smart, precise, and running on caffeine and late-night Jupyter notebooks.',
    emoji: '📊',
  },
  {
    id: 'engineering',
    name: 'Engineering Team',
    color: '#22c55e',
    darkColor: '#15803d',
    lightColor: '#bbf7d0',
    theme: 'Heavy Damage & APIs',
    description: 'They wrote the backend. They know where the vulnerabilities are.',
    emoji: '⚙️',
  },
];

export const getTeam = (id: string): TeamDefinition | undefined =>
  TEAMS.find((t) => t.id === id);
