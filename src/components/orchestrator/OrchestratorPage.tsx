import React from 'react';
import { PageLayout } from '@/components/layout';
import ProjectTaskOrchestrator from '@/components/ProjectTaskOrchestrator';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import SubscriptionGate from '@/components/SubscriptionGate';

const OrchestratorPage = () => {
  const { hasAccess, subscription_tier, loading: subscriptionLoading, checkSubscription } = useSubscriptionContext();

  return (
    <PageLayout 
      title="AI Orchestrator – Multi-step Workflows"
      description="Coordinate complex AI tasks and workflows with intelligent orchestration."
      className="h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900 overflow-hidden"
    >
      <SubscriptionGate
        feature="orchestrator"
        hasAccess={hasAccess('orchestrator')}
        currentTier={subscription_tier || 'free'}
        onPlanChange={checkSubscription}
        subscriptionLoading={subscriptionLoading}
      >
        <ProjectTaskOrchestrator />
      </SubscriptionGate>
    </PageLayout>
  );
};

export default OrchestratorPage;