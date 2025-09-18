import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import { PageLayout } from '@/components/layout';
import LoadingScreen from '@/components/ui/LoadingScreen';
import DraChatRenderer from './DraChatRenderer';
import SubscriptionGate from '@/components/SubscriptionGate';
import ChatInterfaceProvider from '@/components/ChatInterfaceProvider';

const DraChatPageContainer = () => {
  const { persona, subassistant, workspace, assistant } = useParams();
  const { user } = useAuth();
  const { loading: subscriptionLoading, hasAccess, subscription_tier, checkSubscription } = useSubscriptionContext();

  // Redirect to auth if not logged in
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Show loading while checking subscription
  if (subscriptionLoading) {
    return <LoadingScreen message="Checking your access..." />;
  }

  return (
    <PageLayout
      title="DRA Chat – AI Assistant"
      description="Chat with specialized AI assistants for different use cases and personas."
      className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SubscriptionGate
          feature="assistant"
          hasAccess={hasAccess('assistant')}
          currentTier={subscription_tier}
          onPlanChange={checkSubscription}
          subscriptionLoading={false}
        >
          <DraChatRenderer 
            persona={persona}
            subassistant={subassistant}
            workspace={workspace}
            assistant={assistant}
          />
        </SubscriptionGate>
      </div>
      <ChatInterfaceProvider />
    </PageLayout>
  );
};

export default DraChatPageContainer;