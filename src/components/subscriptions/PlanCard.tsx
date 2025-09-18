import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, X, Settings } from 'lucide-react';

interface Plan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  limitations: string[];
  icon: React.ReactNode;
  gradient: string;
  buttonText: string;
  disabled: boolean;
  current: boolean;
  popular?: boolean;
  highlight?: boolean;
}

interface PlanCardProps {
  plan: Plan;
  index: number;
  onSubscribe: (planId: string) => void;
  onManageSubscription: () => void;
  user: any;
}

const PlanCard: React.FC<PlanCardProps> = ({
  plan,
  index,
  onSubscribe,
  onManageSubscription,
  user
}) => {
  return (
    <Card 
      className={`relative transition-all duration-300 hover:shadow-lg group ${
        plan.popular && !plan.current
          ? 'ring-2 ring-blue-500 shadow-lg scale-105 bg-gray-900 border-gray-700' 
          : plan.current
            ? 'ring-2 ring-green-500 shadow-lg bg-gray-900 border-gray-700'
            : plan.highlight
              ? 'ring-2 ring-purple-500 shadow-lg bg-gray-900 border-gray-700'
              : 'bg-gray-900 border-gray-700 shadow-sm'
      } rounded-xl mt-8`}
      style={{animationDelay: `${index * 200}ms`}}
    >
      {plan.popular && !plan.current && (
        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 z-20">
          <Badge className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-full shadow-lg animate-float text-sm font-semibold border-0">
            🔥 Most Popular
          </Badge>
        </div>
      )}
      
      {plan.current && (
        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 z-20">
          <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-2 rounded-full shadow-lg text-sm font-semibold border-0">
            ✓ Current Plan
          </Badge>
        </div>
      )}

      <CardHeader className="text-center pb-6 pt-12">
        <div className={`flex justify-center mb-6 text-white p-3 rounded-xl bg-gradient-to-br ${plan.gradient} mx-auto w-fit shadow-sm`}>
          {plan.icon}
        </div>
        
        <CardTitle className="text-2xl font-bold text-white mb-2">
          {plan.name}
        </CardTitle>
        
        <div className="mb-4">
          <span className="text-4xl font-bold text-white">
            {plan.price}
          </span>
          <span className="text-gray-300 ml-2 text-lg">/{plan.period}</span>
        </div>
        
        <CardDescription className="text-gray-300 text-base px-4">
          {plan.description}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="px-6 pb-6">
        {/* Features Section */}
        <div className="mb-6">
          <h4 className="font-semibold text-white mb-4 text-base flex items-center">
            <Check className="h-4 w-4 text-green-500 mr-2" />
            What's included:
          </h4>
          <ul className="space-y-3">
            {plan.features.map((feature, featureIndex) => (
              <li key={featureIndex} className="flex items-start">
                <div className="flex-shrink-0 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center mr-3 mt-0.5">
                  <Check className="h-3 w-3 text-white" />
                </div>
                <span className="text-gray-300 text-sm leading-relaxed">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Limitations Section */}
        {plan.limitations.length > 0 && (
          <div className="mb-6 p-4 bg-gray-800 rounded-lg border border-gray-600">
            <h4 className="font-semibold text-white mb-3 text-sm flex items-center">
              <X className="h-4 w-4 text-gray-400 mr-2" />
              Limitations:
            </h4>
            <ul className="space-y-2">
              {plan.limitations.map((limitation, limitIndex) => (
                <li key={limitIndex} className="flex items-start">
                  <X className="h-3 w-3 text-gray-400 mr-3 flex-shrink-0 mt-1" />
                  <span className="text-gray-400 text-sm">{limitation}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        <Button
          onClick={() => {
            if (plan.current) {
              onManageSubscription();
            } else {
              onSubscribe(plan.id);
            }
          }}
          disabled={plan.disabled || (!user && plan.id !== 'free')}
          variant={plan.current ? "default" : plan.popular ? "default" : "outline"}
          className="w-full py-3 text-base font-medium"
        >
          {plan.current && (
            <Settings className="h-4 w-4 mr-2" />
          )}
          {plan.current ? 'Manage Subscription' : plan.buttonText}
        </Button>
        
        {!user && plan.id !== 'free' && (
          <p className="text-xs text-gray-400 mt-3 text-center bg-gray-800 py-2 px-3 rounded border border-gray-600">
            🔐 Sign in required to subscribe
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default PlanCard;