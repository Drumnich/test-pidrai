import React from 'react';

interface PersonaFeaturesProps {
  features: string[];
}

const PersonaFeatures: React.FC<PersonaFeaturesProps> = ({ features }) => {
  return (
    <div className="mb-10 max-w-4xl mx-auto">
      <ul className="flex flex-wrap gap-4">
        {features.map((feature, index) => (
          <li key={index} className="bg-white text-gray-700 rounded-lg px-4 py-2 shadow text-sm">
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PersonaFeatures;