import React from 'react';
import { Card, CardContent } from "@/components/ui/card";

interface StatItem {
  icon: React.ComponentType<any>;
  number: string;
  label: string;
}

interface StatsGridProps {
  stats: StatItem[];
}

const StatsGrid: React.FC<StatsGridProps> = ({ stats }) => {
  return (
    <div className="grid md:grid-cols-3 gap-8 mb-16">
      {stats.map((stat, index) => (
        <Card 
          key={index} 
          className="card-cosmic text-center animate-fade-in hover-scale"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <CardContent className="glass-dark p-8">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-purple-800 rounded-full flex items-center justify-center pulse">
                <stat.icon className="h-8 w-8 text-white" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-2">{stat.number}</h3>
            <p className="text-gray-300">{stat.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default StatsGrid;