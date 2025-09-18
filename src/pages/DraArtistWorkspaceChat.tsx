
import React from 'react';
import { useParams } from 'react-router-dom';
import WorkspaceChatLayout from '@/components/WorkspaceChatLayout';

const DraArtistWorkspaceChat = () => {
  const { assistant } = useParams();

  const assistantConfig = {
    'visual-creator': {
      title: 'Visual Creator',
      description: 'Create stunning visual content and moodboards',
      features: [
        { icon: '🎨', title: 'Visual Design', description: 'Create compelling visual concepts' },
        { icon: '📋', title: 'Moodboards', description: 'Organize creative inspiration' },
        { icon: '🖼️', title: 'Art Direction', description: 'Guide visual storytelling' }
      ],
      placeholder: 'Help me create a visual concept for...',
      mode: 'Creative Mode'
    },
    'content-writer': {
      title: 'Content Writer',
      description: 'Craft compelling copy and creative content',
      features: [
        { icon: '✍️', title: 'Creative Writing', description: 'Engaging stories and content' },
        { icon: '📝', title: 'Copy Creation', description: 'Persuasive marketing copy' },
        { icon: '🎭', title: 'Script Writing', description: 'Compelling narratives' }
      ],
      placeholder: 'Help me write content for...',
      mode: 'Writing Mode'
    },
    'storyteller': {
      title: 'Storyteller',
      description: 'Develop narratives and character stories',
      features: [
        { icon: '📚', title: 'Story Development', description: 'Build compelling narratives' },
        { icon: '👥', title: 'Character Creation', description: 'Develop memorable characters' },
        { icon: '🎬', title: 'Storyboarding', description: 'Visualize story flow' }
      ],
      placeholder: 'Help me develop a story about...',
      mode: 'Story Mode'
    },
    'idea-generator': {
      title: 'Idea Generator',
      description: 'Brainstorm creative concepts and ideas',
      features: [
        { icon: '💡', title: 'Brainstorming', description: 'Generate creative ideas' },
        { icon: '🌟', title: 'Concept Development', description: 'Expand on initial ideas' },
        { icon: '🎯', title: 'Creative Direction', description: 'Focus creative energy' }
      ],
      placeholder: 'Help me brainstorm ideas for...',
      mode: 'Ideation Mode'
    }
  };

  const config = assistantConfig[assistant as keyof typeof assistantConfig] || assistantConfig['visual-creator'];

  return (
    <WorkspaceChatLayout
      workspaceTitle={config.title}
      workspaceDescription={config.description}
      workspaceIcon="🎨"
      workspaceColor="bg-purple-600"
      workspaceRoute="/dra-workspace/artist"
      avatarLetter="A"
      avatarGradient="from-purple-500 to-pink-500"
      features={config.features}
      placeholder={config.placeholder}
      mode={config.mode}
    />
  );
};

export default DraArtistWorkspaceChat;
