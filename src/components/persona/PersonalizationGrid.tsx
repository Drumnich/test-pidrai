import React from 'react';
import { useNavigate } from 'react-router-dom';
import PersonalizationCard from './PersonalizationCard';

interface Personalization {
  key: string;
  name: string;
  desc: string;
  color: string;
  popular?: boolean;
}

interface PersonalizationGridProps {
  personalizations: Personalization[];
  persona: string;
  personaName: string;
}

const PersonalizationGrid: React.FC<PersonalizationGridProps> = ({ 
  personalizations, 
  persona, 
  personaName 
}) => {
  const navigate = useNavigate();

  return (
    <>
      <h2 className="text-2xl font-bold mb-6 text-center">
        Choose Your {personaName} AI Assistant
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
        {personalizations.map((personalization) => (
          <PersonalizationCard
            key={personalization.key}
            personalization={personalization}
            persona={persona}
            onClick={() => navigate(`/dra-chat/${persona}/${personalization.key}`)}
          />
        ))}
      </div>
    </>
  );
};

export default PersonalizationGrid;