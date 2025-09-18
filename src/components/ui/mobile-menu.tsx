import React from 'react';
import { Button } from '@/components/ui/button';
import { User, Settings, LogOut, Home, BookOpen, Zap, CreditCard } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import { Badge } from '@/components/ui/badge';

interface MobileMenuProps {
  isOpen: boolean;
  onNavigate: (path: string) => void;
  onSignOut: () => void;
  currentPath: string;
}

const MobileMenu: React.FC<MobileMenuProps> = ({ 
  isOpen, 
  onNavigate, 
  onSignOut, 
  currentPath 
}) => {
  const { user } = useAuth();
  const { subscription_tier, subscribed } = useSubscriptionContext();

  if (!isOpen) return null;

  const menuItems = [
    { icon: Home, label: 'Home', path: '/home' },
    { icon: Zap, label: 'Pidra AI', path: '/' },
    { icon: BookOpen, label: 'Prompt Guide', path: '/prompt-guide' },
    { icon: CreditCard, label: 'Subscriptions', path: '/subscriptions' },
  ];

  const userItems = user ? [
    { icon: User, label: 'Profile', path: '/profile' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ] : [];

  return (
    <div 
      className="lg:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation menu"
    >
      <div className="fixed inset-y-0 right-0 max-w-sm w-full bg-background border-l border-border shadow-2xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="text-lg font-semibold text-foreground">Menu</h2>
            {subscribed && (
              <Badge 
                variant="secondary" 
                className="bg-primary/20 text-primary border-primary/30"
              >
                {subscription_tier === 'pidra-ai' ? 'Pro' : 
                 subscription_tier === 'all-pidrai' ? 'Full Access' : 'Free'}
              </Badge>
            )}
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 p-4 space-y-2">
            {/* Main Navigation */}
            <div className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPath === item.path;
                
                return (
                  <Button
                    key={item.path}
                    variant="ghost"
                    className={`w-full justify-start h-12 text-base ${
                      isActive 
                        ? 'bg-primary/20 text-primary border-primary/30' 
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    }`}
                    onClick={() => onNavigate(item.path)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    {item.label}
                  </Button>
                );
              })}
            </div>

            {/* User Section */}
            {user && (
              <>
                <div className="border-t border-border pt-4 mt-4">
                  <p className="text-sm font-medium text-muted-foreground mb-2 px-3">
                    Account
                  </p>
                  <div className="space-y-1">
                    {userItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = currentPath === item.path;
                      
                      return (
                        <Button
                          key={item.path}
                          variant="ghost"
                          className={`w-full justify-start h-12 text-base ${
                            isActive 
                              ? 'bg-primary/20 text-primary border-primary/30' 
                              : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                          }`}
                          onClick={() => onNavigate(item.path)}
                          aria-current={isActive ? 'page' : undefined}
                        >
                          <Icon className="mr-3 h-5 w-5" />
                          {item.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-border pt-4 mt-4">
                  <Button
                    variant="ghost"
                    className="w-full justify-start h-12 text-base text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={onSignOut}
                  >
                    <LogOut className="mr-3 h-5 w-5" />
                    Sign Out
                  </Button>
                </div>
              </>
            )}

            {/* Sign In for non-authenticated users */}
            {!user && (
              <div className="border-t border-border pt-4 mt-4">
                <Button
                  className="w-full h-12 text-base btn-cosmic"
                  onClick={() => onNavigate('/auth')}
                >
                  Get Started
                </Button>
              </div>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
};

export default MobileMenu;