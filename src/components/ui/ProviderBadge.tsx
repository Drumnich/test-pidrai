import React from 'react';
import { Brain, Camera, Music, Search } from 'lucide-react';
import { Badge } from './badge';

interface ProviderBadgeProps {
  provider: 'openai' | 'perplexity' | 'dalle' | 'suno';
  className?: string;
}

const providerConfig = {
  openai: {
    label: 'OpenAI',
    icon: Brain,
    color: 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border-green-200 dark:from-green-900/20 dark:to-emerald-900/20 dark:text-green-300 dark:border-green-800'
  },
  perplexity: {
    label: 'Perplexity',
    icon: Search,
    color: 'bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 border-blue-200 dark:from-blue-900/20 dark:to-cyan-900/20 dark:text-blue-300 dark:border-blue-800'
  },
  dalle: {
    label: 'DALL·E',
    icon: Camera,
    color: 'bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 border-purple-200 dark:from-purple-900/20 dark:to-pink-900/20 dark:text-purple-300 dark:border-purple-800'
  },
  suno: {
    label: 'Suno',
    icon: Music,
    color: 'bg-gradient-to-r from-orange-50 to-yellow-50 text-orange-700 border-orange-200 dark:from-orange-900/20 dark:to-yellow-900/20 dark:text-orange-300 dark:border-orange-800'
  }
};

export const ProviderBadge: React.FC<ProviderBadgeProps> = ({ provider, className = '' }) => {
  const config = providerConfig[provider];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={`${config.color} ${className} flex items-center gap-1.5 text-xs font-medium`}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
};