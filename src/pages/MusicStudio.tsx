import * as React from 'react';
import { SongGenerator } from '@/components/music/SongGenerator';
import { SongList } from '@/components/music/SongList';
import { GenerationProgressPopup } from '@/components/music/GenerationProgressPopup';
import { BottomMusicPlayer } from '@/components/music/BottomMusicPlayer';
import { SongDetailsPanel } from '@/components/music/SongDetailsPanel';
import { MusicPlayerProvider } from '@/contexts/MusicPlayerContext';
import { useSongs } from '@/hooks/useSongs';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { List, Plus } from 'lucide-react';
import NavigationSidebar from '@/components/NavigationSidebar';
import SubscriptionGate from '@/components/SubscriptionGate';

const { useState } = React;

export const MusicStudio: React.FC = () => {
  const { user } = useAuth();
  const { hasAccess, subscription_tier, loading: subscriptionLoading, checkSubscription } = useSubscriptionContext();
  const { data: songs = [], isLoading } = useSongs(user?.id);
  const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('generate');

  const handleGenerationStart = (taskId: string) => {
    setCurrentTaskId(taskId);
  };

  const handleGenerationComplete = () => {
    setActiveTab('library');
    setCurrentTaskId(null);
  };

  const handleCloseProgress = () => {
    setCurrentTaskId(null);
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Music Studio</h1>
          <p className="text-muted-foreground">Please sign in to access the music studio.</p>
        </div>
      </div>
    );
  }

  return (
    <MusicPlayerProvider>
      <div className="flex min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
        <NavigationSidebar />
        <div className="flex-1">
          <SubscriptionGate
            feature="music"
            hasAccess={hasAccess('music')}
            currentTier={subscription_tier || 'free'}
            onPlanChange={checkSubscription}
            subscriptionLoading={subscriptionLoading}
          >
            <div className="container mx-auto px-4 py-8 pb-24">
              <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Music Studio</h1>
                <p className="text-muted-foreground">
                  Create AI-generated music with advanced controls and customization
                </p>
              </div>

              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="generate" className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Generate
                  </TabsTrigger>
                  <TabsTrigger value="library" className="flex items-center gap-2">
                    <List className="w-4 h-4" />
                    Library ({songs.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="generate" className="mt-6">
                  <div className="flex justify-center">
                    <SongGenerator onGenerationStart={handleGenerationStart} />
                  </div>
                </TabsContent>

                <TabsContent value="library" className="mt-6">
                  {isLoading ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">Loading songs...</p>
                    </div>
                  ) : (
                    <SongList songs={songs} userId={user.id} />
                  )}
                </TabsContent>
              </Tabs>
            </div>

            {/* Music Player Components */}
            <BottomMusicPlayer />
            <SongDetailsPanel />
            <GenerationProgressPopup 
              taskId={currentTaskId}
              onComplete={handleGenerationComplete}
              onClose={handleCloseProgress}
            />
          </SubscriptionGate>
        </div>
      </div>
    </MusicPlayerProvider>
  );
};