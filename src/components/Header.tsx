
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Menu, X, User, Settings, LogOut, ChevronDown, Shield } from 'lucide-react';
import MobileHeader from './mobile/MobileHeader';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import MobileMenu from '@/components/ui/mobile-menu';

const Header = () => {
  const { user, signOut } = useAuth();
  const { subscription_tier, subscribed } = useSubscriptionContext();
  const { isAdmin } = useAdminAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();

  useEffect(() => {
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/home');
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsMenuOpen(false);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  const handleDraNavigation = () => {
    if (user) {
      handleNavigation('/');
    } else {
      handleNavigation('/dra-unlock');
    }
  };

  const handleHomeNavigation = () => {
    // Always navigate to clean home page without any tabs
    navigate('/home', { replace: true });
    setIsMenuOpen(false);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  const isActivePage = (path: string) => location.pathname === path;
  
  const isOnAIAssistantsPage = () => {
    return location.pathname === '/' || 
           location.pathname.includes('/dra-chat') || 
           location.pathname.startsWith('/ai-orchestrator') ||
           location.pathname.startsWith('/pi-prompt-provider') ||
           ((location.pathname === '/home' || location.pathname === '/') && location.search.includes('tab=dashboard'));
  };

  const isOnHomePage = () => {
    return (location.pathname === '/home' || location.pathname === '/') && !location.search.includes('tab=');
  };

  const isOnPiPage = () => {
    return location.pathname.startsWith('/pi') ||
           location.pathname.startsWith('/ai-orchestrator') ||
           location.pathname.startsWith('/pi-prompt-provider');
  };

  // Use mobile header if on mobile
  if (isMobile) {
    return <MobileHeader />;
  }

  return (
    <header className="glass-dark border-b border-purple-500/30 sticky top-0 z-40 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <button 
              onClick={handleHomeNavigation}
              className="flex items-center space-x-3 hover:opacity-80 transition-all duration-300 group"
            >
              <div className="relative">
                <img 
                  src="/lovable-uploads/58d82b52-9355-4e60-ac7f-9663c134c899.png" 
                  alt="Pidrai Logo" 
                  className="h-8 w-8 group-hover:animate-glow-pulse transition-all duration-300"
                />
                <div className="absolute inset-0 bg-purple-500/20 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
              <span className="text-2xl font-bold text-white">
                Pidrai
              </span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-6">
            <Button 
              variant="ghost" 
              onClick={handleHomeNavigation}
              className={`text-gray-300 hover:text-purple-400 hover:bg-purple-500/10 transition-all duration-300 ${isOnHomePage() ? 'text-purple-400 bg-purple-500/20' : ''}`}
            >
              Home
            </Button>

            {/* Quick access assistants (between Resources and Subscriptions) */}
            <div className="flex items-center space-x-2">
              <Button 
                variant="ghost" 
                onClick={handleDraNavigation}
                className={`text-gray-300 hover:text-purple-400 hover:bg-purple-500/10 transition-all duration-300 ${location.pathname === '/' || location.pathname.includes('/dra-chat') ? 'text-purple-400 bg-purple-500/20' : ''}`}
              >
                Pidra AI
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => handleNavigation('/pi')}
                className={`text-gray-300 hover:text-purple-400 hover:bg-purple-500/10 transition-all duration-300 ${isOnPiPage() ? 'text-purple-400 bg-purple-500/20' : ''}`}
              >
                Pidra Orchestrator
              </Button>
              
              <Button 
                variant="ghost" 
                onClick={() => handleNavigation('/prompt-guide')}
                className={`text-gray-300 hover:text-purple-400 hover:bg-purple-500/10 transition-all duration-300 ${isActivePage('/prompt-guide') ? 'text-purple-400 bg-purple-500/20' : ''}`}
              >
                Prompt Guide
              </Button>
            </div>

            <Button 
              variant="ghost" 
              onClick={() => handleNavigation('/subscriptions')}
              className={`text-gray-300 hover:text-purple-400 hover:bg-purple-500/10 transition-all duration-300 ${isActivePage('/subscriptions') ? 'text-purple-400 bg-purple-500/20' : ''}`}
            >
              Subscriptions
            </Button>
          </nav>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {subscribed && (
                  <Badge 
                    variant="secondary" 
                    className="hidden sm:flex bg-gradient-to-r from-purple-900/50 to-purple-800/50 text-purple-300 border-purple-500/50"
                  >
                     {subscription_tier === 'pidra-ai' ? 'Pro' : 
                      subscription_tier === 'all-pidrai' ? 'Full Access' : 'Free'}
                  </Badge>
                )}
                

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-gray-300 hover:text-purple-400 hover:bg-purple-500/10 transition-all duration-300">
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 glass-dark border-purple-500/30">
                    <DropdownMenuItem onClick={() => handleNavigation('/profile')} className="text-gray-300 hover:text-white hover:bg-purple-500/20">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleNavigation('/settings')} className="text-gray-300 hover:text-white hover:bg-purple-500/20">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem onClick={() => handleNavigation('/admin/subscriptions')} className="text-gray-300 hover:text-white hover:bg-purple-500/20">
                        <Shield className="mr-2 h-4 w-4" />
                        Admin
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator className="bg-purple-500/30" />
                    <DropdownMenuItem onClick={handleSignOut} className="text-gray-300 hover:text-white hover:bg-red-500/20">
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Button 
                  variant="ghost" 
                  onClick={() => handleNavigation('/auth')}
                  className="text-gray-300 hover:text-purple-400 hover:bg-purple-500/10 transition-all duration-300"
                >
                  Sign In
                </Button>
                <Button 
                  onClick={() => handleNavigation('/auth')}
                  className="btn-cosmic"
                >
                  Get Started
                </Button>
              </div>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-gray-300 hover:text-purple-400 hover:bg-purple-500/10"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        <MobileMenu
          isOpen={isMenuOpen}
          onNavigate={handleNavigation}
          onSignOut={handleSignOut}
          currentPath={location.pathname}
        />
      </div>
    </header>
  );
};

export default Header;
