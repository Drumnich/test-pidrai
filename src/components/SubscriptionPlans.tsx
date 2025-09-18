
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Star, Zap } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface SubscriptionPlansProps {
  currentTier?: string;
  onPlanChange?: () => void;
  hideManagementSection?: boolean;
}

const SubscriptionPlans: React.FC<SubscriptionPlansProps> = ({ 
  currentTier = 'free', 
  onPlanChange,
  hideManagementSection = false
}) => {
  const { user } = useAuth();

  const handleSubscribe = async (tier: string) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to subscribe to a plan.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { tier },
      });

      if (error) throw error;

      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast({
        title: "Error",
        description: "Failed to start checkout process. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getButtonText = (planId: string, planName: string) => {
    if (currentTier === planId) {
      return 'Current Plan';
    }
    
    // Define tier hierarchy
    const tierHierarchy = { 'free': 0, 'pidra-ai': 1, 'all-pidrai': 2 };
    const currentTierLevel = tierHierarchy[currentTier as keyof typeof tierHierarchy] || 0;
    const planTierLevel = tierHierarchy[planId as keyof typeof tierHierarchy] || 0;
    
    if (planTierLevel > currentTierLevel) {
      return `Upgrade to ${planName}`;
    } else if (planTierLevel < currentTierLevel) {
      return `Downgrade to ${planName}`;
    }
    
    return `Switch to ${planName}`;
  };

  const plans = [
    {
      id: 'free',
      name: 'Explorer',
      price: '$0',
      period: 'forever',
      description: 'Perfect for exploring our platform',
      features: [
        'Browse AI tools directory',
        'Access prompt guide only',
        'Community support',
        'Basic profile management'
      ],
      icon: <Star className="h-6 w-6" />,
      disabled: currentTier === 'free'
    },
    {
      id: 'pidra-ai',
      name: 'Pidra AI',
      price: '$25',
      period: 'per month',
      description: 'Access to all Dra AI assistants and conversations',
      features: [
        'Everything in Free',
        'All Dra AI assistants access',
        '200 AI conversations per month',
        'Personalized recommendations',
        'Priority support'
      ],
      icon: <Check className="h-6 w-6" />,
      disabled: currentTier === 'pidra-ai',
      popular: true
    },
    {
      id: 'all-pidrai',
      name: 'All Pidrai',
      price: '$35',
      period: 'per month',
      description: 'Complete access to all features including music creation',
      features: [
        'Everything in Pidra AI',
        'Pidra Orchestrator access',
        'Pi Orchestrator and Pi Optimizer',
        'Music creation with AI',
        '1000 AI conversations per month',
        'Advanced project planning',
        'Custom AI workflows',
        'Premium support'
      ],
      icon: <Zap className="h-6 w-6" />,
      disabled: currentTier === 'all-pidrai'
    }
  ];

  return (
    <div className="pt-8 pb-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {plans.map((plan) => (
          <Card 
            key={plan.id} 
            className={`relative overflow-visible ${plan.popular ? 'ring-2 ring-black' : ''} ${
              currentTier === plan.id ? 'bg-light-blue border-black' : ''
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 z-30">
                <Badge className="bg-black text-white px-4 py-2 text-sm font-semibold shadow-lg border-0 whitespace-nowrap">
                  🔥 Most Popular
                </Badge>
              </div>
            )}
            
            <CardHeader className="text-center pt-12">
              <div className="flex justify-center mb-2 text-black">
                {plan.icon}
              </div>
              <CardTitle className="text-xl font-semibold">{plan.name}</CardTitle>
              <div className="mt-2">
                <span className="text-3xl font-bold text-black">{plan.price}</span>
                <span className="text-gray-600 ml-1">/{plan.period}</span>
              </div>
              <CardDescription className="mt-2">{plan.description}</CardDescription>
            </CardHeader>
            
            <CardContent>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <Check className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Button
                onClick={() => plan.id !== 'free' && handleSubscribe(plan.id)}
                disabled={plan.disabled || !user}
                className={`w-full ${
                  plan.disabled 
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
                    : plan.popular 
                      ? 'bg-black text-white hover:bg-gray-800' 
                      : 'bg-white text-black border border-black hover:bg-light-blue'
                }`}
                variant={plan.popular ? 'default' : 'outline'}
              >
                {plan.disabled && currentTier === plan.id && (
                  <Check className="h-4 w-4 mr-2" />
                )}
                {getButtonText(plan.id, plan.name)}
              </Button>
              
              {!user && plan.id !== 'free' && (
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Sign in required
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SubscriptionPlans;
