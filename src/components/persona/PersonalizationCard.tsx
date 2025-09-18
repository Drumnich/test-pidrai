import React from 'react';

interface PersonalizationCardProps {
  personalization: {
    key: string;
    name: string;
    desc: string;
    color: string;
    popular?: boolean;
  };
  persona: string;
  onClick: () => void;
}

const PersonalizationCard: React.FC<PersonalizationCardProps> = ({ 
  personalization, 
  onClick 
}) => {
  return (
    <div
      className={`rounded-2xl shadow-lg p-6 bg-gradient-to-br ${personalization.color} text-white cursor-pointer hover:scale-105 transition-transform duration-200 relative`}
      onClick={onClick}
    >
      {personalization.popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-black text-white px-4 py-1 rounded-full text-xs font-semibold shadow-lg">
          🔥 Most Popular
        </div>
      )}
      <div className="font-bold text-lg mb-2">{personalization.name}</div>
      <div className="text-sm mb-2">{personalization.desc}</div>
      <button className="mt-2 w-full bg-white text-black font-semibold py-2 rounded-lg hover:bg-gray-100 transition">
        Start {personalization.name.replace(/^[^\s]+ /, '')}
      </button>
    </div>
  );
};

export default PersonalizationCard;