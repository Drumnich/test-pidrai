import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface BillingToggleProps {
  billingCycle: 'monthly' | 'annual';
  onToggle: (cycle: 'monthly' | 'annual') => void;
}

const BillingToggle: React.FC<BillingToggleProps> = ({ billingCycle, onToggle }) => {
  return (
    <div className="flex justify-center mb-8">
      <div className="bg-muted rounded-full p-1 border">
        <div className="flex items-center">
          <Button
            variant={billingCycle === 'monthly' ? 'default' : 'ghost'}
            onClick={() => onToggle('monthly')}
            className={`rounded-full px-4 py-2 font-medium transition-all duration-200 ${
              billingCycle === 'monthly'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            size="sm"
          >
            Monthly
          </Button>
          
          <Button
            variant={billingCycle === 'annual' ? 'default' : 'ghost'}
            onClick={() => onToggle('annual')}
            className={`rounded-full px-4 py-2 font-medium transition-all duration-200 ${
              billingCycle === 'annual'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            size="sm"
          >
            Annual
            <Badge className="ml-2 bg-green-500 text-white text-xs px-2 py-1">
              Save 20%
            </Badge>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BillingToggle;