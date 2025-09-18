import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageCircle, Book, Zap, Users, ArrowRight } from 'lucide-react';

const helpCategories = [
  {
    icon: MessageCircle,
    title: 'Getting Started',
    description: 'Learn the basics of using Pidrai AI assistants',
    articles: [
      'How to start your first conversation',
      'Understanding AI personas',
      'Tips for better prompts',
      'Managing your chat sessions'
    ],
    badge: 'Popular'
  },
  {
    icon: Zap,
    title: 'AI Features',
    description: 'Discover powerful AI capabilities',
    articles: [
      'Image generation with DALL-E',
      'File generation and downloads',
      'Using specialized assistants',
      'Understanding AI limitations'
    ]
  },
  {
    icon: Users,
    title: 'Account & Billing',
    description: 'Manage your account and subscription',
    articles: [
      'Subscription plans explained',
      'How to upgrade your plan',
      'Managing your profile',
      'Billing and payment issues'
    ]
  },
  {
    icon: Book,
    title: 'Troubleshooting',
    description: 'Solutions to common problems',
    articles: [
      'Chat not loading',
      'AI not responding',
      'File download issues',
      'Login problems'
    ]
  }
];

const HelpCategories = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
      {helpCategories.map((category, index) => {
        const IconComponent = category.icon;
        return (
          <Card key={index} className="bg-gray-900/50 border-purple-500/30 hover:border-purple-400/50 transition-all duration-300 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-purple-800 rounded-lg flex items-center justify-center">
                    <IconComponent className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-white">{category.title}</CardTitle>
                    <CardDescription className="text-gray-400">{category.description}</CardDescription>
                  </div>
                </div>
                {category.badge && (
                  <Badge variant="secondary" className="bg-purple-600/20 text-purple-300 border-purple-500/30">
                    {category.badge}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {category.articles.map((article, articleIndex) => (
                  <li key={articleIndex}>
                    <a href="#" className="text-gray-300 hover:text-purple-400 transition-colors text-sm flex items-center group">
                      <ArrowRight className="h-3 w-3 mr-2 group-hover:translate-x-1 transition-transform" />
                      {article}
                    </a>
                  </li>
                ))}
              </ul>
              <Button variant="ghost" className="w-full mt-4 text-purple-400 hover:text-purple-300 hover:bg-purple-600/10">
                View All Articles
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default HelpCategories;