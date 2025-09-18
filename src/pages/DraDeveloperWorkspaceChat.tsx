
import React from 'react';
import { useParams } from 'react-router-dom';
import WorkspaceChatLayout from '@/components/WorkspaceChatLayout';

const DraDeveloperWorkspaceChat = () => {
  const { assistant } = useParams();

  const assistantConfig = {
    'code-debugger': {
      title: 'Code Debugger',
      description: 'Find and fix bugs in your code instantly',
      features: [
        { icon: '🐛', title: 'Bug Detection', description: 'Identify issues in your code' },
        { icon: '🔧', title: 'Quick Fixes', description: 'Get instant solutions' },
        { icon: '📝', title: 'Code Review', description: 'Improve code quality' }
      ],
      placeholder: 'Help me debug this code...',
      mode: 'Debug Mode'
    },
    'unit-test-gen': {
      title: 'Unit Test Generator',
      description: 'Generate comprehensive unit tests for your code',
      features: [
        { icon: '✅', title: 'Test Coverage', description: 'Ensure comprehensive testing' },
        { icon: '🧪', title: 'Test Cases', description: 'Generate edge case scenarios' },
        { icon: '📊', title: 'Quality Metrics', description: 'Track test effectiveness' }
      ],
      placeholder: 'Generate unit tests for this function...',
      mode: 'Testing Mode'
    },
    'code-converter': {
      title: 'Code Converter',
      description: 'Convert code between different languages',
      features: [
        { icon: '🔄', title: 'Language Conversion', description: 'Convert between programming languages' },
        { icon: '📚', title: 'Syntax Adaptation', description: 'Adapt to language-specific patterns' },
        { icon: '✨', title: 'Optimization', description: 'Improve converted code performance' }
      ],
      placeholder: 'Convert this code from Python to JavaScript...',
      mode: 'Conversion Mode'
    },
    'doc-explainer': {
      title: 'Documentation Explainer',
      description: 'Understand and explain complex documentation',
      features: [
        { icon: '📖', title: 'Doc Analysis', description: 'Break down complex documentation' },
        { icon: '💡', title: 'Clear Explanations', description: 'Simplify technical concepts' },
        { icon: '🎯', title: 'Practical Examples', description: 'See real-world applications' }
      ],
      placeholder: 'Explain this documentation...',
      mode: 'Documentation Mode'
    }
  };

  const config = assistantConfig[assistant as keyof typeof assistantConfig] || assistantConfig['code-debugger'];

  return (
    <WorkspaceChatLayout
      workspaceTitle={config.title}
      workspaceDescription={config.description}
      workspaceIcon="💻"
      workspaceColor="bg-blue-600"
      workspaceRoute="/dra-workspace/developer"
      avatarLetter="D"
      avatarGradient="from-blue-600 to-indigo-600"
      features={config.features}
      placeholder={config.placeholder}
      mode={config.mode}
    />
  );
};

export default DraDeveloperWorkspaceChat;
