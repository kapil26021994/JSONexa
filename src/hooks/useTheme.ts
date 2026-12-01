import { useState, useEffect, useCallback } from 'react';
import { ThemeMode } from '../types/json';

const STORAGE_KEYS = ['jsonexa_theme', 'theme'] as const;

function getStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    for (const key of STORAGE_KEYS) {
      const saved = localStorage.getItem(key) as ThemeMode;
      if (saved === 'dark' || saved === 'light' || saved === 'system') {
        return saved;
      }
    }
  } catch (e) {
    console.warn('Failed to read theme preference from localStorage:', e);
  }
  return 'dark';
}

function resolveEffectiveTheme(mode: ThemeMode): 'dark' | 'light' {
  if (mode === 'system') {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark';
  }
  return mode === 'dark' ? 'dark' : 'light';
}

function applyThemeToDOM(effective: 'dark' | 'light') {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (effective === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
    root.style.colorScheme = 'light';
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const initial = getStoredTheme();
    // Synchronously apply initial theme to DOM before React completes hydration
    const effective = resolveEffectiveTheme(initial);
    applyThemeToDOM(effective);
    return initial;
  });

  const [effectiveTheme, setEffectiveTheme] = useState<'dark' | 'light'>(() => {
    return resolveEffectiveTheme(getStoredTheme());
  });

  const setTheme = useCallback((newTheme: ThemeMode) => {
    setThemeState(newTheme);
    const effective = resolveEffectiveTheme(newTheme);
    setEffectiveTheme(effective);

    // Persist immediately in localStorage
    try {
      STORAGE_KEYS.forEach((key) => localStorage.setItem(key, newTheme));
    } catch (e) {
      console.warn('Failed to persist theme to localStorage:', e);
    }

    // Apply immediately to DOM for zero-latency reflection across the entire page
    applyThemeToDOM(effective);
  }, []);

  const toggleTheme = useCallback(() => {
    const currentTheme = getStoredTheme();
    const currentEffective = resolveEffectiveTheme(currentTheme);
    const nextTheme: ThemeMode = currentEffective === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  }, [setTheme]);

  // Keep in sync with system preference changes
  useEffect(() => {
    const effective = resolveEffectiveTheme(theme);
    setEffectiveTheme(effective);
    applyThemeToDOM(effective);

    if (theme === 'system' && typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = (e: MediaQueryListEvent) => {
        const nextEffective = e.matches ? 'dark' : 'light';
        setEffectiveTheme(nextEffective);
        applyThemeToDOM(nextEffective);
      };
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [theme]);

  // Multi-tab storage synchronization
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key && STORAGE_KEYS.includes(e.key as any)) {
        const val = e.newValue as ThemeMode;
        if (val === 'dark' || val === 'light' || val === 'system') {
          setThemeState(val);
          const effective = resolveEffectiveTheme(val);
          setEffectiveTheme(effective);
          applyThemeToDOM(effective);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return { theme, setTheme, effectiveTheme, toggleTheme };
}

