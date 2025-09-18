
import React from 'react';
import { useParams } from 'react-router-dom';
import WorkspaceChatLayout from '@/components/WorkspaceChatLayout';

const DraAnalystWorkspaceChat = () => {
  const { assistant } = useParams();

  const assistantConfig = {
    'dashboard-gen': {
      title: 'Dashboard Generator',
      description: 'Create powerful dashboards and visualizations',
      features: [
        { icon: '📊', title: 'Data Visualization', description: 'Transform data into insights' },
        { icon: '📈', title: 'Interactive Charts', description: 'Create engaging visualizations' },
        { icon: '🎯', title: 'KPI Tracking', description: 'Monitor key performance indicators' }
      ],
      placeholder: 'Help me create a dashboard for...',
      mode: 'Dashboard Mode'
    },
    'data-cleaner': {
      title: 'Data Cleaner',
      description: 'Clean and transform messy data',
      features: [
        { icon: '🧹', title: 'Data Cleaning', description: 'Remove inconsistencies and errors' },
        { icon: '🔄', title: 'Data Transformation', description: 'Restructure data for analysis' },
        { icon: '✅', title: 'Quality Assurance', description: 'Ensure data accuracy' }
      ],
      placeholder: 'Help me clean this dataset...',
      mode: 'Data Cleaning Mode'
    },
    'insight-finder': {
      title: 'Insight Finder',
      description: 'Discover actionable insights from data',
      features: [
        { icon: '💡', title: 'Pattern Recognition', description: 'Identify trends and patterns' },
        { icon: '🎯', title: 'Actionable Insights', description: 'Turn data into decisions' },
        { icon: '📋', title: 'Recommendations', description: 'Get strategic recommendations' }
      ],
      placeholder: 'Help me find insights in this data...',
      mode: 'Analysis Mode'
    },
    'report-automator': {
      title: 'Report Automator',
      description: 'Automate reporting and data exports',
      features: [
        { icon: '📄', title: 'Report Generation', description: 'Create automated reports' },
        { icon: '⚙️', title: 'Process Automation', description: 'Streamline reporting workflows' },
        { icon: '📧', title: 'Scheduled Delivery', description: 'Automate report distribution' }
      ],
      placeholder: 'Help me automate this report...',
      mode: 'Automation Mode'
    }
  };

  const config = assistantConfig[assistant as keyof typeof assistantConfig] || assistantConfig['dashboard-gen'];

  return (
    <WorkspaceChatLayout
      workspaceTitle={config.title}
      workspaceDescription={config.description}
      workspaceIcon="🧮"
      workspaceColor="bg-red-600"
      workspaceRoute="/dra-workspace/analyst"
      avatarLetter="A"
      avatarGradient="from-red-500 to-red-600"
      features={config.features}
      placeholder={config.placeholder}
      mode={config.mode}
    />
  );
};

export default DraAnalystWorkspaceChat;
