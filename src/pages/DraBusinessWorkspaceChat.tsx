
import React from 'react';
import { useParams } from 'react-router-dom';
import WorkspaceChatLayout from '@/components/WorkspaceChatLayout';

const DraBusinessWorkspaceChat = () => {
  const { assistant } = useParams();

  const assistantConfig = {
    'sales-email-writer': {
      title: 'Sales Email Writer',
      description: 'Craft personalized sales emails that convert',
      features: [
        { icon: '✉️', title: 'Email Templates', description: 'Pre-built templates for different scenarios' },
        { icon: '🎯', title: 'Personalization', description: 'Customize messages for each prospect' },
        { icon: '📈', title: 'Conversion Focus', description: 'Optimize for higher response rates' }
      ],
      placeholder: 'Help me write a sales email for...',
      mode: 'Sales Mode'
    },
    'meeting-summarizer': {
      title: 'Meeting Summarizer',
      description: 'Transform meetings into actionable insights',
      features: [
        { icon: '📝', title: 'Quick Summaries', description: 'Extract key points from meetings' },
        { icon: '✅', title: 'Action Items', description: 'Identify and track follow-ups' },
        { icon: '💡', title: 'Key Insights', description: 'Highlight important decisions' }
      ],
      placeholder: 'Summarize this meeting transcript...',
      mode: 'Meeting Mode'
    },
    'crm-analyzer': {
      title: 'CRM Performance Analyzer',
      description: 'Analyze and optimize your CRM performance',
      features: [
        { icon: '📊', title: 'Performance Metrics', description: 'Track key CRM indicators' },
        { icon: '🔍', title: 'Data Analysis', description: 'Identify trends and patterns' },
        { icon: '📈', title: 'Optimization Tips', description: 'Improve CRM efficiency' }
      ],
      placeholder: 'Analyze this CRM data...',
      mode: 'Analysis Mode'
    },
    'pitch-preparer': {
      title: 'Sales Pitch Preparer',
      description: 'Prepare compelling sales pitches',
      features: [
        { icon: '🎯', title: 'Pitch Structure', description: 'Organize your presentation flow' },
        { icon: '💬', title: 'Compelling Copy', description: 'Craft persuasive messaging' },
        { icon: '📋', title: 'Objection Handling', description: 'Prepare for common objections' }
      ],
      placeholder: 'Help me prepare a pitch for...',
      mode: 'Pitch Mode'
    },
    'workflow-automator': {
      title: 'Workflow Automator',
      description: 'Automate repetitive business workflows',
      features: [
        { icon: '⚙️', title: 'Process Mapping', description: 'Visualize workflow steps' },
        { icon: '🔄', title: 'Automation Rules', description: 'Set up smart automations' },
        { icon: '⏱️', title: 'Time Savings', description: 'Reduce manual work' }
      ],
      placeholder: 'Help me automate this workflow...',
      mode: 'Automation Mode'
    },
    'database-connector': {
      title: 'Database Connector',
      description: 'Connect and analyze database information',
      features: [
        { icon: '🗄️', title: 'Data Connection', description: 'Connect to various databases' },
        { icon: '🔍', title: 'Query Builder', description: 'Build complex queries easily' },
        { icon: '📊', title: 'Data Visualization', description: 'Transform data into insights' }
      ],
      placeholder: 'Help me query this database...',
      mode: 'Database Mode'
    }
  };

  const config = assistantConfig[assistant as keyof typeof assistantConfig] || assistantConfig['sales-email-writer'];

  return (
    <WorkspaceChatLayout
      workspaceTitle={config.title}
      workspaceDescription={config.description}
      workspaceIcon="💼"
      workspaceColor="bg-green-600"
      workspaceRoute="/dra-workspace/business"
      avatarLetter="B"
      avatarGradient="from-green-500 to-green-700"
      features={config.features}
      placeholder={config.placeholder}
      mode={config.mode}
    />
  );
};

export default DraBusinessWorkspaceChat;
