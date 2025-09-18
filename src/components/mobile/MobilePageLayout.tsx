import React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import MobileHeader from './MobileHeader';
import Footer from '../Footer';

interface MobilePageLayoutProps {
  children: React.ReactNode;
  className?: string;
  showHeader?: boolean;
  showFooter?: boolean;
  fullHeight?: boolean;
}

const MobilePageLayout: React.FC<MobilePageLayoutProps> = ({
  children,
  className = "",
  showHeader = true,
  showFooter = true,
  fullHeight = false
}) => {
  const isMobile = useIsMobile();

  // Use regular layout if not mobile
  if (!isMobile) {
    return (
      <div className={cn("min-h-screen bg-gradient-to-br from-gray-900 to-gray-800", className)}>
        {children}
      </div>
    );
  }

  return (
    <div className={cn(
      "bg-background",
      fullHeight ? "h-screen flex flex-col" : "min-h-screen",
      className
    )}>
      {showHeader && <MobileHeader />}
      
      <main className={cn(
        "px-4 py-6",
        fullHeight && "flex-1 overflow-hidden",
        !showFooter && "pb-safe-bottom"
      )}>
        {children}
      </main>

      {showFooter && <Footer />}
    </div>
  );
};

export default MobilePageLayout;