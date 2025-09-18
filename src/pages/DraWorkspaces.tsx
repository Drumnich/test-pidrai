
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import SubscriptionGate from '@/components/SubscriptionGate';
import LoadingScreen from '@/components/ui/LoadingScreen';
import NavigationSidebar from '@/components/NavigationSidebar';
import WorkspaceGrid from '@/components/workspaces/WorkspaceGrid';
import PageMeta from '@/ui/PageMeta';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

const DraWorkspaces = () => {
  const { user } = useAuth();
  const { loading: subscriptionLoading, hasAccess, subscription_tier, checkSubscription } = useSubscriptionContext();
  const [activeTab, setActiveTab] = useState('discover');
  const [activeCategory, setActiveCategory] = useState('all');

  // Show loading while checking subscription
  if (subscriptionLoading) {
    return <LoadingScreen message="Checking your access..." />;
  }

  // Check subscription access
  if (!hasAccess('assistant')) {
    return (
      <SubscriptionGate
        feature="assistant"
        hasAccess={false}
        currentTier={subscription_tier}
        onPlanChange={checkSubscription}
        subscriptionLoading={subscriptionLoading}
      >
        <div />
      </SubscriptionGate>
    );
  }

  return (
    <div className="min-h-screen flex">
      <PageMeta
        title="Workspaces – Dra"
        description="Access your specialized AI workspaces for different professional roles"
        canonicalUrl={typeof window !== 'undefined' ? `${window.location.origin}/agents` : undefined}
        openGraph={{
          title: 'Your Workspaces – Dra',
          description: 'Focused environments designed for your professional roles',
          url: typeof window !== 'undefined' ? `${window.location.origin}/agents` : undefined,
          type: 'website',
        }}
      />
      
      <NavigationSidebar />

      <div className="flex-1 px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">Agents</h1>
            <p className="text-muted-foreground">Create and explore custom AI agents with tailored instructions and diverse skills.</p>
          </div>
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="h-4 w-4 mr-2" />
            Create Agent
          </Button>
        </div>

        {/* Main Navigation Tabs */}
        <div className="flex items-center space-x-1 mb-8 p-1 bg-muted rounded-lg w-fit">
          {['discover', 'team-agents', 'my-agents', 'saved'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab === 'discover' && 'Discover'}
              {tab === 'team-agents' && 'Team Agents'}
              {tab === 'my-agents' && 'My Agents'}
              {tab === 'saved' && 'Saved'}
            </button>
          ))}
        </div>

        {/* Section Title */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">By PIDRAI</h2>
          <p className="text-muted-foreground">Agents created by the AI experts at PIDRAI</p>
        </div>

        {/* Category Filter */}
        <div className="flex items-center space-x-1 mb-8 p-1 bg-muted rounded-lg w-fit overflow-x-auto">
          {['all', 'consulting', 'finance', 'marketing', 'sales', 'engineering', 'product', 'data-analysis'].map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                activeCategory === category
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {category === 'all' && 'All'}
              {category === 'consulting' && 'Consulting'}
              {category === 'finance' && 'Finance'}
              {category === 'marketing' && 'Marketing'}
              {category === 'sales' && 'Sales'}
              {category === 'engineering' && 'Engineering'}
              {category === 'product' && 'Product'}
              {category === 'data-analysis' && 'Data Analysis'}
            </button>
          ))}
        </div>

        {/* Workspace Grid */}
        <WorkspaceGrid />
      </div>
    </div>
  );
};

export default DraWorkspaces;
