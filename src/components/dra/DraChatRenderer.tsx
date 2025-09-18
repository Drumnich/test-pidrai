import React from 'react';
import AIAssistantArtist from '@/components/AIAssistantArtist';
import AIAssistantStudent from '@/components/AIAssistantStudent';
import AIAssistantBusiness from '@/components/AIAssistantBusiness';
import AIAssistantBusinessSpecific from '@/components/AIAssistantBusinessSpecific';
import AIAssistantDeveloper from '@/components/AIAssistantDeveloper';
import AIAssistantExecutive from '@/components/AIAssistantExecutive';
import AIAssistantAnalyst from '@/components/AIAssistantAnalyst';
import AIAssistant from '@/components/AIAssistant';

interface DraChatRendererProps {
  persona?: string;
  subassistant?: string;
  workspace?: string;
  assistant?: string;
}

const DraChatRenderer: React.FC<DraChatRendererProps> = ({
  persona,
  subassistant,
  workspace,
  assistant
}) => {
  // Handle workspace routes
  if (workspace && assistant) {
    return <AIAssistantBusinessSpecific />;
  }
  
  // Handle persona routes
  switch (persona) {
    case 'artist':
      return <AIAssistantArtist />;
    case 'student':
      return <AIAssistantStudent />;
    case 'business':
      // Use specific business assistant if subassistant is provided
      if (subassistant) {
        return <AIAssistantBusinessSpecific />;
      }
      return <AIAssistantBusiness />;
    case 'developer':
      return <AIAssistantDeveloper />;
    case 'executive':
      return <AIAssistantExecutive />;
    case 'analyst':
      return <AIAssistantAnalyst />;
    default:
      return <AIAssistant />;
  }
};

export default DraChatRenderer;