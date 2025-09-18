import React from 'react';
import { Shield, Lock, CreditCard, Zap } from 'lucide-react';

const TrustBadges: React.FC = () => {
  const badges = [
    {
      icon: <Shield className="h-4 w-4" />,
      title: "100% Secure",
      subtitle: "SSL Encrypted"
    },
    {
      icon: <Lock className="h-4 w-4" />,
      title: "Privacy First",
      subtitle: "Data Protected"
    },
    {
      icon: <CreditCard className="h-4 w-4" />,
      title: "Secure Payments",
      subtitle: "Stripe Powered"
    },
    {
      icon: <Zap className="h-4 w-4" />,
      title: "Instant Access",
      subtitle: "No Setup Fees"
    }
  ];

  return (
    <div className="flex flex-wrap justify-center gap-4 mb-12">
      {badges.map((badge, index) => (
        <div
          key={index}
          className="flex items-center space-x-2 bg-muted px-3 py-2 rounded-lg border"
        >
          <div className="text-muted-foreground">
            {badge.icon}
          </div>
          <div>
            <div className="text-foreground font-medium text-sm">{badge.title}</div>
            <div className="text-muted-foreground text-xs">{badge.subtitle}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TrustBadges;