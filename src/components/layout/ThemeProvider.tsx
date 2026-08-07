'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const getSavedTheme = (): Theme => {
  if (typeof window === 'undefined') return 'light';
  try {
    const directTheme = localStorage.getItem('theme') || localStorage.getItem('infinityKit_theme');
    if (directTheme === 'dark' || directTheme === 'light') return directTheme;

    const savedSettings = localStorage.getItem('infinityKitSettings');
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      if (parsed.theme === 'dark' || parsed.theme === 'light') return parsed.theme;
    }

    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch (e) {
    console.error('[Theme] Failed to read stored theme:', e);
  }
  return 'light';
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const applySavedTheme = () => {
        const activeTheme = getSavedTheme();
        setTheme(activeTheme);
        document.documentElement.setAttribute('data-theme', activeTheme);
      };

      applySavedTheme();
      setMounted(true);

      const handleStorage = (e: StorageEvent) => {
        if (e.key === 'theme' || e.key === 'infinityKitSettings' || e.key === 'infinityKit_theme') {
          applySavedTheme();
        }
      };

      window.addEventListener('infinityKitDataSynced', applySavedTheme);
      window.addEventListener('storage', handleStorage);
      return () => {
        window.removeEventListener('infinityKitDataSynced', applySavedTheme);
        window.removeEventListener('storage', handleStorage);
      };
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);

    try {
      localStorage.setItem('theme', nextTheme);
      localStorage.setItem('infinityKit_theme', nextTheme);

      const rawSettings = localStorage.getItem('infinityKitSettings');
      const savedSettings = rawSettings ? JSON.parse(rawSettings) : {};
      savedSettings.theme = nextTheme;
      localStorage.setItem('infinityKitSettings', JSON.stringify(savedSettings));

      import('../../lib/sync').then(({ default: syncService }) => {
        syncService.saveData('infinityKitSettings', savedSettings, true);
        syncService.saveData('theme', nextTheme, true);
      }).catch(err => console.error('[Theme Sync Warning]', err));
    } catch (e) {
      console.error('[Theme] Failed to persist theme:', e);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <div style={{ visibility: mounted ? 'visible' : 'hidden' }}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
