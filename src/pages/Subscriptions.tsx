import React, { useState } from 'react';
import { Check, X, Star, Sparkles, Settings, Gift } from 'lucide-react';
import draLogo from '@/assets/dra-logo.png';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import SubscriptionGate from '@/components/SubscriptionGate';
import LoadingScreen from '@/components/ui/LoadingScreen';
import TrustBadges from '@/components/subscriptions/TrustBadges';
import SocialProof from '@/components/subscriptions/SocialProof';
import Footer from '@/components/Footer';
const Subscriptions = () => {
  const {
    user
  } = useAuth();
  const {
    subscription_tier,
    checkSubscription,
    loading: subscriptionLoading
  } = useSubscriptionContext();
  const handleSubscribe = async (tier: string) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to subscribe to a plan.",
        variant: "destructive"
      });
      return;
    }
    try {
      const {
        data,
        error
      } = await supabase.functions.invoke('create-checkout', {
        body: {
          tier
        }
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
        variant: "destructive"
      });
    }
  };
  const handleManageSubscription = async () => {
    if (!user) return;
    try {
      const {
        data,
        error
      } = await supabase.functions.invoke('customer-portal');
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error opening customer portal:', error);
      toast({
        title: "Error",
        description: "Failed to open subscription management. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Get the current subscription tier, defaulting to 'free' if not set
  const currentTier = subscription_tier || 'free';
  const plans = [{
    id: 'free',
    name: 'Explorer',
    price: '$0',
    period: 'forever',
    subtitle: 'Start Your Discovery',
    description: 'Perfect for exploring what AI can do for you',
    features: ['Browse complete AI tools directory', 'Access learning materials & guides', 'Community forum access', 'Basic profile management'],
    limitations: ['No Dra conversations', 'No Pi orchestrator access', 'Community support only'],
    icon: <Star className="h-6 w-6" />,
    gradient: 'from-gray-500 to-gray-700',
    accent: 'gray',
    buttonText: currentTier === 'free' ? 'Current Plan' : 'Free Forever',
    disabled: currentTier === 'free',
    current: currentTier === 'free',
    highlight: false,
    order: 1
  }, {
    id: 'pidra-ai',
    name: 'Pidra AI',
    price: '$25',
    period: 'per month',
    subtitle: 'All Dra AI Assistants',
    description: 'Access to all Dra AI assistants and conversational features',
    features: ['Everything in Explorer', 'All Dra AI assistants access', '200 AI chat sessions monthly', 'Personalized recommendations', 'Advanced prompt library', 'Custom workflow suggestions', 'Priority email support', 'Progress tracking & insights', 'AI-powered goal setting'],
    limitations: ['No Pi orchestrator access', 'No music creation features', 'Monthly conversation limits'],
    icon: <img src={draLogo} alt="Dra Logo" className="h-6 w-6" />,
    gradient: 'from-purple-600 to-purple-800',
    accent: 'purple',
    buttonText: currentTier === 'pidra-ai' ? 'Current Plan' : currentTier === 'all-pidrai' ? 'Downgrade to Pidra AI' : 'Start AI Journey',
    disabled: currentTier === 'pidra-ai',
    current: currentTier === 'pidra-ai',
    popular: true,
    highlight: true,
    order: 2
  }, {
    id: 'all-pidrai',
    name: 'All Pidrai',
    price: '$35',
    period: 'per month',
    subtitle: 'Complete AI Platform Access',
    description: 'Everything including music creation, Pi Orchestrator and Pi Optimizer',
    features: ['Everything in Pidra AI', 'Full Pidra Orchestrator access', 'Pi Orchestrator and Pi Optimizer', 'AI Music creation features', '1000 AI conversations monthly', 'Advanced project planning', 'Multi-AI workflow automation', 'Custom AI model integration', 'White-glove premium support', 'Unlimited prompt templates', 'Early feature access', 'API access & integrations', 'Team collaboration tools', 'Advanced analytics dashboard', 'Custom AI training assistance'],
    limitations: [],
    icon: <img src="/lovable-uploads/d2b137f4-7c1d-4af4-95a1-7310bb0af056.png" alt="Pi Logo" className="h-6 w-6" />,
    gradient: 'from-purple-700 to-pink-600',
    accent: 'pink',
    buttonText: currentTier === 'all-pidrai' ? 'Current Plan' : 'Get Everything',
    disabled: currentTier === 'all-pidrai',
    current: currentTier === 'all-pidrai',
    premium: true,
    highlight: true,
    order: 3
  }];
  if (subscriptionLoading) {
    return <LoadingScreen message="Checking your subscription..." />;
  }
  return <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Simplified Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center space-x-2 bg-card px-4 py-2 rounded-full mb-6 border">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">Choose Your AI Plan</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 tracking-tight">
            Unlock Your AI Journey
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            From curious explorer to AI master. Choose the perfect plan to accelerate your transformation.
          </p>
        </div>

        {/* Social Proof */}
        <SocialProof />


        {/* Simplified Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 mb-16 items-stretch">
          {plans.map((plan, index) => <Card key={plan.id} className={`relative transition-all duration-300 hover:shadow-lg group ${plan.popular && !plan.current ? 'ring-2 ring-primary shadow-lg border-primary/20' : plan.premium && !plan.current ? 'ring-2 ring-secondary shadow-lg border-secondary/20' : plan.current ? 'ring-2 ring-green-500 shadow-lg border-green-500/20' : ''} ${plan.current ? 'bg-green-900/20 dark:bg-green-900/30' : 'bg-card hover:bg-card/80'} rounded-2xl overflow-hidden`}>
              {plan.popular && !plan.current && <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
                  <Badge className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </Badge>
                </div>}
              
              {plan.premium && !plan.current && <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
                  <Badge className="bg-secondary text-secondary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                    Premium
                  </Badge>
                </div>}
              
              {plan.current && <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
                  <Badge className="bg-green-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Current Plan
                  </Badge>
                </div>}
              

              <CardHeader className={`text-center pt-8 pb-6 ${plan.popular || plan.premium || plan.current ? 'pt-12' : ''}`}>
                <div className={`flex justify-center mb-4 rounded-xl bg-gradient-to-br ${plan.gradient} mx-auto w-fit p-3 text-white`}>
                  {plan.icon}
                </div>
                
                <div className="mb-4">
                  <CardTitle className={`font-bold text-foreground mb-2 text-2xl`}>
                    {plan.name}
                  </CardTitle>
                  <p className={`text-muted-foreground font-medium text-base`}>
                    {plan.subtitle}
                  </p>
                </div>
                
                <div className="mb-4">
                  <div className="flex items-center justify-center space-x-2">
                    <span className={`font-bold text-foreground text-4xl`}>
                      {plan.price}
                    </span>
                  </div>
                  <span className={`text-muted-foreground text-base`}>/{plan.period}</span>
                </div>
                
                <CardDescription className={`text-muted-foreground font-medium text-base`}>
                  {plan.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent className={`p-6 flex-1 flex flex-col justify-between`}>
                {/* Features Section */}
                <div className="mb-6 flex-1">
                  <h4 className={`font-semibold text-foreground mb-4 flex items-center text-base`}>
                    <Check className={`text-green-500 mr-2 h-4 w-4`} />
                    What's included:
                  </h4>
                  <ul className={`space-y-3`}>
                    {plan.features.map((feature, featureIndex) => <li key={featureIndex} className="flex items-start">
                        <div className={`flex-shrink-0 bg-green-500 rounded-full flex items-center justify-center mr-3 mt-0.5 w-5 h-5`}>
                          <Check className={`text-white h-3 w-3`} />
                        </div>
                        <span className={`text-muted-foreground leading-relaxed text-sm`}>{feature}</span>
                      </li>)}
                  </ul>
                </div>

                {/* Limitations Section */}
                {plan.limitations.length > 0 && <div className="mb-6 p-3 bg-muted rounded-lg border">
                    <h4 className="font-medium text-foreground mb-2 text-sm flex items-center">
                      <X className="h-4 w-4 text-muted-foreground mr-2" />
                      Limitations:
                    </h4>
                    <ul className="space-y-1">
                      {plan.limitations.map((limitation, limitIndex) => <li key={limitIndex} className="flex items-start">
                          <X className="h-3 w-3 text-muted-foreground mr-2 flex-shrink-0 mt-1" />
                          <span className="text-muted-foreground text-sm">{limitation}</span>
                        </li>)}
                    </ul>
                  </div>}
                
                <Button onClick={() => {
              if (plan.current) {
                handleManageSubscription();
              } else {
                handleSubscribe(plan.id);
              }
            }} disabled={plan.disabled || !user && plan.id !== 'free'} className={`w-full font-semibold rounded-lg transition-all duration-200 py-3 text-base ${plan.current ? 'bg-green-500 text-white hover:bg-green-600' : plan.popular && !plan.current ? 'bg-primary text-primary-foreground hover:bg-primary/90' : plan.premium && !plan.current ? 'bg-secondary text-secondary-foreground hover:bg-secondary/90' : plan.highlight ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-muted text-muted-foreground border border-border hover:bg-muted/80'}`}>
                  {plan.current && <Settings className={`mr-2 h-4 w-4`} />}
                  {plan.current ? 'Manage Subscription' : plan.buttonText}
                </Button>
                
                {!user && plan.id !== 'free' && <p className={`text-muted-foreground mt-3 text-center bg-muted py-2 px-3 rounded text-xs`}>
                    Sign in required to subscribe
                  </p>}
              </CardContent>
            </Card>)}
        </div>

        {/* Trust Badges */}
        <TrustBadges />

        {/* Enhanced FAQ Section */}
        <div className="mt-32 animate-fade-in animation-delay-2000">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-cosmic mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-gray-300">Everything you need to know about our plans</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {[{
            question: "Can I change plans anytime?",
            answer: "Absolutely! You can upgrade or downgrade your plan at any time through our billing portal. Changes take effect immediately."
          }, {
            question: "What happens if I exceed my chat limit?",
            answer: "You'll receive a notification when approaching your limit. Simply upgrade to continue, or wait for your monthly reset."
          }, {
            question: "Is there a free trial for paid plans?",
            answer: "Our Explorer plan gives you full access to discover our platform. Paid plans start immediately with full access to premium features."
          }, {
            question: "How do refunds work?",
            answer: "We offer prorated refunds for annual subscriptions within 30 days. Monthly subscriptions can be canceled anytime to prevent future charges."
          }, {
            question: "What makes Pi special?",
            answer: "Pi provides advanced project planning, workflow automation, and the highest conversation limits for power users."
          }, {
            question: "Do you offer team or enterprise plans?",
            answer: "Currently, our plans are designed for individual users. Team features are coming soon - stay tuned for updates!"
          }].map((faq, index) => <Card key={index} className="card-cosmic p-8 border border-purple-500/30 hover:border-purple-400/50 transition-all duration-300 hover-lift bg-gradient-to-br from-gray-900 to-purple-900/20 hover:from-purple-900/10 hover:to-blue-900/10 rounded-2xl shadow-lg hover:shadow-xl animate-scale-in" style={{
            animationDelay: `${2000 + index * 100}ms`
          }}>
                <h3 className="font-bold text-white mb-3 text-lg">{faq.question}</h3>
                <p className="text-gray-300 leading-relaxed">{faq.answer}</p>
              </Card>)}
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-32 text-center animate-fade-in animation-delay-4000">
          
        </div>
      </div>
      <Footer />
    </div>;
};
export default Subscriptions;