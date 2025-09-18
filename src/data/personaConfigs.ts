export interface Personalization {
  key: string;
  name: string;
  desc: string;
  color: string;
  popular?: boolean;
}

export interface PersonaConfig {
  name: string;
  color: string;
  icon: string;
  description: string;
  features: string[];
  personalizations: Personalization[];
}

export const personaConfigs: Record<string, PersonaConfig> = {
  artist: {
    name: 'Creative / Artist',
    color: 'bg-purple-600',
    icon: '🎨',
    description: 'AI assistants designed for creative professionals and artists',
    features: [
      'Build moodboards and visual prompts',
      'Generate creative ideas and concepts',
      'Write bios, captions, and descriptions',
      'Create scripts and storyboards',
      'Design visual content',
      'Brainstorm creative solutions'
    ],
    personalizations: [
      { key: 'visual-creator', name: '🖼️ Visual Creator', desc: 'Visual concepts, moodboards, prompts', color: 'from-purple-500 to-pink-500', popular: true },
      { key: 'content-writer', name: '✍️ Content Writer', desc: 'Copy, scripts, bios, creative writing', color: 'from-blue-500 to-blue-700' },
      { key: 'storyteller', name: '📚 Storyteller', desc: 'Narratives, storyboards, character development', color: 'from-yellow-400 to-yellow-600' },
      { key: 'idea-generator', name: '💡 Idea Generator', desc: 'Brainstorming, creative concepts', color: 'from-green-400 to-green-600' }
    ]
  },
  student: {
    name: 'Student',
    color: 'bg-blue-600',
    icon: '🎓',
    description: 'AI assistants designed for students and academic work',
    features: [
      'Write theses and reports',
      'Summarize PDFs and lectures',
      'Create revision schedules',
      'Academic research',
      'Exam preparation',
      'Note summarization'
    ],
    personalizations: [
      { key: 'thesis-helper', name: '📝 Thesis Helper', desc: 'Thesis structure, research, citations', color: 'from-blue-500 to-blue-700', popular: true },
      { key: 'study-buddy', name: '📖 Study Buddy', desc: 'Study schedules, exam preparation', color: 'from-green-400 to-green-600' },
      { key: 'note-summarizer', name: '📋 Note Summarizer', desc: 'Summarize lectures and notes', color: 'from-purple-400 to-purple-600' }
    ]
  },
  business: {
    name: 'Business / Sales Pro',
    color: 'bg-green-600',
    icon: '💼',
    description: 'AI assistants for sales, account execs, and revenue ops',
    features: [
      'Automate CRM tasks',
      'Personalized emails',
      'Never miss a follow-up',
      'Integrate with Hubspot, Salesforce, Calendly',
      'Summarize meetings and calls',
      'Prepare pitches',
    ],
    personalizations: [
      { key: 'crm-automation', name: '⚙️ CRM Automation', desc: 'Automate repetitive CRM tasks and follow-ups', color: 'from-green-500 to-green-700', popular: true },
      { key: 'email-writer', name: '✉️ Email Writer', desc: 'Craft personalized sales emails', color: 'from-blue-400 to-green-400' },
      { key: 'deal-tracker', name: '💰 Deal Tracker', desc: 'Track deals and reminders', color: 'from-yellow-400 to-green-400' },
      { key: 'meeting-summarizer', name: '🤝 Meeting Summarizer', desc: 'Summarize calls and meetings', color: 'from-purple-400 to-green-400' },
    ]
  },
  developer: {
    name: 'Developer / Web Designer',
    color: 'bg-blue-700',
    icon: '💻',
    description: 'AI assistants for developers, DevOps, and web designers',
    features: [
      'Debug and solve code issues fast',
      'Generate unit tests',
      'Convert code between languages',
      'Get instant feedback',
      'Integrate with VSCode, GitHub, Figma',
    ],
    personalizations: [
      { key: 'code-debugger', name: '🐛 Code Debugger', desc: 'Find and fix bugs instantly', color: 'from-blue-600 to-indigo-600', popular: true },
      { key: 'unit-test-gen', name: '🧪 Unit Test Generator', desc: 'Generate unit tests for your code', color: 'from-green-400 to-blue-400' },
      { key: 'code-converter', name: '🔄 Code Converter', desc: 'Convert code between languages', color: 'from-purple-400 to-blue-400' },
      { key: 'doc-explainer', name: '📖 Doc Explainer', desc: 'Explain documentation and code', color: 'from-yellow-400 to-blue-400' },
    ]
  },
  executive: {
    name: 'Decision Maker / Executive',
    color: 'bg-yellow-500',
    icon: '📈',
    description: 'AI assistants for C-level, managers, and decision makers',
    features: [
      'Summarize reports and meetings',
      'KPI dashboards',
      'ROI simulations',
      'Automated activity summaries',
      'Clear data visualizations',
      'Actionable insights for decisions',
    ],
    personalizations: [
      { key: 'kpi-dashboard', name: '📊 KPI Dashboard', desc: 'Visualize key metrics and deltas', color: 'from-yellow-400 to-yellow-600', popular: true },
      { key: 'activity-summarizer', name: '📋 Activity Summarizer', desc: 'Automated summaries of team/project activity', color: 'from-blue-400 to-yellow-400' },
      { key: 'roi-simulator', name: '💹 ROI Simulator', desc: 'Simulate ROI and business scenarios', color: 'from-green-400 to-yellow-400' },
      { key: 'decision-insights', name: '🎯 Decision Insights', desc: 'Get actionable insights for decisions', color: 'from-purple-400 to-yellow-400' },
    ]
  },
  analyst: {
    name: 'Business & Data Analyst',
    color: 'bg-red-500',
    icon: '🧮',
    description: 'AI assistants for business and data analysts',
    features: [
      'Data cleaning and transformation',
      'Generate insights from dashboards',
      'Create smart reports',
      'Automate data collection',
      'Integrate with Python, Excel, Power BI, Tableau',
    ],
    personalizations: [
      { key: 'dashboard-gen', name: '📈 Dashboard Generator', desc: 'Create dashboards and visualizations', color: 'from-red-400 to-red-600', popular: true },
      { key: 'data-cleaner', name: '🧹 Data Cleaner', desc: 'Clean and transform data', color: 'from-blue-400 to-red-400' },
      { key: 'insight-finder', name: '🔍 Insight Finder', desc: 'Generate actionable insights', color: 'from-green-400 to-red-400' },
      { key: 'report-automator', name: '🤖 Report Automator', desc: 'Automate reporting and exports', color: 'from-yellow-400 to-red-400' },
    ]
  },
};