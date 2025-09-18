
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useIsMobile } from '@/hooks/use-mobile';
import { MobilePageLayout } from '@/components/mobile';
import Home from '@/components/Home';
import PersonalizedOnboarding from '@/components/PersonalizedOnboarding';
import AIAssistant from '@/components/AIAssistant';
import AIAssistantStudent from '@/components/AIAssistantStudent';
import AIDirectory from '@/components/AIDirectory';
import PromptSchool from '@/components/PromptSchool';
import AIAssistantArtist from '@/components/AIAssistantArtist';
import ProfileCompletionForm from '@/components/ProfileCompletionForm';
import SubscriptionGate from '@/components/SubscriptionGate';
import ChatInterfaceProvider from '@/components/ChatInterfaceProvider';
import LoadingScreen from '@/components/ui/LoadingScreen';
import DraUnlockPage from '@/components/DraUnlockPage';
import PersonaSelector from '@/components/dashboard/PersonaSelector';
import TabsSelector, { DirectoryTabsSelector } from '@/components/dashboard/TabsSelector';

interface OnboardingData {
  role: string;
  industry: string;
  useCase: string;
  experience: string;
}

const Index = () => {
  const { user } = useAuth();
  const { loading: subscriptionLoading, hasAccess, subscription_tier, checkSubscription } = useSubscriptionContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'home');
  const isMobile = useIsMobile();
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [hasCompletedProfile, setHasCompletedProfile] = useState(false);
  const [userPersona, setUserPersona] = useState<OnboardingData | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [directorySubTab, setDirectorySubTab] = useState('tools');
  const [draPersona, setDraPersona] = useState<'original' | 'student' | 'artist'>('original');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  useEffect(() => {
    const onboardingData = localStorage.getItem('user_onboarding');
    if (onboardingData) {
      const parsedData = JSON.parse(onboardingData);
      setUserPersona(parsedData);
      setHasCompletedOnboarding(true);
    }
  }, []);

  useEffect(() => {
    const checkProfileCompletion = async () => {
      if (!user) {
        setProfileLoading(false);
        return;
      }

      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('profile_completed')
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('Error fetching profile:', error);
          setHasCompletedProfile(false);
        } else {
          setHasCompletedProfile(profile?.profile_completed || false);
        }
      } catch (error) {
        console.error('Error checking profile completion:', error);
        setHasCompletedProfile(false);
      } finally {
        setProfileLoading(false);
      }
    };

    checkProfileCompletion();
  }, [user]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    if (value === 'home') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: value });
    }

    if (value === 'assistant') {
      window.location.href = '/';
      return;
    }
  };

  const handleGetStarted = () => {
    if (!user) {
      window.location.href = '/auth';
      return;
    }
    
    if (!hasCompletedProfile) {
      setShowProfileForm(true);
      return;
    }
    
    if (!hasCompletedOnboarding) {
      setShowOnboarding(true);
    } else {
      setActiveTab('dashboard');
      setSearchParams({ tab: 'dashboard' });
    }
  };

  const handleProfileComplete = () => {
    setHasCompletedProfile(true);
    setShowProfileForm(false);
    
    if (!hasCompletedOnboarding) {
      setShowOnboarding(true);
    } else {
      setActiveTab('dashboard');
      setSearchParams({ tab: 'dashboard' });
    }
  };

  const handleOnboardingComplete = (data: OnboardingData) => {
    setUserPersona(data);
    setHasCompletedOnboarding(true);
    setShowOnboarding(false);
    localStorage.setItem('user_onboarding', JSON.stringify(data));
    setActiveTab('dashboard');
    setSearchParams({ tab: 'dashboard' });
  };

  const handleStartJourney = (tab: string) => {
    if (tab.startsWith('/')) {
      // Direct route navigation
      window.location.href = tab;
    } else {
      // Tab-based navigation
      setActiveTab(tab);
      setSearchParams({ tab });
    }
  };

  if (user && !profileLoading && !hasCompletedProfile && showProfileForm) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
        <ProfileCompletionForm onComplete={handleProfileComplete} />
      </div>
    );
  }

  if (showOnboarding) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
        <PersonalizedOnboarding onComplete={handleOnboardingComplete} />
      </div>
    );
  }

  if (activeTab === 'home') {
    if (isMobile) {
      return (
        <MobilePageLayout showHeader={false} fullHeight>
          <Home />
          <ChatInterfaceProvider />
        </MobilePageLayout>
      );
    }
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
        <Home />
        <ChatInterfaceProvider />
      </div>
    );
  }

  if (activeTab === 'dashboard' && !user) {
    return <DraUnlockPage />;
  }

  if (activeTab === 'dashboard' && user && hasCompletedOnboarding && userPersona) {
    if (isMobile) {
      return (
        <MobilePageLayout>
          <SubscriptionGate
            feature="assistant"
            hasAccess={hasAccess('assistant')}
            currentTier={subscription_tier}
            onPlanChange={checkSubscription}
            subscriptionLoading={subscriptionLoading}
          >
            <div className="space-y-4">
              <PersonaSelector 
                persona={draPersona}
                onPersonaChange={setDraPersona}
              />
              {draPersona === 'original' && <AIAssistant />}
              {draPersona === 'student' && <AIAssistantStudent />}
              {draPersona === 'artist' && <AIAssistantArtist />}
            </div>
          </SubscriptionGate>
          <ChatInterfaceProvider />
        </MobilePageLayout>
      );
    }
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <SubscriptionGate
            feature="assistant"
            hasAccess={hasAccess('assistant')}
            currentTier={subscription_tier}
            onPlanChange={checkSubscription}
            subscriptionLoading={subscriptionLoading}
          >
            <div className="space-y-6">
              <PersonaSelector 
                persona={draPersona}
                onPersonaChange={setDraPersona}
              />
              {draPersona === 'original' && <AIAssistant />}
              {draPersona === 'student' && <AIAssistantStudent />}
              {draPersona === 'artist' && <AIAssistantArtist />}
            </div>
          </SubscriptionGate>
        </div>
        <ChatInterfaceProvider />
      </div>
    );
  }


  if (subscriptionLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
        <LoadingScreen message="Checking your subscription..." />
      </div>
    );
  }

  return (
    <MobilePageLayout showHeader={isMobile}>
      <div className={isMobile ? "" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"}>
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          {!isMobile && (
            <TabsSelector 
              activeTab={activeTab}
              onTabChange={handleTabChange}
              hasCompletedOnboarding={hasCompletedOnboarding}
              user={user}
            />
          )}

          <TabsContent value="directory" className="mt-0">
            <div className="space-y-8">
              {!isMobile && (
                <DirectoryTabsSelector 
                  activeSubTab={directorySubTab}
                  onSubTabChange={setDirectorySubTab}
                />
              )}
              {directorySubTab === 'tools' && <AIDirectory />}
              {directorySubTab === 'prompts' && <PromptSchool />}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      
      <ChatInterfaceProvider />
    </MobilePageLayout>
  );
};

export default Index;
