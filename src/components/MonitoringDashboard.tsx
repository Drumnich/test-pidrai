// Real-time monitoring dashboard component for tracking AI chat system health
import React, { useState, useEffect } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { RefreshCw, AlertTriangle, CheckCircle, XCircle, TrendingUp, TrendingDown } from "lucide-react";

interface ProviderMetrics {
  provider: string;
  model: string;
  request_count: number;
  success_rate: number;
  avg_latency_ms: number;
  p95_latency_ms: number;
  total_tokens: number;
  error_count: number;
}

interface SystemAlert {
  id: string;
  alert_type: string;
  severity: string; // Changed from union type to string
  provider?: string;
  model?: string;
  message: string;
  created_at: string;
  resolved: boolean;
}

interface SessionStats {
  total_sessions: number;
  active_sessions: number;
  avg_session_duration: number;
  total_messages: number;
  total_tokens: number;
}

export function MonitoringDashboard() {
  const [providerMetrics, setProviderMetrics] = useState<ProviderMetrics[]>([]);
  const [systemAlerts, setSystemAlerts] = useState<SystemAlert[]>([]);
  const [sessionStats, setSessionStats] = useState<SessionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchProviderMetrics = async () => {
    try {
      const providers = ['openai', 'perplexity', 'dalle'];
      const allMetrics: ProviderMetrics[] = [];

      for (const provider of providers) {
        const { data, error } = await supabase.rpc('get_provider_performance', {
          p_provider: provider,
          p_hours: 24
        });

        if (error) {
          console.error(`Error fetching metrics for ${provider}:`, error);
          continue;
        }

        if (data) {
          allMetrics.push(...data);
        }
      }

      setProviderMetrics(allMetrics);
    } catch (error) {
      console.error('Error fetching provider metrics:', error);
    }
  };

  const fetchSystemAlerts = async () => {
    try {
      const { data, error } = await supabase
        .from('system_alerts')
        .select('*')
        .eq('resolved', false)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching system alerts:', error);
        return;
      }

      setSystemAlerts(data || []);
    } catch (error) {
      console.error('Error fetching system alerts:', error);
    }
  };

  const fetchSessionStats = async () => {
    try {
      const now = new Date();
      const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      // Get session analytics for last 24 hours
      const { data: sessionData, error: sessionError } = await supabase
        .from('session_analytics')
        .select('*')
        .gte('created_at', last24Hours.toISOString());

      if (sessionError) {
        console.error('Error fetching session stats:', sessionError);
        return;
      }

      if (sessionData) {
        const stats: SessionStats = {
          total_sessions: sessionData.length,
          active_sessions: sessionData.filter(s => 
            new Date(s.updated_at).getTime() > now.getTime() - 60 * 60 * 1000 // Active in last hour
          ).length,
          avg_session_duration: sessionData.reduce((sum, s) => sum + (s.session_duration_ms || 0), 0) / sessionData.length,
          total_messages: sessionData.reduce((sum, s) => sum + (s.message_count || 0), 0),
          total_tokens: sessionData.reduce((sum, s) => sum + (s.total_input_tokens || 0) + (s.total_output_tokens || 0), 0)
        };

        setSessionStats(stats);
      }
    } catch (error) {
      console.error('Error fetching session stats:', error);
    }
  };

  const refreshData = async () => {
    setLoading(true);
    await Promise.all([
      fetchProviderMetrics(),
      fetchSystemAlerts(),
      fetchSessionStats()
    ]);
    setLastUpdated(new Date());
    setLoading(false);
  };

  useEffect(() => {
    refreshData();
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(refreshData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getHealthBadge = (successRate: number, latency: number) => {
    if (successRate >= 0.98 && latency < 2000) {
      return <Badge variant="default" className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Healthy</Badge>;
    } else if (successRate >= 0.95 && latency < 5000) {
      return <Badge variant="secondary" className="bg-yellow-500"><AlertTriangle className="w-3 h-3 mr-1" />Degraded</Badge>;
    } else {
      return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Down</Badge>;
    }
  };

  const getSeverityBadge = (severity: string) => {
    const variants = {
      low: 'secondary',
      medium: 'default',
      high: 'destructive',
      critical: 'destructive'
    } as const;

    return <Badge variant={variants[severity as keyof typeof variants] || 'secondary'}>{severity.toUpperCase()}</Badge>;
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">AI Chat System Monitoring</h1>
          <p className="text-muted-foreground">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
        </div>
        <Button onClick={refreshData} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* System Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions (24h)</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sessionStats?.total_sessions || 0}</div>
            <p className="text-xs text-muted-foreground">
              {sessionStats?.active_sessions || 0} active sessions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sessionStats?.total_messages || 0}</div>
            <p className="text-xs text-muted-foreground">
              Last 24 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tokens</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(sessionStats?.total_tokens || 0).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Input + Output tokens
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Session Duration</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {sessionStats ? Math.round(sessionStats.avg_session_duration / 60000) : 0}m
            </div>
            <p className="text-xs text-muted-foreground">
              Minutes per session
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="providers" className="space-y-4">
        <TabsList>
          <TabsTrigger value="providers">Provider Health</TabsTrigger>
          <TabsTrigger value="alerts">System Alerts</TabsTrigger>
          <TabsTrigger value="performance">Performance Metrics</TabsTrigger>
        </TabsList>

        <TabsContent value="providers" className="space-y-4">
          <div className="grid gap-4">
            {providerMetrics.map((metrics, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-lg">{metrics.provider}</CardTitle>
                      <CardDescription>{metrics.model}</CardDescription>
                    </div>
                    {getHealthBadge(metrics.success_rate, metrics.avg_latency_ms)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm font-medium">Success Rate</p>
                      <div className="mt-1">
                        <Progress value={metrics.success_rate * 100} className="h-2" />
                        <p className="text-xs text-muted-foreground mt-1">
                          {(metrics.success_rate * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Avg Latency</p>
                      <p className="text-lg font-semibold">{Math.round(metrics.avg_latency_ms)}ms</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">P95 Latency</p>
                      <p className="text-lg font-semibold">{Math.round(metrics.p95_latency_ms)}ms</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Requests (24h)</p>
                      <p className="text-lg font-semibold">{metrics.request_count}</p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Total Tokens</p>
                      <p className="text-lg font-semibold">{metrics.total_tokens.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Errors</p>
                      <p className="text-lg font-semibold text-red-600">{metrics.error_count}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {providerMetrics.length === 0 && (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="text-muted-foreground">No provider metrics available for the last 24 hours.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active System Alerts</CardTitle>
              <CardDescription>
                Unresolved alerts that require attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              {systemAlerts.length > 0 ? (
                <div className="space-y-3">
                  {systemAlerts.map((alert) => (
                    <div key={alert.id} className="flex items-start justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {getSeverityBadge(alert.severity)}
                          <span className="text-sm font-medium">{alert.alert_type}</span>
                          {alert.provider && (
                            <Badge variant="outline">{alert.provider}</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{alert.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(alert.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-4">
                  No active alerts. System is running smoothly! ✅
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Performance Summary</CardTitle>
                <CardDescription>
                  Last 24 hours system performance metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {providerMetrics.map((metrics, index) => (
                    <div key={index} className="flex justify-between items-center p-3 border rounded">
                      <div>
                        <p className="font-medium">{metrics.provider}/{metrics.model}</p>
                        <p className="text-sm text-muted-foreground">
                          {metrics.request_count} requests
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{Math.round(metrics.avg_latency_ms)}ms avg</p>
                        <p className="text-sm text-muted-foreground">
                          {(metrics.success_rate * 100).toFixed(1)}% success
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}