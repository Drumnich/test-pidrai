
import React from 'react';
import { useParams } from 'react-router-dom';
import WorkspaceChatLayout from '@/components/WorkspaceChatLayout';

const DraExecutiveWorkspaceChat = () => {
  const { assistant } = useParams();

  const assistantConfig = {
    'strategic-planner': {
      title: 'Strategic Planner',
      description: 'Develop long-term business strategies',
      features: [
        { icon: '🎯', title: 'Strategic Planning', description: 'Create comprehensive business strategies' },
        { icon: '📈', title: 'Growth Planning', description: 'Plan for sustainable growth' },
        { icon: '🔮', title: 'Future Forecasting', description: 'Anticipate market changes' }
      ],
      placeholder: 'Help me develop a strategic plan for...',
      mode: 'Strategic Mode'
    },
    'meeting-summarizer': {
      title: 'Meeting Summarizer',
      description: 'Summarize executive meetings and decisions',
      features: [
        { icon: '📝', title: 'Executive Summaries', description: 'Concise meeting summaries' },
        { icon: '✅', title: 'Decision Tracking', description: 'Track key decisions made' },
        { icon: '🎯', title: 'Action Items', description: 'Identify next steps' }
      ],
      placeholder: 'Summarize this executive meeting...',
      mode: 'Executive Mode'
    },
    'kpi-analyzer': {
      title: 'KPI Analyzer',
      description: 'Analyze key performance indicators',
      features: [
        { icon: '📊', title: 'Performance Analysis', description: 'Analyze business metrics' },
        { icon: '🎯', title: 'KPI Optimization', description: 'Improve performance indicators' },
        { icon: '📈', title: 'Trend Analysis', description: 'Identify performance trends' }
      ],
      placeholder: 'Analyze these KPIs...',
      mode: 'Analysis Mode'
    },
    'decision-advisor': {
      title: 'Decision Advisor',
      description: 'Get strategic decision-making support',
      features: [
        { icon: '🤔', title: 'Decision Analysis', description: 'Analyze complex decisions' },
        { icon: '⚖️', title: 'Pros and Cons', description: 'Weigh different options' },
        { icon: '🎯', title: 'Strategic Advice', description: 'Get executive-level guidance' }
      ],
      placeholder: 'Help me make a decision about...',
      mode: 'Advisory Mode'
    }
  };

  const config = assistantConfig[assistant as keyof typeof assistantConfig] || assistantConfig['strategic-planner'];

  return (
    <WorkspaceChatLayout
      workspaceTitle={config.title}
      workspaceDescription={config.description}
      workspaceIcon="👔"
      workspaceColor="bg-indigo-600"
      workspaceRoute="/dra-workspace/executive"
      avatarLetter="E"
      avatarGradient="from-indigo-500 to-indigo-700"
      features={config.features}
      placeholder={config.placeholder}
      mode={config.mode}
    />
  );
};

export default DraExecutiveWorkspaceChat;
