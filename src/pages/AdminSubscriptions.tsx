import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { showSuccessToast, showErrorToast } from '@/components/ui/enhanced-toast';
import { Search, Shield, Users, Activity } from 'lucide-react';
import { PageLayout } from '@/components/layout';

interface SubscriberData {
  id: string;
  email: string;
  subscription_tier: string;
  subscribed: boolean;
  manual_override: boolean;
  chat_usage_count: number;
  chat_usage_limit: number;
  blocked: boolean;
  created_at: string;
}

const AdminSubscriptions = () => {
  const { isAdmin, loading } = useAdminAuth();
  const [searchEmail, setSearchEmail] = useState('');
  const [subscribers, setSubscribers] = useState<SubscriberData[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [stats, setStats] = useState({
    totalSubscribers: 0,
    manualOverrides: 0,
    paidSubscriptions: 0
  });

  useEffect(() => {
    if (isAdmin) {
      loadStats();
    }
  }, [isAdmin]);

  const loadStats = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('admin-manage-subscription', {
        body: { action: 'getStats' }
      });
      
      if (error) throw error;
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const searchSubscribers = async () => {
    if (!searchEmail.trim()) return;
    
    setSearchLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-manage-subscription', {
        body: { 
          action: 'searchUser',
          email: searchEmail.trim()
        }
      });
      
      if (error) throw error;
      setSubscribers(data || []);
    } catch (error) {
      console.error('Error searching subscribers:', error);
      showErrorToast('Error searching subscribers');
    } finally {
      setSearchLoading(false);
    }
  };

  const updateSubscription = async (email: string, updates: Partial<SubscriberData>) => {
    try {
      const { error } = await supabase.functions.invoke('admin-manage-subscription', {
        body: {
          action: 'updateSubscription',
          email,
          updates
        }
      });
      
      if (error) throw error;
      
      showSuccessToast('Subscription updated successfully');
      await searchSubscribers();
      await loadStats();
    } catch (error) {
      console.error('Error updating subscription:', error);
      showErrorToast('Error updating subscription');
    }
  };

  const grantManualAccess = (subscriber: SubscriberData, tier: string, limit: number) => {
    updateSubscription(subscriber.email, {
      manual_override: true,
      subscription_tier: tier,
      chat_usage_limit: limit,
      subscribed: true,
      blocked: false
    });
  };

  const revokeAccess = (subscriber: SubscriberData) => {
    updateSubscription(subscriber.email, {
      manual_override: false,
      subscription_tier: 'free',
      chat_usage_limit: 0,
      subscribed: false
    });
  };

  if (loading) {
    return (
      <PageLayout title="Admin Dashboard">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">Loading...</div>
        </div>
      </PageLayout>
    );
  }

  if (!isAdmin) {
    return (
      <PageLayout title="Access Denied">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Shield className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
            <p className="text-muted-foreground">You don't have admin permissions.</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Admin Subscription Management">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Admin Subscription Management</h1>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                Total Subscribers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSubscribers}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Manual Overrides
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.manualOverrides}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Paid Subscriptions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.paidSubscriptions}</div>
            </CardContent>
          </Card>
        </div>

        {/* Search Section */}
        <Card>
          <CardHeader>
            <CardTitle>Search Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Enter user email..."
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && searchSubscribers()}
                />
              </div>
              <Button onClick={searchSubscribers} disabled={searchLoading}>
                <Search className="h-4 w-4 mr-2" />
                {searchLoading ? 'Searching...' : 'Search'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {subscribers.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Search Results</h2>
            {subscribers.map((subscriber) => (
              <Card key={subscriber.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{subscriber.email}</span>
                        {subscriber.manual_override && (
                          <Badge variant="secondary">Manual Override</Badge>
                        )}
                        {subscriber.blocked && (
                          <Badge variant="destructive">Blocked</Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div>Tier: <span className="font-medium">{subscriber.subscription_tier}</span></div>
                        <div>Usage: {subscriber.chat_usage_count} / {subscriber.chat_usage_limit}</div>
                        <div>Subscribed: {subscriber.subscribed ? 'Yes' : 'No'}</div>
                        <div>Created: {new Date(subscriber.created_at).toLocaleDateString()}</div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      <div className="flex gap-2">
                        <Select onValueChange={(value) => {
                          const [tier, limit] = value.split(':');
                          grantManualAccess(subscriber, tier, parseInt(limit));
                        }}>
                          <SelectTrigger className="w-48">
                            <SelectValue placeholder="Grant access..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pidra-ai:100">PIDRA AI (100 chats)</SelectItem>
                            <SelectItem value="all-pidrai:999999">All PIDRAI (Unlimited)</SelectItem>
                            <SelectItem value="pidra-ai:500">PIDRA AI (500 chats)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {subscriber.manual_override && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => revokeAccess(subscriber)}
                        >
                          Revoke Access
                        </Button>
                      )}
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateSubscription(subscriber.email, { 
                          blocked: !subscriber.blocked 
                        })}
                      >
                        {subscriber.blocked ? 'Unblock' : 'Block'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default AdminSubscriptions;