export interface WorkspaceStats {
  count: number;
  label: string;
  time: string;
}

export interface Workspace {
  id: string;
  title: string;
  emoji: string;
  description: string;
  stats: WorkspaceStats;
  model: string;
  color: string;
  route: string;
  isActive: boolean;
}

export const workspacesData: Workspace[] = [
  {
    id: 'business-executive',
    title: 'Business Executive',
    emoji: '💼',
    description: 'Strategic planning and leadership decisions made clear',
    stats: { count: 12, label: 'active projects', time: 'Today, 10:23 AM' },
    model: 'GPT-4 Turbo',
    color: 'from-green-500 to-green-700',
    route: '/dra-workspace/business',
    isActive: true
  },
  {
    id: 'designer',
    title: 'Designer',
    emoji: '🎨',
    description: 'Creative concepts and visual systems crafted with intention',
    stats: { count: 8, label: 'design files', time: 'Yesterday, 4:15 PM' },
    model: 'DALL-E 3',
    color: 'from-pink-500 to-pink-700',
    route: '/dra-workspace/artist',
    isActive: true
  },
  {
    id: 'developer',
    title: 'Developer',
    emoji: '💻',
    description: 'Technical solutions and architecture built with precision',
    stats: { count: 15, label: 'repositories', time: '2 days ago' },
    model: 'Claude 3 Opus',
    color: 'from-blue-500 to-blue-700',
    route: '/dra-workspace/developer',
    isActive: true
  },
  {
    id: 'analyst',
    title: 'Analyst',
    emoji: '🧮',
    description: 'Data insights and reporting made simple and actionable',
    stats: { count: 6, label: 'dashboards', time: '3 days ago' },
    model: 'GPT-4 Turbo',
    color: 'from-red-500 to-red-700',
    route: '/dra-workspace/analyst',
    isActive: true
  },
  {
    id: 'executive',
    title: 'Executive',
    emoji: '👔',
    description: 'High-level strategy and decision-making support',
    stats: { count: 4, label: 'reports', time: '1 week ago' },
    model: 'GPT-4 Turbo',
    color: 'from-indigo-500 to-indigo-700',
    route: '/dra-workspace/executive',
    isActive: true
  },
  {
    id: 'student',
    title: 'Student',
    emoji: '🎓',
    description: 'Research and learning made simple and focused',
    stats: { count: 2, label: 'assignments', time: '2 weeks ago' },
    model: 'GPT-4',
    color: 'from-green-500 to-green-700',
    route: '/dra-workspace/student',
    isActive: false
  }
];