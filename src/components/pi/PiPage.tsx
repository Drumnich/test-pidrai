import React from 'react';
import { PageLayout } from '@/components/layout';
import PiHeader from './PiHeader';
import PiOrchestrator from './PiOrchestrator';
import PiOptimizer from './PiOptimizer';
import SubscriptionGate from '@/components/SubscriptionGate';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';

const PiPage = () => {
  const { hasAccess, subscription_tier, loading: subscriptionLoading, checkSubscription } = useSubscriptionContext();

  return (
    <PageLayout
      title="Pi by Rork — Orchestrator & Optimizer"
      description="Explore Pi: orchestrate complex AI workflows and optimize prompts. Choose between Orchestrator and Optimizer."
      canonicalUrl="https://rork.com/pi"
      className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-800"
    >
      <SubscriptionGate
        feature="orchestrator"
        hasAccess={hasAccess('orchestrator')}
        currentTier={subscription_tier || 'free'}
        onPlanChange={checkSubscription}
        subscriptionLoading={subscriptionLoading}
      >
        <PiHeader />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid md:grid-cols-2 gap-8">
            <PiOrchestrator />
            <PiOptimizer />
          </div>
        </main>
      </SubscriptionGate>
    </PageLayout>
  );
};

export default PiPage;