import React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface MobileLayoutProps {
  children: React.ReactNode;
  className?: string;
  enableSafePadding?: boolean;
}

const MobileLayout: React.FC<MobileLayoutProps> = ({ 
  children, 
  className,
  enableSafePadding = true 
}) => {
  const isMobile = useIsMobile();

  return (
    <div 
      className={cn(
        'min-h-screen bg-background',
        isMobile && enableSafePadding && 'pb-safe-bottom',
        className
      )}
      style={{
        paddingBottom: isMobile && enableSafePadding ? 'env(safe-area-inset-bottom)' : undefined,
        paddingTop: isMobile && enableSafePadding ? 'env(safe-area-inset-top)' : undefined,
      }}
    >
      {children}
    </div>
  );
};

export default MobileLayout;