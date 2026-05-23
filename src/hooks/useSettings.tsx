import * as React from 'react';
import { db, UserSettings } from '../services/localDb';

interface Settings {
  darkMode: boolean;
  passcode: string | null;
  fingerprintEnabled: boolean;
  currency: string;
}

const DEFAULT_SETTINGS: Settings = {
  darkMode: false,
  passcode: null,
  fingerprintEnabled: false,
  currency: '$'
};

interface SettingsContextType {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => Promise<void>;
  loading: boolean;
}

const SettingsContext = React.createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = React.useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadSettings = async () => {
      try {
        const s = await db.settings.get('current');
        if (s) {
          setSettings(s);
          applyDarkMode(s.darkMode);
        } else {
          // Initialize if missing
          await db.settings.put({ id: 'current', ...DEFAULT_SETTINGS });
        }
      } catch (error) {
        console.error('Failed to load settings', error);
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const applyDarkMode = (isDark: boolean) => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const updateSettings = async (newSettings: Partial<Settings>) => {
    try {
      const updated = { ...settings, ...newSettings };
      setSettings(updated);
      
      // Upsert into DB
      await db.settings.put({ id: 'current', ...updated } as UserSettings);
      
      if (newSettings.darkMode !== undefined) {
        applyDarkMode(newSettings.darkMode);
      }
    } catch (error) {
      console.error('Failed to update settings', error);
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = React.useContext(SettingsContext);
  if (context === undefined) {
    // Fallback if not wrapped in provider (e.g. for simple non-synced usage)
    // but we should wrap the app.
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
