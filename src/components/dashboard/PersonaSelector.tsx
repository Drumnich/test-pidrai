import React from 'react';
import { Bot, GraduationCap } from 'lucide-react';

interface PersonaSelectorProps {
  persona: 'original' | 'student' | 'artist';
  onPersonaChange: (persona: 'original' | 'student' | 'artist') => void;
}

const PersonaSelector: React.FC<PersonaSelectorProps> = ({ persona, onPersonaChange }) => {
  const personas = [
    { key: 'original' as const, label: 'Dra Original', icon: Bot },
    { key: 'student' as const, label: 'Dra Student', icon: GraduationCap },
    { key: 'artist' as const, label: 'Dra Artist', icon: Bot },
  ];

  return (
    <div className="flex justify-center">
      <div className="glass-dark rounded-2xl p-2 shadow-lg border border-purple-500/30">
        {personas.map((p, index) => (
          <button
            key={p.key}
            onClick={() => onPersonaChange(p.key)}
            className={`px-6 py-3 rounded-xl transition-all duration-300 font-medium ${
              index > 0 ? 'mx-2' : ''
            } ${
              persona === p.key
                ? 'bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-lg pulse'
                : 'text-gray-300 hover:bg-purple-500/10 hover:text-purple-400'
            }`}
          >
            <p.icon className="h-4 w-4 mr-2 inline" />
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PersonaSelector;