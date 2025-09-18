import React from 'react';
import { Star, Users, TrendingUp } from 'lucide-react';
const SocialProof: React.FC = () => {
  const stats = [{
    icon: <Star className="h-5 w-5" />,
    value: "4.9/5",
    label: "User Rating"
  }, {
    icon: <TrendingUp className="h-5 w-5" />,
    value: "95%",
    label: "Success Rate"
  }];
  return <div className="text-center mb-12">
      <div className="flex justify-center space-x-8 mb-8">
        {stats.map((stat, index) => <div key={index} className="text-center">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground mb-2`}>
              {stat.icon}
            </div>
            <div className="text-xl font-bold text-foreground">{stat.value}</div>
            <div className="text-sm text-muted-foreground">{stat.label}</div>
          </div>)}
      </div>

      
    </div>;
};
export default SocialProof;