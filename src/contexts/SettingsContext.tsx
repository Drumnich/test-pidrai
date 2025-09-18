import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { showSuccessToast, showErrorToast } from '@/components/ui/enhanced-toast';

export interface SettingsState {
  notifications: {
    email: boolean;
    marketing: boolean;
    security: boolean;
  };
  appearance: {
    darkMode: boolean;
    compactView: boolean;
  };
  language: string;
  timezone: string;
  privacy: {
    publicProfile: boolean;
    analytics: boolean;
  };
}

const defaultSettings: SettingsState = {
  notifications: {
    email: true,
    marketing: false,
    security: true,
  },
  appearance: {
    darkMode: false,
    compactView: false,
  },
  language: 'en',
  timezone: 'UTC',
  privacy: {
    publicProfile: false,
    analytics: true,
  },
};

interface SettingsContextType {
  settings: SettingsState;
  updateSettings: (newSettings: Partial<SettingsState>) => void;
  resetSettings: () => void;
  hasUnsavedChanges: boolean;
  saveSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<SettingsState>(defaultSettings);
  const [savedSettings, setSavedSettings] = useState<SettingsState>(defaultSettings);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('userSettings');
      if (saved) {
        const parsedSettings = JSON.parse(saved);
        setSettings(parsedSettings);
        setSavedSettings(parsedSettings);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }, []);

  // Check for unsaved changes
  useEffect(() => {
    const hasChanges = JSON.stringify(settings) !== JSON.stringify(savedSettings);
    setHasUnsavedChanges(hasChanges);
  }, [settings, savedSettings]);

  const updateSettings = (newSettings: Partial<SettingsState>) => {
    setSettings(prev => ({
      ...prev,
      ...newSettings,
    }));
  };

  const saveSettings = async () => {
    try {
      localStorage.setItem('userSettings', JSON.stringify(settings));
      setSavedSettings(settings);
      showSuccessToast('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      showErrorToast('Failed to save settings');
    }
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    showSuccessToast('Settings reset to defaults');
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSettings,
        resetSettings,
        hasUnsavedChanges,
        saveSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};