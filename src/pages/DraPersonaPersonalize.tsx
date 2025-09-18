
import React from 'react';
import { useParams } from 'react-router-dom';
import { PersonaHeader, PersonaFeatures, PersonalizationGrid, DirectChatCard } from '@/components/persona';
import { personaConfigs } from '@/data/personaConfigs';
import PageMeta from '@/ui/PageMeta';

const DraPersonaPersonalize = () => {
  const { persona } = useParams();
  const config = personaConfigs[persona as string] || personaConfigs['artist'];

  return (
    <>
      <PageMeta 
        title={`${config.name} AI Assistant - Pidra AI`}
        description={`Specialized AI assistants for ${config.name.toLowerCase()}. ${config.description}`}
      />
      <div className="min-h-screen bg-background py-12 px-4">
        <PersonaHeader 
          name={config.name}
          icon={config.icon}
          description={config.description}
          color={config.color}
        />
        <PersonaFeatures features={config.features} />
        <PersonalizationGrid 
          personalizations={config.personalizations}
          persona={persona as string}
          personaName={config.name}
        />
        <DirectChatCard 
          personaName={config.name}
          persona={persona as string}
        />
      </div>
    </>
  );
};

export default DraPersonaPersonalize;
