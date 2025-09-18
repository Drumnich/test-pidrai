import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Menu, X, User, Settings, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { Badge } from '@/components/ui/badge';

const MobileHeader = () => {
  const { user, signOut } = useAuth();
  const { subscription_tier, subscribed } = useSubscriptionContext();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();

  const handleSignOut = async () => {
    await signOut();
    navigate('/home');
    setIsMenuOpen(false);
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  const handleHomeNavigation = () => {
    navigate('/home', { replace: true });
    setIsMenuOpen(false);
  };

  // Use desktop header if not mobile
  if (!isMobile) {
    return null;
  }

  return (
    <>
      <header className="bg-card border-b border-border sticky top-0 z-40 px-4 py-3">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <button 
            onClick={handleHomeNavigation}
            className="flex items-center space-x-2 hover:opacity-80 transition-all duration-300"
          >
            <img 
              src="/lovable-uploads/58d82b52-9355-4e60-ac7f-9663c134c899.png" 
              alt="Pidrai Logo" 
              className="h-8 w-8"
            />
            <span className="text-xl font-bold text-foreground">
              Pidrai
            </span>
          </button>

          {/* Right Section */}
          <div className="flex items-center space-x-2">
            {user && subscribed && (
              <Badge 
                variant="secondary" 
                className="text-xs px-2 py-1"
              >
                {subscription_tier === 'pidra-ai' ? 'Pro' : 
                 subscription_tier === 'all-pidrai' ? 'Full' : 'Free'}
              </Badge>
            )}
            
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="h-10 w-10"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 bg-background">
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="bg-card border-b border-border px-4 py-3 flex items-center justify-between">
              <span className="text-lg font-semibold text-foreground">Menu</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMenuOpen(false)}
                className="h-10 w-10"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Menu Items */}
            <div className="flex-1 p-4 space-y-2">
              <Button 
                variant="ghost" 
                onClick={handleHomeNavigation}
                className="w-full justify-start h-12 text-base"
              >
                Home
              </Button>

              <Button 
                variant="ghost" 
                onClick={() => handleNavigation('/')}
                className="w-full justify-start h-12 text-base"
              >
                Pidra AI
              </Button>

              <Button 
                variant="ghost" 
                onClick={() => handleNavigation('/pi')}
                className="w-full justify-start h-12 text-base"
              >
                Pidra Orchestrator
              </Button>
              
              <Button 
                variant="ghost" 
                onClick={() => handleNavigation('/prompt-guide')}
                className="w-full justify-start h-12 text-base"
              >
                Prompt Guide
              </Button>

              <Button 
                variant="ghost" 
                onClick={() => handleNavigation('/subscriptions')}
                className="w-full justify-start h-12 text-base"
              >
                Subscriptions
              </Button>

              {user && (
                <>
                  <div className="border-t border-border my-4"></div>
                  
                  <Button 
                    variant="ghost" 
                    onClick={() => handleNavigation('/profile')}
                    className="w-full justify-start h-12 text-base"
                  >
                    <User className="mr-3 h-5 w-5" />
                    Profile
                  </Button>

                  <Button 
                    variant="ghost" 
                    onClick={() => handleNavigation('/settings')}
                    className="w-full justify-start h-12 text-base"
                  >
                    <Settings className="mr-3 h-5 w-5" />
                    Settings
                  </Button>

                  <Button 
                    variant="ghost" 
                    onClick={handleSignOut}
                    className="w-full justify-start h-12 text-base text-destructive hover:text-destructive"
                  >
                    <LogOut className="mr-3 h-5 w-5" />
                    Sign Out
                  </Button>
                </>
              )}

              {!user && (
                <>
                  <div className="border-t border-border my-4"></div>
                  
                  <Button 
                    onClick={() => handleNavigation('/auth')}
                    className="w-full h-12 text-base"
                  >
                    Get Started
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MobileHeader;