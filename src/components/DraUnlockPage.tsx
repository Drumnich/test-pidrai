import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bot, Lightbulb, MessageSquare, PlayCircle } from 'lucide-react';
import draLogo from '@/assets/dra-logo.png';

const DraUnlockPage: React.FC = () => {
  const examples = [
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
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Card className="text-center mb-8 card-cosmic">
          <CardHeader className="glass-dark rounded-t-2xl">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <img 
                  src={draLogo} 
                  alt="DRA Logo" 
                  className="h-16 w-16 object-contain"
                />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-white">
              Unlock Dra Assistant
            </CardTitle>
            <CardDescription className="text-lg text-gray-300 mt-2">
              Get personalized AI guidance for your transformation journey
            </CardDescription>
          </CardHeader>
          
          <CardContent className="py-6 glass-dark">
            <p className="text-gray-300 mb-6">
              Upgrade to the Pro plan ($25/month) to access this feature and unlock the full potential of AI for your workflow.
            </p>
            
            <div className="mb-6 p-4 glass-purple rounded-lg border border-purple-500/30">
              <p className="text-sm text-gray-300 mb-3">
                Please sign in to view subscription plans and upgrade your account.
              </p>
              <Button 
                onClick={() => window.location.href = '/auth'}
                className="btn-cosmic"
              >
                Sign In
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Examples Section */}
        <div className="mb-8">
          <h3 className="text-2xl font-semibold text-center mb-6 text-white">
            See What Dra Assistant Can Do
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {examples.map((example, index) => (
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
      </div>
    </div>
  );
};

export default DraUnlockPage;