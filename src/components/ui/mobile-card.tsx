import React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useIsMobile } from '@/hooks/use-mobile';

interface MobileCardProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  headerAction?: React.ReactNode;
  fullWidth?: boolean;
}

const MobileCard: React.FC<MobileCardProps> = ({
  title,
  description,
  children,
  className,
  headerAction,
  fullWidth = false
}) => {
  const isMobile = useIsMobile();

  return (
    <Card 
      className={cn(
        'shadow-sm border-border',
        isMobile && 'mx-4 rounded-lg',
        isMobile && fullWidth && 'mx-0 rounded-none border-x-0',
        className
      )}
    >
      {(title || description || headerAction) && (
        <CardHeader className={cn(
          'pb-4',
          isMobile && 'px-4 py-4'
        )}>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              {title && (
                <CardTitle className={cn(
                  'text-lg font-semibold',
                  isMobile && 'text-xl'
                )}>
                  {title}
                </CardTitle>
              )}
              {description && (
                <CardDescription className={cn(
                  'text-sm text-muted-foreground',
                  isMobile && 'text-base'
                )}>
                  {description}
                </CardDescription>
              )}
            </div>
            {headerAction && (
              <div className="flex-shrink-0">
                {headerAction}
              </div>
            )}
          </div>
        </CardHeader>
      )}
      <CardContent className={cn(
        'pt-0',
        isMobile && 'px-4 pb-4'
      )}>
        {children}
      </CardContent>
    </Card>
  );
};

export default MobileCard;