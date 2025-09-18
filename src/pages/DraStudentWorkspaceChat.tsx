
import React from 'react';
import { useParams } from 'react-router-dom';
import WorkspaceChatLayout from '@/components/WorkspaceChatLayout';

const DraStudentWorkspaceChat = () => {
  const { assistant } = useParams();

  const assistantConfig = {
    'research-assistant': {
      title: 'Thesis & Report Writer',
      description: 'Specialized assistant for writing thesis and internship reports',
      features: [
        { icon: '📝', title: 'Thesis Structure', description: 'Create comprehensive thesis outlines and chapters' },
        { icon: '📊', title: 'Report Writing', description: 'Write professional internship and research reports' },
        { icon: '📚', title: 'Academic Citations', description: 'Proper referencing and bibliography creation' },
        { icon: '🔍', title: 'Research Integration', description: 'Integrate findings into compelling narratives' }
      ],
      placeholder: 'Help me write my thesis chapter on...',
      mode: 'Thesis Writing Mode'
    },
    'writing-coach': {
      title: 'Writing Coach',
      description: 'Improve your academic writing skills',
      features: [
        { icon: '✍️', title: 'Essay Structure', description: 'Organize your thoughts clearly' },
        { icon: '📝', title: 'Writing Improvement', description: 'Enhance clarity and flow' },
        { icon: '🎯', title: 'Argument Building', description: 'Strengthen your arguments' }
      ],
      placeholder: 'Help me improve this essay...',
      mode: 'Writing Mode'
    },
    'problem-solver': {
      title: 'Problem Solver',
      description: 'Work through complex problems step-by-step',
      features: [
        { icon: '🧩', title: 'Problem Analysis', description: 'Break down complex problems' },
        { icon: '📈', title: 'Step-by-Step Solutions', description: 'Guide through solution process' },
        { icon: '💡', title: 'Multiple Approaches', description: 'Explore different solution methods' }
      ],
      placeholder: 'Help me solve this problem...',
      mode: 'Problem-Solving Mode'
    },
    'study-planner': {
      title: 'Study Planner',
      description: 'Create effective study schedules and plans',
      features: [
        { icon: '📅', title: 'Schedule Creation', description: 'Build effective study schedules' },
        { icon: '🎯', title: 'Goal Setting', description: 'Set achievable study goals' },
        { icon: '📊', title: 'Progress Tracking', description: 'Monitor your study progress' }
      ],
      placeholder: 'Help me create a study plan for...',
      mode: 'Planning Mode'
    }
  };

  const config = assistantConfig[assistant as keyof typeof assistantConfig] || assistantConfig['research-assistant'];

  return (
    <WorkspaceChatLayout
      workspaceTitle={config.title}
      workspaceDescription={config.description}
      workspaceIcon="🎓"
      workspaceColor="bg-green-600"
      workspaceRoute="/dra-workspace/student"
      avatarLetter="S"
      avatarGradient="from-green-500 to-green-600"
      features={config.features}
      placeholder={config.placeholder}
      mode={config.mode}
    />
  );
};

export default DraStudentWorkspaceChat;
