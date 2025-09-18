import React from 'react';

interface SectionHeaderProps {
  badge: {
    icon: React.ComponentType<any>;
    text: string;
  };
  title: string;
  subtitle: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ badge, title, subtitle }) => {
  return (
    <div className="text-center space-y-6 mb-12 animate-fade-in">
      <div className="inline-flex items-center space-x-2 glass-dark px-4 py-2 rounded-full border border-purple-500/30">
        <badge.icon className="h-4 w-4 text-purple-400" />
        <span className="text-sm text-purple-300 font-medium">{badge.text}</span>
      </div>
      
      <h2 className="text-4xl font-bold text-white">{title}</h2>
      <p className="text-lg text-gray-300 max-w-3xl mx-auto">
        {subtitle}
      </p>
    </div>
  );
};

export default SectionHeader;