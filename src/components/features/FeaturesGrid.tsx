import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface FeatureItem {
  icon: React.ComponentType<any>;
  title: string;
  description: string;
  path: string;
}

interface FeatureCardProps {
  feature: FeatureItem;
  onNavigate: (path: string) => void;
  index: number;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ feature, onNavigate, index }) => {
  return (
    <Card 
      className="card-cosmic hover-scale transition-all duration-300 cursor-pointer animate-fade-in"
      onClick={() => onNavigate(feature.path)}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <CardHeader className="glass-dark">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-purple-800 rounded-xl flex items-center justify-center pulse">
            <feature.icon className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-xl text-white">{feature.title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="glass-dark">
        <CardDescription className="text-gray-300 leading-relaxed">
          {feature.description}
        </CardDescription>
      </CardContent>
    </Card>
  );
};

interface FeaturesGridProps {
  features: FeatureItem[];
  onNavigate: (path: string) => void;
}

const FeaturesGrid: React.FC<FeaturesGridProps> = ({ features, onNavigate }) => {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
      {features.map((feature, index) => (
        <FeatureCard 
          key={index}
          feature={feature}
          onNavigate={onNavigate}
          index={index}
        />
      ))}
    </div>
  );
};

export default FeaturesGrid;