import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';

interface SettingsSectionProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  title,
  description,
  icon,
  children,
  className = ""
}) => {
  return (
    <Card className={className}>
      <CardHeader className="rounded-t-lg">
        <CardTitle className="flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 rounded-b-lg">
        {children}
      </CardContent>
    </Card>
  );
};

interface SettingSwitchProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  showSeparator?: boolean;
}

export const SettingSwitch: React.FC<SettingSwitchProps> = ({
  id,
  label,
  description,
  checked,
  onCheckedChange,
  showSeparator = true
}) => {
  return (
    <>
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor={id}>{label}</Label>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Switch 
          id={id} 
          checked={checked} 
          onCheckedChange={onCheckedChange}
        />
      </div>
      {showSeparator && <Separator />}
    </>
  );
};

interface SettingActionProps {
  label: string;
  description: string;
  buttonText: string;
  onClick: () => void;
  variant?: "default" | "destructive" | "outline";
  showSeparator?: boolean;
}

export const SettingAction: React.FC<SettingActionProps> = ({
  label,
  description,
  buttonText,
  onClick,
  variant = "outline",
  showSeparator = true
}) => {
  return (
    <>
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label className={variant === "destructive" ? "text-destructive" : ""}>
            {label}
          </Label>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Button 
          variant={variant} 
          size="sm" 
          onClick={onClick}
        >
          {buttonText}
        </Button>
      </div>
      {showSeparator && <Separator />}
    </>
  );
};