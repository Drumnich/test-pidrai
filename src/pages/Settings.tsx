
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Moon, Globe, Lock, Trash2, Save, RotateCcw } from 'lucide-react';
import { PageLayout } from '@/components/layout';
import { 
  SettingsSection, 
  SettingSwitch, 
  SettingAction, 
  SettingSelect,
  TwoFactorDialog,
  DeleteAccountDialog 
} from '@/components/settings';

const Settings = () => {
  const { signOut } = useAuth();
  const { settings, updateSettings, hasUnsavedChanges, saveSettings, resetSettings } = useSettings();
  const [showTwoFactorDialog, setShowTwoFactorDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const languageOptions = [
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Spanish' },
    { value: 'fr', label: 'French' },
    { value: 'de', label: 'German' },
  ];

  const timezoneOptions = [
    { value: 'UTC', label: 'UTC' },
    { value: 'EST', label: 'Eastern Time' },
    { value: 'PST', label: 'Pacific Time' },
    { value: 'GMT', label: 'Greenwich Mean Time' },
  ];

  return (
    <PageLayout 
      title="Settings"
      description="Manage your account preferences and application settings"
      metaTitle="Settings - PIDRAI AI Platform"
      metaDescription="Customize your PIDRAI experience with privacy, notification, and account settings."
    >
      <div className="space-y-6">
        {/* Apply Changes Section */}
        {hasUnsavedChanges && (
          <div className="sticky top-4 z-10 bg-card border border-border rounded-lg p-4 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Unsaved Changes</Badge>
                <span className="text-sm text-muted-foreground">
                  You have unsaved changes
                </span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={resetSettings}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                <Button size="sm" onClick={saveSettings}>
                  <Save className="h-4 w-4 mr-2" />
                  Apply Changes
                </Button>
              </div>
            </div>
          </div>
        )}



        {/* Language & Region */}
        <SettingsSection
          title="Language & Region"
          description="Set your language and regional preferences"
          icon={<Globe className="h-5 w-5" />}
        >
          <SettingSelect
            id="language"
            label="Language"
            value={settings.language}
            onValueChange={(value) => updateSettings({ language: value })}
            options={languageOptions}
          />
          
          <SettingSelect
            id="timezone"
            label="Time Zone"
            value={settings.timezone}
            onValueChange={(value) => updateSettings({ timezone: value })}
            options={timezoneOptions}
          />
        </SettingsSection>


        {/* Danger Zone */}
        <SettingsSection
          title="Danger Zone"
          description="Irreversible and destructive actions"
          icon={<Trash2 className="h-5 w-5" />}
          className="border-destructive/50"
        >
          <SettingAction
            label="Delete Account"
            description="Permanently delete your account and all data"
            buttonText="Delete Account"
            onClick={() => setShowDeleteDialog(true)}
            variant="destructive"
          />
          <SettingAction
            label="Sign Out"
            description="Sign out of your current session"
            buttonText="Sign Out"
            onClick={signOut}
            showSeparator={false}
          />
        </SettingsSection>
      </div>

      {/* Dialogs */}
      <TwoFactorDialog 
        open={showTwoFactorDialog} 
        onOpenChange={setShowTwoFactorDialog}
      />
      <DeleteAccountDialog 
        open={showDeleteDialog} 
        onOpenChange={setShowDeleteDialog}
      />
    </PageLayout>
  );
};

export default Settings;
