
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface SubscriptionData {
  subscribed: boolean;
  subscription_tier: string;
  subscription_end: string | null;
  chat_usage_limit: number;
  chat_usage_count: number;
}

export const useSubscription = () => {
  const { user } = useAuth();
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionData>({
    subscribed: false,
    subscription_tier: 'free',
    subscription_end: null,
    chat_usage_limit: 0,
    chat_usage_count: 0,
  });
  const [loading, setLoading] = useState(true);

  const checkSubscription = async () => {
    if (!user) {
      setSubscriptionData({
        subscribed: false,
        subscription_tier: 'free',
        subscription_end: null,
        chat_usage_limit: 0,
        chat_usage_count: 0,
      });
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('check-subscription');
      
      if (error) {
        console.error('Error checking subscription:', error);
        // Set to free tier on error to ensure proper access control
        setSubscriptionData({
          subscribed: false,
          subscription_tier: 'free',
          subscription_end: null,
          chat_usage_limit: 0,
          chat_usage_count: 0,
        });
        return;
      }

      if (data) {
        setSubscriptionData({
          subscribed: data.subscribed || false,
          subscription_tier: data.subscription_tier || 'free',
          subscription_end: data.subscription_end || null,
          chat_usage_limit: data.chat_usage_limit || 0,
          chat_usage_count: data.chat_usage_count || 0,
        });
      } else {
        // Set to free tier if no data returned
        setSubscriptionData({
          subscribed: false,
          subscription_tier: 'free',
          subscription_end: null,
          chat_usage_limit: 0,
          chat_usage_count: 0,
        });
      }
    } catch (error) {
      console.error('Error in checkSubscription:', error);
      // Set to free tier on exception to ensure proper access control
      setSubscriptionData({
        subscribed: false,
        subscription_tier: 'free',
        subscription_end: null,
        chat_usage_limit: 0,
        chat_usage_count: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSubscription();
  }, [user]);

  const hasAccess = (feature: 'assistant' | 'orchestrator' | 'music') => {
    const { subscription_tier } = subscriptionData;
    
    if (feature === 'assistant') {
      return subscription_tier === 'pidra-ai' || subscription_tier === 'all-pidrai';
    }
    
    if (feature === 'orchestrator') {
      return subscription_tier === 'all-pidrai';
    }
    
    if (feature === 'music') {
      return subscription_tier === 'all-pidrai';
    }
    
    return false;
  };

  const canUseChat = () => {
    const { chat_usage_count, chat_usage_limit } = subscriptionData;
    return chat_usage_count < chat_usage_limit;
  };

  return {
    ...subscriptionData,
    loading,
    checkSubscription,
    hasAccess,
    canUseChat,
  };
};
