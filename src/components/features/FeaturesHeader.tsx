import React from 'react';
import { Zap } from 'lucide-react';

interface FeaturesHeaderProps {
  title: string;
  subtitle: string;
  badge?: {
    icon: React.ComponentType<any>;
    text: string;
  };
}

const FeaturesHeader: React.FC<FeaturesHeaderProps> = ({ title, subtitle, badge }) => {
  return (
    <div className="text-center space-y-6 mb-16 animate-fade-in">
      {badge && (
        <div className="inline-flex items-center space-x-2 glass-dark px-4 py-2 rounded-full border border-purple-500/30">
          <badge.icon className="h-4 w-4 text-purple-400" />
          <span className="text-sm text-purple-300 font-medium">{badge.text}</span>
        </div>
      )}
      
      <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
        {title}
      </h1>
      
      <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
        {subtitle}
      </p>
    </div>
  );
};

export default FeaturesHeader;