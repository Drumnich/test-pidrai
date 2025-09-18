
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, Zap, Bot, PlayCircle, MessageSquare, Lightbulb, Music } from 'lucide-react';
import SubscriptionPlans from './SubscriptionPlans';
import { useAuth } from '@/contexts/AuthContext';
import LoadingScreen from '@/components/ui/LoadingScreen';

interface SubscriptionGateProps {
  feature: 'assistant' | 'orchestrator' | 'music';
  children: React.ReactNode;
  hasAccess: boolean;
  currentTier: string;
  onPlanChange?: () => void;
  subscriptionLoading?: boolean;
}

const SubscriptionGate: React.FC<SubscriptionGateProps> = ({
  feature,
  children,
  hasAccess,
  currentTier,
  onPlanChange,
  subscriptionLoading = false
}) => {
  const { user } = useAuth();

  if (subscriptionLoading) {
    return <LoadingScreen message="Checking your subscription..." />;
  }

  if (hasAccess) {
    return <>{children}</>;
  }

  const featureConfig = {
    assistant: {
      title: 'Dra AI Assistants',
      description: 'Get personalized AI guidance from all Dra assistants',
      icon: <Bot className="h-12 w-12 text-purple-400" />,
      requiredPlan: '$25/month Pidra AI plan',
      examples: [
        {
          title: 'Personal Learning Assistant',
          description: 'Ask Dra to help you understand complex topics, create study plans, or summarize lengthy documents.',
          icon: <Lightbulb className="h-6 w-6 text-purple-400" />,
          example: 'Example: "Dra, can you help me create a 30-day learning plan for mastering JavaScript?"'
        },
        {
          title: 'Career Guidance',
          description: 'Get personalized advice on career transitions, skill development, and professional growth.',
          icon: <MessageSquare className="h-6 w-6 text-purple-400" />,
          example: 'Example: "Dra, I want to transition from marketing to data science. What steps should I take?"'
        },
        {
          title: 'Creative Project Support',
          description: 'Brainstorm ideas, get feedback on your work, and overcome creative blocks with AI assistance.',
          icon: <PlayCircle className="h-6 w-6 text-purple-400" />,
          example: 'Example: "Dra, help me brainstorm unique content ideas for my photography blog."'
        }
      ]
    },
    orchestrator: {
      title: 'Pi Orchestrator & Optimizer',
      description: 'Advanced AI project planning and execution capabilities',
      icon: <Zap className="h-12 w-12 text-purple-400" />,
      requiredPlan: '$35/month All Pidrai plan',
      examples: [
        {
          title: 'Project Management',
          description: 'Plan, organize, and track complex projects with AI-powered insights and automation.',
          icon: <Lightbulb className="h-6 w-6 text-purple-400" />,
          example: 'Example: "Pi, create a project timeline for launching my e-commerce website in 3 months."'
        },
        {
          title: 'Workflow Automation',
          description: 'Automate repetitive tasks and create efficient workflows that save time and reduce errors.',
          icon: <MessageSquare className="h-6 w-6 text-purple-400" />,
          example: 'Example: "Pi, set up an automated content creation workflow for my social media channels."'
        },
        {
          title: 'Strategic Planning',
          description: 'Get AI assistance with business strategy, goal setting, and resource allocation.',
          icon: <PlayCircle className="h-6 w-6 text-purple-400" />,
          example: 'Example: "Pi, help me develop a go-to-market strategy for my new SaaS product."'
        }
      ]
    },
    music: {
      title: 'AI Music Creation',
      description: 'Generate custom music tracks with advanced AI technology',
      icon: <Music className="h-12 w-12 text-purple-400" />,
      requiredPlan: '$35/month All Pidrai plan',
      examples: [
        {
          title: 'Custom Music Generation',
          description: 'Create original music tracks in any genre with AI-powered composition tools.',
          icon: <Music className="h-6 w-6 text-purple-400" />,
          example: 'Example: "Generate a lo-fi hip-hop track for my podcast intro with a chill, atmospheric vibe."'
        },
        {
          title: 'Style & Genre Control',
          description: 'Fine-tune your music with advanced controls for style, mood, instruments, and tempo.',
          icon: <Lightbulb className="h-6 w-6 text-purple-400" />,
          example: 'Example: "Create an upbeat electronic dance track with synthesizers and a 128 BPM tempo."'
        },
        {
          title: 'Professional Quality Output',
          description: 'Download high-quality audio files ready for use in your projects, videos, or performances.',
          icon: <PlayCircle className="h-6 w-6 text-purple-400" />,
          example: 'Example: "Export my ambient track as a high-quality WAV file for my meditation app."'
        }
      ]
    }
  };

  const config = featureConfig[feature];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Card className="text-center mb-8 card-cosmic">
        <CardHeader className="glass-dark rounded-t-2xl">
          <div className="flex justify-center mb-4">
            <div className="relative">
              {config.icon}
              <Lock className="h-6 w-6 absolute -bottom-1 -right-1 bg-gray-800 text-purple-400 rounded-full p-1 border-2 border-purple-500/50" />
            </div>
          </div>
          <CardTitle className="text-2xl font-semibold text-white">
            Unlock {config.title}
          </CardTitle>
          <CardDescription className="text-lg text-gray-300 mt-2">
            {config.description}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="py-6 glass-dark">
          <p className="text-gray-300 mb-6">
            Upgrade to the {config.requiredPlan} to access this feature and unlock the full potential of AI for your workflow.
          </p>
          
          {!user && (
            <div className="mb-6 p-4 glass-purple rounded-lg border border-purple-500/30">
              <p className="text-sm text-gray-300">
                Please sign in to view subscription plans and upgrade your account.
              </p>
              <Button 
                onClick={() => window.location.href = '/auth'}
                className="mt-3 btn-cosmic"
              >
                Sign In
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Examples Section */}
      <div className="mb-8">
        <h3 className="text-2xl font-semibold text-center mb-6 text-white">
          See What {config.title} Can Do
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {config.examples.map((example, index) => (
            <Card key={index} className="card-cosmic hover:shadow-lg transition-shadow duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3 mb-2">
                  {example.icon}
                  <CardTitle className="text-lg font-semibold text-white">
                    {example.title}
                  </CardTitle>
                </div>
                <CardDescription className="text-gray-300">
                  {example.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="glass-purple rounded-lg p-3 border-l-4 border-purple-500">
                  <p className="text-sm text-gray-300 font-medium">
                    {example.example}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {user && (
        <div>
          <h2 className="text-2xl font-semibold text-center mb-8 text-white">
            Choose Your Plan
          </h2>
          <SubscriptionPlans 
            currentTier={currentTier} 
            onPlanChange={onPlanChange}
            hideManagementSection={true}
          />
        </div>
      )}
    </div>
  );
};

export default SubscriptionGate;
