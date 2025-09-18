import React from 'react';

interface PersonaHeaderProps {
  name: string;
  icon: string;
  description: string;
  color: string;
}

const PersonaHeader: React.FC<PersonaHeaderProps> = ({ name, icon, description, color }) => {
  return (
    <div className={`rounded-2xl p-8 mb-8 text-white ${color} flex items-center gap-4`}>
      <span className="text-4xl">{icon}</span>
      <div>
        <h1 className="text-3xl font-bold mb-1">{name}</h1>
        <div className="text-lg">{description}</div>
      </div>
    </div>
  );
};

export default PersonaHeader;